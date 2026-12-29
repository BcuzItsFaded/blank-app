# Barely Barbers: "El Multiverso"
A 9:16 animated comedy Short drawn entirely in code. Our crew and shop are flat construction paper (`paper.mjs`); the
Mexican crew uses the bold-ink sitcom style (`toon.mjs`, `mx.mjs`) in a painted lotería-style shop. `sets.mjs` holds both
shops and the portal, `show.mjs` the shots, acting and timing, `render.mjs` the frames, title, end card and thumbnail,
`voices.py` the Kokoro voices, bleeps and mouth shapes, and `audio.py` the music, effects and mix.

    npm install
    MODELS=<kokoro dir> RHUBARB=<rhubarb binary> ./build.sh   # VOICES=0 keeps the existing recordings
    python3 check.py                                          # length, loudness, freezes, bleeps, voice sync
    node render.mjs still shot.png 41 95                      # look at single moments
