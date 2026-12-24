"""Mix for "The Watchers of the Riverbank": foley + score + narration -> mix.wav"""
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

# —— the mine, the cave, the water ——
def fade(x, a=.02, b=.02):
    n = len(x); i, o = min(n, int(a * SR)), min(n, int(b * SR)); x = x.copy()
    if i: x[:i] *= np.linspace(0, 1, i)
    if o: x[-o:] *= np.linspace(1, 0, o)
    return x
def fan(d, v=1.):                # ventilation fans: a low roar chopped at blade rate, plus motor hum
    tt = t_(d); x = lp(brown(d), 260) if callable(brown) else lp(noise(d), 180)
    x = norm(x) * (.75 + .25 * np.sin(2 * np.pi * 11.3 * tt)) + .22 * np.sin(2 * np.pi * 57 * tt) + .12 * np.sin(2 * np.pi * 86 * tt + 1) + bp(noise(d), 200, 700) * .12
    return fade(norm(x), 1.2, 3.2) * v
def sub(v=1., d=2.4):            # deep sub-bass pulse (with a second harmonic so small speakers hear it)
    tt = t_(d); f = 38 * (1 + .5 * np.exp(-tt / .08)); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + .35 * np.sin(2 * ph)) * env_exp(d, .7) * np.minimum(1, tt / .03)) * v
def chime(v=1., d=5.):           # crystalline: glassy partials, slightly detuned, long tail
    tt = t_(d); x = np.zeros_like(tt)
    for i, f in enumerate([1318.5, 1975.5, 2637.0, 3322.4, 3951.1]):
        x += np.sin(2 * np.pi * f * tt) * np.exp(-tt / (2.2 - i * .3)) / (1 + i * .5) + np.sin(2 * np.pi * (f * 1.004) * tt) * np.exp(-tt / 1.3) * .35 / (1 + i)
    return norm(x * np.minimum(1, tt / .01)) * v
def drill(d, v=1.):              # pneumatic rock drill
    tt = t_(d); gate = (np.sin(2 * np.pi * 27 * tt) > .2).astype(float); x = bp(noise(d), 250, 3800) * (gate * .9 + .15) + np.sign(np.sin(2 * np.pi * 108 * tt)) * .16 + lp(noise(d), 160) * gate * .8
    return fade(norm(x), .05, .015) * v
def pick_(v=1.):                 # pick on rock
    d = .5; tt = t_(d); x = hp(noise(d), 1500) * env_exp(d, .008) + np.sin(2 * np.pi * 2150 * tt) * env_exp(d, .07) * .5 + np.sin(2 * np.pi * 3420 * tt) * env_exp(d, .04) * .3 + lp(noise(d), 300) * env_exp(d, .03) * .8
    return norm(x) * v
def rubble(d=2.2, v=1.):
    tt = t_(d); out = np.zeros(len(tt))
    for k in range(60):
        s = int((rng.random() ** 1.8) * (d - .2) * SR); w = .03 + rng.random() * .1; c = bp(noise(w), 150, 2600) * env_exp(w, w / 5) * (1 - s / len(tt)); out[s:s + len(c)] += c[:len(out) - s]
    return norm(out + lp(noise(d), 120) * env_exp(d, .6) * .7) * v
def resp(v=1.):                  # one breath through a respirator: valve, hissing inhale, valve, hollow exhale
    out = np.zeros(int(2.5 * SR))
    def put(x, at): i = int(at * SR); out[i:i + len(x)] += x[:len(out) - i]
    tt = t_(.9); put(click(.5), 0); put(bp(noise(.9), 900, 3600) * np.sin(np.pi * tt / .9) ** .7 * .75, .04)
    tt = t_(1.1); put(click(.35), 1.05); put((bp(noise(1.1), 180, 1100) + np.sin(2 * np.pi * 190 * tt) * .05) * np.sin(np.pi * tt / 1.1) ** 1.6, 1.1)
    return norm(out) * v
def rush(d, v=1.):               # water forcing back into the cavern
    tt = t_(d); x = bp(noise(d), 180, 2600) * (.75 + .25 * norm(lp(noise(d), 5))) + lp(noise(d), 200) * .9 + bp(noise(d), 2600, 7000) * .22
    for k in range(int(d * 18)):
        s = int(rng.random() * (d - .1) * SR); w = .05; f = 260 + rng.random() * 600 + 900 * t_(w) / w; c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t_(w) / w) * .3; x[s:s + len(c)] += c
    return fade(norm(x * (.55 + .45 * np.minimum(1, tt / 4))), .06, .012) * v
