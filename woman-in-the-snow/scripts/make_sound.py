"""Synthesizes the 120 s sound bed for The Woman in the Snow. Needs numpy and ffmpeg."""
import re, subprocess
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
def breath(d=.55): t = tt(d); return band(500, 2300, len(t)) * np.sin(np.pi * t / d) ** 2
def step(lo=300, hi=1900, d=.16): t = tt(d); return band(lo, hi, len(t)) * np.exp(-t * 24)
def thud(f=52, d=1.0, g=1.0): t = tt(d); return g * (np.sin(2 * np.pi * (f * t + 3 * (1 - np.exp(-t * 30)))) * np.exp(-t * 6) + .5 * rng.standard_normal(len(t)) * np.exp(-t * 60))
def hall(x, d=2.5, k=2.2): ir = band(120, 2400, int(SR * d)) * np.exp(-tt(d) * k); L = len(x) + len(ir); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); return y / np.abs(y).max()
def drone(f, det): return sum(np.sin(2 * np.pi * f * k * T * (1 + .0012 * det) + k + .5 * np.sin(2 * np.pi * .13 * k * T)) / k ** 1.2 for k in range(1, 9))

def many(times, f, g):
    for at in times: place(f() if callable(f) else f, at, g)
# storm: loud, then hushed around the mother, then gone
w = .6 * band(150, 700) * (.4 + .6 * slow(.8, 1)) + .4 * band(700, 1700) * slow(1.1, 2) ** 2
bed += .085 * w * env((0, 1), (10.5, 1.1), (12, .5), (22, .35), (29, .25), (44, .12), (52, .25), (57, .8), (61, .8), (63.5, .3), (73, .3), (74.3, 1.3), (75.4, .4), (79, .55), (90, .35), (104, .4), (107.1, .35), (107.25, 0), (120, 0))
def branch(): t = tt(.25); return band(700, 3600, len(t)) * (np.exp(-t * 45) + .6 * np.roll(np.exp(-t * 60), int(.07 * SR)))
for at in [1.3, 4.5, 7.9, 9.0]: place(hall(branch(), 1, 4), at, .16)
def howl(f, d):
    t = tt(d); c = f * (.72 + .28 * np.clip(t / (.25 * d), 0, 1)) * np.where(t > .75 * d, 1 - .25 * (t - .75 * d) / (.25 * d), 1) * (1 + .006 * np.sin(2 * np.pi * 5 * t)); ph = 2 * np.pi * np.cumsum(c) / SR
    return hall((np.sin(ph) + .3 * np.sin(2 * ph) + .1 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** .6, 2.2, 1.6)
place(howl(430, 2.4), 2.2, .07); place(howl(520, 2.0), 3.4, .05); place(howl(390, 2.2), 7.3, .06)
many(np.arange(.5, 5.1, 1.0), lambda: step(200, 1300, .4), .12); many(np.arange(.4, 11, .85), lambda: breath(.45), .06); place(thud(60, .5), 9.5, .16); place(step(200, 1300, .5), 10.2, .2)
place(step(400, 2200, .2), 11.4, .10); place(step(200, 1300, .3), 14.4, .13)
# the bone flute: hers
def flute(notes, at, g):
    for f, st, d in notes:
        t = tt(d); vib = 1 + .005 * np.sin(2 * np.pi * 4.8 * t) * np.clip(t * 2, 0, 1); ph = 2 * np.pi * np.cumsum(f * vib) / SR; e = np.minimum(1, t * 7) * np.minimum(1, (d - t) * 3)
        place(hall((np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph) + .05 * band(f * .9, f * 2.5, len(t))) * e, 2.4, 1.7) , at + st, g)
