"""Builds the two-minute audio track for "It Learned My Voice".

Voices: Kokoro (kokoro-onnx). Sound effects are synthesized here.
Usage: python make_audio.py MODEL.onnx VOICES.bin OUT_DIR
Needs: kokoro-onnx soundfile numpy scipy, plus ffmpeg on PATH.
"""
import subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro

SR, LENGTH = 48000, 120.0
model, voices, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
tts = Kokoro(model, voices)
rng = np.random.default_rng(17)
MASON, CLAIRE = "am_michael", "af_heart"

def say(text, voice, speed=1.0):
    a, sr = tts.create(text, voice=voice, speed=speed, lang="en-us")
    a = signal.resample_poly(a, SR, sr)
    loud = np.flatnonzero(np.abs(a) > 0.012)          # trim silence
    a = a[max(loud[0] - 480, 0): loud[-1] + 2400]
    return a * (0.6 / np.max(np.abs(a)))

# ---------------- processing ----------------
def t_(d): return np.arange(int(d * SR)) / SR
def filt(a, kind, f, order=4):
    return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output="sos"), a)
def reverb(a, wet=0.3, tail=0.9):
    ir = rng.standard_normal(int(tail * SR)) * np.exp(-t_(tail) * 6 / tail)
    ir = filt(ir, "lowpass", 3500); ir /= np.sqrt(np.sum(ir ** 2))
    w = signal.fftconvolve(a, ir)
    d = np.zeros_like(w); d[:len(a)] = a
    return d * (1 - wet) + w * wet
def outside(a):                                        # muffled, through a wall
    return reverb(filt(filt(a, "highpass", 160), "lowpass", 2600), 0.35) * 0.85
def radio(a):
    a = np.tanh(filt(a, "bandpass", [380, 2900]) * 4) * 0.32
    a = a + filt(rng.standard_normal(len(a)), "bandpass", [800, 3500]) * 0.012
    sq = filt(rng.standard_normal(int(0.06 * SR)), "bandpass", [900, 3000]) * 0.12
    return np.concatenate([sq, a, sq])
def pitch(a, semitones):                               # also changes length
    n = int(len(a) / 2 ** (semitones / 12))
    return signal.resample(a, n)
def scream(a):                                         # push a spoken line into panic
    a = pitch(a, 2.5)
    a = np.tanh(a * 5) * 0.55
    return reverb(filt(a, "highpass", 250), 0.3, 1.3)
def creature(a):
    low = pitch(a, -8); lower = pitch(a, -13)
    n = max(len(low), len(lower)); m = np.zeros(n)
    m[:len(low)] += low; m[:len(lower)] += 0.7 * lower
    m *= 1 + 0.45 * np.sin(2 * np.pi * 31 * t_(n / SR))[:n]   # throat rattle
    return reverb(np.tanh(m * 2) * 0.55, 0.35, 1.5)

# ---------------- sound effects ----------------
def env(d, decay): return np.exp(-t_(d) * decay)
def noise(d): return rng.standard_normal(int(d * SR))
def click(f=2200):
    d = 0.018
    return (np.sin(2 * np.pi * f * t_(d)) + 0.5 * noise(d)) * env(d, 260) * 0.5
def wet_clicks(d=1.0, rate=14, level=1.0):
    a = np.zeros(int(d * SR))
    at = 0.0
    while at < d - 0.05:
        c = click(rng.uniform(900, 2600))
        pop = np.sin(2 * np.pi * rng.uniform(180, 320) * t_(0.03)) * env(0.03, 140) * 0.5
        i = int(at * SR)
        a[i:i + len(c)] += c; a[i:i + len(pop)] += pop
        at += rng.uniform(0.5, 1.5) / rate
    return reverb(a * level * 0.6, 0.2, 0.4)
def clang():
    d = 1.4; a = np.zeros(int(d * SR))
    for start, gain in ((0.0, 1.0), (0.17, 0.5), (0.29, 0.28)):
        ring = sum(np.sin(2 * np.pi * f * t_(d)) * env(d, k) * g for f, k, g in
                   ((523, 5, .5), (1187, 7, .4), (2011, 9, .3), (3347, 14, .2)))
        ring[:int(0.02 * SR)] += noise(0.02) * 0.8
        i = int(start * SR); a[i:] += ring[:len(a) - i] * gain
    return a * 0.4
def bolt():
    d = 0.55
    scrape = filt(noise(d), "bandpass", [1200, 4200]) * (0.6 + 0.4 * np.sin(2 * np.pi * 47 * t_(d)))
    k = (click(1400) + click(700)) * 1.1
    return np.concatenate([scrape * 0.14 * np.hanning(len(scrape)), np.zeros(4800), k])
def creak(d=1.4):
    f = 90 + 60 * np.sin(2 * np.pi * 1.1 * t_(d))
    saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    a = filt(saw, "bandpass", [600, 2200]) * np.hanning(len(saw)) * 0.3
    for at in (0.1, d - 0.25):
        i = int(at * SR); c = click(800); a[i:i + len(c)] += c
    return a
