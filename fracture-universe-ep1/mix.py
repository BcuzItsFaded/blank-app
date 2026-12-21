"""Sound for The Fracture Universe, Episode 1: Riftborn (2:00). Narration from voice/*.wav, the rest synthesised.
Cues: thunder and sirens in the opening, the fragment's crash, a distorted heartbeat, the energy surge, portal whooshes,
the creature's tear and landing, claws and punches, the teleports, the big portal's pull, Lord Null's drone and the closing boom.
Music ducks under every narration line. Run from the library root: .venv/bin/python <this folder>/mix.py  → out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, whoosh, thump, ding, rumble, crash, noise, t_, env_exp, norm, step, heartbeat
HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 120.0; N = int(DUR * SR); buf = np.zeros((N, 2)); rng = np.random.default_rng(5)
tt = np.arange(N) / SR
K = lambda xs, ys: np.interp(tt, xs, ys)

# ---- music bed: D minor drone that builds with the story, and the crack's hum ----
amp = K([0, 8, 15, 30, 45, 60, 75, 90, 102, 104.5, 112, 116.5, 117.8, 120],
        [.16, .22, .3, .36, .42, .5, .52, .6, .5, .22, .35, .0, 0, 0])
dr = (np.sin(2 * np.pi * 36.71 * tt) * .55 + np.sin(2 * np.pi * 73.42 * tt + .4) * .2 + np.sin(2 * np.pi * 55 * tt) * .15 + np.sin(2 * np.pi * 87.31 * tt) * .08) * amp
saw = 2 * ((tt * 73.5) % 1) - 1; dr += lp(saw, 420) * .07 * amp
buf[:, 0] += dr; buf[:, 1] += np.roll(dr, 140)
crack = (np.sin(2 * np.pi * 110 * tt + .6 * np.sin(2 * np.pi * .3 * tt)) * .02 + lp(noise(DUR), 300) * .02) * K([0, 4, 14.9, 60, 100, 102, 104], [.3, 1, 1, .8, .8, .4, 0])
buf[:, 0] += crack; buf[:, 1] += np.roll(crack, 90)
# ---- sirens, opening ----
sir_f = 650 + 300 * (np.sign(np.sin(2 * np.pi * .8 * tt)) > 0)
ph = np.cumsum(sir_f) / SR * 2 * np.pi
siren = np.sin(ph) * .05 * (tt < 15) * (.5 + .5 * np.sin(2 * np.pi * 1.6 * tt)) * np.interp(tt, [0, 1, 14, 15], [0, 1, 1, 0])
buf[:, 0] += siren; buf[:, 1] += siren
# ---- thunder ----
def thunder(at, v=1.0, d=3.2, f=95):
    k = t_(d); x = lp(noise(d), f) * env_exp(d, .9) + lp(noise(d), 260) * env_exp(d, .35) * .5 + np.sin(2 * np.pi * 42 * k) * env_exp(d, .6) * .5
    add(buf, norm(x), at, .8 * v, rng.random() * .6 - .3)
for at in [3.2, 7.4, 11.6]: thunder(at + .25, 1.0, 3.2, 95 + 20 * (at > 7))
# ---- the fragment: crash, hiss, then the glow hum ----
add(buf, crash(1), 27.4, .55, 0); add(buf, thump(1, 60), 27.4, .6, 0)
add(buf, norm(hp(noise(2.0), 4000) * env_exp(2.0, .6)), 27.5, .12, .2)
hum = np.sin(2 * np.pi * 330 * tt) * .03 * ((tt > 27.5) & (tt < 40)) * (1 + .5 * np.sin(2 * np.pi * 4 * tt)); buf[:, 0] += hum; buf[:, 1] += hum
# ---- Kai: heartbeat, the surge, the glow ----
t0 = 31.0
while t0 < 40.5:
    add(buf, heartbeat(1) * .8, t0, .22 + .18 * ((t0 - 31) / 9), 0); t0 += .9 - .3 * ((t0 - 31) / 9)
dd = 9.0; kk = t_(dd); riser = norm(bp(noise(dd), 300, 5000) * (kk / dd) ** 2.4); add(buf, riser, 31.0, .45, 0)
for at in [33.5, 34.8, 36.2, 37.6, 39.0]: add(buf, ding(1), at, .05, rng.random() - .5)
# ---- the portals: whoosh in and out, the debris shatter ----
add(buf, whoosh(.9, 1), 49.8, .45, -.4); add(buf, whoosh(1.0, 1), 53.0, .4, .4)
add(buf, crash(1), 51.5, .45, .3)
for at in [46.5, 46.85, 47.2, 47.55, 47.9]: add(buf, norm(hp(noise(.25), 2000) * env_exp(.25, .05)), at + 1.6, .12, rng.random() - .5)
# ---- the creature: the tear, the landing, the growl ----
dd = 6.0; kk = t_(dd); add(buf, norm(bp(noise(dd), 200, 2500) * (kk / dd) ** 2.6), 57.0, .6, 0)
add(buf, thump(1, 45), 65.5, .9, 0); add(buf, rumble(2.5, 1), 65.5, .5, 0)
def growl(at, d=1.8, f=48, gain=.45):
    kk = t_(d); x = np.tanh(3.5 * (np.sin(2 * np.pi * f * kk) + .6 * np.sin(2 * np.pi * f * 2.02 * kk + 1))) * env_exp(d, .9) * (1 - np.exp(-kk * 12))
    add(buf, norm(lp(x, 700)), at, gain, 0)
growl(70.6, 2.2); growl(60.6, 2.5, 40, .3)
def swish(at, gain=.35):
    add(buf, whoosh(.45, 1), at, gain, rng.random() - .5)
swish(72.0); swish(82.4)
# ---- Kai's punches, the teleports ----
for at in [80.2, 84.1, 88.3]: add(buf, thump(1, 80), at, .7, rng.random() * .4 - .2); add(buf, norm(hp(noise(.12), 3000) * env_exp(.12, .02)), at, .25, 0)
for at in [79.62, 81.82, 84.02, 86.02, 88.22]: add(buf, norm(bp(noise(.22), 1200, 4200) * env_exp(.22, .07)), at, .22, rng.random() - .5)
# ---- the big portal: it opens, pulls the creature in, closes ----
dd = 2.0; kk = t_(dd); add(buf, norm(bp(noise(dd), 200, 3000) * (kk / dd) ** 2.2), 91.5, .55, 0)
dd = 3.0; kk = t_(dd); pull = np.sin(2 * np.pi * np.cumsum(np.interp(kk, [0, dd], [180, 40])) / SR) * env_exp(dd, 1.2); add(buf, norm(pull), 93.0, .5, 0)
add(buf, norm(np.sin(2 * np.pi * 85 * t_(.5)) * env_exp(.5, .15)), 100.0, .6, 0); add(buf, whoosh(.2, 1), 100.0, .3, 0)
# ---- Lord Null: his drone, the bell, the growl, his eyes ----
dd = 12.0; kk = t_(dd); add(buf, norm(lp(noise(dd), 180) * (kk / dd) ** 1.5 * np.exp(-kk / 9)), 104.5, .6, 0)
add(buf, ding(1), 105.5, .14, -.3); add(buf, ding(1), 105.8, .09, .3)
growl(109.6, 2.0, 40, .35); growl(110.5, 3.0, 36, .4)
add(buf, thump(1, 50), 111.0, .6, 0)
# ---- the closing boom, the cut to black, the end-title chord ----
dd = 3.5; kk = t_(dd); boom = np.sin(2 * np.pi * 36 * kk * (1 - .18 * kk)) * env_exp(dd, 1.0) + lp(noise(dd), 600) * env_exp(dd, .5) * .8
add(buf, norm(boom), 116.5, 1.0, 0); add(buf, crash(1), 116.5, .55, 0); add(buf, rumble(3.2, 1), 116.7, .5, 0)
for f, gg in [(146.83, .14), (220.0, .12), (293.66, .1), (369.99, .07)]:
    add(buf, np.sin(2 * np.pi * f * t_(6.0)) * env_exp(6.0, 2.5), 118.6, gg, 0)
add(buf, ding(1), 118.6, .2, -.2)
# ---- narration: the music ducks under every line, the voice sits on top ----
lines = json.load(open(os.path.join(HERE, 'voice', 'lines.json'))); vdur = json.load(open(os.path.join(HERE, 'voice', 'dur.json')))
duck = np.ones(N)
for l in lines:
    duck[int((l['t'] - .15) * SR):int((l['t'] + vdur[l['id']] + .3) * SR)] = .45
duck = np.convolve(duck, np.ones(4800) / 4800, 'same'); buf *= duck[:, None]
for l in lines:
    x, sr_ = sf.read(os.path.join(HERE, 'voice', l['id'] + '.wav')); x = x.mean(1) if x.ndim > 1 else x
    x = resample_poly(x, SR, sr_)
    x = compress(x / (np.abs(x).max() + 1e-9) * .8, thr=.25, ratio=3.0, att=.003, rel=.12)
    gain = {'narr': 1.0, 'kai': .9, 'beast': .95, 'null': 1.0}[l['who']]
    add(buf, x, l['t'], gain, 0)
buf *= np.interp(tt, [117.5, 118.4], [1, 1])[:, None]
buf *= np.interp(tt, [DUR - 1.2, DUR], [1, 0])[:, None]
for c in range(2): buf[:, c] = compress(buf[:, c], thr=.4, ratio=2.2)
buf *= .9 / max(1e-9, np.abs(buf).max())
for c in range(2): buf[:, c] = limit(buf[:, c], .9)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), buf.astype(np.float32), SR)
print('mix.wav', DUR, 's, peak', round(float(np.abs(buf).max()), 3))
