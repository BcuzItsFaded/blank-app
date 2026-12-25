"""Creature marionettes: Smaug, giant eagles, spiders, wolves, Beorn, the thrush."""
from cast import *
def sub(o, name):
    c = o.copy(); c.name = name; bpy.context.scene.collection.objects.link(c); return c
class Beast:
    """light rig: named parts with rest offsets, local euler posing"""
    def __init__(s, name, L=None, **o):
        s.name, s.L, s.o_, s.j, s.rest = name, L, o, {}, {}
        if L is None:
            for ob in bpy.data.objects:
                if ob.name.startswith(name + "."): k = ob.name[len(name) + 1:]; s.j[k] = ob; s.rest[k] = Vector(ob.get("rest", (0, 0, 0)))
        else: s.add("root", bpy.data.objects.new("root", None), None, (0, 0, 0), True); s.build(L)
    def add(s, k, ob, parent, loc, link=False):
        if link: bpy.context.scene.collection.objects.link(ob)
        ob.name = f"{s.name}.{k}"; ob.rotation_mode = 'QUATERNION'; ob.parent = s.j[parent] if parent else None; ob.location = loc; ob["rest"] = tuple(loc); s.j[k] = ob; s.rest[k] = Vector(loc); return ob
    def cv(s, k, parent, loc, fn, lo, hi, vox, col=None, mat=None, **q): return s.add(k, carve(k, fn, lo, hi, vox, mat or s.L.skin, col, seed=len(s.j), **q), parent, loc)
    def set(s, k, rx=0, ry=0, rz=0, d=(0, 0, 0)):
        o = s.j[k]; o.rotation_quaternion = Euler((D(rx), D(ry), D(rz)), 'XYZ').to_quaternion(); o.location = s.rest[k] + Vector(d)
    def place(s, x, y, z, rz=0, rx=0, ry=0, k=1.0):
        o = s.j["root"]; o.location = (x, y, z); o.rotation_quaternion = Euler((D(rx), D(ry), D(rz)), 'XYZ').to_quaternion(); o.scale = (k,) * 3
def spike(l, r): return lathe([(0, 0), (r, 0), (r * .8, l * .35), (r * .4, l * .75), (0, l)], 9)

# ===================================================================== SMAUG
RED = (.40, .045, .018); REDD = (.17, .018, .012); GOLDP = (.66, .40, .09)
def dragon_eye(name="EyeSmaug", r=.075, amb=(1, .48, .05), slit=True, st=3.2):
    g = NT(name); o = g.n("ShaderNodeTexCoord").outputs["Object"]; s = g.n("ShaderNodeSeparateXYZ", {0: o}); X, Z = g.math('DIVIDE', s.outputs[0], r), g.math('DIVIDE', s.outputs[2], r)
    rad = g.math('SQRT', g.math('ADD', g.math('MULTIPLY', X, X), g.math('MULTIPLY', Z, Z))); nz = g.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 1.4 / r, "Detail": 3.0}).outputs[0]
    ang = g.math('ARCTAN2', Z, X); ray = g.math('ADD', g.math('MULTIPLY', g.math('SINE', g.math('ADD', g.math('MULTIPLY', ang, 22), g.math('MULTIPLY', nz, 9))), .5), .5)
    c = g.mix(g.step(rad, .1, .85), (1, .72, .12), amb); c = g.mix(g.math('MULTIPLY', ray, .55), c, (.55, .10, .01)); c = g.mix(g.step(rad, .80, .95), c, (.03, .006, .003))
    if slit: w = g.math('SQRT', g.math('ADD', g.math('POWER', g.math('MULTIPLY', X, 6.5), 2), g.math('POWER', g.math('MULTIPLY', Z, 1.18), 2))); c = g.mix(g.step(w, .86, .72), c, (.002, .001, .001))
    else: c = g.mix(g.step(rad, .30, .24), c, (.004, .003, .003))
    b = g.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .12, "Coat Weight": .8, "Coat Roughness": .05, "Emission Color": c, "Emission Strength": st}); g.m["_p"] = b.name; return g.surf(b.outputs[0])
def scales(a, y, n, h, amp):
    v = y / h; row = np.floor(v); dv = v - row; u = a * n / (2 * pi) + .5 * (row % 2); du = (u - np.floor(u) - .5) * 2
    e = dv + .55 * du * du; return amp * np.where(e < 1, .25 + .75 * e, -.1 + .35 * (e - 1))
