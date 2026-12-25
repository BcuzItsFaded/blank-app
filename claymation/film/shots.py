"""ONE BISCUIT: every shot, posed on twelves.

Each shot is a function of local time t (already snapped to 1/12 s) that puts
the puppets, props, lights and camera in place for one exposure.
"""
import json
import os

import numpy as np

from clay import cast, sets, studio as T
from clay.sculpt import V, apply, capsule, ellipsoid, euler, move, rot, scale

FPS = 12
#        id   set    start  length  [(line, local start)]
SHOTS = [
    ("s01", "night", 6.0, [("n1", 0.7)]),
    ("s02", "shop", 4.75, [("o1", 3.05)]),
    ("s03", "shop", 4.0, []),
    ("s04", "shop", 4.5, []),
    ("s05", "shop", 1.75, [("o2", 0.42)]),
    ("s06", "shop", 4.0, [("p1", 1.67)]),
    ("s07", "shop", 4.25, [("o3", 0.67)]),
    ("s08", "shop", 5.0, []),
    ("s09", "shop", 4.25, [("o4", 2.25)]),
    ("s10", "dawn", 6.5, [("n2", 0.75)]),
]
PLATE = (0.05, 0.50, 0.905)
_VIS = None


def visemes():
    global _VIS
    if _VIS is None:
        with open(os.environ.get("VISEMES", os.path.join(os.path.dirname(__file__), "visemes.json"))) as f:
            _VIS = json.load(f)
    return _VIS


# ----------------------------------------------------------------- acting aids
def ease(u):
    return u * u * (3 - 2 * u)


def K(t, *keys, snap=False):
    """Keyframes: K(t, (time, value), ...). `snap` eases out hard, for pops."""
    if t <= keys[0][0]:
        return keys[0][1]
    for (a, x), (b, y) in zip(keys, keys[1:]):
        if t <= b:
            u = (t - a) / (b - a)
            u = 1 - (1 - u) ** 3 if snap else ease(u)
            if np.ndim(x):
                return tuple(np.asarray(x) + (np.asarray(y) - np.asarray(x)) * u)
            return x + (y - x) * u
    return keys[-1][1]


def jit(i, ch, amp):
    """Small, repeatable hand error for exposure i on channel ch."""
    return float(np.random.default_rng([i, sum(map(ord, ch)) * 7 + len(ch)]).normal()) * amp


def boil(i, who):
    r = np.random.default_rng([i, sum(map(ord, who))])
    return tuple(r.normal(size=3) * 0.0045)


def blink(t, *times):
    for b in times:
        d = t - b
        if -0.01 <= d < 0.075:
            return 0.6
        if 0.075 <= d < 0.16:
            return 1.0
        if 0.16 <= d < 0.24:
            return 0.45
    return 0.0


def talk(line, t, start, idle="rest"):
    """Mouth shape and loudness for a line at shot time t."""
    L = visemes()[line]
    u = t - start + 0.03  # lead the sound by a hair, as animators do
    if u < 0 or u > L["dur"]:
        return idle, 0.0
    m = idle
    for k, (a, v) in enumerate(L["keys"]):
        nxt = L["keys"][k + 1][0] if k + 1 < len(L["keys"]) else L["dur"]
        # Lip closures are short but the eye needs them: hold them for a pose.
        if a <= u < nxt or (v in ("mbp", "fv") and abs(u - a) < 0.05):
            m = v
            if v in ("mbp", "fv"):
                break
    e = L["env"][min(len(L["env"]) - 1, int(u * 60))]
    if e < 0.10 and m not in ("mbp", "fv"):
        m = idle if u > L["dur"] - 0.12 else "mbp"
    return m, e


def walk(dist, stride=0.46, lift=0.085):
    """Foot placement for distance travelled; planted feet do not slide."""
    out = []
    for ph in (0.0, 0.5):
        u = (dist / stride + ph) % 1.0
        half = stride * 0.31
        if u < 0.62:
            out.append((-half + 2 * half * u / 0.62, 0.0, 0.0))
        else:
            w = (u - 0.62) / 0.38
            out.append((half - 2 * half * ease(w), lift * np.sin(np.pi * w), -24 * np.cos(np.pi * w)))
    c = (dist / stride) % 1.0
    return dict(fl=(0.19, *out[0]), fr=(-0.19, *out[1]), bob=0.028 * abs(np.sin(2 * np.pi * c)), side=4.5 * np.sin(2 * np.pi * c + 0.5), phase=c)


def otto(i, **p):
    q = dict(p)
    for k, a in (("hyaw", 0.5), ("hpitch", 0.4), ("hroll", 0.5), ("lean", 0.25), ("side", 0.25)):
        q[k] = q.get(k, 0) + jit(i, "o" + k, a)
    for h in ("hl", "hr"):
        if q.get(h) is not None:
            q[h] = tuple(np.asarray(q[h]) + [jit(i, h + c, 0.0028) for c in "xyz"])
    q.setdefault("breath", np.sin(i / FPS * 2.4))
    q["boil"] = boil(i, "otto")
    return cast.otto(q)


