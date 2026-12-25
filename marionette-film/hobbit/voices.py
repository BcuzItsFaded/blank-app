"""Narration takes + word timings with edge-tts (free neural voice), then the film timeline.
usage: voices.py [voice] [rate]"""
import asyncio, os, sys, json, re, subprocess, certifi
if os.path.exists("/root/.ccr/ca-bundle.crt"): certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts, soundfile as sf, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from script import SECTIONS
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = f"{HERE}/audio/voice"
VOICE = sys.argv[1] if len(sys.argv) > 1 else "en-GB-RyanNeural"; RATE = sys.argv[2] if len(sys.argv) > 2 else "+0%"
HEAD, GAP, SECGAP, TAIL = .45, .30, .80, 2.4
async def take(txt, p):
    c = edge_tts.Communicate(txt, VOICE, rate=RATE, boundary="WordBoundary"); w = []
    with open(p + ".mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": w.append((ch["text"], ch["offset"] / 1e7, ch["duration"] / 1e7))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p + ".mp3", "-ar", "48000", "-ac", "1", p + ".wav"], check=True); os.remove(p + ".mp3"); return w
async def main():
    t = HEAD; tl = []
    for si, (sec, L) in enumerate(SECTIONS):
        for i, txt in enumerate(L):
            k = f"{sec}{i}"; w = await take(txt, f"{OUT}/{k}"); a, sr = sf.read(f"{OUT}/{k}.wav"); on = np.where(np.abs(a) > .01)[0]; i0 = max(0, on[0] - 480); a = a[i0:on[-1] + 2400]; sf.write(f"{OUT}/{k}.wav", a, sr)
            tl.append(dict(id=k, text=txt, start=round(t, 3), dur=round(len(a) / sr, 3), words=[(x, round(t + o - i0 / sr, 3), round(d, 3)) for x, o, d in w])); t += len(a) / sr + GAP
        t += SECGAP - GAP
    json.dump(dict(voice=VOICE, rate=RATE, end=round(t - SECGAP + TAIL, 2), lines=tl), open(f"{HERE}/timeline.json", "w"), indent=0); print(VOICE, RATE, "speech ends", round(t - SECGAP, 2))
    for l in tl: print(l["id"], l["start"], l["dur"])
asyncio.run(main())
