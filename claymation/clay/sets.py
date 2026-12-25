"""Miniature sets: Otto's bakery (inside) and the lane outside."""
import numpy as np

from . import sculpt as S
from . import studio as T
from .sculpt import V, box, capsule, cylinder, ellipsoid, euler, move, rot, scale, torus

WIN = (0.62, 2.55)  # window centre x, z on the back wall


def put(name, blobs, mat, m=None, key=None, res=0.02, lump=0.008, **kw):
    return T.show(name, blobs, mat, m, key=key, res=res, lump=lump, **kw)


# ------------------------------------------------------------------- props
def biscuit_mats():
    c = T.clay
    return (c("biscuit", "#cf8f45", vary=0.12, dents=1.6), c("choc", "#3a2015", prints=0, vary=0.1), c("plate", "#7fa3b5", vary=0.06, rough=0.5),
            c("plate_rim", "#e9e2d0", vary=0.05))


def biscuit(name, m, boil=None, bite=0.0):
    b, ch, _, _ = biscuit_mats()

    def dough():
        rng = np.random.default_rng(3)
        out = [cylinder((0, 0, 0), 0.112, 0.026, r=0.022, k=0.02)]
        for i in range(11):
            a, r = i * 2.4, 0.095 * np.sqrt((i + 0.5) / 11)
            out.append(ellipsoid((r * np.cos(a), r * np.sin(a), 0.014), (0.028, 0.028, 0.020 + 0.006 * rng.random()), k=0.014))
        if bite:
            out += [ellipsoid((0.105 + 0.01 * j, 0.045 * j, 0), (0.042, 0.036, 0.1), k=0.008, cut=True) for j in (-1, 0, 1)]
        return out

    T.show(name + ".dough", dough, b, m, key=f"biscuit{bite}", res=0.0065, lump=0.004, lfreq=30, boil=boil)
    T.show(name + ".chips", lambda: [ellipsoid((0.074 * np.cos(a) * r, 0.074 * np.sin(a) * r, 0.030), (0.016, 0.014, 0.013), k=0.002)
                                     for a, r in ((0.4, 1), (1.7, 0.95), (2.9, 1.05), (4.1, 0.9), (5.3, 1.0), (0.9, 0.2))], ch, m,
           key="chips", res=0.0045, lump=0.001, boil=boil)


STACK = [(0.0, 0.0, 0.055, 0), (0.135, 0.02, 0.055, 40), (-0.115, 0.08, 0.055, 80), (-0.06, -0.125, 0.055, 200), (0.09, 0.15, 0.056, 10),
         (0.04, 0.02, 0.108, 120), (-0.06, 0.0, 0.112, 300), (0.02, -0.03, 0.163, 60)]


def plate(name, m, gone=(), boil=None):
    """Plate of biscuits; `gone` lists the ones already taken."""
    _, _, pl, rim = biscuit_mats()
    T.show(name + ".dish", lambda: [cylinder((0, 0, 0.012), 0.20, 0.012, r=0.011, k=0.02), torus((0, 0, 0.028), 0.235, 0.022, k=0.03)], pl, m, key="dish", res=0.0095, lump=0.004, boil=boil)
    T.show(name + ".rim", lambda: [torus((0, 0, 0.043), 0.243, 0.0095)], rim, m, key="dishrim", res=0.006, lump=0.002, boil=boil)
    for i, (x, y, z, a) in enumerate(STACK):
        if i not in gone:
            biscuit(f"{name}.b{i}", m @ move(x, y, z) @ euler(4 * np.sin(i * 2.1), 4 * np.cos(i * 1.7), a))
        else:
            T.hide(f"{name}.b{i}.")


def lantern(name, m, power=26.0, boil=None, on=True):
    """Hand lantern. m is the handle; the body hangs below it."""
    c = T.clay
    metal = c("lantern", "#6d5433", vary=0.12, rough=0.5)
    T.show(name + ".frame", lambda: [torus((0, 0, 0), 0.062, 0.013, m=move(0, 0, -0.035) @ rot("x", 90), k=0.01),
                                     cylinder((0, 0, -0.115), 0.060, 0.022, r=0.018, k=0.02), cylinder((0, 0, -0.147), 0.100, 0.018, r=0.014, k=0.02),
                                     cylinder((0, 0, -0.375), 0.105, 0.026, r=0.016, k=0.01)] +
           [capsule((0.084 * np.cos(a), 0.084 * np.sin(a), -0.15), (0.084 * np.cos(a), 0.084 * np.sin(a), -0.37), 0.0115, k=0.01) for a in np.arange(4) * np.pi / 2 + 0.6],
           metal, m, key="lantern", res=0.0075, lump=0.003, boil=boil)
    T.show(name + ".candle", lambda: [cylinder((0, 0, -0.325), 0.034, 0.04, r=0.012)], c("wax", "#f0e2bd", prints=0), m, key="lcandle", res=0.007, lump=0.002)
    T.show(name + ".flame", lambda: S.path([(0, 0, -0.268), (0, 0, -0.245), (0.004, 0, -0.205)], [0.016, 0.022, 0.005], k=0.01), T.glow("flame", "#ffb545", 14), m, key="lflame", res=0.004, lump=0)
    q = S.apply(m, V(0, 0, -0.24))
    T.light(name + ".light", "POINT", q, power if on else 0, (1, 0.62, 0.28), 0.045)
    return q


