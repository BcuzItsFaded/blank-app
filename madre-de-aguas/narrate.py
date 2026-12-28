"""Narration and character voices with Kokoro; writes narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
SR, DUR = 24000, 125
N, V, E, W = "narrator", "neighbor", "ernesto", "water"
SCENES = [
 (0.8,  [(N, "In Cuba, there is an old legend about an enormous serpent that inhabits rivers and lakes.", 1.05, 0), (N, "Described in some stories as having horns and extraordinary powers, the creature is known as La Madre de Aguas.", 1.08, .3), (N, "And tonight, one fisherman is about to discover why people fear it.", 1.05, .4)]),
 (16.0, [(N, "One evening, a fisherman named Ernesto prepared to visit an isolated river.", 1.05, 0), (N, "An elderly neighbor stopped him before he left.", 1.05, .3), (V, "If the water suddenly stops moving, get out. Whatever you do, don't look beneath your boat.", 1.0, .4), (N, "Ernesto dismissed the warning.", 1.0, .5)]),
 (31.0, [(N, "As darkness fell, Ernesto noticed something strange.", 1.0, 0), (N, "The insects stopped chirping.", .95, .7), (N, "The frogs went silent.", .95, .8), (N, "Even the river became completely still.", .95, .8), (N, "Then something enormous brushed against the bottom of his wooden boat.", 1.0, 1.4)]),
 (46.0, [(N, "Ernesto pointed his flashlight into the water.", 1.0, 0), (N, "Two enormous eyes stared back at him.", .92, .9), (N, "A massive serpent covered in dark scales slowly emerged, revealing two curved horns above its head.", 1.0, 1.0), (N, "Ernesto dropped his flashlight.", 1.0, .6), (E, "Dios mío...", .85, .4)]),
 (61.0, [(N, "He desperately paddled toward the riverbank, but the creature followed him.", 1.03, 0), (N, "Its enormous body wrapped around the boat, crushing the wooden boards.", 1.03, .7), (N, "Ernesto jumped into the shallow water and scrambled onto the muddy shore.", 1.03, 1.0)]),
 (76.0, [(N, "Ernesto ran through the forest until he reached his village.", 1.0, 0), (N, "He locked his doors and collapsed onto the floor.", 1.0, .6), (N, "Then he heard water dripping.", .95, 1.0), (N, "A puddle began forming beneath his bedroom door.", .95, .9), (N, "Something was breathing on the other side.", .9, .9)]),
 (91.0, [(N, "The following morning, villagers discovered Ernesto's house completely flooded, although it hadn't rained.", 1.02, 0), (N, "Ernesto was missing.", .9, .8), (N, "Across the muddy floor were enormous serpentine tracks leading back toward the river.", 1.0, .9)]),
 (106.0,[(N, "Weeks later, another fisherman discovered Ernesto's damaged boat floating downstream.", 1.08, 0), (N, "As he approached it, a familiar voice called from beneath the water.", 1.08, .4), (W, "Help me...", .72, .7), (N, "The river had claimed another victim.", 1.0, 2.8)]),
]
def trim(c):
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
def pitch(c, f): return np.interp(np.arange(0, len(c), f), np.arange(len(c)), c).astype(np.float32)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6), len(x)).astype(np.float32)
def say(who, text, sp):
    if who == N:
        if "Madre" in text:                                   # say the Spanish name properly
            a, b = text.split("La Madre de Aguas"); c = trim(k.create(k.tokenizer.phonemize(a.strip(), "en-gb") + " lɑː mˈɑːdɹeɪ deɪ ˈɑːɡwɑːs.", voice="bm_george", speed=sp * 1.19, is_phonemes=True)[0])
        else: c = trim(k.create(text, voice="bm_george", speed=sp * 1.19, lang="en-gb")[0])
        return c * (.82 / np.abs(c).max())
    if who == V: c = pitch(trim(k.create(text, voice="am_onyx", speed=sp * 1.05, lang="en-us")[0]), .96); return c * (.78 / np.abs(c).max())
    if who == E: c = trim(k.create(text, voice="em_alex", speed=sp, lang="es")[0]); return c * (.8 / np.abs(c).max())
    c = trim(k.create(text, voice="am_michael", speed=.8, lang="en-us")[0]); c = band(c, 100, 3800); c = c / np.abs(c).max(); c = c * (1 + .08 * np.sin(2 * np.pi * 5.5 * np.arange(len(c)) / SR))
    e = np.concatenate([c, np.zeros(int(SR * .8))]).astype(np.float32)
    for i, g in ((int(SR * .2), .3), (int(SR * .43), .14)): e[i:i + len(c)] += c * g
    return e * (.8 / np.abs(e).max())
clips = [[say(w, t, s) for w, t, s, _ in sec] for _, sec in SCENES]
for (start, sec), cl in zip(SCENES, clips): print(start, "needs", round(sum(len(c) / SR + p for c, (_, _, _, p) in zip(cl, sec)), 1))
t, cues, cuts, parts = 0, [], [0.0], []
for si, ((start, sec), cl) in enumerate(zip(SCENES, clips)):
    t = max(start, t + .7) if si else start
    if si: cuts.append(round(t - .45, 2))
    for c, (who, line, _, p) in zip(cl, sec):
        t += p * .55; end = t + len(c) / SR - (.8 if who == W else 0); parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(end, 2), "who": who, "text": line}); t = end
print("speech ends", round(t, 2), "cuts", cuts)
assert t <= DUR - 4, "narration too long"
cuts.append(DUR)
track = np.zeros(SR * DUR, dtype=np.float32)
for a, c in parts: i = int(a * SR); n = min(len(c), len(track) - i); track[i:i + n] += c[:n]
sf.write(f"{out}/narration.wav", track, SR)
C = [c["t"] for c in cues]
SHOTS = [("river", 0), ("horns", C[1]), ("fisher", C[2]), ("prepare", cuts[1]), ("warn", C[5] - .4), ("dismiss", C[6] - .3),
         ("dusk", cuts[2]), ("insects", C[8] - .3), ("still", C[10] - .3), ("bump", C[11] - .3), ("beam", cuts[3]), ("eyes", C[13] - .4), ("rise", C[14] - .3), ("drop", C[15] - .3),
         ("paddle", cuts[4]), ("coil", C[18] - .3), ("shore", C[19] - .3), ("forest", cuts[5]), ("locked", C[21] - .3), ("drip", C[22] - .4), ("puddle", C[23] - .3), ("breath", C[24] - .3),
         ("flood", cuts[6]), ("empty", C[26] - .4), ("tracks", C[27] - .4), ("drift", cuts[7]), ("approach", C[29] - .3), ("voice", C[30] - .6), ("horns2", C[30] + 2.1), ("roar", 119.9), ("disclaimer", 121.1)]
json.dump({"dur": DUR, "cuts": cuts, "shots": SHOTS, "cues": cues}, open(f"{out}/timing.json", "w"), indent=1)
for i, c in enumerate(cues): print(i, c["t"], c["end"], c["who"][0], c["text"][:40])
