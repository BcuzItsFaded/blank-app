# The Forgotten Game: Welcome to the Jungle

A horizontal (1920x1080, 24 fps) animated supernatural adventure-horror short in the *Just a Trim* sitcom style: bold ink
outlines, flat colours, expressive faces. No narrator, captions, branding, blood or gore. All characters are original.

| File | What it holds |
| --- | --- |
| `lines.json`, `voices.py` | The dialogue, recorded with Kokoro, plus mouth cues from Rhubarb |
| `toon.mjs`, `cast.mjs` | Drawing kit; Daniel, Sofia, Marcus, past players, the Gamekeeper, river creature, laughing creatures |
| `sets.mjs` | Living room, jungle, river, village, nightmares, temple, final arena, board and dice close-ups |
| `show.mjs` | The ten scenes: shots, blocking, acting and timing, driven by the recorded lines |
| `render.mjs` | Draws every frame; also stills and the thumbnail |
| `audio.py` | Score (the board's music-box tune, drums, strings), sound effects and mix |
| `shorts.mjs`, `shorts.py` | Four vertical teasers (1080x1920) with covers, redrawn from the film; `python3 shorts.py` after a build |
| `build.sh`, `check.py` | Full build; checks format, loudness, black or frozen stretches and voice sync |

    npm install
    MODELS=<kokoro dir> RHUBARB=<rhubarb binary> ./build.sh      # VOICES=0 keeps the existing recordings
    node render.mjs still out.png 12.5 58 125                    # contact sheet at these times
    python3 check.py
