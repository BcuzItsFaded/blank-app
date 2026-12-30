# Whose Thought Is That?

A 104-second retro alien mind-invasion cartoon in the form of a 1960s public information film. Companion to `../counting-hour`, whose drawing and VHS engine (`film.js`) and `render.js` it reuses. Narration is Kokoro TTS (`am_michael`, with `af_nicole` as the thought).

    python voice.py <model_dir> vo && python sound.py vo mix.wav
    FILM=$PWD node ../counting-hour/render.js seg video.mp4 0 2496
    ffmpeg -i video.mp4 -i mix.wav -c:v copy -c:a aac -b:a 256k whose-thought-is-that.mp4

Setup is described in `../counting-hour/README.md`. Contains flickering light, static and frightening images.
