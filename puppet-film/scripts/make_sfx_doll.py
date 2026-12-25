"""Synthesised cues for the haunted doll film. No third-party samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

OUT = Path(__file__).resolve().parent.parent / "public/audio"
SR = 44100; rng = np.random.default_rng(31)
t = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += g * x[:n]
def room(x, d=1.0, wet=.3):
    n = int(SR * d); ir = filt(rng.normal(size=n), 120, 4000) * np.exp(-np.arange(n) / SR * 6 / d)
    y = np.pad(x, (0, n)); w = fftconvolve(y, ir)[:len(y)]; return y / np.abs(y).max() + wet * w / np.abs(w).max()
def save(name, x, peak): sf.write(OUT / f"d-{name}.wav", x / np.abs(x).max() * peak, SR)
noise = lambda q: rng.normal(size=len(q))

L = 64; q = t(L)
rain = filt(noise(q), 700, 7500) * .5 + filt(noise(q), 200, 700) * .4
drops = np.zeros(len(q))
for at in rng.uniform(0, L - .1, 900):
    g = t(.03); put(drops, np.sin(2 * np.pi * rng.uniform(900, 2600) * g) * np.exp(-g * 190), at, rng.uniform(.3, 1.4))
save("rain", (rain + drops) * (.8 + .2 * np.sin(2 * np.pi * q / 11)) * np.minimum(1, np.minimum(q, L - q)), .5)
q = t(5.5); roll = sum(np.exp(-((q - c) / w) ** 2) * g for c, w, g in ((.12, .09, 1), (.6, .3, .7), (1.5, .6, .5), (2.7, .9, .3)))
save("thunder", filt(noise(q), 28, 190) * roll * 2 + filt(noise(q), 190, 1500) * roll ** 2 * .35, .95)
tick = np.zeros(int(SR * 2)); g = t(.05)
for at, f in ((0, 2100), (1, 1650)): put(tick, np.sin(2 * np.pi * f * g) * np.exp(-g * 170) + .5 * filt(noise(g), 1500, 6000) * np.exp(-g * 260), at)
save("tick", tick, .35)
q = t(.35); thump = np.sin(2 * np.pi * (78 - 40 * q) * q) * np.exp(-q * 17) + .35 * np.sin(2 * np.pi * 214 * q) * np.exp(-q * 38) + .3 * filt(noise(q), 200, 1400) * np.exp(-q * 60)
save("thump", room(thump, .6, .25), .85)
b = np.zeros(int(SR * .5)); g = t(.12)
for at, f, a in ((0, 1900, .6), (.13, 1250, 1)): put(b, a * (np.sin(2 * np.pi * f * g) + .6 * np.sin(2 * np.pi * f * 2.7 * g)) * np.exp(-g * 60) + .5 * a * filt(noise(g), 900, 6000) * np.exp(-g * 90), at)
save("lock", room(b, .4, .2), .6); g = t(.06); save("click", filt(noise(g), 900, 7000) * np.exp(-g * 150), .4)
def creak(f, d, k):
    q = t(d); ph = np.cumsum(f * (1 + .3 * np.sin(2 * np.pi * k * q)) + 12 * np.cumsum(noise(q)) / 150) / SR
    return filt(((ph % 1) - .5) * (np.sin(2 * np.pi * (15 + 11 * q) * q) > .15), 140, 2100) * np.sin(np.pi * q / d) ** .6
save("bedcreak", room(creak(98, 1.7, .9), .7, .35), .55); save("lid", room(creak(170, .7, 1.6), .4, .2), .4)
q = t(3.2); br = filt(noise(q), 90, 900) * (np.sin(np.pi * np.clip(q / 1.3, 0, 1)) ** 2 + 1.2 * np.sin(np.pi * np.clip((q - 1.5) / 1.6, 0, 1)) ** 2)
save("breath", br * (1 + .7 * np.sign(np.sin(2 * np.pi * 27 * q)) * (q > 1.5)), .5)       # in, then a rattling out
q = t(.7); save("cloth", filt(noise(q), 900, 5500) * np.sin(np.pi * q / .7) ** 2 * (1 + .6 * np.sin(2 * np.pi * 13 * q)), .3)
q = t(2.6); hit = sum(np.sin(2 * np.pi * f * (1 - .02 * q) * q) * np.exp(-q * k) for f, k in ((39, 1.6), (55.6, 2), (311, 4), (329.6, 4), (349, 4.5), (466, 5)))
save("sting", room(hit + filt(noise(q), 80, 3000) * np.exp(-q * 9), 1.6, .5), .97)
L = 64; q = t(L); d = sum(g * np.sin(2 * np.pi * f * q + 2.4 * np.sin(2 * np.pi * q / p)) for f, g, p in ((36.7, 1, 11), (37.3, .9, 7), (55.3, .6, 9), (77.8, .3, 13)))
save("drone", d * np.minimum(1, np.minimum(q / 2, (L - q) / 2)), .6)

# toy piano: a waltz with one wrong note a bar
mus = np.zeros(int(SR * 40))
def key(m, v):
    f = 440 * 2 ** ((m - 69 + rng.normal() * .08) / 12); g = t(1.6)
    return v * (np.sin(2*np.pi*f*g)*np.exp(-g*4.2) + .45*np.sin(2*np.pi*f*2.76*g)*np.exp(-g*9) + .2*np.sin(2*np.pi*f*5.4*g)*np.exp(-g*19) + .12*filt(noise(g), 1500, 6000)*np.exp(-g*120))
mel = [(74, 77, 81), (80, 81, 77), (76, 79, 82), (81, 79, 75), (74, 77, 81), (86, 85, 81), (79, 76, 73), (74, None, None)]; bass = [50, 50, 52, 45, 50, 46, 45, 50]
at, s = .1, .34
for r in range(5):
    for m, lo in zip(mel, bass):
        put(mus, key(lo, .5), at); put(mus, key(lo + 7, .2), at + s); put(mus, key(lo + 12, .2), at + 2 * s)
        for j, k in enumerate(m):
            if k: put(mus, key(k, .6), at + j * s + rng.uniform(0, .02))
        at += 3 * s
save("waltz", room(mus[:int(SR * 38)], 1.1, .35), .6)
