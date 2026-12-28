import subprocess,math,json,sys,os
from concurrent.futures import ThreadPoolExecutor as T
D=json.load(open('tm.json'));N=list(D['m']);tot=D['total']
def rng(n): i=N.index(n); a=D['m'][n]; b=D['m'][N[i+1]] if i+1<len(N) else tot; return math.ceil(a*24-1e-6),math.ceil(b*24-1e-6)
P=[l.strip() for l in open('patched.txt')] if os.path.exists('patched.txt') else []
new=sys.argv[1:]; jobs=[]
for n in new:
    a,b=rng(n); k=max(1,min(4,(b-a)//25)); c=[a+(b-a)*i//k for i in range(k+1)]; jobs+=[(n,i,c[i],c[i+1]) for i in range(k)]
with T(4) as p: list(p.map(lambda j:subprocess.run(['node','render.js',f'z_{j[0]}_{j[1]}.mp4',str(j[2]),str(j[3])],check=True,stdout=subprocess.DEVNULL),jobs))
for n in new:
    k=[j for j in jobs if j[0]==n]; open('z.txt','w').write(''.join(f"file 'z_{n}_{j[1]}.mp4'\n" for j in k)); subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i','z.txt','-c','copy',f'q_{n}.mp4'],check=True)
P=sorted(set(P+new),key=N.index); open('patched.txt','w').write('\n'.join(P)+'\n' if P else '')
if not os.path.exists('raw.mp4'):
    open('l.txt','w').write(''.join(f"file 'p{i}.mp4'\n" for i in range(4))); subprocess.run('ffmpeg -y -v error -f concat -safe 0 -i l.txt -c copy raw.mp4',shell=True,check=True)
segs=[];cur=0
for i,n in enumerate(P):
    a,b=rng(n)
    if a>cur: segs.append(f'[0:v]trim=start_frame={cur}:end_frame={a},setpts=PTS-STARTPTS')
    segs.append(f'[{i+1}:v]setpts=PTS-STARTPTS'); cur=b
if cur<math.ceil(tot*24-1e-6): segs.append(f'[0:v]trim=start_frame={cur},setpts=PTS-STARTPTS')
g=';'.join(s+f'[s{k}]' for k,s in enumerate(segs))+';'+''.join(f'[s{k}]' for k in range(len(segs)))+f'concat=n={len(segs)}:v=1,noise=alls=2:allf=t[v]'
subprocess.run(['ffmpeg','-y','-v','error','-i','raw.mp4']+sum([['-i',f'q_{n}.mp4'] for n in P],[])+['-i','aA.m4a','-filter_complex',g,'-map','[v]','-map',f'{len(P)+1}:a','-r','24','-t',str(tot),'-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','4000k','-bufsize','8000k','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','final.mp4'],check=True)
