#!/bin/sh
# The Man Who Survived Two Atomic Bombs — one command: sh build.sh   (LIB = the Lemo-Opuscar library folder)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; O="$HERE/out"; mkdir -p "$O"; cd "$LIB"
[ -f "$HERE/voice/a1.wav" ] || { "$PY" "$HERE/voice/make_lines.py"; "$PY" "$HERE/voice/record.py"; }   # voice/words.json holds the word times of the recording in this folder
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$O/events.json"
[ -n "$SOUND_ONLY" ] || node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --q fast=1 --out "$O/video.mp4"
[ -n "$SOUND_ONLY" ] || { ffmpeg -y -v error -i "$O/video.mp4" -an -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p "$O/video_s.mp4"; }
"$PY" "$HERE/music/score.py"; "$PY" "$HERE/mix.py"
sh core/render/mux.sh "$O/video_s.mp4" "$O/mix.wav" "$O/muxed.mp4" 24 0
ffmpeg -y -v error -i "$O/video_s.mp4" -i "$O/muxed.mp4" -map 0:v -map 1:a -c copy -movflags +faststart "$HERE/two-bombs-one-line.mp4"   # the lighter picture, the mastered sound
"$PY" -c "import json;json.dump([dict(t0=e['t'],t1=e['t1'],text=e['text']) for e in json.load(open('$O/events.json'))['ev'] if e['type']=='cap'],open('$O/cues.json','w'))"
"$PY" core/render/srt.py "$O/cues.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 0 --q thumb=1 --size 1080x1920 --out "$O/thumb"; cp "$O"/thumb/*.jpg "$HERE/thumbnail.jpg"
