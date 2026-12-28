import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'D':('am_michael',1.0,.97,'en-us'),'J':('af_nova',1.0,1.0,'en-us'),'W':('af_nova',.88,.97,'en-us'),'B':('bm_george',1.06,.96,'en-gb'),'R':('af_sarah',1.05,1.0,'en-us')}
L=[('1a','J','Was that an earthquake?'),('2a','B','An unidentified colossal organism has entered a residential area. Remain indoors, and avoid unnecessary noise.'),('2b','D','Oh, my God...'),('3a','W',"Don't move."),
('4a','D',"What's he looking at?"),('4b','J',"I don't think he's here for us."),('5a','B','Residents must evacuate. A second organism has been detected.'),('6a','D','Jessica... get inside.'),
('7a','J','Was he protecting us?'),('7b','D','Then what was he protecting us from?'),('8a','R',"Authorities have found no evidence of the second creature reported during last night's incident."),('8b','D','We both saw it.'),('9a','J','David...')]
R={}
for key,w,tx in L:
    v,sp,p,lg=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p,lang=lg); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voK/{key}.wav',x,sr); n=sr//24; e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]
json.dump(R,open('voK/raw.json','w')); print(' '.join(f'{q}:{R[q][1]}' for q in R), sum(R[q][1] for q in R))
