"""Turn every voiceover into a mouth track. Works on any recording, not just generated ones.
Usage: python tools/analyze_audio.py demo      (needs numpy and ffmpeg)

12 mouth poses a second, picked from loudness + spectrum:
 X closed, M barely open, B small open, A wide open, E wide teeth, O round, F teeth on lip"""
import json, pathlib, subprocess, sys, wave
import numpy as np

SR, FPS = 16000, 12
root = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "demo"
vo = root / "public" / ep / "vo"
bf = root / "src/episodes" / ep / "bleeps.json"
bleeps = json.loads(bf.read_text()) if bf.exists() else {}
(root / "public" / ep / "censored").mkdir(exist_ok=True)

def censor(src, name, spans, gain):
    """Copy the line with each span silenced and replaced by a 1 kHz tone. The original file is left alone."""
    sr = 44100
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy()
    for s, e in spans:
        i, j = max(0, int((s - 0.03) * sr)), min(len(a), int((e + 0.03) * sr))
        tone = np.sin(2 * np.pi * 1000 * np.arange(j - i) / sr) * 0.13 / gain
        tone[:130] *= np.linspace(0, 1, 130); tone[-130:] *= np.linspace(1, 0, 130)
        a[i:j] = tone
    out = f"{ep}/censored/{name}.wav"
    with wave.open(str(root / "public" / out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
    return out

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
    spans = []
    for s, e in sorted(bleeps.get(f.stem, [])):  # back-to-back swears become one long bleep
        if spans and s - spans[-1][1] < 0.08: spans[-1][1] = e
        else: spans.append([s, e])
    result[f.stem] = {"file": censor(f, f.stem, spans, gain) if spans else f"{ep}/vo/{f.name}", "bleeps": spans, "start": round(float(loud[0] / FPS), 3), "end": round(float((loud[-1] + 1) / FPS), 3), "gain": gain, "mouth": "".join(keys)}
    print(f"{f.stem:12} {result[f.stem]['start']:.2f}-{result[f.stem]['end']:.2f}s  {result[f.stem]['mouth']}")
(root / "src/episodes" / ep / "voices.json").write_text(json.dumps(result, indent=1) + "\n")
