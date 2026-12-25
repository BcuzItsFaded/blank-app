"""Miniature sets for THE HOBBIT recap.  build: worlds.py <set> <out.blend>"""
from beasts import *; from stage import *
import sets as ST
from sets import lantern, place, empty, house, tree, update_dust, dust_mesh
X_ = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]); Y_ = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]])     # timber laid along X / Y
def nz(x, y, seed=0, f=1.0, o=4):
    r = np.random.default_rng(seed); z = 0; a = 1.0
    for i in range(o):
        for _ in range(3): t = r.uniform(0, 6.28); z = z + a * np.sin(f * (x * math.cos(t) + y * math.sin(t)) + r.uniform(0, 6.28) + .7 * np.sin(f * .6 * (y * math.cos(t) - x * math.sin(t)))) / 3
        f *= 2.1; a *= .48
    return z
def nz3(p, seed=0, f=1.0, o=3):
    r = np.random.default_rng(seed); z = 0; a = 1.0
    for i in range(o):
        for _ in range(3): d = r.normal(size=3); d /= np.linalg.norm(d); z = z + a * np.sin(f * (p @ d.astype(np.float32)) + r.uniform(0, 6.28)) / 3
        f *= 2.05; a *= .5
    return z
def ground(name, h, x0, x1, y0, y1, st, mat, col=None, paint=.9, g=.35):
    """height-field; h(x,y)->z; col(x,y,z,slope)->rgb"""
    x, y = np.arange(x0, x1 + st, st), np.arange(y0, y1 + st, st); X, Y = np.meshgrid(x, y, indexing='ij'); Z = h(X, Y); v = np.c_[X.ravel(), Y.ravel(), Z.ravel()]; I = np.arange(X.size).reshape(X.shape); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
    gx, gy = np.gradient(Z, st); sl = np.hypot(gx, gy).ravel(); L_ = (np.roll(Z, 1, 0) + np.roll(Z, -1, 0) + np.roll(Z, 1, 1) + np.roll(Z, -1, 1) - 4 * Z).ravel(); cv = np.clip(-L_ / (np.percentile(np.abs(L_), 93) + 1e-9), -1.2, 1.2)
    return make_mesh(name, v, f, mat, None if col is None else col(X.ravel(), Y.ravel(), Z.ravel(), sl), paint if col is not None else 0, np.c_[v[:, 0], v[:, 2], v[:, 1]] * g, cv * .5)
def mixc(a, b, t): t = np.clip(t, 0, 1)[:, None]; return np.array(a) * (1 - t) + np.array(b) * t
def skymat(name="Sky2"):
    g = NT(name); uv = g.n("ShaderNodeSeparateXYZ", {0: g.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]; r = g.n("ShaderNodeValToRGB", {0: uv}); r.name = "ramp"; r.color_ramp.elements.new(.45); o = g.n("ShaderNodeTexCoord").outputs["Object"]
    k = g.n("ShaderNodeTexNoise", {"Vector": g.n("ShaderNodeVectorMath", {0: o, 1: (.10, .1, .32)}, operation='MULTIPLY').outputs[0], "Scale": 1.0, "Detail": 4.0}).outputs[0]; c = g.mix(g.math('MULTIPLY', g.step(k, .42, .78), .45), r.outputs[0], g.n("ShaderNodeVectorMath", {0: r.outputs[0], 1: (1.9, 1.8, 1.7)}, operation='MULTIPLY').outputs[0])
    e = g.n("ShaderNodeEmission", {"Color": c, "Strength": 1.0}); g.m["_e"] = e.name; return g.surf(e.outputs[0])
def sky(y, w, h, z0=-3):
    """curved painted backcloth"""
    a = np.linspace(-1, 1, 25); v = np.vstack([np.c_[a * w, y - (a ** 2) * w * .55, 0 * a + z] for z in np.linspace(z0, h, 9)]); I = np.arange(len(v)).reshape(9, 25); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); o = make_mesh("sky", v, f, skymat()); o.visible_shadow = False; return o
def water(name="Water", col=(.01, .02, .025), rough=.07, sc=2.2, bump=.35):
    g = NT(name); o = g.n("ShaderNodeTexCoord").outputs["Object"]; mp = g.n("ShaderNodeMapping", {"Vector": o}); g.m["_map"] = mp.name; k = g.n("ShaderNodeTexNoise", {"Vector": g.n("ShaderNodeVectorMath", {0: mp.outputs[0], 1: (sc, sc * .5, sc)}, operation='MULTIPLY').outputs[0], "Scale": 1.0, "Detail": 3.0}).outputs[0]
    return g.surf(g.n("ShaderNodeBsdfPrincipled", {"Base Color": (*col, 1), "Roughness": rough, "Specular IOR Level": .7, "Normal": g.n("ShaderNodeBump", {"Strength": bump, "Distance": .12, "Height": k}).outputs[0]}).outputs[0])
def lavamat():
    g = NT("Lava"); c = g.attr("Col").outputs["Color"]; p = g.attr("paint").outputs["Fac"]; o = g.n("ShaderNodeTexCoord").outputs["Object"]; k = g.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 2.5, "Detail": 5.0}).outputs[0]
    b = g.n("ShaderNodeBsdfPrincipled", {"Base Color": g.mix(k, (.035, .026, .024), (.012, .010, .010)), "Roughness": .75, "Emission Color": c, "Emission Strength": g.math('MULTIPLY', p, 9.0), "Normal": g.n("ShaderNodeBump", {"Strength": .8, "Distance": .15, "Height": k}).outputs[0]}); return g.surf(b.outputs[0])
def plane(name, w, d, z, mat, x=0, y=0): return make_mesh(name, np.array([[x - w / 2, y - d / 2, z], [x + w / 2, y - d / 2, z], [x + w / 2, y + d / 2, z], [x - w / 2, y + d / 2, z]]), [[0, 1, 2, 3]], mat, smooth=False)
def mistcard(name, w, h, loc, col, st, sc=.9):
    g = make_mesh(name, np.array([[-w / 2, -1, 0], [w / 2, -1, 0], [w / 2, 1, 0], [-w / 2, 1, 0]]) * [1, h, 1], [[0, 1, 2, 3]], mist("M" + name, col, st, sc), smooth=False); g.location = loc; g.rotation_euler = (pi / 2, 0, 0); g.visible_shadow = False; return g
def rock(name, loc, r, seed, mat, vox=None, amp=.22, f=2.2, paint=None):
    r = np.array(r, float); m = r.mean(); vox = vox or m * .05
    fn = lambda p: ellipsoid(p, (0, 0, 0), r) + amp * m * nz3(p / m, seed, f, 4); o = carve(name, fn, -r * 1.35, r * 1.35, vox, mat, flat(*paint) if paint else None, gouge=m * .03, cell=m * .22, seed=seed % 7); o.location = loc; return o
def fire(L, name, loc, s=1.0, n=9, seed=1):
    e = empty(name, loc); r = np.random.default_rng(seed)
    for i in range(n):
        a = r.uniform(0, 6.28); q = r.uniform(0, .16); h = r.uniform(.35, .75) * (1 - q * 2.4); f = lathe([(0, 0), (.055, .07), (.070, .18), (.045, .36), (.018, .52), (0, .62)], 9); o = make_mesh(f"{name}.fl{i}", f[0] * [1, 1, h / .62], f[1], L.fire if i % 3 else L.fire2); o.parent = e; o.location = (q * math.cos(a), q * math.sin(a), 0); o.visible_shadow = False
    e.scale = (s,) * 3; return e
def logs(b, loc, r=.30, n=7, seed=1):
    q = np.random.default_rng(seed)
    for i in range(n): a = i / n * 6.28; b.add(tube([(loc[0] + r * math.cos(a), loc[1] + r * math.sin(a), loc[2] + .03), (loc[0] - r * .15 * math.cos(a), loc[1] - r * .15 * math.sin(a), loc[2] + .22)], [.045, .035], 9), edge=0, col=(.06, .035, .02), paint=.8)
def tufts(name, pts, L, h=.10, seed=0, cols=((.10, .20, .035), (.16, .26, .05), (.07, .15, .03)), per=5):
    r = np.random.default_rng(seed); V, F, C, k = [], [], [], 0
    for p in pts:
        for _ in range(per): a = r.uniform(0, 6.28); w = r.uniform(.006, .011); l = h * r.uniform(.6, 1.4); d = np.array([math.cos(a), math.sin(a), 0]); s = np.array([-d[1], d[0], 0]); q = p + r.normal(0, .03, 3) * [1, 1, 0]; V += [q - s * w, q + s * w, q + d * l * .35 + [0, 0, l]]; F.append([k, k + 1, k + 2]); C += [cols[r.integers(0, len(cols))]] * 3; k += 3
    return make_mesh(name, np.array(V), np.array(F), L.birch, np.array(C), .97, np.array(V), None, smooth=False)
