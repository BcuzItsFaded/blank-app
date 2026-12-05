"""Sodder film: Kokoro takes placed on each plate + winter sound design, muxed onto the render."""
import json, subprocess, numpy as np, soundfile as sf
from scipy import signal
SR, FPS = 44100, 30
NARR_S = json.load(open("sodnarr/durations.json"))
LENS = [max(300 if i == 0 else 190, round((s + 2.6) * FPS)) for i, s in enumerate(NARR_S)]
STARTS = [sum(LENS[:i]) for i in range(len(LENS))]
N = sum(LENS) + 60; total = int(N / FPS * SR) + SR // 2
rng = np.random.default_rng(7)
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "band", fs=SR, output="sos"), x)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i] * g
sec = lambda f: f / FPS
# narration
voice = np.zeros(total); vm = np.zeros(total)
for i in range(len(LENS)):
    x, sr = sf.read(f"sodnarr/s{i:02d}.wav"); x = signal.resample_poly(x, SR, sr)
    at = sec(STARTS[i]) + 0.45; put(voice, x, at); vm[int(at * SR): int(at * SR) + len(x)] = 1
    print(f"scene {i:2d} voice {at:6.2f}-{at + len(x) / SR:6.2f}  plate ends {sec(STARTS[i] + LENS[i]):6.2f}")
duck = 1 - 0.45 * np.clip(lp(vm, 3, 1), 0, 1)
# wind: filtered noise with slow gusts
n = rng.standard_normal(total); gust = 0.55 + 0.45 * np.sin(np.arange(total) / SR * 0.21 * 2 * np.pi) * np.sin(np.arange(total) / SR * 0.067 * 2 * np.pi + 1)
wind = bp(n, 250, 1100) * gust * 0.05
# a music box, an original slow tune in D minor, two notes a bar
def note(f, d=2.2, g=0.12):
    m = int(d * SR); t = np.arange(m) / SR
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t)) * env(m, 0.003, 0.7) * g
D = {"D4": 293.7, "E4": 329.6, "F4": 349.2, "G4": 392.0, "A4": 440.0, "Bb4": 466.2, "C5": 523.3, "D5": 587.3, "A3": 220.0, "F3": 174.6, "G3": 196.0, "Bb3": 233.1}
tune = ["A4", "D5", "C5", "A4", "Bb4", "A4", "G4", "F4", "E4", "F4", "G4", "A4", "F4", "E4", "D4", "D4"]
bass = ["D4", "D4", "Bb3", "Bb3", "G3", "G3", "A3", "A3"]
music = np.zeros(total); beat = 1.35
t0 = 0.6; k = 0
while t0 < total / SR - 3:
    put(music, note(D[tune[k % 16]]), t0); 
    if k % 2 == 0: put(music, note(D[bass[(k // 2) % 8]] / 2, 3.0, 0.08), t0)
    t0 += beat; k += 1
music = lp(music, 3500) 
# fire crackle
fire = np.zeros(total)
def crackle(s0, s1, g):
    m = int((s1 - s0) * SR); rumble = lp(rng.standard_normal(m), 300) * 0.25
    pops = np.zeros(m); idx = rng.integers(0, m, int((s1 - s0) * 35))
    for i in idx:
        L = int(SR * 0.01); seg = hp(rng.standard_normal(L), 1500) * env(L, 0.0005, 0.003) * rng.uniform(0.3, 1)
        pops[i:i + L] += seg[: len(pops[i:i + L])]
    x = (rumble + pops) * g; fade = np.minimum(1, np.minimum(np.arange(m), m - np.arange(m)) / (0.8 * SR)); put(fire, x * fade, s0)
for sc, g in [(0, 0.5), (5, 0.55), (6, 0.5), (17, 0.25)]: crackle(sec(STARTS[sc]) + 1.5, sec(STARTS[sc] + LENS[sc]), g)
# the telephone: a 1940s bell, ringing when the plate flashes (frames f//8 % 6 < 2)
fx = np.zeros(total); s3 = STARTS[3]
for f in range(s3, s3 + LENS[3], 48):
    m = int(16 / FPS * SR); t = np.arange(m) / SR
    ring = (np.sin(2 * np.pi * 1000 * t) + 0.6 * np.sin(2 * np.pi * 1210 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * t))) * 0.06
    put(fx, ring * np.minimum(1, (m - np.arange(m)) / 800), sec(f))
# the thing on the roof: a thud and a skitter, as the strike lands (late in the plate's painting)
st = sec(STARTS[4] + int(LENS[4] * 0.66))
m = int(0.8 * SR); t = np.arange(m) / SR; put(fx, (np.sin(2 * np.pi * (60 + 40 * np.exp(-t * 20)) * t) * env(m, 0.002, 0.18) + 0.4 * lp(rng.standard_normal(m), 900) * env(m, 0.001, 0.05)) * 0.5, st)
# the final card: a low bell
m = int(5 * SR); t = np.arange(m) / SR; bell = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(146.8, 1), (293.7 * 1.19, 0.4), (440.5, 0.3), (587, 0.15)]) * env(m, 0.005, 1.6) * 0.18
put(fx, bell, sec(STARTS[18]) + 0.1)
mixL = voice * 1.0 + duck * (music * 0.85 + wind + fire * 0.55) + fx
x = np.stack([mixL, mixL], 1)
rms = np.sqrt(np.mean(x[vm > 0] ** 2)); x *= 0.16 / rms; x = np.tanh(x * 1.1) / 1.1
fade = np.ones(len(x)); fade[-SR:] = np.linspace(1, 0, SR); x *= fade[:, None]
sf.write("sodder/out/sodder-mix.wav", x.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "sodder/out/sodder.mp4", "-i", "sodder/out/sodder-mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "sodder/out/sodder-sound.mp4"], check=True)
print(subprocess.run(["ffmpeg", "-i", "sodder/out/sodder-sound.mp4", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[-1][:200])
