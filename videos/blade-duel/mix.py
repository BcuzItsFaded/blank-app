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
add(104.4, whoosh(2.0, 0.06))
# battle pulse: original low drum on every beat at 96 bpm, starting after the opening line
for at in [25.6, 37.2, 37.5, 59.3, 59.8, 60.2, 60.8, 61.2, 63.3, 64.5, 111, 111.6, 112.2, 112.8, 113.4, 114, 119.3]: add(at, hit(0.24))
for at in [31.9, 32.4, 32.9, 66.5, 73.4, 83.7, 86.6, 87.4, 88.2, 90.7]: add(at, thunder(1.6, 0.35))
for at in [16.0, 19.9, 23.1, 55.7, 76.4, 80.9, 100.1, 105.8, 107.3, 120.5]: add(at, whoosh(0.6, 0.06))
beat = 60 / 96
for b in np.arange(2.8, secs, beat):
    if 124.0 < b < 129.5: continue   # sudden silence after the final barrage
    add(b, hit(0.08 if int((b - 2.8) / beat) % 4 else 0.13))
out *= 0.97 / max(0.97, np.abs(out).max())
sf.write("out/audio.wav", out, sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/picture.mp4", "-i", "out/audio.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "out/blade-duel.mp4"], check=True)
