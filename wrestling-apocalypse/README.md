# Wrestling Apocalypse: The Alien Championship

A vertical (1080x1920, 24 fps), 2:50 animated sci-fi wrestling short in the *Just a Trim* sitcom style. No narrator,
captions, branding, blood or gore. All characters are original.

| File | What it holds |
| --- | --- |
| `lines.json`, `voices.py` | The dialogue, recorded with Kokoro, plus mouth cues from Rhubarb |
| `toon.mjs`, `cast.mjs`, `aliens.mjs` | Drawing kit; the wrestlers and announcer; the invaders |
| `sets.mjs` | Arena and crowd, night sky and ships, backstage, screens |
| `show.mjs` | The eight scenes, held to the script's time windows |
| `render.mjs` | Draws every frame; also stills and the thumbnail |
| `audio.py` | Score, sound effects and mix |
| `build.sh`, `check.py` | Full build; checks format, loudness, black or frozen stretches and voice sync |

    npm install
    MODELS=<kokoro dir> RHUBARB=<rhubarb binary> ./build.sh      # VOICES=0 keeps the existing recordings
    python3 check.py
