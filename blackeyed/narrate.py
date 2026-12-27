"""Synthesize the narration with Kokoro and write narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
VOICE, SR, DUR = "bm_george", 24000, 125

# (planned start of the section, [(line, speed, pause before it)])
SECTIONS = [
 (0.9, [("Imagine hearing a knock at your front door in the middle of the night.", 1.0, 0),
        ("Two children are standing outside.", 1.0, .9),
        ("They're pale, strangely calm and asking to come inside.", 1.0, .35),
        ("But when they finally look up, you notice something horrifying.", .98, .8),
        ("Their eyes are completely black.", .88, 1.0)]),
 (20.6, [("One of the earliest widely circulated accounts of the Black-Eyed Children came from journalist Brian Bethel, who shared his alleged encounter online in 1998.", 1.07, 0),
         ("In Abilene, Texas, Bethel claimed he was sitting inside his parked car when two young boys approached his window.", 1.07, .45),
         ("They said they wanted to watch a movie but had forgotten their money.", 1.05, .45),
         ("They asked him for a ride home.", 1.0, .3),
         ("Something about them felt terribly wrong.", .93, .6)]),
 (45.0, [("Bethel described experiencing an overwhelming sense of fear.", 1.0, 0),
         ("The boys insisted that he let them inside his car, reassuring him that they were just children.", 1.02, .5),
         ("Then he noticed their eyes.", .9, .9),
         ("No pupils.", .9, .9), ("No white surrounding them.", .9, .45), ("Just complete darkness.", .85, .5),
         ("Terrified, Bethel drove away.", 1.02, .8),
         ("But his story was only the beginning.", .95, .7)]),
 (69.0, [("Over the years, similar stories appeared across internet forums.", 1.02, 0),
         ("People claimed mysterious children visited their homes, asking to use the telephone, escape the cold or wait for their parents.", 1.02, .5),
         ("Despite their innocent requests, many of these stories shared one disturbing detail.", 1.02, .5),
         ("The children supposedly needed permission before entering.", .93, .8)]),
 (92.0, [("Some believe they're demons.", 1.05, 0),
         ("Others suggest they're ghosts, extraterrestrial beings or something pretending to be human.", 1.08, .25),
         ("Skeptics believe the encounters are fictional stories influenced by earlier supernatural legends.", 1.1, .35),
         ("To this day, no credible evidence has established that these creatures exist.", 1.08, .35)]),
 (107.0, [("But imagine waking up tonight to three slow knocks.", 1.02, 0),
          ("You open your curtains and see two children staring back at you.", 1.05, .25),
          ("One whispers…", .9, .3),
          ("“We can't come inside unless you say yes.”", .9, .35),
          ("Would you open the door?", .9, 1.15)]),
]
def trim(c):
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
def say(a):
    text, sp = a
    if text.startswith("They're pale"): text, sp = text.replace("They're", "They are"), sp * 1.04   # the contraction was heard as "they appeal"
    return trim(k.create(text.replace("…", ".").replace("“", "").replace("”", ""), voice=VOICE, speed=sp * 1.2, lang="en-gb")[0])
flat = [(t, s) for _, sec in SECTIONS for t, s, _ in sec]
with ThreadPoolExecutor(3) as ex: clips = list(ex.map(say, flat))

n, lens = 0, []
for _, sec in SECTIONS:
    lens.append(clips[n:n + len(sec)]); n += len(sec)
length = [sum(len(c) / SR + p * .85 for c, (_, _, p) in zip(cl, sec)) for cl, (_, sec) in zip(lens, SECTIONS)]
starts = [a for a, _ in SECTIONS]
starts[-1] = min(starts[-1], DUR - 2.2 - length[-1])              # the ending must finish with room to breathe
t, cues, cuts, parts = 0, [], [0.0], []
for si, (_, sec) in enumerate(SECTIONS):
    t0 = max(starts[si], t + .7 if si else 0); t = t0
    if si: cuts.append(round(t0 - .55, 2))
    for c, (line, _, p) in zip(lens[si], sec):
        t += p * .85; parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(t + len(c) / SR, 2), "text": line}); t += len(c) / SR
print("section lengths", [round(x, 1) for x in length], "speech ends", round(t, 2), "cuts", cuts)
assert t <= DUR - .9, "narration too long"
cuts.append(DUR)
track = np.zeros(SR * DUR, dtype=np.float32)
for a, c in parts: i = int(a * SR); track[i:i + len(c)] += c
sf.write(f"{out}/narration.wav", track, SR)

for n, line in enumerate(["Let us in.", "Please, let us in.", "It's so cold out here.", "We just need to use your phone.", "Say yes."]):
    sf.write(f"{out}/whisper{n}.wav", k.create(line, voice="bf_lily" if n % 2 else "af_heart", speed=.85, lang="en-gb")[0], SR)

def at(i, f=0, lead=.25): return round(cues[i]["t"] + f * (cues[i]["end"] - cues[i]["t"]) - lead, 2)
i = [0, 5, 10, 18, 22, 26]                                        # first line of each section
shots = [("house", 0), ("knock", at(0, .62)), ("porch", at(1)), ("reveal", at(3)),
         ("abilene", cuts[1]), ("monitor", at(5, .66)), ("lot", at(6)), ("approach", at(6, .66)), ("window", at(7)), ("wrong", at(9)),
         ("fear", cuts[2]), ("insist", at(11)), ("eyes", at(12)), ("flee", at(16)), ("mirror", at(17)),
         ("forums", cuts[3]), ("phone", at(19, .4)), ("cold", at(19, .66)), ("parents", at(19, .84)), ("detail", at(20)), ("threshold", at(21)),
         ("demons", cuts[4]), ("ghosts", at(23)), ("aliens", at(23, .3)), ("mask", at(23, .6)), ("skeptic", at(24)), ("evidence", at(25)),
         ("bed", cuts[5]), ("curtains", at(27)), ("whisper", at(28)), ("door", at(30, 0, .9))]
json.dump({"dur": DUR, "cuts": cuts, "cues": cues, "shots": shots}, open(f"{out}/timing.json", "w"), indent=1)
ends = [s for _, s in shots[1:]] + [DUR]
print(" | ".join(f"{n} {s} ({e - s:.1f})" for (n, s), e in zip(shots, ends)))
for c in cues: print(c["t"], c["end"], c["text"][:40])