def pip(i, **p):
    q = dict(p)
    for k, a in (("lean", 0.6), ("side", 0.6)):
        q[k] = q.get(k, 0) + jit(i, "p" + k, a)
    for h in ("hl", "hr"):
        if q.get(h) is not None:
            q[h] = tuple(np.asarray(q[h]) + [jit(i, h + c, 0.002) for c in "xyz"])
    q.setdefault("breath", np.sin(i / FPS * 3.6))
    q["boil"] = boil(i, "pip")
    return cast.pip(q)


def local(who_x, who_y, who_z, yaw, p):
    """World point to a character's own space."""
    return tuple(apply(np.linalg.inv(move(who_x, who_y, who_z) @ rot("z", yaw)), V(*p)))


def hang(hand, i, t, swing=5.0, s=1.12):
    """A lantern hangs plumb from the fist, with a little swing."""
    q = apply(hand, V(0, -0.03 * s, -0.115 * s))
    return move(*q) @ rot("y", swing * np.sin(t * 5.2)) @ rot("x", swing * 0.6 * np.sin(t * 4.1 + 1))


def cam(i, loc, tgt, fov, focus, fstop=5.0, roll=0.0, shake=0.0):
    a = 0.0012 + shake
    loc = [v + jit(i, "cl" + c, a) for v, c in zip(loc, "xyz")]
    tgt = [v + jit(i, "ct" + c, a * 1.3) for v, c in zip(tgt, "xyz")]
    T.camera(loc, tgt, fov, roll + jit(i, "cr", shake * 14), focus, fstop)


def flick(i, a=0.03):
    return 1 + jit(i, "fl", a)


def shop_light(i, t0, moon=1.0, warm=1.0):
    t = t0
    T.light("moon", "AREA", (1.7, 5.4, 4.8), 520 * moon, (.45, .62, 1), 1.2, (0.0, 0.3, 0.8))
    T.light("fill", "AREA", (-1.4, -2.3, 3.2), 58 * warm * flick(i, 0.012), (1.0, .70, .50), 2.0, (0, 0.9, 1.1))
    T.light("ceil", "AREA", (0.2, 1.2, 4.25), 26 * warm, (1.0, .66, .42), 1.6, (0, 1.2, 0))
    T.light("kick", "AREA", (2.3, 0.2, 2.6), 24, (.50, .66, 1.0), 0.9, (0, 1.2, 1.3))
    sets.ovenlight(1.25 * flick(i, 0.10))
    sets.pendulum(13 * np.sin(t * np.pi))


# --------------------------------------------------------------------- shots
def s01(t, i):
    """Crane down from the moon to the sleeping bakery."""
    u = ease(min(1, t / 5.6))
    sets.sign(7 * np.sin(t * 2.1))
    sets.smoke(t + 3)
    sets.sky(t)
    b = np.sin(t * 1.5)
    cast.mum(dict(x=0.4, y=6.3, z=-0.1, lid=1.0, squash=1 + 0.012 * b, boil=boil(i, "mum")))
    T.light("moon", "SUN", (0, 0, 9), 1.15, (.5, .66, 1), 0.09, (3.2, 5.5, 0))
    T.light("moonfront", "AREA", (-5, -7, 7), 420, (.42, .56, 1), 3.0, (0, 1, 1.5))
    T.light("ex.winlight", "AREA", (-0.72, -0.05, 1.12), 16 * flick(i, 0.05), (1, 0.62, 0.28), 0.5, (-0.72, -3, 0.2))
    cam(i, K(u, (0, (-1.5, -10.6, 3.2)), (1, (0.35, -6.9, 1.55))), K(u, (0, (-1.0, 3.5, 7.0)), (0.55, (0, 2.2, 3.5)), (1, (0.05, 1.2, 1.95))), K(u, (0, 46), (1, 42)), (0, 0.3, 1.5), 5)


