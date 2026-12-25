"""Miniature sets: the carver's workshop, the rainy lane, the hand above."""
import math, numpy as np, bpy
from sculpt import *; from materials import *; from puppet import Puppet, hand_sdf, GRIP, D
from stage import light
pi = math.pi
def place(o, loc=(0, 0, 0), R=(0, 0, 0), parent=None, name=None):
    o.location = loc; o.rotation_euler = R; o.parent = parent
    if name: o.name = name
    return o
def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.parent = parent; e.empty_display_size = .05; return e

# ------------------------------------------------------------------ props
def lantern(L, name):
    e = empty(name)
    prof = [(0, 0), (.062, 0), (.066, .006), (.060, .016), (.050, .022), (.052, .040), (.046, .050), (.030, .056), (.022, .062), (.0, .062)]
    place(make_mesh(name + ".base", *lathe(prof, 28), L.brass), parent=e)
    top = [(0, .178), (.044, .178), (.050, .184), (.036, .200), (.022, .206), (.024, .222), (.012, .232), (0, .234)]
    place(make_mesh(name + ".cap", *lathe(top, 28), L.brass), parent=e)
    for i in range(4):
        a = i * pi / 2 + .4; pts = [(.050 * math.cos(a), .050 * math.sin(a), .04), (.058 * math.cos(a), .058 * math.sin(a), .10), (.046 * math.cos(a), .046 * math.sin(a), .182)]
        place(make_mesh(f"{name}.wire{i}", *tube(pts, .0026, 6), L.brass), parent=e)
    t = np.linspace(0, pi, 20); place(make_mesh(name + ".bail", *tube(np.c_[.058 * np.cos(t), 0 * t, .185 + .115 * np.sin(t)], .0026, 6), L.brass), parent=e)
    fl = lathe([(0, 0), (.007, .006), (.0095, .016), (.007, .034), (.0025, .052), (0, .060)], 14); place(make_mesh(name + ".flame", *fl, L.flame), (0, 0, .070), parent=e)
    gl = lathe([(.034, .058), (.044, .085), (.042, .125), (.032, .165), (.031, .180)], 28); place(make_mesh(name + ".glass", *gl, L.glass), parent=e)
    l = light('POINT', (0, 0, .105), None, 30, (1, .56, .22), .035); l.name = name + ".light"; l.parent = e
    for o in (n for n in e.children if ".glass" in n.name or ".flame" in n.name): o.visible_shadow = False
    return e
def mallet(L):
    e = empty("mallet"); b = Batch(3)
    b.add(lathe([(0, -.13), (.010, -.13), (.0125, -.12), (.0115, -.06), (.0135, 0), (.0105, .08), (.0105, .15), (0, .15)], 18), rot(rx=pi / 2), col=(1, 1, 1), edge=0)
    b.add(lathe([(0, -.062), (.036, -.062), (.041, -.055), (.043, 0), (.041, .055), (.036, .062), (0, .062)], 28), rot(ry=pi / 2), (0, -.145, 0), edge=.1)
    place(b.build("mallet.mesh", L.pine), parent=e); return e
def chisel(L, name="chisel"):
    """blade toward +Y, handle centred at origin"""
    e = empty(name); b = Batch(4)
    b.add(lathe([(0, -.062), (.011, -.062), (.0145, -.054), (.0135, -.02), (.0155, .015), (.0110, .048), (.0085, .055), (0, .055)], 18), rot(rx=-pi / 2), edge=0, col=(.45, .06, .035), paint=.8)
    place(b.build(name + ".handle", L.pine), parent=e)
    v, f = rbox((.017, .0055, .125), .001, 4); v[:, 1] *= np.where(v[:, 2] > .04, np.clip((.0625 - v[:, 2]) / .022, .06, 1), 1)
    m = np.vstack([v @ rot(rx=-pi / 2).T + [0, .118, 0]]); place(make_mesh(name + ".blade", m, f, L.steel), parent=e)
    place(make_mesh(name + ".ferrule", *tube([(0, .046, 0), (0, .060, 0)], .0105, 16), L.brass), parent=e); return e

def spare_puppet(src, name, L, mat, hair=False):
    """hang an unfinished sibling (linked meshes) for set dressing"""
    p = Puppet.__new__(Puppet); p.kind, p.S, p.name, p.L, p.coll, p.j, p.rest, p.strings = src.kind, src.S, name, L, None, {}, {}, []
    for k, o in src.j.items():
        if (k == "hair" and not hair) or k.startswith("brow"): continue
        c = o.copy(); c.name = f"{name}.{k}"; bpy.context.scene.collection.objects.link(c); p.j[k] = c; p.rest[k] = src.rest[k]
        if c.type == 'MESH' and mat and not k.startswith(("eye", "pin")):
            c.material_slots[0].link = 'OBJECT'; c.material_slots[0].material = mat
    for k, c in p.j.items():
        if src.j[k].parent: c.parent = p.j[src.j[k].parent.name.split(".", 1)[1]]
    return p

