"""Synthesizes the score and sound design to out/score.wav (no samples, no external services)."""
import os, wave
import numpy as np

SR, DUR = 44100, 73.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))
send = np.zeros((N, 2))          # reverb send
T = np.arange(N) / SR

def add(sig, at, gain=1.0, pan=0.0, rev=0.3):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    st = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1)
    mix[i:i + len(sig)] += st
    send[i:i + len(sig)] += st * rev

def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    h = 1 / (1 + (lo / (f + 1e-9)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * h, len(x))

def curve(points):
    t, v = zip(*points)
    return np.interp(T, t, v)

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def flute(m, dur, bend=0.6):
    """Shakuhachi-like: scooped attack, widening vibrato, plenty of breath."""
    t = np.arange(int(dur * SR)) / SR
    vib = 0.22 * np.clip((t - 0.5) / 1.0, 0, 1) * np.sin(2 * np.pi * 5.1 * t)
    pitch = m - bend * np.exp(-t / 0.09) + vib
    ph = 2 * np.pi * np.cumsum(hz(pitch)) / SR
    tone = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.14 * np.sin(3 * ph) + 0.05 * np.sin(4 * ph)
    breath = band(rng.standard_normal(len(t)), hz(m) * 0.8, hz(m) * 3.5) * (0.35 + 0.9 * np.exp(-t / 0.12))
    env = np.clip(t / 0.18, 0, 1) * np.clip((dur - t) / 0.5, 0, 1)
    return (tone * 0.6 + breath * 0.9) * env

def koto(m, dur=2.6):
    """Karplus-Strong plucked string."""
    n, p = int(dur * SR), int(round(SR / hz(m)))
    y = np.zeros(n + p)
    y[:p] = band(rng.uniform(-1, 1, p * 8), 80, 5000)[:p]
    for s in range(p, n + p, p - 1):
        e = min(s + p - 1, n + p)
        y[s:e] = 0.4975 * (y[s - p:e - p] + y[s - p + 1:e - p + 1])
    y = y[p:]
    return y / (np.abs(y).max() + 1e-9) * np.clip((dur - np.arange(n) / SR) / 0.3, 0, 1)

def taiko(f=62, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t / 0.04))) / SR
    return np.sin(ph) * np.exp(-t / 0.38) + band(rng.standard_normal(len(t)), 60, 900) * np.exp(-t / 0.05) * 0.8

def bell(m, dur=3.0):
    t = np.arange(int(dur * SR)) / SR
    return sum(a * np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t / d)
               for r, a, d in [(1, 1, 1.1), (2.76, 0.45, 0.6), (5.4, 0.2, 0.25)]) * np.clip(t / 0.004, 0, 1)

def thunder(dur=3.5):
    t = np.arange(int(dur * SR)) / SR
    rumble = band(rng.standard_normal(len(t)), 25, 220) * np.exp(-t / 1.0) * (1 + 0.6 * np.sin(2 * np.pi * 3.3 * t + 1))
    crack = band(rng.standard_normal(len(t)), 900, 6000) * np.exp(-t / 0.08)
    r = rumble / np.abs(rumble).max()
    return r + crack / np.abs(crack).max() * 0.45

# shot starts (keep in step with SCENES in src/film.js): 0, 10, 22, 35, 47, 60; end 73

# wind and water beds, decorrelated left/right
for ch in (0, 1):
    w1 = band(rng.standard_normal(N), 180, 750); w2 = band(rng.standard_normal(N), 600, 1900)
    gust = 0.65 + 0.35 * np.sin(2 * np.pi * 0.17 * T + ch) * np.sin(2 * np.pi * 0.071 * T + 2)
    wind = curve([(0, .15), (9, .25), (11, .8), (21, .9), (23, .25), (34, .35), (37, 1), (46, 1), (55, .8), (59, .25), (63, .12), (73, .08)])
    mix[:, ch] += (w1 / w1.std() * gust + w2 / w2.std() * gust ** 2 * 0.35) * wind * 0.035
    surf = band(rng.standard_normal(N), 70, 1300)
    swell = (0.55 + 0.45 * np.sin(2 * np.pi * 0.23 * T + ch * 0.7)) ** 2
    lvl = curve([(0, 0), (21, 0), (24, .35), (34, .45), (37, 1), (46, 1.2), (52, 1), (57, .4), (62, .22), (73, .18)])
    mix[:, ch] += surf / surf.std() * swell * lvl * 0.06
