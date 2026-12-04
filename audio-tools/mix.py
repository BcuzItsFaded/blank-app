"""Voice (Kokoro, local) + synthesized sound design + low drone, mixed to a stereo track and muxed onto a film's MP4.
usage: mix.py croc|tenant"""
import sys, subprocess, numpy as np
from scipy import signal
from kokoro_onnx import Kokoro

SR = 44100
FPS = 30
film = sys.argv[1]
rng = np.random.default_rng(7)
k = Kokoro("kmodel/kokoro-v1.0.onnx", "kmodel/voices-v1.0.bin")

CFG = {
  "croc": dict(N=900, voice="bm_george", video="croc/out/croc.mp4", out="croc/out/croc-sound.mp4", lines=[
    (0, "Imagine standing beside a river, when a crocodile the size of a school bus suddenly emerges from the water.", 150),
    (150, "Around 80 million years ago, a monstrous crocodilian called Deinosuchus terrorized prehistoric waterways.", 300),
    (300, "It could grow over 30 feet long, with massive teeth capable of crushing bones.", 450),
    (450, "Scientists have discovered dinosaur fossils bearing bite marks attributed to this enormous predator.", 600),
    (600, "Even dinosaurs weren't safe near the water.", 720),
    (726, "And the most terrifying part?", 780),
    (786, "You could be standing just feet away from it, without ever knowing it was there.", 898)]),
  "tenant": dict(N=3600, voice="bf_emma", video="tenant/out/tenant.mp4", out="tenant/out/tenant-sound.mp4", lines=[
    (60, "In 2021, a twenty-four-year-old woman rented the cheapest apartment in Ravenwood. Seven hundred dollars a month. No questions asked.", 300),
    (306, "The landlord called it a quiet unit. One bedroom, one window, one shared wall. He didn't mention who was on the other side.", 540),
    (546, "Because that apartment had been sealed for five years. Bolted from the outside. No tenant. No mail. No water.", 840),
    (846, "The first night, she heard breathing through the wall. Slow. Steady. Keeping time with her own.", 1190),
    (1206, "I told myself it was the pipes.", 1318),
    (1326, "She started leaving her phone recording while she slept. On the ninth night, at three fourteen A.M., the audio picks up a voice.", 1675),
    (1686, "It isn't speaking to her. It's repeating her. Every word she'd said that day. The phone call to her mother, the argument at work, the prayer she whispered before bed. Played back, one hour late.", 2036),
    (2046, "She called the police on a Tuesday.", 2230),
    (2406, "The responding officer knocked on the sealed door, out of habit.", 2560),
    (2628, "Something knocked back.", 2700),
    (2706, "Inside, they found a mattress. A chair facing the wall.", 2876),
    (2886, "Forty-one Polaroids. All of her, asleep. Dated in the same handwriting.", 3116),
    (3124, "And on the floor, a receipt. Dated six weeks before she moved in. For a drill bit, a camera, and one tube of caulk.", 3316),
    (3326, "The man was never identified. The apartment is sealed again.", 3440),
    (3446, "And the recording from her ninth night is still the only evidence anyone has.", 3566)]),
}[film]
S = 1.2 if film == "croc" else 1.0
N = CFG["N"]; T = N / FPS * S
total = int(T * SR)
tt = np.arange(total) / SR
fr = lambda f: int(f / FPS * SR)

def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "band", fs=SR, output="sos"), x)
def put(buf, x, at, g=1.0, raw=False):
    i = int(at * (1 if raw else S) * SR)
    j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += x[: j - i] * g
def env(n, a, d):  # attack/decay seconds
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
noise = lambda n: rng.standard_normal(n)
def brown(n): x = np.cumsum(noise(n)); x -= lp(x, 20, 1) * 0 ; x = hp(x, 25); return x / (np.abs(x).max() + 1e-9)
def pink(n): return lp(noise(n), 3000, 1) / 3

# ---------------------------------------------------------------- voice
def speak(text, speed):
    s, sr = k.create(text, voice=CFG["voice"], speed=speed, lang="en-us")
    s = signal.resample_poly(s, SR, sr)
    return s.astype(np.float64)
