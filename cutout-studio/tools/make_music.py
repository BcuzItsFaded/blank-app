"""Original theme tune, chase music, underscore and weather/animal sounds, all synthesized. Usage: python tools/make_music.py (needs numpy)"""
import pathlib, wave
import numpy as np
root = pathlib.Path(__file__).resolve().parent.parent; SR = 44100; rng = np.random.default_rng(5)
def save(path, x, peak=.8):
    x = x / np.abs(x).max() * peak; k = 300; x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    with wave.open(str(root / "public" / path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
N = lambda n: rng.normal(size=n)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bp(x, lo, hi):
    F = np.fft.rfft(x); h = np.fft.rfftfreq(len(x), 1 / SR); F[(h < lo) | (h > hi)] = 0; return np.fft.irfft(F, len(x))
def banjo(m, d):
    p = int(SR / hz(m)); n = int(SR * max(d, .5)); b = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(0, n, p):
        k = min(p, n - i); out[i:i + k] = b[:k]; b = .497 * (b + np.roll(b, 1))
    return out
def tuba(m, d):
    t = T(d * .8); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in (1, 2, 3, 4)) * np.minimum(1, t * 60) * np.exp(-t * 3)
def kazoo(m, d):
    t = T(d * .92); f = hz(m) * (1 + .012 * np.sin(2 * np.pi * 6 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return bp(np.tanh(3 * np.sin(ph)) + .3 * np.sin(2 * ph), 300, 5000) * np.minimum(1, t * 50) * np.minimum(1, (t[-1] - t) * 40) * .5
def hat(d=.05): t = T(d); return bp(N(len(t)), 6000, 14000) * np.exp(-t * 70)
def snare(d=.14): t = T(d); return (bp(N(len(t)), 900, 9000) + .5 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 28)
def song(bpm, beats, lead, chords, perc=True, lead_v=.55, tail=.5):
    q = 60 / bpm; m = np.zeros(int(SR * (beats * q + tail)))
    def put(x, at, v):
        i = int(at * q * SR); x = x[: len(m) - i]; m[i:i + len(x)] += x * v
    for b in range(beats):
        r, third = chords[b // 4 % len(chords)]
        put(tuba(r - 24 if b % 2 == 0 else r - 29, q), b, .9)
        for k, n in enumerate((r, r + third, r + 7, r + third)): put(banjo(n + 12 if k == 2 else n, q / 2), b + k / 4, .32)
        if perc: put(hat(), b, .3); put(hat(), b + .5, .3); put(snare(), b + .5, .22)
    at = 0
    for n, d in lead:
        if n: put(kazoo(n, d * q), at, lead_v)
        at += d
    return m, put
G, C, D, Em = (55, 4), (60, 4), (62, 4), (64, 3)
m, put = song(168, 15, [(67, .5), (71, .5), (74, 1), (74, .5), (76, .5), (74, 1), (72, .5), (76, .5), (79, 1), (79, .5), (81, .5), (79, 1), (78, .5), (76, .5), (74, .5), (72, .5), (71, .5), (69, .5), (67, 1)], [G, C, D, G], tail=.4)
for n in (55, 67, 71, 74, 79): put(kazoo(n, .5) if n > 60 else tuba(n - 12, .6), 13, .5)
put(snare(.3), 12.0, .6); put(snare(.3), 12.5, .6); put(snare(.4), 13, .9)
save("music/theme.wav", m, .7)
run = [67, 69, 71, 72, 74, 72, 71, 69, 67, 71, 74, 79, 78, 74, 71, 69, 72, 74, 76, 78, 79, 78, 76, 74, 81, 79, 78, 76, 74, 72, 71, 69]
m, _ = song(236, 48, [(n, .5) for n in run * 3], [G, G, C, D], lead_v=.42); save("music/chase.wav", m, .7)
m, _ = song(104, 24, [(0, 48)], [G, Em, C, D], perc=False); save("music/bed.wav", m, .6)
m, _ = song(72, 8, [(76, 1.5), (74, .5), (71, 2), (72, 1.5), (71, .5), (67, 2)], [Em, C], perc=False, lead_v=.3); save("music/night.wav", m, .6)
t = T(3.4); c = np.zeros(len(t))
for f, r, o in ((4300, 2.1, 0), (4750, 1.7, .3), (3900, 2.4, .6)): c += np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 34 * t) > 0) * (((t + o) * r % 1) < .42)
save("sfx/crickets.wav", c, .35)
t = T(6); save("sfx/rain.wav", bp(N(len(t)), 700, 9000) * (1 + .2 * np.sin(t * 3)), .3)
t = T(.75); save("sfx/coo.wav", (np.sin(2 * np.pi * np.cumsum(390 + 60 * np.sin(2 * np.pi * t / .75) + 14 * np.sin(2 * np.pi * 27 * t)) / SR)) * np.sin(np.pi * t / .75) ** .7, .5)
t = T(1.3); save("sfx/flap.wav", bp(N(len(t)), 250, 2600) * np.abs(np.sin(2 * np.pi * 5.5 * t)) ** 5, .55)
t = T(3.1); f = 90 + 520 * (t / 3.1) ** 1.6; save("sfx/whir.wav", bp(sum(np.sin(2 * np.pi * np.cumsum(f) / SR * k) / k for k in (1, 2, 3, 5)) * (.6 + .4 * np.sin(2 * np.pi * np.cumsum(f / 40) / SR)) + .4 * N(len(t)), 90, 5000), .55)
t = T(3.2); save("sfx/slowmo.wav", np.sin(2 * np.pi * np.cumsum(95 * np.exp(-t * .9) + 28) / SR) * np.exp(-t * .8) + .25 * bp(N(len(t)), 60, 500) * np.exp(-t), .8)
t = T(.8); save("sfx/sproing.wav", np.sin(2 * np.pi * np.cumsum(320 + 210 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 3)) / SR) * np.exp(-t * 5), .6)
t = T(.3); save("sfx/slam.wav", (np.sin(2 * np.pi * 75 * t) + .8 * bp(N(len(t)), 100, 3000)) * np.exp(-t * 20), .85)
t = T(.5); save("sfx/squelch.wav", bp(N(len(t)), 200, 1800) * np.sin(2 * np.pi * 12 * t) ** 2 * np.exp(-t * 5), .5)
t = T(2.2); a = np.zeros(len(t))
for _ in range(260): i = rng.integers(0, len(t) - 900); a[i:i + 900] += bp(N(900), 800, 5000) * np.exp(-np.arange(900) / 160) * rng.uniform(.2, 1)
save("sfx/applause.wav", a * np.minimum(1, (2.2 - t) / .9), .5)
t = T(.6); save("sfx/ding.wav", sum(np.sin(2 * np.pi * f * t) for f in (1568, 3136, 4704)) * np.exp(-t * 9), .4)
