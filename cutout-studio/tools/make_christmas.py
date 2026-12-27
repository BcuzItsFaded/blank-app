"""Christmas music and sounds, made from scratch. The tune is Jingle Bells (1857, public domain). Usage: python tools/make_christmas.py   (needs numpy)"""
import pathlib, wave
import numpy as np
root = pathlib.Path(__file__).resolve().parent.parent / "public"; SR = 44100; rng = np.random.default_rng(12)
def save(path, x, fade=300):
    x = x / np.abs(x).max() * 0.8; x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(str(root / path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(m, d=1.2):
    t = np.arange(int(SR * d)) / SR; f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * r) for k, a, r in ((1, 1, 4), (2.76, .45, 8), (5.4, .2, 14)))
def oom(m, d=.3):
    t = np.arange(int(SR * d)) / SR; return sum(np.sin(2 * np.pi * hz(m) * k * t) / k ** 1.4 for k in (1, 2, 3)) * np.exp(-t * 7) * np.minimum(1, t * 80)
def shake(d=.16):
    n = int(SR * d); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (5200, 6100, 7350, 8800, 9900)) * np.exp(-t * 26) * .2
def tune(bpm, lead, chords, name):
    q = 60 / bpm; beats = len(chords) * 4; m = np.zeros(int(SR * beats * q))
    def put(x, at, v):
        i = int(at * q * SR); x = x[: len(m) - i]; m[i:i + len(x)] += x * v
    for b in range(beats):
        c = chords[b // 4]; put(oom((c if b % 2 == 0 else c - 5) - 12), b, .7)
        for k in (.5,): put(oom(c + 16, .12) + oom(c + 19, .12), b + k, .16)
        put(shake(), b, .5); put(shake(), b + .5, .3)
    at = 0
    for n, d in lead:
        if n: put(bell(n), at, .5)
        at += d
    save(name, m)
E5, G5, C5, D5, F5 = 76, 79, 72, 74, 77
line = [(E5, 1), (E5, 1), (E5, 2), (E5, 1), (E5, 1), (E5, 2), (E5, 1), (G5, 1), (C5, 1.5), (D5, .5), (E5, 4), (F5, 1), (F5, 1), (F5, 1.5), (F5, .5), (F5, 1), (E5, 1), (E5, 1), (E5, .5), (E5, .5)]
lead = line + [(E5, 1), (D5, 1), (D5, 1), (E5, 1), (D5, 2), (G5, 2)] + line + [(G5, 1), (G5, 1), (F5, 1), (D5, 1), (C5, 4)]
tune(184, lead, [60, 60, 60, 60, 65, 60, 62, 67, 60, 60, 60, 60, 65, 60, 67, 60], "music/jingle.wav")
b = np.zeros(int(SR * 1.3))
for i in range(6):
    s = shake(.25); a = int(i * .17 * SR); b[a:a + len(s)] += s
save("sfx/sleighbells.wav", b)
t = np.arange(int(SR * .28)) / SR; f = 420 + 900 * t / .28
save("sfx/hic.wav", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - .1) / .06) ** 2))
t = np.arange(int(SR * 1.4)) / SR
save("sfx/vibrate.wav", np.sign(np.sin(2 * np.pi * 92 * t)) * (.6 + .4 * np.sin(2 * np.pi * 184 * t)) * ((t % .7) < .5) + .15 * rng.normal(size=len(t)) * ((t % .7) < .5))