class Dragon(Beast):
    """spine = list of numbered segments re-posed each frame along a curve; head at the front end"""
    NS = 34
    def build(s, L):
        def skull(p):
            q = mir(p); d = sm(ellipsoid(p, (0, -.10, .06), (.23, .30, .19)), cone(p, (0, -.30, .03), (0, -.98, -.045), .175, .105), k=.10); d = smin(d, ellipsoid(p, (0, -.98, -.03), (.125, .11, .085)), .05)
            d = smin(d, cone(q, (.08, -.42, .165), (.215, -.08, .225), .040, .055), .04); d = smin(d, cone(q, (.055, -1.0, .040), (.045, -.45, .10), .030, .022), .03); d = smin(d, ellipsoid(q, (.18, .02, -.03), (.08, .17, .12)), .06)
            d = d - .010 * np.clip(scales(np.arctan2(p[..., 0], p[..., 2]), p[..., 1], 26, .075, 1.0), 0, 1) * np.clip((np.abs(p[..., 1] + .35) - .06) / .2 + .5, 0, 1)
            d = cut(d, sphere(q, (.172, -.285, .125), .098), .015); d = cut(d, ellipsoid(q, (.062, -1.075, .015), (.026, .045, .020)), .012); d = smin(d, torus(p, (0, 9, 0), .01, .01), .001)
            for i in range(6): y = -.42 - i * .10; d = smin(d, sphere(q, (.0, y, .135 - i * .021), .020 - i * .0016), .014)
            for x, y, z, l, r in ((.19, .12, .16, .0, .06), (.23, .10, .0, .0, .04)): d = smin(d, sphere(q, (x, y, z), r), .03)
            return smax(d, -(p[..., 2] + .075 + .035 * np.clip(-p[..., 1] - .3, 0, 1)), .012)
        def jaw(p):
            q = mir(p); d = sm(cone(p, (0, .0, -.02), (0, -.90, .015), .150, .080), ellipsoid(p, (0, -.88, .015), (.095, .09, .06)), k=.04); d = d - .008 * np.clip(scales(np.arctan2(p[..., 0], -p[..., 2]), p[..., 1], 20, .08, 1.0), 0, 1)
            d = smax(d, p[..., 2] - .020, .012); d = cut(d, ellipsoid(p, (0, -.50, .055), (.085, .46, .060)), .02)
            for i in range(4): d = smin(d, cone(p, (0, -.80 + i * .17, -.06 - i * .02), (0, -.74 + i * .17, -.14 - i * .022), .022, .004), .02)
            return d
        def rc(p, n):
            c = np.tile(np.array(RED, np.float32), (len(p), 1)); up = np.clip(n[:, 2] * .5 + .5, 0, 1)[:, None]; c = c * (1 - .55 * (1 - up)) ; t = np.clip((np.abs(p[:, 0]) - .15) / .1, 0, 1)[:, None] * .5; c = c * (1 - t) + np.array(GOLDP) * t * .8; e = np.linalg.norm(np.c_[np.abs(p[:, 0]), p[:, 1:]] - V_(.172, -.285, .125), axis=1) < .115; c[e] = REDD; return c, np.full(len(p), .9)
        s.cv("head", "root", (0, 0, 0), skull, (-.36, -1.14, -.20), (.36, .28, .36), .0072, rc, gouge=.003, cell=.03, grain_c=(.2, .3, 0)); s.cv("jaw", "head", (0, -.02, -.13), jaw, (-.20, -1.04, -.26), (.20, .18, .10), .0072, rc, gouge=.003, cell=.03)
        b = Batch(3)
        for sd in (-1, 1):
            for i in range(9): y = -.36 - i * .078; x = .148 - .072 * ((-y - .3) / .75); l = (.10 if i % 3 == 1 else .062) * (1.25 if i > 6 else 1); b.add(spike(l, .018), rot(rx=pi), (sd * x, y, -.078 - .02 * (-y - .3)), col=(.78, .68, .46), paint=.8, edge=0)
        s.add("teeth", b.build("teeth", L.birch), "head", (0, 0, 0)); b = Batch(4)
        for sd in (-1, 1):
            for i in range(8): y = -.40 - i * .072; x = .118 - .055 * ((-y - .3) / .7); b.add(spike(.075 if i % 3 == 2 else .048, .015), None, (sd * x, y, .005), col=(.78, .68, .46), paint=.8, edge=0)
        s.add("teethl", b.build("teethl", L.birch), "jaw", (0, 0, 0)); b = Batch(5)
        for sd in (-1, 1):
            b.add(tube([(sd * .15, .02, .20), (sd * .20, .20, .30), (sd * .24, .42, .36), (sd * .22, .64, .47), (sd * .17, .78, .60)], [.062, .055, .042, .026, .006], 14), edge=0, col=(.12, .07, .045), paint=.7)
            for j, (y, z, l) in enumerate(((.10, .06, .30), (.10, -.04, .24), (.06, -.13, .18))): b.add(tube([(sd * .22, y - .04, z), (sd * (.24 + l * .30), y + l * .6, z + .02), (sd * (.24 + l * .38), y + l * 1.1, z + .05 - j * .03)], [.030, .020, .003], 9), edge=0, col=(.12, .07, .045), paint=.7)
        s.add("horns", b.build("horns", L.birch), "head", (0, 0, 0)); b = Batch(6); b.add(tube([(0, -.05, .0), (0, -.45, .035), (0, -.74, .055)], [.055, .050, .018], 12), edge=0, col=(.33, .04, .04), paint=1); s.add("tongue", b.build("tongue", L.birch), "jaw", (0, 0, 0))
        v, f = lathe([(.078 * math.cos(x), .078 * math.sin(x)) for x in np.linspace(-pi / 2, pi / 2, 24)], 36)
        for sd, t in ((-1, "R"), (1, "L")):
            o = make_mesh("eye", v, f, L.eye_s); s.add("eye" + t, o, "head", (sd * .158, -.285, .125)); s.set("eye" + t, rz=sd * 62)
            lid = lambda p: smax(np.abs(np.linalg.norm(p, axis=-1) - .086) - .006, -p[..., 2], .002)
            for nm, sg in (("lid", 1), ("lidb", -1)): s.cv(nm + t, "head", (sd * .158, -.285, .125), lid if sg > 0 else (lambda p: lid(p * V_(1, 1, -1))), (-.1, -.1, -.1), (.1, .1, .1), .0045, flat(REDD), gouge=.0004)
        # --- body segment: long axis Y, radius 1 nominal .5
        def seg(p):
            a = np.arctan2(p[..., 0], p[..., 2]); rr = np.hypot(p[..., 0], p[..., 2] * 1.03); d = np.maximum(rr - .5 + .05 * (p[..., 1] / .33) ** 2, np.abs(p[..., 1]) - .33); d = smax(rr - .5 + .06 * (p[..., 1] / .33) ** 2, np.abs(p[..., 1]) - .33, .04)
            top = np.clip((np.cos(a) + .62) / .2, 0, 1); d = d - .030 * scales(a, p[..., 1] + .33, 18, .165, 1.0) * top; bel = 1 - top; d = d - bel * .022 * (np.abs(((p[..., 1] + .33) / .22) % 1 - .5) < .42)
            d = smin(d, smax(np.abs(p[..., 0]) - .040 + (p[..., 2] - .45) * .10, smax(-(p[..., 2] - .30), (p[..., 2] - .50) - .30 * (1 - np.abs(p[..., 1] - .06) / .27), .02), .02), .03); return d
        def sc(p, n):
            a = np.arctan2(p[:, 0], p[:, 2]); u = np.clip((np.cos(a) + .3) / 1.3, 0, 1)[:, None]; c = np.array(REDD) * (1 - u) + np.array(RED) * u; bl = np.cos(a) < -.58; c[bl] = (.50, .27, .07); c[(p[:, 2] > .56)] = (.10, .03, .02); return c, np.full(len(p), .9)
        g = s.cv("seg0", "root", (0, 0, 0), seg, (-.62, -.40, -.60), (.62, .40, .90), .017, sc, gouge=.006, cell=.07, grain_c=(.3, .3, 0)); bg = Batch(8); r = np.random.default_rng(9)
        gems = Batch(9); GC = [(.75, .52, .16), (.65, .03, .04), (.05, .42, .16), (.06, .16, .60), (.85, .85, .80)]
        for i in range(46):
            a = r.uniform(-.85, .85); y = r.uniform(-.28, .28); rr = r.uniform(.016, .040); gems.add(lathe([(0, -1), (.8, -.55), (1, 0), (.72, .6), (0, .8)], 7), rot(rx=pi + a * 0, ry=-a) * rr, (.535 * math.sin(a), y, -.52 * math.cos(a)), col=GC[r.integers(0, 5)], paint=1, edge=0)
        s.add("gem0", gems.build("gem0", L.gem), "seg0", (0, 0, 0))
        for i in range(1, s.NS):
            s.add(f"seg{i}", sub(g, "x"), "root", (0, 0, 0))
            if 3 <= i <= 17: s.add(f"gem{i}", sub(s.j["gem0"], "x"), f"seg{i}", (0, 0, 0))
        bare = make_mesh("bare", *lathe([(0, 0), (.13, 0), (.155, .018), (.14, .03), (0, .034)], 24), L.bare); s.add("bare", bare, "seg7", (.30, 0, -.455)); s.set("bare", ry=180 - 33); s.j["bare"].scale = (1, 1.25, 1)
        b = Batch(10); b.add(spike(.55, .16), rot(rx=-pi / 2), edge=0, col=REDD, paint=.9); v = np.array([[0, .1, .02], [.30, .30, .02], [0, .85, .02], [-.30, .30, .02]]); b.add((np.vstack([v, v - [0, 0, .04]]), np.array([[0, 1, 2, 3], [7, 6, 5, 4]])), col=RED, paint=.9, edge=.2); s.add("tip", b.build("tip", L.skin), f"seg{s.NS - 1}", (0, .3, 0)); s.j["tip"].scale = (2.2,) * 3
        # --- wings: inner arm+membrane (shoulder), outer fingers (wrist).  spread along +X, trailing edge +Y
        for sd, t in ((-1, "R"), (1, "L")):
            def panel(edge, trail, col, seed):       # thin leather skin between two polylines
                n, m = len(edge), 9; e, tr = np.array(edge, float), np.array(trail, float); w = np.linspace(0, 1, m)[:, None, None]; P = e[None] * (1 - w) + tr[None] * w; P[..., 2] += -.10 * np.sin(np.linspace(0, pi, m))[:, None] * 1.0 + .03 * np.sin(np.arange(n) * 2.1)[None]
                v = P.reshape(-1, 3); I = np.arange(m * n).reshape(m, n); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); return v, f
            X = np.array([sd, 1, 1]); b = Batch(20); el, wr = np.array([1.1, .55, .25]), np.array([2.3, -.25, .35])
            b.add(tube([np.zeros(3), el * .5 + [0, 0, .05], el], [.16, .12, .10], 10) if sd > 0 else tube([np.zeros(3), (el * .5 + [0, 0, .05]) * X, el * X], [.16, .12, .10], 10), edge=0, col=REDD, paint=.9); b.add(tube([el * X, (el + wr) / 2 * X, wr * X], [.10, .085, .08], 10), edge=0, col=REDD, paint=.9); b.add(spike(.30, .05), rot(rx=pi / 2), wr * X, edge=0, col=(.12, .07, .04), paint=.8)
            s.add("wA" + t, b.build("wA", L.skin), "root", (0, 0, 0)); ed = [(0, 0, 0), (.55, .28, .12), (1.1, .55, .25), (1.7, .15, .30), (2.3, -.25, .35)]; tr = [(.0, 2.3, -.1), (.55, 2.55, -.05), (1.15, 2.3, 0), (1.75, 2.75, .05), (2.45, 2.75, .1)]
            v, f = panel(ed, tr, RED, 1); s.add("mA" + t, make_mesh("mA", v * X, f, L.membrane), "wA" + t, (0, 0, 0)); b = Batch(21); F = [np.array(x, float) for x in ((.15, 3.0, -.05), (1.25, 2.9, -.05), (2.35, 2.15, -.02), (3.1, .75, 0))]
            for q in F: b.add(tube([np.zeros(3), q * .5 * X + [0, 0, .10], q * X], [.060, .042, .012], 8), edge=0, col=REDD, paint=.9)
            s.add("wB" + t, b.build("wB", L.skin), "wA" + t, tuple(wr * X)); vs, fs, k = [], [], 0
            for q0, q1 in zip(F[:-1], F[1:]):
                n = 8; U = np.linspace(.03, 1, n)[:, None]; mid = (q0 + q1) / 2 * .80; G = np.stack([q0 * U, (q0 * .72 + q1 * .28) * U * .90, mid * U * 1.05, (q0 * .28 + q1 * .72) * U * .90, q1 * U], 1); G[..., 2] += .10 * np.sin(U * pi) * 1.0 - .06 * np.array([0, 1, 1.3, 1, 0]) * U; vs.append(G.reshape(-1, 3)); I = np.arange(n * 5).reshape(n, 5) + k; k += n * 5; fs.append(np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4))
            s.add("mB" + t, make_mesh("mB", np.vstack(vs) * X, np.vstack(fs), L.membrane), "wB" + t, (0, 0, 0))
        def leg(p):
            d = sm(ellipsoid(p, (0, .02, -.18), (.20, .27, .36)), cone(p, (0, .16, -.45), (0, -.05, -.95), .15, .10), ellipsoid(p, (0, -.16, -1.0), (.17, .22, .09)), k=.08); d = d - .014 * scales(np.arctan2(p[..., 0], p[..., 1]), p[..., 2] + 2, 14, .13, 1.0)
            for x in (-.13, 0, .13): d = smin(d, chain(p, [(x, -.28, -1.0, .055), (x * 1.25, -.44, -1.0, .042), (x * 1.3, -.56, -1.06, .008)], .02), .02)
            return d
        g = s.cv("leg0", "root", (0, 0, 0), leg, (-.30, -.62, -1.14), (.30, .34, .24), .017, flat(RED, .9), gouge=.006, cell=.07)
        for i in (1, 2, 3): s.add(f"leg{i}", sub(g, "x"), "root", (0, 0, 0))
    # ---- pose
    @staticmethod
    def rad(i): u = i / (Dragon.NS - 1); return np.interp(u, (0, .10, .22, .34, .46, .60, .80, 1), (.42, .46, .62, 1.0, 1.02, .70, .36, .10))
    def spine(s, pts, k=1.0, up=(0, 0, 1), length=None):
        """pts: control points head->tail (Catmull-Rom).  k = overall scale"""
        P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); C = []
        for i in range(1, len(P) - 2):
            for t in np.linspace(0, 1, 24, endpoint=False): a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]; C.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t ** 3))
        C = np.array(C + [P[-2]]); S = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; R = np.array([s.rad(i) for i in range(s.NS)]); st = np.r_[0, np.cumsum((R[:-1] + R[1:]) * .5)]; st = st / st[-1] * S[-1] if length is None else st * length
        at = lambda q: np.array([np.interp(q, S, C[:, j]) for j in range(3)]); s.at = []; pitch = S[-1] / ((R[:-1] + R[1:]).sum() * .5) if length is None else length
        for i in range(s.NS):
            c = at(st[i]); t = at(min(st[i] + .15 * k, S[-1])) - at(max(st[i] - .15 * k, 0)); t = Vector(t).normalized(); u = Vector(up); x = t.cross(u).normalized(); u = x.cross(t); M = Matrix((x, t, u)).transposed(); o = s.j[f"seg{i}"]; o.parent = None; o.location = c; o.rotation_quaternion = M.to_quaternion(); r = R[i] * k; o.scale = (r, max(r * .8, pitch * R[i] * .80), r); s.at.append((Vector(c), M, r))
    def headpose(s, k=1.0, rx=0, ry=0, rz=0, jaw=0, lid=0, off=(0, 0, 0), look=None):
        c, M, r = s.at[0]; o = s.j["head"]; o.parent = None; o.location = c + Vector(off); o.rotation_quaternion = (Matrix.Rotation(D(rz), 3, 'Z') @ Matrix.Rotation(D(rx), 3, 'X') @ Matrix.Rotation(D(ry), 3, 'Y')).to_quaternion(); o.scale = (k,) * 3; s.set("jaw", rx=jaw * 30)
        for sd, t in ((-1, "R"), (1, "L")): s.set("lid" + t, rx=-28 + 34 * lid, rz=sd * 62); s.j["lid" + t].rotation_quaternion = (Euler((0, 0, D(sd * 62))).to_quaternion() @ Euler((D(-34 + 40 * lid), 0, 0)).to_quaternion()); s.j["lidb" + t].rotation_quaternion = (Euler((0, 0, D(sd * 62))).to_quaternion() @ Euler((D(30 - 34 * lid), 0, 0)).to_quaternion())
    def wings(s, k, i=9, up=20, fold=0.0, sweep=0, outer=0):
        """up: flap angle; fold 0 spread..1 closed"""
        c, M, r = s.at[i]
        for sd, t in ((-1, "R"), (1, "L")):
            o = s.j["wA" + t]; o.parent = None; q = M @ Matrix.Rotation(D(-sd * up), 3, 'Y') @ Matrix.Rotation(D(sd * (sweep + 62 * fold)), 3, 'Z'); x = M @ Vector((sd * r * .40, 0, r * .36)); o.location = c + x; o.rotation_quaternion = q.to_quaternion(); o.scale = (k,) * 3; s.set("wB" + t, ry=-sd * outer, rz=sd * 66 * fold)
    def legs(s, k, iF=8, iH=16, rx=0, tuck=0):
        for n, (i, sd) in enumerate(((iF, -1), (iF, 1), (iH, -1), (iH, 1))): c, M, r = s.at[i]; o = s.j[f"leg{n}"]; o.parent = None; o.location = c + M @ Vector((sd * r * .46, 0, -r * .22)); o.rotation_quaternion = (M @ Matrix.Rotation(D(rx + tuck), 3, 'X') @ Matrix.Rotation(D(-sd * 12), 3, 'Y')).to_quaternion(); o.scale = (k * (.85 if n < 2 else 1),) * 3

