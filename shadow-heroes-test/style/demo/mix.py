"""Sound for «Last Light» (Shadow Heroes demo): dark cinematic score + foley, all synthesised.
Layers: a D-minor drone that swells with the story, taiko on every cut, cold glassy bells for the heroes and heavy distorted
growls for the villains, risers into each power, a long riser into the clash, and a hole of near-silence on the hit-frame
(only a high ring and the sky's air), then a huge low boom. Picture events come from events.json (events.mjs).
Run from the library root:  .venv/bin/python <this folder>/mix.py   → out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, whoosh, thump, ding, ignite, rumble, crash, noise, t_, env_exp, norm
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json'))); DUR = float(D['dur']); EV = D['ev']
N = int(round(DUR * SR)); buf = np.zeros((N, 2)); drone = np.zeros((N, 2))
rng = np.random.default_rng(7)
TH, FZ = 20.6, 0.30
first = lambda typ: [e for e in EV if e['type'] == typ]
tt = np.arange(N) / SR
ramp = lambda a, b, y0, y1: np.interp(tt, [a, b], [y0, y1])

# ---- drone: D minor, quiet, swelling into the clash, gone in the freeze, back low ----
amp = np.interp(tt, [0, 5, 6, 10, 15, 18.5, 20.55, 20.6, TH + FZ, TH + FZ + .1, 22, 26, 29],
                    [.30, .45, .5, .55, .6, .9, 1.0, 0.0, 0.0, .5, .45, .4, .15])
wob = 1 + .06 * np.sin(2 * np.pi * .13 * tt)
d1 = np.sin(2 * np.pi * 36.71 * tt) * .55 + np.sin(2 * np.pi * 73.42 * tt + .4) * .22
d2 = np.sin(2 * np.pi * 55.0 * tt) * .2 + np.sin(2 * np.pi * 87.31 * tt) * .12           # A1, F2: the minor colour
saw = 2 * ((tt * 73.5 + .3 * np.sin(2 * np.pi * .2 * tt)) % 1) - 1; saw2 = 2 * ((tt * 73.0) % 1) - 1
buzz = lp((saw + saw2) * .5, 520) * .18 * np.interp(tt, [0, 19, 20.5], [.5, 1, 1.3])
dr = (d1 + d2 + buzz) * amp * wob
drone[:, 0] = dr; drone[:, 1] = np.roll(dr, 120)
# cold shimmer pad (heroes' side) and heavy distortion (villains' side) fade with the shots
def pad(freqs, gain, env):
    x = sum(np.sin(2 * np.pi * f * tt + k) for k, f in enumerate(freqs)) / len(freqs)
    return x * env * gain
hero_env = np.interp(tt, [0, 6, 7, 10, 10.6, 15, 15.2, 19, 20.5, 20.6, 21.5, 23.6, 24.3, 26.5, 29], [.2, .2, .7, .9, .1, .1, .5, .8, .9, 0, .1, .1, .6, .9, 0])
vil_env = np.interp(tt, [0, 10.4, 10.8, 14.8, 15.2, 19, 20.5, 20.6, 21.5, 23.6, 29], [.15, .15, .85, .9, .1, .3, .9, 0, .2, .1, 0])
sh = pad([587.33, 880.0, 1174.66, 1396.9], .035, hero_env * (.6 + .4 * np.sin(2 * np.pi * .3 * tt) ** 2))
drone[:, 0] += sh; drone[:, 1] += np.roll(sh, 400)
growl = np.tanh(3.5 * (np.sin(2 * np.pi * 49 * tt) + .6 * np.sin(2 * np.pi * 98.5 * tt + 1))) * .1 * vil_env
growl = lp(growl, 600); drone[:, 0] += growl; drone[:, 1] += np.roll(growl, 250)
buf += drone

# ---- taiko on every cut, a roll into the clash ----
def taiko(at, v=1.0, f=62, pan=0.0):
    d = 1.4; k = t_(d)
    body = np.sin(2 * np.pi * f * k * (1 - .35 * k)) * env_exp(d, .22) + .5 * np.sin(2 * np.pi * f * 1.5 * k) * env_exp(d, .12)
    skin = lp(noise(.2), 2500) * env_exp(.2, .03); body[:len(skin)] += skin * .6
    add(buf, norm(body) * v, at, .55, pan)
for e in first('cut'): taiko(e['t'], 1.0 if e['t'] > 5 else .0, 58)
for i, at in enumerate([19.0, 19.5, 19.9, 20.2, 20.4, 20.52]): taiko(at + .005, .55 + .08 * i, 66 + 2 * i, (-1) ** i * .3)
# ---- risers (reversed glow swells) ----
def riser(t0, t1, lo, hi, gain, pan=0.0):
    d = t1 - t0; n = noise(d); out = np.zeros_like(n); k = t_(d)
    for i in range(0, len(n), 960):
        u = i / len(n); f = lo * (hi / lo) ** u; seg = bp(n[max(0, i - 3000):i + 960], f * .8, f * 1.25)[-min(960, len(n) - i):]; out[i:i + len(seg)] = seg
    out *= (k / d) ** 2.2; add(buf, norm(out), t0, gain, pan)
riser(6.2, 7.5, 600, 4000, .35, -.3); riser(10.7, 12.0, 120, 1500, .45, .3); riser(14.3, 15.5, 400, 3500, .3)
riser(18.0, TH - .02, 200, 6000, .75)
# ---- eyes: bell for heroes, low growl hit for villains ----
for e in first('eye'):
    if e['side'] == 'h': add(buf, ding(1), e['t'], .16, -.4)
    else: add(buf, norm(lp(noise(.5), 500) * env_exp(.5, .12) + np.sin(2 * np.pi * 52 * t_(.5)) * env_exp(.5, .18)), e['t'], .35, .4)
# ---- powers ----
def charge(at, hero, dur=1.6, gain=.4, pan=0.0):
    k = t_(dur); f = (500 if hero else 90) * (1 + 2.6 * (k / dur) ** 2)
    ph = np.cumsum(f) / SR * 2 * np.pi; x = np.sin(ph) + .4 * np.sin(2 * ph) + (0 if hero else np.tanh(3 * np.sin(ph)))
    x = x * (k / dur) ** 1.6 * np.exp(-3 * np.maximum(0, k - dur * .9)); add(buf, norm(x), at, gain, pan)
for e in first('charge'):
    hero = e['side'] == 'h'; charge(e['t'], hero, 1.5, .28 if hero else .34, -.3 if hero else .3)
for e in first('ignite'): add(buf, ignite(1), e['t'], .5, -.5)
for e in first('zap'): add(buf, norm(hp(noise(.4), 2500) * env_exp(.4, .12) * (rng.random(int(.4 * SR)) > .6)), e['t'], .28, -.1)
for e in first('vial'): add(buf, norm(np.sin(2 * np.pi * 1800 * t_(.5) * (1 + .5 * t_(.5))) * env_exp(.5, .1)), e['t'], .1, .6)
for e in first('raise') + first('point'): add(buf, whoosh(.5, 1), e['t'], .3, -.2 if e.get('side') == 'h' else .2)
# fire crackle bed
cr = np.zeros(N); idx = rng.random(N) > .9993
cr[idx] = rng.random(idx.sum()) * 2 - 1; cr = hp(lp(np.convolve(cr, np.exp(-np.arange(300) / 40), 'same'), 7000), 1200) * 4
cr *= np.interp(tt, [0, .9, 3, 20.5, 20.6, 22, 24, 29], [0, 0, .12, .16, 0, .1, .1, 0]); buf[:, 0] += cr * .8; buf[:, 1] += np.roll(cr, 90) * .8
# ---- the beam, then the hit-frame ----
bm = np.sin(2 * np.pi * np.cumsum(np.interp(tt, [19.5, TH], [140, 520])) / SR) * ((tt > 19.5) & (tt < TH - .03)) * ramp(19.5, TH, .0, .25)
bm = np.tanh(2 * bm) * .5 + lp(noise(DUR), 5000) * .05 * ((tt > 19.5) & (tt < TH - .03)); buf[:, 0] += bm; buf[:, 1] += np.roll(bm, 70)
# clear a hole in everything at the freeze: only the high ring and a held breath of air
hole = np.ones(N); i0, i1 = int((TH - .01) * SR), int((TH + FZ) * SR); hole[i0:i1] = 0.04
hole = np.convolve(hole, np.ones(240) / 240, 'same'); buf *= hole[:, None]
ring = np.sin(2 * np.pi * 2300 * tt) * ((tt >= TH) & (tt < TH + 2.2)) * np.exp(-np.maximum(0, tt - TH) / .9) * .05
air = lp(noise(DUR), 900) * ((tt >= TH) & (tt < TH + FZ + .4)) * .02
buf[:, 0] += ring + air; buf[:, 1] += np.roll(ring, 30) + air
# the boom: sub, noise body, crash, rumble tail
d = 3.2; k = t_(d)
boom = np.sin(2 * np.pi * 38 * k * (1 - .15 * k)) * env_exp(d, .9) * 1.0 + lp(noise(d), 700) * env_exp(d, .5) * .9 + np.sin(2 * np.pi * 76 * k) * env_exp(d, .3) * .4
add(buf, norm(boom), TH + FZ - .02, 1.0, 0); add(buf, crash(1), TH + FZ - .02, .55, 0); add(buf, rumble(3.0, 1), TH + FZ + .2, .6, 0)
for at in [TH + FZ + .4, TH + FZ + .55, TH + FZ + .9, TH + FZ + 1.3, TH + FZ + 1.8]: add(buf, norm(bp(noise(.2), 1500, 6000) * env_exp(.2, .03)), at, .12, rng.random() * 1.6 - .8)
# ---- the end: low taiko, bell and a D-minor swell under the title ----
taiko(26.2, 1.0, 55); add(buf, ding(1), 26.25, .22, -.2); add(buf, ding(1), 26.4, .14, .3)
ch = sum(np.sin(2 * np.pi * f * tt) for f in [146.83, 174.61, 220.0, 293.66]) / 4 * np.interp(tt, [25.2, 26.4, 27.5, 29], [0, .0, .25, 0]) * np.interp(tt, [25.2, 26.3, 29], [0, 1, 1]) * .35
buf[:, 0] += ch; buf[:, 1] += np.roll(ch, 200)
fade = np.interp(tt, [DUR - 1.2, DUR], [1, 0]); buf *= fade[:, None]
for c in range(2): buf[:, c] = compress(buf[:, c], thr=.4, ratio=2.2)
buf *= .9 / max(1e-9, np.abs(buf).max())
for c in range(2): buf[:, c] = limit(buf[:, c], .9)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), buf.astype(np.float32), SR)
print('mix.wav', round(DUR, 2), 's, peak', round(float(np.abs(buf).max()), 3))
