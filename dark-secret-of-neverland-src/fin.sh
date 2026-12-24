cd "$(dirname "$0")"; set -e; N=dark-secret-of-neverland
for i in 0 1 2 3; do tail -qn1 r$i.log | grep -q done || { echo "part $i not done"; exit 1; }; done
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > l.txt; ffmpeg -y -v error -f concat -safe 0 -i l.txt -c copy raw.mp4
I=$(ffmpeg -hide_banner -i ../kok/mix45.wav -af loudnorm=print_format=summary -f null - 2>&1 | awk '/Input Integrated/{print $3}'); G=$(python3 -c "print(-15-($I))")
ffmpeg -y -v error -i ../kok/mix45.wav -af "volume=${G}dB,aresample=176400,alimiter=limit=0.7:level=false:attack=3:release=60,aresample=44100" -c:a aac -b:a 192k a.m4a
ffmpeg -y -v error -i raw.mp4 -i a.m4a -t 331 -vf "noise=alls=1:allf=t" -map 0:v -map 1:a -c:v libx264 -preset fast -crf 22 -maxrate 2150k -bufsize 4300k -pix_fmt yuv420p -c:a copy -movflags +faststart $N.mp4
ls -la $N.mp4
