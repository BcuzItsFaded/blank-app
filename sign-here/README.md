# SIGN HERE

A 71-second original animated short (1080x1920, 24 fps). The script is in [SCRIPT.md](SCRIPT.md); the finished film is `sign_here.mp4`.

Every frame is drawn by code. No stock art, no image or video generators.

| File | What it does |
| --- | --- |
| `src/engine.js` | Toon and halftone shading, ink hulls, bendable limbs, print pass (plate misregistration, drawn edges, paper) |
| `src/cast.js` | Marlo, Gloom, Bea and the props; faces are painted in 2D for each drawing |
| `src/city.js` | Sky, city, rooftops, steam, washing lines, neon |
| `src/overlay.js` | Balloons, captions, sound-effect lettering, speed lines, wipes, title |
| `src/main.js` | The edit: every shot's acting, camera and lettering |
| `timeline.json` | When each line and sound effect starts (shared by picture and sound) |
| `lines.json` | Mouth shapes and timing, read from Kokoro's own phoneme durations |
| `voices.py`, `audio.py` | Kokoro dialogue; synthesized score, foley and mix |

## Rebuild

Needs Python with `kokoro-onnx onnx scipy soundfile`, Node with Playwright, and ffmpeg. The model files are in the kokoro-onnx `model-files-v1.0` release.

```
python voices.py kokoro-v1.0.onnx voices-v1.0.bin vo && cp vo/lines.json lines.json
python audio.py vo mix.wav
node render.mjs still stills 3.6,15.4,59.8      # check single moments (seconds)
node render.mjs video out.mp4 mix.wav 4         # full film, about 6 minutes on 4 cores
```

The `out.mp4.parts` folder caches finished 2-second segments. Delete the affected ones, or the folder, after changing a shot.
