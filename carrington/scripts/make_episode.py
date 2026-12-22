#!/usr/bin/env python3
"""Voice (Kokoro), original dark score + SFX, mix and animation timing for the episode.

  python3 scripts/make_episode.py              # needs ../.kokoro models
Writes: public/audio/voice.wav (dry voice), public/audio/mix.wav (voice+score+sfx, -14 LUFS),
        src/timing.json (sections/lines/word times, mouth level per frame, duration).
"""
import json, os, re
import numpy as np
from scipy import signal
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOKORO_DIR = os.environ.get("KOKORO_DIR", os.path.join(os.path.dirname(ROOT), ".kokoro"))
SR, FPS = 48000, 30
rng = np.random.default_rng(7)

# ------------------------------------------------------------------ voice
def tts(k, text, voice, speed):
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    return signal.resample_poly(np.asarray(a, dtype=np.float64), SR, sr)

PITCH = float(os.environ.get("PITCH", "1.10"))   # >1 = younger voice (pitch + formants up, tempo unchanged)
def younger(x):
    import subprocess, tempfile
    if abs(PITCH - 1) < 1e-3: return x
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
        sf.write(a, x, SR, subtype="FLOAT")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a, "-af", f"rubberband=pitch={PITCH}:formant=shifted:pitchq=quality", b], check=True)
        y, _ = sf.read(b); return y

def trim(x, thr=0.012, pad=0.04):
    idx = np.where(np.abs(x) > thr * np.max(np.abs(x)))[0]
    return x[max(0, idx[0] - int(pad * SR)): idx[-1] + int(pad * SR)]

def sos(kind, f, x, o=2): return signal.sosfilt(signal.butter(o, f, kind, fs=SR, output="sos"), x)
def smooth(x, tc): a = np.exp(-1 / (SR * tc)); return signal.lfilter([1 - a], [1, -a], x)

def polish(x):
    x = sos("hp", 80, x); x = x + 0.25 * sos("bp", [2200, 5200], x)
    env = np.sqrt(smooth(x ** 2, 0.01) + 1e-12)
    g = np.minimum(0, (-24 - 20 * np.log10(env)) * (1 - 1 / 3.0))
    x = x * 10 ** (smooth(g, 0.08) / 20)
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    for _ in range(3):
        x = x * 10 ** ((-16 - m.integrated_loudness(x)) / 20); x = np.tanh(x / 0.8) * 0.8
    return x

# ---- word timing: syllable weights + punctuation pauses snapped to real silences in the audio
def syl(w):
    s = len(re.findall(r"[aeiouyAEIOUY]+", re.sub(r"[^A-Za-z]", "", w)))
    return max(1, s) + (1 if re.search(r"\d", w) else 0) * 3
def align(words, seg, t0):
    n = len(words); wt = np.array([syl(w) for w in words], float)
    ends = [i for i, w in enumerate(words[:-1]) if re.search(r"[,;:—–.?!…]$", w)]
    cw = np.concatenate([[0], np.cumsum(wt)]); tot = len(seg) / SR
    # internal silences (>=110 ms) in the dry line audio
    h = SR // 100; e = np.sqrt(np.mean(seg[: len(seg) // h * h].reshape(-1, h) ** 2, axis=1)); q = e < 0.06 * e.max()
    pauses, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) >= 11 and i > 20 and j < len(q) - 20: pauses.append((i + j) / 200)
            i = j
        else: i += 1
    b = [0.0]; used = set()
    for k in ends:
        exp = tot * cw[k + 1] / cw[-1]
        cand = [(abs(p - exp), p) for p in pauses if p not in used and abs(p - exp) < 0.7]
        if cand: _, p = min(cand); used.add(p); b.append(p)
        else: b.append(exp)
    b.append(tot); b = sorted(b)
    bounds = [0] + [k + 1 for k in ends] + [n]
    out = [None] * n
    for s_ in range(len(bounds) - 1):
        a_, z_ = bounds[s_], bounds[s_ + 1]; ta, tz = b[s_], b[s_ + 1]
        w2 = wt[a_:z_]; ed = ta + (tz - ta) * np.concatenate([[0], np.cumsum(w2) / w2.sum()])
        for i in range(a_, z_): out[i] = {"w": words[i], "s": round(float(t0 + ed[i - a_]), 3), "e": round(float(t0 + ed[i - a_ + 1]), 3)}
    return out

