# Just a Trim: "Half a Mustache"

A 3-minute 2D animated sitcom, drawn and timed in code (1080p, 24 fps, characters animated on twos).

| File | What it holds |
| --- | --- |
| `lines.json` | The script: line id, speaker, text |
| `voices.py` | Kokoro voices per character, Rhubarb mouth shapes |
| `rig.mjs` | Character designs, faces, hands, props |
| `sets.mjs` | Shop interior and street |
| `show.mjs` | Shots, blocking, expressions, timing |
| `render.mjs` | Frames, titles, credits. `node render.mjs still out.png 12.5 60` previews any moment |
| `audio.py` | Score, sound effects, mix |

Build: `npm i`, `pip install kokoro-onnx soundfile scipy pyworld mido`, install ffmpeg, fluidsynth and `fluid-soundfont-gm`, then
`MODELS=<dir with kokoro-v1.0.onnx and voices-v1.0.bin> RHUBARB=<rhubarb binary> ./build.sh`.
Add `VOICES=0` to keep the current recordings. Changing a line's text re-times the whole episode.
