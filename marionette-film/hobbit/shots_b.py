"""Shots: the road, the dragon, the battle, the ending."""
from shots_a import *
def s22_eagles(s, T):
    E_ = [s.show("eagle")] + [s.show(n) for n in s.more("eagle", 2)]; R_ = [s.show(n) for n in ("bilbo", "thorin", "balin")]; s.sky((1.0, .66, .34), (.62, .58, .58), (.18, .30, .52), 1.0, .46); s.world((.55, .55, .75), .6); s.sun((-.75, .35, -.45), 4.0, (1, .74, .46)); L = [(0, 0, 0, 1.55), (-1.9, 3.2, 1.0, 1.5), (1.9, 5.6, 1.9, 1.5)]
    def fr(q, u):
        for i, e in enumerate(E_):
            x, y, z, k = L[i]; f = q * 6.283 * .78 + i * 2.1; w = math.sin(f); x += .30 * math.sin(q * .9 + i * 2); z += .16 * math.sin(f - 1.2) + .1 * math.sin(q * 1.3 + i); e.place(x, y - 1.2 * u, z, 18 + 6 * math.sin(q * .7 + i), rx=-5 + 3 * math.sin(f), ry=7 * math.sin(q * .9 + i * 2 + .6), k=k); e.flap(10 + 30 * w, 8 + 24 * math.sin(f - .9)); e.set("head", rx=-3 * math.sin(f) + 4, rz=10 * math.sin(q * .8 + i)); e.set("tail", rx=8 * math.sin(f - 1.5)); e.set("feet", rx=50); upd(); m = e.j["body"].matrix_world; p = R_[i]
            c = m @ Vector((0, .06, .15)); s.sit(p, q, c.x, c.y, c.z + .07, 18, 26, i, (-24, 0, 6 * sway(q, i, .6))); rz = 18 + 6 * math.sin(q * .7 + i); p.place(c.x, c.y, c.z + .06, rz, ry=7 * math.sin(q * .9 + i * 2 + .6)); [p.set("th" + kk, rx=-64, ry=-sd * 42) for sd, kk in ((-1, "R"), (1, "L"))]; [p.set("ua" + kk, rx=-70, ry=-sd * 8) for sd, kk in ((-1, "R"), (1, "L"))]; p.look(brow=.9, worry=.6 if i == 0 else .1, blink=blink(q, 1.0 + i * .4)); p.set("hood", rx=0)
        for i in range(5): o = s.o[f"cloud{i}"]; o.location.y = s.base[f"cloud{i}"][0][1] - 1.0 * q; o.location.x += .3 * q * (1 if i % 2 else -1) * .3
        s.o["cloud1"].location = (2.2 + .1 * q, 4.4, -2.75); s.finish(14); s.cam.shoot(lerp((-1.25, -4.9, -.10), (-.60, -5.2, .28), u), lerp((.05, 0, .84), (.10, 0, .86), u), (0, -.4, .4), lens=27, fstop=2.4, roll=4 * math.sin(q * .8))
    return fr
def forestair(s, k=1.0, webs=True):
    if not webs: s.hide("webs", "cocoon")
    s.hide("campfire", "logs"); s.sky((.10, .17, .13), (.05, .10, .08), (.012, .025, .022), 1.0 * k, .45); s.world((.12, .20, .16), .35 * k); s.lit('AREA', (1.5, 9.0, 6.5), (0, 2, .6), 700 * k, (.55, .85, .62), 1.4); s.lit('AREA', (-2.2, -4, 3.2), (0, 0, .8), 60 * k, (.80, .82, .62), 1.2)
def s23_mirkwood(s, T):
    N = ["thorin", "balin", "bilbo", "dwalin", "bombur", "kili", "ori", "gloin"]; P = [s.show(n) for n in N]; forestair(s, 1.0, False); s.lit('AREA', (-2.0, -3.0, 2.2), (0, 0, .8), 70, (.95, .82, .58), .9); s.lit('SPOT', (-.8, 6, 6), (0, 0, 0), 900, (.75, .95, .70), .3, spot=40); s.lamp("lamp", (0, 0, -9), 0, on=False) if "lamp" in s.o else None
    def fr(q, u):
        for i, p in enumerate(P): d = .55 * q; y = -1.0 + i * .62 + d; x = .62 * math.sin(y * .75 + .5) + .10 * (-1) ** i; yy = y; s.walk(p, q, x, yy, s.gz(x, yy), 180 + 8 * math.sin(i), d * 1.1, i * 1.3, 1, 8, 0, (-6, 0, 24 * sway(q, i, .3))); p.look()
        for i in range(3): shift_mist(bpy.data.materials[f"Mmist{i}"], q * (.10 + .06 * i))
        s.dust(q, (0, 1, 0), 1.6); set_glow(bpy.data.materials["Mote"], .8); s.finish(9); s.cam.shoot(lerp((-.70, -4.2, .75), (-.55, -3.5, 1.35), ez(u, 0, 1)), lerp((.2, 3, 1.9), (.30, 3, 1.05), ez(u, 0, 1)), (0, .4, .8), lens=25, fstop=1.6)
    return fr
def s24_spiders(s, T):
    A = [s.show("spider")] + [s.show(n) for n in s.more("spider", 3)]; forestair(s, .9); s.hide("cocoon"); s.lit('AREA', (-1.0, -3.4, 2.6), (0, 0, 1.4), 60, (.75, .9, .8), .5); s.lit('AREA', (1.4, 2.6, 3.4), (0, 0, 1.6), 160, (.5, .85, .70), .7)
    def fr(q, u):
        for i, p in enumerate(A):
            if i == 0: z = 2.75 - 1.25 * ez(q, .05, 1.0) + .05 * math.sin(q * 3); p.place(.02, -.35, z, 6 * math.sin(q * 1.5), rx=62, k=1.25); p.legs(q, 38, 10, .9, 6); p.set("abdomen", rx=-14 + 4 * math.sin(q * 4)); p.set("fangs", rx=10 * math.sin(q * 9))
            else: x, y, zz, r = [(-1.25, 1.7, 0, 25), (1.2, 2.3, 0, -30), (-.3, 3.6, 0, 0)][i - 1]; y -= .55 * q; p.place(x, y, .52 + s.gz(x, y), r + 6 * math.sin(q * 2 + i), k=1.35); p.legs(q + i, 50, 12, 1.5, 0, i)
        s.finish(); 
        if "TMPsilk" not in s.o: make_mesh("TMPsilk", *tube([(0, 0, 0), (0, 0, 6)], .006, 6), bpy.data.materials["Silk"])
        m = A[0].j["abdomen"].matrix_world @ Vector((0, .60, 0)); s.o["TMPsilk"].location = m; s.cam.shoot(lerp((.25, -3.1, .95), (.10, -2.55, 1.02), u), lerp((0, 0, 1.55), (0, 0, 1.30), u), (0, -.55, 1.4), lens=28, fstop=1.7)
    return fr
def stingmesh(s): m = s.mat("blade", lambda: glow("StingGlow", (.30, .60, 1), 3.0)); v, f = rbox((.034, .008, .48), .002, 5); v[:, :2] *= np.clip((.25 - v[:, 2]) / .12, .04, 1)[:, None]; o = make_mesh("TMPsting", v, f, m); o.rotation_mode = 'QUATERNION'; return o
def setsword(bl, c, th, cam=(0, -3.6, 1)): bl.location = Vector(c) + Vector(th) * .30; bl.rotation_quaternion = flatto(th, Vector(c) - Vector(cam))
def s25_rescue(s, T):
    b = s.show("bilbo", hands=("grip", "open")); A = [s.show("spider")] + [s.show(n) for n in s.more("spider", 1)]; forestair(s, 1.0); s.lit('AREA', (-1.8, -3.2, 1.8), (0, -.2, .8), 50, (.95, .85, .62), .7); bl = stingmesh(s); g = s.lit('POINT', (0, 0, 1), None, 16, (.35, .62, 1), .06); H = [s.show(n) for n in ("balin", "bombur", "kili", "ori")]
    for p in H: s.vis(p, False); [setattr(p.j[k], "hide_render", False) for k in ("head", "hood", "beard", "eyeR", "eyeL", "lidR", "lidL", "browR", "browL")]
    CO = [(-.98, .95, 2.05), (.98, 1.05, 1.95), (-.35, 1.9, 2.2), (.50, 1.95, 2.35)]; st = s.mat("silk2", lambda: simple("Silk2", (.7, .7, .68), .5)); [make_mesh("TMPln", *tube([(x, y, z + .4), (x, y, 7)], .008, 6), st) for x, y, z in CO]; s.hide("cocoon4", "cocoon5")
    def fr(q, u):
        z = s.gz(-.22, -.65); a = q * 1.15; hit = [.75, 1.75]; sw = max([math.exp(-((q - h) / .13) ** 2) for h in hit]); wd = max([K(q, (h - .45, 0), (h - .15, 1), (h, 0)) if q < h else 0 for h in hit]); s.stand(b, q, -.26 + .08 * sw, -.65 - .05 * sw, z, 62, 1, 6 + 12 * sw - 6 * wd, 22 * wd - 26 * sw, (0, 0, -10)); b.set("thL", rx=-30 * sw - 14); b.set("thR", rx=16 + 10 * sw); b.set("snR", rx=22); b.look(furrow=.7, brow=.1, yaw=6, blink=blink(q, 1.2)); s.settle(); c = b.j["torso"].matrix_world @ Vector((-.10, -.22 - .05 * sw, .17 + .15 * wd - .02 * sw)); th = Vector((.82, .10, .62 + .9 * wd - .62 * sw)).normalized(); s.grip(b, "R", c, th, (.2, .95, 0)); b.set("uaL", rx=30, ry=-62); b.set("faL", rx=-40); setsword(bl, c, th); g.location = bl.location; s.E(g, 1 + sw)
        rec = .16 * sum(math.exp(-max(0, q - h) * 3) * (q > h) for h in hit); p = A[0]; p.place(.78 + rec, -.38, .56 + .22 * rec + s.gz(.8, -.4), -76, rx=-14 - 60 * rec, k=1.15); p.legs(q, 48, 12, 1.6, -8); p.set("fangs", rx=14 * math.sin(q * 10)); p = A[1]; p.place(1.0, 1.9 - .3 * q, .55, -25, k=1.2); p.legs(q, 50, 12, 1.5, 0, 2)
        for i, h in enumerate(H): x, y, zz = CO[i]; w = .05 * math.sin(q * 3 + i * 2); o = s.o[f"cocoon{i}"]; o.location = (x + w, y, zz); o.rotation_euler = (0, 2 * w, .3 * math.sin(q + i)); o.scale = (1.0, 1.0, 1.0); h.gz = None; h.neutral(); r = h.j["root"]; hz = h.S["root"]; h.place(x + w, y - .06, zz - .73 + .53, 0, ry=math.degrees(2 * w)); hd = h.j["head"]; h.look(brow=1, worry=1, yaw=14 * math.sin(q * 2 + i), blink=blink(q, .5 + i * .4)); h.place(x + w, y - .055, zz + .20 - (h.S["waist"][2] + h.S["neck"][2]), 0); o.scale = (1, 1, .82); o.location.z = zz - .28
        s.dust(q, (0, 0, .2), 1.5); set_glow(bpy.data.materials["Mote"], .8); s.finish(9); [s.vis_str(h, False) for h in H]; s.cam.shoot(lerp((-.28, -3.9, .95), (.10, -3.35, 1.02), ez(u, 0, 1)), lerp((.10, 0, 1.22), (.12, 0, 1.18), u), (0, -.5, .8), lens=28, fstop=2.0)
    return fr