# ------------------------------------------------------------------ score + sfx
MR = 24000
def tt(n): return np.arange(n) / MR
def env_adsr(n, a, d, s, r, sr=MR):
    e = np.ones(n); na = min(n, int(a * sr)); nd = min(n - na, int(d * sr)); nr = min(n, int(r * sr))
    e[:na] = np.linspace(0, 1, na); e[na:na + nd] = np.linspace(1, s, nd); e[na + nd:] = s
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def saw(f, t, nh=7): return sum(np.sin(2 * np.pi * f * (1 + 0.0006 * (h % 3 - 1)) * h * t) / h for h in range(1, nh + 1))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, sr=MR, o=2): return signal.sosfilt(signal.butter(o, f, "lp", fs=sr, output="sos"), x)
def echo(x, d=0.42, fb=0.38, n=4, sr=MR):
    y = x.copy()
    for i in range(1, n + 1):
        k = int(d * sr * i); y[k:] += x[:len(x) - k] * (fb ** i)
    return y

CHORDS = {  # root + tones (midi): dark, cinematic
    "Am": [45, 57, 60, 64], "Fmaj7": [41, 57, 60, 64], "Dm": [38, 57, 62, 65], "Esus": [40, 59, 64, 67],
    "C": [36, 55, 60, 64], "G": [43, 55, 59, 62], "Em": [40, 55, 59, 64], "F": [41, 53, 57, 60],
}
PROG = {0: ["Am", "Fmaj7", "Dm", "Esus"], 1: ["Am", "Dm", "Fmaj7", "Esus"], 2: ["Dm", "Am", "Em", "Esus"],
        3: ["Am", "Em", "Dm", "Esus"], 4: ["Dm", "Am", "Dm", "Esus"], 5: ["Fmaj7", "C", "Dm", "Am"], 6: ["Dm", "Am", "Fmaj7", "Esus"]}
# layer gains per section: pad, bells, pulse, shimmer
MIX = {0: (0.9, 0.2, 0.5, 0.0), 1: (0.8, 0.25, 0.7, 0.1), 2: (0.9, 0.1, 1.0, 0.4), 3: (0.7, 0.2, 0.5, 0.6),
       4: (0.7, 0.3, 0.6, 0.1), 5: (0.7, 0.2, 0.5, 0.1), 6: (0.9, 0.2, 0.8, 0.0)}

PROG = {i: PROG[i % 7] for i in range(24)}
MIX = {i: MIX[i % 7] for i in range(24)}