# ===================================================================== EAGLE
class Eagle(Beast):
    def build(s, L):
        B, BL, W = (.18, .085, .035), (.44, .26, .10), (.66, .58, .44)
        s.cv("body", "root", (0, 0, 0), lambda p: sm(ellipsoid(p, (0, .05, 0), (.17, .42, .16)), ellipsoid(p, (0, -.20, .03), (.155, .22, .15)), k=.08) + .008 * np.sin(p[..., 1] * 70 + 4 * np.abs(np.sin(np.arctan2(p[..., 0], p[..., 2]) * 5))), (-.24, -.50, -.22), (.24, .54, .24), .007, lambda p, n: (np.where((p[:, 1] < -.26)[:, None], np.array(BL, np.float32), np.array(B, np.float32)), np.full(len(p), .92)), gouge=.004, cell=.04)
        def hd(p):
            q = mir(p); d = sm(ellipsoid(p, (0, -.10, .03), (.095, .125, .10)), cone(p, (0, .05, -.02), (0, -.06, .02), .11, .10), k=.05); d = smin(d, chain(p, [(0, -.19, .035, .046), (0, -.27, .030, .036), (0, -.325, -.005, .020), (0, -.335, -.045, .005)], .015), .014); d = smin(d, cone(q, (.03, -.19, .085), (.085, -.08, .080), .016, .016), .012); d = cut(d, sphere(q, (.072, -.135, .052), .026), .005); return d + .003 * np.sin(p[..., 1] * 110) * (p[..., 1] > -.14)
        s.cv("head", "body", (0, -.36, .10), hd, (-.15, -.36, -.13), (.15, .16, .16), .0045, lambda p, n: (np.where((p[:, 1] < -.205)[:, None], np.array((.70, .44, .07), np.float32), np.array(BL, np.float32)), np.full(len(p), .95)), gouge=.0018, cell=.02)
        v, f = lathe([(.024 * math.cos(x), .024 * math.sin(x)) for x in np.linspace(-pi / 2, pi / 2, 14)], 18)
        for sd, t in ((-1, "R"), (1, "L")): s.add("eye" + t, make_mesh("e", v, f, L.eye_e), "head", (sd * .070, -.135, .052)); s.set("eye" + t, rz=sd * 60)
        def feathers(b, n, x0, x1, l0, l1, a0, a1, w, sd, col, y0=0, z=0):
            for i in range(n): u = i / (n - 1); l = l0 + (l1 - l0) * u; a = D(a0 + (a1 - a0) * u); b.add(rbox((w, .010, l), .004, 5, .004, b.rng), rot(rx=-pi / 2) @ rot(ry=0), None if False else (0, 0, 0), col=col, paint=.9, tint=.25); v = b.v[-1]; v[:, 1] += l / 2; c, k = math.cos(-a), math.sin(-a); v2 = v.copy(); v2[:, 0] = v[:, 0] * c - v[:, 1] * k; v2[:, 1] = v[:, 0] * k + v[:, 1] * c; v2[:, 0] = (v2[:, 0] + x0 + (x1 - x0) * u) * sd; v2[:, 1] += y0; v2[:, 2] += z - .006 * (i % 2) + .0; b.v[-1] = v2
        for sd, t in ((-1, "R"), (1, "L")):
            b = Batch(4); b.add(tube([(0, 0, 0), (sd * .35, -.06, .03), (sd * .72, -.02, .02)], [.075, .060, .045], 10), edge=0, col=B, paint=.9); feathers(b, 9, .06, .72, .55, .62, 0, 6, .105, sd, B); feathers(b, 9, .06, .72, .30, .33, 0, 6, .10, sd, BL, 0, .018); s.add("wA" + t, b.build("wA", L.skin), "body", (sd * .12, -.12, .08))
            b = Batch(5); b.add(tube([(0, 0, 0), (sd * .30, .04, .0), (sd * .52, .12, 0)], [.045, .032, .018], 8), edge=0, col=B, paint=.9); feathers(b, 10, .02, .52, .62, .60, 8, 78, .088, sd, (.10, .05, .025)); feathers(b, 8, .02, .46, .30, .26, 8, 62, .085, sd, B, 0, .016); s.add("wB" + t, b.build("wB", L.skin), "wA" + t, (sd * .72, -.02, .02))
        b = Batch(6)
        for i in range(7): a = (i - 3) * .16; b.add(rbox((.095, .010, .46), .004, 4, .003, b.rng), rot(rz=-a) @ rot(rx=-pi / 2), (.20 * math.sin(a), .20 * math.cos(a), -.004 * (i % 2)), col=BL if i % 2 else W, paint=.9)
        s.add("tail", b.build("tail", L.skin), "body", (0, .40, 0)); b = Batch(7)
        for sd in (-1, 1):
            b.add(tube([(sd * .07, .02, -.10), (sd * .08, .06, -.22), (sd * .08, 0, -.30)], [.040, .024, .018], 8), edge=0, col=(.70, .44, .07), paint=.9)
            for a in (-.5, 0, .5, pi): b.add(tube([(sd * .08, 0, -.30), (sd * .08 + .07 * math.sin(a), -.07 * math.cos(a), -.32), (sd * .08 + .10 * math.sin(a), -.10 * math.cos(a), -.37)], [.016, .013, .003], 6), edge=0, col=(.70, .44, .07), paint=.9)
        s.add("feet", b.build("feet", L.skin), "body", (0, .08, 0))
    def flap(s, a, b=0, sw=0):
        for sd, t in ((-1, "R"), (1, "L")): s.set("wA" + t, ry=-sd * a, rz=sd * sw); s.set("wB" + t, ry=-sd * b)

