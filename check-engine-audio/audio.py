"""Procedural score + SFX + Kokoro narration mix for 'Check Engine' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 61.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
T = np.arange(N) / SR

# ------------------------------------------------------------------ primitives
def tarr(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def sine(f, d): return np.sin(2 * np.pi * f * tarr(d))
def gsine(f0, f1, d, curve=1.0):
    t = tarr(d); u = (t / d) ** curve; f = f0 + (f1 - f0) * u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def gsaw(f0, f1, d, curve=1.0):
    t = tarr(d); u = (t / d) ** curve; f = f0 + (f1 - f0) * u
    return signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, min(fc, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, f0, f1, o=2): return signal.sosfilt(signal.butter(o, [f0, min(f1, SR * .45)], 'band', fs=SR, output='sos'), x)
def env(d, a=.005, dec=.2, curve=1.0):
    t = tarr(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / dec)
    return e
def fade(x, a=.005, b=.01):
    n = len(x); e = np.ones(n); na, nb = int(a * SR), int(b * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nb: e[-nb:] *= np.linspace(1, 0, nb)
    return x * e
def ramp(x, g0, g1): return x * np.linspace(g0, g1, len(x))

def mixn(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o

def bus(): return np.zeros((N, 2))
def place(b, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[: N - i]
    th = (pan + 1) * np.pi / 4
    b[i:i + len(x), 0] += x * g * np.cos(th)
    b[i:i + len(x), 1] += x * g * np.sin(th)
def place_pan(b, x, t, g, p0, p1):
    """place a mono sound whose pan moves from p0 to p1"""
    i = int(t * SR)
    if i >= N: return
    x = x[: N - i]; p = np.linspace(p0, p1, len(x)); th = (p + 1) * np.pi / 4
    b[i:i + len(x), 0] += x * g * np.cos(th); b[i:i + len(x), 1] += x * g * np.sin(th)

def reverb(b, wet=.25, rt=2.2, damp=3500):
    n = int(rt * SR); t = np.arange(n) / SR
    out = np.zeros_like(b)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 6.9 / rt)
        ir = lp(ir, damp, 1); ir[0] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, ch] = signal.fftconvolve(b[:, ch], ir)[:N]
    return b * (1 - wet * .5) + out * wet

# ------------------------------------------------------------------ SFX voices
def footstep(g=1.0):
    d = .09; x = lp(noise(d), 700, 2) * env(d, .002, .025) + sine(95, d) * env(d, .002, .03) * .6
    return x * g
def whoosh(d, f0, f1, g=1.0, peak=.45):
    x = noise(d); t = tarr(d); u = t / d
    fc = f0 * (f1 / f0) ** u
    out = np.zeros_like(x); step = 512
    for i in range(0, len(x), step):
        c = fc[min(i, len(fc) - 1)]
        seg = x[i:i + step + 64]
        out[i:i + step] = signal.sosfilt(signal.butter(2, [max(60, c * .6), min(c * 1.5, SR * .45)], 'band', fs=SR, output='sos'), seg)[:min(step, len(out) - i)]
    e = np.where(u < peak, (u / peak) ** 1.5, ((1 - u) / (1 - peak)) ** 1.5)
    return out * e * g
def impact(g=1.0, d=1.2, f0=130, f1=32):
    x = gsine(f0, f1, d, .35) * env(d, .002, d / 4) + lp(noise(d), 500, 2) * env(d, .001, d / 6) * .7
    tr = hp(noise(.05), 2000) * env(.05, .001, .01) * .5; x[:len(tr)] += tr
    return x * g
def clang(g=1.0, d=2.2):
    t = tarr(d); x = np.zeros_like(t)
    for f, a, dec in [(310, 1, .9), (562, .8, .7), (873, .7, .55), (1310, .5, .4), (1960, .4, .3), (2740, .25, .2), (3900, .15, .14)]:
        x += a * np.sin(2 * np.pi * f * t * (1 + .002 * np.sin(5 * t))) * np.exp(-t / dec)
    k = int(.08 * SR); x[:k] += hp(noise(.08), 1200) * np.exp(-tarr(.08) / .02) * 1.2
    return x / 2.6 * g
def thud(g=1.0, d=.5):
    return (lp(noise(d), 260, 2) * env(d, .002, .09) + sine(62, d) * env(d, .002, .14)) * g
def click(g=1.0):
    d = .03; return hp(noise(d), 2500) * env(d, .0005, .006) * g
def clunk(g=1.0):
    t = thud(1.0, .25); c = np.pad(click(.9), (0, len(t) - int(.03 * SR)))
    return (t + c) * g
def zap(d=.06, g=1.0):
    return hp(noise(d), 1500) * env(d, .0005, d / 3) * g
def buzz(d, f=50, g=1.0, flick=0):
    t = tarr(d); x = signal.sawtooth(2 * np.pi * f * t) * .6 + signal.square(2 * np.pi * f * 2 * t) * .3 + hp(noise(d), 1500) * .05
    x = np.tanh(x * 1.6)
    if flick: x *= 1 - .6 * (np.sin(2 * np.pi * flick * t) > 0.2)
    return lp(x, 3500, 1) * g
def engine(d, f0, f1, g=1.0, curve=.7):
    t = tarr(d); base = gsaw(f0, f1, d, curve)
    x = base + .6 * gsaw(f0 * 2.01, f1 * 2.01, d, curve) + .3 * gsaw(f0 * 3.02, f1 * 3.02, d, curve)
    x *= (1 + .35 * np.sin(2 * np.pi * (14 + f0 / 6) * t))      # firing roughness
    x = lp(np.tanh(x * 1.4), 1100, 2) + lp(noise(d), 300, 2) * .25
    return x * g
def rattle(d, g=1.0):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 22)):
        t0 = rng.uniform(0, d - .06); n = int(.06 * SR)
        f = rng.uniform(900, 3200)
        x[int(t0 * SR):int(t0 * SR) + n] += (np.sin(2 * np.pi * f * tarr(.06)) * .5 + hp(noise(.06), 1800) * .5) * env(.06, .001, .018) * rng.uniform(.3, 1)
    return x * g
def glass(d, g=1.0, density=70):
    x = np.zeros(int(d * SR)) + hp(noise(d), 4000) * env(d, .002, d / 5) * .25
    for k in range(int(d * density)):
        t0 = rng.uniform(0, d * .85) ** 1 * (rng.uniform(.2, 1)); f = rng.uniform(2500, 9000); dd = rng.uniform(.04, .18)
        n = int(dd * SR); i = int(t0 * SR)
        if i + n > len(x): continue
        x[i:i + n] += np.sin(2 * np.pi * f * tarr(dd)) * env(dd, .0005, dd / 4) * rng.uniform(.1, .5) * np.exp(-t0 / (d * .5))
    return x * g
def heartbeat(g=1.0, dub=False):
    d = .38; x = gsine(62 if not dub else 54, 38, d, .5) * env(d, .004, .11) + lp(noise(d), 160, 2) * env(d, .002, .05) * .5
    return x * g
def bell(f, d=1.8, g=1.0):
    t = tarr(d); x = np.zeros_like(t)
    for m, a, dec in [(1, 1, 1.1), (2.76, .35, .5), (5.4, .15, .25), (8.9, .06, .12)]:
        x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / dec)
    return x * np.minimum(1, t / .004) * g
def pluck(f, d=.5, cutoff=1400, g=1.0):
    x = signal.sawtooth(2 * np.pi * f * tarr(d)) + .5 * signal.sawtooth(2 * np.pi * f * 1.005 * tarr(d))
    return lp(x, cutoff, 2) * env(d, .004, d / 3.2) * g
def delay(x, t=.375, fb=.38, taps=5):
    out = x.copy()
    for k in range(1, taps + 1):
        s = int(t * k * SR); amp = fb ** k
        out = np.pad(out, (0, max(0, s + len(x) - len(out))))
        out[s:s + len(x)] += x * amp
    return out
def kick(g=1.0):
    x = gsine(120, 42, .35, .3) * env(.35, .001, .1); tr = lp(noise(.02), 3000) * env(.02, .0005, .004) * .4; x[:len(tr)] += tr
    return x * g
def snare(g=1.0): return (hp(noise(.22), 1200) * env(.22, .001, .06) * .8 + sine(190, .22) * env(.22, .001, .05) * .5) * g
def hat(g=1.0): return hp(noise(.07), 7000) * env(.07, .0005, .018) * g

# ------------------------------------------------------------------ buses
SFX, MUS, VOX = bus(), bus(), bus()

# ======================= SFX timeline =======================================
# --- Scene 1 (0–10): the aisle trap
place(SFX, whoosh(1.2, 300, 3000, .35, .8), .15, 1, 0)
place(SFX, bell(146.8, 3.5, .45), .25, 1, 0)
for i in range(4):
    t0 = 1.3 + i * .22
    for k, tt in enumerate(np.arange(t0, t0 + 3.0, .34)):
        place_pan(SFX, footstep(rng.uniform(.5, .8) * (.9 if k % 2 else 1)), tt + i * .03, .30, .75 - i * .05, .35 - i * .1)
place(SFX, whoosh(.32, 400, 2200, .6, .4) + lp(noise(.32), 400) * .4, 5.0, .5, .55)       # door slide
place(SFX, clang(1.0, 2.6), 5.3, .9, .5); place(SFX, impact(1.0, 1.4, 110, 30), 5.3, .9, .3)
place(SFX, clunk(1.0), 5.33, .7, .6); place(SFX, click(1), 5.34, .5, .6); place(SFX, click(1), 5.44, .4, .6)
place(SFX, buzz(4.0, 100, .1, 7), 5.6, 1, 0)
for tt in (6.075, 6.825, 7.575, 8.325):
    place(SFX, (gsine(95, 55, .5, .5) * env(.5, .01, .16) + lp(noise(.5), 180) * env(.5, .01, .08) * .4), tt - .05, .55, 0)
place(SFX, impact(1.0, 1.6, 90, 28), 6.9, .7, 0)
# --- Scene 2 (10–20): missiles + headlights
for i in range(16):
    f0 = rng.uniform(2200, 3600); place_pan(SFX, whoosh(rng.uniform(.6, .9), f0, f0 * .28, 1, .5), 11.1 + i * .16, .16, .7, -.6)
place(SFX, thud(1, .5), 12.0, .6, -.5); place(SFX, thud(1, .5), 13.4, .6, -.3)
for tt in (11.9, 12.6, 13.3, 13.9): place(SFX, whoosh(.28, 600, 200, .5, .3), tt, .3, -.6)
for i in range(4):
    tt = 14.6 + i * .4; px = .15 + i * .2
    place(SFX, clunk(1.0), tt, .65, px); place(SFX, buzz(.45, 120, .2, 18), tt, 1, px)
    place(SFX, engine(5.2 - i * .4, 46 + i * 2, 54 + i * 3, 1, .5) * np.minimum(1, tarr(5.2 - i * .4) / .5), tt + .1, .22, px)
place(SFX, engine(1.8, 55, 170, 1, .6), 15.0, .35, .5)               # VRRROOOM rev
place(SFX, engine(2.4, 170, 70, 1, .4), 16.8, .3, .5)
place(SFX, impact(1, 2.0, 100, 30), 14.6, .8, 0)
# --- Scene 3 (20–30): oil, hubcaps, carts
for k, tt in enumerate(np.arange(20.3, 21.4, .22)): place_pan(SFX, footstep(1), tt, .3, .8, .5)
place_pan(SFX, bp(noise(1.8), 400, 2200) * env(1.8, .08, .7) * 1.6 + gsine(1300, 700, 1.8) * env(1.8, .02, .5) * .1, 21.5, .38, .6, -.5)
for k in range(14): place(SFX, bp(noise(.05), 500, 2500) * env(.05, .001, .012), 21.6 + k * .07 + rng.uniform(0, .03), .3, rng.uniform(-.6, .6))
for i in range(4):
    t0 = 21.2 + i * .65
    ring = sum(np.sin(2 * np.pi * f * tarr(2.0)) * a for f, a in [(900, 1), (1480, .7), (2300, .45)]) * env(2.0, .003, .35) * (.6 + .4 * np.sin(2 * np.pi * 13 * tarr(2.0)))
    place_pan(SFX, ring * .35 + lp(noise(2.0), 500) * .5 * (.5 + .5 * np.sin(2 * np.pi * 11 * tarr(2.0))), t0, .35, .8, -.8)
    place_pan(SFX, rattle(1.8, .5), t0, .25, .8, -.8)
for i in range(4):
    t0 = 22.2 + i * .12; d = 2.5 - i * .1
    x = bp(noise(d), 160, 900) * (.6 + .4 * np.sin(2 * np.pi * 17 * tarr(d))) + rattle(d, .3)
    place_pan(SFX, ramp(x, .15, 1.0), t0, .3, .85, .2)
for k, tt in enumerate(np.arange(21.2, 24.5, .22)): place_pan(SFX, footstep(1), tt, .28, .85, .2)
place(SFX, whoosh(.45, 700, 3000, .6, .35), 24.5, .45, 0)
place(SFX, impact(1, 1.6, 120, 30), 25.0, 1.0, 0); place(SFX, clang(1, 2.2), 25.0, .75, -.1); place(SFX, rattle(1.4, 1), 25.05, .5, 0)
place(SFX, hp(noise(.7), 3000) * env(.7, .002, .25), 25.0, .3, 0)
for tt, gg in [(25.18, .6), (25.46, .45), (25.75, .3)]: place(SFX, thud(1, .35), tt, gg, rng.uniform(-.4, .1))
place_pan(SFX, ramp(bp(noise(2.2), 160, 900) * (.6 + .4 * np.sin(2 * np.pi * 17 * tarr(2.2))), 1, 0), 25.0, .3, 0, -.8)
# --- Scene 4 (30–40): swing, surge, boom
for i in range(4):
    for tt in np.arange(30.0 + i * .08, 31.2, .3): place_pan(SFX, footstep(1), tt, .22, -.7 + i * .35, -.3 + i * .35)
place_pan(SFX, whoosh(1.3, 500, 2600, .6, .8), 31.6, .35, .9, -.5)
place(SFX, whoosh(.16, 2800, 700, .9, .3), 32.88, .8, -.5)
place(SFX, mixn(hp(noise(.2), 1800) * env(.2, .001, .05), lp(noise(.4), 300) * env(.4, .001, .1), sine(180, .2) * env(.2, .001, .05) * .7), 32.95, 1.0, -.5)
place(SFX, impact(1, 1.2, 160, 45), 32.95, .8, -.4); place(SFX, glass(.7, .5, 40), 33.0, .3, -.3)
place(SFX, bp(noise(.6), 2000, 7000) * env(.6, .02, .25), 33.7, .25, .3)
place(SFX, clang(1, .7)[:int(.5 * SR)], 34.3, .3, .5); place(SFX, clang(1, .7)[:int(.5 * SR)], 34.55, .3, .5)
place(SFX, thud(1, .3), 34.3, .4, .5); place(SFX, clunk(1), 34.8, .5, .5)
x = buzz(1.65, 50, 1.0, 0); place(SFX, ramp(x, .08, 1.0) * (1 - .55 * (np.sin(2 * np.pi * np.linspace(6, 26, len(x)).cumsum() / len(x) * 1.65) > .2)), 34.8, .35, .5)
for k in range(14): place(SFX, zap(rng.uniform(.04, .1), 1), 34.85 + k * .115 + rng.uniform(0, .05), rng.uniform(.25, .5), rng.uniform(.2, .8))
place(SFX, impact(1, 3.0, 110, 26), 36.4, 1.1, 0); place(SFX, lp(noise(2.2), 900) * env(2.2, .002, .6), 36.4, .6, 0)
place(SFX, glass(2.4, 1.0, 120), 36.4, .5, .3)
place(SFX, sine(6400, 2.6) * np.linspace(1, 0, int(2.6 * SR)) ** 2 * np.minimum(1, tarr(2.6) / .3), 36.5, .05, 0)
# --- Scene 5 (40–50): dive, silence, heartbeat
for i in range(4):
    t0 = 40.6 + i * .12
    place(SFX, whoosh(.9, 700, 2400, .6, .45), t0, .32, -.3 + i * .25)
    place(SFX, thud(1, .4), t0 + .9, .6, -.3 + i * .25)
place(SFX, glass(2.4, .6, 36), 40.1, .22, -.5)
place(SFX, thud(1, .6), 41.95, .4, 0)
place(SFX, ramp(buzz(.8, 120, 1, 22), 1, .2), 43.3, .35, -.6)
place(SFX, gsine(900, 60, .8, .5) * env(.8, .02, .35), 43.3, .18, -.6)
place(SFX, thud(1, .5) + impact(1, .6, 70, 30)[:int(.5 * SR)], 44.1, .5, -.6)
amb = lp(noise(6.2), 260, 2) * .1; amb *= np.minimum(1, tarr(6.2) / 1.2) * np.minimum(1, (6.2 - tarr(6.2)) / .8)
place(SFX, amb, 44.1, 1, 0); place(SFX, bp(noise(6.2), 200, 700) * .015, 44.1, 1, 0)
for (a, b2) in [(44.8, 45.45), (46.4, 47.05), (48.0, 48.65)]:
    place(SFX, heartbeat(1.0), a, 1.0, 0); place(SFX, heartbeat(1.0, True), b2, .8, 0)
    for tt in (a, b2): place(SFX, lp(noise(.8), 110) * env(.8, .01, .28) * .5, tt, .5, 0)
# --- Scene 6 (50–60): the twist
for i in range(4):
    for tt in np.arange(50.2 + i * .15, 52.8, .2): place_pan(SFX, footstep(1), tt, .22, -.7 + i * .15, .1)
for i in range(4):
    place(SFX, clang(1, .6)[:int(.35 * SR)] * .6, 53.1 + i * .08 + .12, .3, .3)
place(SFX, rattle(.9, 1), 53.3, .45, .4); place(SFX, rattle(.9, 1), 54.1, .45, .4)
place(SFX, thud(1, .3), 53.45, .3, .3); place(SFX, thud(1, .3), 54.25, .3, .3)
for k in range(18): place(SFX, sine(600 + k * 42, .06) * env(.06, .002, .02), 55.3 + k * .095, .1, 0)
place(SFX, bp(noise(1.7), 800, 4500) * np.linspace(.2, 1, int(1.7 * SR)) * .5 + gsine(180, 520, 1.7) * .08, 55.4, .3, .2)
place(SFX, impact(1, 1.2, 90, 40), 55.5, .5, 0)
for k in range(11): place(SFX, zap(.07, 1), 57.1 + k * .1636, .45, rng.uniform(-.2, .2))
place(SFX, ramp(buzz(1.8, 100, 1, 14), .1, 1.0), 57.1, .25, 0)
place(SFX, buzz(3.3, 120, 1, 0) * np.linspace(1, .5, int(3.3 * SR)), 58.0, .12, 0)
place(SFX, impact(1, 3.6, 95, 24), 57.3, 1.1, 0)
place(SFX, gsine(60, 28, 3, .5) * env(3, .05, 1.2), 58.9, .6, 0)

# ======================= Music ==============================================
def curve(pts):  # (time, level) pairs → per-sample envelope
    ts, ls = zip(*pts); return np.interp(T, ts, ls)
def tone_bed(freqs, wave='saw', detune=.003, cutoff=900):
    x = np.zeros(N)
    for f in freqs:
        for dt in (-detune, 0, detune):
            ph = 2 * np.pi * f * (1 + dt) * T
            x += (signal.sawtooth(ph) if wave == 'saw' else np.sin(ph))
    return lp(x / (len(freqs) * 3), cutoff, 2)
# drone
drone = lp(sine(36.71, DUR) * 1.0 + sine(55.0, DUR) * .6 + lp(signal.sawtooth(2 * np.pi * 73.42 * T), 260, 2) * .5, 300, 2)
drone *= (1 + .18 * np.sin(2 * np.pi * .13 * T))
drone *= curve([(0, 0), (1.5, .35), (5.2, .35), (5.4, .1), (9, .3), (14, .35), (14.6, .55), (20, .45), (25, .55), (30, .5), (36.3, .5), (36.4, .9), (39.5, .35), (44, .25), (44.1, .12), (50, .15), (57, .5), (57.3, .9), (59, .5), (60.5, 0)])
# dark pad (Dm add9 with a b2 smear)
pad = tone_bed([146.83, 174.61, 220.0, 261.63, 329.63], 'saw', .004, 700)
pad *= (1 + .25 * np.sin(2 * np.pi * .21 * T))
pad *= curve([(0, 0), (2, .0), (6, .22), (10, .12), (12, .2), (14.5, .35), (20, .3), (26, .25), (31, .3), (36.3, .45), (36.4, .05), (39.5, .3), (43.5, .35), (44.1, .0), (49.5, .0), (53, .25), (56, .5), (57.1, .0), (57.3, .55), (59.2, .5), (60.6, 0)])
pad2 = tone_bed([155.56, 233.08, 277.18], 'saw', .006, 600) * curve([(0, 0), (55, 0), (57, .35), (59.2, .35), (60.4, 0)])
MUSIC_BED = np.stack([drone * .9 + pad * .7 + pad2 * .6] * 2, axis=1)
MUS += MUSIC_BED
# S1 music-box lullaby (breaks at the slam)
notes = [587.33, 698.46, 880.0, 698.46, 587.33, 698.46, 830.61, 0, 880.0, 698.46, 783.99, 659.26]
box = np.zeros(N)
for k, f in enumerate(notes):
    t = .7 + k * .42
    if f and t < 5.2: box[int(t * SR):int(t * SR) + int(1.8 * SR)] += bell(f, 1.8, .5)[:int(1.8 * SR)][:N - int(t * SR)]
box = delay(box, .42, .35, 4)[:N]
place(MUS, box, 0, .22, -.15)
# S2 ostinato + riser
osc = np.zeros(N)
steps = [73.42, 73.42, 87.31, 73.42, 73.42, 98.0, 87.31, 73.42]
for k in range(int((19.7 - 11.2) / .25)):
    t = 11.2 + k * .25; f = steps[k % 8]; g = .5 + .5 * min(1, (t - 11.2) / 4)
    seg = pluck(f, .3, 500 + (t - 11.2) * 90, g)[:N - int(t * SR)]; osc[int(t * SR):int(t * SR) + len(seg)] += seg
place(MUS, osc, 0, .38, 0)
riser = bp(noise(2.0), 300, 7000, 1) * np.linspace(0, 1, int(2.0 * SR)) ** 2.5
place(MUS, riser, 12.55, .3, 0)
place(MUS, gsaw(80, 400, 2.0, 2.0) * np.linspace(0, 1, int(2.0 * SR)) ** 2 * .3, 12.6, .22, 0)
# S3 drums + bass chase
bl = [73.42, 73.42, 98.0, 73.42, 87.31, 73.42, 65.41, 73.42]
dr = np.zeros(N)
for k, t in enumerate(np.arange(20.5, 29.7, .25)):
    beat = k % 4; half = 25.1 < t
    amp = .55 if half else 1.0
    def put(x, tt, g):
        i = int(tt * SR); x = x[:N - i]; dr[i:i + len(x)] += x * g
    if beat == 0 and not (24.8 < t < 25.1): put(kick(), t, amp)
    if beat == 2 and not (24.8 < t < 25.1): put(snare(), t, amp * .8)
    if beat in (1, 3) and not (24.8 < t < 25.1): put(hat(), t, amp * .5)
    if beat in (0, 2) and not (24.8 < t < 25.1): put(hat(), t + .125, amp * .35)
    if not (24.9 < t < 25.1): put(pluck(bl[k % 8], .22, 650, 1), t, amp * .8 * .5)
place(MUS, dr, 0, .5, 0)
# S4 arpeggio build to the boom
arp = np.zeros(N); an = [146.83, 174.61, 220.0, 293.66, 220.0, 174.61, 130.81, 164.81]
for k, t in enumerate(np.arange(30.3, 36.35, .125)):
    seg = pluck(an[k % 8] * (2 if 34.8 < t else 1), .2, 700 + (t - 30.3) * 260, .5 + min(.7, (t - 30.3) / 6))[:N - int(t * SR)]
    arp[int(t * SR):int(t * SR) + len(seg)] += seg
place(MUS, arp, 0, .4, 0)
r2 = bp(noise(1.6), 400, 9000, 1) * np.linspace(0, 1, int(1.6 * SR)) ** 2.2
place(MUS, r2, 34.8, .38, 0)
place(MUS, gsaw(90, 700, 1.6, 2.0) * np.linspace(0, 1, int(1.6 * SR)) ** 2 * .3, 34.8, .26, 0)
place(MUS, impact(1, 3.4, 90, 22), 36.4, .8, 0)
place(MUS, bell(73.42, 5.0, .8), 36.4, .35, 0)
# S5 reversed cymbal into silence + cold single notes
rc = hp(noise(1.3), 3500)[::-1] * np.linspace(0, 1, int(1.3 * SR)) ** 2.2
place(MUS, rc, 42.7, .22, 0)
for tt, f in [(46.2, 293.66), (48.6, 277.18), (49.4, 220.0)]:
    place(MUS, bell(f, 3.0, .6), tt, .1, .25)
# S6 pulse + dissonant swell + final gong
for k, tt in enumerate(np.arange(50.3, 57.0, 1.0)):
    place(MUS, gsine(55, 36, .9, .4) * env(.9, .01, .3), tt, .2 + k * .04, 0)
place(MUS, bp(noise(2.0), 300, 6000, 1) * np.linspace(0, 1, int(2.0 * SR)) ** 2.4, 55.2, .24, 0)
place(MUS, bell(116.54, 4.0, .9), 57.3, .35, 0); place(MUS, bell(155.56, 4.0, .6), 57.3, .22, .2)
place(MUS, bell(73.42, 5.0, 1.0), 59.0, .3, 0)

# ======================= Voice (Kokoro) =====================================
meta = json.load(open('vo/meta.json'))
PLACE = {'l1a': 1.9, 'l1b': 6.3, 'l2a': 11.2, 'l2b': 17.0, 'l3': 21.1, 'l4': 31.0, 'l5': 45.5, 'l6': 54.0, 'l7': 57.6}
for name, t in PLACE.items():
    x, sr = sf.read(f'vo/{name}.wav')
    x = signal.resample_poly(x, SR, sr) if sr != SR else x
    x = hp(x, 90, 2)
    x = x / (np.max(np.abs(x)) + 1e-9) * .9
    place(VOX, fade(x, .01, .08), t, 1.0, 0)
    print(f'{name}: {t:.2f}–{t + len(x) / SR:.2f}s')

# ======================= Mix ================================================
MUS = reverb(MUS, .22, 2.8, 3000)
VOXr = reverb(VOX, .07, .9, 4500)
SFX = reverb(SFX, .08, 1.2, 5000)
venv = lp(np.abs(VOX).max(axis=1), 6, 1)
venv = np.clip(venv / (venv.max() + 1e-9) * 2.2, 0, 1)
venv = lp(venv, 8, 1)
duck_m = (1 - .62 * venv)[:, None]; duck_s = (1 - .3 * venv)[:, None]
out = MUS * 1.0 * duck_m + SFX * 1.0 * duck_s + VOXr * 1.35
fo = np.ones(N); i0 = int(59.6 * SR); i1 = int(60.7 * SR)
fo[i0:i1] = np.linspace(1, 0, i1 - i0) ** 1.5; fo[i1:] = 0
fi = np.minimum(1, T / .25)
out *= (fo * fi)[:, None]
out = np.tanh(out * .95) / np.tanh(.95)
out = out / (np.max(np.abs(out)) + 1e-9) * .89
sf.write('mix.wav', out[: int(60.8 * SR)], SR, subtype='PCM_16')
print('rms dB', 20 * np.log10(np.sqrt(np.mean(out ** 2))), 'peak', np.max(np.abs(out)))
