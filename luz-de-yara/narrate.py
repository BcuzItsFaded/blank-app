"""Narration and character voices with Kokoro; writes narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
SR, DUR = 24000, 130
N, A, M, R = "narrator", "alejandro", "voice", "radio"
SCENES = [
 (0.8,  [(N, "For centuries, Cuban folklore has told of a mysterious light that appears after dark near Yara.", 1.0, 0), (N, "Some versions connect it to Hatuey, an Indigenous leader executed by Spanish colonizers in 1512.", 1.0, .6), (N, "According to legend, the light never truly disappeared.", .95, .9)]),
 (16.0, [(N, "Late one night, a taxi driver named Alejandro was returning home when he noticed a glowing orange light floating above an empty field.", 1.05, 0), (N, "Thinking someone needed help, he pulled over.", 1.0, .8), (N, "But the moment he stopped, the light disappeared.", .97, .9)]),
 (31.0, [(N, "Alejandro continued driving.", 1.0, 0), (N, "Moments later, the mysterious light appeared in his rearview mirror.", 1.0, .7), (N, "He accelerated, but the light kept getting closer.", 1.0, .8), (N, "Suddenly, his radio began producing distorted screams.", 1.0, 1.0)]),
 (46.0, [(N, "The temperature inside the taxi dropped. Alejandro noticed a reflection in his rearview mirror.", 1.02, 0), (N, "Someone was sitting in the back seat.", .95, .7), (N, "A dark figure surrounded by a faint orange glow.", .95, .7), (A, "Who are you?", .9, .9), (M, "Take me home.", .8, 1.0)]),
 (61.0, [(N, "Alejandro slammed on the brakes and turned around.", 1.02, 0), (N, "The back seat was empty.", .95, .8), (N, "He tried driving toward the nearest village, but every road brought him back to the same abandoned field.", 1.03, .9), (N, "His phone stopped working.", .97, .8), (N, "His headlights began flickering.", .97, .7)]),
 (76.0, [(N, "The glowing light suddenly expanded, illuminating the entire field.", 1.0, 0), (N, "For a moment, Alejandro saw shadowy figures standing around an enormous fire.", 1.0, .8), (N, "Then every figure turned toward him.", .93, 1.2), (N, "His engine died.", .9, 1.2)]),
 (91.0, [(N, "The following morning, villagers discovered Alejandro's abandoned taxi.", 1.0, 0), (N, "The doors were locked, the keys remained in the ignition, and his belongings were untouched.", 1.02, .8), (N, "But Alejandro was nowhere to be found.", .97, .9), (N, "His final radio transmission contained only three words.", .97, .9), (R, "It's inside now.", .85, .9)]),
 (106.0,[(N, "Months later, another taxi driver traveling along the same road noticed a man waving for help.", 1.02, 0), (N, "It was Alejandro.", .9, .9), (N, "The driver stopped and unlocked the doors.", 1.0, .8), (N, "Alejandro smiled as his eyes began glowing orange.", .93, .9), (A, "Take me home.", .75, 1.1)]),
]
def trim(c):
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
def pitch(c, f): return np.interp(np.arange(0, len(c), f), np.arange(len(c)), c).astype(np.float32)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6), len(x)).astype(np.float32)
FIX = (("Yara", "jˈɑːɹɑː"), ("Hatuey", "hˌætjuːˈeɪ"), ("Alejandro", "ˌɑːlɛhˈɑːndɹoʊ"))
def ph(text):
    p = k.tokenizer.phonemize(text, "en-gb")
    for w, q in FIX: p = p.replace(k.tokenizer.phonemize(w, "en-gb"), q)
    return p
def echoed(c, taps, tail=.7):
    e = np.concatenate([c, np.zeros(int(SR * tail))]).astype(np.float32)
    for d, g in taps: i = int(SR * d); e[i:i + len(c)] += c * g
    return e * (.8 / np.abs(e).max()), tail
def say(who, text, sp):
    if who == N: c = trim(k.create(ph(text), voice="bm_george", speed=sp * 1.2, is_phonemes=True)[0]); return c * (.82 / np.abs(c).max()), 0
    if who == A: c = trim(k.create(text, voice="am_michael", speed=sp, lang="en-us")[0]); return c * (.8 / np.abs(c).max()), 0
    if who == M:
        c = trim(k.create(text, voice="am_onyx", speed=sp, lang="en-us")[0]); c = pitch(c, .9)
        return echoed(c / np.abs(c).max(), ((.16, .3), (.34, .15)))
    c = trim(k.create(text, voice="am_michael", speed=sp, lang="en-us")[0]); c = band(c, 250, 3400); c = np.tanh(2.2 * c / np.abs(c).max())
    return (c * .62 + np.random.default_rng(3).standard_normal(len(c)) * .012).astype(np.float32), 0
clips = [[say(w, t, s) for w, t, s, _ in sec] for _, sec in SCENES]
for (start, sec), cl in zip(SCENES, clips): print(start, "needs", round(sum(len(c) / SR - tl + p * .35 for (c, tl), (_, _, _, p) in zip(cl, sec)), 1))
t, cues, cuts, parts = 0, [], [0.0], []
for si, ((start, sec), cl) in enumerate(zip(SCENES, clips)):
    t = max(start, t + .7) if si else start
    if si: cuts.append(round(t - .45, 2))
    for (c, tl), (who, line, _, p) in zip(cl, sec):
        t += p * .35; end = t + len(c) / SR - tl; parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(end, 2), "who": who, "text": line}); t = end
print("speech ends", round(t, 2), "cuts", cuts)
assert t <= DUR - 4, "narration too long"
cuts.append(DUR)
track = np.zeros(SR * DUR, dtype=np.float32)
for a, c in parts: i = int(a * SR); n = min(len(c), len(track) - i); track[i:i + n] += c[:n]
sf.write(f"{out}/narration.wav", track, SR)
C = [c["t"] for c in cues]; at = lambda i, d=.35: round(C[i] - d, 2); mid = lambda i, f: round(C[i] + (cues[i]["end"] - C[i]) * f, 2)
last = len(cues) - 1
SHOTS = [("legend", 0), ("hatuey", at(1)), ("never", at(2)),
         ("road", cuts[1]), ("sees", mid(3, .55)), ("pull", at(4)), ("gone", at(5)),
         ("drive", cuts[2]), ("mirror", at(7)), ("chase", at(8)), ("radio", at(9)),
         ("cold", cuts[3]), ("seat", at(11)), ("figure", at(12)), ("who", at(13)), ("home", at(14)),
         ("brake", cuts[4]), ("empty", at(16)), ("loop", at(17)), ("phone", at(18)), ("lights", at(19)),
         ("expand", cuts[5]), ("fire", at(21)), ("turn", at(22)), ("dead", at(23)),
         ("morning", cuts[6]), ("locked", at(25)), ("missing", at(26)), ("lastcall", at(27)), ("inside", at(28)),
         ("months", cuts[7]), ("it", at(30)), ("unlock", at(31)), ("eyes", at(32)), ("takeme", at(last, .5)),
         ("scare", round(cues[last]["end"] + .7, 2)), ("note", round(cues[last]["end"] + 1.9, 2))]
json.dump({"dur": DUR, "cuts": cuts, "shots": SHOTS, "cues": cues}, open(f"{out}/timing.json", "w"), indent=1)
for i, c in enumerate(cues): print(i, c["t"], c["end"], c["who"][0], c["text"][:40])
