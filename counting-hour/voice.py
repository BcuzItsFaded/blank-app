"""Narration with Kokoro TTS (local). usage: python voice.py <model_dir> <out_dir>"""
import sys, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
N = "bf_emma"
L = [("hello", N, .80, "Hello, children."),
 ("title", N, .78, "It is time, for The Counting Hour."),
 ("house", N, .82, "This is Pim's house. It has one door, one window, and one light left on."),
 ("every", N, .82, "Every night, before he sleeps, Pim counts his friends."),
 ("one", N, .80, "One. The rabbit."),
 ("two", N, .80, "Two. The lady in the picture."),
 ("three", N, .80, "Three. The coat on the door."),
 ("nocoat", N, .74, "Pim does not have a coat."),
 ("worry", N, .80, "Don't worry, Pim. It only moves when the light goes out."),
 ("smile", N, .78, "Smile, Pim. It likes it when you smile."),
 ("wider", N, .70, "Wider."),
 ("again", N, .80, "Good. Now, let's count again."),
 ("c1", N, .75, "One."), ("c2", N, .75, "Two."), ("c3", N, .75, "Three."), ("c4", N, .66, "Four."),
 ("room", N, .74, "Now, count the people in your room."),
 ("sure", "bm_george", .72, "Are you sure?")]
d = {}
for n, v, s, t in L:
    a, sr = k.create(t, voice=v, speed=s, lang="en-gb")
    i = np.where(abs(a) > .01)[0]; a = a[max(0, i[0]-600): i[-1]+2400]
    sf.write(f"{O}/{n}.wav", a, sr); d[n] = round(len(a)/sr, 2)
json.dump(d, open(f"{O}/dur.json", "w")); print(d)
