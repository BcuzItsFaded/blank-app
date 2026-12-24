cd "$(dirname "$0")"; set -e
for i in 0 1 2 3; do tail -qn1 r$i.log | grep -q done || { echo "part $i not done"; exit 1; }; done
printf "file 'p%d.mp4'\n" 0 1 2 3 > l.txt; ffmpeg -y -v error -f concat -safe 0 -i l.txt -c copy raw.mp4
G=$(ffmpeg -hide_banner -i ../kok/mixL.wav -af loudnorm=print_format=summary -f null - 2>&1 | awk '/Input Integrated/{print -14.5-$3}')
ffmpeg -y -v error -i ../kok/mixL.wav -af "volume=${G}dB,aresample=176400,alimiter=limit=0.75:level=false:attack=3:release=60,aresample=44100" -c:a aac -b:a 192k a.m4a
ffmpeg -y -v error -i raw.mp4 -i a.m4a -t 124.5 -vf "noise=alls=2:allf=t" -map 0:v -map 1:a -c:v libx264 -preset fast -crf 20 -maxrate 5000k -bufsize 10000k -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4; ls -la out.mp4
