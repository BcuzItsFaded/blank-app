"""Turn every voiceover into a mouth track. Works on any recording, not just generated ones.
Usage: python tools/analyze_audio.py demo      (needs numpy and ffmpeg)

12 mouth poses a second, picked from loudness + spectrum:
 X closed, M barely open, B small open, A wide open, E wide teeth, O round, F teeth on lip"""
import json, pathlib, subprocess, sys
import numpy as np

SR, FPS = 16000, 12
root = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "demo"
vo = root / "public" / ep / "vo"
result = {}
for f in sorted(vo.iterdir()):
    if f.suffix not in (".mp3", ".wav", ".m4a"):
        continue
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    win = SR // FPS
    n = int(np.ceil(len(x) / win))
    x = np.pad(x, (0, n * win - len(x)))
    fr = x.reshape(n, win)
    rms = np.sqrt((fr ** 2).mean(1))
    ref = np.percentile(rms, 92) + 1e-9
    spec = np.abs(np.fft.rfft(fr * np.hanning(win), axis=1)) ** 2
    hz = np.fft.rfftfreq(win, 1 / SR)
    band = lambda a, b: spec[:, (hz >= a) & (hz < b)].sum(1)
    tot = band(80, 7500) + 1e-12
    hiss, low, mid, bright = band(3500, 7500) / tot, band(80, 480) / tot, band(480, 1300) / tot, band(1700, 3300) / tot
    keys = []
    for i in range(n):
        l = rms[i] / ref
        if l < 0.07: k = "X"
        elif hiss[i] > 0.45: k = "F" if i % 2 else "E"
        elif l < 0.22: k = "M"
        elif mid[i] > 0.38 and l > 0.5: k = "A"
        elif bright[i] > 0.10: k = "E"
        elif low[i] > 0.86: k = "O"
        else: k = "A" if l > 0.8 else "B"
        # puppets never hold an open mouth for three poses running
        if len(keys) > 1 and k == keys[-1] == keys[-2] and k in "AEOB":
            k = {"A": "B", "B": "M", "E": "B", "O": "M"}[k]
        keys.append(k)
    loud = np.where(rms > ref * 0.07)[0]
    body = x[loud[0] * win:(loud[-1] + 1) * win]
    active = np.sqrt((body[np.abs(body) > 0.004] ** 2).mean())
    gain = round(float(min(0.14 / active, 0.98 / np.abs(body).max() * 1.4, 4)), 3)  # every speaker equally loud
    result[f.stem] = {"file": f"{ep}/vo/{f.name}", "start": round(float(loud[0] / FPS), 3), "end": round(float((loud[-1] + 1) / FPS), 3), "gain": gain, "mouth": "".join(keys)}
    print(f"{f.stem:12} {result[f.stem]['start']:.2f}-{result[f.stem]['end']:.2f}s  {result[f.stem]['mouth']}")
(root / "src/episodes" / ep / "voices.json").write_text(json.dumps(result, indent=1) + "\n")