# ------------------------------------------------------------------ workshop
def workshop(L):
    rng = np.random.default_rng(11)
    # floor
    b = Batch(1); y = -3.0
    while y < 2.5:
        w = rng.uniform(.17, .24); x = -3.4 + rng.uniform(-.8, 0)
        while x < 3.4:
            l = rng.uniform(1.3, 2.4); b.timber((w - .008, .04, l - .008), (x + l / 2, y + w / 2, -.02 + rng.uniform(-.003, .003)), .007, 8, .0015, rot(rx=pi / 2) @ rot(0, pi / 2) if False else np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]]), tint=.2); x += l
        y += w
    b.build("floor", L.floor)
    # back wall with window opening, left wall
    b = Batch(2); wx0, wx1, wz0, wz1 = -1.18, -.42, 1.02, 1.95
    x = -3.0
    while x < 3.0:
        w = rng.uniform(.15, .22); c = x + w / 2
        segs = [(0, 3.6)] if (c + w / 2 < wx0 or c - w / 2 > wx1) else [(0, wz0), (wz1, 3.6)]
        for a, z in segs: b.timber((w - .006, .035, z - a), (c, 2.2 + rng.uniform(-.006, .006), (a + z) / 2), .006, 10, .0015, tint=.22)
        x += w
    for z in (.10, 2.55): b.timber((.13, .09, 6), (0, 2.13, z), .012, 12, .004, np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]))
    for x in (-1.75, 2.0): b.timber((.16, .14, 3.6), (x, 2.10, 1.8), .014, 12, .006)
    yy = -2.5
    while yy < 2.2:
        w = rng.uniform(.16, .22); b.timber((.035, w - .006, 3.6), (-2.75, yy + w / 2, 1.8), .006, 10, .0015, tint=.22); yy += w
    for (sx, sz, px, pz) in [(.90, .07, -.80, wz0 - .03), (.90, .07, -.80, wz1 + .03)]: b.timber((sz, .12, sx), (px, 2.14, pz), .01, 4, .002, np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]))
    for px in (wx0, wx1): b.timber((.07, .10, wz1 - wz0), (px, 2.14, (wz0 + wz1) / 2), .01, 4, .002)
    b.timber((.028, .03, wz1 - wz0), (-.80, 2.17, (wz0 + wz1) / 2), .005, 4, .001); b.timber((.028, .03, .76), (-.80, 2.17, 1.52), .005, 4, .001, np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]))
    # shelves
    X = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]])
    for z, x0, x1 in ((1.18, .05, 1.85), (1.62, .05, 1.85), (2.04, .25, 1.85)):
        b.timber((.035, .27, x1 - x0), ((x0 + x1) / 2, 2.03, z), .007, 10, .002, X)
        for xx in (x0 + .15, x1 - .15): b.timber((.035, .20, .035), (xx, 2.06, z - .05), .006, 2, .001); 
    b.build("walls", L.oak)
    make_mesh("sky", np.array([[-1.6, 2.6, .7], [0, 2.6, .7], [0, 2.6, 2.3], [-1.6, 2.6, 2.3]]), [[0, 1, 2, 3]], L.night, smooth=False)
    # shelf clutter
    b = Batch(5); PAL = [(.33, .05, .03), (.05, .15, .19), (.42, .27, .06), (.08, .13, .06), (.45, .38, .25), (.13, .05, .10)]
    for z in (1.20, 1.64, 2.06):
        x = .14 if z < 2 else .34
        while x < 1.76:
            k = rng.integers(0, 4); c = PAL[rng.integers(0, 6)]
            if k == 0:
                r, h = rng.uniform(.030, .045), rng.uniform(.07, .11); b.add(lathe([(0, 0), (r, 0), (r * 1.06, .006), (r, h * .85), (r * 1.08, h * .88), (r * 1.08, h), (r * .9, h), (r * .9, h * .8), (0, h * .8)], 20), None, (x + r, 2.0 + rng.uniform(-.05, .02), z), col=c, paint=.95, edge=0); x += r * 2 + .02
            elif k == 1:
                for _ in range(rng.integers(2, 5)):
                    w, h = rng.uniform(.022, .045), rng.uniform(.15, .23); b.timber((w, .14, h), (x + w / 2, 2.02, z + h / 2), .004, 2, .001, rot(ry=rng.uniform(-.05, .05)), col=PAL[rng.integers(0, 6)], paint=.95); x += w + .003
                x += .03
            elif k == 2:
                r, h = rng.uniform(.028, .04), rng.uniform(.13, .2); b.add(lathe([(0, 0), (r, 0), (r, h * .55), (r * .8, h * .68), (r * .32, h * .78), (r * .32, h * .95), (r * .42, h), (0, h)], 20), None, (x + r, 2.02, z), col=c, paint=.9, edge=0); x += r * 2 + .03
            else: x += rng.uniform(.05, .22)
    # barrel + timber stock, stool, crate
    b.add(lathe([(0, .02), (.19, .02), (.20, 0), (.225, .12), (.245, .30), (.225, .48), (.20, .60), (.185, .60), (.18, .50), (0, .50)], 28), None, (-1.75, 1.55, 0), col=(.5, .4, .3), edge=0)
    for i in range(11):
        a = rng.uniform(0, 6.28); r = rng.uniform(.02, .13); h = rng.uniform(.8, 1.35); w = rng.uniform(.03, .06); b.timber((w, w * rng.uniform(.5, 1), h), (-1.75 + r * math.cos(a), 1.55 + r * math.sin(a), .12 + h / 2), .005, 5, .003, rot(rng.uniform(-.12, .12), rng.uniform(-.12, .12), a))
    for i in range(3):
        a = i * 2.09; b.add(tube([(1.15 + .17 * math.cos(a), -.95 + .17 * math.sin(a), 0), (1.15 + .09 * math.cos(a), -.95 + .09 * math.sin(a), .44)], [.016, .021], 12), edge=0)
    b.add(lathe([(0, .44), (.15, .44), (.16, .452), (.16, .475), (.145, .485), (0, .478)], 32), None, (1.15, -.95, 0), edge=.1)
    b.build("clutter", L.pine)
    b = Batch(6)
    for hoop in (.13, .47): b.add(tube([(-1.75 + (.232) * math.cos(t), 1.55 + .232 * math.sin(t), hoop) for t in np.linspace(0, 2 * pi, 40)], .008, 6), edge=0)
    # wall saws / tools on pegs, left of shelves
    for i, x in enumerate((-.22, -.10)):
        b.add(tube([(x, 2.13, 1.75), (x, 2.13, 1.35)], [.006, .012], 8), edge=0)
    b.build("ironmongery", L.iron)
    # ---- bench
    b = Batch(7); Y = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]])
    for i in range(4): b.timber((.175, .06, 1.95), (.90, -.20 + i * .18, .71 + rng.uniform(-.002, .002)), .010, 14, .002, Y, tint=.15)
    for x in (.06, 1.74):
        for yy in (-.20, .34): b.timber((.085, .085, .68), (x, yy, .34), .010, 6, .003)
        b.timber((.06, .07, .56), (x, .07, .16), .008, 4, .002, np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]]))
    for yy in (-.21, .35): b.timber((.09, .035, 1.7), (.90, yy, .62), .007, 10, .002, np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]))
    for i in range(3): b.timber((.16, .025, 1.66), (.90, -.10 + i * .17, .20), .006, 8, .002, Y)
    b.timber((.20, .05, .17), (1.35, -.33, .67), .010, 3, .001); b.timber((.20, .04, .17), (1.35, -.40, .67), .010, 3, .001)
    b.add(rbox((.09, .10, .26), .012, 4, .004, rng), rot(ry=pi / 2, rz=.3), (1.30, .22, .79)); b.add(rbox((.07, .06, .17), .010, 4, .004, rng), rot(rx=pi / 2, rz=-.5), (.98, .27, .775))
    for i, (x, yy, c) in enumerate([(.62, .28, PAL[0]), (.72, .33, PAL[1]), (.565, .365, PAL[2])]):
        r = .032; b.add(lathe([(0, 0), (r, 0), (r * 1.05, .055), (r * .92, .055), (r * .9, .04), (0, .04)], 20), None, (x, yy, .741), col=c, paint=1, edge=-.1)
        b.add(tube([(x, yy, .755), (x + .05 * math.cos(i * 2), yy + .02, .86), (x + .075 * math.cos(i * 2), yy + .03, .93)], [.0035, .005, .0025], 8), edge=0)
    b.build("bench", L.pine)
    for i in range(5):
        c = chisel(L, f"spare_chisel{i}"); place(c, (.84 + i * .06, -.07 + .01 * (i % 2), .756), (0, 0, .15 * (i - 2) + pi))
    make_mesh("vise", *tube([(1.35, -.46, .66), (1.35, -.30, .66)], .013, 12), L.iron); make_mesh("viseh", *tube([(1.26, -.45, .64), (1.44, -.45, .68)], .006, 8), L.iron)
    # ---- shavings, chips
    b = Batch(8)
    def curl(p, s):
        n = 22; t = np.linspace(0, rng.uniform(5, 10), n); r = s * (.35 + t / 12); w = s * rng.uniform(.9, 1.4)
        c = np.c_[r * np.cos(t), np.linspace(0, s * rng.uniform(.2, 1.4), n), r * np.sin(t)]
        v = np.vstack([c, c + [0, w, 0]]); f = [[i, i + 1, n + i + 1, n + i] for i in range(n - 1)]
        v = v @ rot(rng.uniform(-.4, .4), 0, rng.uniform(0, 6.28)).T; v[:, 2] -= v[:, 2].min(); b.add((v, np.array(f)), None, p, col=(.62, .42, .22), paint=.6, tint=.2, edge=0)
    for _ in range(150):
        x, yy = rng.uniform(-1.5, 1.9), rng.uniform(-1.3, 1.0); curl((x, yy, .001), rng.uniform(.009, .024))
    for _ in range(34):
        x, yy = rng.uniform(.35, 1.8), rng.uniform(-.24, .42)
        if abs(x - .22) > .17: curl((x, yy, .742), rng.uniform(.007, .015))
    for _ in range(500): b.add(rbox((rng.uniform(.004, .014), .002, rng.uniform(.006, .022)), .0008, 1), rot(pi / 2, 0, rng.uniform(0, 6.28)), (rng.normal(0, .8), rng.normal(-.2, .5), .002), col=(.55, .38, .2), paint=.5, edge=0)
    b.build("shavings", L.birch)
    # ---- lights that never move
    n = light('AREA', (-.85, 2.45, 1.55), (.0, 0, .9), 95, (.42, .62, 1), .75, .9); n.name = "moon"
    n = light('AREA', (2.2, .9, 2.7), (.0, 0, 1.0), 42, (.38, .55, 1), .7); n.name = "rim"
    n = light('AREA', (-1.5, -2.3, 2.5), (0, 0, 1.1), 40, (1, .74, .48), .9); n.name = "key"
    n = light('AREA', (1.6, -2.8, .9), (0, 0, 1), 7, (.7, .75, 1), 1.8); n.name = "fill"
    n = light('POINT', (1.0, 1.55, 2.35), None, 14, (1, .6, .3), .08); n.name = "shelf"
