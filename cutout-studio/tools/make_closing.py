"""The clock tick and the bite for episode 5, made from scratch. Usage: python tools/make_closing.py   (needs numpy)"""
import pathlib, wave
import numpy as np
SR, out = 44100, pathlib.Path(__file__).resolve().parent.parent / "public/sfx"
rng = np.random.default_rng(5)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(str(out / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
def hit(n, f, decay, noise):
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + noise * rng.normal(size=n)) * np.exp(-t * decay)
tick = np.zeros(SR)
for at, f in ((0, 1900), (SR // 2, 1450)):
    tick[at:at + 4000] += hit(4000, f, 140, 0.25)
save("tick", tick)
chomp = np.zeros(SR // 2)
for at in (0, 5200, 10400):
    chomp[at:at + 5000] += hit(5000, 170, 60, 0.9)
save("chomp", chomp)
