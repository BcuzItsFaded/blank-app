"""Articulated marionettes: sculpted parts, hinge joints, facial mechanics,
strings and a small pose API (FK everywhere, two-bone IK for arms)."""
import numpy as np, bpy, math
from mathutils import Matrix, Vector, Euler, Quaternion
from sculpt import *

from sculpt import V as V_
D = math.radians
R_, L_ = -1, 1           # puppet's right is -X (it faces -Y)

def paintjob(rules, base=(None, 0)):
    """rules: list of (mask fn, colour, coverage); later wins"""
    def fn(p, n):
        c = np.ones((len(p), 3), np.float32); a = np.zeros(len(p), np.float32)
        if base[0] is not None: c[:] = base[0]; a[:] = base[1]
        for m, col, cov in rules:
            w = m(p, n).astype(np.float32)[:, None]
            c = c * (1 - w) + np.array(col, np.float32) * w
            a = a * (1 - w[:, 0]) + cov * w[:, 0]
        return c, a
    return fn
soft = lambda x, k=.004: np.clip(.5 - x / k, 0, 1)      # x<0 -> 1

# ============================================================ shared joinery
def fork(p, z, r, w):      # clevis that receives a tongue, hinge axis X
    d = cyl(p, (0, 0, z), r, w, 0, .004)
    return cut(d, box(p, (0, 0, z - r * .3), (w * .46, r * 1.6, r * 1.45), .002), .002)
def tongue(p, r, w):
    return cyl(p, (0, 0, 0), r * .93, w * .40, 0, .002)

def hand_sdf(s, curl, k=1.0, thumb=.35, spread=1.0):
    """curl = 4 (c1,c2) degrees index..little.  thumb side = -Y"""
    def fn(p):
        q = p / k; inn = -s
        d = ellipsoid(q, (0, 0, -.046), (.0185, .036, .044))
        d = smin(d, cone(q, (0, 0, 0), (0, 0, -.03), .017, .022), .015)
        d = smin(d, ellipsoid(q, (inn * .008, -.020, -.035), (.016, .018, .026)), .01)
        for i, (c1, c2) in enumerate(curl):
            y = (-.027, -.009, .009, .026)[i] * spread; ln = (.036, .040, .037, .029)[i]
            a1, a2 = D(c1), D(c1 + c2)
            a = np.array([0, y, -.080]); b = a + ln * np.array([inn * math.sin(a1), y * .25, -math.cos(a1)])
            c = b + ln * .85 * np.array([inn * math.sin(a2), y * .15, -math.cos(a2)])
            fg = smin(cone(q, a, b, .0115, .0105), cone(q, b, c, .0108, .0082), .003)
            fg = smin(fg, sphere(q, b, .0117), .003)
            d = smin(d, fg, .005)
        t0 = np.array([inn * .006, -.028, -.030]); t1 = t0 + .034 * np.array([inn * thumb, -.75, -.60]); t2 = t1 + .028 * np.array([inn * thumb * 1.6, -.25, -.9])
        d = smin(d, smin(cone(q, t0, t1, .0125, .0115), cone(q, t1, t2, .0115, .0085), .003), .007)
        return d * k
    return fn
RELAX = [(14, 22), (18, 26), (22, 30), (26, 34)]
GRIP = [(72, 88), (76, 88), (78, 88), (80, 88)]
POINT = [(2, 4), (80, 95), (84, 95), (88, 95)]
OPEN = [(4, 10), (3, 8), (4, 10), (6, 14)]

# ============================================================ OLD ALDER
SKIN = (.56, .30, .165); ROSE = (.52, .135, .085); HAIR = (.66, .63, .56)
SHIRT = (.56, .50, .38); STRIPE = (.10, .17, .24); LEATHER = (.17, .068, .028); TROU = (.075, .085, .080); BOOT = (.030, .020, .016)

def alder_head_full(p):
    q = mir(p)
    d = ellipsoid(p, (0, .025, .275), (.128, .148, .135))
    d = smin(d, ellipsoid(p, (0, -.030, .165), (.106, .108, .125)), .055)
    d = smin(d, ellipsoid(q, (.064, -.095, .163), (.042, .040, .036)), .028)          # cheeks
    d = smin(d, cone(q, (.012, -.130, .262), (.088, -.098, .257), .020, .019), .020)   # brow ridge
    d = smin(d, chain(p, [(0, -.118, .258, .015), (0, -.158, .222, .019), (0, -.196, .180, .031)], .02), .014)   # nose
    d = smin(d, sphere(q, (.024, -.168, .166), .0185), .010)
    d = smin(d, ellipsoid(p, (0, -.088, .072), (.062, .052, .046)), .030)             # chin
    d = smin(d, sphere(p, (0, -.130, .064), .017), .018)
    d = smin(d, ellipsoid(q, (.088, -.022, .105), (.030, .050, .045)), .030)          # jowls
    ear = cut(ellipsoid(q, (.128, .012, .208), (.017, .038, .056)), ellipsoid(q, (.146, -.004, .212), (.012, .021, .034)), .008)
    d = smin(d, ear, .012)
    d = cut(d, sphere(q, (.049, -.106, .218), .0415), .007)                            # sockets
    d = cut(d, sphere(q, (.012, -.190, .1515), .0065), .005)                           # nostrils
    d = cut(d, chain(q, [(.036, -.178, .172, .0035), (.062, -.146, .143, .0045), (.072, -.120, .108, .003)], .004), .008)  # folds
    for z, w in ((.318, .062), (.336, .050), (.353, .034)):                             # brow furrows
        x = np.abs(p[..., 0]); s = np.hypot((p[..., 2] - z - .008 * np.cos(p[..., 0] * 40)), np.maximum(x - w, 0))
        d = np.where(p[..., 1] < 0, smax(d, -(np.maximum(s, np.abs(d) * .55) - .0008), .007), d)
    for dz in (.012, 0, -.012):                                                          # crow's feet
        d = cut(d, cone(q, (.094, -.080, .213 + dz), (.110, -.050, .213 + dz * 2.2), .0030, .0015), .004)
    return smin(d, cone(p, (0, .012, .0), (0, .005, .10), .046, .052), .02)
