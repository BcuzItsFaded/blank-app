"""Kokoro voice + timeline for both Shorts (same narrator and Scarlet Witch voices as the episode).  Run with the kokoro venv."""
import json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scripts import *
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = os.path.expanduser("~/.cache/hyperframes/tts/")
k = Kokoro(C + "models/kokoro-v1.0.onnx", C + "voices/voices-v1.0.bin")
for name, secs in SHORTS.items():
    R = f"{B}/{name}"; os.makedirs(R + "/assets/vo", exist_ok=True); os.makedirs(R + "/build", exist_ok=True); out, t = [], 0.
    for i, (head, lines) in enumerate(secs, 1):
        c, L = 0., []
        for j, (who, text, gap) in enumerate(lines):
            say = text
            for a, b in SAY.items(): say = say.replace(a, b)
            x, sr = k.create(say, voice="am_michael" if who == "N" else "af_nicole", speed=1.17 if who == "N" else .9, lang="en-us")
            on = np.where(np.abs(x) > .012)[0]; x = x[max(0, on[0]-int(sr*.03)):on[-1]+int(sr*.08)]; sf.write(f"{R}/assets/vo/s{i:02d}-{j:02d}.wav", x, sr)
            hop = sr//100; n = len(x)//hop; e = np.sqrt((x[:n*hop].reshape(n, hop)**2).mean(1)); o = np.where(e > max(e.max()*.04, 1e-4))[0]; segs = [[o[0], o[0]]]
            for q in o[1:]:
                if q - segs[-1][1] > 12: segs.append([q, q])
                segs[-1][1] = q
            c += gap; L.append(dict(who=who, text=text, t=round(c, 3), dur=round(len(x)/sr, 3), segs=[[round(float(a)/100, 2), round(float(b+1)/100, 2)] for a, b in segs])); c += len(x)/sr
        c += TAIL if i == len(secs) else HOLD if lines[-1][0] == 'W' else .12
        out.append(dict(i=i, head=head, start=round(t, 2), dur=round(round(t+c, 2)-round(t, 2), 2), lines=L)); t += c
    json.dump(out, open(R + "/build/timeline.json", "w"), indent=1); print(name, "total", round(t, 1), [(s["i"], s["start"]) for s in out])
