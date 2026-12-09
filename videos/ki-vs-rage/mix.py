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
add(107.5, whoosh(3.0, 0.1))
# battle pulse: original low drum on every beat at 96 bpm, starting after the opening line
for at in [16.7, 28.4,28.8,29.2,29.6,30.0,30.4, 34.5,35.0,35.4,35.9, 69.7,70.3,70.9, 72.9, 76.2, 88.3, 88.8, 89.3]: add(at, hit(0.24))
for at in [18.5, 18.9, 41.3, 52.4, 53.2, 55.3, 78.5, 92.5, 116.5]: add(at, thunder(1.6, 0.35))
for at in [14.4, 21.9, 25.0, 26.0, 36.3, 39.1, 63.7, 66.2, 67.5, 68.1, 74.8, 101.9, 104.8, 107.5]: add(at, whoosh(0.6, 0.06))
beat = 60 / 96
for b in np.arange(2.8, secs, beat):
    if 118.0 < b < 121.2: continue   # sudden silence after the final barrage
    add(b, hit(0.08 if int((b - 2.8) / beat) % 4 else 0.13))
out *= 0.97 / max(0.97, np.abs(out).max())
sf.write("out/audio.wav", out, sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/picture.mp4", "-i", "out/audio.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "out/ki-vs-rage.mp4"], check=True)
