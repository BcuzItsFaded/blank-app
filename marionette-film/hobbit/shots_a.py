"""Shots: hook, unexpected journey, the ring.   each: setup(s,T) -> frame(q,u)   q = seconds into the shot"""
from stagecraft import *
COMPANY = [h[0] for h in HOODS]
def vista(s, st=1.0): s.sky((.86, .72, .50), (.42, .60, .74), (.13, .32, .58), st, .50)       # storybook daylight
def daylight(s, e=3.2): s.world((.45, .60, .85), .55); return s.sun((.62, .75, -.72), e)
def theatre(s, on): s.hide("theatre", "curtain", v=not on)
def curtains(s, k):
    """k 0 closed .. 1 open"""
    w = 1 - .80 * k
    for sd, n in ((-1, "curtainR"), (1, "curtainL")): o = s.o[n]; o.scale = (w, 1 + .9 * k, 1); o.location = (sd * 1.75 * (1 - w), -4.6, 0)

def s01_mordor(s, T):
    f = s.show("frodo"); s.sky((.50, .085, .012), (.10, .016, .010), (.012, .006, .010), 1.0, .30); s.world((.30, .10, .06), .25); s.lit('AREA', (1.0, 6, 3.2), (0, 0, .6), 520, (1, .28, .07), 3.0); s.lit('AREA', (-2.2, -3.6, 2.2), (0, 0, .7), 70, (.55, .60, 1), 1.4); s.lit('POINT', (.9, 4.0, .9), None, 60, (1, .30, .06), .3)
    def fr(q, u):
        d = .72 * q; y = -.9 + d; s.walk(f, q, .05, y, s.gz(.05, y, "ash"), 180, d, lean=14, head=(10, 0, 5)); e = ez(u, 0, 1); shift_mist(bpy.data.materials["Mmist0"], q * .25); shift_mist(bpy.data.materials["Msmoke"], q * .10, -q * .3); s.dust(q, (0, 1.2, -.4), 1.5); s.finish(); set_glow(bpy.data.materials["Mote"], 4)
        s.cam.shoot(lerp((.55, -4.1, .55), (.18, -3.0, .95), e), lerp((.30, 6, 2.0), (.30, 6, 2.25), e), (.05, y, .6), lens=30, fstop=1.6)
    return fr
def ringglow(s, loc, e=2.0): return s.lit('POINT', Vector(loc) + Vector((0, -.02, .07)), None, e, (1, .60, .18), .03)
def s02_find(s, T):
    b = s.show("bilbo", hands=("open", "relax")); s.hands(b, "point", "relax"); s.lamp("lamp", (0, 0, -9), 0, on=False); s.hide("lake", "lrock", "lstal", "shore", "boat"); s.world((.10, .16, .28), .16); z = s.gz(.02, -1.5); R = Vector((.02, -1.5, z + .034)); r = s.o["ring"]; s.lit('AREA', (-.8, -1.2, 1.7), R, 14, (.45, .62, 1), .4); s.lit('AREA', (.9, -2.2, .8), R, 5, (1, .72, .42), .25); g = ringglow(s, R, .55); s.lit('AREA', (.5, .8, 1.5), (0, -1.2, .4), 18, (.40, .58, 1), .5)
    def fr(q, u):
        r.location = R; r.rotation_euler = (D(68), D(8), D(24 + 5 * u)); k = K(q, (.0, 0), (1.5, 1)); s.kneel(b, q, .10, -1.12, z, 6, 58 + 6 * k, 1, (-18 - 6 * k, 8, 0), drop=.18); b.look(pitch=-6, yaw=-4, brow=.8, worry=.4, blink=blink(q, .5)); s.settle()
        t = Vector(lerp((-.12, -1.30, z + .20), (.02, -1.425, z + .115), k)) + Vector((.006 * sway(q, 2, 1.5), 0, .006 * sway(q, 3, 1.3))); s.reach(b, "R", t, (-.6, .2, .6), (-1, -.2, .1), (.1, -.5, -.9)); s.E(g, .8 + .3 * sway(q, 1, 1)); s.dust(q, (0, -1.2, -.9), .6); s.finish(); s.cam.shoot(lerp((-.12, -2.08, z + .17), (-.05, -1.95, z + .14), u), lerp((.02, -1.45, z + .10), (.02, -1.45, z + .12), u), R, lens=44, fstop=2.0)
    return fr
def s03_dwarves(s, T):
    P = [s.show(n) for n in COMPANY]; vista(s); daylight(s, 3.0); theatre(s, False); s.lit('AREA', (-1.5, -5, 1.8), (0, -1, .9), 60, (1, .88, .7), 1.6); L = [(-.02, -3.15), (-.62, -2.85), (.62, -2.85), (-.32, -2.45), (.32, -2.45), (-.95, -2.35), (.95, -2.35), (-.62, -2.0), (0, -1.95), (.62, -2.0), (-.32, -1.5), (.34, -1.5), (.02, -1.05)]; s.hide("joinery", "flowers", v=True)
    def fr(q, u):
        for i, p in enumerate(P): x, y = L[i]; n = max(0, math.sin((q - i * .06) * 6)) * .5; s.stand(p, q, x, y, s.gz(x, y, "lawn"), 4 * math.sin(i * 2.1), i, 2, 0, (4 - 7 * snap(q, .1 + i * .045, .3), 5 * math.sin(i * 1.7), 6 * math.sin(i * 2.7))); p.look(brow=.3 + .3 * math.sin(i), furrow=.35 if i == 0 else 0, blink=blink(q, .5 + (i * .37) % 1.1))
        s.finish(); s.cam.shoot(lerp((-.55, -6.5, 1.55), (.30, -5.5, 1.35), ez(u, 0, 1)), lerp((0, -2.3, .92), (0, -2.3, .88), u), (0, -2.9, 1), lens=37, fstop=2.2)
    return fr
