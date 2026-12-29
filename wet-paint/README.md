# Wet Paint

A 52-second graffiti cartoon (1920x1080, 30 fps). Everything is drawn in code on one canvas as a function of time, and rendered with HyperFrames.

| File | What it holds |
| --- | --- |
| `art.js` | Drawing kit: boiling ink outlines, spray texture, splats, lettering, speech bubbles |
| `cast.js` | The characters: Fizz, Glob and Mr. Buff |
| `film.js` | Scenes, timing, transitions and the living wall tags |
| `data.js` | Generated: line start times and lip-sync |
| `tools/voices.py` | Voices, made locally with Kokoro |
| `tools/audio.py` | Line timing, sound effects, music placement; writes `data.js` and `assets/audio/mix.wav` |

Render from the repository root: `npx hyperframes render wet-paint -o wet-paint.mp4 --fps 30`

The music bed was generated with MusicGen (`facebook/musicgen-small`), whose weights are licensed CC-BY-NC 4.0. Replace it before any commercial use.
`tools/audio.py` writes an unnormalised mix; the shipped `mix.wav` was then passed through ffmpeg `loudnorm=I=-15:TP=-1.5`.
