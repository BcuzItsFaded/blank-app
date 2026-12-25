"""Soundtrack for ONE BISCUIT: dialogue, foley and score, all synthesised here.

usage: mix.py <voices_dir> <out.wav>
Everything is timed from film/shots.py, so moving a shot moves its sound.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
SR = 48000
rng = np.random.default_rng(11)


def shot_table():
    """Read SHOTS without importing Blender."""
    src = open(os.path.join(os.path.dirname(__file__), "..", "film", "shots.py")).read()
    a = src.index("SHOTS = [")
    ns = {}
    exec(src[a: src.index("\n]\n", a) + 3], ns)
    t, st = 0.0, {}
    for sid, _, n, lines in ns["SHOTS"]:
        st[sid] = (t, n, lines)
        t += n
    return st, t


def n_(d):
    return int(d * SR)


def tt(d):
    return np.arange(n_(d)) / SR


def noise(d):
    return rng.normal(size=n_(d))


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def env(d, a, decay):
    t = tt(d)
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / decay)


class Bus:
    def __init__(self, length):
        self.x = np.zeros((n_(length) + SR * 4, 2))

    def add(self, t, s, gain=1.0, pan=0.0):
        i = max(0, n_(t))
        s = s[: len(self.x) - i]
        th = (pan + 1) * np.pi / 4
        self.x[i:i + len(s), 0] += s * gain * np.cos(th) * 1.414
        self.x[i:i + len(s), 1] += s * gain * np.sin(th) * 1.414


# -------------------------------------------------------------------- foley
def step(heavy=1.0):
    d = 0.22
    return filt(noise(d), "low", 420) * env(d, 0.002, 0.030) * 2.2 * heavy + np.sin(2 * np.pi * 72 * tt(d)) * env(d, 0.003, 0.045) * 0.7 * heavy


def tick(hi=True):
    d = 0.09
    f = 2300 if hi else 1700
    return (np.sin(2 * np.pi * f * tt(d)) * env(d, 0.0004, 0.010) + filt(noise(d), "high", 2500) * env(d, 0.0003, 0.004) * 0.5)


def chime(f=392.0, d=3.2):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (dc * d / 3)) for r, a, dc in ((1, 1, 1), (2.01, .5, .7), (2.76, .35, .45), (5.4, .16, .2))) * np.minimum(t / 0.003, 1)


def clink(d=0.5, f=2100):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dc) for r, a, dc in ((1, 1, .06), (1.51, .6, .05), (2.33, .4, .03))) + filt(noise(d), "high", 3000) * env(d, 0.0004, 0.006) * 0.4


def pat():
    d = 0.14
    return filt(noise(d), "band", [180, 1100]) * env(d, 0.003, 0.022) * 2.2


def squish(d=0.22, up=True):
    t = tt(d)
    f = np.linspace(260, 720, len(t)) if up else np.linspace(700, 240, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.01, d / 2.4) * 0.5 + filt(noise(d), "band", [500, 2400]) * env(d, 0.02, d / 3) * 0.5


def whoosh(d=0.45, lo=300, hi=2600):
    x = noise(d)
    w = np.sin(np.pi * tt(d) / d) ** 2
    return filt(x, "band", [lo, hi]) * w


def rumble(d):
    t = tt(d)
    e = np.minimum(t / 0.5, 1) * np.minimum((d - t) / 0.6, 1)
    a = filt(noise(d), "low", 85, 3) * 7 + np.sin(2 * np.pi * (34 + 3 * np.sin(5 * t)) * t) * 0.8
    return a * e * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t))


def groan(d=1.5):
    """Something the size of a hill, waking up."""
    t = tt(d)
    f = 52 + 16 * np.sin(np.pi * t / d) + 2 * np.sin(2 * np.pi * 5 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * k) / k * g for k, g in ((1, 1), (2, .9), (3, .7), (4, .45), (5, .4), (7, .22), (9, .15)))
    return x * np.sin(np.pi * t / d) ** 0.7


def crunch(d=0.5, size=1.0):
    x = np.zeros(n_(d))
    for _ in range(int(34 * size)):
        i = int(abs(rng.normal()) * 0.3 * len(x))
        g = filt(noise(0.03), "band", [350 / size + 200, 5200]) * env(0.03, 0.0005, 0.006)
        if i + len(g) < len(x):
            x[i:i + len(g)] += g * rng.random() * 1.6
    return x


def rattle(d):
    x = np.zeros(n_(d) + SR)
    t = 0.0
    while t < d:
        c = clink(0.2, rng.uniform(1500, 3400)) * rng.uniform(0.2, 1) * np.sin(np.pi * t / d)
        i = n_(t)
        x[i:i + len(c)] += c
        t += rng.uniform(0.03, 0.10)
    return x


def night(d):
    t = tt(d)
    wind = filt(noise(d), "low", 380) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)) * 0.5
    cr = np.sin(2 * np.pi * 4150 * t) * (np.sin(2 * np.pi * 27 * t) > 0.1) * (np.sin(2 * np.pi * 0.9 * t) > 0.35) * 0.035
    return wind + cr


def birds(d):
    x = np.zeros(n_(d))
    t = 0.2
    while t < d - 0.5:
        for _ in range(rng.integers(2, 5)):
            dd = rng.uniform(0.05, 0.11)
            f0 = rng.uniform(2600, 4300)
            s = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f0 * rng.uniform(0.75, 1.3), n_(dd))) / SR) * np.sin(np.pi * tt(dd) / dd)
            i = n_(t)
            if i + len(s) < len(x):
                x[i:i + len(s)] += s * rng.uniform(0.3, 1)
            t += dd + 0.03
        t += rng.uniform(0.35, 1.0)
    return x


# -------------------------------------------------------------------- score
def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def pluck(m, d=1.1, bright=0.5):
    """Pizzicato string (Karplus-Strong)."""
    p = max(2, int(SR / midi(m)))
    b = filt(rng.uniform(-1, 1, p * 3), "low", 1800 + 5000 * bright)[p: 2 * p]
    n = n_(d)
    out = np.zeros(n)
    buf = b - b.mean()
    for i in range(0, n, p):
        k = min(p, n - i)
        out[i:i + k] = buf[:k]
        buf = 0.985 * (0.5 * buf + 0.5 * np.roll(buf, 1))
    return out * np.minimum((d - tt(d)) / 0.05, 1) / (np.abs(b).max() + 1e-6)


def box_(m, d=1.8):
    """Music box tine."""
    t = tt(d)
    f = midi(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.55) + 0.35 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / 0.12) + 0.12 * np.sin(2 * np.pi * f * 6.2 * t) * np.exp(-t / 0.05)) * np.minimum(t / 0.002, 1)


def reed(m, d, a=0.06):
    """Soft bassoon-ish reed."""
    t = tt(d)
    f = midi(m) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.minimum(t, 1))
    ph = 2 * np.pi * np.cumsum(f * np.ones_like(t)) / SR
    return sum(np.sin(ph * k) * g for k, g in ((1, .7), (2, 1), (3, .7), (4, .3), (5, .16), (6, .07))) / 2.2 * np.minimum(t / a, 1) * np.minimum((d - t) / 0.08, 1)


def pad(ms, d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * midi(m) * (1 + k * 0.0016) * t + rng.random() * 6) for m in ms for k in (-1, 0, 1)) / (3 * len(ms))
    return x * np.minimum(t / min(1.0, d / 3), 1) * np.minimum((d - t) / min(1.0, d / 3), 1)


def score(b, S):
    g = lambda s: S[s][0]
    # Night: a small minor lullaby on the music box.
    a = g("s01")
    for i, m in enumerate([76, 79, 83, 81, 79, 76, 78, 74, 71, 76]):
        b.add(a + 0.15 + i * 0.56, box_(m), 0.15, 0.25 * np.sin(i))
    b.add(a, pad([52, 59, 64, 67], 6.3), 0.10)
    # Otto marches: pizzicato and reed on the walking beat.
    a = g("s02")
    for i, m in enumerate([40, 47, 43, 47, 40, 47, 46, 45]):
        b.add(a + 0.02 + i * 0.25, pluck(m, 0.7), 0.30, -0.2)
        if i % 2:
            b.add(a + 0.02 + i * 0.25, pluck(m + 19, 0.5), 0.14, 0.3)
    for t, m, d in ((0.0, 52, .22), (0.25, 55, .22), (0.5, 59, .45), (1.0, 58, .22), (1.25, 57, .22), (1.5, 52, .6)):
        b.add(a + t, reed(m, d), 0.10, 0.1)
    b.add(a + 2.35, pluck(40, 1.2), 0.26)
    # Tiptoe: sparse plucks while the clock ticks and the hand creeps.
    a = g("s03") + 2.0
    for t, m in ((0.05, 52), (0.55, 55), (1.05, 54), (1.55, 51)):
        b.add(a + t, pluck(m, 0.6, 0.2), 0.20, 0.2)
    a = g("s04")
    for t, m in ((0.45, 64), (0.75, 66), (0.95, 67), (1.45, 70), (1.62, 69), (1.80, 72), (1.95, 73), (2.75, 76)):
        b.add(a + t, pluck(m, 0.45, 0.7), 0.19, 0.35)
    b.add(a, pad([40, 46], 4.4), 0.11)
    b.add(a + 3.1, reed(39, 1.2, 0.3), 0.10)
    # Aha! A low stab, then silence for the stare.
    a = g("s05") + 0.42
    for m in (40, 46, 52, 55, 61):
        b.add(a, pluck(m, 1.3, 1), 0.26)
        b.add(a, reed(m, 0.35, 0.01), 0.09)
    # Pip and Otto: the lullaby again, now in major.
    a = g("s06") + 1.5
    for i, m in enumerate([76, 80, 83, 81, 80]):
        b.add(a + i * 0.5, box_(m), 0.11, 0.2)
    b.add(a, pad([52, 56, 59, 64], 6.4), 0.085)
    a = g("s07")
    for i, m in enumerate([40, 47, 44, 47, 45, 52, 47, 51]):
        b.add(a + 0.3 + i * 0.48, pluck(m, 0.8), 0.17, -0.2)
    # The hill moves.
    a = g("s08") + 1.0
    for i in range(9):
        b.add(a + i * 0.2, pluck(28 + i % 2, 0.9), 0.20 + 0.03 * i)
    b.add(a, pad([28, 29, 35, 41], 2.6), 0.22)
    for m in (40, 47, 53, 58, 64):
        b.add(g("s08") + 2.95, reed(m, 1.9, 0.12), 0.085)
    b.add(g("s08") + 2.95, pad([40, 47, 53, 59], 4.4), 0.12)
    a = g("s09")
    b.add(a + 3.15, pluck(52, 0.8), 0.20)
    b.add(a + 3.40, pluck(47, 0.8), 0.20)
    # Morning: everyone gets the tune.
    a = g("s10")
    mel = [(0.1, 76), (.5, 80), (.9, 83), (1.3, 85), (1.7, 83), (2.1, 80), (2.5, 81), (2.9, 78), (3.3, 80), (3.9, 76), (4.3, 80), (4.7, 83), (5.1, 88)]
    for t, m in mel:
        b.add(a + t, box_(m), 0.125, 0.25)
        b.add(a + t, pluck(m - 12, 0.6), 0.09, -0.2)
    for i, m in enumerate([40, 47, 44, 47, 45, 52, 47, 51, 40, 47, 44, 47, 40]):
        b.add(a + 0.1 + i * 0.4, pluck(m, 0.8), 0.21, -0.1)
    b.add(a, pad([52, 56, 59, 64, 68], 6.6), 0.10)
    b.add(a + 5.1, pad([40, 52, 59, 64], 2.2), 0.10)


def foley(b, S):
    g = lambda s: S[s][0]
    b.add(0, night(S["s01"][1] + 0.4), 0.17)
    for i in range(6):
        b.add(0.5 + i * 0.75, filt(noise(0.25), "band", [900, 1500]) * env(0.25, 0.08, 0.06), 0.035, -0.5)  # sign creak
    a = g("s02")
    for i in range(9):
        b.add(a + 0.06 + i * 0.205, step(), 0.36, -0.55 + 0.07 * i)
        if i % 2:
            b.add(a + 0.12 + i * 0.205, clink(0.15, 2700), 0.030, -0.5 + 0.06 * i)
    b.add(a + 2.72, clink(0.4, 1450), 0.17, 0.05)
    b.add(a + 2.73, step(0.7), 0.28)
    # clock through the quiet middle of the film
    c0, c1 = g("s03"), g("s05")
    k = 0
    t = c0 + 0.1
    while t < c1:
        b.add(t, tick(k % 2 == 0), 0.15 if t < c0 + 1.8 else 0.075, -0.4)
        t += 0.5
        k += 1
    for i in range(2):
        b.add(c0 + 0.12 + i * 1.0, chime(), 0.10, -0.35)
    b.add(c0 + 1.2, whoosh(0.8, 200, 900), 0.09)
    b.add(c0 + 2.25, squish(0.25, True), 0.10)
    a = g("s04")
    for t in (0.95, 1.05, 1.2, 1.62, 1.95, 2.02, 2.14):
        b.add(a + t, pat(), 0.26, 0.35)
    b.add(a + 2.75, crunch(0.25, 0.4), 0.13, 0.1)
    b.add(a + 3.0, whoosh(0.4, 400, 1800), 0.05, 0.2)
    b.add(a + 1.7, squish(0.3, True), 0.06, -0.2)
    a = g("s05")
    b.add(a + 0.22, whoosh(0.35), 0.24)
    b.add(a + 0.45, squish(0.3, True), 0.14)
    b.add(a + 0.5, clink(0.4, 2500), 0.09, -0.4)
    a = g("s06")
    b.add(a + 0.03, squish(0.2, False), 0.17)
    b.add(a + 1.36, squish(0.16, False), 0.11)
    a = g("s07")
    b.add(a + 1.75, step(0.6), 0.22)
    a = g("s08")
    b.add(a + 0.2, squish(0.25, True), 0.08, 0.2)
    b.add(a + 0.9, rumble(2.5), 0.40)
    b.add(a + 1.1, rattle(1.9), 0.075, -0.3)
    b.add(a + 1.3, rattle(1.6), 0.055, 0.5)
    b.add(a + 1.9, groan(1.5), 0.20, 0.2)
    b.add(a + 2.88, squish(0.55, True), 0.22, 0.2)
    a = g("s09")
    b.add(a + 1.33, squish(0.2, False), 0.17)
    b.add(a + 1.55, squish(0.12, True), 0.05, 0.4)
    b.add(a + 2.2, filt(noise(0.8), "band", [250, 1600]) * np.sin(np.pi * tt(0.8) / 0.8), 0.10)
    a = g("s10")
    b.add(a, birds(S["s10"][1]), 0.030, 0.3)
    b.add(a + 1.0, whoosh(1.6, 120, 700), 0.09, 0.3)
    b.add(a + 3.75, crunch(0.7, 2.2), 0.55, 0.1)
    for i in range(4):
        b.add(a + 4.15 + i * 0.36, crunch(0.3, 1.3), 0.17, 0.1)
    b.add(a + 4.5, rattle(0.5), 0.035, -0.1)
    b.add(a + 5.35, groan(0.85), 0.11, 0.1)


def reverb(x, d, wet, damp=3500):
    n = n_(d)
    ir = rng.normal(size=(n, 2)) * np.exp(-np.arange(n) / SR / (d / 5))[:, None]
    ir = filt(ir.T, "low", damp).T
    ir /= np.sqrt((ir**2).sum(0))
    return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)


def main(vdir, out):
    S, total = shot_table()
    vo, fx, mu = Bus(total), Bus(total), Bus(total)
    pan = {"otto": -0.08, "pip": 0.12, "narrator": 0.0}
    for sid, (t0, _, lines) in S.items():
        for lid, at in lines:
            meta = next(m for m in json.load(open(os.path.join(vdir, "lines.json"))) if m["id"] == lid)
            x, _ = sf.read(os.path.join(vdir, lid + ".wav"))
            x = filt(x, "high", 75)
            vo.add(t0 + at, x / np.sqrt((x**2).mean()) * 0.105, 1.0, pan[meta["speaker"]])
    foley(fx, S)
    score(mu, S)
    # Duck the score under speech.
    e = np.abs(vo.x).max(1)
    e = uniform_filter1d(e, n_(0.25))
    duck = 1 - 0.55 * np.clip(e / 0.05, 0, 1)
    x = reverb(vo.x, 0.5, 0.07) + reverb(fx.x, 0.7, 0.14) * 0.95 + reverb(mu.x, 1.6, 0.24) * 0.80 * duck[:, None]
    x = x[: n_(total)]
    fade = np.ones(len(x))
    k = n_(0.9)
    fade[-k:] = np.linspace(1, 0, k) ** 1.5
    x *= fade[:, None]
    x = np.tanh(x * 1.25)
    x *= 0.89 / np.abs(x).max()
    sf.write(out, x, SR, subtype="PCM_24")
    print("length", round(len(x) / SR, 3), "peak", round(float(np.abs(x).max()), 3), "rms", round(float(np.sqrt((x**2).mean())), 4))
    for sid, (t0, n, _) in S.items():
        a, b = n_(t0), n_(t0 + n)
        r = lambda y: round(float(20 * np.log10(np.sqrt((y[a:b] ** 2).mean()) + 1e-6)), 1)
        print(sid, f"{t0:5.2f}s voice {r(vo.x)} dB  fx {r(fx.x)} dB  music {r(mu.x)} dB")


if __name__ == "__main__":
    main(*sys.argv[1:3])
