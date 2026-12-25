"""Cast of THE HOBBIT recap: original designs taken from the 1937 text (coloured dwarf hoods,
bare-footed curly hobbit, tall blue pointed hat, red-gold dragon with a jewelled waistcoat)."""
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "src"))
import numpy as np, bpy
from mathutils import Vector, Matrix
from sculpt import *; from sculpt import V as V_
from materials import *
import puppet as PP
from puppet import *
pi = math.pi
flat = lambda col, a=.95: (lambda p, n: (np.tile(np.array(col, np.float32), (len(p), 1)), np.full(len(p), a)))
def sm(*ds, k=.01):
    d = ds[0]
    for e in ds[1:]: d = smin(d, e, k)
    return d
def scaled(fn, k): return lambda p: fn(p / k) * k

# =============================================================== heads
def human_head(p, nose=.7, jaw=1.0, ear=0.0, brow=1.0):
    """leaner face than the carver's: elves, men, wizard, dwarves.  nose/jaw/ear(point)/brow are style knobs"""
    q = mir(p)
    d = ellipsoid(p, (0, .022, .275), (.118, .142, .130))
    d = smin(d, ellipsoid(p, (0, -.030, .165), (.094 * jaw, .100, .122)), .05)
    d = smin(d, ellipsoid(q, (.060, -.090, .172), (.034, .034, .028)), .026)
    d = smin(d, cone(q, (.012, -.124, .258), (.084, -.096, .256), .017 * brow, .016 * brow), .018)
    n = nose; d = smin(d, chain(p, [(0, -.116, .250, .013), (0, -.140 - .018 * n, .215, .014 + .004 * n), (0, -.158 - .040 * n, .178, .016 + .013 * n)], .018), .012)
    d = smin(d, sphere(q, (.016 + .008 * n, -.146 - .020 * n, .166), .011 + .006 * n), .009)
    d = smin(d, ellipsoid(p, (0, -.090, .070), (.050 * jaw, .046, .040)), .030)
    d = smin(d, cone(q, (.0, -.128, .122), (.026, -.118, .120), .012, .007), .008)
    er = cut(ellipsoid(q, (.118, .012, .208), (.015, .032, .046)), ellipsoid(q, (.134, -.002, .212), (.011, .018, .028)), .007)
    if ear: er = smin(er, cone(q, (.120, .020, .230), (.135, .050, .230 + .07 * ear), .013, .003), .012)
    d = smin(d, er, .012)
    d = cut(d, sphere(q, (.049, -.106, .218), .0415), .007)
    return smin(d, cone(p, (0, .012, .0), (0, .005, .10), .040, .046), .02)
def head_col(skin, rose, shade=(.17, .075, .05), cov=.68):
    def f(p, n):
        q = np.c_[np.abs(p[:, 0]), p[:, 1:]]
        ck = soft(np.linalg.norm(q - V_(.066, -.112, .164), axis=1) - .026, .035); ns = soft(np.linalg.norm(p - V_(0, -.20, .172), axis=1) - .030, .030)
        c = np.tile(np.array(skin, np.float32), (len(p), 1)); w = np.maximum(ck * .65, ns * .7)[:, None]; c = c * (1 - w) + np.array(rose) * w
        sk = soft(np.linalg.norm(q - V_(.049, -.106, .218), axis=1) - .050, .016)[:, None] * .5; c = c * (1 - sk) + np.array(shade) * sk
        li = (np.abs(p[:, 2] - .1135 + .10 * q[:, 0] ** 2 / .05 * .3) < .0022) & (q[:, 0] < .040) & (p[:, 1] < -.08); c[li] = np.array(rose) * .35
        a = np.full(len(p), cov); a[li] = .95; a[p[:, 2] < .04] = 0; return c, a
    return f
def strands(p, f=520, a=.0013, sw=.5): return np.sin((p[..., 0] + sw * np.sin(p[..., 2] * 22) * .03) * f) * a
def beard_sdf(L=.30, w=.10, fork=False, moust=True, bulge=.055):
    """beard hanging from the jaw; head space.  L = length below chin"""
    def f(p):
        q = mir(p); z0 = .115; e = z0 - .06 - L
        d = ellipsoid(p, (0, -.075, .075), (w * .98, .066, .080))
        d = smin(d, chain(p, [(0, -.105, .06, w * .62), (0, -.125, .06 - L * .45, w * .66), (.012, -.115, .06 - L * .82, w * .40), (.02, -.105, e, .010)], .02), .03)
        if fork: d = smin(d, chain(q, [(.03, -.12, .03, w * .5), (.055, -.13, .06 - L * .6, w * .42), (.070, -.118, e, .008)], .02), .02)
        d = smin(d, cone(q, (.088, -.040, .195), (.086, -.055, .085), .020, .034), .025)
        d = cut(d, ellipsoid(p, (0, -.150, .127), (.034, .040, .010)), .006)
        d = cut(d, ellipsoid(q, (.0, -.060, .240), (.075, .110, .090)), .010)
        if moust: d = smin(d, chain(q, [(.008, -.172, .146, .016), (.040, -.165, .132, .019), (.075, -.140, .105, .014), (.090, -.125, .070, .004)], .012), .004)
        d = cut(d, cone(p, (0, .012, .0), (0, .005, .10), .030, .030), .004)
        return d + strands(p) + .0016 * np.sin(p[..., 2] * 60 + p[..., 0] * 90)
    return f
def mop_sdf(L=.20, front=.0, part=0.0):
    """straight-ish hair falling behind the ears to shoulder"""
    def f(p):
        q = mir(p); cap = smax(ellipsoid(p, (0, .030, .285), (.132, .152, .138)), .262 - p[..., 2] - np.clip(p[..., 1] * 1.6, -.10, .20) + front, .015)
        d = smin(cap, chain(q, [(.095, .045, .27, .046), (.108, .060, .17, .044), (.100, .070, .13 - L * .5, .038), (.088, .070, .13 - L, .012)], .02), .03)
        d = smin(d, chain(p, [(0, .13, .27, .055), (0, .135, .15, .062), (0, .115, .10 - L * .6, .055), (0, .10, .10 - L, .014)], .02), .04)
        return d + strands(p, 420, .0018)
    return f
