import json, soundfile as sf
from kokoro_onnx import Kokoro
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
# (window start, text, speed, pause-before)
L=[
 (0.5,"Imagine being buried for three thousand five hundred years, with your face frozen in what appears to be a terrifying scream.",1.28,0),
 (8.4,"In 1935, archaeologists excavating an ancient Egyptian tomb discovered the mummified body of an unidentified woman.",1.28,0),
 (16.4,"Her mouth was wide open, her eyes tightly closed, and her expression appeared to capture a moment of unimaginable agony.",1.28,0),
 (24.4,"Even stranger, her internal organs had not been removed, despite evidence that expensive embalming materials were used to preserve her body.",1.3,0),
 (32.4,"Researchers have suggested that a rare muscular reaction at the moment of death might explain her haunting expression. But this theory remains unproven.",1.3,0),
 (44.4,"Nobody knows exactly how she died, or what happened during her final moments.",1.25,0),
 (52.0,"Her name has been lost to history. Her secrets remain buried.",1.15,0),
 (56.0,"But thousands of years later, her silent scream continues to haunt the living.",1.2,0),
]
out=[]; prev=0
for i,(t,txt,sp,_) in enumerate(L):
    x,sr=k.create(txt,voice='bm_george',speed=sp,lang='en-gb'); d=len(x)/sr
    t=max(t if i<6 else prev+(1.3 if i==7 else .5),prev+.3)
    sf.write(f'audio/v{i}.wav',x,sr); prev=t+d
    out.append(dict(i=i,t=round(t,2),dur=round(d,2),sr=sr)); print(i,round(t,2),round(d,2),'end',round(prev,2))
json.dump(out,open('audio/voice.json','w'))
