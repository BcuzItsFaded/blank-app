"""Shot list, performance and camera for WHO HOLDS YOURS?
usage: shots.py <shot|all> [--pct 100] [--samples 24] [--frames a,b,c | --every n] [--out dir]
Poses are evaluated on a stop-motion clock (POSE_FPS) and exported at 30 fps."""
import sys, os, math, time, argparse; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, soundfile as sf
from mathutils import Vector, Matrix, Quaternion
from puppet import Puppet, D
from sets import update_dust, update_rain, dust, CTRL
from materials import set_glow, shift_mist
from stage import Cam, light, world
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
POSE_FPS = 15
#        name      set        start   end
SHOTS = {"s01": ("lane", 0.0, 4.2), "s02": ("workshop", 4.2, 7.6), "s03": ("workshop", 7.6, 10.0), "s04": ("workshop", 10.0, 13.0), "s05": ("workshop", 13.0, 18.0),
         "s06": ("workshop", 18.0, 21.9), "s07": ("workshop", 21.9, 25.0), "s08": ("workshop", 25.0, 27.8), "s09": ("workshop", 27.8, 31.8), "s10": ("workshop", 31.8, 34.6)}
VOICE = {"n1": .9, "c1": 10.3, "p1": 14.75, "p2": 15.9, "c2a": 18.25, "c2b": 19.75, "p3": 22.45}
TAPS = [7.95, 8.45, 8.95]; FLASH = [.40, 29.35]; YANK = 32.55; LAMP_OUT = 33.85

# ---------------------------------------------------------------- curves
def K(t, *keys):
    """eased keyframes (time, value)"""
    if t <= keys[0][0]: return keys[0][1]
    for (a, u), (b, v) in zip(keys[:-1], keys[1:]):
        if t <= b: x = (t - a) / (b - a); x = x * x * (3 - 2 * x); return u + (v - u) * x
    return keys[-1][1]
def lerp(a, b, x): return tuple(p + (q - p) * x for p, q in zip(a, b))
def ez(t, a, b): return K(t, (a, 0.), (b, 1.))
def snap(t, a, d=.35, over=.18):
    """wooden move: quick, overshoots, settles"""
    x = (t - a) / d
    if x <= 0: return 0.
    if x < 1: return (1 + over) * (1 - (1 - x) ** 3)
    return 1 + over * math.exp(-(x - 1) * 3.2) * math.cos((x - 1) * 5.5)
def sway(t, s, f=.5): return math.sin(t * f * 6.283 + s * 2.4) * .6 + math.sin(t * f * 11.1 + s * 5.1) * .4
def blink(t, *ts): return max([0.] + [max(0., 1 - abs(t - b) / .11) for b in ts])
_env = {}
def mouth(t, *names):
    v = 0.
    for n in names:
        if n not in _env:
            a, sr = sf.read(f"{ROOT}/audio/voice/{n}.wav"); w = sr // 100; e = np.sqrt(np.convolve(a ** 2, np.ones(w * 4) / (w * 4), 'same'))[::w]; _env[n] = np.clip(((e / np.percentile(e, 93)) ** .62 - .22) * 1.30, 0, 1)
        i = int((t + .03 - VOICE[n]) * 100)
        if 0 <= i < len(_env[n]): v = max(v, _env[n][i])
    return round(v * 5) / 5            # carved jaw clacks between a few stops
def flash(t):
    return max(max(0, 1 - (t - f) / .16) if 0 <= t - f < .16 else (.75 * max(0, 1 - (t - f - .24) / .5) if .24 <= t - f < .74 else 0) for f in FLASH)
def flick(t): r = np.random.default_rng(int(t * POSE_FPS) + 5); return 1 + .07 * sway(t, 1, 1.7) + r.uniform(-.06, .06)

# ---------------------------------------------------------------- shared staging
AX, AY, ARZ = -.44, .02, 62; PX, PY, PZ, PRZ = .22, -.115, .792, -34
upd = lambda: bpy.context.view_layer.update()
class Stage:
    def __init__(s, which):
        bpy.ops.wm.open_mainfile(filepath=f"{ROOT}/build/{which}.blend"); s.which = which; s.o = bpy.data.objects
        import addon_utils; addon_utils.enable("cycles")
        s.A = Puppet("alder", None); s.P = Puppet("pip", None) if which == "workshop" else None; s.cam = Cam(); s.base = {l.name: l.data.energy for l in s.o if l.type == 'LIGHT'}
        if s.P: s.dp = dust(None); s.extra = {}
    def E(s, n, k): s.o[n].data.energy = s.base[n] * k