# ===================================================================== SPIDER
class Spider(Beast):
    def build(s, L):
        C, C2 = (.045, .035, .032), (.16, .10, .055); bump = lambda p, a, f: a * np.sin(p[..., 0] * f) * np.sin(p[..., 1] * f) * np.sin(p[..., 2] * f)
        s.cv("thorax", "root", (0, 0, 0), lambda p: sm(ellipsoid(p, (0, 0, 0), (.16, .20, .11)), ellipsoid(p, (0, -.17, .02), (.11, .10, .09)), k=.05) + bump(p, .004, 90), (-.2, -.30, -.15), (.2, .24, .15), .0055, flat(C, .9), gouge=.003, cell=.03)
        s.cv("abdomen", "thorax", (0, .18, .04), lambda p: smin(ellipsoid(p, (0, .28, .06), (.25, .32, .24)), cone(p, (0, .56, .0), (0, .64, -.04), .05, .02), .05) + bump(p, .006, 60), (-.30, -.08, -.24), (.30, .70, .36), .008, lambda p, n: (np.where((np.abs(np.sin(p[:, 1] * 22 + np.abs(p[:, 0]) * 14)) > .86)[:, None] & (n[:, 2] > .2)[:, None], np.array(C2, np.float32) * 1.7, np.array(C, np.float32)), np.full(len(p), .92)), gouge=.004, cell=.04)
        v, f = lathe([(math.cos(x), math.sin(x)) for x in np.linspace(-pi / 2, pi / 2, 12)], 16); b = Batch(3)
        for x, z, r in ((.030, .055, .026), (.075, .050, .019), (.045, .095, .014), (.090, .085, .012)):
            for sd in (-1, 1): b.add((v * r, f), None, (sd * x, -.262 + abs(x) * .45, z), edge=0)
        s.add("eyes", b.build("eyes", L.spidereye), "thorax", (0, 0, 0)); b = Batch(4)
        for sd in (-1, 1): b.add(tube([(sd * .045, -.24, -.02), (sd * .055, -.30, -.07), (sd * .03, -.31, -.15)], [.032, .026, .004], 9), edge=0, col=C2, paint=.9)
        s.add("fangs", b.build("fangs", L.skin), "thorax", (0, 0, 0))
        def seg(L_, r0, r1, seed): b = Batch(seed); b.add(tube([(0, 0, 0), (L_ * .5, 0, .02), (L_, 0, 0)], [r0, (r0 + r1) * .55, r1], 9), edge=0, col=C, paint=.9); b.add(lathe([(0, -r0), (r0 * 1.05, -r0 * .5), (r0 * 1.05, r0 * .5), (0, r0)], 10), None, (0, 0, 0), edge=.2, col=C2, paint=.9); return b.build("l", L.skin)
        f0, t0, a0 = seg(.42, .038, .028, 5), seg(.50, .029, .020, 6), seg(.34, .020, .004, 7)
        for i in range(8):
            sd = -1 if i % 2 else 1; k = i // 2; y = (-.12, -.04, .04, .12)[k]; e = bpy.data.objects.new("h", None); s.add(f"h{i}", e, "thorax", (sd * .13, y, 0), True)
            s.add(f"f{i}", sub(f0, "x") if i else f0, f"h{i}", (0, 0, 0)); s.add(f"t{i}", sub(t0, "x") if i else t0, f"f{i}", (.42, 0, 0)); s.add(f"a{i}", sub(a0, "x") if i else a0, f"t{i}", (.50, 0, 0))
    def legs(s, t, up=48, amp=8, sp=1.0, curl=0, phase=0):
        for i in range(8):
            sd = -1 if i % 2 else 1; k = i // 2; yaw = (-52, -18, 18, 52)[k]; q = math.sin(t * 6 * sp + k * 1.6 + (0 if sd > 0 else pi) + phase); s.set(f"h{i}", rz=(yaw if sd > 0 else 180 - yaw) + amp * q); s.set(f"f{i}", ry=-(up + amp * .7 * math.cos(t * 6 * sp + k * 1.6 + (0 if sd > 0 else pi) + phase))); s.set(f"t{i}", ry=up + 38 + curl); s.set(f"a{i}", ry=22 + curl)

