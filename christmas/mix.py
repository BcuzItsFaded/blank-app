"""Synthesize ambience, distorted bells and effects under the narration.  usage: python3 mix.py DIR"""
import json, sys
import numpy as np, soundfile as sf
d = sys.argv[1]; SR = 24000; tm = json.load(open(f"{d}/timing.json")); DUR = tm["dur"]; N = int(SR * DUR); cuts = tm["cuts"]; cue = tm["cues"]
rng = np.random.default_rng(12); t = np.arange(N) / SR; TAU = 2 * np.pi; mix = np.zeros((N, 2))
starts = [a for _, a in tm["shots"]] + [DUR]; span = {n: (starts[i], starts[i + 1]) for i, (n, _) in enumerate(tm["shots"])}
voice, _ = sf.read(f"{d}/narration.wav", dtype="float32"); voice = voice[:N]
POUNCE, SLASH, SCRATCH, OUT, SLAM = 74.45, 107.9, 114.6, 117.15, 121.95               # the same moments as in shots.js

def env(a, b, f=2.0): return np.clip((t - a) / f + .5, 0, 1) * np.clip((b - t) / f + .5, 0, 1)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4), len(x))
def noise(lo, hi): x = band(rng.standard_normal(N), lo, hi); return x / (np.abs(x).std() + 1e-9)
def add(x, g=1.0, pan=0.0): mix[:, 0] += x * g * (1 - pan); mix[:, 1] += x * g * (1 + pan)
def hit(at, s, g, pan=0.0):
    i = int(at * SR); n = min(len(s), N - i)
    if i >= 0 and n > 0: mix[i:i+n, 0] += s[:n] * g * (1 - pan); mix[i:i+n, 1] += s[:n] * g * (1 + pan)
def burst(dur, lo, hi): n = int(SR * dur); x = band(rng.standard_normal(n), lo, hi); return x / (np.abs(x).max() + 1e-9) * np.hanning(n)
def note(f, dur, decay, partials=((1, 1),)): u = np.arange(int(SR * dur)) / SR; return sum(a * np.sin(TAU * f * r * u) for r, a in partials) * np.exp(-u * decay) * np.minimum(1, u * 200) * np.minimum(1, (dur - u) * 20)
def echo(x, wet=.4, gap=.17, n=6):
    out = np.concatenate([x, np.zeros(int(SR * gap * n * 1.2))]).copy()
    for k in range(1, n + 1): i = int(SR * gap * k * (1 + .03 * k)); m = min(len(x), len(out) - i); out[i:i+m] += x[:m] * wet ** k
    return out
BELL, CHAIN = ((.5, .5), (1, 1), (1.19, .5), (2.0, .4), (2.76, .3), (5.4, .12)), ((1, 1), (1.47, .7), (2.09, .6), (2.56, .4), (3.8, .3))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def bell(at, m, g, bad=0.0, pan=0.0):                      # a church-toy bell; bad = how warped it sounds
    n = int(SR * 3.6); u = np.arange(n) / SR; bend = 1 - bad * .05 * (1 - np.exp(-u * 1.3)) + bad * .012 * np.sin(TAU * 4.2 * u); ph = TAU * np.cumsum(midi(m) * bend) / SR
    x = sum(a * np.sin(ph * r) for r, a in BELL) * np.exp(-u * 1.7) * np.minimum(1, u * 300); x = np.tanh(x * (1 + 3.5 * bad)) / (1 + .8 * bad); hit(at, echo(x), g, pan)
# "Silent Night" (Gruber, 1818, public domain), as (note, beats)
SILENT = [(67, 1.5), (69, .5), (67, 1), (64, 3), (67, 1.5), (69, .5), (67, 1), (64, 3), (74, 2), (74, 1), (71, 3), (72, 2), (72, 1), (67, 3)]
def tune(at, until, beat, g, bad, down=0, minor=False):
    x = at
    for i, (m, b) in enumerate(SILENT):
        if x > until: break
        k = bad if np.isscalar(bad) else np.interp(x, [at, until], bad); m = m - 1 if minor and m % 12 in (4, 9, 11) else m
        bell(x, m + 12 - down, g, k, .35 * (-1) ** i); x += b * beat * (1 + .12 * k)
