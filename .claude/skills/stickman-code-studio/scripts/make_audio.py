#!/usr/bin/env python3
"""Build narration (espeak-ng) + synthesized music/SFX for a Stickman Code Studio project.
usage: python3 make_audio.py <projectDir>        (reads project.json, writes build/audio.wav + build/vo.json)
Needs: numpy, espeak-ng (apt-get install -y espeak-ng).  Without lines[] it renders music+SFX only."""
import numpy as np, subprocess, wave, json, os, sys, shutil
P = os.path.abspath(sys.argv[1]); cfg = json.load(open(os.path.join(P, "project.json")))
OUT = os.path.join(P, "build"); os.makedirs(OUT, exist_ok=True)
SR = 44100; T = float(cfg.get("duration", 60)); N = int(SR * T); rng = np.random.default_rng(7)
V = cfg.get("voice", {}); vo = []; voice = np.zeros(N, np.float32)
def tts(text, path, speed):
    subprocess.run(["espeak-ng", "-v", V.get("voice", "en-us+m3"), "-s", str(speed), "-p", str(V.get("pitch", 28)), "-g", "3", "-w", path, text], check=True)
    w = wave.open(path); n = w.getnframes(); sr = w.getframerate(); x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768; w.close()
    return np.interp(np.arange(0, len(x) * SR / sr), np.arange(len(x)) * SR / sr, x)
if cfg.get("lines") and shutil.which("espeak-ng"):
    for k, ln in enumerate(cfg["lines"]):
        sp = V.get("baseSpeed", 150)
        while True:
            x = tts(ln["text"], os.path.join(OUT, f"vo{k}.wav"), sp)
            if len(x) / SR <= ln.get("maxDur", 9.1) or sp >= V.get("maxSpeed", 198): break
            sp += 6
        s = int(ln["start"] * SR); voice[s:s + len(x)] += x[:N - s]
        vo.append({"start": ln["start"], "dur": len(x) / SR, "text": ln["text"], "speed": sp}); print(f"line {k+1}: {len(x)/SR:.2f}s @ {sp}wpm")
elif cfg.get("lines"): print("espeak-ng missing -> no narration (captions only). apt-get install -y espeak-ng")
json.dump(vo, open(os.path.join(OUT, "vo.json"), "w")); voice *= 0.85 / max(1e-6, np.abs(voice).max())
t = np.arange(N) / SR
def add(sig, start, buf, g=1.0):
    s = int(start * SR); e = min(N, s + len(buf))
    if 0 <= s < N: sig[s:e] += buf[:e - s] * g
def fnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)
tt = lambda d: np.arange(int(d * SR)) / SR
def whoosh(d=1.2): x = tt(d); env = (x / d) ** 1.5 * np.exp(-2 * (x / d) ** 3) * 3; return fnoise(len(x), 300, 5000) * env * .6 + np.sin(2 * np.pi * (250 + 1800 * (x / d) ** 2) * x) * env * .12
def boom(d=1.6): x = tt(d); return np.sin(2 * np.pi * (38 + 60 * np.exp(-6 * x)) * x) * np.exp(-3 * x) + fnoise(len(x), 40, 900) * np.exp(-5 * x) * .8
def pop(d=.4): x = tt(d); return fnoise(len(x), 1500, 9000) * np.exp(-28 * x) * .9 + np.sin(2 * np.pi * 180 * x) * np.exp(-20 * x) * .5
def crackle(d=2.5, dens=60):
    b = np.zeros(int(d * SR))
    for _ in range(int(d * dens)):
        p = rng.random() ** 1.6; i = int(p * (len(b) - 900)); L = 600; b[i:i + L] += fnoise(L, 2500, 12000) * np.exp(-np.arange(L) / 90) * rng.uniform(.2, .7) * (1 - p * .7)
    return b