def loaf(kind=0):
    if kind == 0:
        out = [ellipsoid((0, 0, 0.09), (0.21, 0.115, 0.095), k=0.03)]
        out += [capsule((x - 0.03, -0.085, 0.165), (x + 0.03, 0.075, 0.175), 0.012, k=0.02, cut=True) for x in (-0.11, -0.03, 0.05, 0.13)]
        return out
    if kind == 1:
        return [ellipsoid((0, 0, 0.10), (0.145, 0.145, 0.11), k=0.03), capsule((-0.1, 0, 0.205), (0.1, 0, 0.205), 0.014, k=0.02, cut=True),
                capsule((0, -0.1, 0.205), (0, 0.1, 0.205), 0.014, k=0.02, cut=True)]
    return [ellipsoid((0.055 * i, 0, 0.055), (0.052 - 0.005 * abs(i), 0.066 - 0.012 * abs(i), 0.060 - 0.010 * abs(i)), k=0.014) for i in range(-3, 4)]


def planks(pre, x0, x1, n, half, mat, axis="z", at=(0, 0, 0), res=0.03, seed=0, lump=0.012):
    rng = np.random.default_rng(seed)
    w = (x1 - x0) / n
    for i in range(n):
        h = V(*half).copy()
        h[0] = w / 2 - 0.008
        m = move(x0 + w * (i + 0.5) + at[0], at[1] + rng.normal() * 0.006, at[2] + rng.normal() * 0.008) @ euler(0, rng.normal() * 0.35, 0)
        put(f"{pre}{i}", lambda: [box((0, 0, 0), h, r=0.022)], mat, m, key=f"{pre}{w:.3f}", res=res, lump=lump, lfreq=4)


# ---------------------------------------------------------------- interior
def interior():
    c = T.clay
    plaster = c("plaster", "#b98f62", vary=0.12, dents=1.6, prints=0.6)
    wood = c("wood", "#7a4a2b", vary=0.16, grain=1.0, grain_axis="z")
    woodx = c("woodx", "#8a5632", vary=0.14, grain=1.0, grain_axis="x")
    dark = c("wooddark", "#4f2f1e", vary=0.14, grain=1.0, grain_axis="x")
    tile_a, tile_b = c("tile_a", "#c9b08a", vary=0.10), c("tile_b", "#7c4b38", vary=0.12)
    W, D = 2.75, 2.6

    def back():
        x, z = WIN
        return [box((0, 0.12, 2.45), (W + 0.2, 0.12, 2.5), r=0.02), box((x, 0.1, z - 0.18), (0.98, 0.4, 0.80), r=0.05, cut=True, k=0.03),
                cylinder((0, 0, 0), 0.98, 0.4, m=move(x, 0.1, z + 0.55) @ rot("x", 90), cut=True, k=0.03)]

    put("in.back", back, plaster, move(0, D, 0), res=0.034, lump=0.022, lfreq=3)
    put("in.left", lambda: [box((0, 0, 2.45), (0.12, D + 0.2, 2.5), r=0.02)], plaster, move(-W - 0.1, 0, 0), res=0.04, lump=0.022, lfreq=3, seed=2)
    put("in.right", lambda: [box((0, 0, 2.45), (0.12, D + 0.2, 2.5), r=0.02)], plaster, move(W + 0.1, 0, 0), res=0.04, lump=0.022, lfreq=3, seed=3)
    planks("in.wain", -W, W, 16, (0, 0.045, 0.62), wood, at=(0, D - 0.03, 0.62))
    put("in.rail", lambda: [box((0, 0, 0), (W, 0.075, 0.045), r=0.03)], dark, move(0, D - 0.06, 1.27), res=0.024)
    # floor
    rng = np.random.default_rng(1)
    n = 11
    s = 2 * W / n
    for i in range(n):
        for j in range(-1, n):
            m = move(-W + s * (i + 0.5), -D + s * (j + 0.5), -0.03 + rng.normal() * 0.004) @ euler(rng.normal() * 0.5, rng.normal() * 0.5, rng.normal() * 0.8)
            put(f"in.tile{i}_{j}", lambda: [box((0, 0, 0), (s / 2 - 0.007, s / 2 - 0.007, 0.03), r=0.02)], tile_a if (i + j) % 2 else tile_b, m, key="tile" + "ab"[(i + j) % 2], res=0.024, lump=0.007)
    put("in.ground", lambda: [box((0, 0, 0), (W, D, 0.03), r=0.01)], c("grout", "#3c2a20"), move(0, 0, -0.065), res=0.08, lump=0)
    for i, y in enumerate((-1.3, 0.1, 1.5)):
        put(f"in.beam{i}", lambda: [box((0, 0, 0), (W, 0.12, 0.13), r=0.05)], dark, move(0, y, 4.42), key="beam", res=0.04, lump=0.02, lfreq=4)
    put("in.ceil", lambda: [box((0, 0, 0), (W, D, 0.05), r=0.02)], c("ceil", "#6e5038", vary=0.1), move(0, 0, 4.72), res=0.08, lump=0.02)
    window_frame("in.win", move(WIN[0], D, WIN[1]), dark)
    counter(woodx, wood, dark)
    shelves(dark)
    clock_case()
    oven()
    front_wall(plaster, wood, dark)
    # sacks and rolling pin
    sack = c("sack", "#c8b48c", vary=0.1, dents=2)
    for i, (x, y, a) in enumerate(((-2.3, -0.55, 10), (2.25, -0.35, -30))):
        put(f"in.sack{i}", lambda: [ellipsoid((0, 0, 0.30), (0.33, 0.29, 0.34), k=0.1), ellipsoid((0, 0, 0.66), (0.13, 0.12, 0.10), k=0.12),
                                    ellipsoid((0.06, 0, 0.78), (0.16, 0.13, 0.055), k=0.05), torus((0, 0, 0.695), 0.105, 0.022, k=0.01)],
            sack, move(x, y, 0) @ rot("z", a), key="sack", res=0.02, lump=0.018, lfreq=8)
    put("in.pin", lambda: [capsule((-0.2, 0, 0), (0.2, 0, 0), 0.055, k=0.01), capsule((-0.31, 0, 0), (0.31, 0, 0), 0.023, k=0.012)], c("pin", "#d2a76c", grain=0.6),
        move(1.22, 0.50, 0.965) @ rot("z", 24), res=0.011, lump=0.004)
    put("in.bowl", lambda: [ellipsoid((0, 0, 0.17), (0.215, 0.215, 0.18), k=0.02), torus((0, 0, 0.20), 0.205, 0.022, k=0.02), ellipsoid((0, 0, 0.25), (0.18, 0.18, 0.17), k=0.012, cut=True),
                            box((0, 0, 0.45), (0.4, 0.4, 0.23), r=0.02, k=0.01, cut=True)], c("bowl", "#6f9187", vary=0.08), move(1.55, 0.86, 0.9), res=0.013, lump=0.006)


