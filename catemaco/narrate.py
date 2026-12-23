"""Synthesize the narration with Kokoro and write narration.wav + timing.json.
usage: python3 narrate.py MODEL_DIR OUT_DIR"""
import json, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model}/kokoro-v1.0.onnx", f"{model}/voices-v1.0.bin")
VOICE, SPEED, SR, DUR = "bm_george", 1.07, 24000, 120

# (script's section start, end, sentences); actual cuts follow the voice
SECTIONS = [
 (0.8, 20, [
  "Tucked deep inside the lush volcanic highlands of southern Veracruz lies a lakeside town that calls itself the witchcraft capital of Mexico.",
  "For centuries, people from every corner of the country, politicians, farmers, celebrities, and desperate strangers, have traveled to Catemaco searching for answers science cannot give.",
  "They come looking for the brujos."]),
 (20.6, 55, [
  "Catemaco's reputation didn't appear overnight.",
  "Long before modern borders existed, this region, Los Tuxtlas, was the ancient heartland of the Olmec civilization, steeped in shamanism, herbal medicine, and star-gazing.",
  "When Spanish Catholicism arrived centuries later, those indigenous traditions didn't vanish.",
  "Instead, they fused with European mysticism and African diaspora rituals brought through the nearby port of Veracruz, creating a living spiritual practice unlike anywhere else on earth."]),
 (55.8, 90, [
  "Every year on the first Friday of March, the town's legends come alive during the Misa Negra, the Black Mass.",
  "Under the cover of night, shamans and healers gather near the water and inside hillside caves to perform rituals of cleansing, protection, and divination.",
  "While sensational headlines paint them strictly as practitioners of dark magic, locals draw a sharp line between those who curse and the curanderos who heal with forest plants and prayer."]),
 (91.5, 117, [
  "Today, Catemaco thrives somewhere between sacred heritage and theatrical folklore.",
  "Yet beneath the roadside signs and tourist myths, an older truth remains.",
  "In these mountains, people still believe the veil between the seen and unseen world is just a little bit thinner."]),
]
SAY = {"Catemaco": "kˌɑːtəmˈɑːkoʊ", "Veracruz": "vˌɛɹəkɹˈuːs", "brujos": "bɹˈuːhoʊz",
       "Tuxtlas": "tˈuːstlɑːs", "Misa Negra": "mˈiːsə nˈeɪɡɹə", "curanderos": "kˌʊɹɑːndˈɛɹoʊz"}

def phonemes(text):
    parts = re.split("(" + "|".join(SAY) + ")", text)
    res = ""
    for p in parts:
        if p in SAY: res += " " + SAY[p]
        elif p.startswith("'s"): res += "z " + k.tokenizer.phonemize(p[2:], "en-gb")
        elif re.search(r"\w", p): res += " " + k.tokenizer.phonemize(p, "en-gb")
        else: res += p
    return res.strip()

clips = [[] for _ in SECTIONS]
for n, (_, _, sents) in enumerate(SECTIONS):
    for t in sents:
        a, sr = k.create(phonemes(t), voice=VOICE, speed=SPEED, is_phonemes=True)
        assert sr == SR
        clips[n].append(a)
speech = sum(len(c) for sec in clips for c in sec) / SR
FIRST, TAIL, IN_GAP = 1.2, 4.0, 0.4
between = min(2.2, (DUR - FIRST - TAIL - speech - IN_GAP * sum(len(c) - 1 for c in clips)) / 3)
print(f"speech {speech:.1f}s, gap between sections {between:.2f}s")
assert between > 0.5, "narration too long for 2 minutes"

track = np.zeros(SR * DUR, dtype=np.float32)
cues, cuts, t = [], [0.0], FIRST
for n, (_, _, sents) in enumerate(SECTIONS):
    if n: cuts.append(round(t + between / 2, 2)); t += between
    for j, (s, c) in enumerate(zip(sents, clips[n])):
        if j: t += IN_GAP
        i = int(t * SR); track[i:i + len(c)] += c
        cues.append({"t": round(t, 2), "end": round(t + len(c) / SR, 2), "text": s})
        t += len(c) / SR
cuts.append(DUR)
sf.write(f"{out}/narration.wav", track, SR)
def at(i, f=0):                       # a moment inside spoken sentence i
    return round(cues[i]["t"] + f * (cues[i]["end"] - cues[i]["t"]) - 0.25, 2)
shots = [("lake", 0), ("road", at(1)), ("altar", at(1, .57)), ("brujo", at(2)),
         ("olmec", cuts[1]), ("herbs", at(4, .66)), ("stars", at(4, .86)), ("church", at(5)), ("port", at(6)), ("jars", at(6, .68)),
         ("procession", cuts[2]), ("shore", at(8)), ("cave", at(8, .36)), ("divine", at(8, .72)), ("headlines", at(9)), ("split", at(9, .48)),
         ("dawn", cuts[3]), ("sign", at(11)), ("veil", at(11, .62))]
json.dump({"cuts": cuts, "cues": cues, "shots": shots}, open(f"{out}/timing.json", "w"), indent=1)
print("cuts", cuts, "last word ends", cues[-1]["end"])