A_JAW = ((0, -.10, .072), (.050, .110, .046))
A_MOUTH = .118
def alder_head(p):
    d = alder_head_full(p)
    c, h = A_JAW
    return cut(d, box(p, c, (h[0] + .0035, h[1], h[2] + .0035), .004), .002)
def alder_jaw(p):     # origin = hinge
    q = p + V(0, -.005, .10); c, h = A_JAW
    d = smax(alder_head_full(q), box(q, c, h, .006), .004)
    d = smax(d, -(q[..., 1] + 0) - .125, .004) if False else d
    m = ellipsoid(q, (0, -.082, .128), (.036, .046, .020))                              # hollowed mouth
    return cut(d, m, .003)
def alder_head_col(p, n):
    q = np.abs(p[:, 0])
    ck = soft(np.linalg.norm((np.c_[q, p[:, 1:]] - V(.068, -.118, .160)) / V(1, 1, .85), axis=1) - .030, .035)
    ns = soft(np.linalg.norm(p - V(0, -.215, .172), axis=1) - .030, .030)
    c = np.tile(np.array(SKIN, np.float32), (len(p), 1))
    w = np.maximum(ck * .75, ns * .85)[:, None]; c = c * (1 - w) + np.array(ROSE) * w
    sk = soft(np.linalg.norm(np.c_[q, p[:, 1:]] - V(.049, -.106, .218), axis=1) - .050, .016)[:, None] * .55
    c = c * (1 - sk) + np.array((.17, .075, .05)) * sk
    a = np.full(len(p), .66) + .2 * np.maximum(w[:, 0], sk[:, 0])
    a[p[:, 2] < .045] = 0
    return c, a

def hair_tufts(p):
    q = mir(p); d = None
    for (a, b, r0, r1) in [((.112, .045, .262), (.158, .075, .285), .034, .012), ((.118, .055, .232), (.176, .080, .235), .036, .012),
                           ((.112, .065, .198), (.160, .098, .180), .034, .010), ((.080, .110, .225), (.110, .160, .205), .042, .014),
                           ((.040, .130, .20), (.045, .176, .168), .045, .015), ((.085, .085, .265), (.125, .125, .285), .036, .012)]:
        e = cone(q, a, b, r0, r1); d = e if d is None else smin(d, e, .012)
    g = np.sin(np.arctan2(p[..., 1] - .03, q[..., 0]) * 26 + p[..., 2] * 70) * .0028
    return d + g
def moustache(p):
    q = mir(p)
    d = chain(q, [(.010, -.020, .010, .0155), (.036, -.018, -.002, .0185), (.066, .006, -.018, .0135), (.092, .030, -.012, .0075), (.103, .036, .006, .0035)], .012)
    return d + np.sin((q[..., 2] * 1.0 + q[..., 0] * .55) * 620) * .0011
def alder_brow(s):
    def f(p):
        d = chain(p, [(-s * .036, -.004, -.004, .0095), (0, -.010, .006, .0135), (s * .036, .006, .003, .0085), (s * .053, .018, -.006, .004)], .010)
        return d + np.sin((p[..., 0] * s - p[..., 2] * .8) * 560) * .0011
    return f

def alder_body(p):
    d = ellipsoid(p, (0, -.045, .125), (.158, .135, .150))
    d = smin(d, ellipsoid(p, (0, .000, .290), (.158, .118, .170)), .06)
    d = smin(d, cone(p, (-.135, .02, .392), (.135, .02, .392), .062, .062), .045)
    return smin(d, ellipsoid(p, (0, .075, .345), (.125, .080, .125)), .05)
def alder_torso(p):
    b = alder_body(p)
    f1 = .004 * np.sin(p[..., 2] * 90 + np.sin(p[..., 0] * 22) * 2) * np.clip((np.abs(p[..., 0]) - .10) / .04, 0, 1)
    d = b + f1
    bib = smax(smax(b - .013, np.abs(p[..., 0]) - (.092 + (.33 - p[..., 2]) * .16), .004), smax(p[..., 2] - .325, p[..., 1] + .02, .004), .004)
    pocket = smax(b - .019, box(p, (.0, -.15, .225), (.048, .12, .038), .008), .003)
    strap = smax(smax(b - .010, np.abs(np.abs(p[..., 0]) - .080) - .015, .003), .315 - p[..., 2], .004)
    knot = smax(b - .012, np.abs(p[..., 2] - .035) - .013, .004)
    d = smin(np.minimum(np.minimum(bib, pocket), np.minimum(strap, knot)), d, .0015)
    collar = cone(mir(p), (.0, -.108, .425), (.066, -.030, .462), .017, .020)
    collar = smin(collar, cone(mir(p), (.066, -.03, .462), (.0, .05, .47), .020, .020), .01)
    d = smin(d, collar, .004)
    d = cut(d, sphere(p, (0, -.035, .50), .058), .006)
    for s in (-1, 1): d = cut(d, sphere(p, (s * .205, .02, .395), .057), .006)
    return smax(d, -p[..., 2] + .004, .02)
