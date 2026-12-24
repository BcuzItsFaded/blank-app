import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'G':('bf_isabella',1.0,.95),'M':('bm_daniel',1.02,1.07),'Y':('bf_emma',.95,1.25),'A':('bm_george',.9,.9),'U':('bf_alice',.85,.82)}
L=[('1a','M','Goodnight, Miss Holloway. Merry Christmas.'),('1b','G','Lock the door behind you.'),('1c','G','Very funny, Milo. Go home.'),
('2a','G','We are closed.'),('2b','U','You have been closed for years.'),('2c','G','Who are you?'),('2d','U','I am everyone you forgot.'),
('3a','G','I know this room.'),('3b','U','Do you remember who gave you that present?'),('3c','G',"I... I can't."),('3d','Y','Why did you forget us?'),
('4a','G','Milo! Thank goodness!'),('4b','M',"I'm sorry, ma'am. Have we met?"),('4c','G','Somebody! Anybody! Look at me!'),('4d','U','You always wanted to be left alone. This is what it looks like.'),
('5a','G','These are my memories. I am disappearing from them.'),('5b','G','What happens when the snow stops falling?'),('5c','U','No one will ever say your name again.'),
('6a','A',"She mended this for me, the winter I lost my wife. She wouldn't take a penny."),('6b','U','One person still remembers your kindness.'),('6c','G','There must be something I can do!'),('6d','U','Then give someone a reason to remember you.'),
('7a','G',"Milo, I'm sorry. Not because it's Christmas. Because you deserved better."),('7b','M','Miss Holloway? You remembered where I live.'),('7c','U','Perhaps you are learning.'),
('8a','M','Merry Christmas, Miss Holloway!'),('8b','G','Greta. Please, call me Greta.'),('8c','G','Some memories save us. Others refuse to let us go.'),
('9a','G','No. It was over.'),('9b','U','Merry Christmas, Greta.')]
R={}
for key,w,tx in L:
    v,sp,p=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p,lang='en-gb'); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voS/{key}.wav',x,sr); n=sr//24; e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]
json.dump(R,open('voS/raw.json','w')); print(' '.join(f'{q}:{R[q][1]}' for q in R))
