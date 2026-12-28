"""Narration and character voices with Kokoro; writes narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
SR, DUR = 24000, 128
N = "narrator"
SCENES = [
 (0.8,  [(N, "Hidden among the busy streets of Mexico City stands a mysterious building that once promised luxury.", 1.05, 0), (N, "La Posada del Sol.", .9, .9), (N, "But behind its deteriorating walls lies a disturbing legend about a little girl who supposedly never left.", 1.05, .9)]),
 (16.0, [(N, "Built during the 1940s, the hotel featured beautiful gardens, elaborate corridors, a theater and even a chapel.", 1.02, 0), (N, "However, the ambitious project eventually failed, leaving behind an enormous building surrounded by mystery.", 1.02, .7)]),
 (31.0, [(N, "According to local folklore, a young girl mysteriously died somewhere inside the property.", 1.0, 0), (N, "Her identity and the circumstances surrounding her alleged death remain unknown.", 1.0, .8), (N, "But some believe her spirit became trapped within the building.", .98, .9)]),
 (46.0, [(N, "Stories began circulating about unexplained noises, mysterious shadows and the presence of a child.", 1.02, 0), (N, "Imagine walking through an empty corridor when suddenly, you hear a little girl laughing from a room where nobody should be.", 1.0, .9)]),
 (61.0, [(N, "One of the most unsettling locations is a passage connected to the hotel's chapel.", 1.0, 0), (N, "There, an unusual collection of toys and candy appeared.", .98, .7), (N, "They weren't decorations.", .9, .9), (N, "They were offerings intended for the little girl's alleged spirit.", .95, .9)]),
 (76.0, [(N, "According to the legend, leaving gifts would keep the child entertained and prevent her from disturbing visitors.", 1.02, 0), (N, "The abandoned building eventually became one of Mexico City's most notorious haunted locations.", 1.02, .9)]),
 (91.0, [(N, "Despite decades of paranormal rumors, there is no reliable evidence confirming the existence of the ghost or even the girl's alleged death.", 1.05, 0), (N, "Yet the offerings and the stories surrounding them have kept the legend alive.", 1.0, .9)]),
 (106.0,[(N, "Perhaps La Posada del Sol is nothing more than a forgotten architectural dream.", 1.0, 0), (N, "Or perhaps someone is still waiting inside.", .92, 1.0), (N, "A lonely little girl surrounded by toys, waiting for her next visitor.", .95, 1.2), (N, "Would you dare enter alone?", .85, 1.6)]),
]
def trim(c):
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
def pitch(c, f): return np.interp(np.arange(0, len(c), f), np.arange(len(c)), c).astype(np.float32)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6), len(x)).astype(np.float32)
def say(who, text, sp):
    if "Posada" in text:                                      # say the Spanish name properly
        a, b = text.split("La Posada del Sol"); ph = (k.tokenizer.phonemize(a.strip(), "en-gb") + " " if a.strip() else "") + "lɑː poʊsˈɑːdə dɛl sˈoʊl" + (k.tokenizer.phonemize(b.strip(), "en-gb") if b.strip(". ") else ".")
        c = trim(k.create(ph, voice="bm_george", speed=sp * 1.2, is_phonemes=True)[0])
    else: c = trim(k.create(text, voice="bm_george", speed=sp * 1.2, lang="en-gb")[0])
    return c * (.82 / np.abs(c).max())
clips = [[say(w, t, s) for w, t, s, _ in sec] for _, sec in SCENES]
for (start, sec), cl in zip(SCENES, clips): print(start, "needs", round(sum(len(c) / SR + p for c, (_, _, _, p) in zip(cl, sec)), 1))
t, cues, cuts, parts = 0, [], [0.0], []
for si, ((start, sec), cl) in enumerate(zip(SCENES, clips)):
    t = max(start, t + .7) if si else start
    if si: cuts.append(round(t - .45, 2))
    for c, (who, line, _, p) in zip(cl, sec):
        t += p * .45; end = t + len(c) / SR; parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(end, 2), "who": who, "text": line}); t = end
print("speech ends", round(t, 2), "cuts", cuts)
assert t <= DUR - 4, "narration too long"
cuts.append(DUR)
track = np.zeros(SR * DUR, dtype=np.float32)
for a, c in parts: i = int(a * SR); n = min(len(c), len(track) - i); track[i:i + n] += c[:n]
sf.write(f"{out}/narration.wav", track, SR)
C = [c["t"] for c in cues]; at = lambda i, d=.35: round(C[i] - d, 2)
SHOTS = [("street", 0), ("name", at(1)), ("window", at(2)),
         ("gardens", cuts[1]), ("theater", round(C[3] + (cues[3]["end"] - C[3]) * .62, 2)), ("failed", at(4)),
         ("girl", cuts[2]), ("unknown", at(6)), ("trapped", at(7)),
         ("shadows", cuts[3]), ("corridor", at(9)), ("laugh", round(C[9] + (cues[9]["end"] - C[9]) * .55, 2)),
         ("passage", cuts[4]), ("toys", at(11)), ("notdeco", at(12)), ("offering", at(13)),
         ("gift", cuts[5]), ("notorious", at(15)),
         ("evidence", cuts[6]), ("alive", at(17)),
         ("dream", cuts[7]), ("waiting", at(19)), ("lonely", at(20)), ("dare", at(21, .6)), ("scare", round(cues[21]["end"] + 1.3, 2)), ("note", round(cues[21]["end"] + 2.5, 2))]
json.dump({"dur": DUR, "cuts": cuts, "shots": SHOTS, "cues": cues}, open(f"{out}/timing.json", "w"), indent=1)
for i, c in enumerate(cues): print(i, c["t"], c["end"], c["who"][0], c["text"][:40])
