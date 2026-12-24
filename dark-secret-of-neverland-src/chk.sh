cd "$(dirname "$0")"; F=dark-secret-of-neverland.mp4
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,nb_frames -of csv $F
(echo decode errors: $(ffmpeg -v error -i $F -f null - 2>&1 | wc -l)) & (ffmpeg -hide_banner -i $F -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2) & (ffmpeg -hide_banner -i raw.mp4 -vf scale=480:-1,blackdetect=d=.1:pix_th=.05,freezedetect=n=-60dB:d=.8 -f null - 2>&1 | grep -E "black_start|freeze_") & python3 pops.py & wait
(ffmpeg -y -v error -ss 0 -i raw.mp4 -vf "select='not(mod(n-10\,32))',scale=384:-1,tile=8x16" -frames:v 1 -q:v 3 sA.jpg) & (ffmpeg -y -v error -ss 166 -i raw.mp4 -vf "select='not(mod(n-10\,32))',scale=384:-1,tile=8x16" -frames:v 1 -q:v 3 sB.jpg) & wait
