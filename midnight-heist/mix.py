"""Sound for «Midnight Heist» (Shadow Heroes, episode 1). All synthesised.
A quiet D-minor drone, a crystal hum and a heartbeat that quickens through the sneak; soft footsteps; a riser into the alarm;
the hit-frame: a hole of near-silence with a thin ring, then a huge boom and the villains' growls; a taiko pulse through the chase
with a thud and crash on every blast; a major-key bell chord and a rising pad when the hero holds the light; a closing taiko.
Run from the library root:  .venv/bin/python <this folder>/mix.py   → out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, whoosh, ding, ignite, rumble, crash, noise, t_, env_exp, norm, step, heartbeat
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json'))); DUR = float(D['dur']); EV = D['ev']
N = int(round(DUR * SR)); buf = np.zeros((N, 2)); rng = np.random.default_rng(3)
TH, FZ = 21.5, 0.30
tt = np.arange(N) / SR
first = lambda typ: [e for e in EV if e['type'] == typ]
K = lambda xs, ys: np.interp(tt, xs, ys)

# ---- drone and hums ----
amp = K([0, 6, 17, 21.45, 21.5, TH + FZ, TH + FZ + .15, 24, 28.5, 30, 34, 41, 46, 47.5], [.22, .3, .45, .8, 0, 0, .7, .55, .4, .2, .2, .15, .08, 0])
dr = (np.sin(2 * np.pi * 36.71 * tt) * .55 + np.sin(2 * np.pi * 73.42 * tt + .4) * .2 + np.sin(2 * np.pi * 55 * tt) * .15 + np.sin(2 * np.pi * 87.31 * tt) * .08) * amp * (1 + .06 * np.sin(2 * np.pi * .13 * tt))
saw = 2 * ((tt * 73.5) % 1) - 1; dr += lp((saw + (2 * ((tt * 73.0) % 1) - 1)) * .5, 520) * .12 * amp
buf[:, 0] += dr; buf[:, 1] += np.roll(dr, 120)
hum = (np.sin(2 * np.pi * 523.25 * tt + .8 * np.sin(2 * np.pi * .4 * tt)) + .6 * np.sin(2 * np.pi * 784 * tt + 1.3 * np.sin(2 * np.pi * .27 * tt))) * .018 * K([0, 1, 20.9, 21.1, 21.3, DUR], [.0, 1, 1.5, .6, 0, 0])
buf[:, 0] += hum; buf[:, 1] += np.roll(hum, 300)
# ---- heartbeat through the sneak, quickening ----
t0, per = 6.5, 1.25
while t0 < TH - .4:
    add(buf, heartbeat(1) * .9, t0, .22 + .25 * (t0 / TH), 0); per = max(.5, per - .035); t0 += per
# ---- footsteps ----
for e in first('step'):
    v = e['v']; s = step(1) * (.25 + .8 * v)
    if v < .5: s = lp(s, 2500)
    add(buf, s, e['t'], .35 + .5 * v, rng.random() * .4 - .2)
# ---- cuts, risers ----
def taiko(at, v=1.0, f=62, pan=0.0):
    d = 1.4; k = t_(d)
    body = np.sin(2 * np.pi * f * k * (1 - .35 * k)) * env_exp(d, .22) + .5 * np.sin(2 * np.pi * f * 1.5 * k) * env_exp(d, .12)
    skin = lp(noise(.2), 2500) * env_exp(.2, .03); body[:len(skin)] += skin * .6
    add(buf, norm(body) * v, at, .5, pan)
for e in first('cut'): taiko(e['t'], .8, 58)
def riser(t0, t1, lo, hi, gain, pan=0.0):
    d = t1 - t0; n = noise(d); out = np.zeros_like(n); k = t_(d)
    for i in range(0, len(n), 960):
        u = i / len(n); f = lo * (hi / lo) ** u; seg = bp(n[max(0, i - 3000):i + 960], f * .8, f * 1.25)[-min(960, len(n) - i):]; out[i:i + len(seg)] = seg
    out *= (k / d) ** 2.2; add(buf, norm(out), t0, gain, pan)
riser(18.4, TH - .02, 200, 6500, .7)
for at in [19.9]: add(buf, np.sin(2 * np.pi * 1318 * t_(.9)) * env_exp(.9, .3) * .5, at, .08, .3)           # a glass tick as she touches the stone
# ---- the hit-frame ----
hole = np.ones(N); i0, i1 = int((TH - .01) * SR), int((TH + FZ) * SR); hole[i0:i1] = .04; hole = np.convolve(hole, np.ones(240) / 240, 'same'); buf *= hole[:, None]
ring = np.sin(2 * np.pi * 2300 * tt) * ((tt >= TH) & (tt < TH + 2.2)) * np.exp(-np.maximum(0, tt - TH) / .9) * .05
air = lp(noise(DUR), 900) * ((tt >= TH) & (tt < TH + FZ + .4)) * .02
buf[:, 0] += ring + air; buf[:, 1] += np.roll(ring, 30) + air
d = 3.2; k = t_(d)
boom = np.sin(2 * np.pi * 38 * k * (1 - .15 * k)) * env_exp(d, .9) + lp(noise(d), 700) * env_exp(d, .5) * .9 + np.sin(2 * np.pi * 76 * k) * env_exp(d, .3) * .4
add(buf, norm(boom), TH + FZ - .02, 1.0, 0); add(buf, crash(1), TH + FZ - .02, .5, 0); add(buf, rumble(3.0, 1), TH + FZ + .2, .55, 0)
for j, at in enumerate([TH + FZ + .05, TH + FZ + .2, TH + FZ + .38]):      # three villains wake: low growl hits, left to right
    dd = .7; kk = t_(dd); g_ = np.tanh(3 * np.sin(2 * np.pi * (52 + 8 * j) * kk)) * env_exp(dd, .25) + lp(noise(dd), 400) * env_exp(dd, .15)
    add(buf, norm(g_), at, .4, -.4 + .4 * j)
# ---- chase: taiko pulse, shots, blasts ----
b = 23.0; i = 0
while b < 28.6: taiko(b, .55 if i % 4 else .9, 60 + 3 * (i % 4), (-1) ** i * .25); b += 60 / 128 * 1.0; i += 1
for e in first('shot'): add(buf, whoosh(.9, 1), e['t'], .35, .3)
for e in first('blast'):
    big = e.get('big', 1); dd = 1.6; kk = t_(dd)
    th_ = np.sin(2 * np.pi * 48 * kk * (1 - .2 * kk)) * env_exp(dd, .35) + lp(noise(dd), 900) * env_exp(dd, .2) * .8
    add(buf, norm(th_), e['t'], .7 * big, -.3); add(buf, crash(1), e['t'], .3 * big, -.3)
# ---- the handoff and the light ----
for f, g_ in [(587.33, .22), (740.0, .16), (880.0, .18), (1174.66, .12)]: add(buf, np.sin(2 * np.pi * f * t_(2.2)) * env_exp(2.2, .8), 29.0, g_, .2)
pad = sum(np.sin(2 * np.pi * f * tt + .5 * j) for j, f in enumerate([146.83, 185.0, 220.0, 293.66, 369.99])) / 5 * K([29.5, 31.5, 41, 46.5], [0, .3, .3, 0])
buf[:, 0] += pad * .6; buf[:, 1] += np.roll(pad, 200) * .6
add(buf, ding(1), 29.95, .25, -.2); add(buf, ding(1), 30.3, .18, .3); riser(29.9, 31.3, 800, 7000, .25)
taiko(44.0, 1.0, 55); add(buf, ding(1), 44.05, .22, -.2); add(buf, ding(1), 44.2, .14, .3)
# the lights come back: bells climb a D-major scale left to right as the sweep crosses the city
for j, f in enumerate([587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.5, 1480.0, 1760.0, 1975.5]):
    add(buf, np.sin(2 * np.pi * f * t_(1.6)) * env_exp(1.6, .5), 31.0 + j * .62, .09, -.8 + .18 * j)
# the guards' eyes die: three falling tones
for at, f0 in [(33.4, 160), (33.8, 130), (34.2, 105)]:
    kk = t_(1.2); add(buf, np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f0 * (1 - .7 * kk / 1.2)) / SR)) * env_exp(1.2, .5), at, .2, .5)
# ---- narration: the music ducks under every line ----
from scipy.signal import resample_poly
lines = json.load(open(os.path.join(HERE, 'voice', 'lines.json'))); vdur = json.load(open(os.path.join(HERE, 'voice', 'dur.json')))
duck = np.ones(N)
for l in lines: duck[int((l['t'] - .15) * SR):int((l['t'] + vdur[l['id']] + .3) * SR)] = .5
duck = np.convolve(duck, np.ones(4800) / 4800, 'same'); buf *= duck[:, None]
for l in lines:
    x, sr_ = sf.read(os.path.join(HERE, 'voice', l['id'] + '.wav')); x = x.mean(1) if x.ndim > 1 else x
    x = resample_poly(x, SR, sr_); x = compress(x / (np.abs(x).max() + 1e-9) * .8, thr=.25, ratio=3.0, att=.003, rel=.12)
    add(buf, x, l['t'], 1.0, 0)
buf *= np.interp(tt, [DUR - 1.4, DUR], [1, 0])[:, None]
for c in range(2): buf[:, c] = compress(buf[:, c], thr=.4, ratio=2.2)
buf *= .9 / max(1e-9, np.abs(buf).max())
for c in range(2): buf[:, c] = limit(buf[:, c], .9)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), buf.astype(np.float32), SR)
print('mix.wav', round(DUR, 2), 's, peak', round(float(np.abs(buf).max()), 3))
