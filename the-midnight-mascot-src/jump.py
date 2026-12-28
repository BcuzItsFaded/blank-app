import subprocess,numpy as np,json
D=json.load(open('tm.json')); c=sorted(D['m'].values()); W,H=90,160
b=subprocess.run(f'ffmpeg -v error -i final.mp4 -vf scale={W}:{H} -pix_fmt gray -f rawvideo -',shell=True,capture_output=True).stdout
f=np.frombuffer(b,np.uint8).reshape(-1,H,W).astype(float); d=np.abs(np.diff(f,axis=0)).mean((1,2)); print(len(f))
nm=lambda t:[n for n,v in D['m'].items() if v<=t+.02][-1]
for i in range(1,len(d)):
    t=(i+1)/24
    if d[i]>7 and min(abs(t-x) for x in c)>.07: print('jump',round(t,2),nm(t),round(t-D['m'][nm(t)],2),round(d[i],1))
for i in range(1,len(f)-1):
    p=np.abs(f[i+1]-f[i-1]).mean()
    if min(d[i-1],d[i])>4 and p<min(d[i-1],d[i])*.35: print('pop',i/24,nm(i/24))
