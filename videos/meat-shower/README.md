# The Day It Rained Meat in Kentucky — vertical whiteboard video (1080×1920, 30 fps, 2:07)

HyperFrames project, same ink engine as `../forgetting-curve`. `npm run dev` previews, `npm run render` makes the MP4. `thumbnail.png` is drawn by `window.thumbnail()` in `src/scenes.js`.

- `narration/lines.json` — script and pauses; `tts.py` holds the section start times. After an edit run `tts.py <kokoro model folder>`, `words.py`, then `foley.py`.
- `src/scenes.js` — the shots, timed by spoken word. `src/farm.js` — Mrs. Crouch, neighbours, vultures, farm, jar, microscope.

Voice: Kokoro-82M, `af_heart`, speed 1.0. Lettering: EMS Tech (SIL OFL). Effects: Pixabay (bundled with the media-use skill) plus synthesized ambience, chirps, paper and wings.

Farm scenes are labelled "illustration", the vulture scene "one theory". The newspaper is a drawn prop, not a copy of a real clipping. The Library of Congress teachers blog confirms a preserved specimen: https://blogs.loc.gov/teachers/2026/05/exploring-unusual-phenomena-the-kentucky-meat-shower-of-1876/