def dust(L, n=70, lo=(-1.2, -1.4, .7), hi=(1.4, 1.4, 2.4), seed=3):
    r = np.random.default_rng(seed); return r.uniform(lo, hi, (n, 3)), r.uniform(0, 6.28, (n, 3)), r.uniform(.0012, .0026, n)
def dust_mesh(L, name="dust", n=70):
    b = Batch(1); s = lathe([(0, -1), (.8, -.5), (.8, .5), (0, 1)], 5); v = np.vstack([s[0]] * n); f = np.vstack([s[1] + i * len(s[0]) for i in range(n)])
    o = make_mesh(name, v, f, L.mote); o.visible_shadow = False; return o
def update_dust(o, t, P, spread=1.0):
    p, ph, r = P; m = len(o.data.vertices) // len(p); s = np.array(lathe([(0, -1), (.8, -.5), (.8, .5), (0, 1)], 5)[0])
    c = p + np.stack([.09 * np.sin(t * .35 + ph[:, 0]), .09 * np.sin(t * .28 + ph[:, 1]), .10 * np.sin(t * .22 + ph[:, 2]) - .015 * t], -1)
    v = (c[:, None] + s[None] * r[:, None, None]).reshape(-1, 3); o.data.vertices.foreach_set("co", v.astype(np.float32).ravel()); o.data.update()