def tree_hide(o, h):
    o.hide_render = h
    for c in o.children_recursive: c.hide_render = h
def show_hand(p, side, kind): p.hand(side, kind); [setattr(o, "hide_render", not n.endswith(kind)) for n, o in p.j.items() if n.startswith(f"ha{side}_")]
def tools(s, on): tree_hide(s.o["mallet"], not on); tree_hide(s.o["chisel"], not on) if "chisel" in s.o else None
def strings_up(p, z=4.6, k=.55, off=(0, 0), tense=0):
    r = p.j["root"].matrix_world.translation
    f = p.j["root"].matrix_world.to_3x3() @ Vector((0, -1, 0)); a = math.atan2(f.x, -f.y); c, n = math.cos(a), math.sin(a)
    def tg(q): x, y, _ = CTRL[q]; x *= k; y *= -k * .6; return (r.x + off[0] + x * c - y * n, r.y + off[1] + x * n + y * c, z)
    p.aim_strings(tg)
def hold(p, side, pos, thumb, fwd, pole):
    """put the held tool's grip centre at pos"""
    th = Vector(thumb).normalized(); y = -th; z = -Vector(fwd); z = (z - y * z.dot(y)).normalized(); x = y.cross(z); M = Matrix((x, y, z)).transposed()
    loc = Vector(((.0354 if side == "R" else -.0354), 0, -.1086)); upd(); p.arm_ik(side, Vector(pos) - M @ loc, pole); p.hand_world(side, th, fwd)
def seat_pip(P, t, alive=1., head=(0, 0, 0), lean=0.):
    P.neutral(); P.place(PX, PY, PZ, PRZ, rx=-3 + sway(t, 3, .3) * .8 * alive)
    for sd, q in ((-1, "R"), (1, "L")):
        P.set("th" + q, rx=-84 + 2 * sway(t, sd, .3) * alive, ry=-sd * 7); P.set("sn" + q, rx=72 + (7 * math.sin(t * 2.6 + sd)) * alive); P.set("ft" + q, rx=8)
        P.set("ua" + q, rx=8 + 2 * sway(t, sd + 4, .35) * alive, ry=-sd * 15); P.set("fa" + q, rx=-30)
    P.set("torso", rx=lean + 1.2 * sway(t, 6, .35) * alive, rz=1.5 * sway(t, 8, .3) * alive); P.set("head", *head)
def stand_alder(A, t, lean=8, twist=0, head=(0, 0, 0), x=AX, y=AY, rz=ARZ):
    A.neutral(); A.place(x, y, .80 - .008, rz, rx=1.2 * sway(t, 1, .28), ry=1.0 * sway(t, 2, .33))
    for sd, q in ((-1, "R"), (1, "L")):
        A.set("th" + q, rx=-7 - sd * 3 - 1.2 * sway(t, 1, .28), ry=-sd * 2.5); A.set("sn" + q, rx=13); A.set("ft" + q, rx=-6 + sd * 3)
        A.set("ua" + q, rx=-8 + 2.5 * sway(t, sd + 3, .4), ry=-sd * 13); A.set("fa" + q, rx=-26 + 3 * sway(t, sd + 5, .45))
    A.set("torso", rx=lean + 1.2 * sway(t, 4, .35), rz=twist + 1.2 * sway(t, 5, .3)); A.set("head", *head); A.set("apron", rx=-9)
def interior(s, t, lamp=(.62, .10, .741), lk=1.0, swing=0):
    f = flick(t) * lk; fl = flash(t); ln = s.o["lantern"]; ln.location = lamp; ln.rotation_euler = (swing * .3, swing, .2)
    s.E("lantern.light", f); s.E("shelf", .9 + .1 * f); s.E("moon", 1 + 26 * fl); s.E("rim", 1 + 9 * fl); set_glow(bpy.data.materials["NightGlass"], .16 + 9 * fl); set_glow(bpy.data.materials["Flame"], 45 * max(f, 0))
    fo = s.o["lantern.flame"]; fo.scale = (1, 1, .85 + .25 * abs(sway(t, 2, 2.1))) if lk > .02 else (0, 0, 0); fo.rotation_euler = (.10 * sway(t, 5, 1.6), .10 * sway(t, 7, 1.3), 0)
    update_dust(s.o["dust"], t, s.dp); tree_hide(s.o["giant"], True)