def curls_sdf(seed=3, n=95):
    r = np.random.default_rng(seed); C = []
    while len(C) < n:
        v = r.normal(size=3); v /= np.linalg.norm(v)
        if v[2] < -.35 or (v[1] < -.25 and v[2] < .42): continue
        C.append((v * V_(.142, .142, .138) + V_(0, .012, .205), r.uniform(.022, .036), r.uniform(0, 6.28)))
    def f(p):
        d = smax(ellipsoid(p, (0, .012, .200), (.150, .149, .146)), .240 - p[..., 2] - np.clip(p[..., 1] * .9, -.05, .14), .01)
        for c, rr, a in C:
            q = p - c.astype(np.float32); e = np.linalg.norm(q, axis=-1) - rr; e = e + .0035 * np.sin(e * 330 + np.arctan2(q[..., 2], q[..., 0]) + a); d = smin(d, e, .006)
        return d
    return f
def hood_sdf(tip=.16, back=.09):
    def f(p):
        o = smin(ellipsoid(p, (0, .030, .265), (.156, .172, .162)), chain(p, [(0, .06, .38, .080), (0, .10, .43 + tip * .4, .045), (0, .15 + back, .43 + tip * .55, .020)], .02), .05)
        o = smin(o, ellipsoid(p, (0, .035, .080), (.168, .150, .085)), .05); o = smin(o, ellipsoid(p, (0, .02, .0), (.205, .165, .050)), .04)
        i = smin(ellipsoid(p, (0, .020, .262), (.136, .160, .146)), ellipsoid(p, (0, .01, .06), (.138, .125, .16)), .04)
        d = cut(o, i, .006)
        face = np.hypot(p[..., 0] / .118, (p[..., 2] - .185) / .172) - 1; d = smax(d, -smax(face * .11, p[..., 1] + .015, .01), .008)
        d = smax(d, -smax(np.abs(p[..., 0]) - .085 + (p[..., 2]) * .3, smax(p[..., 1] + .02, p[..., 2] - .10, .01), .01), .008)
        return d + .0024 * np.sin(p[..., 2] * 60 + 2.2 * np.sin(np.arctan2(p[..., 1], p[..., 0]) * 3))
    return f

# =============================================================== bodies
def robe_sdf(H, r0, r1, folds=.007, open_=0.0, cap=.0, nf=11):
    """bell robe hanging down from its origin"""
    def f(p):
        z = np.clip(-p[..., 2] / H, 0, 1); R = r0 + (r1 - r0) * z ** 1.25; a = np.arctan2(p[..., 1], p[..., 0])
        d = np.hypot(p[..., 0], p[..., 1] * 1.12) - R + folds * (.4 + z * 1.4) * np.sin(a * nf + 1.3 * np.sin(z * 5 + a * 2))
        d = smax(d, p[..., 2] - .03, .02); d = smax(d, -p[..., 2] - H, .008); return cut(d, smax(np.hypot(p[..., 0], p[..., 1] * 1.12) - R + .022, p[..., 2] + H * .35, .01), .005)
    return f
def torso_sdf(H, W, D_, sh, neck, belly=.0, belt=True, coat=0.0, shz=.45):
    """generic clothed torso, origin at waist, height H to the shoulders"""
    def body(p):
        d = ellipsoid(p, (0, -belly * .5, H * .30), (W * (.80 + belly), D_ * (.92 + belly * 1.4), H * .46)); d = smin(d, ellipsoid(p, (0, 0, H * .72), (W * .92, D_, H * .36)), H * .16)
        return smin(d, cone(p, (-sh * .68, .0, H), (sh * .68, .0, H), H * .13, H * .13), H * .10)
    def f(p):
        b = body(p); d = b + H * .008 * np.sin(p[..., 2] / H * 26 + 2 * np.sin(p[..., 0] / W * 4)) * np.clip((np.abs(p[..., 0]) - W * .5) / (W * .2), 0, 1)
        if belt: d = smin(d, smax(b - H * .030, np.abs(p[..., 2] - H * .10) - H * .045, .003), .002); d = np.minimum(d, smax(b - H * .050, box(p, (0, -D_, H * .10), (H * .065, D_, H * .062), .004), .003))
        if coat: d = smin(d, smax(smax(b - H * .035, coat * W - np.abs(p[..., 0]), .004), p[..., 1] - D_ * 3, .004), .002)
        d = smin(d, torus(p, (0, -.004, H * 1.10), neck * 1.05, neck * .34), H * .03); d = cut(d, sphere(p, (0, -.01, H * 1.17), neck * 1.12), .004)
        for s in (-1, 1): d = cut(d, sphere(p, (s * sh, 0, H * .98), H * .115), .005)
        return smax(d, -p[..., 2] + .003, .012)
    return f, body
def torso_col(body, H, W, main, inner=None, belt=(.10, .045, .02), buckle=(.6, .40, .12), coat=0.0, buttons=0, stripe=None, trim=None):
    def f(p, n):
        b = body(p); c = np.tile(np.array(main, np.float32), (len(p), 1)); x = np.abs(p[:, 0])
        if inner is not None and coat:
            m = (x < coat * W) & (p[:, 1] < 0); c[m] = inner
            if stripe is not None: c[m & (np.abs((p[:, 0] / (W * .16)) % 1 - .5) < .10)] = stripe
        if trim is not None and coat: c[(np.abs(x - coat * W - W * .05) < W * .045) & (p[:, 1] < 0)] = trim
        for i in range(buttons): c[(np.hypot(p[:, 0], p[:, 2] - H * (.28 + i * .60 / buttons)) < H * .032) & (p[:, 1] < 0)] = buckle
        if belt is not None:
            m = (np.abs(p[:, 2] - H * .10) < H * .05) & (b > H * .016); c[m] = belt; c[m & (b > H * .038) & (p[:, 1] < 0)] = buckle
        return c, np.full(len(p), .95)
    return f