def dragonset(s): return s.show("smaug")
def s04_eye(s, T):
    m = dragonset(s); s.world((.25, .12, .06), .12); s.lit('AREA', (-3.2, -1.4, 3.0), (-.3, 1.0, 1.7), 60, (1, .55, .22), .8); s.lit('AREA', (1.5, 3.5, 3.4), (0, 1.2, 1.8), 90, (1, .42, .12), .8); s.lit('AREA', (-2.4, 1.6, .5), (-.3, 1.2, 1.5), 12, (1, .7, .3), .6)
    def fr(q, u):
        o = 1 - K(q, (.25, 0), (.55, .75), (.7, .70), (.95, 1.0)); m.spine([(0, 1.6, 1.6), (.4, 3, 1.5), (1, 5, 1.2), (0, 7, 1), (-3, 7, .6)], 1.3); m.headpose(1.6, rx=2 + 1.2 * sway(q, 1, .3), rz=0, jaw=.05, lid=o); s.dust(q, (-1, .6, .3), .7); s.finish(); e = m.j["eyeR"].matrix_world.translation; s.cam.shoot(Vector(e) + Vector(lerp((-1.35, -.95, .10), (-1.02, -.72, .06), ez(u, 0, 1))), Vector(e) + Vector((.02, -.05, .0)), e, lens=52, fstop=1.6)
    return fr
def goldlight(s, k=1.0): s.world((.30, .18, .08), .22 * k); s.lit('AREA', (-4.4, 4.0, 5.5), (0, 3, .8), 620 * k, (1, .74, .38), 1.4); s.lit('AREA', (3.8, -1.5, 3.4), (0, 2.5, .6), 130 * k, (1, .62, .28), 1.2); return s.lit('SPOT', (-1.2, 11.6, 6.4), (.2, 1.6, .4), 2600 * k, (.75, .85, 1), .3, spot=36)
def s05_hoard(s, T):
    goldlight(s, .75)
    def fr(q, u): s.dust(q, (0, .5, -.4), 1.6); s.cam.shoot(lerp((-.7, -4.0, .85), (.25, -3.6, 1.65), ez(u, 0, 1)), lerp((0, 2.0, .75), (0, 4.0, 1.35), u), (0, 1.0, .5), lens=30, fstop=1.2)
    return fr
def s06_curtain(s, T):
    vista(s); daylight(s, 3.4); theatre(s, True); s.lit('AREA', (-1.6, -9.5, 4.5), (0, -4.7, 1.9), 420, (1, .80, .55), 1.4); s.lit('AREA', (1.8, -9, .2), (0, -4.7, 1.6), 120, (1, .62, .35), 1.0); ap = Batch(8); [ap.add(rbox((.30, 9.5, .05), .008, 2), None, (x, -11.6, -.17), edge=.3) for x in np.arange(-6, 6.1, .31)]; ap.build('TMPapron', bpy.data.materials['BenchPine'])
    def fr(q, u): curtains(s, snap(q, .22, 1.25, .04)); s.o["stones"].hide_render = False; s.finish(); s.cam.shoot(lerp((0, -14.2, 1.95), (0, -10.6, 1.75), ez(u, .10, 1.2)), lerp((0, -4, 2.0), (0, 0, 1.75), u), lerp((0, -4.6, 2), (0, 1, 1), ez(u, .3, .9)), lens=38, fstop=1.0)
    return fr
def pipe(s):
    if "TMPpipe" in s.o: return s.o["TMPpipe"]
    b = Batch(3); b.add(tube([(0, 0, 0), (0, -.10, -.012), (0, -.20, -.035)], .0055, 8), edge=0); b.add(lathe([(0, -.012), (.015, -.010), (.021, .012), (.019, .036), (.014, .036), (.012, .012), (0, .012)], 14), None, (0, -.205, -.03), edge=0); return b.build("TMPpipe", bpy.data.materials["BenchPine"])
def smokerings(s, n=4):
    m = s.mat("smoke", lambda: ghost("SmokeRing", (.92, .92, .90), .34, 1.1)); a = np.linspace(0, 2 * pi, 40); O = []
    for i in range(n): o = make_mesh("TMPsm", *tube(np.c_[np.cos(a), 0 * a, np.sin(a)], .16 + .04 * np.sin(a * 5), 8), m); o.visible_shadow = False; O.append(o)
    return O
def s07_peace(s, T):
    b = s.show("bilbo", hands=("grip", "relax")); vista(s); daylight(s, 3.4); theatre(s, False); s.lit('AREA', (-2.6, -1.4, 1.6), (-1.28, .7, .8), 24, (1, .86, .66), .8); pp = pipe(s); O = smokerings(s)
    def fr(q, u):
        puff = max(0, math.sin(q * 1.7)) ** 3; s.sit(b, q, -1.28, .80, .445, 8, -4, 1, (-3 - 5 * puff, 5 + 3 * sway(q, 2, .25), 4)); b.look(blink=max(.25, blink(q, 1.2, 2.9)), pitch=4, brow=.35, jaw=.12); upd(); h = b.j["head"].matrix_world; mp = h @ Vector((-.022, -.128, .083)); bow = h @ Vector((-.03, -.33, .055)); s.grip(b, "R", bow + Vector((0, .015, -.02)), (.2, -.2, 1), (.7, -.7, .1), (-.8, .1, -.5)); pp.rotation_mode = 'QUATERNION'; pp.location = mp; pp.rotation_quaternion = Vector((0, -.20, -.035)).rotation_difference(bow - mp)
        for i, o in enumerate(O): a = (q * .42 + i / 4) % 1; o.location = (-1.32 - .22 * a + .05 * math.sin(i * 2 + a * 4), .42 - .15 * a, 1.36 + 1.25 * a); r = .05 + .15 * a; o.scale = (r, r, r); o.rotation_euler = (D(70), 0, .4 * math.sin(i)); o.hide_render = a < .04 or a > .93
        s.o["cloud0"].location.x = -3.4 + .12 * q; s.o["cloud1"].location.x = 3.2 + .10 * q; s.finish(); e = ez(u, 0, 1); s.cam.shoot(lerp((-2.35, -3.4, 1.35), (-1.55, -2.75, 1.12), e), lerp((-.62, 1.0, 1.32), (-1.02, .8, 1.02), e), (-1.28, .6, 1.0), lens=33, fstop=1.4)
    return fr
