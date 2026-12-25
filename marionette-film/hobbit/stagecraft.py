"""Stage manager: loads sets and cast, lights, poses, strings, crowds, fire."""
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "src")]; ROOT = os.path.join(HERE, "..")
from beasts import *; from stage import Cam, light, world, aim
from sets import update_dust, dust, CTRL
from materials import set_glow, shift_mist, ghost, glow
POSE_FPS = 15; TL = json.load(open(f"{HERE}/timeline.json")); LINES = {l["id"]: l for l in TL["lines"]}; END = TL["end"]
nrm = lambda w: w.lower().strip(".,’'")
def at(line, phrase=None):
    """time a phrase is spoken"""
    W = LINES[line]["words"]
    if not phrase: return LINES[line]["start"]
    P = [nrm(x) for x in phrase.split()]
    for i in range(len(W)):
        if [nrm(x[0]) for x in W[i:i + len(P)]] == P: return W[i][1]
    raise KeyError((line, phrase, [w[0] for w in W]))
def K(t, *keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, u), (b, v) in zip(keys[:-1], keys[1:]):
        if t <= b: x = (t - a) / (b - a); x = x * x * (3 - 2 * x); return u + (v - u) * x
    return keys[-1][1]
def lerp(a, b, x): return tuple(p + (q - p) * x for p, q in zip(a, b))
def ez(t, a, b): return K(t, (a, 0.), (b, 1.))
def snap(t, a, d=.35, over=.18):
    x = (t - a) / d
    if x <= 0: return 0.
    if x < 1: return (1 + over) * (1 - (1 - x) ** 3)
    return 1 + over * math.exp(-(x - 1) * 3.2) * math.cos((x - 1) * 5.5)
def sway(t, s, f=.5): return math.sin(t * f * 6.283 + s * 2.4) * .6 + math.sin(t * f * 11.1 + s * 5.1) * .4
def blink(t, *ts): return max([0.] + [max(0., 1 - abs(t - b) / .11) for b in ts])
def flick(t, s=0): r = np.random.default_rng(int(t * POSE_FPS) + 5 + s * 991); return 1 + .10 * sway(t, 1 + s, 1.7) + r.uniform(-.08, .08)
upd = lambda: bpy.context.view_layer.update()
GROUP = {"bilbo": "a", "frodo": "a", "gollum": "a", "gandalf": "b", "bard": "b", "king": "c", "elf": "c", "elf2": "c", **{h[0]: "d" for h in HOODS}, "goblin": "e", "goblin1": "e", "goblin2": "e", "troll0": "e", "troll1": "e", "troll2": "e", "smaug": "f", "eagle": "f", "spider": "f", "wolf": "f", "wolf2": "f", "bear": "f", "thrush": "f"}
KIND = {**{h[0]: "dwarf" for h in HOODS}, "frodo": "bilbo", "elf2": "elf", "goblin1": "goblin", "goblin2": "goblin", "troll0": "troll", "troll1": "troll", "troll2": "troll", "wolf2": "wolf"}
WARM, COOL, FIREC = (1, .70, .42), (.42, .60, 1), (1, .42, .11)