def scratch():
    a = np.zeros(int(2.0 * SR))
    for at, d in ((0.0, .45), (.65, .35), (1.15, .7)):
        s = filt(noise(d), "bandpass", [1800, 6000]) * np.hanning(int(d * SR))
        s *= np.abs(np.sin(2 * np.pi * 23 * t_(d)))
        i = int(at * SR); a[i:i + len(s)] += s * 0.22
    return a
def thud():
    d = 0.35
    return (np.sin(2 * np.pi * 75 * t_(d)) + 0.3 * filt(noise(d), "lowpass", 400)) * env(d, 16) * 0.6
def static(d):
    s = filt(noise(d), "bandpass", [500, 4500]) * 0.07
    s *= 0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 7.3 * t_(d)))
    f = int(0.05 * SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    return s
def step():
    d = 0.16
    return filt(noise(d), "bandpass", [300, 2500]) * env(d, 28) * 0.16
def shriek(d=1.25):                                    # Claire's scream, synthesized
    t = t_(d)
    f = np.interp(t, [0, .12, .8, d], [620, 1150, 1050, 760]) * (1 + .035 * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 9)) + 0.5 * noise(d)
    a = sum(filt(src, "bandpass", [lo, hi], 2) * g for lo, hi, g in
            ((800, 1400, 1.0), (1900, 2700, .8), (3000, 3900, .4)))
    a = np.tanh(a * 1.6) * np.interp(t, [0, .05, d - .1, d], [0, 1, .8, 0])
    return reverb(a * 0.45, 0.35, 1.6)

# ---------------- timeline ----------------
voice = np.zeros(int(LENGTH * SR)); fx = np.zeros_like(voice); log = []
def put(track, a, at, gain=1.0):
    i = int(at * SR); n = min(len(a), len(track) - i)
    if n > 0: track[i:i + n] += a[:n] * gain
    return at + len(a) / SR
def line(at, a, label):
    end = put(voice, a, at); log.append((at, end, label)); return end

field = say("Field recording. October seventeenth. Eleven forty three P.M.", MASON, 0.98)
hello = say("Hello?", MASON, 0.9)
banana = say("Okay, little guy. Say banana.", MASON, 0.98)
jesus = say("Jesus Christ.", MASON, 0.9)

