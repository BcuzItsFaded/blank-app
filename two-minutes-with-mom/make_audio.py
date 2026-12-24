"""Builds the two-minute audio track for "Two Minutes With Mom".

Voices: Kokoro (kokoro-onnx). Music and sound effects are synthesized here.
Usage: python make_audio.py MODEL.onnx VOICES.bin OUT_DIR
Writes full_mix.mp3, voices_only.mp3 and cues.json (who speaks when).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro

SR, LENGTH = 48000, 120.0
model, voices, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
tts = Kokoro(model, voices)
rng = np.random.default_rng(417)
N = int(LENGTH * SR)

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def env(d, decay): return np.exp(-t_(d) * decay)
def filt(a, kind, f, order=4): return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output="sos"), a)
def say(text, voice, speed=1.0, tremble=0.0):
    a, sr = tts.create(text, voice=voice, speed=speed, lang="en-us")
    a = signal.resample_poly(a, SR, sr)
    loud = np.flatnonzero(np.abs(a) > 0.012)
    a = a[max(loud[0] - 480, 0): loud[-1] + 2400]
    if tremble:                                  # slight waver in pitch and level
        t = np.arange(len(a)) / SR
        a = np.interp(t + tremble * 0.0011 * np.sin(2 * np.pi * 5.6 * t), t, a) * (1 + tremble * 0.13 * np.sin(2 * np.pi * 6.1 * t))
    return a * (0.6 / np.max(np.abs(a)))
def reverb(a, wet, tail, tone=5000):
    ir = noise(tail) * np.exp(-t_(tail) * 6 / tail)
    ir = filt(ir, "lowpass", tone); ir /= np.sqrt(np.sum(ir ** 2))
    w = signal.fftconvolve(a, ir); d = np.zeros_like(w); d[:len(a)] = a
    return d * (1 - wet) + w * wet

lab = lambda a: reverb(a, 0.18, 1.4)
room = lambda a: reverb(a, 0.08, 0.4)
voice, fx, music = np.zeros(N), np.zeros(N), np.zeros(N); cues = []
def put(track, a, at, gain=1.0):
    i = int(at * SR); n = min(len(a), len(track) - i)
    if n > 0: track[i:i + n] += a[:n] * gain
CAST = {"scientist": ("bm_george", 1.0), "maya": ("af_heart", 0.95), "lucy": ("af_bella", 0.95)}
def L(who, at, text, sp=1.0, tr=0.0, space=room, show=None, gain=1.0):
    v, base = CAST[who]; a = say(text, v, base * sp, tr) * gain
    put(voice, space(a), at); end = at + len(a) / SR
    cues.append({"who": who, "start": round(at, 2), "end": round(end, 2), "text": show or text}); return end

# ---------------- dialogue ----------------
e = L("scientist", 2.2, "You've spent eighty thousand dollars, to visit April seventeenth, twenty twenty six?", 1.06, space=lab)
e = L("scientist", max(e + .55, 7.4), "What happened that day?", space=lab)
e = L("maya", e + .35, "Nothing special.", .9, space=lab)
e = L("scientist", e + .35, "You understand you only get one trip?", 1.05, space=lab)
L("maya", e + .3, "I know.", .88, space=lab)
L("lucy", 19.0, "Please, sweetheart. Mommy's trying.", .95, .8)
e = L("lucy", 23.6, "Who are you? How did you get in here?", 1.12, .4)
L("maya", 27.0, "Please don't scream. I'm here to help.", .95)
L("maya", 31.7, "Her stomach hurts. She needs to be held upright.", 1.0)
L("maya", 35.9, "Try rubbing her back, in little circles.", .92)
L("lucy", 42.6, "I haven't slept in three days.", .9, 1.0)
L("maya", 45.0, "I know.", .82)
L("lucy", 47.6, "Her father left before she was born.", .92, .4)
L("lucy", 50.9, "I can't afford this apartment. I don't know what I'm doing.", .98, .9)
L("lucy", 55.5, "What if she grows up hating me?", .9, 1.0)
L("maya", 57.8, "She won't.", .9)
L("lucy", 59.2, "How could you possibly know that?", .98, .3)
L("lucy", 67.1, "My grandmother gave me that.", .92, .2)
L("maya", 69.5, "You'll give it to your daughter, on her eighteenth birthday.", .98)
L("maya", 73.6, "The night before she leaves for college.", .9, .3)
L("lucy", 76.5, "Maya?", .72, .8)
L("maya", 78.0, "Hi, Mom.", .74, .9)
L("lucy", 81.0, "You're beautiful.", .8, .8)
L("lucy", 84.6, "Did I do okay?", .8, 1.1)
L("maya", 86.3, "You worked two jobs. You never missed a birthday. You taught me how to drive.", 1.05, .5)
L("maya", 91.6, "You even learned how to braid my hair, from YouTube.", 1.06, .4)
L("lucy", 94.8, "Are you happy?", .84, .8)
L("maya", 96.2, "Because of you.", .82, .8)
L("lucy", 98.5, "Why did you come back to this day?", .95, .3)
L("maya", 100.9, "I found your old diary.", .88, .5)
L("maya", 103.6, "You wrote that today was the loneliest day of your life.", .96, .9)
L("maya", 107.8, "I just wanted you to know how it turned out.", .94, .9)
L("scientist", 112.6, "Did you get to say goodbye?", 1.02, space=lab)

# ---------------- effects ----------------
def beep(f=1320, d=.09): return np.sin(2 * np.pi * f * t_(d)) * np.hanning(int(d * SR)) * .3
def click(f=1800): return (np.sin(2 * np.pi * f * t_(.03)) + noise(.03) * .5) * env(.03, 180) * .4
def whoosh(d, lo, hi, up=True):
    a = np.zeros(int(d * SR)); t = t_(d)
    for i in range(8):
        f0 = lo * (hi / lo) ** (i / 7); p = i / 7 if up else 1 - i / 7
        a += filt(noise(d), "bandpass", [f0 * .8, f0 * 1.25], 2) * np.exp(-((t / d - p) / .22) ** 2)
    return a * .22
def riser(d):
    t = t_(d); f = 90 * (12 ** (t / d)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .5 * np.sin(ph * 1.5) + .3 * np.sin(ph * 2.01)) * (t / d) ** 2 * .3
def boom(d=2.0): return np.sin(2 * np.pi * np.cumsum(np.interp(t_(d), [0, d], [70, 30])) / SR) * env(d, 2.6) * .9
def shimmer(d=2.2):
    a = np.zeros(int(d * SR))
    for i in range(26): put(a, np.sin(2 * np.pi * rng.choice([1568, 1760, 2093, 2349, 2637, 3136]) * t_(.7)) * env(.7, 7) * .07, rng.uniform(0, d - .7))
    return a
def wail(d, f0=470, level=1.0):
    """One newborn cry: a voiced wail with formants, rising then falling."""
    t = t_(d); f = f0 * np.interp(t / d, [0, .15, .55, 1], [.82, 1.12, 1.05, .72]) * (1 + .02 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = signal.sawtooth(ph) + .5 * signal.sawtooth(ph * 1.005) + noise(d) * .12
    a = filt(s, "bandpass", [850, 1500], 2) + .8 * filt(s, "bandpass", [2400, 3700], 2) + .25 * filt(s, "bandpass", [380, 700], 2)
    a *= np.interp(t / d, [0, .1, .7, 1], [0, 1, .85, 0]) * (1 + .22 * np.sin(2 * np.pi * 24 * t))
    return a * .30 * level
def crying(a0, a1, level, every=1.12):
    t = a0; i = 0
    while t < a1 - .4:
        d = rng.uniform(.62, .95) * every; d = min(d, a1 - t)
        put(fx, room(wail(d, rng.uniform(440, 520), level * rng.uniform(.8, 1))), t)
        if i % 3 == 2: put(fx, filt(noise(.22), "bandpass", [900, 3200]) * np.hanning(int(.22 * SR)) * .07 * level, t + d + .02)
        t += d + rng.uniform(.12, .3) * every; i += 1
def coo(f=520, d=.5):
    t = t_(d); g = f * np.interp(t / d, [0, .4, 1], [.9, 1.12, .85]); return np.sin(2 * np.pi * np.cumsum(g) / SR) * np.hanning(int(d * SR)) * .12
def burp():
    d = .3; t = t_(d); a = signal.sawtooth(2 * np.pi * np.cumsum(np.interp(t, [0, d], [175, 120]) * (1 + .1 * np.sin(2 * np.pi * 27 * t))) / SR)
    return filt(a, "bandpass", [240, 1000], 2) * np.hanning(int(d * SR)) * .8
def sob(d=.42, level=1.0):
    t = t_(d); a = filt(noise(d), "bandpass", [600, 2600]) * .10 + filt(signal.sawtooth(2 * np.pi * np.cumsum(np.interp(t, [0, d], [330, 250])) / SR), "bandpass", [350, 1300], 2) * .13
    return a * np.hanning(int(d * SR)) * (1 + .5 * np.sin(2 * np.pi * 9 * t)) * level
def breath(d=.6, level=1.0): return filt(noise(d), "bandpass", [700, 3000]) * np.hanning(int(d * SR)) * .07 * level
def cloth(d=.5): return filt(noise(d), "bandpass", [400, 2600]) * np.hanning(int(d * SR)) * .09 * (1 + .6 * np.sin(2 * np.pi * 9 * t_(d)))
def step(): return filt(noise(.14), "lowpass", 700) * env(.14, 30) * .5
def chain():
    a = np.zeros(int(.7 * SR))
    for i in range(12): put(a, np.sin(2 * np.pi * rng.uniform(4200, 7600) * t_(.09)) * env(.09, 48) * .07, rng.uniform(0, .55))
    return a
def paper(d=.7):
    g = np.abs(np.interp(t_(d), np.linspace(0, d, 24), rng.uniform(0, 1, 24))); return filt(noise(d), "highpass", 2200) * .16 * g * np.hanning(int(d * SR))
def pen(d):
    g = np.abs(np.sin(2 * np.pi * 4.3 * t_(d))) ** .7 * np.abs(np.interp(t_(d), np.linspace(0, d, int(d * 9)), rng.uniform(.3, 1, int(d * 9)))); return filt(noise(d), "bandpass", [2600, 7000]) * .06 * g
F = lambda a, at, g=1.0: put(fx, a, at, g)

for i, at in enumerate((.5, 1.0, 1.5)): F(lab(beep(880)), at, .8)
for at in (6.75, 6.95, 7.1): F(lab(click(2400)), at, .5)
F(lab(riser(2.7)), 12.6, .9); F(lab(whoosh(2.0, 200, 5000)), 13.3, 1.1)
for i in range(6): F(lab(beep(1320 + 90 * i, .07)), 12.7 + i * .33, .7)
F(lab(boom()), 15.0, .9); F(reverb(shimmer(), .4, 2), 15.1, .9)
crying(15.6, 18.8, .8); crying(18.8, 21.7, .34); crying(21.7, 23.4, .8); crying(23.4, 29.7, .3)
crying(29.7, 31.5, .62); crying(31.5, 34.9, .28); crying(34.9, 38.4, .4, 1.3); F(room(wail(.5, 430, .25)), 38.7)
F(room(step()), 23.0); F(room(step()), 30.0); F(room(click(1200)), 30.7, 1.4)
for at in (31.0, 34.6, 35.4): F(room(cloth()), at)
for i in range(6): F(room(cloth(.42)), 37.0 + i * .45, .55)
F(room(burp()), 39.75); F(room(coo()), 40.6, .8); F(room(coo(480, .4)), 41.6, .6)
for at in (41.1, 41.75, 44.45, 46.0): F(room(sob(.45)), at, .9)
F(room(cloth(.9)), 46.4); F(room(breath(.7)), 49.95); F(room(cloth(.4)), 49.9, .7); F(room(cloth(.7)), 53.9, .8); F(room(sob(.35, .6)), 57.35)
F(room(chain()), 63.0, 1.5); F(room(breath(.6)), 64.5); F(room(chain()), 65.7, 1.4)
F(room(cloth(.6)), 72.7, .8); F(room(breath(.8)), 75.6, 1.1); F(room(sob(.35, .5)), 79.1)
F(room(cloth(.5)), 80.3, .6); F(room(cloth(.9)), 82.4, 1.1); F(room(sob(.4, .7)), 83.7)
F(room(sob(.22, .6)), 91.15); F(room(sob(.2, .5)), 91.35); F(room(breath(.5)), 97.4)
for i in range(9): F(room(beep(1046, .08)), 97.75 + i * 1.35, .42)
F(room(breath(.6, 1.3)), 102.75); F(room(sob(.45)), 106.75); F(room(sob(.4)), 107.25, .8)
F(reverb(shimmer(1.8), .4, 2), 109.6, 1.0); F(whoosh(1.4, 4500, 220, False), 109.9, .9); F(lab(boom(1.6)), 111.1, .5)
F(lab(step()), 111.9, .6); F(lab(step()), 112.3, .6)
F(lab(paper(.8)), 114.5, 1.2); F(lab(pen(2.7)), 115.5, 1.5); F(lab(cloth(.6)), 118.55, .8)

# ---------------- music: felt piano and warm strings, D major ----------------
NOTE = {n: i for i, n in enumerate("C Cs D Ds E F Fs G Gs A As B".split())}
def hz(s): return 440 * 2 ** ((NOTE[s[:-1]] - 9 + (int(s[-1]) - 4) * 12) / 12)
def piano(f, d=3.2, v=1.0):
    t = t_(d); a = sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (.9 + .55 * k)) / k ** 1.9 for k in range(1, 7))
    return (a + filt(noise(d), "lowpass", 900) * env(d, 60) * .12) * np.minimum(t / .006, 1) * np.interp(t, [0, d - .3, d], [1, 1, 0]) * .16 * v
def strings(notes, d, v=1.0):
    t = t_(d); a = np.zeros(len(t))
    for n in notes:
        for det in (-.0025, .0004, .003):
            a += signal.sawtooth(2 * np.pi * np.cumsum(hz(n) * (1 + det + .002 * np.sin(2 * np.pi * 5.1 * t + det * 900))) / SR)
    return filt(a, "lowpass", 1150, 2) / len(notes) * np.interp(t, [0, 1.3, d - 1.3, d], [0, 1, 1, 0]) * .055 * v
CH = {"D": ("D3 A3 D4 Fs4 A4", "D3 Fs3 A3"), "Bm": ("B2 Fs3 B3 D4 Fs4", "B2 D3 Fs3"), "G": ("G2 D3 G3 B3 D4", "G2 B2 D3"), "A": ("A2 E3 A3 Cs4 E4", "A2 Cs3 E3"),
      "Em": ("E3 B3 E4 G4 B4", "E3 G3 B3"), "Fsm": ("Fs2 Cs3 Fs3 A3 Cs4", "Fs2 A2 Cs3")}
def bar(at, chord, d=3.6, v=1.0, s=0.0, arp=True):
    ns = CH[chord][0].split(); order = [0, 2, 3, 4, 3, 2] if arp else [0]
    for i, k in enumerate(order): put(music, piano(hz(ns[k]), 3.4, v * (1 if i == 0 else .62) * rng.uniform(.9, 1.05)), at + i * d / 6 + rng.uniform(0, .015))
    if s: put(music, strings([n for n in CH[chord][1].split()] + [ns[3]], d + 1.5, s), max(at - .4, 0))
def tune(at, notes, v=1.0):
    for off, n in notes: put(music, piano(hz(n), 3.6, v), at + off)
for at, c in ((30.5, "Bm"), (35.5, "G")): bar(at, c, 4.2, .28, 0, False)
for at, c in ((40.3, "G"), (44.2, "Em"), (48.1, "Bm"), (52.0, "G"), (55.9, "Em"), (59.8, "A")): bar(at, c, 3.9, .42, .3)
for at, c in ((63.6, "D"), (67.4, "Bm"), (71.2, "G"), (75.0, "A")): bar(at, c, 3.8, .5, .55)
tune(63.6, [(0, "Fs5"), (1.3, "E5"), (1.9, "D5")], .5)
for i, c in enumerate(("D", "A", "Bm", "G", "D", "A", "G", "D")): bar(78.8 + i * 2.5, c, 2.5, .62, 1.0)
tune(78.8, [(0, "Fs5"), (1.7, "E5"), (2.5, "A5"), (4.2, "Fs5"), (5.0, "D5"), (6.7, "E5"), (7.5, "Fs5"), (10, "A5"), (11.7, "Fs5"), (12.5, "E5"), (15, "D5"), (17.5, "Fs5")], .55)
for at, c in ((98.8, "Bm"), (101.8, "G"), (104.8, "Em"), (107.6, "A")): bar(at, c, 2.9, .5, .7)
tune(107.6, [(0, "E5"), (1.4, "Fs5")], .5)
bar(113.4, "G", 2.4, .5, .8); bar(115.8, "D", 2.6, .62, 1.1); tune(115.8, [(0, "A5"), (1.3, "Fs5"), (2.4, "D6")], .5)
for i, n in enumerate("D3 A3 D4 Fs4".split()): put(music, piano(hz(n), 1.9, .5), 118.35 + i * .07)
music = reverb(music, .3, 2.6, 4200)[:N]

# ---------------- beds ----------------
tt = np.arange(N) / SR
def curve(*p): a, b = zip(*p); return np.interp(tt, a, b)
hum = sum(np.sin(2 * np.pi * 55 * k * tt + k) / k for k in (1, 2, 3, 4)) * .03 * (1 + .35 * np.sin(2 * np.pi * .9 * tt)) + filt(noise(LENGTH), "bandpass", [180, 900]) * .02
wash = filt(noise(LENGTH), "bandpass", [120, 700]) * (.5 + .5 * np.sin(2 * np.pi * .75 * tt)) ** 2 * .10 + np.sin(2 * np.pi * 50 * tt) * .018
street = filt(noise(LENGTH), "lowpass", 300) * .05
bed = hum * curve((0, 0), (.4, 1), (12, 1), (14.8, 2.4), (15.05, 0), (110.9, 0), (111.2, .8), (118, .4), (119.6, 0), (120, 0))
bed += wash * curve((0, 0), (15, 0), (15.8, 1), (29, .7), (41, .5), (62, .22), (78, .08), (109.5, .08), (110.6, 0), (120, 0))
bed += street * curve((0, 0), (15, 0), (15.8, 1), (109.5, 1), (110.8, 0), (120, 0))
# music and effects dip a little under speech
talk = np.zeros(N)
for c in cues: talk[int(max(c["start"] - .15, 0) * SR):int((c["end"] + .2) * SR)] = 1
duck = 1 - .25 * signal.sosfiltfilt(signal.butter(1, 3, "lowpass", fs=SR, output="sos"), talk)
music *= 1.25 * (1 - .62 * signal.sosfiltfilt(signal.butter(1, 1.2, "lowpass", fs=SR, output="sos"), talk))

def export(name, a):
    a = a.copy() * np.interp(tt, [0, 119.5, 119.98], [1, 1, 0])
    a *= 0.89 / np.max(np.abs(a))
    wav = out / f"{name}.wav"; sf.write(wav, a, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", "volume=6dB,alimiter=limit=0.84:level=false",
                    "-ar", "48000", "-b:a", "192k", str(out / f"{name}.mp3")], check=True); wav.unlink()
export("full_mix", voice + (fx * .8 + bed + music) * duck)
export("voices_only", voice)
(out / "cues.json").write_text(json.dumps(cues, indent=1))
rms = lambda a, w: 20 * np.log10(np.sqrt(np.mean(a[int(w[0] * SR):int(w[1] * SR)] ** 2)) + 1e-9)
for c, d in zip(cues, cues[1:] + [{"start": LENGTH}]):
    w = (c["start"], c["end"]); bg = rms((fx * .8 + bed + music) * duck, w)
    print(f"{c['start']:7.2f} {c['end']:7.2f}  {rms(voice, w) - bg:5.1f} dB over bed  {c['who']:9} {c['text']}" + ("   <-- OVERLAP" if c["end"] > d["start"] else ""))