def ball_tree(L, name, loc, s, seed, leaf=(.09, .20, .04)):
    fn = lambda p: ellipsoid(p, (0, 0, 1.35), (.55, .55, .62)) + .10 * nz3(p, seed, 7, 3); o = carve(name, fn, (-.8, -.8, .5), (.8, .8, 2.2), .035, L.birch, lambda p, n: (mixc(tuple(x * .45 for x in leaf), leaf, n[:, 2] * .6 + .5), np.full(len(p), .97)), gouge=.03, cell=.11, seed=seed % 5); o.location = loc; o.scale = (s,) * 3
    b = Batch(seed); b.add(tube([(0, 0, -.1), (.03, 0, .5), (0, .02, 1.1)], [.10, .07, .05], 9), edge=0); t = b.build(name + "t", L.oak); t.location = loc; t.scale = (s,) * 3
def cloudcut(L, n, loc, s, seed, col=(.80, .80, .76)):
    q = np.random.default_rng(seed); C = [(q.uniform(-.9, .9), q.uniform(0, .30), q.uniform(.22, .42)) for _ in range(9)]
    def f(p):
        d = box(p, (0, 0, -.05), (1.1, .04, .10), .04)
        for x, z, rr in C: d = smin(d, cyl(p, (x, 0, z), rr, .04, 1, .01), .02)
        return d
    o = carve(n, f, (-1.5, -.08, -.25), (1.5, .08, .85), .025, L.birch, flat(col, .95), gouge=.004, cell=.08, seed=seed % 5); o.location = loc; o.scale = (s,) * 3
    for i, dx in enumerate((-.6, .6)): g = make_mesh(f"{n}s{i}", *tube([(dx, 0, .2), (dx, 0, 9)], .006, 5), L.string); g.parent = o
    return o
def pebbles(b, n, box_, seed, r0=.02, r1=.07, col=None, z=0):
    r = np.random.default_rng(seed); s = lathe([(0, -1), (.75, -.6), (1, 0), (.7, .6), (0, .85)], 8)
    for _ in range(n): q = r.uniform(r0, r1); b.add((s[0] * [q, q * r.uniform(.6, 1), q * .6], s[1]), rot(rz=r.uniform(0, 3)), (r.uniform(*box_[0]), r.uniform(*box_[1]), z), col=col or (1, 1, 1), paint=.8 if col else 0, tint=.3, edge=0)
def chest(b, x, y, z, rz=0, k=1.0, open_=True):
    R = rot(rz=rz); at = lambda q: np.array([x, y, z]) + R @ (np.array(q) * k)
    for sx, sy, px, py in ((.56, .04, 0, -.17), (.56, .04, 0, .17), (.04, .34, -.27, 0), (.04, .34, .27, 0)): b.add(rbox((sx * k, sy * k, .30 * k), .01, 3, .002, b.rng), R, at((px, py, .15)), col=(.24, .10, .04), paint=.6)
    b.add(rbox((.54 * k, .32 * k, .03 * k), .006, 2), R, at((0, 0, .02)))
    for px in (-.2, .2): b.add(rbox((.045 * k, .40 * k, .32 * k), .006, 2), R, at((px, 0, .155)), col=(.55, .36, .10), paint=1)
    a = -.95 if open_ else 0
    for i in range(5): t = (i - 2) * .38; b.add(rbox((.58 * k, .10 * k, .035 * k), .008, 2), R @ rot(rx=t), at((0, .17 + (.17 * math.sin(t) + (-.17 if not open_ else .10)), .31 + .10 * math.cos(t) * (1 if not open_ else 1.4) + (.16 if open_ else 0))), col=(.24, .10, .04), paint=.6)
def coins(name, n, h, x0, x1, y0, y1, L, seed=1, r=.030, mat=None):
    q = np.random.default_rng(seed); s = lathe([(0, -.09), (.92, -.09), (1, 0), (.92, .09), (0, .09)], 10); m = len(s[0]); x, y = q.uniform(x0, x1, n), q.uniform(y0, y1, n); z = h(x, y); rr = r * q.uniform(.7, 1.25, n); V = np.empty((n, m, 3))
    for i in range(n): V[i] = (s[0] * rr[i]) @ rot(q.normal(0, .5), q.normal(0, .5), 0).T + [x[i], y[i], z[i] + .012]
    F = (s[1][None] + (np.arange(n) * m)[:, None, None]).reshape(-1, 4); return make_mesh(name, V.reshape(-1, 3), F, mat or L.gold, smooth=False)
def goblet(b, loc, k=1.0, R=None): b.add(lathe([(0, 0), (.05 * k, 0), (.045 * k, .012 * k), (.012 * k, .03 * k), (.012 * k, .09 * k), (.05 * k, .13 * k), (.060 * k, .21 * k), (.052 * k, .21 * k), (.04 * k, .14 * k), (0, .13 * k)], 20), R, loc, edge=0)
def ringmesh(L, name="ring", R=.042, r=.0075):
    a = np.linspace(0, 2 * pi, 97)[:-1]; b = np.linspace(0, 2 * pi, 25)[:-1]; A, B = np.meshgrid(a, b, indexing='ij'); rr = R + r * .55 * np.cos(B); v = np.stack([rr * np.cos(A), rr * np.sin(A), r * 1.15 * np.sin(B)], -1).reshape(-1, 3); I = np.arange(v.shape[0]).reshape(A.shape); f = np.stack([I, np.roll(I, -1, 0), np.roll(np.roll(I, -1, 0), -1, 1), np.roll(I, -1, 1)], -1).reshape(-1, 4)
    return make_mesh(name, v, f, L.ring)
def mountain_h(cx, cy, H, W, seed=1, p=1.15):
    def h(x, y): d = np.hypot((x - cx) / W, (y - cy) / (W * .8)); a = np.arctan2(y - cy, x - cx); rdg = .13 * np.sin(a * 6 + 1.2 * np.sin(d * 5) + seed) + .07 * np.sin(a * 13 + seed * 2 + 3 * d); return H * np.clip(1 - d * (1 + rdg), 0, 1) ** p + .05 * H * nz(x, y, seed, 7.0 / W, 4) * np.clip(1.25 - d, 0, 1) * np.clip(d * 4, .2, 1)
    return h
def snowcol(lo, hi, rockc=(.13, .12, .125), snow=(.78, .80, .84), base=(.12, .13, .07), bz=0): 
    def f(x, y, z, s): n = nz(x, y, 3, 2.0, 3); c = mixc(base, rockc, (z - bz) / (lo * .5 + 1e-6)); return c * (1 - np.clip((z + n * .12 * hi - lo) / (hi - lo) * (1.9 - np.clip(s, 0, 1.6)), 0, 1)[:, None]) + np.array(snow) * np.clip((z + n * .12 * hi - lo) / (hi - lo) * (1.9 - np.clip(s, 0, 1.6)), 0, 1)[:, None]
    return f

