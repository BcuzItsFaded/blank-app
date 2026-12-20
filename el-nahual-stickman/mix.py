"""Mix for "El Nahual": foley + suspense score + voices -> mix.wav (helpers lifted from the Goat Sucker mix)."""
import sys, os, json, numpy as np, soundfile as sf, soxr
ROOT = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, ROOT)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, compress, limit, add
from scipy.signal import fftconvolve
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__))
STORY = json.load(open(os.path.join(D, 'story.json'))); DUR = STORY['dur']; TT = STORY['T']; VOL = {v['id']: v for v in STORY['vo']}
N = int(DUR * SR) + SR
fx = np.zeros((N, 2)); vo = np.zeros((N, 2)); amb = np.zeros((N, 2))
rng = np.random.default_rng(1995)

def room_ir(d=.6, damp=3500):
    n = int(d * SR); e = np.exp(-np.arange(n) / SR / (d / 6.9)); ir = np.stack([lp(rng.standard_normal(n), damp) * e, lp(rng.standard_normal(n), damp) * e], 1)
    ir[0] = 1; return ir / np.abs(ir).sum(0) * 6
def verb(x, ir, mix=.2):
    y = np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1); return x * (1 - mix) + y * mix

# —— paper and scissors ——
def snip(v=1., big=False):      # scissors: metallic "chha" of the blades sliding past + "ka" of paper fibres snapping
    d = .22; tt = t_(d)
    sweep = bp(noise(d), 2500, 9000) * np.clip(tt / .06, 0, 1) * np.exp(-np.maximum(0, tt - .06) / .025)
    ring = np.sin(2 * np.pi * 3800 * tt) * env_exp(d, .03) * .25 + np.sin(2 * np.pi * 5600 * tt) * env_exp(d, .02) * .12
    crack = np.zeros_like(tt); s = int(.06 * SR); c = hp(noise(.012), 1800) * env_exp(.012, .002); crack[s:s + len(c)] = c * 2.2
    body = lp(noise(d), 900) * env_exp(d, .01) * .3
    x = sweep * .8 + ring + crack + body
    if big: x = x + np.sin(2 * np.pi * 140 * tt) * env_exp(d, .03) * .4
    return norm(x) * v
def swish(d=.4, v=1., lo=700, hi=6000, flutter=0):   # paper sliding / flipping
    tt = t_(d); e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.5
    am = 1 + flutter * np.sin(2 * np.pi * 22 * tt + rng.random() * 6)
    return norm(bp(noise(d), lo, hi) * e * am) * v
def tap(v=1., f=900):            # finger pressing paper / pasting paper
    d = .09; tt = t_(d)
    return norm(bp(noise(d), 300, 3000) * env_exp(d, .01) + np.sin(2 * np.pi * f * .25 * tt) * env_exp(d, .015) * .5) * v
def snap(v=1.):                  # unfold "pa" (snap)
    d = .3; tt = t_(d)
    x = hp(noise(d), 600) * env_exp(d, .012) * 1.4 + lp(noise(d), 300) * env_exp(d, .04) * .8 + np.sin(2 * np.pi * 90 * tt) * env_exp(d, .05) * .6
    return norm(x) * v
def peel(d=1.2, v=1.):           # peeling paper: fine crackly tearing
    tt = t_(d); x = bp(noise(d), 1200, 7000) * (.4 + .6 * np.sin(np.pi * tt / d))
    g = np.zeros_like(tt)
    for _ in range(int(d * 90)):
        s = int(rng.random() * (len(tt) - 600)); g[s:s + 600] += hp(noise(600 / SR), 2500)[:600] * env_exp(600 / SR, .002) * rng.random()
    return norm(x * .5 + g) * v
def stamp(v=1.):
    d = .35; tt = t_(d); return norm(np.sin(2 * np.pi * 110 * tt) * env_exp(d, .05) + lp(noise(d), 600) * env_exp(d, .03) * .7) * v
# —— Nian beast ——
def thud(v=1.):                  # dull "boom" of thick cardboard hitting the floor
    d = .9; tt = t_(d); f = 55 * (1 + .6 * np.exp(-tt / .04))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .18) + lp(noise(d), 350) * env_exp(d, .06) * .8) * v
def growl(d=.8, v=1.):
    tt = t_(d); f0 = 70 + 14 * np.sin(2 * np.pi * 5 * tt); ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 12)); x = bp(x, 80, 1200) * (1 + .5 * lp(noise(d), 30)) + lp(brown(d), 300) * .6
    return norm(x * np.sin(np.pi * tt / d) ** .7) * v
def breath(d=1.2, v=1.):
    tt = t_(d); return norm(bp(noise(d), 150, 900) * np.sin(np.pi * tt / d) ** 1.4) * v
def yelp(v=1.):                  # a goofy "woo": downward glide + nasal formant
    d = .9; tt = t_(d); f0 = 330 * (1 - .45 * np.clip(tt / .7, 0, 1)) * (1 + .02 * np.sin(2 * np.pi * 6 * tt)); ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sin(k * ph) / k ** 1.2 for k in range(1, 16)); x = bp(x, 250, 1400) + bp(x, 2000, 3200) * .3
    return norm(x * np.clip(tt / .05, 0, 1) * np.exp(-np.maximum(0, tt - .45) / .15)) * v
