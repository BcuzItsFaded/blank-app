"""Mix for "El Fantasma de Nachito": foley + score + narration -> mix.wav"""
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

# —— at the grave ——
from core.audio import pluck as PK
def whispers(d, v=1., rate=5.2, seed=1):   # children whispering: breath noise shaped into wordless syllables by moving formants
    r = np.random.default_rng(seed); out = np.zeros(int((d + .4) * SR)); t = 0.
    while t < d - .3:
        for _ in range(r.integers(3, 7)):
            L = r.uniform(.09, .2); n = int(L * SR); f1, f2 = r.choice([[800, 1900], [500, 2700], [420, 3100], [950, 1600], [600, 2300]]); w = r.standard_normal(n)
            y = bp(w, f1 * .8, f1 * 1.25) + .9 * bp(w, f2 * .88, f2 * 1.14) + .35 * bp(w, 4200, 5600); y = y * np.sin(np.linspace(0, np.pi, n)) ** 1.2
            if r.random() < .35: k = int(.06 * SR); s_ = hp(r.standard_normal(k), 5200) * np.hanning(k); y = np.concatenate([s_ * .5, y])
            i = int(t * SR); m_ = min(len(y), len(out) - i)
            if m_ > 0: out[i:i + m_] += y[:m_] * r.uniform(.5, 1)
            t += L + r.uniform(.01, .07)
            if t > d - .2: break
        t += r.uniform(.25, .6)
    return fade(norm(out), .3, .4) * v
def puffout(v=1.): return fade(bp(noise(.35), 300, 2400) * env_exp(.35, .07), .01, .1) * v      # a candle blown out
def spade(v=1.): d = .5; tt = t_(d); return norm(bp(noise(d), 900, 5200) * env_exp(d, .07) + lp(noise(d), 300) * env_exp(d, .1)) * v
def boyvoice(d=1.6, v=1., wet=0):      # a wordless, distant cry: gliding tone with two vowel formants, more wind than voice
    tt = t_(d); f = np.interp(tt, [0, .2, d * .7, d], [430, 620, 580, 400]) * (1 + .02 * np.sin(2 * np.pi * 6 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * n) / n for n in range(1, 9)); x = bp(x, 700, 1300) + .5 * bp(x, 2300, 3100) + bp(noise(d), 900, 2600) * .25; return fade(norm(x), .08, .6) * v

mus = np.zeros((N, 2)); T_ = TT; S_ = SCN = dict((n, s) for n, s in STORY['scenes'])
def play(inst, t0, note, d, vel, g, pan=0.):
    try: add(mus, SM.note(inst, note, d, vel=vel), t0, g, pan)
    except Exception as e: print('note', inst, note, e)
_mb = {}
def MB(m, vel):
    k_ = (round(m, 2), vel)
    if k_ not in _mb: y = np.asarray(PK.pluck('music_box', m, 2.6, vel)); _mb[k_] = norm(y.mean(1) if y.ndim > 1 else y)
    return _mb[k_] * vel