# =========================================================================== sets
def shire(L):
    def hill(p):
        d = ellipsoid(p, (0, 4.0, -.3), (5.2, 3.3, 3.55)) + .10 * nz3(p, 4, 1.3, 3); d = cut(d, box(p, (0, .4, 1.0), (2.15, 1.25, 1.95), .25), .18); d = cut(d, cyl(p, (0, 1.9, .84), .76, .55, 1), .01)
        for s in (-1, 1): d = cut(d, cyl(p, (s * 1.42, 1.9, .98), .34, .5, 1), .01)
        return d
    G, G2, E = (.115, .235, .040), (.20, .31, .065), (.24, .15, .075)
    o = carve("hill", hill, (-5.4, .55, -.2), (5.4, 6.8, 3.7), .045, L.giant, lambda p, n: (np.where(((n[:, 1] < -.72) & (np.abs(p[:, 0]) < 2.4) & (p[:, 2] < 2.6))[:, None], np.array(E, np.float32), mixc(G, G2, nz(p[:, 0], p[:, 1], 2, 1.4) * .5 + .5)), np.full(len(p), .97)), gouge=.022, cell=.16)
    v = np.array([x.co[:] for x in o.data.vertices]); nn = np.array([x.normal[:] for x in o.data.vertices]); r = np.random.default_rng(3); k = np.where((nn[:, 2] > .35) & (v[:, 1] < 4.6))[0]; tufts("grass1", v[r.choice(k, 5200)], L, .11, 1)
    gh = lambda x, y: .05 * nz(x, y, 6, 1.1, 3) - .30 * np.clip((-y - 3.6) / 4, 0, 1) ** 1.4; pathm = lambda x, y: np.abs(x - .25 * np.sin(y * .9) * np.clip(-y / 2, 0, 1)) < .40
    ground("lawn", gh, -7, 7, -8, 3, .06, L.giant, lambda x, y, z, s: np.where((pathm(x, y) & (y < 1.7))[:, None], np.array((.34, .24, .13)), mixc(G, G2, nz(x, y, 8, 1.7) * .5 + .5)), .97)
    x, y = r.uniform(-4, 4, 9000), r.uniform(-6.5, 1.3, 9000); m = ~pathm(x, y) & ~((np.abs(x) < 2.1) & (y > 1.1)); x, y = x[m], y[m]; tufts("grass2", np.c_[x, y, gh(x, y)], L, .085, 2)
    b = Batch(3); pebbles(b, 150, ((-.35, .35), (-6, 1.3)), 4, .03, .08, (.42, .37, .30), .0); b.build("stones", L.stone)
    # door + round windows
    b = Batch(5); n = 7
    for i in range(n): xx = (i - (n - 1) / 2) * .195; h = 2 * math.sqrt(max(.0, .70 ** 2 - xx ** 2)) - .02; b.timber((.188, .06, h), (xx, 1.62, .84), .008, 8, .001, col=(.05, .22, .07), paint=.96)
    b.build("door", L.pine).name = "door"; b = Batch(6); a = np.linspace(0, 2 * pi, 49); b.add(tube(np.c_[.75 * np.cos(a), 1.50 + 0 * a, .84 + .75 * np.sin(a)], .062, 12), edge=0, col=(.42, .22, .08), paint=.5)
    for s in (-1, 1): b.add(tube(np.c_[s * 1.42 + .33 * np.cos(a), 1.50 + 0 * a, .98 + .33 * np.sin(a)], .045, 10), edge=0, col=(.42, .22, .08), paint=.5); b.timber((.025, .03, .62), (s * 1.42, 1.56, .98), .005, 3, .001); b.timber((.025, .03, .62), (s * 1.42, 1.56, .98), .005, 3, .001, X_); b.timber((.80, .14, .05), (s * 1.42, 1.40, .60), .01, 3)
    # bench, fence, gate
    for z, yy in ((.36, .78), (.36, .92), (.62, 1.05), (.76, 1.06)): b.timber((.12, .035, 1.15), (-1.28, yy, z), .01, 6, .002, X_ @ rot(rz=pi / 2 if z < .5 else 0))
    for xx in (-1.75, -.80): b.timber((.06, .30, .36), (xx, .85, .18), .01, 3); b.timber((.05, .05, .82), (xx, 1.08, .41), .01, 4)
    for i in range(26):
        xx = -3.6 + i * .285
        if abs(xx) > .62: b.timber((.085, .03, .62 + .04 * math.sin(i * 2)), (xx, -2.2, .30), .012, 5, .003, col=(.62, .58, .48), paint=.9)
    for s in (-1, 1): b.timber((.05, .035, 2.95), (s * 2.12, -2.17, .42), .008, 8, .003, X_, col=(.62, .58, .48), paint=.9); b.timber((.11, .11, .85), (s * .62, -2.2, .40), .015, 5, .003, col=(.62, .58, .48), paint=.9)
    b.build("joinery", L.pine); make_mesh("knob", *lathe([(.055 * math.cos(q), .055 * math.sin(q)) for q in np.linspace(-pi / 2, pi / 2, 14)], 20), L.brass).location = (0, 1.56, .84)
    for s in (-1, 1): make_mesh(f"wglow{s}", np.array([[s * 1.42 - .4, 1.75, .6], [s * 1.42 + .4, 1.75, .6], [s * 1.42 + .4, 1.75, 1.4], [s * 1.42 - .4, 1.75, 1.4]]), [[0, 1, 2, 3]], L.window)
    fl = Batch(8); fr = np.random.default_rng(12); C = [(.75, .10, .06), (.85, .62, .08), (.80, .78, .70), (.35, .16, .55), (.85, .35, .10)]
    for i in range(170):
        s = fr.choice((-1, 1)); xx = s * fr.uniform(.85, 2.3) if i < 80 else s * fr.uniform(.8, 3.4); yy = fr.uniform(1.0, 1.35) if i < 80 else fr.uniform(-2.0, -1.75); hh = fr.uniform(.12, .32)
        if -1.9 < xx < -.7 and i < 80: continue
        fl.add(tube([(xx, yy, 0), (xx + .02, yy, hh)], .004, 5), edge=0, col=(.10, .20, .04), paint=1); fl.add(lathe([(0, .012), (.022, .010), (.036, .0), (.012, -.012), (0, -.012)], 7), rot(rx=.6), (xx + .02, yy - .01, hh), col=C[fr.integers(0, 5)], paint=1, edge=0)
    fl.build("flowers", L.birch); ball_tree(L, "oak1", (2.1, 5.0, 2.4), 1.7, 3); ball_tree(L, "oak2", (-3.9, 2.0, .1), 1.6, 5, (.13, .23, .05)); ball_tree(L, "oak3", (4.3, 1.4, .1), 1.5, 8, (.16, .22, .04))
    for i, (y, hh, c) in enumerate(((13, 2.2, (.17, .28, .08)), (17, 3.4, (.18, .27, .14)), (22, 5.0, (.20, .28, .22)))): ground(f"far{i}", lambda x, yy, y=y, hh=hh, i=i: hh * np.exp(-((yy - y) / 2.6) ** 2) * (.75 + .35 * nz(x, yy * 0, i + 3, .42, 2)) - .6, -16, 16, y - 4, y + 4, .25, L.giant, lambda x, y, z, s, c=c: mixc(tuple(q * .8 for q in c), c, nz(x, y, 5, 1.0)), .97)
    sky(27, 24, 24); [cloudcut(L, f"cloud{i}", l, s, i + 2) for i, (l, s) in enumerate((((-3.4, 20, 9.2), 1.7), ((3.2, 21, 11.5), 2.0), ((.4, 22, 14.2), 1.5)))]
    b = Batch(9); b.add(lathe([(0, 0), (.16, 0), (.14, .5), (.17, .52), (.17, .60), (.10, .60), (0, .55)], 14), None, (-1.7, 3.2, 3.0)); b.build("chimney", L.stone)
    # the little theatre: red curtain and painted arch
    def pleat(sd):
        u = np.linspace(0, 1, 120); z = np.linspace(-.6, 5.2, 14); U, Z = np.meshgrid(u, z, indexing='ij'); v = np.c_[(U * 1.75 * sd).ravel(), (.075 * np.sin(U * 62) * (1 + .3 * np.sin(Z * 1.4 + U * 9))).ravel(), Z.ravel()]; I = np.arange(U.size).reshape(U.shape); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); return make_mesh(f"curtain{'R' if sd < 0 else 'L'}", v, f, L.velvet)
    pleat(-1).location = (0, -4.6, 0); pleat(1).location = (0, -4.6, 0); b = Batch(11)
    for s in (-1, 1): b.timber((.36, .20, 5.6), (s * 1.62, -4.85, 2.0), .03, 10, .003, col=(.50, .30, .08), paint=.9); b.timber((.20, .10, 5.4), (s * 1.60, -4.98, 2.0), .03, 10, .002, col=(.30, .035, .025), paint=.95)
    b.timber((.62, .22, 4.0), (0, -4.86, 4.55), .03, 8, .002, X_, col=(.50, .30, .08), paint=.9); b.timber((.36, .10, 3.9), (0, -5.0, 4.55), .03, 8, .002, X_, col=(.30, .035, .025), paint=.95); b.timber((.50, .9, 4.4), (0, -5.0, -.32), .03, 8, .003, X_, col=(.22, .12, .05), paint=.4)
    for i in range(9): b.add(lathe([(0, -.03), (.10, -.03), (.12, 0), (.06, .05), (0, .06)], 16), rot(rx=pi / 2), ((i - 4) * .40, -5.08, 4.55), col=(.75, .52, .14), paint=1, edge=0)
    b.build("theatre", L.pine)