# —— fire and light ——
def puff(v=1.):
    d = .5; tt = t_(d); return norm(lp(noise(d), 700) * env_exp(d, .05) + hp(noise(d), 4000) * np.clip(tt / .04, 0, 1) * env_exp(d, .15) * .25) * v
def match_(v=1.):
    d = .7; tt = t_(d); am = lp((rng.random(len(tt)) > .7) * 1.0, 60)
    x = bp(noise(d), 1800, 6500) * am * np.minimum(1, tt / .03) * np.exp(-np.maximum(0, tt - .16) / .05)
    fl = lp(noise(d), 1400) * np.sin(np.clip((tt - .12) / .5, 0, 1) * np.pi) * .7
    return norm(x + fl) * v
def fwoomp(d=.9, v=1., f=900):
    tt = t_(d); e = np.minimum(1, tt / .06) * np.exp(-tt / (d / 3)); return norm(lp(noise(d), f) * e + np.sin(2 * np.pi * 70 * tt) * e * .4) * v
def shimmer(d=1.2, v=1.):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt + rng.random() * 6) * env_exp(d, .3 + rng.random() * .4) for f in [2637, 3136, 3520, 4186, 4699]) / 5
    return norm(x * np.clip(tt / .02, 0, 1)) * v
def heart_(v=1.):                # a double thump, felt more than heard
    out = np.zeros(int(.7 * SR))
    for s_, a_ in [(0, 1.), (.2, .75)]:
        d = .22; tt = t_(d); c = np.sin(2 * np.pi * 48 * tt * (1 - .3 * tt)) * env_exp(d, .05) + lp(noise(d), 160) * env_exp(d, .03) * .6
        i = int(s_ * SR); out[i:i + len(c)] += c * a_
    return norm(out) * v
# —— firecrackers / fireworks ——
def crackers(d=1.2, v=1.):       # a dense string of crackles (20–60 ms apart, getting denser) + distant dull booms
    out = np.zeros(int((d + .4) * SR)); t = 0.
    while t < d:
        s = int(t * SR); k = .006 + rng.random() * .006
        c = hp(noise(k), 1200) * env_exp(k, .0012) * (.6 + rng.random() * .8) + np.sin(2 * np.pi * (300 + rng.random() * 300) * t_(k)) * env_exp(k, .002) * .4
        out[s:s + len(c)] += c
        if rng.random() < .12: b = lp(noise(.25), 200) * env_exp(.25, .05) * .8; out[s:s + len(b)] += b
        t += .02 + .04 * rng.random() * (1 - t / d * .6)
    return norm(out) * v
def firework(v=1.):
    d = 2.2; tt = t_(d); out = np.zeros(len(tt))
    wl = int(.45 * SR); f = 1200 + 1600 * t_(.45) / .45; w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t_(.45) / .45) * .25 + bp(noise(.45), 3000, 8000) * .1
    out[:wl] += w
    s = wl; b = lp(noise(1.2), 400) * env_exp(1.2, .18) * 1.2 + np.sin(2 * np.pi * 50 * t_(1.2)) * env_exp(1.2, .2); out[s:s + len(b)] += b
    cr = crackers(.9, .5); out[s + 2000:s + 2000 + len(cr)] += cr[:len(out) - s - 2000] * .6
    return norm(out) * v
def wind(d, v=1.):
    tt = t_(d); m = lp(rng.random(len(tt)), 3); return norm(bp(noise(d), 200, 1600) * (.3 + m)) * np.minimum(1, tt / 1.) * np.minimum(1, (d - tt) / .6) * v
def bird(v=1.):
    d = .35; out = np.zeros(int(d * SR))
    for k in range(3):
        s = int(k * .1 * SR); tt = t_(.07); f = 3800 + 1400 * np.sin(np.pi * tt / .07); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .07); out[s:s + len(x)] += x
    return norm(out) * v
def room(d):
    tt = t_(d); return lp(brown(d), 300) * np.minimum(1, tt / .8) * np.minimum(1, (d - tt) / .8)


from core.audio import pluck as P
# ---- sounds specific to this film ----
def hoof(v=1.):                  # a heavy cloven step: dull thump + a dry clack of hoof on boards
    d = .4; tt = t_(d)
    return norm(np.sin(2 * np.pi * 62 * tt * (1 - .3 * tt)) * env_exp(d, .07) + lp(noise(d), 500) * env_exp(d, .02) * .9 + bp(noise(d), 1200, 3200) * env_exp(d, .006) * .5) * v
def chain_(v=1.):                # a rattle of chain links: a cluster of small metallic ticks
    d = 1.1; out = np.zeros(int(d * SR)); t = 0.
    while t < d - .2:
        s = int(t * SR); k = .09; tt = t_(k); f = 2400 + rng.random() * 2600
        c = (np.sin(2 * np.pi * f * tt) * .6 + np.sin(2 * np.pi * f * 1.51 * tt) * .35) * env_exp(k, .018) + hp(noise(k), 3000) * env_exp(k, .004) * .5
        out[s:s + len(c)] += c * (.4 + rng.random() * .6); t += .035 + rng.random() * .09
    return norm(out) * v