tune(.35, cuts[1] - 2.2, .5, .075, (0, 1.0))                                              # sweet at first, then it rots
for n, g in (("mountain", .04), ("catRoofs", .045), ("field", .04), ("perchta", .05)): tune(span[n][0] + .4, span[n][0] + 6, .66, g, .9, 5, True)
for c in cuts[1:6]: bell(c + .25, 45, .17, .5, -.2); bell(c + .27, 51, .06, .8, .3)         # a tolling bell for each chapter

# wind, drones
gust = .5 + .3 * np.sin(TAU * .083 * t) + .2 * np.sin(TAU * .21 * t + 1); add(noise(140, 620) * gust, .017, -.1); inside = sum(env(*span[n], 1.2) for n in ("hearth", "cave", "family", "catWindow", "house", "straw"))
sweep = 520 + 170 * np.sin(TAU * .11 * t) + 90 * np.sin(TAU * .29 * t + 2); howl = np.sin(TAU * np.cumsum(sweep + 26 * band(rng.standard_normal(N), .5, 6) / .02 * .02) / SR); add(howl * np.maximum(0, np.sin(TAU * .13 * t + .6)) ** 2 * (1 - .7 * np.clip(inside, 0, 1)), .011, .25); add(howl * noise(300, 1200) * gust, .006, -.3)
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((41.2, 1, 0), (41.7, .9, 1), (61.7, .5, 2), (82.9, .4, .5), (87.3, .28, 3))) * (.8 + .2 * np.sin(TAU * .07 * t)); add(np.tanh(dr) * env(3.4, OUT, 3), .058)
for i, c in enumerate(cuts[1:6]): add((np.sin(TAU * midi(57 + i) * t) + .8 * np.sin(TAU * midi(58 + i) * t) + .6 * np.sin(TAU * midi(63 + i) * t)) * (.6 + .4 * np.sin(TAU * 6.3 * t)) * env(cuts[i + 2] - 8, cuts[i + 2] - .2, 5), .010, .2 * (-1) ** i)

def boom(at, g, f=48): hit(at, note(f, 2.2, 2.2, ((1, 1), (1.5, .4), (2.1, .25))) + .6 * np.pad(burst(.35, 30, 300), (0, int(SR * 2.2) - int(SR * .35))), g)
def rattle(at, dur, g, n=20, pan=0.0):
    hit(at, burst(dur, 700, 4500), g * .5, pan)
    for _ in range(n): hit(at + rng.uniform(0, dur), echo(note(rng.uniform(800, 2300), .18, 26, CHAIN), .4, .09, 3), g * rng.uniform(.25, .7), np.clip(pan + rng.uniform(-.35, .35), -1, 1))
def growl(dur, f=62, rough=27):
    u = np.arange(int(SR * dur)) / SR; w = f * (1 + .16 * np.sin(TAU * .9 * u)) + 5 * np.sin(TAU * rough * u); ph = TAU * np.cumsum(w) / SR; x = sum(np.sin(ph * k) / k ** .8 for k in range(1, 16)) * (.6 + .4 * np.sin(TAU * rough * u)) + 1.4 * band(rng.standard_normal(len(u)), 120, 900)
    x = band(np.tanh(x), 60, 1700); return x / np.abs(x).max() * np.sin(np.pi * np.clip(u / dur, 0, 1)) ** .7
def whoosh(dur, lo=300, hi=3500): return burst(dur, lo, hi)
def creak(dur, f=300): u = np.arange(int(SR * dur)) / SR; return np.sin(TAU * np.cumsum(f + 90 * np.sin(TAU * .7 * u) + 24 * np.sin(TAU * 29 * u)) / SR) * np.hanning(len(u)) * (.6 + .4 * np.sin(TAU * 29 * u))
def steps(a, b, gap, g, lo=200, hi=2600, pan=0.0):
    for i, x in enumerate(np.arange(a, b, gap)): hit(x, burst(.16, lo, hi), g, pan + .15 * (-1) ** i)