def bagend(L):
    b = Batch(1); r = np.random.default_rng(2); y = -4.0
    while y < 2.6: w = r.uniform(.16, .22); b.timber((w - .006, .04, 5.4), (0, y + w / 2, -.02), .006, 12, .002, np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]]), tint=.2); y += w
    b.build("floor", L.floor); b = Batch(2); R0 = 2.0; zc = .55
    for j in range(5):       # barrel vault, planks along Y
        yy = -2.9 + j * 1.35
        for i in range(27): a = -.32 + i / 26 * (pi + .64); b.timber((.27, .035, 1.34), (R0 * math.cos(a), yy, zc + R0 * math.sin(a)), .006, 5, .002, rot(ry=-(a - pi / 2)) @ rot(rx=pi / 2), tint=.22, col=(1, 1, 1))
        a = np.linspace(-.35, pi + .35, 40); b.add(tube(np.c_[(R0 - .06) * np.cos(a), 0 * a + yy - .67, zc + (R0 - .06) * np.sin(a)], .085, 10), edge=.1)
    for i in range(22): xx = -2.1 + i * .2; h = zc + math.sqrt(max(R0 ** 2 - xx ** 2, .05)); hole = abs(xx + .95) < .36; segs = [(0, h)] if not hole else [(0, 1.05), (1.72, h)]; [b.timber((.194, .04, z1 - z0), (xx, 2.45, (z0 + z1) / 2), .006, 8, .002, tint=.2) for z0, z1 in segs if z1 > z0]
    a = np.linspace(0, 2 * pi, 41); b.add(tube(np.c_[-.95 + .37 * np.cos(a), 2.38 + 0 * a, 1.38 + .37 * np.sin(a)], .055, 10), edge=0); b.timber((.03, .03, .7), (-.95, 2.42, 1.38), .005, 3); b.timber((.03, .03, .7), (-.95, 2.42, 1.38), .005, 3, .001, X_)
    b.build("vault", L.pine); make_mesh("wsky", np.array([[-1.6, 2.7, .8], [-.3, 2.7, .8], [-.3, 2.7, 2.0], [-1.6, 2.7, 2.0]]), [[0, 1, 2, 3]], L.night)
    b = Batch(3)             # stone hearth on the back wall, right
    for (w, h, x, z) in ((.24, 1.05, .25, .52), (.24, 1.05, 1.35, .52)):
        for i in range(6): b.add(rbox((w, .42, .165), .025, 2, .004, r), None, (x, 2.16, .09 + i * .175), tint=.3)
    for i in range(6): b.add(rbox((.225, .42, .20), .03, 2, .004, r), None, (.24 + i * .224, 2.16, 1.14), tint=.3)
    for i in range(10): b.add(rbox((.16, .5, .05), .02, 2, .004, r), None, (.12 + (i % 5) * .32, 1.72 + (i // 5) * .3, .02), tint=.3)
    b.build("hearth", L.stone); make_mesh("soot", np.array([[.3, 2.36, 0], [1.3, 2.36, 0], [1.3, 2.36, 1.1], [.3, 2.36, 1.1]]), [[0, 1, 2, 3]], L.black); b = Batch(4); logs(b, (.80, 2.12, .03), .20, 6); b.timber((.09, .48, 1.62), (.80, 2.10, 1.30), .02, 8, .003, X_, col=(.30, .15, .06), paint=.3)
    # mantel dressing
    for x, h, c in ((.18, .17, (.30, .05, .03)), (.24, .20, (.05, .13, .18)), (.295, .16, (.40, .27, .07)), (1.32, .18, (.08, .13, .06)), (1.38, .20, (.28, .10, .05))): b.timber((.045, .14, h), (x, 2.08, 1.345 + h / 2), .005, 3, .001, col=c, paint=.95)
    # round table, chair, stools
    b.add(lathe([(0, .60), (.60, .60), (.63, .615), (.63, .645), (.60, .66), (0, .66)], 40), None, (.62, -.25, 0), edge=.1); b.add(lathe([(0, 0), (.24, 0), (.20, .05), (.07, .10), (.06, .45), (.12, .58), (0, .60)], 20), None, (.62, -.25, 0), edge=0)
    for x, yy in ((-.2, .55), (1.40, .45), (.1, .95)): b.add(lathe([(0, .36), (.15, .36), (.16, .38), (.15, .41), (0, .41)], 20), None, (x, yy, 0), edge=.1); [b.add(tube([(x + .13 * math.cos(q), yy + .13 * math.sin(q), 0), (x + .07 * math.cos(q), yy + .07 * math.sin(q), .37)], .018, 8), edge=0) for q in (0, 2.1, 4.2)]
    for x, yy in ((.35, -.45), (.95, -.42), (.98, -.05), (.30, .02), (.62, -.60)): b.add(lathe([(0, .662), (.085, .664), (.10, .678), (.085, .672), (0, .670)], 24), None, (x, yy, 0), col=(.70, .64, .50), paint=.95, edge=0); b.add(lathe([(0, .662), (.030, .662), (.034, .74), (.028, .74), (.026, .68), (0, .68)], 14), None, (x + .13, yy + .03, 0), edge=0)
    b.build("furniture", L.pine)
    def chair(p): d = sm(box(p, (0, .20, .52), (.30, .07, .36), .06), box(p, (0, -.04, .26), (.30, .28, .09), .05), box(mir(p), (.31, -.03, .40), (.055, .27, .10), .05), k=.03); d = d + .006 * np.cos(p[..., 0] * 42) * np.cos((p[..., 2] - .1) * 42) * (p[..., 1] > .0); return np.minimum(d, box(mir(p), (.25, -.2, .08), (.03, .03, .09), .01))
    o = carve("armchair", chair, (-.40, -.36, -.02), (.40, .32, .92), .009, L.birch, flat((.36, .075, .035), .96), gouge=.003, cell=.05); o.location = (-.55, .95, 0); o.rotation_euler = (0, 0, D(38))
    n = 26; rr = np.linspace(0, 1, 9); t = np.linspace(0, 2 * pi, 49)[:-1]; RR, TT = np.meshgrid(rr, t, indexing='ij'); v = np.c_[(1.0 * RR * np.cos(TT)).ravel() + .15, (.62 * RR * np.sin(TT)).ravel() + 1.0, 0 * RR.ravel() + .008]; I = np.arange(RR.size).reshape(RR.shape); J = np.roll(I, -1, 1); f = np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4); c = np.array([(.35, .05, .03), (.60, .44, .20), (.06, .12, .16)])[(RR * 8).astype(int).ravel() % 3]; make_mesh("rug", v, f, L.birch, c, 1)
    # map of the mountain
    m = 24; U, V = np.meshgrid(np.linspace(-.5, .5, m), np.linspace(-.5, .5, m), indexing='ij'); W = .010 * np.sin(U * 9) * np.cos(V * 7) + .05 * np.clip(np.abs(U) - .43, 0, 1) * 9 * .3; v = np.c_[(U * .52).ravel(), (V * .40).ravel(), W.ravel()]; I = np.arange(m * m).reshape(m, m); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); make_mesh("map", v, f, L.parch).location = (.62, -.27, .682)
    lantern(L, "lamp").location = (1.02, .05, .665); fire(L, "hearthfire", (.80, 2.10, .10), .95); ringmesh(L).location = (.80, 1.95, 1.36)
    b = Batch(6); b.add(tube([(0, 0, 0), (0, 0, .13)], .013, 8), edge=0, col=(.10, .05, .03), paint=1); b.add(rbox((.12, .02, .022), .006, 2), None, (0, 0, .135), col=(.6, .42, .12), paint=1); o = b.build("sting.hilt", L.pine); v, f = rbox((.030, .008, .46), .002, 5); v[:, :2] *= np.clip((.24 - v[:, 2]) / .12, .04, 1)[:, None]; q = make_mesh("sting.blade", v + [0, 0, .37], f, L.steel); q.parent = o; o.location = (.80, 2.28, 1.78); o.rotation_euler = (0, D(90), 0)
def cave(L):
    rk = L.rock; gh = lambda x, y: .10 * nz(x, y, 5, 1.6, 4) + .55 * np.clip(np.abs(x) - 1.3, 0, 2) ** 1.3
    ground("floor", gh, -3.4, 3.4, -4, 7, .035, rk, lambda x, y, z, s: mixc((.09, .085, .09), (.17, .155, .15), nz(x, y, 3, 3) * .5 + .5), .6)
    def walls(p):
        c = np.hypot((p[..., 0] - .5 * np.sin(p[..., 1] * .55)) / 1.55, (p[..., 2] - .9) / 1.75); d = -(c - 1) * 1.5; return smax(d, -9 + 0 * d, .1) + .22 * nz3(p, 6, 1.9, 5)
    carve("walls", walls, (-3.6, -4.0, -.4), (3.6, 7.2, 4.6), .062, rk, lambda p, n: (mixc((.07, .068, .075), (.17, .155, .145), n[:, 2] * .5 + .5), np.full(len(p), .6)), gouge=.05, cell=.28); b = Batch(3); pebbles(b, 260, ((-1.6, 1.6), (-3.2, 5)), 3, .015, .085, (.15, .14, .135), .02); b.build("pebbles", L.stone)
    def spikes(name, pts, z, sg, seed):
        q = np.random.default_rng(seed); bb = Batch(seed)
        for x, y in pts: l = q.uniform(.4, 1.25); r0 = q.uniform(.06, .16); t = np.linspace(0, 1, 9); bb.add(tube(np.c_[x + .04 * np.sin(t * 5 + x), y + 0 * t, z + sg * l * t], r0 * (1 - t) ** .8 * (1 + .15 * np.sin(t * 22)) + .004, 9), edge=0, col=(.17, .155, .15), paint=.6)
        bb.build(name, rk)
    r = np.random.default_rng(8); spikes("stal", [(r.uniform(-1.5, 1.5), r.uniform(0, 6)) for _ in range(34)], 2.7, -1, 2)
    # --- Gollum's lake, 20 m to the right
    ox = 20; plane("lake", 26, 30, .0, water("Lake", (.006, .012, .013), .05, 1.7, .22), ox, 6); sh = lambda x, y: -.25 + .42 * np.clip((-y - .6 + .3 * np.sin((x - ox) * 1.7)) / 1.0, 0, 1) ** .8 + .06 * nz(x, y, 9, 2.6, 4); ground("shore", sh, ox - 4, ox + 4, -5, 1.2, .035, rk, lambda x, y, z, s: mixc((.07, .07, .075), (.16, .15, .14), nz(x, y, 4, 3) * .5 + .5), .6)
    for i, (x, y, rr) in enumerate(((-3.6, 3.0, (1.5, 1.6, 2.6)), (3.9, 2.4, (1.4, 1.5, 3.0)), (-4.2, 9, (2, 2, 4)), (4.6, 10, (2.2, 2, 4.4)), (0.6, 15, (5, 2, 5)), (.9, 6.6, (.9, .7, .28)))): rock(f"lrock{i}", (ox + x, y, .1), rr, i + 3, rk, None, .22, 2.4, ((.13, .12, .125), .5))
    b = Batch(5); q = np.random.default_rng(4)
    for _ in range(60): x, y = q.uniform(-4.5, 4.5), q.uniform(1.5, 13); l = q.uniform(.7, 2.2); t = np.linspace(0, 1, 9); r0 = q.uniform(.07, .22); b.add(tube(np.c_[ox + x + .04 * np.sin(t * 5), y + 0 * t, 5.2 + q.uniform(-.3, .4) - l * 1.3 * t], r0 * (1 - t) ** .8 + .004, 9), edge=0, col=(.15, .14, .14), paint=.6)
    b.build("lstal", rk); b = Batch(6); pebbles(b, 260, ((ox - 2.5, ox + 2.5), (-3.6, -.9)), 6, .015, .07, (.15, .14, .135), .16); b.build("lpeb", L.stone)
    def boat(p): h = ellipsoid(p, (0, 0, .16), (.30, .82, .26)); d = cut(h, ellipsoid(p, (0, 0, .20), (.245, .74, .24)), .01); return smax(d, p[..., 2] - .17 - .10 * (p[..., 1] / .8) ** 2, .01)
    o = carve("boat", boat, (-.34, -.88, -.14), (.34, .88, .34), .010, L.oak, None, gouge=.005, cell=.05); o.location = (ox, 5, -.02); b = Batch(7); b.timber((.44, .16, .025), (0, .12, .14), .005, 2); s = b.build("thwart", L.oak); s.parent = o
    ringmesh(L).location = (.12, -1.4, .10); lantern(L, "lamp").location = (0, 3, .2)
def hall(L):
    hp = lambda x, y: .62 * np.exp(-((x + 1.9) / 1.6) ** 2 - ((y - 2.6) / 2.0) ** 2) + 1.25 * np.exp(-((x - 2.4) / 2.0) ** 2 - ((y - 4.6) / 2.2) ** 2) + 1.7 * np.exp(-((x + .8) / 3.0) ** 2 - ((y - 8.2) / 2.2) ** 2) + .10 * nz(x, y, 5, 1.6, 4) + .06; h2 = lambda x, y: hp(x, y) * np.clip((y + 3.6) / 2.4, 0, 1) - .10 * np.clip((-y - 1.0) / 2, 0, 1)
    ground("hoard", h2, -6, 6, -4, 11, .045, L.goldheap, None); coins("coins", 15000, h2, -4.6, 4.6, -2.6, 8.5, L, 3, .036); coins("coins2", 5200, h2, -2.4, 2.4, -2.6, 1.8, L, 4, .026)
    b = Batch(2); r = np.random.default_rng(3); g = Batch(4); GC = [(.65, .02, .03), (.03, .40, .14), (.05, .14, .60), (.80, .80, .78), (.45, .05, .5)]
    for i in range(70): x, y = r.uniform(-4, 4), r.uniform(-1.6, 7); z = float(h2(x, y)); goblet(b, (x, y, z - .02), r.uniform(.8, 1.9), rot(r.uniform(-1.3, 1.3), r.uniform(-1.3, 1.3), 0)) if i % 3 else b.add(lathe([(0, 0), (.16, .01), (.21, .045), (.20, .05), (.14, .02), (0, .015)], 26), rot(r.uniform(-1, 1), r.uniform(-1, 1), 0), (x, y, z + .02), edge=0)
    b.build("vessels", L.gold)
    for i in range(420): x, y = r.uniform(-3.6, 3.6), r.uniform(-2, 6); q = r.uniform(.016, .042); g.add(lathe([(0, -1), (.8, -.45), (1, 0), (.7, .55), (0, .65)], 7), rot(r.uniform(-1, 1), r.uniform(-1, 1)) * q, (x, y, float(h2(x, y)) + .02), col=GC[r.integers(0, 5)], paint=1, edge=0)
    g.build("gems", L.gem); b = Batch(5); chest(b, 1.35, .7, float(h2(1.35, .7)) - .06, -.4, 1.1); chest(b, -1.7, .3, float(h2(-1.7, .3)) - .10, .5, 1.0); chest(b, 2.6, 2.6, float(h2(2.6, 2.6)) - .1, -.8, 1.2); b.build("chests", L.pine)
    b = Batch(6)             # dwarven pillars and back wall
    for x, y in ((-3.4, 2.4), (3.6, 1.9), (-3.9, 6.4), (4.1, 6.2), (-4.2, 10.4), (4.3, 10.4)):
        b.add(rbox((1.15, 1.15, .5), .05, 2), None, (x, y, .2)); b.add(lathe([(.46, 0), (.42, .1), (.40, 7.0), (.50, 7.3)], 8), rot(rz=.39), (x, y, .4), edge=.0)
        for z in (1.2, 1.32, 3.6, 3.72): b.add(lathe([(.40, 0), (.47, .0), (.47, .08), (.40, .08)], 8), rot(rz=.39), (x, y, z + .4), edge=.3)
    r = np.random.default_rng(5)
    for j in range(11):
        for i in range(12): b.add(rbox((1.08, .30, .80), .05, 2, .006, r), None, (-6.3 + i * 1.12 + (j % 2) * .5, 12.4 + r.uniform(-.05, .05), .4 + j * .83), tint=.3)
    for j in range(5):
        for i in range(9):
            if 2 <= j <= 3 and 3 <= i <= 4: continue
            b.add(rbox((.30, 1.05, .80), .05, 2, .006, r), None, (-5.3, -3 + i * 1.10 + (j % 2) * .5, .4 + j * .83), tint=.3)
    b.build("masonry", L.stone); plane("roof", 16, 22, 9.4, L.black, 0, 4); ringmesh(L).location = (0, 0, -5); a = lathe([(0, -1), (.45, -.85), (.85, -.4), (1, .05), (.8, .5), (.45, .75), (0, .85)], 9); o = make_mesh("arkenstone", a[0] * .085, a[1], L.ark, smooth=False); o.location = (0, 0, -5)
def mountain(L):
    H = 13.0; h = mountain_h(.4, 34, H, 14.5, 2, 1.05); ground("peak", lambda x, y: h(x, y) - .4, -20, 21, 21, 46, .13, L.giant, snowcol(6.0, 12, (.15, .135, .13), base=(.17, .15, .08)), .95, .2)
    for i, (x, y, hh, w) in enumerate(((-15, 46, 6, 11), (15, 50, 7, 12), (4, 56, 5, 12))): q = mountain_h(x, y, hh, w, i + 5); ground(f"range{i}", lambda a, c, q=q: q(a, c) - .3, x - w, x + w, y - w * .8, y + w * .8, .3, L.giant, snowcol(3.2, 6, (.16, .16, .18)), .95, .2)
    gh = lambda x, y: .10 * nz(x, y, 4, .9, 4) + .9 * np.clip((np.abs(x + .3) - 3.2) / 5, 0, 1) ** 1.3 * np.clip((y + 2) / 6, 0, 1) - .22 * np.exp(-((x - 1.6 - .8 * np.sin(y * .32)) / .55) ** 2); C1, C2 = (.17, .13, .065), (.25, .20, .10)
    ground("valley", gh, -11, 11, -7, 25, .085, L.giant, lambda x, y, z, s: mixc(C1, C2, nz(x, y, 6, 1.1) * .6 + .5), .95, .3); plane("river", 5, 34, -.10, water("RiverW", (.03, .05, .06), .06, 3.0, .3), 1.6, 9); r = np.random.default_rng(4); x, y = r.uniform(-6, 6, 5200), r.uniform(-5, 10, 5200); m = np.abs(x - 1.6 - .8 * np.sin(y * .32)) > .8; tufts("grass", np.c_[x, y, gh(x, y)][m], L, .10, 3, ((.30, .23, .10), (.22, .18, .07), (.35, .28, .13)), 4)
    b = Batch(5); pebbles(b, 260, ((-5, 5), (-4, 9)), 9, .04, .20, (.20, .18, .165), .03); b.build("boulders", L.stone); b = Batch(6)      # front gate
    for s in (-1, 1): b.add(rbox((.55, .7, 2.7), .05, 4, .01, r), None, (.4 + s * 1.05, 23.6, 1.5)); b.add(rbox((.8, .85, .35), .05, 2), None, (.4 + s * 1.05, 23.55, 2.95)); b.add(lathe([(0, 0), (.26, 0), (.22, .2), (.24, .8), (.30, 1.2), (.20, 1.45), (.22, 1.7), (.12, 1.95), (0, 2.0)], 10), None, (.4 + s * 1.9, 23.2, .3))
    for i in range(9): a = i / 8 * pi; b.add(rbox((.42, .75, .5), .05, 2, .01, r), rot(ry=pi / 2 - a), (.4 + 1.05 * math.cos(a), 23.55, 2.95 + 1.0 * math.sin(a)), tint=.3)
    b.build("gate", L.stone); plane("gd", .01, .01, -9, L.black); make_mesh("gatehole", np.array([[-.6, 23.75, 0], [1.4, 23.75, 0], [1.4, 23.75, 3.9], [-.6, 23.75, 3.9]]), [[0, 1, 2, 3]], L.gatehole); sky(58, 48, 40, -4); [cloudcut(L, f"cloud{i}", l, s, i + 11) for i, (l, s) in enumerate((((-6, 30, 11.5), 2.4), ((7, 31, 9.5), 2.2)))]; mistcard("mist0", 40, 1.6, (0, 20, 1.2), (.30, .33, .38), .30)
    rl = lambda sg: (lambda x, y: 2.2 * np.clip((sg * x - 2.2) / 3.4, 0, 1) ** 1.1 * np.exp(-((y - 6.5) / 3.6) ** 2) + .05 * nz(x, y, 7, 2.2, 4) - .10); [ground(f"ridge{n}", rl(sg), *((-9, -1.6) if sg < 0 else (1.6, 9)), .5, 12.5, .07, L.giant, lambda x, y, z, s: mixc((.16, .13, .085), (.24, .20, .12), nz(x, y, 6, 1.6) * .6 + .5), .95, .3) for n, sg in (("L", -1), ("R", 1))]
def forest(L):
    def trunk(seed):
        r = np.random.default_rng(seed); w = r.uniform(-.25, .25, (6, 2)); w[0] = 0; z = np.linspace(-.3, 6.5, 6); R = np.array([.50, .36, .32, .29, .27, .25])
        def f(p):
            d = chain(p, [(w[i, 0], w[i, 1], z[i], R[i]) for i in range(6)], .15); a0 = r.uniform(0, 1) if False else seed * .7
            for k in range(6): a = a0 + k * 1.047; d = smin(d, chain(p, [(.18 * math.cos(a), .18 * math.sin(a), .75, .17), (.52 * math.cos(a), .52 * math.sin(a), .20, .13), (1.05 * math.cos(a + .25), 1.05 * math.sin(a + .25), -.04, .07)], .1), .14)
            for (zz, a, l) in ((3.0, seed, 1.1), (4.0, seed + 2.2, 1.3), (4.9, seed + 4, 1.0)): d = smin(d, chain(p, [(0, 0, zz, .13), (l * .5 * math.cos(a), l * .5 * math.sin(a), zz + .25, .09), (l * math.cos(a + .3), l * math.sin(a + .3), zz + .20, .05), (l * 1.35 * math.cos(a + .5), l * 1.35 * math.sin(a + .5), zz + .5, .02)], .05), .08)
            an = np.arctan2(p[..., 1], p[..., 0]); return d + .022 * np.sin(an * 17 + p[..., 2] * 2.2 + 2 * np.sin(p[..., 2] * 1.7)) + .03 * nz3(p, seed, 4, 3)
        return carve(f"trunk{seed}", f, (-1.75, -1.75, -.15), (1.75, 1.75, 6.0), .036, L.bark, lambda p, n: (mixc((.045, .040, .036), (.075, .095, .045), n[:, 2] * 1.2 + .1 + .5 * nz(p[:, 0] * 3, p[:, 2] * 2, 3)), np.full(len(p), .7)), gouge=.018, cell=.15, seed=seed)
    T = [trunk(i) for i in (1, 2, 3)]; r = np.random.default_rng(6); spots = [(-2.0, 2.4), (2.15, 2.0), (-3.1, 5.2), (3.2, 5.4), (-1.5, 7.6), (1.75, 7.9), (.1, 11.5), (-4.2, 9.5), (4.4, 9.2), (-2.6, 13), (2.9, 13.5), (-2.9, -1.2), (3.1, -1.5), (-5.2, 2.8), (5.4, 2.6)]
    for i, (x, y) in enumerate(spots): o = T[i % 3] if i < 3 else sub(T[i % 3], f"tree{i}"); o.location = (x, y, 0); o.rotation_euler = (0, 0, r.uniform(0, 6)); s = r.uniform(.9, 1.35); o.scale = (s, s, s * r.uniform(.95, 1.15))
    gh = lambda x, y: .07 * nz(x, y, 4, 1.3, 4); ground("floor", gh, -8, 8, -6, 16, .06, L.giant, lambda x, y, z, s: mixc((.055, .045, .028), (.075, .080, .030), nz(x, y, 6, 1.5) * .7 + .4), .95, .3)
    n = 5200; x, y = r.uniform(-4.5, 4.5, n), r.uniform(-5, 10, n); lf = np.array([[0, -1, 0], [.45, -.1, .12], [0, 1, 0], [-.45, -.1, .12]]); V = np.vstack([(lf * r.uniform(.025, .055)) @ rot(r.normal(0, .4), r.normal(0, .4), r.uniform(0, 6)).T + [x[i], y[i], gh(x[i], y[i]) + .015] for i in range(n)]); PAL = np.array([(.16, .07, .02), (.10, .055, .02), (.20, .11, .03), (.07, .075, .025)]); make_mesh("leaves", V, np.arange(n * 4).reshape(-1, 4), L.birch, np.repeat(PAL[r.integers(0, 4, n)], 4, 0), .97, smooth=False)
    sky(18, 16, 14); [mistcard(f"mist{i}", 16, h, (0, y, h * .7), (.16, .22, .20), s, .7) for i, (y, h, s) in enumerate(((10.2, 2.6, .55), (6.4, 1.8, .34), (3.2, .9, .20)))]
    b = Batch(8); logs(b, (0, 1.2, 0), .36, 8); [b.add(tube([(xx, yy, .13), (xx + dx, yy + .1, .14)], .15, 12), edge=0) for xx, yy, dx in ((-1.75, .5, .8), (.95, .5, .8))]; b.build("logs", L.oak); fire(L, "campfire", (0, 1.2, .05), 1.35, 12)
    b = Batch(9); rr = np.random.default_rng(2)           # webs
    for cx, cy, cz, R, tilt in ((-.95, 3.1, 2.35, 1.15, .3), (1.25, 4.3, 2.8, 1.3, -.35), (.1, 6.2, 2.4, 1.5, 0)):
        M = rot(rz=tilt); S_ = [(R * rr.uniform(.85, 1.15), i / 13 * 2 * pi + rr.uniform(-.1, .1)) for i in range(13)]; P3 = lambda q, a: np.array([cx, cy, cz]) + M @ np.array([q * math.cos(a), .06 * math.sin(q * 3), q * math.sin(a)])
        for q, a in S_: b.add(tube([P3(0, a), P3(q * .5, a), P3(q * 1.25, a)], .0045, 4), edge=0)
        for k in range(1, 9): 
            for (q0, a0), (q1, a1) in zip(S_, S_[1:] + S_[:1]): e0, e1 = P3(q0 * k / 9, a0), P3(q1 * k / 9, a1); b.add(tube([e0, (e0 + e1) / 2 * 1.0 - [0, 0, .010 * k], e1], .0032, 4), edge=0)
    b.build("webs", L.silk)
    coc = lambda p: sm(ellipsoid(p, (0, 0, -.05), (.21, .20, .48)), ellipsoid(p, (0, 0, .36), (.155, .155, .17)), k=.10) + .012 * np.sin(p[..., 2] * 60 + 5 * np.arctan2(p[..., 1], p[..., 0])) + .010 * np.sin(p[..., 2] * 47 - 4 * np.arctan2(p[..., 1], p[..., 0]))
    c = carve("cocoon0", coc, (-.26, -.26, -.58), (.26, .26, .56), .010, L.silkw, None, gouge=.002, cell=.03)
    for i in range(1, 6): sub(c, f"cocoon{i}")
def river(L):
    plane("water", 16, 40, 0, water("Stream", (.018, .040, .038), .06, 2.6, .55), 0, 8); gh = lambda x, y: -.45 + 1.15 * np.clip((np.abs(x - .5 * np.sin(y * .35)) - 1.75) / 1.1, 0, 1) ** .8 + .09 * nz(x, y, 4, 1.8, 4); ground("banks", gh, -8, 8, -6, 24, .06, L.giant, lambda x, y, z, s: mixc((.10, .085, .06), (.10, .17, .045), (z + .05) * 2.6), .95, .3)
    b = Batch(3); r = np.random.default_rng(5)
    for i in range(130): y = r.uniform(-5, 15); s = r.choice((-1, 1)); x = .5 * math.sin(y * .35) + s * r.uniform(1.55, 2.2); q = r.uniform(.08, .26); a = lathe([(0, -1), (.75, -.6), (1, 0), (.7, .6), (0, .85)], 9); b.add((a[0] * [q, q * .8, q * .7], a[1]), rot(r.uniform(-.3, .3), 0, r.uniform(0, 3)), (x, y, .04), col=(.20, .19, .17), paint=.6, tint=.3, edge=0)
    b.build("boulders", L.stone); x, y = r.uniform(-5, 5, 7000), r.uniform(-4, 14, 7000); z = gh(x, y); m = z > .25; tufts("grass", np.c_[x, y, z][m], L, .13, 3)
    for i, (x, y, s) in enumerate(((-3.1, 2.6, 1.6), (3.2, 1.6, 1.7), (-3.4, 6, 2.0), (3.6, 5.5, 2.1), (-3.6, 10, 2.2), (3.4, 10, 2.3), (-2.2, 14.5, 2.4), (2.4, 15, 2.5), (.2, 18, 2.8), (-4.6, 4, 2.2), (4.8, 3.6, 2.2))): ball_tree(L, f"tree{i}", (x, y, .4), s, i + 2, [(.08, .17, .04), (.15, .19, .04), (.10, .15, .05)][i % 3])
    sky(26, 20, 20); mistcard("mist0", 16, 1.2, (0, 13, 1.0), (.42, .46, .40), .35)
    def barrel(i):
        e = empty(f"barrel{i}"); b = Batch(20 + i)
        for k in range(16): a = k / 16 * 2 * pi; t = np.linspace(-1, 1, 9); R = .27 - .055 * t ** 2; v, f = rbox((.105, .026, .80), .006, 8); w = (.27 - .055 * (v[:, 2] / .40) ** 2); v[:, 0] *= w / .27; v[:, 1] += w; b.add((v, f), rot(rz=a), (0, 0, .10), tint=.2)
        b.add(lathe([(0, -.26), (.215, -.26), (.215, -.23), (0, -.23)], 20), edge=0); o = b.build(f"barrel{i}.staves", L.pine); o.parent = e; b = Batch(40)
        for z in (-.20, .02, .20, .42): R = .285 - .055 * ((z - .1) / .40) ** 2; b.add(lathe([(R, -.018), (R + .008, -.018), (R + .008, .018), (R, .018)], 32), None, (0, 0, z), edge=0)
        o = b.build(f"barrel{i}.hoops", L.iron); o.parent = e
    [barrel(i) for i in range(8)]
def laketown(L):
    plane("water", 60, 70, 0, water("LakeW", (.012, .026, .034), .055, 1.5, .30), 0, 16); H = [(-2.35, 3.2, .30, 1.5, 1.35, 1.35, 4), (2.45, 3.6, -.28, 1.6, 1.5, 1.4, 5), (-2.9, 7.2, .2, 1.9, 1.6, 1.8, 6), (2.7, 7.8, -.15, 1.8, 1.9, 1.7, 7), (-.3, 10.8, .05, 2.1, 1.7, 2.3, 8), (-4.9, 5.2, .5, 1.7, 1.4, 1.5, 9), (4.9, 5.8, -.5, 1.8, 1.5, 1.6, 10)]; P = Batch(4); r = np.random.default_rng(8)
    for i, (x, y, rz, W, HH, pk, sd) in enumerate(H):
        house(L, f"h{i}", W, HH, pk, (-.42, .12, .55, 1.02), (.26, .60, .04, .95), W > 1.75, 1.0, sd, (x, y, .75), rz, r.uniform(-.03, .03), 1.7)
        for dx in np.linspace(-W / 2, W / 2, 4):
            for dy in (.0, .85, 1.6): P.add(tube([(x + dx, y + dy, -.8), (x + dx + .01, y + dy, .78)], .055, 9), edge=0)
    def deck(x0, y0, x1, y1, w=.75, z=.72):
        l = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); n = int(l / .15)
        for i in range(n): u = (i + .5) / n; P.timber((.138, .035, w * r.uniform(.94, 1.05)), (x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z + r.uniform(-.004, .004)), .008, 5, .003, rot(rz=a) @ np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]]), tint=.3)
        for i in range(int(l / .9) + 1): 
            for s in (-1, 1): u = i * .9 / l; q = np.array([x0 + (x1 - x0) * u - s * math.sin(a) * w * .47, y0 + (y1 - y0) * u + s * math.cos(a) * w * .47]); P.add(tube([(*q, -.8), (*q, z + .0)], .045, 8), edge=0)
    deck(-1.9, 2.55, 2.2, 2.75, .85); deck(.1, -3.5, .1, 2.5, 1.0); deck(-1.0, 2.8, -1.0, 9.8, .8); deck(1.2, 2.9, 1.2, 10, .7); deck(-1.0, 6.6, 1.2, 6.7, .7); P.build("piles", L.street)
    m = mountain_h(1.0, 48, 15, 17, 2, 1.05); ground("peak", lambda x, y: m(x, y) - .6, -19, 21, 34, 62, .24, L.giant, snowcol(7, 14, (.15, .14, .15), base=(.13, .13, .10)), .95, .2); [ground(f"shore{i}", lambda x, y, s=s: 1.7 * np.clip((s * x - 9) / 9, 0, 1) + .2 * nz(x, y, 3, .7, 4) - .3, *((9, 32) if s > 0 else (-32, -9)), 14, 42, .3, L.giant, lambda x, y, z, s: mixc((.09, .10, .06), (.13, .15, .07), nz(x, y, 5, .8) + .4), .95, .2) for i, s in enumerate((-1, 1))]
    sky(66, 56, 46, -5); mistcard("mist0", 50, 1.7, (0, 28, 1.3), (.30, .34, .38), .40)
    for i, (x, y, z, s) in enumerate(((-2.35, 3.0, 2.3, 1.5), (2.5, 3.4, 2.5, 1.7), (-2.9, 7.0, 3.1, 2.0), (2.7, 7.6, 3.3, 2.0), (-.3, 10.6, 3.4, 2.4), (-4.9, 5.0, 2.7, 1.8), (4.9, 5.6, 2.8, 1.8), (-1.5, 2.75, .8, .9), (1.7, 2.7, .8, .9))): fire(L, f"blaze{i}", (x, y, z), s, 10, i)
    def boat(p): h = ellipsoid(p, (0, 0, .24), (.46, 1.45, .36)); d = cut(h, ellipsoid(p, (0, 0, .30), (.40, 1.36, .34)), .01); return smax(d, p[..., 2] - .24 - .20 * (p[..., 1] / 1.4) ** 2, .01)
    o = carve("boat", boat, (-.50, -1.5, -.16), (.50, 1.5, .52), .016, L.oak, None, gouge=.008, cell=.08); o.location = (-1.6, -.8, 0)
    b = Batch(9); [b.add(tube([(xx, yy, .7), (xx, yy, 1.75)], .03, 8), edge=0) for xx, yy in ((-.42, 1.6), (.62, 1.6), (-.42, -1.2), (.62, -1.2))]; b.build("posts", L.oak); [lantern(L, f"lamp{i}").__setattr__("location", l) for i, l in enumerate(((-.42, 1.6, 1.74), (.62, 1.6, 1.74), (-.42, -1.2, 1.74)))]
