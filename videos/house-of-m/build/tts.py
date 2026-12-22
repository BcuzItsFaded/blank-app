"""Synthesizes every line with the local Kokoro model and trims silence.  Run with the kokoro venv."""
import os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from lines import SCENES, SAY
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.expanduser("~/.cache/hyperframes/tts/")
k = Kokoro(C + "models/kokoro-v1.0.onnx", C + "voices/voices-v1.0.bin")
total = 0
only = set(map(int, sys.argv[1:])) or set(range(1, 13))
for i, sc in enumerate(SCENES, 1):
    if i not in only: continue
    tot = 0
    for j, (who, text) in enumerate(sc):
        for a, b in SAY.items():
            text = text.replace(a, b)
        voice, speed = ("am_michael", 1.22) if who == "N" else ("af_nicole", 0.9)
        x, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
        on = np.where(np.abs(x) > 0.012)[0]
        x = x[max(0, on[0] - int(sr * .03)):on[-1] + int(sr * .08)]
        sf.write(os.path.join(ROOT, f"assets/vo/s{i:02d}-{j:02d}.wav"), x, sr)
        tot += len(x) / sr
    total += tot
    print(i, len(sc), "lines", round(tot, 1), "s")
print("speech total", round(total, 1))
