"""Synthesised cues for the scarecrow film. No third-party samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, lfilter

OUT = Path(__file__).resolve().parent.parent / "public/audio"
SR = 44100; rng = np.random.default_rng(47)
t = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += g * x[:n]
def room(x, d=1.0, wet=.3):
    n = int(SR * d); ir = filt(rng.normal(size=n), 120, 4000) * np.exp(-np.arange(n) / SR * 6 / d)
    y = np.pad(x, (0, n)); w = fftconvolve(y, ir)[:len(y)]; return y / np.abs(y).max() + wet * w / np.abs(w).max()
def save(name, x, peak): sf.write(OUT / f"s-{name}.wav", x / np.abs(x).max() * peak, SR)
noise = lambda q: rng.normal(size=len(q))

# crickets: three insects chirping out of step
L = 30; q = t(L); bed = np.zeros(len(q))
for f, rate, g in ((4300, 1.15, 1), (4750, .87, .6), (3950, 1.4, .45)):
    c = t(.32); chirp = np.sin(2 * np.pi * f * c) * np.clip(np.sin(2 * np.pi * 26 * c), 0, 1) * np.sin(np.pi * c / .32)
    at = rng.uniform(0, .5)
    while at < L: put(bed, chirp, at, g * rng.uniform(.6, 1)); at += rate * rng.uniform(.9, 1.15)
save("crickets", bed, .3)

def caw(d, f):
    q = t(d); bend = f * (1 + .22 * np.sin(np.pi * q / d)); ph = 2 * np.pi * np.cumsum(bend) / SR
    x = np.sign(np.sin(ph)) * (.6 + .4 * np.sin(2 * np.pi * 74 * q)) + .7 * noise(q)
    return filt(x, 750, 3300) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** .45
one = np.zeros(int(SR * 1.5))
for at, d, f in ((0, .36, 560), (.5, .4, 530)): put(one, caw(d, f), at)
save("caw", room(one, 1.4, .35), .6)
flock = np.zeros(int(SR * 2.4))
for k in range(9): put(flock, caw(rng.uniform(.2, .36), rng.uniform(480, 680)), rng.uniform(0, 1.7), rng.uniform(.4, 1))
for k in range(26):
    g = t(.07); put(flock, filt(noise(g), 250, 2600) * np.sin(np.pi * g / .07), .05 + k * .075, 1.1 - k * .035)
save("flock", room(flock, 1.2, .3), .75)

L = 40; q = t(L); fire = filt(noise(q), 60, 420) * (.6 + .4 * filt(noise(q), .5, 5) * 9)
for at in rng.uniform(0, L - .1, 260):
    g = t(.03); put(fire, filt(noise(g), 1200, 7000) * np.exp(-g * rng.uniform(120, 420)), at, rng.uniform(1, 6))
save("fire", np.clip(fire, -6, 6), .35)
q = t(2.2); save("fireout", filt(noise(q), 300, 6500) * np.exp(-q * 2.3) + filt(noise(q), 40, 200) * np.exp(-q * 7) * 3, .5)
def straw(d, dens):
    q = t(d); x = np.zeros(len(q))
    for at in rng.uniform(0, d - .03, int(d * dens)): g = t(.02); put(x, filt(noise(g), 2200, 9500) * np.exp(-g * rng.uniform(150, 500)), at, rng.uniform(.2, 1))
    return (x + .1 * filt(noise(q), 1800, 7000)) * np.sin(np.pi * q / d) ** .7
save("straw", straw(1.1, 90), .5); save("strawbig", straw(2.4, 190), .6)
def creak(f, d, k):
    q = t(d); ph = np.cumsum(f * (1 + .3 * np.sin(2 * np.pi * k * q)) + 12 * np.cumsum(noise(q)) / 150) / SR
    return filt(((ph % 1) - .5) * (np.sin(2 * np.pi * (15 + 11 * q) * q) > .15), 140, 2100) * np.sin(np.pi * q / d) ** .6
save("post", room(creak(120, 1.3, 1.1), .9, .35), .5); save("chair", room(creak(82, 1.5, .7), .5, .3), .5)
b = np.zeros(int(SR * .7)); g = t(.26); put(b, filt(noise(g), 700, 5200) * (.5 + .5 * np.sin(2 * np.pi * 60 * g)), 0, .5)
g = t(.2); put(b, (np.sin(2 * np.pi * 330 * g) + .8 * np.sin(2 * np.pi * 1420 * g) + .5 * np.sin(2 * np.pi * 2310 * g)) * np.exp(-g * 32) * 2 + 2.6 * filt(noise(g), 200, 5000) * np.exp(-g * 70), .26)
save("bolt", room(b, .6, .3), .8)
p = np.zeros(int(SR * 2.2))
for at in (0, .22, .42, .95, 1.14, 1.32, 1.5): g = t(.22); put(p, np.sin(2 * np.pi * (96 - 60 * g) * g) * np.exp(-g * 22) + .5 * filt(noise(g), 180, 1600) * np.exp(-g * 48), at, rng.uniform(.8, 1))
save("pound", room(p, .7, .3), .9)
q = t(.55); save("paper", filt(noise(q), 1400, 9000) * np.clip(filt(noise(q), 8, 40) * 14, 0, 1) * np.sin(np.pi * q / .55), .4)
q = t(1.6); rip = filt(noise(q), 500, 6000) * (np.sin(2 * np.pi * (34 + 20 * q) * q) > -.2) * np.sin(np.pi * q / 1.6) ** .5; save("rip", rip, .6)
q = t(2.8); hit = sum(np.sin(2 * np.pi * f * (1 - .015 * q) * q) * np.exp(-q * k) for f, k in ((36, 1.5), (51, 2), (277, 3.6), (293.7, 3.6), (415, 4), (440, 4.4), (622, 5)))
shriek = sum(np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(2 * np.pi * 7 * q))) / SR)) for f in (830, 879, 932)) * np.exp(-q * 3.2)
save("sting", room(hit + .3 * filt(shriek, 500, 5000) + filt(noise(q), 80, 3000) * np.exp(-q * 9), 1.7, .5), .97)

# banjo: plucked string, slack and a little sour
def pluck(m, d=1.7):
    f = 440 * 2 ** ((m - 69 + rng.normal() * .1) / 12); n = int(round(SR / f)); x = np.zeros(int(SR * d)); x[:n] = rng.uniform(-1, 1, n)
    a = np.zeros(n + 2); a[0] = 1; a[n] = -.497; a[n + 1] = -.497; return filt(lfilter([1], a, x), 160, 5200)
mus = np.zeros(int(SR * 34)); at = .1
roll = [(50, 57, 62, 65), (50, 57, 62, 68), (48, 55, 60, 63), (45, 57, 61, 64), (50, 57, 62, 65), (46, 58, 62, 65), (45, 55, 61, 63), (50, 57, 62, None)]
while at < 31:
    for bar in roll:
        for j, k in enumerate((0, 1, 2, 3, 1, 2)):
            if bar[k]: put(mus, pluck(bar[k]), at + j * .3 + rng.uniform(0, .035), (.95 if j == 0 else .5) * rng.uniform(.8, 1))
        at += 1.98
save("banjo", room(mus, 1.0, .3), .6)
