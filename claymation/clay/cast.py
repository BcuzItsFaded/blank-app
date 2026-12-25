"""The cast: Otto the baker, Pip the thief, and Mum, who is a hill.

Every character faces -Y. A pose is a plain dict merged over the defaults, so
shots only state what they change. Faces use replacement mouths: each mouth
shape is its own sculpted head, cached and swapped like puppet parts.
"""
import numpy as np

from . import sculpt as S
from . import studio as T
from .sculpt import V, apply, capsule, cylinder, ellipsoid, euler, move, rot, scale, torus

#           half-width, half-height, extra depth, teeth, tongue
MOUTHS = {
    "rest": (0.105, 0.010, 0.0, 0, 0),
    "mbp": (0.090, 0.008, 0.0, 0, 0),
    "ee": (0.125, 0.036, 0.0, 1, 0),
    "eh": (0.110, 0.055, 0.0, 1, 1),
    "ah": (0.100, 0.088, 0.0, 1, 1),
    "oh": (0.066, 0.076, 0.0, 0, 1),
    "oo": (0.042, 0.045, 0.0, 0, 0),
    "fv": (0.092, 0.024, 0.0, 1, 0),
    "ll": (0.092, 0.046, 0.0, 1, 1),
    "gasp": (0.112, 0.098, 0.0, 1, 1),
    "grit": (0.135, 0.040, 0.0, 2, 0),
}


def _mouth_blob(c, w, h, smile, depth=0.16, grow=0.0, **kw):
    """Ellipsoid bent into a smile (+) or frown (-)."""
    c = V(*c)
    r = V(w + grow, depth + grow, h + grow)

    def fn(p):
        q = p - c
        z = q[..., 2] - smile * (q[..., 0] ** 2) / max(w, 0.05)
        q = np.stack([q[..., 0], q[..., 1], z], -1) / r
        k0 = np.sqrt((q * q).sum(-1))
        k1 = np.sqrt(((q / r) ** 2).sum(-1)) + 1e-6
        return k0 * (k0 - 1) / k1

    e = V(r[0], r[1], r[2] + abs(smile) * w + 0.01)
    return S.Blob(fn, c - e, c + e, **kw)


def _dist(blobs):
    return lambda p: S.field(blobs, p)[0]


def bone(a, b, ra, rb, **kw):
    """Limb segment whose texture is stuck to the limb, not to the room."""
    a, b = V(*a), V(*b)
    d = b - a
    L = float(np.linalg.norm(d)) + 1e-6
    z = d / L
    x = np.cross(V(0, 1, 0.01), z)
    x /= np.linalg.norm(x) + 1e-9
    m = np.eye(4, dtype=np.float32)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, np.cross(z, x), z, a
    return capsule((0, 0, 0), (0, 0, L), ra, rb, m=m, **kw), m


def ik(a, t, l1, l2, pole):
    """Two-bone reach. Returns (joint, end), clamped so limbs never detach."""
    a, t = V(*a), V(*t)
    d = t - a
    L = float(np.linalg.norm(d)) + 1e-6
    reach = (l1 + l2) * 0.985
    if L > reach:
        t = a + d / L * reach
        d, L = t - a, reach
    n = d / L
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    h = np.sqrt(max(l1 * l1 - x * x, 1e-5))
    p = V(*pole)
    p = p - n * float(p @ n)
    p /= np.linalg.norm(p) + 1e-6
    return a + n * x + p * h, t


def hand(m, side, curl, s=1.0, k=0.02, rest=(0, 0, 0)):
    """Mitten hand: three fingers and a thumb. Fingers point along local -Z."""
    out = [ellipsoid((0, 0, -0.06 * s), (0.072 * s, 0.050 * s, 0.078 * s), m=m, k=0.035 * s, rest=rest)]
    for i, fx in enumerate((-0.045, 0.0, 0.045)):
        L = (0.052, 0.060, 0.050)[i] * s
        a1, a2 = 10 + 75 * curl, 16 + 95 * curl
        b = m @ move(fx * s, 0, -0.115 * s) @ rot("x", -a1) @ rot("y", (fx * 160) * (1 - curl * 0.7))
        out.append(capsule((0, 0, 0), (0, 0, -L), 0.031 * s, 0.028 * s, m=b, k=k * s, rest=rest))
        b2 = b @ move(0, 0, -L) @ rot("x", -a2)
        out.append(capsule((0, 0, 0), (0, 0, -L * 0.8), 0.028 * s, 0.025 * s, m=b2, k=k * s, rest=rest))
    th = m @ move(0.055 * s * side, -0.01 * s, -0.05 * s) @ rot("y", -48 * side) @ rot("x", -20 - 45 * curl)
    out.append(capsule((0, 0, 0), (0, 0, -0.075 * s), 0.031 * s, 0.026 * s, m=th, k=k * s, rest=rest))
    return out


def merge(base, over):
    p = dict(base)
    p.update({k: v for k, v in (over or {}).items() if v is not None})
    return p


