import json, soundfile as sf, re
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
P=json.load(open('vo24/paras.json')); TM={'l':{},'d':{},'sent':{}}; t=3.0
for i,p in enumerate(P):
    key='p%02d'%i; sents=re.split(r'(?<=[.?!:;])\s+',p); import numpy as np; parts=[]; st=[]
    tt=0
    for s in sents:
        a,sr=k.create(s,voice='am_michael',speed=1.05,lang='en-us'); st.append([round(t+tt,2),round(len(a)/sr,2),s]); parts.append(a); parts.append(np.zeros(int(sr*.32))); tt+=len(a)/sr+.32
    a=np.concatenate(parts[:-1]); sf.write(f'vo24/{key}.wav',a,sr); d=round(len(a)/sr,2)
    TM['l'][key]=round(t,2); TM['d'][key]=d; TM['sent'][key]=st; t+=d+.9
TM['total']=round(t+4.5,1); json.dump(TM,open('vo24/timing.json','w')); print(TM['total'], {k:TM['l'][k] for k in TM['l']})
