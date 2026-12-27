"""Narration and character voices with Kokoro; writes narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
SR, DUR = 24000, 125
NAME = "tʃˌiːtʃiːɹiːkˈuː"                                   # "Chichiricú" said the Spanish way
N, M, G, C = "narrator", "miguel", "grandma", "chichi"

# (planned start, [(who, line, speed, pause before it)])
SCENES = [
 (0.9,  [(N, "In Cuban folklore, there are stories of a small supernatural being known as the Chichiricú.", 1.12, 0),
         (N, "Some believe it can serve its owner.", 1.12, .3),
         (N, "But in this story, one family discovers what happens when it refuses to obey.", 1.12, .35)]),
 (15.0, [(N, "While cleaning his deceased grandmother's house, Miguel discovered a small wooden figure hidden inside a locked cabinet.", 1.14, 0),
         (N, "Beside it was a handwritten note.", .93, .3),
         (M, "Never feed it after midnight. Never let it hear your name.", .98, .5),
         (N, "Miguel laughed and placed the figure on his kitchen counter.", 1.1, .5)]),
 (30.0, [(N, "That night, Miguel woke to the sound of something scratching beneath his bed.", 1.05, 0),
         (N, "When he turned on the light, nothing was there.", 1.02, .6),
         (N, "But the wooden figure was no longer in the kitchen.", 1.0, .8),
         (N, "It was sitting outside his bedroom.", .92, .8)]),
 (45.0, [(N, "The following evening, Miguel left a piece of bread beside the figure, hoping to prove someone was playing a prank.", 1.08, 0),
         (N, "At midnight, he heard chewing.", .98, .8),
         (N, "Then a tiny voice whispered from the darkness.", 1.0, 1.6),
         (C, "More.", .7, .7)]),
 (60.0, [(N, "Terrified, Miguel grabbed the figure and threw it into an abandoned well.", 1.1, 0),
         (N, "When he returned home, his grandmother's old telephone began ringing.", 1.1, .7),
         (G, "Miguel! What have you done?", .95, 2.0),
         (N, "Behind him, something began laughing.", 1.05, .4),
         (C, "Miguel.", 1.0, 1.0)]),
 (76.0, [(N, "Every door slammed shut. The lights went out.", 1.0, 0),
         (N, "Something small crawled across the ceiling, repeating his name in his grandmother's voice.", 1.06, .7),
         (G, "Miguel. Miguel.", .95, .3),
         (N, "Miguel smashed a window and escaped into the night.", 1.05, .5)]),
 (91.0, [(N, "The following morning, neighbors discovered the abandoned house. Miguel had vanished.", 1.05, 0),
         (N, "Inside the cabinet, they found the wooden figure.", 1.02, .8),
         (N, "But beside it stood a second figure that looked exactly like Miguel.", .98, .7)]),
 (105.0, [(N, "Years later, the house was sold to another family.", 1.06, 0),
          (N, "Their youngest daughter discovered the two wooden figures and brought them into her bedroom.", 1.1, .3),
          (N, "That night, her mother heard a tiny voice.", 1.02, .5),
          (C, "What's your name?", .72, .5),
          (N, "Some things are better left forgotten.", .9, 1.5)]),
]
def trim(c):
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
def pitch(c, f): return np.interp(np.arange(0, len(c), f), np.arange(len(c)), c).astype(np.float32)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6), len(x)).astype(np.float32)
def create(text, voice, speed, lang="en-gb"):
    if "Chichiricú" not in text: return k.create(text, voice=voice, speed=speed, lang=lang)[0]
    a, b = text.split("Chichiricú"); ph = f"{k.tokenizer.phonemize(a.strip(), lang)} {NAME}{k.tokenizer.phonemize(b, lang) if b.strip('. ') else b}"
    return k.create(ph, voice=voice, speed=speed, is_phonemes=True)[0]
def say(who, text, sp):
    if who == N: c = trim(create(text, "bm_george", sp * 1.17)); return c * (.82 / np.abs(c).max())
    if who == M: c = trim(create(text, "am_michael", sp, "en-us")); return c * (.78 / np.abs(c).max())
    if who == G:                                                  # an old woman down a telephone line
        c = pitch(trim(create(text, "af_sarah", sp, "en-us")), .9); u = np.arange(len(c)) / SR; c = c * (1 + .16 * np.sin(2 * np.pi * 7 * u))
        c = np.tanh(band(c, 380, 3200) * 2.5 / np.abs(c).max()); return (c * .6).astype(np.float32)
    c = pitch(trim(create(text, "af_sky", sp, "en-us")), 1.3); low = pitch(c, .5)[:len(c)]; c = c / np.abs(c).max(); c[:len(low)] += .1 * low / np.abs(low).max()
    echo = np.concatenate([c, np.zeros(int(SR * .5))]).astype(np.float32)
    for i, g in ((int(SR * .2), .2), (int(SR * .4), .08)): echo[i:i + len(c)] += c * g
    return echo * (.8 / np.abs(echo).max())

clips = [[say(w, t, s) for w, t, s, _ in sec] for _, sec in SCENES]
for (start, sec), cl in zip(SCENES, clips): print(start, "needs", round(sum(len(c) / SR + p for c, (_, _, _, p) in zip(cl, sec)), 1))
t, cues, cuts, parts = 0, [], [0.0], []
for si, ((start, sec), cl) in enumerate(zip(SCENES, clips)):
    t = max(start, t + .7) if si else start
    if si: cuts.append(round(t - .45, 2))
    for c, (who, line, _, p) in zip(cl, sec):
        t += p * .8; end = t + len(c) / SR - (.5 if who == C else 0); parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(end, 2), "who": who, "text": line}); t = end
print("speech ends", round(t, 2), "cuts", cuts)
assert t <= DUR - 4, "narration too long"
cuts.append(DUR)
track = np.zeros(SR * DUR, dtype=np.float32)
for a, c in parts: i = int(a * SR); n = min(len(c), len(track) - i); track[i:i + n] += c[:n]
sf.write(f"{out}/narration.wav", track, SR)
# whispers, giggles and laughter for the sound mix
for i, (v, t2) in enumerate((("af_nicole", "Chichiricú... don't feed it."), ("am_michael", "Never say your name."), ("af_nicole", "It hears you. It hears you."), ("bf_emma", "Give it back. Give it back."))):
    sf.write(f"{out}/whisper{i}.wav", trim(create(t2, v, .85, "en-us")), SR)
sf.write(f"{out}/giggle.wav", pitch(trim(create("Hee hee hee hee!", "af_sky", 1.15, "en-us")), 1.45), SR)
sf.write(f"{out}/laugh.wav", pitch(trim(create("Ha ha ha ha ha ha ha!", "af_sky", 1.0, "en-us")), 1.18), SR)
sf.write(f"{out}/chuckle.wav", trim(create("Heh, heh, heh.", "am_michael", 1.1, "en-us")), SR)
SHOTS = [("village", 0), ("serve", 5.8), ("refuse", 8.0), ("cleaning", cuts[1]), ("cabinet", 18.3), ("note", 20.7), ("laugh", 26.9),
         ("bed", cuts[2]), ("light", 34.7), ("counter", 37.8), ("doorway", 41.2), ("bread", cuts[3]), ("midnight", 51.2), ("chew", 54.3),
         ("well", cuts[4]), ("phone", 64.2), ("granny", 69.5), ("behind", 71.4), ("slam", cuts[5]), ("ceiling", 79.1), ("window", 85.6),
         ("morning", cuts[6]), ("found", 95.8), ("second", 99.1), ("sold", cuts[7]), ("girl", 108.0), ("mother", 112.5), ("name", 115.0),
         ("sting", 116.75), ("forgotten", 117.4), ("disclaimer", 120.4)]
json.dump({"dur": DUR, "cuts": cuts, "shots": SHOTS, "cues": cues}, open(f"{out}/timing.json", "w"), indent=1)
for i, c in enumerate(cues): print(i, c["t"], c["end"], c["who"][0], c["text"][:44])