def s26_barrels(s, T):
    N = ["thorin", "balin", "bombur", "kili", "dori", "gloin", "bofur"]; P = [s.show(n) for n in N]; b = s.show("bilbo"); e1, e2 = s.show("elf", "elf2", hands=("relax", "open")); vista(s, .95); s.world((.45, .60, .80), .5); s.sun((.6, .6, -.85), 3.3, (1, .90, .70)); s.lit('AREA', (0, -4.6, 1.6), (0, 0, .4), 60, (1, .92, .78), 1.4); L = [(-.42, 0), (.45, .75), (-.55, 1.55), (.30, 2.35), (-.30, 3.2), (.55, 3.9), (-.2, 4.7)]
    def fr(q, u):
        s.flow("Stream", 0, q * 1.25, q * .25)
        for i, p in enumerate(P):
            x, y = L[i]; y = y + .9 - .75 * q; x = x + .12 * math.sin(q * 1.3 + i) + .5 * math.sin(max(y, 0) * .35) * .6; z = .02 + .07 * math.sin(q * 2.9 + i * 1.7); rx, ry = .13 * math.sin(q * 2.3 + i), .17 * math.sin(q * 2.0 + i * 2.3); o = s.o[f"barrel{i}"]; o.location = (x, y, z); o.rotation_euler = (rx, ry, .5 * math.sin(i * 3) + .25 * math.sin(q * .8 + i)); s.stand(p, q, x, y, z, 8 * math.sin(q + i * 2), i, 4, 0, (-6, 4 * math.sin(i), 16 * sway(q, i, .5))); p.gz = None; p.place(x, y, z - .02, 8 * math.sin(q + i * 2), rx=math.degrees(rx), ry=math.degrees(ry)); p.look(brow=.7, worry=.6, blink=blink(q, .5 + i * .3)); [p.set("th" + k, rx=-150) or p.set("sn" + k, rx=150) for k in "RL"]; [p.set("ua" + k, rx=-20, ry=-sd * 4) or p.set("fa" + k, rx=-130) for sd, k in ((-1, "R"), (1, "L"))]; p.j["robe"].hide_render = True; [setattr(p.j[k], "hide_render", True) for k in ("pelvis", "thR", "thL", "snR", "snL", "ftR", "ftL", "pinKR", "pinKL")]
        o = s.o["barrel7"]; x, y, z = .12 + .10 * math.sin(q * 1.4), .05 - .75 * q + .9, .05 + .06 * math.sin(q * 2.7 + 1); x += .32; y -= .62; o.location = (x, y, z); rl = .10 * math.sin(q * 2.2); o.rotation_euler = (D(90), rl, D(78)); s.sit(b, q, x, y, z + .27, 10, 8 + 5 * math.sin(q * 2.7), 1, (-8, 6 * math.sin(q * 2.4), 0)); b.place(x + .02, y, z + .30, 10, ry=math.degrees(rl)); [b.set("th" + k, rx=-58, ry=-sd * 40) for sd, k in ((-1, "R"), (1, "L"))]; [b.set("ua" + k, rx=-10 + 22 * math.sin(q * 4 + sd), ry=-sd * 74) for sd, k in ((-1, "R"), (1, "L"))]; b.look(brow=1, worry=.8, jaw=.35, blink=blink(q, .9, 2.4))
        for i, (e, x, y, r) in enumerate(((e1, -2.15, 5.6, 35), (e2, 2.35, 6.8, -35))): s.stand(e, q, x, y, s.gz(x, y, "banks"), r, i, 4, 0, (8, 0, 0)); e.set("uaL", rx=-80, ry=-20); e.set("faL", rx=-20)
        s.hide("barrel7", v=False); s.finish(9); s.cam.shoot(lerp((-.45, -3.7, 1.55), (.15, -6.0, 1.45), u), lerp((.10, 1.6, .60), (.16, -.6, .50), u), (.4, -.4 - .7 * q + .8, .5), lens=30, fstop=2.2, roll=2.5 * math.sin(q * 1.6))
    return fr
def town(s, night=False, fires=0):
    if night: s.sky((.75, .17, .035), (.16, .045, .045), (.02, .014, .035), 1, .36); s.world((.35, .15, .12), .35)
    else: s.sky((.98, .72, .46), (.58, .64, .68), (.18, .32, .50), 1, .42); s.world((.5, .6, .8), .5)
    for i in range(9): s.tree(f"blaze{i}", i < fires)
    for i in range(3): s.tree(f"lamp{i}", True); s.o[f"lamp{i}.light"].data.energy = 8 if night else 2
def s27_laketown(s, T):
    N = ["thorin", "bilbo", "balin", "dwalin", "kili", "bombur", "gloin"]; P = [s.show(n) for n in N]; town(s); s.sun((-.70, .55, -.45), 3.8, (1, .78, .52)); s.lit('AREA', (1.4, -4.8, 2.4), (0, -1, 1), 60, (1, .86, .66), 1.2); s.hide("posts", v=False)
    def fr(q, u):
        for i, p in enumerate(P): d = .5 * q; y = -2.3 + i * .62 + d; x = .10 + (.17 if i % 2 else -.17); s.walk(p, q, x, y, .745, 180, d * 1.1, i * 1.4, 1, 5, 0, (-4, 0, 22 * sway(q, i, .3)))
        s.flow("LakeW", 0, q * .1, q * .14); shift_mist(bpy.data.materials["Mmist0"], q * .2); s.o["boat"].location = (-1.75, -.6 + .1 * q, .02 * math.sin(q * 2)); s.finish(9); s.cam.shoot(lerp((1.15, -5.6, 1.35), (.35, -5.2, 2.75), ez(u, .05, 1)), lerp((-.1, 2, 1.45), (.25, 12, 3.0), ez(u, .1, 1)), lerp((0, -1.5, 1.2), (0, 6, 2), u), lens=27, fstop=2.6)
    return fr
def lying(m, q, hp, up=0.0, k=1.45, jaw=.05, yaw=0, lid=1, hx=0, br=0):
    """Smaug curled on the hoard, head at hp"""
    h = Vector(hp); b = .05 * math.sin(q * 1.6 + br); n1 = h + Vector((.55, .9, .30 + .35 * up)); n2 = Vector((1.5, 4.0, 1.5 + .7 * up + b)); m.spine([h, n1, n2, (1.0, 5.6, 1.55 + b), (-1.6, 6.6, 1.5 + b), (-3.2, 5.2, 1.0), (-2.9, 3.4, .75), (-1.9, 2.5, .62)], k); m.headpose(1.35 * k / 1.45 * 1.25, rx=hx, rz=yaw, jaw=jaw, lid=lid); m.wings(k * .95, 10, up=22 + 6 * up + 2 * math.sin(q * 1.6), fold=.86, outer=0); m.legs(k * .8, 10, 18, rx=20)
def halllight(s, k=1.0): s.dark(); s.world((.30, .16, .07), .16 * k); return [s.lit('AREA', (-4.2, 1.0, 5.2), (.3, 3.4, 1.2), 520 * k, (1, .62, .28), 1.6), s.lit('AREA', (3.6, 8.5, 5.2), (0, 4, 1.6), 620 * k, (1, .42, .14), 1.6), s.lit('AREA', (2.2, -3.6, 2.4), (0, 0, .7), 60 * k, (.62, .74, 1), 1.0)]
def s28_enter(s, T):
    m = s.show("smaug"); b = s.show("bilbo"); halllight(s, .9); t1 = at("dragon0", "encounters") - at("dragon0"); g = s.lit('POINT', (0, 0, 1), None, 0, (1, .5, .12), .2)
    def fr(q, u):
        k = ez(q, t1 - .55, t1 + .75); y = -2.7 + .85 * ez(q, -.2, t1 - .3); d = y + 2.7; s.walk(b, q, -.42, y, s.gz(-.42, y, "hoard"), 184, d, 0, 1 - ez(q, t1 - .5, t1 - .2), 9, 0, (-4 - 14 * k, 0, 0)); b.set("uaL", rx=-20 * k, ry=-14 - 26 * k); lying(m, q, lerp((-.1, 2.35, .92), (-.05, 2.15, 2.15), k), k, 1.45, .05 + .22 * ez(q, t1 + .4, T), 8 - 6 * k, 1 - ez(q, t1 - .75, t1 - .35), 10 * k - 2); s.dust(q, (0, 0, -.3), 1.5); s.finish(9); s.cam.shoot(lerp((-.80, -4.6, 1.0), (-.62, -4.15, 1.05), u), lerp((-.15, 1.6, 1.05), (-.10, 1.6, 1.62), ez(q, t1 - .6, t1 + .8)), lerp((-.4, y, .8), (-.05, 1.6, 1.9), ez(q, t1 - .6, t1 + .1)), lens=27, fstop=1.8)
    return fr