def crackle(a, b, g):
    for _ in range(int((b - a) * 11)): hit(rng.uniform(a, b), burst(rng.uniform(.01, .035), 900, 8000), g * rng.uniform(.2, 1), rng.uniform(-.5, .5))
    add(noise(90, 600) * env(a, b, 1), g * .22)

a, _ = span["village"]                                       # sleigh bells, then the windows go dark
for i in range(18): [hit(a + .4 + i * .19, note(f, .14, 26, ((1, 1), (1.51, .5))), .016 * np.sin(np.pi * (i + 1) / 19), -.5 + i * .05) for f in (3100, 3700, 4350)]
for i in range(4): hit(a + 2.5 + i * .34, burst(.05, 200, 2500), .09, .3 * (-1) ** i)
boom(a + 3.0, .16)
a, b = span["hearth"]; crackle(a, a + 2.2, .07); [hit(a + 1.2 + i * .27, burst(.12, 100, 1500), .10) for i in range(4)]; hit(a + 2.0, burst(1.7, 200, 3200), .10); boom(a + 3.5, .22); rattle(a + 3.4, .6, .06); hit(a + 3.7, growl(1.2), .08)
for i in range(4): hit(a + .4 + i, note(1700, .05, 70), .04, .2); hit(a + .9 + i, note(1350, .05, 70), .03, .2)
a, b = span["five"]
for i in range(5): boom(a + .35 + i * .9, .15 + .015 * i, 52 - i * 2)
hit(a + 5.3, growl(1.5, 52), .06)
a, b = span["nicholas"]; [bell(a + .6 + i * .3, m, .022, 0, .3) for i, m in enumerate((84, 88, 91, 96))]; rattle(a + 3.3, 1.5, .055, 22, .4); hit(a + 3.4, growl(1.7), .06, .3)
a, b = span["krampusFace"]; boom(a + .1, .2); hit(a + .75, growl(2.3, 58), .15); rattle(a + .2, 2.7, .06, 34)
a, b = span["krampusStreet"]; steps(a + .2, b, .748, .13, 60, 1100); [rattle(x, .45, .055, 9, -.4) for x in np.arange(a + .3, b, .75)]; [hit(x, note(f, .5, 7, CHAIN), .014) for x in np.arange(a + .2, b, .374) for f in (620, 790)]; steps(a, b, .26, .03, 400, 3000, .5)
a, b = span["sack"]
for i, x in enumerate(np.arange(a + .2, b - 1, .748)): hit(x, burst(.16, 80, 1300), .10 * (1 - i * .09), .1); rattle(x + .1, .4, .042 * (1 - i * .09), 7, .1)
hit(a + 5.0, growl(1.2, 70), .025, .4)
a, b = span["mountain"]; hit(a + 1.4, burst(2.6, 25, 160), .22); hit(a + 3.0, growl(2.0, 48, 19), .07)
a, b = span["descend"]; [boom(x, .21, 44) for x in np.arange(.327, 130, np.pi / 2.4) if a + .1 < x < b - .1]; hit(a + 1.8, growl(1.6, 70, 21), .06, -.2)
a, b = span["cave"]; crackle(a, span["family"][1], .06)
for _ in range(46): hit(rng.uniform(a, b), note(rng.uniform(150, 420), .13, 18) * np.linspace(.5, 1, int(SR * .13)), .05 * rng.uniform(.4, 1), rng.uniform(-.4, .1))
for x in (a + 1.1, a + 2.8, a + 4.2): rattle(x, .25, .04, 5, .6)
def cackle(at, g, f=310): [hit(at + i * .17, growl(.13, f * (1 - i * .035), 40), g * (1 - i * .08)) for i in range(7)]
cackle(a + 3.9, .055)
a, b = span["family"]; boom(a + 1.0, .2, 40)
def meow(dur, f0, f1, g, at, pan=0.0):
    u = np.arange(int(SR * dur)) / SR; k = u / dur; w = f0 + (f1 - f0) * np.sin(np.pi * k ** .7) + 7 * np.sin(TAU * 23 * u); ph = TAU * np.cumsum(w) / SR; x = band(np.tanh(sum(np.sin(ph * h) / h ** .7 for h in range(1, 11)) * 1.4), 250, 3200); hit(at, echo(x / np.abs(x).max() * np.sin(np.pi * k) ** .6, .35), g, pan)