# 1 — the recording
t = line(2.0, field, "Mason: field recording")
t = line(t + 0.6, outside(field), "Outside: field recording")
t = line(12.6, hello, "Mason: hello")
line(t + 0.5, outside(hello), "Outside: hello")
# 2 — the discovery
t = line(15.3, say("Claire, are you messing with me?", MASON, 1.05), "Mason")
t = line(t + 0.25, radio(say("I'm at base camp. Why?", CLAIRE)), "Claire radio")
t = line(t + 0.45, say("Something out here is copying everything I say.", MASON, 1.05), "Mason")
t = line(t + 0.25, radio(say("Probably a bird. Some species mimic human speech.", CLAIRE, 1.08)), "Claire radio")
t = line(t + 0.45, banana, "Mason: banana")
line(t + 0.8, outside(banana), "Outside: banana")
# 3 — it's getting closer
put(fx, clang(), 31.4)
put(fx, outside(clang()), 34.4, 1.2)                    # three seconds later
for i, at in enumerate((36.0, 36.7, 37.4)): put(fx, step(), at, 0.8)
put(fx, bolt(), 38.3)
put(fx, outside(bolt()), 40.2, 1.3)
put(fx, creak(), 42.0)
t = line(43.6, jesus, "Mason: Jesus")
line(t + 0.8, outside(jesus), "Outside: Jesus")
# 4 — the scream
yell = scream(say("Get it off me! Claire! Please!", MASON, 1.05))
line(47.2, filt(yell, "lowpass", 4200), "Outside: scream")
t = line(51.0, radio(say("Mason? What's happening?", CLAIRE, 1.12)), "Claire radio")
t = line(t + 0.3, say("That wasn't me.", MASON), "Mason")
t = line(t + 0.3, radio(say("What?", CLAIRE)), "Claire radio")
t = line(t + 0.3, say("I haven't made that sound.", MASON, 0.95), "Mason")
t = line(t + 0.45, filt(yell, "lowpass", 3800) * 0.8, "Outside: scream again")
line(max(t - 0.3, 61.0), outside(say("Please.", MASON, 0.8)), "Outside: please")
# 5 — the realization
tail = scream(say("Claire! Please!", MASON, 1.05))
put(fx, click(500), 63.3)                               # playback button
t = put(voice, filt(tail, "bandpass", [250, 3500]), 63.8, 0.8)
put(fx, wet_clicks(0.9, 16, 1.0), 63.8 + len(tail) / SR - 1.0)
put(voice, filt(tail, "bandpass", [200, 4200]), 66.4, 0.75)
put(fx, wet_clicks(0.6, 10, 0.45), 66.4 + len(tail) / SR - 1.0)
put(voice, outside(say("Claire! Please!", MASON, 0.95)), 69.0)
t = line(71.3, say("Claire. It's practicing.", MASON, 0.88), "Mason")
t = line(t + 0.3, radio(say("Practicing what?", CLAIRE)), "Claire radio")
t = line(t + 0.6, say("How to make you come here.", MASON, 0.85), "Mason")
line(t + 0.7, radio(say("Mason, I'm already halfway there.", CLAIRE, 0.95)), "Claire radio")
# 6 — the trap
for at in np.arange(79.3, 85.4, 0.52): put(fx, step(), at + rng.uniform(-.04, .04))
t = line(79.5, radio(say("Stop! Go back to camp!", MASON, 1.1)), "Mason radio")
t = line(t + 0.3, say("I heard you screaming ten minutes ago. I thought you were hurt!", CLAIRE, 1.12), "Claire")
lure = say("Claire? Over here.", MASON, 0.9)
t = line(t + 0.8, reverb(lure, 0.2), "Lure: over here")
put(fx, creak(1.6), t + 0.5, 0.8)
put(fx, wet_clicks(1.2, 8, 0.7), t + 0.8)
t = line(t + 2.2, reverb(say("Over here.", MASON, 0.78), 0.25), "Lure: over here")
put(fx, shriek(), max(t + 0.25, 92.3))
# 7 — the silence
for at in (95.1, 95.55, 96.0): put(fx, thud(), at)
t = line(96.3, say("Claire!", MASON, 0.95) * 1.3, "Mason")
put(fx, static(2.0), t + 0.1)
t = line(t + 1.3, say("Claire, please answer me!", MASON, 1.0), "Mason")
put(fx, static(1.0), t + 0.2)                           # then dead silence
put(fx, scratch(), 101.6)
mimic = say("Mason? It's me.", CLAIRE, 0.85)
line(104.0, outside(mimic), "Mimic Claire")
line(106.5, say("Prove it.", MASON, 0.85), "Mason")
# 8 — the final twist
t = line(108.2, outside(say("Ask me something only Claire would know.", CLAIRE, 0.95)), "Mimic Claire")
t = line(t + 0.2, say("What's my daughter's name?", MASON, 0.95), "Mason")
t = line(t + 0.8, outside(say("Emily.", CLAIRE, 0.78)) * 1.15, "Mimic Claire: Emily")
t = line(t + 0.3, say("How do you know that?", MASON, 0.92), "Mason")
t = line(t + 0.4, creature(say("She knew.", CLAIRE, 0.75)), "Creature")
put(fx, wet_clicks(1.1, 18, 1.1), min(t - 0.6, 118.6))

# ---------------- ambience ----------------
n = len(voice); tt = np.arange(n) / SR
chirp = np.sin(2 * np.pi * 4400 * tt) * (np.sin(2 * np.pi * 31 * tt) > .2) * ((tt * 1.7) % 1 < .28)
crickets = filt(chirp, "bandpass", [3500, 5500]) * 0.022
wind = filt(noise(LENGTH), "lowpass", 350) * 0.03
hum = (np.sin(2 * np.pi * 60 * tt) + .4 * np.sin(2 * np.pi * 180 * tt)) * 0.006
def curve(points): x, y = zip(*points); return np.interp(tt, x, y)
forest = curve([(0, 0), (1, 1), (10.6, 1), (11.0, 0), (63, 0), (64, 0), (79, 0),
                (79.3, .8), (86, .8), (87, 0), (120, 0)])      # silent once it speaks
room = curve([(0, 1), (100.6, 1), (101.2, .35), (119, .35), (119.2, 0), (120, 0)])
amb = crickets * forest + wind * np.maximum(forest, .3) * room + hum * room
for at in (0.6, 7.0):
    for k, d in enumerate((.35, .6)):
        hoot = np.sin(2 * np.pi * 340 * t_(d)) * np.hanning(int(d * SR)) * 0.05
        put(amb, reverb(hoot, .4), at + k * 0.45)

def export(name, a):
    a = a[:n].copy()
    a[int(119.7 * SR):] = 0                              # cut to black
    a *= 0.89 / max(np.max(np.abs(a)), 1e-9)
    wav = out / f"{name}.wav"; sf.write(wav, a, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", "volume=7dB,alimiter=limit=0.84:level=false", "-ar", "48000", "-b:a", "192k",
                    str(out / f"{name}.mp3")], check=True)
    wav.unlink()

export("full_mix", voice + fx + amb)
export("voices_only", voice)
log.sort()
for (a, b, s), nxt in zip(log, log[1:] + [(LENGTH, 0, "")]):
    print(f"{a:7.2f} {b:7.2f}  {s}" + ("   <-- overlaps next" if b - nxt[0] > 0.6 else ""))