def skyset(L):
    for i, (x, y, hh, w) in enumerate(((-5.5, 13, 9, 7), (5.2, 17, 11, 8.5), (-1.0, 25, 12, 10), (-13, 24, 9, 9), (12, 28, 11, 10), (2.0, 7.5, 4.5, 4.2))): q = mountain_h(x, y, hh, w, i + 2); ground(f"peak{i}", lambda a, c, q=q: q(a, c) - 6, x - w, x + w, y - w * .8, y + w * .8, w * .013, L.giant, snowcol(-1.8, 1.5 + i * .3, (.14, .13, .145), bz=-6), .95, .2)
    sky(40, 34, 30, -14); [cloudcut(L, f"cloud{i}", l, s, i + 4, (.85, .74, .62)) for i, (l, s) in enumerate((((-2.4, 6, -1.6), 1.3), ((2.6, 9, -.9), 1.6), ((-3.6, 14, 2.6), 2.0), ((4.2, 20, 5.0), 2.6), ((-.6, 4.2, -2.6), 1.4)))]; [mistcard(f"mist{i}", 40, h, (0, y, z), (.60, .46, .36), s, .5) for i, (y, z, h, s) in enumerate(((11, -4.2, 2.2, .7), (20, -3.2, 2.6, .6)))]
def tent(L):
    a, z = np.linspace(0, 2 * pi, 181)[:-1], np.linspace(0, 1, 26); A, Z = np.meshgrid(a, z, indexing='ij'); R = np.where(Z < .5, 2.6, 2.6 * (1 - (Z - .5) * 1.85)); R = R + .06 * np.sin(A * 22) * (.6 + Z) ; H = np.where(Z < .5, Z * 2 * 1.7, 1.7 + (Z - .5) * 2 * 1.7); v = np.c_[(R * np.cos(A)).ravel(), (R * np.sin(A) * .9 + .6).ravel(), H.ravel()]; I = np.arange(A.size).reshape(A.shape); J = np.roll(I, -1, 0); f = np.stack([I[:, :-1], J[:, :-1], J[:, 1:], I[:, 1:]], -1).reshape(-1, 4); c = v[f].mean(1); f = f[~((c[:, 1] < -.9))]
    make_mesh("cloth", v, f, L.canvas); ground("floor", lambda x, y: .03 * nz(x, y, 4, 2.4, 4), -4, 4, -6, 4, .05, L.giant, lambda x, y, z, s: mixc((.10, .08, .045), (.16, .14, .07), nz(x, y, 6, 1.5) * .7 + .4), .95, .3); b = Batch(3)
    b.timber((.09, .09, 3.6), (0, 1.0, 1.8), .02, 8, .004); [b.timber((.07, .07, 1.8), (s * 2.2, 1.0, .9), .02, 6, .004) for s in (-1, 1)]; b.timber((.72, .07, 1.35), (.95, .45, .60), .012, 8, .003, X_ @ rot(rz=pi / 2)); [b.add(tube([(.95 + sx * .55, .45 + sy * .26, 0), (.95 + sx * .50, .45 + sy * .22, .58)], .032, 8), edge=0) for sx in (-1, 1) for sy in (-1, 1)]; chest(b, -1.55, 1.3, 0, .5, 1.1, False); b.build("furn", L.pine)
    def bed(p): return sm(box(p, (0, 0, .30), (.42, .98, .10), .05), box(p, (0, .80, .44), (.34, .17, .09), .08), k=.04) + .006 * np.sin(p[..., 1] * 26 + np.sin(p[..., 0] * 11) * 2)
    o = carve("bed", bed, (-.5, -1.05, .15), (.5, 1.05, .6), .013, L.birch, lambda p, n: (np.where((p[:, 1] > .55)[:, None], np.array((.62, .57, .46), np.float32), np.array((.30, .22, .13), np.float32)), np.full(len(p), .95)), gouge=.004, cell=.06); b = Batch(4); [b.timber((.09, .09, .5), (sx * .40, sy * .92, .22), .015, 3) for sx in (-1, 1) for sy in (-1, 1)]; q = b.build("bedlegs", L.pine); q.parent = o
    bl = lambda p: smax(np.abs(ellipsoid(p, (0, 0, 0), (.44, .80, .26)) + .012 * np.sin(p[..., 1] * 21 + p[..., 0] * 13)) - .012, -p[..., 2] - .03, .01); w = carve("blanket", bl, (-.5, -.86, -.06), (.5, .86, .32), .013, L.birch, flat((.09, .16, .32), .96), gouge=.004, cell=.05); w.parent = o; w.location = (0, -.42, .40)
    lantern(L, "lamp").location = (1.35, .52, .635); a = lathe([(0, -1), (.45, -.85), (.85, -.4), (1, .05), (.8, .5), (.45, .75), (0, .85)], 9); make_mesh("arkenstone", a[0] * .085, a[1], L.ark, smooth=False).location = (0, 0, -5)