purr = noise(50, 420) * (.5 + .5 * np.sin(TAU * 24 * t)) ** 2; add(purr * (.55 + .45 * np.sin(TAU * .55 * t)) * (env(span["family"][0] + 1, cuts[3], .8) + env(cuts[3] + .3, POUNCE - 1.3, 1.5)), .030)
a, b = span["catRoofs"]; meow(1.7, 170, 330, .075, a + .5, -.3); steps(a + .3, b, 1.196 / 2, .10, 40, 420); [hit(a + 1.6 + i * 1.3, burst(.05, 200, 2500), .07, .4 * (-1) ** i) for i in range(4)]
a, b = span["catWindow"]; [hit(a + .6 + i * .8, burst(.5, 1500, 6000), .03, .4 - i * .2) for i in range(3)]; hit(a + 3.1, note(740, 2.2, 1.6, ((1, 1), (1.06, .8))), .035)
a, b = span["catPounce"]; steps(a + .2, a + 5.3, .483, .045, 500, 4200); meow(1.4, 150, 260, .05, a + 2.0, .2)

a, b = span["field"]; add(noise(1800, 6000) * np.maximum(0, np.sin(TAU * .27 * t)) ** 2 * env(a, b, 1.5), .009, .3)
def caw(at, g, pan): [hit(at + i * .34, band(np.tanh(growl(.24, 210, 61) * 3), 500, 3200), g, pan) for i in range(3)]
caw(a + 1.1, .05, -.5); caw(a + 4.7, .08, .4); hit(a + 4.5, creak(1.1, 260), .06); [hit(a + 4.65 + i * .09, burst(.07, 300, 2600), .06, .5 * (-1) ** i) for i in range(12)]; boom(a + 5.3, .2)
a, b = span["banished"]; u = np.arange(int(SR * 3)) / SR; th = band(rng.standard_normal(len(u)), 25, 190); hit(a + .95, th / np.abs(th).max() * np.minimum(1, u * 12) * np.exp(-u * 1.3) * np.minimum(1, (3 - u) * 3), .3); crowd = band(noise(200, 1100), 200, 1100); add(crowd * (.6 + .4 * np.sin(TAU * 2.3 * t)) * env(a, b, 1.2), .012); steps(a + .2, b, .683, .07, 300, 3000)
a, b = span["trappFace"]; [hit(a + .9 + i * .085, burst(.06, 700, 6000), .10, .3 * (-1) ** i) for i in range(11)]; hit(a + 1.3, growl(1.7, 74, 33), .14); boom(a + .95, .2)
a, b = span["empty"]; hit(a + .5, creak(1.3, 220), .05, -.5); steps(a + .3, b, .52, .03, 500, 4000, .4); [hit(x, burst(.2, 90, 1500), .10, -.4) for x in np.arange(a + 1.6, b, 1.208)]; cackle(a + 3.8, .035, 180)
a, b = span["perchta"]; [hit(a + 1.5 + i * .11, note(rng.uniform(2400, 5600), .3, 13, ((1, 1), (1.53, .5))), .022, rng.uniform(-.7, .7)) for i in range(22)]; boom(a + 3.2, .2); hit(a + 3.0, growl(1.3, 96, 37), .05)
a, b = span["house"]; hit(a + .15, creak(1.2, 330), .05, -.2); add(noise(600, 2600) * (.5 + .5 * np.sin(TAU * 5 / TAU * 2 * t)) * env(a, b, .8), .006, -.5); [hit(a + 1.35 + i * .35, note(3300 + 240 * i, .8, 7, ((1, 1), (1.62, .5))), .05, -.3) for i in range(3)]
for i in range(2): hit(a + 2.9 + i * 1.4, band(growl(.9, 46, 24), 60, 700), .05, .5)
hit(a + 2.3, note(466, 2.6, 1.3, ((1, 1), (1.06, .8), (1.5, .4))), .04)
a, b = span["straw"]; hit(a + .6, note(2900, 1.8, 2.0, ((1, 1), (1.34, .5), (2.1, .3))) * np.linspace(.2, 1, int(SR * 1.8)), .035, .2); hit(SLASH - .22, whoosh(.42, 900, 8000), .28); hit(SLASH, note(3300, 1.2, 4, ((1, 1), (1.41, .6), (2.3, .3))), .05); boom(SLASH + .05, .22)
[hit(SLASH + .55 + i * .11, burst(.13, 1500, 8000), .05, rng.uniform(-.5, .5)) for i in range(26)]
for i in range(5): hit(SLASH + 1.15 + i * .28 + .78, burst(.12, 90, 1200), .22, .25 * (-1) ** i)
[hit(SLASH + 3.5 + i / 12, burst(.05, 1200, 5000), .055, .2 * (-1) ** i) for i in range(12)]