def _eye(pre, M, c, R, look, lid, lower, tilt, mats, boil, pupil=0.46, iris=None):
    """Bead eye with rotating pupil and clay half-shell lids."""
    E = M @ move(*c)
    T.show(pre + "ball", lambda: [ellipsoid((0, 0, 0), R)], mats["white"], E, key=f"{pre}ball{R}", res=R / 11, lump=0)
    G = E @ euler(look[1], 0, look[0])
    if iris:
        T.show(pre + "iris", lambda: [ellipsoid((0, -R * 0.80, 0), (R * iris, R * 0.27, R * iris))], mats["iris"], G,
               key=f"{pre}iris{R}{iris}", res=R / 13, lump=0)
    f = 0.90 if iris else 0.86
    T.show(pre + "pup", lambda: [ellipsoid((0, -R * f, 0), (R * pupil, R * 0.19, R * pupil))], mats["black"],
           G @ scale(1, 1, 1), key=f"{pre}pup{R}{pupil}", res=R / 15, lump=0)
    T.show(pre + "glint", lambda: [ellipsoid((-R * 0.17, -R * (f + 0.15), R * 0.19), (R * 0.12, R * 0.06, R * 0.12))],
           mats["glint"], G, key=f"{pre}glint{R}{f}", res=R / 30, lump=0)
    if lid > 0.36:
        T.hide(pre + "glint")

    def shell(k):
        def clip(p):
            return p[..., 1] + 0.0 * R
        return dict(key=k, res=R / 13, lump=R * 0.015, lfreq=5 / R, clip=clip)

    # Half ball facing forward (closed) rolls up and back over the eye (open).
    up = -146 + 122 * np.clip(lid, 0, 1)
    T.show(pre + "lid", lambda: [ellipsoid((0, 0, 0), R * 1.16)], mats["lid"], E @ rot("y", tilt) @ rot("x", up),
           boil=boil, **shell(f"{pre}lid{R}"))
    lo = 152 - 52 * np.clip(lower, 0, 1)
    T.show(pre + "low", lambda: [ellipsoid((0, 0, 0), R * 1.09)], mats["lid"], E @ rot("x", lo), boil=boil,
           **shell(f"{pre}low{R}"))


# ==================================================================== OTTO
OTTO = dict(
    x=0, y=0, z=0, yaw=0, lean=0, side=0, twist=0, squash=1.0, bob=0.0, breath=0.0,
    hyaw=0, hpitch=0, hroll=0, look=(0, 0), lid=0.12, lower=0.0, brow=0.0, brow_tilt=0.0,
    mouth="rest", smile=0.25, stache=0.0,
    hl=None, hr=None, hl_rot=(0, 0, 0), hr_rot=(0, 0, 0), curl_l=0.25, curl_r=0.25,
    fl=(0.19, 0, 0, 0), fr=(-0.19, 0, 0, 0), boil=(0, 0, 0), hat=0.0,
)


def _otto_mats():
    c = T.clay
    return dict(
        skin=c("o_skin", "#e8a783", vary=0.05, rough=0.6), nose=c("o_nose", "#dd8068", vary=0.05),
        shirt=c("o_shirt", "#a9402f"), apron=c("o_apron", "#efe3c8", vary=0.05), trouser=c("o_trouser", "#3f4a5c"),
        shoe=c("o_shoe", "#4b2f22"), hair=c("o_hair", "#f1ece0", vary=0.04, dents=1.6), hat=c("o_hat", "#f6efe0", vary=0.04),
        lid=c("o_lid", "#dc9574", vary=0.05), white=c("eye_white", "#f7f3ea", prints=0, dents=0.1, vary=0.01, rough=0.35),
        black=c("eye_black", "#120d0c", prints=0, dents=0.1, vary=0, rough=0.3), glint=T.glow("glint", "#ffffff", 0.7),
        mouth=c("mouth_in", "#4a1418", prints=0), teeth=c("teeth", "#f5ecd6", prints=0, vary=0.02),
        tongue=c("tongue", "#cf5f62", prints=0), button=c("o_button", "#c99a3c"),
    )


OTTO_HEAD = [
    ellipsoid((0, 0, 0.03), (0.375, 0.34, 0.37), k=0.05),
    ellipsoid((0, -0.03, -0.17), (0.345, 0.30, 0.235), k=0.14),
    ellipsoid((0.205, -0.235, -0.075), (0.120, 0.095, 0.105), k=0.07),
    ellipsoid((-0.205, -0.235, -0.075), (0.120, 0.095, 0.105), k=0.07),
    ellipsoid((0, -0.225, -0.335), (0.125, 0.105, 0.080), k=0.08),
]


def otto_ears():
    out = []
    for s in (1, -1):
        m = move(0.37 * s, 0.01, -0.02) @ euler(0, 12 * s, 20 * s)
        out += [ellipsoid((0, 0, 0), (0.055, 0.075, 0.105), m=m, k=0.03),
                ellipsoid((0.030 * s, -0.035, 0.005), (0.026, 0.032, 0.060), m=m, k=0.025, cut=True)]
    return out


