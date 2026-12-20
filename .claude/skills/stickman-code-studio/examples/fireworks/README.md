# Example: "How Fireworks Work" (60 s, 9:16, Style 2B)

The original single-file implementation this skill was generalized from. Use it as a **reference for advanced scene craft**
(cutaway/x-ray inset, camera push/tilt/pull-back, shockwave + delayed boom, powder-toss props, flame colour changes,
synchronized SFX tables), not as a template — new projects should start from `../../templates/project/`.

Run (standalone): `python3 make_audio.py && node render.js frames 5 24 34 && node render.js full`
(its render.js expects `build/audio.wav` + `build/vo.json` next to it and writes `how_fireworks_work.mp4`).
