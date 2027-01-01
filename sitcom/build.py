#!/usr/bin/env python3
"""Episode script -> voices, sound effects, mixed soundtrack and build/timeline.json."""
import asyncio, hashlib, json, os, subprocess, wave
from pathlib import Path
import numpy as np
import edge_tts
from edge_tts.network import SSL_CTX

ROOT = Path(__file__).parent
OUT = ROOT / "build"; (OUT / "voice").mkdir(parents=True, exist_ok=True)
if os.environ.get("SSL_CERT_FILE"):           # honour a custom CA (e.g. a corporate proxy)
    SSL_CTX.load_verify_locations(os.environ["SSL_CERT_FILE"])

SR = 24000
VOICES = {  # one fixed voice per character
    "lou":     dict(voice="en-US-GuyNeural",         pitch="-4Hz",  rate="+6%"),
    "bea":     dict(voice="en-US-AriaNeural",        pitch="-8Hz",  rate="-4%"),
    "pudding": dict(voice="en-GB-RyanNeural",        pitch="+18Hz", rate="+0%"),
    "dot":     dict(voice="en-US-EmmaNeural",        pitch="+14Hz", rate="+8%"),
}

async def _tts(text, cfg, path):
    c = edge_tts.Communicate(text, boundary="WordBoundary", **cfg)
    audio, words = bytearray(), []
    async for ch in c.stream():
        if ch["type"] == "audio": audio += ch["data"]
        else: words.append([ch["offset"] / 1e7, ch["duration"] / 1e7, ch["text"]])
    path.with_suffix(".mp3").write_bytes(audio)
    path.with_suffix(".json").write_text(json.dumps(words))

def tts(who, text, **over):
    cfg = {**VOICES[who], **over}
    key = hashlib.sha1(json.dumps([text, cfg], sort_keys=True).encode()).hexdigest()[:12]
    p = OUT / "voice" / f"{who}-{key}"
    if not p.with_suffix(".json").exists():
        asyncio.run(_tts(text, cfg, p))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p.with_suffix(".mp3")), "-f", "f32le",
                          "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy()
    words = json.loads(p.with_suffix(".json").read_text())
    loud = np.nonzero(np.abs(a) > 0.012)[0]          # trim silence so comic timing is exact
    s, e = max(0, loud[0] - 400), min(len(a), loud[-1] + 1800)
    a = a[s:e]
    words = [[max(0, w[0] - s / SR), w[1], w[2]] for w in words]
    return a / max(0.01, np.abs(a).max()) * 0.75, words

# ---------------------------------------------------------------- sound effects (all synthesized)
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(SR * d)) / SR
def tone(f, d, decay=4.0, vol=0.3):
    t = tt(d); return vol * np.sin(2 * np.pi * f * t) * np.exp(-decay * t) * np.minimum(1, t * 200)
def sweep(f0, f1, d, vol=0.3):
    t = tt(d); f = f0 + (f1 - f0) * t / d
    return vol * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.5
def noise(d, decay, vol, smooth=1):
    n = rng.uniform(-1, 1, int(SR * d))
    if smooth > 1: n = np.convolve(n, np.ones(smooth) / smooth, "same") * smooth ** 0.5
    return vol * n * np.exp(-decay * tt(d))
def seq(*parts):  # (start, samples)
    out = np.zeros(max(int(s * SR) + len(a) for s, a in parts))
    for s, a in parts: out[int(s * SR):int(s * SR) + len(a)] += a
    return out
def pluck(f, d=0.5, vol=0.22):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(int(SR * d))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = 0.498 * (buf[i % n] + buf[(i + 1) % n])
    return vol * out

SFX = {
    "bell":   lambda: seq((0, tone(1568, 1.1, 4)), (0.16, tone(1244, 1.2, 3.5))),
    "snip":   lambda: seq((0, noise(.05, 70, .7)), (.09, noise(.08, 55, .9)), (.09, tone(3100, .15, 30, .25))),
    "choo":   lambda: seq((0, noise(.5, 7, .75, 5)), (0, sweep(700, 180, .3, .25))),
    "pop":    lambda: sweep(250, 1100, .12, .45),
    "boing":  lambda: seq((0, sweep(150, 520, .18, .35)), (.18, sweep(520, 260, .16, .3)), (.34, sweep(260, 430, .18, .22))),
    "thud":   lambda: seq((0, tone(70, .35, 12, .8)), (0, noise(.08, 50, .3, 8))),
    "step":   lambda: noise(.06, 70, .22, 10),
    "sad":    lambda: seq((0, tone(311, .45, 2, .2)), (.42, tone(293, .45, 2, .2)), (.84, tone(277, .45, 2, .2)),
                          (1.26, sweep(262, 235, 1.1, .22))),
    "cricket":lambda: seq(*[(k * .55 + j * .045, tone(4300, .035, 20, .09)) for k in range(3) for j in range(4)]),
    "whistle":lambda: sweep(1500, 500, 2.2, .10),
    "sting":  lambda: seq((0, pluck(392)), (.14, pluck(523)), (.28, pluck(659)), (.42, pluck(784, .9))),
    "theme":  lambda: seq(*[(i * .19, pluck(f)) for i, f in enumerate([392, 494, 587, 494, 659, 587, 494, 587])],
                          (1.52, pluck(392, 1.2)), (1.52, pluck(494, 1.2)), (1.52, pluck(784, 1.2)),
                          *[(i * .38, pluck(f, .4, .3)) for i, f in enumerate([98, 147, 131, 147, 98])]),
}

