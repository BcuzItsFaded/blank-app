import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, E, Ew, CR, MOM = ('am_onyx',.92), ('af_heart',1.0), ('af_heart',.86), ('bm_fable',.78), ('af_nicole',.8)
# (scene start, [(key, voice, text, offset-in-scene)])
SC=[(0,[('1a',N,"The breathing underneath Emily's bed wasn't hers.",1.4),('1b',N,"And tonight, it was getting louder.",5.3)]),
 (8,[('2a',E,"Hello?",3.2),('2b',CR,"Don't look.",8.6)]),
 (20,[('3a',N,"She should have listened.",3.4)]),
 (32,[('4a',CR,"QUIET!",2.6)]),
 (40,[('5a',CR,"It'll hear you.",4.0),('5b',Ew,"What will?",7.2)]),
 (55,[('6a',MOM,"Emily? It's Mom.",4.2),('6b',Ew,"My mother's dead.",8.0)]),
 (68,[('7a',MOM,"Sweetheart... let me see your face.",2.4)]),
 (82,[('8a',MOM,"Have you been feeding my little pet?",3.6)]),
 (95,[('9a',MOM,"Found you.",7.0)]),
 (108,[('10a',Ew,"Whatever you do... don't open the door.",4.6)])]
TM={'s':[s for s,_ in SC],'l':{},'d':{}}
for s,lines in SC:
    for key,(v,sp),txt,off in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        sf.write(f'vo21/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(s+off,2); TM['d'][key]=d; print(key,s+off,d,round(s+off+d,2))
TM['total']=120.0; json.dump(TM,open('vo21/timing.json','w'),indent=1)
