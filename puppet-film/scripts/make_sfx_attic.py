"""Synthesised horror cues for the attic film. No third-party samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

OUT = Path(__file__).resolve().parent.parent / "public/audio"
SR = 44100; rng = np.random.default_rng(13)
t = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += g * x[:n]
def room(x, d=1.2, wet=.35):
    n = int(SR * d); ir = filt(rng.normal(size=n), 150, 5000) * np.exp(-np.arange(n) / SR * 5.5 / d)
    y = np.pad(x, (0, n)); w = fftconvolve(y, ir)[:len(y)]; return y / np.abs(y).max() + wet * w / np.abs(w).max()
def save(name, x, peak): sf.write(OUT / f"a-{name}.wav", x / np.abs(x).max() * peak, SR)

def snip(slow=1.0):     # blades sliding, then meeting
    d = .2 * slow; q = t(d); slide = filt(rng.normal(size=len(q)), 3200, 9000) * (q / d) ** 1.6
    for f in (3150, 4720, 6310): slide += .25 * np.sin(2 * np.pi * (f + 900 * q / d) * q) * (q / d) ** 2
    r = t(.3); shut = filt(rng.normal(size=len(r)), 1500, 9000) * np.exp(-r * 95) * 1.6
    for f, k in ((2380, 24), (3910, 30), (5870, 40)): shut += .4 * np.sin(2 * np.pi * f * r) * np.exp(-r * k)
    b = np.zeros(int(SR * (d + .35))); put(b, slide, 0, .55); put(b, shut, d); return b
save("snip-far", room(snip(1.3), 1.8, .8), .5); save("snip", room(snip(), .7, .2), .9)
big = np.zeros(int(SR * 2.2)); put(big, snip(2.4), 0); q = t(1.7)
put(big, np.sin(2 * np.pi * (46 - 9 * q) * q) * np.exp(-q * 2.6), .48, 1.5); put(big, filt(rng.normal(size=len(q)), 60, 700) * np.exp(-q * 14), .48, 2)
save("cut", big, .97)

def board(f, d):        # old floorboard: stick-slip grains
    q = t(d); ph = np.cumsum(f * (1 + .25 * np.sin(2 * np.pi * 1.7 * q)) + 14 * np.cumsum(rng.normal(size=len(q))) / 150) / SR
    return filt(((ph % 1) - .5) * (np.sin(2 * np.pi * (19 + 14 * q) * q) > .1), 160, 1900) * np.sin(np.pi * q / d) ** .7
save("board1", room(board(120, .55), .5), .4); save("board2", room(board(84, .9), .8), .45)
q = t(.16); save("pad", filt(rng.normal(size=len(q)), 60, 420) * np.exp(-q * 34) + .4 * np.sin(2 * np.pi * 82 * q) * np.exp(-q * 28), .5)

beat = np.zeros(int(SR * 1.0)); q = t(.25)
for at, g in ((0, 1), (.24, .7)): put(beat, np.sin(2 * np.pi * (58 - 40 * q) * q) * np.exp(-q * 17), at, g)
save("heart", beat, .8)

L = 56; q = t(L)          # attic drone: beating low fifths under moving air
d = sum(g * np.sin(2 * np.pi * f * q + 2 * np.sin(2 * np.pi * q / p)) for f, g, p in ((41.2, 1, 9), (41.9, .9, 13), (61.9, .5, 7), (87.6, .22, 11)))
d = d / 2.6 + .5 * filt(rng.normal(size=len(q)), 120, 420) * (.5 + .5 * np.sin(2 * np.pi * q / 6.1)); save("drone", d * np.minimum(1, np.minimum(q / 2, (L - q) / 2)), .6)

L = 6.0; q = t(L); r = np.zeros(len(q))   # bowed cluster creeping upward
for k in range(9): r += np.sin(2 * np.pi * np.cumsum((330 + k * 21) * (1 + .5 * (q / L) ** 2) * (1 + .006 * np.sin(2 * np.pi * (4 + k * .4) * q))) / SR)
save("riser", filt(r + .8 * rng.normal(size=len(q)), 250, 5000) * (q / L) ** 2.4, .7)

L = 54; mus = np.zeros(int(SR * L))       # a lullaby on a music box that is running down
def bell(m, v):
    f = 440 * 2 ** ((m - 69 + rng.normal() * .12) / 12); g = t(3)
    return v * (np.sin(2*np.pi*f*g)*np.exp(-g*2) + .3*np.sin(2*np.pi*f*3.02*g)*np.exp(-g*5) + .1*np.sin(2*np.pi*f*5.9*g)*np.exp(-g*12))
tune = [(76, 2), (79, 1), (76, 2), (72, 1), (74, 2), (71, 1), (69, 3), (76, 2), (79, 1), (81, 2), (77, 1), (76, 3), (75, 3)]
at, beatlen = .3, .42
while at < L - 3:
    for m, n in tune:
        put(mus, bell(m, .55), at); put(mus, bell(m - 19 if n > 1 else m - 24, .2), at + .02); at += n * beatlen * rng.uniform(.97, 1.06)
    beatlen *= 1.05
save("lullaby", room(mus[:int(L * SR)], 1.5, .5), .6)