rain = band(rng.standard_normal(N), 2500, 9000)
mix += (rain / rain.std() * curve([(0, 0), (35, 0), (37, 1), (51, .8), (55, 0), (73, 0)]) * 0.022)[:, None]

# low drone on D
for f, a in [(hz(38), 1.0), (hz(45), 0.5), (hz(50), 0.25)]:
    d = np.sin(2 * np.pi * f * T) + np.sin(2 * np.pi * (f * 1.003) * T)
    mix += (d * a * curve([(0, 0), (3, .018), (22, .014), (25, .028), (46, .034), (57, .03), (62, .014), (73, 0)]))[:, None]

# flute melody: D in-scale, brightening to yo-scale at dawn
for at, m, d in [(1.2, 69, 2.6), (3.9, 70, .7), (4.6, 69, 1.2), (5.9, 65 if False else 67, 1.0), (6.9, 62, 2.6),
                 (12.5, 69, 1.4), (13.9, 74, 2.0), (16.2, 70, .8), (17.0, 69, 2.4),
                 (24.0, 62, 2.4), (26.6, 63, 1.0), (27.6, 69, 2.8), (31.2, 70, 1.2), (32.5, 69, 2.2),
                 (48.0, 74, 1.6), (49.7, 75, .8), (50.5, 81, 2.4), (53.2, 79, 1.0), (54.3, 74, 2.2),
                 (60.8, 69, 1.8), (62.7, 71, .9), (63.6, 74, 2.4), (66.2, 71, 1.0), (67.3, 69, 1.4), (68.9, 62, 3.6)]:
    add(flute(m, d), at, 0.12, -0.12, 0.7)

# koto: walking figure on the road, sparse at the shore, arpeggios in the morning
road = [50, 57, 62, 63, 62, 57, 55, 57]
for i in range(28):
    add(koto(road[i % 8] + (12 if i % 16 >= 12 else 0)), 10.4 + i * 0.42, 0.13 if i % 2 == 0 else 0.09, 0.35, 0.3)
for at, m in [(23, 50), (25.2, 57), (27, 63), (29.4, 62), (31.6, 55), (33.8, 50), (56.5, 62), (57.2, 69), (57.9, 74)]:
    add(koto(m, 3.5), at, 0.15, 0.3, 0.6)
morn = [50, 57, 62, 66, 69, 66, 62, 57]
for i in range(22):
    add(koto(morn[i % 8], 3), 60.6 + i * 0.5, 0.085 * (1 - i / 40), 0.3, 0.5)

# spirits
for i in range(9):
    add(bell([86, 81, 87, 82, 93, 86, 89, 81, 94][i]), 22 + 0.8 + i * 0.5, 0.035, -0.7 + i * 0.17, 0.9)
add(bell(74, 5), 26.2, 0.09, 0.4, 0.9)
for i in range(12):
    add(bell(74 + [0, 5, 7, 12, 13, 17][i % 6]), 52.8 + i * 0.13, 0.04, -0.8 + i * 0.14, 0.9)

# drums: storm builds, dragon rises
for at, g in [(35.2, .5), (37.2, .55), (38.9, .6), (40.4, .65), (41.6, .5), (42.1, .7), (43.3, .55), (43.8, .6), (44.5, .8),
              (47.6, .8), (48.8, .45), (49.6, .5), (50.2, .6), (50.7, .65), (51.1, .7), (51.5, .9), (57.4, .45)]:
    add(taiko(), at, g * 0.38, 0.0, 0.5)
for at in (38.1, 42.9):
    add(thunder(), at, 0.28, -0.4 if at < 40 else 0.5, 0.4)
add(bell(50, 6), 60.2, 0.14, 0, 0.9)
add(taiko(48, 3), 70.6, 0.16, 0, 0.8)

# reverb: exponentially decaying noise impulse, convolved by FFT
irn = int(2.4 * SR)
size = 1 << int(np.ceil(np.log2(N + irn)))
for ch in (0, 1):
    ir = band(rng.standard_normal(irn), 150, 4500) * np.exp(-np.arange(irn) / SR / 0.6)
    ir /= np.sqrt((ir ** 2).sum())
    mix[:, ch] += np.fft.irfft(np.fft.rfft(send[:, ch], size) * np.fft.rfft(ir, size), size)[:N] * 0.6

mix *= (np.clip(T / 1.5, 0, 1) * np.clip((DUR - T) / 2.0, 0, 1))[:, None]
mix = np.tanh(mix * 1.4)
mix *= 0.9 / np.abs(mix).max()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(out, exist_ok=True)
with wave.open(os.path.join(out, "score.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("score.wav", DUR, "s")
