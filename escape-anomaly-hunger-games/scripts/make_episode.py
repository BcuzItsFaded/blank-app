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
PROG = {0: ["Dm", "Am", "Fmaj7", "Esus"], 1: ["Dm", "Am", "Em", "Esus"], 2: ["Fmaj7", "C", "Dm", "Esus"],
        3: ["Am", "Fmaj7", "Dm", "Esus"], 4: ["Dm", "Em", "Am", "Esus"]}
# layer gains per section: pad, bells, pulse, shimmer
MIX = {0: (0.8, 0.2, 0.5, 0.0), 1: (0.9, 0.15, 1.0, 0.1), 2: (0.8, 0.3, 0.8, 0.0), 3: (0.8, 0.25, 0.9, 0.5), 4: (0.9, 0.2, 1.0, 0.2)}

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
    bl = np.zeros(n); br = np.zeros(n); tm = 3.0; scale = [57, 60, 62, 64, 65, 67, 69]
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

def sfx_gun(sr=MR):
    n = int(1.6 * sr); t = np.arange(n) / sr
    x = rng.standard_normal(n) * np.exp(-t * 40) * 1.2 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 12)
    return echo(lp(x, 6000), 0.18, 0.4, 3)
def sfx_tom(sr=MR):
    n = int(0.7 * sr); t = np.arange(n) / sr; f = 95 * np.exp(-t * 5) + 55
    return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 6) * 1.2
def sfx_brass(chord, dur=2.2, sr=MR):
    n = int(dur * sr); t = np.arange(n) / sr; x = np.zeros(n)
    for m in chord: x += saw(hz(m + 12), t, 9)
    e = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.5) * 1.6)
    return lp(x * e, 2600) * 0.16
def sfx_clap(dur=3.4, sr=MR):
    n = int(dur * sr); out = np.zeros(n); t = np.arange(n) / sr
    env = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 1.0)
    for _ in range(int(dur * 26)):
        i = int(rng.uniform(0, n - 1200)); k = int(rng.uniform(300, 900))
        out[i:i + k] += rng.standard_normal(k) * np.exp(-np.arange(k) / (k * 0.22)) * rng.uniform(0.3, 1.0)
    return signal.sosfilt(signal.butter(2, [1200, 5500], "bp", fs=sr, output="sos"), out) * env * 1.6
def sfx_boom(sr=MR):
    n = int(3.0 * sr); t = np.arange(n) / sr
    x = lp(rng.standard_normal(n), 900) * np.exp(-t * 2.6) * 1.4 + np.sin(2 * np.pi * 42 * t) * np.exp(-t * 2.2) * 1.5
    return echo(x, 0.3, 0.3, 3)
def sfx_growl(dur=2.4, sr=MR):
    n = int(dur * sr); t = np.arange(n) / sr; x = lp(rng.standard_normal(n), 420) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t) ** 2)
    return (x + 0.5 * np.sin(2 * np.pi * 64 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t))) * np.minimum(1, np.minimum(t / 0.4, (dur - t) / 0.8))
def sfx_thunk(sr=MR):
    n = int(0.6 * sr); t = np.arange(n) / sr
    return np.sin(2 * np.pi * 150 * np.exp(-t * 6) * t * 6 + 2 * np.pi * 60 * t) * np.exp(-t * 11) * 1.1 + lp(rng.standard_normal(n), 3000) * np.exp(-t * 60) * 0.7
def sfx_zing(sr=MR):
    n = int(0.9 * sr); t = np.arange(n) / sr; f = 2200 - 900 * t
    return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 4) * 0.45 * (0.7 + 0.3 * np.sin(2 * np.pi * 40 * t))
def crackle(dur, sr=MR):
    n = int(dur * sr); out = lp(rng.standard_normal(n), 1200) * 0.18
    for _ in range(int(dur * 38)):
        i = int(rng.uniform(0, n - 300)); out[i:i + 200] += rng.standard_normal(200) * np.exp(-np.arange(200) / 30) * rng.uniform(0.3, 1.2)
    return out * np.minimum(1, np.minimum(np.arange(n) / (0.5 * sr), (n - np.arange(n)) / (1.2 * sr)))
def wind(n):
    t = np.arange(n) / MR; x = rng.standard_normal(n)
    return signal.sosfilt(signal.butter(2, [300, 1200], "bp", fs=MR, output="sos"), x) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.05 * t) ** 2)