def window_frame(pre, m, mat):
    def f():
        a = np.linspace(0, np.pi, 15)
        arch = [(1.02 * np.cos(t), 0, 0.55 + 1.02 * np.sin(t)) for t in a]
        return S.path([(1.02, 0, -0.98)] + arch + [(-1.02, 0, -0.98)], [0.095] * 17, k=0.02) + [
            box((0, -0.10, -1.03), (1.2, 0.20, 0.06), r=0.04), capsule((0, 0.04, -1.0), (0, 0.04, 1.55), 0.036, k=0.02), capsule((-1, 0.04, 0.28), (1, 0.04, 0.28), 0.036, k=0.02)]
    put(pre, f, mat, m, res=0.024, lump=0.012, lfreq=6)


def counter(woodx, wood, dark):
    planks("in.cfront", -1.95, 1.95, 13, (0, 0.04, 0.40), wood, at=(0, 0.26, 0.41))
    for i in range(3):
        put(f"in.ctop{i}", lambda: [box((0, 0, 0), (2.08, 0.148, 0.045), r=0.028)], woodx, move(0, 0.30 + 0.30 * i, 0.855 + 0.003 * (i % 2)), key="ctop", res=0.022, lump=0.007, lfreq=5)
    put("in.cbase", lambda: [box((0, 0, 0), (1.98, 0.06, 0.06), r=0.03)], dark, move(0, 0.21, 0.06), res=0.024)
    put("in.cback", lambda: [box((0, 0, 0), (1.92, 0.02, 0.38), r=0.01)], dark, move(0, 0.34, 0.42), res=0.05, lump=0)
    for s in (-1, 1):
        put(f"in.cend{s}", lambda: [box((0, 0, 0), (0.05, 0.40, 0.40), r=0.03)], wood, move(1.93 * s, 0.62, 0.41), key="cend", res=0.03)


def shelves(mat):
    c = T.clay
    crust = [c("crust", "#b8702f", vary=0.16, dents=1.5), c("crust2", "#8d4d22", vary=0.16, dents=1.5), c("crust3", "#d59a50", vary=0.14, dents=1.4)]
    jar = [c("jar1", "#5f8f8c"), c("jar2", "#c2603c"), c("jar3", "#d9b45a"), c("jar4", "#8a6a94")]
    cork = c("cork", "#a57c4f", prints=0)
    rng = np.random.default_rng(6)

    def shelf(pre, x, y, z, half, yaw, items):
        R = move(x, y, z) @ rot("z", yaw)
        put(pre, lambda: [box((0, 0, 0), (half, 0.19, 0.035), r=0.025)], mat, R, key=f"shelf{half}", res=0.018, lump=0.008)
        for s in (-1, 1):
            put(f"{pre}br{s}", lambda: S.path([(0, 0.17, -0.25), (0, 0.10, -0.10), (0, -0.12, -0.04)], [0.03] * 3), mat, R @ move(s * half * 0.75, 0, 0), key="bracket", res=0.014)
        for i, (kind, dx) in enumerate(items):
            Q = R @ move(dx, -0.02 + rng.normal() * 0.02, 0.035) @ rot("z", rng.normal() * 14)
            if kind < 3:
                put(f"{pre}it{i}", lambda: loaf(kind), crust[(i + kind) % 3], Q, key=f"loaf{kind}{(i + kind) % 3}", res=0.012, lump=0.007, lfreq=16)
            else:
                put(f"{pre}it{i}", lambda: [cylinder((0, 0, 0.13), 0.095, 0.13, r=0.045, k=0.03), cylinder((0, 0, 0.265), 0.07, 0.03, r=0.02, k=0.03)], jar[(i + kind) % 4], Q, key=f"jar{(i + kind) % 4}", res=0.013, lump=0.006)
                put(f"{pre}ck{i}", lambda: [cylinder((0, 0, 0.315), 0.055, 0.035, r=0.016)], cork, Q, key="cork", res=0.01)

    # left of the window
    shelf("in.sh1", -1.72, 2.40, 2.05, 0.85, 0, [(0, -0.55), (1, -0.12), (3, 0.24), (4, 0.52)])
    shelf("in.sh2", -1.72, 2.40, 2.85, 0.85, 0, [(3, -0.6), (5, -0.34), (2, 0.52)])
    # front of the shop, seen past Pip
    shelf("in.sh3", 1.62, -2.36, 2.0, 0.85, 180, [(1, -0.5), (0, -0.05), (3, 0.4), (1, 0.7)])
    shelf("in.sh4", 1.62, -2.36, 1.25, 0.85, 180, [(4, -0.6), (0, -0.2), (2, 0.25), (5, 0.62)])
    shelf("in.sh5", 1.62, -2.36, 2.75, 0.85, 180, [(0, -0.5), (6, -0.05), (3, 0.3), (0, 0.66)])


