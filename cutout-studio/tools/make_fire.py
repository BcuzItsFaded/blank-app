"""Fire, spark, siren and power-down sounds, all synthesized. Usage: python tools/make_fire.py   (needs numpy)"""
import pathlib, wave
import numpy as np
root = pathlib.Path(__file__).resolve().parent.parent; SR = 44100; rng = np.random.default_rng(4)
T = lambda d: np.arange(int(SR * d)) / SR
def bp(x, lo, hi):
    F = np.fft.rfft(x); h = np.fft.rfftfreq(len(x), 1 / SR); F[(h < lo) | (h > hi)] = 0; return np.fft.irfft(F, len(x))
def save(name, x, peak):
    x = x / np.abs(x).max() * peak; k = 400; x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    with wave.open(str(root / f"public/sfx/{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
t = T(6); n = rng.normal(size=len(t)); roar = bp(n, 60, 500); roar /= roar.std(); f = roar * .12 * (1 + .3 * np.sin(2 * np.pi * .5 * t))
for _ in range(150):
    s = int(rng.uniform(0, 5.9) * SR); m = min(len(t) - s, int(.03 * SR)); f[s:s + m] += rng.uniform(.2, 1) * rng.normal(size=m) * np.exp(-np.arange(m) / (SR * .005))
save("fire", f, .6)
t = T(.7); hum = np.sign(np.sin(2 * np.pi * 95 * t)) * (rng.random(len(t) // 900 + 1).repeat(900)[:len(t)] > .4)
save("zap", bp(hum + .8 * rng.normal(size=len(t)) * (np.abs(hum) > 0), 200, 9000) * np.exp(-t * 4), .7)
t = T(4); ph = 2 * np.pi * np.cumsum(760 + 260 * np.sin(2 * np.pi * .5 * t - 1.57)) / SR
save("siren", (np.sin(ph) + .3 * np.sin(2 * ph)) * np.minimum(1, t) * np.minimum(1, 4 - t), .35)
t = T(1.1); save("powerdown", sum(np.sin(2 * np.pi * k * np.cumsum(240 * np.exp(-t * 2.6)) / SR) / k for k in (1, 2, 3)) * np.exp(-t * 1.6), .55)