def barefoot(k, h):
    def f(p):
        q = p / k; H = h / k; d = cone(q, (0, .006, .012), (0, .004, -H + .040), .030, .034)
        d = sm(d, ellipsoid(q, (0, -.060, -H + .028), (.048, .078, .032)), ellipsoid(q, (0, .022, -H + .030), (.038, .040, .032)), k=.026)
        for i, (x, y, r) in enumerate([(-.034, -.128, .017), (-.013, -.140, .0145), (.006, -.138, .013), (.023, -.130, .012), (.037, -.116, .011)]): d = smin(d, ellipsoid(q, (x, y, -H + r * .95), (r, r * 1.25, r)), .006)
        d = smax(d, -(q[..., 2] + H), .004); hair = smax(np.abs(d) - .004, -(q[..., 2] + H - .036) - np.clip(-q[..., 1] - .02, 0, 1) * .15, .006); d = np.minimum(d, hair - .002 + .003 * np.sin(q[..., 0] * 300) * np.sin(q[..., 1] * 210))
        return cut(d, cyl(q, (0, .006, .02), .022, .02), .003) * k
    return f
def barefoot_col(k, h, skin, hair):
    def f(p, n):
        q = p / k; H = h / k; c = np.tile(np.array(skin, np.float32), (len(p), 1)); m = (q[:, 2] + H > .034 + np.clip(-q[:, 1] - .02, 0, 1) * .1) & (q[:, 1] < .05); c[m] = hair; return c, np.where(m, .95, .45)
    return f

A_ = PP.SPECS["alder"]; P_ = PP.SPECS["pip"]
def man(**k): d = dict(A_, root=.84, thigh=.38, shin=.36, sh=(.165, 0, .385), neck=(0, -.015, .425), k=1.05, waist=(0, 0, .04), jaw=None, brow=(.049, -.134, .266)); d.update(k); return d
PP.SPECS.update({
 "bilbo": dict(P_, waist=(0, 0, .02)),
 "gandalf": man(root=.90, sh=(.175, .01, .400), neck=(0, -.03, .445)), "bard": man(), "elf": man(root=.88), "king": man(root=.90),
 "dwarf": dict(root=.40, hip=(.070, 0, -.015), thigh=.165, shin=.155, foot=.065, waist=(0, 0, .02), sh=(.158, 0, .300), ua=.165, fa=.150, neck=(0, -.010, .325), k=.95, hs=.80, eye=(.0392, -.0848, .1744), er=.0264, jaw=None, brow=(.0392, -.110, .2165), lid_open=-30, lid_shut=34, strh=(.09, .02, .33)),
 "gollum": dict(root=.42, hip=(.050, 0, -.01), thigh=.20, shin=.20, foot=.045, waist=(0, 0, .01), sh=(.092, 0, .205), ua=.20, fa=.20, neck=(0, -.03, .225), k=.95, eye=(.058, -.094, .150), er=.047, jaw=(0, .005, .060), brow=(.058, -.15, .21), lid_open=-55, lid_shut=36, strh=(.08, .01, .25)),
 "goblin": dict(root=.42, hip=(.055, 0, -.015), thigh=.18, shin=.17, foot=.05, waist=(0, 0, .02), sh=(.122, 0, .215), ua=.17, fa=.17, neck=(0, -.03, .235), k=.86, eye=(.054, -.092, .160), er=.034, jaw=(0, .005, .062), brow=(.054, -.135, .205), lid_open=-25, lid_shut=36, strh=(.08, .01, .25)),
 "troll": dict(root=.70, hip=(.100, 0, -.02), thigh=.28, shin=.28, foot=.11, waist=(0, 0, .04), sh=(.265, .0, .400), ua=.30, fa=.28, neck=(0, -.06, .42), k=1.75, eye=(.046, -.128, .155), er=.026, jaw=(0, .02, .055), brow=(.046, -.155, .195), lid_open=-18, lid_shut=34, strh=(.09, .02, .26)),
})
for _k, _v, _m in (("bilbo", .0021, 1), ("gandalf", .0031, 1), ("bard", .0031, 1), ("elf", .0034, 1), ("king", .0031, 1), ("dwarf", .0031, 1), ("gollum", .0024, 1), ("goblin", .0028, 1), ("troll", .0058, 1.75)): PP.SPECS[_k].update(vx=_v, lim=_m)
HOODS = [("thorin", (.10, .28, .55), (.045, .038, .036), .34), ("dwalin", (.03, .13, .06), (.09, .15, .28), .30), ("balin", (.50, .035, .025), (.72, .69, .62), .33), ("kili", (.06, .16, .42), (.62, .40, .10), .16), ("fili", (.05, .13, .36), (.66, .45, .13), .20),
         ("dori", (.22, .06, .27), (.36, .30, .25), .26), ("nori", (.28, .09, .32), (.25, .12, .05), .28), ("ori", (.27, .27, .28), (.42, .24, .10), .18), ("oin", (.16, .075, .035), (.38, .10, .03), .30), ("gloin", (.66, .62, .52), (.45, .11, .03), .32),
         ("bifur", (.60, .42, .06), (.06, .05, .045), .27), ("bofur", (.66, .47, .09), (.22, .10, .045), .22), ("bombur", (.32, .50, .28), (.42, .14, .045), .24)]
FAIR = (.60, .36, .22); RUDDY = (.56, .28, .155); ROSE2 = (.56, .16, .10)