def score(T, sec_t):
    n = int(T * MR); t = tt(n); L = np.zeros(n); R = np.zeros(n)
    def sec_at(x):
        k = 0
        for i, s in enumerate(sec_t):
            if x >= s: k = i
        return k
    # pad (chords change every 10 s, 3 s crossfades)
    step = 10.0; nseg = int(np.ceil(T / step)) + 1
    pad_l = np.zeros(n); pad_r = np.zeros(n)
    for i in range(nseg):
        t0 = i * step - 1.5; s = max(0, int(t0 * MR)); e = min(n, int((t0 + step + 3) * MR))
        if e <= s: continue
        sc = sec_at(max(0.0, i * step)); ch = CHORDS[PROG[sc][i % 4]]
        tl = t[s:e]; env = env_adsr(e - s, 3, 0.1, 1, 3)
        for j, m in enumerate(ch):
            lfo = 0.75 + 0.25 * np.sin(2 * np.pi * (0.07 + 0.02 * j) * tl + j)
            pad_l[s:e] += saw(hz(m) * 0.997, tl) * env * lfo * (0.5 if j == 0 else 0.3)
            pad_r[s:e] += saw(hz(m) * 1.003, tl + 0.01) * env * lfo * (0.5 if j == 0 else 0.3)
    gpad = np.interp(t, [s for s in sec_t] + [T], [MIX[i][0] for i in range(len(sec_t))] + [MIX[len(sec_t) - 1][0]])
    L += lp(pad_l, 900) * gpad * 0.22; R += lp(pad_r, 900) * gpad * 0.22
    # sub heartbeat pulse
    gp = np.interp(t, [s for s in sec_t] + [T], [MIX[i][2] for i in range(len(sec_t))] + [MIX[len(sec_t) - 1][2]])
    beat = np.zeros(n); per = 1.7
    for b0 in np.arange(1.0, T, per):
        for off, amp in ((0, 1.0), (0.30, 0.65)):
            s = int((b0 + off) * MR); m = min(n - s, int(0.45 * MR))
            if m > 0: beat[s:s + m] += np.sin(2 * np.pi * 52 * tt(m)) * np.exp(-tt(m) * 9) * amp
    L += beat * gp * 0.5; R += beat * gp * 0.5
    # bells (A-minor pentatonic) with echo
    gb = np.interp(t, [s for s in sec_t] + [T], [MIX[i][1] for i in range(len(sec_t))] + [MIX[len(sec_t) - 1][1]])
    bl = np.zeros(n); br = np.zeros(n); tm = 3.0; scale = [57, 60, 62, 63, 65, 68, 69]
    while tm < T - 4:
        sc = sec_at(tm); dens = MIX[sc][1]
        m = scale[rng.integers(len(scale))]; s = int(tm * MR); k = min(n - s, int(3.5 * MR)); tk = tt(k)
        note = (np.sin(2 * np.pi * hz(m) * tk) + 0.35 * np.sin(2 * np.pi * hz(m) * 2.76 * tk)) * np.exp(-tk * 1.6)
        (bl if rng.random() < .5 else br)[s:s + k] += note * 0.5
        tm += rng.uniform(2.2, 4.5) / max(0.3, dens)
    L += echo(bl) * gb * 0.12; R += echo(br, 0.37) * gb * 0.12
    # eerie shimmer (section 3): slow dissonant glides + tremolo
    gs = np.interp(t, [s for s in sec_t] + [T], [MIX[i][3] for i in range(len(sec_t))] + [MIX[len(sec_t) - 1][3]])
    sh = sum(np.sin(2 * np.pi * (f + 6 * np.sin(2 * np.pi * 0.05 * t + f)) * t) for f in (1244, 1318, 1760, 932)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t))
    L += sh * gs * 0.012; R += sh[::-1] * 0 + np.roll(sh, 900) * gs * 0.012
    return L, R

def noise_swell(dur, f0, f1, sr=MR):
    n = int(dur * sr); x = rng.standard_normal(n); out = np.zeros(n); k = 24
    for i in range(k):
        a, b = i * n // k, (i + 1) * n // k; fc = f0 * (f1 / f0) ** (i / (k - 1))
        out[a:b] = signal.sosfilt(signal.butter(2, [fc * 0.7, min(fc * 1.4, sr * 0.45)], "bp", fs=sr, output="sos"), x[a:b])
    return out
def sfx_zap(sr=MR):
    n = int(0.9 * sr); t = np.arange(n) / sr; f = 2400 * np.exp(-t * 4.2) + 120
    return (np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 3.5) + 0.6 * rng.standard_normal(n) * np.exp(-t * 14)) * 0.9
def sfx_ring(sr=MR):
    out = np.zeros(int(2.4 * sr))
    for b in (0.0, 0.55, 1.4, 1.95):
        n = int(0.38 * sr); t = np.arange(n) / sr
        out[int(b * sr): int(b * sr) + n] += (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.35 * np.minimum(1, t * 80) * np.minimum(1, (0.38 - t) * 80)
    return out
def sfx_thump(sr=MR):
    n = int(0.5 * sr); t = np.arange(n) / sr; return np.sin(2 * np.pi * 48 * t) * np.exp(-t * 7) * 1.2

def river(n):
    x = rng.standard_normal(n); lo = lp(x, 500, o=2) * 0.8 + lp(x, 140) * 0.8
    m = 0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * np.arange(n) / MR) + 0.15 * np.sin(2 * np.pi * 0.37 * np.arange(n) / MR)
    return lo * m
def crickets(n):
    t = np.arange(n) / MR; out = np.zeros(n)
    for f0, r, ph in ((4300, 3.1, 0.0), (4700, 2.6, 1.3), (5100, 3.7, 2.1)):
        gate = (np.sin(2 * np.pi * r * t + ph) > 0.2) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t + ph))
        out += np.sin(2 * np.pi * f0 * t) * lp(gate.astype(float), 40, o=1)
    return out
