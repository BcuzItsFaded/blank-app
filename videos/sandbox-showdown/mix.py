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
hum = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.5 * t)) * 0.03 * (t > 0.2) * (t < w["terrarian"])
out += hum
add(0.1, thunder()); add(w["monsters"] + 0.3, hit(0.2)); add(w["dimensions"] - 0.2, whoosh())
add(w["defeated"], whoosh(1.2, 0.1)); add(w["defeated"] + 1.2, hit(0.3))
add(w["steve"] + 0.1, hit(0.35)); add(w["death"] - 0.1, thunder(2.2, 0.4)); add(w["enchanted"], whoosh(0.8, 0.06))
# battle pulse: original low drum on every beat at 96 bpm, starting after the opening line
beat = 60 / 96
for b in np.arange(2.8, secs, beat):
    add(b, hit(0.08 if int((b - 2.8) / beat) % 4 else 0.13))
out *= 0.97 / max(0.97, np.abs(out).max())
sf.write("out/audio.wav", out, sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/picture.mp4", "-i", "out/audio.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "out/sample.mp4"], check=True)