voice = np.zeros(total); spans = []
prev_end = 0.0
import re
for a, text, b in CFG["lines"]:
    start = max(a / FPS * S, prev_end + 0.15); avail = b / FPS * S - start
    if film == "croc":
        sp = 0.92; x = speak(text, sp)
        if len(x) / SR > avail: sp = min(1.35, sp * len(x) / SR / avail * 1.03); x = speak(text, sp)
        parts = [x]
    else:
        sp = 1.12; parts = [speak(t, sp) for t in re.findall(r"[^.?!]+[.?!]", text)]
    gap = 0.3 if film == "tenant" else 0.0
    cur = start
    for x in parts:
        put(voice, x, cur, raw=True); cur += len(x) / SR + gap
    cur -= gap; d = cur - start
    print(f"{start:6.2f}s  {d:5.2f}s  window {avail:5.2f}s  {'!! over ' + format(d - avail, '.2f') if d > avail else ''}  {text[:46]}")
    spans.append((start, cur)); prev_end = cur
vm = np.zeros(total)  # voice activity, smoothed, for ducking
for s0, s1 in spans: vm[int(s0 * SR): int(s1 * SR)] = 1
vm = lp(vm, 4, 1); duck = 1 - 0.55 * np.clip(vm, 0, 1)

# ---------------------------------------------------------------- sound design
bed = np.zeros(total); music = np.zeros(total)
def drone(f0, g, lo=0, hi=None, wob=0.07):
    x = sum(np.sin(2 * np.pi * f0 * m * tt + 0.3 * np.sin(2 * np.pi * wob * tt + m)) * a for m, a in [(1, 1), (1.5, 0.35), (2.004, 0.25), (0.5, 0.6)])
    x = lp(x, 400, 2)
    m = np.zeros(total); lo = lo or 0; hi = hi or T
    m[int(lo * SR): int(hi * SR)] = 1; m = lp(m, 0.6, 1)
    return x * m * g
def tick(at, g=0.5, f=1800):
    n = int(0.07 * SR); x = bp(noise(n), f * 0.7, f * 1.4) * env(n, 0.0005, 0.012)
    put(bed, x * g, at)
def thud(at, g=0.9, f=55, d=0.22):
    n = int(0.6 * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * (f + 40 * np.exp(-t * 30)) * t) * env(n, 0.002, d); put(bed, x * g, at)