# ---------------------------------------------------------------- timeline
T = 0.0
SHOTS, AUDIO, CAPS = [], [], []

def shot(set_, cam, **actors):
    """Start a new shot. actors: name=dict(initial properties)."""
    if SHOTS: SHOTS[-1]["end"] = round(T, 3)
    SHOTS.append(dict(start=round(T, 3), set=set_, cam=[[0, cam, 0]], actors=actors, keys=[], mouth={}))

def at(who, dt=0.0, dur=0.18, **props):
    """Change properties of a character (or prop) dt seconds from now, easing over dur."""
    for k, v in props.items(): SHOTS[-1]["keys"].append([who, k, round(T + dt, 3), v, dur])
def cam(x, y, z, dt=0.0, dur=0.0): SHOTS[-1]["cam"].append([round(T + dt, 3), [x, y, z], dur])
def wait(d):
    global T; T += d
def sfx(name, dt=0.0, vol=1.0): AUDIO.append((T + dt, SFX[name]() * vol))

NAMES = dict(lou="LOU", bea="BEA", pudding="MR. PUDDING", dot="DOT")
def say(who, text, after=0.25, cap=None, mouth=None, advance=True, **voice):
    """Speak a line: adds audio, per-frame mouth shapes and a caption."""
    global T
    a, words = tts(who, text, **voice)
    d = len(a) / SR
    AUDIO.append((T, a))
    SHOTS[-1]["mouth"].setdefault(who, []).extend(visemes(a, words, T, mouth))
    CAPS.append([round(T, 3), round(T + d + min(after, .5), 3), who, NAMES[who], cap or text])
    if advance: T += d + after
    return d

def letters_to_visemes(word):
    w, out, i = word.lower(), [], 0
    while i < len(w):
        c, pair = w[i], w[i:i + 2]
        if pair in ("oo", "ou", "ow"): out.append("U" if pair == "oo" else "O"); i += 2; continue
        if pair in ("ee", "ea"): out.append("E"); i += 2; continue
        if pair == "th": out.append("L"); i += 2; continue
        v = ("A" if c in "a" else "E" if c in "eiy" else "O" if c == "o" else "U" if c in "uwq" else
             "M" if c in "mbp" else "F" if c in "fv" else "L" if c in "ln" else "S" if c.isalpha() else None)
        if v and (not out or out[-1] != v): out.append(v)
        i += 1
    return out or ["S"]

def visemes(a, words, t0, force=None, fps=12):
    d, keys = len(a) / SR, []
    for k in range(int(d * fps) + 1):
        t = k / fps
        seg = a[int(t * SR):int((t + 1 / fps) * SR)]
        loud = float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0
        v = "rest"
        if loud > 0.025:
            if force: v = force
            else:
                v = "S"
                for ws, wd, txt in words:
                    if ws - .03 <= t < ws + wd + .03:
                        vs = letters_to_visemes(txt)
                        v = vs[min(len(vs) - 1, max(0, int((t - ws) / max(wd, .01) * len(vs))))]
                        break
        keys.append([round(t0 + t, 3), v])
    keys.append([round(t0 + d + 1 / fps, 3), "rest"])
    return keys

def mix():
    total = np.zeros(int((T + .5) * SR))
    for start, a in AUDIO:
        i = int(start * SR); n = min(len(a), len(total) - i)
        if n > 0: total[i:i + n] += a[:n]
    total = np.tanh(total * 1.1)
    with wave.open(str(OUT / "soundtrack.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((total * 32000).astype(np.int16).tobytes())

if __name__ == "__main__":
    import sys; sys.modules["build"] = sys.modules[__name__]
    import episode  # noqa: F401  (writes the shots)
    SHOTS[-1]["end"] = round(T, 3)
    mix()
    (OUT / "timeline.json").write_text(json.dumps(dict(duration=round(T, 3), shots=SHOTS, captions=CAPS)))
    print(f"{T:.1f}s, {len(SHOTS)} shots, {len(CAPS)} lines")