def s29_talk(s, T):
    m = s.show("smaug"); b = s.show("bilbo", hands=("open", "open")); halllight(s, 1.0); s.lit('AREA', (-2.6, -2.2, 2.6), (0, 1, 1.4), 80, (1, .66, .34), .8)
    def fr(q, u):
        jw = .22 + .55 * abs(sway(q, 4, 1.3)); lying(m, q, (.42 + .10 * math.sin(q * 1.1), 1.05 + .08 * math.sin(q * .9), 1.72 + .10 * math.sin(q * 1.4)), 1, 1.45, jw, -22 + 7 * math.sin(q * .9), blink(q, 1.4), 17); s.stand(b, q, -.50, -1.55, s.gz(-.5, -1.55, "hoard"), 158, 1, -6, 0, (-20, 5 * sway(q, 2, .5), 0)); b.set("uaL", rx=-46 + 12 * sway(q, 1, .9), ry=-26); b.set("faL", rx=-50); s.dust(q, (0, 0, -.3), 1.4); s.finish(9); s.cam.shoot(lerp((-1.0, -3.5, .95), (-.78, -3.15, .92), u), lerp((.04, 0, 1.25), (.06, 0, 1.28), u), (.1, -.2, 1.45), lens=28, fstop=2.0)
    return fr
def s30_spot(s, T):
    m = s.show("smaug"); s.world((.30, .16, .07), .14); s.lit('AREA', (-2.4, -1.8, 1.2), (0, 1.6, 1.7), 80, (1, .74, .48), .7); s.lit('AREA', (3.0, 3.5, 3.2), (0, 1.6, 1.8), 260, (1, .40, .13), .9); g = s.lit('SPOT', (.3, -2.2, 1.3), (0, 1.5, 1.8), 110, (1, .95, .85), .1, spot=15); st = {}
    def fr(q, u):
        b_ = .05 * math.sin(q * 1.7); m.spine([(-.2, -.2, 4.2), (-.1, .9, 3.7), (.0, 1.75 + b_, 2.6), (.05, 2.0 + b_, 1.5), (.3, 2.7, .6), (1.2, 4.5, .5), (0, 6.5, .5)], 1.5, up=(0, 1, 0)); m.headpose(1.7, rx=20, jaw=.2); m.wings(1.4, 9, up=20, fold=.8); m.legs(1.2, 9, 17, rx=30); s.finish(9); c = m.j["bare"].matrix_world.translation.copy(); aim(g, c); s.E(g, .4 + 1.4 * ez(q, .3, 1.0)); e = ez(u, 0, 1); s.dust(q, (0, .5, .5), .8); s.cam.shoot(lerp((c.x + .5, c.y - 3.1, c.z - .85), (c.x + 1.05, c.y - 1.55, c.z - .22), e), lerp((c.x - .25, c.y, c.z + .15), (c.x - .08, c.y, c.z), e), c, lens=38, fstop=2.0)
    return fr
def s31_attack(s, T):
    m = s.show("smaug"); town(s, True, 9); fl = s.flames(130, 5); g = s.lit('POINT', (0, 4, 4), None, 2600, FIREC, .5); s.sun((-.5, .7, -.5), .9, (.6, .5, .9)); fg = [s.lit('POINT', (x, y, z + .5), None, 260, FIREC, .3) for x, y, z in ((-2.35, 2.6, 2.5), (2.5, 3.0, 2.7), (0, 7.5, 3.4))]; ta = at("dragon2", "Smaug attacks") - at("dragon2")
    def fr(q, u):
        n = ez(q, ta - 1.2, ta + .8); a = q / T; c = Vector((-3.4 + 5.6 * a, 11.5 - 7.6 * a, 7.2 - 2.4 * a + .25 * math.sin(q * 5))); d = Vector((.62 - .5 * a, -.95, -.20 + .10 * a)); on = snap(q, .6, .3, .05); fly(m, q, c, d, .72, 1, 6, .2 + .7 * min(1, on), 1.05); h = m.j["head"].matrix_world; o = h @ Vector((0, -1.0, -.10)); dr = (h.to_3x3() @ Vector((0, -1, -.55))).normalized(); fl(q, o, dr, 4.4, .85, min(1, on), .30, 2.1, .04); g.location = o + dr * 1.8; s.E(g, min(1, on) * flick(q))
        for i in range(9): k = ez(q, (.2, .5, 1.6, .9, 1.4, .3, 1.9, 2.4, 2.9)[i], (.2, .5, 1.6, .9, 1.4, .3, 1.9, 2.4, 2.9)[i] + .7); s.fires(f"blaze{i}", q + i, max(.01, k) * (1.0, 1.1, 1.2, 1.2, 1.3, 1.1, 1.1, .8, .8)[i])
        for i, l in enumerate(fg): s.E(l, flick(q, i) * ez(q, .4 + i * .3, 1.4 + i * .3))
        s.flow("LakeW", 0, q * .1, q * .3); shift_mist(bpy.data.materials["Mmist0"], q * .5); s.finish(16); s.cam.shoot(lerp((.7, -5.6, 1.30), (-.35, -4.9, 1.5), u), lerp((-.4, 6, 4.0), (.2, 5, 3.7), ez(u, 0, 1)), lerp((0, 6, 4), (0, 4, 3.6), u), lens=24, fstop=2.8, roll=2 * math.sin(q * 2))
    return fr
def bardset(s):
    p = s.show("bard", hands=("relax", "grip")); town(s, True, 7); s.lit('POINT', (-2.3, 3.0, 3.0), None, 300, FIREC, .3); s.lit('POINT', (2.4, 3.2, 3.0), None, 300, FIREC, .3); s.lit('AREA', (-1.8, -3.0, 2.8), (.1, -.7, 2.0), 46, (1, .55, .26), .8); s.lit('AREA', (1.6, 1.4, 3.2), (.1, -.7, 2.0), 90, (1, .38, .12), .7); s.lit('AREA', (1.7, -3.0, 1.9), (.1, -.7, 2.0), 34, (.6, .68, 1), .8); return p
def s32_thrush(s, T):
    p = bardset(s); t = s.show("thrush"); s.lit('AREA', (1.1, -1.9, 2.4), (.28, -.75, 2.05), 12, (1, .86, .66), .4); p.j["arrow"].hide_render = True; tl = at("dragon3", "from a thrush") - at("dragon3")
    def fr(q, u):
        for i in range(7): s.fires(f"blaze{i}", q + i, 1.1)
        k = ez(q, .9, 1.4); s.stand(p, q, .02, -.70, .745, -8, 1, 2, 0, (2 - 2 * k, -7 * k, 14 * k)); p.look(yaw=17 * k, brow=.2 + .5 * ez(q, tl - .4, tl), furrow=.55 * (1 - ez(q, tl - .4, tl)), pitch=-2, blink=blink(q, .7, 2.2)); s.settle(); sh = p.j["torso"].matrix_world @ Vector((.215, -.045, .455)); fl_ = 1 - ez(q, .2, .85); hop = .012 * abs(math.sin(q * 9)) * (q > 1); t.place(sh.x + .9 * fl_, sh.y - .5 * fl_, sh.z + .090 + .55 * fl_ + hop, -58 + 9 * math.sin(q * 5) * (q > 1), rx=-24 + 8 * math.sin(q * 8) * (q > 1.1), k=1.55); fw = fl_ > .02
        for sd, kk in ((-1, "R"), (1, "L")): t.set("w" + kk, ry=-sd * (60 + 50 * math.sin(q * 40)) * fw)
        s.finish(9); s.cam.shoot(lerp((.36, -2.55, 2.12), (.30, -2.05, 2.14), ez(u, 0, 1)), lerp((.10, -.7, 2.07), (.13, -.7, 2.11), u), (.12, -.85, 2.1), lens=46, fstop=2.0)
    return fr
