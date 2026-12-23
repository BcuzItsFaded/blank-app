# WAX WORK - 118.7 s, 1080x1920, 30 fps

Fourth episode, on the same rig as `../nightshift`. Everything is drawn on canvas as a function of time. Wax figures keep a frozen outline; living characters have a wobbling one.

## Rebuild
1. `python tools/voice.py` (needs kokoro-onnx), then `python tools/mouth.py` for lip sync
2. `python tools/sfx.py` writes the effects and `scenes/sfx.json`
3. `python tools/build.py` writes `compositions/` and `index.html`; edit `scenes/*.js`, not those
4. `npm run check`, then `npm run render`

## Scenes
crypt 0-19, tour 19-47.2, creep 47.2-64.8, flash 64.8-83.4, morning 83.4-97.6, outro 97.6-115.5, endcard 115.5-118.7

## Known
`check` warns of 3.4 s of stillness near the end: that is the scripted black with one last shriek.

## Not verified
Motion and sound were not watched or heard; frames were viewed as stills and levels measured.
