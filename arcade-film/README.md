# Last Credit

A 2:28 pixel-art arcade film drawn and scored entirely in code: no image, font or audio files, no dependencies.

- `index.html`: web player, scene picker, sprite viewer (serve the folder: `python3 -m http.server`)
- `render.mjs`: exports 1080p60 MP4 with sound: `node render.mjs last-credit.mp4 [fps]` (needs ffmpeg)
- `src/engine.js`: software pixel renderer, shaded sprite rig, 5x7 font, screen effects
- `src/actors.js`: Kira, Bit, Nullings, Null King; animation keyframes and dialogue portraits
- `src/worlds.js`: parallax environments
- `src/film.js`: timeline, choreography, dialogue and sound cues. `frame(surface, seconds)` is a pure function of time
- `src/audio.js`: chiptune score and effects synthesiser

Change a line of dialogue or a hit time in `film.js` and both picture and sound follow. Contains bright flashes.
