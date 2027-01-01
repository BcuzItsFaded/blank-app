#!/bin/bash
# Full build: voices -> timeline -> audio + 4 parallel render parts -> the-planet-that-never-blinks.mp4
# needs: MODELS (dir with the two Kokoro files), RHUBARB (binary), SF2 (General MIDI soundfont); VOICES=0 keeps existing recordings
set -e; cd "$(dirname "$0")"; mkdir -p build/voice; SF2=${SF2:-/usr/share/sounds/sf2/FluidR3_GM.sf2}
[ "${VOICES:-1}" = 0 ] || python3 voices.py "$MODELS" "$RHUBARB"
node show.mjs --cues; P=${PARTS:-4}; pids=()
python3 audio.py "$SF2" & pids+=($!)
for i in $(seq 0 $((P-1))); do node render.mjs video build/p$i.mp4 $i $P & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
for i in $(seq 0 $((P-1))); do echo "file p$i.mp4"; done > build/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/parts.txt -i build/mix.wav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart the-planet-that-never-blinks.mp4
node render.mjs thumb thumbnail-dont-look-into-their-eyes.png
ls -la the-planet-that-never-blinks.mp4
