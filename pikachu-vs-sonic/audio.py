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
fx.add(whoosh(1.0, True, .8), .7, .6)
for k in range(3): fx.add(tone(880, .09, 'sq', .5, .001, 4), .6 + k * .3, .0)
fx.add(tone(1760, .25, 'sq', .5, .001, 3), 1.5, .45)
fx.add(thump(70, .5, 1.3) + hp(noise(int(.5 * SR)), 500) * env(int(.5 * SR), .001, .3, 5) * .9, 1.6, .9)    # starter gun
fx.add(whoosh(.7, True, 1.2), 1.6, .8, .3)
# ---- race: wind, footsteps, lightning, rings
tt = T(N); race = ((tt > 1.6) & (tt < 9.0)).astype(float)
wind_env = np.clip((tt - 1.6) / 1.5, 0, 1) * (tt < 9.0) * (1 - np.clip((tt - 8.3) / .7, 0, 1) * .6)
w = bp(noise(N), 200, 3500) * (.6 + .4 * np.sin(2 * np.pi * .8 * tt)); fx.l += w * wind_env * .16; fx.r += w * wind_env * .16
t = 1.7; i = 0
while t < 7.0:
    for who, pan in ((0, -.35), (1, .35)):
        fx.add(thump(100 + 25 * who, .09, .8) + hp(noise(int(.06 * SR)), 1500)[:int(.09 * SR)].tolist().__len__() * 0, t + who * .035, .22, pan)
    t += .068 + .02 * (i % 2); i += 1
# footsteps in slow motion after 7.0
t = 9.0
while t < 10.25: fx.add(thump(110, .1, .9), t, .25, .3); t += .17
# flash lightning crackle (right), sonic rings (left)
t = 1.7
while t < 10.2:
    if 7.0 <= t < 9.0: t += .05; continue
    fx.add(crackle(.1) + tone(rng.uniform(900, 1700), .06, 'saw', .3, .001, 6)[:int(.1 * SR)].tolist().__len__() * 0 if False else crackle(.1), t, .5, .6); t += .05 + rng.random() * .05
for k in range(40):
    ts = 1.7 + k * .16
    if ts < 7.0: fx.add(coin(1318 + (k % 4) * 110), ts, .22, -.55)
# camera cuts: swishes
for tc_ in (1.6, 4.6, 6.4, 7.0, 9.6): fx.add(whoosh(.45, tc_ != 6.4, 1.1), tc_ - .05, .7, 0)
# passes (3/4 chase whooshes)
for k in range(5): fx.add(whoosh(.35, False, 1.0), 4.8 + k * .33, .5, .7 if k % 2 else -.7)
# ---- finish: crowd swell, tape, confetti, pass-by, slam
fx.add(hp(noise(int(.25 * SR)), 3000) * env(int(.25 * SR), .001, .1, 6), 10.0, .6, 0)         # tape snap
fx.add(whoosh(.5, False, 1.4), 9.95, .8, .4)
# ---- THUNDER ATTACK
n = int(1.3 * SR); tz = T(n); f = 60 + 900 * (tz / 1.3) ** 2                                  # charge: rising electric buzz
buzz = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + hp(noise(n), 3000) * (np.random.default_rng(3).random(n) > .97) * 2
fx.add(buzz * np.minimum(1, tz / .3) * (.3 + .7 * tz / 1.3), 7.0, .28, .2)
fx.add(lp(noise(int(1.6 * SR)), 120) * env(int(1.6 * SR), .4, 1.2, 1), 7.1, .9, 0)          # storm rumble builds
for k in range(10): fx.add(crackle(.08), 7.15 + k * .11 + rng.random() * .05, .35, .3)
fx.add(whoosh(.35, True, 1.4), 8.1, .8, 0)                                                     # bolt shoots up
crack = hp(noise(int(.35 * SR)), 1500) * env(int(.35 * SR), .0005, .12, 7) * 1.4             # THUNDER CRACK
boom = lp(noise(int(2.2 * SR)), 180) * env(int(2.2 * SR), .01, 1.6, 2.2) * 2.2 + thump(40, 1.2, 2.0)[:int(2.2 * SR)].tolist().__len__() * 0
fx.add(crack, 8.3, 1.0, 0); fx.add(boom, 8.3, 1.0, 0); fx.add(thump(45, 1.0, 2.2), 8.3, 1.0, 0)
zz = int(.7 * SR); tzz = T(zz); zapw = np.sign(np.sin(2 * np.pi * 120 * tzz)) * (np.sin(2 * np.pi * 24 * tzz) > 0)    # electrocution buzz
fx.add((zapw * .6 + bp(noise(zz), 2000, 7000) * .5) * env(zz, .002, .7, 1.5), 8.32, .5, -.3)
fx.add(tone(900, .5, 'sq', .4, .002, 1) * np.linspace(1, .3, int(.5 * SR))[:len(tone(900, .5, 'sq', .4, .002, 1))], 8.95, .15, -.3)
fx.add(thump(70, .3, 1.4), 9.25, .8, -.3)                                                      # sonic hits the ground
fx.add(lp(noise(int(1.2 * SR)), 1500) * env(int(1.2 * SR), .05, 1.0, 2) * .4, 9.3, .3, -.3)   # sizzle

