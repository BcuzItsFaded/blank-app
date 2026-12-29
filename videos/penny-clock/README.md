# The Clock That Runs Faster With a Penny — vertical whiteboard short (1080×1920, 30 fps, 1:54)

HyperFrames project, same ink engine as `../forgetting-curve`. `npm run dev` previews, `npm run render` makes the MP4.

- `narration/lines.json` — script and pauses. After an edit run `tts.py <kokoro model folder>`, then `words.py`: it writes `src/words.js`, and the drawings follow because scenes are timed by spoken word (`T(line, word)`). Then re-run `foley.py`, and update `data-duration` and `DURATION` if the length changed.
- `src/scenes.js` — the beats. `src/props.js` — clockmaker, penny, clock, pendulum, tower. `src/cast.js` — Maya.

Voice: Kokoro-82M, `af_heart`, speed 0.9. Lettering: EMS Tech (SIL OFL). Effects: Pixabay, bundled with the media-use skill.
Speeds, swings and the balance-point shift are exaggerated so they can be seen; the numbers on screen are the script's.
