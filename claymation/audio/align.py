"""Forced alignment: turn each dialogue WAV plus its text into timed mouth shapes.

usage: align.py <voices_dir> <out.json>
Uses pocketsphinx (offline). If a stylised voice cannot be aligned, the known
phonemes are spread over the voiced part of the line, weighted by length.
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
from pocketsphinx import Decoder
from scipy.signal import resample_poly

VISEME = {
    "AA": "ah", "AE": "ah", "AH": "eh", "AO": "oh", "AW": "ah", "AY": "ah", "EH": "eh", "ER": "oh", "EY": "ee",
    "IH": "ee", "IY": "ee", "OW": "oh", "OY": "oh", "UH": "oo", "UW": "oo", "W": "oo", "R": "oo", "Y": "ee",
    "M": "mbp", "B": "mbp", "P": "mbp", "F": "fv", "V": "fv", "L": "ll", "N": "ll", "D": "ll", "T": "ll", "TH": "ll", "DH": "ll",
    "S": "ee", "Z": "ee", "SH": "oo", "ZH": "oo", "CH": "oo", "JH": "oo", "K": "eh", "G": "eh", "NG": "eh", "HH": "eh", "SIL": "rest",
}
VOWELS = {"AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"}
# Words missing from, or British in, the bundled dictionary.
EXTRA = {"mum": "M AH M", "aha": "AA HH AA", "otto's": "AA T OW Z", "otto": "AA T OW", "biscuit": "B IH S K AH T"}


def words_of(text):
    return re.findall(r"[a-z']+", text.lower())


def align(path, text):
    x, sr = sf.read(path)
    pcm = (resample_poly(x, 16000, sr) * 30000).astype(np.int16).tobytes()
    dec = Decoder(samprate=16000, loglevel="FATAL", bestpath=False, beam=1e-80, pbeam=1e-80, wbeam=1e-60)
    words = words_of(text)
    for w in words:
        if w in EXTRA and dec.lookup_word(w) is None:
            dec.add_word(w, EXTRA[w], True)
    try:
        for second in (False, True):
            if second:
                dec.set_alignment()
            else:
                dec.set_align_text(" ".join(words))
            dec.start_utt()
            dec.process_raw(pcm, full_utt=True)
            dec.end_utt()
        out = [(ph.name, ph.start / 100, (ph.start + ph.duration) / 100) for w in dec.get_alignment() for ph in w]
        if len(out) >= len(words):
            return out, "aligned"
    except Exception as e:  # stylised voices can defeat the acoustic model
        print("  align failed:", e)
    phones = []
    for w in words:
        phones += (dec.lookup_word(w) or EXTRA.get(w, "AH")).split() + ["|"]
    wt = [2.2 if p in VOWELS else 0.6 if p == "|" else 1.0 for p in phones]
    env = np.sqrt(np.convolve(x**2, np.ones(960) / 960, "same"))
    hot = np.where(env > env.max() * 0.08)[0]
    a, b = hot[0] / sr, hot[-1] / sr
    t = a + np.concatenate([[0], np.cumsum(wt)]) / sum(wt) * (b - a)
    return [("SIL" if p == "|" else p, float(t[i]), float(t[i + 1])) for i, p in enumerate(phones)], "spread"


def main(vdir, out):
    res = {}
    for ln in json.load(open(os.path.join(vdir, "lines.json"))):
        ph, how = align(os.path.join(vdir, ln["id"] + ".wav"), ln["text"])
        x, sr = sf.read(os.path.join(vdir, ln["id"] + ".wav"))
        keys = [[round(a, 3), VISEME.get(p, "rest")] for p, a, _ in ph]
        hop = sr // 60
        env = [float(np.sqrt((x[i:i + hop * 2] ** 2).mean())) for i in range(0, len(x), hop)]
        top = max(env)
        res[ln["id"]] = dict(ln, how=how, keys=keys, env=[round(e / top, 3) for e in env])
        print(ln["id"], how, " ".join(f"{p}@{a:.2f}" for p, a, _ in ph))
    json.dump(res, open(out, "w"))


if __name__ == "__main__":
    main(*sys.argv[1:3])
