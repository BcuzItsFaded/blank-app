# The Bumblebee That Survived a Week Underwater — vertical whiteboard video (1080×1920, 30 fps, 3:02)

HyperFrames project, same ink engine as `../forgetting-curve`. `npm run dev` previews, `npm run render` makes the MP4. `thumbnail.png` is drawn by `window.thumbnail()` in `src/scenes.js`.

- `narration/lines.json` — script and pauses; `tts.py` holds the section start times. After an edit run `tts.py <kokoro model folder>`, `words.py`, then `foley.py`.
- `src/scenes.js` — the shots, timed by spoken word. `src/bee.js` — the queen, vials, soil cross-section, gauges.

Voice: Kokoro-82M, `af_heart`, speed 0.97. Lettering: EMS Tech (SIL OFL). Effects: Pixabay (bundled with the media-use skill) plus synthesized water, bubbles, wind and rain.

Sources: Rondeau & Raine 2024, Biology Letters, doi:10.1098/rsbl.2023.0609; Darveau et al. 2026, Proc. R. Soc. B, doi:10.1098/rspb.2025.3141. The 2026 paper could not be opened while making this; its claims were checked against press summaries only. The energy and lactate graph is a labelled sketch, not data.