def bellclank(v=1.):             # a big cow-bell clank: inharmonic metal, short ring
    d = 1.3; tt = t_(d); f = 520 + rng.random() * 140
    x = sum(a * np.sin(2 * np.pi * f * k * tt + k) * np.exp(-tt / dec) for k, a, dec in [(1, 1, .5), (1.43, .6, .35), (2.31, .45, .22), (3.9, .25, .12)])
    return norm(x * np.minimum(1, tt / .003) + hp(noise(d), 3000) * env_exp(d, .004) * .4) * v
def sacksnd(v=1.):               # rough cloth shuffling and rope creak
    d = .9; tt = t_(d); e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.3
    return norm(bp(noise(d), 200, 2200) * e * (.6 + .4 * lp(rng.random(len(tt)), 25)) + lp(noise(d), 120) * e * .5) * v
def woodthud(v=1.):
    d = .35; tt = t_(d); return norm(np.sin(2 * np.pi * 210 * tt * (1 - .2 * tt)) * env_exp(d, .05) + bp(noise(d), 400, 1800) * env_exp(d, .01) * .8) * v
def creak(d=2.4, v=1.):          # a slow door hinge: a wavering, rising squeal over a low rumble
    tt = t_(d); f = 260 + 140 * np.sin(np.pi * tt / d) + 18 * np.sin(2 * np.pi * 9 * tt)
    x = sum(np.sin(k * 2 * np.pi * np.cumsum(f) / SR) / k for k in range(1, 7)); x = bp(x, 300, 2600) * (.5 + .5 * lp(rng.random(len(tt)), 14))
    return norm((x + lp(brown(d), 200) * .8) * np.sin(np.pi * tt / d) ** .8) * v
def darkdrone(d, v=1.):          # low, unsettling pad: two detuned sub tones and a slow beating
    tt = t_(d); x = np.sin(2 * np.pi * 55 * tt) + .8 * np.sin(2 * np.pi * 58.3 * tt + 1) + .35 * np.sin(2 * np.pi * 110.7 * tt + 2) + lp(noise(d), 160) * .5
    return norm(x * np.minimum(1, tt / (d * .4)) * np.minimum(1, (d - tt) / (d * .4))) * v
def gasp(v=1.):
    d = .55; tt = t_(d); return norm(bp(noise(d), 600, 3500) * np.sin(np.pi * tt / d) ** 2 * (1 - .4 * tt / d)) * v
def breath_(d=2.4, v=1.):
    tt = t_(d); return norm(bp(noise(d), 120, 700) * (np.sin(2 * np.pi * tt / 1.6) * .5 + .5) * np.minimum(1, tt / .5) * np.minimum(1, (d - tt) / .6)) * v
def tagtap(v=1.):
    d = .12; tt = t_(d); return norm(bp(noise(d), 500, 4000) * env_exp(d, .012) + np.sin(2 * np.pi * 700 * tt) * env_exp(d, .02) * .4) * v
def coal_(v=1.):                 # coal rattling into a sock
    d = .8; out = np.zeros(int(d * SR)); t = 0.
    while t < .5:
        s = int(t * SR); k = .05; c = lp(noise(k), 2200) * env_exp(k, .01) * (.4 + rng.random() * .6) + np.sin(2 * np.pi * (180 + rng.random() * 160) * t_(k)) * env_exp(k, .015) * .4; out[s:s + len(c)] += c; t += .03 + rng.random() * .07
    return norm(out) * v
def fire_(d, v=1.):
    tt = t_(d); roar = lp(noise(d), 600) * (.5 + .5 * lp(rng.random(len(tt)), 6)) + lp(brown(d), 160) * 1.1; g_ = np.zeros_like(tt)
    for _ in range(int(d * 26)):
        s = int(rng.random() * (len(tt) - 400)); k = .004 + rng.random() * .006; c = hp(noise(k), 1500) * env_exp(k, .001) * rng.random(); g_[s:s + len(c)] += c
    return norm((roar + g_ * .5) * np.minimum(1, tt / 1.2) * np.minimum(1, (d - tt) / 1.5)) * v
def click(v=1.):
    d = .08; tt = t_(d); return norm(hp(noise(d), 1500) * env_exp(d, .004) + np.sin(2 * np.pi * 220 * tt) * env_exp(d, .03) * .5) * v
def step_(v=1.):
    d = .22; tt = t_(d); return norm(lp(noise(d), 900) * env_exp(d, .03) + np.sin(2 * np.pi * 70 * tt) * env_exp(d, .05) * .7) * v
def bellsnd(f=523.25, d=6., v=1.):
    tt = t_(d); x = np.zeros_like(tt)
    for k, a, dec in [(1, 1, 2.4), (2.0, .55, 1.6), (2.76, .4, 1.1), (5.4, .2, .55), (8.93, .1, .3)]: x += a * np.sin(2 * np.pi * f * k * tt + k) * np.exp(-tt / dec)
    return norm(x * np.minimum(1, tt / .004)) * v
def soft_bell(f, d=3., v=1.):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 1.4) + .3 * np.sin(2 * np.pi * f * 2.01 * tt) * np.exp(-tt / .6)
    return norm(x * np.minimum(1, tt / .006)) * v