# the window: scratching, then nothing at all before the last line
for n in range(3):
    m = int(SR * .66); u = np.arange(m) / SR; f = 1750 + 480 * u / .66 + 130 * np.sin(TAU * 43 * u); s = (np.sin(TAU * np.cumsum(f) / SR) * .5 + np.sin(TAU * np.cumsum(f * 1.34) / SR) * .35) * (.5 + .5 * np.sin(TAU * 43 * u)) + burst(.66, 2200, 9000)[:m] * .9
    hit(SCRATCH + n * .92, s * np.minimum(1, u * 40) * np.minimum(1, (.66 - u) * 14), .10, -.3 + n * .3)
hit(cuts[6] + .4, creak(1.2, 210), .03)
talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.25 * (1 - .42 * talk))[:, None]
quiet = np.clip((t - (OUT - .05)) / .12, 0, 1); mix *= (1 - quiet)[:, None]                 # silence
mix *= (1 - .93 * np.clip((t - (POUNCE - .75)) / .3, 0, 1) * np.clip((POUNCE + .02 - t) / .02, 0, 1))[:, None]
def scream(dur, f, g, at):
    u = np.arange(int(SR * dur)) / SR; k = np.minimum(1, u * 30) * np.exp(-u * 1.7) * np.minimum(1, (dur - u) * 6); x = 0
    for j, q in enumerate((1, 1.06, 1.42, 1.5)): ph = TAU * np.cumsum(f * q * (1 + .5 * np.exp(-u * 2.2)) + 40 * np.sin(TAU * (31 + j * 7) * u)) / SR; x = x + sum(np.sin(ph * h) / h for h in range(1, 7))
    hit(at, np.tanh(x * .7 + band(rng.standard_normal(len(u)), 900, 8000) * 1.2) * k, g)
scream(1.25, 520, .46, POUNCE + .02); hit(POUNCE, band(rng.standard_normal(SR), 35, 420) * np.exp(-np.arange(SR) / SR * 6), 1.0); hit(POUNCE, growl(1.1, 88, 41), .4)
hit(SLAM, band(rng.standard_normal(SR), 35, 420) * np.exp(-np.arange(SR) / SR * 7), 1.3); hit(SLAM, burst(.25, 1500, 10000), .45); [hit(SLAM + .02 + rng.exponential(.18), note(rng.uniform(2400, 6800), .22, 22, ((1, 1), (1.53, .6))), rng.uniform(.02, .06), rng.uniform(-.6, .6)) for _ in range(36)]; scream(.8, 330, .22, SLAM)
for i, (m, b) in enumerate(((64, 0), (67, .75), (69, 1.15), (63, 1.7))): bell(123.2 + b, m, .10, .9, .3 * (-1) ** i)       # the last broken bells
mix *= np.clip((DUR - .1 - t) / 1.0, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