def mordor(L):
    m = mountain_h(1.2, 30, 11, 12, 4, .85)
    def vh(x, y): return np.minimum(m(x, y), 9.0 + .25 * nz(x, y, 3, 2, 3)) - .4
    def lc(x, y, z, s): a = np.arctan2(y - 30, x - 1.2); d = np.hypot(x - 1.2, y - 30); v = np.abs(np.sin(a * 5 + 1.1 * np.sin(d * .9) + .6 * nz(x, y, 5, .9, 3))); return np.where(((v < .055 + .10 * np.clip(z - 6, 0, 3) / 3) | (z > 8.35))[:, None], np.array((1, .23, .03)), np.array((.02, .016, .015)))
    o = ground("doom", vh, -13, 15, 19, 41, .11, L.lava, lc, .0, .2); v = np.array([q.co[:] for q in o.data.vertices]); c = np.array([q.color[:3] for q in o.data.attributes["Col"].data]); hot = (c[:, 0] > .5).astype(np.float32) * np.clip((v[:, 2] + 1) / 6, 0, 1); o.data.attributes["paint"].data.foreach_set("value", hot)
    for k, (y, h0, sd) in enumerate(((16, 2.6, 3), (11.5, 1.7, 7))): ground(f"crag{k}", lambda x, yy, y=y, h0=h0, sd=sd: h0 * np.exp(-((yy - y) / 1.0) ** 2) * np.abs(nz(x, 0 * yy, sd, 1.1, 5)) ** .7 * (.4 + np.abs(x) / 5) - .3, -14, 14, y - 2.4, y + 2.4, .07, L.lava, lambda x, y, z, s: np.tile((.02, .016, .015), (len(x), 1)), .0, .3)
    ground("ash", lambda x, y: .12 * nz(x, y, 5, 1.3, 5) + .35 * np.clip(np.abs(x) - 1.0, 0, 3) - .02 * (y + 3), -7, 7, -5, 13, .055, L.ash, lambda x, y, z, s: mixc((.045, .038, .036), (.085, .07, .062), nz(x, y, 6, 2) * .6 + .5), .9, .3); b = Batch(4); pebbles(b, 320, ((-4, 4), (-3, 9)), 4, .03, .16, (.06, .05, .048), .06); b.build("cinders", L.stone); sky(46, 36, 32, -6); mistcard("mist0", 36, 2.6, (0, 17.5, 2.0), (.55, .12, .03), .42, .5); mistcard("smoke", 9, 6, (1.2, 27, 13), (.30, .07, .03), .8, .5); ringmesh(L).location = (0, 0, -5)