def snowstep(v=1.):               # a boot in dry snow: squeak-crunch
    d = .26; tt = t_(d); return norm(bp(noise(d), 250, 2600) * env_exp(d, .05) * (.6 + .4 * lp(rng.random(len(tt)), 80)) + hp(noise(d), 2500) * env_exp(d, .012) * .35) * v
def tick(v=1.):
    d = .05; tt = t_(d); return norm(hp(noise(d), 1800) * env_exp(d, .004) + np.sin(2 * np.pi * 1500 * tt) * env_exp(d, .012) * .4) * v
def scrape(d=1.0, v=1.):          # a fingernail dragged across frosted glass
    tt = t_(d); am = .5 + .5 * lp(rng.random(len(tt)), 40); return norm(bp(noise(d), 2200, 7500) * am * np.sin(np.pi * tt / d) ** 1.2) * v
def wheelspin(d, v=1.):           # a spinning wheel: soft rhythmic whirr
    tt = t_(d); ph = 2 * np.pi * np.cumsum(9 + 3 * np.sin(2 * np.pi * tt / 2.6)) / SR
    return norm(bp(noise(d), 300, 2200) * (.5 + .5 * np.sin(ph)) ** 2 + lp(noise(d), 500) * .3) * np.minimum(1, tt / .5) * np.minimum(1, (d - tt) / .8) * v
def sweep(v=1.):                  # a straw broom on boards
    d = 1.3; tt = t_(d); am = .6 + .4 * np.sin(2 * np.pi * 2.3 * tt); return norm(bp(noise(d), 500, 3800) * am * np.sin(np.pi * tt / d) ** 1.2) * v
def candledim(v=1.):
    d = 1.6; tt = t_(d); return norm(lp(noise(d), 1500) * (.5 + .5 * lp(rng.random(len(tt)), 18)) * np.exp(-tt / .7) + np.sin(2 * np.pi * 70 * tt) * .0) * v
def draw_(v=1.):                  # a blade drawn slowly from a sheath
    d = .9; tt = t_(d); return norm(bp(noise(d), 2800, 9000) * (tt / d) ** .6 * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .5 * .8 + np.sin(2 * np.pi * 5200 * tt) * (tt / d) * env_exp(d, .5) * .25) * v
def snuff(v=1.):                  # fingers on a wick: a tiny hiss and a dull nothing
    d = .5; tt = t_(d); return norm(hp(noise(d), 3500) * env_exp(d, .05) * .8 + lp(noise(d), 600) * env_exp(d, .04) * .6) * v
def dripsnd(v=1.):
    d = .22; tt = t_(d); f = 1500 - 900 * np.clip(tt / .08, 0, 1); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .035) + hp(noise(d), 3000) * env_exp(d, .004) * .2) * v
def tallytap(v=1.):
    d = .25; tt = t_(d); return norm(np.sin(2 * np.pi * 180 * tt) * env_exp(d, .05) + bp(noise(d), 700, 3000) * env_exp(d, .008) * .7) * v


# ---- sounds specific to this film ----
def screech(v=1.):               # a sharp metallic scream from the brush: a rising squeal with harsh harmonics
    d = 1.5; tt = t_(d); f = 1700 + 1500 * np.sin(np.pi * np.clip(tt / d, 0, 1)) + 140 * np.sin(2 * np.pi * 31 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** .8 for k in range(1, 6)); x = bp(x, 900, 7500) + bp(noise(d), 2500, 8500) * .3
    return norm(x * np.minimum(1, tt / .03) * np.exp(-np.maximum(0, tt - .95) / .2)) * v
def hiss_(d=1.6, v=1.):          # steam escaping a pipe
    tt = t_(d); return norm((bp(noise(d), 2800, 9500) * (.7 + .3 * lp(rng.random(len(tt)), 25)) + lp(noise(d), 700) * .25) * np.minimum(1, tt / .06) * np.exp(-np.maximum(0, tt - .5) / .6)) * v
def wetbreath(d=1.8, v=1.):      # heavy, wet breathing: slow in and out with a crackle of fluid
    tt = t_(d); cyc = np.sin(np.pi * np.clip(tt / (d * .5), 0, 1)) ** 1.3 * (tt < d * .5) + .8 * np.sin(np.pi * np.clip((tt - d * .5) / (d * .5), 0, 1)) ** 1.1 * (tt >= d * .5)
    x = bp(noise(d), 180, 1600) * cyc; g_ = np.zeros_like(tt)
    for _ in range(int(d * 22)):
        s = int(rng.random() * (len(tt) - 300)); k = .004 + rng.random() * .007; c = lp(noise(k), 2600) * env_exp(k, .002) * rng.random(); g_[s:s + len(c)] += c
    return norm(x + g_ * .6 * cyc + lp(brown(d), 200) * .25 * cyc) * v
def dart_(v=1.):                 # something very fast through dry brush and gravel
    d = 1.1; tt = t_(d); am = .5 + .5 * lp(rng.random(len(tt)), 40)
    return norm((bp(noise(d), 600, 4500) * am + lp(noise(d), 300) * .6) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .6) * v
def gravel(v=1.):
    d = .3; tt = t_(d); out = np.zeros(len(tt))
    for k in range(4):
        s = int(k * .06 * SR); c = bp(noise(.09), 1200, 6500) * env_exp(.09, .02) * (.5 + rng.random() * .5); out[s:s + len(c)] += c
    return norm(out) * v