def s02(t, i):
    """Otto marches in with lantern and bait."""
    shop_light(i, t)
    sets.sky(t, y=8.0)
    d = K(t, (0.0, 0.0), (1.85, 2.15))
    x = -2.45 + d
    W = walk(d)
    going = t < 1.85
    yaw = K(t, (1.6, 80), (2.15, 4), snap=True)
    m, e = talk("o1", t, 3.05)
    lean = K(t, (1.7, 7), (2.2, 0), (2.9, 4), (3.2, 13), (4.2, 13)) + 2 * e
    y = 1.46
    put = K(t, (2.15, 0), (2.75, 1))
    carry = (0.34, -0.50, 0.86)
    down = local(x, y, 0, yaw, (PLATE[0] + 0.20, PLATE[1] + 0.12, PLATE[2] + 0.08))
    hl = tuple(np.asarray(carry) * (1 - put) + np.asarray(down) * put) if t < 2.95 else K(t, (2.95, down), (3.35, (0.36, -0.44, 0.99)))
    hr = K(t, (1.8, (-0.44, -0.44, 1.02)), (2.4, (-0.50, -0.46, 1.10)), (2.95, (-0.52, -0.46, 1.10)), (3.25, (-0.60, -0.46, 1.16)))
    walking = dict(fl=W["fl"], fr=W["fr"], bob=W["bob"], side=W["side"]) if going else dict(bob=K(t, (1.85, 0.0), (2.0, -0.03), (2.2, 0)))
    r = otto(i, x=x, y=y, yaw=yaw, lean=lean, hl=hl, hr=hr, curl_l=0.12, curl_r=0.95, hyaw=K(t, (0.9, 0), (1.3, -38), (1.8, 0), (2.4, 0), (2.8, -20), (3.05, 0)),
             hpitch=K(t, (2.2, 0), (2.6, 14), (2.95, 2)), look=K(t, (0.9, (0, 0)), (1.2, (-22, 0)), (1.8, (0, 0)), (2.3, (0, 16)), (2.9, (0, 0)), (3.9, (0, 0)), (4.1, (22, 4))),
             lid=max(K(t, (2.8, 0.14), (3.05, 0.42)), blink(t, 1.55, 2.86, 4.3)), brow=K(t, (2.8, 0.2), (3.05, -0.5)), brow_tilt=K(t, (0, 0.2), (2.8, 0.2), (3.05, 0.95)), mouth=m, smile=-0.2, stache=e,
             squash=K(t, (1.8, 1), (1.95, 0.95), (2.15, 1.02), (2.3, 1)), **walking)
    sets.lantern("lan", hang(r["hands"]["r"], i, t, 9 if going else 3), 40 * flick(i))
    if t < 2.72:
        c = apply(r["hands"]["l"], V(0, -0.055, -0.10))
        w = put
        c = c * (1 - w) + V(*PLATE) * w + V(0, 0, 0.05) * (1 - w)
        pm = move(*c) @ euler(2 * np.sin(t * 7), 3 * np.sin(t * 6), 20 * (1 - w))
    else:
        pm = move(*PLATE)
    sets.plate("plate", pm, boil=boil(i, "plate"))
    cx = K(t, (0, -1.25), (2.0, 0.0))
    push = K(t, (2.5, 0), (4.5, 1))
    cam(i, (cx * 0.75 - 0.05, -2.35 + 1.0 * push, 1.72), (cx, 1.4, 1.78 - 0.16 * push), 58 - 8 * push, (x, 1.2, 1.5), 7)


def _hide_pose(t, i, z, look, lid, extra=None):
    y = 1.50
    p = dict(x=-0.30, y=y, z=z, hl=(0.49, -0.46, 0.925 - z), hr=(-0.47, -0.46, 0.925 - z), curl_l=0.75, curl_r=0.75, look=look, lid=lid, mouth="mbp", smile=-0.2)
    p.update(extra or {})
    return otto(i, **p)


def s03(t, i):
    """Midnight on the clock, then a hat behind the counter."""
    T.light("clockkey", "SPOT", (-0.6, 0.4, 3.0), 70, (1, .74, .46), 0.3, (-1.72, 2.4, 3.5), 40)
    shop_light(i, t, warm=0.72)
    sets.sky(t + 5, y=8.0)
    sets.plate("plate", move(*PLATE), boil=boil(i, "plate"))
    sets.lantern("lan", move(-0.72, 0.62, 1.29), 13 * flick(i))
    z = K(t, (2.1, -1.05), (2.55, -0.50), (3.6, -0.48), (3.85, -0.62))
    look = K(t, (2.5, (0, 0)), (2.65, (-30, 6)), (3.0, (-30, 6)), (3.15, (30, 6)), (3.55, (30, 6)), (3.7, (0, 10)))
    _hide_pose(t, i, z, look, max(0.06, blink(t, 2.62, 3.08, 3.62)), dict(brow=K(t, (2.4, 0.2), (2.7, 0.9)), brow_tilt=0.2, hyaw=K(t, (2.6, 0), (2.75, -9), (3.05, -9), (3.2, 9), (3.6, 9), (3.75, 0)), hat=6 * np.sin(t * 3)))
    pan = K(t, (1.15, 0), (2.15, 1))
    cam(i, K(pan, (0, (-0.75, -0.55, 2.25)), (1, (-0.16, -1.30, 1.55))), K(pan, (0, (-1.72, 2.45, 3.42)), (1, (-0.24, 1.35, 1.26))), K(pan, (0, 34 - 2 * t), (1, 38)), K(pan, (0, (-1.72, 2.4, 3.6)), (1, (-0.4, 1.14, 1.1))), 5.5)


HELD = 3  # the biscuit at the front of the pile


