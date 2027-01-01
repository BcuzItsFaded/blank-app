# Snip Decisions

A paper-cutout animated sitcom set in a barbershop. Episode 1, "Gerald" (1:33, 1080p):
**[snip-decisions-ep1.mp4](snip-decisions-ep1.mp4)**

Lou has to give a haircut to a man with exactly one hair. Then Lou needs to sneeze.

## Cast (see `character-sheet.png`)

| Character | Shape | Personality | Voice |
|---|---|---|---|
| Lou | round belly, mustache, striped apron | big dreams, bad timing | en-US-GuyNeural |
| Bea | tall, purple beehive, half-lidded | deadpan | en-US-AriaNeural |
| Mr. Pudding | egg head, bow tie, one hair (Gerald) | attached to Gerald | en-GB-RyanNeural |
| Dot | triangle dress, red bob, blue bow | loves bald | en-US-EmmaNeural |

## Build

    pip install edge-tts numpy
    ./make.sh

Voices come from Microsoft's online speech service through `edge-tts`, an unofficial client,
so the build needs network access. Check the service's terms before publishing or monetizing,
or swap in licensed voices in `VOICES` (the new source must also return word timings).
Sound effects and music are synthesized in `build.py`.

## Files

- `episode.py`: the script, staging, camera and timing. Start here to write episode 2.
- `art.js`: character rigs, expressions, mouth shapes, sets. Each character is defined only here.
- `build.py`: voices, lip-sync, sound and timeline.
- `render.mjs`: draws at 12 drawings a second, outputs 24 fps video. `--stills 5,20` previews frames.