def s08_gandalf(s, T):
    g, b, *P = [s.show(n) for n in ["gandalf", "bilbo"] + COMPANY]; s.hands(g, "grip", "relax"); vista(s); daylight(s, 3.2); theatre(s, False); s.hide("flowers"); L = [(.92, -1.55), (-.95, -1.25), (1.45, -1.05), (-1.5, -1.6), (.10, -2.65), (-.45, -2.75), (1.50, -2.55), (-1.25, -2.60), (.0, -3.3), (1.15, -3.45), (-.85, -3.45), (1.75, -1.9), (-1.95, -2.2)]; s.lit('AREA', (2.4, -5.0, 2.4), (0, -1.4, 1.1), 130, (1, .86, .66), 1.6); at_ = [at("journey0", "with thirteen") - at("journey0", "until") + .1 * i for i in range(13)]; tl = at("journey0", "led by") - at("journey0", "until")
    def fr(q, u):
        d = K(q, (-.3, 0), (1.35, 1.0)); y = -2.6 + 1.75 * d; s.walk(g, q, -.34, y, s.gz(-.34, y, "lawn"), 180 - 0, 1.75 * d, amp=1 - ez(q, 1.0, 1.5), lean=4, head=(8, 0, 0)); g.set("uaR", rx=-34, ry=16); g.set("faR", rx=-52); g.set("haR", rx=0); g.set("staff", rx=86)
        s.stand(b, q, .26, .80, s.gz(.26, .8, "lawn"), -14, 1, -2, 0, (-14, 4 * sway(q, 1, .6), 0)); b.look(pitch=10, brow=.9, worry=.5 * ez(q, 1.6, 2.2), blink=blink(q, .7, 2.5, 4.0))
        for i, p in enumerate(P):
            x, y = L[i]; a = K(q, (at_[i] - .75, 0), (at_[i] + .15, 1)); x0 = 4.2 * (1 if x > 0 else -1); xx = x0 + (x - x0) * a; rz = K(q, (at_[i] - .2, 95 if x < 0 else -95), (at_[i] + .2, 180 + 14 * x)); lead = i == 0; s.walk(p, q, xx, y, s.gz(xx, y, "lawn"), rz, abs(xx - x0), i, 1 - ez(q, at_[i], at_[i] + .2), 4)
            if lead: k = snap(q, tl, .35); s.walk(p, q, xx, y, s.gz(xx, y, "lawn"), K(q, (tl - .1, rz), (tl + .35, 30)), abs(xx - x0), 0, 1 - ez(q, at_[0], at_[0] + .2), 2 - 4 * k, head=(-4 * k, 0, 0)); p.look(furrow=.5, blink=blink(q, tl + .8))
        s.finish(); e = float(q >= tl - .12); c0 = lerp((.05, -4.6, 1.55), (.0, -6.3, 1.85), ez(u, 0, .62)); s.cam.shoot(lerp(c0, (.66 + .10 * (q - tl), -3.05 + .16 * (q - tl), 1.10), e), lerp((.0, 0, 1.25), (.90, -1.5, .98), e), lerp((0, -1, 1.3), (.92, -1.6, 1.1), e), lens=lerp((34,), (46,), e)[0], fstop=1.8)
    return fr
def s09_mountain(s, T):
    s.sky((.95, .70, .42), (.50, .60, .68), (.16, .30, .48), 1.0, .42); s.world((.5, .6, .8), .5); s.sun((.75, .55, -.45), 4.2, (1, .80, .56)); s.hide("ridge")
    def fr(q, u): shift_mist(bpy.data.materials["Mmist0"], q * .2); s.flow("RiverW", 0, q * .5); s.o["cloud0"].location.x = -6 + .22 * q; s.o["cloud1"].location.x = 7 - .16 * q; s.cam.shoot(lerp((-1.6, -5.4, 1.0), (.2, -1.2, 2.6), ez(u, 0, 1)), lerp((.8, 22, 4.6), (.5, 24, 5.6), u), (0, 22, 4), lens=33, fstop=4)
    return fr
def fly(m, q, c, d, k=1.0, amp=1.0, hd=0, jaw=.3, sp=1.0, headk=1.35, up=(0, 0, 1), L_=9.5, droop=0):
    """dragon in flight: c = head position, d = heading (unit-ish)"""
    d = Vector(d).normalized(); sd = d.cross(Vector((0, 0, 1))).normalized(); f = q * 6.283 * .85 * sp; pts = []
    for i in range(9): a = i / 8; w = .34 * k * math.sin(f * .5 - a * 5) * a * 1.6; v = .30 * k * math.sin(f - a * 4.2) * (.3 + a); pts.append(Vector(c) - d * a * L_ * k + sd * w + Vector((0, 0, v + k * (.35 * math.sin(a * 3.1) - droop * a * a * 3))))
    m.spine(pts, k, up); yaw = math.degrees(math.atan2(d.x, -d.y)); pitch = math.degrees(math.asin(max(-1, min(1, d.z)))); m.headpose(headk * k, rx=-pitch + 6 * math.sin(f) + hd, rz=yaw, jaw=jaw, lid=0); fl = math.sin(f); m.wings(k * 1.15, 9, up=12 + 34 * fl * amp, outer=-14 + 24 * math.cos(f) * amp, sweep=4); m.legs(k * .9, 9, 17, rx=62); upd()
def s10_smaugfly(s, T):
    m = s.show("smaug"); s.sky((.75, .20, .05), (.22, .07, .06), (.03, .02, .05), 1.0, .38); s.world((.5, .25, .2), .35); s.sun((.7, .7, -.5), 1.6, (1, .55, .32)); s.hide("ridge", "cloud"); fl = s.flames(120, 3); g = s.lit('POINT', (0, 16, 5), None, 5200, FIREC, .6); s.lit('AREA', (-9, -2, 9), (0, 10, 6), 2600, (1, .55, .30), 4)
    def fr(q, u):
        a = -1.25 + 1.75 * u; c = Vector((1.5 + 5.4 * math.sin(a) * 1.0, 15.5 - 6.5 * u, 6.6 - 1.5 * u + .4 * math.sin(q * 5))); d = Vector((5.4 * math.cos(a) * .32, -1.0 + .2 * u, -.20)); on = snap(q, .75, .3, .05) * (1 - ez(q, T - .5, T - .1) * .3); fly(m, q, c, d, .82, 1, 4, .15 + .75 * min(1, on), 1.05); h = m.j["head"].matrix_world; o = h @ Vector((0, -1.0, -.10)); dr = (h.to_3x3() @ Vector((0, -1, -.24))).normalized(); fl(q, o, dr, 4.6, .95, min(1, on), .30, 2.1, .05); g.location = o + dr * 1.8; s.E(g, min(1, on) * flick(q)); s.finish(); s.cam.shoot(lerp((.4, -3.0, 2.4), (.2, -2.2, 2.2), u), lerp((-.6, 16, 6.0), (.7, 12, 5.0), ez(u, 0, 1)), c, lens=30, fstop=3)
    return fr
