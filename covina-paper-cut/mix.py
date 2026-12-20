"""Mix for "Bad Santa: Covina, 2008": foley + a sparse score + narration (ducked) -> mix.wav. Run via build.sh (needs LIB)."""
import sys, os, json, numpy as np, soundfile as sf, soxr
ROOT = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, ROOT)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, compress, limit, add
from scipy.signal import fftconvolve
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__))
EV = json.load(open(os.path.join(D, 'events.json'))); DUR = EV['dur']; ev = EV['ev']
N = int(DUR * SR) + SR
fx = np.zeros((N, 2)); vo = np.zeros((N, 2)); amb = np.zeros((N, 2))
rng = np.random.default_rng(31)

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
def knock(v=1.):                 # three soft knuckle taps on a wooden door
    d = .3; tt = t_(d)
    return norm(np.sin(2 * np.pi * 150 * tt * (1 - .25 * tt)) * env_exp(d, .045) + lp(noise(d), 700) * env_exp(d, .012) * .9 + np.sin(2 * np.pi * 310 * tt) * env_exp(d, .02) * .25) * v
def car(d=6., v=1.):             # a distant car passing: engine hum swelling and fading, tyres hiss
    tt = t_(d); e = np.exp(-((tt - d * .5) / (d * .22)) ** 2)
    eng = np.sin(2 * np.pi * np.cumsum(62 + 14 * np.tanh((tt - d * .5) * -.9)) / SR) * .6 + lp(brown(d), 240) * 1.2
    hiss = bp(noise(d), 900, 3200) * .35
    return norm((eng + hiss) * e) * v
def siren(d=8., v=1., ph=0.):    # distant wail rising and falling, fading in and out
    tt = t_(d); f = 780 + 380 * np.sin(2 * np.pi * (tt / 3.6 + ph)); wave = np.sin(2 * np.pi * np.cumsum(f) / SR) + .35 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    e = np.minimum(1, tt / 2.2) * np.minimum(1, (d - tt) / 3.0)
    return norm(lp(wave, 2400) * e) * v
def flame(d=8., v=1.):           # low roar and crackle (heard from the street)
    tt = t_(d); roar = lp(noise(d), 500) * (.5 + .5 * lp(rng.random(len(tt)), 6)) + lp(brown(d), 160) * 1.2
    g = np.zeros_like(tt)
    for _ in range(int(d * 22)):
        s = int(rng.random() * (len(tt) - 400)); k = .004 + rng.random() * .006; c = hp(noise(k), 1500) * env_exp(k, .001) * rng.random(); g[s:s + len(c)] += c
    e = np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 2.)
    return norm((roar + g * .5) * e) * v
def bellsnd(f=523.25, d=6., v=1.):
    tt = t_(d); x = np.zeros_like(tt)
    for k, a, dec in [(1, 1, 2.4), (2.0, .55, 1.6), (2.76, .4, 1.1), (5.4, .2, .55), (8.93, .1, .3)]: x += a * np.sin(2 * np.pi * f * k * tt + k) * np.exp(-tt / dec)
    return norm(x * np.minimum(1, tt / .004)) * v
def soft_bell(f, d=3., v=1.):    # one blossom: a quiet round chime
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 1.4) + .3 * np.sin(2 * np.pi * f * 2.01 * tt) * np.exp(-tt / .6)
    return norm(x * np.minimum(1, tt / .006)) * v
def crickets(d, v=1.):
    out = np.zeros(int(d * SR)); t = rng.random()
    while t < d - .3:
        n = int(rng.integers(3, 6)); 
        for i in range(n):
            s = int((t + i * .07) * SR); k = .03; c = bp(noise(k), 4000, 5200) * np.sin(np.pi * t_(k) / k); out[s:s + len(c)] += c[:len(out) - s]
        t += .6 + rng.random() * 1.8
    return out / (np.abs(out).max() + 1e-9) * v * np.minimum(1, t_(d) / 2) * np.minimum(1, (d - t_(d)) / 2)
def murmur(d, v=1.):             # a party heard through a wall: warm voices and a faint beat
    tt = t_(d); x = bp(noise(d), 180, 900) * (.4 + .6 * lp(rng.random(len(tt)), 5)); beat = lp(noise(d), 200) * (np.sin(2 * np.pi * 2 * tt) > .6) * .7
    return norm((x + beat) * np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 2.)) * v
def hum_(d, f=110., v=1.):
    tt = t_(d); return norm((np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 2 * tt)) * np.minimum(1, tt / 1.) * np.minimum(1, (d - tt) / 1.5)) * v
