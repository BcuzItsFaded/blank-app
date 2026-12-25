"""Temporary voices for an episode. Skips any line whose audio already exists,
so dropping real voiceovers into public/<episode>/vo/<line id>.(mp3|wav) replaces them.
Usage: python tools/make_voices.py demo      (needs: pip install edge-tts)"""
import asyncio, json, os, sys, pathlib
import certifi
if os.environ.get("SSL_CERT_FILE"):
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts

root = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "demo"
out = root / "public" / ep / "vo"
out.mkdir(parents=True, exist_ok=True)

async def one(l):
    if any((out / f"{l['id']}.{e}").exists() for e in ("wav", "mp3", "m4a")):
        return
    await edge_tts.Communicate(l["text"], l["voice"], rate=l["rate"], pitch=l["pitch"]).save(str(out / f"{l['id']}.mp3"))
    print("voiced", l["id"])

async def main():
    lines = json.loads((root / "src/episodes" / ep / "script.json").read_text())["lines"]
    await asyncio.gather(*(one(l) for l in lines))
asyncio.run(main())
