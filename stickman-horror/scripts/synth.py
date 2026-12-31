"""Shared sound kit: everything is synthesised, nothing is sampled. put(at, sound, gain, pan, reverb)."""
import numpy as np, os, subprocess, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR, D = 48000, float(os.environ.get('DUR', 90)); N = int(SR * D); R = np.random.default_rng(7)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))
tm = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: R.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def env(d, a, r): t = tm(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))
def curve(t, pts): return np.interp(t, *zip(*pts))
def put(at, x, g=1.0, pan=0.0, rv=0.25):
    i = int(at * SR); x = x[:max(0, N - i)]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for b, k in ((dry, 1), (wet, rv)): b[i:i + len(x), 0] += x * g * l * k; b[i:i + len(x), 1] += x * g * r * k
def thud(f=60, d=0.6, click=0.3): t = tm(d); return np.sin(2 * np.pi * (f * t + f * 0.12 * (1 - np.exp(-t * 18)))) * np.exp(-t * 9) + click * lp(nz(d), 900) * np.exp(-t * 45)
def creak(d, f=170, up=1.25):
    # stick-slip: irregular pulse train ringing a wooden body
    t = tm(d); rate = f * 0.22 * (1 + (up - 1) * t / d) * (1 + 0.25 * np.sin(2 * np.pi * 1.7 * t + 1)); ph = np.cumsum(rate) / SR; p = np.diff(np.floor(ph), prepend=0) * R.uniform(0.5, 1, len(t))
    return (bp(p, f * 1.6, f * 3.2) * 7 + bp(p, f * 5, f * 8) * 3) * env(d, d * 0.25, d * 0.35)
def scratch(d, n): 
    o = np.zeros(int(d * SR))
    for k in range(n):
        l = R.uniform(0.07, 0.2); s = bp(nz(l), 1800, 6200) * env(l, 0.015, l * 0.7) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * R.uniform(35, 70) * tm(l)))); i = int((k + R.uniform(0, 0.6)) / n * (len(o) - len(s) - 1)); o[i:i + len(s)] += s * R.uniform(0.5, 1)
    return o
def crack(): t = tm(0.09); return bp(nz(0.09), 700, 4200) * np.exp(-t * 90) + 0.6 * np.sin(2 * np.pi * 310 * t) * np.exp(-t * 80)
def breath(d, lo, hi): return bp(nz(d), lo, hi) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 1.6
def strings(d, f0, dist=0.0, vib=5.5):
    t = tm(d); f = f0(t) if callable(f0) else np.full(len(t), f0); f = f * (1 + 0.006 * np.sin(2 * np.pi * vib * t + R.uniform(0, 6)) + 0.002 * lp(R.standard_normal(len(t)), 9) * 40)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k ** 0.95 for k in range(1, 13)); x += 0.35 * bp(R.standard_normal(len(t)), 1500, 5000)
    x = x * (1 + 0.25 * lp(R.standard_normal(len(t)), 30) * 25 * 0.3); return np.tanh(x * (1 + 6 * dist)) / (1 + dist)
def sting(d=2.6): return sum(strings(d, f, 0.5, R.uniform(5, 8)) for f in (554, 587, 831, 880, 1245, 1319)) / 6 * np.exp(-tm(d) * 1.5)

def moan(d, f): t = tm(d); g = f * (1 - .16 * t / d) * (1 + .012 * np.sin(2 * np.pi * 4.3 * t)); ph = 2 * np.pi * np.cumsum(g) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 9)) + 1.4 * R.standard_normal(len(t)); return (bp(x, 320, 620) + .6 * bp(x, 900, 1300)) * env(d, d * .45, d * .5)
def rise(d): return bp(nz(d), 300, 5200) * (tm(d) / d) ** 3
def bone(at, n, g, pan=0): [put(at + k * R.uniform(.03, .07), crack(), g * R.uniform(.4, 1), pan, .8) for k in range(n)]

def squeak(d, f0, f1): # rusty pivot
    t = tm(d); f = np.interp(t, [0, d * .5, d], [f0, f1, f0 * .9]) * (1 + .02 * np.sin(2 * np.pi * 19 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .5 * np.sin(2.01 * ph) + .35 * np.sin(3.9 * ph)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 43 * t))) * env(d, d * .3, d * .45) + .15 * bp(nz(d), 2500, 6000) * env(d, d * .3, d * .5)
def link(): t = tm(.12); return sum(np.sin(2 * np.pi * f * R.uniform(.95, 1.05) * t) * np.exp(-t * q) for f, q in ((2300, 40), (3710, 55), (5230, 70))) + bp(nz(.12), 2000, 8000) * np.exp(-t * 80)
def note(f, d=2.6, bright=1.0, det=0.0): # felted, slightly wrong piano
    t = tm(d); return sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * (1 + det * np.sin(2 * np.pi * .7 * t)) * t) * np.exp(-t * (1.3 + k * .9)) / k ** (1.5 / bright) for k in range(1, 8)) * np.minimum(1, t / .004)
def box(f, d=1.8, det=.004): t = tm(d); return (np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * 5.2 * t) * det * 60) + .4 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 7) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)) * np.exp(-t * 3.2)
def buzz(d): t = tm(d); return np.sign(np.sin(2 * np.pi * 100 * t)) * bp(nz(d), 800, 6000) * 2 + .4 * np.tanh(3 * np.sin(2 * np.pi * 100 * t))
def finish(out, mute=(), ends=90):
    ir = R.standard_normal((int(2.6 * SR), 2)) * np.exp(-tm(2.6) * 2.7)[:, None]; ir = np.stack([lp(ir[:, i], 3200) for i in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
    mix = dry + np.stack([fftconvolve(wet[:, i], ir[:, i])[:N] for i in (0, 1)], 1) * .55
    for a, b in mute: g = np.interp(tm(D), [a - .03, a, b, b + .02], [1, 0, 0, 1]); mix *= g[:, None]
    mix = np.stack([sosfilt(butter(2, 28, 'high', fs=SR, output='sos'), mix[:, i]) for i in (0, 1)], 1); mix = np.tanh(mix * 1.7) * .89; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]; tmp = out + '.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '256k', out], check=True); import os; os.remove(tmp)
    for s in range(0, int(D), 2): q = mix[s * SR:(s + 2) * SR]; print(s, '%.0f/%.2f' % (20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9), np.abs(q).max()), end=' ')