# ---- music: chiptune race beat 160 bpm from 1.6 s to 9.0, then a hanging chord
bpm = 160; step = 60 / bpm / 4
bass = [110, 110, 165, 110, 131, 131, 196, 131, 147, 147, 220, 147, 98, 98, 147, 98]
lead = [[659, 784, 988, 784], [698, 880, 1047, 880], [784, 988, 1175, 988], [587, 740, 880, 740]]
t0 = 1.6; k = 0
while t0 + k * step < 10.3:
    if 7.0 <= t0 + k * step < 9.0: k += 1; continue
    t = t0 + k * step; b = bass[(k // 2) % 16] if True else 110
    fx_ = mus
    if k % 4 == 0: fx_.add(kick(), t, .55, 0)
    if k % 8 == 4: fx_.add(snare(), t, .35, 0)
    fx_.add(hat(k % 4 == 2), t, .28, .2 if k % 2 else -.2)
    fx_.add(tone(b, step * 1.8, 'pulse', .5, .002, 4), t, .38, 0)
    bar = (k // 16) % 4; fx_.add(tone(lead[bar][k % 4] * (2 if (k // 32) % 2 else 1), step * .95, 'sq', .3, .002, 3), t, .24, .25 if k % 2 else -.25)
    if k % 2 == 0: fx_.add(tone(lead[bar][(k // 2) % 4] / 2, step * 1.9, 'sin', .5, .002, 3), t, .2, 0)
    k += 1
# breakdown into slow-mo: filtered

def pika(t0, g=1.0):
    # three squeaky syllables "pi-ka-chu": pitched buzz through vowel formants
    out = []
    for f0, (f1, f2), d in ((620, (330, 2300), .12), (560, (820, 1300), .16), (700, (360, 900), .32)):
        n = int(d * SR); t = T(n); f = f0 * (1 + .08 * np.sin(2 * np.pi * 6 * t)) * (1 + .15 * (t / d) * (1 if d > .3 else -.5))
        x = 2 * ((np.cumsum(f) / SR) % 1) - 1
        y = bp(x, f1 * .7, f1 * 1.4) * 1.2 + bp(x, f2 * .8, f2 * 1.25)
        y *= np.minimum(1, t / .01) * np.minimum(1, (d - t) / .04); out.append(y); out.append(np.zeros(int(.03 * SR)))
    fx.add(np.concatenate(out) * 1.6, t0, g, .3)
pika(.9, .5); pika(10.36, .7)
def syl(f0, fm, d, t0, g):
    n = int(d * SR); t = T(n); f = f0 * (1 + .1 * np.sin(2 * np.pi * 7 * t)) * (1 + .25 * t / d)
    x = 2 * ((np.cumsum(f) / SR) % 1) - 1; y = bp(x, fm[0] * .7, fm[0] * 1.4) * 1.2 + bp(x, fm[1] * .8, fm[1] * 1.25)
    fx.add(y * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .06) * 1.6, t0, g, .3)
syl(620, (330, 2300), .14, 7.2, .7); syl(560, (820, 1300), .26, 7.38, .7)
syl(760, (360, 900), .75, 8.12, .9)
fx.add(thump(55, .9, 1.6) + lp(noise(int(.9 * SR)), 900) * env(int(.9 * SR), .002, .5, 5) * .8, 10.3, .9)
for i, f in enumerate([659, 784, 988, 1319, 988, 1319, 1568]): fx.add(tone(f, .3 if i < 6 else .9, 'sq', .5, .002, 3), 10.3 + i * .12, .22, 0)
fx.add(crowd(2.2, .9), 10.3, .55, 0)
fx.add(crackle(.6), 10.32, .5, .5)
L = fx.l + mus.l; R = fx.r + mus.r
fade = np.clip((DUR - tt) / .6, 0, 1) * np.clip(tt / .05, 0, 1); L *= fade; R *= fade
st = np.stack([L, R], 1)
st /= max(1e-6, np.abs(st).max()) / .9
import os; os.makedirs('audio', exist_ok=True); sf.write('audio/raw.wav', st, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/raw.wav', '-af', 'highpass=f=30,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=4,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'audio/mix.wav'], check=True)
if '--mux' in sys.argv:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'pika.minecraft.mp4', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'pika-sound.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'pika-sound.mp4', '-c:v', 'libx264', '-crf', '28', '-preset', 'fast', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'pika-share.mp4'], check=True)
print('audio ok')