def s33_shoot(s, T):
    p = bardset(s); s.hands(p, "grip", "grip"); st = s.mat("bstr", lambda: simple("BowString", (.7, .62, .45), .6)); tr = min(T - .28, at("dragon3", "Smaug with") - at("dragon3", "and kills") + .10); a = p.j["arrow"]; D0 = Vector((.42, -.80, .43)).normalized()
    ar = s.o["TMPar"] if "TMPar" in s.o else make_mesh("TMPar", *tube([(0, 0, -.40), (0, 0, .40)], .007, 8), s.mat("arb", lambda: simple("ArrowBlack", (.012, .012, .014), .3, .6))); ar.rotation_mode = 'QUATERNION'; hd = make_mesh("TMPhd", *lathe([(0, .40), (.020, .405), (.012, .45), (0, .52)], 8), ar.data.materials[0]); hd.parent = ar; vv = Batch(3)
    for i in range(3): v = np.array([[.004, 0, -.39], [.034, 0, -.37], [.034, 0, -.30], [.004, 0, -.27]]); vv.add((np.vstack([v, v + [0, .002, 0]]), np.array([[0, 1, 2, 3], [7, 6, 5, 4]])), rot(rz=i * 2.09), edge=0)
    fe = vv.build("TMPfe", ar.data.materials[0]); fe.parent = ar
    def fr(q, u):
        for i in range(7): s.fires(f"blaze{i}", q + i, 1.1)
        dr = ez(q, -.5, tr - .25); rel = q >= tr; yaw = 28; s.stand(p, q, .10, -.70, .745, yaw - 62, 1, -6, 0, (-16, 0, 58)); p.look(pitch=14, furrow=.9, yaw=4, blink=0); s.settle(); hd_ = p.j["torso"].matrix_world @ Vector((0, -.05, .47)); bowc = hd_ + D0 * .52 + Vector((0, 0, .02)); up_ = Vector((0, 0, 1)); up_ = (up_ - D0 * up_.dot(D0)).normalized(); s.grip(p, "L", bowc, up_, D0, (.3, .1, -1)); b = p.j["bow"]; upd(); x = up_.cross(D0).normalized(); M = Matrix((x, -D0, up_)).transposed(); P_ = b.parent.matrix_world.to_3x3().normalized(); b.rotation_quaternion = (P_.inverted() @ M).to_quaternion(); pull = .13 + .28 * dr if not rel else .02; nock = bowc - D0 * (pull + .10); s.grip(p, "R", nock - D0 * .03 if not rel else nock - D0 * .22 , up_, D0, (-.4, .5, -.4)); upd(); bm = b.matrix_world; tips = [bm @ Vector((0, .20, sg * .61)) for sg in (-1, 1)]
        for n, tp in zip(("TMPs0", "TMPs1"), tips):
            if n not in s.o: o = make_mesh(n, *lathe([(1, 0), (1, 1)], 6), st); o.rotation_mode = 'QUATERNION'
            o = s.o[n]; e = nock if not rel else (tips[0] + tips[1]) / 2 + D0 * .015 * math.sin(q * 90); d = e - tp; o.location = tp; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); o.scale = (.0032, .0032, d.length)
        a.hide_render = True; ar.location = nock + D0 * (.40 + (max(0, q - tr) * 16)); ar.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(D0); s.finish(9); s.cam.shoot(lerp((1.75, -2.55, 1.72), (1.52, -2.40, 1.80), u), lerp((.20, -.85, 2.02), (.24, -.9, 2.06), u), lerp((.3, -1.0, 2.1), (.2, -.9, 2.1), u), lens=34, fstop=2.0, roll=-3)
    return fr
def s34_hit(s, T):
    m = s.show("smaug"); town(s, True, 9); s.sun((-.4, .8, -.45), 1.1, (.65, .5, .85)); fg = [s.lit('POINT', (x, y, z + .5), None, 300, FIREC, .3) for x, y, z in ((-2.35, 2.6, 2.5), (2.5, 3.0, 2.7), (0, 7.5, 3.4))]; s.lit('AREA', (-3, -3, 2), (0, 5, 6), 1700, (1, .48, .18), 3); th = .34; ar = make_mesh("TMParr", *tube([(0, 0, -.55), (0, 0, .55)], .018, 8), s.mat("arb", lambda: simple("ArrowBlack", (.012, .012, .014), .3, .6))); ar.rotation_mode = 'QUATERNION'; fl = s.flames(26, 8); spl = [make_mesh("TMPsp", *lathe([(0, -.5), (.35, -.2), (.4, .1), (.15, .5), (0, .7)], 7), s.mat("spm", lambda: ghost("Splash", (.8, .85, .95), .5, .9))) for _ in range(26)]; r = np.random.default_rng(5); SV = r.uniform((-1.6, -1.0, 3), (1.6, 1.0, 6.5), (26, 3))
    def fr(q, u):
        f = max(0, q - th); fall = K(f, (.35, 0), (1.5, 1)) if False else min(1.0, max(0, f - .14) ** 2 / .40); c = Vector((.2 + .3 * u, 6.6, 6.3 - 6.6 * fall + .25 * math.sin(q * 5) * (1 - min(1, f * 2)))); dd = Vector((-.25, -1.0 + .35 * min(1, f * 2), .28 + .8 * min(1, f * 3) - 2.6 * fall)); fly(m, q * (1 - .4 * min(1, f)), c, dd, .78, 1 - .75 * min(1, f * 1.5), -14 * min(1, f * 4), .35 + .6 * min(1, f * 5), 1.0); upd(); tgt = m.at[4][0] + m.at[4][1] @ Vector((0, 0, -m.at[4][2] * .5)); p0 = Vector((.9, -4, 2.2)); a = min(1, q / th); ar.location = p0.lerp(tgt, a) if a < 1 else tgt; ar.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(tgt - p0) if q < th else ar.rotation_quaternion; fl(q, tgt, Vector((0, -1, .3)), .9, .45, (1 if 0 < f < .4 else 0), .9, 3.0)
        for i in range(9): s.fires(f"blaze{i}", q + i, 1.1)
        for i, l in enumerate(fg): s.E(l, flick(q, i))
        ts = th + .14 + .46
        for i, o in enumerate(spl): b = q - ts; o.hide_render = b < 0; x, y, z = SV[i]; o.location = (.5 + x * (b + .2), 6.0 + y * b, max(-1, z * b - 4.9 * b * b)); o.scale = (.16 + .2 * b, .16 + .2 * b, .45)
        s.flow("LakeW", 0, q * .1, q * .4); s.finish(16); s.cam.shoot((.35, -4.6, 1.25), lerp((.1, 6, 4.9), (.2, 6, 2.6), fall), (.2, 5.4, 5), lens=26, fstop=3.0, roll=3 * math.sin(q * 3))
    return fr
def s35_free(s, T):
    s.world((.55, .42, .26), .30); s.lit('AREA', (-4.4, 2.0, 5.6), (0, 3, .8), 420, (1, .82, .55), 1.4); sp = s.lit('SPOT', (-1.3, 11.8, 7.4), (.1, .8, .2), 9000, (1, .88, .62), .25, spot=30); s.lit('AREA', (3.6, -2.2, 3.2), (0, 2, .7), 150, (1, .72, .42), 1.2); beam(s)
    def fr(q, u): s.E(sp, .35 + .65 * ez(q, .1, 1.1)); s.dust(q, (0, .3, -.2), 1.7); set_glow(bpy.data.materials["Mote"], 3.2); s.cam.shoot(lerp((1.2, -3.5, .62), (-.4, -3.9, 2.35), ez(u, 0, 1)), lerp((-.1, 3, .95), (0, 5, 1.7), u), (0, 1.2, .5), lens=27, fstop=1.6)
    return fr
def beam(s):
    m = s.mat("beam", lambda: mist("BeamM", (1, .78, .45), .20, .6, .45))
    for i, (x, w) in enumerate(((-.9, .7), (-.1, .5), (.55, .8))): o = make_mesh("TMPbeam", np.array([[-w * .3, 0, 0], [w * .3, 0, 0], [w, 0, -15.5], [-w, 0, -15.5]]), [[0, 1, 2, 3]], m, smooth=False); o.location = (x - .6, 9.6 - i * .4 + 3.1, 7.6 + 3.2); o.rotation_euler = (D(-46), 0, D(4 * i - 4)); o.visible_shadow = False
def s36_greed(s, T):
    t = s.show("thorin", hands=("relax", "open")); t.j["crown"].hide_render = False; t.j["hood"].hide_render = True; t.j["tassel"].hide_render = True; hair = s.mat("th", lambda: 0) if False else None; D_ = [s.show(n) for n in ("balin", "dwalin", "bofur")]; b = s.show("bilbo"); s.world((.30, .17, .07), .16); s.lit('AREA', (-1.5, -3.0, 2.3), (0, -.6, 1.4), 75, (1, .74, .40), .8); s.lit('AREA', (1.3, -2.8, 1.7), (0, -.6, 1.3), 22, (1, .80, .60), .8); s.lit('AREA', (2.6, 3.2, 3.2), (0, 0, 1), 260, (1, .50, .16), .9); s.lit('AREA', (-3.8, 3, 4.2), (0, 2, .8), 320, (1, .62, .28), 1.4); th = thorinhair(s, t); t1 = at("battle0", "refuses") - at("battle0")
    def fr(q, u):
        z = s.gz(0, -.6, "hoard"); k = snap(q, t1, .4, .12); s.stand(t, q, 0, -.6, z, 4 - 10 * k, 1, 5 - 6 * k, 0, (12 * (1 - k) - 5 * k, 6 * sway(q, 1, .3), 10 * (1 - k))); t.look(furrow=.5 + .5 * k, brow=-.1, pitch=-14 * (1 - k), blink=blink(q, .9, 2.9), yaw=0); g = 1 - k
        s.settle(); c = t.j["torso"].matrix_world @ Vector((0, -.24, .18)); s.reach(t, "R", c + Vector((-.07, .02, .0)), (-.9, .2, -.5), (0, -.3, 1), (.9, -.5, .15)) if k < .5 else (t.set("uaR", rx=-70 * k, ry=30), t.set("faR", rx=-30), t.set("haR", rx=-40)); t.arm_ik("L", c + Vector((.07, .02, -.02 + .05 * k)), (.9, .2, -.5)); t.hand_world("L", (0, -.3, 1), (-.9, -.5, .15)); cp.location = c + Vector((.0, -.03, .01 + .05 * k)); cp.rotation_euler = (.15 * math.sin(q), .1, q * .3)
        for i, p in enumerate(D_): x, y, r = [(-.85, 1.0, 12), (.80, 1.25, -14), (-.25, 2.0, 0)][i]; s.stand(p, q, x, y, s.gz(x, y, "hoard"), r, i, 4 + 3 * k, 0, (8, 0, 10 * sway(q, i, .3))); p.look(worry=.9, brow=.6, blink=blink(q, .5 + i * .5))
        s.stand(b, q, .62, .55, s.gz(.62, .55, "hoard"), -24, 4, 2, 0, (0, -6, 0)); b.look(worry=1, brow=.7, yaw=-8, blink=blink(q, 1.3)); s.dust(q, (0, -.4, -.3), 1); s.finish(9); s.cam.shoot(lerp((-.35, -3.3, z + .95), (-.12, -2.35, z + .98), ez(u, 0, 1)), lerp((0, -.5, z + .86), (0, -.5, z + .94), u), (0, -.85, z + 1.0), lens=38, fstop=1.8)
    from worlds import goblet; b_ = Batch(3); goblet(b_, (0, 0, -.10), 1.0); cp = b_.build("TMPcup", bpy.data.materials["Gold"]); gm = Batch(4); [gm.add(lathe([(0, -1), (.8, -.45), (1, 0), (.7, .55), (0, .65)], 7), rot(rx=pi / 2, rz=a) * .016, (.058 * math.sin(a), -.058 * math.cos(a), .075), col=(.65, .02, .03), paint=1, edge=0) for a in np.linspace(0, 6.28, 7)[:-1]]; o = gm.build("TMPgm", bpy.data.materials["Gem"]); o.parent = cp
    return fr