def chime(f=1046.5, d=1.3): x = tt(d); return (np.sin(2 * np.pi * f * x) + .3 * np.sin(4 * np.pi * f * x) + .1 * np.sin(6 * np.pi * f * x)) * np.exp(-3.5 * x) * .5
def tick(): x = tt(.08); return np.sin(2 * np.pi * 1500 * x) * np.exp(-70 * x) * .6
def stinger(): x = tt(.7); f = 700 * np.exp(-1.6 * x); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sign(np.sin(ph)) * .25 * np.exp(-4 * x) + np.sin(ph * .5) * .4 * np.exp(-3 * x)
def whistle(d=4): x = tt(d); ph = 2 * np.pi * np.cumsum(500 + 1900 * (x / d)) / SR; return np.sin(ph) * .18 * np.exp(-.5 * x) * (1 - (x / d) ** 4)
def sparkle(d=2.5):
    b = np.zeros(int(d * SR))
    for _ in range(int(d * 14)): i = int(rng.random() * (len(b) - 4000)); x = tt(.09); b[i:i + len(x)] += np.sin(2 * np.pi * rng.uniform(2500, 6000) * x) * np.exp(-40 * x) * .25
    return b
def boing(): x = tt(.5); f = 300 + 250 * np.sin(2 * np.pi * 9 * x) * np.exp(-6 * x); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-6 * x) * .5
def thud(): x = tt(.35); return np.sin(2 * np.pi * (90 * np.exp(-8 * x) + 40) * x) * np.exp(-9 * x)
def swish(): return whoosh(.45) * .8
def click(): x = tt(.05); return fnoise(len(x), 2000, 8000) * np.exp(-90 * x)
def ding(): return chime(1568, .8)
def laugh_pop(): return pop() * .6 + chime(880, .5) * .4
SFX = dict(whoosh=whoosh, boom=boom, pop=pop, crackle=crackle, chime=chime, tick=tick, stinger=stinger, whistle=whistle, sparkle=sparkle, boing=boing, thud=thud, swish=swish, click=click, ding=ding, laugh_pop=laugh_pop)
sfx = np.zeros(N, np.float32)
for e in cfg.get("sfx", []):
    fn = SFX[e["type"]]; kw = {k: v for k, v in e.items() if k not in ("t", "type", "gain")}; add(sfx, e["t"], fn(**kw), e.get("gain", .7))
M = cfg.get("music", {}); chords = M.get("chords", [[110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [130.8, 196, 261.6, 329.6], [98, 146.8, 196, 246.9]]); cl = M.get("chordLen", 7.5)
pad = np.zeros(N, np.float32)
for ci in range(int(T / cl) + 1):
    cs, ce = ci * cl, (ci + 1) * cl; env = np.clip((t - cs + 1.2) / 1.8, 0, 1) * np.clip((ce + 1.2 - t) / 1.8, 0, 1)
    for f in chords[ci % len(chords)]: pad += (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 2.003 * f * t) + .15 * np.sin(2 * np.pi * f * 1.004 * t)) * env * .05
pulse = np.sin(2 * np.pi * 55 * t) * (.5 + .5 * np.sin(2 * np.pi * M.get("pulseHz", 1.0) * t)) ** 3 * (.05 if M.get("pulse", True) else 0)
swell = np.ones(N)
for tm in M.get("swellAt", []): swell += np.exp(-((t - tm - .4) / 1.2) ** 2) * .9
music = (pad + pulse) * swell * (0 if M.get("off") else 1)
venv = np.clip(np.convolve(np.abs(voice), np.ones(4410) / 4410, mode="same") * 8, 0, 1)
bed = (music * M.get("gain", .5) + sfx * .55) * (1 - .4 * venv); mix = voice + bed; mix /= max(1e-6, np.abs(mix).max()) / .95
mix *= np.clip(np.minimum(t, T - t) / .6, 0, 1); st = np.stack([mix, mix], 1)
w = wave.open(os.path.join(OUT, "audio.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close(); print("audio.wav ready")
