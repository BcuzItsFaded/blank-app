# REPOSSESSED - 81 s, 1080x1920, 30 fps

Second episode, on the same rig as `../overtime`. Everything is drawn on canvas as a function of time.

## Rebuild
1. `python tools/voice.py` (needs kokoro-onnx), then `python tools/mouth.py` for lip sync
2. `python tools/sfx.py` writes the effects and `scenes/sfx.json`
3. `python tools/build.py` writes `compositions/` and `index.html`; edit `scenes/*.js`, not those
4. `npm run check`, then `npm run render`

## Scenes
crypt 0-14.6, alley 14.6-32, cab 32-46.2, road 46.2-68.6, outro 68.6-81

## Choices not in the script
- Bony fingers and a green glow at the hearse door in the mirror
- Comic-book sound words on the big hits
- The rolling wheels are shown without gore; the coffin lid slams onto the camera

## Not verified
- Motion and sound were not watched or heard; frames were viewed as stills and levels measured
- Rendered mix measured at -14.5 LUFS, peak -1.2 dBFS

## Revision 2
Now 84.2 s with a page tag and a 3.2 s end card (scenes/endcard.js). Pointing hand redrawn with index finger and thumb; page-by-page fixes are in the commit message.