def grassstep(v=1.):
    d = .22; tt = t_(d); return norm(bp(noise(d), 300, 3000) * env_exp(d, .05) * (.6 + .4 * lp(rng.random(len(tt)), 60)) + lp(noise(d), 200) * env_exp(d, .04) * .5) * v
def tinrattle(d, v=1.):          # wind in corrugated metal: random clatter and a ringing sheet
    tt = t_(d); am = lp(rng.random(len(tt)) ** 3, 9) * 3; x = bp(noise(d), 1200, 6500) * np.clip(am, 0, 1)
    ring = (np.sin(2 * np.pi * 2310 * tt) * .2 + np.sin(2 * np.pi * 3170 * tt + 1) * .12) * np.clip(am, 0, 1) * .5
    return norm((x + ring) * np.minimum(1, tt / .8) * np.minimum(1, (d - tt) / .8)) * v
def tinthud(v=1.):               # a heavy body landing on a tin roof: boom + crash + ring
    d = 1.8; tt = t_(d); x = np.sin(2 * np.pi * 70 * tt * (1 - .2 * tt)) * env_exp(d, .12) + bp(noise(d), 400, 4000) * env_exp(d, .09) * .9
    ring = sum(np.sin(2 * np.pi * f * tt + k) * env_exp(d, .35) for k, f in enumerate([420, 1130, 1870, 2630])) * .25
    return norm(x + ring) * v
def handle_(v=1.):               # a stiff door handle yanked and rattled
    d = .35; out = np.zeros(int(d * SR))
    for s_, a_ in [(0, 1.), (.09, .7), (.2, .9)]:
        i = int(s_ * SR); k = .06; tt = t_(k); c = (hp(noise(k), 1500) * env_exp(k, .006) + np.sin(2 * np.pi * (700 + rng.random() * 400) * tt) * env_exp(k, .02) * .5) * a_; out[i:i + len(c)] += c
    return norm(out) * v
def static_(d, v=1.):            # dead-channel static with a mains hum
    tt = t_(d); return norm(noise(d) * .8 + np.sin(2 * np.pi * 60 * tt) * .25 + hp(noise(d), 5000) * .3) * np.minimum(1, tt / .03) * v
def shot_(v=1.):                 # a shotgun at arm's length: crack, boom, tail
    d = 2.2; tt = t_(d); x = hp(noise(.06), 1200) * env_exp(.06, .012) * 3
    x = np.concatenate([x, np.zeros(len(tt) - len(x))]) + lp(noise(d), 1400) * env_exp(d, .22) * 1.2 + np.sin(2 * np.pi * 48 * tt * (1 - .1 * tt)) * env_exp(d, .3) * 1.4
    return norm(x) * v
def gurgle_(d=2.2, v=1.):        # a low, wet gurgle
    tt = t_(d); bub = (np.sin(2 * np.pi * (5 + 4 * lp(rng.random(len(tt)), 6)) * tt) > .2) * 1.0; x = bp(noise(d), 90, 700) * lp(bub, 30) * 1.4 + np.sin(2 * np.pi * (70 + 20 * np.sin(2 * np.pi * 3 * tt)) * tt) * .5
    return norm(x * np.minimum(1, tt / .2) * np.exp(-np.maximum(0, tt - 1.2) / .6)) * v
def pump_(v=1.):                 # a pump-action shotgun racking
    d = .55; out = np.zeros(int(d * SR))
    for s_, a_ in [(0, 1.), (.26, .9)]:
        i = int(s_ * SR); k = .09; tt = t_(k); c = (hp(noise(k), 1800) * env_exp(k, .008) + np.sin(2 * np.pi * 900 * tt) * env_exp(k, .02) * .4 + lp(noise(k), 500) * env_exp(k, .03) * .8) * a_; out[i:i + len(c)] += c
    return norm(out) * v
def cloth_(v=1.):
    d = .6; tt = t_(d); return norm(bp(noise(d), 200, 2400) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.4) * v


# ====================== El Nahual: new sounds ======================
from core.audio import sampler as SM
def knock(v=1.):                 # a heavy fist on old planks: thud + dry wood slap + door-frame ring
    d = .7; tt = t_(d); return norm(np.sin(2 * np.pi * 85 * tt * (1 - .25 * tt)) * env_exp(d, .09) + bp(noise(d), 250, 1800) * env_exp(d, .025) * .9 + np.sin(2 * np.pi * 410 * tt) * env_exp(d, .12) * .25) * v
def bonecrack(v=1.):             # sharp crack + wet pop + a squeak of strain
    d = .5; tt = t_(d); c = hp(noise(.02), 1500) * env_exp(.02, .003) * 2.5; c = np.concatenate([c, np.zeros(len(tt) - len(c))])
    pop = lp(noise(d), 500) * env_exp(d, .04) * .8 + np.sin(2 * np.pi * 120 * tt) * env_exp(d, .05) * .6
    sq = np.sin(2 * np.pi * np.cumsum(1500 + 900 * np.clip(tt / .3, 0, 1)) / SR) * env_exp(d, .08) * .12
    return norm(c + pop + sq) * v