def fireside(s, t0=0, lamp=1.0, key=1.0):
    g = s.lit('POINT', (.80, 1.75, .45), None, 46 * key, FIREC, .16); s.world((.10, .10, .16), .35); s.lit('AREA', (-.95, 2.3, 1.5), (0, 0, .8), 22, COOL, .5); set_glow(bpy.data.materials["NightGlass"], .35); s.lit('AREA', (-1.5, -2.6, 2.0), (0, .1, .9), 46 * key, (1, .74, .48), .9)
    def f(q): s.fires("hearthfire", q); s.E(g, flick(q)); s.lamp("lamp", (1.02, .05, .665), lamp * .8, flick(q, 2)); s.dust(q, (0, 0, -.4), 1)
    return f
def s11_burglar(s, T):
    g, b = s.show("gandalf", "bilbo", hands=("grip", "open")); D_ = [s.show(n) for n in ("thorin", "balin", "dwalin", "bombur", "kili", "gloin")]; s.o["ring"].hide_render = True; s.tree("sting.hilt", False); F = fireside(s, 0, 1.0, .8); s.lit('AREA', (.3, -3.2, 1.9), (-.2, 0, .95), 95, (1, .80, .58), 1.0); L = [(.80, .62, -26), (.46, .80, -8), (.14, .62, 8), (1.16, .66, -34), (-.20, 1.15, 12), (.5, 1.35, 0)]; t1 = at("journey2", "despite") - at("journey2"); s.o["map"].hide_render = True
    ink = s.o["map"]; ink.hide_render = False
    def fr(q, u):
        F(q); k = ez(q, .2, .9); s.stand(g, q, -.78, .35, 0, 48, 2, 12 + 6 * k, -8, (14, 0, 6)); g.set("uaR", rx=-20, ry=16); g.set("faR", rx=-60); g.set("staff", rx=88); g.look(pitch=-10, yaw=8, brow=.4, blink=blink(q, 1.3, 3.2)); sh = math.sin(q * 11) * 13 * ez(q, t1, t1 + .25) * (1 - ez(q, t1 + 1.5, t1 + 1.9))
        s.stand(b, q, -.10, -.35, 0, -14, 1, -3 - 5 * ez(q, t1, t1 + .3), 0, (-10, 3 * sway(q, 4, .6), -16 * (1 - ez(q, t1, t1 + .2)) + sh)); b.look(brow=.9, worry=.9 * ez(q, t1 - .2, t1 + .2), pitch=10 * (1 - ez(q, t1, t1 + .3)), yaw=-8, jaw=.25 * ez(q, t1, t1 + .2), blink=blink(q, .6, t1 + .1, t1 + .3)); w = ez(q, t1, t1 + .3)
        for sd, kk in ((-1, "R"), (1, "L")): b.set("ua" + kk, rx=-12 - 26 * w + 5 * sh * .1, ry=-sd * (12 + 24 * w)); b.set("fa" + kk, rx=-30 - 58 * w)
        for i, p in enumerate(D_): x, y, r = L[i]; s.stand(p, q, x, y, 0, r, i + 3, 6, 0, (4 + 5 * max(0, sway(q, i, .7)), 5 * sway(q, i, .4), 6 * sway(q, i + 4, .3))); p.look(yaw=-6, brow=.4, blink=blink((q + i * .5) % 2.7, 1))
        s.settle(); s.reach(g, "L", b.j["torso"].matrix_world @ Vector((-.095, -.02, .27)), (.3, -.2, -1), (0, -1, .3), (.9, -.3, -.3)); s.finish(); e = ez(u, 0, 1); s.cam.shoot(lerp((.30, -3.3, 1.35), (.10, -2.55, 1.20), e), lerp((.02, .3, 1.02), (-.16, 0, 1.02), e), (-.1, -.2, 1.0), lens=33, fstop=1.7)
    return fr
def s12_trolls(s, T):
    Tn = [s.show(f"troll{i}") for i in range(3)]; b = s.show("bilbo"); s.hide("webs", "cocoon"); s.sky((.03, .06, .11), (.015, .03, .07), (.004, .008, .025), 1.0, .4); s.world((.06, .10, .20), .30); g = s.lit('POINT', (0, 1.15, .85), None, 420, FIREC, .22); s.lit('AREA', (3, -2.5, 4.2), (0, .8, 1.3), 110, (.35, .55, 1), 1.0); s.lit('AREA', (-1.6, -4.6, 1.4), (0, -.6, 1), 34, (1, .6, .3), .8); L = [(-1.22, 1.75, 38), (.08, 2.75, 0), (1.35, 1.75, -40)]
    def fr(q, u):
        f = flick(q); s.fires("campfire", q, 1.05); s.E(g, f); shift_mist(bpy.data.materials["Mmist1"], q * .2)
        for i, p in enumerate(Tn): x, y, r = L[i]; tn = snap(q, .28 + i * .16, .4, .15); p.j["root"].scale = (1.22,) * 3; s.stand(p, q, x, y, s.gz(x, y), r, i, 12 + 7 * tn, 0, (4 + 12 * tn, 5 * math.sin(i * 2), (1 - tn) * (30 - 30 * i))); p.j["root"].location.z += .15; p.look(jaw=.25 + .4 * tn * abs(sway(q, i, 1.1)), pitch=-10 * tn, furrow=.5, brow=.2, blink=blink(q, .9 + i * .3)); p.set("uaR", rx=-30 - 24 * tn, ry=22); p.set("faR", rx=-58)
        s.stand(b, q, .10, -1.35, s.gz(.10, -1.35), 180, 1, -4, 0, (-22 * ez(q, .3, .7), 0, 3 * math.sin(q * 38) * ez(q, .6, .9))); b.place(.10, -1.35 - .22 * ez(q, .7, 1.4), s.gz(.10, -1.4) + b.S["root"], 180); [b.set("ua" + k, rx=-10, ry=-sd * (13 + 30 * ez(q, .4, .7))) for sd, k in ((-1, "R"), (1, "L"))]; s.dust(q, (0, 0, .2), 1.4); s.finish(9); s.cam.shoot(lerp((-.35, -4.5, 1.25), (.0, -4.0, 1.15), ez(u, 0, 1)), lerp((.02, 1.2, 1.30), (.02, 1.2, 1.38), u), (0, 1.6, 1.8), lens=28, fstop=1.6)
    return fr
