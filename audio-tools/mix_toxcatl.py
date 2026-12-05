"""Toxcatl film: Kokoro narration timed to the film's scenes + sound design. usage: mix_toxcatl.py"""
import re, subprocess, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro

SR, FPS, END, VOICE = 44100, 30, 3570, "bm_george"
RAW = [330, 270, 240, 330, 210, 270, 210, 300, 210, 150, 330, 150, 240, 240, 300, 240, 300]
raw_sum = sum(RAW)
LENS = [round(l * END / raw_sum) for l in RAW]; LENS[-1] += END - sum(LENS)
STARTS = [sum(LENS[:i]) for i in range(len(LENS))]
TOTAL_S = 3600 / FPS
SEC = lambda f: f / FPS
total = int(TOTAL_S * SR); tt = np.arange(total) / SR
rng = np.random.default_rng(11)
k = Kokoro("kmodel/kokoro-v1.0.onnx", "kmodel/voices-v1.0.bin")

NARR = [  # one entry per scene, in the script's order
  "Imagine attending a sacred celebration, surrounded by music, dancing, and hundreds of people, completely unaware that you are about to become the victim of a horrific massacre.",
  "In 1520, the Aztec capital of Tenochtitlan was one of the most magnificent cities in the world.",
  "But its people were living under the growing threat of Spanish conquistadors.",
  "During a religious festival known as Toxcatl, Aztec nobles, priests, warriors, and musicians gathered to honor their gods.",
  "What should have been a sacred celebration became a nightmare.",
  "Pedro de Alvarado, a Spanish commander, ordered a massacre of the assembled Aztecs.",
  "Many of the victims were unarmed.",
  "Historical accounts describe desperate people begging for mercy, and families discovering that their loved ones had been slaughtered.",
  "The sacred celebration had become a scene of unimaginable horror.",
  "But why did Alvarado order the massacre?",
  "Spanish accounts claimed that the Aztecs were preparing an uprising. Indigenous accounts, however, portrayed the massacre as an unprovoked act of brutality. Some also attributed it to Spanish greed for gold.",
  "The exact motive remains disputed.",
  "News of the massacre spread throughout Tenochtitlan, igniting a rebellion against the Spanish occupiers.",
  "The violence contributed to a devastating conflict that would eventually destroy the Aztec capital in 1521.",
  "What makes this story particularly disturbing is that these people had gathered to celebrate their faith, not knowing that their sacred festival would become one of the darkest events of the Spanish conquest.",
  "Today, historians remember this atrocity as the Toxcatl Massacre, also known as the Massacre in the Great Temple.",
  "And the most terrifying part? This isn't an ancient horror legend. It actually happened.",
]

def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "band", fs=SR, output="sos"), x)
noise = lambda n: rng.standard_normal(n)
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i] * g

# ---------------------------------------------------------------- narration, timed to each scene
def speak(text, speed):
    s, sr = k.create(text, voice=VOICE, speed=speed, lang="en-us")
    return signal.resample_poly(s, SR, sr).astype(np.float64)
voice = np.zeros(total); spans = []; prev_end = 0.0
for i, text in enumerate(NARR):
    start = max(SEC(STARTS[i]) + 0.1, prev_end + 0.15)
    avail = SEC(STARTS[i] + LENS[i]) - start
    sp = 1.0
    parts = [speak(s, sp) for s in re.findall(r"[^.?!]+[.?!]", text)]
    dur = sum(len(p) for p in parts) / SR + 0.25 * (len(parts) - 1)
    if dur > avail:
        sp = min(1.3, 1.0 * dur / avail * 1.03)
        parts = [speak(s, sp) for s in re.findall(r"[^.?!]+[.?!]", text)]
        dur = sum(len(p) for p in parts) / SR + 0.25 * (len(parts) - 1)
    cur = start
    for p in parts:
        put(voice, p, cur); cur += len(p) / SR + 0.25
    end = cur - 0.25
    flag = f"  !! {end - (start + avail):+.2f}s past its scene" if end > start + avail else ""
    print(f"scene {i:2d}  {start:6.2f}s-{end:6.2f}s  window {avail:5.2f}s  speed {sp:.2f}{flag}")
    spans.append((start, end)); prev_end = end
vm = np.zeros(total)
for s0, s1 in spans: vm[int(s0 * SR): int(s1 * SR)] = 1
duck = 1 - 0.5 * np.clip(lp(vm, 4, 1), 0, 1)

# ---------------------------------------------------------------- sound design
bed = np.zeros(total); pan_l = np.zeros(total); pan_r = np.zeros(total)
def drum(at, g=0.6, f=90, d=0.18):
    n = int(0.5 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 40)) * t) * env(n, 0.002, d) + 0.25 * lp(noise(n), 1200) * env(n, 0.001, 0.03)
    put(bed, x * g, at)
def thud(at, g=0.8, f=45, d=0.5):
    n = int(1.2 * SR); t = np.arange(n) / SR
    put(bed, np.sin(2 * np.pi * (f + 30 * np.exp(-t * 20)) * t) * env(n, 0.003, d) * g, at)
def swell(at, dur, g, lo, hi, rise=True):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    e = (t ** 2) if rise else (1 - t) ** 1.5
    put(bed, bp(noise(n), lo, hi) * e * g, at)