def alder_torso_col(p, n):
    b = alder_body(p); x = np.abs(p[:, 0])
    c = np.tile(np.array(SHIRT, np.float32), (len(p), 1))
    st = (np.abs(((p[:, 0] * 1 + .5) / .026) % 1 - .5) < .13); c[st] = STRIPE
    ap = (b > .0075) & ~((p[:, 2] > .40) & (x < .09) & (p[:, 1] < .06) & (b > .012))
    c[ap] = LEATHER
    stitch = ap & (np.abs(b - .013) < .004) & (np.abs(p[:, 2] - .312) < .0022) & ((p[:, 0] / .010) % 1 < .55); c[stitch] = (.5, .38, .2)
    stp = ap & (b > .0165) & (np.abs(p[:, 2] - .254) < .002) & ((p[:, 0] / .009) % 1 < .55); c[stp] = (.5, .38, .2)
    return c, np.full(len(p), .95)
def alder_pelvis(p):
    d = ellipsoid(p, (0, -.005, .0), (.142, .112, .078))
    d = smin(d, ellipsoid(mir(p), (.072, 0, -.02), (.066, .072, .060)), .03)
    return smax(d, -.0 + p[..., 2] - .062, .01)
def alder_apron(p):      # hinged leather skirt, origin at waist
    z = -p[..., 2]; fl = 1 + z * .55
    e = (np.hypot(p[..., 0] / (.168 * fl), (p[..., 1] - .0) / (.150 * fl)) - 1) * .15
    e = e + .006 * np.sin(p[..., 0] * 48) * np.clip(z / .25, 0, 1)
    d = np.abs(e) - .0065
    d = smax(d, p[..., 1] + .045, .006)
    r = box(p, (0, -.15, -.150), (.142, .22, .172), .035)
    return smax(d, r, .005)

def sleeve(L, r0, r1, col_ball, folds=.0035):
    def f(p):
        d = smin(sphere(p, (0, 0, 0), r0 * 1.02), cone(p, (0, 0, -.02), (0, 0, -L * .72), r0 * .93, r1), .02)
        d = d + folds * np.sin(p[..., 2] * 115 + 2.2 * np.sin(np.arctan2(p[..., 1], p[..., 0]) * 2))
        d = smin(d, torus(p, (0, 0, -L * .72), r1 * .92, r1 * .30), .004)
        d = smin(d, torus(p, (0, 0, -L * .72 - r1 * .34), r1 * .86, r1 * .24), .003)
        d = np.minimum(d, cone(p, (0, 0, -L * .7), (0, 0, -L + r1 * .45), r1 * .62, r1 * .60))
        return smin(d, fork(p, -L, r1 * .70, r1 * .78), .004)
    return f
def forearm(L, r0, r1):
    def f(p):
        d = tongue(p, r0 * .82, r0 * .92)
        b = cone(p, (0, 0, -r0 * 1.25), (0, 0, -L * .86), r0 * .92, r1)
        b = smin(b, ellipsoid(p, (0, .002, -L * .34), (r0 * 1.03, r0 * 1.10, L * .27)), .015)
        d = smin(d, b, .008)
        return cut(d, sphere(p, (0, 0, -L), r1 * .98), .003)
    return f
def thigh(L, r0, r1):
    def f(p):
        d = smin(sphere(p, (0, 0, 0), r0), cone(p, (0, 0, -.02), (0, 0, -L + r1 * 1.15), r0 * .96, r1), .02)
        d = d + .0028 * np.sin(p[..., 2] * 88 + 2 * np.sin(np.arctan2(p[..., 1], p[..., 0]) * 2 + 1))
        return smin(d, fork(p, -L, r1 * .82, r1 * .88), .006)
    return f
def shin(L, r0, r1, cuff=True):
    def f(p):
        d = smin(tongue(p, r0 * .95, r0 * 1.0), cone(p, (0, 0, -r0 * 1.35), (0, 0, -L * .84), r0 * .97, r1), .01)
        if cuff: d = smin(d, torus(p, (0, 0, -L * .84), r1 * .92, r1 * .27), .003)
        return np.minimum(d, cone(p, (0, 0, -L * .8), (0, 0, -L), r1 * .5, r1 * .42))
    return f
