#!/bin/sh
# Mux video + mix.wav with a manual two-pass loudnorm to -14 LUFS (works on ffmpeg 6; core/render/mux.sh wants ffmpeg 7).
# usage: sh master.sh video.mp4 mix.wav out.mp4
set -e
V="$1"; A="$2"; O="$3"
M=$(ffmpeg -hide_banner -nostats -i "$A" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | sed -n "s/.*\"$1\" *: *\"\([^\"]*\)\".*/\1/p"; }
IL=$(g input_i); TPk=$(g input_tp); LR=$(g input_lra); TH=$(g input_thresh); OF=$(g target_offset)
[ -n "$IL" ] || { echo "loudnorm pass 1 gave no numbers" >&2; exit 1; }
ffmpeg -y -hide_banner -loglevel error -i "$A" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$IL:measured_TP=$TPk:measured_LRA=$LR:measured_thresh=$TH:offset=$OF:linear=true,alimiter=limit=0.84:level=false" -ar 48000 out/mastered.wav
DV=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); DA=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/mastered.wav)
echo "video ${DV}s, mastered audio ${DA}s"
ffmpeg -y -hide_banner -loglevel error -i "$V" -i out/mastered.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -af apad -t "$DV" -movflags +faststart "$O"
ffmpeg -hide_banner -nostats -i "$O" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary:/,$p' | grep -E "I:|LRA:|Peak:"
