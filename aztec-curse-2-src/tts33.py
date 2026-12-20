import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, S, Y, D = ('am_michael',.95), ('af_bella',1.0), ('am_adam',.88), ('am_onyx',.7)
T={'1a':"Three nights after the fragment was found, Doctor Daniel Reyes stopped answering his phone.",
'1b':"“Daniel? Are you here?”",
'2a':"Daniel was gone. Something ancient was wearing his face. And it was hungry.",
'3a':"By midnight, the curse reached the Metro. Every bite created another servant. A city of twenty-two million people began to fall.",
'4a':"“It's following the stone. It wants it back!”",
'5a':"“Five hundred years I have guarded this place. The idol was never destroyed. It was waiting for a vessel.”",
'6a':"Above the Zócalo, the sky tore open. The god of the dead had found its way home.",
'7a':"“Then let it come back. And let it end here.”",
'7b':"She did what the jaguar warrior had done. She returned the stone to the dark.",
'8a':"At dawn, the dead fell silent. But when they counted the bodies, one was missing."}
V={'1a':(N,.5),'1b':(S,8.6),'2a':(N,19.5),'3a':(N,31.0),'4a':(S,48.5),'5a':(Y,61.0),'6a':(N,76.5),'7a':(S,91.0),'7b':(N,96.5),'8a':(N,106.0)}
TM={'s':[0,15,30,45,60,75,90,105],'l':{},'d':{},'total':120.0,'t':T}
for key,((v,sp),st) in V.items():
    txt=T[key].replace('“','').replace('”','').replace('Zócalo','Soh-kah-lo')
    a,sr=k.create(txt,voice=v,speed=sp,lang='en-us'); sf.write(f'vo33/{key}.wav',a,sr)
    TM['l'][key]=st; TM['d'][key]=round(len(a)/sr,2)
json.dump(TM,open('vo33/timing.json','w'),indent=1)
for key,st in TM['l'].items(): print(key,st,'->',round(st+TM['d'][key],1))