def elec_hum(n):
    t = np.arange(n) / MR; lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)
    return (np.sin(2 * np.pi * 118 * t) + 0.6 * np.sin(2 * np.pi * 237 * t + 1) + 0.35 * np.sin(2 * np.pi * (1180 + 40 * np.sin(2 * np.pi * 0.3 * t)) * t)) * lfo
def tape_static(dur):
    n = int(dur * MR); x = rng.standard_normal(n); hiss = signal.sosfilt(signal.butter(2, [2500, 9000], "bp", fs=MR, output="sos"), x) * 0.5
    clicks = np.zeros(n)
    for _ in range(int(dur * 3)):
        i = int(rng.uniform(0, n - 400)); clicks[i:i + 300] += rng.standard_normal(300) * np.exp(-np.arange(300) / 40) * 1.2
    wow = 0.8 + 0.2 * np.sin(2 * np.pi * 1.7 * np.arange(n) / MR)
    return (hiss * wow + clicks) * np.minimum(1, np.minimum(np.arange(n) / (0.2 * MR), (n - np.arange(n)) / (0.3 * MR)))
def waves(n):
    t = np.arange(n) / MR; x = rng.standard_normal(n)
    body = lp(x, 700) * 0.9 + signal.sosfilt(signal.butter(2, [900, 4000], "bp", fs=MR, output="sos"), x) * 0.25
    sw = np.zeros(n)
    for k, per in enumerate((7.3, 9.1, 11.7)):
        ph = (t / per + k * 0.31) % 1
        sw += np.clip(np.sin(np.pi * ph) ** 3, 0, 1) * (0.5 + 0.5 * np.exp(-((ph - 0.42) ** 2) / 0.004))
    return body * (0.15 + sw * 0.5)
def gull(sr=MR):
    n = int(0.55 * sr); tt_ = np.arange(n) / sr; f = 2100 + 900 * np.sin(np.pi * tt_ / 0.55) - 600 * tt_
    return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * tt_ / 0.55) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt_))
def engine(dur, sr=MR):
    n = int(dur * sr); t = np.arange(n) / sr; f = 28 + 2 * np.sin(2 * np.pi * 0.8 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / sr) + 0.6 * np.sin(4 * np.pi * np.cumsum(f) / sr) + 0.3 * np.sin(6 * np.pi * np.cumsum(f) / sr)
    return lp(x * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t) ** 2), 160) * np.minimum(1, np.minimum(t / 0.5, (dur - t) / 1.0))
def phone(sr=MR):
    n = int(2.2 * sr); t = np.arange(n) / sr; g = ((t % 1.1) < 0.4) * (np.sin(2 * np.pi * 30 * t) > 0)
    return (np.sin(2 * np.pi * 1400 * t) + 0.5 * np.sin(2 * np.pi * 1850 * t)) * g * 0.5
def wind(n):
    t = np.arange(n) / MR; x = rng.standard_normal(n)
    return signal.sosfilt(signal.butter(2, [300, 1200], "bp", fs=MR, output="sos"), x) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.05 * t) ** 2)
def ambience(T, sec_t, secs):
    # documentary bed: low water/wind rumble under the story, a tension drone in the collapse sections
    n = int(T * MR); t = np.arange(n) / MR; L = np.zeros(n); R = np.zeros(n)
    def win(a, b, fi=1.5, fo=2.0): return np.clip(np.minimum((t - a) / fi, (b - t) / fo), 0, 1)
    def S(i, j=None): return secs[i]["lines"][j]["start"] if j is not None else secs[i]["start"]
    wd = wind(n)
    g_w = 0.3 * win(0, T) + 0.3 * win(S(2), S(4)) 
    L += wd * g_w * 0.08; R += np.roll(wd, 900) * g_w * 0.08
    drone = np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.5 * t + 0.7)
    g_d = 0.5 * win(0, S(1), 0.3) + 0.45 * win(S(2), S(4), 3.0, 2.5) + 0.6 * win(S(6), S(7, 3), 12.0, 1.0)
    L += lp(drone, 300) * g_d * 0.05; R += np.roll(lp(drone, 300), 441) * g_d * 0.05
    return L, R