def caveair(s, k=1.0): s.hide("lake", "lrock", "lstal", "shore", "lpeb"); s.tree("boat", False); s.o["ring"].hide_render = True; s.world((.10, .15, .26), .22 * k)
def s13_goblins(s, T):
    s.need(["goblin", "goblin1", "goblin2"]); N = ["goblin", "goblin1", "goblin2"] + s.more("goblin", 3) + s.more("goblin1", 3) + s.more("goblin2", 2); P = [s.show(n, hands=("grip", "open")) for n in N]; caveair(s, 1.1); s.lamp("lamp", (0, 0, -9), 0, on=False); s.lit('POINT', (.2, 5.0, 1.7), None, 260, (1, .36, .08), .25); s.lit('AREA', (-1.2, -3.0, 2.0), (0, 0, .8), 60, (1, .50, .20), .6); s.lit('AREA', (1.0, -2.4, .3), (0, 0, .9), 22, (.45, .80, .55), .6); r = np.random.default_rng(4); L = [(-.02, 0, 0), (-.62, .45, .1), (.60, .40, .2), (-.30, 1.05, .1), (.36, 1.1, 0), (-.95, 1.2, .1), (1.0, 1.25, .1), (-.55, 1.9, 0), (.10, 1.85, 0), (.72, 2.0, .1), (-.2, 2.6, .0)]
    def fr(q, u):
        for i, p in enumerate(P): x, y, _ = L[i]; d = 1.05 * q; yy = y + .55 - d * (1 + .1 * math.sin(i)); s.walk(p, q, x, yy, s.gz(x, yy), 8 * math.sin(i * 2), d * 1.3, i * 1.7, 1, 6, .6, (-10, 8 * math.sin(i * 3 + q * 5), 0)); p.look(jaw=.45 + .5 * abs(sway(q, i, 1.6)), furrow=.7); a = math.sin(q * 7 + i); p.set("uaR", rx=-118 + 22 * a, ry=18); p.set("faR", rx=-44 - 20 * a); p.set("haR", rx=-20); p.set("uaL", rx=-66 + 18 * a, ry=-24); p.set("faL", rx=-52)
        s.dust(q, (0, 0, -.6), 1); s.finish(); s.cam.shoot(lerp((.10, -2.95, .62), (.02, -3.2, .72), u), lerp((0, 1, .92), (0, 1, .88), u), (0, L[0][1] + .4 - q, .9), lens=27, fstop=1.6, roll=5 * math.sin(q * 2.2))
    return fr
def s14_tunnel(s, T):
    b = s.show("bilbo"); D_ = [s.show(n) for n in ("thorin", "balin", "dori", "bofur", "gloin")]; G = [s.show(n, hands=("grip", "open")) for n in ["goblin", "goblin1"] + s.more("goblin2", 1)]; caveair(s, .9); g = s.lit('POINT', (0, 0, 1), None, 60, WARM, .1); s.lit('AREA', (0, 6.5, 2.4), (0, 2, .6), 150, (1, .40, .10), .9); s.lit('AREA', (-1.1, -2.8, 2.2), (0, 0, .5), 26, (.42, .62, 1), .6); s.lit('AREA', (.1, -.7, 1.5), (.2, .2, .2), 9, (.62, .76, 1), .4); t1 = at("ring0", "Bilbo becomes") - at("ring0")
    def fr(q, u):
        for i, p in enumerate(D_): d = 1.35 * q; y = -.3 + i * .32 - d; x = (-.30, .34, -.12, .42, -.42)[i] + .62 * ez(-y, .9, 2.5); s.walk(p, q, x, y, s.gz(x, max(y, -3.9)), 0, d, i, 1, 7, .8); p.look(brow=.8, worry=.5)
        fall = snap(q, t1 - .55, .5, .1); d = 1.15 * min(q, t1 - .4); y = 2.95 - d - .25 * fall; x = .10 + .10 * fall; z = s.gz(x, y)
        if fall <= .02: s.walk(b, q, x, y, z, 0, d * 1.15, 1, 1, 7, 1); b.look(brow=.9, worry=.8, jaw=.4)
        else:
            up = ez(q, t1 + .5, t1 + 1.3); s.walk(b, q, x, y, z, 0, d * 1.15, 1, 1 - min(1, fall), 7, 1 - min(1, fall)); b.gz = None; b.place(x, y, z + .42 - .28 * fall + .03 * up, 0, rx=74 * fall - 28 * up); [b.set("th" + k, rx=6 - 20 * up, ry=-sd * 8) for sd, k in ((-1, "R"), (1, "L"))]; [b.set("sn" + k, rx=30 + 30 * up) for k in "RL"]; [b.set("ua" + k, rx=-140 + 40 * up, ry=-sd * 20) for sd, k in ((-1, "R"), (1, "L"))]; [b.set("fa" + k, rx=-20) for k in "RL"]; b.set("head", rx=-20 - 30 * up, rz=18 * math.sin(q * 3) * up); b.look(brow=.9, worry=1, blink=blink(q, t1 - .1, t1 + .7))
        for i, p in enumerate(G): d = 1.0 * q; y = 5.0 + i * .5 - d; x = (-.5, .4, 0)[i]; s.walk(p, q, x, y, s.gz(x, y), 0, d, i, 1, 6, .7); p.look(jaw=.7, furrow=.6); p.set("uaR", rx=-120, ry=18); p.set("faR", rx=-50)
        l = D_[0].j["root"].location; s.lamp("lamp", (l.x - .28, l.y - .1, max(l.z - .02, .2)), .0, 0); g.location = (0, l.y - .2, .75); s.E(g, flick(q) * (1 - ez(q, 2.0, 3.2))); s.dust(q, (0, 0, -.7), 1); s.finish(); e = ez(q, .3, t1 + .5); s.cam.shoot(lerp((-.62, -3.55, .95), (-.46, -1.45, .62), e), lerp((0, 1.0, .72), (.46, .3, .26), e), lerp((0, -.2, .7), (.20, .15, .25), e), lens=30, fstop=1.5)
    return fr