def s04(t, i):
    """The hand. The biscuit. The eyes."""
    shop_light(i, t, warm=0.72)
    sets.sky(t + 9, y=8.0)
    sets.lantern("lan", move(-0.72, 0.62, 1.29), 13 * flick(i))
    bx = (PLATE[0] - 0.06, PLATE[1] - 0.125, PLATE[2] + 0.075)
    grab = 2.75
    path = K(t, (0.20, (0.40, -0.10, 0.70)), (0.60, (0.38, 0.12, 1.05)), (0.85, (0.36, 0.19, 0.965)), (1.25, (0.36, 0.19, 0.965)), (1.45, (0.37, 0.23, 1.05)), (1.62, (0.34, 0.25, 0.965)), (1.80, (0.28, 0.25, 1.05)),
             (1.95, (0.21, 0.26, 0.985)), (2.2, (0.21, 0.26, 0.985)), (2.5, (bx[0] + 0.03, bx[1] - 0.09, bx[2] + 0.10)), (grab, (bx[0] + 0.03, bx[1] - 0.075, bx[2] + 0.045)), (3.0, (bx[0] + 0.03, bx[1] - 0.075, bx[2] + 0.045)),
             (3.3, (0.12, 0.20, 1.20)), (3.75, (0.42, 0.08, 1.16)), (4.05, (0.52, -0.12, 0.62)))
    tap = 14 * max(0, np.sin(t * 19)) if 0.95 < t < 1.25 or 1.98 < t < 2.2 else 0
    px, py, pz, yaw = 0.46, -0.36, 0.06, 176
    r = pip(i, x=px, y=py, z=pz, yaw=yaw, hl=None, hr=local(px, py, pz, yaw, path), hr_rot=(-34 + tap, 0, K(t, (0.8, 0), (2.4, 20))), curl_r=K(t, (0.6, 0.1), (2.5, 0.02), (grab, 0.55)), reach=2.7)
    taken = t >= grab + 0.05
    sets.plate("plate", move(*PLATE), gone=(HELD,) if taken else (), boil=boil(i, "plate"))
    if taken:
        q = apply(r["hands"]["r"], V(0, -0.055, -0.115))
        sets.biscuit("held", move(*q) @ euler(K(t, (2.8, 0), (3.3, 38)), K(t, (2.8, 0), (3.3, -12)), 20), boil=boil(i, "held"))
    z = K(t, (1.3, -1.12), (2.0, -0.50), (3.35, -0.50), (3.6, -0.44))
    _hide_pose(t, i, z, K(t, (1.9, (-10, 6)), (2.3, (4, 14)), (2.9, (0, 14)), (3.4, (8, 10)), (3.9, (18, 14))), max(K(t, (2.0, 0.1), (2.9, 0.1), (3.2, 0.44)), blink(t, 2.3, 3.05)),
               dict(brow=K(t, (2.7, 0.8), (3.2, -0.5)), brow_tilt=K(t, (2.8, 0), (3.25, 1.0)), hpitch=4, hl=None, hr=None))
    rack = K(t, (3.0, 0), (3.45, 1))
    cam(i, K(t, (0, (0.10, -1.30, 1.62)), (4.4, (0.06, -1.10, 1.55))), (0.0, 0.75, 1.12), 38, K(rack, (0, (0.05, 0.40, 1.0)), (1, (-0.40, 1.12, 1.1))), 4.2)


def s05(t, i):
    """Aha!"""
    shop_light(i, t)
    sets.sky(t + 14, y=8.0)
    m, e = talk("o2", t, 0.42)
    z = K(t, (0.08, -0.62), (0.25, -0.70), (0.45, 0.07), (0.62, 0.0), snap=True)
    sq = K(t, (0.08, 1), (0.25, 0.86), (0.42, 1.14), (0.62, 0.96), (0.8, 1.0))
    hr = K(t, (0.2, (-0.35, -0.40, 1.0)), (0.5, (-0.52, -0.52, 1.62)), (0.7, (-0.50, -0.52, 1.56)))
    hl = K(t, (0.2, (0.36, -0.44, 1.35)), (0.5, (0.42, -0.62, 1.05)))
    if "ah" in m or (0.42 < t < 0.95 and m == "eh"):
        m = "gasp"
    r = otto(i, x=-0.20, y=1.46, z=z, squash=sq, hr=hr, hl=hl, curl_r=0.95, curl_l=0.2, mouth=m, smile=0.1, lean=K(t, (0.3, 0), (0.5, 9)), hpitch=K(t, (0.35, 12), (0.5, -4), (1.1, 3), (1.5, 5)), stache=1.4 * e,
             look=K(t, (0.4, (0, 0)), (0.8, (0, 12)), (1.2, (10, 18))), lid=max(K(t, (0.3, 0.3), (0.5, 0.0), (1.1, 0.0)), blink(t, 1.2)), brow=K(t, (0.3, -0.4), (0.5, 0.9), (1.05, 0.9), (1.35, 1.6)), brow_tilt=K(t, (0.4, 0.9), (1.1, 0.7), (1.35, -0.5)), hat=-9 * np.exp(-3 * max(0, t - 0.45)) * np.cos(16 * t))
    sets.lantern("lan", hang(r["hands"]["r"], i, t, 16 * np.exp(-1.2 * t)), K(t, (0.2, 14), (0.55, 58)) * flick(i))
    sets.plate("plate", move(*PLATE), gone=(HELD,), boil=boil(i, "plate"))
    cam(i, K(t, (0.3, (-0.10, -1.45, 1.50)), (0.6, (-0.14, -1.05, 1.55)), (1.7, (-0.15, -0.95, 1.55))), (-0.20, 1.4, 1.60), 43, (-0.2, 1.12, 1.55), 5.5, shake=0.014 * np.exp(-6 * abs(t - 0.5)))


PX, PY, PZ = 0.50, -0.20, 0.48  # Pip on his stool (cheated up in his own close-up)