def clock_case():
    c = T.clay
    m = move(-1.72, 2.46, 3.62)
    put("in.clock", lambda: [cylinder((0, 0, 0), 0.30, 0.07, r=0.04, m=rot("x", 90), k=0.02), torus((0, 0, 0.075), 0.265, 0.040, m=rot("x", 90), k=0.02)], c("clockcase", "#7d3b2b", vary=0.1), m, res=0.014)
    put("in.clockface", lambda: [cylinder((0, 0, 0), 0.24, 0.02, r=0.01, m=move(0, -0.075, 0) @ rot("x", 90))], c("clockface", "#efe3c4", vary=0.05), m, res=0.013, lump=0.004)
    put("in.clockhands", lambda: [capsule((0, -0.11, 0), (0.008, -0.11, 0.13), 0.013, 0.008, k=0.005), capsule((0, -0.12, 0), (-0.006, -0.12, 0.19), 0.010, 0.006, k=0.005), ellipsoid((0, -0.115, 0), 0.022, k=0.005)]
        + [ellipsoid((0.2 * np.sin(a), -0.10, 0.2 * np.cos(a)), 0.012, k=0.001) for a in np.arange(12) * np.pi / 6], T.clay("eye_black", "#120d0c"), m, res=0.006, lump=0.001)


def pendulum(deg):
    put("in.pend", lambda: [capsule((0, -0.02, 0), (0, -0.02, -0.42), 0.012, k=0.01), cylinder((0, 0, 0), 0.075, 0.018, r=0.015, m=move(0, -0.02, -0.45) @ rot("x", 90), k=0.01)],
        T.clay("brass", "#c7973a", rough=0.45, vary=0.08), move(-1.72, 2.44, 3.36) @ rot("y", deg), key="pend", res=0.009, lump=0.003)


def oven():
    c = T.clay
    brick = [c("brick1", "#9c4a34", vary=0.14), c("brick2", "#85402f", vary=0.14), c("brick3", "#b1603f", vary=0.14)]
    rng = np.random.default_rng(8)
    R = move(2.12, 1.95, 0)
    put("in.ovencore", lambda: [box((0, 0, 0.85), (0.60, 0.50, 0.85), r=0.1), ellipsoid((0, 0, 1.68), (0.60, 0.50, 0.32), k=0.1), cylinder((0.1, 0.1, 3.0), 0.24, 1.6, r=0.05, k=0.1),
                                box((0, -0.5, 0.98), (0.27, 0.32, 0.22), r=0.12, k=0.03, cut=True)], c("mortar", "#6d5a4c", vary=0.1), R, res=0.03, lump=0.02)
    k = 0
    for row in range(9):
        z = 0.09 + row * 0.178
        for col in range(5):
            x = -0.58 + (col + (0.5 if row % 2 else 0)) * 0.27
            if x > 0.62 or (abs(x) < 0.40 and 0.68 < z < 1.27):
                continue
            put(f"in.brick{k}", lambda: [box((0, 0, 0), (0.122, 0.05, 0.076), r=0.03)], brick[k % 3], R @ move(x, -0.50 + rng.normal() * 0.012, z) @ euler(0, rng.normal() * 1.6, rng.normal() * 2), key=f"brick{k % 3}", res=0.013, lump=0.008, lfreq=12)
            k += 1
    for i, a in enumerate(np.linspace(0, np.pi, 7)):
        put(f"in.arch{i}", lambda: [box((0, 0, 0), (0.075, 0.065, 0.10), r=0.03)], brick[i % 3], R @ move(0.36 * np.cos(a), -0.52, 0.99 + 0.30 * np.sin(a)) @ rot("y", 90 - np.degrees(a)), key=f"arch{i % 3}", res=0.013, lump=0.008)
    put("in.embers", lambda: [ellipsoid((0.09 * i, 0.03 * (i % 2), 0.02 * (i % 3)), 0.07, k=0.02) for i in range(-2, 3)], T.glow("ember", "#ff5a14", 5), R @ move(0, -0.28, 0.79), res=0.015, lump=0.01)


