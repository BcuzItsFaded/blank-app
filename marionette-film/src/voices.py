"""Generate the dialogue takes with edge-tts (free neural voices)."""
import asyncio, os, sys, certifi
if os.path.exists("/root/.ccr/ca-bundle.crt"):      # corporate/sandbox proxy CA
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
OUT = os.path.join(os.path.dirname(__file__), "..", "audio", "voice")
LINES = {
 "n1": ("en-GB-OliverNeural", "-14%", "-10Hz", "Every night, the old carver made himself a friend."),
 "c1": ("en-US-RogerNeural", "-16%", "-14Hz", "There. Now, you can speak."),
 "p1": ("en-US-AnaNeural", "-10%", "+0Hz", "Thank you."),
 "p2": ("en-US-AnaNeural", "-12%", "+0Hz", "But... who carved you?"),
 "c2a": ("en-US-RogerNeural", "-5%", "-10Hz", "Ha, ha, ha!"),
 "c2b": ("en-US-RogerNeural", "-12%", "-14Hz", "Nobody carved me, boy."),
 "p3": ("en-US-AnaNeural", "-16%", "-4Hz", "Then who is holding your strings?"),
}
async def main():
    for k, (v, r, p, t) in LINES.items():
        await edge_tts.Communicate(t, v, rate=r, pitch=p).save(f"{OUT}/{k}.mp3")
asyncio.run(main())