# ---------------------------------------------------------------- the shots  (t = global time, u = 0..1 through shot)
def s01(s, t, u):
    A = s.A; fl = flash(t); A.neutral(); show_hand(A, "R", "grip"); show_hand(A, "L", "relax")
    A.place(-.42, .62, .80 + .02, 38); k = max(0, math.sin(t * 7.2)) ** 2
    A.set("torso", rx=12 + 3 * k); A.set("head", rx=12 - 4 * k, ry=5); A.set("uaR", rx=-55 - 38 * k, ry=16); A.set("faR", rx=-70 - 22 * k); A.set("uaL", rx=-46, ry=-8); A.set("faL", rx=-62); A.look(pitch=-14); upd(); strings_up(A, 5.0)
    f = flick(t); s.E("inside", f); s.E("spill", f); s.E("moon", 1 + 5 * fl); set_glow(bpy.data.materials["WarmRoom"], .55 * f); set_glow(bpy.data.materials["PaintedSky"], 1 + 7 * fl); s.E("lamp.light", 1.6 * flick(t + 9)); 
    s.o["lamp"].rotation_euler = (.03 * sway(t, 1, .5), .09 * sway(t, 3, .45), 0); s.o["sign"].rotation_euler = (.0, .10 * sway(t, 6, .4), math.pi / 2)
    s.o["cloud0"].location.x = .1 + .16 * t; s.o["cloud1"].location.x = 2.6 - .10 * t; s.o["cloud2"].location.x = -2.6 + .10 * t
    for i in range(3): shift_mist(bpy.data.materials[f"Mist{i}"], t * (.10 + .05 * i))
    update_rain(s.o["rain"], int(t * POSE_FPS)); e = K(u, (0, 0.), (1, 1.))
    s.cam.shoot(lerp((1.15, -8.0, 2.9), (-.12, -4.5, 1.72), e), lerp((.10, 0, 2.95), (-.40, 0, 1.92), e), (-.45, .3, 1.7), lens=36, fstop=.9)
WALK_T, WALK_D = (0, 2.45, 2.7, 2.95, 3.2), (.10, 1.33, 1.43, 1.48, 1.50)
def s02(s, t, u):
    A, P = s.A, s.P; q = t - 4.2; tools(s, False); show_hand(A, "R", "grip"); show_hand(A, "L", "relax"); show_hand(P, "R", "relax"); show_hand(P, "L", "relax")
    seat_pip(P, t, 0, (34, 8, 10), 13); P.look(blink=1); [P.set("fa" + k, rx=-10) for k in "RL"]
    d = float(np.interp(q, WALK_T, WALK_D)); x = -1.98 + d; ph = d / .36 * math.pi; amp = K(q, (2.4, 1.), (3.1, 0.15)); A.neutral()
    A.place(x, .02, .80, 74 - 12 * ez(q, 2.4, 3.2), ry=2.5 * math.sin(ph) * amp, rx=3)
    for sd, k in ((-1, "R"), (1, "L")):
        p = ph + (0 if sd > 0 else math.pi); h = -17 * math.sin(p) * amp - 5; kn = 9 + 27 * max(0, math.cos(p + .35)) ** 1.5 * amp
        A.set("th" + k, rx=h); A.set("sn" + k, rx=kn); A.set("ft" + k, rx=-(h + kn) * .8 + 2)
    A.set("apron", rx=-14 - 6 * abs(math.sin(ph)) * amp); A.set("torso", rx=9 + 2 * math.cos(2 * ph) * amp, rz=5 * math.sin(ph) * amp); A.set("head", rx=-2 + 3 * math.cos(2 * ph + .6) * amp, rz=-4 * math.sin(ph) * amp - 10 * ez(q, 2.0, 3.0), ry=4 * math.sin(ph + .8) * amp)
    A.set("uaL", rx=22 * math.sin(ph) * amp, ry=-12); A.set("faL", rx=-24 - 8 * math.sin(ph)); A.set("uaR", rx=-46 + 4 * math.sin(ph), ry=12); A.set("faR", rx=-48); A.set("haR", rx=-60, rz=-20); A.look(yaw=10, pitch=-6, blink=blink(q, .9, 2.5), brow=.2); upd()
    lo = min((A.j["ft" + k].matrix_world @ Vector((0, y, -.08))).z for k in "RL" for y in (-.13, .06)); A.j["root"].location.z -= lo - .001; upd(); strings_up(A); strings_up(P)
    g = A.j["haR"].matrix_world @ Vector((.034, 0, -.10)); interior(s, t, (g.x, g.y, g.z - .30), .62, .14 * math.sin(ph - .9) * amp); e = ez(u, 0, 1)
    s.cam.shoot(lerp((-1.15, -2.75, 1.12), (.02, -2.45, 1.22), e), lerp((-1.30, 0, 1.12), (-.24, 0, 1.12), e), (x + .1, -.05, 1.4), lens=38, fstop=1.0)