def ovenlight(f=1.0):
    T.light("in.ovenlight", "POINT", (2.10, 1.30, 0.98), 13 * f, (1, 0.40, 0.12), 0.12)


def front_wall(plaster, wood, dark):
    c = T.clay
    put("in.front", lambda: [box((0, -0.12, 2.45), (2.95, 0.12, 2.5), r=0.02)], plaster, move(0, -2.6, 0), res=0.045, lump=0.022, lfreq=3, seed=5)
    door = c("door", "#3f6b63", vary=0.14, grain=0.8, grain_axis="z")
    planks("in.door", -1.35, -0.25, 5, (0, 0.05, 1.2), door, at=(0, -2.54, 1.22))
    put("in.doorframe", lambda: [box((-0.62, 0, 1.25), (0.075, 0.10, 1.28), r=0.04), box((0.62, 0, 1.25), (0.075, 0.10, 1.28), r=0.04), box((0, 0, 2.54), (0.75, 0.11, 0.09), r=0.04)], dark, move(-0.80, -2.52, 0), res=0.026, lump=0.012)
    put("in.knob", lambda: [ellipsoid((0, 0, 0), 0.055)], c("brass", "#c7973a", rough=0.45), move(-0.40, -2.42, 1.15), res=0.012)
    put("in.bell", lambda: [ellipsoid((0, 0, 0), (0.07, 0.07, 0.08), k=0.03), torus((0, 0, -0.06), 0.072, 0.016, k=0.02)], c("brass", "#c7973a"), move(-0.80, -2.38, 2.42), res=0.011)
    planks("in.wainf", -0.1, 2.75, 9, (0, 0.045, 0.45), wood, at=(0, -2.55, 0.45))


def stool(m, boil=None):
    put("stool", lambda: [cylinder((0, 0, 0.44), 0.25, 0.04, r=0.03, k=0.01)] + [capsule((0.13 * a, 0.13 * b, 0.42), (0.19 * a, 0.19 * b, 0.02), 0.036, 0.030, k=0.02) for a in (-1, 1) for b in (-1, 1)]
        + [capsule((0.16 * a, -0.16, 0.2), (0.16 * a, 0.16, 0.2), 0.022, k=0.02) for a in (-1, 1)], T.clay("stoolw", "#a0683a", grain=0.8, vary=0.12), m, key="stool", res=0.014, lump=0.006, boil=boil)


