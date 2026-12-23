"""Synthesize ambience/music and mix it under the narration.  usage: python3 mix.py DIR  (reads narration.wav, timing.json)"""
import json, sys
import numpy as np, soundfile as sf

d = sys.argv[1]; SR = 24000; DUR = 120; N = SR * DUR
rng = np.random.default_rng(7)
tm = json.load(open(f"{d}/timing.json")); cuts = tm["cuts"]
names = [n for n, _ in tm["shots"]]; starts = [t0 for _, t0 in tm["shots"]] + [120]
span = {n: (starts[i], starts[i + 1]) for i, n in enumerate(names)}
voice, _ = sf.read(f"{d}/narration.wav", dtype="float32")
t = np.arange(N) / SR
mix = np.zeros((N, 2))

def env(a, b, fade=2.0):
    return np.clip((t - a) / fade + 0.5, 0, 1) * np.clip((b - t) / fade + 0.5, 0, 1)
def band(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(fr, 1)) ** 4) / (1 + (fr / hi) ** 4)
    return np.fft.irfft(f, len(x))
def noise(lo, hi):
    x = band(rng.standard_normal(N), lo, hi); return x / (np.abs(x).std() + 1e-9)
def add(x, gain=1.0, pan=0.0):
    mix[:, 0] += x * gain * (1 - pan) ; mix[:, 1] += x * gain * (1 + pan)
def hit(at, sound, gain, pan=0.0):
    i = int(at * SR); n = min(len(sound), N - i)
    if n > 0: mix[i:i+n, 0] += sound[:n] * gain * (1 - pan); mix[i:i+n, 1] += sound[:n] * gain * (1 + pan)

# cicadas: opening jungle and the altar, faintly through the Olmec section
for rate, lo, hi, pan, ph in [(38, 4200, 5600, -.5, 0), (53, 5600, 7400, .5, 2)]:
    pulse = (0.5 + 0.5 * np.sin(2*np.pi*rate*t)) ** 4
    swell = 0.6 + 0.4 * np.sin(2*np.pi*0.13*t + ph)
    add(noise(lo, hi) * pulse * swell * (env(0, cuts[1]) + 0.3 * env(cuts[1], cuts[1] + 14)), 0.022, pan)

# copal / bonfire crackle
def click():
    n = int(SR * rng.uniform(.004, .02)); return rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 5))
for a, b, per, g in [(8, cuts[1], 9, .05), (cuts[2], cuts[3], 22, .085)]:
    for _ in range(int((b - a) * per)):
        hit(rng.uniform(a, b), click(), g * rng.uniform(.2, 1), rng.uniform(-.6, .6))
add(noise(60, 500) * (0.7 + 0.3 * np.sin(2*np.pi*.7*t)) * env(cuts[2] + 14, cuts[3]), 0.02)      # fire roar

# wooden drum
def drum(f=82, length=1.6):
    n = int(SR * length); u = np.arange(n) / SR
    body = np.sin(2*np.pi*(f*u + 18*(1 - np.exp(-u*30)) / 30)) * np.exp(-u * 3.6)
    wood = np.sin(2*np.pi*f*2.7*u) * np.exp(-u * 14) * .35
    skin = rng.standard_normal(n) * np.exp(-u * 70) * .15
    return body + wood + skin
hit(6.0, drum(), .42)
for x in np.arange(cuts[1] + .5, cuts[2], 4.8): hit(x, drum(), .14)
for x in np.arange(cuts[2], cuts[3] - 1, 1.6):                  # hypnotic pattern for the Black Mass
    hit(x, drum(), .24); hit(x + .8, drum(120, .7), .09, .25); hit(x + 1.2, drum(120, .7), .07, -.25)

# low pad under everything; cello drone during the Black Mass
def tone(f, harm, vib=0.0):
    ph = 2*np.pi*f*t + vib * np.sin(2*np.pi*5.1*t)
    return sum(np.sin(ph * k) / k ** 1.3 for k in range(1, harm + 1))
add((tone(73.42, 3) + tone(110.0, 2) * .6) * (0.8 + .2*np.sin(2*np.pi*.07*t)) * env(1, 112, 6), .014)
add((tone(73.42, 9, .7) + tone(73.9, 9, .5) + tone(110.0, 7, .9) * .6) * env(cuts[2] + 1, cuts[3] - 1, 6), .014)
add(tone(293.66, 3, .4) * env(cuts[3] + 2, 111, 8), .006)

# whispered prayers + rustling branches
for _ in range(90):
    n = int(SR * rng.uniform(.12, .34)); seg = band(rng.standard_normal(n), 900, 3200) * np.hanning(n)
    hit(rng.uniform(cuts[1] + 1, cuts[2] - 1), seg, .045, rng.uniform(-.8, .8))
for x in np.arange(cuts[1] + 2, cuts[2], 3.1):
    n = int(SR * .7); seg = band(rng.standard_normal(n), 2500, 8000) * np.hanning(n) * np.abs(np.sin(np.arange(n) / SR * 2*np.pi*6))
    hit(x + rng.uniform(-.4, .4), seg, .05, rng.uniform(-.7, .7))

# lapping water, final echoing drum, then silence
lap = np.maximum(0, np.sin(2*np.pi*.42*t)) ** 3 + .6 * np.maximum(0, np.sin(2*np.pi*.29*t + 2)) ** 4
add(noise(200, 1400) * lap * (env(cuts[3], 118, 3) + .35 * env(0, cuts[1])), .022)
last = tm["cues"][-1]["end"] + .7
for k, g in enumerate([.55, .2, .08, .03]): hit(last + k * .55, drum(70, 2.2), g, (-1) ** k * .15 * k)