# ------------------------------------------------------------------ the hand above
def giant(L, at=(0, 0, 4.15)):
    k = 9.0; e = empty("giant", at)
    def fist(p):
        d = hand_sdf(1, GRIP, k)(p)
        return cut(d, sphere(p, (0, 0, .012 * k), .021 * k), .004 * k)
    lo = [x * k for x in (-.10, -.08, -.15)]; hi = [x * k for x in (.06, .06, .03)]
    h = carve("giant.fist", fist, lo, hi, .0021 * k * .8, L.giant, None, gouge=.011, cell=.12, seed=2, grain_c=(.4, .9, 0)); place(h, parent=e)
    b = make_mesh("giant.ball", *lathe([(.020 * k * math.cos(a), .020 * k * math.sin(a)) for a in np.linspace(-pi / 2, pi / 2, 24)], 36), L.brass); place(b, (0, 0, .012 * k), parent=e)
    def fore(p):
        d = cone(p, (0, 0, .4), (0, 0, 2.4), .20, .34); d = cut(d, sphere(p, (0, 0, .108), .21), .02)
        cf = smin(cone(p, (0, 0, .85), (0, 0, 2.6), .36, .50), torus(p, (0, 0, .88), .34, .07), .03)
        cf = cf + .02 * np.sin(p[..., 2] * 7 + 2 * np.sin(np.arctan2(p[..., 1], p[..., 0]) * 3)); return np.minimum(d, cf)
    f = carve("giant.arm", fore, (-.62, -.62, .15), (.62, .62, 2.5), .022, L.giant, lambda p, n: (np.tile(np.array((.075, .016, .018), np.float32), (len(p), 1)), np.where((p[:, 2] > .80) & (np.hypot(p[:, 0], p[:, 1]) > .30), .95, 0)), gouge=.012, cell=.14, seed=3, grain_c=(.5, .6, 0)); place(f, (0, 0, .012 * k), parent=e)
    # aeroplane control: main bar along local Y through the fist
    c = empty("control", (-.030 * k, 0, -.092 * k), e); b = Batch(9)
    b.timber((.11, .085, 1.9), (0, 0, 0), .02, 10, .004, rot(rx=pi / 2)); X = rot(ry=pi / 2)
    b.timber((.075, .095, 1.15), (0, -.62, -.075), .018, 8, .004, X); b.timber((.07, .085, .85), (0, .72, -.075), .018, 8, .004, X)
    place(b.build("control.bars", L.pine), parent=c)
    n = 0
    for x, y, z in CTRL.values(): place(make_mesh(f"control.peg{n}", *lathe([(0, -.05), (.012, -.05), (.012, .03), (.02, .035), (.02, .05), (0, .052)], 12), L.brass), (x, y, z), parent=c); n += 1
    S = []
    for i, (x, y, z) in enumerate([(-.02, -.030, -.055), (.018, -.009, -.055), (.018, .010, -.055), (.016, .028, -.055), (0, 0, .15)]):      # strings that hold the hand itself
        a = np.array([x, y, z]) * k; o = make_mesh(f"giant.string{i}", *tube([a, (a[0] * 1.5, a[1] * 1.4, 8)], .013, 8), L.string); place(o, parent=e)
        if i < 4: q = np.linspace(0, 2 * pi, 20); place(make_mesh(f"giant.eye{i}", *tube(np.c_[.035 * np.cos(q), 0 * q, .035 * np.sin(q)] + a, .010, 8), L.brass), parent=e)
    return e
