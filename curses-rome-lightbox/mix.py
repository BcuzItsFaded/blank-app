# Roman curses: narration (radio chain) + dark ritual music (drone, pulse, bells) + dripping water + distant whispers + a deep impact at the end -> out/mix.wav (48 kHz stereo)
import json, re, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; DUR = 60.4; N = int(DUR * SR)
R = np.random.default_rng(1600)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def nz(n): return R.standard_normal(n)
def tt(d): return np.arange(int(d * SR)) / SR
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
def st(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); return np.stack([x * l * 1.414, x * r * 1.414], 1)
def put(buf, t, x):
    i = int(t * SR); j = min(N, i + len(x))
    if 0 <= i < N and j > i: buf[i:j] += x[:j - i]
def compress(x, thr=-24, ratio=3.0):
    e = np.sqrt(np.maximum(lp(x ** 2, 30), 0) + 1e-10); lv = 20 * np.log10(e); return x * 10 ** (np.where(lv > thr, (thr - lv) * (1 - 1 / ratio), 0) / 20)

# ---------- narration: the start times and ids come from film.js ----------
src = open(HERE + '/film.js').read()
vo_rows = [(m[0], float(m[1])) for m in re.findall(r"\['(v\d\d)', ([\d.]+),", src)]
vo = np.zeros(N); duck = np.zeros(N)
for vid, t0 in vo_rows:
    x, vsr = sf.read(f'{HERE}/voices/{vid}.wav'); x = resample_poly(x, SR, vsr); x = compress(hp(x, 80))
    i = int(t0 * SR); j = min(N, i + len(x)); vo[i:j] += x[:j - i]; duck[max(0, i - int(.2 * SR)):min(N, j + int(.4 * SR))] = 1
duck = lp(np.convolve(duck, np.ones(int(.3 * SR)) / int(.3 * SR), 'same'), 5)

# ---------- score: a low drone, a slow ritual pulse, a bell, and a warm pad in the quiet parts ----------
mus = np.zeros((N, 2))
drone = sum(np.sin(2 * np.pi * f * tt(DUR)) * a for f, a in [(41.2, .16), (61.7, .08), (82.4, .05)])
drone *= .75 + .25 * np.sin(2 * np.pi * .07 * tt(DUR))
mus += st(lp(drone, 400), 0)
pulse = np.zeros(N)
for k in range(int(DUR * 1.1)):
    t0 = k * .9 + .4
    if t0 > DUR - 2: break
    n = int(.5 * SR); t_ = np.arange(n) / SR; x = np.sin(2 * np.pi * 55 * t_) * np.exp(-t_ * 9)
    put(pulse, t0, x * .2)
mus += st(pulse, 0)
for tb in [7.0, 23.0, 39.5]:   # bells on the three changes of scene
    n = int(4 * SR); t_ = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * t_) * np.exp(-t_ * d) * a for f, d, a in [(523, 1.1, .5), (1047, 1.8, .25), (1397, 2.4, .12)])
    put(mus[:, 0], tb, x * .08); put(mus[:, 1], tb, x * .08)
pad = bp(nz(N), 300, 900) * (.5 + .5 * np.sin(2 * np.pi * .05 * tt(DUR)))
mus += st(lp(pad, 900) * .05, 0)
mus *= (.5 - .25 * duck)[:, None]

# ---------- dripping water: ringing drops in the gaps ----------
drip = np.zeros(N)
for t0 in np.sort(R.uniform(0.5, DUR - 1, 40)):
    n = int(.5 * SR); t_ = np.arange(n) / SR; f = R.uniform(1100, 2000)
    put(drip, t0, np.sin(2 * np.pi * f * t_ * (1 + .3 * np.exp(-t_ * 40))) * np.exp(-t_ * 22) * .05)
mus += st(drip, .35)

# ---------- distant whispers: filtered noise with a moving formant, in the narration gaps ----------
wh = np.zeros(N)
for t0, d in [(6.2, 1.0), (14.0, .8), (24.0, 1.1), (42.5, 1.0), (50.0, 1.2), (56.8, 1.6)]:
    n = int(d * SR); t_ = np.arange(n) / SR; env = np.sin(np.pi * t_ / d) ** 2
    w = bp(nz(n), 600, 2200) * (.6 + .4 * np.sin(2 * np.pi * 3 * t_)) * env
    put(wh, t0, w * .05)
mus += st(wh, -.5)

# ---------- ending: a deep impact as the last image fades ----------
n = int(3.2 * SR); t_ = np.arange(n) / SR
boom = np.sin(2 * np.pi * (70 * np.exp(-t_ * 2.6) + 28) * t_) * np.exp(-t_ * 1.6) * .8 + bp(nz(n), 60, 300) * np.exp(-t_ * 6) * .4
put(mus[:, 0], 57.9, boom * .5); put(mus[:, 1], 57.9, boom * .5)

# ---------- balance: narration on top, the score ducked under it ----------
mix = mus * (1 - .35 * duck)[:, None] + st(vo, 0) * 1.0
mix = np.clip(mix, -1, 1) * .89
os.makedirs(HERE + '/out', exist_ok=True); sf.write(HERE + '/out/mix.wav', mix.astype(np.float32), SR, subtype='FLOAT')
print('wrote out/mix.wav', round(DUR, 2), 's, narration rows', len(vo_rows))
