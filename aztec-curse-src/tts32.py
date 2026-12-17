import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Y, P = ('am_michael',.95), ('am_adam',1.0), ('bm_lewis',.82)
T={'1a':"In 1502, an Aztec priest performed a forbidden ritual, believing it would grant his empire eternal protection. Instead, he awakened something that even the gods feared.",
'2a':"The sacrificed began breathing again. But they felt no pain, remembered no family, and possessed an endless hunger for human flesh.",
'3a':"By sunrise, entire neighborhoods had fallen. The city's greatest warriors fought back, only to watch their fallen brothers rise against them.",
'4a':"“Stay behind me. Whatever you hear, don't look back.”",
'5a':"“This is not a disease. Every soul taken by the curse becomes part of something greater.”",
'5b':"The dead were preparing a ritual of their own.",
'6a':"They weren't simply hunting the living. They were gathering enough souls to open a doorway into Mictlan, the underworld.",
'7a':"With civilization on the brink of destruction, Yaotl shattered the cursed idol. Across the city, the dead collapsed.",
'8a':"The empire eventually disappeared. The curse did not. It was simply waiting for someone to find it again."}
V={'1a':(N,.5),'2a':(N,16.0),'3a':(N,31.0),'4a':(Y,46.2),'5a':(P,61.0),'5b':(N,69.6),'6a':(N,76.0),'7a':(N,91.0),'8a':(N,106.0)}
SP={'1a':'Mictlan'}
TM={'s':[0,15,30,45,60,75,90,105],'l':{},'d':{},'total':120.0,'t':T}
for key,((v,sp),st) in V.items():
    txt=T[key].replace('“','').replace('”','').replace('Mictlan','Mick-tlan').replace('Yaotl','Yow-tl')
    a,sr=k.create(txt,voice=v,speed=sp,lang='en-us'); sf.write(f'vo32/{key}.wav',a,sr)
    TM['l'][key]=st; TM['d'][key]=round(len(a)/sr,2)
json.dump(TM,open('vo32/timing.json','w'),indent=1)
for key,st in TM['l'].items(): print(key,st,'->',round(st+TM['d'][key],1))
