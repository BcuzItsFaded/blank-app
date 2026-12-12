"""Mix for "The Family Who Lived With a Killer" (Hinterkaifeck): foley + a sparse score + narration (ducked) -> mix.wav. Run via build.sh (needs LIB)."""
import sys, os, json, numpy as np, soundfile as sf, soxr
ROOT = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, ROOT)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, compress, limit, add
from scipy.signal import fftconvolve
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__))
EV = json.load(open(os.path.join(D, 'events.json'))); DUR = EV['dur']; ev = EV['ev']
N = int(DUR * SR) + SR
fx = np.zeros((N, 2)); vo = np.zeros((N, 2)); amb = np.zeros((N, 2))
rng = np.random.default_rng(1922)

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

G = dict(heart=.55, candle=.3, snowstep=.35, tick=.3, scrape=.3, poof=.4, wheelspin=.25, sweep=.4, bowl=.4, coin=.5, sparkle=.15, candledim=.4, draw=.5, snuff=.5, dripsnd=.35, tallytap=.4, snip=.5, snap=.5, peel=.4, thud=.5, swish=.4, slide=.3, stamp=.5, hoof=.55, chain=.45, bellclank=.4, sack=.5, woodthud=.4, creak=.45, gasp=.4, tag=.35, coal=.5, fire=.3, step=.4, chime=.12, bell=.6, click=.4, lightout=.4, cut=.3, wind=.14, room=.05, breath=.4, tap=.4)
for e in ev:
    ty, t = e['type'], e['t']; v = e.get('v', 1)
    if ty == 'snip': add(fx, snip(1), t, G[ty], .1)
    elif ty == 'snap': add(fx, snap(1), t, G[ty])
    elif ty == 'peel': add(fx, peel(1.2), t, G[ty], .3)
    elif ty == 'slide': add(fx, swish(.7, 1, 400, 3500), t, G[ty], -.2)
    elif ty == 'swish': add(fx, swish(.45, 1, 600, 5500, .4), t, G[ty] * v, .2)
    elif ty == 'thud': add(fx, thud(1), t, G[ty] * v, -.2)
    elif ty == 'stamp': add(fx, stamp(1), t, G[ty]); add(fx, thud(.8), t, G[ty] * .5)
    elif ty == 'hoof': add(fx, hoof(1), t, G[ty] * v, rng.random() * .6 - .3)
    elif ty == 'step': add(fx, step_(1), t, G[ty] * v, -.1)
    elif ty == 'chain': add(fx, chain_(1), t, G[ty] * v, rng.random() * .6 - .3)
    elif ty == 'bellclank': add(fx, bellclank(1), t, G[ty] * v, rng.random() - .5)
    elif ty == 'sack': add(fx, sacksnd(1), t, G[ty] * v, .1)
    elif ty == 'woodthud': add(fx, woodthud(1), t, G[ty], rng.random() - .5)
    elif ty == 'creak': add(fx, creak(e.get('dur', 2.4)), t, G[ty])
    elif ty == 'gasp': add(fx, gasp(1), t, G[ty])
    elif ty == 'tag': add(fx, tagtap(1), t, G[ty])
    elif ty == 'tap': add(fx, tagtap(1), t, G[ty] * v)
    elif ty == 'coal': add(fx, coal_(1), t, G[ty])
    elif ty == 'fire': add(amb, fire_(e['dur'], 1), t, G[ty])
    elif ty == 'chime': add(fx, soft_bell(1046.5, 2.4), t, G[ty])
    elif ty == 'bell': add(fx, bellsnd(523.25, 7.5), t, G[ty])
    elif ty == 'lightout': add(fx, click(1), t, G[ty]); add(fx, thud(.5), t, G[ty] * .3)
    elif ty == 'wind': add(amb, wind(e['dur'], 1), t, G[ty])
    elif ty == 'room': add(amb, room(e['dur']), t, G[ty])
    elif ty == 'breath': add(fx, breath_(2.4), t, G[ty])
    elif ty == 'drone': add(amb, darkdrone(e['dur']), t, .35)
    elif ty == 'snowstep': add(fx, snowstep(1), t, G[ty] * v, rng.random() * .4 - .2)
    elif ty == 'tick': add(fx, tick(1), t, G[ty])
    elif ty == 'scrape': add(fx, scrape(1.2), t, G[ty])
    elif ty == 'poof': add(fx, puff(1), t, G[ty])
    elif ty == 'wheelspin': add(amb, wheelspin(e['dur']), t, G[ty])
    elif ty == 'sweep': add(fx, sweep(1), t, G[ty])
    elif ty == 'bowl': add(fx, woodthud(1), t, G[ty])
    elif ty == 'coin': add(fx, soft_bell(2093., 2.2), t, G[ty]); add(fx, click(1), t, G[ty] * .5)
    elif ty == 'sparkle': add(fx, shimmer(1.4), t, G[ty])
    elif ty == 'candledim': add(fx, candledim(1), t, G[ty])
    elif ty == 'draw': add(fx, draw_(1), t, G[ty])
    elif ty == 'snuff': add(fx, snuff(1), t, G[ty])
    elif ty == 'dripsnd': add(fx, dripsnd(1), t, G[ty], .3)
    elif ty == 'tallytap': add(fx, tallytap(1), t, G[ty])
    elif ty == 'heart': add(fx, heart_(1), t, G[ty])
    elif ty == 'candle': add(fx, match_(1), t, G[ty])
    elif ty == 'cut': pass

