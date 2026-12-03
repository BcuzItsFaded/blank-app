#!/usr/bin/env python3
"""Episode audio + animation data for the podcast host.

  python3 scripts/make_episode.py                 # TTS (Kokoro) from src/episode.json
  python3 scripts/make_episode.py --voice-file my_recording.wav   # use your own voice/recording

Writes
  public/audio/voice.wav   mastered mono voice (-16 LUFS)
  src/timing.json          caption lines + word times, duration, per-frame mouth level (30 fps)
With --voice-file there is no script alignment, so captions come from episode.json "lines"
spread evenly across the recording (edit src/timing.json by hand for exact sync).
"""
import argparse, json, os, re, sys
import numpy as np
from scipy import signal
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOKORO_DIR = os.environ.get("KOKORO_DIR", os.path.join(os.path.dirname(ROOT), ".kokoro"))
SR, FPS = 48000, 30

def tts(text, voice):
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(KOKORO_DIR, "kokoro-v1.0.onnx"), os.path.join(KOKORO_DIR, "voices-v1.0.bin"))
    a, sr = k.create(text, voice=voice, speed=1.0, lang="en-us")
    return signal.resample_poly(np.asarray(a, dtype=np.float64), SR, sr)

def trim(x, thr=0.01, pad=0.05):
    idx = np.where(np.abs(x) > thr * np.max(np.abs(x)))[0]
    return x[max(0, idx[0] - int(pad * SR)): idx[-1] + int(pad * SR)] if len(idx) else x

def hp(x, f): return signal.sosfilt(signal.butter(2, f, "hp", fs=SR, output="sos"), x)

def polish(x):
    x = hp(x, 80)
    env = np.sqrt(signal.lfilter([1 - np.exp(-1 / (SR * .01))], [1, -np.exp(-1 / (SR * .01))], x ** 2) + 1e-12)
    g = np.minimum(0, (-24 - 20 * np.log10(env)) * (1 - 1 / 3.0))     # gentle 3:1 compressor
    x = x * 10 ** (signal.lfilter([1 - np.exp(-1 / (SR * .08))], [1, -np.exp(-1 / (SR * .08))], g) / 20)
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    for _ in range(3):                                                # soft-clip peaks, re-aim at -16 LUFS
        x = x * 10 ** ((-16 - m.integrated_loudness(x)) / 20)
        x = np.tanh(x / 0.8) * 0.8
    return x * min(1.0, 0.89 / np.max(np.abs(x)))                    # peak ceiling ≈ -1 dBFS

def words_for(line, t0, t1):
    ws = line.split(); wt = np.array([len(re.sub(r"\W", "", w)) + 1.5 for w in ws], float)
    edges = t0 + (t1 - t0) * np.concatenate([[0], np.cumsum(wt) / wt.sum()])
    return [{"w": w, "s": round(float(edges[i]), 3), "e": round(float(edges[i + 1]), 3)} for i, w in enumerate(ws)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--voice-file"); a = ap.parse_args()
    ep = json.load(open(os.path.join(ROOT, "src", "episode.json")))
    lines = []
    if a.voice_file:
        x, sr = sf.read(a.voice_file, always_2d=True); x = signal.resample_poly(x.mean(1), SR, sr)
        n = len(ep["lines"]); T = len(x) / SR
        for i, t in enumerate(ep["lines"]):
            lines.append({"text": t, "start": round(T * i / n, 3), "end": round(T * (i + 1) / n - 0.1, 3)})
    else:
        clips, t = [], 0.4
        for t_ in ep["lines"]:
            c = trim(tts(t_, ep["voice"])); clips.append(c)
            lines.append({"text": t_, "start": round(t, 3), "end": round(t + len(c) / SR, 3)})
            t += len(c) / SR + ep.get("gap", 0.35)
        x = np.zeros(int((t + 0.6) * SR))
        for c, l in zip(clips, lines): x[int(l["start"] * SR): int(l["start"] * SR) + len(c)] += c
    x = polish(x)
    os.makedirs(os.path.join(ROOT, "public", "audio"), exist_ok=True)
    sf.write(os.path.join(ROOT, "public", "audio", "voice.wav"), x, SR, subtype="PCM_16")
    for l in lines: l["words"] = words_for(l["text"], l["start"], l["end"])
    # mouth level: 30 fps RMS (speech-band), normalised so loud syllables hit 1.0
    h = SR // FPS; n = len(x) // h
    sp = signal.sosfilt(signal.butter(2, [120, 3800], "bp", fs=SR, output="sos"), x)
    rms = np.sqrt(np.mean(sp[: n * h].reshape(n, h) ** 2, axis=1))
    lv = np.clip(rms / (np.percentile(rms[rms > 1e-4], 90) + 1e-9), 0, 1.2)
    out = {"duration": round(len(x) / SR, 3), "fps": FPS, "lines": lines, "level": [round(float(v), 3) for v in lv]}
    json.dump(out, open(os.path.join(ROOT, "src", "timing.json"), "w"))
    print(f"voice.wav {len(x)/SR:.1f}s · {len(lines)} lines · {n} frames of mouth level")

if __name__ == "__main__": main()
