# Vertical (9:16) video toolkit

Everything needed to rebuild the flat-vector Shorts/TikTok pipeline on a fresh machine.

1. `./setup.sh` — installs kokoro-onnx + audio deps, downloads the Kokoro voice models and Mixkit SFX into `~/media`.
2. New project: copy `lib_v.js` → `film/lib.js`, `index_v.html` → `film/index.html`, plus `face.js`, `Montserrat.ttf`; write `film/scenes.js` (`build()`, `frame(t)`, `END`, `WIPE_AT`) and `film/words.js` (`const WORDS=[];`).
3. Narration: `python3 lines_voice.py am_michael 1.1` in the project folder (reads `script.txt`, one sentence per line) → `voice.wav`, `lines.json`, `words.json`. Export `lines.json` as `film/lines.js` (`const L = [[start,end,text],...]`).
4. Check: `FILM=<film dir> node sheet_v.js <outdir> <t1> <t2> ...`
5. Render: `FILM=<film dir> node render_v.js ev 0 0 ev.json`, then `render_v.js frames <f0> <f1> part.mp4` in parallel chunks, ffmpeg concat.
6. Audio: `DUR=<seconds> BOOMS=<t1,t2> python3 -I audio.py` → `mix_pre.wav`; two-pass loudnorm to -14 LUFS + `alimiter=limit=0.89`; mux with AAC.

`face.js` adds expressive faces: `person({..., faceExtra: face({brow, lid, mouth, tear, sweat, ...})})`.