def riser(d, v=1.):              # rising noise + tone that ends in the hit
    tt = t_(d); p = tt / d; f = 90 * (1 + 8 * p ** 2)
    x = bp(noise(d), 300, 7000) * p ** 2 * .8 + np.sin(2 * np.pi * np.cumsum(f) / SR) * p ** 1.5 * .5 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * p ** 2 * .25
    return norm(x * (1 + .3 * np.sin(2 * np.pi * (3 + 9 * p) * tt))) * v
def impact(v=1., d=2.6):         # cinematic hit: sub boom + crack + noisy tail
    tt = t_(d); f = 46 * (1 + 1.2 * np.exp(-tt / .06))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .5) + lp(noise(d), 900) * env_exp(d, .18) * 1.1 + hp(noise(d), 2500) * env_exp(d, .03) * .8) * v
def scream_(d=1.9, v=1.):        # a woman's scream, synthesised: gliding f0, vibrato, formants, breath
    tt = t_(d); f0 = 520 + 520 * np.clip(tt / .35, 0, 1) - 160 * np.clip((tt - 1.1) / .8, 0, 1) + 22 * np.sin(2 * np.pi * 7 * tt) + 30 * lp(rng.random(len(tt)), 40)
    ph = 2 * np.pi * np.cumsum(f0) / SR; x = sum(np.sin(k * ph) / k ** .9 for k in range(1, 20))
    x = bp(x, 700, 1100) * 1.2 + bp(x, 1700, 2300) * .9 + bp(x, 2900, 3700) * .7 + bp(noise(d), 3000, 8000) * .25
    return norm(np.tanh(2.2 * norm(x)) * np.minimum(1, tt / .04) * np.minimum(1, (d - tt) / .25)) * v
def cluck(v=1.):
    d = .06; return norm(hp(noise(d), 2000) * env_exp(d, .01)) * v
def candle_clink(v=1.):
    d = .5; tt = t_(d); return norm(np.sin(2 * np.pi * 2300 * tt) * env_exp(d, .05) + hp(noise(d), 3000) * env_exp(d, .01) * .5 + np.sin(2 * np.pi * 110 * tt) * env_exp(d, .05) * .4) * v
def run_(v=1.):
    d = .2; tt = t_(d); return norm(lp(noise(d), 1100) * env_exp(d, .035) + np.sin(2 * np.pi * 90 * tt) * env_exp(d, .04) * .6) * v
def scrabble(d=3., v=1.):        # nails scrabbling on wood overhead
    tt = t_(d); out = np.zeros(len(tt))
    for _ in range(int(d * 11)):
        s = int(rng.random() * (len(tt) - 3000)); k = .02 + rng.random() * .03; c = bp(noise(k), 1500, 6000) * env_exp(k, .006) * (.4 + rng.random() * .6); out[s:s + len(c)] += c
    return norm(out * np.sin(np.pi * tt / d) ** .5 + lp(brown(d), 250) * .4) * v

