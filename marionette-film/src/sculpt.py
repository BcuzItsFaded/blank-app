"""Digital wood-carving kit.

Organic parts are modelled as signed-distance fields, meshed with marching
cubes and then "chiselled": real geometric gouge facets are pushed into the
surface.  Every mesh carries four attributes the wood shader reads:
  loc   grain-space coordinate (grain runs along local Z)
  Col   paint colour        paint  0..1 paint coverage
  curv  signed curvature    (+ = worn edge, - = grimy recess)
"""
import numpy as np, bpy
from skimage import measure
from scipy.spatial import cKDTree
from scipy import sparse

V = lambda *a: np.array(a, np.float32)

# ------------------------------------------------------------------ SDF prims
def sphere(p, c, r):
    return np.linalg.norm(p - V(*c), axis=-1) - r

def ellipsoid(p, c, r):
    q = p - V(*c); r = V(*r)
    k0 = np.linalg.norm(q / r, axis=-1)
    k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-6
    return k0 * (k0 - 1) / k1

def cone(p, a, b, ra, rb):
    """tapered capsule"""
    a = V(*a); b = V(*b); ba = b - a
    h = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(p - a - h[..., None] * ba, axis=-1) - (ra + (rb - ra) * h)

def chain(p, pts, k=0.01):
    """smooth chain of tapered capsules; pts = [(x,y,z,r),...]"""
    d = None
    for a, b in zip(pts[:-1], pts[1:]):
        e = cone(p, a[:3], b[:3], a[3], b[3])
        d = e if d is None else smin(d, e, k)
    return d

def box(p, c, h, r=0.0):
    q = np.abs(p - V(*c)) - (V(*h) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r

def cyl(p, c, r, h, axis=2, rnd=0.0):
    q = p - V(*c)
    o = [i for i in range(3) if i != axis]
    d = np.stack([np.hypot(q[..., o[0]], q[..., o[1]]) - r + rnd, np.abs(q[..., axis]) - h + rnd], -1)
    return np.minimum(d.max(-1), 0) + np.linalg.norm(np.maximum(d, 0), axis=-1) - rnd

def torus(p, c, R, r, axis=2):
    q = p - V(*c); o = [i for i in range(3) if i != axis]
    return np.hypot(np.hypot(q[..., o[0]], q[..., o[1]]) - R, q[..., axis]) - r

def smin(a, b, k=0.02):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)

def smax(a, b, k=0.02): return -smin(-a, -b, k)
def cut(a, b, k=0.006): return smax(a, -b, k)
def mir(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q

# ------------------------------------------------------------------ attributes
def curvature(v, n, f, it=3):
    N = len(v)
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    A = sparse.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (N, N)).tocsr()
    A.data[:] = 1
    A = sparse.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    s = v.copy()
    for _ in range(it * 4): s = A @ s
    c = ((v - s) * n).sum(1)
    c = A @ (A @ c)
    sd = np.percentile(np.abs(c), 92) + 1e-9
    return np.clip(c / sd, -1.5, 1.5)

def vnormals(v, f):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    n = np.zeros_like(v)
    for i in range(3): np.add.at(n, f[:, i], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)

def make_mesh(name, v, f, mat, col=None, paint=None, loc=None, curv=None, smooth=True, coll=None):
    me = bpy.data.meshes.new(name)
    f = np.asarray(f)
    me.vertices.add(len(v)); me.vertices.foreach_set("co", np.asarray(v, np.float32).ravel())
    k = f.shape[1]
    me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype=np.int32))
    me.update(calc_edges=True); me.validate()
    n = len(v)
    def attr(nm, ty, key, arr):
        a = me.attributes.new(nm, ty, 'POINT'); a.data.foreach_set(key, np.asarray(arr, np.float32).ravel())
    attr("loc", 'FLOAT_VECTOR', 'vector', v if loc is None else loc)
    c = np.ones((n, 4), np.float32)
    if col is not None: c[:, :3] = col
    attr("Col", 'FLOAT_COLOR', 'color', c)
    attr("paint", 'FLOAT', 'value', np.zeros(n) if paint is None else np.broadcast_to(paint, (n,)))
    attr("curv", 'FLOAT', 'value', np.zeros(n) if curv is None else curv)
    if smooth: me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    if mat: me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob

def carve(name, fn, lo, hi, vox, mat, color=None, gouge=0.0012, cell=0.018, seed=0, coll=None, grain_c=(0.05, 0.12, 0)):
    """Mesh SDF fn inside [lo,hi], chisel it and tag it for the wood shader.
    color(p,n) -> (rgb Nx3, paint N)"""
    lo = V(*lo); hi = V(*hi)
    ax = [np.arange(lo[i], hi[i] + vox, vox, dtype=np.float32) for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    d = fn(P).astype(np.float32)
    d[[0, -1]] = np.maximum(d[[0, -1]], vox); d[:, [0, -1]] = np.maximum(d[:, [0, -1]], vox); d[:, :, [0, -1]] = np.maximum(d[:, :, [0, -1]], vox)
    v, f, _, _ = measure.marching_cubes(d, 0.0, spacing=(vox,) * 3)
    v = v.astype(np.float32) + lo
    f = f[:, ::-1]
    n = vnormals(v, f)
    if (n * (v - v.mean(0))).sum() < 0: f = f[:, ::-1]; n = -n
    rng = np.random.default_rng(seed + 7)
    if gouge > 0:                                    # scooped chisel facets
        m = max(8, int(len(v) * vox * vox / (cell * cell * 1.6)))
        S = v[rng.choice(len(v), min(m, len(v)), replace=False)]
        sc = V(1, 1, .55)
        dist, _ = cKDTree(S * sc).query(v * sc, k=2)
        edge = np.clip((dist[:, 1] - dist[:, 0]) / cell, 0, 1)
        v = v - n * (gouge * (edge ** .6))[:, None]
        n = vnormals(v, f)
    cv = curvature(v, n, f)
    col = paint = None
    if color is not None: col, paint = color(v, n)
    loc = v + V(*grain_c) + rng.uniform(-.02, .02, 3).astype(np.float32) + V(0, 0, seed * 1.37)
    return make_mesh(name, v, f, mat, col, paint, loc, cv, coll=coll)

# ------------------------------------------------------------------ joinery
def rbox(size, r=0.006, seg=6, wob=0.0, rng=None, taper=0.0):
    """rounded, slightly irregular timber; long axis = Z. returns v,f(quad)"""
    h = np.asarray(size, float) / 2; r = min(r, h.min() * .95)
    def cuts(a, s):
        i = np.linspace(-(h[a] - r), h[a] - r, s + 1)
        return np.r_[-h[a], i[0] - r * .3, i, i[-1] + r * .3, h[a]]
    C = [cuts(0, 1), cuts(1, 1), cuts(2, seg)]
    vs, fs, b = [], [], 0
    for a in range(3):
        u, w = [(1, 2), (2, 0), (0, 1)][a]
        U, W = np.meshgrid(C[u], C[w], indexing='ij'); nu, nw = U.shape
        for s in (-1, 1):
            q = np.zeros((nu * nw, 3)); q[:, a] = s * h[a]; q[:, u] = U.ravel(); q[:, w] = W.ravel()
            I = np.arange(nu * nw).reshape(nu, nw) + b
            F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
            fs.append(F if s > 0 else F[:, ::-1]); vs.append(q); b += len(q)
    v = np.vstack(vs); f = np.vstack(fs)
    inner = np.clip(v, -(h - r), h - r); d = v - inner
    L = np.linalg.norm(d, axis=1, keepdims=True); v = inner + d / np.maximum(L, 1e-9) * r
    key, inv = np.unique(np.round(v, 6), axis=0, return_inverse=True)
    v = key; f = inv.ravel()[f]
    if taper: v[:, :2] *= (1 - taper * (v[:, 2:3] / h[2] * .5 + .5))
    if wob and rng is not None:
        ph = rng.uniform(0, 6.28, 6); z = v[:, 2] / max(h[2], .01)
        for a in (0, 1):
            v[:, a] += wob * (np.sin(z * 2.1 + ph[a]) * .6 + np.sin(z * 5.3 + ph[a + 2]) * .3)
            v[:, a] *= 1 + wob * 4 * np.sin(z * 3.1 + ph[a + 4])
    return v, f

def lathe(profile, seg=32):
    """profile [(r,z),...] revolved about Z"""
    pr = np.array(profile, float); a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    v = np.stack([pr[:, 0][:, None] * np.cos(a), pr[:, 0][:, None] * np.sin(a), np.repeat(pr[:, 1][:, None], seg, 1)], -1).reshape(-1, 3)
    I = np.arange(len(pr) * seg).reshape(len(pr), seg); J = np.roll(I, -1, 1)
    f = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4)
    return v, f

def tube(pts, r, seg=8):
    pts = np.asarray(pts, float); r = np.broadcast_to(r, (len(pts),))
    t = np.gradient(pts, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    up = np.where(np.abs(t[:, 2:3]) > .9, [[1., 0, 0]], [[0, 0, 1.]])
    a = np.cross(t, up); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(t, a)
    th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    v = pts[:, None] + r[:, None, None] * (np.cos(th)[None, :, None] * a[:, None] + np.sin(th)[None, :, None] * b[:, None])
    I = np.arange(len(pts) * seg).reshape(len(pts), seg); J = np.roll(I, -1, 1)
    f = np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4)
    return v.reshape(-1, 3), f

def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])

class Batch:
    """Collects many timber pieces into a single object (grain stays per piece)."""
    def __init__(s, seed=0):
        s.v, s.f, s.l, s.c, s.p, s.k, s.n = [], [], [], [], [], [], 0
        s.rng = np.random.default_rng(seed)
    def add(s, vf, R=None, t=(0, 0, 0), col=(1, 1, 1), paint=0.0, tint=0.08, edge=None, grain=None):
        v, f = vf
        g = v if grain is None else v @ grain
        s.l.append(g + s.rng.uniform(-1, 1, 3) * [.12, .12, 30])
        ex = np.abs(v) / (np.abs(v).max(0) + 1e-9)
        s.k.append(np.where(np.sort(ex, 1)[:, 1] > .985, .8, -.1) if edge is None else np.full(len(v), edge))
        w = v if R is None else v @ np.asarray(R).T
        s.v.append(w + np.asarray(t)); s.f.append(f + s.n); s.n += len(v)
        s.c.append(np.tile(np.clip(np.array(col) * (1 + s.rng.uniform(-tint, tint)), 0, 1), (len(v), 1)))
        s.p.append(np.full(len(v), paint)); return s
    def timber(s, size, t, r=.006, seg=6, wob=.002, R=None, **k):
        return s.add(rbox(size, r, seg, wob, s.rng), R, t, **k)
    def build(s, name, mat, coll=None, smooth=True):
        return make_mesh(name, np.vstack(s.v), np.vstack(s.f), mat, np.vstack(s.c), np.concatenate(s.p),
                         np.vstack(s.l), np.concatenate(s.k), smooth, coll)