CTRL = {"hR": (-.38, .72, -.11), "hL": (.38, .72, -.11), "wR": (-.52, -.62, -.12), "wL": (.52, -.62, -.12), "sR": (-.18, .72, -.11), "sL": (.18, .72, -.11), "kR": (-.26, -.62, -.12), "kL": (.26, -.62, -.12)}

# ------------------------------------------------------------------ the lane
def house(L, name, W=3.2, H=2.6, peak=2.2, win=None, door=None, attic=True, lit=1.0, seed=0, loc=(0, 0, 0), rz=0, lean=0.0, depth=3.0):
    r = np.random.default_rng(seed); e = empty(name, loc); e.rotation_euler = (0, lean, rz); b = Batch(seed)
    top = lambda x: H + peak * (1 - abs(x) / (W / 2)); holes = [h for h in (win, door) if h]
    if attic: at = (-.20, .20, H + .45, H + .95); holes.append(at)
    x = -W / 2
    while x < W / 2 - .02:
        w = min(r.uniform(.14, .20), W / 2 - x); c = x + w / 2; z = 0.0; zt = top(c) - .02
        for h in sorted([h for h in holes if c + w / 2 > h[0] and c - w / 2 < h[1]], key=lambda h: h[2]):
            if h[2] - z > .02: b.timber((w - .006, .05, h[2] - z), (c, r.uniform(-.008, .008), (z + h[2]) / 2), .007, 8, .002, tint=.25)
            z = h[3]
        b.timber((w - .006, .05, zt - z), (c, r.uniform(-.008, .008), (z + zt) / 2), .007, 10, .002, tint=.25); x += w
    X = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]])
    for s in (-1, 1): b.timber((.16, .16, H + .1), (s * W / 2, 0, H / 2), .016, 10, .006); b.timber((.06, depth, H), (s * W / 2, depth / 2, H / 2), .01, 4, 0)
    b.timber((.15, .12, W + .1), (0, -.04, H), .014, 10, .005, X); b.timber((.17, .13, W + .1), (0, -.04, .08), .014, 10, .005, X)
    for h in holes:
        cx, cz = (h[0] + h[1]) / 2, (h[2] + h[3]) / 2
        for px in (h[0], h[1]): b.timber((.075, .12, h[3] - h[2] + .08), (px, -.05, cz), .010, 5, .002, tint=.15)
        for pz in (h[2], h[3]): b.timber((.085, .15, h[1] - h[0] + .20), (cx, -.055, pz), .010, 5, .002, X, tint=.15)
        if h is door:
            n = 5; w = (h[1] - h[0]) / n
            for i in range(n): b.timber((w - .005, .05, h[3] - h[2]), (h[0] + w * (i + .5), .02, cz), .008, 8, .002, col=(.045, .12, .11), paint=.92)
            for pz in (h[2] + .35, h[3] - .3): b.timber((.09, .03, h[1] - h[0] - .05), (cx, -.02, pz), .006, 5, .001, X, col=(.045, .12, .11), paint=.92)
        else:
            b.timber((.026, .035, h[3] - h[2]), (cx, -.02, cz), .005, 4, .001)
            for q in ((1 / 3, 2 / 3) if h is win else (.5,)): b.timber((.026, .035, h[1] - h[0]), (cx, -.02, h[2] + (h[3] - h[2]) * q), .005, 4, .001, X)
    if win:
        for s, px in ((-1, win[0] - .22), (1, win[1] + .22)):
            for i in range(3): b.timber((.105, .035, win[3] - win[2]), (px + (i - 1) * .112, -.075, (win[2] + win[3]) / 2), .007, 6, .002, col=(.20, .05, .035), paint=.9)
            for pz in (win[2] + .2, win[3] - .2): b.timber((.06, .02, .33), (px, -.10, pz), .005, 3, .001, X, col=(.20, .05, .035), paint=.9)
        b.timber((.14, .20, win[1] - win[0] + .1), ((win[0] + win[1]) / 2, -.17, win[2] - .13), .01, 5, .002, X)
    # roof
    sl = math.hypot(W / 2 + .28, peak * (W / 2 + .28) / (W / 2)); ang = math.atan2(peak, W / 2); rows = int(sl / .17); cols = int((depth + .5) / .17)
    for s in (-1, 1):
        for i in range(rows):
            u = (i + .5) * .17; cx = s * (W / 2 + .28 - u * math.cos(ang)); cz = H + peak - abs(cx) / (W / 2) * peak
            for j in range(cols):
                yy = -.38 + (j + (.5 if i % 2 else 0)) * .17
                b.timber((.160, .022, .27), (cx, yy, cz + .055 + r.uniform(-.006, .006)), .005, 2, .002, rot(0, 0, 0) @ np.array([[0, -s * math.sin(ang) * -1, -s * math.cos(ang)], [1, 0, 0], [0, math.cos(ang), math.sin(ang)]]) @ rot(rx=.10, rz=0) @ rot(ry=r.uniform(-.035, .035)), col=(.055, .065, .085), paint=.75, tint=.35)
        L2 = math.hypot(W / 2 + .3, peak * (W / 2 + .3) / (W / 2)); m = s * (W / 4 + .15) ; b.timber((.06, .17, L2), (m, -.42, H + peak - abs(m) / (W / 2) * peak - .02), .012, 10, .003, rot(ry=-s * (pi / 2 - ang)))
    b.timber((.11, .11, depth + .55), (0, depth / 2 - .2, H + peak + .09), .02, 8, .004, rot(rx=pi / 2))
    o = b.build(name + ".timber", L.street); o.parent = e
    # chimney
    b = Batch(seed + 50); cx = W * .27
    for i in range(12):
        for j in range(4):
            a = j * pi / 2 + (.2 if i % 2 else 0); b.add(rbox((.30, .20, .135), .03, 2, .004, r), rot(rz=a), (cx + .13 * math.sin(a) + i * .008, 1.0 - .13 * math.cos(a), H + peak * .25 + i * .14))
    o = b.build(name + ".chimney", L.stone); o.parent = e
    # lit interior
    for h in holes:
        if h is door: continue
        g = make_mesh(name + ".glow", np.array([[h[0] - .5, 1.3, h[2] - .5], [h[1] + .5, 1.3, h[2] - .5], [h[1] + .5, 1.3, h[3] + .5], [h[0] - .5, 1.3, h[3] + .5]]), [[0, 1, 2, 3]], L.window if lit > .5 else L.window_dim, smooth=False); g.parent = e
    return e