A, C, D_, E, G_ = 440, 523.25, 587.33, 659.25, 392
flute([(A, 0, 1.2), (C, 1.0, .9), (E, 1.8, 1.7), (D_, 3.3, 1.1), (A, 4.3, 1.8)], 14.2, .045)
flute([(E, 0, 1.3), (D_, 1.2, 1.0), (C, 2.1, 1.0), (A, 3.0, 1.9)], 69.2, .05)
flute([(A, 0, 1.3), (G_, 1.2, 1.9)], 90.3, .05)
# frost taking hold of a hand; ice underfoot
r = np.random.default_rng(5)
def tick(): t = tt(.03); return band(3000, 9000, len(t)) * np.exp(-t * 220)
many(r.uniform(20.3, 22.6, 38), tick, .08)
def ping(f): t = tt(1.1); return hall(np.sin(2 * np.pi * (f * t + f * .5 * np.exp(-t * 14) / 14)) * np.exp(-t * 6), 1.6, 2.5)
for at, f in [(23.4, 310), (25.1, 260), (27.3, 350), (30.1, 220), (36.6, 240), (41, 290), (42.4, 210), (43.6, 330), (46.8, 250), (50.1, 300), (64.8, 280), (67.3, 230)]: place(ping(f), at, .06)
many(np.arange(22.9, 28.8, .87), lambda: step(300, 1500, .14), .06)
# what moves underneath
t = tt(4.2); ph = 2 * np.pi * np.cumsum(38 + 14 * np.sin(np.pi * t / 4.2) + 3 * np.sin(2 * np.pi * .9 * t)) / SR; groan = sum(np.sin(k * ph + .6 * np.sin(k * 7 * t)) / k ** .8 for k in range(1, 12)) * np.sin(np.pi * t / 4.2) ** .7
place(hall(groan, 2.5, 1.5), 29.7, .22); place(hall(groan[:SR * 3], 2, 2), 40.2, .13); place(hall(groan[:SR * 3], 2, 2), 45.2, .10); place(hall(groan, 2.5, 1.5), 109.3, .13)
bed += .05 * band(35, 130) * env((0, 0), (29, 0), (31.5, 1), (34, .5), (44, .9), (48, .8), (57, .6), (60, 0), (107.3, 0), (112, 1), (115.6, 1.2), (116.3, 0), (120, 0))
# splits, the hand, the escape
def split(d=.5): t = tt(d); y = band(500, 5200, len(t)) * np.exp(-t * 13); q = np.random.default_rng(int(d * 100)); return y * (.4 + .6 * (np.repeat(q.random(len(t) // 260 + 1), 260)[:len(t)] > .45)) + .8 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 11)
def crash(at, g): c = split(.6); place(c, at, g); place(hall(c, 1.8, 3), at, g * .4)
crash(52.62, .22); crash(53.15, .26); crash(54.36, .42); place(thud(70, .4), 54.8, .25); crash(56.05, .3)
for at in [58.25, 58.6, 59.0, 59.45, 59.8]: crash(at, .15)
many(np.arange(58.1, 62, .24), lambda: step(300, 1800, .13), .13); many(np.arange(54.9, 63.4, .42), lambda: breath(.3), .07)
many(np.arange(76.1, 78.2, .26), lambda: step(200, 1400, .15), .13); place(step(150, 900, .4), 78.3, .16)
place(band(200, 1400, int(.9 * SR)) * np.sin(np.pi * tt(.9) / .9), 89.4, .06)
# fire
fire = env((0, 0), (60, 0), (61.5, .12), (63.3, .12), (63.4, 0), (76, 0), (76.3, .7), (80, .6), (89, .6), (92, .7), (107, .7), (107.4, 1), (115.6, 1), (116.3, 0), (120, 0)); x = np.zeros(N); r = np.random.default_rng(3)
for at in r.uniform(60, 116.4, 800):
    n = int(SR * r.uniform(.004, .02)); a = int(at * SR); x[a:a + n] += r.standard_normal(n) * np.exp(-np.linspace(0, 6, n)) * r.random() ** 2.5
bed += .32 * x * fire + .018 * band(60, 380) * fire
place(band(2200, 8000, int(1.1 * SR)) * np.exp(-tt(1.1) * 3.2) * np.minimum(1, tt(1.1) * 20), 115.72, .12); place(thud(46, .8), 115.7, .2)
# heart, dogs, dripping, dragging feet
for a, b, st in [(35.6, 44.8, .9), (48.8, 52.4, .8), (96, 99, .8), (104.9, 107, .75), (109.4, 115.5, .62)]:
    for at in np.arange(a, b, st): place(thud(48, .3), at, .15); place(thud(44, .3), at + .19, .10)
def whimper(f, d): t = tt(d); ph = 2 * np.pi * np.cumsum(f * (1.15 - .4 * t / d) * (1 + .02 * np.sin(2 * np.pi * 11 * t))) / SR; return hall((np.sin(ph) + .35 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** .7, .7, 5)
for at, f, d in [(107.5, 980, .5), (107.8, 760, .6), (108.2, 1100, .4), (108.5, 860, .6), (108.9, 1020, .5), (109.5, 700, .7)]: place(whimper(f, d), at, .055)
def drip(f): t = tt(.12); return np.sin(2 * np.pi * (f * t + 900 * t * t)) * np.exp(-t * 34)
for at in r.uniform(109.8, 115.5, 26): place(drip(r.uniform(700, 1500)), at, .06)
many(r.uniform(109.6, 115.4, 22), lambda: step(200, 1100, .35), .06)
# dread, and swells into the shocks
bed += .024 * (drone(41.2, 0) + drone(43.6, 1) + .6 * drone(82.6, 2)) * env((0, .4), (10, .5), (14, .1), (22, .2), (29, .5), (38, .9), (44.8, 1.2), (49, .5), (54.3, 1.2), (57, 1.2), (60, .7), (63.4, .1), (75, .1), (82, .15), (84, .6), (89, .8), (90.5, .3), (95.5, .3), (97.5, .9), (102, .5), (106.9, 1), (107.3, .3), (112.8, 1.2), (115.6, 1.8), (116.1, 0), (120, 0))
def swell(d, f=620): t = tt(d); return sum(np.sin(2 * np.pi * (f * k * t + 14 * t * t * k)) for k in (1, 1.06, 1.49)) * (t / d) ** 3 * (1 + .3 * np.sin(2 * np.pi * 9 * t))
for end, d, g in [(38.3, 1.9, .035), (54.36, 1.7, .035), (90.1, 1.3, .03), (97.2, 1.3, .03), (113, 1.8, .035), (115.7, 1.4, .045)]: place(swell(d), end - d, g)
bed[int(117.2 * SR):] *= 0
# loud enough for a phone, stepping back under every spoken line
bed = 0.66 * np.tanh(bed * 4.6 / 0.66); root = Path(__file__).resolve().parent.parent; duck = np.ones(N)
for at, d in re.findall(r'assets/\w+\.wav" data-start="([\d.]+)" data-duration="([\d.]+)"', (root / "index.html").read_text()):
    at, d = float(at), float(d); duck = np.minimum(duck, np.interp(T, [at - .15, at, at + d, at + d + .3], [1, .22, .22, 1]))
bed *= duck
out = root / "assets" / "soundscape.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "volume=1.5dB,aresample=192000,alimiter=limit=0.8:level=false:attack=2,aresample=48000", "-b:a", "192k", str(out)], input=bed.astype("<f4").tobytes(), check=True)
