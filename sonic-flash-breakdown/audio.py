#!/usr/bin/env python3
"""Synthesised sound for the Sonic vs Flash voxel race. python audio.py [--mux]  (kit .venv python: numpy+scipy)"""
import sys, subprocess, numpy as np, soundfile as sf
from scipy import signal
import json
VJ = json.load(open("audio/voice.json")); SR = 44100; DUR = round(VJ[-1]["t"] + VJ[-1]["dur"] + 1.2, 2); N = int(DUR * SR); rng = np.random.default_rng(7)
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


V = VJ
def W(i, s): v = V[i]; k = v['text'].find(s); return v['t'] + v['dur'] * (max(k, 0) / len(v['text'])) * .98
B = [0, V[2]['t'] - .15, V[3]['t'] - .1, V[4]['t'] - .2, V[5]['t'] - .2, V[6]['t'] - .15, V[7]['t'] - .1, V[8]['t'] - .2, V[9]['t'] - .2, V[10]['t'] - .2, V[11]['t'] - .15, V[13]['t'] - .1, V[14]['t'] - .1, V[15]['t'] - .1, V[16]['t'] - .1, V[17]['t'] - .1]
fx = Bus(); mus = Bus(); vo = Bus()
# ---- narration
for v in V:
    x, sr = sf.read(f"audio/v{v['i']}.wav")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = signal.resample_poly(x, SR, sr)
    vo.add(x * 1.0, v['t'], 1.0, 0)