def boot(k, h, lace=True):
    """origin ankle, sole at z=-h"""
    def f(p):
        q = p / k; H = h / k
        d = cone(q, (0, .006, .012), (0, .004, -H + .040), .040, .040)
        d = smin(d, ellipsoid(q, (0, -.070, -H + .034), (.044, .066, .036)), .026)
        d = smin(d, ellipsoid(q, (0, .018, -H + .034), (.040, .044, .036)), .02)
        d = smin(d, torus(q, (0, .006, .014), .036, .010), .004)
        for i in range(3): d = smin(d, cone(q, (-.020, -.046 - i * .013, -H + .078 - i * .009), (.020, -.049 - i * .013, -H + .078 - i * .009), .0035, .0035), .002)
        so = smin(ellipsoid(q * V(1, 1, 0) + V(0, 0, 0), (0, -.070, 0), (.049, .072, 1)), ellipsoid(q * V(1, 1, 0), (0, .020, 0), (.043, .046, 1)), .03)
        sole = smax(so, np.abs(q[..., 2] + H - .008) - .008, .003)
        arch = box(q, (0, -.018, -H), (.08, .018, .0075), .003)
        d = np.minimum(smax(d, -q[..., 2] - H + .012, .003), cut(sole, arch, .003))
        return cut(d, cyl(q, (0, .006, .02), .026, .02), .003) * k
    return f

# ============================================================ PIP
def pip_head_full(p):
    q = mir(p)
    d = ellipsoid(p, (0, .008, .195), (.146, .143, .142))
    d = smin(d, ellipsoid(p, (0, -.022, .115), (.120, .114, .095)), .05)
    d = smin(d, ellipsoid(q, (.070, -.088, .118), (.045, .040, .038)), .03)
    d = smin(d, chain(p, [(0, -.135, .160, .011), (0, -.160, .139, .0195)], .01), .012)
    d = smin(d, ellipsoid(p, (0, -.090, .045), (.050, .042, .032)), .03)
    ear = cut(ellipsoid(q, (.142, .012, .150), (.016, .031, .038)), ellipsoid(q, (.158, .000, .152), (.011, .017, .022)), .006)
    d = smin(d, ear, .010)
    d = cut(d, sphere(q, (.060, -.090, .188), .0525), .007)
    return smin(d, cone(p, (0, .01, .0), (0, .005, .07), .030, .036), .015)
P_JAW = ((0, -.10, .046), (.043, .110, .038))
P_MOUTH = .084
def pip_head(p):
    c, h = P_JAW
    return cut(pip_head_full(p), box(p, c, (h[0] + .003, h[1], h[2] + .003), .003), .002)
def pip_jaw(p):
    q = p + V(0, -.005, .072); c, h = P_JAW
    d = smax(pip_head_full(q), box(q, c, h, .005), .003)
    return cut(d, ellipsoid(q, (0, -.082, .094), (.031, .040, .016)), .003)
def pip_head_col(p, n):
    q = np.c_[np.abs(p[:, 0]), p[:, 1:]]
    c = np.ones((len(p), 3), np.float32); a = np.zeros(len(p), np.float32)
    ck = soft(np.linalg.norm(q - V(.084, -.112, .112), axis=1) - .022, .022); c[:] = (.60, .16, .10); a = np.maximum(a, ck * .72)
    ns = soft(np.linalg.norm(p - V(0, -.176, .139), axis=1) - .014, .016); a = np.maximum(a, ns * .60)
    rng = np.random.default_rng(5)
    for i in range(9):
        fx = rng.uniform(.030, .078); fz = rng.uniform(.126, .143); w = (np.hypot(q[:, 0] - fx, q[:, 2] - fz) < .0030) & (p[:, 1] < -.05) & ((p[:, 0] > 0) == (i % 2 == 0))
        c[w] = (.25, .09, .035); a[w] = .95
    # drawn mouth corners
    w = (np.abs(p[:, 2] - P_MOUTH - (q[:, 0] - .044) * .7) < .0022) & (q[:, 0] > .044) & (q[:, 0] < .056) & (p[:, 1] < -.05); c[w] = (.22, .06, .04); a[w] = .95
    return c, a
def pip_hair(p):
    d = None
    for (pts) in [[(-.02, -.02, .330, .034), (.030, -.075, .352, .028), (.070, -.120, .338, .017), (.084, -.140, .318, .005)],
                  [(.02, .02, .332, .038), (.075, -.02, .335, .028), (.118, -.055, .305, .013), (.126, -.068, .285, .004)],
                  [(-.03, .01, .328, .038), (-.078, -.045, .322, .027), (-.108, -.082, .292, .013), (-.108, -.092, .272, .004)],
                  [(0, .06, .315, .048), (.0, .125, .265, .042), (.0, .155, .185, .030), (.0, .165, .135, .008)],
                  [(.06, .05, .30, .042), (.115, .07, .235, .032), (.130, .078, .165, .010)], [(-.06, .05, .30, .042), (-.115, .07, .235, .032), (-.130, .078, .165, .010)],
                  [(0, .03, .345, .026), (-.022, .02, .388, .016), (-.004, -.004, .416, .006)]]:
        e = chain(p, pts, .012); d = e if d is None else smin(d, e, .010)
    d = smin(d, smax(ellipsoid(p, (0, .012, .200), (.153, .152, .147)), .245 - p[..., 2] - np.clip(p[..., 1] * -.45, -.09, .03) + 0, .01), .012)
    return d + .0018 * np.sin(np.arctan2(p[..., 0] - .01, p[..., 1] + .02) * 30 + p[..., 2] * 40)
def pip_brow(s):
    return lambda p: chain(p, [(-s * .026, .000, -.003, .0055), (0, -.006, .003, .0070), (s * .028, .008, -.003, .0040)], .006)
