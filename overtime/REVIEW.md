# OVERTIME: review notes

## Rebuild
    python3 -m venv /opt/kokoro && /opt/kokoro/bin/pip install kokoro-onnx soundfile scipy
    /opt/kokoro/bin/python tools/voice.py    # Kokoro voices
    /opt/kokoro/bin/python tools/mouth.py    # mouth shapes from the voices
    /opt/kokoro/bin/python tools/sfx.py      # foley + cue sheet
    python3 tools/build.py                   # compositions/ and index.html
Edit `scenes/*.js`, `assets/js/*.js` or `tools/*`, not `compositions/` or `index.html` (build.py overwrites them).

## Calls made
- 9:16, 1080x1920, 30 fps, about 80 s. Ink-and-halftone cartoon drawn on canvas, lines redrawn 12x a second.
- Voices: Kokoro only. Host is a george/santa blend pitched up with added rasp; Al is a fenrir/onyx blend.
- Sound effects are synthesised in tools/sfx.py (no sound library was reachable). No music.
- Added beats not in the script: Al's memory of the old woman, the loose bills in the vault, her wink.

## Checked
- `hyperframes check`: 0 errors.
- Rendered mix measured at -16.6 LUFS, true peak -1.0 dBFS (measured, not heard).
- Picture checked on still frames only. The motion and the sound have not been watched or listened to.
- Voice lines were spot-checked with speech recognition (laughs and "kiddies" transcribe poorly).

## Warnings kept
- OVERTIME is on screen 1.9 s; it is a title card, not the last line.
- Art touching the frame edge is intentional framing.

## Weakest
- Foley realism, especially rain, yawn and footsteps.

## Revision 2
Now 83.0 s with a page tag and a 3.2 s end card (scenes/endcard.js). Pointing hand redrawn with index finger and thumb; page-by-page fixes are in the commit message.
