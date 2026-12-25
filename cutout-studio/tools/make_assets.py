"""Paper grain texture and synthesized sound effects (all original, no samples).
Usage: python tools/make_assets.py      (needs numpy, pillow)"""
import pathlib, wave
import numpy as np
from PIL import Image, ImageFilter
root = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)

# --- construction paper: tileable speckle plus short fibres
N = 512
def blur(a, r):
    f = np.fft.fft2(a); k = np.fft.fftfreq(N)
    g = np.exp(-2 * (np.pi * r) ** 2 * (k[:, None] ** 2 + k[None] ** 2))
    b = np.fft.ifft2(f * g).real
    return b / b.std()
fib = np.zeros((N, N))
for _ in range(900):
    x, y, a = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 6.28); s = rng.choice([-1, 1])
    for t in range(rng.integers(6, 22)):
        fib[int(y) % N, int(x) % N] += s; a += rng.normal(0, .15); x += np.cos(a); y += np.sin(a)
g = blur(rng.normal(size=(N, N)), .7) * .55 + blur(rng.normal(size=(N, N)), 5) * .5 + blur(fib, .6) * .55
alpha = np.clip(np.abs(g) * 15, 0, 46).astype(np.uint8)
rgb = np.where(g > 0, 255, 0).astype(np.uint8)
Image.fromarray(np.dstack([rgb, rgb, rgb, alpha]), "RGBA").save(root / "public/tex/grain.png")

# --- sound effects
SR = 44100
def save(name, x, peak=.8):
    x = np.asarray(x); x = x / np.abs(x).max() * peak
    k = min(200, len(x) // 4); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    with wave.open(str(root / f"public/sfx/{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
T = lambda d: np.arange(int(SR * d)) / SR
noise = lambda n: rng.normal(size=n)
def bp(x, lo, hi):
    F = np.fft.rfft(x); h = np.fft.rfftfreq(len(x), 1 / SR); F[(h < lo) | (h > hi)] = 0; return np.fft.irfft(F, len(x))
def clip_buzz(d, load):
    t = T(d); f = 118 - load * 26 * np.clip(np.sin(2 * np.pi * 1.7 * t), 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return bp(sum(np.sin(ph * k) / k ** .8 for k in range(1, 24)) + .35 * noise(len(t)), 90, 6000)
save("buzz", clip_buzz(.9, 0), .5)
save("buzz_cut", np.concatenate([clip_buzz(1.5, 1), clip_buzz(.12, 1), np.zeros(2600), clip_buzz(.08, 1), np.zeros(3600), clip_buzz(.05, 1)]), .65)
t = T(1.3); g = bp(noise(len(t)), 2500, 15000) * np.exp(-t * 14)
for _ in range(34):
    s = int(rng.uniform(0, .55) ** 1.4 * SR); f = rng.uniform(2200, 8200); u = t[: len(t) - s]
    g[s:] += rng.uniform(.2, .8) * np.sin(2 * np.pi * f * u) * np.exp(-u * rng.uniform(14, 40))
save("crash", g)
t = T(1.4); save("bell", sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(2093, 1, 4), (2637, .7, 5), (5600, .35, 9)]), .45)
t = T(.16); save("step", np.sin(2 * np.pi * (150 - 420 * t) * t) * np.exp(-t * 34) + .2 * bp(noise(len(t)), 300, 2000) * np.exp(-t * 60), .6)
t = T(.22); save("pop", np.sin(2 * np.pi * (380 * t + 1500 * t ** 2)) * np.exp(-t * 20), .7)
t = T(.35); save("whoosh", bp(noise(len(t)), 400, 3500) * np.sin(np.pi * t / .35) ** 3, .4)
t = T(.25); save("paper", bp(noise(len(t)), 1800, 9000) * (np.abs(np.sin(2 * np.pi * 9 * t)) ** 4) * np.exp(-t * 6), .35)
t = T(.5); save("plop", np.sin(2 * np.pi * (240 * t - 190 * t ** 2)) * np.exp(-t * 11), .7)
t = T(.9); save("spin", bp(noise(len(t)), 500, 2600) * (.5 + .5 * np.sin(2 * np.pi * 17 * t)) * np.exp(-t * 2.4), .3)
t = T(4); save("room", bp(noise(len(t)), 60, 420), .05)