def otto_stache():
    out = []
    for s in (1, -1):
        out += S.path([(0.0, -0.375, -0.115), (0.10 * s, -0.375, -0.135), (0.20 * s, -0.335, -0.165), (0.275 * s, -0.275, -0.125)],
                      [0.050, 0.060, 0.045, 0.014], k=0.03)
        for i in range(5):  # tool-scored strands
            x = (0.035 + 0.045 * i) * s
            out.append(capsule((x, -0.44, -0.075 - 0.004 * i), (x + 0.035 * s, -0.42, -0.205), 0.007, 0.006, k=0.016, cut=True))
    return out


def otto_hair():
    out = []
    rng = np.random.default_rng(4)
    for s in (1, -1):
        for i in range(9):
            t = i / 8
            a = np.radians(15 + 100 * t)
            c = V(0.345 * np.cos(a * 0.35) * s, -0.10 + 0.40 * np.sin(a), 0.03 - 0.17 * rng.random())
            if c[1] > 0.24:
                c[0] *= 0.62
            out.append(ellipsoid(c, (0.075, 0.085, 0.085 + 0.02 * rng.random()), k=0.018))
    return out


def otto_hat():
    out = [cylinder((0, 0.01, 0.31), 0.325, 0.085, r=0.035, k=0.02)]
    rng = np.random.default_rng(9)
    for i in range(9):
        a = i * 2 * np.pi / 9
        r = 0.215 + 0.03 * rng.random()
        out.append(ellipsoid((r * np.cos(a), 0.01 + r * np.sin(a), 0.505 + 0.03 * rng.random()), (0.165, 0.165, 0.150), k=0.03))
    out.append(ellipsoid((0.05, 0.03, 0.585), (0.27, 0.26, 0.135), k=0.05))
    return out


OTTO_TORSO = [
    ellipsoid((0, 0, 0.34), (0.455, 0.40, 0.40), k=0.05),
    ellipsoid((0, 0.01, 0.66), (0.365, 0.285, 0.27), k=0.16),
]


