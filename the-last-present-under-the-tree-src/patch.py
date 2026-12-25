import subprocess,math
from concurrent.futures import ThreadPoolExecutor as T
R=[(9.6,12),(19.9,23.3),(86.2,90.2),(103.3,108.9),(111.7,114.4),(114.4,117)]
F=[(math.ceil(a*24-1e-6),math.ceil(b*24-1e-6)) for a,b in R]
def f(i): subprocess.run(['node','render.js',f'q{i}.mp4',str(F[i][0]),str(F[i][1])],check=True,stdout=subprocess.DEVNULL)
with T(4) as p: list(p.map(f,range(len(F))))
segs=[];cur=0
for i,(a,b) in enumerate(F):
    if a>cur: segs.append(f'[0:v]trim=start_frame={cur}:end_frame={a},setpts=PTS-STARTPTS')
    segs.append(f'[{i+1}:v]setpts=PTS-STARTPTS'); cur=b
segs.append(f'[0:v]trim=start_frame={cur},setpts=PTS-STARTPTS')
g=';'.join(s+f'[s{k}]' for k,s in enumerate(segs))+';'+''.join(f'[s{k}]' for k in range(len(segs)))+f'concat=n={len(segs)}:v=1,noise=alls=2:allf=t[v]'
subprocess.run(['ffmpeg','-y','-v','error','-i','raw.mp4']+sum([['-i',f'q{i}.mp4'] for i in range(len(F))],[])+['-i','aA.m4a','-filter_complex',g,'-map','[v]','-map',f'{len(F)+1}:a','-r','24','-t','161.5','-c:v','libx264','-preset','fast','-crf','20','-maxrate','4300k','-bufsize','8600k','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','final.mp4'],check=True)
