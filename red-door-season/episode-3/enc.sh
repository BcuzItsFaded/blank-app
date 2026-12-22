rm -f p?.mp4
for i in 0 1 2 3; do ffmpeg -v error -y -threads 1 -framerate 30 -start_number $((i*1035)) -i full/%04d.jpg -frames:v 1035 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 24 -preset veryfast -maxrate 8M -bufsize 16M -colorspace bt709 -color_primaries bt709 -color_trc bt709 p$i.mp4 & done; wait
printf "file p%d.mp4\n" 0 1 2 3 > l.txt
ffmpeg -v error -y -f concat -i l.txt -i a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 138 -movflags +faststart red-door-episode-3.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -show_entries format=duration,size -of compact red-door-episode-3.mp4
ffmpeg -hide_banner -i red-door-episode-3.mp4 -vn -af volumedetect,ebur128 -f null - 2>&1 | grep -E "max_vol|I: " | tail -2