# ---------------------------------------------------------------- exterior
def exterior(dawn=False):
    c = T.clay
    grass = c("grass", "#48622f", vary=0.2, dents=2.2, scale=0.7)
    put("ex.ground", lambda: [ellipsoid((0, 0, -6.0), (16, 13, 6.12), k=1), ellipsoid((-5, 5, -0.9), (4, 3, 1.5), k=1.2), ellipsoid((6, 6, -0.9), (4, 4, 1.6), k=1.2)], grass, res=0.16, lump=0.06, lfreq=1.2, max_cells=3e6)
    # cobbled path
    stone = [c("stone1", "#8b8378", vary=0.12), c("stone2", "#6f6a66", vary=0.12), c("stone3", "#a3937e", vary=0.12)]
    rng = np.random.default_rng(2)
    k = 0
    for row in range(17):
        for col in range(4):
            y = -0.35 - row * 0.40
            x = 0.12 + 0.55 * np.sin(row * 0.28) * row / 9 + (col - 1.5) * 0.40 + (0.2 if row % 2 else 0) + rng.normal() * 0.03
            z = 0.12 - 6.12 * (1 - np.sqrt(max(0, 1 - (x / 16) ** 2 - (y / 13) ** 2)))
            put(f"ex.cob{k}", lambda: [ellipsoid((0, 0, 0), (0.205, 0.195, 0.085), k=0.02)], stone[int(rng.integers(3))], move(x, y, z - 0.005) @ euler(rng.normal() * 4, rng.normal() * 4, rng.random() * 360) @ scale(0.95 + 0.14 * rng.random()), key=f"cob{k % 3}", res=0.026, lump=0.018, lfreq=8)
            k += 1
    house()
    # fence
    wood = c("fence", "#8d6f50", vary=0.18, grain=1, grain_axis="z")
    i = 0
    for s in (-1, 1):
        for j in range(8):
            x = s * (1.75 + j * 0.36)
            y = -1.9 - 0.16 * j
            z = 0.10 - 6.12 * (1 - np.sqrt(1 - (x / 16) ** 2 - (y / 13) ** 2))
            put(f"ex.fence{i}", lambda: [box((0, 0, 0.28), (0.075, 0.03, 0.33), r=0.028), ellipsoid((0, 0, 0.62), (0.07, 0.03, 0.075), k=0.04)], wood, move(x, y, z) @ euler(rng.normal() * 3, rng.normal() * 5, s * -24), key="fence", res=0.018, lump=0.01)
            i += 1
        put(f"ex.frail{s}", lambda: [capsule((0, 0, 0), (2.55 * s, -1.13, -0.08), 0.036)], wood, move(1.72 * s, -1.86, 0.46), key=f"frail{s}", res=0.03)
    # lamp post
    iron = c("iron", "#2e3238", vary=0.08, rough=0.5)
    put("ex.post", lambda: [capsule((0, 0, 0), (0, 0, 2.2), 0.055, 0.042, k=0.02), cylinder((0, 0, 0.08), 0.12, 0.10, r=0.04, k=0.05), cylinder((0, 0, 2.22), 0.15, 0.025, r=0.02, k=0.02), ellipsoid((0, 0, 2.68), (0.19, 0.19, 0.08), k=0.03), ellipsoid((0, 0, 2.79), 0.045, k=0.02)]
        + [capsule((0.11 * a, 0.11 * b, 2.22), (0.14 * a, 0.14 * b, 2.64), 0.013, k=0.01) for a in (-1, 1) for b in (-1, 1)], iron, move(1.65, -2.5, -0.15), res=0.024, lump=0.006)
    put("ex.bulb", lambda: [ellipsoid((0, 0, 2.41), (0.085, 0.085, 0.12))], T.glow("bulb", "#ffcf7a", 1.5 if dawn else 9), move(1.65, -2.5, -0.15), res=0.018, lump=0.004)
    if not dawn:
        T.light("ex.lamp", "POINT", (1.65, -2.55, 2.26), 45, (1, 0.66, 0.32), 0.10)
    # pumpkins and grass tongues
    pk = c("pumpkin", "#c9702a", vary=0.12)
    for i, (x, y, s) in enumerate(((-1.38, -0.55, 0.9), (-1.72, -0.75, 0.6), (1.42, -0.55, 0.7))):
        put(f"ex.pk{i}", lambda: [ellipsoid((0.10 * np.cos(a), 0.10 * np.sin(a), 0.17), (0.155, 0.155, 0.17), k=0.022) for a in np.arange(8) * np.pi / 4], pk, move(x, y, 0.08) @ scale(s), key="pumpkin", res=0.015, lump=0.007)
        put(f"ex.pks{i}", lambda: S.path([(0, 0, 0.30), (0.02, 0, 0.38), (0.06, 0, 0.42)], [0.035, 0.026, 0.024]), wood, move(x, y, 0.08) @ scale(s), key="pstem", res=0.01)
    gr = [c("blade1", "#5d7d3a", vary=0.2, prints=0), c("blade2", "#3f5a2a", vary=0.2, prints=0)]
    for i in range(110):
        a, r = rng.random() * 6.28, 2.2 + 4.5 * rng.random()
        x, y = r * np.cos(a), -1.5 + r * np.sin(a) * 0.9
        if abs(x - 0.12) < 1.1 and y < 0.2 or (abs(x) < 1.7 and -0.4 < y < 2.6):
            continue
        z = 0.10 - 6.12 * (1 - np.sqrt(max(0.01, 1 - (x / 16) ** 2 - (y / 13) ** 2)))
        put(f"ex.blade{i}", lambda: sum((S.path([(0, 0, -0.05), (0.03 * np.cos(t), 0.03 * np.sin(t), 0.10), (0.11 * np.cos(t), 0.11 * np.sin(t), 0.21)], [0.030, 0.024, 0.007], k=0.01) for t in np.arange(5) * 1.2566), []), gr[i % 2], move(x, y, z) @ rot("z", 90 * rng.random()) @ scale(0.8 + 0.7 * rng.random()), key=f"blade{i % 2}", res=0.014, lump=0.003)