def s15_ring(s, T):
    b = s.show("bilbo", hands=("point", "open")); s.hide("lake", "lrock", "lstal", "shore", "lpeb"); s.tree("boat", False); s.lamp("lamp", (0, 0, -9), 0, on=False); s.world((.10, .16, .28), .14); r = s.o["ring"]; r.hide_render = False; X, Y = .02, -1.5; z = s.gz(X, Y); s.lit('AREA', (-.9, -2.2, 1.6), (0, -1.3, z + .5), 20, (.45, .62, 1), .5); s.lit('AREA', (.9, -.2, 1.5), (0, -1.2, z + .5), 30, (.40, .58, 1), .5); g = s.lit('POINT', (0, 0, 0), None, 1.5, (1, .62, .20), .03); s.lit('AREA', (.5, -2.4, .9), (0, -1.2, z + .45), 5, (1, .7, .4), .4)
    def fr(q, u):
        k = ez(q, .1, 1.5); s.kneel(b, q, X, Y + .30, z, 0, 14 - 6 * k, 1, (20 - 4 * k, 6 * k, 0)); b.look(pitch=-16 + 4 * k, brow=1, worry=.3, jaw=.25 * k, blink=blink(q, .5, 2.0)); s.settle(); c = b.j["torso"].matrix_world @ Vector((-.005, -.20, .115 + .06 * k)); s.reach(b, "R", c + Vector((-.045, .02, -.075)), (-.8, .2, -.6), (-1, -.3, .1), (.35, -.35, 1)); b.set("haR", rx=0) if False else None; tip = c + Vector((-.012, -.035, .035)); r.location = tip; r.rotation_euler = (D(84), D(10 * math.sin(q * 2)), D(-26 + 70 * u)); g.location = tip + Vector((.0, -.05, .06)); s.E(g, .7 + .5 * k + .15 * sway(q, 2, 1)); s.dust(q, (0, -1.2, -.9), .6); s.finish(); s.cam.shoot(lerp((.10, Y - 1.05, z + .62), (.05, Y - .72, z + .60), ez(u, 0, 1)), lerp((.02, Y, z + .56), (.02, Y, z + .58), u), tip, lens=46, fstop=2.6)
    return fr
OX = 20
def lakeair(s, k=1.0): s.hide("floor", "walls", "stal", "pebbles"); s.world((.10, .20, .26), .20 * k); s.o["ring"].hide_render = True; return [s.noglo(s.lit('AREA', (OX - 2.4, 7.5, 5.0), (OX, 3, .3), 420 * k, (.36, .66, .85), 1.6)), s.noglo(s.lit('AREA', (OX + 2.2, -3.4, 2.0), (OX, 0, .7), 45 * k, (.55, .75, 1), 1.0)), s.noglo(s.lit('SPOT', (OX + .4, 12, 5.8), (OX, 3.5, 0), 900 * k, (.40, .72, .80), .4, spot=44))]
def boatgollum(s, p, q, y, x=0, head=(0, 0, 0), kn=20):
    bt = s.o["boat"]; bt.location = (OX + x, y, -.02 + .02 * math.sin(q * 1.7)); bt.rotation_euler = (.02 * math.sin(q * 1.3), .03 * math.sin(q * 1.1), .06 * math.sin(q * .6)); s.stand(p, q, OX + x, y + .02, 0, 0, 3, kn, 0, head); p.gz = None; p.place(OX + x, y + .10, .22 + .02 * math.sin(q * 1.7), 0, ry=2 * math.sin(q * 1.1))
    for sd, k in ((-1, "R"), (1, "L")): a = q * 3.0 + (0 if sd > 0 else pi); p.set("th" + k, rx=-100, ry=-sd * 22); p.set("sn" + k, rx=128); p.set("ft" + k, rx=-10); p.set("ua" + k, rx=-38 - 24 * math.sin(a), ry=-sd * 34); p.set("fa" + k, rx=-34 - 16 * math.cos(a))
def ripple(s, q, sp=.10): s.flow("Lake", 0, q * sp, q * .12)
def s16_gollum(s, T):
    p = s.show("gollum"); b = s.show("bilbo"); lakeair(s, 2.6); s.lamp("lamp", (0, 0, -9), 0, on=False); e1 = s.lit('POINT', (OX, 0, 0), None, 20, (.70, .85, .45), .10)
    def fr(q, u):
        y = 3.3 - 2.3 * ez(u, -.15, 1.05); boatgollum(s, p, q, y, .15, (-24, 8 * sway(q, 2, .5), 0), 26); p.look(brow=.3, furrow=.3, pitch=4, blink=blink(q, 1.5), jaw=.12); s.stand(b, q, OX - .42, -1.35, s.gz(OX - .42, -1.35, "shore"), 186, 1, -2, 0, (-2, 0, -10)); ripple(s, q); s.finish(); h = p.j["head"].matrix_world.translation; e1.location = h + Vector((0, -.35, .15)); s.dust(q, (OX, 0, -.5), 1.2); s.cam.shoot(lerp((OX + .55, -3.0, .98), (OX + .42, -2.6, .92), u), lerp((OX + .05, 3, .72), (OX + .10, 2, .60), u), h, lens=41, fstop=1.3)
    return fr
