#!/usr/bin/env python3
"""Score + effects for Bramble vs Ember, under the narration. python audio.py [--mux]  (kit .venv python)"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy import signal
V = json.load(open("audio/voice.json")); SR = 44100
DUR = round(V[-1]["t"] + V[-1]["dur"] + 2.0, 2); N = int(DUR * SR); rng = np.random.default_rng(3)
T = lambda n: np.arange(n) / SR
def lp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
class Bus:
    def __init__(s): s.l = np.zeros(N); s.r = np.zeros(N)
    def add(s, x, at, g=1.0, pan=0.0):
        i = int(at * SR)
        if i < 0 or i >= N: return
        j = min(N, i + len(x)); x = x[:j - i] * g; a = (pan + 1) * np.pi / 4
        s.l[i:j] += x * np.cos(a); s.r[i:j] += x * np.sin(a)
def env(n, a=.003, d=.2, k=4): t = T(n); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) * k / d)
def noise(n): return rng.standard_normal(n)
def tone(f, dur, wave='sq', g=1.0, k=4):
    n = int(dur * SR); ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR
    x = np.sign(np.sin(ph)) if wave == 'sq' else np.sin(ph)
    return x * env(n, .004, dur, k) * g
def thump(f0=90, dur=.3, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.6 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * g
def whoosh(dur=.5, up=True, g=1):
    n = int(dur * SR); x = noise(n); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    y = hp(x, 400) * (1 - k) + lp(x, 2500) * k * .6; return y * np.sin(np.pi * np.clip(T(n) / dur, 0, 1)) ** 1.4 * g
def crackle(dur, g=1):
    n = int(dur * SR); x = hp(noise(n) * (rng.random(n) > .97), 1500) * 2 + lp(noise(n), 500) * .3
    return x * np.minimum(1, (dur - T(n)) / .2) * g
def coin(f=1318): return np.concatenate([tone(f, .07, 'sq', .4, 6), tone(f * 1.5, .25, 'sq', .4, 5)])

bus_v, bus_m, bus_f = Bus(), Bus(), Bus()
for v in V:
    x, sr = sf.read(f"audio/v{v['i']}.wav")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR:
        from scipy.signal import resample_poly; x = resample_poly(x, SR, sr)
    bus_v.add(x, v['t'])
vox = np.clip(lp(np.abs(bus_v.l + bus_v.r), 4) / (np.abs(bus_v.l + bus_v.r).max() * .35 + 1e-9), 0, 1)

# music bed: 120 bpm chiptune, under the voice
bpm = 120; st = 60 / bpm / 2
bass = [87.3, 87.3, 110, 110, 130.8, 130.8, 98, 98]
lead = [523, 659, 784, 659, 587, 698, 880, 698]
k = 0
while k * st < DUR - 1:
    t = k * st
    if k % 4 == 0: bus_m.add(thump(60, .25, .9), t, .45)
    if k % 4 == 2: bus_m.add(hp(noise(int(.08 * SR)), 5000) * env(int(.08 * SR), .001, .05, 6) * .25, t, 1, .2)
    bus_m.add(tone(bass[(k // 2) % 8], st * 1.6, 'sq', .18, 4), t, 1, -.1)
    if (k // 16) % 2 == 0: bus_m.add(tone(lead[k % 8], st * .9, 'sq', .08, 4), t, 1, .25)
    k += 1
bus_m.l *= (1 - .55 * vox); bus_m.r *= (1 - .55 * vox)

# effects by line
def W(i, s): v = V[i]; k = v['text'].find(s); return v['t'] + v['dur'] * (max(k, 0) / len(v['text'])) * .98
def T0(i): return V[i]['t']
bus_f.add(coin(523), T0(0) + .1, .3); bus_f.add(coin(784), T0(0) + .4, .3)
bus_f.add(whoosh(.5, True), T0(3), .4); bus_f.add(whoosh(.5, True), T0(7), .4)
bus_f.add(whoosh(.8, True, 1.2), T0(10), .7); bus_f.add(thump(70, .5, 1.2), T0(10) + .6, .5)
for k in range(10): bus_f.add(whoosh(.12, True, .3), T0(10) + k * .15, .35)
bus_f.add(crackle(1.6, 1.0), T0(11), .6); bus_f.add(whoosh(.8, False, .8), T0(11) + .2, .4)
bus_f.add(thump(120, .15, 1.4), T0(12) + .3, .7); bus_f.add(coin(1046), T0(12) + .4, .2)
bus_f.add(thump(50, .4, 1.5), T0(13) + .3, 1.0); bus_f.add(whoosh(.4, False), T0(13) + .2, .6)
bus_f.add(whoosh(1.2, True, 1.2), T0(14), .6); bus_f.add(thump(40, .8, 1.5), T0(14) + .7, .9)
bus_f.add(whoosh(.5, True, .8), T0(15), .5); bus_f.add(thump(80, .2, 1.0), T0(15) + 1.2, .5)
bus_f.add(crackle(2.2, 1.0), T0(17), .5); bus_f.add(thump(180, .4, 1.5), T0(17) + .15, .8)
bus_f.add(whoosh(.4, False, 1.0), T0(17) + .3, .6)
bus_f.add(thump(35, 1.2, 2.0), T0(18) + .6, 1.0); bus_f.add(crackle(.8, .8), T0(18) + .6, .5)
bus_f.add(thump(60, .6, 1.3), T0(19) + .3, .8)
for k, f in enumerate([523, 659, 784, 1047]): bus_f.add(tone(f, .3, 'sq', .35, 4), T0(23) + .1 + k * .14, .4)
bus_f.add(thump(45, 1.6, 1.6), T0(23) + .1, .8)

L = bus_v.l * 1.7 + bus_f.l * .5 + bus_m.l * .45; R = bus_v.r * 1.7 + bus_f.r * .5 + bus_m.r * .45
tt = np.arange(N) / SR; fade = np.clip((DUR - tt) / 1.6, 0, 1) * np.clip(tt / .05, 0, 1); L *= fade; R *= fade
stt = np.stack([L, R], 1); stt /= max(1e-6, np.abs(stt).max()) / .9
os.makedirs('audio', exist_ok=True); sf.write('audio/raw.wav', stt, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/raw.wav', '-af', 'highpass=f=30,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'audio/mix.wav'], check=True)
if '--mux' in sys.argv:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'bramble.mp4', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'bramble-sound.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'bramble-sound.mp4', '-c:v', 'libx264', '-crf', '28', '-preset', 'fast', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'bramble-share.mp4'], check=True)
print('audio ok', DUR)
