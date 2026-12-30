"""Narration with Kokoro TTS (local). usage: python voice.py <model_dir> <out_dir>"""
import sys, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
N, W = "am_michael", "af_nicole"      # the announcer, the thought
L = [("title", N, .88, "What to do, if you hear a thought that is not your own."),
 ("dobbs", N, .88, "This is Mister Dobbs. He lives in an ordinary town, under an ordinary sky."),
 ("had", N, .86, "One evening, Mister Dobbs had a thought."),
 ("window", W, .80, "Open the window."),
 ("nothis", N, .80, "It was not his."),
 ("mind", N, .86, "Here is the mind, at rest. It is warm. It is dark."),
 ("room", N, .80, "And there is plenty of room."),
 ("neigh", N, .88, "Check your neighbours. Ask them to blink."),
 ("smile", N, .86, "Ask them to smile."),
 ("together", N, .82, "If they do it together, do not go back inside."),
 ("self", N, .86, "Now, check yourself. Open your mouth, and say your own name."),
 ("notvoice", N, .78, "That was not his voice."),
 ("dobbsname", W, .72, "Mister Dobbs."),
 ("wplenty", W, .74, "There is plenty of room."),
 ("listen", N, .84, "You have been listening to this voice for over a minute."),
 ("whose", N, .78, "Are you quite sure it is coming from the television?"),
 ("good", W, .74, "Good. Now, open the window."),
 ("good2", N, .72, "Good. Now, open the window.")]
d = {}
for n, v, s, t in L:
    a, sr = k.create(t, voice=v, speed=s, lang="en-us")
    i = np.where(abs(a) > .01)[0]; a = a[max(0, i[0]-600): i[-1]+2400]
    a = a/abs(a).max()*.8; sf.write(f"{O}/{n}.wav", a, sr); d[n] = round(len(a)/sr, 2)
print(d)
