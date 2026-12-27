#!/bin/sh
# picture + mix -> shareable mp4: two-pass loudness to -14 LUFS, light denoise so the tape noise does not blow up the file
set -e
HERE=$(cd "$(dirname "$0")" && pwd); O="$HERE/out"
M=$(ffmpeg -hide_banner -nostats -i "$O/mix.wav" -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { printf '%s' "$M" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -y -loglevel error -i "$O/video.mp4" -i "$O/mix.wav" -vf hqdn3d=2:2:7:7 -c:v libx264 -preset fast -tune animation -crf 22 -maxrate 3800k -bufsize 7600k -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset),aresample=48000" \
  -c:a aac -b:a 224k -shortest -movflags +faststart "$O/black-eyed-children.mp4"
