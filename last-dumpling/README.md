# The Last Dumpling

A 92-second hand-drawn stick-figure fight comedy, animated entirely in code (1080p, 30 fps).

| File | What it holds |
|---|---|
| `engine.js` | 3D camera, wobbly ink pen, IK stick rig, faces, scarf physics |
| `film.js` | Sets, props, effects, reusable poses |
| `shots.js` | **The film itself**: every shot's camera, poses, expressions, dialogue, sound cues |
| `runtime.js` | Plays shots: lip sync, captions, impact frames, paper texture |
| `audio/voices.py` | Dialogue, using Kokoro local text-to-speech |
| `audio/mix.py` | Synthesised sound effects and score, and the final mix |

## Rebuild

Needs Node with Playwright, ffmpeg, and `pip install kokoro-onnx soundfile scipy`.

    python audio/voices.py kokoro-v1.0.onnx voices-v1.0.bin
    node render.mjs cues                 # export timing from shots.js
    python audio/mix.py
    node render.mjs video silent.mp4
    ffmpeg -i silent.mp4 -i audio/mix.wav -c:v copy -c:a aac the-last-dumpling.mp4

Preview frames without a full render: `node render.mjs sheet out.jpg brawl:4.8,wall:2.6 2`
Re-render single shots: `node render.mjs video patch.mp4 30 2 brawl,wall`
