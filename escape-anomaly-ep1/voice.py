import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from script import LINES, VOICE
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
out=[]
for i,(id_,t,kind,text) in enumerate(LINES):
    v,sp=VOICE[kind]
    nxt=LINES[i+1][1] if i+1<len(LINES) else 179
    x,sr=k.create(text,voice=v,speed=sp,lang='en-us')
    d=len(x)/sr
    if t+d>nxt-0.25:
        sp2=min(1.3,sp*d/(nxt-0.25-t)); x,sr=k.create(text,voice=v,speed=sp2,lang='en-us'); d=len(x)/sr
    sf.write(f'audio/v{id_:02d}.wav',x,sr)
    out.append(dict(id=id_,t=t,kind=kind,dur=round(d,2),over=round(t+d-nxt,2)))
    print(id_,t,round(d,2),'OVER' if t+d>nxt else '')
json.dump(out,open('audio/voice.json','w'))