def thorinhair(s, t):
    if "TMPhair" in s.o: return s.o["TMPhair"]
    o = carve("TMPhair", scaled(mop_sdf(.16), .80), [x * .8 for x in (-.19, -.17, -.14)], [x * .8 for x in (.19, .24, .46)], .0030, bpy.data.materials["CarvedSkin"], flat((.045, .038, .036), .95), gouge=.001); o.parent = t.j["head"]; return o
def s37_arkenstone(s, T):
    b = s.show("bilbo", hands=("open", "open")); s.hands(b, "point", "open"); d, k_ = s.show("bard", "king"); d.j["bow"].hide_render = d.j["arrow"].hide_render = True; s.hide("bed", "blanket"); s.world((.10, .13, .25), .25); a = s.o["arkenstone"]; g = s.lit('POINT', (0, 0, 1), None, 26, (.72, .84, 1), .06); s.lit('AREA', (-1.3, -2.7, 2.2), (0, .1, 1.1), 62, (1, .74, .46), .7); s.lit('AREA', (.6, 2.0, 2.7), (0, 0, 1.3), 60, (.42, .56, 1), .7); t1 = at("battle1", "Arkenstone") - at("battle1") - .5; s.hide("furn", v=False)
    def fr(q, u):
        s.lamp("lamp", (1.35, .52, .635), .7, flick(q)); r = ez(q, t1 - .6, t1 + .4); z = s.gz(0, -.75); s.stand(b, q, -.02, -.80, z, 176 - 150 * (1 - 1) - 0, 1, -3, 0, (-16, 0, -10)); b.place(-.02, -.80, z + b.S["root"], 158); b.look(brow=.6, worry=.6); s.settle(); c = b.j["torso"].matrix_world @ Vector((0, -.20, .15 + .10 * r)); s.reach(b, "R", c + Vector((.045, -.02, -.05)), (.8, -.2, -.6), (1, .3, .1), (-.4, .4, 1)); s.reach(b, "L", c + Vector((-.045, .0, -.05)), (-.8, -.2, -.6), (-1, .3, .1), (.4, .4, 1)); a.location = c + Vector((0, .02, .085)); a.rotation_euler = (.2 * math.sin(q), .3, q * .7); g.location = a.location + Vector((0, -.03, .10)); s.E(g, (.10 + .90 * r) * (1 + .12 * math.sin(q * 5)))
        for i, (p, x, y, rz) in enumerate(((d, -.52, .30, 24), (k_, .50, .34, -24))): s.stand(p, q, x, y, s.gz(x, y), rz, i + 2, 5 + 9 * r, 0, (14 + 6 * r, 4 * sway(q, i, .4), 0)); p.look(pitch=-14, brow=.2 + .7 * r, furrow=.4 * (1 - r), blink=blink(q, .6 + i * .5, 2.9 + i * .4))
        d.set("uaR", rx=-24 - 22 * r, ry=14); d.set("faR", rx=-60); k_.set("uaL", rx=-28 - 24 * r, ry=-16); k_.set("faL", rx=-62); s.finish(9); s.cam.shoot(lerp((.75, -3.5, 1.25), (.42, -2.75, 1.15), ez(u, 0, 1)), lerp((0, -.2, 1.02), (0, -.3, 1.02), u), tuple(a.location), lens=33, fstop=2.2)
    return fr
def valley(s, k=1.0): s.sky((.62, .42, .30), (.30, .30, .34), (.09, .11, .17), 1.0, .40); s.world((.40, .45, .60), .45 * k); s.sun((.70, .50, -.42), 2.4 * k, (1, .72, .48))
def troop(s, src, n, name, pose):
    """three poses of one soldier fused for the crowd"""
    O = []
    for i in range(n):
        nm = f"FZ_{name}{i}"
        if nm not in s.o:
            p = s.show(src, hands=("grip", "open")); pose(p, i); s.fuse(p, nm); s.vis(p, False); s.on.remove(p)
        O.append(s.o[nm])
    return O
def charge(s, arm=-130):
    def f(p, i): s.walk(p, 0, 0, 0, 0, 0, [.05, .16, .30][i % 3] * 2, 0, 1, 8, .7); p.set("uaR", rx=arm + 22 * i, ry=18); p.set("faR", rx=-24 - 14 * i); p.look(brow=.2, furrow=.9, jaw=.7)
    return f
def wpose(p, i): p.place(0, 0, .52); p.run(.13 * i + .05, 1, 1); p.set("jaw", rx=16)
def march(I, q, sp=1.0, face=1):
    for n, (o, x, y, zf, ph) in enumerate(I): yy = y - sp * q * face; f = q * 7.5 + ph; o.location = (x + .02 * math.sin(f), yy, zf(x, yy) + .07 * abs(math.sin(f))); o.rotation_euler.y = .06 * math.sin(f); o.rotation_euler.x = .05 * math.sin(f + 1)
def spears(s, pts, seed=1):
    m = s.mat("spw", lambda: bpy.data.materials["OldOak"]); b = Batch(seed); [b.add(tube([(x, y, z), (x + b.rng.uniform(-.1, .1), y - .1, z + b.rng.uniform(1.5, 1.9))], .012, 6), edge=0) for x, y, z in pts]; return b.build("TMPspears", m)
def s38_army(s, T):
    s.hide("cloud"); valley(s, .55); s.sky((.70, .28, .10), (.22, .13, .13), (.04, .04, .08), 1, .36); G = troop(s, "goblin", 3, "gob", charge(s)) + troop(s, "goblin1", 2, "gobb", charge(s, -110)); W_ = troop(s, "wolf", 3, "wolf", wpose); r = np.random.default_rng(4); I = []; J = []; h = lambda x, y: max(s.gz(x, y, "valley"), s.gz(x, y, "ridgeL") if x < -1.6 else -9, s.gz(x, y, "ridgeR") if x > 1.6 else -9)
    for i in range(46): x = r.uniform(-2.9, 2.9); y = r.uniform(2.6, 9.5); I.append((s.inst(G[i % 5], (x, y, 0), r.uniform(-8, 8), r.uniform(.95, 1.15)), x, y, h, r.uniform(0, 6)))
    for i, (x, y) in enumerate(((-.75, 1.7), (.85, 1.3), (-1.9, 2.6), (2.0, 2.8), (.1, 2.9), (-.9, 4.2), (1.2, 4.6))): J.append((s.inst(W_[i % 3], (x, y, 0), r.uniform(-6, 6), 1.25), x, y, h, i * 1.9))
    s.lit('AREA', (-2.8, -2.5, 2.8), (0, 2, .6), 150, (1, .46, .18), 1.0); s.lit('AREA', (2.4, 9, 5), (0, 4, .8), 900, (1, .36, .12), 2.0)
    def fr(q, u): march(I, q, .75); march(J, q, 1.0); [setattr(o.rotation_euler, "x", .16 * math.sin(q * 8 + p)) for o, _, _, _, p in J]; shift_mist(bpy.data.materials["Mmist0"], q * .3); s.dust(q, (0, 0, -.3), 2); s.finish(); s.cam.shoot(lerp((.3, -3.1, 2.9), (-.15, -3.2, .95), ez(u, 0, 1)), lerp((0, 7, 1.0), (0, 5, 1.05), ez(u, 0, 1)), (0, 1.5 - .6 * q, .8), lens=27, fstop=2.0)
    return fr