def birds(n):
    t = np.arange(n) / MR; out = np.zeros(n)
    for k in range(34):
        a = rng.uniform(0, n / MR - 1); i = int(a * MR); m = int(0.22 * MR); tk = np.arange(m) / MR
        out[i:i + m] += np.sin(2 * np.pi * np.cumsum(rng.uniform(2400, 3800) + 900 * np.sin(2 * np.pi * rng.uniform(8, 16) * tk)) / MR) * np.sin(np.pi * tk / 0.22) ** 2 * 0.5
    return out
def ambience(T, sec_t, secs):
    n = int(T * MR); t = np.arange(n) / MR; L = np.zeros(n); R = np.zeros(n)
    def win(a, b, fi=1.5, fo=2.0): return np.clip(np.minimum((t - a) / fi, (b - t) / fo), 0, 1)
    wd = wind(n); bd = birds(n)
    def S(i, j=None): return secs[i]["lines"][j]["start"] if j is not None else secs[i]["start"]
    g_w = 0.7 * win(S(1), S(2)) + 0.4 * win(S(4, 0), S(4, 3)) + 0.5 * win(S(4, 4), S(4, 7) + 4)
    L += wd * g_w * 0.06; R += np.roll(wd, 900) * g_w * 0.06
    g_b = 0.8 * win(S(3, 0) - 0.3, S(3, 1) + 1.5)
    L += bd * g_b * 0.05; R += np.roll(bd, 1300) * g_b * 0.05
    return L, R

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
            if li: t += ln.get("g", sc["gap"]) if not isinstance(ln, str) else sc["gap"]
            t += pre
            c = trim(younger(tts(k, ln.get("say", text) if not isinstance(ln, str) else text, sc["voice"], speed))); d = len(c) / SR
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
    def LS(si, li): return sections[si]["lines"][li]["start"]
    CH = CHORDS
    # reaping: slow war drums, a gunshot at the runner, thump on the title beat
    for b0 in np.arange(LS(1, 0), LS(1, 5), 1.7): place(mL, mR, sfx_tom(), b0, 0.5)
    place(mL, mR, sfx_gun(), LS(1, 3) + 2.0, 0.55)
    place(mL, mR, sfx_thump(), LS(1, 4), 0.5)
    place(mL, mR, noise_swell(2.0, 200, 2600) * np.hanning(int(2.0 * MR)) ** 2, LS(1, 0) - 1.6, 0.25)
    # parade: brass fanfare, crash, applause, balcony sting
    place(mL, mR, sfx_brass(CH["Dm"] + [62]), LS(2, 0) - 0.1, 0.7); place(mL, mR, sfx_brass(CH["Am"]), LS(2, 0) + 1.2, 0.6)
    place(mL, mR, sfx_boom(), LS(2, 1) + 0.9, 0.5)
    place(mL, mR, sfx_clap(), LS(2, 3) - 0.1, 0.5)
    place(mL, mR, sfx_thump(), LS(2, 5), 0.5); place(mL, mR, sfx_thump(), LS(2, 8), 0.45)
    # arena: bright chime paradise → poison sting, explosion, mutt growls
    place(mL, mR, sfx_zing(), LS(3, 1), 0.5)
    place(mL, mR, sfx_boom(), LS(3, 3) + 1.1, 0.6)
    place(mL, mR, sfx_growl(), LS(3, 5), 0.55); place(mL, mR, sfx_growl(), LS(3, 6) - 0.2, 0.5)
    # aftermath: axe throw, force-field zing, rebound, fire
    place(mL, mR, sfx_zing(), LS(4, 0) + 3.1, 0.5)
    place(mL, mR, sfx_thunk(), LS(4, 2) + 1.75, 0.8); place(mL, mR, sfx_zing(), LS(4, 2) + 0.9, 0.4)
    place(mL, mR, sfx_boom(), LS(4, 3) + 1.2, 0.4)
    place(mL, mR, crackle(sections[4]["lines"][5]["end"] - LS(4, 5) + 1.0), LS(4, 5), 0.55)
    place(mL, mR, sfx_thump(), LS(4, 6), 0.5); place(mL, mR, sfx_thump(), LS(4, 7), 0.55)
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
