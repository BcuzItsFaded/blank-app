import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'M':('am_fenrir',1.08,.97,'en-us'),'E':('af_heart',1.06,1.0,'en-us'),'Y':('am_onyx',1.05,1.02,'en-us'),'B':('bm_george',1.12,.96,'en-gb'),'C':('af_kore',1.0,1.0,'en-us'),'R':('af_sarah',1.08,1.0,'en-us')}
L=[('1a','B','A colossal creature has made landfall. All residents must evacuate immediately.'),('1b','M','Elena, grab the keys! Now!'),('2a','E','The freeway is completely blocked!'),('2b','M','Get down!'),
('3a','Y',"He's following something."),('3b','E','What could possibly attract that thing?'),('3c','Y',"There's an experimental energy facility underneath this town. He's reacting to its signal."),('4a','M','Move! Everybody, move!'),
('5a','Y',"The energy core won't shut down. Its emergency systems are damaged."),('5b','M','Then how do we get him away from here?'),('5c','Y','We can redirect the signal toward the ocean. Make him think the source is moving.'),('5d','E',"Whatever you're doing, do it fast."),
('6a','C','Energy transfer in progress.'),('6b','M','How much longer?!'),('6c','Y','Ten seconds!'),('7a','E','Our home...'),('7b','M',"We'll rebuild. Right now, we need to survive."),('8a','R','The creature has returned to the Pacific Ocean. Authorities believe the immediate threat has ended.'),('8b','Y',"That's impossible."),
('9a','E','What are those?'),('9b','Y',"The energy signal wasn't attracting him."),('9c','Y','It was waking them up.'),('9d','M','We need to leave. Again.')]
R={}
for key,w,tx in L:
    v,sp,p,lg=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p,lang=lg); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voD/{key}.wav',x,sr); n=sr//24; e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]
json.dump(R,open('voD/raw.json','w')); print(' '.join(f'{q}:{R[q][1]}' for q in R), sum(R[q][1] for q in R))
