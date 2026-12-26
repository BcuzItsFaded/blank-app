"""Temporary voices for an episode. Skips any line whose audio already exists,
so dropping real voiceovers into public/<episode>/vo/<line id>.(mp3|wav) replaces them.
Words in [brackets] get bleeped: their times are written to bleeps.json. For a real recording,
put the times there by hand: {"line id": [[start seconds, end seconds]]}
Usage: python tools/make_voices.py demo      (needs: pip install edge-tts)"""
import asyncio, json, os, re, sys, pathlib
import certifi
if os.environ.get("SSL_CERT_FILE"):
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts

root = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "demo"
out = root / "public" / ep / "vo"
out.mkdir(parents=True, exist_ok=True)

bleeps_file = root / "src/episodes" / ep / "bleeps.json"
bleeps = json.loads(bleeps_file.read_text()) if bleeps_file.exists() else {}

async def one(l):
    if any((out / f"{l['id']}.{e}").exists() for e in ("wav", "mp3", "m4a")):
        return
    plain = l["text"].replace("[", "").replace("]", "")
    norm = lambda w: "".join(c for c in w.lower() if c.isalnum())
    rude = [norm(w) for m in re.findall(r"\[(.+?)\]", l["text"]) for w in m.split()]
    audio, hits = b"", []
    async for c in edge_tts.Communicate(plain, l["voice"], rate=l["rate"], pitch=l["pitch"], boundary="WordBoundary").stream():
        if c["type"] == "audio":
            audio += c["data"]
        elif c["type"] == "WordBoundary" and norm(c["text"]) in rude:
            hits.append([round(c["offset"] / 1e7, 3), round((c["offset"] + c["duration"]) / 1e7, 3)])
    if len(hits) != len(rude):
        raise SystemExit(f"{l['id']}: found {len(hits)} of {len(rude)} words to bleep")
    (out / f"{l['id']}.mp3").write_bytes(audio)
    bleeps.pop(l["id"], None)
    if hits:
        bleeps[l["id"]] = hits
    bleeps_file.write_text(json.dumps(bleeps, indent=1, sort_keys=True) + "\n")  # after every line, so a dropped connection loses nothing
    print("voiced", l["id"])

async def main():
    lines = json.loads((root / "src/episodes" / ep / "script.json").read_text())["lines"]
    await asyncio.gather(*(one(l) for l in lines))
    bleeps_file.write_text(json.dumps(bleeps, indent=1, sort_keys=True) + "\n")
asyncio.run(main())