# ---- narration (bm_george): close, grave; a hint of room ----
vo_env = np.zeros(N)
for e in ev:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(D, 'voices', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR); y = compress(norm(y, .9), .3, 3); y = y + lp(y, 220) * .18
    add(vo, y, e['t'], 1.3)
    s = int(e['t'] * SR); vo_env[s:s + len(y)] = 1
vo = verb(vo, room_ir(.7), .1)
k = np.clip(uniform_filter1d(vo_env, int(.25 * SR)) * 1.6, 0, 1)

# ---- score: sparse, dark (D minor); silent in the dead house, while the candles go out, and for the sudden silence before the final question ----
mus = np.zeros((N, 2))
def gq(t, p, d=4., v=.5, pan=-.1, g=1., inst='guqin'):
    add(mus, P.pluck(inst, p, d, vel=float(np.clip(v + rng.uniform(-.05, .05), .1, 1))), t + float(rng.uniform(-.01, .01)), g, pan)
A = ['D2', 'A2', 'F3', 'E3', 'A2', 'D3', 'C3', 'A2']
for i, t in enumerate(np.arange(1.0, 11.0, 3.2)): gq(t, A[i % 8], 5, .45, g=1.0)
for i, t in enumerate(np.arange(13.0, 44.0, 3.6)): gq(t, ['D3', 'F3', 'A3', 'G3', 'E3'][i % 5], 4, .38, inst='pipa', g=.65, pan=.15)
for i, t in enumerate(np.arange(45.0, 70.0, 3.0)): gq(t, ['D2', 'D2', 'A2', 'F2'][i % 4], 4, .5, g=1.0)
for i, t in enumerate(np.arange(88.0, 108.0, 3.6)): gq(t, ['D2', 'A2', 'D#2', 'D2'][i % 4], 6, .5, g=1.1)
for i, t in enumerate(np.arange(108.5, 117.0, 2.8)): gq(t, ['A3', 'F3', 'D3'][i % 3], 4, .4, inst='pipa', g=.7, pan=.2)
tt = np.arange(N) / SR
def swell(a, b, lo, hi): return np.interp(tt, [a, a + 3, b - 3, b], [lo, hi, hi, lo])
drone = (np.sin(2 * np.pi * 55.0 * tt) + .5 * np.sin(2 * np.pi * 82.4 * tt + 1.0) + .25 * np.sin(2 * np.pi * 110.0 * tt)) * (.5 + .5 * np.sin(2 * np.pi * tt / 9.0))
dm = swell(0, 44, 0, .12) + swell(44, 70, 0, .1) + swell(87, 108, 0, .2) + swell(108, 122.2, 0, .24)
mus += (drone * dm * .6)[:, None] * np.array([[1, 1]])
mask = np.ones(N)
for a, b in [(70.6, 73.6), (80.0, 87.2), (122.0, 129.0)]:
    m_ = np.clip(np.minimum((tt - a) / .6, (b - tt) / .8), 0, 1); mask *= (1 - m_)
mus *= mask[:, None]
mus *= (10 ** (-10 * k / 20))[:, None]
fx = verb(fx, room_ir(.5), .12); fx *= (10 ** (-3 * k / 20))[:, None]; amb *= (10 ** (-5 * k / 20))[:, None]
mix = mus * .9 + fx + amb + vo
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)[:int(DUR * SR)]
sf.write(os.path.join(D, 'mix.wav'), mix.astype(np.float32), SR)
def rms(x, a, b): y = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
print('mix.wav', mix.shape, 'peak', np.abs(mix).max().round(3))
bed = mus * .9 + fx + amb
for e in ev:
    if e['type'] == 'vo': print(f"{e['id']}  voice {rms(vo, e['t'], e['t'] + 2):6.1f}  bed {rms(bed, e['t'], e['t'] + 2):6.1f}")