MIDI = lambda n: {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + (1 if '#' in n else -1 if 'b' in n else 0) + 12 * (int(n[-1]) + 1)
def box(t0, note, vel=.5, g=.5, pan=0., bend=0.): add(mus, MB(MIDI(note) + bend, vel), t0, g, pan)
# an original little lullaby in D minor, 3/4, on a music box that needs winding: it slows and drifts flat when the lights go
TUNE = ['D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'F5', 'D5', 'A4', 'Bb4', 'D5', 'F5', 'E5', 'D5', 'C#5', 'D5', None, None]
BASS = {0: 'D4', 3: 'C4', 6: 'Bb3', 9: 'G3', 12: 'A3', 15: 'D4'}
def lullaby(t0, t1, step=.42, g=.42, slow=0., bend=0., k0=0):
    t, k = t0, k0
    while t < t1 - .1:
        q = (t - t0) / (t1 - t0); n = TUNE[k % 18]
        if n: box(t, n, .5, g, .15, -bend * q)
        if k % 18 in BASS: box(t, BASS[k % 18], .4, g * .6, -.15, -bend * q)
        t += step * (1 + slow * q); k += 1
lullaby(.4, S_['bedroom'] - .3, .46, .4)
lullaby(T_['candles'], T_['lights'] + 1.0, .4, .36)
lullaby(S_['wind'] + .2, T_['out'] + .4, .44, .36, 1.2, .9)
lullaby(T_['fright'], S_['burial'] + 2, .7, .26, .4, .3)
lullaby(S_['parents'] + .5, S_['above'], .56, .28)
lullaby(T_['lit'], S_['haunting'] - .6, .42, .38)
lullaby(S_['haunting'] + 1, S_['today'] - .3, .6, .34, 0, .35)
lullaby(S_['today'] + .2, S_['ending'], .42, .26)
lullaby(S_['ending'] + .1, T_['hush'], .46, .42, 1.5, .8)
for t0, nn, d, v in [(0, 'D2', 8, .26), (7, 'Bb1', 7, .26), (S_['bedroom'], 'D2', 6, .28), (S_['scream'], 'A1', 5, .42), (S_['wind'], 'G#1', 5.5, .42), (S_['dark'], 'D2', 3, .5), (S_['found'], 'Bb1', 5, .36), (S_['found'] + 4, 'A1', 5, .34), (S_['burial'], 'D2', 4.6, .42), (S_['caretaker'], 'G#1', 5.4, .3), (T_['outside'], 'A1', 5.5, .5),
  (S_['again'], 'D2', 4, .36), (T_['rise'], 'Ab1', 2.6, .5), (S_['parents'], 'Bb1', 6, .34), (S_['above'], 'D2', 5.5, .3), (S_['offerings'], 'F2', 5.5, .24), (S_['offerings'] + 5.5, 'Bb1', 5.5, .24), (S_['haunting'], 'D2', 6, .34), (S_['haunting'] + 6, 'G#1', 6, .34), (S_['alone'], 'A1', 3.4, .3), (S_['ending'], 'D2', 4.5, .34), (T_['left'] - .4, 'G#1', 4, .42)]: play('cellos', t0, nn, d, v, .75)
for t0, nn, d, v, p_ in [(T_['scream'], 'Eb5', 3, .36, .2), (T_['scream'], 'A4', 3, .34, -.2), (T_['gust'], 'F5', 3, .3, .2), (T_['outside'], 'Eb5', 4, .36, .2), (T_['outside'], 'D5', 4, .34, -.2), (T_['wander'], 'A5', 4, .18, .3), (T_['left'], 'Bb5', 3.2, .24, 0)]: play('violins_trem', t0, nn, d, v, .24, p_)

EVS = []
def E(t, fn, g=1., pan=0.): EVS.append((t, fn, g, pan))
# cold wind wherever we are outdoors, a thread of it indoors
for a, b, g_ in [(0, S_['name'] + 1, .24), (S_['bedroom'], S_['wind'], .07), (S_['burial'] - .4, S_['offerings'], .22), (S_['offerings'], S_['haunting'], .11), (S_['haunting'] - .4, S_['today'], .25), (S_['today'], S_['ending'], .05), (S_['ending'] - .4, DUR, .26)]: E(a, lambda d=b - a: fade(wind(d, 1), .8, .8), g_, -.2)
for a, b, g_ in [(S_['scream'], S_['burial'], .2), (S_['caretaker'], S_['above'], .18), (S_['haunting'], S_['today'], .14)]: E(a, lambda d=b - a: fade(darkdrone(d), 1.5, 1.5), g_)
# distant cemetery bells
for t0, g_ in [(.6, .14), (4.2, .11), (S_['burial'] + .1, .2), (S_['burial'] + 2.3, .17), (S_['caretaker'] + .2, .12), (T_['buried'] + .2, .1), (S_['haunting'] + .3, .13), (S_['alone'] + .3, .1), (S_['ending'] + .4, .12)]: E(t0, lambda: lp(bellsnd(196, 6, 1), 1400), g_, .5)
# whispers
for a, d, g_, p_, sd in [(T_['company'], 3, .12, .7, 1), (S_['bedroom'] + 1, 4, .07, -.7, 2), (T_['black'] - .6, 2, .14, .7, 3), (T_['nobody'], 2.4, .12, -.7, 4), (T_['rise'], 2.2, .13, .7, 5), (T_['years'] + 1, 6, .13, -.7, 6), (T_['wander'], 3.6, .15, .7, 7), (T_['alone'], 2.8, .12, -.7, 8), (T_['perhaps'], 6.8, .14, .8, 9), (T_['left'], 2.9, .17, -.8, 10)]: E(a, lambda d=d, sd=sd: hp(whispers(d, 1, 5, sd), 900), g_, p_)
for k in range(10): E(T_['toys'] - .5 + k * .22, lambda: tap(1), .12, -.5 + k * .1)
# bedroom
for d in [0, .9, .45, 1.3]: E(T_['candles'] + d, lambda: match_(1), .13, .3 - d * .4)
E(S_['bedroom'] + .6, lambda: creak(1.6, 1), .1, -.4); E(S_['bedroom'] + 5.2, lambda: creak(1.2, 1), .1, .4)
E(T_['lights'] + 1.05, lambda: puffout(), .4); E(T_['lights'] + 1.1, lambda: sub(1, 2.4), .4)
E(T_['scream'], lambda: boyvoice(1.5), .1); E(T_['help'] + .1, lambda: boyvoice(1.2), .08, -.1)
for k in range(6): E(T_['help'] + .4 + k * .2, lambda: step_(1), .22, .5 - k * .05)
t0 = T_['scream']
while t0 < T_['black'] + .6: E(t0, lambda: heart_(1), .3 if t0 < S_['wind'] or t0 > T_['gust'] else .12); t0 += .72
E(T_['gust'] - .6, lambda: fade(wind(3.8, 1), .5, 1.2), .36); E(T_['gust'], lambda: woodthud(1), .5, .5); E(T_['gust'] + .4, lambda: creak(1.3, 1), .24, .5); E(T_['gust'] + .9, lambda: woodthud(1), .3, .5)
for d in [0, .18, .35, .55]: E(T_['out'] + d, lambda: puffout(), .38, .5 - d * 1.6)
E(T_['black'] + .3, lambda: sub(1, 3), .3)
E(T_['found'], lambda: creak(1.8, 1), .32, 0); E(T_['dead'], lambda: sub(1, 3), .3)
# burial, morning, return
E(S_['burial'], lambda: fade(hp(noise(4.4), 1800), .4, .6), .05); E(T_['belen'], lambda: creak(1.6, 1), .16, .1)
for k in range(9): E(S_['caretaker'] + .1 + k * .36, lambda: step_(1), .2, -.6 + k * .06)
for k in range(3): E(S_['caretaker'] + 1 + k * 1.3, lambda: bird(1), .05, .6)
E(T_['discover'], lambda: gasp(1), .14, -.4); E(T_['outside'], lambda: impact(), .42); E(T_['nobody'] + .6, lambda: creak(1.6, 1), .16, .3)
for k in range(5): E(T_['buried'] + .1 + k * .72, lambda: spade(), .26, -.1); E(T_['buried'] + .45 + k * .72, lambda: gravel(1), .16, .1)
for k in range(3): E(T_['rise'] + k * .75, lambda: thud(1), .55); E(T_['rise'] + k * .75, lambda: gravel(1), .35, .1); E(T_['rise'] + k * .75 + .06, lambda: creak(.6, 1), .24, .1)
E(T_['darkness'] + 1.2, lambda: match_(1), .14); E(T_['decide'] + .3, lambda: scrape(2.0, 1), .06); E(T_['decide'] + .3, lambda: creak(2.0, 1), .18); E(T_['above'] + .5, lambda: thud(1), .42)
for k in range(8): E(T_['lit'] - .1 + k * .2, lambda: match_(1), .1, -.5 + k * .14)
for key in ['toy', 'flowers', 'candy']: E(T_[key], lambda: tap(1), .24); E(T_[key], lambda: chime(1, 2), .07)
E(T_['peace'] - 2, lambda: chime(1, 5), .1)
for k in range(8): E(T_['years'] + 1.0 + k * .63, lambda: tap(1), .13, -.6 + k * .1)
for k in range(5): E(T_['play'] - .7 + k * .28, lambda: tap(1), .15 - k * .02, .1 + k * .1)
for k in range(9): E(S_['today'] + .3 + k * 1.2, lambda: bird(1), .1, -.6 + (k * .37) % 1.2)
for k in range(6): E(S_['today'] + .1 + k * .33, lambda: step_(1), .12, -.5)
# the ending: candles go out one by one, the box winds down, and then nothing
for d in [T_['perhaps'] + 1.0, T_['perhaps'] + 1.9, T_['perhaps'] + 2.8, T_['left'] - .3]: E(d, lambda: puffout(), .34, .2); E(d, lambda: sub(1, 1.6), .14)
E(S_['ending'] + .6, lambda: creak(2, 1), .12, -.4); E(T_['hush'] - 1.8, lambda: riser(1.8), .2)

for t0, fn, g_, p_ in EVS:
    try: add(fx, fn(), t0, g_ * 1.5, p_)
    except Exception as e: print('ev', t0, e)

vo_env = np.zeros(N)
for v in STORY['vo']:
    y = vc(v['id']); add(vo, y, v['t'], 1.35); s = int(v['t'] * SR); vo_env[s:s + len(y)] = 1
vo = verb(vo, room_ir(.55), .08); mus *= 1.6
k = np.clip(uniform_filter1d(vo_env, int(.25 * SR)) * 1.6, 0, 1); tt = np.arange(N) / SR
fx = verb(fx, room_ir(1.3, 4200), .18); fx *= (10 ** (-5 * k / 20))[:, None]; mus = verb(mus, room_ir(1.8, 4200), .24); mus *= (10 ** (-5 * k / 20))[:, None]
m = (1 - np.clip((tt - T_['hush']) / .012, 0, 1))[:, None]; fx *= m; mus *= m      # the last candle goes out: everything stops dead
mix = fx + vo + mus
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)[:int(DUR * SR)]
sf.write(os.path.join(D, 'mix.wav'), mix.astype(np.float32), SR)
def rms(x, a, b): y = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
print('mix.wav', mix.shape, 'peak', np.abs(mix).max().round(3))
bed = fx + mus
for v in STORY['vo']: a, b = v['t'], v['t'] + v['dur']; print(f"{v['id']}  voice {rms(vo, a, b):6.1f}  bed {rms(bed, a, b):6.1f}  loudest bed second {max(rms(bed, x, x + 1) for x in np.arange(a, b - 1, .5)):6.1f}")
print('before the cut', round(rms(mix, T_['hush'] - .5, T_['hush']), 1), 'after', round(rms(mix, T_['hush'] + .05, DUR), 1))
