"""Synthesised cues for the mirror film. No third-party samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

OUT = Path(__file__).resolve().parent.parent / "public/audio"
SR = 44100; rng = np.random.default_rng(83)
t = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += g * x[:n]
def room(x, d=1.0, wet=.3):
    n = int(SR * d); ir = filt(rng.normal(size=n), 120, 5000) * np.exp(-np.arange(n) / SR * 6 / d)
    y = np.pad(x, (0, n)); w = fftconvolve(y, ir)[:len(y)]; return y / np.abs(y).max() + wet * w / np.abs(w).max()
def save(name, x, peak): sf.write(OUT / f"m-{name}.wav", x / np.abs(x).max() * peak, SR)
noise = lambda q: rng.normal(size=len(q))

# long-case clock, one second a beat
L = 30; clock = np.zeros(SR * L); g = t(.12)
for k in range(L):
    f = 640 if k % 2 else 820
    put(clock, np.sin(2 * np.pi * f * g) * np.exp(-g * 60) + .5 * np.sin(2 * np.pi * f * 2.9 * g) * np.exp(-g * 95) + .5 * filt(noise(g), 1200, 6000) * np.exp(-g * 170), k)
save("clock", room(clock, .5, .2)[:SR * L], .4)

# wine-glass tune in a slow three, then the same tune backwards
def glass(m, d):
    f = 440 * 2 ** ((m - 69) / 12); q = t(d); env = np.minimum(1, q / .16) * np.exp(-q * 1.5)
    return sum(a * np.sin(2 * np.pi * f * h * q + .6 * np.sin(2 * np.pi * 4.6 * q)) for h, a in ((1, 1), (2.01, .22), (3.02, .1))) * env
mel = [(76, 0, 2), (72, 2, 1), (69, 3, 2), (71, 5, 1), (72, 6, 1), (71, 7, 1), (68, 8, 1), (69, 9, 3), (76, 12, 2), (77, 14, 1), (76, 15, 2), (72, 17, 1), (70, 18, 2), (68, 20, 1), (69, 21, 3)]
low = [(57, 0), (53, 3), (52, 6), (57, 9), (57, 12), (50, 15), (52, 18), (45, 21)]; mus = np.zeros(int(SR * 32))
for r in range(2):
    for m, at, d in mel: put(mus, glass(m, d * .62 + 1.6), r * 14.9 + at * .62, .8)
    for m, at in low: put(mus, glass(m, 3.2), r * 14.9 + at * .62, .4)
mus = room(mus, 1.8, .5)[:SR * 31]; save("tune", mus, .5); save("enut", mus[::-1], .5)

q = t(.5); save("tap", room(np.sin(2 * np.pi * 1870 * q) * np.exp(-q * 34) + .6 * np.sin(2 * np.pi * 2940 * q) * np.exp(-q * 50) + .7 * np.sin(2 * np.pi * 210 * q) * np.exp(-q * 45), .6, .3), .5)
b = np.zeros(int(SR * 3.4)); g = t(.3)
for at in (0, .3, .58, 1.2, 1.44, 1.66, 2.3, 2.52): put(b, np.sin(2 * np.pi * (150 - 70 * g) * g) * np.exp(-g * 24) + .12 * np.sin(2 * np.pi * 1300 * g) * np.exp(-g * 30), at, rng.uniform(.75, 1))
save("bang", sosfilt(butter(3, 1500, fs=SR, output="sos"), room(b, .5, .3)), .85)
def shard(d, f): q = t(d); return np.sin(2 * np.pi * f * q) * np.exp(-q * rng.uniform(14, 40))
c = np.zeros(int(SR * 1.1))
for at in (0, .16, .27, .55, .7): g = t(.12); put(c, filt(noise(g), 1500, 12000) * np.exp(-g * 70), at, rng.uniform(.5, 1)); put(c, shard(.3, rng.uniform(2600, 5200)), at, .3)
save("crack", room(c, .6, .3), .75)
q = t(2.6); hit = sum(np.sin(2 * np.pi * f * (1 - .015 * q) * q) * np.exp(-q * k) for f, k in ((35, 1.5), (49.5, 2), (370, 4), (392, 4), (554, 4.6), (587, 5)))
sm = np.pad(filt(noise(t(.9)), 1200, 12000) * np.exp(-t(.9) * 7), (0, len(q) - len(t(.9))))
for _ in range(60): put(sm, shard(.4, rng.uniform(1900, 7800)), rng.exponential(.28), rng.uniform(.2, .7))
save("smash", room(hit / np.abs(hit).max() + .75 * sm / np.abs(sm).max(), 1.7, .45), .97)
q = t(3.2); s = sum(np.sin(2 * np.pi * f * q * (1 + .012 * q)) for f in (220, 233, 311, 329.6, 466)) + .5 * filt(noise(q), 800, 7000); save("suck", s * (q / 3.2) ** 3, .7)
q = t(6); save("hum", sum(np.sin(2 * np.pi * f * q + 2 * np.sin(2 * np.pi * q / p)) for f, p in ((587, 2.1), (590.5, 3.3), (880, 2.7))) * np.sin(np.pi * q / 6) ** .8, .3)
q = t(1.5); save("shh", filt(noise(q), 2300, 8500) * np.minimum(1, q / .1) * np.clip((1.45 - q) / .35, 0, 1), .45)
L = 14; birds = np.zeros(SR * L); at = .2
while at < L - 1:
    f0 = rng.uniform(2700, 4300)
    for k in range(rng.integers(2, 6)): g = t(.09); put(birds, np.sin(2 * np.pi * np.cumsum(f0 * (1 + rng.uniform(-.2, .25) * g / .09)) / SR) * np.sin(np.pi * g / .09), at + k * .13, rng.uniform(.3, 1))
    at += rng.uniform(.6, 1.5)
save("birds", room(birds, .9, .35), .3)
