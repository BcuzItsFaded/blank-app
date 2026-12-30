# Why Rocks Slide Across Death Valley — vertical whiteboard video (1080×1920, 30 fps, 3:00)

HyperFrames project, same ink engine as `../forgetting-curve`. `npm run dev` previews, `npm run render` makes the MP4. `thumbnail.png` is drawn by `window.thumbnail()` in `src/scenes.js`.

- `narration/lines.json` — script and pauses; `tts.py` holds the section start times. After an edit run `tts.py <kokoro model folder>`, `words.py`, then `foley.py`.
- `src/scenes.js` — the shots, timed by spoken word. `src/desert.js` — rock, cracked mud, grooves, ice, field gear.

Voice: Kokoro-82M, `af_heart`, speed 0.95. Lettering: EMS Tech (SIL OFL). Effects: Pixabay (bundled with the media-use skill) plus filtered-noise wind and scrape.

Animated reconstructions are labelled "illustration". Facts match Norris et al. 2014, PLOS ONE, doi:10.1371/journal.pone.0105948.
