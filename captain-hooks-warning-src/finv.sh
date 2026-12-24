cd "$(dirname "$0")"; set -e
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > l.txt; ffmpeg -y -v error -f concat -safe 0 -i l.txt -c copy raw.mp4
I=$(ffmpeg -hide_banner -i ../../kok/mix43.wav -af loudnorm=print_format=summary -f null - 2>&1 | awk '/Input Integrated/{print $3}'); G=$(python3 -c "print(-15-($I))")
ffmpeg -y -v error -i ../../kok/mix43.wav -af "volume=${G}dB,aresample=176400,alimiter=limit=0.7:level=false:attack=3:release=60,aresample=44100" -c:a aac -b:a 224k a.m4a
ffmpeg -y -v error -i raw.mp4 -i a.m4a -t 120 -vf "noise=alls=2:allf=t" -map 0:v -map 1:a -c:v libx264 -preset fast -crf 22 -maxrate 4000k -bufsize 8000k -pix_fmt yuv420p -c:a copy -movflags +faststart captain-hooks-warning-vertical.mp4 -map 0:v -vf "select='not(mod(n-12\,45))',scale=220:-1,tile=11x6" -frames:v 1 -q:v 3 sheet.jpg &
python3 ../pops.py & wait
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,nb_frames -of csv captain-hooks-warning-vertical.mp4
(ffmpeg -v error -i captain-hooks-warning-vertical.mp4 -f null - 2>&1 | wc -l) & (ffmpeg -hide_banner -i captain-hooks-warning-vertical.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2) & (ffmpeg -hide_banner -i captain-hooks-warning-vertical.mp4 -an -vf scale=480:-1,blackdetect=d=.1:pix_th=.05,freezedetect=n=-60dB:d=.8 -f null - 2>&1 | grep -E "black_start|freeze_" ) & wait