def otto(over=None, tag="otto."):
    p = merge(OTTO, over)
    M = _otto_mats()
    bo = p["boil"]
    root = move(p["x"], p["y"], p["z"]) @ rot("z", p["yaw"])
    q = p["squash"]
    hip = move(0, 0, 0.40 + p["bob"])
    fat = 1 / np.sqrt(q) * (1 + 0.012 * p["breath"])
    B = root @ hip @ euler(p["lean"], p["side"], p["twist"])
    Bs = B @ scale(fat, fat, q * (1 + 0.012 * p["breath"]))
    inv = np.linalg.inv(root)

    T.show(tag + "torso", OTTO_TORSO, M["shirt"], Bs, key="o.torso", boil=bo, res=0.020, lump=0.009)

    def apron_clip(v):
        x, y, z = v[..., 0], v[..., 1], v[..., 2]
        bib = 0.20 + 0.20 * np.clip((0.55 - z) / 0.25, 0, 1)
        d = np.maximum(np.abs(x) - bib, y + 0.02)
        return np.maximum(d, np.maximum(z - 0.80, -0.03 - z)) * 0.8

    inflated = [ellipsoid((0, 0, 0.33), (0.485, 0.432, 0.425), k=0.05), ellipsoid((0, 0.01, 0.66), (0.392, 0.318, 0.29), k=0.16)]
    T.show(tag + "apron", inflated, M["apron"], Bs, key="o.apron", boil=bo, res=0.016, lump=0.007, clip=apron_clip)

    def trim():
        out = []
        for s in (1, -1):
            out += S.path([(0.175 * s, -0.262, 0.70), (0.20 * s, -0.17, 0.865), (0.14 * s, 0.10, 0.92)], [0.022] * 3, k=0.01)
        ring = [(0.485 * np.cos(a), 0.435 * np.sin(a), 0.40) for a in np.linspace(0.02, np.pi - 0.02, 15)]
        return out + S.path(ring, [0.026] * 15, k=0.01) + [
            ellipsoid((-0.06, 0.455, 0.42), (0.085, 0.035, 0.05), k=0.02), ellipsoid((0.06, 0.455, 0.42), (0.085, 0.035, 0.05), k=0.02)]

    T.show(tag + "straps", trim, M["apron"], Bs, key="o.straps", boil=bo, res=0.013, lump=0.004)

    def pocket():
        m = move(0, -0.435, 0.22) @ rot("x", 8)
        return [S.box((0, 0, 0), (0.15, 0.030, 0.095), r=0.028, m=m), S.box((0, -0.03, 0.078), (0.16, 0.020, 0.022), r=0.018, m=m, k=0.01)]

    T.show(tag + "pocket", pocket, M["apron"], Bs, key="o.pocket", boil=bo, res=0.011, lump=0.005)

    # ---- legs
    for n, s, f in (("L", 1, p["fl"]), ("R", -1, p["fr"])):
        fx, fy, fz, fp = f
        F = move(fx, fy, fz) @ rot("x", fp) @ rot("z", 10 * s)
        hipj = apply(inv @ B, V(0.19 * s, 0, 0.03))
        ank = apply(F, V(0, 0.03, 0.13))
        knee, ank = ik(hipj, ank, 0.20, 0.20, (0.1 * s, -1, 0))
        b1, _ = bone(hipj, knee, 0.165, 0.135, k=0.05)
        b2, _ = bone(knee, ank, 0.135, 0.115, k=0.05, rest=(0, 0, 0.2))
        cuff, _ = bone(ank + V(0, 0, 0.035), ank + V(0, 0, 0.0), 0.128, 0.128, k=0.012, rest=(0, 0, 0.4))
        T.show(tag + "leg" + n, [b1, b2, cuff], M["trouser"], root, boil=bo, res=0.020, lump=0.006)
        T.show(tag + "shoe" + n, lambda: [ellipsoid((0, -0.075, 0.068), (0.118, 0.185, 0.085), k=0.04),
                                          ellipsoid((0, 0.03, 0.09), (0.105, 0.11, 0.095), k=0.05),
                                          S.box((0, -0.065, 0.016), (0.112, 0.185, 0.020), r=0.018, k=0.008)],
               M["shoe"], root @ F, key="o.shoe", boil=bo, res=0.014, lump=0.005)

    # ---- arms
    ends = {}
    for n, s in (("l", 1), ("r", -1)):
        sh = apply(inv @ Bs, V(0.335 * s, -0.01, 0.755))
        tgt = p["h" + n]
        if tgt is None:
            tgt = apply(inv @ B, V(0.53 * s, -0.08, 0.20))
        elb, wr = ik(sh, tgt, 0.36, 0.33, (0.55 * s, 0.55, -0.75))
        up, um = bone(sh, elb, 0.140, 0.118, k=0.05)
        roll = move(0, 0, 0.335) @ np.eye(4, dtype=np.float32)
        cuff = torus((0, 0, 0), 0.092, 0.036, m=um @ roll, k=0.015)
        T.show(tag + "sleeve" + n, [up, cuff], M["shirt"], root, boil=bo, res=0.016, lump=0.006)
        fore, fm = bone(elb, wr, 0.088, 0.068, k=0.04)
        # Hand hangs along the forearm, then takes its own wrist rotation.
        hm = fm.copy()
        hm[:3, 3] = wr
        hm = hm @ rot("x", 180) @ euler(*p["h" + n + "_rot"])
        T.show(tag + "arm" + n, [fore] + hand(hm, s, p["curl_" + n], 1.12, rest=(0, 0, 0.33)), M["skin"], root, boil=bo, res=0.0115, lump=0.003)
        ends[n] = root @ hm

    # ---- head
    H = B @ move(0, -0.02, 0.985 * q + 0.10) @ euler(p["hpitch"], p["hroll"], p["hyaw"])
    w, h, _, teeth, tongue = MOUTHS[p["mouth"]]
    sm = round(float(p["smile"]), 1)
    c = (0, -0.31, -0.238 - h * 0.35)
    key = f"o.{p['mouth']}{sm}"
    carve = _mouth_blob(c, w, h, sm, cut=True, k=0.018)
    T.show(tag + "head", lambda: OTTO_HEAD + [
        ellipsoid((0.135, -0.33, 0.085), (0.115, 0.09, 0.115), k=0.04, cut=True),
        ellipsoid((-0.135, -0.33, 0.085), (0.115, 0.09, 0.115), k=0.04, cut=True), carve],
        M["skin"], H, key=key + "head", boil=bo, res=0.0125, lump=0.006)
    skin = _dist(OTTO_HEAD)
    if h > 0.015:
        inside = _mouth_blob(c, w, h, sm, grow=0.012)
        T.show(tag + "mouth", [inside], M["mouth"], H, key=key + "in", res=0.009, lump=0, clip=lambda v: skin(v) + 0.045)
        md = _dist([_mouth_blob(c, w, h, sm, grow=0.006)])

        def teeth_clip(v):
            z = v[..., 2] - sm * v[..., 0] ** 2 / w - c[2]
            band = (h * 0.45 - z) if teeth == 1 else np.maximum(np.abs(np.abs(z) - 0.004) * 0 - 1, -1)
            gap = 0.004 - np.abs(z) if teeth == 2 else band
            return np.maximum(np.maximum(md(v), skin(v) + 0.024), gap)

        if teeth:
            T.show(tag + "teeth", [_mouth_blob(c, w, h, sm, grow=0.006)], M["teeth"], H, key=key + "teeth", res=0.006, lump=0, clip=teeth_clip)
        else:
            T.hide(tag + "teeth")
        if tongue:
            T.show(tag + "tongue", [ellipsoid((0, c[1] + 0.03, c[2] - h * 0.72), (w * 0.72, 0.09, h * 0.52))], M["tongue"], H,
                   key=key + "tongue", res=0.008, lump=0.002, clip=lambda v: np.maximum(md(v), skin(v) + 0.026))
        else:
            T.hide(tag + "tongue")
    else:
        for x in ("mouth", "teeth", "tongue"):
            T.hide(tag + x)
    T.show(tag + "ears", otto_ears, M["skin"], H, key="o.ears", boil=bo, res=0.010, lump=0.004)
    T.show(tag + "nose", lambda: [ellipsoid((0, -0.405, -0.015), (0.098, 0.100, 0.088), k=0.03), ellipsoid((0, -0.34, 0.06), (0.052, 0.07, 0.08), k=0.05),
                                  ellipsoid((0.066, -0.375, -0.038), (0.046, 0.05, 0.042), k=0.025), ellipsoid((-0.066, -0.375, -0.038), (0.046, 0.05, 0.042), k=0.025)],
           M["nose"], H, key="o.nose", boil=bo, res=0.0095, lump=0.005)
    st = p["stache"]
    T.show(tag + "stache", otto_stache, M["hair"], H @ move(0, 0, 0.012 * st + 0.10 * min(h, 0.09)) @ scale(1 + 0.05 * st, 1, 1 + 0.10 * st), key="o.stache", boil=bo, res=0.0085, lump=0.004, lfreq=26)
    T.show(tag + "hair", otto_hair, M["hair"], H, key="o.hair", boil=bo, res=0.013, lump=0.007, lfreq=30)
    T.show(tag + "hat", otto_hat, M["hat"], H @ rot("y", 5 + p["hat"]) @ rot("x", -5), key="o.hat", boil=bo, res=0.017, lump=0.008)
    for n, s in (("L", 1), ("R", -1)):
        _eye(tag + "eye" + n, H, (0.128 * s, -0.292, 0.085), 0.094, p["look"], p["lid"], p["lower"], 6 * s, M, bo)
        lift = p["brow"]
        tilt = p["brow_tilt"]
        BM = H @ move(0.140 * s, -0.375 + 0.02 * max(lift, 0), 0.212 + 0.062 * lift) @ rot("y", (tilt * 24 - 5) * -s)
        T.show(tag + "brow" + n, lambda: S.path([(-0.088, 0.022, -0.012), (-0.02, -0.008, 0.014), (0.05, 0.0, 0.010), (0.098, 0.035, -0.022)], [0.026, 0.038, 0.034, 0.018], k=0.02),
               M["hair"], BM @ scale(s, 1, 1), key="o.brow", boil=bo, res=0.009, lump=0.005, lfreq=32)
    return dict(hands=ends, head=H, body=B)