def s39_unite(s, T):
    s.hide("ridge"); valley(s, 1.1); H = [s.show("bard", hands=("relax", "grip")), s.show("king", hands=("grip", "relax")), s.show("thorin", hands=("grip", "open"))]; H[2].j["crown"].hide_render = False; H[2].j["hood"].hide_render = H[2].j["tassel"].hide_render = True; thorinhair(s, H[2]); E_ = troop(s, "elf", 2, "elf", charge(s, -100)) + troop(s, "elf2", 1, "elfb", charge(s, -100)); D_ = troop(s, "dwalin", 2, "dw", charge(s, -110)) + troop(s, "bifur", 1, "dwb", charge(s, -110)) + troop(s, "balin", 1, "dwc", charge(s, -110)); r = np.random.default_rng(7); I = []; h = lambda x, y: s.gz(x, y, "valley"); s.lit('AREA', (-2.5, -4.5, 2.6), (0, 0, 1), 130, (1, .80, .56), 1.2); sw = [stingmesh2(s, i) for i in range(2)]
    for i in range(38): x = r.uniform(-2.8, 2.8); y = r.uniform(1.7, 8.5); src = (D_[i % 4] if x < -.3 else E_[i % 3]) if i % 3 else (E_[i % 3] if x < 0 else D_[i % 4]); I.append((s.inst(src, (x, y, 0), r.uniform(-8, 8), 1), x, y, h, r.uniform(0, 6)))
    sp = spears(s, [(r.uniform(-2.6, 2.6), r.uniform(2, 8), .8) for _ in range(40)])
    def fr(q, u):
        march(I, q, .7); sp.location = (0, -.7 * q, .05 * math.sin(q * 9))
        for i, p in enumerate(H): x, y = [(-.72, .55), (.74, .60), (0, -.15)][i]; d = .85 * q; y -= d; s.walk(p, q, x, y, h(x, y), 0, d * 1.05, i * 1.2, 1, 6, .35, (-6, 0, 0)); p.look(furrow=.8, brow=.1)
        s.settle()
        for i, p in enumerate((H[1], H[2])): c = p.j["torso"].matrix_world @ (Vector((-.30, -.20, .50)) if i == 0 else Vector((-.24, -.16, .42))); th = Vector((-.12, -.30, 1)).normalized(); s.grip(p, "R", c, th, (.4, -.9, 0)); sw[i].location = c + th * .42; sw[i].rotation_quaternion = Vector((0, 0, 1)).rotation_difference(th)
        s.finish(); s.dust(q, (0, -1, -.3), 2); s.cam.shoot(lerp((.55, -4.3, .60), (.2, -4.6, .85), u), lerp((0, 2, 1.12), (0, 2, 1.06), u), (0, -.6 - .8 * q, 1), lens=28, fstop=2.2, roll=2 * math.sin(q * 3))
    return fr
def stingmesh2(s, i): v, f = rbox((.045, .010, .74), .002, 5); v[:, :2] *= np.clip((.38 - v[:, 2]) / .14, .04, 1)[:, None]; b = Batch(3); b.add((v, f), edge=.2); b.add(rbox((.17, .025, .025), .006, 2), None, (0, 0, -.33), edge=.2); b.add(rbox((.024, .024, .18), .006, 2), None, (0, 0, -.43), edge=.2); o = b.build("TMPsw", s.mat("stl", lambda: simple("Steel2", (.55, .54, .52), .25, 1.0, .3))); o.rotation_mode = 'QUATERNION'; return o
def s40_beorn(s, T):
    s.hide("ridge"); valley(s, 1.0); b = s.show("bear"); E_ = [s.show("eagle")] + [s.show(n) for n in s.more("eagle", 2)]; G = troop(s, "goblin", 3, "gob", charge(s)) + troop(s, "goblin1", 2, "gobb", charge(s, -110)); W_ = troop(s, "wolf", 3, "wolf", wpose); r = np.random.default_rng(9); h = lambda x, y: s.gz(x, y, "valley"); I = []; F = []
    for i in range(24): x = r.uniform(-2.8, 2.8); y = r.uniform(2.6, 7.5); I.append((s.inst(G[i % 5], (x, y, 0), 180 + r.uniform(-25, 25), 1), x, y, h, r.uniform(0, 6)))
    for i in range(7): F.append((s.inst(G[i % 5], (0, 0, 0), r.uniform(0, 360), 1), r.uniform(-1.4, 1.4), r.uniform(1.5, 3.4), r.uniform(2.2, 4.2), r.uniform(.3, 1.4)))
    s.lit('AREA', (-2.6, -4.0, 2.4), (0, 0, 1), 150, (1, .74, .48), 1.0); s.noglo(s.lit('AREA', (2.4, 3.6, 3.4), (0, 0, 1.2), 260, (.65, .72, 1), 1.0)); s.hide("cloud")
    def fr(q, u):
        march(I, q, -.9); rs = snap(q, .75, .55, .10) * (1 - ez(q, 2.1, 2.5)); y = -.1 - .55 * q; k = 1.75; b.place(0, y, 1.02 + .62 * rs + h(0, y), 8 * math.sin(q * 1.5), rx=-58 * rs, k=k); b.run(q * .8, 1, .8 * (1 - rs)); b.set("jaw", rx=30 * rs + 10); b.set("head", rx=30 * rs + 6 * math.sin(q * 9) * rs, rz=14 * math.sin(q * 3.4)); [b.set(f"u{i}", rx=-52 * rs - 26 * rs * math.sin(q * 7 + i * 2.4) - (1 - rs) * 30 * math.sin(q * 8 + i * 3)) for i in (0, 1)]; [b.set(f"u{i}", rx=44 * rs) for i in (2, 3) if rs > .3]
        for o, x, y0, vz, t0 in F: a = q - t0; o.hide_render = a < 0; o.location = (x * (.3 + 1.3 * a), y0 * .5 + 1.1 * a, .5 + vz * a - 4.0 * a * a); o.location.z = max(o.location.z, .1); o.rotation_euler = (a * 5, a * 3 * (1 if x > 0 else -1), a * 2)
        for i, e in enumerate(E_): x, yy, z = [(-1.3, 4.2, 3.7), (1.35, 5.4, 4.5), (-.2, 8.5, 5.6)][i]; f = q * 5.2 + i * 2; e.place(x + .7 * u * (1 if i % 2 else -1), yy - 2.6 * u, z - .55 * u + .15 * math.sin(f - 1.2), 14 * (-1) ** i, rx=12, k=1.6); e.flap(12 + 32 * math.sin(f), 8 + 22 * math.sin(f - .9)); e.set("feet", rx=-10); e.set("tail", rx=8 * math.sin(f))
        s.dust(q, (0, -1, -.3), 2); s.finish(); s.cam.shoot(lerp((-.55, -5.0, .75), (.15, -5.2, .95), ez(u, 0, 1)), lerp((0, 1, 1.95), (0, 1, 2.05), u), (0, -.6, 1.4), lens=26, fstop=2.4, roll=3 * math.sin(q * 2.6))
    return fr
def s41_farewell(s, T):
    t = s.show("thorin", hands=("relax", "open")); b = s.show("bilbo"); g = s.show("gandalf", hands=("grip", "relax")); t.j["hood"].hide_render = t.j["tassel"].hide_render = t.j["chain"].hide_render = True; thorinhair(s, t); s.world((.12, .14, .24), .25); bd = s.o["bed"]; bd.location = (0, .35, 0); bd.rotation_euler = (0, 0, D(74)); s.lit('AREA', (-1.2, -2.4, 2.0), (-.2, .4, .75), 62, (1, .76, .50), .8); s.lit('AREA', (.4, 2.2, 2.7), (0, .2, .7), 65, (.46, .60, 1), .8); s.o["arkenstone"].hide_render = True; s.hide("furn", v=False); s.lit('POINT', (1.35, .30, .95), None, 26, WARM, .1); mt = Matrix.Rotation(D(74), 3, 'Z'); td = at("battle4", "before dying") - at("battle4"); [setattr(t.j[k], "hide_render", True) for k in ("robe", "pelvis", "thR", "thL", "snR", "snL", "ftR", "ftL", "pinKR", "pinKL")]
    def fr(q, u):
        s.lamp("lamp", (1.35, .52, .635), .8, flick(q)); w = ez(q, td - .2, td + .7); br = math.sin(q * 2.4) * (1 - w); hd = t.S["waist"][2] + t.S["neck"][2] + .10; c = Vector((0, .35, 0)) + mt @ Vector((0, .74 - hd, .505 - hd * .16)); t.neutral(); t.gz = None; o = t.j["root"]; t.place(c.x, c.y, c.z + .015); zh = (mt @ Vector((0, 1, 0)) + Vector((0, 0, .16))).normalized(); yh = Vector((0, 0, -1)); yh = (yh - zh * yh.dot(zh)).normalized(); o.rotation_quaternion = Matrix((yh.cross(zh), yh, zh)).transposed().to_quaternion(); t.set("torso", rx=6 + 1.2 * br); t.set("head", rx=16 - 6 * w, rz=22 - 10 * w, ry=-6); t.look(blink=max(.35, blink(q, .8)) + .65 * w, worry=.7, brow=.3, yaw=-10); t.set("uaR", rx=-12, ry=8); t.set("faR", rx=-40)
        z = s.gz(-.58, -.42); s.stand(b, q, -.02, .98, s.gz(-.02, .98) + .06, -28, 1, 7 + 5 * w, 0, (8 + 12 * w, 5, -8)); b.look(worry=1, brow=.5, pitch=-10, blink=max(blink(q, 1.4), w * .8)); s.settle(); hnd = t.j["torso"].matrix_world @ Vector((-.06, -.23, .16)); s.reach(t, "L", hnd, (-.3, .6, .5)); s.reach(b, "R", hnd + Vector((-.04, .05, .07)), (-.6, .4, -.5)); s.reach(b, "L", hnd + Vector((.05, .05, .06)), (.6, .4, -.5))
        s.stand(g, q, .66, 1.60, s.gz(.66, 1.60), -14, 3, 6, 0, (18 + 6 * w, 0, 10)); g.set("uaR", rx=-24, ry=14); g.set("faR", rx=-62); g.set("staff", rx=88); g.look(pitch=-16, worry=.8, blink=max(blink(q, 1.9), w)); s.finish(9); s.cam.shoot(lerp((-.05, -2.9, 1.28), (-.20, -2.0, 1.16), ez(u, 0, 1)), lerp((0, .4, .90), (-.16, .4, .84), u), (-.2, .5, .80), lens=lerp((33,), (40,), ez(u, 0, 1))[0], fstop=2.0)
    return fr
