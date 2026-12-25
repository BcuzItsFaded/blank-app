"""Synthesised sound effects and a music-box cue. No third-party samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

OUT = Path(__file__).resolve().parent.parent / "public/audio"
SR = 44100
rng = np.random.default_rng(9)
t = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def put(buf, x, at):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]
def save(name, x, peak=0.8): sf.write(OUT / f"{name}.wav", x / np.abs(x).max() * peak, SR)

def knock(f, d=0.22):
    q = t(d)
    return (np.sin(2 * np.pi * f * q) * np.exp(-q * 32) + 0.6 * np.sin(2 * np.pi * f * 2.3 * q) * np.exp(-q * 55)
            + 0.5 * filt(rng.normal(size=len(q)), 300, 2400) * np.exp(-q * 90))
save("knock-door", knock(165)); save("knock-box", knock(98, 0.3))

q = t(0.2); crunch = np.zeros(len(q))
for _ in range(34):
    a = rng.uniform(0, 0.13); g = t(0.012); put(crunch, filt(rng.normal(size=len(g)), 900, 5200) * np.exp(-g * 300) * rng.uniform(.3, 1), a)
save("step", crunch + 0.25 * filt(rng.normal(size=len(q)), 80, 300) * np.exp(-q * 30), 0.5)

q = t(1.0); f = 210 + 120 * q + 35 * np.sin(2 * np.pi * 2.3 * q) + 12 * np.cumsum(rng.normal(size=len(q))) / 200
ph = np.cumsum(f) / SR; grains = np.clip(np.sin(2 * np.pi * 27 * q) + 0.4, 0, 1)
save("creak", filt((ph % 1 - .5) * grains, 250, 2600) * np.sin(np.pi * q) ** .6, 0.4)

q = t(0.7)
save("slam", np.sin(2 * np.pi * 62 * q) * np.exp(-q * 9) + 0.9 * knock(120, 0.7) + 0.5 * filt(rng.normal(size=len(q)), 100, 3000) * np.exp(-q * 22), 0.95)
q = t(0.35); save("rustle", filt(rng.normal(size=len(q)), 1500, 7000) * np.abs(np.sin(2 * np.pi * 9 * q)) * np.sin(np.pi * q / .35), 0.3)

L = 34; q = t(L); n = rng.normal(size=len(q))
wind = filt(n, 180, 520) * (0.6 + 0.4 * np.sin(2 * np.pi * q / 7.3)) + 0.5 * filt(n, 520, 1100) * (0.5 + 0.5 * np.sin(2 * np.pi * q / 4.9 + 1))
fade = np.minimum(1, np.minimum(q / 1.5, (L - q) / 1.5)); save("wind", wind * fade, 0.5)

# music box: slightly detuned, slightly late notes
mus = np.zeros(int(SR * L))
def bell(m, v=1.0):
    f = 440 * 2 ** ((m - 69 + rng.normal() * .06) / 12); g = t(2.4)
    return v * (np.sin(2*np.pi*f*g)*np.exp(-g*2.6) + .35*np.sin(2*np.pi*f*3.01*g)*np.exp(-g*6) + .12*np.sin(2*np.pi*f*5.8*g)*np.exp(-g*14))
bars = [(57, [76, 81, 84, 83, 81, 76]), (53, [77, 81, 84, 81, 77, 72]), (50, [74, 77, 81, 80, 77, 74]), (52, [76, 80, 83, 86, 83, 80])]
b = 0.36
for r in range(4):
    for i, (bass, notes) in enumerate(bars):
        at = (r * 4 + i) * 6 * b
        if at > L - 3: break
        put(mus, bell(bass, .7), at); put(mus, bell(bass + 12, .35), at + 3 * b)
        for j, m in enumerate(notes):
            if rng.random() < .86: put(mus, bell(m, rng.uniform(.4, .62)), at + j * b + abs(rng.normal()) * .012)
save("musicbox", mus, 0.6)
