# Nightmare Creatures: Don't Catch Them All

A vertical (1080x1920, 24 fps) animated horror short in the *Just a Trim* sitcom style: bold ink outlines, flat colours,
expressive faces. No narrator, captions, branding, blood or gore. Every creature is an original design.

| File | What it holds |
| --- | --- |
| `lines.json`, `voices.py` | The dialogue, recorded with Kokoro, plus mouth cues from Rhubarb |
| `toon.mjs`, `cast.mjs` | Drawing kit; Alex, Mia, the neighbours, Sparkwraith, Grinroot, Hollowfin, Nullhorn, egg and newborn |
| `sets.mjs` | Apartment, bedroom, front door, street (night / warped / morning), phone screens, door camera |
| `show.mjs` | The nine scenes: shots, blocking, acting and timing, driven by the recorded lines |
| `render.mjs` | Draws every frame; also stills and the thumbnail |
| `audio.py` | Score (one cheerful game tune that turns sinister), sound effects and mix |
| `build.sh`, `check.py` | Full build; checks format, loudness, black or frozen stretches and voice sync |

    npm install
    MODELS=<kokoro dir> RHUBARB=<rhubarb binary> ./build.sh      # VOICES=0 keeps the existing recordings
    node render.mjs still out.png 12.5 40 116                    # contact sheet at these times
    python3 check.py

Video title: *We Downloaded a Monster Game That Came to Life | Animated Horror Short Film*
