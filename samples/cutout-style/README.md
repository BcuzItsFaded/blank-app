# Paper-cutout style sample
- `cutout-sample.mp4`: 18 s, 1080x1920 style test (placeholder dialogue)
- `character-lineup.png`: poses, expressions, mouth shapes
- `rig.js`: puppets, props, backdrop. `scene.js`: shots and acting. `audio.py`: lip-sync timing and sound effects. `render.js`: frames (12 fps, stepped)

Voices: Kokoro (offline, `af_nova` and `bm_george`). Font: Lilita One (OFL).

    python audio.py <voice_wav_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest out.mp4