def pip_body(p):
    d = ellipsoid(p, (0, -.004, .085), (.088, .073, .095))
    d = smin(d, ellipsoid(p, (0, 0, .165), (.080, .062, .080)), .03)
    return smin(d, cone(p, (-.070, 0, .200), (.070, 0, .200), .034, .034), .025)
def pip_torso(p):
    b = pip_body(p)
    bib = smax(smax(b - .009, np.abs(p[..., 0]) - .056, .003), smax(p[..., 2] - .160, p[..., 1] + .01, .003), .003)
    low = smax(b - .009, p[..., 2] - (.092 + np.clip(p[..., 1], -.02, .02)), .004)
    strap = smax(smax(b - .008, np.abs(np.abs(p[..., 0]) - .042) - .0095, .002), .150 - p[..., 2], .003)
    btn = np.minimum(cyl(p, (.042, -.0745, .150), .0085, .012, 1, .002), cyl(p, (-.042, -.0745, .150), .0085, .012, 1, .002))
    pk = smax(b - .013, box(p, (0, -.08, .112), (.026, .06, .021), .005), .002)
    d = np.minimum(np.minimum(np.minimum(b, bib), np.minimum(low, strap)), np.minimum(btn, pk))
    d = smin(d, smin(torus(p * V(1, 1.12, 1), (0, -.004, .238), .049, .0165), torus(p * V(1, 1.1, 1), (0, -.006, .222), .055, .0145), .006), .004)
    kn = chain(p, [(.008, -.066, .222, .0135), (.022, -.078, .195, .012), (.030, -.080, .160, .015)], .006)
    kn = np.minimum(kn, chain(p, [(.004, -.066, .222, .0135), (-.006, -.080, .198, .011), (-.012, -.083, .172, .013)], .006))
    d = smin(d, kn, .003)
    d = cut(d, sphere(p, (0, -.01, .262), .040), .004)
    for s in (-1, 1): d = cut(d, sphere(p, (s * .108, 0, .200), .031), .004)
    return smax(d, -p[..., 2] + .003, .012)
DUNG = (.045, .135, .185); SCARF = (.42, .040, .028)
def pip_torso_col(p, n):
    b = pip_body(p); c = np.tile(np.array(DUNG, np.float32), (len(p), 1)); a = np.where(b > .0045, .95, 0.)
    btn = (np.hypot(np.abs(p[:, 0]) - .042, p[:, 2] - .150) < .0095) & (p[:, 1] < -.03); c[btn] = (.55, .36, .12)
    sc = ((p[:, 2] > .205) & (np.hypot(p[:, 0], p[:, 1]) < .074) & (b > -.01)) | ((p[:, 1] < -.064) & (p[:, 2] > .13) & (b > .0135) & (np.abs(p[:, 0]) < .05) & ~btn)
    c[sc] = SCARF; a[sc] = .96
    dots = sc & (np.linalg.norm((p / .013) % 1 - .5, axis=1) < .24); c[dots] = (.7, .6, .42)
    return c, a

def lid_sdf(r):
    return lambda p: smax(np.abs(np.linalg.norm(p, axis=-1) - (r + .0042)) - .0020, -p[..., 2], .001)

SPECS = {
 "alder": dict(
    root=.80, hip=(.072, 0, -.02), thigh=.36, shin=.34, foot=.08, waist=(0, 0, .05), sh=(.205, .02, .395), ua=.25, fa=.23, neck=(0, -.035, .455), k=1.18,
    eye=(.049, -.106, .218), er=.033, jaw=(0, .005, .10), brow=(.050, -.141, .272), lid_open=-30, lid_shut=34, strh=(.098, .02, .372)),
 "pip": dict(
    root=.40, hip=(.045, 0, -.015), thigh=.175, shin=.16, foot=.05, waist=(0, 0, .02), sh=(.108, 0, .200), ua=.135, fa=.125, neck=(0, -.005, .235), k=.74,
    eye=(.060, -.090, .188), er=.043, jaw=(0, .005, .072), brow=(.060, -.150, .247), lid_open=-50, lid_shut=36, strh=(.09, .01, .310)),
}