def click(v=1.):
    d = .08; tt = t_(d); return norm(hp(noise(d), 1500) * env_exp(d, .004) + np.sin(2 * np.pi * 220 * tt) * env_exp(d, .03) * .5) * v
def coin_(v=1.):
    d = .5; tt = t_(d); return norm((np.sin(2 * np.pi * 3100 * tt) + .6 * np.sin(2 * np.pi * 4350 * tt)) * env_exp(d, .09)) * v
def step_(v=1.):
    d = .22; tt = t_(d); return norm(lp(noise(d), 900) * env_exp(d, .03) + np.sin(2 * np.pi * 70 * tt) * env_exp(d, .05) * .7) * v

G = dict(snip=.5, snap=.5, peel=.4, car=.12, night=.07, chime=.1, party=.1, thud=.35, hum=.1, swish=.35, stamp=.45, tear=.4, pat=.35, coin=.2, slide=.3, step=.4,
         knock=.8, lightout=.35, lighton=.25, blossom=.1, flame=.3, siren=.1, whoosh=.35, birds=.12, wind=.14, bell=.55, fold=.4, lamp=.2)
for e in ev:
    ty, t = e['type'], e['t']; v = e.get('v', 1)
    if ty == 'snip': add(fx, snip(1), t, G[ty], .1)
    elif ty == 'snap': add(fx, snap(1), t, G[ty])
    elif ty == 'peel': add(fx, peel(1.2), t, G[ty], .3)
    elif ty == 'tear': add(fx, peel(.7), t, G[ty], -.2); add(fx, snap(.8), t + .5, G[ty] * .5)
    elif ty == 'car': add(amb, car(6.5), t, G[ty], .5)
    elif ty == 'night': add(amb, crickets(e['dur']), t, G[ty], 0); add(amb, room(e['dur']), t, .04)
    elif ty == 'chime': add(fx, soft_bell(1046.5, 2.4), t, G[ty])
    elif ty == 'party': add(amb, murmur(e['dur']), t, G[ty], .4)
    elif ty == 'thud': add(fx, thud(1), t, G[ty] * v, -.2)
    elif ty == 'hum': add(amb, hum_(e['dur'], 98), t, G[ty])
    elif ty == 'swish': add(fx, swish(.45, 1, 600, 5500, .4), t, G[ty] * v, .2)
    elif ty == 'stamp': add(fx, stamp(1), t, G[ty])
    elif ty == 'pat': add(fx, tap(1), t, G[ty])
    elif ty == 'coin': add(fx, coin_(1), t, G[ty], rng.random() - .5)
    elif ty == 'slide': add(fx, swish(.7, 1, 400, 3500), t, G[ty], -.2)
    elif ty == 'step': add(fx, step_(1), t, G[ty] * v, -.1)
    elif ty == 'knock': add(fx, knock(1), t, G[ty] * v, .0)
    elif ty == 'lightout': add(fx, click(1), t, G[ty]); add(fx, thud(.5), t, G[ty] * .3)
    elif ty == 'lighton': add(fx, click(1), t, G[ty], rng.random() - .5)
    elif ty == 'blossom': add(fx, soft_bell([293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0][e['k']], 3.2), t, G[ty])
    elif ty == 'flame': add(amb, flame(e['dur']), t, G[ty])
    elif ty == 'siren': add(amb, siren(e['dur'], 1, 0), t, G[ty], -.5); add(amb, siren(e['dur'] - 1.5, 1, .35), t + 1.5, G[ty] * .8, .5)
    elif ty == 'whoosh': add(fx, swish(1.1, 1, 300, 3000), t, G[ty])
    elif ty == 'birds':
        for k in range(int(e['dur'] / 2.4)): add(amb, bird(1), t + k * 2.4 + rng.random() * 1.2, G[ty], rng.random() - .5)
    elif ty == 'wind': add(amb, wind(e['dur'], 1), t, G[ty])
    elif ty == 'bell': add(fx, bellsnd(523.25, 7.5), t, G[ty])
    elif ty == 'fold': add(fx, swish(.8, 1, 500, 5000, .5), t, G[ty]); add(fx, tap(1.2), t + .9, G[ty] * .8)
    elif ty == 'lamp': add(amb, hum_(5.5, 110), t, G[ty]); add(fx, shimmer(1.8), t + .3, .08)

# ---- narration (am_michael): close, calm; a hint of room ----
vo_env = np.zeros(N)
for e in ev:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(D, 'voices', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR); y = compress(norm(y, .9), .3, 3); y = y + lp(y, 220) * .18
    add(vo, y, e['t'], 1.3)
    s = int(e['t'] * SR); vo_env[s:s + len(y)] = 1
