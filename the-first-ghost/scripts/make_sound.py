"""Synthesizes the 120 s sound bed for The First Ghost. Needs numpy and ffmpeg."""
import subprocess
from pathlib import Path
import numpy as np
SR, D = 32000, 120
N = SR * D
T = np.arange(N) / SR
rng = np.random.default_rng(8)
bed = np.zeros(N)
def band(lo, hi, n=N):
    f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(rng.standard_normal(n))
    x = np.fft.irfft(s / (1 + np.exp(-(f - lo) / (lo * .2 + 1))) / (1 + np.exp((f - hi) / (hi * .12 + 1))), n); return x / np.std(x)
def env(*p): a, b = zip(*p); return np.interp(T, a, b)
def slow(rate, seed): r = np.random.default_rng(seed); k = int(D * rate) + 3; return np.interp(T * rate, np.arange(k), r.random(k))
def place(x, at, g=1.0):
    a = int(at * SR); n = min(len(x), N - a)
    if n > 0: bed[a:a + n] += g * x[:n]
tt = lambda d: np.arange(int(SR * d)) / SR
# wind: stops dead after the burial, and is thinner when the dead arrive
w = .6 * band(150, 700) * (.45 + .55 * slow(.7, 1)) + .35 * band(700, 1600) * slow(.9, 2) ** 2
bed += .075 * w * env((0, .9), (4, 1), (10.3, 1.1), (14.1, 1), (14.2, 0), (90, 0), (90.2, 1.1), (95, .9), (96.5, .5), (102, .35), (106, .3), (112.6, .3), (112.7, 0), (120, 0))
# cave: air, fire, embers
bed += .022 * band(60, 260) * env((0, 0), (15, 0), (15.2, 1), (89.8, 1), (90, 0), (112.7, 0), (112.8, 1), (117.9, 1), (118, 0), (120, 0))
fire = env((0, 0), (15, 0), (15.3, 1), (28.8, .9), (29.2, .25), (44, .3), (47, .7), (59, .5), (59.3, .1), (82, .3), (85, .8), (90, 0), (112.7, 0), (113, .5), (117.9, .5), (118, 0), (120, 0))
r = np.random.default_rng(3); x = np.zeros(N)
for at in r.uniform(0, D - .1, 14 * D):
    n = int(SR * r.uniform(.004, .02)); a = int(at * SR); x[a:a + n] += r.standard_normal(n) * np.exp(-np.linspace(0, 6, n)) * r.random() ** 2.5
bed += .32 * x * fire + .018 * band(60, 380) * fire
# mammoths
def mammoth(f, d):
    t = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * t / d)) * (1 + .02 * np.sin(2 * np.pi * 21 * t))) / SR
    y = sum(np.sin(k * ph) / k for k in range(1, 9)) * np.sin(np.pi * t / d) ** .8; e = np.concatenate([y, np.zeros(SR)]); e[SR // 3:] += .4 * e[:-(SR // 3)]; return e
place(mammoth(92, 1.9), .7, .05); place(mammoth(74, 2.2), 2.7, .045)
# breath, steps, drags
def breath(d=.55): t = tt(d); return band(500, 2300, len(t)) * np.sin(np.pi * t / d) ** 2
for at in np.arange(.3, 4, 1.0): place(breath(), at, .045)
for at in [4.6, 5.3, 6.2, 6.9, 7.6]: place(breath(.35), at, .06)
for at in [8.3, 9.1, 9.8]: place(breath(.6), at, .06)
for at in np.arange(11, 13.4, .55): place(breath(.4), at, .06)
def step(lo=300, hi=1900, d=.16): t = tt(d); return band(lo, hi, len(t)) * np.exp(-t * 24)
for at in np.arange(.2, 4.2, .9): place(step(), at, .10)
bed += .05 * band(300, 1500) * (.5 + .5 * slow(3, 4)) * env((0, .7), (4.1, .7), (4.2, 0), (12, 0), (12.1, 1), (13.2, 1), (13.3, 0), (13.5, 0), (13.6, .9), (14.1, .7), (14.15, 0), (120, 0))
for at in np.arange(90.05, 94, .33): place(step(200, 1600, .14), at, .16)
for at in np.arange(90.2, 97, .5): place(breath(.32), at, .07)
for at in np.arange(32, 35.4, .87): place(step(150, 700, .12), at, .07)
def thud(f=52, d=1.0, g=1.0): t = tt(d); return g * (np.sin(2 * np.pi * (f * t + 3 * (1 - np.exp(-t * 30)))) * np.exp(-t * 6) + .5 * rng.standard_normal(len(t)) * np.exp(-t * 60))
def hall(x, d=2.5, k=2.2): ir = band(120, 2400, int(SR * d)) * np.exp(-tt(d) * k); L = len(x) + len(ir); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); return y / np.abs(y).max()
crack = thud(58, .7) + .8 * np.pad(band(900, 3400, int(.05 * SR)) * np.exp(-np.linspace(0, 5, int(.05 * SR))), (0, int(.7 * SR) - int(.05 * SR)))
place(crack, 10.36, .34); place(hall(crack), 10.36, .14); place(thud(44, .6), 11.0, .22); place(thud(40, .9), 13.6, .24)
# charcoal on stone
def scrape(d, lo=1700, hi=5200): t = tt(d); return band(lo, hi, len(t)) * np.sin(np.pi * t / d) ** .5 * (.5 + .5 * (rng.random(len(t)) > .35))
def scribble(a, b, g, seed):
    q = np.random.default_rng(seed); at = a
    while at < b: d = q.uniform(.12, .34); place(scrape(d), at, g * q.uniform(.6, 1)); at += d + q.uniform(.03, .14)
