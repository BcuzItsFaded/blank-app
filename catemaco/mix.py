"""Synthesize ambience/music and mix it under the narration.  usage: python3 mix.py DIR  (reads narration.wav, timing.json)"""
import json, sys
import numpy as np, soundfile as sf

d = sys.argv[1]; SR = 24000; DUR = 120; N = SR * DUR
rng = np.random.default_rng(7)
tm = json.load(open(f"{d}/timing.json")); cuts = tm["cuts"]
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
