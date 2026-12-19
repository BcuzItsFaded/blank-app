"""Synthesize a sound-effects track from a cue sheet (no external services).
Usage: python3 sfx.py cues.json out.wav
cues.json: {"duration": 22, "ambience": true,
            "cues": [{"type": "charge", "at": 5.2, "end": 9.3}, {"type": "boom", "at": 10.2}, ...]}
Cue types: charge (rising hum, needs end), pulse, whoosh, boom, drone (needs end), step, shimmer, flutter (needs end)
"""
import json, sys, wave
import numpy as np

cfg = json.load(open(sys.argv[1])); outp = sys.argv[2]
SR = 44100; D = float(cfg["duration"]); N = int(SR * D)
t = np.arange(N) / SR; rng = np.random.default_rng(7); out = np.zeros(N)

def noise(n): return rng.standard_normal(n)
def lowpass(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def env(t0, t1, att=0.05, rel=0.3): return np.clip((t - t0) / att, 0, 1) * np.clip((t1 - t) / rel, 0, 1)
def put(sig, at):
    i = int(at * SR); j = min(N, i + len(sig))
    if i < N: out[i:j] += sig[:j - i]

if cfg.get("ambience", True):
    out += lowpass(noise(N), 0.004) * 3 * (0.7 + 0.3 * np.sin(2 * np.pi * t / 5.5))   # hall wind
    for at in rng.uniform(0, D, int(12 * D)):                                          # fire crackle
        n = int(SR * rng.uniform(0.003, 0.012)); put(noise(n) * rng.uniform(0.03, 0.15), at)
    out += lowpass(noise(N), 0.02) * 0.36

for c in cfg["cues"]:
    k, at = c["type"], c["at"]; end = c.get("end", at + 1); g = c.get("gain", 1.0)
    if k == "charge":
        f = 70 + 160 * np.clip((t - at) / (end - at), 0, 1) ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
        out += (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3.01 * ph)) * env(at, end, .8, .05) * .35 * g
    elif k == "drone":
        ph = 2 * np.pi * 98 * t
        out += (np.sin(ph) + .6 * np.sin(1.5 * ph) + .3 * np.sin(2.02 * ph)) * env(at, end, .5, 1.2) * .22 * g
    elif k == "flutter":
        out += lowpass(noise(N), 0.05) * env(at, end, .3, .3) * .25 * g
    else:
        n = {"pulse": .5, "whoosh": .95, "boom": 2.5, "step": .35, "shimmer": 1.2}[k]; n = int(SR * n); s = np.arange(n) / SR
        sig = {
            "pulse": lambda: np.sin(2 * np.pi * 400 * s) * np.exp(-s * 8) * .4,
            "whoosh": lambda: lowpass(noise(n), .15) * np.sin(np.linspace(0, np.pi, n)) ** 2 * 2.2,
            "boom": lambda: np.sin(2 * np.pi * (55 * s - 12 * s ** 2)) * np.exp(-s * 2.2) * 1.4 + lowpass(noise(n), .08) * np.exp(-s * 3) * 3,
            "step": lambda: (np.sin(2 * np.pi * 90 * s) * 1.2 + lowpass(noise(n), .3) * 1.5) * np.exp(-s * 18),
            "shimmer": lambda: np.sin(2 * np.pi * 880 * s) * np.sin(np.linspace(0, np.pi, n)) * .12,
        }[k]()
        put(sig * g, at)

out *= np.clip((D - t) / 1.4, 0, 1)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.9
with wave.open(outp, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", outp)