class Puppet:
    def __init__(s, kind, L, name=None, hands=("relax", "relax"), strings=True, tint=None, coll=None):
        s.kind = kind; s.S = SPECS[kind]; s.name = name or kind; s.L = L; s.j = {}; s.rest = {}; s.coll = coll
        s.strings = []; S = s.S
        if L is None: s.attach(); return
        s.empty("root", None, (0, 0, S["root"]))
        getattr(s, "build_" + kind)(L)
        s.H = {}
        if strings: s.make_strings()
    def attach(s):
        """bind to an already-built puppet in the open .blend"""
        n = s.name + "."
        for o in bpy.data.objects:
            if o.name.startswith(n):
                k = o.name[len(n):]
                if k.startswith("str"): s.strings.append((k[3:], o))
                else: s.j[k] = o; s.rest[k] = Vector(o["rest"])
        s.anchors()
    def anchors(s):
        S = s.S; h = S["strh"]
        s.anch = {k: (p, Vector(l)) for k, (p, l) in {"hR": ("head", (-h[0], h[1], h[2])), "hL": ("head", h), "wR": ("faR", (0, 0, -S["fa"] * .88)), "wL": ("faL", (0, 0, -S["fa"] * .88)),
             "kR": ("thR", (0, -.03, -S["thigh"] * .93)), "kL": ("thL", (0, -.03, -S["thigh"] * .93)), "sR": ("torso", (-S["sh"][0] * .72, S["sh"][1], S["sh"][2] + .055)), "sL": ("torso", (S["sh"][0] * .72, S["sh"][1], S["sh"][2] + .055))}.items()}
    # -- scene graph -----------------------------------------------------------
    def reg(s, nm, ob, parent, loc):
        ob.name = f"{s.name}.{nm}"; ob.rotation_mode = 'QUATERNION'
        if parent: ob.parent = s.j[parent]
        ob.location = loc; ob["rest"] = tuple(loc); s.j[nm] = ob; s.rest[nm] = Vector(loc); return ob
    def empty(s, nm, parent, loc):
        o = bpy.data.objects.new(nm, None); (s.coll or bpy.context.scene.collection).objects.link(o); o.empty_display_size = .03
        return s.reg(nm, o, parent, loc)
    def part(s, nm, parent, loc, fn, lo, hi, vox, mat, color=None, **k):
        return s.reg(nm, carve(nm, fn, lo, hi, vox, mat, color, seed=len(s.j), coll=s.coll, **k), parent, loc)
    def hardware(s, nm, parent, loc, vf, mat):
        return s.reg(nm, make_mesh(nm, *vf, mat, coll=s.coll), parent, loc)
    def pin(s, nm, parent, loc, r, w):
        v, f = lathe([(0, -w), (r * .8, -w), (r, -w + r * .3), (r, w - r * .3), (r * .8, w), (0, w)], 14)
        s.hardware(nm, parent, loc, (v @ rot(ry=math.pi / 2).T, f), s.L.brass)
    def face(s, L, skin, eye, lidcol, cov):
        S = s.S
        for sd, t in ((R_, "R"), (L_, "L")):
            e = (S["eye"][0] * sd, S["eye"][1], S["eye"][2]); r = S["er"]
            a = np.linspace(-np.pi / 2, np.pi / 2, 28)
            v, f = lathe([(r * math.cos(x), r * math.sin(x)) for x in a], 40)
            s.hardware("eye" + t, "head", e, (v, f), eye)
            R = r + .009
            s.part("lid" + t, "head", e, lid_sdf(r), (-R, -R, -.004), (R, R, R), .0019, skin, lambda p, n: (np.tile(np.array(lidcol, np.float32), (len(p), 1)), np.full(len(p), cov)), gouge=.0003, cell=.01)
    def limbs(s, L, dims, arm_mat, sleeve_col, fore_col, leg_col, boot_col, hands, bare_ball=True):
        S = s.S; ur0, ur1, fr0, fr1, tr0, tr1, sr0, sr1, bk = dims; vx = S.get("vx", .0026 if s.kind == "alder" else .0019); m = S.get("lim", 1.0)
        full = lambda col, z=None, cv=.95: (lambda p, n: (np.tile(np.array(col, np.float32), (len(p), 1)), np.where(p[:, 2] > (z if z is not None else -9), cv, 0.)))
        for sd, t in ((R_, "R"), (L_, "L")):
            sh = (S["sh"][0] * sd, S["sh"][1], S["sh"][2])
            s.part("ua" + t, "torso", sh, sleeve(S["ua"], ur0, ur1, 0), (-.08 * m, -.08 * m, -S["ua"] - .05 * m), (.08 * m, .08 * m, .07 * m), vx, arm_mat, full(sleeve_col, -S["ua"] * .72 - ur1 * .66))
            s.part("fa" + t, "ua" + t, (0, 0, -S["ua"]), forearm(S["fa"], fr0, fr1), (-.06 * m, -.06 * m, -S["fa"] - .01), (.06 * m, .06 * m, .05 * m), vx, arm_mat, full(fore_col[0], -9, .62) if fore_col else None, cell=.013)
            s.pin("pinE" + t, "ua" + t, (0, 0, -S["ua"]), ur1 * .20, ur1 * .84)
            hd = s.empty("ha" + t, "fa" + t, (0, 0, -S["fa"]))
            for hn, curl in (("relax", RELAX), ("grip", GRIP), ("point", POINT), ("open", OPEN)):
                if hn not in hands[t]: continue
                s.part(f"ha{t}_{hn}", "ha" + t, (0, 0, 0), hand_sdf(sd, curl, S["k"]), [x * S["k"] for x in (-.10, -.08, -.18)], [x * S["k"] for x in (.10, .06, .03)], S.get("vx", .0026 if s.kind == "alder" else .0020) * .81, arm_mat, full(fore_col[0], -9, .62) if fore_col else None, gouge=.0008, cell=.010)
            hp = (S["hip"][0] * sd, *S["hip"][1:])
            s.part("th" + t, "pelvis", hp, thigh(S["thigh"], tr0, tr1), (-.09 * m, -.09 * m, -S["thigh"] - .06 * m), (.09 * m, .09 * m, .08 * m), vx * 1.15, arm_mat, full(leg_col))
            s.part("sn" + t, "th" + t, (0, 0, -S["thigh"]), shin(S["shin"], sr0, sr1), (-.07 * m, -.07 * m, -S["shin"] - .02), (.07 * m, .07 * m, .06 * m), vx * 1.1, arm_mat, full(leg_col, -S["shin"] * .84 - sr1 * .3))
            s.pin("pinK" + t, "th" + t, (0, 0, -S["thigh"]), tr1 * .20, tr1 * .95)
            s.part("ft" + t, "sn" + t, (0, 0, -S["shin"]), boot(bk, S["foot"]), (-.07 * bk, -.16 * bk, -S["foot"] - .004), (.07 * bk, .08 * bk, .035 * max(1, bk * .8)), vx, arm_mat, full(boot_col))
    # -- characters --------------------------------------------------------------
    def build_alder(s, L):
        S = s.S; flat = lambda col, a=.95: (lambda p, n: (np.tile(np.array(col, np.float32), (len(p), 1)), np.full(len(p), a)))
        s.part("pelvis", "root", (0, 0, 0), alder_pelvis, (-.16, -.14, -.12), (.16, .14, .09), .003, L.skin, flat(TROU))
        s.part("torso", "pelvis", S["waist"], alder_torso, (-.24, -.22, -.02), (.24, .20, .50), .0026, L.skin, alder_torso_col, gouge=.0014, cell=.022)
        s.part("apron", "pelvis", (0, 0, .06), alder_apron, (-.25, -.25, -.35), (.25, 0, .05), .0032, L.skin, flat(LEATHER), gouge=.0016, cell=.024)
        s.part("head", "torso", S["neck"], alder_head, (-.17, -.25, -.01), (.17, .20, .43), .0019, L.skin, alder_head_col, gouge=.0012, cell=.0135)
        s.part("jaw", "head", S["jaw"], alder_jaw, (-.06, -.17, -.10), (.06, .02, .03), .0017, L.skin, flat(SKIN, .66), gouge=.0009, cell=.012)
        s.part("hair", "head", (0, 0, 0), hair_tufts, (-.21, -.02, .12), (.21, .21, .33), .0024, L.birch, flat(HAIR, .92), gouge=.0008)
        s.part("stache", "head", (0, -.158, .136), moustache, (-.12, -.05, -.05), (.12, .06, .04), .0015, L.birch, flat(HAIR, .92), gouge=.0005, cell=.01)
        for sd, t in ((R_, "R"), (L_, "L")):
            b = S["brow"]; s.part("brow" + t, "head", (b[0] * sd, b[1], b[2]), alder_brow(sd), (-.07, -.035, -.03), (.07, .035, .035), .0015, L.birch, flat(HAIR, .92), gouge=.0005, cell=.01)
        s.face(L, L.skin, L.eye_a, (.40, .185, .10), .92)
        # wire spectacles low on the nose
        for sd in (-1, 1):
            a = np.linspace(0, 2 * np.pi, 41); s.hardware(f"rim{sd}", "head", (sd * .047, -.183, .196), tube(np.c_[.034 * np.cos(a), np.abs(np.cos(a)) * 0 + sd * .004 * np.cos(a), .030 * np.sin(a)], .0021), L.brass)
            s.hardware(f"temple{sd}", "head", (0, 0, 0), tube([(sd * .080, -.180, .200), (sd * .108, -.140, .210), (sd * .126, -.06, .226), (sd * .134, .02, .236)], .0019), L.brass)
        s.hardware("bridge", "head", (0, -.188, .204), tube([(-.014, .004, 0), (-.006, -.010, .008), (.006, -.010, .008), (.014, .004, 0)], .0021), L.brass)
        s.limbs(L, (.056, .046, .038, .025, .066, .050, .047, .040, 1.12), L.skin, SHIRT, [SKIN], TROU, BOOT, {"R": ("relax", "grip"), "L": ("relax", "grip", "open")})
    def build_pip(s, L):
        S = s.S; flat = lambda col, a=.95: (lambda p, n: (np.tile(np.array(col, np.float32), (len(p), 1)), np.full(len(p), a)))
        s.part("pelvis", "root", (0, 0, 0), lambda p: smin(ellipsoid(p, (0, 0, .0), (.082, .068, .045)), ellipsoid(mir(p), (.044, 0, -.012), (.040, .046, .036)), .02), (-.1, -.09, -.07), (.1, .09, .06), .0022, L.birch, flat(DUNG))
        s.part("torso", "pelvis", S["waist"], pip_torso, (-.13, -.11, -.01), (.13, .10, .27), .0018, L.birch, pip_torso_col, gouge=.0009, cell=.014)
        s.part("head", "torso", S["neck"], pip_head, (-.18, -.20, -.01), (.18, .17, .35), .0019, L.birch, pip_head_col, gouge=.0010, cell=.0135)
        s.part("jaw", "head", S["jaw"], pip_jaw, (-.05, -.15, -.08), (.05, .02, .025), .0015, L.birch, None, gouge=.0007, cell=.011)
        s.part("hair", "head", (0, 0, 0), pip_hair, (-.17, -.17, .10), (.17, .20, .43), .0022, L.birch, flat((.20, .062, .022), .94), gouge=.0010, cell=.012)
        for sd, t in ((R_, "R"), (L_, "L")):
            b = S["brow"]; s.part("brow" + t, "head", (b[0] * sd, b[1], b[2]), pip_brow(sd), (-.045, -.02, -.015), (.045, .02, .018), .0012, L.birch, flat((.20, .062, .022), .94), gouge=.0003, cell=.01)
        s.face(L, L.birch, L.eye_p, (.62, .36, .20), .35)
        s.limbs(L, (.030, .0265, .0235, .0165, .037, .031, .030, .027, .66), L.birch, (.5, .42, .28), None, DUNG, (.16, .055, .025), {"R": ("relax", "point"), "L": ("relax", "open")})
    # -- strings -----------------------------------------------------------------
    def make_strings(s):
        r = .0016; s.anchors(); A = s.anch
        for k, (p, loc) in A.items():
            if k[0] in "hs":
                a = np.linspace(0, 2 * np.pi, 17); s.hardware("eyelet" + k, p, loc, tube(np.c_[.006 * np.cos(a), 0 * a, .006 * np.sin(a)], .0016, 6), s.L.brass)
            v, f = lathe([(1, 0), (1, 1)], 6); v[:, :2] *= r
            o = make_mesh(f"{s.name}.str{k}", v, f, s.L.string, coll=s.coll); o.rotation_mode = 'QUATERNION'
            s.strings.append((k, o))
    def aim_strings(s, targets):
        """targets: dict key->world point (or a single point / callable)"""
        for k, o in s.strings:
            t = targets(k) if callable(targets) else targets
            if t is None: o.scale = (0, 0, 0); continue
            p, loc = s.anch[k]; a = s.j[p].matrix_world @ loc; d = Vector(t) - a
            o.location = a; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); o.scale = (1, 1, d.length)
    # -- pose --------------------------------------------------------------------
    def hand(s, side, kind):
        for n, o in s.j.items():
            if n.startswith(f"ha{side}_"): o.hide_render = o.hide_viewport = not n.endswith(kind)
    def set(s, nm, rx=0, ry=0, rz=0, dloc=(0, 0, 0)):
        if nm not in s.j: return
        o = s.j[nm]; o.rotation_quaternion = Euler((D(rx), D(ry), D(rz)), 'XYZ').to_quaternion(); o.location = s.rest[nm] + Vector(dloc)
    def place(s, x, y, z=None, rz=0, rx=0, ry=0):
        o = s.j["root"]; o.location = (x, y, s.S["root"] if z is None else z); o.rotation_quaternion = Euler((D(rx), D(ry), D(rz)), 'XYZ').to_quaternion()
    def look(s, jaw=0, blink=0, yaw=0, pitch=0, brow=0, worry=0, furrow=0):
        """jaw 0..1, blink 0..1, gaze degrees (pitch + = up), brow raise -1..1"""
        S = s.S; s.set("jaw", rx=jaw * (25 if s.kind == "alder" else 20))
        for sd, t in ((R_, "R"), (L_, "L")):
            s.set("eye" + t, rx=-pitch, rz=yaw)
            op = S["lid_open"] - max(pitch, 0) * .5 + max(-pitch, 0) * .6
            s.set("lid" + t, rx=op + (S["lid_shut"] - op) * blink)
            s.set("brow" + t, ry=sd * (worry * 17 - furrow * 15), dloc=(-sd * furrow * .004, -abs(brow) * .000, brow * (.013 if s.kind == 'alder' else .006) - furrow * .007))
    def arm_ik(s, side, target, pole=(0, .3, -1), hand_rot=(0, 0, 0)):
        """place wrist at world target"""
        S = s.S; u = s.j["ua" + side]; T = u.parent.matrix_world; o = T @ s.rest["ua" + side]
        t = Vector(target) - o; a, b = S["ua"], S["fa"]; d = min(max(t.length, abs(a - b) + .02), a + b - .004); x = t.normalized()
        pv = Vector(pole); y = (pv - x * pv.dot(x)).normalized()
        ca = (a * a + d * d - b * b) / (2 * a * d); sa = math.sqrt(max(0, 1 - ca * ca))
        ud = x * ca + y * sa; el = o + ud * a; fd = (o + x * d - el).normalized()
        ax = fd.cross(ud); ax = ax.normalized() if ax.length > 1e-5 else Vector((1, 0, 0))     # flexion about local X (negative)
        z = -ud; yy = z.cross(ax)
        M = Matrix((ax, yy, z)).transposed()
        u.rotation_quaternion = (T.to_3x3().normalized().inverted() @ M).to_quaternion(); u.location = s.rest["ua" + side]
        ang = math.acos(max(-1, min(1, ud.dot(fd))))
        s.set("fa" + side, rx=-math.degrees(ang)); s.set("ha" + side, *hand_rot)
    def hand_world(s, side, thumb, fwd):
        """orient hand: local -Y (thumb side) -> thumb, fingers (-Z) -> fwd, in world space"""
        o = s.j["ha" + side]; bpy.context.view_layer.update()
        T = o.parent.matrix_world.to_3x3().normalized()
        y = -Vector(thumb).normalized(); z = -Vector(fwd); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
        o.rotation_quaternion = (T.inverted() @ Matrix((x, y, z)).transposed()).to_quaternion()
    def neutral(s):
        for n in s.j:
            if n != "root": s.set(n)
        for sd, t in ((R_, "R"), (L_, "L")):
            s.set("ua" + t, rx=-4, ry=-sd * 9); s.set("fa" + t, rx=-16)
        s.look()
