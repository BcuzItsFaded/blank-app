"""Final soundtrack: mixes a Short's index.html audio clips to a wav, so sound changes don't need a new picture render.
While someone is speaking, music and effects are held at least 13 dB under that line.  mix.py short1|short2 OUT.wav, then swap it into the mp4."""
import re, subprocess, sys, os, numpy as np, soundfile as sf
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), sys.argv[1]); SR = 48000; N = int(float(re.search(r'data-composition-id="main" data-start="0" data-duration="([\d.]+)"', open(R + "/index.html").read())[1])*SR); UNDER = 13
voice, rest, cache, lines = np.zeros((N, 2)), np.zeros((N, 2)), {}, []
def load(f, af="anull"): return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{R}/{f}", "-af", af, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]), np.float32).reshape(-1, 2).astype(float)
def smooth(x, sec): w = int(sec*SR); c = np.cumsum(np.r_[np.full(w, x[0]), x, np.full(w, x[-1])]); return ((c[2*w:] - c[:-2*w])/(2*w))[:len(x)]
for m in re.finditer(r"<audio [^>]*>", open(R + "/index.html").read()):
    g = lambda k: re.search(k + r'="([^"]*)"', m[0])[1]
    f = g("src"); vo = "/vo/" in f
    if f not in cache: cache[f] = load(f, "acompressor=threshold=-24dB:ratio=3:attack=4:release=120" if vo else "anull")
    a = int(float(g("data-start"))*SR); x = cache[f][:int(float(g("data-duration"))*SR)][:N-a]*float(g("data-volume"))
    (voice if vo else rest)[a:a+len(x)] += x
    if vo:
        e = np.sqrt(smooth(x[:, 0]**2, .03)); on = np.flatnonzero(e > .06*e.max()); lines.append((a+on[0], a+on[-1], np.sqrt((x[on, 0]**2).mean())))
env = np.sqrt(np.maximum(smooth((rest**2).mean(1), .05), 1e-12)); top = np.median([l[2] for l in lines])*10**(6/20); gain = np.minimum(1, top/env)   # between lines, big hits stay within 6 dB of the voice
for a, b, lv in lines: a0, b0 = max(0, a-int(.05*SR)), b; gain[a0:b0] = np.minimum(1, lv*10**(-UNDER/20)/env[a0:b0])
k = int(.06*SR); pad = np.pad(gain, k, mode="edge")
for s in (1 << np.arange(20)):   # running minimum over +-60 ms, so the dip is in place before each hit
    if s > k: break
    pad[:-s] = np.minimum(pad[:-s], pad[s:]); pad[s:] = np.minimum(pad[s:], pad[:-s])
gain = np.minimum(smooth(pad[k:k+N], .06), 1); out = voice + rest*gain[:, None]
print("peak", np.abs(out).max().round(3)); sf.write(sys.argv[2], out, SR, subtype="FLOAT")
q = []; w = SR//4; r = (rest*gain[:, None])
for a, b, lv in lines:
    for i in range(a, b-w, w):
        v = (voice[i:i+w]**2).mean()
        if v > .1*lv**2: q.append(10*np.log10(v/((r[i:i+w]**2).mean()+1e-12)))
q = np.array(q); print(f"voice over music+effects, quarter seconds: n={len(q)} median {np.median(q):.1f} dB, lowest {q.min():.1f} dB, voice quieter in {(q < 0).sum()}")
