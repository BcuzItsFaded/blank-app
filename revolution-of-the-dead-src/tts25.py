import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Nw, SUP, W, SG, P = ('am_michael',1.16), ('am_michael',.92), ('am_onyx',1.0), ('af_bella',.85), ('bm_george',.8), ('am_michael',1.2)
N, C, W, M, SD = ('am_michael',.98), ('bm_george',.9), ('af_bella',1.05), ('af_sky',1.0), ('am_onyx',.95)
SC=[
 (2.4,2.6,[('1a',N,"Paris, 1794. My job was simple. Every night, I copied the names of the condemned.",0),('1b',N,"Every morning, the carts carried them to the guillotine.",.4),('1c',C,"Faster, Citizen Leclerc. The Republic has many enemies.",.5),('1d',N,"Then, one foggy morning, the carts came back.",1.8)]),
 (2.0,2.6,[('2a',N,"The condemned climbed down. Pale. Silent. Their eyes glowing in the fog.",0),('2b',N,"They walked past the soldiers, past the crowds, straight into the city.",.4),('2c',N,"Each one was searching for something.",.4),('2d',W,"They're coming for the ones who signed!",1.2)]),
 (1.6,2.4,[('3a',N,"They broke down a judge's door. Then a prosecutor's.",0),('3b',N,"And I understood. They were hunting every name on my lists. Written in my hand.",.5),('3c',C,"Then write new names, Leclerc! Feed them our enemies!",.6),('3d',N,"So I wrote. Neighbors. Rivals. Strangers. And the dead obeyed.",.5)]),
 (1.6,2.2,[('4a',N,"By dawn, the dead filled every street. I took my daughter and ran for the city gate.",0),('4b',M,"Papa, why do they keep looking at you?",.5),('4c',N,"I had one last list. The whole Committee. Every name but mine.",.5),('4d',N,"The dead turned toward the palace. We were free.",.5)]),
 (1.8,5.0,[('5a',N,"But at the gate, they turned around.",0),('5b',N,"They were never following the names. They were following the ink.",.6),('5c',N,"Every name I wrote led them one step closer to the hand that wrote it.",.5),('5d',M,"Papa. They're here.",1.4),('5e',N,"In a reign of terror, the monsters aren't the ones who rise. They're the ones who keep the list.",2.4)]),
]
TM={'s':[],'l':{},'d':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo25/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo25/timing.json','w'),indent=1); print(TM['s'],TM['total']); print(TM['l'])