def knock(at, g=0.9, hard=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; x = (np.sin(2 * np.pi * (110 + 60 * np.exp(-t * 40)) * t) + 0.5 * lp(noise(n), 900) * np.exp(-t * 60)) * env(n, 0.001, 0.06 * hard); put(bed, x * g, at)
def swell(at, dur, g=0.5, lo=200, hi=2500, rise=True):
    n = int(dur * SR); t = np.linspace(0, 1, n); e = (t ** 2.2 if rise else (1 - t) ** 1.5); x = bp(noise(n), lo, hi, 2) * e; put(bed, x * g, at)
def hit(at, g=0.9): thud(at, g, 42, 0.6); n = int(1.6 * SR); put(bed, lp(noise(n), 300) * env(n, 0.005, 0.5) * 0.5 * g, at)
def breath(at, dur, g=0.35):
    n = int(dur * SR); t = np.linspace(0, 1, n); e = np.sin(np.pi * t) ** 2; x = bp(noise(n), 300, 1600, 2) * e; put(bed, x * g, at)

if film == "croc":
    bed += lp(brown(total), 600, 1) * 0.5 * (((tt / S < 5) | (tt / S > 20)) * 1.0)             # the river, early and late
    bed += lp(pink(total), 800, 1) * 0.05
    music += drone(55, 0.20) + drone(41.2, 0.12, 10 * S, T)
    for i, f in enumerate(range(150, 720, 30)):                                          # the pulse arrives at 5 s and tightens
        gap = 1.0 - 0.45 * (i / 19);
    t = 7.0
    while t < 24.0: thud(t, 0.35 + 0.5 * (t - 7) / 17, 50, 0.16); thud(t + 0.28, 0.2 + 0.3 * (t - 7) / 17, 46, 0.12); t += 1.1 - 0.5 * (t - 7) / 17
    swell(3.2, 1.0, 0.6, 150, 3000); thud(4.1, 1.0, 50, 0.5); swell(4.0, 0.7, 0.5, 400, 4500, False)   # the head breaks the water, frame ~120
    n = int(1.2 * SR); put(bed, bp(noise(n), 500, 6000) * env(n, 0.002, 0.25) * 0.5, 4.0)
    for at in (17.4, 17.7, 18.0): put(bed, lp(noise(int(0.12 * SR)), 2500) * env(int(0.12 * SR), 0.001, 0.025) * 0.9, at)  # crunch of the bite
    swell(21.0, 3.0, 0.6, 100, 2500)                                                     # the dark comes in
    music *= np.where((tt / S > 24.0) & (tt / S < 26.0), 0.15, 1.0)                              # a hush under "the most terrifying part"
    bed *= np.where((tt / S > 24.4) & (tt / S < 26.0), 0.0, 1.0)
    hit(27.8, 1.0)                                                                       # the eyes surface, frame 845
    for at in (28.3, 29.0): thud(at, 0.25, 50, 0.3)
else:
    bed += pink(total) * 0.05 + lp(brown(total), 300, 1) * 0.12                          # room tone
    music += drone(48.99, 0.07) + drone(36.7, 0.06, 20, 112)
    for s in range(int(T)):                                                              # the clock; it stops in the dark and comes back
        if not (92 <= s <= 99 or s >= 119): tick(s + 0.0, 0.5 if s % 2 else 0.4)
    for s in np.arange(28.0, 44.0, 2.4): breath(s, 1.1, 0.28); breath(s + 1.2, 1.0, 0.2)  # breathing through the wall, 2.4 s, with the arcs
    for s in np.arange(41.0, 43.7, 2.4): pass
    # the pipes: a low metallic clank
    for at in (40.5, 42.2): n = int(0.8 * SR); t = np.arange(n) / SR; put(bed, (np.sin(2 * np.pi * 310 * t) + 0.6 * np.sin(2 * np.pi * 523 * t)) * env(n, 0.002, 0.18) * 0.12, at)
    swell(52.0, 1.0, 0.5, 600, 5000)                                                    # the 3:14 spike
    n = int(0.5 * SR); put(bed, np.sin(2 * np.pi * 880 * np.arange(n) / SR) * env(n, 0.002, 0.12) * 0.1, 44.4)
    for layer, off in enumerate((0.0, 0.2, 0.5)):                                       # layered whispers, out of sync
        for at in np.arange(59.5 + off, 67.5, 0.55 + 0.07 * layer): n = int((0.2 + 0.15 * rng.random()) * SR); put(bed, bp(noise(n), 1500 + 600 * layer, 6500, 2) * np.sin(np.linspace(0, np.pi, n)) * 0.07, at)
    for at in (82.3, 83.3, 84.3): knock(at, 0.8)                                         # the officer
    for at in (86.4, 87.1): knock(at, 1.0, 1.8)                                          # something knocks back
    n = int(2.2 * SR); t = np.arange(n) / SR; sq = signal.sawtooth(2 * np.pi * (140 + 40 * np.sin(t * 2.4)) * t); put(bed, lp(sq, 700) * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.12, 88.0)  # the door
    swell(96.0, 3.5, 0.2, 80, 1200); hit(110.0, 0.5)                                    # the dark outro

# ---------------------------------------------------------------- mix
mix = voice * 1.0 + (bed + music) * duck * 0.9
mix[int(T * SR) - int(0.05 * SR):] = 0 if film == "tenant" else mix[int(T * SR) - int(0.05 * SR):]
fade = np.ones(total); fade[:int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR)); mix *= fade
# a simple loudness target (~ -17 LUFS-ish by RMS) with a ceiling
rms = np.sqrt(np.mean(mix ** 2)); mix *= 0.155 / (rms + 1e-9); mix = np.tanh(mix / 0.85) * 0.85
peak = np.abs(mix).max()
if peak > 0.89: mix *= 0.89 / peak
L = mix; R = np.concatenate([np.zeros(int(0.012 * SR)), mix[:-int(0.012 * SR)]]) * 0.97   # a hair of width
st = np.stack([L, R], 1).astype(np.float32)
import soundfile as sf
sf.write(f"{film}_audio.wav", st, SR)
print("peak", float(np.abs(st).max()), "rms", float(np.sqrt(np.mean(st ** 2))))
vf = ["-vf", f"setpts={S}*PTS,fps=30", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p"] if S != 1 else ["-c:v", "copy"]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", CFG["video"], "-i", f"{film}_audio.wav", *vf, "-c:a", "aac", "-b:a", "192k", "-shortest", CFG["out"]], check=True)
print("wrote", CFG["out"])