vo = verb(vo, room_ir(.7), .08)
k = np.clip(uniform_filter1d(vo_env, int(.25 * SR)) * 1.6, 0, 1)

# ---- score: sparse, pentatonic (D minor), guqin / pipa plucks and a low drone. Silent at the knock, at the nine, and before the bell. ----
mus = np.zeros((N, 2))
def gq(t, p, d=4., v=.5, pan=-.1, g=1., inst='guqin'):
    add(mus, P.pluck(inst, p, d, vel=float(np.clip(v + rng.uniform(-.05, .05), .1, 1))), t + float(rng.uniform(-.01, .01)), g, pan)
A = ['D3', 'A3', 'F3', 'G3', 'A3', 'D4', 'C4', 'A3']
for i, t in enumerate(np.arange(6.4, 38, 3.3)): gq(t, A[i % 8], 4.5, .42)
B = ['D3', 'F3', 'A3', 'G3', 'C4', 'A3']
for i, t in enumerate(np.arange(38.4, 76, 2.4)): gq(t, B[i % 6], 3.2, .46, inst='pipa', g=.8, pan=.15)
for t in np.arange(76.8, 82.0, 3.0): gq(t, 'D3', 5, .35)
for i, t in enumerate(np.arange(113.5, 133, 2.6)): gq(t, ['D2', 'A2', 'D3', 'F3'][i % 4], 5, .5, g=1.1)
for i, t in enumerate(np.arange(133.5, 156, 2.8)): gq(t, ['A3', 'G3', 'F3', 'D3', 'C4'][i % 5], 3.5, .4, inst='pipa', g=.75, pan=.2)
C = ['D4', 'F4', 'A4', 'G4', 'A4', 'D5', 'C5', 'A4']
for i, t in enumerate(np.arange(156.3, 177.5, 2.5)): gq(t, C[i % 8], 4.5, .46, g=.9)
gq(168.0, 'D3', 8, .5, g=.9, pan=0)
# drone: D2 + A2 with a slow swell, only where it belongs
tt = np.arange(N) / SR
def swell(a, b, lo, hi): return np.interp(tt, [a, a + 3, b - 3, b], [lo, hi, hi, lo])
drone = (np.sin(2 * np.pi * 73.42 * tt) + .5 * np.sin(2 * np.pi * 110.0 * tt + 1.0) + .25 * np.sin(2 * np.pi * 146.8 * tt)) * (.5 + .5 * np.sin(2 * np.pi * tt / 11.0))
dm = swell(6, 76, 0, .1) + swell(38, 76, 0, .02) + swell(113, 133, 0, .22) + swell(133, 156, 0, .08) + swell(156, 177.5, 0, .1) + swell(181, 194, 0, .1)
mus += (drone * dm * .6)[:, None] * np.array([[1, 1]])
# silences (the knock, the dimming windows, the nine): the score drops out and comes back
def hole(a, b, r=.6):
    return np.clip(np.minimum((tt - a) / r, (b - tt) / r) * -1 + 0, -1, 0) + 1  # unused
mask = np.ones(N)
for a, b in [(82.2, 98.5), (99.4, 113.0), (177.4, 180.8)]:
    m = np.clip(np.minimum((tt - a) / .6, (b - tt) / 1.2), -1, 0) * -1  # 1 inside, ramps at edges
    m = np.clip(np.minimum((tt - a) / .6, (b - tt) / 1.2), 0, 1); mask *= (1 - m)
mus *= mask[:, None]
mus *= (10 ** (-10 * k / 20))[:, None]
fx = verb(fx, room_ir(.5), .12); fx *= (10 ** (-3 * k / 20))[:, None]; amb *= (10 ** (-5 * k / 20))[:, None]
mix = mus * .9 + fx + amb + vo
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)[:int(DUR * SR)]
sf.write(os.path.join(D, 'mix.wav'), mix.astype(np.float32), SR)
def rms(x, a, b): y = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
print('mix.wav', mix.shape, 'peak', np.abs(mix).max().round(3))
for a, b, n in [(0, 6, 'title'), (6, 38, 'town'), (38, 76, 'objects'), (76, 83, 'street'), (83.5, 92, 'door'), (100, 112, 'nine'), (113, 133, 'fire'), (133, 156, 'ticket'), (156, 177, 'dawn'), (181, 194, 'bell')]:
    print(f'{n:8s} {rms(mix, a, b):6.1f} dB')
bed = mus * .9 + fx + amb
for e in ev:
    if e['type'] == 'vo': print(f"{e['id']}  voice {rms(vo, e['t'], e['t'] + 2):6.1f}  bed {rms(bed, e['t'], e['t'] + 2):6.1f}")
