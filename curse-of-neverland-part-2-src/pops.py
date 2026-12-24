import subprocess,numpy as np,re
W,H=240,135
p=subprocess.run(['ffmpeg','-v','error','-i','raw.mp4','-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
F=np.frombuffer(p,np.uint8).reshape(-1,H,W).astype(np.float32); n=len(F)
d1=np.abs(F[1:]-F[:-1]).mean((1,2)); d2=np.abs(F[2:]-F[:-2]).mean((1,2))
print('one-frame flashes:',[(round((i+1)/24,2),round(float(d1[i]),1)) for i in range(n-2) if min(d1[i],d1[i+1])>2.0 and d2[i]<.45*min(d1[i],d1[i+1])])
med=np.array([np.median(d1[max(0,i-6):i+7]) for i in range(len(d1))])
print('jumps:',[round((i+1)/24,2) for i in range(len(d1)) if d1[i]>4 and d1[i]>4*med[i]+1])
# local pops: block-level spike without whole-frame cut
B=np.abs(F[1:]-F[:-1]).reshape(n-1,9,15,16,15).mean((2,4)); m=B.max((1,2))
mm=np.array([np.median(m[max(0,i-5):i+6]) for i in range(len(m))])
print('local:',[(round((i+1)/24,2),round(float(m[i]))) for i in range(len(m)) if m[i]>22 and m[i]>4*mm[i]+6 and d1[i]<=4])