# ===================================================================== WOLF / BEAR
class Quad(Beast):
    def build(s, L):
        bear = s.o_.get("bear"); C = (.060, .032, .018) if bear else [(.13, .115, .10), (.075, .070, .068)][s.o_.get("i", 0) % 2]; C2 = (.20, .11, .05) if bear else (.26, .23, .19); fur = lambda p: .0055 * np.sin(p[..., 1] * 34 + 2 * np.sin(p[..., 0] * 22 + p[..., 2] * 16)) + .0022 * np.sin(p[..., 1] * 75 + p[..., 2] * 60); w = 1.45 if bear else 1.0
        s.cv("body", "root", (0, 0, 0), lambda p: sm(ellipsoid(p, (0, -.26, .02), (.17 * w, .24, .20 * w)), ellipsoid(p, (0, .05, 0), (.13 * w, .32, .15 * w)), ellipsoid(p, (0, .30, .0), (.145 * w, .20, .17 * w)), ellipsoid(p, (0, -.36, .10), (.13 * w, .20, .16 * w)), k=.09) + fur(p), (-.30, -.58, -.33), (.30, .56, .40), .0085, lambda p, n: (np.where((n[:, 2] < -.3)[:, None], np.array(C2, np.float32), np.array(C, np.float32)), np.full(len(p), .9)), gouge=.004, cell=.035)
        sn = .13 if bear else .155
        def hd(p):
            q = mir(p); d = sm(ellipsoid(p, (0, -.09, .02), (.105 * (1.25 if bear else 1), .13, .10 * (1.2 if bear else 1))), cone(p, (0, .10, -.02), (0, -.04, .0), .15 * w ** .5, .115), k=.05); d = smin(d, cone(q, (.095, -.02, -.02), (.125, .03, -.075), .045, .008), .03); d = smin(d, cone(p, (0, -.16, -.005), (0, -.16 - sn, -.022), .066 * w ** .5, .042 * w ** .5), .04); d = smin(d, sphere(p, (0, -.165 - sn, .012), .024), .01)
            d = smin(d, (ellipsoid(q, (.095, -.03, .115), (.035, .018, .040)) if bear else cone(q, (.062, -.015, .10), (.088, .015, .245), .044, .005)), .014); d = cut(d, sphere(q, (.056, -.175, .045), .021), .005); d = smin(d, cone(q, (.02, -.185, .075), (.085, -.12, .080), .014, .012), .012); return cut(d + fur(p) * .45, box(p, (0, -.36, -.055), (.13, .22, .016), .004), .004)
        s.cv("head", "body", (0, -.52, .14 if not bear else .10), hd, (-.18, -.45, -.18), (.18, .22, .24), .0050, lambda p, n: (np.where((p[:, 1] < -.15 - sn * .92)[:, None], np.array((.02, .016, .014), np.float32), np.where(((p[:, 1] < -.18) & (n[:, 2] < .4))[:, None], np.array(C2, np.float32), np.array(C, np.float32))), np.full(len(p), .92)), gouge=.002, cell=.02)
        s.cv("jaw", "head", (0, -.14, -.050), lambda p: smax(cone(p, (0, 0, -.01), (0, -sn - .02, -.004), .050 * w ** .5, .030 * w ** .5), p[..., 2] - .004, .004), (-.08, -.30, -.08), (.08, .08, .02), .0045, flat(C2, .9), gouge=.001); b = Batch(3)
        for sd in (-1, 1):
            for i in range(6): y = -.17 - i * sn / 6.5; b.add(spike(.038 if i == 4 else .020, .008), rot(rx=pi), (sd * (.046 - i * .003) * w ** .5, y, -.036), col=(.75, .66, .46), paint=.9, edge=0)
        s.add("teeth", b.build("teeth", L.birch), "head", (0, 0, 0)); v, f = lathe([(.019 * math.cos(x), .019 * math.sin(x)) for x in np.linspace(-pi / 2, pi / 2, 10)], 14); b = Batch(4)
        for sd in (-1, 1): b.add((v, f), None, (sd * .054, -.172, .045), edge=0)
        s.add("eyes", b.build("eyes", L.eye_gob2 if not bear else L.eye_bear), "head", (0, 0, 0)); k = 1.35 if bear else 1.0
        up = lambda p: sm(ellipsoid(p, (0, 0, -.06), (.075 * k, .10 * k, .14)), cone(p, (0, 0, -.10), (0, 0, -.27), .058 * k, .040 * k), k=.03) + fur(p) * .4; lo = lambda p: sm(cone(p, (0, 0, 0), (0, 0, -.22), .042 * k, .030 * k), ellipsoid(p, (0, -.035, -.250), (.042 * k, .066 * k, .030)), k=.02) + fur(p) * .3
        for i, (x, y) in enumerate(((-.115, -.28), (.115, -.28), (-.105, .33), (.105, .33))):
            if i == 0: U = s.cv("u0", "body", (x * w, y, -.04), up, (-.13, -.16, -.33), (.13, .16, .12), .0065, flat(C, .9), gouge=.002); W = s.cv("l0", "u0", (0, 0, -.26), lo, (-.08, -.14, -.30), (.08, .08, .06), .0055, flat(C, .9), gouge=.0015)
            else: s.add(f"u{i}", sub(U, "x"), "body", (x * w, y, -.04)); s.add(f"l{i}", sub(W, "x"), f"u{i}", (0, 0, -.26))
        if not bear: s.cv("tail", "body", (0, .44, .06), lambda p: chain(p, [(0, 0, 0, .035), (0, .16, -.06, .055), (0, .34, -.12, .045), (0, .46, -.13, .006)], .02) + fur(p) * .6, (-.09, -.05, -.21), (.09, .50, .08), .0065, flat(C, .9), gouge=.002)
    def run(s, t, sp=1.0, amp=1.0, ph=0):
        q = t * 6.283 * 1.7 * sp + ph
        for i, o in enumerate((0, .5, pi + .3, pi + .8)): s.set(f"u{i}", rx=(-34 * math.sin(q + o)) * amp - 4); s.set(f"l{i}", rx=(24 + 30 * max(0, math.cos(q + o + .5))) * amp * (1 if i < 2 else 1))
        s.set("body", rx=7 * math.sin(q + .6) * amp, d=(0, 0, .05 * math.sin(q * 1 + 1.6) * amp)); s.set("head", rx=-8 * math.sin(q + .4) * amp)
        if "tail" in s.j: s.set("tail", rx=14 * math.sin(q))