def s06(t, i):
    """The thief, caught with a full hand."""
    shop_light(i, t, warm=1.15)
    T.light("pipkey", "SPOT", (-0.3, 1.5, 2.3), 75 * flick(i), (1, .72, .42), 0.12, (PX, PY, 1.12), 46)
    T.light("piprim", "AREA", (1.7, -1.6, 2.4), 60, (.45, .62, 1), 0.7, (PX, PY, 1.0))
    m, e = talk("p1", t, 1.67)
    up = 0.20
    sets.stool(move(PX, PY, up))
    face = 172
    hide_ = K(t, (0.85, 0), (1.35, 1))
    hr = K(hide_, (0, (-0.10, -0.36, 0.30)), (1, (-0.20, -0.28, 0.20))) if t < 1.5 else K(t, (1.5, (-0.20, -0.28, 0.20)), (1.85, (-0.13, -0.36, 0.27)), (3.4, (-0.10, -0.37, 0.29)))
    hl = K(t, (1.5, (0.30, -0.14, 0.12)), (1.85, (0.12, -0.35, 0.25)), (3.3, (0.10, -0.36, 0.27)))
    gulp = K(t, (1.3, 0), (1.42, 1), (1.55, 0))
    idle = "mbp"
    r = pip(i, x=PX, y=PY, z=PZ + up, yaw=face + K(t, (2.0, 0), (2.5, -5), (3.2, 4)), mouth="oh" if t < 0.6 else (m if e or t > 1.6 else idle), smile=K(t, (0.6, 0.1), (1.4, -0.2), (2.6, 0.2), (3.1, 0.6)), hl=hl, hr=hr, curl_l=0.4, curl_r=0.5, hr_rot=(0, 0, 0),
            squash=K(t, (0.0, 1.08), (0.25, 0.94), (0.45, 1.0), (1.3, 1.0), (1.45, 0.95), (1.6, 1.0)) + 0.025 * e, lean=K(t, (0, -7), (0.5, -4), (1.6, 0), (2.2, 6), (3.2, 3)), side=K(t, (2.0, 0), (2.5, 5), (3.1, -4)),
            look=K(t, (0.5, (0, -8)), (0.7, (16, 10)), (1.0, (16, 10)), (1.15, (-10, -14)), (1.6, (-10, -14)), (2.6, (-6, -12)), (3.3, (-8, -16))), lid=max(K(t, (0.4, 0), (1.6, 0.12)), blink(t, 0.5, 1.45, 2.72, 3.55)), brow=K(t, (0.4, 1.7), (1.5, 0.8), (2.2, 1.5)), ears=K(t, (0.1, 1.4), (0.3, -0.6), (0.5, 0.3), (1.6, 0.5), (2.0, 1.0), (3.2, 0.2)))
    q = apply(r["hands"]["r"], V(0.0, -0.05, -0.085))
    nose = r["body"] @ move(0, 0, 0)
    fwd = -nose[:3, 1]
    sets.biscuit("held", move(*(q + fwd * 0.03)) @ rot("z", face) @ euler(78, 8, 0), boil=boil(i, "held"), bite=0.0)
    o = otto(i, x=-0.42, y=1.52, yaw=-18, hr=(-0.52, -0.50, 1.35 + 0.02 * np.sin(t * 2)), curl_r=0.95, hl=(0.40, -0.44, 1.02), hyaw=-8 + 6 * K(t, (2.9, 0), (3.4, 1)), hpitch=9, hroll=K(t, (2.8, 0), (3.4, 7)), hat=0)
    sets.lantern("lan", hang(o["hands"]["r"], i, t, 4), 30 * flick(i))
    sets.plate("plate", move(PLATE[0] - 0.12, PLATE[1], PLATE[2]), gone=(HELD,), boil=boil(i, "plate"))
    p = K(t, (0, 0), (3.9, 1))
    cam(i, K(p, (0, (0.34, 2.30, 1.86)), (1, (0.40, 1.80, 1.66))), K(p, (0, (0.30, -0.2, 1.16)), (1, (0.42, -0.2, 1.12))), 44, (PX, 0.0, 1.15), 4.6)


