"""Speaks every line with local Kokoro voices. Needs kokoro-onnx, soundfile, numpy, ffmpeg."""
import subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
C = Path.home() / ".cache/hyperframes/tts"; A = Path(__file__).resolve().parent.parent / "assets"
K = Kokoro(str(C / "models/kokoro-v1.0.onnx"), str(C / "voices/voices-v1.0.bin"))
# voice, pitch, speed before the pitch shift, echo
CAST = dict(n=("af_sky", 1.2, .78, 0), m=("af_heart", 1.0, .84, 1), f=("am_michael", .95, .98, 0), e=("bf_emma", .87, 1.0, 0))
LINES = dict(n1="Mother!", n2="I thought you left me.", n3="Why are you so cold?", n4="Mother?", n5="What do they want?", n6="Come!", n7="Why?", n8="Mother brought me back.",
  m1="Little one.", m2="I would never leave you.", m3="Do not look down.", m4="What they lost.", m5="Run!", m6="I cannot cross.", m7="Tell your father, I found you.", m8="Run!",
  f1="Nara!", f2="What did you say?", f3="We found her before sunset. She fell through the lake.", f4="Why?", e1="Did something touch you?", e2="Put out the fires.", e3="They've felt her warmth.")
def say(text, voice, speed): x, sr = K.create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us"); return x, sr
def trim(x): k = np.where(np.abs(x) > .012)[0]; return x[max(0, k[0] - 300):k[-1] + 1200]
def save(name, x, sr, pitch, extra=""):
    x = trim(x); sf.write("/tmp/_v.wav", x, sr)
    chain = f"asetrate={int(sr * pitch)},aresample=48000{extra},highpass=f=70,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.84:level=false"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/_v.wav", "-af", chain, "-ac", "1", str(A / f"{name}.wav")], check=True)
    print(name, round(sf.info(str(A / f"{name}.wav")).duration, 2))
for n, text in LINES.items():
    v, p, s, echo = CAST[n[0]]; shout = n in ("n1", "m5", "m8", "f1", "n6")
    x, sr = say(text, v, s * (1.12 if n in ("m5", "m8") else .92 if shout else 1))
    save(n, x, sr, p * (1.06 if shout else 1), ",apad=pad_dur=0.5,aecho=0.9:0.5:70|140|230:0.22|0.14|0.08" if echo else "")
# the dead: many throats, slightly out of step
rng = np.random.default_rng(4)
for n, k in (("d1", 7), ("d2", 9)):
    parts = []
    for i in range(k):
        x, sr = say("Warm." if i % 2 else "Waaarm.", ["am_onyx", "af_nicole", "bm_george", "af_nicole", "am_fenrir"][i % 5], .6); x = trim(x); r = rng.uniform(.62, .86); idx = np.arange(0, len(x) - 1, r); parts.append((int(rng.uniform(0, .45) * sr), np.interp(idx, np.arange(len(x)), x) * rng.uniform(.5, 1)))
    L = max(a + len(p) for a, p in parts); y = np.zeros(L)
    for a, p in parts: y[a:a + len(p)] += p
    e = np.convolve(np.abs(y), np.ones(400) / 400, "same"); h = rng.standard_normal(L); h = np.convolve(h, [.5, 0, -.5], "same"); y = y / np.abs(y).max() * .7 + h * e / e.max() * .5
    save(n, y / np.abs(y).max() * .8, sr, 1.0, ",apad=pad_dur=1.0,aecho=0.85:0.6:90|210|380:0.35|0.25|0.18")
