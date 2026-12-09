# narration + original procedural SFX (impacts, rumbles, whooshes) + a low pulse bed, muxed onto the picture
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
# original procedural SFX on the big moments
for at in [9.91, 22.89, 24.18, 24.43, 24.79, 40.89, 57.99, 69.54, 84.22, 105.34, 116.29, 130.04]: add(at, hit(0.26))
for i in range(10): add(30.6 + i * 0.32, hit(0.14))          # circling punches
for i in range(8): add(96.9 + i * 0.4, hit(0.14))            # overdrive barrage
for at in [9.91, 47.51, 65.51, 112.75, 125.64, 133.86]: add(at, thunder(1.8, 0.38))
for at in [16.5, 18.2, 21.77, 29.82, 42.36, 43.56, 54.54, 56.65, 62.51, 64.56, 81.45, 83.86, 92.9, 96.72, 102.3, 109.59, 110.6, 124.8, 128.43]: add(at, whoosh(0.6, 0.07))
beat = 60 / 96
for b in np.arange(2.8, secs, beat):
    if 133.8 < b < 139.4 or b > 160.0: continue   # silence while he lies motionless; quiet end card
    add(b, hit(0.08 if int((b - 2.8) / beat) % 4 else 0.13))
out *= 0.97 / max(0.97, np.abs(out).max())
sf.write("out/audio.wav", out, sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/picture.mp4", "-i", "out/audio.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "out/metal-clash.mp4"], check=True)
