# 灯と波 — The Lantern and the Tide

A 73-second animated film (1920×1080, 24 fps) in the manner of Japanese woodblock prints.
A traveller with a paper lantern walks a windy road, meets a fox spirit, crosses a great wave
and calms the dragon inside it. Every picture is drawn by code; the score is synthesized.

| File | Contents |
| --- | --- |
| `lantern-and-tide.mp4` | the finished film |
| `src/lib.js` | ink brush, skies, mountains, mist, clouds, pines, wind, rain |
| `src/actors.js` | traveller, fox, spirit fires, dragon |
| `src/scenes.js` | waves, boat, torii and the six shots |
| `src/film.js` | timing, title cards, transitions, paper texture |
| `audio.py` | score and sound design |

Rebuild with `./build.sh` (needs Node with Playwright and Chromium, ffmpeg, Python with numpy).
`node render.js stills 5,30` renders single frames to `out/`. Serving this folder and opening
`src/index.html` plays the animation live, without sound.

Fonts: Yuji Syuku and Shippori Mincho, SIL Open Font License (see `fonts/`).