def tree(L, loc, seed=1, h=4.5):
    r = np.random.default_rng(seed); b = Batch(seed)
    def grow(p, d, l, rad, lv):
        n = 5; pts = [p]
        for i in range(n): d = d + r.normal(0, .16, 3); d /= np.linalg.norm(d); pts.append(pts[-1] + d * l / n)
        b.add(tube(pts, np.linspace(rad, rad * .62, n + 1), 9), edge=0)
        if lv: 
            for _ in range(3 if lv > 1 else 2): q = d + r.normal(0, .55, 3); q[2] = abs(q[2]) * .8 + .12; grow(pts[r.integers(3, n + 1)], q / np.linalg.norm(q), l * r.uniform(.55, .75), rad * .55, lv - 1)
    grow(np.array(loc, float), np.array([.1, 0, 1.]), h * .42, .15, 4); return b.build("tree", L.street)
def lane(L):
    win = (-1.08, .10, 1.05, 2.25); house(L, "shop", win=win, door=(.62, 1.30, .05, 1.95), seed=4, lean=.018)
    house(L, "left", 2.7, 2.2, 2.5, (-.4, .4, 1.1, 1.9), None, True, 0, 9, (-3.55, .9, 0), .38, -.05); house(L, "right", 2.6, 3.1, 2.0, (-.45, .35, 1.4, 2.3), None, True, 0, 13, (3.35, 1.0, 0), -.40, .06)
    house(L, "far", 2.6, 2.6, 2.6, None, None, True, 1, 21, (-2.0, 6.5, 0), .1, .03); house(L, "far2", 3.0, 3.0, 2.4, None, None, True, 0, 22, (2.1, 7.0, 0), -.1, -.03)
    r = np.random.default_rng(3); b = Batch(31); a = np.linspace(-pi / 2, pi / 2, 8); base = lathe([(math.cos(t), math.sin(t)) for t in a], 14); y = -8.2; i = 0
    while y < .0:
        x = -3.2 + (i % 2) * .10
        while x < 3.2:
            s = r.uniform(.88, 1.06); v = base[0] * [.103 * s, .082 * s, .050]; v = np.sign(v) * np.abs(v) ** .9 * np.array([.103, .082, .05]) ** .1
            b.add((v, base[1]), rot(r.uniform(-.08, .08), r.uniform(-.08, .08), r.uniform(-.2, .2)), (x + r.uniform(-.01, .01), y, -.035 + r.uniform(-.012, .008)), tint=.3, edge=-.05); x += .205
        y += .16; i += 1
    b.build("cobbles", L.stone); v, f = rbox((14, 18, .1), .01, 1); make_mesh("mud", v - [0, -3, .085], f, L.mud)
    tree(L, (-2.45, -1.35, -.05), 8, 4.8)
    b = Batch(40)
    b.add(lathe([(0, 0), (.20, 0), (.235, .14), (.25, .33), (.235, .52), (.20, .66), (.185, .66), (.18, .60), (0, .60)], 26), None, (1.72, -.42, 0), edge=0); b.timber((.42, .40, .36), (-1.42, -.42, .18), .015, 3, .004, rot(rz=.2)); b.timber((.30, .30, .26), (-1.36, -.42, .50), .015, 3, .004, rot(rz=-.3))
    b.timber((.07, .07, 2.5), (1.95, -2.2, 1.25), .012, 10, .006); b.timber((.05, .05, .5), (1.76, -2.2, 2.42), .010, 4, .002, rot(ry=pi / 2)); b.timber((.05, .05, .6), (1.42, -.38, 2.30), .010, 4, .002, rot(rx=pi / 2))
    b.build("yard", L.street)
    # shop sign: a carved hand on chains
    s = carve("sign", lambda p: smin(hand_sdf(1, [(2, 4)] * 4, 2.4, .5, 1.3)(p), cyl(p, (0, 0, -.02), .07, .02, 0, .01), .02), (-.1, -.2, -.46), (.1, .2, .1), .006, L.skin, None, gouge=.003, cell=.04); place(s, (1.42, -.52, 2.16), (0, 0, pi / 2), name="sign")
    ln = lantern(L, "lamp"); place(ln, (1.55, -2.2, 2.10)); ln.scale = (1.7,) * 3
    # painted plywood sky, moon and clouds on strings
    make_mesh("sky", np.array([[-14, 13, -3], [14, 13, -3], [14, 13, 16], [-14, 13, 16]]), [[0, 1, 2, 3]], L.sky, smooth=False)
    b = Batch(60); b.add(lathe([(0, -.04), (.70, -.04), (.73, -.02), (.73, .02), (.70, .04), (0, .04)], 48), rot(rx=pi / 2), (0, 0, 0), col=(.95, .86, .62), paint=.9, edge=0); m = b.build("moon_disc", L.moon); m.location = (1.35, 9.5, 7.6)
    def cloud(n, loc, s, seed):
        q = np.random.default_rng(seed); C = [(q.uniform(-.9, .9), q.uniform(0, .28), q.uniform(.22, .42)) for _ in range(9)]
        def f(p):
            d = box(p, (0, 0, -.05), (1.1, .04, .10), .04)
            for x, z, rr in C: d = smin(d, cyl(p, (x, 0, z), rr, .04, 1, .01), .02)
            return d
        o = carve(n, f, (-1.5, -.08, -.25), (1.5, .08, .8), .02, L.street, lambda p, nn: (np.tile(np.array((.13, .17, .25), np.float32), (len(p), 1)), np.full(len(p), .9)), gouge=.004, cell=.08, seed=seed); o.location = loc; o.scale = (s,) * 3; return o
    cloud("cloud0", (.1, 8.6, 6.9), 1.0, 2); cloud("cloud1", (2.6, 9.0, 8.3), .9, 5); cloud("cloud2", (-2.6, 8.8, 8.0), 1.1, 7)
    for i, (x, y, z) in enumerate([(1.0, 9.5, 8.2), (1.7, 9.5, 8.2), (-.5, 8.6, 7.3), (.7, 8.6, 7.4), (-3.2, 8.8, 8.3), (-2, 8.8, 8.4)]): make_mesh(f"skystring{i}", *tube([(x, y, z), (x, y, 16)], .012, 6), L.string)
    # lights
    n = light('AREA', (3.5, 3.0, 8.5), (0, -1, 0), 620, (.45, .62, 1), 2.0); n.name = "moon"
    n = light('AREA', (-3.5, -7.0, 4.5), (0, 0, 1.5), 130, (.42, .56, 1), 3.0); n.name = "fill"
    n = light('POINT', (-.5, .75, 1.95), None, 95, (1, .54, .20), .10); n.name = "inside"
    n = light('SPOT', (-.5, .55, 1.8), (-.5, -2.6, 0), 420, (1, .55, .2), .12, spot=80); n.name = "spill"
    n = light('SPOT', (0, 7.8, 5.6), (1.35, 9.5, 7.6), 330, (1, .93, .75), .3, spot=50); n.name = "moonlamp"
    for i, (y, z, s, st) in enumerate([(4.4, 1.6, 9, .34), (-1.7, .55, 6.5, .16), (-4.2, .35, 6, .12)]):
        g = make_mesh(f"mist{i}", np.array([[-s / 2, -1, 0], [s / 2, -1, 0], [s / 2, 1, 0], [-s / 2, 1, 0]]) * [1, z, 1], [[0, 1, 2, 3]], mist(f"Mist{i}", (.16, .23, .36), st, .9), smooth=False); g.location = (0, y, z); g.rotation_euler = (pi / 2, 0, 0); g.visible_shadow = False
    s = lathe([(1, 0), (1, 1)], 4)[0]; n = 520; f = np.vstack([lathe([(1, 0), (1, 1)], 4)[1] + i * 8 for i in range(n)]); o = make_mesh("rain", np.zeros((n * 8, 3)), f, L.rain); o.visible_shadow = False
