"""Energy-based speech segments per VO line -> build/align.json (no network models needed).
Run: <venv python with soundfile+numpy> build/align.py"""
import soundfile as sf, numpy as np, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lines = open(os.path.join(ROOT, 'vo-lines.txt')).read().strip().split('\n')
out = []
for i, line in enumerate(lines, 1):
    a, sr = sf.read(os.path.join(ROOT, f'assets/vo/p{i}.wav'))
    if a.ndim > 1: a = a.mean(1)
    hop = int(sr * 0.01); n = len(a) // hop
    e = np.array([np.sqrt((a[k*hop:(k+1)*hop]**2).mean()) for k in range(n)])
    on = e > max(e.max() * 0.04, 1e-4)
    segs = []; s = None; last = 0
    for k, v in enumerate(on):
        if v:
            if s is None: s = k
            last = k
        elif s is not None and k - last > 12:
            segs.append((s/100, (last+1)/100)); s = None
    if s is not None: segs.append((s/100, (last+1)/100))
    out.append({'i': i, 'dur': round(len(a)/sr, 3), 'segs': segs, 'text': line})
    print(i, len(segs), round(len(a)/sr, 2))
json.dump(out, open(os.path.join(ROOT, 'build', 'align.json'), 'w'), indent=1)