class Fig(Puppet):
    def __init__(s, kind, L, name=None, **o):
        s.o_ = o
        if L is None: Puppet.__init__(s, kind, None, name); return
        Puppet.__init__(s, kind, L, name)
    def pt(s, nm, parent, loc, fn, lo, hi, vox, col=None, mat=None, **k): return s.part(nm, parent, loc, fn, lo, hi, vox, mat or s.L.skin, col, **k)
    def brows(s, col, fn, lo=(-.07, -.035, -.03), hi=(.07, .035, .035)):
        for sd, t in ((-1, "R"), (1, "L")): b = s.S["brow"]; s.pt("brow" + t, "head", (b[0] * sd, b[1], b[2]), fn(sd), lo, hi, .0016, flat(col, .94), s.L.birch, gouge=.0004, cell=.01)
    def pelvis(s, col, k=1.0): s.pt("pelvis", "root", (0, 0, 0), scaled(lambda p: sm(ellipsoid(p, (0, 0, .0), (.105, .085, .055)), ellipsoid(mir(p), (.055, 0, -.012), (.050, .056, .044)), k=.02), k), [x * k for x in (-.13, -.11, -.08)], [x * k for x in (.13, .11, .07)], .0028 * k, flat(col))
    # ------------------------------------------------------------- hobbit
    def build_bilbo(s, L):
        S = s.S; frodo = s.o_.get("frodo"); GR, WC = ((.10, .12, .10), (.22, .13, .07)) if frodo else ((.045, .15, .055), (.62, .40, .07)); HC = (.055, .028, .018) if frodo else (.125, .050, .018)
        s.pelvis((.12, .08, .05), .78); tf, body = torso_sdf(.205, .088, .073, .108, .046, .22, False, .55); s.pt("torso", "pelvis", S["waist"], tf, (-.14, -.14, -.01), (.14, .11, .27), .0019, torso_col(body, .205, .088, GR, WC, None, (.72, .48, .14), .55, 4, trim=(.30, .20, .06)), gouge=.0009, cell=.014)
        def hd(p):
            q = mir(p); d = PP.pip_head_full(p); d = smin(d, cone(q, (.142, .018, .165), (.160, .040, .212), .014, .003), .012); d = smin(d, chain(p, [(0, -.135, .160, .012), (0, -.168, .137, .0225)], .01), .010); return smin(d, cone(q, (0, -.128, .066), (.03, -.118, .068), .011, .006), .008)
        def hc(p, n):
            c, a = PP.pip_head_col(p, n); q = np.c_[np.abs(p[:, 0]), p[:, 1:]]; m = a < .3; c[m] = (.62, .37, .22); a = np.maximum(a, .55); f = (c[:, 0] < .3); c[f] = (.60, .34, .2)
            li = (np.abs(p[:, 2] - .0835 - q[:, 0] ** 2 * 3.0) < .0024) & (q[:, 0] < .062) & (p[:, 1] < -.04); c[li] = (.20, .055, .035); a[li] = .95; return c, a
        s.pt("head", "torso", S["neck"], hd, (-.19, -.20, -.01), (.19, .17, .35), .0020, hc, L.birch, gouge=.0010, cell=.0135)
        s.pt("hair", "head", (0, 0, 0), curls_sdf(8 if frodo else 3), (-.21, -.19, .06), (.21, .21, .40), .0025, flat(HC, .94), L.birch, gouge=.0004, cell=.012)
        s.brows(HC, PP.pip_brow, (-.045, -.02, -.015), (.045, .02, .018)); s.face(L, L.birch, L.eye_b, (.62, .36, .20), .6)
        s.limbs(L, (.032, .028, .0235, .0165, .040, .033, .031, .026, .72), L.birch, GR, [(.62, .37, .22)], (.13, .085, .05), GR, {"R": ("relax", "point", "grip"), "L": ("relax", "open", "grip")})
        for t in "RL": s.replace("ft" + t, barefoot(.80, S["foot"]), (-.06, -.14, -S["foot"] - .004), (.06, .07, .035), .0018, barefoot_col(.80, S["foot"], (.58, .34, .20), HC), L.birch)
        if frodo: s.pt("cloak", "torso", (0, .0, .215), cloak_sdf(.46, .085, .19), (-.24, -.20, -.50), (.24, .24, .06), .0032, flat((.075, .095, .070)), gouge=.0014, cell=.024)
    def replace(s, nm, fn, lo, hi, vx, col, mat, **k):
        o = s.j[nm]; pr = o.parent.name.split(".", 1)[1]; loc = tuple(s.rest[nm]); bpy.data.objects.remove(o); del s.j[nm]; s.pt(nm, pr, loc, fn, lo, hi, vx, col, mat, **k)
    # ------------------------------------------------------------- wizard, men, elves
    def robed(s, L, coat, robe_c, H, r0, r1, sleeve_c, head_kw, skin, eye, hairc, hands, belt=(.12, .055, .025), inner=None, coatw=0.0, trim=None, W=.150, D_=.105, legs=False, nf=11):
        S = s.S; h = S["sh"][2]; s.pelvis(robe_c, 1.25); tf, body = torso_sdf(h, W, D_, S["sh"][0], .052, .02, belt is not None, coatw)
        s.pt("torso", "pelvis", S["waist"], tf, (-.25, -.20, -.01), (.25, .18, h * 1.28), .0030, torso_col(body, h, W, coat, inner, belt, coat=coatw, trim=trim), gouge=.0014, cell=.022)
        if H: s.pt("robe", "pelvis", (0, 0, .055), robe_sdf(H, r0, r1, nf=nf), (-r1 - .04, -r1 - .04, -H - .01), (r1 + .04, r1 + .04, .05), .0042, flat(robe_c), gouge=.002, cell=.03)
        s.pt("head", "torso", S["neck"], lambda p: human_head(p, **head_kw), (-.17, -.25, -.01), (.17, .20, .43), .0022, head_col(skin, ROSE2), gouge=.0011, cell=.0135)
        s.brows(hairc, PP.alder_brow); s.face(L, L.skin, eye, tuple(x * .78 for x in skin), .9)
        s.limbs(L, (.054, .044, .034, .022, .060, .046, .043, .036, 1.05), L.skin, sleeve_c, [skin], robe_c, (.05, .028, .016), hands)
        if H and not legs:
            for k in ("pinKR", "pinKL"): s.j[k].hide_render = True; s.j[k]["off"] = 1
    def build_gandalf(s, L):
        G = (.27, .275, .29); s.robed(L, G, G, .86, .150, .270, G, dict(nose=1.05, jaw=.95, brow=1.2), (.54, .31, .18), L.eye_a, (.74, .72, .67), {"R": ("relax", "grip"), "L": ("relax", "open")}, belt=(.10, .06, .035))
        s.pt("beard", "head", (0, 0, 0), beard_sdf(.40, .088), (-.14, -.24, -.44), (.14, .06, .26), .0026, flat((.76, .74, .69), .94), L.birch, gouge=.0008, cell=.016)
        s.pt("hair", "head", (0, 0, 0), mop_sdf(.26), (-.19, -.17, -.24), (.19, .24, .46), .0028, flat((.70, .68, .63), .94), L.birch, gouge=.001)
        def hat(p):
            br = np.hypot(p[..., 0], p[..., 1] - .02); z = p[..., 2] - .335 - .035 * np.cos(np.arctan2(p[..., 0], p[..., 1]) * 2) * (br / .28) ** 2 + br * .12
            d = smax(np.abs(z) - .008, br - .285, .01); a = chain(p, [(0, .02, .345, .128), (.005, .035, .48, .090), (.015, .07, .62, .056), (.05, .13, .74, .030), (.09, .17, .80, .008)], .04); a = smax(a, .335 - p[..., 2], .01)
            d = smin(d, a, .02); d = smin(d, torus(p, (0, .022, .368), .120, .012), .006); d = d + .0022 * np.sin(p[..., 2] * 70 + p[..., 0] * 30); return cut(d, ellipsoid(p, (0, .022, .275), (.112, .134, .150)), .005)
        s.pt("hat", "head", (0, 0, 0), hat, (-.31, -.30, .22), (.31, .34, .83), .0040, flat((.055, .105, .28)), gouge=.0016, cell=.024)
        s.pt("scarf", "torso", (0, 0, .43), lambda p: sm(torus(p * V_(1, 1.15, 1), (0, 0, .0), .088, .030), chain(p, [(.06, -.09, -.01, .028), (.09, -.125, -.12, .026), (.095, -.14, -.28, .024)], .01), k=.012) + strands(p[..., [2, 1, 0]], 300, .0012), (-.14, -.19, -.32), (.14, .14, .05), .0030, flat((.62, .62, .64)), gouge=.0008)
        b = Batch(4); z = np.linspace(-1.05, .62, 14); r = np.random.default_rng(2); b.add(tube(np.c_[.012 * np.sin(z * 5), .010 * np.cos(z * 7), z], .016 + .004 * np.sin(z * 9), 12), edge=0, col=(1, 1, 1))
        t = np.linspace(0, 5.6, 24); b.add(tube(np.c_[.05 * np.sin(t) * (1 - t / 9), .0 * t, .62 + .07 - .07 * np.cos(t) * (1 - t / 9) + t * .004], np.linspace(.017, .010, 24), 10), edge=0)
        o = b.build("staff", L.oak); s.reg("staff", o, "haR", (.030 * 1.05, 0, -.092 * 1.05)); s.set("staff", rx=90)
    def build_bard(s, L):
        C = (.10, .055, .032); s.robed(L, C, C, .36, .145, .205, (.16, .17, .15), dict(nose=.55, jaw=1.06, brow=1.15), (.55, .32, .19), L.eye_a, (.022, .017, .015), {"R": ("relax", "grip"), "L": ("relax", "grip")}, inner=(.26, .24, .19), coatw=.42, trim=(.055, .03, .018), legs=True)
        s.pt("hair", "head", (0, 0, 0), mop_sdf(.14), (-.19, -.17, -.12), (.19, .24, .46), .0026, flat((.026, .020, .018), .95), L.birch, gouge=.001)
        s.bow(L, "haL")
        a = Batch(5); a.add(tube([(0, 0, -.36), (0, 0, .36)], .0055, 10), edge=0, col=(.012, .012, .014), paint=1)
        for i in range(3): an = i * 2.09; v = np.array([[.004, 0, -.35], [.030, 0, -.34], [.030, 0, -.27], [.004, 0, -.25]]); a.add((np.vstack([v, v + [0, .002, 0]]), np.array([[0, 1, 2, 3], [7, 6, 5, 4]])), rot(rz=an), col=(.03, .03, .035), paint=1, edge=0)
        a.add(lathe([(0, .36), (.014, .365), (.010, .39), (0, .44)], 8), edge=0, col=(.02, .02, .025), paint=1); s.reg("arrow", a.build("arrow", L.blackiron), "haR", (.030, 0, -.095)); s.set("arrow", rx=0)
    def bow(s, L, hand):
        b = Batch(6); t = np.linspace(-1, 1, 25); b.add(tube(np.c_[0 * t, .20 * t ** 2 - .0, .62 * t], .015 - .008 * np.abs(t), 10), edge=0); o = b.build("bow", L.oak); sd = -1 if hand == "haL" else 1; s.reg("bow", o, hand, (sd * .031, 0, -.096))
    def build_elf(s, L):
        i = s.o_.get("tint", 0); C = [(.06, .19, .075), (.14, .17, .06), (.05, .14, .13)][i]; s.robed(L, C, C, .62, .135, .200, tuple(x * 1.5 for x in C), dict(nose=.30, jaw=.88, ear=.9, brow=.8), (.62, .42, .28), L.eye_g, (.45, .28, .10), {"R": ("relax", "grip"), "L": ("relax", "open")}, W=.132, D_=.092)
        s.pt("hair", "head", (0, 0, 0), mop_sdf(.22), (-.19, -.17, -.20), (.19, .24, .46), .0028, flat([(.62, .43, .16), (.14, .06, .025), (.50, .33, .12)][i], .95), L.birch, gouge=.001)
        s.pt("cap", "head", (0, 0, 0), lambda p: smin(torus(p * V_(1, .86, 1), (0, .020, .335), .118, .009), chain(p, [(0, -.118, .335, .009), (0, -.128, .37, .008), (0, -.125, .395, .002)], .006), .006), (-.15, -.17, .30), (.15, .18, .42), .0024, flat((.62, .42, .12)), gouge=0)
    def build_king(s, L):
        C = (.05, .16, .07); s.robed(L, C, (.045, .12, .055), .86, .145, .265, (.40, .32, .12), dict(nose=.32, jaw=.88, ear=1.0, brow=.85), (.64, .44, .30), L.eye_g, (.62, .43, .14), {"R": ("relax", "grip"), "L": ("relax", "open")}, W=.140, D_=.095, inner=(.45, .36, .14), coatw=.35, trim=(.62, .44, .12))
        s.pt("hair", "head", (0, 0, 0), mop_sdf(.30), (-.19, -.17, -.28), (.19, .24, .46), .0028, flat((.70, .50, .18), .95), L.birch, gouge=.001)
        r = np.random.default_rng(5); b = Batch(3)
        for i in range(26):
            a = i / 26 * 2 * pi; c = np.array([.124 * math.sin(a), .020 - .142 * math.cos(a), .338 + .006 * math.sin(i * 3)]); lf = np.array([[0, 0, 0], [.016, .004, .030], [0, .008, .072], [-.016, .004, .030]]); lf = np.vstack([lf, lf + [0, .003, 0]]); b.add((lf, np.array([[0, 1, 2, 3], [7, 6, 5, 4]])), rot(r.uniform(-.2, .5), r.uniform(-.5, .5), a), c, col=[(.50, .07, .02), (.62, .28, .04), (.42, .04, .02)][i % 3], paint=1, edge=0)
            if i % 2: b.add(lathe([(0, -.011), (.010, -.004), (.010, .004), (0, .011)], 10), None, c * 1.0 + [0, -.012 * math.cos(a), -.004], col=(.55, .02, .02), paint=1, edge=0)
        s.reg("crown", b.build("crown", L.birch), "head", (0, 0, 0))
    # ------------------------------------------------------------- dwarves
    def build_dwarf(s, L):
        S = s.S; hc, bc, bl = s.o_["hood"], s.o_["beard"], s.o_["blen"]; share = s.o_.get("share"); k = S["hs"]; thorin = s.o_.get("thorin"); fat = s.o_.get("fat", 0); TN = [(.13, .075, .045), (.10, .10, .085), (.17, .10, .05), (.075, .085, .11)][s.o_.get("i", 0) % 4]
        s.pelvis(TN, 1.12); H = .315; tf, body = torso_sdf(H, .150, .122, S["sh"][0], .062, .06 + fat, True, .0)
        s.pt("torso", "pelvis", S["waist"], tf, (-.24, -.24, -.01), (.24, .20, H * 1.30), .0032, torso_col(body, H, .150, TN, None, (.09, .04, .018), (.66, .45, .15)), gouge=.0015, cell=.022)
        s.pt("robe", "pelvis", (0, 0, .06), robe_sdf(.23, .152 + fat * .10, .186 + fat * .08, .005), (-.25, -.25, -.25), (.25, .25, .05), .0036, flat(TN), gouge=.0016, cell=.024)
        s.pt("head", "torso", S["neck"], scaled(lambda p: human_head(p, 1.25 if thorin else 1.55, 1.10, 0, 1.3), k), [x * k for x in (-.17, -.25, -.01)], [x * k for x in (.17, .20, .43)], .0022, lambda p, n: head_col(RUDDY, (.55, .12, .07))(p / k, n), gouge=.0010, cell=.013)
        s.pt("beard", "head", (0, 0, 0), scaled(beard_sdf(bl, .105, s.o_.get("fork"), True), k), [x * k for x in (-.16, -.25, -bl - .06)], [x * k for x in (.16, .06, .26)], .0027, flat(bc, .95), L.birch, gouge=.0008, cell=.015)
        s.pt("hood", "head", (0, 0, 0), scaled(hood_sdf(.20 if thorin else .14), k), [x * k for x in (-.23, -.20, -.07)], [x * k for x in (.23, .34, .62)], .0033, flat(hc, .96), gouge=.0016, cell=.022)
        s.brows(tuple(x * .9 for x in bc), lambda sd: scaled(PP.alder_brow(sd), .82), (-.055, -.03, -.025), (.055, .03, .03)); s.face(L, L.skin, L.eye_d, (.42, .20, .11), .9)
        s.limbs(L, (.050, .042, .033, .023, .056, .046, .044, .040, .98), L.skin, TN, [RUDDY], (.09, .07, .05), (.045, .025, .014), {"R": ("relax", "grip", "point"), "L": ("relax", "open")})
        if thorin:
            b = Batch(2); a = np.linspace(0, 2 * pi, 30)
            for i in range(26): q = -pi * .92 + i / 25 * pi * .84; b.add(lathe([(0, -.006), (.012, -.006), (.013, 0), (.012, .006), (0, .006)], 10), rot(rx=pi / 2 - .3, rz=q + pi / 2), (.128 * math.cos(q), .115 * math.sin(q) - .035, .305 - .10 * abs(math.sin(q)) ** 3), edge=0)
            s.reg("chain", b.build("chain", L.gold), "torso", (0, 0, 0))
            b = Batch(3); b.add(tube([(0, .19, .418), (0, .215, .39)], .006, 8), edge=0); b.add(lathe([(0, 0), (.012, -.006), (.016, -.05), (.006, -.052), (0, -.05)], 12), None, (0, .216, .392), edge=0); s.reg("tassel", b.build("tassel", L.steel), "head", (0, 0, 0))
            c = Batch(4); c.add(tube(np.c_[.124 * np.cos(a), .140 * np.sin(a) + .022, .305 + 0 * a], .012, 8), edge=0)
            for i in range(9): q = i / 9 * 2 * pi - pi / 2; c.add(lathe([(.012, 0), (.013, .012), (.002, .055 if i else .08), (0, .056 if i else .082)], 4), None, (.124 * math.cos(q), .140 * math.sin(q) + .022, .305), edge=0)
            o = c.build("crown", L.gold); s.reg("crown", o, "head", (0, 0, 0)); o.hide_render = True; o["off"] = 1
    # ------------------------------------------------------------- creatures on legs
    def build_gollum(s, L):
        S = s.S; SK = (.23, .27, .22); DK = (.10, .13, .11); vx = .0022; s.pelvis((.09, .06, .035), .70)
        def bd(p):
            d = sm(ellipsoid(p, (0, .0, .055), (.056, .050, .075)), ellipsoid(p, (0, .006, .155), (.076, .064, .075)), cone(p, (-.068, 0, .198), (.068, 0, .198), .027, .027), k=.03)
            for i in range(5): d = d - .0045 * np.exp(-((p[..., 2] - .105 - i * .022 + np.abs(p[..., 0]) * .25) / .0055) ** 2) * (np.abs(p[..., 0]) > .012)
            for i in range(6): d = smin(d, sphere(p, (0, .058 - abs(i - 3) * .004, .05 + i * .032), .012), .010)
            for t in (-1, 1): d = cut(d, sphere(p, (t * .092, 0, .205), .028), .004)
            return smax(d, -p[..., 2] + .002, .01)
        s.pt("torso", "pelvis", S["waist"], bd, (-.12, -.09, -.01), (.12, .10, .24), .0018, lambda p, n: (np.where((n[:, 1] > .1)[:, None], np.array(DK, np.float32), np.array(SK, np.float32)), np.full(len(p), .8)), gouge=.0007, cell=.012)
        def full(p):
            q = mir(p); d = sm(ellipsoid(p, (0, .015, .165), (.128, .132, .112)), ellipsoid(p, (0, -.040, .085), (.088, .090, .062)), k=.05); d = smin(d, chain(p, [(0, -.125, .115, .008), (0, -.142, .100, .012)], .008), .010)
            d = smin(d, cone(q, (.012, -.115, .185), (.09, -.085, .190), .012, .011), .016); d = smin(d, cut(ellipsoid(q, (.132, .015, .13), (.012, .026, .036)), ellipsoid(q, (.142, .005, .132), (.009, .015, .022)), .005), .01); d = cut(d, sphere(q, (.058, -.094, .150), .056), .007)
            return smin(d, cone(p, (0, .02, -.02), (0, .005, .06), .022, .028), .02)
        JC, JH = (0, -.09, .035), (.056, .11, .036)
        s.pt("head", "torso", S["neck"], lambda p: cut(full(p), box(p, JC, [h + .003 for h in JH], .003), .002), (-.16, -.17, -.04), (.16, .16, .30), .0020, lambda p, n: (np.tile(np.array(SK, np.float32), (len(p), 1)), np.full(len(p), .75)), gouge=.0009, cell=.012)
        def jw(p): q = p + V_(0, .005, .060); d = smax(full(q), box(q, JC, JH, .004), .003); return cut(d, ellipsoid(q, (0, -.075, .074), (.045, .048, .018)), .003)
        s.pt("jaw", "head", S["jaw"], jw, (-.07, -.15, -.09), (.07, .03, .03), .0016, flat(SK, .75), gouge=.0006, cell=.01)
        b = Batch(3)
        for i, x in enumerate((-.034, -.018, .006, .022, .036)): b.add(lathe([(0, .004), (.005, .003), (.004, -.010), (0, -.018)], 7), None, (x, -.112 + abs(x) * .55, .076), col=(.7, .62, .42), paint=.9, edge=0)
        s.reg("teeth", b.build("teeth", L.birch), "head", (0, 0, 0)); s.brows(DK, PP.pip_brow, (-.045, -.02, -.015), (.045, .02, .018)); s.face(L, L.skin, L.eye_gol, (.17, .20, .16), .9)
        s.limbs(L, (.024, .019, .018, .013, .030, .023, .022, .017, .72), L.skin, SK, [SK], SK, SK, {"R": ("relax", "grip", "point"), "L": ("relax", "open", "grip")})
        for t in "RL": s.replace("ft" + t, barefoot(.85, S["foot"]), (-.06, -.15, -S["foot"] - .004), (.06, .07, .035), .0019, flat(SK, .8), L.skin)
    def build_goblin(s, L):
        S = s.S; i = s.o_.get("i", 0); SK = [(.20, .22, .08), (.27, .17, .08), (.15, .19, .13)][i]; AR = [(.07, .055, .05), (.11, .05, .03), (.06, .065, .07)][i]; s.pelvis(AR, .85); H = .215; tf, body = torso_sdf(H, .102, .080, S["sh"][0], .040, .10, True)
        s.pt("torso", "pelvis", S["waist"], tf, (-.17, -.15, -.01), (.17, .13, .29), .0026, torso_col(body, H, .102, AR, None, (.14, .07, .03), (.25, .23, .2)), gouge=.0016, cell=.016)
        s.pt("robe", "pelvis", (0, 0, .045), robe_sdf(.15, .100, .130, .009, nf=7), (-.18, -.18, -.17), (.18, .18, .04), .0032, flat(AR), gouge=.002, cell=.02)
        def full(p):
            q = mir(p); d = sm(ellipsoid(p, (0, .02, .170), (.108, .118, .092)), ellipsoid(p, (0, -.045, .085), (.098, .088, .055)), k=.04); d = smin(d, chain(p, [(0, -.11, .150, .014), (0, -.165, .128, .015), (0, -.205, .095, .006)], .012), .012)
            d = smin(d, cone(q, (.008, -.112, .190), (.085, -.085, .210), .018, .014), .012); e = chain(q, [(.095, .01, .150, .026), (.165, .03, .180, .026), (.265, .055, .225, .004)], .02); e = cut(e, chain(q, [(.115, -.010, .153, .012), (.17, .008, .180, .014), (.235, .035, .21, .002)], .01), .006)
            d = smin(d, e, .012); d = cut(d, sphere(q, (.054, -.092, .160), .042), .006); return smin(d, cone(p, (0, .02, -.02), (0, .005, .06), .032, .036), .02)
        JC, JH = (0, -.09, .038), (.070, .12, .034)
        s.pt("head", "torso", S["neck"], lambda p: cut(full(p), box(p, JC, [h + .003 for h in JH], .003), .002), (-.29, -.23, -.04), (.29, .16, .28), .0026, flat(SK, .85), gouge=.0014, cell=.013)
        def jw(p): q = p + V_(0, -.005, .062); d = smax(full(q), box(q, JC, JH, .004), .003); return cut(d, ellipsoid(q, (0, -.075, .075), (.058, .055, .022)), .003)
        s.pt("jaw", "head", S["jaw"], jw, (-.09, -.17, -.09), (.09, .05, .03), .0021, flat(SK, .85), gouge=.001)
        for nm, pr, z, sg in (("teeth", "head", .073, -1), ("tusks", "jaw", .005, 1)):
            b = Batch(3)
            for j, x in enumerate(np.linspace(-.05, .05, 7)): hh = .020 + .014 * ((j * 7 + i) % 3 == 0); b.add(lathe([(0, 0), (.0065, 0), (.004, sg * hh * .6), (0, sg * hh)], 7), None, (x, -.124 + abs(x) ** 1.5 * 2.6, z), col=(.68, .56, .32), paint=.9, edge=0)
            s.reg(nm, b.build(nm, L.birch), pr, (0, 0, 0))
        s.brows((.05, .04, .025), PP.pip_brow, (-.045, -.02, -.015), (.045, .02, .018)); s.face(L, L.skin, L.eye_gob, tuple(x * .7 for x in SK), .9)
        s.limbs(L, (.033, .026, .024, .017, .038, .030, .029, .023, .82), L.skin, SK, [SK], AR, (.05, .035, .025), {"R": ("relax", "grip"), "L": ("relax", "open")})
        b = Batch(7); b.add(tube([(0, 0, -.10), (0, 0, .10)], .010, 8), edge=0); v = np.array([[-.004, -.012, .10], [-.004, .018, .10], [-.003, .040, .25], [-.002, .010, .42], [-.002, -.008, .30]]); b.add((np.vstack([v, v * [-1, 1, 1]]), np.array([[0, 1, 2, 4], [2, 3, 4, 4], [8 - 1, 6, 5, 9], [9, 9, 8, 7]])), edge=.4); s.reg("sword", b.build("sword", L.iron), "haR", (.026, 0, -.079))
    def build_troll(s, L):
        S = s.S; i = s.o_.get("i", 0); SK = [(.25, .24, .20), (.29, .22, .16), (.20, .22, .20)][i]; CL = [(.17, .09, .04), (.11, .11, .07), (.15, .06, .04)][i]; s.pelvis(CL, 2.0); H = .40; tf, body = torso_sdf(H, .245, .20, S["sh"][0], .085, .14, True)
        s.pt("torso", "pelvis", S["waist"], tf, (-.42, -.42, -.01), (.42, .34, .56), .0055, torso_col(body, H, .245, CL, None, (.07, .035, .02), (.3, .25, .15)), gouge=.004, cell=.04)
        s.pt("robe", "pelvis", (0, 0, .09), robe_sdf(.27, .25, .30, .012, nf=9), (-.38, -.38, -.30), (.38, .38, .05), .006, flat(CL), gouge=.004, cell=.05)
        def full(p):
            q = mir(p); d = sm(ellipsoid(p, (0, .02, .150), (.120, .130, .110)), ellipsoid(p, (0, -.060, .070), (.125, .105, .070)), k=.05); d = smin(d, ellipsoid(p, (0, -.170, .110), (.042, .045, .036)), .015); d = smin(d, cone(q, (.0, -.132, .192), (.09, -.105, .186), .022, .020), .015)
            d = smin(d, cut(ellipsoid(q, (.130, .02, .12), (.018, .036, .044)), ellipsoid(q, (.148, .005, .122), (.012, .020, .026)), .006), .012); d = cut(d, sphere(q, (.046, -.128, .155), .032), .006)
            for x, y, z, r in ((.06, -.10, .235, .016), (-.09, -.10, .10, .013), (.02, -.17, .02, .012), (-.03, -.02, .262, .02)): d = smin(d, sphere(p, (x, y, z), r), .008)
            return smin(d, cone(p, (0, .05, -.05), (0, .03, .05), .075, .080), .03)
        JC, JH = (0, -.10, .022), (.085, .13, .040)
        s.pt("head", "torso", S["neck"], lambda p: cut(full(p), box(p, JC, [h + .004 for h in JH], .004), .003), (-.17, -.24, -.06), (.17, .18, .29), .0027, flat(SK, .85), gouge=.0022, cell=.02)
        def jw(p): q = p + V_(0, -.02, .055); d = smax(full(q), box(q, JC, JH, .005), .004); return cut(d, ellipsoid(q, (0, -.09, .066), (.068, .065, .024)), .004)
        s.pt("jaw", "head", S["jaw"], jw, (-.11, -.21, -.10), (.11, .05, .03), .0025, flat(SK, .85), gouge=.0018, cell=.018)
        b = Batch(3)
        for x, h in ((-.055, .045), (-.02, .022), (.022, .026), (.058, .040)): b.add(lathe([(0, 0), (.011, 0), (.007, h * .6), (0, h)], 8), None, (x, -.172 + abs(x) * .5, .005), col=(.66, .54, .32), paint=.9, edge=0)
        s.reg("tusks", b.build("tusks", L.birch), "jaw", (0, 0, 0)); s.brows((.06, .045, .03), PP.alder_brow); s.face(L, L.skin, L.eye_gob, tuple(x * .7 for x in SK), .9)
        s.limbs(L, (.098, .078, .068, .046, .115, .090, .085, .068, 1.75), L.skin, SK, [SK], CL, SK, {"R": ("relax", "grip"), "L": ("relax", "open")})
        s.j["head"].scale = (1.45,) * 3; s.pt("club", "haR", (.05, 0, -.16), lambda p: chain(p, [(0, 0, -.18, .030), (0, 0, .15, .034), (.01, 0, .45, .075), (.01, 0, .62, .085)], .02) + .008 * np.sin(p[..., 2] * 40 + p[..., 0] * 30), (-.12, -.12, -.24), (.12, .12, .74), .006, None, L.oak, gouge=.004, cell=.04)