def s17_riddles(s, T):
    p = s.show("gollum", hands=("point", "open")); b = s.show("bilbo"); lakeair(s, 1.0); s.tree("boat", True); s.o["boat"].location = (OX + 1.15, .35, -.02); s.lamp("lamp", (OX - .02, -1.55, 0), .55); L = s.lit('POINT', (OX - .02, -1.9, .5), None, 11, WARM, .1); zz = lambda x, y: s.gz(x, y, "shore"); s.o["lamp"].hide_render = True
    def fr(q, u):
        s.lamp("lamp", (OX - .02, -1.38, zz(OX - .02, -1.38)), .55, flick(q)); s.E(L, flick(q)); a = sway(q, 1, .8); s.kneel(p, q, OX + .42, -1.42, zz(OX + .42, -1.42), -58, 34 + 4 * a, 2, (-30 + 5 * a, 14 * sway(q, 5, .6), -8), drop=.20); p.look(jaw=.35 + .4 * abs(sway(q, 3, 1.5)), brow=.5 * a, furrow=.3, blink=blink(q, .8, 2.1)); s.stand(b, q, OX - .48, -1.42, zz(OX - .48, -1.42), 58, 1, -3, 0, (3, 6 * sway(q, 2, .4), 0)); b.look(brow=.4, worry=.7, yaw=4, blink=blink(q, 1.2)); b.set("uaR", rx=-40, ry=10); b.set("faR", rx=-112); s.settle()
        g = p.j["torso"].matrix_world @ Vector((-.14, -.24, .16 + .03 * a)); p.arm_ik("R", g, (-.7, .2, -.6)); p.hand_world("R", (0, 0, 1), (-.9, -.35, .35)); p.set("uaL", rx=-30, ry=-40); p.set("faL", rx=-60); ripple(s, q); s.dust(q, (OX, -1, -.7), 1); s.finish(); s.cam.shoot(lerp((OX + .10, -4.0, 1.06), (OX - .02, -3.45, .92), ez(u, 0, 1)), (OX - .01, -1.3, .60), (OX + .2, -1.5, .6), lens=36, fstop=1.6)
    return fr
def s18_snarl(s, T):
    p = s.show("gollum"); lakeair(s, .8); s.lamp("lamp", (0, 0, -9), 0, on=False); s.o["boat"].location = (OX + 1.15, .35, -.02); z = s.gz(OX, -1.3, "shore"); s.lit('AREA', (OX - .9, -2.4, z + .15), (OX, -1.35, z + .7), 11, (1, .62, .32), .4); t1 = at("ring2", "discovers") - at("ring2")
    def fr(q, u):
        k = ez(q, t1, t1 + .7); a = ez(q, t1 + .9, T); s.kneel(p, q, OX, -1.35 - .16 * k, z, 0, 22 + 14 * k, 2, (-6 - 24 * k, 12 * (1 - k) * math.sin(q * 3) - 8 * k, 14 * math.sin(q * 2.2) * (1 - k)), drop=.24); p.look(jaw=.15 + .75 * k * (.7 + .3 * math.sin(q * 16)), furrow=1.0 * k, brow=.6 * (1 - k) - .2 * k, worry=.8 * (1 - k), blink=blink(q, .5, t1 + .1), pitch=4 * k)
        for sd, kk in ((-1, "R"), (1, "L")): p.set("ua" + kk, rx=-34 - 66 * k + 5 * math.sin(q * 5 + sd), ry=-sd * (18 + 22 * k)); p.set("fa" + kk, rx=-70 - 14 * k)
        ripple(s, q); s.finish(); s.vis_str(p, False); s.str_only(p, ('h', 's')); h = p.j["head"].matrix_world @ Vector((0, -.05, .10)); s.cam.shoot((OX + .18 - .10 * u, -2.62 + .18 * k, z + .66), lerp((OX, -1.3, z + .66), tuple(h), .8), h, lens=lerp((44,), (50,), k)[0], fstop=1.7, roll=-5 * k)
    return fr
def s19_vanish(s, T):
    b, p = s.show("bilbo", "gollum", hands=("point", "open")); caveair(s, 1.3); r = s.o["ring"]; r.hide_render = False; s.lamp("lamp", (0, 0, -9), 0, on=False); s.lit('AREA', (-1.3, -2.6, 2.1), (0, -.6, .6), 52, (.50, .68, 1), .7); s.lit('AREA', (1.2, 1.8, 2.3), (0, -.4, .7), 90, (.42, .62, 1), .7); g = s.lit('POINT', (0, -1, .9), None, 6, (1, .66, .25), .05); s.lit('AREA', (.95, -1.0, 1.3), (.62, .5, .5), 16, (.75, .85, .80), .4); t1 = at("ring3", "invisibility") - at("ring3") - .05; te = at("ring3", "Bilbo escapes") - at("ring3")
    def fr(q, u):
        inv = q >= t1; run = ez(q, te, T + .3); x = -.12 - .50 * run; y = -.75 - 1.35 * run; z = s.gz(x, y)
        if q < te: s.stand(b, q, x, y, z, 8, 1, 3, 0, (12, 4, 0))
        else: s.walk(b, q, x, y, z, -16, 1.5 * run, 0, 1, 6, .8)
        b.look(brow=.8, worry=.5, pitch=-10, blink=blink(q, .4)); s.settle()
        if q < te: c = b.j["torso"].matrix_world @ Vector((.0, -.19, .12)); s.reach(b, "R", c + Vector((-.05, .01, -.03)), (-.8, .2, -.6), (-.2, -.2, 1), (.9, -.5, .1)); s.reach(b, "L", c + Vector((.10, .01, .02 - .02 * ez(q, .3, .9))), (.8, .2, -.6), (.2, -.2, 1), (-.9, -.4, .0)); tip = c + Vector((.045 - .055 * ez(q, .35, t1), -.045, -.018)); r.location = tip; r.rotation_euler = (0, D(90), D(-25)); g.location = tip + Vector((0, -.08, .05))
        else: r.hide_render = True
        s.E(g, 1 + 9 * math.exp(-abs(q - t1) * 9) if q < te + .2 else 0); r.hide_render = q > t1 + .04
        if inv: s.ghostly(b)
        else: [setattr(o.material_slots[0], "link", "DATA") for o in b.j.values() if o.type == 'MESH' and o.material_slots]
        a = q * 2.2; gx = .62; gy = .75 - .5 * ez(q, t1, T); s.kneel(p, q, gx, gy, s.gz(gx, gy), -12 + 60 * math.sin(a * 1.1) * ez(q, t1, t1 + .4), 30, 2, (-20, 10 * math.sin(a * 2), 30 * math.sin(a * 1.7)), drop=.22); p.look(jaw=.5 + .3 * math.sin(q * 9), brow=.8, worry=.6); [p.set("ua" + kk, rx=-60 - 30 * math.sin(a * 2 + sd), ry=-sd * 34) or p.set("fa" + kk, rx=-40) for sd, kk in ((-1, "R"), (1, "L"))]; s.dust(q, (0, -.6, -.8), .8); s.finish(); s.cam.shoot(lerp((.10, -2.75, .92), (.18, -3.3, .95), ez(q, te - .4, T)), lerp((-.02, 0, .70), (.02, 0, .62), u), lerp((-.1, -.85, .7), (.5, .3, .5), ez(q, t1 + .2, te + .2)), lens=35, fstop=1.6)
    return fr
