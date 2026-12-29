# The Rain Whale

A 58-second wordless watercolour film, painted entirely in code (no stock art, no AI-generated footage).

| File | What it does |
| --- | --- |
| `engine.js` | Pigment shader (wet edges, bleeds, pooling, granulation, glazing), paper, brushes, dissolves |
| `cast.js` | Jointed characters: Girl, Fox, Whale, and the close-up portrait |
| `film.js` | Landscapes, scenes and the edit; `render(t)` is a pure function of time |
| `score.py` | Synthesises the music, whale song, wind and rain (needs numpy) |
| `render.js` | Renders stills or the full film (needs Playwright and ffmpeg) |

Watch live: serve this folder (`python3 -m http.server`) and open `index.html?live` (silent).

Render: `mkdir -p out && python3 score.py out/score.wav && node render.js film 4` → `out/the-rain-whale.mp4`
Check a moment: `node render.js still 24 32.5`

`mansalva.woff2` is the Mansalva typeface, SIL Open Font License.