# ===================================================================== PIP
PIP = dict(
    x=0, y=0, z=0, yaw=0, lean=0, side=0, squash=1.0, bob=0.0, breath=0.0, look=(0, 0), lid=0.05, lower=0.0,
    brow=0.0, mouth="rest", smile=0.4, hl=None, hr=None, hl_rot=(0, 0, 0), hr_rot=(0, 0, 0), curl_l=0.3, curl_r=0.3,
    fl=(0.13, 0, 0, 0), fr=(-0.13, 0, 0, 0), ears=0.0, reach=1.0, boil=(0, 0, 0),
)
PIP_BODY = [
    ellipsoid((0, 0, 0.27), (0.285, 0.255, 0.255), k=0.05),
    ellipsoid((0, -0.01, 0.50), (0.265, 0.235, 0.215), k=0.13),
    ellipsoid((0.14, -0.165, 0.405), (0.085, 0.070, 0.070), k=0.06),
    ellipsoid((-0.14, -0.165, 0.405), (0.085, 0.070, 0.070), k=0.06),
]


def _pip_mats():
    c = T.clay
    m = dict(_otto_mats())
    m.update(green=c("p_green", "#7d9a45", vary=0.13), belly=c("p_belly", "#cfd08c", vary=0.06), tuft=c("p_tuft", "#5f7f36", vary=0.16),
             horn=c("p_horn", "#e6cf9f", vary=0.08), lid=c("p_lid", "#6b8a3a", vary=0.08), iris=c("p_iris", "#d98a26", prints=0, vary=0.08),
             flower=c("p_flower", "#f3d2dc", vary=0.05), yolk=c("p_yolk", "#e9b53b"))
    return m


def tufts(shape, n, size, seed, keep, k=0.012):
    """Overlapping pressed-on tongues of clay: moss."""
    rng = np.random.default_rng(seed)
    d = _dist(shape)
    out = []
    g = np.pi * (3 - np.sqrt(5))
    lo = np.min([b.bounds()[0] for b in shape], 0)
    hi = np.max([b.bounds()[1] for b in shape], 0)
    c, r = (lo + hi) / 2, (hi - lo) / 2
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        a = i * g + rng.normal() * 0.15
        u = V(np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z)
        if not keep(u):
            continue
        t = np.linspace(0, 1.3, 90, dtype=np.float32)[:, None]
        pts = c + u * r * t
        hit = pts[np.argmin(np.abs(d(pts)))]
        down = V(0, 0, -1) - u * float(-u[2])
        down /= np.linalg.norm(down) + 1e-6
        s = size * (0.8 + 0.5 * rng.random())
        side = np.cross(u, down) * rng.normal() * 0.35
        out.append(capsule(hit - down * s * 0.2, hit + (down + side) * s + u * s * 0.32, s * 0.46, s * 0.16, k=k))
    return out