A_AX = Vector((.55, -.05, -.83)).normalized()
def s03(s, t, u):
    A, P = s.A, s.P; tools(s, True); show_hand(A, "R", "grip"); show_hand(A, "L", "grip"); show_hand(P, "R", "relax"); show_hand(P, "L", "relax")
    hit = max([0] + [math.exp(-(t - h) * 11) for h in TAPS if t >= h]); lift = 0.
    for h in TAPS: lift = max(lift, K(t, (h - .40, .12), (h - .15, 1.), (h, 0.), (h + .14, .35), (h + .3, .12)) if h - .40 <= t < h + .3 else .12)
    fin = ez(t, 9.25, 9.65); seat_pip(P, t, 0, (20 + 4 * hit, 13 + 3 * hit, 10), 7 + 3 * hit); P.look(blink=1); [P.set("fa" + k, rx=-10) for k in "RL"]
    stand_alder(A, t, 11 + 2 * hit - 3 * fin, -6 * lift, (11 - 3 * lift - 4 * fin, 6 - 10 * fin, 4), x=-.66, y=.06, rz=66); A.look(pitch=-15, yaw=2, furrow=.75 * (1 - fin), brow=.5 * fin, blink=max(blink(t, *TAPS) * .8, blink(t, 9.75))); upd()
    tip = P.j["uaR"].matrix_world.translation + Vector((-.012, -.012, .034)) - A_AX * (.05 * fin) + Vector((-.05, 0, .05)) * fin; c = tip - A_AX * .180 + A_AX * .006 * hit
    hold(A, "L", c, -A_AX, (.75, -.45, .5), (.1, .5, -1)); ang = math.radians(38 * lift + 25 * fin); rm = Matrix.Rotation(-ang, 3, 'Y'); th = rm @ Vector((.80, .10, .55)); fw = Vector((-.05, .96, -.1))
    head = c - A_AX * (.062 + .062) - A_AX * .15 * max(lift - .0, 0) - A_AX * .09 * fin; upd(); hold(A, "R", head - th.normalized() * .145, th, fw, (-.3, -.7, -1)); upd(); strings_up(A); strings_up(P); interior(s, t); e = ez(u, 0, 1)
    if "chips" not in s.extra:
        from sculpt import Batch, rbox; r = np.random.default_rng(2); s.extra["chips"] = []
        for i in range(27):
            b = Batch(i); b.add(rbox((r.uniform(.005, .010), .0015, r.uniform(.008, .018)), .0006, 1), edge=0); o = b.build(f"chip{i}", bpy.data.materials["FreshBirch"]); s.extra["chips"].append((o, r.uniform((-.9, -1.2, .5), (.7, .0, 1.7)), r.uniform(-9, 9, 3)))
    for i, (o, v, w) in enumerate(s.extra["chips"]):
        a = t - TAPS[i % 3]; o.hide_render = not (0 < a < .8); o.location = Vector((.135, -.17, 1.05)) + Vector(v * a * .55) + Vector((0, 0, -2.4 * a * a)); o.rotation_euler = w * a
    s.cam.shoot(lerp((-.10, -2.15, 1.30), (-.08, -1.98, 1.28), e), lerp((-.145, -.05, 1.21), (-.135, -.08, 1.21), e), (.03, -.16, 1.15), lens=33, fstop=1.6)
