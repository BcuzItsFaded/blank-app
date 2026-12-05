# per-line Kokoro narration with known line start times -> voice.wav + lines.json
# usage: python3 lines_voice.py [voice] [speed]   (reads script.txt, one line per sentence)
import soundfile as sf, numpy as np, librosa, sys, json
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
V=sys.argv[1] if len(sys.argv)>1 else 'am_michael'; S=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
lines=[l.strip() for l in open('script.txt') if l.strip()]
out=[np.zeros(int(24000*0.3))]; t=0.3; meta=[]
for l in lines:
    gap=0.45 if l.endswith(('.', '?', '!')) and len(l.split())<4 else 0.28
    a,sr=k.create(l,voice=V,speed=S,lang='en-us'); a,_=librosa.effects.trim(a,top_db=38)
    meta.append({'text':l,'s':round(t,2),'e':round(t+len(a)/sr,2)}); out+= [a, np.zeros(int(sr*gap))]; t+=len(a)/sr+gap
a=np.concatenate(out).astype(np.float32); sf.write('voice.wav',a,24000)
json.dump(meta,open('lines.json','w'),indent=0)
json.dump([{'w':'x','s':m['s'],'e':m['e']} for m in meta],open('words.json','w'))
print('length',round(len(a)/24000,2))
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:60])