def s42_home(s, T):
    b = s.show("bilbo", hands=("grip", "relax")); s.sky((1.0, .64, .30), (.66, .62, .56), (.24, .40, .60), 1, .44); s.world((.50, .55, .75), .5); s.sun((.80, .42, -.42), 3.8, (1, .76, .48)); theatre(s, False); s.lit('AREA', (-1.8, -5.6, 1.9), (0, -1.5, .7), 46, (1, .82, .6), 1.0); from worlds import chest; c_ = Batch(4); chest(c_, 0, 0, 0, 0, .52, True); ch = c_.build("TMPchest", bpy.data.materials["BenchPine"]); from worlds import coins as cn
    class L: gold = s.mat("gld", lambda: simple("GoldT", (.95, .58, .16), .28, 1.0, .35))
    co = cn("TMPcoins", 90, lambda x, y: .135 + .03 * np.cos(x * 14) * np.cos(y * 18), -.115, .115, -.06, .06, L, 2, .020); co.parent = ch; bn = Batch(5); bn.add(tube([(0, 0, -.55), (0, 0, .45)], .012, 8), edge=0); st = bn.build("TMPstick", bpy.data.materials["OldOak"]); st.rotation_mode = 'QUATERNION'; s.hide("flowers", v=False)
    def fr(q, u):
        d = .62 * q; y = -4.35 + d; tn = ez(q, T - 1.7, T - .9); x = .25 * math.sin(y * .9) * min(1, max(0, -y / 2)); s.walk(b, q, x, y, s.gz(x, y, "lawn"), 180 - 0, d * 1.08, 0, 1, 3, 0, (-6, 0, 34 * math.sin(q * .9))); b.look(brow=.5, blink=blink(q, 1.2, 3.2)); s.settle(); m = b.j["torso"].matrix_world; ch.location = m @ Vector((0, .20, .10)); ch.rotation_euler = (D(-8), 0, D(180 + 180)); ch.scale = (1.2,) * 3; st.hide_render = True; s.o["door"].rotation_euler = (0, 0, 0); s.o["cloud0"].location.x += .1 * q; s.finish(); s.cam.shoot(lerp((.75, -6.5, 1.05), (.50, -4.7, 1.30), ez(u, 0, 1)), lerp((-.02, -3.0, .85), (-.05, .4, 1.05), ez(u, 0, 1)), (0, y, .8), lens=33, fstop=1.8)
    return fr
def s43_courage(s, T):
    b = s.show("bilbo"); F = fireside(s, 0, .5, 1.5); s.o["ring"].hide_render = True; s.o["map"].hide_render = True; ac = s.o["armchair"]; ac.location = (.12, .80, 0); ac.rotation_euler = (0, 0, D(34)); s.lit('AREA', (1.6, -.6, 1.1), (.1, .7, .8), 16, (1, .56, .24), .6); cup = Batch(3); cup.add(lathe([(0, 0), (.028, 0), (.036, .03), (.036, .07), (.031, .07), (.030, .02), (0, .015)], 18), edge=0, col=(.70, .64, .50), paint=.95); cu = cup.build("TMPcup", bpy.data.materials["FreshBirch"]); s.o["lamp"].location = (0, 0, -9)
    def fr(q, u):
        F(q); s.lamp("lamp", (.95, -.1, .665), .4, flick(q, 2)); lk = ez(q, T * .45, T * .45 + .8); rz = 34; s.sit(b, q, .145, .765, .435, rz, -9, 1, (2 - 4 * lk, 7 - 4 * lk, 26 - 38 * lk)); b.look(yaw=10 - 14 * lk, pitch=-2 + 4 * lk, brow=.25 + .25 * lk, blink=max(.12, blink(q, .9, 2.0, 3.3))); s.settle(); m = b.j["torso"].matrix_world; c = m @ Vector((-.03, -.20, .10)); s.reach(b, "R", c + Vector((-.055, 0, -.01)), (-.8, .2, -.7), (0, -.2, 1), (.8, -.6, 0)); s.reach(b, "L", c + Vector((.055, 0, -.01)), (.8, .2, -.7), (0, -.2, 1), (-.8, -.6, 0)); cu.location = c + Vector((0, -.05, -.02)); s.finish(); s.cam.shoot(lerp((.75, -1.35, 1.32), (.52, -.72, 1.16), ez(u, 0, 1)), lerp((.26, .9, .95), (.17, .7, .97), u), (.12, .58, 1.0), lens=34, fstop=1.8)
    return fr
def s44_choice(s, T):
    m = s.show("smaug"); b = s.show("bilbo", hands=("grip", "relax")); s.world((.22, .10, .05), .10); s.lit('AREA', (0, 8.5, 4.6), (0, 0, .8), 1500, (1, .40, .11), 2.4); s.lit('AREA', (-2.4, -4.4, 2.2), (0, -1.6, .8), 34, (.50, .66, 1), .8); bl = stingmesh(s); g = s.lit('POINT', (0, 0, 1), None, 12, (.35, .62, 1), .06); s.lit('AREA', (-3.0, -.6, 3.2), (0, 2.2, 2.2), 420, (1, .52, .22), 1.0); s.lit('AREA', (2.8, .4, 1.4), (0, 2.2, 2.0), 120, (1, .40, .14), .8)
    def fr(q, u):
        r = ez(q, .7, 1.5); y = -1.75 + .30 * ez(q, .2, 1.3); z = s.gz(0, y, "hoard"); s.walk(b, q, -.30, y, z, 180, .3 * ez(q, .2, 1.3), 0, 1 - ez(q, 1.1, 1.4), 2, 0, (-14, 0, 0)); s.settle(); c = b.j["torso"].matrix_world @ Vector((-.17, -.17, .13 + .13 * r)); th = Vector((.18, .35 + .2 * r, -.5 + 1.5 * r)).normalized(); s.grip(b, "R", c, th, (-.4, .8, 0)); setsword(bl, c, th); g.location = bl.location; lying(m, q, (.0, 2.5 - .5 * u, 2.35 + .06 * math.sin(q * 1.6)), 1, 1.75, .15 + .45 * ez(q, 1.2, 2.4), 0, 0, 14); s.dust(q, (0, -.6, -.2), 1.6); set_glow(bpy.data.materials["Mote"], 3); s.finish(9); s.cam.shoot(lerp((.05, -4.0, .62), (.0, -4.6, .72), ez(u, 0, 1)), lerp((0, 1, 1.45), (0, 1, 1.58), u), lerp((0, y, .8), (0, 0, 1.4), .15), lens=27, fstop=2.4)
    return fr
def worldmap(s):
    """ink the parchment: mountains, forest, river, a lone peak, a dark land"""
    b = Batch(3); r = np.random.default_rng(6); ink = dict(edge=0, col=(.13, .06, .025), paint=1); h = .004; pk = lambda x, y, w, k=ink: b.add(tube([(x - w, y - w * .8, h), (x, y + w * .9, h), (x + w * .9, y - w * .8, h)], .0011, 5), **k)
    [pk(-.02 + .012 * math.sin(i * 2), -.15 + i * .030, .014 + .004 * (i % 2)) for i in range(11)]; [b.add(tube(np.c_[.095 + r.uniform(-.045, .045) + .008 * np.cos(np.linspace(0, 6.28, 9)), .02 + r.uniform(-.09, .09) + .008 * np.sin(np.linspace(0, 6.28, 9)), np.full(9, h)], .0009, 5), **ink) for _ in range(32)]; t = np.linspace(0, 1, 30); b.add(tube(np.c_[.045 + .012 * np.sin(t * 13), .16 - .30 * t, 0 * t + h], .0012, 5), **ink); b.add(tube(np.c_[-.215 + .02 * np.sin(t * 20) + .01 * np.sin(t * 47), -.17 + .34 * t, 0 * t + h], .0014, 5), **ink); pk(.185, .135, .022); red = dict(edge=0, col=(.45, .04, .02), paint=1); [pk(.150 + .018 * i, -.075 - .012 * (i % 2), .012) for i in range(5)]; [pk(.148, -.10 - i * .016, .010) for i in range(4)]; pk(.19, -.125, .017, red); b.add(tube(np.c_[-.15 + .012 * np.cos(np.linspace(0, 6.28, 14)), .075 + .012 * np.sin(np.linspace(0, 6.28, 14)), np.full(14, h)], .0012, 5), **red); return b.build("TMPink", bpy.data.materials["FreshBirch"])
def s45_mantel(s, T):
    b = s.show("bilbo", hands=("point", "relax")); F = fireside(s, 0, .3, .9); r = s.o["ring"]; g = ringglow(s, (0, 0, 0), 2.6); s.o["map"].hide_render = True; s.lit('AREA', (.1, .6, 1.8), (.8, 2.0, 1.35), 9, (1, .70, .42), .4)
    def fr(q, u):
        F(q); k = K(q, (.25, 0), (1.15, 1)); ls = ez(q, 1.3, 1.9); X, Y, Z = .72, 1.93, 1.345; box_z = .52
        s.stand(b, q, .54, 1.62, .505, 116, 1, 6, 0, (4, 0, 10)); b.gz = None; b.place(.54, 1.62, .505 + b.S["root"], 116); b.look(brow=.5, worry=.5); s.settle(); tip = Vector(lerp((X - .05, Y - .22, Z + .16), (X, Y - .02, Z + .034), k)); s.reach(b, "R", tip + Vector((.035 + .02 * ls, -.105 - .16 * ls, .035 - .10 * ls)), (.5, -.5, -.7), (-.8, .2, .4), (-.15, .95, -.30)); r.location = tip; r.rotation_euler = (D(90 - 8), 0, D(-12 + 26 * (1 - k))); r.scale = (1.15,) * 3; g.location = tip + Vector((0, -.09, .07)); s.E(g, .8 + .5 * ls + .1 * sway(q, 1, 1)); s.finish(); s.cam.shoot(lerp((1.40, .55, 1.56), (1.26, .72, 1.50), ez(u, 0, 1)), lerp((.57, 1.80, 1.37), (.62, 1.86, 1.38), u), tuple(tip), lens=lerp((38,), (42,), ez(u, 0, 1))[0], fstop=2.4)
    return fr