scribble(21.8, 25, .05, 1); scribble(29.8, 36, .045, 2); scribble(36, 38.1, .08, 3); scribble(40.4, 42.7, .11, 4); scribble(72.3, 75, .07, 5); scribble(75, 77.6, .09, 6); scribble(112.8, 115.1, .10, 7)
bed += .05 * band(900, 3000) * (.5 + .5 * np.sin(2 * np.pi * 30 * T)) * env((0, 0), (86.8, 0), (87, 1), (88.3, 1), (88.5, 0), (120, 0))
# rock tearing at the wall
for at in np.arange(44.05, 47.2, .21): place(scrape(.17, 700, 3200), at, .15); place(thud(120, .1), at, .06)
# wet hands
def slap(): t = tt(.3); return band(300, 1500, len(t)) * np.exp(-t * 26) + 1.1 * np.sin(2 * np.pi * 85 * t) * np.exp(-t * 20)
for at in [48.25, 49.15, 49.75, 50.15, 50.4, 50.6, 50.75, 50.88, 50.98, 51.06]: place(slap(), at, .17); place(hall(slap(), 1.2, 4), at, .05)
place(hall(slap()), 26.8, .05); place(slap(), 116.27, .34); place(hall(slap()), 116.27, .14)
# heartbeat
for a, b, st in [(41.5, 44, .95), (51.4, 58.9, .82), (101, 105.8, .7), (108.6, 112.5, .62), (116.4, 117.6, .55)]:
    for at in np.arange(a, b, st): place(thud(48, .3), at, .15); place(thud(44, .3), at + .19, .10)
# axe on frozen rock
t = tt(3.4); dragx = (band(500, 1500, len(t)) + .8 * band(2600, 4300, len(t))) * (.35 + .65 * np.clip(np.sin(2 * np.pi * .85 * t), 0, 1)) * np.minimum(1, t * 3) * np.minimum(1, (3.4 - t) * 3); place(dragx, 95.7, .075); place(hall(dragx[:SR * 2], 1.6, 3), 95.7, .035)
place(step(200, 900, .5), 99.1, .2)
# low dread, rising through the film
def drone(f, det): return sum(np.sin(2 * np.pi * f * k * T * (1 + .0012 * det) + k + .5 * np.sin(2 * np.pi * .13 * k * T)) / k ** 1.2 for k in range(1, 9))
bed += .026 * (drone(41.2, 0) + drone(43.6, 1) + .6 * drone(82.6, 2)) * env((0, .3), (8, .5), (10.3, 1), (10.5, .5), (14.1, .4), (14.2, 0), (26, 0), (28.5, .8), (29, .3), (38, .8), (43, 1), (44, .4), (51, .9), (53, .1), (54.8, .1), (58.8, 1.3), (59, 0), (62, .3), (72, .7), (75, .8), (82, .7), (89.8, 1.4), (90, .6), (96, .5), (102.5, 1), (106, 1.4), (112.5, 1.1), (114, 1), (117.9, 1.7), (117.95, 0), (120, 0))
# whispers of the dead
syl = np.clip(np.sin(2 * np.pi * np.cumsum(3.2 + 2 * slow(2, 6)) / SR), 0, 1) ** 1.5; v = slow(3, 7)
bed += .042 * syl * ((1 - v) * band(900, 1700) + v * band(2000, 3300)) * env((0, 0), (52.8, 0), (57, .5), (59, 0), (87.5, 0), (89.6, .7), (90, 0), (103, 0), (105.5, 1), (109.6, .8), (110, .35), (112.6, .5), (112.7, 0), (120, 0))
# screeching string swells into the shocks
def swell(d, f=620): t = tt(d); return sum(np.sin(2 * np.pi * (f * k * t + 14 * t * t * k)) for k in (1, 1.06, 1.49)) * (t / d) ** 3 * (1 + .3 * np.sin(2 * np.pi * 9 * t))
for end, d, g in [(10.34, 2, .035), (38.6, 1.6, .03), (57.2, 2.4, .035), (88.45, 2, .03), (103.4, 1.8, .03), (117.93, 1.7, .05)]: place(swell(d), end - d, g)
# the last blow, then nothing at all
i = int(117.95 * SR); bed[i:] = 0
final = np.concatenate([crack * 1.0 + thud(38, .7)]) * np.minimum(1, (.7 - tt(.7)) * 8); place(final, 117.95, .62)
# loud enough for a phone: push into a soft ceiling, then step back under every spoken line
bed = 0.66 * np.tanh(bed * 3.6 / 0.66)
duck = np.ones(N)
for at, d in [(17.5, 1.8), (20.3, .8), (39.5, .8), (55.35, .9), (57.1, 1.7), (69, 1.9), (71.25, .9), (79.95, 2.1), (99.9, 1.2), (109.85, 3)]:
    duck = np.minimum(duck, np.interp(T, [at - .15, at, at + d, at + d + .3], [1, .22, .22, 1]))
bed *= duck
out = Path(__file__).resolve().parent.parent / "assets" / "soundscape.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "volume=1.5dB,aresample=192000,alimiter=limit=0.8:level=false:attack=2,aresample=48000", "-ar", "48000", "-b:a", "192k", str(out)], input=bed.astype("<f4").tobytes(), check=True)
