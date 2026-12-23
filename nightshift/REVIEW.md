# THE NIGHT SHIFT - 116.6 s, 1080x1920, 30 fps

Third episode, on the same rig as `../overtime` and `../repossessed`. Everything is drawn on canvas as a function of time.

## Rebuild
1. `python tools/voice.py` (needs kokoro-onnx), then `python tools/mouth.py` for lip sync
2. `python tools/sfx.py` writes the effects (scream included) and `scenes/sfx.json`
3. `python tools/build.py` writes `compositions/` and `index.html`; edit `scenes/*.js`, not those
4. `npm run check`, then `npm run render`

## Scenes
crypt 0-17.2, shift 17.2-42.6, lights 42.6-63.2, drawers 63.2-90.6, claimed 90.6-99.2, outro 99.2-113.4, endcard 113.4-116.6

## Not verified
Motion and sound were not watched or heard; frames were viewed as stills and levels measured.
