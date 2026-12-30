# Keep It Lit

An 84-second silhouette horror short, drawn entirely in code: no footage, image models or audio samples.

- `src/engine.js`: 2.5D multiplane camera and WebGL compositor (backlight, fog, rim light, light shafts, grain)
- `src/puppets.js`: jointed puppets (the traveller, the thing in the trees, close-up bust, trees, lantern)
- `src/shots.js`: the nine setups; timing, acting, camera and light for each. Cut points are in `CUT`
- `soundtrack.py`: synthesises the score and foley (needs `numpy`)

## Render

```sh
for i in 0 1 2 3; do node render.mjs frames frames $i 4 & done; wait   # needs playwright + chromium
python soundtrack.py score.wav
ffmpeg -framerate 24 -i frames/f_%05d.jpg -i score.wav -vf pad=1920:1080:0:132 \
  -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart keep-it-lit.mp4
```

`node render.mjs stills out 31.6 64.8` renders single frames at those seconds.

The title font is IM Fell English SC (SIL Open Font License).

## Episode 2: "Someone at the Door"

Shots are in `src/shots2.js`, the score in `soundtrack2.py`. Render with `EP=2` in front of the `render.mjs` command and use `soundtrack2.py` for the audio.

## Episode 3: "Shadow for Sale"

It follows straight on from episode 2. Shots are in `src/shots3.js` (which also uses `shots2.js`), the score in `soundtrack3.py`. Render with `EP=3`.

## Make a new short with the same monster

1. Copy `src/shots_template.js` to `src/shots_<name>.js` and `soundtrack_template.py` to `soundtrack_<name>.py`.
2. Write the shots and sounds. Set `DURATION` and `CUT` in the shot file and `LENGTH` in the score to match.
3. Preview frames: `EP=_<name> node render.mjs stills out 1 3 5`
4. Build: `./make.sh _<name>`

Try the starter as it is: `./make.sh _template`.