def hide_chips(s): [setattr(o, "hide_render", True) for o, _, _ in s.extra.get("chips", [])]
def rest_hands(s, ph="relax"): tools(s, False); show_hand(s.A, "R", "relax"); show_hand(s.A, "L", "relax"); show_hand(s.P, "L", "relax"); show_hand(s.P, "R", ph); hide_chips(s)
def s04(s, t, u):
    A, P = s.A, s.P; rest_hands(s); seat_pip(P, t, 0, (24, 0, 12), 9); P.look(blink=1); m = mouth(t, "c1")
    n1 = K(t, (10.2, 0), (10.4, 8), (10.75, 0)); lean = ez(t, 11.1, 11.7)
    stand_alder(A, t, 10 + 6 * lean, 0, (3 + n1 + 5 * lean - m * 6 - 3, 5 - 9 * lean, -9 + 4 * sway(t, 2, .4)))
    A.look(jaw=m, pitch=-9, yaw=9 + 3 * lean, brow=.25 + .7 * lean, worry=.55 * lean, blink=blink(t, 10.95, 12.85)); A.set("uaR", rx=-34 - 20 * lean, ry=10); A.set("faR", rx=-62); A.set("haR", rx=-10, ry=-14 * lean); upd(); strings_up(A); strings_up(P); interior(s, t)
    s.cam.shoot(lerp((.42, -1.00, 1.37), (.36, -.90, 1.38), u), (-.29, -.13, 1.46), (-.27, -.17, 1.47), lens=48, fstop=1.8)
def s05(s, t, u):
    A, P = s.A, s.P; q = t - 13; rest_hands(s); m = mouth(t, "p1", "p2"); w = ez(q, .45, 1.05); up = snap(q, .85, .45, .2)
    lids = 1 - K(q, (.35, 0), (.60, .45), (.72, .15), (1.0, 1.0)); tilt = snap(q, 2.72, .35, .25)
    lk = K(q, (.9, 0), (1.15, 22), (1.45, 22), (1.65, -20), (1.95, -20), (2.15, 0))
    seat_pip(P, t, w, (24 * (1 - up) - 3 * up - m * 3 - 3 * tilt, 13 * tilt, 12 * (1 - up) - 4 * up + lk * .35), 9 * (1 - up) - 2 * tilt)
    P.look(jaw=m, blink=max(lids, blink(q, 1.55, 2.45, 4.05)), yaw=lk - 6 * w, pitch=8 * up + 5 * tilt, brow=.9 * up - .3 * tilt, worry=.7 * tilt); P.set("uaR", rx=-6 * up - 22 * tilt, ry=16); P.set("faR", rx=-34 - 38 * tilt)
    stand_alder(A, t, 14, 0, (8, 0, 0)); A.look(pitch=-12); upd(); strings_up(A); strings_up(P); interior(s, t); e = ez(u, 0, 1)
    s.cam.shoot(lerp((-.10, -1.10, 1.29), (-.06, -.92, 1.27), e), lerp((.18 + .045 * tilt, -.17, 1.205), (.205 + .045 * tilt, -.17, 1.215), e), (.155, -.24, 1.23), lens=50, fstop=1.7)
def s06(s, t, u):
    A, P = s.A, s.P; rest_hands(s); m = mouth(t, "c2a", "c2b"); L = K(t, (18.05, 0), (18.25, 1), (19.4, 1), (19.7, 0)); j = math.sin(t * 6.283 * 3.3) * L; dn = ez(t, 19.65, 20.0); sh = K(t, (19.9, 0), (20.15, -11), (20.45, 11), (20.75, -8), (21.05, 0))
    seat_pip(P, t, 1, (-6, 9, -5), 0); P.look(pitch=10, yaw=-6); stand_alder(A, t, 8 - 9 * L + 3 * j + 5 * dn, 0, (2 - 13 * L + 4 * j + 4 * dn - m * 2, 4 * j - 4 * dn, -9 + sh))
    A.look(jaw=max(m, .3 * L), pitch=-8 * dn, brow=.7 * L + .3, worry=.35 * L - .1, furrow=.25 * dn, blink=max(.62 * L, blink(t, 20.1, 21.6)), yaw=-sh * .5); A.set("uaL", rx=-30 - 5 * j, ry=-16); A.set("faL", rx=-74 - 7 * j); A.set("uaR", rx=-26 - 14 * dn, ry=14); A.set("faR", rx=-44 - 20 * dn); upd(); strings_up(A); strings_up(P); interior(s, t)
    s.cam.shoot(lerp((.40, -1.08, 1.33), (.34, -.99, 1.34), u), (-.29, -.12, 1.44), (-.27, -.17, 1.47), lens=48, fstop=1.8)
