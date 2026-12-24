"""Synthesize the narration with Kokoro and write narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
VOICE, SPEED, SR, DUR = "bm_george", 1.08, 24000, 120

SECTIONS = [
 ["In the heart of Old Havana, just steps from the sea, stands a grand colonial palace whose stone walls have survived centuries of hurricanes, pirates, and revolution.",
  "By day, visitors admire its towering arches and sunlit courtyard.",
  "By night, however, guards and neighbors whisper about the sound of dragging chains, vanishing shadows, and the restless spirits that refuse to leave the Plaza de Armas."],
 ["Built in the late 1700s as a royal post office and seat of Spanish colonial power, the Palacio del Segundo Cabo witnessed generations of political intrigue, imprisonment, and betrayal.",
  "Yet Havana's most famous hauntings stretch even further into the city's shadows, to places like the abandoned mansion on Vedado's Calle G and the sweeping marble tombs of the Colón Cemetery, where statues seem to turn their heads after dark."],
 ["According to Cuban folklore, the most persistent spirit in Havana isn't a monster.",
  "It is La Dama de Blanco, a grief-stricken noblewoman dressed in flowing white lace, forever searching the dimly lit corners of the old city for a lost love murdered on their wedding night.",
  "Others speak of El Caballero de París, the gentle, real-life vagabond who walked Havana's streets in a black cape until his death in 1985,",
  "so deeply tied to the city that locals still swear they catch his silhouette gliding past the Capitolio after midnight."],
 ["In Cuba, history is never buried deep enough to stay quiet.",
  "Between colonial stone, sea fog, and centuries of bittersweet memory, Havana remains a city where the living and the dead still share the same streets."],
]
# captions show the text above; these are only how it is spoken
SPOKEN = {"1700s": "seventeen hundreds", "1985": "nineteen eighty-five"}
SAY = {"Plaza de Armas": "plˈɑːsɑː dɛ ˈɑːɹmɑːs", "Palacio del Segundo Cabo": "pɑːlˈɑːsioʊ dˈɛl sɛɡˈuːndoʊ kˈɑːboʊ",
       "Vedado": "vɛdˈɑːdoʊ", "Calle G": "kˈaɪjeɪ dʒˈiː", "Colón": "koʊlˈoʊn", "La Dama de Blanco": "lɑː dˈɑːmɑː dɛ blˈɑːŋkoʊ",
       "El Caballero de París": "ˈɛl kˌɑːbɑːjˈɛɹoʊ dɛ pɑːɹˈiːs", "Capitolio": "kˌæpɪtˈoʊliːˌoʊ"}

def phonemes(text):
    for a, b in SPOKEN.items(): text = text.replace(a, b)
    res = ""
    for p in re.split("(" + "|".join(SAY) + ")", text):
        if p in SAY: res += " " + SAY[p]
        elif p.startswith("'s"): res += "z " + k.tokenizer.phonemize(p[2:], "en-gb")
        elif re.search(r"\w", p):
            lead = re.match(r"[,.]?", p).group()          # keep the pause after a Spanish name
            res += lead + " " + k.tokenizer.phonemize(p[len(lead):], "en-gb")
        else: res += p
    return res.strip()

todo = [[phonemes(s) for s in sec] for sec in SECTIONS]
with ThreadPoolExecutor(3) as ex:
    flat = list(ex.map(lambda p: k.create(p, voice=VOICE, speed=SPEED, is_phonemes=True)[0], sum(todo, [])))
clips = [[flat.pop(0) for _ in sec] for sec in SECTIONS]
speech = sum(len(c) for sec in clips for c in sec) / SR
FIRST, TAIL = 1.6, 6.0
def gap(s):
    if s.startswith("so deeply"): return 0.12                  # finishes the previous sentence
    return 1.7 if s.startswith("Between colonial") else 0.4    # room for the mirror scare
inner = sum(gap(s) for sec in SECTIONS for s in sec[1:])
between = min(2.0, (DUR - FIRST - TAIL - speech - inner) / 3)
print(f"speech {speech:.1f}s, gap between sections {between:.2f}s")
assert between > 0.7, "narration too long for 2 minutes"

track = np.zeros(SR * DUR, dtype=np.float32)
cues, cuts, t = [], [0.0], FIRST
for n, sents in enumerate(SECTIONS):
    if n: cuts.append(round(t + between / 2, 2)); t += between
    for j, (s, c) in enumerate(zip(sents, clips[n])):
        if j: t += gap(s)
        i = int(t * SR); track[i:i + len(c)] += c
        cues.append({"t": round(t, 2), "end": round(t + len(c) / SR, 2), "text": s})
        t += len(c) / SR
cuts.append(DUR)
sf.write(f"{out}/narration.wav", track, SR)

def at(i, f=0):                       # a moment inside spoken sentence i
    return round(cues[i]["t"] + f * (cues[i]["end"] - cues[i]["t"]) - 0.25, 2)
shots = [("street", 0), ("storm", at(0, .62)), ("courtyard", at(1)), ("night", at(2)), ("plaza", at(2, .62)),
         ("sketch", cuts[1]), ("postoffice", at(3, .2)), ("corridor", at(3, .6)), ("skyline", at(4)), ("mansion", at(4, .3)), ("cemetery", at(4, .55)), ("angel", at(4, .78)),
         ("gate", cuts[2]), ("dama", at(6)), ("alley", at(6, .36)), ("wedding", at(6, .7)), ("caballero", at(7)), ("statue", at(7, .74)), ("capitolio", at(8, .28)),
         ("mirror", cuts[3]), ("malecon", at(10)), ("streets", at(10, .5)), ("balcony", at(10, 1))]
json.dump({"cuts": cuts, "cues": cues, "shots": shots}, open(f"{out}/timing.json", "w"), indent=1)
print("cuts", cuts, "last word ends", cues[-1]["end"])
ends = [s for _, s in shots[1:]] + [DUR]
print(" | ".join(f"{n} {s} ({e - s:.1f}s)" for (n, s), e in zip(shots, ends)))