def pitch(y, f, sr_=24000): return soxr.resample(y, int(sr_), int(sr_ / f))
def load(id_):
    y, sr = sf.read(os.path.join(D, 'voices', id_ + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    return y, sr
def vc(id_):
    y, sr = load(id_); y = norm(y, .9)
    if id_.startswith('N'):
        y = soxr.resample(y, sr, SR); y = compress(norm(y, .9), .3, 3); y = y + lp(y, 200) * .22; return y
    if id_.startswith('G'):          # grandma: a close, breathy whisper
        yy = soxr.resample(y, sr, SR); env = uniform_filter1d(np.abs(yy), int(.02 * SR)); yy = yy * .75 + hp(noise(len(yy) / SR), 2500)[:len(yy)] * env * 2.2
        yy = compress(norm(yy, .9), .25, 3.5); return yy + lp(yy, 250) * .1
    if id_ == 'M01':                 # the voice from the window: mother, wrapped around something low
        a = soxr.resample(y, sr, SR); b = soxr.resample(pitch(y, .74, sr), sr, SR); n = max(len(a), len(b)); a = np.pad(a, (0, n - len(a))); b = np.pad(b, (0, n - len(b)))
        m = np.tanh(1.6 * (a * .8 + b * .9)); m = m + bp(m, 800, 2500) * .3 * np.sin(2 * np.pi * 31 * np.arange(n) / SR); return compress(norm(m, .9), .25, 3)
    if id_ == 'F01':                 # father, through a wooden door
        a = soxr.resample(y, sr, SR); b = soxr.resample(pitch(y, .965, sr), sr, SR); n = max(len(a), len(b)); a = np.pad(a, (0, n - len(a))); b = np.pad(b, (0, n - len(b)))
        m = lp(a + .55 * b, 2300); return compress(norm(m, .9), .25, 3) * .85
    if id_ == 'L01':                 # distorted laughter
        a = soxr.resample(pitch(y, .62, sr), sr, SR); b = soxr.resample(pitch(y, .86, sr), sr, SR); n = max(len(a), len(b)); a = np.pad(a, (0, n - len(a))); b = np.pad(b, (0, n - len(b)))
        m = np.tanh(2.6 * (a + .7 * b)); return norm(m, .95)
    return soxr.resample(y, sr, SR)

# ====================== the score and the foley, from the story's beats ======================
SCORE = [(.5, 'C2', 9, .5), (9.0, 'Db2', 7, .5), (15.3, 'G2', 8, .3), (24, 'Gb2', 8, .4), (33, 'C2', 10, .5), (44, 'Db2', 7, .5), (TT['smile'] - .1, 'Gb1', 10, .9), (66.5, 'C2', 8, .4),
         (TT['father'] - 1, 'Db2', 6, .5), (TT['crawl'] - .3, 'Gb2', 8, .55), (TT['lights'] + .3, 'C2', 6, .45), (101, 'C2', 9, .6), (TT['glow'], 'Db2', 6, .6), (TT['circle'], 'Gb1', 5, .8), (TT['morning'], 'G2', 6, .3), (TT['night'], 'C2', 6, .5), (TT['name'] - 1, 'Db2', 4, .7)]
mus = np.zeros((N, 2))
for t0, nn, d, vel in SCORE:
    try: add(mus, SM.note('cellos', nn, d, vel=vel), t0, .55)
    except Exception as e: print('cello', nn, e)
add(amb, darkdrone(DUR, 1), 0, .22)
add(amb, wind(18, 1), .2, .35); add(amb, wind(14, 1), 117, .22); add(amb, wind(DUR - TT['night'] - 4, 1), TT['night'], .28)
EVS = []   # (t, fn, gain, pan)
def E(t, fn, g=1., pan=0.): EVS.append((t, fn, g, pan))
# 1: the warning
E(3.1, lambda: growl(1.0, 1), .22, -.4); E(6.4, lambda: growl(1.2, 1), .3, .5); E(TT['far_twist'], lambda: bonecrack(1), .4, .2); E(TT['far_twist'] + .4, lambda: bonecrack(1), .35, .2); E(TT['far_twist'] + 1.0, lambda: growl(1.2, 1), .45, .2)
E(TT['push'] - .5, lambda: swish(.9, 1, 200, 3000), .5); E(TT['shadow_dog'] - 1.4, lambda: riser(1.4, 1), .4); E(TT['shadow_dog'], lambda: impact(1, 2.0), .5); E(TT['shadow_dog'] + .2, lambda: growl(1.4, 1), .5)
# 2: arrival
for k in range(10): E(16.4 + k * .5, lambda: grassstep(1), .35, -.3 + k * .06)
for k in range(3): E([TT['lock1'], TT['lock2'], TT['lock3']][k], lambda: click(1), .7); E([TT['lock1'], TT['lock2'], TT['lock3']][k] - .2, lambda: woodthud(1), .55)
E(TT['whisper'] - .4, lambda: fire_(14, 1), .2); E(TT['stare'] - 1.0, lambda: riser(1.0, 1), .35); E(TT['stare'], lambda: impact(1, 1.8), .55)
# 3: the animal
E(TT['scratch'] - 2.0, lambda: breath_(2.4, 1), .25)
for i in range(12): E(TT['scratch'] + i * .55 + (.4 if i > 5 else 0), lambda: scrape(.45, 1), .65, .1)
E(TT['dogwin'] - 1.6, lambda: riser(1.6, 1), .55); E(TT['dogwin'], lambda: impact(1, 2.4), .85); E(TT['dogwin'] + .05, lambda: screech(1), .25); E(TT['mouth'], lambda: growl(1.4, 1), .5); E(TT['mouth'] + .2, lambda: wetbreath(1.6), .4)
E(TT['mvoice'] + .3, lambda: heart_(1), .5)
# 4: the transformation
for k, dt in enumerate([0, .35, .8, 1.25, 1.7]): E(TT['legs'] + dt, lambda: bonecrack(1), .8, -.3 + k * .15)
E(TT['spine'] - .1, lambda: creak(2.6, 1), .4); E(TT['spine'] + .6, lambda: bonecrack(1), .8); E(TT['spine'] + 1.3, lambda: bonecrack(1), .8); E(TT['rise'], lambda: bonecrack(1), .9); E(TT['rise'] + .8, lambda: bonecrack(1), .9)
E(TT['smile'] - 1.6, lambda: riser(1.6, 1), .55); E(TT['smile'], lambda: impact(1, 3.0), 1.0); E(TT['smile'] + .02, lambda: screech(1), .3)
# 5: the secret
for k in range(8): E(TT['rush'] + k * .24, lambda: run_(1), .45, .3 - k * .06)
E(TT['rush'] - .2, lambda: swish(.5, 1, 300, 4000), .5); E(TT['rush'] + 1.6, lambda: candle_clink(1), .25)
for i, k in enumerate(['knock1', 'knock2', 'knock3']): E(TT[k], lambda: knock(1), 1.0); E(TT[k] + .01, lambda: impact(1, 1.4), .45)
t_hb = TT['knock1'] - 1.8; hb = 0
while t_hb < TT['silence'] - .1:
    E(t_hb, lambda: heart_(1), .55); t_hb += max(.5, .88 - .008 * (t_hb - (TT['knock1'] - 1.8)) * 3.2)
for k in range(3): E(TT['father'] + 1.0 + k * .45, lambda: handle_(1), .5)
# 6: inside
E(TT['crawl'] - 1.0, lambda: riser(1.0, 1), .3)
for k in range(5): E(TT['crawl'] + k * 1.25, lambda: creak(1.6, 1), .35, -.6 + k * .3)
E(TT['crawl'] + .3, lambda: scrabble(5.5, 1), .55, 0)
E(TT['drop'], lambda: candle_clink(1), .8); E(TT['drop'] + .15, lambda: thud(.5), .4); E(TT['dark'], lambda: snuff(1), .7)
E(TT['scream'], lambda: scream_(1.8, 1), .95); E(TT['scream'] + .2, lambda: impact(1, 1.2), .5)
E(TT['lights'], lambda: swish(.8, 1, 200, 2500), .4); E(TT['lights'] + .4, lambda: breath_(2.4, 1), .3)
# 7: escape
for k in range(14): E(TT['run'] + k * .22, lambda: run_(1), .5, -.2 + (k % 3) * .2)
for i in range(7): E(TT['emerge'] + i * .55, lambda: creak(1.2, 1), .4, -.8 + i * .27)
for i in range(7): E(TT['emerge'] + i * .55 + .5, lambda: growl(.8, 1), .1 + .04 * i, -.8 + i * .27)
E(TT['glow'] - .4, lambda: riser(1.2, 1), .45); E(TT['glow'], lambda: impact(1, 2), .6)
for i in range(7):
    for dt in (0, .5, 1.0): E(TT['twist'] + i * .18 + dt, lambda: bonecrack(1), .35, -.8 + i * .27)
for i in range(4): E(TT['twist'] + i * .4, lambda: growl(1.2, 1), .5, -.6 + i * .4)
E(TT['circle'] - .6, lambda: riser(2.0, 1), .5); E(TT['circle'] + 1.3, lambda: wetbreath(2.2), .55); E(TT['circle'] + 2.0, lambda: impact(1, 2.2), .6)
# 8: the twist
E(TT['morning'], lambda: bird(1), .4, -.5); E(TT['morning'] + 1.6, lambda: bird(1), .3, .6); E(TT['morning'] + 3.3, lambda: bird(1), .35, .1)
for k in range(10): E(TT['morning'] + 1.2 + k * .5, lambda: step_(1), .25, 0)
E(TT['still'], lambda: heart_(1), .4); E(TT['still'] + 1.2, lambda: heart_(1), .4)
for k in range(9): E(TT['night'] + .5 + k * .55, lambda: growl(.9, 1), .12 + .03 * k, -.7 + (k % 4) * .45)
for k in range(5): E(TT['name'] - 2.0 + k * .8, lambda: heart_(1), .5)
E(TT['jump'] - 1.1, lambda: riser(1.1, 1), .8); E(TT['jump'], lambda: impact(1, 3.2), 1.4); E(TT['jump'] + .02, lambda: screech(1), .6); E(TT['jump'] + .05, lambda: growl(1.6, 1), .6)
E(TT['jump'] + .1, lambda: scream_(1.5, 1), .35)
for t0, fn, g_, p_ in EVS:
    try: add(fx, fn(), t0, g_ * .85, p_)
    except Exception as e: print('ev', t0, e)

# ---- voices ----
vo_env = np.zeros(N)
GV = dict(N=1.35, G=2.1, M=1.5, F=1.8, L=1.2)
for v in STORY['vo']:
    y = vc(v['id']); add(vo, y, v['t'], GV[v['id'][0]]); s = int(v['t'] * SR); vo_env[s:s + len(y)] = 1
vo = verb(vo, room_ir(.55), .08)
k = np.clip(uniform_filter1d(vo_env, int(.25 * SR)) * 1.6, 0, 1); tt = np.arange(N) / SR
fx = verb(fx, room_ir(.7, 3000), .14); fx *= (10 ** (-4 * k / 20))[:, None]; amb *= (10 ** (-7 * k / 20))[:, None]; mus *= (10 ** (-8 * k / 20))[:, None]
# silence windows: "the knocking stopped" and after the scream
def hole(a, b, f=0.02, depth=1.):
    m = np.ones(N); i0, i1 = int(a * SR), int(b * SR); m[i0:i1] = 1 - depth; k_ = int(f * SR); m[max(0, i0 - k_):i0] = np.linspace(1, 1 - depth, len(m[max(0, i0 - k_):i0])); return m
for a, b in [(TT['silence'] - .1, TT['silence'] + 1.1), (TT['scream'] + 1.05, TT['lights'] - .05)]:
    h = hole(a, b)[:, None]; fx *= h; amb *= h; mus *= h
mix = fx + amb + vo + mus * 1.0
dead = np.clip((tt - TT['black']) / .02, 0, 1); mix *= (1 - dead)[:, None]
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)[:int(DUR * SR)]
sf.write(os.path.join(D, 'mix.wav'), mix.astype(np.float32), SR)
def rms(x, a, b): y = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
print('mix.wav', mix.shape, 'peak', np.abs(mix).max().round(3))
bed = fx + amb + mus
for v in STORY['vo']: print(f"{v['id']}  voice {rms(vo, v['t'], v['t'] + min(v['dur'], 2)):6.1f}  bed {rms(bed, v['t'], v['t'] + min(v['dur'], 2)):6.1f}")
