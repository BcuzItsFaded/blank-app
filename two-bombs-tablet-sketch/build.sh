#!/bin/sh
# The Man Who Survived Two Atomic Bombs (Tablet Sketch Explainer) — one command: sh build.sh   (LIB = the Lemo-Opuscar library folder)
# SOUND_ONLY=1 keeps the rendered picture and redoes the sound.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; O="$HERE/out"; mkdir -p "$O"; cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$O/events.json"
[ -n "$SOUND_ONLY" ] || { node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --out "$O/video.mp4"; ffmpeg -y -v error -i "$O/video.mp4" -an -c:v libx264 -preset fast -crf 25 -pix_fmt yuv420p "$O/video_s.mp4"; }
"$PY" "$HERE/music/score.py"; "$PY" "$HERE/mix.py"
sh core/render/mux.sh "$O/video_s.mp4" "$O/mix.wav" "$O/muxed.mp4" 24 0
ffmpeg -y -v error -i "$O/video_s.mp4" -i "$O/muxed.mp4" -map 0:v -map 1:a -c copy -movflags +faststart "$HERE/two-bombs-tablet-sketch.mp4"   # the lighter picture, the mastered sound
"$PY" -c "import json;json.dump([dict(t0=e['t'],t1=e['t1'],text=e['text']) for e in json.load(open('$O/events.json'))['ev'] if e['type']=='cap'],open('$O/cues.json','w'))"
"$PY" core/render/srt.py "$O/cues.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 0 --q thumb=1 --size 1080x1920 --out "$O/thumb"; cp "$O"/thumb/*.jpg "$HERE/thumbnail.jpg"
ffmpeg -y -v error -ss 176.5 -i "$HERE/two-bombs-tablet-sketch.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