def s20_spare(s, T):
    p, b = s.show("gollum", "bilbo", hands=("relax", "grip")); s.hands(b, "grip", "relax"); caveair(s, 1.1); s.lamp("lamp", (0, 0, -9), 0, on=False); s.lit('AREA', (-.9, 3.4, 2.0), (0, 0, .4), 190, (.62, .80, 1), .7); s.lit('AREA', (.75, -2.5, 1.25), (.20, -.8, .4), 34, (.45, .62, 1), .7); m = s.mat("blade", lambda: glow("StingGlow", (.30, .60, 1), 3.0)); v, f = rbox((.030, .008, .46), .002, 5); v[:, :2] *= np.clip((.24 - v[:, 2]) / .12, .04, 1)[:, None]; bl = make_mesh("TMPsting", v, f, m); bl.rotation_mode = 'QUATERNION'; g = s.lit('POINT', (0, 0, 1), None, 9, (.35, .62, 1), .06)
    def fr(q, u):
        k = 1 - ez(q, .55, 1.35); z = s.gz(.18, -.95); s.kneel(p, q, .24, -1.0, z, -6, 26, 2, (-16 + 8 * (1 - k), 12 * sway(q, 1, .5), 16 * sway(q, 3, .7)), drop=.20); p.look(worry=1, brow=.3, jaw=.2, pitch=-8, blink=blink(q, .7)); zb = s.gz(-.22, -.30); s.stand(b, q, -.22, -.30, zb, 26, 1, 6, 0, (12, 0, 4 * (1 - k))); s.ghostly(b); s.settle(); c = b.j["torso"].matrix_world @ Vector((-.17, -.05 - .12 * (1 - k), .24 + .13 * k - .16 * (1 - k))); th = Vector((.35, -.75, .35 + .5 * k - .9 * (1 - k))).normalized(); s.grip(b, "R", c, th, (.6, .5, 0)); bl.location = c + th * .29; bl.rotation_quaternion = flatto(th, c - Vector((.5, -2.4, .8))); g.location = bl.location + Vector((0, -.1, 0)); s.dust(q, (0, -.6, -.8), .8); s.finish(); s.cam.shoot(lerp((.62, -2.55, .78), (.52, -2.35, .80), u), (.0, -.6, .58), (.05, -.7, .6), lens=36, fstop=1.6)
    return fr
def flatto(th, view):
    """orient a blade along th with its flat side towards the camera"""
    th = Vector(th).normalized(); x = th.cross(Vector(view)).normalized(); return Matrix((x, th.cross(x), th)).transposed().to_quaternion()
def s21_secret(s, T):
    b = s.show("bilbo", hands=("open", "relax")); s.hands(b, "point"); D_ = [s.show(n) for n in ("balin", "bofur", "thorin", "kili")]; g = s.show("gandalf", hands=("grip", "relax")); s.sky((.98, .66, .36), (.62, .62, .62), (.20, .34, .54), 1, .42); s.world((.5, .6, .8), .5); s.sun((.80, .45, -.42), 3.6, (1, .78, .54)); s.hide("gate", "ridge", "grass"); r = make_mesh("TMPring", s.mat("rm", lambda: 0) or [], [], None) if False else None; ro = ringmesh_tmp(s); t1 = at("ring4", "the One Ring") - at("ring4") - .4; gg = s.lit('POINT', (0, 0, 1), None, .8, (1, .62, .2), .03); s.lit('AREA', (-1.0, -3.4, 1.3), (0, -1.4, .8), 12, (1, .85, .65), .8)
    def fr(q, u):
        z = s.gz(0, -1.6, "valley"); k = ez(q, t1 - .3, t1 + .5); s.stand(b, q, 0, -1.6, z, 4, 1, 4, 0, (14 + 5 * k, 5, -6)); b.look(pitch=-14, brow=.5, worry=.2, blink=blink(q, .8, 2.4)); s.settle(); c = b.j["torso"].matrix_world @ Vector((-.01, -.19, .13)); s.reach(b, "R", c + Vector((-.05, .01, -.065)), (-.8, .2, -.6), (-1, -.3, .1), (.35, -.35, 1)); ro.location = c + Vector((-.014, -.035, .040)); ro.rotation_euler = (D(80), 0, D(-30 + 28 * q)); gg.location = ro.location + Vector((0, -.05, .05)); s.E(gg, 1 + 3 * k)
        for i, p in enumerate(D_): x, y, rz = [(-1.05, .55, 10), (-.42, 1.15, -20), (.42, 1.0, 16), (1.0, .35, -14)][i]; s.stand(p, q, x, y, s.gz(x, y, "valley"), rz, i, 3, 0, (0, 5 * sway(q, i, .4), 14 * sway(q, i + 3, .25))); p.set("uaR", rx=-30 + 14 * sway(q, i, .5), ry=20); p.set("faR", rx=-50)
        s.stand(g, q, .95, 1.7, s.gz(.95, 1.7, "valley"), 12, 5, 4, 0, (4, 0, 14)); g.set("uaR", rx=-24, ry=16); g.set("faR", rx=-60); g.set("staff", rx=88); g.look(yaw=-10, furrow=.3); s.o["cloud0"].location.x = -6 + .1 * q; s.finish(); s.cam.shoot(lerp((.42, -3.75, 1.18), (.10, -2.62, .80), ez(u, .1, .95)), lerp((0, 0, 1.0), (0, -1.6, .60), ez(u, .1, .95)), lerp((0, -1.6, .8), tuple(ro.location), ez(u, .3, .8)), lens=35, fstop=1.8)
    return fr
def ringmesh_tmp(s):
    from worlds import ringmesh
    class L: ring = s.mat("ringm", lambda: simple("OneRingT", (1.0, .60, .17), .10, 1.0))
    return ringmesh(L, "TMPring")