# ---- effects that follow the pictures ----
def burst(dur, lo, hi):
    n = int(SR * dur); x = band(rng.standard_normal(n), lo, hi); return x / (np.abs(x).max() + 1e-9) * np.hanning(n)
def note(f, dur, decay, partials=((1, 1),)):
    u = np.arange(int(SR * dur)) / SR
    return sum(a * np.sin(2*np.pi*f*r*u) for r, a in partials) * np.exp(-u * decay) * np.minimum(1, u * 200)
BELL = ((1, 1), (2.76, .5), (5.4, .25))
a, b = span["road"]                                   # footsteps and camera shutters
for x in np.arange(a + .2, b, .31): hit(x, burst(.09, 100, 900), .09, rng.uniform(-.5, .5))
for x in np.arange(a + .4, b, .65): hit(x, burst(.035, 2500, 9000), .07, .3); hit(x + .06, burst(.03, 2000, 8000), .05, .3)
a, _ = span["altar"]                                  # match strikes as candles light
for i in range(5): hit(a + .25 + i * .32, burst(.22, 3000, 10000), .045, -.3 + i * .15)
a, _ = span["brujo"]; hit(a + .7, note(55, 2.6, 1.4, ((1, 1), (1.5, .6), (2.02, .4))), .17)
a, b = span["olmec"]                                  # jungle birds
for x in np.arange(a + .6, b, 1.9):
    u = np.arange(int(SR * .32)) / SR
    chirp = np.sin(2*np.pi*(1400*u + 2600*u*u)) * np.hanning(len(u))
    pan = rng.uniform(-.8, .8)
    for k in range(int(rng.integers(2, 4))): hit(x + k * .24, chirp, .035, pan)
a, b = span["herbs"]                                  # stone pestle
for x in np.arange(a, b, .45): hit(x, burst(.3, 400, 2500), .05)
a, _ = span["stars"]
for i, f in enumerate([880, 1108, 1318, 1760, 2217]): hit(a + .15 + i * .24, note(f, 1.6, 3.0), .035, -.4 + i * .2)
a, b = span["church"]                                 # church bells
for i, x in enumerate(np.arange(a + .15, b - .6, .87)): hit(x, note(392 if i % 2 else 294, 3.0, 1.5, BELL), .085, .35 if i % 2 else -.35)
a, b = span["port"]                                   # sea and hand drums
add(noise(150, 1100) * (.4 + .6 * np.maximum(0, np.sin(2*np.pi*.5*t))) * env(a, b, 1), .03)
for i, x in enumerate(np.arange(a + .2, b, .175)):
    hit(x, drum(150 if i % 4 else 105, .3), .13 if i % 4 == 0 else .06, .3 if i % 2 else -.3)
a, _ = span["jars"]; hit(a + 1.4, note(440, 3.0, 1.1, ((1, 1), (1.5, .7), (2, .5), (3, .2))), .06)
for k in ("procession", "cave"):                      # bat wings
    a, b = span[k]
    for x in np.arange(a + .5, b, 1.4):
        for j in range(7): hit(x + j * .06, burst(.04, 300, 2200), .05, -.8 + j * .25)
a, _ = span["procession"]; hit(a + 1.2, note(98, 3.5, 1.0, BELL), .2)
a, _ = span["divine"]; hit(a + .7, burst(.35, 300, 3000), .2); hit(a + .7, note(620, .5, 9), .07)
for i in range(4): hit(a + .9 + i * .28, burst(.08, 1500, 7000), .1, -.5 + i * .33)
a, _ = span["headlines"]
for i in range(3): hit(a + i * .7, burst(.4, 800, 7000), .13); hit(a + i * .7 + .4, drum(58, .9), .34)
a, _ = span["split"]; hit(a, burst(.7, 200, 3000), .16); hit(a + .8, note(65, 2.2, 1.6, ((1, 1), (1.06, .8))), .12, -.6); hit(a + .9, note(523, 2.4, 1.6, ((1, 1), (1.5, .6))), .05, .6)
a, _ = span["dawn"]
hit(a + 2.6, burst(.3, 500, 4000), .12, .4); hit(a + 3.4, burst(.4, 300, 3000), .17, .5)
for k in range(5): hit(a + 1.0 + k * .3, burst(.14, 150, 1200), .07, -.6)
a, b = span["sign"]                                   # a car going by
u = np.arange(int(SR * 2.6)) / SR; near = np.exp(-((u - 1.2) / .55) ** 2)
car = (np.sin(2*np.pi*np.cumsum(92 - 14 * (u > 1.2)) / SR) * .5 + burst(2.6, 80, 900)) * near
hit(a + .25, car, .16)
a, _ = span["veil"]
add(noise(250, 900) * (.6 + .4 * np.sin(2*np.pi*.23*t)) * env(a + 1, 115, 3), .012)
for i, f in enumerate([587, 880, 740, 1175, 880]): hit(a + 1.2 + i * .95, note(f, 3.0, 1.3, ((1, 1), (2.01, .25))), .026, (-1) ** i * .5)

mix *= np.clip((118.5 - t) / 2.5, 0, 1)[:, None]
# duck the bed while the narrator speaks
talk = (np.abs(voice) > .02).astype(float)
win = int(SR * .5); talk = np.minimum(1, np.convolve(talk, np.ones(win) / win, "same") * 3)
mix *= (1 - .45 * talk)[:, None]
vg = 0.85 / np.abs(voice).max()
mix += (voice * vg)[:, None]
peak = np.abs(mix).max()
if peak > .97: mix *= .97 / peak
sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR)
print("peak before limit", round(float(peak), 2))