def wlib(L):
    L.velvet = wood("Velvet", (.42, .02, .018), (.22, .008, .010), .5, .7, bump=.4); L.rock = wood("Rock", (.10, .095, .10), (.045, .043, .048), .5, .55, bump=.9, ring=.25); L.bark = wood("Bark", (.085, .062, .042), (.030, .022, .016), .5, .7, bump=1.0, ring=.6); L.ash = wood("Ash", (.07, .058, .052), (.03, .025, .023), .4, .8, bump=.9, ring=.3)
    L.goldheap = simple("GoldHeap", (.80, .44, .10), .36, 1.0, .55); L.ring = simple("OneRing", (1.0, .60, .17), .10, 1.0); L.silk = simple("Silk", (.70, .70, .68), .5); L.silkw = wood("SilkWrap", (.66, .64, .58), (.42, .40, .35), .6, .7, bump=.5); L.parch = wood("Parchment", (.72, .55, .32), (.55, .38, .19), .7, .8, bump=.2)
    L.lava = lavamat(); L.gatehole = glow("GateHole", (1, .45, .12), .02); L.fire = ghost("FireA", (1, .42, .06), .62, 7.0); L.fire2 = ghost("FireB", (1, .16, .02), .55, 5.0); g = NT("Ark"); f = g.n("ShaderNodeLayerWeight", {0: .35}).outputs[1]; c = g.mix(f, (.75, .88, 1), (.55, .35, 1)); L.ark = g.surf(g.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .05, "Emission Color": c, "Emission Strength": 2.6, "Coat Weight": 1.0}).outputs[0])
    g = NT("Canvas"); o = g.n("ShaderNodeTexCoord").outputs["Object"]; k = g.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 3.0, "Detail": 5.0}).outputs[0]; c = g.mix(k, (.42, .33, .20), (.27, .20, .11)); m = g.n("ShaderNodeMixShader", {0: .3}); g.t.links.new(g.n("ShaderNodeBsdfDiffuse", {"Color": c}).outputs[0], m.inputs[1]); g.t.links.new(g.n("ShaderNodeBsdfTranslucent", {"Color": c}).outputs[0], m.inputs[2]); L.canvas = g.surf(m.outputs[0]); return L
W = dict(shire=shire, bagend=bagend, cave=cave, hall=hall, mountain=mountain, forest=forest, river=river, laketown=laketown, sky=skyset, tent=tent, mordor=mordor)
if __name__ == "__main__":
    import time; t0 = time.time(); w, out = sys.argv[1], sys.argv[2]; reset(); world((.1, .1, .1), .3); L = wlib(hlib(ST.extra(library()))); W[w](L); dust_mesh(L)
    bpy.context.view_layer.update(); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out), compress=False); print("SET", w, round(time.time() - t0, 1), sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'))