def s46_shadow(s, T):
    F = fireside(s, 0, .2, .5); worldmap(s); mk = s.o["TMPink"]; mp = s.o["map"]; mp.location = (.50, -.27, .674); mk.location = (.50, -.27, .678); r = s.o["ring"]; r.location = (.62, -.335, .694); r.scale = (1.0,) * 3; r.rotation_euler = (0, 0, 0); red = s.lit('AREA', (.62, -.335, .80), (.62, -.334, .60), 0, (1, .10, .02), .05); red.visible_camera = red.visible_glossy = False; w = s.lit('AREA', (.1, -.8, 1.5), (.55, -.3, .68), 7, (1, .74, .45), .25); s.lit('AREA', (1.3, .4, 1.1), (.55, -.3, .68), 5, (1, .45, .16), .3); s.hide("furniture", v=False); m = s.mat("shade", lambda: ghost("Shade", (0, 0, 0), .5, 0)); D_ = []
    a = np.linspace(0, 2 * pi, 121)[:-1]
    mz = max((mp.location.z + v.co.z) for v in mp.data.vertices if abs(v.co.x) < .24 and abs(v.co.y) < .18) + .0012; r.location.z = max(.694, mz + .008); print('map top', mz)
    for i in range(5): o = make_mesh("TMPsh", np.zeros((121, 3)), [[0, 1 + j, 1 + (j + 1) % 120] for j in range(120)], m, smooth=False); D_.append(o)
    def fr(q, u):
        F(q); k = ez(q, .1, T); s.E(red, 0); red.data.energy = 1.2 * k * (1 + .25 * math.sin(q * 7)); s.E(w, 1 - .72 * k)
        for i, o in enumerate(D_): R = (.03 + .34 * k ** 1.2) * (1 - i * .13); rr = R * (1 + .16 * np.sin(a * 5 + q * 1.3 + i) + .10 * np.sin(a * 11 - q * 2 + i * 2) + .06 * np.sin(a * 23 + q * 3)); v = np.zeros((121, 3)); x, y = .62 + rr * np.cos(a), -.335 + rr * np.sin(a); x, y = np.clip(x, .248, .752), np.clip(y, -.462, -.078); v[0] = (.62, -.335, mz + i * .0004); v[1:] = np.c_[x, y, np.full(120, mz + i * .0004)]; o.data.vertices.foreach_set("co", v.astype(np.float32).ravel()); o.data.update()
        s.cam.shoot(lerp((.46, -.98, 1.16), (.60, -.72, 1.00), ez(u, 0, 1)), lerp((.51, -.27, .67), (.60, -.32, .68), u), (.60, -.36, .69), lens=38, fstop=4.0, roll=-5 + 8 * u)
    return fr
def s47_lotr(s, T):
    f = s.show("frodo"); s.sky((.55, .10, .015), (.12, .02, .012), (.012, .006, .010), 1.0, .30); s.world((.30, .10, .06), .25); s.lit('AREA', (1.0, 6, 3.2), (0, 0, .6), 560, (1, .28, .07), 3.0); s.lit('AREA', (-2.2, -3.6, 2.2), (0, 0, .7), 26, (.45, .55, 1), 1.4); r = s.o["ring"]; r.scale = (9.5,) * 3; s.lit('AREA', (-1.2, -4.6, 2.4), (0, -2.2, 1.35), 22, (1, .75, .42), .5); s.lit('AREA', (1.4, -1.2, 2.2), (0, -2.2, 1.4), 30, (1, .40, .10), .5); l1 = make_mesh("TMPl1", *tube([(0, 0, 0), (0, 0, 8)], .012, 6), bpy.data.materials["Twine"])
    def fr(q, u):
        e = ez(u, .10, 1.0); d = .55 * q; y = .3 + d; x = .02; s.walk(f, q, x, y, s.gz(x, y, "ash"), 180, d * 1.05, 0, 1, 10, 0, (4, 0, 0)); r.location = (.02 * math.sin(q), -2.2, 1.36); r.rotation_euler = (D(90 + 2 * math.sin(q * 1.2)), 0, D(16 * (1 - e) + 3 * math.sin(q))); l1.location = r.location + Vector((0, 0, .39)); shift_mist(bpy.data.materials["Mmist0"], q * .25); shift_mist(bpy.data.materials["Msmoke"], q * .1, -q * .3); s.dust(q, (0, 0, -.2), 1.6); set_glow(bpy.data.materials["Mote"], 4); s.finish(); s.cam.shoot(lerp((0, -4.4, 1.36), (.0, -2.95, 1.32), e), lerp((0, 6, 1.42), (.12, 8, 1.75), e), lerp((0, -2.2, 1.36), (0, 1.2, .8), ez(u, .30, .75)), lens=33, fstop=2.0)
    return fr
def s48_follow(s, T):
    b = s.show("bilbo", hands=("relax", "open")); vista(s); daylight(s, 3.0); theatre(s, True); s.lit('AREA', (-1.5, -9.8, 3.4), (0, -5.6, 1), 260, (1, .80, .55), 1.2); s.lit('AREA', (1.8, -9, .3), (0, -4.7, 1.2), 110, (1, .62, .35), 1.0); s.lit('AREA', (.9, -4.9, 3.6), (0, -5.5, .6), 50, (.6, .75, 1), .5); st = 3.15
    def fr(q, u):
        s.o["stones"].hide_render = True; curtains(s, 1 - ez(q, .15, 1.5)); bow = K(q, (st - .1, 0), (st + .45, 1), (st + 1.1, 1), (st + 1.6, .2)); y = -5.62; z = -.07; s.stand(b, q, 0, y, z, 0, 1, 2 + 46 * bow, 0, (-4 + 14 * bow, 6 * sway(q, 1, .5), 0)); wv = ez(q, .4, .75) * (1 - ez(q, st - .5, st - .15)); b.look(brow=.6, jaw=0, blink=blink(q, .9, 2.3, st + .5)); b.set("uaL", rx=-20 * wv - 8 - 20 * bow, ry=-14 - 118 * wv); b.set("faL", rx=-26 - 30 * wv, ry=0, rz=0); b.set("haL", rx=0, ry=26 * math.sin(q * 11) * wv); b.set("uaR", rx=-8 + 30 * bow, ry=14); s.finish(); s.cam.shoot(lerp((0, -9.3, 1.10), (0, -8.35, .98), ez(q, 0, 3.4)), lerp((0, -5, 1.12), (0, -5.4, .72), ez(q, 0, 3.4)), (0, y - .1, .7), lens=38, fstop=2.0)
    return fr
ORDER = [("s01_mordor", "mordor", None, None), ("s02_find", "cave", "hook0", "another hobbit"), ("s03_dwarves", "shire", "hook0", "involving"), ("s04_eye", "hall", "hook0", "a legendary"), ("s05_hoard", "hall", "hook0", "and a mountain"), ("s06_curtain", "shire", "hook1", None),
 ("s07_peace", "shire", "journey0", None), ("s08_gandalf", "shire", "journey0", "until"), ("s09_mountain", "mountain", "journey1", None), ("s10_smaugfly", "mountain", "journey1", "conquered"), ("s11_burglar", "bagend", "journey2", None), ("s12_trolls", "forest", "journey3", None), ("s13_goblins", "cave", "journey3", "goblins and"),
 ("s14_tunnel", "cave", "ring0", None), ("s15_ring", "cave", "ring0", "and discovers"), ("s16_gollum", "cave", "ring1", None), ("s17_riddles", "cave", "ring1", "who challenges"), ("s18_snarl", "cave", "ring2", None), ("s19_vanish", "cave", "ring3", None), ("s20_spare", "cave", "ring3", "choosing"), ("s21_secret", "mountain", "ring4", None),
 ("s22_eagles", "sky", "road0", None), ("s23_mirkwood", "forest", "road0", "the company"), ("s24_spiders", "forest", "road0", "filled"), ("s25_rescue", "forest", "road1", None), ("s26_barrels", "river", "road1", "and later"), ("s27_laketown", "laketown", "road2", None),
 ("s28_enter", "hall", "dragon0", None), ("s29_talk", "hall", "dragon1", None), ("s30_spot", "hall", "dragon1", "a vulnerable"), ("s31_attack", "laketown", "dragon2", None), ("s32_thrush", "laketown", "dragon3", None), ("s33_shoot", "laketown", "dragon3", "and kills"), ("s34_hit", "laketown", "dragon3", "with his"), ("s35_free", "hall", "dragon4", None),
 ("s36_greed", "hall", "battle0", None), ("s37_arkenstone", "tent", "battle1", None), ("s38_army", "mountain", "battle2", None), ("s39_unite", "mountain", "battle3", None), ("s40_beorn", "mountain", "battle3", "with the eagles"), ("s41_farewell", "tent", "battle4", None),
 ("s42_home", "shire", "ending0", None), ("s43_courage", "bagend", "ending1", None), ("s44_choice", "hall", "ending2", None), ("s45_mantel", "bagend", "ending3", None), ("s46_shadow", "bagend", "ending3", "threaten"), ("s47_lotr", "mordor", "ending4", None), ("s48_follow", "shire", "cta0", None)]
def timeline():
    st = [0. if l is None else at(l, p) - (.18 if p is None else .10) for _, _, l, p in ORDER] + [END]; return [(n, w, round(a * POSE_FPS), round(b * POSE_FPS)) for (n, w, _, _), a, b in zip(ORDER, st[:-1], st[1:])]
def vis_str(self, p, v): [setattr(o, "hide_render", not v) for _, o in p.strings]
def str_only(self, p, keep): [setattr(o, "hide_render", not any(str(k).startswith(w) for w in keep)) for k, o in p.strings]
def dark(self): bpy.context.scene.world.cycles_visibility.camera = False
def noglo(self, l): l.visible_glossy = False; return l
Stage.vis_str = vis_str; Stage.dark = dark; Stage.str_only = str_only; Stage.noglo = noglo