vox_env = np.abs(vo.l + vo.r); vox_env = lp(vox_env, 4); vox_env = np.clip(vox_env / (vox_env.max() * .35), 0, 1)
# ---- music bed: chiptune loop, 132 bpm
bpm = 132; st = 60 / bpm / 4
bass = [110, 110, 165, 110, 147, 147, 220, 147, 131, 131, 196, 131, 98, 98, 147, 123]
lead = [[659, 784, 988, 784], [587, 740, 880, 740], [523, 659, 784, 659], [494, 587, 740, 587]]
k = 0
while k * st < DUR - 1.5:
    t = k * st; quiet = 1.0
    if B[10] - .3 < t < B[12]: quiet = .55       # tension for vs/who
    if k % 4 == 0: mus.add(kick(), t, .5 * quiet)
    if k % 8 == 4: mus.add(snare(), t, .3 * quiet)
    mus.add(hat(k % 4 == 2), t, .22, .2 if k % 2 else -.2)
    mus.add(tone(bass[(k // 2) % 16], st * 1.8, 'pulse', .5, .002, 4), t, .32 * quiet)
    bar = (k // 16) % 4
    if (k // 64) % 2: mus.add(tone(lead[bar][k % 4] * 2, st * .9, 'sq', .3, .002, 3), t, .14, .25 if k % 2 else -.25)
    if k % 2 == 0: mus.add(tone(lead[bar][(k // 2) % 4] / 2, st * 1.9, 'sin', .5, .002, 3), t, .2)
    k += 1
mus.l *= (1 - .65 * vox_env); mus.r *= (1 - .65 * vox_env)
# ---- cuts: whoosh at every scene change
for b in B[1:]: fx.add(whoosh(.45, True, 1.0), b - .3, .45)
# intro: crackle between them
for t in np.arange(W(0, 'fastest man'), B[1] - .2, .09): fx.add(crackle(.08), t + rng.random() * .04, .25, .4)
fx.add(thump(55, .7, 1.4), W(1, 'who'), .6)
# sonic boom
fx.add(thump(45, 1.2, 2.0) + lp(noise(int(1.2 * SR)), 700) * env(int(1.2 * SR), .002, .8, 4) * 1.3, W(3, 'Sonic can'), .9)
fx.add(whoosh(1.0, False, 1.3), W(3, 'Sonic can') + .05, .5)
for t in np.arange(B[2] + .1, B[3] - .2, .085): fx.add(thump(110, .07, .6), t, .14, 0)
for k_ in range(12): fx.add(tone(400 + k_ * 60, .05, 'sq', .3, .001, 4), W(3, 'approximately') + k_ * .2, .1)
# black hole: low rumble + suction
n = int((B[4] - B[3]) * SR); rum = lp(noise(n), 90) * 2.5 + np.sin(2 * np.pi * 38 * T(n)) * .6
fx.add(rum * np.minimum(1, T(n) / .5), B[3], .55)
fx.add(whoosh(2.0, True, 1.0), B[3] + 1.5, .35)
for i, f in enumerate([1047, 1319, 1568, 2093]): fx.add(tone(f, .25, 'sin', .5, .002, 4), W(4, 'rescued') - .3 + i * .08, .25)
# emeralds: chimes, transform boom, sparkle; boss rumble
for i in range(7): fx.add(tone(880 * 2 ** (i / 7), .5, 'sin', .5, .002, 3) + tone(1760 * 2 ** (i / 7), .3, 'sin', .2, .002, 4)[:int(.5 * SR)].tolist().__len__() * 0, B[4] + .3 + i * .32, .22, -.6 + i * .2)
tf = W(5, 'Super Sonic') - .15
fx.add(thump(40, 1.5, 2.2) + hp(noise(int(1.5 * SR)), 3000) * env(int(1.5 * SR), .002, 1.0, 4) * .6, tf, .9)
for i, f in enumerate([523, 659, 784, 1047, 1319, 1568]): fx.add(tone(f, .4, 'sq', .4, .002, 4), tf + .05 + i * .06, .14)
fx.add(lp(noise(int(3 * SR)), 70) * env(int(3 * SR), .8, 2.5, 2) * 3, W(5, 'enemies') - .3, .6)
# flash zaps
for a0, a1 in ((B[5], B[6]), (W(7, "We're talking"), B[7])):
    for t in np.arange(a0 + .05, a1 - .1, .11): fx.add(crackle(.09), t + rng.random() * .05, .3, rng.uniform(-.5, .5))
fx.add(thump(60, .6, 1.4), W(7, "We're talking"), .6)
fx.add(thump(80, .3, 1.5) + hp(noise(int(.3 * SR)), 1500) * env(int(.3 * SR), .001, .2, 5), W(7, 'Barry') + .5, .7)    # X stamp
# light speed: rising whine + streak hum
n = int((B[8] - B[7]) * SR); tt = T(n); f = 200 + 1400 * (tt / tt[-1]) ** 1.5
fx.add(np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 * np.minimum(1, tt / .4) + bp(noise(n), 2000, 8000) * .15, B[7], .4)
for k_ in range(14): fx.add(tone(500 + k_ * 90, .05, 'sq', .3, .001, 4), W(8, 'six hundred') + k_ * .14, .1)
# flash #138: energy drain hum, alien whoosh, teleport pops + punches
n = int((W(9, 'he beat') - W(9, 'By borrowing')) * SR); tt = T(n)
fx.add((np.sin(2 * np.pi * (110 + 60 * tt / tt[-1]) * tt) * .5 + bp(noise(n), 800, 4000) * .3) * np.minimum(1, tt / .5), W(9, 'By borrowing') - .3, .35)
fx.add(whoosh(.8, False, 1.3), W(9, 'and receiving'), .6, -.6)
tb = W(9, 'he beat')
for k_ in range(3):
    te = tb + .3 + k_ * 1.1
    fx.add(tone(1400, .12, 'sin', .5, .001, 4) * np.linspace(1, 0, int(.12 * SR)), te, .35, rng.uniform(-.5, .5))
    fx.add(thump(90, .25, 1.6) + hp(noise(int(.25 * SR)), 1200) * env(int(.25 * SR), .001, .1, 6), te + .5, .8)
    fx.add(crackle(.2), te + .48, .5)
# time tunnel: warble
n = int((B[10] - B[9]) * SR); tt = T(n)
fx.add((np.sin(2 * np.pi * 220 * tt + 6 * np.sin(2 * np.pi * 3 * tt)) * .4 + np.sin(2 * np.pi * 330 * tt + 4 * np.sin(2 * np.pi * 5 * tt)) * .3) * np.minimum(1, tt / .4), B[9], .3)
fx.add(thump(50, .8, 1.5), W(10, 'crossing'), .5)
fx.add(whoosh(1.6, True, 1.0), W(10, 'absorbing'), .45)
# vs: power hums; who: drumroll
fx.add(thump(45, 1.0, 1.8), V[11]['t'], .7)
n = int((B[11] - V[11]['t']) * SR); fx.add(lp(noise(n), 120) * 1.5 * np.minimum(1, T(n) / 1.0), V[11]['t'], .3)
for t in np.arange(B[11], B[12], .045): fx.add(snare() * .6, t, .25 + .3 * (t - B[11]) / (B[12] - B[11]))
fx.add(thump(55, 1.2, 1.8) + hp(noise(int(1.2 * SR)), 5000) * env(int(1.2 * SR), .002, 1.0, 4) * .4, B[12], .7)
# verdict bars: rising ticks
for k_ in range(10): fx.add(tone(300 + k_ * 70, .05, 'sq', .3, .001, 4), B[12] + .4 + k_ * .12, .12, -.3)
for k_ in range(20): fx.add(tone(300 + k_ * 70, .05, 'sq', .3, .001, 4), B[12] + 1.2 + k_ * .12, .12, .3)
# archie: question boing
fx.add(tone(np.linspace(300, 700, int(.35 * SR)), .35, 'sin', .5, .002, 2), W(15, 'Archie'), .3)
# winner: fanfare + crowd + confetti
tw = W(16, 'The Flash')
fx.add(thump(55, .9, 1.6), tw, .8)
for i, f in enumerate([523, 659, 784, 1047, 784, 1047, 1319]): fx.add(tone(f, .3 if i < 6 else .9, 'sq', .5, .002, 3), tw + i * .11, .2)
fx.add(crowd(2.4, .9), tw, .5)
# outro
fx.add(thump(45, 1.0, 1.8), W(17, 'Sonic') + .2, .6); fx.add(crackle(.5), W(17, 'Flash breaks'), .5)
fx.add(tone(988, .12, 'sq', .4, .002, 4), W(18, 'Let me'), .2); fx.add(tone(1319, .2, 'sq', .4, .002, 4), W(18, 'Let me') + .1, .2)

L = vo.l * 1.6 + fx.l * .55 + mus.l * .45; R = vo.r * 1.6 + fx.r * .55 + mus.r * .45
tt = T(N); fade = np.clip((DUR - tt) / 1.0, 0, 1) * np.clip(tt / .05, 0, 1); L *= fade; R *= fade
stt = np.stack([L, R], 1); stt /= max(1e-6, np.abs(stt).max()) / .9
import os; os.makedirs('audio', exist_ok=True); sf.write('audio/raw.wav', stt, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/raw.wav', '-af', 'highpass=f=30,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'audio/mix.wav'], check=True)
if '--mux' in sys.argv:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'breakdown.minecraft.mp4', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'breakdown-sound.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'breakdown-sound.mp4', '-c:v', 'libx264', '-crf', '28', '-preset', 'fast', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'breakdown-share.mp4'], check=True)
print('audio ok')
