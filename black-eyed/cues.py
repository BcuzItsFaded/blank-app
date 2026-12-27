"""Snap caption phrase changes to the real pauses in each recorded line -> cuts.js"""
import re, json, numpy as np, soundfile as sf
src = open('story.js').read(); out = {}
for i, d, txt in re.findall(r"\['(\w+)', [\d.]+, ([\d.]+), '\w', '([^']*)'\]", src):
    ps = txt.split('|')
    if len(ps) < 2: continue
    a, sr = sf.read(f'voices/{i}.wav'); d = len(a)/sr; h = int(sr*.02); e = np.array([np.sqrt((a[k:k+h]**2).mean()) for k in range(0, len(a)-h, h)]); q = e < e.max()*.045
    gaps = []; k = 0
    while k < len(q):
        if q[k]:
            j = k
            while j < len(q) and q[j]: j += 1
            if j - k >= 4 and k > 5 and j < len(q) - 5: gaps.append(((j)*.02 - .04, (j-k)*.02))
            k = j
        k += 1
    n = sum(len(p) + 4 for p in ps); acc = 0; cuts = []
    for p in ps[:-1]:
        acc += len(p) + 4; est = d*acc/n; near = [g for g in gaps if abs(g[0] - est) < .75 and g[0] > (cuts[-1] if cuts else 0) + .3]
        cuts.append(round(max(near, key=lambda g: g[1] - .35*abs(g[0] - est))[0] if near else est, 2))
    out[i] = cuts
open('cuts.js', 'w').write('// written by cues.py: where each caption phrase starts inside its line (seconds)\nconst CUTS = ' + json.dumps(out) + ';\n'); print(out)
