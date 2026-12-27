import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'C':('am_michael',1.02,1.03,'en-us'),'V':('af_heart',1.0,1.0,'en-us'),'M':('bm_fable',.86,.9,'en-gb'),'L':('bm_fable',.88,.93,'en-gb'),'R':('af_heart',.8,.84,'en-us')}
L=[('1a','V','Are you sure this is the right place?'),('1b','C',"The tickets said midnight. Maybe it's some secret horror attraction."),('1c','L','Welcome, our final two guests!'),
('2a','M','Two tickets. Two guests. Two new smiles!'),('2b','C',"So... where's everybody else?"),('2c','M',"They're waiting for the show."),
('3a','V',"Chris! Those aren't statues."),('3b','L','Remember, smiling is mandatory!'),
('4a','C','Vanessa... look at my face.'),('4b','R','Welcome home.'),('4c','M',"You're going to look wonderful in our parade!"),
('5a','V','Those clowns... were people.'),('5b','L','Five minutes until our midnight parade!'),
('6a','C',"That's our way out."),('6b','M','Leaving before the grand finale?'),
('7a','M','Nobody leaves without a smile!'),('7b','C','Vanessa! Pull that lever when we pass it!'),
('8a','M','Thank you for visiting!'),('8b','V',"Please tell me it's over."),('8c','C',"We're never coming back."),
('9a','V','Chris?'),('9b','M','The parade never ends.')]
R={}
for key,w,tx in L:
    v,sp,p,lg=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p,lang=lg); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voR/{key}.wav',x,sr); n=sr//24; e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]
json.dump(R,open('voR/raw.json','w')); print(' '.join(f'{q}:{R[q][1]}' for q in R), sum(R[q][1] for q in R))
