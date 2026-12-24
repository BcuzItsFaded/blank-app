"""Builds the two-minute audio track for "The Deep End".

Voices: Kokoro (kokoro-onnx). Sound effects and drones are synthesized here.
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
rng = np.random.default_rng(1978)

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def env(d, decay): return np.exp(-t_(d) * decay)
def filt(a, kind, f, order=4): return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output="sos"), a)
def pitch(a, st): return signal.resample(a, int(len(a) / 2 ** (st / 12)))
def say(text, voice, speed=1.0, st=0.0):
    """st shifts pitch and voice size together; speed is corrected so timing holds."""
    a, sr = tts.create(text, voice=voice, speed=speed / 2 ** (st / 12), lang="en-us")
    a = signal.resample_poly(a, SR, sr)
    loud = np.flatnonzero(np.abs(a) > 0.012)
    a = a[max(loud[0] - 480, 0): loud[-1] + 2400]
    if st: a = pitch(a, st)
    return a * (0.6 / np.max(np.abs(a)))
def reverb(a, wet, tail, tone=4500):
    ir = noise(tail) * np.exp(-t_(tail) * 6 / tail)
    ir = filt(ir, "lowpass", tone); ir /= np.sqrt(np.sum(ir ** 2))
    w = signal.fftconvolve(a, ir); d = np.zeros_like(w); d[:len(a)] = a
    return d * (1 - wet) + w * wet

tyler = lambda s, sp=1.0: say(s, "am_puck", sp)
hayes = lambda s, sp=0.88: say(s, "am_onyx", sp, -1.5)
girl = lambda s, sp=0.85: say(s, "af_sky", sp, 4.0)
hall = lambda a: reverb(a, 0.26, 2.2)            # tiled swimming hall
small = lambda a: reverb(a, 0.12, 0.5)           # equipment room
cave = lambda a: reverb(a, 0.32, 3.2, 3200)      # the pool below
shout = lambda a: np.tanh(a * 3.2) * 0.62

voice = np.zeros(int(LENGTH * SR)); fx = np.zeros_like(voice); cues = []
def put(track, a, at, gain=1.0):
    i = int(at * SR); n = min(len(a), len(track) - i)
    if n > 0: track[i:i + n] += a[:n] * gain
def line(who, at, a, space, text):
    put(voice, space(a), at); end = at + len(a) / SR
    cues.append({"who": who, "start": round(at, 2), "end": round(end, 2), "text": text}); return end

# ---------------- dialogue ----------------
def T(at, s, space, sp=1.0, loud=False):
    a = tyler(s, sp); return line("tyler", at, shout(a) if loud else a, space, s)
def H(at, s, space, sp=0.92): return line("hayes", at, hayes(s, sp), space, s)
def G(at, s, space, sp=0.88): return line("girl", at, girl(s, sp), space, s)
T(8.9, "Hey!", hall, 0.9, True)
T(30.2, "Mister Hayes!", hall, 1.0, True)
H(32.0, "What's wrong?", hall)
T(33.4, "There's a kid underneath the pool!", hall, 1.12, True)
H(35.6, "Underneath?", hall)
H(41.5, "Get out of the water.", hall, 0.82)
e = H(45.5, "There used to be another swimming pool here. Back in nineteen seventy eight.", small, 1.0)
e = T(e + 0.3, "What happened to it?", small)
H(max(e + 0.3, 51.3), "The ground collapsed, during a children's swimming lesson.", small, 0.98)
T(56.3, "They built another pool over it?", small)
H(58.6, "Right on top.", small, 0.85)
sob = girl("Please. It's cold.", 0.74)
sob = sob * (1 + 0.22 * np.sin(2 * np.pi * 6.5 * t_(len(sob) / SR + 1))[:len(sob)])
line("girl", 66.7, sob, cave, "Please... it's cold.")
H(70.2, "Don't go down there.", hall)
T(71.75, "What if someone's alive?", hall, 1.05)
H(73.4, "That's what the last lifeguard said.", hall, 0.9)
T(86.4, "I'm going to get you out of here.", cave)
G(89.2, "We don't want to get out.", cave, 0.82)
T(94.0, "Then why did you bring me here?", cave, 1.02)
G(96.7, "Because we're scared to go swimming.", cave)
T(99.4, "Scared of what?", cave)
G(105.6, "Our instructor.", cave, 0.8)
T(110.8, "Is that what killed you?", cave, 1.05)
G(112.95, "No.", cave, 0.8)
G(114.0, "That's what happened to the last person who tried to save us.", cave, 0.98)

# ---------------- effects ----------------
def drip(f=1300):
    d = 0.16; t = t_(d); return np.sin(2 * np.pi * (f * t + 2600 * t * t)) * env(d, 34) * 0.3
def splash(d=1.8, big=1.0):
    a = filt(noise(d), "bandpass", [250, 5200]) * env(d, 3.1) * 0.5
    a += filt(noise(d), "lowpass", 260) * env(d, 5) * 1.6
    for _ in range(26): put(a, drip(rng.uniform(500, 1500)) * 0.25, rng.uniform(0.1, d - 0.3))
    return a * 0.5 * big
def bubbles(d, rate=22, level=1.0):
    a = np.zeros(int(d * SR))
    for _ in range(int(d * rate)):
        L = rng.uniform(.03, .09); t = t_(L); f = rng.uniform(180, 700)
        put(a, np.sin(2 * np.pi * (f * t + f * 4 * t * t)) * np.hanning(len(t)) * rng.uniform(.05, .2), rng.uniform(0, d - .1))
    return a * level
def knock(level=1.0, f=95, tail=0.4):
    t = t_(tail); a = np.sin(2 * np.pi * f * t) * env(tail, 15) + 0.4 * np.sin(2 * np.pi * f * 2.7 * t) * env(tail, 28)
    a += filt(noise(tail), "lowpass", 700) * env(tail, 50) * 0.8; return a * 0.7 * level
def gasp():
    d = 0.75; return filt(noise(d), "bandpass", [700, 3600]) * np.interp(t_(d), [0, .5, .66, .75], [0, .32, .1, 0])
def step(level=1.0): d = .12; return filt(noise(d), "bandpass", [200, 1900]) * env(d, 36) * .2 * level
def creak(d=0.9, lo=70, hi=130):
    f = np.interp(t_(d), [0, d], [lo, hi]) * (1 + .12 * np.sin(2 * np.pi * 7 * t_(d)))
    return filt(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), "bandpass", [500, 2300]) * np.hanning(int(d * SR)) * .28
def drawer():
    d = .8; a = filt(noise(d), "bandpass", [300, 2600]) * np.hanning(int(d * SR)) * .2
    k = np.sin(2 * np.pi * 410 * t_(.3)) * env(.3, 22) * .3; a = np.concatenate([a, np.zeros(9600)]); put(a, k, .72); return a
def paper(d=.7):
    a = filt(noise(d), "highpass", 2200) * .1; g = np.abs(np.interp(t_(d), np.linspace(0, d, 24), rng.uniform(0, 1, 24))); return a * g * np.hanning(len(a)) * 2
def crack():
    d = 2.4; a = filt(noise(d), "lowpass", 900) * env(d, 2.6) * 1.1
    for _ in range(16): put(a, filt(noise(.09), "bandpass", [400, 5000]) * env(.09, 60) * rng.uniform(.4, 1.3), abs(rng.normal(0, .25)))
    a += np.sin(2 * np.pi * np.cumsum(np.interp(t_(d), [0, d], [62, 28])) / SR) * env(d, 1.6) * 1.1; return np.tanh(a) * .8
def rubble(d=1.6):
    a = np.zeros(int(d * SR) + SR)
    for _ in range(40): put(a, knock(rng.uniform(.1, .5), rng.uniform(90, 320), .2), rng.uniform(0, 1) ** 1.6 * d)
    return a + np.pad(filt(noise(d), "lowpass", 500) * env(d, 2.4) * .4, (0, SR))
def drain(d):
    t = t_(d); a = filt(noise(d), "bandpass", [180, 1900]); a *= .6 + .4 * np.sin(2 * np.pi * (2.5 * t + .5 * t * t))
    return a * np.interp(t, [0, .6, d - .8, d], [0, .26, .2, 0]) + bubbles(d, 30, .7)
def whoosh(d=.9): return filt(noise(d), "bandpass", [300, 1600]) * np.hanning(int(d * SR)) * .25
def click(): return (np.sin(2 * np.pi * 2300 * t_(.02)) + noise(.02) * .5) * env(.02, 240) * .5
def groan(d, f0=46):
    t = t_(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * .5 * t) + .05 * np.sin(2 * np.pi * 5.5 * t))
    a = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) + .7 * signal.sawtooth(2 * np.pi * np.cumsum(f * 1.03) / SR)
    a = filt(a, "lowpass", 620) * (1 + .5 * np.sin(2 * np.pi * 23 * t)); return np.tanh(a * 1.3) * np.interp(t, [0, d * .3, d * .8, d], [0, .5, .42, 0])
def whistle(d, f=2850):                          # pea whistle
    t = t_(d); trill = np.sin(2 * np.pi * 38 * t); ph = 2 * np.pi * np.cumsum(f + 130 * trill) / SR
    a = (np.sin(ph) + .4 * np.sin(ph * 1.18) + .15 * noise(d)) * (.65 + .35 * trill)
    return a * np.interp(t, [0, .04, d - .05, d], [0, 1, 1, .7]) * .42
def drone(d, notes, lp=420):
    t = t_(d); a = sum(np.sin(2 * np.pi * n * t + rng.uniform(0, 6)) * (.7 + .3 * np.sin(2 * np.pi * rng.uniform(.05, .2) * t)) for n in notes)
    a = filt(a + filt(noise(d), "lowpass", 200), "lowpass", lp); f = min(1.5, d / 3)
    return a / len(notes) * np.interp(t, [0, f, d - f, d], [0, 1, 1, 0])
def sting(notes=(233, 247, 370, 392), d=1.6):
    t = t_(d); a = sum(signal.sawtooth(2 * np.pi * n * t * (1 + .002 * np.sin(2 * np.pi * 6 * t))) for n in notes)
    return filt(a, "bandpass", [200, 3000]) * env(d, 2.6) * .13
def heart(): return np.concatenate([knock(.8, 52, .22), knock(.55, 48, .3)])
F = lambda a, at, g=1.0: put(fx, a, at, g)

for at in (1.1, 2.75, 5.2, 6.9): F(hall(drip(rng.uniform(900, 1500))), at, 1.3)
for at in (4.0, 4.6, 5.2): F(hall(step()), at)
F(hall(sting()), 7.6, .55); F(hall(filt(noise(.4), "lowpass", 900) * env(.4, 12)), 9.1, .3)
for i in range(4): F(hall(step(1.5)), 13.8 + i * .2)
F(hall(splash(1.2)), 14.75, 1.2); F(filt(splash(2.5, 1.3), "lowpass", 700), 15.0, 1.3)
F(bubbles(3.4, 30), 15.0); F(bubbles(9.6, 7, .8), 18.2)
for at in (19.4, 19.95, 20.5): F(filt(knock(.9, 150), "lowpass", 420), at, 1.2)
F(filt(whoosh(1.2), "lowpass", 900), 22.4, 1.6); F(bubbles(1.0, 45), 22.9)
for at in (23.9, 24.65): F(heart(), at, .5)
for i, at in enumerate((25.4, 26.1, 26.8)): F(reverb(knock(1.5, 58, .7), .3, 1.6, 900), at, 1.15 + i * .15)
F(bubbles(1.6, 60, 1.2), 27.5)
F(hall(splash(1.6, 1.1)), 29.05, 1.1); F(gasp(), 29.4, 1.5); F(gasp(), 31.2, .7)
F(hall(creak(.7)), 31.35)
F(filt(creak(2.4, 40, 75), "lowpass", 1500), 37.2, 1.1); F(hall(sting((196, 208, 311), 2.2)), 38.2, .55)
for at in (39.2, 40.0, 40.8): F(heart(), at, .55)
F(filt(bubbles(1.2, 20), "lowpass", 900), 43.0); F(filt(knock(1.0, 70), "lowpass", 500), 43.3, .8); F(filt(knock(1.0, 70), "lowpass", 500), 43.6, .8)
F(small(drawer()), 44.15); F(paper(), 45.0, 1.2); F(paper(.9), 54.35, 1.4)
F(filt(reverb(rubble(2.0), .4, 2), "lowpass", 1100), 52.6, .55)
F(hall(crack()), 60.0, 1.15); F(hall(rubble(1.2)), 60.4, .5)
F(hall(drain(5.6)), 61.1, 1.1); F(hall(rubble(1.8)), 64.3, 1.0); F(hall(crack()), 64.2, .5)
for at in (66.05, 69.05): F(cave(gasp()), at, .35)
F(click(), 69.75, 1.3)
F(creak(1.2, 60, 90), 76.4, .6); F(cave(step(1.6)), 78.3)
for at in (77.1, 79.4, 80.8, 82.1, 83.7, 85.3, 88.7, 93.2, 104.3): F(cave(drip(rng.uniform(500, 1000))), at, 1.6)
F(cave(sting((174, 185, 277), 2.4)), 84.5, .6)
for i in range(3): F(cave(drip(700)), 85.2 + i * .3, .7)
F(cave(filt(noise(.5), "lowpass", 600) * env(.5, 9)), 92.6, .25)
F(cave(sting((220, 233), 1.0)), 95.95, .5)
F(cave(groan(2.8, 34)), 100.5, .8); F(cave(filt(splash(2.2), "lowpass", 900)), 100.9, .9)
F(cave(whistle(.35, 2500)), 103.2, .1); F(bubbles(2.2, 14), 103.1, .8)
F(cave(sting((155, 165, 233, 247), 2)), 104.3, .6)
F(cave(splash(3.4, 1.5)), 107.0, 1.1); F(cave(groan(4.0, 42)), 107.1, 1.15); F(cave(rubble(1.5)), 107.3, .35)
F(cave(step(2)), 110.75); F(cave(step(2)), 111.2)
F(cave(groan(2.4, 38)), 115.3, .3)
F(creak(1.2, 160, 90), 117.75, .8); F(cave(sting((233, 247, 370, 392, 554), 1.6)), 117.75, .8)
F(cave(whistle(1.35, 2900)), 118.4, 1.25)

# ---------------- beds ----------------
n = len(voice); tt = np.arange(n) / SR
def curve(*p): a, b = zip(*p); return np.interp(tt, a, b)
buzz = sum(np.sin(2 * np.pi * 120 * k * tt) / k for k in (1, 2, 3, 5)) * .012 * (1 + .3 * (np.sin(2 * np.pi * .7 * tt) > .93))
machine = filt(noise(LENGTH), "lowpass", 240) * .07 + np.sin(2 * np.pi * 49 * tt) * .016 * (1 + .4 * np.sin(2 * np.pi * 1.6 * tt))
under = filt(noise(LENGTH), "lowpass", 130) * .2 + np.sin(2 * np.pi * 63 * tt) * .015
deep = filt(noise(LENGTH), "bandpass", [60, 190]) * .11
bed = buzz * curve((0, 0), (.6, 1), (14.9, 1), (15.05, 0), (29, 0), (29.1, 1), (43.9, 1), (44, .45), (60, .45), (60.1, 0), (60.6, .6), (75.8, .5), (76.2, 0), (120, 0))
bed += machine * curve((0, 0), (.6, 1), (14.9, 1), (15.05, .1), (29, .1), (29.1, 1), (59.9, 1.3), (60.2, 0), (120, 0))
bed += under * curve((0, 0), (14.9, 0), (15.05, 1), (29, 1), (29.1, 0), (42.95, 0), (43, 1), (43.95, 1), (44, 0), (120, 0))
bed += deep * curve((0, 0), (75.6, 0), (76.6, 1), (119.6, 1), (120, 0))
for a, b, notes, g in ((6.5, 15, (55, 58.3, 110), .13), (21, 29.5, (49, 51.9, 98), .16), (36.5, 45, (55, 58.3, 82.4), .15), (50.5, 60, (46, 69, 73), .11),
                       (65.5, 77, (41, 43.6, 82.4), .16), (82, 101, (49, 51.9, 73.4), .13), (99.5, 119.7, (36.7, 38.9, 73.4, 77.8), .24)):
    put(bed, drone(b - a, notes), a, g)

def export(name, a):
    a = a[:n].copy(); a[int(119.72 * SR):] = 0
    a *= 0.89 / max(np.max(np.abs(a)), 1e-9)
    wav = out / f"{name}.wav"; sf.write(wav, a, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", "volume=7dB,alimiter=limit=0.84:level=false",
                    "-ar", "48000", "-b:a", "192k", str(out / f"{name}.mp3")], check=True); wav.unlink()
export("full_mix", voice + (fx + bed) * 0.8)
export("voices_only", voice)
(out / "cues.json").write_text(json.dumps(cues, indent=1))
for c, d in zip(cues, cues[1:] + [{"start": LENGTH}]):
    print(f"{c['start']:7.2f} {c['end']:7.2f}  {c['who']:6} {c['text']}" + ("   <-- OVERLAP" if c["end"] > d["start"] else ""))
