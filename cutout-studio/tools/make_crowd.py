"""Laugh track made from many layered text-to-speech voices. Usage: python tools/make_crowd.py (needs edge-tts, numpy, ffmpeg)"""
import asyncio, os, pathlib, subprocess, wave
import certifi, numpy as np
if os.environ.get("SSL_CERT_FILE"):
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts
root = pathlib.Path(__file__).resolve().parent.parent; SR = 44100; rng = np.random.default_rng(4)
V = "en-US-AvaNeural en-US-BrianNeural en-US-GuyNeural en-US-JennyNeural en-US-RogerNeural en-US-AriaNeural en-US-EmmaNeural en-US-ChristopherNeural en-IE-ConnorNeural en-AU-NatashaNeural en-GB-HollieNeural en-US-MichelleNeural".split()
T = ["Hahahahaha!", "Ha ha ha ha ha!", "Heh heh heh, ha ha!", "Ahahahaha!"]
async def one(i, v):
    b = b""
    async for c in edge_tts.Communicate(T[i % 4], v, rate=f"+{18 + i * 5 % 30}%", pitch=f"{(i * 13 % 40) - 14:+d}Hz").stream():
        if c["type"] == "audio": b += c["data"]
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], input=b, capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32); k = np.where(np.abs(x) > .02)[0]; return x[k[0]:k[-1]]
async def main():
    vs = await asyncio.gather(*(one(i, v) for i, v in enumerate(V)))
    for name, n, sec in (("laugh_small", 14, 1.9), ("laugh_big", 46, 3.0)):
        m = np.zeros(int(SR * (sec + 1.5)))
        for j in range(n):
            x = vs[rng.integers(len(vs))]; r = rng.uniform(.86, 1.2)
            x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
            at = int(rng.uniform(0, .9 if n > 20 else .4) ** 1.3 * SR); y = x[: len(m) - at]; m[at:at + len(y)] += y * rng.uniform(.3, 1)
        ir = rng.normal(size=int(.35 * SR)) * np.exp(-np.arange(int(.35 * SR)) / SR * 14); ir[0] = 9
        L = len(m) + len(ir); m = np.fft.irfft(np.fft.rfft(m, L) * np.fft.rfft(ir, L), L)[: int(SR * sec)]
        m *= np.minimum(1, np.linspace(sec, 0, len(m)) / (sec * .45)); m = m / np.abs(m).max() * .7
        with wave.open(str(root / f"public/sfx/{name}.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype("<i2").tobytes())
asyncio.run(main())
