import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'U':('am_onyx',.86,.86),'M':('bf_emma',1.0,.97),'O':('bm_george',1.0,.9),'W':('bf_lily',1.02,1.05),'D':('bm_fable',1.06,1.03),'A':('bm_lewis',.93,.95),'T':('af_sky',1.0,1.32),'Z':('af_nicole',.85,.8)}
L=[('1a','U','Four lamps lit. You left one dark.'),('1b','D',"That's impossible. That bell sank thirty years ago."),('1c','W','Then who is ringing it?'),
('2a','W','Five hooks. But there are only four of us.'),('2b','O','Who is standing next to Mara?'),('2c','U',"You promised you'd come back for me."),
('3a','O',"This is my handwriting. I don't remember writing it."),('3b','M','Someone took our memories.'),
('4a','M','Lamps up, keepers! We are leaving!'),('4b','U','Do you remember me now?'),
('5a','A','I rang that bell every night. Nobody answered.'),('5b','D',"Time runs differently down here. It wasn't thirty years for him. It was centuries."),
('6a','M','Join your lamps! We can open the way home.'),('6b','M','Ansel. Your name is Ansel. Come home.'),('6c','A',"You still don't understand."),
('7a','A',"I wasn't calling for a rescue. I was warning you."),('7b','D','Closing it! Now!'),('7c','A',"Thank you. It's finally over."),
('8a','T','One. Two. Three. Four. Five.'),('8b','T','Six.'),('8c','M','Tick. There are only five of us.'),('8d','Z','Thank you for holding the door.')]
R={}
for key,w,tx in L:
    v,sp,p=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p if p else sp,lang='en-gb' if v[0]=='b' else 'en-us')
    x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voL/{key}.wav',x,sr); n=int(sr/24); e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]; print(key,R[key][1],tx)
json.dump(R,open('voL/raw.json','w'))