class Thrush(Beast):
    def build(s, L):
        BR, CR = (.17, .095, .040), (.62, .50, .32)
        def cl(p, n):
            c = np.where((p[:, 1] < -.004 - p[:, 2] * .55)[:, None] & (p[:, 2] < .040)[:, None], np.array(CR, np.float32), np.array(BR, np.float32)); g = (np.linalg.norm(((p * V_(1, .6, 1)) / .0125) % 1 - .5, axis=1) < .27) & (p[:, 1] < -.012 - p[:, 2] * .55) & (p[:, 2] < .022); c[g] = (.05, .03, .02); return c, np.full(len(p), .95)
        s.cv("body", "root", (0, 0, 0), lambda p: sm(ellipsoid(p, (0, .004, 0), (.030, .050, .034)), ellipsoid(p, (0, -.030, .036), (.022, .024, .021)), cone(p, (0, .04, -.004), (0, .115, -.026), .014, .009), k=.018), (-.04, -.07, -.05), (.04, .14, .07), .0018, cl, gouge=.0006, cell=.008); b = Batch(3); b.add(spike(.026, .0055), rot(rx=pi / 2), (0, -.050, .034), col=(.30, .20, .06), paint=1, edge=0)
        for sd in (-1, 1): b.add(tube([(sd * .010, .0, -.030), (sd * .011, -.004, -.056)], .0022, 6), edge=0, col=(.3, .2, .08), paint=1)
        s.add("beak", b.build("beak", L.birch), "body", (0, 0, 0)); b = Batch(4)
        for sd in (-1, 1): b.add(lathe([(0, -.0045), (.0045, 0), (0, .0045)], 10), None, (sd * .0195, -.038, .040), edge=0)
        s.add("eyes", b.build("eyes", L.black), "body", (0, 0, 0))
        for sd, t in ((-1, "R"), (1, "L")): s.cv("w" + t, "body", (sd * .026, -.012, .012), lambda p, sd=sd: ellipsoid(p, (sd * .004, .040, -.012), (.007, .052, .022)), (-.02, -.02, -.04), (.02, .10, .02), .0016, flat((.12, .065, .03)), gouge=.0005, cell=.007)