def pip(over=None, tag="pip."):
    p = merge(PIP, over)
    M = _pip_mats()
    bo = p["boil"]
    root = move(p["x"], p["y"], p["z"]) @ rot("z", p["yaw"])
    q = p["squash"]
    B = root @ move(0, 0, 0.06 + p["bob"]) @ euler(p["lean"], p["side"], 0)
    fat = 1 / np.sqrt(q) * (1 + 0.015 * p["breath"])
    Bs = B @ scale(fat, fat, q)
    inv = np.linalg.inv(root)
    w, h, _, teeth, tongue = MOUTHS[p["mouth"]]
    w, h = w * 0.72, max(h * 0.72, 0.012)
    sm = round(float(p["smile"]), 1)
    c = (0, -0.215, 0.385 - h * 0.3)
    key = f"p.{p['mouth']}{sm}"
    T.show(tag + "body", lambda: PIP_BODY + [_mouth_blob(c, w, h, sm, depth=0.13, cut=True, k=0.014)], M["green"], Bs, key=key + "b", boil=bo, res=0.0085, lump=0.006, lfreq=13)
    skin = _dist(PIP_BODY)
    if h > 0.0125:
        T.show(tag + "mouth", [_mouth_blob(c, w, h, sm, depth=0.13, grow=0.010)], M["mouth"], Bs, key=key + "in", res=0.007, lump=0, clip=lambda v: skin(v) + 0.032)
        md = _dist([_mouth_blob(c, w, h, sm, depth=0.13, grow=0.005)])

        def tooth(v):  # one proud baby tooth each side
            z = v[..., 2] - c[2]
            x = np.abs(v[..., 0]) - w * 0.36
            return np.maximum(np.maximum(md(v), skin(v) + 0.014), np.maximum(h * 0.25 - z, np.abs(x) - 0.017))

        if teeth:
            T.show(tag + "teeth", [_mouth_blob(c, w, h, sm, depth=0.13, grow=0.005)], M["teeth"], Bs, key=key + "t", res=0.0045, lump=0, clip=tooth)
        else:
            T.hide(tag + "teeth")
        if tongue:
            T.show(tag + "tongue", [ellipsoid((0, c[1] + 0.02, c[2] - h * 0.7), (w * 0.7, 0.07, h * 0.5))], M["tongue"], Bs, key=key + "to", res=0.006, lump=0.001,
                   clip=lambda v: np.maximum(md(v), skin(v) + 0.018))
        else:
            T.hide(tag + "tongue")
    else:
        for x in ("mouth", "teeth", "tongue"):
            T.hide(tag + x)
    T.show(tag + "belly", [ellipsoid((0, -0.018, 0.225), (0.262, 0.252, 0.225))], M["belly"], Bs, key="p.belly", boil=bo, res=0.012, lump=0.005,
           clip=lambda v: np.maximum(np.sqrt((v[..., 0] / 0.175) ** 2 + ((v[..., 2] - 0.20) / 0.155) ** 2) * 0.16 - 0.16, v[..., 1]))
    T.show(tag + "tufts", lambda: tufts(PIP_BODY, 230, 0.062, 3, lambda u: (u[1] > 0.12 or u[2] > 0.72 or abs(u[0]) > 0.86) and u[2] > -0.75), M["tuft"], Bs,
           key="p.tufts", boil=bo, res=0.0095, lump=0.003)

    def horns():
        out = []
        for s in (1, -1):
            out += S.path([(0.135 * s, 0.0, 0.67), (0.185 * s, 0.0, 0.755), (0.180 * s, -0.01, 0.835)], [0.042, 0.032, 0.012], k=0.015)
            out += [torus((0, 0, 0), 0.034, 0.010, m=move(0.158 * s, 0, 0.71) @ rot("y", 28 * s), k=0.008)]
        return out

    T.show(tag + "horns", horns, M["horn"], Bs, key="p.horns", boil=bo, res=0.0075, lump=0.003)
    FM = Bs @ move(0.03, -0.02, 0.715) @ euler(18, 10 + 18 * p["ears"], 0)
    T.show(tag + "stem", lambda: S.path([(0, 0, -0.03), (0.01, 0, 0.05), (0.0, -0.01, 0.105)], [0.013, 0.010, 0.010], k=0.01), M["tuft"], FM, key="p.stem", res=0.005, lump=0.001)
    T.show(tag + "petals", lambda: [ellipsoid((0.036 * np.cos(a), -0.018, 0.115 + 0.036 * np.sin(a)), (0.026, 0.013, 0.026), k=0.004) for a in np.arange(5) * 1.2566], M["flower"], FM, key="p.petals", res=0.004, lump=0.001)
    T.show(tag + "yolk", lambda: [ellipsoid((0, -0.03, 0.115), (0.019, 0.014, 0.019))], M["yolk"], FM, key="p.yolk", res=0.0035, lump=0.0005)
    for n, s, f in (("L", 1, p["fl"]), ("R", -1, p["fr"])):
        fx, fy, fz, fp = f
        F = move(fx, fy, fz) @ rot("x", fp) @ rot("z", 14 * s)
        hj = apply(inv @ B, V(0.12 * s, 0, 0.10))
        leg, _ = bone(hj, apply(F, V(0, 0.01, 0.055)), 0.075, 0.062, k=0.03)
        foot = [ellipsoid((0, -0.03, 0.038), (0.075, 0.105, 0.045), m=F, k=0.03)] + [ellipsoid((dx, -0.118, 0.030), (0.029, 0.034, 0.028), m=F, k=0.012) for dx in (-0.045, 0, 0.045)]
        T.show(tag + "leg" + n, [leg] + foot, M["green"], root, boil=bo, res=0.0105, lump=0.003)
    ends = {}
    for n, s in (("l", 1), ("r", -1)):
        sh = apply(inv @ Bs, V(0.225 * s, -0.03, 0.335))
        tgt = p["h" + n]
        if tgt is None:
            tgt = apply(inv @ B, V(0.325 * s, -0.08, 0.13))
        elb, wr = ik(sh, tgt, 0.20 * p["reach"], 0.19 * p["reach"], (0.6 * s, 0.3, -0.7))
        a, _ = bone(sh, elb, 0.056, 0.045, k=0.03)
        b, fm = bone(elb, wr, 0.045, 0.038, k=0.03, rest=(0, 0, 0.2))
        hm = fm.copy()
        hm[:3, 3] = wr
        hm = hm @ rot("x", 180) @ euler(*p["h" + n + "_rot"])
        T.show(tag + "arm" + n, [a, b] + hand(hm, s, p["curl_" + n], 0.72, rest=(0, 0, 0.39)), M["green"], root, boil=bo, res=0.0078, lump=0.002)
        ends[n] = root @ hm
    for n, s in (("L", 1), ("R", -1)):
        _eye(tag + "eye" + n, Bs, (0.104 * s, -0.178, 0.535), 0.092, p["look"], p["lid"], p["lower"], 8 * s, M, bo, pupil=0.44, iris=0.66)
        BM = Bs @ move(0.108 * s, -0.215, 0.652 + 0.035 * p["brow"]) @ rot("y", (14 + 8 * p["brow"]) * s)
        T.show(tag + "brow" + n, lambda: S.path([(-0.05, 0.01, -0.006), (0, -0.004, 0.008), (0.05, 0.012, -0.006)], [0.014, 0.020, 0.013], k=0.012), M["tuft"], BM, key="p.brow", boil=bo, res=0.0058, lump=0.002)
    return dict(hands=ends, body=B)