def bubbles(d, v=1.):
    tt = t_(d); x = lp(noise(d), 130) * .5
    for k in range(int(d * 9)):
        w = .07 + rng.random() * .06; s = int(rng.random() * (d - .2) * SR); f = 180 + rng.random() * 300 + 500 * t_(w) / w; c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t_(w) / w) * (.15 + rng.random() * .25); x[s:s + len(c)] += c
    return fade(norm(x), .8, .8) * v
def pump_hum(d, stop, v=1.):     # big pumps running, then winding down at `stop`
    tt = t_(d); k = np.clip((tt - stop) / 1.5, 0, 1); f = 62 * (1 - .8 * k); ph = 2 * np.pi * np.cumsum(f) / SR; thr = .6 + .4 * np.maximum(0, np.sin(ph * .125)) ** 3
    x = (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * thr + bp(noise(d), 300, 1500) * .1
    return fade(norm(x * (1 - k ** 2)), .3, .05) * v
def swell(d, v=1.):              # deep resonant swell that is cut off dead
    tt = t_(d); p = tt / d; x = np.zeros_like(tt)
    for f, a in [(36.7, 1), (55, .7), (73.4, .6), (110, .35), (146.8, .2), (220, .08)]: x += a * (np.sin(2 * np.pi * f * tt) + np.sin(2 * np.pi * f * 1.006 * tt))
    x = x * p ** 1.8 + bp(noise(d), 80, 600) * p ** 2.5 * .7
    return fade(norm(x), .5, .008) * v
def proj(d, v=1.):               # an old film projector
    tt = t_(d); out = lp(noise(d), 500) * .12
    for i in range(int(d * 16)):
        s = int(i / 16 * SR); c = bp(noise(.012), 1500, 5000) * env_exp(.012, .003); out[s:s + len(c)] += c[:len(out) - s]
    return fade(norm(out), .2, .2) * v
def fuse(d, v=1.):
    tt = t_(d); return fade(norm(hp(noise(d), 3000) * (.6 + .4 * np.abs(norm(lp(noise(d), 30))))), .1, .02) * v

# ====================== narration ======================
def pitch(y, f, sr_=24000): return soxr.resample(y, int(sr_), int(sr_ / f))
def load(id_):
    y, sr = sf.read(os.path.join(D, 'voices', id_ + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    return y, sr
def vc(id_):
    y, sr = load(id_); y = soxr.resample(norm(y, .9), sr, SR); y = compress(norm(y, .9), .3, 3); return y + lp(y, 200) * .22

# —— the riverbank ——
def cicada(d, v=1.):                 # a pulsing high buzz, two insects slightly out of step
    tt = t_(d); x = np.zeros(len(tt))
    for f, r, ph in [(4700, 38, 0), (5350, 44, 1.3)]: x += bp(noise(d), f - 260, f + 260) * (.5 + .5 * np.sign(np.sin(2 * np.pi * r * tt))) * (.55 + .45 * np.sin(2 * np.pi * tt / 3.7 + ph))
    return fade(norm(x), 1.2, 1.2) * v
def frogs(d, v=1., rate=1.5):        # little Cuban tree frogs: short rising peeps, and one low croaker
    out = np.zeros(int(d * SR)); t = .2
    while t < d - .5:
        f0 = 1900 + rng.random() * 900; w = .07 + rng.random() * .06; tt = t_(w); c = np.sin(2 * np.pi * (f0 * tt + f0 * 1.1 * tt ** 2)) * np.sin(np.pi * tt / w) ** 1.5 * (.3 + .7 * rng.random()); s = int(t * SR); out[s:s + len(c)] += c[:len(out) - s]
        if rng.random() < .16:
            w2 = .32; t2 = t_(w2); c = np.sin(2 * np.pi * 210 * t2) * (.5 + .5 * np.sin(2 * np.pi * 34 * t2)) * np.sin(np.pi * t2 / w2); s = int((t + .1) * SR); out[s:s + len(c)] += .8 * c[:max(0, len(out) - s)]
        t += (.1 + rng.random() * .9) / rate
    return norm(out) * v
def lap(d, v=1.):                    # water lapping at the bank
    tt = t_(d); e = np.clip(norm(lp(noise(d), 1.4)) * .7 + .35, 0, 1) ** 1.5; x = bp(noise(d), 250, 1500) * e
    for k in range(int(d * 2.2)):
        w = .09; t2 = t_(w); f = 420 + rng.random() * 700; c = np.sin(2 * np.pi * (f * t2 + f * 3 * t2 ** 2)) * env_exp(w, w / 4) * .5 * rng.random(); s = int(rng.random() * (d - .2) * SR); x[s:s + len(c)] += c
    return fade(norm(x), .8, .8) * v
def splash_(v=1., big=1.):
    d = 1.5; tt = t_(d); x = bp(noise(d), 300, 5500) * np.exp(-tt * 5 / big) + lp(noise(d), 240) * np.exp(-tt * 7) * 2.2
    for k in range(int(26 * big)):
        w = .05; t2 = t_(w); f = 700 + rng.random() * 1500; c = np.sin(2 * np.pi * (f * t2 + f * 5 * t2 ** 2)) * env_exp(w, w / 4) * .45; s = int((.12 + rng.random() * 1.1) * SR); x[s:s + len(c)] += c * (1 - s / SR / 1.6)
    return fade(norm(x), .002, .3) * v
def drum(f=78, v=1.):                # a deep hollow wooden drum
    d = 1.3; tt = t_(d); return norm(np.sin(2 * np.pi * (f * tt + 14 * (1 - np.exp(-tt * 22)) / 22 * 4)) * np.exp(-tt * 5.2) + .5 * np.sin(2 * np.pi * f * 2.41 * tt) * np.exp(-tt * 11) + .35 * bp(noise(d), 300, 1400) * np.exp(-tt * 70)) * v
def giggle(d=2.2, v=1., f=430, wet=1):     # mischievous laughter, wobbling as if heard through water
    out = np.zeros(int((d + 1.2) * SR)); t = 0; k = 0
    while t < d - .2:
        w = .12 + rng.random() * .04; t2 = t_(w); ff = f * (1.35 - .5 * (t / d)) * (1 + .1 * rng.random()); ph = 2 * np.pi * np.cumsum(ff * (1 + .10 * np.sin(np.pi * t2 / w))) / SR
        src = sum(np.sin(ph * n) / n ** 1.1 for n in range(1, 12)); c = (bp(src, 650, 1250) * 1.2 + bp(src, 1900, 3000) * .6 + .25 * src) * np.sin(np.pi * t2 / w) ** .8 * (.6 + .4 * rng.random()) + .1 * bp(noise(w), 1500, 5000) * np.exp(-t2 * 40); s = int(t * SR); out[s:s + len(c)] += c; t += w + .055 + (.16 if k % 5 == 4 else 0); k += 1
    if wet:
        n = np.arange(len(out)); wob = n + 70 * np.sin(2 * np.pi * 5.3 * n / SR) + 40 * np.sin(2 * np.pi * 2.1 * n / SR); y = np.interp(wob, n, out); y = lp(y, 1500); o2 = y.copy()
        for dl, g_ in [(.17, .55), (.34, .35), (.55, .22)]: m = int(dl * SR); o2[m:] += y[:-m] * g_
        out = o2
    return norm(out) * v
def moo(v=1.):
    d = 1.7; tt = t_(d); f = 125 + 45 * np.sin(np.pi * np.clip(tt / 1.3, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * n) / n for n in range(1, 14)); return norm(lp(x, 900) * np.sin(np.pi * tt / d) ** .6) * v
def cowbell(v=1.):
    d = .5; tt = t_(d); return norm((np.sin(2 * np.pi * 587 * tt) + .8 * np.sin(2 * np.pi * 845 * tt) + .3 * np.sin(2 * np.pi * 1510 * tt)) * np.exp(-tt * 11)) * v
def leafs(d, v=1.):
    e = np.clip(norm(lp(noise(d), 2)) * .8 + .3, 0, 1); return fade(norm(bp(noise(d), 1800, 7500) * e * (.6 + .4 * np.abs(norm(lp(noise(d), 16))))), .5, .5) * v
def crackle(d, v=1.):
    x = lp(noise(d), 500) * .12
    for k in range(int(d * 11)): w = .012; c = noise(w) * env_exp(w, w / 5) * rng.random() ** 2; s = int(rng.random() * (d - .1) * SR); x[s:s + len(c)] += c
    return fade(norm(x), .3, .3) * v
def rooster(v=1.):
    d = 1.6; tt = t_(d); f = np.interp(tt, [0, .15, .2, .4, .45, 1.1, 1.6], [620, 760, 700, 880, 820, 1010, 620]); a = np.interp(tt, [0, .03, .16, .2, .38, .44, .6, 1.2, 1.6], [0, .8, .7, .1, .8, .2, 1, .8, 0]); ph = 2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 28 * tt))) / SR; return norm(sum(np.sin(ph * n) / n ** .8 for n in range(1, 8)) * a) * v

