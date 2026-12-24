"""Voices, music and effects for the sample reels.  usage: python3 audio.py MODEL_DIR OUT_DIR  -> samples.json, styles.wav, moves.wav"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1:3]; SR = 24000; TAU = 2 * np.pi; rng = np.random.default_rng(5)
SEGS = [("puppet", 6), ("silent", 6.5), ("poster", 6), ("ink", 6), ("comic", 6.5), ("paper", 6),
        ("scare", 6), ("shatter", 5.5), ("depth", 6), ("alive", 6.5), ("caption", 7), ("map", 8), ("jump", 5)]
SPLIT = 6
at, t = {}, 0.0
for n, d in SEGS: at[n] = t; t += d
END = t; N = int(END * SR); mid = sum(d for _, d in SEGS[:SPLIT])
mix = np.zeros((N, 2)); tt = np.arange(N) / SR

def band(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f / (1 + (lo / np.maximum(fr, 1)) ** 4) / (1 + (fr / hi) ** 4), len(x))
def hit(when, s, g, pan=0.0):
    i = int(when * SR); n = min(len(s), N - i)
    if i >= 0 and n > 0: mix[i:i+n, 0] += s[:n] * g * (1 - pan); mix[i:i+n, 1] += s[:n] * g * (1 + pan)
def burst(d, lo, hi, shape="hann"):
    n = int(SR * d); x = band(rng.standard_normal(n), lo, hi); w = np.hanning(n) if shape == "hann" else np.exp(-np.arange(n) / SR * 5 / d) * np.minimum(1, np.arange(n) / 60)
    return x / np.abs(x).max() * w
def note(f, d, k, P=((1, 1),)):
    u = np.arange(int(SR * d)) / SR; return sum(a * np.sin(TAU * f * r * u) for r, a in P) * np.exp(-u * k) * np.minimum(1, u * 200) * np.minimum(1, (d - u) * 20)
def pad(seg, f, g, harm=5):
    a = at[seg]; d = dict(SEGS)[seg]; u = np.arange(int(SR * d)) / SR
    hit(a, sum(np.sin(TAU * f * k * u + .6 * np.sin(TAU * 5 * u)) / k ** 1.4 for k in range(1, harm + 1)) * np.minimum(1, u / .8) * np.clip((d - u) / .5, 0, 1), g)
def pluck(f, d=2.0):
    p = int(round(SR / f)); n = int(SR * d); b = band(rng.uniform(-1, 1, p * 4), 80, 5000)[:p]; b /= np.abs(b).max(); o = []
    for _ in range(n // p + 1): o.append(b); b = .996 * (.5 * b + .5 * np.roll(b, 1))
    x = np.concatenate(o)[:n] * np.minimum(1, np.arange(n)[::-1] / (SR * .2)); return x / np.abs(x).max()
BELL = ((.5, .5), (1, 1), (1.19, .5), (2, .4), (2.76, .3)); PIANO = ((1, 1), (2, .5), (3, .25), (4.02, .1))
drum = lambda f=80: note(f, .6, 7, ((1, 1), (1.6, .4))) + .3 * np.pad(burst(.06, 200, 3000), (0, int(SR * .6) - int(SR * .06)))
A = 220 * 2 ** (np.arange(-12, 25) / 12); s = lambda i: A[12 + i]           # s(0) = A3

# --- styles ---
a = at["puppet"]; pad("puppet", 73.4, .03)
for i in range(16): hit(a + .2 + i * .36, drum(95 if i % 4 else 70), .16 if i % 4 == 0 else .07, .2 * (-1) ** i)
for i, n in enumerate([5, 8, 7, 5, 3, 5, 0, 3, 5]): hit(a + .4 + i * .6, pluck(s(n)), .13, -.2)
a = at["silent"]
for i, n in enumerate([0, 7, 12, 7, 8, 7, 3, 7, 0, 7, 12, 15, 14, 11, 8, 11, 12, 7, 3, 0]): hit(a + .15 + i * .3, note(s(n), 1.1, 4, PIANO), .10, .2); (i % 4 == 0) and hit(a + .15 + i * .3, note(s([-12, -4, -7, -5, -12][i // 4]), 1.6, 2.5, PIANO), .13, -.2)
for i in range(int(6.4 * 16)): hit(a + i / 16, burst(.03, 1500, 6000), .018)
a = at["poster"]
for i in range(24):
    x = a + .1 + i * .24
    if i % 16 in (0, 3, 6, 10, 12): hit(x, note(2200, .07, 55), .09, .4)
    hit(x, drum(110 if i % 2 else 160), .05 + .05 * (i % 4 == 0), -.3); hit(x, pluck(s([0, 7, 3, 7, 5, 8, 0, 3][i % 8]), 1.0), .10, .1)
for i in range(5): hit(a + .1 + i * .4, burst(.16, 60, 900, "d"), .30)
a = at["ink"]; pad("ink", 110, .02)
for x in np.arange(a + .1, a + 4.2, .17): hit(x, burst(.15, 2500, 8000), .06, .2)
for i, n in enumerate([0, 3, 7, 5, 3]): hit(a + .4 + i * 1.05, pluck(s(n), 3), .13)
for i in range(3): hit(a + 3.5 + i * .55, note(900 - 150 * i, .16, 25), .08, .3)
a = at["comic"]; pad("comic", 82.4, .025)
for i, x in enumerate([.05, 1.3, 2.6, 3.9]): hit(a + x, burst(.25, 300, 5000), .16); hit(a + x + .12, drum(60), .32)
hit(a + .55, burst(1.8, 30, 260, "d"), .7); hit(a + .5, burst(.3, 800, 9000, "d"), .28)
u = np.arange(int(SR * 1.0)) / SR; hit(a + 4.3, np.sin(TAU * np.cumsum(330 + 100 * u + 22 * np.sin(TAU * 27 * u)) / SR) * np.hanning(len(u)), .05)
a = at["paper"]
for i, n in enumerate([12, 15, 19, 15, 17, 14, 12, 7, 12, 15, 19, 24, 22, 19]): hit(a + .3 + i * .38, note(s(n), 1.4, 3.5, ((1, 1), (3, .3))), .075, .25 * (-1) ** i)
for i in range(7): hit(a + .1 + i * .3, burst(.2, 900, 7000), .09, -.6 + i * .2)

# --- moves ---
a = at["scare"]; pad("scare", 61.7, .035); pad("scare", 65.4, .02)
hit(a + 2.2, note(1480, 1.6, 2.5, ((1, 1), (1.03, .8))), .025)
hit(a + 4.15, burst(.35, 40, 600, "d"), .8); hit(a + 4.15, burst(.5, 2000, 10000, "d"), .28); hit(a + 4.15, sum(note(f, 1.7, 2) for f in (466, 494, 523, 740, 784)), .06)
for _ in range(30): hit(a + 4.2 + rng.exponential(.35), note(rng.uniform(2400, 6800), .2, 24), rng.uniform(.02, .05), rng.uniform(-.6, .6))
a = at["shatter"]; pad("shatter", 73.4, .02)
for x in (1.2, 3.4):
    hit(a + x, burst(.12, 1500, 10000), .25); hit(a + x + .32, burst(.9, 1800, 11000, "d"), .34); hit(a + x + .32, drum(55), .4)
    for _ in range(60): hit(a + x + .32 + rng.exponential(.35), note(rng.uniform(2200, 7500), .25, 18, ((1, 1), (1.53, .6))), rng.uniform(.01, .05), rng.uniform(-.8, .8))
a = at["depth"]; pad("depth", 55, .04); pad("depth", 82.4, .02); hit(a + 1.4, burst(3.0, 150, 1400), .14)
for i in range(3): hit(a + .4 + i * 1.8, note(196, 3, 1.1, BELL), .06, -.3)
a = at["alive"]; pad("alive", 110, .015); pad("alive", 130.8, .012)
a = at["caption"]; pad("caption", 55, .03)
a = at["map"]; pad("map", 73.4, .015)
for i, n in enumerate([0, 3, 7, 12, 10, 7, 3, 7, 0, 3, 8, 12, 15, 12, 7]): hit(a + .3 + i * .48, pluck(s(n), 2), .09, .2)
for x in (.5, 2.3, 4.3, 5.9): hit(a + x, note(880, .8, 6, ((1, 1), (1.5, .5))), .09); hit(a + x, drum(75), .18)
a = at["jump"]; u = np.arange(int(SR * 2.6)) / SR
hit(a, np.sin(TAU * 55 * u) * np.minimum(1, u) * np.clip((2.6 - u) * 5, 0, 1), .06)
g = band(rng.standard_normal(int(SR * 1.3)), 60, 520) * np.hanning(int(SR * 1.3)); hit(a + 1.0, g / np.abs(g).max(), .3); hit(a + 2.6, burst(.25, 400, 3000), .12)
u = np.arange(int(SR * 1.05)) / SR; e = np.minimum(1, u * 150) * np.clip((1.05 - u) * 6, 0, 1)
scream = sum(np.sign(np.sin(TAU * np.cumsum(f * (1.25 - .3 * u) + 25 * np.sin(TAU * 31 * u)) / SR)) for f in (620, 655, 930, 987)); scream = band(scream + 2 * rng.standard_normal(len(u)), 400, 6000)
hit(a + 3.1, scream / np.abs(scream).max() * e, .62); hit(a + 3.1, burst(.8, 30, 300, "d"), .9)

mix *= .8
# --- voices ---
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
jobs = [("¿Dónde estás, mi amor?", "ef_dora", .82, "es"), ("Dragging chains.", "bm_george", .95, "en-gb"), ("Vanishing shadows.", "bm_george", .95, "en-gb"), ("Betrayal.", "bm_george", .9, "en-gb")]
with ThreadPoolExecutor(4) as ex: clips = list(ex.map(lambda j: k.create(j[0], voice=j[1], speed=j[2], lang=j[3])[0], jobs))
def trim(c): i = np.where(np.abs(c) > .02)[0]; return c[max(0, i[0] - 600):i[-1] + 2400]
clips = [trim(c) / np.abs(c).max() for c in clips]
voice = [2.9]; hit(at["alive"] + 2.9, clips[0], .5); hit(at["alive"] + 3.13, clips[0], .12, .5); hit(at["alive"] + 3.4, clips[0], .06, -.5)
lips = np.sqrt(np.convolve(clips[0] ** 2, np.ones(1200) / 1200, "same")); lips = (lips / lips.max())[::SR // 60]
caps, x = [], .5
for c in clips[1:]: caps.append([round(x, 3), round(x + len(c) / SR, 3)]); hit(at["caption"] + x, c, .75); x += max(1.95, len(c) / SR + .6)
c0 = at["caption"]
for i in range(26): hit(c0 + caps[0][0] + i * .05, note(rng.uniform(900, 2200), .16, 28, ((1, 1), (1.47, .7), (2.56, .4))), rng.uniform(.02, .06), rng.uniform(-.6, .6))
hit(c0 + caps[1][1] - .2, burst(1.3, 1500, 7000), .09); hit(c0 + caps[2][0], burst(.5, 40, 500, "d"), .5); hit(c0 + caps[2][0] + .3, burst(.3, 2000, 9000, "d"), .2)

for n, d in SEGS:                                                        # soft joins between samples
    for e in (at[n], at[n] + d): mix *= np.clip(np.abs(tt - e) / .06, 0, 1)[:, None]
peak = np.abs(mix).max(); mix *= .92 / peak
sf.write(f"{out}/styles.wav", mix[:int(mid * SR)].astype(np.float32), SR); sf.write(f"{out}/moves.wav", mix[int(mid * SR):].astype(np.float32), SR)
json.dump({"segs": [[n, at[n], d] for n, d in SEGS], "split": mid, "end": END, "lips": [2.9, [round(float(v), 3) for v in lips]], "caps": caps}, open(f"{out}/samples.json", "w"))
print("styles 0 -", mid, "| moves", mid, "-", END, "| caps", caps, "| lips", len(lips) / 60)
