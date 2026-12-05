"""Sodder: one Kokoro take per scene (sentence by sentence), saved as wavs + durations.json."""
import re, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
VOICE, SP, GAP = "bf_emma", 1.0, 0.28
NARR = [
 "Imagine waking up on Christmas morning to discover your house engulfed in flames, five of your children missing, and no trace of their bodies.",
 "That's exactly what happened to the Sodder family.",
 "On Christmas Eve, 1945, in Fayetteville, West Virginia, George and Jennie Sodder went to bed after celebrating with their children.",
 "During the night, Jennie received a mysterious phone call from a woman she didn't recognize.",
 "Shortly afterward, she reportedly heard something strike the roof.",
 "Then came the smoke. The family home was burning.",
 "George desperately tried to rescue his children, but the ladder he normally kept outside was missing.",
 "Five children were presumed dead.",
 "But when investigators searched the burned remains of the house, no identifiable remains of the missing children were recovered.",
 "The parents refused to believe their children were dead.",
 "Several witnesses claimed they had seen some of the missing children alive after the fire.",
 "The family also remembered an earlier encounter with a man who had allegedly threatened George, saying his house would burn and his children would be destroyed.",
 "In 1967, Jennie received an envelope containing a photograph of a young man who resembled her missing son, Louis.",
 "The family hired a private investigator to pursue the mysterious photograph, but according to accounts of the case, he never reported back.",
 "For decades, the Sodders maintained a roadside billboard displaying photographs of their missing children, hoping someone would finally reveal the truth.",
 "Were the children killed in the fire? Were they kidnapped? Or did something even more sinister happen that Christmas Eve?",
 "The disappearance remains unresolved.",
 "And what should have been a night of celebration became a mystery that haunted an entire family for generations.",
 "The fire and the disappearance are documented. The threats, the sightings and the photograph remain unverified clues, not proof of kidnapping.",
]
k = Kokoro("kmodel/kokoro-v1.0.onnx", "kmodel/voices-v1.0.bin")
durs = []
for i, t in enumerate(NARR):
    parts = []
    for s in re.findall(r"[^.?!]+[.?!]", t):
        a, sr = k.create(s.strip(), voice=VOICE, speed=SP, lang="en-us"); parts.append(a)
        parts.append(np.zeros(int(GAP * sr), dtype=a.dtype))
    x = np.concatenate(parts[:-1]); sf.write(f"sodnarr/s{i:02d}.wav", x, sr)
    durs.append(len(x) / sr); print(i, round(durs[-1], 2), flush=True)
json.dump(durs, open("sodnarr/durations.json", "w"))
