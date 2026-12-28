import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'E':('am_fenrir',1.02,1.0,'en-us'),'L':('af_bella',1.02,1.02,'en-us'),'N':('am_puck',.88,.86,'en-us'),'R':('bf_emma',1.08,1.0,'en-gb')}
L=[('1a','E','Hey, did they change the cereal box?'),('1b','L','What are you talking about?'),('2a','L','Is somebody wearing a costume?'),('2b','N','Anybody hungry?'),
('3a','R','Residents are advised to remain indoors. Multiple sightings of an unidentified mascot have been reported throughout the neighborhood.'),('3b','N','Breakfast is almost ready.'),
('4a','L','Why are they looking at us?'),('5a','N','Meet our newest breakfast family!'),('5b','E',"We're getting out of here."),('6a','L',"We're driving in circles!"),('6b','N',"Don't forget the most important meal of the day."),
('7a','L',"He's turning the neighborhood into his commercial."),('7b','N',"The commercial isn't finished."),('8a','E','It was real. I know it was.'),('9a','N','See you tomorrow morning.')]
R={}
for key,w,tx in L:
    v,sp,p,lg=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p,lang=lg); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voM/{key}.wav',x,sr); n=sr//24; e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]
json.dump(R,open('voM/raw.json','w')); print(' '.join(f'{q}:{R[q][1]}' for q in R), sum(R[q][1] for q in R))