def s07(t, i):
    """Otto softens."""
    shop_light(i, t, warm=1.15)
    sets.sky(t + 20, y=8.0)
    T.light("ottokey", "AREA", (-1.3, -0.5, 2.6), 34, (1, .74, .50), 0.7, (-0.05, 1.3, 1.5))
    m, e = talk("o3", t, 0.67)
    b = 1.72  # "And how big..."
    lean = K(t, (0, 2), (0.5, 0), (1.45, 0), (1.95, 15), (3.9, 15)) + 1.5 * e
    chuckle = 0.02 * np.sin(t * 21) if t > 3.5 else 0
    hands = dict(hl=(0.54, -0.42, 0.955), curl_l=0.3, hr=K(t, (0.2, (-0.56, -0.46, 1.10)), (0.7, (-0.54, -0.46, 0.96)), (1.5, (-0.54, -0.46, 0.96)), (1.95, (-0.66, -0.44, 1.22)), (2.4, (-0.70, -0.38, 1.30)), (3.1, (-0.64, -0.46, 1.16)), (3.6, (-0.56, -0.44, 0.96))), curl_r=K(t, (1.5, 0.5), (1.95, 0.05), (3.3, 0.05), (3.6, 0.3)))
    otto(i, x=-0.10, y=1.47, z=chuckle, yaw=8, lean=lean, mouth=m, smile=K(t, (0.4, -0.2), (1.2, 0.1), (1.9, 0.5), (3.4, 0.7)), stache=e, hyaw=K(t, (0.3, 4), (0.8, 10), (1.8, 10), (2.3, 4), (3.0, 14)), hroll=K(t, (0.4, 0), (0.8, -7), (1.6, -7), (2.0, 6), (2.9, 6), (3.5, -3)), hpitch=K(t, (0, 5), (0.8, -3), (1.9, 0), (3.4, 4)) - 3 * e,
         look=K(t, (0, (10, 8)), (1.5, (12, 10)), (1.7, (-14, -14)), (2.0, (12, 8))), lid=max(K(t, (0, 0.06), (1.4, 0.06), (1.9, 0.14), (3.3, 0.22)), blink(t, 0.35, 1.58, 2.9)), lower=K(t, (1.8, 0), (2.4, 0.5), (3.5, 0.95)), brow=K(t, (0, 0.1), (0.7, 1.3), (1.4, 1.3), (1.7, 0.4), (2.3, 1.1), (3.4, 0.8)), brow_tilt=K(t, (0, 0.4), (0.7, -0.6), (3.4, -0.3)), **hands)
    sets.lantern("lan", move(-0.74, 0.62, 1.29), 24 * flick(i))
    sets.plate("plate", move(PLATE[0] - 0.12, PLATE[1], PLATE[2]), gone=(HELD,), boil=boil(i, "plate"))
    sets.stool(move(PX, PY, 0))
    pip(i, x=PX + 0.06, y=PY, z=PZ - 0.08, yaw=164, hr=(-0.12, -0.36, 0.28), curl_r=0.5, side=K(t, (1.9, 0), (2.4, 6), (3.2, -3)), lean=K(t, (2.8, 0), (3.3, -9)), ears=0.6 * np.sin(t * 2.2))
    p = K(t, (0, 0), (4.2, 1))
    cam(i, K(p, (0, (0.42, -1.55, 1.66)), (1, (0.34, -1.32, 1.62))), (0.08, 1.3, 1.45), 41, (-0.05, 1.05, 1.52), 4.5)


def _mum_at_window(t, i, lid, look, rise):
    cast.giant_eye(lid, look, rise, boil(i, "mum"))
    T.light("eyelight", "AREA", (-0.4, 3.35, 5.0), 120, (1, .86, .62), 0.7, (0.6, 3.6, 2.6))
    T.light("eyeblue", "AREA", (2.7, 3.0, 2.2), 26, (.5, .68, 1), 0.7, (0.6, 3.6, 2.6))


def s08(t, i):
    """How big? Pip points."""
    rise = K(t, (1.35, -4.6), (2.55, 0.0))
    shop_light(i, t, moon=K(t, (1.3, 1), (2.3, 0.12)), warm=K(t, (1.3, 1.1), (2.4, 0.75)))
    sets.sky(t + 25, y=8.0)
    lid = max(K(t, (2.85, 1.0), (3.35, 0.10)), blink(t, 3.75))
    _mum_at_window(t, i, lid, K(t, (3.35, (0, 2)), (3.95, (0, 2)), (4.2, (-10, 15))), rise)
    rum = K(t, (0.95, 0), (1.5, 1), (2.5, 1), (2.9, 0.12))
    wob = lambda c, a: jit(i, "w" + c, a) * rum
    point = K(t, (0.15, 0), (0.55, 1), snap=True)
    sets.stool(move(PX, PY, 0))
    pip(i, x=PX, y=PY, z=PZ + abs(wob("p", 0.012)), yaw=176, reach=1 + 0.35 * point, hr=(-0.30 - 0.20 * point, -0.12, 0.14 + 0.80 * point), curl_r=K(point, (0, 0.4), (1, 0.15)), hl=(0.16, -0.34, 0.24), curl_l=0.5, lean=K(t, (0.2, 0), (0.6, -13)), look=(0, -24), ears=0.4 + 0.9 * np.sin(t * 9) * rum, lid=blink(t, 1.0))
    turn = K(t, (2.65, 0), (3.6, 1))
    o = otto(i, x=-0.42, y=1.42, z=wob("oz", 0.007), yaw=K(turn, (0, 12), (1, 146)), look=K(t, (0.5, (14, 8)), (0.9, (0, -20)), (1.4, (0, -26)), (1.8, (-28, 0)), (2.4, (28, 0)), (2.8, (28, -12))), lid=max(0.06, blink(t, 1.2, 2.2)), brow=K(t, (0.4, 0.6), (1.2, 1.2), (2.0, 1.7)), brow_tilt=K(t, (0.8, -0.2), (1.8, -0.9)),
             hpitch=K(t, (0.5, 2), (1.0, -7), (2.8, -5), (3.6, -15)), hyaw=K(t, (1.4, 0), (1.8, -18), (2.4, 18), (2.9, 28), (3.5, 8)), hl=K(t, (1.2, (0.36, -0.42, 1.0)), (1.6, (0.46, -0.36, 1.05)), (3.2, (0.50, -0.30, 0.9))), hr=K(t, (1.2, (-0.36, -0.42, 1.0)), (1.6, (-0.46, -0.36, 1.05)), (3.2, (-0.50, -0.30, 0.9))), mouth="mbp" if t < 1.5 else "oo", smile=0.0, hat=wob("hat", 4))
    sets.lantern("lan", move(-0.86, 0.56, 1.29 + abs(wob("l", 0.012))) @ rot("y", wob("lr", 3)), 24 * flick(i, 0.03 + 0.10 * rum))
    sets.plate("plate", move(PLATE[0] - 0.05, PLATE[1], PLATE[2] + abs(wob("pl", 0.010))) @ euler(wob("a", 1.5), wob("b", 1.5), 0), gone=(HELD,), boil=boil(i, "plate"))
    p = K(t, (0.3, 0), (4.8, 1))
    cam(i, K(p, (0, (0.74, -2.30, 1.24)), (1, (0.50, -1.66, 1.44))), K(p, (0, (0.17, 1.6, 1.88)), (1, (0.32, 2.2, 2.24))), K(p, (0, 56), (1, 53)), K(t, (2.4, (0.3, 1.0, 1.4)), (3.0, (0.6, 3.1, 2.6))), 6.5, shake=0.011 * rum)


