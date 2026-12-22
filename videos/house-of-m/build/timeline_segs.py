"""Adds per-line speech segments (energy based) to timeline.json so captions follow the voice."""
import os, json, numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(f"{R}/build/timeline.json"))
for sc in T:
    for j, l in enumerate(sc["lines"]):
        a, sr = sf.read(f"{R}/assets/vo/s{sc['i']:02d}-{j:02d}.wav")
        hop = sr // 100; n = len(a) // hop
        e = np.sqrt((a[:n*hop].reshape(n, hop) ** 2).mean(1)); on = np.where(e > max(e.max() * .04, 1e-4))[0]
        segs = [[on[0], on[0]]]
        for k in on[1:]:
            if k - segs[-1][1] > 12: segs.append([k, k])
            segs[-1][1] = k
        l["segs"] = [[round(float(x) / 100, 2), round(float(y + 1) / 100, 2)] for x, y in segs]
json.dump(T, open(f"{R}/build/timeline.json", "w"), indent=1)
