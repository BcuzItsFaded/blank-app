#!/usr/bin/env python3
"""Synthesised sound for the Sonic vs Flash voxel race. python audio.py [--mux]  (kit .venv python: numpy+scipy)"""
import sys, subprocess, numpy as np, soundfile as sf
from scipy import signal
SR = 44100; DUR = 12.5; N = int(DUR * SR); rng = np.random.default_rng(7)
T = lambda n: np.arange(n) / SR
def bp(x, lo, hi, o=2): b, a = signal.butter(o, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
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
def tone(f, dur, wave='sq', g=1.0, a=.004, k=5):
    n = int(dur * SR); t = T(n); ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR
    x = np.sign(np.sin(ph)) if wave == 'sq' else (2 * ((ph / (2 * np.pi)) % 1) - 1) if wave == 'saw' else np.sin(ph)
    if wave == 'pulse': x = np.where((ph / (2 * np.pi)) % 1 < .25, 1., -1.)
    return x * env(n, a, dur, k) * g
def noise(n): return rng.standard_normal(n)
def whoosh(dur=.5, up=True, g=1):
    n = int(dur * SR); x = noise(n); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    y = bp(x, 300, 1500) * (1 - k) + bp(x, 1500, 7000) * k; return y * np.sin(np.pi * np.clip(T(n) / dur, 0, 1)) ** 1.4 * 1.5 * g
def thump(f0=90, dur=.12, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.6 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * g
def kick(): return thump(130, .22, 1.2) + lp(noise(int(.22 * SR)), 600) * env(int(.22 * SR), .001, .05, 6) * .3
def hat(o=False): n = int((.18 if o else .05) * SR); return hp(noise(n), 6000) * env(n, .001, .05 if not o else .16, 5) * .35
def snare(): n = int(.2 * SR); return (bp(noise(n), 1200, 6000) * .6 + tone(190, .2, 'sin') * .5) * env(n, .001, .16, 5)
def crackle(dur=.12):
    n = int(dur * SR); x = hp(noise(n), 2500); x *= (rng.random(n) > .7) * 1.0; return x * env(n, .0005, dur, 3) * 2
def coin(f=1318): return np.concatenate([tone(f, .06, 'sq', .5, .001, 3), tone(f * 1.5, .22, 'sq', .5, .001, 5)])
def crowd(dur, g=1):
    n = int(dur * SR); x = bp(noise(n), 400, 2800) * (.7 + .3 * np.sin(2 * np.pi * 7 * T(n))); x += bp(noise(n), 900, 1800) * .5
    return x * np.sin(np.pi * np.clip(T(n) / dur, 0, 1)) ** .6 * g

fx = Bus(); mus = Bus()
# ---- title: letter ticks, quiet wind, low drone
for i in range(13): fx.add(tone(1500 + i * 30, .035, 'sq', .5, .001, 4), .25 + i * .035, .35, -.2)
wind = lp(noise(N), 500) * .5
drone = tone(55, DUR, 'sin', 1, .5, 0.01)[:N] if False else np.sin(2 * np.pi * 55 * T(N)) * .5 + np.sin(2 * np.pi * 82.4 * T(N)) * .3
fx.l += wind * .03 * (T(N) < 1.7); fx.r += wind * .03 * (T(N) < 1.7)
mus.l += drone * .12 * np.exp(-np.maximum(0, T(N) - 1.4) * 4) ; mus.r += drone * .12 * np.exp(-np.maximum(0, T(N) - 1.4) * 4)
# set: whoosh swell then the gun at 1.6
def PF(t):
    if t < 1.5: return 0
    if t < 5: return 7.5 * (t - 1.5)
    if t < 7: u = t - 5; return 26.25 + 7.5 * u - 1.625 * u * u
    if t < 9: return 34.75 + .5 * (t - 7)
    return 35.75
def PS(t):
    if t < 1.5: return 0
    u = min(t, 9) - 1.5; return 3.8 * u + .14667 * u * u
def times(fn, lo=1.5, hi=9.0):
    out = []; ts = np.arange(lo, hi, .002); v = np.array([fn(x) for x in ts]); 
    for k in range(1, int(v.max()) + 2):
        idx = np.argmax(v >= k - .5) if (v >= k - .5).any() else None   # mouth moment ~ half way through a bite
        if idx is not None and v[idx] >= k - .5: out.append(ts[idx])
    return out
def chomp(g=1, pitch=1.0):
    n = int(.11 * SR); x = bp(noise(n), 300 * pitch, 2400 * pitch) * env(n, .002, .07, 5) + thump(160 * pitch, .08, .6)[:n].tolist().__len__() * 0
    y = np.zeros(n); y[:len(thump(160 * pitch, .08, .6))] += thump(160 * pitch, .08, .6)[:n]
    return (x * 1.3 + y * .5) * g
def burp():
    n = int(.6 * SR); t = T(n); f = 90 * (1 + .25 * np.sin(2 * np.pi * 9 * t)) * (1 - .3 * t)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    x = bp(x, 80, 900) * np.minimum(1, t / .03) * np.exp(-t * 3.5); return x * 2.5
def roll(dur):
    n = int(dur * SR); y = np.zeros(n); t = 0; k = 0
    while t < dur - .05:
        s = snare(); i = int(t * SR); j = min(n, i + len(s)); y[i:j] += s[:j - i] * (.4 + .6 * t / dur); t += .06; k += 1
    return y
fx = Bus(); mus = Bus(); tt = T(N)
# title ticks and countdown
for i in range(15): fx.add(tone(1500 + i * 30, .035, 'sq', .5, .001, 4), .25 + i * .035, .3, -.2)
for k in range(3): fx.add(tone(880, .12, 'sq', .5, .001, 4), .6 + k * .3, .4)
fx.add(tone(1760, .4, 'sq', .5, .001, 3), 1.5, .5); fx.add(thump(70, .45, 1.2), 1.5, .8)
# crowd bed + cheers
cr = crowd(DUR, .5); fx.add(cr * (.35 + .65 * ((tt > 8.6) & (tt < 9.6)) + .8 * (tt > 10.2))[:len(cr)], 0, .35)
# chomps: Sonic left, Flash right (Flash's machine-gun fast at first)
for t in times(PS): fx.add(chomp(1, 1.0), t, .45, -.5)
for t in times(PF): fx.add(chomp(1, 1.25), t, .4, .5)
t = 1.6
while t < 5.6: fx.add(crackle(.06), t, .35, .6); t += .07 + rng.random() * .05
for c in (1.6, 3.6, 5.2, 6.6, 8.0, 9.0): fx.add(whoosh(.4, True, .9), c - .05, .45, 0)
fx.add(burp(), 7.6, .6, .5)
# bell, drum roll, slam and fanfare
for k in range(3): fx.add(tone(1320, .5, 'sin', 1, .001, 3) + tone(2640, .5, 'sin', .4, .001, 4), 9.0 + k * .16, .4, 0)
fx.add(roll(1.1), 9.1, .5, 0)
fx.add(thump(55, .9, 1.6) + lp(noise(int(.9 * SR)), 900) * env(int(.9 * SR), .002, .5, 5) * .8, 10.2, .95)
fx.add(hp(noise(int(1.6 * SR)), 5000) * env(int(1.6 * SR), .002, 1.2, 4) * .5, 10.2, .45)
for i, f in enumerate([523, 659, 784, 1047, 784, 1047, 1319]): fx.add(tone(f, .35 if i < 6 else 1.0, 'sq', .5, .002, 3), 10.25 + i * .13, .25, 0)
for i, f in enumerate([1318, 1568, 2093]): fx.add(coin(f), 10.25 + i * .09, .2, -.4)
# music: bouncy chiptune 150 bpm 1.5-9.0 then stop for the roll
bpm = 150; step = 60 / bpm / 4
bass = [131, 131, 196, 131, 147, 147, 220, 147, 165, 165, 247, 165, 98, 98, 147, 98]
lead = [[523, 659, 784, 659], [587, 698, 880, 698], [659, 784, 988, 784], [494, 587, 784, 587]]
k = 0
while 1.5 + k * step < 9.0:
    t = 1.5 + k * step
    if k % 4 == 0: mus.add(kick(), t, .5)
    if k % 8 == 4: mus.add(snare(), t, .3)
    mus.add(hat(k % 4 == 2), t, .22, .2 if k % 2 else -.2)
    mus.add(tone(bass[(k // 2) % 16], step * 1.8, 'pulse', .5, .002, 4), t, .34)
    bar = (k // 16) % 4; mus.add(tone(lead[bar][k % 4] * (2 if (k // 32) % 2 else 1), step * .9, 'sq', .3, .002, 3), t, .2, .25 if k % 2 else -.25)
    k += 1
L = fx.l + mus.l; R = fx.r + mus.r
fade = np.clip((DUR - tt) / .6, 0, 1) * np.clip(tt / .05, 0, 1); L *= fade; R *= fade
st = np.stack([L, R], 1); st /= max(1e-6, np.abs(st).max()) / .9
import os; os.makedirs('audio', exist_ok=True); sf.write('audio/raw.wav', st, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/raw.wav', '-af', 'highpass=f=30,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=4,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'audio/mix.wav'], check=True)
if '--mux' in sys.argv:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'contest.minecraft.mp4', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'contest-sound.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'contest-sound.mp4', '-c:v', 'libx264', '-crf', '28', '-preset', 'fast', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'contest-share.mp4'], check=True)
print('audio ok')
