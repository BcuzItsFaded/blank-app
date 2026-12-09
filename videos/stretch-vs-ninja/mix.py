# narration + original procedural SFX (portal hum, thunder, impacts) + a low pulse bed, muxed onto the picture
import json, sys, subprocess, numpy as np, soundfile as sf
secs = float(sys.argv[1]); v, sr = sf.read("narration.wav"); n = int(secs * sr)
out = np.zeros(n); out[:min(n, len(v))] += v[:n]
w = {x["word"].lower().strip(".,?!'"): x["start"] for x in reversed(json.load(open("words.json"))["words"])}
rng = np.random.default_rng(1); t = np.arange(n) / sr
def add(at, sig):
    s = int(at * sr); seg = out[s:s + len(sig)]; seg += sig[:len(seg)]
def thunder(dur=1.8, g=0.35):
    m = int(dur * sr); x = rng.normal(0, 1, m); y = np.zeros(m); a = 0
    for i in range(m): a = a * 0.985 + x[i] * 0.015; y[i] = a
    e = np.exp(-np.arange(m) / sr * 2.2) * np.minimum(1, np.arange(m) / (0.01 * sr))
    return y / np.abs(y).max() * e * g
def hit(g=0.25):
    m = int(0.25 * sr); k = np.arange(m) / sr
    return (np.sin(2 * np.pi * (90 - 120 * k) * k) * 0.7 + rng.normal(0, 0.4, m)) * np.exp(-k * 18) * g
def whoosh(dur=1.2, g=0.08):
    m = int(dur * sr); k = np.arange(m) / sr
    return rng.normal(0, 1, m) * np.sin(np.pi * k / dur) * g
# portal hum while it is open
add(0.1, thunder())
add(119.6, whoosh(2.0, 0.08))
# battle pulse: original low drum on every beat at 96 bpm, starting after the opening line
for at in [21.2,21.6,22.1,22.5,23.0,23.4,23.9,24.3, 29.6, 36.3, 66.3, 86.2, 104.0,104.4,104.8,105.2,105.6,106.0,106.4,106.8, 129.8, 131.4]: add(at, hit(0.24))
for at in [31.0, 48.1, 68.5, 69.0, 82.0, 88.1, 130.0]: add(at, thunder(1.6, 0.35))
for at in [12.8, 16.5, 26.5, 34.0, 44.7, 46.8, 61.7, 64.6, 75.6, 83.9, 96.2, 114.5, 121.6, 126.7]: add(at, whoosh(0.6, 0.06))
for at in np.arange(52.3, 56.0, 0.62): add(at, hit(0.3)); add(at + 0.18, hit(0.2))
beat = 60 / 96
for b in np.arange(2.8, secs, beat):
    if 134.6 < b < 140.9 or 51.5 < b < 56.1: continue   # sudden silence after the final barrage
    add(b, hit(0.08 if int((b - 2.8) / beat) % 4 else 0.13))
out *= 0.97 / max(0.97, np.abs(out).max())
sf.write("out/audio.wav", out, sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/picture.mp4", "-i", "out/audio.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "out/stretch-vs-ninja.mp4"], check=True)
