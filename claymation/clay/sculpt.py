"""Clay sculpting engine.

A piece of clay is a list of rounded blobs joined with a smooth minimum, then
meshed with marching cubes. Characters are re-sculpted for every pose, the way
an animator re-models plasticine between exposures, so joints blend instead of
tearing. Every vertex also carries a `rest` coordinate (its position on the
un-posed limb) so fingerprints stay on the clay as it moves.
"""
import numpy as np
from skimage.measure import marching_cubes


def V(*a):
    return np.array(a, dtype=np.float32)


# ---------------------------------------------------------------- transforms
def rot(axis, deg):
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    m = np.eye(4, dtype=np.float32)
    i, j = {"x": (1, 2), "y": (2, 0), "z": (0, 1)}[axis]
    m[i, i] = c
    m[j, j] = c
    m[i, j] = -s
    m[j, i] = s
    return m


def euler(rx=0, ry=0, rz=0):
    return rot("z", rz) @ rot("y", ry) @ rot("x", rx)


def move(x=0, y=0, z=0):
    m = np.eye(4, dtype=np.float32)
    m[:3, 3] = (x, y, z)
    return m


def scale(x, y=None, z=None):
    y = x if y is None else y
    z = x if z is None else z
    return np.diag(np.array([x, y, z, 1], dtype=np.float32))


def apply(m, p):
    return np.asarray(p, dtype=np.float32) @ m[:3, :3].T + m[:3, 3]


# ------------------------------------------------------------------ blobs
class Blob:
    """Signed distance primitive. `m` places it; `rest` offsets its texture."""

    def __init__(self, fn, lo, hi, m=None, k=0.05, cut=False, rest=(0, 0, 0)):
        self.fn = fn
        self.m = np.eye(4, dtype=np.float32) if m is None else m.astype(np.float32)
        self.k = k
        self.cut = cut
        self.rest = np.asarray(rest, dtype=np.float32)
        self.lo = np.asarray(lo, dtype=np.float32)
        self.hi = np.asarray(hi, dtype=np.float32)

    def at(self, m):
        return Blob(self.fn, self.lo, self.hi, m @ self.m, self.k, self.cut, self.rest)

    def bounds(self):
        c = np.array([[x, y, z] for x in (self.lo[0], self.hi[0])
                      for y in (self.lo[1], self.hi[1]) for z in (self.lo[2], self.hi[2])], dtype=np.float32)
        w = apply(self.m, c)
        return w.min(0), w.max(0)

    def local(self, p):
        inv = np.linalg.inv(self.m).astype(np.float32)
        return p @ inv[:3, :3].T + inv[:3, 3]

    def dist(self, p):
        q = self.local(p)
        s = np.cbrt(abs(np.linalg.det(self.m[:3, :3])))
        return self.fn(q) * s, q + self.rest


def ellipsoid(c, r, **kw):
    c, r = V(*c), V(*(r if np.ndim(r) else (r, r, r)))

    def fn(p):
        q = (p - c) / r
        k0 = np.sqrt((q * q).sum(-1))
        k1 = np.sqrt(((q / r) ** 2).sum(-1)) + 1e-6
        return k0 * (k0 - 1) / k1

    return Blob(fn, c - r, c + r, **kw)


def capsule(a, b, ra, rb=None, **kw):
    """Tapered sausage from a to b."""
    a, b = V(*a), V(*b)
    rb = ra if rb is None else rb
    ab = b - a
    L2 = float(ab @ ab) + 1e-9

    def fn(p):
        t = np.clip(((p - a) @ ab) / L2, 0, 1)
        return np.sqrt(((p - a - t[..., None] * ab) ** 2).sum(-1)) - (ra + (rb - ra) * t)

    R = max(ra, rb)
    return Blob(fn, np.minimum(a, b) - R, np.maximum(a, b) + R, **kw)


def box(c, half, r=0.03, **kw):
    c, h = V(*c), V(*half)

    def fn(p):
        q = np.abs(p - c) - (h - r)
        return np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - r

    return Blob(fn, c - h, c + h, **kw)