# ===================================================================== MUM
MUM = dict(x=0, y=0, z=0, yaw=0, lean=0, side=0, squash=1.0, bob=0.0, look=(0, 0), lid=1.0, lower=0.0, mouth=0.0, smile=0.6, brow=0.0,
           hand=None, hand_curl=0.35, boil=(0, 0, 0))
MUM_BODY = [
    ellipsoid((0, 0, 1.2), (3.5, 2.5, 2.5), k=0.3),
    ellipsoid((0.1, 0.1, 2.9), (2.45, 2.0, 1.75), k=1.1),
    ellipsoid((1.15, -1.55, 2.15), (0.75, 0.6, 0.55), k=0.6),
    ellipsoid((-1.15, -1.55, 2.15), (0.75, 0.6, 0.55), k=0.6),
]


def mum(over=None, tag="mum.", body=True):
    """Same family as Pip, twenty times the size, with trees for hair."""
    p = merge(MUM, over)
    M = dict(_pip_mats())
    c = T.clay
    M.update(green=c("m_green", "#5f7d3a", vary=0.16, scale=0.35, dents=1.3), tuft=c("m_tuft", "#4c6a2e", vary=0.2, scale=0.35),
             lid=c("m_lid", "#56733a", vary=0.10, scale=0.4), iris=c("m_iris", "#e09a2c", prints=0, vary=0.16, scale=0.5, emit=0.25),
             white=c("m_white", "#f3e9cf", prints=0, dents=0.2, vary=0.03, rough=0.4), horn=c("m_horn", "#c9b48a", vary=0.12, scale=0.5),
             trunk=c("m_trunk", "#5b3b28", vary=0.1, scale=0.6), leaf=c("m_leaf", "#3d5c2f", vary=0.18, scale=0.6), leaf2=c("m_leaf2", "#b9682c", vary=0.14, scale=0.6))
    bo = p["boil"]
    root = move(p["x"], p["y"], p["z"] + p["bob"]) @ rot("z", p["yaw"]) @ euler(p["lean"], p["side"], 0)
    q = p["squash"]
    Bs = root @ scale(1 / np.sqrt(q), 1 / np.sqrt(q), q)
    sm = round(p["smile"], 1)
    mo = round(p["mouth"], 1)
    mc = (0, -1.95, 1.95)
    key = f"m.{mo}{sm}"
    T.show(tag + "body", lambda: MUM_BODY[:1] + [ellipsoid((0, 0.1, -1.3), (3.2, 2.2, 2.6), k=0.8)] + MUM_BODY[1:] + [_mouth_blob(mc, 0.95, 0.10 + 0.34 * mo, sm * 0.7, depth=0.75, cut=True, k=0.10)], M["green"], Bs, key=key, boil=bo, res=0.065, lump=0.05, lfreq=1.6)
    T.show(tag + "tufts", lambda: tufts(MUM_BODY, 620, 0.30, 5, lambda u: u[2] > 0.0 and (u[1] > -0.35 or u[2] > 0.80), k=0.05), M["tuft"], Bs, key="m.tufts", boil=bo, res=0.055, lump=0.015, lfreq=4)

    def horns():
        out = []
        for s in (1, -1):
            out += S.path([(1.25 * s, 0.0, 4.05), (1.75 * s, 0.0, 4.75), (1.7 * s, -0.1, 5.45)], [0.30, 0.22, 0.07], k=0.1)
        return out

    T.show(tag + "horns", horns, M["horn"], Bs, key="m.horns", boil=bo, res=0.045, lump=0.02, lfreq=4)
    rng = np.random.default_rng(12)
    spots = [(-0.55, 0.3, 4.55), (0.35, 0.5, 4.6), (0.75, -0.2, 4.45), (-1.75, 0.4, 3.9), (1.95, 0.6, 3.75), (-0.1, -0.35, 4.6)]
    for i, (x, y, z) in enumerate(spots):
        s = 0.7 + 0.35 * rng.random()
        TM = Bs @ move(x, y, z) @ rot("z", 60 * i) @ rot("y", rng.normal() * 5) @ scale(s)
        T.show(f"{tag}trunk{i}", lambda: S.path([(0, 0, -0.2), (0.03, 0, 0.3), (0, 0, 0.65)], [0.11, 0.075, 0.06], k=0.03), M["trunk"], TM, key="m.trunk", res=0.025, lump=0.01)
        T.show(f"{tag}leaf{i}", lambda: tree_top(3), M["leaf2" if i in (1, 3) else "leaf"], TM, key="m.top" + ("2" if i in (1, 3) else ""), boil=bo, res=0.032, lump=0.02, lfreq=9)
    for n, s in (("L", 1), ("R", -1)):
        _eye(tag + "eye" + n, Bs, (0.92 * s, -1.60, 3.12), 0.66, p["look"], p["lid"], p["lower"], 6 * s, M, bo, pupil=0.36, iris=0.64)
    if p["hand"] is not None:
        hx = V(*p["hand"])
        sh = V(3.0 * np.sign(hx[0]), -0.7, 1.4)
        elb, wr = ik(sh, hx, 1.7, 1.7, (np.sign(hx[0]), 0.2, -0.4))
        a, _ = bone(sh, elb, 0.60, 0.48, k=0.3)
        b, fm = bone(elb, wr, 0.48, 0.38, k=0.3, rest=(0, 0, 1.7))
        hm = fm.copy()
        hm[:3, 3] = wr
        hm = hm @ rot("x", 180) @ euler(60, 0, 0)
        T.show(tag + "arm", [a, b] + hand(hm, 1 if hx[0] > 0 else -1, p["hand_curl"], 7.0, rest=(0, 0, 3.4)), M["green"], root, boil=bo, res=0.06, lump=0.03, lfreq=2)
        return dict(hand=root @ hm, body=Bs)
    T.hide(tag + "arm")
    return dict(body=Bs)


