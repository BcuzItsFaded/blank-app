"""Synthesizes the 120 s bed named in the script: cicadas, copal crackle, drum, whispers,
leaves, bonfire, cello drone, lapping water. Needs numpy and ffmpeg."""
import subprocess
from pathlib import Path
import numpy as np

SR, D = 32000, 120
N = SR * D
T = np.arange(N) / SR
rng = np.random.default_rng(4)
bed = np.zeros(N)

def band(lo, hi, n=N, soft=0.25):
    f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(rng.standard_normal(n))
    m = 1 / (1 + np.exp(-(f - lo) / (lo * soft + 1))) / (1 + np.exp((f - hi) / (hi * soft * .5 + 1)))
    x = np.fft.irfft(s * m, n); return x / np.std(x)

def env(*pts):
    a, b = zip(*pts); return np.interp(T, a, b)

def slow(rate, seed):  # smooth random 0..1
    r = np.random.default_rng(seed); k = int(D * rate) + 3
    return np.interp(T * rate, np.arange(k), r.random(k))

def place(x, at, g=1.0):
    a = int(at * SR); n = min(len(x), N - a)
    if n > 0: bed[a:a + n] += g * x[:n]

# cicadas: pulsed high bands
cic = band(4200, 5600) * (.55 + .45 * np.sin(2 * np.pi * 38 * T)) * (.6 + .4 * slow(.6, 1)) + .6 * band(6500, 7600) * (.5 + .5 * np.sin(2 * np.pi * 23 * T))
bed += .020 * cic * env((0, 0), (1.5, 1), (11, .9), (14, .45), (24, .25), (34, .3), (40, 0), (72, 0), (75, .35), (89, .25), (92, 0), (120, 0))

def crackle(rate, seed, g, e):
    r = np.random.default_rng(seed); x = np.zeros(N)
    for at in np.sort(r.uniform(0, D - .1, int(rate * D))):
        n = int(SR * r.uniform(.004, .022)); a = int(at * SR)
        x[a:a + n] += r.standard_normal(n) * np.exp(-np.linspace(0, 6, n)) * r.random() ** 2.5
    global bed; bed += g * x * e
crackle(9, 2, .22, env((0, .5), (3, .6), (11, .8), (20, 1), (24, .2), (34, .5), (44, .3), (57, 0), (58, .6), (72, .7), (75, 0), (120, 0)))
fire = env((0, 0), (72, 0), (75, 1), (88, 1), (91, 0), (120, 0))
crackle(26, 3, .42, fire)
bed += .030 * band(60, 420) * (.6 + .4 * slow(5, 4)) * fire

# leaves and whispered prayers (breath noise shaped into syllables, no real words)
bed += .034 * band(1800, 6500) * slow(1.1, 5) ** 2 * env((0, .1), (23, .1), (25, 1), (34, 1), (44, .6), (57, 0), (120, 0))
syl = np.clip(np.sin(2 * np.pi * np.cumsum(3.4 + 1.6 * slow(2, 6)) / SR), 0, 1) ** 1.5 * (slow(.7, 7) > .33)
syl = np.convolve(syl, np.hanning(700) / np.hanning(700).sum(), "same")
v = slow(3, 8)
whisper = syl * ((1 - v) * band(900, 1700) + v * band(2000, 3300) + .3 * band(4500, 7000))
bed += .024 * whisper * env((0, 0), (25, 0), (28, 1), (55, 1), (58, .4), (73, .5), (76, 0), (120, 0))

# wooden drum
def drum(f=62, d=1.5, g=1.0):
    t = np.arange(int(SR * d)) / SR
    return g * (np.sin(2 * np.pi * (f * t + f * .05 * (1 - np.exp(-t * 26)))) * np.exp(-t * 4.2) + .35 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 11) + .16 * rng.standard_normal(len(t)) * np.exp(-t * 85))
place(drum(), .5, .26)
for at in np.arange(5, 23.5, 4.5): place(drum(), at, .20)
for at in np.arange(26, 56, 3.2): place(drum(66), at, .13)
for at in np.arange(59, 88, 2.4): place(drum(60), at, .17); place(drum(74, .8), at + .6, .09); place(drum(74, .8), at + 1.5, .06)
for at in np.arange(93, 107, 4.6): place(drum(58), at, .12)
# last beat, with a long hall tail
last = np.concatenate([drum(54, 2.4, 1.2), np.zeros(SR * 5)])
ir = rng.standard_normal(SR * 5) * np.exp(-np.arange(SR * 5) / SR * 1.3); ir = np.convolve(ir, np.ones(24) / 24, "same")
L = len(last) + len(ir); wet = np.fft.irfft(np.fft.rfft(last, L) * np.fft.rfft(ir, L), L); wet /= np.abs(wet).max()
last = np.pad(last, (0, L - len(last)))
place(last * .36 + wet * .16, 110.6)

# wood creaks as the trees wake (forest version)
def creak(f, d=1.6):
    t = np.arange(int(SR * d)) / SR; ph = f * t + 9 * t * t - 8 * np.cos(3 * t)
    return (ph % 1) ** 14 * np.sin(np.pi * t / d) * (.6 + .4 * np.sin(23 * t))
for at, f in [(21.0, 85), (21.4, 62), (21.8, 74), (84.7, 70), (85.3, 58), (100.6, 82), (101.2, 64), (101.7, 74), (102.3, 55)]: place(creak(f), at, .16)

# low cello drone on D, in with the cave
def bow(f, det):
    ph = 2 * np.pi * np.cumsum(f * (1 + .0035 * np.sin(2 * np.pi * 4.8 * T + det) + det * .0006)) / SR
    return sum(np.sin(k * ph + k * det) / k ** 1.25 * (1.6 if k in (3, 4, 5) else 1) for k in range(1, 15))
swell = .72 + .28 * np.sin(2 * np.pi * T / 9.6)
bed += .030 * (bow(73.42, 0) + .7 * bow(73.42, 2) + .55 * bow(110, 1)) * swell * env((0, 0), (57, 0), (62, .7), (76, 1), (86, 1), (91, .35), (106, .3), (111, 0), (120, 0))

# lapping water
lap = band(250, 1300) * np.clip(np.sin(2 * np.pi * .42 * T + 2 * slow(.3, 9)), 0, 1) ** 2.2 + .3 * band(120, 500) * slow(.8, 10)
bed += .040 * lap * env((0, .5), (9, .4), (12, 0), (73, 0), (77, .3), (88, .3), (91, .8), (112, 1), (116, .8), (119.5, 0), (120, 0))

bed *= .72 / np.abs(bed).max() if np.abs(bed).max() > .72 else 1
out = Path(__file__).resolve().parent.parent / "assets" / "soundscape.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "volume=6.5dB,alimiter=limit=0.7:level=false", "-ar", "48000", "-b:a", "192k", str(out)], input=bed.astype("<f4").tobytes(), check=True)