def hoof(at, g=0.35):
    n = int(0.12 * SR); put(bed, bp(noise(n), 300, 1400) * env(n, 0.001, 0.03) * g, at)
def bell(at, f=392, g=0.25, d=2.5):
    n = int(d * 3 * SR); t = np.arange(n) / SR
    put(bed, (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t)) * env(n, 0.005, d) * g, at)

# the festival drums: a two-beat pulse at about 120 bpm while the dancers turn
def drum_run(a, b, bpm=120, g=0.55):
    t = a
    while t < b: drum(t, g); drum(t + 0.25, g * 0.6); t += 60 / bpm
# the drums stop dead at "What should have been"
drum_run(SEC(STARTS[0]) + 2.0, SEC(STARTS[3]) + 9.0, 118, 0.5)
drum_run(SEC(STARTS[3]) + 9.5, SEC(STARTS[4]) - 0.2, 124, 0.6)
thud(SEC(STARTS[4]) + 0.05, 0.9, 60, 0.3)                    # the stop
# the crowd, low, under the festival
swell(SEC(STARTS[0]), 10.0, 0.05, 120, 900, True)
swell(SEC(STARTS[3]), 12.0, 0.05, 150, 1000, True)
# the city and the lake
swell(0.0, 4.0, 0.03, 60, 500, True)
# soldiers: a rising, low drone under "conquistadors"
pan_l += 0.10 * np.sin(2 * np.pi * 58 * tt) * (tt > SEC(STARTS[2])) * (tt < SEC(STARTS[3]))
# Alvarado: hooves and a gate
for t in np.arange(SEC(STARTS[5]) + 0.5, SEC(STARTS[6]) - 0.2, 0.42): hoof(t, 0.32)
swell(SEC(STARTS[5]) + 0.2, 4.0, 0.12, 80, 500, True)
# the unarmed, and the moans: low voices, not music
swell(SEC(STARTS[6]), 6.0, 0.05, 200, 700, False)
for t in np.arange(SEC(STARTS[7]) + 1.0, SEC(STARTS[7] + LENS[7]) - 1.0, 2.6): swell(t, 1.4, 0.05, 250, 900, False)
# the stopped city: silence, then a single low breath
thud(SEC(STARTS[8]) + 0.3, 0.5, 42, 0.9)
# why: one slow pulse
for t in (SEC(STARTS[9]) + 1.0, SEC(STARTS[9]) + 3.0): thud(t, 0.5, 46, 0.6)
# the two accounts: a rising tone left, a falling tone right, then they go unresolved
a0, a1 = SEC(STARTS[10]), SEC(STARTS[11])
mask = ((tt > a0) & (tt < a1 + 1.0)).astype(float)
pan_l += 0.07 * np.sin(2 * np.pi * (110 + 22 * np.clip((tt - a0) / (a1 - a0), 0, 1)) * tt) * mask
pan_r += 0.07 * np.sin(2 * np.pi * (165 - 22 * np.clip((tt - a0) / (a1 - a0), 0, 1)) * tt) * mask
# the dispute: the two stay apart and do not settle
# rebellion: drums return and speed up, a rising crowd
drum_run(SEC(STARTS[12]), SEC(STARTS[13]) - 0.5, 150, 0.55)
swell(SEC(STARTS[12]) + 2.0, 8.0, 0.09, 150, 1200, True)
# the capital burns: fire crackle and a low fall
for t in np.arange(SEC(STARTS[13]) + 0.5, SEC(STARTS[14]), 0.12):
    n = int(0.05 * SR); put(bed, hp(noise(n), 2000) * env(n, 0.001, 0.02) * 0.12, t)
thud(SEC(STARTS[13]) + 4.0, 0.9, 40, 0.8)
# disturbing: a sparse low drone
pan_l += 0.05 * np.sin(2 * np.pi * 49 * tt) * ((tt > SEC(STARTS[14])) & (tt < SEC(STARTS[15])))
# today: one bell
bell(SEC(STARTS[15]) + 0.5, 392, 0.22, 2.5)
# the end: silence, one thud on "It actually happened", then a fade
thud(SEC(STARTS[16]) + 10.0, 0.8, 42, 0.9)
# a faint pad under the whole film
pad = 0.025 * (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt))
pan_l += pad; pan_r += pad

bed_mix = bed * duck
L = voice + bed_mix + pan_l * duck
R = voice + bed_mix + pan_r * duck
mix = np.stack([L, R], 1)
fade = np.ones(total); fa = int(0.05 * SR); fade[:fa] = np.linspace(0, 1, fa); fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR))
mix *= fade[:, None]
rms = np.sqrt(np.mean(mix ** 2)); mix *= 0.155 / (rms + 1e-9); mix = np.tanh(mix / 0.85) * 0.85
sf.write("toxcatl_audio.wav", mix.astype(np.float32), SR)
print("peak", float(np.abs(mix).max()), "rms", float(np.sqrt(np.mean(mix ** 2))))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "toxcatl/out/toxcatl.mp4", "-i", "toxcatl_audio.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "toxcatl/out/toxcatl-sound.mp4"], check=True)
print("wrote toxcatl/out/toxcatl-sound.mp4")
