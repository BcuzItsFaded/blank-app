"""Synthesize the narration with Kokoro and write narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
VOICE, SPEED, SR = "bm_george", 1.23, 24000

SECTIONS = [
 ["Christmas is supposed to be the most wonderful time of the year.",
  "But in some parts of the world, Santa Claus isn't the only visitor you should expect.",
  "From child-eating giants to demonic creatures, these are five terrifying Christmas legends from around the world."],
 ["While Saint Nicholas rewards well-behaved children, Krampus punishes the naughty ones.",
  "With enormous horns, sharp teeth and rattling chains, this terrifying creature roams the streets during the Christmas season.",
  "According to legend, the worst-behaved children are stuffed into his sack and carried away, never to return."],
 ["Hidden deep within Iceland's mountains lives a monstrous giantess named Grýla.",
  "During Christmas, she descends from her mountain home searching for misbehaving children.",
  "According to folklore, she captures them, takes them back to her cave and cooks them in a giant pot.",
  "But she isn't the only monster in her family."],
 ["Grýla's household is also associated with a gigantic black cat that prowls through snowy villages during Christmas.",
  "Known as Jólakötturinn, this monstrous feline searches for people who haven't received new clothes before Christmas.",
  "According to some versions of the legend, those unfortunate enough to encounter it become its next meal."],
 ["In the French region of Alsace, children were warned about Hans Trapp, a sinister figure disguised as a scarecrow.",
  "Legend describes him as a cruel man who was banished from society and developed a terrifying appetite for human flesh.",
  "During the Christmas season, he serves as a frightening warning to disobedient children."],
 ["Perhaps one of the most disturbing winter legends is Frau Perchta.",
  "During the Twelve Days of Christmas, she visits homes to reward the hardworking and punish the lazy.",
  "According to darker versions of the folklore, she slices open her victims' stomachs and replaces their organs with straw and stones."],
 ["So tonight, if you hear something scratching at your window, remember…",
  "Not every Christmas visitor brings presents."],
]
# captions show the text above; this is only how the names are spoken
SAY = {"Krampus": "kɹˈæmpəs", "Grýla": "ɡɹˈiːlɑː", "Jólakötturinn": "jˈoʊlɑː kˈɜːtəɹɪn", "Hans Trapp": "hˈɑːns tɹˈæp",
       "Frau Perchta": "fɹˈaʊ pˈɛɹktɑː", "Alsace": "ælsˈæs"}

def phonemes(text):
    res = ""
    for p in re.split("(" + "|".join(SAY) + ")", text.replace("…", ",")):
        if p in SAY: res += " " + SAY[p]
        elif p.startswith("'s"): res += "z " + k.tokenizer.phonemize(p[2:], "en-gb")
        elif re.search(r"\w", p):
            lead = re.match(r"[,.]?", p).group()
            res += lead + " " + k.tokenizer.phonemize(p[len(lead):], "en-gb")
        else: res += p
    return res.strip()

flatS = sum(SECTIONS, []); ph = [phonemes(s) for s in flatS]
speed = [1.0 if i == len(flatS) - 1 else SPEED for i in range(len(flatS))]                   # the last line is slow
def trim(c):                                                                                # no dead air around a sentence
    on = np.where(np.abs(c) > .012)[0]; return c[max(0, on[0] - 700):on[-1] + 2200]
with ThreadPoolExecutor(3) as ex:
    clips = list(ex.map(lambda a: trim(k.create(a[0], voice=VOICE, speed=a[1], is_phonemes=True)[0]), zip(ph, speed)))
FIRST, INNER, BETWEEN, HUSH, TAIL = 0.9, .3, 1.15, 1.35, 4.8
t, n, cues, cuts, parts = FIRST, 0, [], [0.0], []
for si, sec in enumerate(SECTIONS):
    if si: g = BETWEEN + (1.0 if si == 4 else 0); cuts.append(round(t + g - .7, 2)); t += g      # room for the cat to pounce
    for j, s in enumerate(sec):
        if j: t += HUSH if si == len(SECTIONS) - 1 else INNER
        c = clips[n]; n += 1; parts.append((t, c)); cues.append({"t": round(t, 2), "end": round(t + len(c) / SR, 2), "text": s}); t += len(c) / SR
dur = float(np.ceil((t + TAIL) * 2) / 2); cuts.append(dur)
track = np.zeros(int(SR * dur), dtype=np.float32)
for a, c in parts: i = int(a * SR); track[i:i + len(c)] += c
sf.write(f"{out}/narration.wav", track, SR)

def at(i, f=0): return round(cues[i]["t"] + f * (cues[i]["end"] - cues[i]["t"]) - 0.25, 2)   # a moment inside sentence i
shots = [("village", 0), ("hearth", at(1)), ("five", at(2)),
         ("nicholas", cuts[1]), ("krampusFace", at(4)), ("krampusStreet", at(4, .5)), ("sack", at(5)),
         ("mountain", cuts[2]), ("descend", at(7)), ("cave", at(8)), ("family", at(9)),
         ("catRoofs", cuts[3]), ("catWindow", at(11)), ("catPounce", at(12)),
         ("field", cuts[4]), ("banished", at(14)), ("trappFace", at(14, .6)), ("empty", at(15)),
         ("perchta", cuts[5]), ("house", at(17)), ("straw", at(18)),
         ("window", cuts[6])]
json.dump({"dur": dur, "cuts": cuts, "cues": cues, "shots": shots}, open(f"{out}/timing.json", "w"), indent=1)
print("length", dur, "speech", round(sum(map(len, clips)) / SR, 1), "cuts", cuts, "last", cues[-1])
ends = [s for _, s in shots[1:]] + [dur]
print(" | ".join(f"{n} {s} ({e - s:.1f})" for (n, s), e in zip(shots, ends)))
