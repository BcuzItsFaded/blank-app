"""Narration and character voices with Kokoro; writes narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
SR, DUR = 24000, 122
NAME = "jɔːɹˈoʊnə"                                          # "Llorona"
N, R, L = "narrator", "rafael", "llorona"
SCENES = [
 (0.9,  [(N, "If you hear a woman crying beside the water at night, don't call out.", 1.0, 0), (N, "And never follow her.", .9, .6)]),
 (15.0, [(N, "Across Latin America, people tell of La Llorona, the Weeping Woman.", 1.0, 0), (N, "In many versions, she lost her children to the river,", 1.0, .7), (N, "and has searched for them ever since.", .95, .4)]),
 (35.0, [(N, "One night, a young man named Rafael was walking home past the river,", 1.0, 0), (N, "when he heard someone weeping.", .95, .5), (N, "A woman in white stood with her back to him.", .95, 1.2), (R, "Señora? Are you all right?", .95, .9)]),
 (55.0, [(N, "The crying stopped.", .9, .3), (N, "Then he remembered what his mother had told him.", .98, 1.2), (N, "When she sounds far away,", .86, .9), (N, "she is close.", .8, .8)]),
 (70.0, [(N, "Rafael ran.", .95, .4), (N, "Behind him, the sobbing grew fainter,", .92, 2.2), (N, "and fainter.", .82, 1.6)]),
 (90.0, [(N, "He reached home and locked the door.", .98, .5), (N, "Outside, there was silence.", .9, 1.2), (N, "Then he noticed wet footprints on the floor,", .92, 1.8), (N, "leading from inside his bedroom.", .85, .9)]),
 (105.0, [(L, "Have you seen my children?", .78, 2.2), (N, "Some cries should go unanswered.", .86, 4.0)]),
]
def trim(c):
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
def pitch(c, f): return np.interp(np.arange(0, len(c), f), np.arange(len(c)), c).astype(np.float32)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6), len(x)).astype(np.float32)
def create(text, voice, speed, lang="en-gb"):
    if "Llorona" not in text: return k.create(text, voice=voice, speed=speed, lang=lang)[0]
    a, b = text.split("Llorona"); ph = f"{k.tokenizer.phonemize(a.strip(), lang)} {NAME}{k.tokenizer.phonemize(b, lang) if b.strip('. ') else b}"
    return k.create(ph, voice=voice, speed=speed, is_phonemes=True)[0]
def say(who, text, sp):
    if who == N: c = trim(create(text, "bm_george", sp * 1.05)); return c * (.82 / np.abs(c).max())
    if who == R: c = trim(create(text, "am_michael", sp, "en-us")); return c * (.78 / np.abs(c).max())
    c = trim(create(text, "bf_emma", sp)); c = c / np.abs(c).max()
    e = np.concatenate([c, np.zeros(int(SR * .7))]).astype(np.float32)
    for i, g in ((int(SR * .19), .26), (int(SR * .4), .12)): e[i:i + len(c)] += c * g
    return e * (.8 / np.abs(e).max())
clips = [[say(w, t, s) for w, t, s, _ in sec] for _, sec in SCENES]
for (start, sec), cl in zip(SCENES, clips): print(start, "needs", round(sum(len(c) / SR + p for c, (_, _, _, p) in zip(cl, sec)), 1))
t, cues, cuts, parts = 0, [], [0.0], []
for si, ((start, sec), cl) in enumerate(zip(SCENES, clips)):
    t = max(start, t + .7) if si else start
    if si: cuts.append(round(t - .45, 2))
    for c, (who, line, _, p) in zip(cl, sec):
        t += p * .8; end = t + len(c) / SR - (.7 if who == L else 0); parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(end, 2), "who": who, "text": line}); t = end
print("speech ends", round(t, 2), "cuts", cuts)
assert t <= DUR - 4, "narration too long"
cuts.append(DUR)
track = np.zeros(SR * DUR, dtype=np.float32)
for a, c in parts: i = int(a * SR); n = min(len(c), len(track) - i); track[i:i + n] += c[:n]
sf.write(f"{out}/narration.wav", track, SR)
sf.write(f"{out}/whisper0.wav", trim(create("Where are they?", "bf_emma", .8)), SR)
sf.write(f"{out}/whisper1.wav", trim(create("My children. My children.", "af_nicole", .85, "en-us")), SR)
SHOTS = [("river", 0), ("never", 6.5), ("legend", cuts[1]), ("lost", 21.0), ("search", 28.0), ("walk", cuts[2]), ("hears", 40.0), ("white", 42.4), ("call", 45.9),
         ("stopped", cuts[3]), ("mother", 57.4), ("close", 61.1), ("run", cuts[4]), ("fainter", 76.0), ("house", 83.0), ("lock", cuts[5]), ("silence", 93.3), ("prints", 96.6),
         ("bedroom", cuts[6]), ("face", 106.4), ("sting", 110.0), ("forgotten", 111.6), ("disclaimer", 116.2)]
json.dump({"dur": DUR, "cuts": cuts, "shots": SHOTS, "cues": cues}, open(f"{out}/timing.json", "w"), indent=1)
for c in cues: print(c["t"], c["end"], c["who"][0], c["text"][:40])