def update_rain(o, frame):
    r = np.random.default_rng(frame); s = np.array(lathe([(1, 0), (1, 1)], 4)[0]); n = len(o.data.vertices) // 8
    p = r.uniform((-3.4, -6.6, -.1), (3.4, 1.0 - 1.3, 5.2), (n, 3)); l = r.uniform(.16, .34, n); w = .0026
    v = p[:, None] + np.stack([s[None, :, 0] * w + s[None, :, 2] * l[:, None] * .10, np.broadcast_to(s[None, :, 1] * w, (n, 8)), s[None, :, 2] * l[:, None]], -1)
    o.data.vertices.foreach_set("co", v.astype(np.float32).ravel()); o.data.update()
def extra(L):
    L.night = glow("NightGlass", (.10, .19, .38), .55); L.window = glow("WarmRoom", (1, .40, .10), .55); L.window_dim = glow("DimRoom", (.9, .42, .16), .10)
    L.sky = glow("PaintedSky", (.010, .019, .042), 1.0); L.mote = glow("Mote", (1, .74, .45), 1.6); L.rain = ghost("Rain", (.55, .70, 1), .30, .55); L.glass = ghost("LampGlass", (1, .55, .2), .06, 1.2)
    L.mud = simple("Mud", (.02, .02, .024), .25); L.moon = wood("MoonPly", (.9, .8, .6), (.6, .5, .33), .3)
    return L
