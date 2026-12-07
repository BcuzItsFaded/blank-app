#!/usr/bin/env python3
"""Synthesised score + effects for the FF7 story video, under the Kokoro narration.
python audio.py [--mux]   (kit .venv python: numpy+scipy+soundfile)"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy import signal

V = json.load(open("audio/voice.json")); SR = 44100
DUR = round(V[-1]["t"] + V[-1]["dur"] + 2.0, 2); N = int(DUR * SR); rng = np.random.default_rng(7)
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
def noise(n): return rng.standard_normal(n)
def osc(f, n, wave='sin'):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR
    if wave == 'saw': return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if wave == 'tri': return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    return np.sin(ph)
def pad(fs, dur, g=1, cut=1400, a=.8, r=1.2):
    n = int(dur * SR); x = np.zeros(n)
    for f in fs:
        for d in (-.004, 0, .005): x += osc(f * (1 + d), n, 'saw')
    x = lp(x / (len(fs) * 3), cut); t = T(n); e = np.minimum(1, t / a) * np.minimum(1, np.maximum(0, dur - t) / r); return x * e * g
def bell(f, dur=1.6, g=1):
    n = int(dur * SR); t = T(n); return (osc(f, n) + .45 * osc(f * 2.76, n) * np.exp(-t * 3) + .25 * osc(f * 5.4, n) * np.exp(-t * 6)) * env(n, .003, dur, 4) * g
def piano(f, dur=1.8, g=1):
    n = int(dur * SR); t = T(n); return (osc(f, n) + .5 * osc(2 * f, n) * np.exp(-t * 2) + .2 * osc(3 * f, n, 'tri') * np.exp(-t * 4)) * env(n, .004, dur, 3.5) * g
def boom(f0=50, dur=1.6, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.2 * np.exp(-t * 9)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) + lp(noise(n), 400) * env(n, .002, dur * .6, 4) * .8) * g
def timp(f=65, g=1): return boom(f, 1.1, g)
def whoosh(dur=.5, g=1):
    n = int(dur * SR); x = noise(n); k = np.linspace(0, 1, n); y = bp(x, 300, 1500) * (1 - k) + bp(x, 1500, 6000) * k
    return y * np.sin(np.pi * np.clip(T(n) / dur, 0, 1)) ** 1.4 * g
def slash(g=1): n = int(.35 * SR); return (hp(noise(n), 2500) * env(n, .002, .12, 5) + osc(np.linspace(3200, 1800, n), n) * env(n, .001, .25, 5) * .35) * g
def clang(g=1): n = int(1.0 * SR); t = T(n); return sum(osc(f, n) * np.exp(-t * k) for f, k in ((1180, 4), (1730, 5), (2650, 7), (3900, 9))) * .4 * g + hp(noise(n), 3000) * env(n, .001, .05, 6) * g
def shot(g=1): n = int(.25 * SR); return (lp(noise(n), 1800) * env(n, .001, .08, 6) * 1.6 + boom(90, .25, .5)) * g
def crackle(dur, g=1):
    n = int(dur * SR); x = lp(hp(noise(n) * (rng.random(n) > .996), 1500), 6000) * 1.2 + lp(noise(n), 500) * .25
    return x * np.minimum(1, T(n) / .3) * np.minimum(1, (dur - T(n)) / .3) * g
def rumble(dur, g=1, f=40):
    n = int(dur * SR); t = T(n); return (lp(noise(n), 120) * 3 + np.sin(2 * np.pi * f * t) * .5) * np.minimum(1, t / (dur * .5)) * np.minimum(1, (dur - t) / .4) * g
def shimmer(dur, g=1, base=880):
    out = np.zeros(int(dur * SR))
    for k in range(int(dur * 8)):
        f = base * 2 ** (rng.integers(0, 12) / 12) * (2 if rng.random() > .5 else 1); x = bell(f, .7, .2); i = int(k / 8 * SR); j = min(len(out), i + len(x)); out[i:j] += x[:j - i]
    return out * np.sin(np.pi * np.clip(T(len(out)) / dur, 0, 1)) * g

LS = lambda i: 0 if i == 0 else V[i]['t']; LE = lambda i: V[i + 1]['t'] if i + 1 < len(V) else DUR
ST = lambda l, f: LS(l) + f * (LE(l) - LS(l))
def W(i, s): v = V[i]; k = v['text'].find(s); assert k >= 0, s; return v['t'] + v['dur'] * (k / len(v['text'])) * .98

vo, mus, fx = Bus(), Bus(), Bus()
for v in V:
    x, sr = sf.read(f"audio/v{v['i']}.wav")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = signal.resample_poly(x, SR, sr)
    vo.add(x, v['t'])
vox = lp(np.abs(vo.l + vo.r), 4); vox = np.clip(vox / (vox.max() * .35), 0, 1)

# ---------------- score. Chord = (root Hz list). D minor world; F major at the end.
Dm = [146.8, 174.6, 220.0]; Bb = [116.5, 146.8, 174.6]; F = [174.6, 220.0, 261.6]; C = [130.8, 164.8, 196.0]; Gm = [98.0, 146.8, 196.0]; A7 = [110.0, 138.6, 164.8]
prog_dark = [Dm, Bb, Gm, A7]; prog_mid = [Dm, Bb, F, C]; prog_end = [F, C, Dm, Bb]
SEC = [  # (start, end, progression, bar seconds, pulse?, gain)
    (0.0, ST(2, 0), prog_dark, 4.0, False, .9),
    (ST(2, 0), ST(13, .45), prog_mid, 2.4, True, 1.0),
    (ST(13, .45), ST(13, .82), None, 0, False, 0),       # Aerith: silence under the stab
    (ST(13, .82), ST(15, 0), [Dm, Bb, F, A7], 3.2, False, .7),  # soft piano lament
    (ST(15, 0), ST(20, 0), prog_dark, 2.4, True, .9),
    (ST(20, 0), ST(23, 0), prog_dark, 1.6, True, 1.15),  # crater + meteor: big drums
    (ST(23, 0), DUR, prog_end, 3.2, False, .9),          # dawn, hope
]
for si, (t0, t1, prog, bar, pulse, g) in enumerate(SEC):
    if not prog: continue
    t, b = t0, 0
    while t < t1 - .2:
        ch = prog[b % len(prog)]; d = min(bar, t1 - t) + .9
        mus.add(pad([f for f in ch] + [ch[0] / 2], d, .5 * g, 900 if si != 6 else 1600, .4, .9), t, 1)
        mus.add(osc(ch[0] / 2, int(d * SR), 'tri') * np.minimum(1, T(int(d * SR)) / .3) * np.minimum(1, (d - T(int(d * SR))) / .6) * .35 * g, t, 1)
        if si == 3 or si == 6:  # piano / bells arpeggio, gentle
            for k, f in enumerate([ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[1] * 4 if si == 6 else ch[2] * 2 * 1.5]):
                if t + k * bar / 4 < t1: mus.add(piano(f, 2.2, .22 * g) if si == 3 else bell(f, 1.8, .14 * g), t + k * bar / 4, 1, (-.3, .3)[k % 2])
        elif pulse:
            steps = 8; sp = bar / steps
            for k in range(steps):
                tt = t + k * sp
                if tt >= t1: break
                f = ch[(k * 2) % 3] * (4 if k % 4 == 3 else 2)
                mus.add(osc(f, int(sp * .9 * SR), 'tri') * env(int(sp * .9 * SR), .003, sp, 4) * .14 * g, tt, 1, (-.35, .35)[k % 2])
                if k % 4 == 0: mus.add(timp(ch[0] / 2.25, .45 * g), tt, 1)
                if si == 5 and k % 2 == 1: mus.add(hp(noise(int(.12 * SR)), 1200) * env(int(.12 * SR), .001, .08, 5) * .3, tt, 1)
        b += 1; t += bar
# intro choir-ish drone
n = int(ST(2, 0) * SR); mus.add(lp(noise(n), 300) * .08 + osc(73.4, n) * .25 * np.minimum(1, T(n) / 3), 0, 1)
mus.l *= (1 - .6 * vox); mus.r *= (1 - .6 * vox)

# ---------------- effects
cuts = sorted({round(x, 2) for x in [ST(l, f) for l, f in [(0, .52), (2, 0), (2, .5), (3, 0), (3, .5), (4, 0), (4, .56), (5, 0), (6, 0), (6, .6), (7, 0), (7, .5), (8, 0), (8, .52), (9, 0), (10, 0), (11, 0), (12, 0), (15, 0), (16, 0), (17, 0), (17, .48), (18, 0), (19, 0), (20, 0), (21, 0), (22, 0), (22, .5), (24, 0), (25, .2), (25, .38), (25, .56), (25, .74), (26, 0)]]})
for c in cuts: fx.add(whoosh(.5, .35), c - .3, 1)
fx.add(crackle(ST(1, 0) - ST(0, .52), .5), ST(0, .52), 1); fx.add(boom(40, 2.4, .6), W(0, 'god'), 1)
fx.add(boom(36, 3.0, .7), ST(1, 0) + .1, 1); fx.add(bell(587, 3, .25), ST(1, 0) + .2, 1); fx.add(bell(880, 3, .18), ST(1, 0) + .5, 1)
fx.add(rumble(ST(3, .5) - ST(3, 0), .25, 55), ST(3, 0), 1)                                       # train
for k in range(8): fx.add(lp(noise(int(.08 * SR)), 900) * env(int(.08 * SR), .001, .06, 5) * .5, ST(3, .1) + k * .42, 1)
for k in range(6): fx.add(osc(1200, int(.08 * SR), 'tri') * env(int(.08 * SR), .001, .08, 3) * .2, ST(4, .2) + k * .45, 1)  # bomb beep
fx.add(boom(32, 3.5, 1.4), ST(4, .56), 1); fx.add(rumble(3.0, .5), ST(4, .58), 1); fx.add(crackle(4.0, .7), ST(5, 0), 1)
fx.add(shimmer(3.0, .25, 1046), ST(6, .05), 1)                                                   # church
fx.add(slash(.4), ST(7, .52), 1); fx.add(boom(45, 2.0, .5), ST(7, .52), 1)
n = int((ST(9, 0) - ST(8, 0)) * SR); fx.add(lp(noise(n), 200) * .3 * np.sin(np.pi * T(n) / (n / SR)), ST(8, 0), 1)  # lab hum
fx.add(crackle(ST(10, 0) - ST(9, 0), .9), ST(9, 0), 1)
fx.add(rumble(ST(11, 0) - ST(10, 0), .7, 32), ST(10, 0), 1)
fx.add(shimmer(ST(12, 0) - ST(11, 0), .25, 659), ST(11, 0), 1)
fx.add(shimmer(ST(13, 0) - ST(12, 0) + 2, .3, 1318), ST(12, 0), 1)
hit = ST(13, .52); fx.add(whoosh(1.2, .6), hit - 1.2, 1); fx.add(slash(1.0), hit, 1); fx.add(boom(60, 1.0, .5), hit, 1)
fx.add(shimmer(3.0, .2, 880), ST(14, 0), 1)
fx.add(clang(.8), ST(16, .5), 1); fx.add(slash(.6), ST(16, .48), 1); fx.add(boom(40, 2.5, .6), ST(16, .6), 1)
n = int((ST(17, .48) - ST(17, 0)) * SR); fx.add(lp(noise(n), 220) * .3, ST(17, 0), 1)
for k in range(14): fx.add(shot(.5), ST(17, .5) + k * .19 + rng.random() * .05, 1, rng.uniform(-.6, .6))
for k in range(8): fx.add(osc(np.linspace(200, 2000, int(.1 * SR)), int(.1 * SR), 'tri') * env(int(.1 * SR), .002, .1, 4) * .25, ST(18, .3) + k * .3, 1, rng.uniform(-.5, .5))  # glitch flicker
fx.add(shimmer(ST(20, 0) - ST(19, 0), .25, 784), ST(19, 0), 1)
fx.add(slash(.8), ST(20, .55), 1); fx.add(clang(.9), ST(20, .6), 1); fx.add(boom(45, 1.8, .8), ST(20, .6), 1)
fx.add(rumble(ST(22, 0) - ST(21, 0) + .5, 1.0, 30), ST(21, 0), 1); fx.add(crackle(ST(22, 0) - ST(21, 0), .5), ST(21, 0), 1)
n = int((ST(22, .5) - ST(22, 0)) * SR); fx.add(osc(np.linspace(110, 880, n), n) * np.linspace(0, 1, n) * .2 + shimmer(n / SR, .35, 1046)[:n], ST(22, 0), 1)
fx.add(boom(36, 3.0, .7), ST(22, .5), 1); fx.add(shimmer(3.0, .3, 1318), ST(22, .5), 1)
for k in range(10): f0 = 2400 + rng.random() * 1200; n = int(.12 * SR); fx.add(osc(np.linspace(f0, f0 * 1.3, n), n) * env(n, .005, .12, 3) * .12, ST(23, .1) + k * .55 + rng.random() * .2, 1, rng.uniform(-.7, .7))  # birds
fx.add(lp(noise(int(6 * SR)), 600) * .08, ST(23, 0), 1)  # breeze
for i, (l, f) in enumerate([(25, 0), (25, .2), (25, .38), (25, .56), (25, .74)]): fx.add(timp(55, .7), ST(l, f) + .05, 1)
fx.add(boom(36, 4.0, .8), ST(26, 0), 1); fx.add(bell(698, 4, .25), ST(26, 0) + .2, 1); fx.add(bell(1046, 4, .2), ST(26, 0) + .5, 1)

L = vo.l * 1.7 + fx.l * .5 + mus.l * .5; R = vo.r * 1.7 + fx.r * .5 + mus.r * .5
tt = T(N); fade = np.clip((DUR - tt) / 1.6, 0, 1) * np.clip(tt / .05, 0, 1); L *= fade; R *= fade
stt = np.stack([L, R], 1); stt /= max(1e-6, np.abs(stt).max()) / .9
os.makedirs('audio', exist_ok=True); sf.write('audio/raw.wav', stt, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/raw.wav', '-af', 'highpass=f=30,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'audio/mix.wav'], check=True)
if '--mux' in sys.argv:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ff7.lowpoly.mp4', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'ff7-sound.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ff7-sound.mp4', '-c:v', 'libx264', '-crf', '28', '-preset', 'fast', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'ff7-share.mp4'], check=True)
print('audio ok', DUR)