mus = np.zeros((N, 2)); T_ = TT; SCN = dict((n, s) for n, s in STORY['scenes'])
def play(inst, t0, note, d, vel, g, pan=0.):
    try: add(mus, SM.note(inst, note, d, vel=vel), t0, g, pan)
    except Exception as e: print('note', inst, note, e)
def gtr(t0, note, d, vel, g, pan=.12): play('guitar_nylon', t0, note, d, vel, g, pan)
# 0–20: a low cello note under the drum
for t0, nn, d, vel in [(.4, 'D2', 7, .42), (6.0, 'D2', 7, .34), (12.4, 'Bb1', 6, .4), (17.6, 'A1', 5.5, .4), (22.0, 'D2', 4, .5)]: play('cellos', t0, nn, d, vel, .9)
for t0, nn in [(1.2, 'A3'), (2.0, 'D4'), (2.8, 'F4'), (6.2, 'D4'), (7.4, 'A3'), (8.8, 'Bb3')]: gtr(t0, nn, 3, .4, .9)
play('violins_trem', T_['waters'], 'A4', 5.5, .25, .22, .2); play('violins_trem', T_['waters'] + 1, 'Bb4', 5, .3, .2, -.3)
# 20–55: tense, slow strings
for t0, nn, d in [(25.2, 'D2', 6), (30.5, 'F2', 5.5), (35.3, 'Bb1', 7), (42.6, 'A1', 7.5), (49.6, 'D2', 6), (55.4, 'Ab1', 5)]: play('cellos', t0, nn, d, .42, .8)
for t0, nn, d, v in [(27, 'F4', 6, .2), (32.5, 'E4', 5, .2), (39.3, 'A4', 4, .28), (43.2, 'D5', 4, .28), (55.2, 'Eb5', 4.4, .4)]: play('violins', t0, nn, d, v, .3, -.2)
for i, nn in enumerate(['D4', 'F4', 'A4', 'G#4', 'F4', 'D4', 'E4', 'F4', 'C#4', 'E4', 'A3']): gtr(T_['rarely'] + .3 + i * .42, nn, .8, .45, .8, -.1 + .02 * i)      # sly little tune for the trickster
# 55–90: three streams, then the lagoon and the net
for t0, nn, d in [(59.8, 'D2', 8), (68.0, 'G1', 9), (77.4, 'D2', 6), (82.9, 'C2', 4), (86.6, 'F2', 5)]: play('cellos', t0, nn, d, .42, .8)
for i, nn in enumerate(['D3', 'A3', 'D4', 'F4', 'A4']): gtr(T_['spain'] + i * .22, nn, 3, .5, .9, .3 - i * .1)
for t0, nn, d, v in [(74, 'Bb4', 4, .26), (83.4, 'D5', 3, .4)]: play('violins_trem', t0, nn, d, v, .28, .2)
for nn in ['F4', 'A4', 'C5']: play('violins', T_['sunup'], nn, 4, .34, .24)
# 90–end
for i, nn in enumerate(['F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'G3', 'Bb3', 'D4', 'G4']): gtr(T_['today'] + i * .42, nn, 1.2, .42, .8)
for t0, nn, d in [(95.8, 'D2', 7), (102.0, 'A1', 6.5), (108.2, 'D2', 4)]: play('cellos', t0, nn, d, .38, .8)
play('violins', T_['still'], 'A5', 4.5, .2, .2); gtr(T_['step'] + .5, 'D4', 4, .4, .8); gtr(T_['ripple'], 'A3', 3, .35, .8)

EVS = []
def E(t, fn, g=1., pan=0.): EVS.append((t, fn, g, pan))
# the night: cicadas, frogs and lapping water, thinner where the scene is indoors, underwater or daylight
for a, b, c, f in [(0, 25, .2, .22), (35, 43.2, .16, .22), (42.6, 55.6, .1, .16), (67.8, 87.5, .12, .18), (95.2, 102.2, .16, .2)]: E(a, lambda d=b - a: cicada(d), c, .3); E(a, lambda d=b - a: frogs(d), f, -.3)
for a, b, g_ in [(0, 6.5, .3), (12.3, 25, .3), (35.2, 42.7, .28), (53.6, 55.6, .3), (68, 77.5, .26), (95.6, 102.4, .3)]: E(a, lambda d=b - a: lap(d), g_, .1)
for t0, f in [(.5, 78), (1.7, 78), (2.1, 98), (3.6, 78), (5.4, 70), (17.7, 78), (19.3, 78), (21.0, 78)]: E(t0, lambda f=f: drum(f), .5)
E(T_['name'] - .1, lambda: drum(62), .65); E(T_['name'] - .3, lambda: splash_(1, 1.2), .38); E(T_['name'] + .7, lambda: giggle(1.0), .16, .3)
E(SCN['elder'], lambda: crackle(7), .28, .1); E(T_['splash'], lambda: splash_(), .6, .35); E(T_['splash'] + .5, lambda: sub(1, 2), .35)
E(SCN['ink'], lambda: leafs(9.5), .14, -.4); E(27.0, lambda: splash_(1, .5), .14, .5); E(T_['east'] - .5, lambda: swish(.7, 1, 300, 3000), .2); E(T_['chichi'], lambda: stamp(1), .4)
E(T_['sun'] + .4, lambda: splash_(1, 1.1), .3); 
for k in range(4): E(T_['sun'] + 1.0 + k * .45, lambda: splash_(1, .4), .16, -.2 + k * .1)
for key, p_ in [('eyes', -.3), ('hair', .3), ('web', -.2)]: E(T_[key], lambda: chime(1, 2.2), .14, p_)
E(T_['rarely'], lambda: giggle(1.8, 1, 480, 0), .15, .1)
for k in range(9): E(SCN['cattle'] + .3 + k * .42, lambda: cowbell(), .13, .4)
E(T_['trick'] + .3, lambda: moo(), .3, -.4); E(T_['cattle'] + 1.4, lambda: gravel(1), .3, .1)
E(T_['canoe'] + .25, lambda: creak(.7, 1), .3); E(T_['canoe'] + .5, lambda: splash_(1, .8), .45, -.3); E(T_['canoe'] + .92, lambda: splash_(1, 1.5), .5, .3); E(T_['canoe'] + .6, lambda: giggle(1.0, 1, 500, 0), .16, -.4)
E(SCN['swim'], lambda: lp(noise(4.3), 260) / 1.2, .16); E(SCN['swim'] + .1, lambda: bubbles(4) if callable(bubbles) else sub(1, 3), .3); E(T_['swim'] + .6, lambda: giggle(2.4), .3, -.3); E(T_['swim'], lambda: sub(1, 3.4), .45)
# three traditions: a low rattle, the drum, the sea wind
E(T_['taino'], lambda: leafs(1.4), .22, -.6); 
for t0, f in [(0, 98), (.3, 98), (.45, 130), (.9, 78), (1.2, 98), (1.5, 130), (1.65, 98)]: E(T_['africa'] + t0, lambda f=f: drum(f), .45, 0)
E(T_['spain'], lambda: wind(3, 1), .22, .5); E(T_['spain'] + .2, lambda: creak(1.4, 1), .16, .5); E(T_['spain'] + 1.0, lambda: splash_(1, .7), .22)
E(T_['remedios'], lambda: bellsnd(247, 5, 1), .15, .1); E(T_['haunted'] - .1, lambda: splash_(1, .9), .28, .3); E(T_['haunted'] + .7, lambda: giggle(2.6), .32, .35)
# low percussion that builds like a heartbeat, all the way to the net
t0 = SCN['remedios'] + .6; k = 0
while t0 < T_['net']:
    q = (t0 - SCN['remedios']) / (T_['net'] - SCN['remedios']); E(t0, lambda: drum(66), .22 + .3 * q); E(t0 + .24, lambda: drum(58), .14 + .22 * q); t0 += 1.25 - .5 * q
E(SCN['porch'], lambda: creak(1.8, 1), .18, -.4); E(SCN['porch'] + 2.6, lambda: creak(1.8, 1), .14, -.4)
E(T_['trap'], lambda: swish(.8, 1, 300, 3500), .45); E(T_['net'] + .5, lambda: tap(1) if callable(tap) else stamp(1), .4); E(T_['net'] + .55, lambda: leafs(1.6), .24); E(T_['net'] + .7, lambda: giggle(.6, 1, 560, 0), .14)
E(T_['sunup'] - .3, lambda: rooster(), .16, .5); E(T_['weak'], lambda: chime(1, 4), .22)
for k in range(6): E(SCN['today'] + .2 + k * .85, lambda: bird(1), .16, -.6 + k * .24)
E(T_['believe'] + .1, lambda: splash_(1, .5), .24, .1); E(T_['believe'] + .5, lambda: giggle(.8, 1, 500, 0), .13, .1)
for k in range(6): E(SCN['creek'] + .3 + k * .62, lambda: step_(1), .2, -.4 + k * .05)
E(T_['mist'], lambda: wind(4, 1), .14); E(T_['still'] + .8, lambda: sub(1, 3), .4)
E(T_['step'] + .1, lambda: gravel(1), .24, -.3); E(T_['step'] + .6, lambda: heart_(1), .35); E(T_['step'] + 1.6, lambda: heart_(1), .28)
# the last ripple, then the forest swells for one beat and stops dead
E(T_['ripple'] - .05, lambda: splash_(1, .35), .3, .05)
sw = T_['hush'] - T_['last'] + 1.6; ramp = lambda x: x[:int(sw * SR)] * np.linspace(.12, 1, int(sw * SR)) ** 2.2
E(T_['last'] - 1.4, lambda: ramp(cicada(sw + 1.4)), .75, .3); E(T_['last'] - 1.4, lambda: ramp(frogs(sw + 1.4, 1, 4)), .7, -.3); E(T_['last'] - 1.4, lambda: ramp(leafs(sw + 1.4)), .4)

for t0, fn, g_, p_ in EVS:
    try: add(fx, fn(), t0, g_ * 1.5, p_)
    except Exception as e: print('ev', t0, e)

vo_env = np.zeros(N)
for v in STORY['vo']:
    y = vc(v['id']); add(vo, y, v['t'], 1.35); s = int(v['t'] * SR); vo_env[s:s + len(y)] = 1
vo = verb(vo, room_ir(.55), .08); mus *= 1.6
k = np.clip(uniform_filter1d(vo_env, int(.25 * SR)) * 1.6, 0, 1); tt = np.arange(N) / SR
fx = verb(fx, room_ir(1.3, 4200), .18); fx *= (10 ** (-5 * k / 20))[:, None]; mus = verb(mus, room_ir(1.8, 4200), .24); mus *= (10 ** (-5 * k / 20))[:, None]
m = (1 - np.clip((tt - T_['hush']) / .05, 0, 1))[:, None]; fx *= m; mus *= m      # abrupt, complete silence
mix = fx + vo + mus
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)[:int(DUR * SR)]
sf.write(os.path.join(D, 'mix.wav'), mix.astype(np.float32), SR)
def rms(x, a, b): y = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
print('mix.wav', mix.shape, 'peak', np.abs(mix).max().round(3))
bed = fx + mus
for v in STORY['vo']: a, b = v['t'], v['t'] + v['dur']; print(f"{v['id']}  voice {rms(vo, a, b):6.1f}  bed {rms(bed, a, b):6.1f}  loudest bed second {max(rms(bed, x, x + 1) for x in np.arange(a, b - 1, .5)):6.1f}")
print('swell', [round(rms(mix, T_['hush'] - q, T_['hush'] - q + .5), 1) for q in (3, 2, 1, .5)], 'after', round(rms(mix, T_['hush'] + .1, T_['hush'] + .9), 1))
