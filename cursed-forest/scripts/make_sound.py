"""Synthesizes the 14 s soundscape (wind, footsteps, creaks, drone). Stdlib + ffmpeg only."""
import math, random, struct, subprocess, wave
from pathlib import Path

SR, DUR = 44100, 14.0
random.seed(3)
N = int(SR * DUR)
out = [0.0] * N

def add(start, length, fn):
    a = int(start * SR)
    for i in range(int(length * SR)):
        if a + i < N:
            out[a + i] += fn(i / SR)

def noise(cut):
    state = [0.0]
    def step():
        state[0] += cut * (random.uniform(-1, 1) - state[0])
        return state[0]
    return step

wind = noise(0.035)
add(0, DUR, lambda t: wind() * (0.55 + 0.3 * math.sin(t * 0.9)) * min(1, t / 1.5))

# footsteps: one per half gait cycle (150 px/s walk, 38 px per radian), then the step back
for t0, gain in [(k * math.pi * 38 / 150 + 0.4, 0.8) for k in range(7)] + [(10.85, 1.0)]:
    n = noise(0.18)
    add(t0, 0.18, lambda t, n=n, g=gain: g * n() * math.exp(-t * 28))

# wooden creaks as each tree turns
for t0, f in [(6.4, 85), (7.0, 62), (7.6, 74), (8.3, 98)]:
    ph = [0.0]
    def creak(t, f=f, ph=ph):
        ph[0] += (f + 25 * math.sin(t * 3) + 18 * t) / SR
        grain = (ph[0] % 1) ** 14                      # stick-slip pulses
        return 0.3 * grain * math.sin(math.pi * t / 1.7) * (0.6 + 0.4 * math.sin(t * 23))
    add(t0, 1.7, creak)

# low drone swelling under the turn
add(6.0, 7.6, lambda t: 0.13 * min(1, t / 4) * min(1, (7.6 - t) / 0.4)
    * (math.sin(2 * math.pi * 55 * t) + math.sin(2 * math.pi * 58.3 * t) + 0.4 * math.sin(2 * math.pi * 110.7 * t)))

# lantern sputter and snuff
for t0 in (11.75, 12.05, 12.3, 12.55):
    n = noise(0.6)
    add(t0, 0.09, lambda t, n=n: 0.3 * n() * math.exp(-t * 40))
puff = noise(0.09)
add(12.75, 0.5, lambda t: 1.1 * puff() * math.exp(-t * 9))

# one deep thud after dark
add(13.05, 0.9, lambda t: 0.75 * math.sin(2 * math.pi * (52 - 14 * t) * t) * math.exp(-t * 4))

peak = max(abs(v) for v in out)
assets = Path(__file__).resolve().parent.parent / "assets"
wav = assets / "soundscape.wav"
with wave.open(str(wav), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(v / peak * 26000)) for v in out))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "192k", str(assets / "soundscape.mp3")], check=True)
wav.unlink()
