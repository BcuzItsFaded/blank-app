# The Forgetting Curve — whiteboard animation (1920×1080, 30 fps, 61.8 s)

HyperFrames project. `npm run dev` previews, `npm run render` makes the MP4.

- `narration/lines.json` — script and pauses. `timing.json` / `words.json` hold the timings; `words.py` estimates word onsets from pauses.
- `src/scenes.js` — the beats: every stroke, label and pose with its time in seconds.
- `src/cast.js` — Maya, Ebbinghaus, the Brain and the props. `src/ink.js` — marker line, scribble fill, lettering. `src/board.js` — hand, eraser, pan.
- `narration/foley.py` — marker scratch driven by the pen's real speed, plus bundled Pixabay effects.

Voice: Kokoro-82M, `af_heart`, speed 0.95. Lettering: EMS Tech (SIL OFL).
Beat 4 uses Ebbinghaus's 1885 savings scores (44% after about an hour, 34% after a day; x axis not to scale). Beat 7 is a sketch of the idea, not measured data.
