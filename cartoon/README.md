# Ding Dong Dingle

A 53-second original cartoon: Remotion + React SVG rigs, Kokoro voices, synthesized effects and music.

- `script/episode.json`: script, voice casting and pauses. `say` overrides pronunciation without changing the caption text.
- `scripts/build_audio.py`: makes `public/audio/mix.wav` and `src/timeline.json` (phoneme-level mouth timing). Needs Python 3.12, `scripts/requirements.txt` and ffmpeg.
- `src/rig.tsx`: characters. `src/sets.tsx`: backgrounds. `src/Episode.tsx`: shot list (separate cameras for 16:9 and 9:16) and acting keyframes.
- `scripts/stills.mjs`: renders review frames.

`npm install`, `npm run audio` (after script changes), `npm run studio` to preview, `npm run render` to export. Set `CHROME` to use an existing headless Chrome.
Remotion is free for individuals and small companies; larger companies need a licence: https://remotion.dev/license