def s07(s, t, u):
    A, P = s.A, s.P; rest_hands(s, "point"); m = mouth(t, "p3"); r = snap(t, 22.2, .55, .10); seat_pip(P, t, 1, (-8 - 13 * r - 2 * m, 7, -2), -2 - 3 * r); P.look(jaw=m, pitch=9 + 15 * r, yaw=-5, brow=.5 + .3 * r, blink=blink(t, 22.15, 24.8))
    upd(); g = P.j["torso"].matrix_world @ Vector((-.16 - .02 * r, -.17 + .11 * r, .06 + .325 * r)); P.arm_ik("R", g, (-1, -.2, -.6)); P.hand_world("R", (.3, .2, .6 - .6 * r) if r < .5 else (1, .1, 0), (-.25, -.3, -1 + 2 * r + .001))
    k = ez(t, 23.7, 24.5); stand_alder(A, t, 11 - 5 * k, 0, (5 - 3 * k, 2 + 8 * k, 4)); A.look(pitch=-9 + 6 * k, yaw=0, brow=.2 + .3 * k, worry=.5 * k, blink=blink(t, 23.4, 24.6)); A.set("uaR", rx=-26, ry=14); A.set("faR", rx=-55); upd(); strings_up(A); strings_up(P); interior(s, t); e = ez(u, 0, 1)
    s.cam.shoot(lerp((.08, -2.42, 1.22), (.02, -2.18, 1.22), e), lerp((-.07, 0, 1.25), (-.05, 0, 1.28), e), (0, -.12, 1.3), lens=38, fstop=1.0)
def s08(s, t, u):
    A, P = s.A, s.P; q = t - 25; rest_hands(s, "point"); seat_pip(P, t, .4, (-20, 5, -2), -4); P.look(pitch=22); e1 = snap(q, .55, .30, .05); e2 = ez(q, 1.15, 2.4); tr = .8 * math.sin(t * 40) * ez(q, 1.6, 2.6)
    stand_alder(A, t, 8 - 7 * e2, 0, (2 - 21 * e2 + tr * .6, 3 - 4 * e2, -9 - 4 * e2)); A.look(jaw=.12 * ez(q, .3, .6) + .38 * ez(q, 1.5, 2.3), pitch=-6 + 27 * e1 + 4 * e2, yaw=3 * sway(t, 1, .8) * (1 - e1), brow=.1 + .9 * e2, worry=.2 + .8 * e2, blink=max(blink(q, .5), -.0)); upd(); strings_up(A); strings_up(P); interior(s, t, lk=1 - .35 * e2)
    s.cam.shoot(lerp((.36, -.96, 1.33), (.22, -.70, 1.33), ez(u, 0, 1)), lerp((-.29, -.13, 1.46), (-.30, -.13, 1.50), e2), (-.29, -.17, 1.50), lens=50, fstop=1.7)
def giant_on(s, t, k, pitch=0, yaw=0, dz=0, top=0):
    g = s.o["giant"]; tree_hide(g, False); g.location = (-.10, .16, 4.55 + dz); g.rotation_euler = (D(2 * sway(t, 1, .22)), D(2 * sway(t, 3, .2)), D(52)); c = s.o["control"]; c.rotation_euler = (D(pitch), D(yaw), 0); upd(); M = c.matrix_world.copy(); s.A.aim_strings(lambda q: M @ Vector(CTRL[q]))
    if "gk" not in s.extra:
        a = light('AREA', (-2.6, -1.6, 5.2), (-.2, .1, 4.5), 1, (.45, .62, 1), 1.4); b = light('AREA', (.9, -1.4, 3.0), (-.2, .1, 4.4), 1, (1, .55, .24), .6); s.extra["gk"] = (a, b)
    a, b = s.extra["gk"]; a.data.energy = (75 + 110 * top) * k + 900 * flash(t); b.data.energy = 42 * k