def house():
    c = T.clay
    wall = c("hwall", "#d8b98c", vary=0.12, dents=1.8)
    beam = c("hbeam", "#5a3826", vary=0.14, grain=1, grain_axis="z")
    roof = [c("roof1", "#8d3f36", vary=0.14), c("roof2", "#a2503f", vary=0.14), c("roof3", "#743530", vary=0.14)]
    R = move(0, 1.2, 0.05)
    put("ex.hwall", lambda: [box((0, 0, 0.95), (1.28, 1.0, 1.0), r=0.10), box((0, 0, 0), (0.98, 0.98, 0.98), r=0.08, m=move(0, 0, 1.78) @ rot("y", 45) @ scale(0.92, 1.0, 0.92), k=0.05),
                             box((0.12, -1.0, 0.66), (0.33, 0.22, 0.68), r=0.10, cut=True, k=0.03), box((-0.72, -1.0, 1.12), (0.26, 0.2, 0.28), r=0.06, cut=True, k=0.03), box((0.86, -1.0, 1.12), (0.22, 0.2, 0.28), r=0.06, cut=True, k=0.03),
                             cylinder((0, 0, 0), 0.21, 0.25, m=move(0, -1.0, 2.22) @ rot("x", 90), cut=True, k=0.03)], wall, R, res=0.030, lump=0.025, lfreq=4)
    lit = T.glow("winlit", "#ff9a35", 2.1)
    put("ex.winglow", lambda: [box((-0.72, 0, 1.12), (0.27, 0.02, 0.29), r=0.015), box((0.86, 0, 1.12), (0.23, 0.02, 0.29), r=0.015), box((0, 0, 2.22), (0.22, 0.02, 0.22), r=0.015)], lit, R @ move(0, -0.84, 0), res=0.02, lump=0)
    T.light("ex.winlight", "AREA", (-0.72, -0.05, 1.12), 16, (1, 0.62, 0.28), 0.5, (-0.72, -3, 0.2))
    put("ex.muntin", lambda: sum(([capsule((x, 0, 1.12 - 0.3), (x, 0, 1.12 + 0.3), 0.022, k=0.01), capsule((x - w, 0, 1.12), (x + w, 0, 1.12), 0.022, k=0.01),
                                   box((x, -0.06, 1.12 - 0.33), (w + 0.08, 0.10, 0.035), r=0.03), box((x, -0.02, 1.12 + 0.33), (w + 0.07, 0.06, 0.04), r=0.03)] for x, w in ((-0.72, 0.27), (0.86, 0.23))), [])
        + [torus((0, 0, 0), 0.235, 0.036, m=move(0, 0, 2.22) @ rot("x", 90)), capsule((-0.2, 0, 2.22), (0.2, 0, 2.22), 0.018, k=0.01), capsule((0, 0, 2.02), (0, 0, 2.42), 0.018, k=0.01)], beam, R @ move(0, -1.0, 0), res=0.016)
    planks("ex.door", -0.20, 0.44, 4, (0, 0.04, 0.66), c("exdoor", "#3f6b63", vary=0.14, grain=0.8, grain_axis="z"), at=(0, 1.2 - 0.90, 0.72), res=0.02)
    put("ex.frame", lambda: [box((-0.24, 0, 0.66), (0.055, 0.07, 0.72), r=0.035), box((0.48, 0, 0.66), (0.055, 0.07, 0.72), r=0.035), box((0.12, 0, 1.40), (0.46, 0.08, 0.065), r=0.04),
                             box((-1.24, 0.02, 0.95), (0.075, 0.07, 1.0), r=0.04), box((1.24, 0.02, 0.95), (0.075, 0.07, 1.0), r=0.04), box((0, 0.0, 1.62), (1.32, 0.06, 0.065), r=0.04)], beam, R @ move(0, -1.0, 0), res=0.022, lump=0.012)
    put("ex.step", lambda: [box((0.12, -1.25, 0.04), (0.50, 0.22, 0.07), r=0.05)], c("stone1", "#8b8378"), R, res=0.022, lump=0.012)
    put("ex.knob", lambda: [ellipsoid((0.34, -1.0, 0.68), 0.036)], c("brass", "#c7973a", rough=0.45), R, res=0.01)
    # hand-cut roof tiles
    rng = np.random.default_rng(3)
    k = 0
    for s in (-1, 1):
        for row in range(8):
            for col in range(8):
                t = row / 7.4
                x = s * (1.66 - 1.62 * t)
                z = 1.55 + 1.62 * t * 1.0
                y = -1.22 + 2.44 * (col + (0.5 if row % 2 else 0.12)) / 8.0
                m = R @ move(x, y, z) @ rot("y", 45 * s + rng.normal() * 2.5) @ rot("z", rng.normal() * 3) @ move(0, 0, 0.035 + 0.02 * rng.random())
                put(f"ex.roof{k}", lambda: [box((0, 0, 0), (0.185, 0.150, 0.026), r=0.024), ellipsoid((0.13, 0, 0), (0.12, 0.15, 0.030), k=0.02)] if s > 0 else
                    [box((0, 0, 0), (0.185, 0.150, 0.026), r=0.024), ellipsoid((-0.13, 0, 0), (0.12, 0.15, 0.030), k=0.02)], roof[int(rng.integers(3))], m, key=f"roof{s}{k % 3}", res=0.018, lump=0.010, lfreq=10)
                k += 1
    put("ex.ridge", lambda: [capsule((0, -1.28, 0), (0, 1.25, 0), 0.085)], roof[2], R @ move(0, 0, 3.24), res=0.03, lump=0.015, lfreq=5)
    put("ex.chim", lambda: [box((0, 0, 0), (0.20, 0.20, 0.55), r=0.05), box((0, 0, 0.55), (0.25, 0.25, 0.065), r=0.04, k=0.03), box((0, 0, 0.7), (0.12, 0.12, 0.3), r=0.03, cut=True, k=0.02)], c("brick1", "#9c4a34"), R @ move(0.80, 0.25, 2.95), res=0.022, lump=0.02, lfreq=9)


def sign(deg):
    c = T.clay
    m = move(-1.40, 0.02, 1.98)
    put("ex.signarm", lambda: [capsule((0, 0.15, 0.10), (-0.12, -0.55, 0.10), 0.030, k=0.02), capsule((0, 0.15, -0.12), (-0.05, -0.2, 0.09), 0.022, k=0.02)], c("iron", "#2e3238"), m, res=0.013)
    S_ = m @ move(-0.09, -0.36, 0.07) @ rot("z", 74) @ rot("x", deg)

    def pretzel():
        t = np.linspace(-0.2, 2 * np.pi - 1.7, 26)
        pts = [(0.25 * np.sin(a) * (1 + 0.0 * a), 0, -0.38 + 0.21 * np.cos(a)) for a in np.linspace(-2.55, 2.55, 20)]
        return S.path([(0.13, -0.02, -0.33)] + [pts[0]] + pts + [pts[-1]] + [(-0.13, 0.02, -0.33)], [0.030] + [0.036] + [0.042] * 20 + [0.036] + [0.030], k=0.02)

    put("ex.sign", pretzel, c("crust", "#b8702f", vary=0.16), S_, key="pretzel", res=0.013, lump=0.006)
    put("ex.signrope", lambda: [capsule((0.09, 0, 0), (0.09, 0, -0.18), 0.012), capsule((-0.09, 0, 0), (-0.09, 0, -0.18), 0.012)], c("sack", "#c8b48c"), S_, key="srope", res=0.008)


