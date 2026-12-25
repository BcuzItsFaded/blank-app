"""Generate the dialogue for ONE BISCUIT locally with Kokoro (no online service).

usage: make_voices.py <kokoro_model_dir> <out_dir>
Writes one 48 kHz mono WAV per line plus lines.json with the durations.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly

SR = 48000
# id, speaker, text, voice, speed, pitch factor (>1 = higher and smaller-sounding)
LINES = [
    ("n1", "narrator", "Every night, at midnight, somebody stole one biscuit from Otto's bakery.", "bm_george", 0.92, 1.0),
    ("o1", "otto", "Not tonight.", "bm_lewis", 0.85, 0.97),
    ("o2", "otto", "Aha!", "bm_lewis", 0.95, 1.0),
    ("p1", "pip", "It's for my mum.", "bf_lily", 0.80, 1.28),
    ("o3", "otto", "Your mum? And how big is your mum?", "bm_lewis", 0.80, 0.97),
    ("o4", "otto", "Take the plate.", "bm_lewis", 0.78, 0.97),
    ("n2", "narrator", "After that, Otto always baked extra.", "bm_george", 0.90, 1.0),
]


def trim(x, sr, db=-42):
    """Cut leading and trailing silence, keeping a short safety margin."""
    win = int(sr * 0.01)
    rms = np.sqrt(np.convolve(x**2, np.ones(win) / win, "same") + 1e-12)
    hot = np.where(rms > rms.max() * 10 ** (db / 20))[0]
    pad = int(0.03 * sr)
    return x[max(0, hot[0] - pad): hot[-1] + pad]


def main(model_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    tts = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(model_dir, "voices-v1.0.bin"))
    meta = []
    for lid, who, text, voice, speed, pitch in LINES:
        # Pitch shift by resampling; speaking slower first keeps the pace natural.
        x, sr = tts.create(text, voice=voice, speed=speed / pitch if pitch > 1 else speed, lang="en-gb")
        x = resample_poly(np.asarray(x, dtype=np.float64), SR, int(round(sr * pitch)))
        x = trim(x, SR)
        x = x / np.abs(x).max() * 0.85
        sf.write(os.path.join(out_dir, f"{lid}.wav"), x, SR)
        meta.append(dict(id=lid, speaker=who, text=text, dur=round(len(x) / SR, 3)))
        print(lid, who, meta[-1]["dur"], text, flush=True)
    with open(os.path.join(out_dir, "lines.json"), "w") as f:
        json.dump(meta, f, indent=1)


if __name__ == "__main__":
    main(*sys.argv[1:3])