def s09(t, i):
    """...Take the plate."""
    shop_light(i, t, moon=0.12, warm=0.95)
    T.light("ottokey", "AREA", (-1.2, -0.4, 2.3), 40, (1, .74, .50), 0.7, (-0.2, 1.3, 1.5))
    _mum_at_window(t, i, max(0.10, blink(t, 1.55, 3.7)), K(t, (0, (-12, 16)), (2.9, (-12, 16)), (3.3, (-9, 26))), 0.0)
    m, e = talk("o4", t, 2.25)
    turn = K(t, (0.15, 1), (0.85, 0))
    gulp = K(t, (1.25, 0), (1.4, 1), (1.6, 0))
    x, y = -0.22, 1.44
    slide = K(t, (2.15, 0), (2.95, 1))
    pl = (PLATE[0] - 0.12 - 0.10 * (1 - slide), PLATE[1] + 0.20 - 0.27 * slide, PLATE[2])
    grab = K(t, (1.55, 0), (2.05, 1))
    yaw = K(turn, (0, 2), (1, 62))
    gl = local(x, y, 0, yaw, (pl[0] + 0.25, pl[1] + 0.12, pl[2] + 0.085))
    gr = local(x, y, 0, yaw, (pl[0] - 0.25, pl[1] + 0.12, pl[2] + 0.085))
    fear = 0.007 * np.sin(i * 2.6)
    rl, rr = np.array((0.44, -0.36, 1.05)), np.array((-0.44, -0.36, 1.05))
    mouth = m if (e or t > 2.2) else ("mbp" if gulp > 0.1 else ("oh" if t < 0.9 else "grit"))
    if t > 3.6:
        mouth = "grit"
    otto(i, x=x + fear, y=y, yaw=yaw, lean=K(t, (0.8, -3), (2.1, 0), (2.9, 14)), squash=1 - 0.05 * gulp, hl=tuple(rl * (1 - grab) + np.asarray(gl) * grab), hr=tuple(rr * (1 - grab) + np.asarray(gr) * grab), curl_l=0.35, curl_r=0.35, mouth=mouth, smile=K(t, (0.9, 0), (1.2, 0.2), (3.4, 0.2), (3.7, 0.6)),
         hyaw=K(turn, (0, 0), (1, 26)) + K(t, (1.0, 0), (1.2, 0)), hpitch=K(t, (0.6, -10), (1.0, 0), (1.35, 7), (1.6, 0), (2.9, -4)), look=K(t, (0.8, (10, -14)), (1.0, (0, 0)), (1.65, (0, 0)), (1.8, (30, -14)), (2.1, (30, -14)), (2.25, (0, 14)), (3.0, (0, 6))), lid=max(0.0, blink(t, 0.95, 1.45, 3.45)), brow=K(t, (0.4, 0.25), (0.8, 1.5), (2.2, 1.8), (3.2, 1.2)), brow_tilt=K(t, (0.4, -0.3), (0.8, -1.0), (3.2, -0.9)), stache=e + 0.4 * abs(fear) * 100, hat=2 * np.sin(i * 2.6))
    sets.lantern("lan", move(-0.92, 0.56, 1.29), 24 * flick(i))
    sets.plate("plate", move(*pl) @ rot("z", 14 * slide), gone=(HELD,), boil=boil(i, "plate"))
    p = K(t, (0, 0), (4.2, 1))
    cam(i, K(p, (0, (-0.44, -1.30, 1.46)), (1, (-0.44, -1.20, 1.50))), K(p, (0, (0.06, 1.5, 1.60)), (1, (0.06, 1.5, 1.50))), 43, (-0.2, 1.10, 1.52), 5.0)