class Stage:
    def __init__(s): s.set = None
    def open(s, which):
        if s.set == which: return
        bpy.ops.wm.open_mainfile(filepath=f"{ROOT}/build/set/{which}.blend"); import addon_utils; addon_utils.enable("cycles"); s.set = which; s.o = bpy.data.objects; s.tallsky(); s.firecol(); s.cast = {}; s.cam = Cam(); s.dp = dust(None); s.setobj = {o.name: o.hide_render for o in s.o}; s.nclone = 0; s.mats = {}; s.base = {o.name: (tuple(o.location), tuple(o.scale), tuple(o.rotation_euler)) for o in s.o}
    def firecol(s):
        for n, c, e in (("FireA", (1, .42, .015), 2.6), ("FireB", (1, .19, .004), 1.9)):
            m = bpy.data.materials.get(n)
            if m:
                for k in m.node_tree.nodes:
                    if k.type == 'EMISSION': k.inputs["Color"].default_value = (*c, 1); k.inputs["Strength"].default_value = e
    def tallsky(s, k=2.3):
        s.skyk = k; o = s.o.get("sky")
        if o:
            z0 = min(v.co.z for v in o.data.vertices)
            for v in o.data.vertices: v.co.z = z0 + (v.co.z - z0) * k; v.co.x *= 1.35
            o.data.update()
    def need(s, names):
        for src in names:
            if src in s.cast: continue
            pre = src + "."
            with bpy.data.libraries.load(f"{ROOT}/build/cast/{GROUP[src]}.blend") as (a, b): b.objects = [n for n in a.objects if n.startswith(pre)]
            for o in b.objects: bpy.context.scene.collection.objects.link(o)
            s.wrap(src, KIND.get(src, src))
    def wrap(s, name, kind):
        p = KIN[kind](name) if kind in KIN else Fig(kind, None, name); p.gz = None; s.cast[name] = p
        for o in bpy.data.objects:
            if o.name.startswith(name + "."): o.hide_render = True
        return p
    def more(s, src, n):
        """n extra clones of a cast member (linked meshes)"""
        r = []
        for i in range(n):
            nm = f"{src}~{i}"
            if nm not in s.cast: s.need([src]); clone(src, nm); s.wrap(nm, KIND.get(src, src))
            r.append(nm)
        return r
    # ---- start of a shot
    def begin(s):
        for p in s.cast.values(): s.vis(p, False)
        for p in s.cast.values():
            for o in p.j.values():
                if o.type == 'MESH' and o.material_slots and o.material_slots[0].link == 'OBJECT': o.material_slots[0].link = 'DATA'
        for o in list(s.o):
            if o.name.startswith("LX") or o.name.startswith("TMP"): bpy.data.objects.remove(o)
        for n, h in s.setobj.items():
            if n in s.o: s.o[n].hide_render = h; s.o[n].location, s.o[n].scale = s.base[n][0], s.base[n][1]; s.o[n].rotation_euler = s.base[n][2]
        for o in s.o:
            if o.type == 'LIGHT': o.data.energy = 0
        if "dust" in s.o: s.o["dust"].hide_render = True
        s.on = []; s.dustk = 1.0; s.stz = 7.0
    def vis(s, p, v):
        for k, o in p.j.items(): o.hide_render = (not v) or bool(o.get("off"))
        for k, o in getattr(p, "strings", []): o.hide_render = not v
    def show(s, *names, hands=("relax", "relax")):
        s.need([n.split("~")[0] for n in names]); r = []
        for n in names:
            p = s.cast[n]; s.vis(p, True); s.on.append(p); p.gz = None
            if isinstance(p, Fig):
                for o in p.j.values():
                    if o.type == 'MESH' and o.material_slots: 
                        if o.material_slots[0].link == 'OBJECT': o.material_slots[0].link = 'DATA'
                s.hands(p, *hands)
                for k in ("sword", "bow", "arrow", "club", "staff", "crown"):
                    if k in p.j: p.j[k].hide_render = bool(p.j[k].get("off"))
                    if k in ("sword", "club") and k in p.j and hands[0] != "grip": p.j[k].hide_render = True
            r.append(p)
        return r if len(r) > 1 else r[0]
    def hands(s, p, r=None, l=None):
        for sd, k in (("R", r), ("L", l)):
            if k is None: continue
            ks = [n for n in p.j if n.startswith(f"ha{sd}_")]; k = k if f"ha{sd}_{k}" in ks else "relax"
            for n in ks: p.j[n].hide_render = not n.endswith(k)
    def hide(s, *pre, v=True):
        for o in s.o:
            if o.name.startswith(pre): o.hide_render = v
    def tree(s, name, v):
        o = s.o[name]; o.hide_render = not v
        for c in o.children_recursive: c.hide_render = not v
    # ---- light and air
    def lit(s, kind, loc, tgt, e, col=WARM, size=.5, sy=None, spot=60, blend=.6): l = light(kind, loc, tgt, e, col, size, sy, spot, blend); l.name = "LX"; l["e"] = e; return l
    def rig(s, c, r=2.0, key=80, kc=WARM, rim=90, rc=COOL, fill=10, fc=(.8, .85, 1), side=-1, size=.8):
        c = Vector(c); q = (r / 2) ** 2; return [s.lit('AREA', c + Vector((side * 1.2, -1.5, 1.3)) * r * .7, c, key * q, kc, size * r * .5), s.lit('AREA', c + Vector((-side * 1.2, 1.4, 1.2)) * r * .7, c, rim * q, rc, size * r * .45), s.lit('AREA', c + Vector((-side * 1.2, -1.6, .1)) * r * .8, c, fill * q, fc, size * r)]
    def E(s, l, k): l.data.energy = l["e"] * k
    def sun(s, d, e, col=(1, .90, .74), ang=2.0): l = light('SUN', (0, 0, 30), (d[0], d[1], 30 + d[2]), e, col, 0); l.data.angle = math.radians(ang); l.name = "LX"; l["e"] = e; return l
    def sky(s, lo, mid, hi, st=1.0, m=.45):
        t = bpy.data.materials["Sky2"].node_tree; r = t.nodes["ramp"].color_ramp
        for e, c in zip(r.elements, (lo, mid, hi)): e.color = (*c, 1)
        r.elements[1].position = m / s.skyk; r.elements[2].position = 1 / s.skyk; set_glow(bpy.data.materials["Sky2"], st)
    def world(s, c, k): world(c, k)
    def lamp(s, name, loc, k=1.0, f=1.0, on=True):
        s.tree(name, on); s.o[name].location = loc; l = s.o[name + ".light"]; l.data.energy = 30 * k * f
    def fires(s, name, t, k=1.0):
        e = s.o[name]
        for i, c in enumerate(e.children): z = .72 + .38 * abs(sway(t + i * .37, i, 1.6)); c.scale = (k, k, k * z); c.rotation_euler = (.16 * sway(t, i, 1.4), .16 * sway(t, i + 3, 1.3), i * 1.3 + t * .5)
    def dust(s, t, c=(0, 0, 1), k=1.0): s.o["dust"].hide_render = False; s.o["dust"].location = c; s.o["dust"].scale = (k,) * 3; update_dust(s.o["dust"], t, s.dp)
    def flow(s, mat, x, y, z=0): m = bpy.data.materials[mat]; m.node_tree.nodes[m["_map"]].inputs["Location"].default_value = (x, y, z)
    def mat(s, k, fn):
        if k not in s.mats: s.mats[k] = fn()
        return s.mats[k]
    def flames(s, n=70, seed=1):
        """dragon fire: silk tongues thrown along a direction"""
        A = [s.mat("fA", lambda: ghost("BrA", (1, .50, .02), .85, 3.6)), s.mat("fB", lambda: ghost("BrB", (1, .27, .005), .80, 2.4)), s.mat("fC", lambda: ghost("BrC", (.85, .10, .003), .62, 1.3))]; r = np.random.default_rng(seed); v, f = lathe([(0, -.5), (.16, -.30), (.24, 0), (.17, .30), (0, .62)], 10); O = []
        for i in range(n): o = make_mesh("TMPfl", v, f, A[min(2, i * 3 // n)]); o.visible_shadow = False; O.append(o)
        P = r.uniform(0, 1, n); J = r.normal(0, 1, (n, 3)); S_ = r.uniform(.7, 1.3, n)
        def upd_(t, org, d, L_=5.0, k=1.0, on=1.0, spread=.30, sp=1.9, drop=0.0):
            org, d = Vector(org), Vector(d).normalized(); q = Vector((0, 0, 1)).rotation_difference(d)
            for i, o in enumerate(O):
                band = min(2, i * 3 // n); a = (P[i] + t * sp * S_[i]) % 1; a = a * (.62, .85, 1.0)[band]; o.location = org + d * a * L_ + Vector(J[i]) * spread * a * L_ * .42 + Vector((0, 0, -drop * a * a * L_)); z = (.09 + a * 1.12) * k * on * (1 - .55 * a) * S_[i]; o.scale = (z, z, z * 1.7); o.rotation_quaternion = q; o.rotation_mode = 'QUATERNION'; o.hide_render = on < .03
        return upd_
    # ---- poses
    def stand(s, p, q, x, y, z, rz, sd=1, lean=3, tw=0, head=(0, 0, 0), alive=1.0):
        p.neutral(); p.gz = z; p.place(x, y, z + p.S["root"], rz, rx=1.0 * sway(q, sd, .28) * alive, ry=1.0 * sway(q, sd + 1, .33) * alive)
        for g, k in ((-1, "R"), (1, "L")): p.set("th" + k, rx=-6 - g * 3, ry=-g * 3); p.set("sn" + k, rx=11); p.set("ft" + k, rx=-5 + g * 3); p.set("ua" + k, rx=-7 + 3 * sway(q, sd + g + 3, .4) * alive, ry=-g * 13); p.set("fa" + k, rx=-26 + 4 * sway(q, sd + g + 5, .45) * alive)
        p.set("torso", rx=lean + 1.4 * sway(q, sd + 4, .35) * alive, rz=tw + 1.6 * sway(q, sd + 5, .3) * alive); p.set("head", rx=head[0] + 1.2 * sway(q, sd + 7, .5) * alive, ry=head[1] + 1.5 * sway(q, sd + 8, .37) * alive, rz=head[2]); p.set("robe", rx=1.5 * sway(q, sd, .3)); p.set("cloak", rx=2 * sway(q, sd + 2, .4))
        p.look(blink=blink((q + sd * .7) % 3.1, 1.1, 2.7) * alive)
    def walk(s, p, q, x, y, z, rz, d, sd=0, amp=1.0, lean=7, run=0, head=(0, 0, 0)):
        S = p.S; A = 21 + 14 * run; L_ = (S["thigh"] + S["shin"]) * p.j["root"].scale.x; st = 2 * L_ * math.sin(D(A)) * 1.05; ph = d / st * pi + sd; p.neutral(); p.gz = z
        p.place(x, y, z + S["root"], rz, ry=3 * math.sin(ph) * amp, rx=3 + 4 * run)
        for g, k in ((-1, "R"), (1, "L")):
            a = ph + (0 if g > 0 else pi); h = -A * math.sin(a) * amp - 5 - 5 * run; kn = 9 + (30 + 34 * run) * max(0, math.cos(a + .35)) ** 1.4 * amp; p.set("th" + k, rx=h, ry=-g * 3); p.set("sn" + k, rx=kn); p.set("ft" + k, rx=-(h + kn) * .75 + 2); p.set("ua" + k, rx=(26 + 22 * run) * math.sin(a) * amp - 4, ry=-g * 12); p.set("fa" + k, rx=-24 - 46 * run - 9 * math.sin(a) * amp)
        p.set("torso", rx=lean + 9 * run + 2 * math.cos(2 * ph) * amp, rz=6 * math.sin(ph) * amp); p.set("head", rx=head[0] + 3 * math.cos(2 * ph + .6) * amp - 4 * run, ry=head[1] + 4 * math.sin(ph + .8) * amp, rz=head[2] - 4 * math.sin(ph) * amp); p.set("robe", rx=4 * math.sin(2 * ph) * amp - 3 * run, ry=3 * math.sin(ph) * amp); p.set("cloak", rx=8 * run + 5 + 4 * math.sin(2 * ph)); p.look(blink=blink((q + sd) % 3.3, 1.3))
    def kneel(s, p, q, x, y, z, rz, lean=20, sd=1, head=(0, 0, 0), drop=None):
        s.stand(p, q, x, y, z, rz, sd, lean, 0, head); p.gz = None; S = p.S; p.place(x, y, z + (drop if drop is not None else S["thigh"] * .92), rz)
        for g, k in ((-1, "R"), (1, "L")): p.set("th" + k, rx=-22, ry=-g * 8); p.set("sn" + k, rx=112); p.set("ft" + k, rx=30)
    def sit(s, p, q, x, y, z, rz, lean=0, sd=1, head=(0, 0, 0)):
        s.stand(p, q, x, y, z, rz, sd, lean, 0, head); p.gz = None; p.place(x, y, z, rz)
        for g, k in ((-1, "R"), (1, "L")): p.set("th" + k, rx=-84, ry=-g * 7); p.set("sn" + k, rx=74 + 4 * sway(q, g, .4)); p.set("ft" + k, rx=8)
    def settle(s):
        upd(); ch = 0
        for p in s.on:
            if getattr(p, "gz", None) is None or "ftR" not in p.j: continue
            k = p.j["root"].scale.z; h = p.S["foot"]; lo = min((p.j["ft" + f].matrix_world @ Vector((0, y, -h))).z for f in "RL" for y in (-.11 * p.S["k"], .04 * p.S["k"])); p.j["root"].location.z += p.gz - lo + .002; p.gz = None; ch = 1
        if ch: upd()
    def reach(s, p, side, pos, pole=(0, .3, -1), thumb=None, fwd=None): s.settle(); p.arm_ik(side, pos, pole); (p.hand_world(side, thumb, fwd) if thumb else None)
    def grip(s, p, side, pos, thumb, fwd, pole=(0, .3, -1)):
        """hold: put palm centre at pos with fist axis = thumb"""
        s.settle(); k = p.S["k"]; th = Vector(thumb).normalized(); y = -th; z = -Vector(fwd); z = (z - y * z.dot(y)).normalized(); x = y.cross(z); M = Matrix((x, y, z)).transposed(); loc = Vector(((.030 if side == "R" else -.030) * k, 0, -.092 * k)); p.arm_ik(side, Vector(pos) - M @ loc, pole); p.hand_world(side, th, fwd)
    def finish(s, z=None):
        s.settle(); upd(); z = z or s.stz
        for p in s.on:
            if not getattr(p, "strings", None): continue
            m = p.j["root"].matrix_world; r = m.translation; f = m.to_3x3() @ Vector((0, -1, 0)); a = math.atan2(f.x, -f.y); c, n = math.cos(a), math.sin(a); k = .55 * m.to_scale().x
            def tg(q): x, y, _ = CTRL[q]; x *= k; y *= -k * .6; return (r.x + x * c - y * n, r.y + x * n + y * c, r.z + z)
            p.aim_strings(tg)
    def gz(s, x, y, o="floor"):
        ob = s.o[o]; h, l, *_ = ob.ray_cast((x - ob.location.x, y - ob.location.y, 40), (0, 0, -1)); return l.z + ob.location.z if h else 0
    def ghostly(s, p, a=.10):
        m = s.mat("inv", lambda: _inv())
        for k, o in p.j.items():
            if o.type == 'MESH' and o.material_slots: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    # ---- crowds: a posed puppet fused into one mesh, then instanced
    def fuse(s, p, name):
        if name in s.o: return s.o[name]
        s.settle(); upd(); C = []
        for k, o in p.j.items():
            if o.type != 'MESH' or o.hide_render: continue
            c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); c.parent = None; c.matrix_world = o.matrix_world.copy(); C.append(c)
        upd(); act = C[0]
        with bpy.context.temp_override(active_object=act, object=act, selected_objects=C, selected_editable_objects=C): bpy.ops.object.join()
        act.name = name; mw = act.matrix_world.copy(); act.data.transform(mw); act.matrix_world = Matrix.Identity(4); act.hide_render = True; act.rotation_mode = 'XYZ'; s.setobj[name] = True; s.base[name] = ((0, 0, 0), (1, 1, 1), (0, 0, 0)); return act
    def inst(s, src, loc, rz=0, k=1.0): c = src.copy(); c.name = "TMPi"; bpy.context.scene.collection.objects.link(c); c.hide_render = False; c.location = loc; c.rotation_euler = (0, 0, D(rz)); c.scale = (k,) * 3; return c
def _inv():
    g = NT("Invisible"); f = g.n("ShaderNodeLayerWeight", {0: .22}).outputs[1]; m = g.n("ShaderNodeMixShader", {0: g.math('MULTIPLY', g.math('POWER', f, 1.6), .62)}); g.t.links.new(g.n("ShaderNodeBsdfTransparent").outputs[0], m.inputs[1]); g.t.links.new(g.n("ShaderNodeEmission", {"Color": (.55, .78, 1, 1), "Strength": .8}).outputs[0], m.inputs[2]); return g.surf(m.outputs[0])
