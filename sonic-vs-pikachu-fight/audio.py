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
SI = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22]
B = [0] + [V[i]['t'] - .15 for i in SI[1:]]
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
    if B[9] - .3 < t < B[18]: quiet = .7
    if k % 4 == 0: mus.add(kick(), t, .5 * quiet)
    if k % 8 == 4: mus.add(snare(), t, .3 * quiet)
    mus.add(hat(k % 4 == 2), t, .22, .2 if k % 2 else -.2)
    mus.add(tone(bass[(k // 2) % 16], st * 1.8, 'pulse', .5, .002, 4), t, .32 * quiet)
    bar = (k // 16) % 4
    if (k // 64) % 2: mus.add(tone(lead[bar][k % 4] * 2, st * .9, 'sq', .3, .002, 3), t, .14, .25 if k % 2 else -.25)
    if k % 2 == 0: mus.add(tone(lead[bar][(k // 2) % 4] / 2, st * 1.9, 'sin', .5, .002, 3), t, .2)
    k += 1
mus.l *= (1 - .65 * vox_env); mus.r *= (1 - .65 * vox_env)
# ---- cuts
for b in B[1:]: fx.add(whoosh(.45, True, 1.0), b - .3, .45)
def zapz(t0, t1, g=.3):
    t = t0
    while t < t1: fx.add(crackle(.09), t + rng.random() * .04, g, rng.uniform(-.5, .5)); t += .07
def bolt(t0, g=.7): fx.add(hp(noise(int(.6 * SR)), 1500) * env(int(.6 * SR), .0005, .15, 6) * 1.3 + lp(noise(int(.6 * SR)), 200) * env(int(.6 * SR), .005, .4, 4), t0, g)
def hit(t0, g=.8): fx.add(thump(80, .3, 1.6) + hp(noise(int(.3 * SR)), 1200) * env(int(.3 * SR), .001, .1, 6), t0, g)
def pika(t0, g=.5):
    out = []
    for f0, (f1, f2), d in ((620, (330, 2300), .12), (560, (820, 1300), .16)):
        n = int(d * SR); t = T(n); f = f0 * (1 + .08 * np.sin(2 * np.pi * 6 * t)); x = 2 * ((np.cumsum(f) / SR) % 1) - 1
        y = bp(x, f1 * .7, f1 * 1.4) * 1.2 + bp(x, f2 * .8, f2 * 1.25); y *= np.minimum(1, t / .01) * np.minimum(1, (d - t) / .04); out += [y, np.zeros(int(.03 * SR))]
    fx.add(np.concatenate(out) * 1.4, t0, g, .3)
# intro
zapz(B[0] + .3, B[1] - .3, .15); fx.add(thump(50, .9, 1.6), W(0, 'fought'), .7); bolt(W(0, 'fought') + .05, .4)
# pikachu
pika(B[1] + .15, .45); zapz(B[1], B[2], .2)
# feats
for w in (W(3, 'Tapu'), W(3, 'and defeated Leon')): bolt(w + .3, .7); zapz(w + .3, w + 1.7, .3); fx.add(thump(40, 1.0, 2.0), w + 1.8, .8)
for i, f in enumerate([523, 659, 784, 1047, 1319]): fx.add(tone(f, .4, 'sq', .4, .002, 4), W(3, 'helping') + i * .08, .18)
fx.add(crowd(2.0, .9), W(3, 'helping'), .4)
# moves
bolt(W(4, 'Thunderbolt'), .6); zapz(W(4, 'Thunderbolt'), W(4, 'Quick'), .25)
fx.add(whoosh(.5, False, 1.4), W(4, 'Quick'), .7)
for k in range(6): fx.add(tone(1800, .05, 'sq', .3, .001, 4), W(4, 'Iron') + k * .07, .15); 
hit(W(4, 'Iron') + .1, .7); fx.add(tone(2600, .4, 'sin', .5, .001, 3), W(4, 'Iron') + .1, .3)
fx.add(whoosh(.4, True, 1.2), W(4, 'Electroweb'), .5); zapz(W(4, 'Electroweb'), W(4, 'making'), .25)
# volt clash
n = int((W(5, 'However') - W(5, 'Ten Million')) * SR); tt = T(n)
fx.add((lp(noise(n), 300) * 1.5 + bp(noise(n), 2000, 7000) * .5 + np.sin(2 * np.pi * 70 * tt) * .5) * np.minimum(1, tt / .3), W(5, 'Ten Million'), .6); zapz(W(5, 'Ten Million'), W(5, 'However'), .35)
fx.add(tone(np.linspace(500, 200, int(.5 * SR)), .5, 'sq', .4, .002, 2), W(5, 'However'), .2)
# sonic abilities
fx.add(thump(45, 1.0, 1.8), W(7, 'supersonic') + .4, .7); fx.add(whoosh(.8, False, 1.2), W(7, 'supersonic'), .5)
fx.add(tone(np.linspace(400, 900, int(.3 * SR)), .3, 'sq', .4, .002, 3), W(7, 'incredible agility'), .2)
for k in range(3): hit(W(7, 'powerful homing') + .35 + k * .45, .6); fx.add(tone(1500, .08, 'sq', .4, .001, 4), W(7, 'powerful homing') + .3 + k * .45, .15)
n = int(1.2 * SR); fx.add(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(200, 900, n)) / SR)) * env(n, .01, 1.2, 1.5) * .4, W(7, 'and devastating'), .3)
# emeralds + super
for i in range(7): fx.add(tone(880 * 2 ** (i / 7), .5, 'sin', .5, .002, 3), B[7] + .2 + i * .25, .22, -.6 + i * .2)
fx.add(thump(40, 1.5, 2.2) + hp(noise(int(1.5 * SR)), 3000) * env(int(1.5 * SR), .002, 1.0, 4) * .6, B[8], .9)
for i, f in enumerate([523, 659, 784, 1047, 1319, 1568]): fx.add(tone(f, .4, 'sq', .4, .002, 4), B[8] + .05 + i * .06, .14)
fx.add(whoosh(1.0, False, 1.4), W(9, 'fly'), .6); zapz(W(9, 'described'), W(9, 'although'), .2)
for k in range(10): fx.add(tone(880, .05, 'sq', .3, .001, 4), W(9, 'although') + k * .2, .1)
# fight
fx.add(thump(55, .9, 1.8), B[9], .6)
bolt(W(11, 'Pikachu opens'), .7); fx.add(whoosh(.35, True, 1.2), W(11, 'Pikachu opens') + .35, .5)
for k in range(8): fx.add(thump(110, .07, .6), W(11, 'Sonic closes') + k * .1, .2)
hit(W(11, 'counters') + .15, .9); fx.add(tone(2600, .4, 'sin', .5, .001, 3), W(11, 'counters') + .15, .3)
fx.add(whoosh(.4, True, 1.2), W(11, 'attempts'), .5); zapz(W(11, 'attempts') + .5, B[12], .4)
fx.add(np.sign(np.sin(2 * np.pi * 120 * T(int(2.0 * SR)))) * (np.sin(2 * np.pi * 24 * T(int(2.0 * SR))) > 0) * .4, W(11, 'attempts') + .5, .2)
tf = W(13, 'transforms') - .3
fx.add(thump(40, 1.5, 2.2) + hp(noise(int(1.5 * SR)), 3000) * env(int(1.5 * SR), .002, 1.0, 4) * .6, tf, 1.0)
for i, f in enumerate([523, 659, 784, 1047, 1319, 1568]): fx.add(tone(f, .4, 'sq', .4, .002, 4), tf + .05 + i * .06, .14)
pika(B[13] + .1, .55); zapz(B[13], B[14], .45); bolt(B[13] + .2, .7); bolt(B[13] + 1.6, .6); bolt(B[13] + 3.0, .6)
for w in ('speed', 'durability', 'offensive'): t0 = W(15, w); fx.add(whoosh(.3, True, 1.3), t0 - .05, .6); hit(t0 + .1, 1.0)
fx.add(tone(np.linspace(1200, 300, int(1.0 * SR)), 1.0, 'sin', .3, .01, 2), B[15] + .3, .15)
for k in range(int((B[17] - B[15]) * 1.5)): fx.add(tone(880, .05, 'sq', .3, .001, 4), B[15] + k / 1.5, .1)
n = int(2.0 * SR); fx.add(lp(noise(n), 150) * np.linspace(0, 2, n) + np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(80, 600, n)) / SR)) * .25 * np.linspace(0, 1, n), B[17], .6)
te = W(18, 'ending')
fx.add(thump(35, 2.0, 2.6) + lp(noise(int(2.0 * SR)), 600) * env(int(2.0 * SR), .002, 1.5, 3) * 1.5, te, 1.0); fx.add(hp(noise(int(1.6 * SR)), 4000) * env(int(1.6 * SR), .002, 1.2, 4) * .6, te, .5)
# winner
fx.add(thump(55, .6, 1.2), V[19]['t'], .5)
for t in np.arange(V[19]['t'], V[20]['t'], .045): fx.add(snare() * .5, t, .25)
tw = V[20]['t']; fx.add(thump(55, .9, 1.6), tw, .8)
for i, f in enumerate([523, 659, 784, 1047, 784, 1047, 1319]): fx.add(tone(f, .3 if i < 6 else .9, 'sq', .5, .002, 3), tw + i * .11, .2)
fx.add(crowd(2.4, .9), tw, .5)
for k in range(6): fx.add(tone(600 + k * 90, .06, 'sq', .3, .001, 4), B[19] + .25 + k * .32, .14)
fx.add(tone(988, .12, 'sq', .4, .002, 4), W(22, 'or does'), .2); fx.add(tone(1319, .2, 'sq', .4, .002, 4), W(22, 'or does') + .1, .2); pika(W(22, 'or does') + .5, .4)

L = vo.l * 1.6 + fx.l * .55 + mus.l * .45; R = vo.r * 1.6 + fx.r * .55 + mus.r * .45
tt = T(N); fade = np.clip((DUR - tt) / 1.0, 0, 1) * np.clip(tt / .05, 0, 1); L *= fade; R *= fade
stt = np.stack([L, R], 1); stt /= max(1e-6, np.abs(stt).max()) / .9
import os; os.makedirs('audio', exist_ok=True); sf.write('audio/raw.wav', stt, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/raw.wav', '-af', 'highpass=f=30,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'audio/mix.wav'], check=True)
if '--mux' in sys.argv:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'fight.minecraft.mp4', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'fight-sound.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'fight-sound.mp4', '-c:v', 'libx264', '-crf', '28', '-preset', 'fast', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'fight-share.mp4'], check=True)
print('audio ok')