def s10(t, i):
    """After that, Otto always baked extra."""
    sets.sign(6 * np.sin(t * 2.0 + 1))
    sets.sky(t, dawn=True)
    T.light("sun", "SUN", (0, 0, 9), 2.6, (1, .74, .52), 0.09, (6, 5, -5))
    T.light("dawnfill", "AREA", (4, -8, 6), 480, (.80, .72, 1), 4.0, (0, 1, 2))
    bite = 3.75
    mz = 2.30 + 0.05 * np.sin(t * 1.7)
    lift = K(t, (0.9, 0), (3.1, 1))
    hand = K(lift, (0, (3.35, -2.4, -0.7)), (0.55, (2.75, -3.05, 1.0)), (1, (0.70, -3.35, 1.80)))
    chew = 0.5 + 0.5 * np.sin((t - bite) * 13) if t > bite + 0.2 else 0
    mouth = K(t, (2.7, 0.0), (3.3, 1.0), (bite - 0.05, 1.0), (bite + 0.1, 0.1)) + (0.3 * chew if t > bite + 0.2 and t < 5.6 else 0)
    mx, my = 0.15, 5.7
    r = cast.mum(dict(x=mx, y=my, z=mz, lid=max(K(t, (3.6, 0.12), (4.1, 0.45), (5.2, 0.45), (5.6, 0.12)), blink(t, 1.3)), lower=K(t, (3.7, 0), (4.2, 0.9)), look=K(t, (0.6, (0, 24)), (1.2, (18, 22)), (2.4, (18, 14)), (3.4, (6, 24)), (5.0, (0, 26))), mouth=min(1, mouth), smile=K(t, (0, 0.5), (3.2, 0.3), (4.2, 0.8)), hand=hand, hand_curl=0.42,
                      squash=1 + 0.02 * np.sin((t - bite) * 13) * (1 if bite + 0.2 < t < 5.6 else 0), lean=K(t, (2.8, 0), (3.6, 4), (4.3, 0)), boil=boil(i, "mum")))
    q = apply(r["hand"], V(-0.15, -0.35, -0.85))
    sets.biscuit("huge", move(*q) @ euler(80, K(t, (0.9, 25), (3.2, 180)), 6) @ scale(7.0), bite=0.12 if t > bite else 0.0, boil=boil(i, "huge"))
    # crumbs
    if t > bite:
        rng = np.random.default_rng(77)
        for j in range(16):
            a = t - bite - 0.10 * rng.random()
            p0 = V(0.45 + rng.normal() * 0.45, 2.05 + rng.normal() * 0.2, 4.2 + 0.3 * rng.random())
            v = V(rng.normal() * 0.7, -1.7 - rng.random(), 1.0 + rng.random())
            y = p0 + v * max(a, 0) + V(0, 0, -3.6) * max(a, 0) ** 2
            g = 0.16
            if y[2] < g:
                y = V(y[0], max(y[1], -2.8), g)
            sets.put(f"ex.crumb{j}", lambda: [ellipsoid((0, 0, 0), (0.07, 0.055, 0.05), k=0.02), ellipsoid((0.04, 0.02, 0.02), 0.04, k=0.02)], T.clay("biscuit", "#cf8f45", vary=0.12, dents=1.6), move(*y) @ euler(300 * min(a, 1.2), 200 * min(a, 1.2), 40 * j) @ scale(0.6 + 0.9 * rng.random()), key="crumb", res=0.014)
    # Otto waves from his step; Pip rides on top of Mum
    wave = np.sin(t * 9.5)
    duck = K(t, (bite + 0.45, 0), (bite + 0.62, 1), (5.1, 1), (5.4, 0))
    hr = K(duck, (0, (-0.52 - 0.10 * wave, -0.22, 1.72)), (1, (-0.24, -0.16, 1.90)))
    otto(i, x=-0.72, y=-0.62, z=0.10, yaw=K(t, (0, 14), (0.9, 14), (1.5, 4)), hr=hr, curl_r=0.05, hl=K(duck, (0, (0.44, -0.30, 0.68)), (1, (0.24, -0.16, 1.90))), curl_l=0.4, hroll=5 * np.sin(t * 2.3), hpitch=K(duck, (0, -7), (1, 10)), squash=1 - 0.08 * duck, lid=max(0.1, 0.8 * duck, blink(t, 1.8)), lower=0.4, brow=1.0, brow_tilt=-0.3, mouth="ee" if duck < 0.5 else "grit", smile=0.7, look=(0, -8), bob=0.015 * abs(wave))
    pz = mz + 4.62
    kick = np.sin(t * 7)
    pip(i, x=mx + 0.35, y=my - 1.0, z=pz + 0.05 * abs(kick), yaw=0, hl=(0.36, -0.12, 0.72 + 0.05 * kick), hr=(-0.36, -0.12, 0.72 - 0.05 * kick), curl_l=0.05, curl_r=0.05, mouth="ah", smile=0.9, brow=1.2, lower=0.4, side=6 * kick, ears=kick)
    p = K(t, (0, 0), (6.3, 1))
    cam(i, K(p, (0, (-0.5, -7.9, 1.55)), (1, (-0.25, -10.4, 2.1))), K(p, (0, (0.0, 1.5, 2.85)), (1, (0.1, 1.5, 3.85))), 51, K(t, (2.2, (0, -0.5, 1.4)), (3.2, (0, 2.2, 3.0))), 8)


SET_BUILD = {
    "shop": lambda: (T.world((.20, .15, .13), 0.62), sets.interior()),
    "night": lambda: (setattr(T, "FOG", ((.05, .085, .19), 9, 24, 0.70)), T.world((.10, .15, .32), 0.55), sets.exterior(False)),
    "dawn": lambda: (setattr(T, "FOG", ((.62, .42, .36), 10, 28, 0.62)), T.world((.55, .48, .58), 0.75), sets.exterior(True)),
}


def starts():
    out, a = {}, 0.0
    for sid, _, n, _ in SHOTS:
        out[sid] = a
        a += n
    return out, a
