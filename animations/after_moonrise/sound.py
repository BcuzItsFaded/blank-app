"""Kokoro narration and synthesized sound effects, shared by every episode."""
import os
from pathlib import Path

import numpy as np

SR = 48000
rng = np.random.default_rng(5)


def narrate(text, voice="bm_george", speed=0.85):
    """Speak a line with Kokoro. KOKORO_DIR holds the model and voices files."""
    from kokoro_onnx import Kokoro

    d = Path(os.environ.get("KOKORO_DIR", Path(__file__).with_name("models")))
    k = Kokoro(str(d / "kokoro-v1.0.onnx"), str(d / "voices-v1.0.bin"))
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
    a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
    return a / np.abs(a).max() * 0.85


def times(seconds):
    return np.arange(int(seconds * SR)) / SR


def noise(seconds, low, high):
    n = int(seconds * SR)
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec *= 1 / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4)
    a = np.fft.irfft(spec, n)
    return a / np.abs(a).max()


def fade(a, rise, fall):
    a = a.copy()
    r, f = min(int(rise * SR), len(a)), min(int(fall * SR), len(a))
    a[:r] *= np.linspace(0, 1, r)
    a[-f:] *= np.linspace(1, 0, f)
    return a


def wind(seconds):
    t = times(seconds)
    return fade(noise(seconds, 100, 700) * (0.6 + 0.4 * np.sin(t * 0.9) * np.sin(t * 0.37)), 1.5, 1.5)


def drone(seconds):
    t = times(seconds)
    a = sum(np.sin(2 * np.pi * f * t) for f in (55, 55.7, 82.4)) / 3
    return fade(a, 3, 0.6)


def heartbeat():
    t = times(0.45)
    beat = lambda at: np.sin(2 * np.pi * 52 * t) * np.exp(-np.maximum(t - at, 0) * 22) * (t >= at)
    return beat(0) + 0.7 * beat(0.2)


def crack():
    a = noise(0.14, 700, 5000) * np.exp(-times(0.14) * 45)
    a[int(0.04 * SR):] += 0.6 * a[: -int(0.04 * SR)]
    return a / np.abs(a).max()


def growl(seconds):
    t = times(seconds)
    phase = np.cumsum(68 + 8 * np.sin(t * 7)) / SR
    a = sum(np.sin(2 * np.pi * phase * h) / h for h in range(1, 14))
    a = a * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t)) + noise(seconds, 100, 900)
    return fade(a / np.abs(a).max(), 0.4, 0.5)


def howl(seconds=3.0):
    t = times(seconds)
    u = t / seconds
    f = np.interp(u, [0, 0.18, 0.35, 0.7, 1], [260, 520, 590, 540, 300])
    f *= 1 + 0.018 * np.sin(2 * np.pi * 5.5 * t) * np.clip(u * 3 - 0.6, 0, 1)
    phase = 2 * np.pi * np.cumsum(f) / SR
    a = np.sin(phase) + 0.45 * np.sin(2 * phase) + 0.2 * np.sin(3 * phase) + 0.08 * noise(seconds, 300, 1500)
    a = fade(a / np.abs(a).max(), 0.35, 0.9)
    out = np.zeros(len(a) + SR)
    for delay, gain in ((0, 1), (0.23, 0.35), (0.47, 0.18), (0.81, 0.08)):
        i = int(delay * SR)
        out[i:i + len(a)] += a * gain
    return out


def knock():
    t = times(0.25)
    return (np.sin(2 * np.pi * 170 * t) + 0.5 * noise(0.25, 200, 1800)) * np.exp(-t * 30)


class Mix:
    def __init__(self, seconds):
        self.a = np.zeros(int(seconds * SR))

    def add(self, clip, at, gain):
        i = int(at * SR)
        n = min(len(clip), len(self.a) - i)
        self.a[i:i + n] += clip[:n] * gain

    def pcm(self):
        a = self.a / max(np.abs(self.a).max(), 1e-9) * 0.9
        return (a * 32767).astype("<i2").tobytes()


def flap():
    t = times(0.16)
    return noise(0.16, 150, 1400) * np.sin(np.pi * t / 0.16) ** 2


def caw(pitch=620):
    t = times(0.32)
    f = pitch * (1 - 0.35 * t / 0.32)
    phase = 2 * np.pi * np.cumsum(f) / SR
    a = sum(np.sin(h * phase) / h ** 0.6 for h in range(1, 9))
    a = a * (0.55 + 0.45 * np.sin(2 * np.pi * 75 * t)) + 2 * noise(0.32, 900, 3000)
    return fade(a / np.abs(a).max(), 0.02, 0.12)


def drip():
    t = times(0.5)
    f = 500 + 900 * np.minimum(t / 0.06, 1)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)


def water(seconds):
    t = times(seconds)
    return fade(noise(seconds, 150, 900) * (0.55 + 0.45 * np.sin(t * 2.1) * np.sin(t * 0.8)), 1.0, 1.0)


def deep_call(seconds=3.0):
    t = times(seconds)
    f = np.interp(t / seconds, [0, .3, .65, 1], [95, 210, 140, 70]) * (1 + .03 * np.sin(2 * np.pi * 4 * t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    a = fade(np.sin(phase) + .5 * np.sin(2 * phase) + .25 * np.sin(3 * phase), .5, 1.0)
    out = np.zeros(len(a) + SR)
    for delay, gain in ((0, 1), (.31, .4), (.67, .2)):
        i = int(delay * SR)
        out[i:i + len(a)] += a * gain
    return out / np.abs(out).max()


def splash():
    t = times(1.4)
    return fade(noise(1.4, 200, 3500) * np.exp(-t * 3.5), .03, .3)
