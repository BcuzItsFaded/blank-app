import json, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
V={'N':('am_michael',.98,.93,'en-us'),'G':('af_bella',.88,.92,'en-us'),'X':('af_bella',.8,.84,'en-us'),'D':('am_fenrir',.8,.96,'en-us')}
L=[('1a','N','Christmas Eve. Daniel lived alone, in the house he inherited from his grandmother.'),('1b','N','At midnight, he noticed a beautifully wrapped present underneath his tree.'),('1c','N',"He hadn't put it there."),('1d','N','Attached was a handwritten note. To Daniel. From someone who misses you.'),
('2a','N','Inside was a photograph of himself as a child, sitting beside his grandmother on Christmas morning.'),('2b','N','But something was wrong.'),('2c','N','A tall, shadowy figure stood behind them, staring directly at the camera.'),('2d','N',"Daniel didn't remember anyone else being there."),
('3a','N','Suddenly, Christmas bells rang upstairs.'),('3b','N',"His grandmother's old bedroom had been locked since her funeral."),('3c','X','Daniel, sweetheart. Come open your presents.'),('3d','N','He froze. His grandmother had been dead for eleven years.'),
('4a','N','Daniel slowly climbed the stairs. The bedroom door was wide open.'),('4b','N','Beneath an ancient Christmas tree were dozens of unopened presents.'),('4c','N','Every single one had his name on it.'),('4d','X',"You've missed so many Christmases."),
('5a','N',"Daniel's phone began ringing. The caller was his grandmother."),('5b','G','Daniel, listen carefully. Whatever is inside that room... is not me.'),('5c','N','Behind him, the rocking chair stopped.'),
('6a','N',"A figure wearing his grandmother's Christmas sweater emerged from the darkness."),('6b','X',"Don't you want to spend Christmas with your family?"),('6c','N','Every present began shaking. Something inside them was whispering his name.'),
('7a','N','Daniel ran, and escaped into the snowy street.'),('7b','N','The house was completely dark. Except for one upstairs window.'),('7c','N','His grandmother stood there, silently shaking her head.'),('7d','N','Behind her, something much taller appeared.'),
('8a','N','The following Christmas Eve, a family moved into the abandoned house.'),('8b','N','Their little daughter discovered a present beneath the tree.'),('8c','N','Inside was a photograph of Daniel, sitting in an old rocking chair, surrounded by unopened gifts.'),('8d','N',"Attached was a handwritten note. Please don't open the bedroom door."),('8e','D','Merry Christmas, sweetheart.')]
R={}
for key,w,tx in L:
    v,sp,p,lg=V[w]; x,sr=k.create(tx,voice=v,speed=sp/p,lang=lg); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.012)[0]; x=x[max(0,a[0]-400):a[-1]+1200]; x=x/np.abs(x).max()*.9
    sf.write(f'voP/{key}.wav',x,sr); n=sr//24; e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x),n)]; m=np.percentile(e,92)
    R[key]=[w,round(len(x)/sr,2),tx,[round(min(1,q/m),2) for q in e]]
json.dump(R,open('voP/raw.json','w')); print(' '.join(f'{q}:{R[q][1]}' for q in R), sum(R[q][1] for q in R))