KIN = {"smaug": Dragon, "eagle": Eagle, "spider": Spider, "wolf": Quad, "bear": Quad, "thrush": Thrush}
def hlib(L):
    """extra materials"""
    L.eye_b = eye("EyeBilbo", (.14, .20, .075), .043); L.eye_g = eye("EyeElf", (.10, .30, .16), .033); L.eye_d = eye("EyeDwarf", (.20, .10, .035), .0264); L.eye_gob = dragon_eye("EyeGob", .034, (.9, .50, .04), False, .7); L.eye_gob2 = glow("EyeWolf", (1, .55, .08), 2.4); L.eye_bear = simple("EyeBear", (.03, .012, .006), .1)
    L.eye_gol = dragon_eye("EyeGollum", .047, (.62, .78, .40), False, .9); L.eye_s = dragon_eye(); L.eye_e = dragon_eye("EyeEagle", .024, (.95, .55, .06), False, .5); L.spidereye = simple("SpiderEye", (.10, .010, .008), .08)
    L.gold = simple("Gold", (.95, .58, .16), .28, 1.0, .35); L.blackiron = simple("BlackIron", (.02, .02, .024), .3, .8); L.bare = wood("BareHide", (.62, .30, .22), (.40, .16, .11), .5)
    g = NT("Gem"); c = g.attr("Col").outputs["Color"]; L.gem = g.surf(g.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .08, "Metallic": .35, "Coat Weight": 1.0, "Coat Roughness": .03, "Emission Color": c, "Emission Strength": .04}).outputs[0])
    g = NT("Membrane"); o = g.n("ShaderNodeTexCoord").outputs["Object"]; k = g.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 5.0, "Detail": 5.0}).outputs[0]; c = g.mix(g.step(k, .35, .7), (.36, .055, .020), (.12, .016, .010)); m = g.n("ShaderNodeMixShader", {0: .38}); d = g.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .5, "Normal": g.n("ShaderNodeBump", {"Strength": .5, "Distance": .03, "Height": k}).outputs[0]}); tr = g.n("ShaderNodeBsdfTranslucent", {"Color": (.65, .12, .03, 1)}); g.t.links.new(d.outputs[0], m.inputs[1]); g.t.links.new(tr.outputs[0], m.inputs[2]); L.membrane = g.surf(m.outputs[0])
    return L