def smoke(t, n=6):
    """Cotton-clay puffs that rise and are swapped for bigger ones."""
    mat = T.clay("smoke", "#cfc8c4", prints=0, dents=1.5, vary=0.05, emit=0.05)
    for i in range(n):
        u = ((t * 0.22 + i / n) % 1.0)
        s = 0.35 + 1.0 * u
        fade = min(1, u * 8, (1 - u) * 5)
        put(f"ex.puff{i}", lambda: [ellipsoid((0.1 * np.cos(a), 0.1 * np.sin(a * 1.3), 0.07 * np.sin(a * 2.1)), 0.10, k=0.04) for a in np.arange(7) * 0.9], mat,
            move(0.80 + 0.45 * u + 0.08 * np.sin(6 * u + i), 1.45, 3.62 + 1.75 * u) @ rot("z", 40 * i + 90 * u) @ scale(max(0.02, s * fade)), key="puff", res=0.022, lump=0.014, lfreq=14)


def sky(t=0.0, dawn=False, y=11.0):
    c = T.clay
    m = T.MATS.get("sky")
    if m is None:
        import bpy
        m = bpy.data.materials.new("sky")
        m.use_nodes = True
        nt = m.node_tree
        N = T._N(nt)
        rest = N.new("ShaderNodeAttribute", attribute_name="rest").outputs["Vector"]
        sep = N.new("ShaderNodeSeparateXYZ")
        N.put(sep.inputs[0], rest)
        # visible brush-and-thumb smears in a painted clay backdrop
        sm = N.noise(N.vmath("MULTIPLY", rest, (0.22, 1, 0.9)), 1.0, 4, 0.6)
        h = N.math("ADD", sep.outputs[2], N.math("MULTIPLY", N.math("SUBTRACT", sm, 0.5), 5.0))
        r = N.new("ShaderNodeValToRGB")
        N.put(r.inputs[0], N.ramp(h, -1.0, 15.0))
        cols = ["#f2b077", "#dc8f86", "#7f84ad", "#4a5f92"] if dawn else ["#3a5277", "#24365f", "#152244", "#0c1430"]
        e = r.color_ramp.elements
        e[0].color = (*T.hexcol(cols[0]), 1)
        e[1].color = (*T.hexcol(cols[3]), 1)
        for p, k in ((0.33, 1), (0.66, 2)):
            x = e.new(p)
            x.color = (*T.hexcol(cols[k]), 1)
        b = nt.nodes["Principled BSDF"]
        nt.links.new(r.outputs[0], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = 0.75 if dawn else 0.55
        b.inputs["Base Color"].default_value = (0.02, 0.02, 0.03, 1)
        T.MATS["sky"] = m
    put("sky.back", lambda: [box((0, 0, 12), (24, 0.2, 19), r=0.1)], m, move(0, y, 0), res=0.5, lump=0)
    if not dawn:
        star = T.glow("star", "#fff0c0", 5)
        rng = np.random.default_rng(5)
        for i in range(46):
            x, z = rng.uniform(-9, 9), rng.uniform(4.0, 15.5)
            tw = 0.75 + 0.45 * np.sin(t * (2 + 3 * rng.random()) + i)
            put(f"sky.star{i}", lambda: [ellipsoid((0, 0, 0), 0.05)] + [capsule((0, 0, 0), (0.12 * np.cos(a), 0, 0.12 * np.sin(a)), 0.026, 0.006, k=0.02) for a in np.arange(5) * 1.2566 + 0.3], star,
                move(x, y - 0.3, z) @ rot("y", rng.random() * 70) @ scale((0.5 + 0.7 * rng.random()) * tw), key="star", res=0.012, lump=0)
        put("sky.moon", lambda: [ellipsoid((0, 0, 0), (1.0, 0.35, 1.0), k=0.1)] + [ellipsoid((x, -0.30, z), (r, 0.12, r), k=0.05, cut=True) for x, z, r in ((0.3, 0.35, 0.2), (-0.35, 0.1, 0.27), (0.1, -0.4, 0.17), (0.55, -0.15, 0.12), (-0.2, 0.62, 0.12))],
            c("moon", "#f3e6bb", vary=0.08, emit=1.5, prints=0.5, scale=0.7), move(-2.7, y - 0.9, 11.2), res=0.045, lump=0.03, lfreq=5)
    cl = c("cloud", "#e9b9a4" if dawn else "#50648a", prints=0.6, dents=1.5, vary=0.06, scale=0.5, emit=0.25 if dawn else 0.06)
    for i, (x, z, s) in enumerate(((-4.2, 8.2, 1.0), (3.6, 10.6, 1.25), (4.6, 7.0, 0.8), (-1.0, 13.2, 0.9))):
        put(f"sky.cloud{i}", lambda: [ellipsoid((0.55 * j, 0.08 * (j % 2), 0.22 * np.cos(j * 1.1)), (0.55, 0.35, 0.36 + 0.13 * ((j * 7) % 3)), k=0.10) for j in range(-3, 4)], cl,
            move(x + 0.14 * t * (1 if i % 2 else 0.7), y - 1.6 - 0.2 * i, z) @ scale(s), key="cloud", res=0.05, lump=0.05, lfreq=4)