def cylinder(c, rad, half, r=0.02, **kw):
    """Rounded cylinder along z."""
    c = V(*c)

    def fn(p):
        q = p - c
        dx = np.sqrt(q[..., 0] ** 2 + q[..., 1] ** 2) - (rad - r)
        dz = np.abs(q[..., 2]) - (half - r)
        return np.minimum(np.maximum(dx, dz), 0) + np.sqrt(np.maximum(dx, 0) ** 2 + np.maximum(dz, 0) ** 2) - r

    return Blob(fn, c - V(rad, rad, half), c + V(rad, rad, half), **kw)


def torus(c, R, r, **kw):
    """Ring lying in the local xy plane."""
    c = V(*c)

    def fn(p):
        q = p - c
        a = np.sqrt(q[..., 0] ** 2 + q[..., 1] ** 2) - R
        return np.sqrt(a * a + q[..., 2] ** 2) - r

    return Blob(fn, c - V(R + r, R + r, r), c + V(R + r, R + r, r), **kw)


def path(pts, radii, **kw):
    """Chain of tapered sausages through a list of points."""
    return [capsule(pts[i], pts[i + 1], radii[i], radii[i + 1], **kw) for i in range(len(pts) - 1)]


# -------------------------------------------------------------- hand-made-ness
def lumps(p, amp, freq, seed):
    """Smooth, cheap thumb-pressed unevenness (sum of rotated sines)."""
    rng = np.random.default_rng(seed)
    out = np.zeros(p.shape[:-1], dtype=np.float32)
    for i in range(5):
        d = rng.normal(size=3).astype(np.float32)
        d /= np.linalg.norm(d)
        f = freq * (1 + 0.55 * i)
        out += np.sin((p @ d) * f + rng.uniform(0, 6.28)) / (1 + 0.6 * i)
    return out * amp / 2.2


# --------------------------------------------------------------------- mesh
def field(blobs, p, lump=0.0, lfreq=9.0, seed=1):
    """Smooth-min the blobs; also blend their texture coordinates."""
    d = None
    rest = None
    for b in blobs:
        bd, q = b.dist(p)
        if d is None:
            d, rest = bd, q
            continue
        if b.cut:
            h = np.clip(0.5 - 0.5 * (d + bd) / b.k, 0, 1)
            d = d + (-bd - d) * h + b.k * h * (1 - h)
        else:
            h = np.clip(0.5 + 0.5 * (d - bd) / b.k, 0, 1)
            d = d + (bd - d) * h - b.k * h * (1 - h)
            rest = rest + (q - rest) * h[..., None]
    if lump:
        d = d + lumps(rest, lump, lfreq, seed)
    return d, rest


def sculpt(blobs, res=0.02, lump=0.004, lfreq=9.0, seed=1, clip=None, max_cells=2.2e6):
    """Mesh a list of blobs. Returns (verts, faces, normals, rest)."""
    solid = [b for b in blobs if not b.cut]
    # Never let the grid be coarser than the thinnest dimension of the piece.
    ext = np.max([b.bounds()[1] for b in solid], axis=0) - np.min([b.bounds()[0] for b in solid], axis=0)
    res = float(min(res, 0.42 * ext.min()))
    lo = np.min([b.bounds()[0] for b in solid], axis=0) - 3 * res - 0.02
    hi = np.max([b.bounds()[1] for b in solid], axis=0) + 3 * res + 0.02
    n = np.ceil((hi - lo) / res).astype(int) + 1
    if n.prod() > max_cells:
        res *= float((n.prod() / max_cells) ** (1 / 3))
        n = np.ceil((hi - lo) / res).astype(int) + 1
    ax = [lo[i] + np.arange(n[i], dtype=np.float32) * res for i in range(3)]
    p = np.stack(np.meshgrid(*ax, indexing="ij"), -1).astype(np.float32)
    d, _ = field(blobs, p, lump, lfreq, seed)
    if clip is not None:
        d = np.maximum(d, clip(p))
    v, f, _, _ = marching_cubes(d, 0.0, spacing=(res,) * 3)
    v = v.astype(np.float32) + lo.astype(np.float32)
    _, rest = field(blobs, v)
    return v, f[:, ::-1].copy(), rest