def attach(kind, name): return Fig(kind, None, name)
def clone(src, dst):
    """copy every object 'src.*' to 'dst.*' with linked meshes"""
    P = [o for o in bpy.data.objects if o.name.startswith(src + ".")]; M = {}
    for o in P: c = o.copy(); c.name = dst + o.name[len(src):]; bpy.context.scene.collection.objects.link(c); M[o] = c
    for o, c in M.items():
        if o.parent in M: c.parent = M[o.parent]
def dwarf_from(base, i, L):
    """another member of the company: shared body, own hood, beard and brows"""
    nm, hc, bc, bl = HOODS[i]; clone(base, nm); s = Fig("dwarf", None, nm); s.L = L; k = s.S["hs"]
    s.replace("hood", scaled(hood_sdf(.10 + .05 * (i % 3)), k), [x * k for x in (-.23, -.20, -.07)], [x * k for x in (.23, .34, .62)], .0042, flat(hc, .96), L.skin, gouge=.0016, cell=.022)
    s.replace("beard", scaled(beard_sdf(bl, .100 + .006 * (i % 3), i % 4 == 1, True), k), [x * k for x in (-.16, -.25, -bl - .06)], [x * k for x in (.16, .06, .26)], .0033, flat(bc, .95), L.birch, gouge=.0008, cell=.015)
    for sd, t in ((-1, "R"), (1, "L")): s.replace("brow" + t, scaled(PP.alder_brow(sd), .82), (-.055, -.03, -.025), (.055, .03, .03), .0018, flat(tuple(x * .9 for x in bc), .94), L.birch, gouge=.0004, cell=.01)
    return s
def cloak_sdf(H, r0, r1):
    def f(p):
        z = np.clip(-p[..., 2] / H, 0, 1); R = r0 + (r1 - r0) * z ** 1.1; a = np.arctan2(p[..., 1], p[..., 0]); e = np.hypot(p[..., 0], p[..., 1] * 1.05) - R + .008 * (.3 + z) * np.sin(a * 9)
        d = np.abs(e) - .007; d = smax(d, np.abs(p[..., 2] + H / 2) - H / 2, .006); d = smax(d, -(p[..., 1] + .03 + .02 * z), .01); return smin(d, torus(p, (0, 0, 0), r0 * .92, .016), .01)
    return f