def giant_eye(lid=1.0, look=(0, 0), rise=0.0, boil=(0, 0, 0), at=(0.62, 4.0, 2.62)):
    """The part of Mum that fits in a bakery window."""
    mum_mats = _pip_mats()
    c = T.clay
    green = c("m_green_in", "#5f7d3a", vary=0.16, scale=0.6, dents=1.2)
    mats = dict(mum_mats, lid=c("m_lid_in", "#4d6a33", vary=0.10, scale=0.8), iris=c("m_iris_in", "#e09a2c", prints=0, vary=0.2, emit=0.35),
                white=c("m_white_in", "#f3e9cf", prints=0, dents=0.2, vary=0.03, rough=0.4))
    M_ = move(at[0], at[1], at[2] + rise)
    face = [ellipsoid((0, 1.75, -0.3), (3.4, 1.9, 3.0), k=0.5), ellipsoid((-0.1, 0.15, 1.02), (1.25, 0.42, 0.30), k=0.4), ellipsoid((0.1, 0.1, -1.15), (1.1, 0.40, 0.32), k=0.4)]
    T.show("eye.face", face, green, M_, key="eye.face", res=0.05, lump=0.04, lfreq=3, boil=boil)
    T.show("eye.tufts", lambda: tufts(face[:1], 420, 0.26, 8, lambda u: u[1] < 0.1 and (u[2] > 0.50 or abs(u[0]) > 0.62), k=0.04), c("m_tuft_in", "#4c6a2e", vary=0.2, scale=0.6), M_, key="eye.tufts", res=0.034, lump=0.012, lfreq=6, boil=boil)
    _eye("eye.", M_, (0, 0.02, 0), 0.92, look, lid, 0.0, 4, mats, boil, pupil=0.34, iris=0.62)


def tree_top(seed):
    rng = np.random.default_rng(seed)
    out = [ellipsoid((0, 0, 0.95), (0.36, 0.36, 0.42), k=0.06)]
    for i in range(16):
        a, z = i * 2.4, rng.random()
        r = 0.32 * (1 - 0.55 * z)
        out.append(ellipsoid((r * np.cos(a), r * np.sin(a), 0.68 + 0.65 * z), 0.13 + 0.05 * rng.random(), k=0.03))
    return out
