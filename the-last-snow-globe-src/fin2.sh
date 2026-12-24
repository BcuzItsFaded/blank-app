cd "$(dirname "$0")"; set -e
for i in 0 1 2 3; do tail -qn1 r$i.log | grep -q done || { echo "part $i not done"; exit 1; }; done
printf "file 'p%d.mp4'\n" 0 1 2 3 > l.txt; ffmpeg -y -v error -f concat -safe 0 -i l.txt -c copy raw.mp4
V="-r 24 -c:v libx264 -preset fast -crf 20 -maxrate 3700k -bufsize 7400k -pix_fmt yuv420p -movflags +faststart"
ffmpeg -y -v error -threads 2 -i raw.mp4 -i cA.m4a -t 184.5 -vf "noise=alls=2:allf=t" -map 0:v -map 1:a $V -c:a copy final.mp4 &
ffmpeg -y -v error -threads 2 -i raw.mp4 -i lim.wav -filter_complex "[0:v]noise=alls=2:allf=t,split=3[a][b][c];[a]trim=0:95,setpts=PTS-STARTPTS[a1];[b]trim=98:180.65,setpts=PTS-STARTPTS[b1];[c]trim=181.85:183.9,setpts=PTS-STARTPTS[c1];[a1][b1][c1]concat=n=3:v=1,fade=t=out:st=179.35:d=0.3[v];[1:a]asplit=3[d][e][f];[d]atrim=0:95.1,asetpts=PTS-STARTPTS[d1];[e]atrim=97.9:180.65,asetpts=PTS-STARTPTS[e1];[f]atrim=181.65:183.9,asetpts=PTS-STARTPTS[f1];[d1][e1]acrossfade=d=0.2:c1=tri:c2=tri[g];[g][f1]acrossfade=d=0.2[h];[h]afade=t=out:st=179.2:d=0.45[o]" -map "[v]" -map "[o]" $V -c:a aac -b:a 256k shorts.mp4 &
wait
for f in final shorts; do ( echo "$f $(ffprobe -v error -show_entries format=duration,size -show_entries stream=nb_frames -of csv=p=0 $f.mp4 | tr '\n' ' ') decode errors: $(ffmpeg -v error -i $f.mp4 -f null - 2>&1 | wc -l)"
ffmpeg -hide_banner -nostats -i $f.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -hide_banner -nostats -i $f.mp4 -an -vf "scale=270:-2,blackdetect=d=0.1:pix_th=0.06,freezedetect=n=-60dB:d=0.7" -f null - 2>&1 | grep -E "black_start|freeze_(start|dur)" | cut -d']' -f2 ) > c_$f.txt & done; wait; cat c_final.txt c_shorts.txt