def gk_off(s): [setattr(l.data, "energy", 0) for l in s.extra.get("gk", ())]
def s09(s, t, u):
    A, P = s.A, s.P; q = t - 27.8; rest_hands(s, "point"); seat_pip(P, t, .3, (-22, 0, 0), -4); P.look(pitch=24); stand_alder(A, t, -2, 0, (-24 + .5 * math.sin(t * 40), 0, -5)); A.look(jaw=.5, pitch=26, brow=1, worry=1); upd(); strings_up(P); interior(s, t, lk=.8)
    giant_on(s, t, .10 + .9 * ez(q, 1.9, 3.0), 3 * sway(t, 5, .4), 3 * sway(t, 2, .35)); e = .93 * ez(q, .35, 2.5) + .07 * u
    s.cam.shoot(lerp((.55, -2.15, 1.00), (.62, -2.55, .92), e), lerp((-.38, -.08, 1.50), (-.20, .05, 3.42), e), lerp((-.4, -.1, 1.5), (-.25, .1, 3.9), e), lens=lerp((40,), (26,), e)[0], fstop=lerp((1.3,), (1.0,), e)[0])
def s10(s, t, u):
    A, P = s.A, s.P; rest_hands(s, "relax"); y = snap(t, YANK, .30, .16); y2 = snap(t, YANK + .55, .28, .16); show_hand(A, "R", "open") if "haR_open" in A.j else None; show_hand(A, "L", "open")
    seat_pip(P, t, .3, (-22, 0, 0), -4); P.look(pitch=24); stand_alder(A, t, -2 - 3 * y, 0, (-24 + 10 * y, 6 * y, -5 + 14 * y)); A.look(jaw=.5 + .4 * y, pitch=20, brow=1, worry=1); A.place(AX, AY, .80 + .035 * y + .02 * y2, ARZ, ry=-5 * y + 6 * y2)
    A.set("uaR", rx=-10 - 22 * y, ry=13 + 117 * y); A.set("faR", rx=-26 - 18 * y); A.set("uaL", rx=-10 - 22 * y2, ry=-13 - 108 * y2); A.set("faL", rx=-26 - 22 * y2); upd(); strings_up(P); on = 1 - ez(t, LAMP_OUT, LAMP_OUT + .14); interior(s, t, lk=on * (1 + .5 * (LAMP_OUT - .25 < t < LAMP_OUT) * math.sin(t * 60))); giant_on(s, t, .75 * (.25 + .75 * on), -13 * y + 5 * y2, 11 * y - 20 * y2, .05 * y, 1)
    for n in ("key", "fill", "shelf"): s.E(n, .12 + .88 * on)
    for n in ("moon", "rim"): s.E(n, .35 + .65 * on)
    s.cam.shoot(lerp((1.18, -1.62, 5.05), (1.12, -1.55, 5.30), u), (-.24, .02, 1.95), (-.42, 0, 1.6), lens=34, fstop=.55, roll=-4)
FN = {k: globals()[k] for k in SHOTS}

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("shot"); ap.add_argument("--pct", type=int, default=100); ap.add_argument("--samples", type=int, default=24); ap.add_argument("--frames"); ap.add_argument("--every", type=int, default=1); ap.add_argument("--out", default=f"{ROOT}/build/frames"); ap.add_argument("--wide", action="store_true"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); st = None
    for n in (SHOTS if a.shot == "all" else a.shot.split(",")):
        which, t0, t1 = SHOTS[n]
        if st is None or st.which != which: st = Stage(which)
        sc = bpy.context.scene; sc.render.resolution_percentage = a.pct; sc.render.resolution_x, sc.render.resolution_y = (1920, 1080) if a.wide else (1080, 1920); sc.cycles.samples = a.samples; sc.cycles.use_light_tree = False; f0, f1 = round(t0 * POSE_FPS), round(t1 * POSE_FPS); fr = [f0 + int(x) for x in a.frames.split(",")] if a.frames else range(f0, f1, a.every)
        for l, e in st.base.items(): st.o[l].data.energy = e
        if st.P: gk_off(st)
        for f in fr:
            if f >= f1: continue
            p = f"{a.out}/f{f:04d}.png"
            if os.path.exists(p) and not a.frames and a.every == 1: continue
            t = f / POSE_FPS; FN[n](st, t, (f - f0) / max(1, f1 - f0 - 1)); sc.cycles.seed = 3; sc.render.filepath = p; c = time.time(); bpy.ops.render.render(write_still=True); print("FRAME", n, f, round(time.time() - c, 1), flush=True)