def crackle(dur, rate=28):
    n = int(dur * MR); out = np.zeros(n)
    for _ in range(int(dur * rate)):
        i = int(rng.uniform(0, n - 500)); L_ = int(rng.uniform(60, 420)); out[i:i + L_] += rng.standard_normal(L_) * np.exp(-np.arange(L_) / (L_ / 4)) * rng.uniform(0.3, 1)
    return signal.sosfilt(signal.butter(2, [1500, 8000], "bp", fs=MR, output="sos"), out) * np.minimum(1, np.minimum(np.arange(n) / (0.1 * MR), (n - np.arange(n)) / (0.3 * MR)))
def click(f=2200, d=0.03):
    n = int(d * MR); t = np.arange(n) / MR; return (np.sin(2 * np.pi * f * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t * 160)
def clicks(dur):
    n = int(dur * MR); out = np.zeros(n); t = 0.0
    while t < dur - 0.2:
        c = click(1400, 0.035); i = int(t * MR); out[i:i + len(c)] += c; t += float(rng.choice([0.09, 0.09, 0.2, 0.34]))
    return out
def buzz(dur):
    n = int(dur * MR); t = np.arange(n) / MR
    x = np.sign(np.sin(2 * np.pi * 120 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return lp(x, 2000) * np.minimum(1, np.minimum(t / 0.3, (dur - t) / 0.5))
def impact():
    n = int(2.6 * MR); t = np.arange(n) / MR
    return (np.sin(2 * np.pi * (38 + 30 * np.exp(-t * 8)) * t) * np.exp(-t * 1.6) + 0.4 * lp(rng.standard_normal(n), 400) * np.exp(-t * 5)) * 1.3

def place(L, R, x, at, g=1.0, pan=0.0):
    s = int(at * MR); m = min(len(L) - s, len(x))
    if m > 0: L[s:s + m] += x[:m] * g * (1 - max(0, pan)); R[s:s + m] += x[:m] * g * (1 + min(0, pan))

# ------------------------------------------------------------------ main
def main():
    from kokoro_onnx import Kokoro
    sc = json.load(open(os.path.join(ROOT, "src", "script.json")))
    k = Kokoro(os.path.join(KOKORO_DIR, "kokoro-v1.0.onnx"), os.path.join(KOKORO_DIR, "voices-v1.0.bin"))
    speed = float(os.environ.get("SPEED", sc.get("speed", 1.0)))
    t = sc["lead"]; clips = []; sections = []
    for si, s in enumerate(sc["sections"]):
        if si: t += sc["secgap"]
        sec = {"title": s["title"], "clock": s["clock"] or "%d:%02d" % (int(t // 60), int(t) % 60), "start": round(t, 3), "lines": []}
        for li, ln in enumerate(s["lines"]):
            text, pre = (ln, 0) if isinstance(ln, str) else (ln["t"], ln.get("pre", 0))
            if li: t += sc["gap"]
            t += pre
            c = trim(younger(tts(k, text, sc["voice"], speed))); d = len(c) / SR
            words = align(text.split(), c, t)
            sec["lines"].append({"text": text, "start": round(t, 3), "end": round(t + d, 3), "words": words})
            clips.append((t, c)); t += d
        sec["end"] = round(t, 3); sections.append(sec)
    T = t + sc["tail"]
    x = np.zeros(int(T * SR))
    for at, c in clips: x[int(at * SR): int(at * SR) + len(c)] += c
    x = polish(x)
    A = os.path.join(ROOT, "public", "audio"); os.makedirs(A, exist_ok=True)
    sf.write(os.path.join(A, "voice.wav"), x, SR, subtype="PCM_16")

    # music + sfx
    sec_t = [s["start"] - 0.5 for s in sections]
    mL, mR = score(T, sec_t)
    aL, aR = ambience(T, sec_t, sections)
    mL += aL; mR += aR
    def word_t(si, li, word):
        for w in sections[si]["lines"][li]["words"]:
            if word in w["w"].lower(): return w["s"]
        return sections[si]["lines"][li]["start"]
    for st in sec_t[1:]:                                   # section-change whoosh
        sw = noise_swell(1.6, 300, 4000) * np.hanning(int(1.6 * MR)) ** 1.5; place(mL, mR, sw, st - 0.3, 0.22)
    # hits on key moments (sound design per sequence)
    def LS(i, j): return sections[i]["lines"][j]["start"]
    place(mL, mR, crackle(5.0), 0.1, 0.35); place(mL, mR, sfx_thump(), 0.2, 0.8); place(mL, mR, crackle(4.0), LS(0, 1), 0.28)
    place(mL, mR, impact(), LS(0, 4) - 0.1, 0.45)
    for si in range(1, len(sections)): place(mL, mR, sfx_thump(), sections[si]["start"] + 0.05, 0.35)
    tk = sections[1]["start"]
    while tk < sections[2]["start"] - 0.5: place(mL, mR, click(2600, 0.02), tk, 0.12); tk += 0.5
    place(mL, mR, engine(5.0), LS(2, 0), 0.22); place(mL, mR, noise_swell(3.0, 100, 1500) * np.hanning(int(3.0 * MR)) ** 2, LS(2, 0) - 0.5, 0.25)
    place(mL, mR, engine(4.0), LS(2, 1), 0.18)
    place(mL, mR, clicks(6.0), LS(4, 0), 0.14); place(mL, mR, buzz(5.0), LS(4, 1), 0.035)
    place(mL, mR, crackle(7.0, 40), LS(4, 2), 0.3); place(mL, mR, sfx_zap(), LS(4, 2) + 1.2, 0.15)
    place(mL, mR, clicks(5.0), LS(4, 5), 0.16); place(mL, mR, clicks(6.0), LS(5, 0), 0.1); place(mL, mR, buzz(6.0), LS(5, 1), 0.025)
    place(mL, mR, noise_swell(4.0, 200, 3000) * np.linspace(0, 1, int(4.0 * MR)) ** 2, LS(7, 3) - 4.0, 0.2)
    place(mL, mR, impact(), LS(7, 3), 0.55)
    # upsample, duck under the voice, stereo mix
    mL = signal.resample_poly(mL, 2, 1)[: len(x)]; mR = signal.resample_poly(mR, 2, 1)[: len(x)]
    if len(mL) < len(x): mL = np.pad(mL, (0, len(x) - len(mL))); mR = np.pad(mR, (0, len(x) - len(mR)))
    ve = smooth(np.abs(x), 0.25); ve = np.clip(ve / (np.percentile(ve, 95) + 1e-9), 0, 1)
    duck = 1 - 0.62 * np.clip(ve * 1.4, 0, 1)
    fade = np.minimum(1, np.minimum(np.arange(len(x)) / (SR * 2), (len(x) - np.arange(len(x))) / (SR * 3)))
    music_gain = 1.0
    outL = x + mL * duck * fade * music_gain; outR = x + mR * duck * fade * music_gain
    import pyloudnorm as pyln
    st_ = np.stack([outL, outR], 1); m = pyln.Meter(SR)
    for _ in range(3):
        st_ = st_ * 10 ** ((-14 - m.integrated_loudness(st_)) / 20); st_ = np.tanh(st_ / 0.9) * 0.9
    sf.write(os.path.join(A, "mix.wav"), st_ * min(1.0, 0.84 / np.max(np.abs(st_))), SR, subtype="PCM_16")

    # mouth level (dry voice only), 30 fps
    h = SR // FPS; n = len(x) // h
    sp = sos("bp", [120, 3800], x); rms = np.sqrt(np.mean(sp[: n * h].reshape(n, h) ** 2, axis=1))
    lv = np.clip(rms / (np.percentile(rms[rms > 1e-4], 90) + 1e-9), 0, 1.2)
    json.dump({"duration": round(T, 3), "fps": FPS, "voice": sc["voice"], "sections": sections, "level": [round(float(v), 3) for v in lv]},
              open(os.path.join(ROOT, "src", "timing.json"), "w"))
    print(f"episode {T:.1f}s ({T/60:.2f} min) · voice ends {sections[-1]['end']:.1f}s · sections", [s['start'] for s in sections])

if __name__ == "__main__": main()
