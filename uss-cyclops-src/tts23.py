import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
L=[('a',"On March 4th, 1918, the U.S.S. Cyclops left Barbados for Baltimore, with about 300 people aboard, carrying manganese ore."),
('b',"It never arrived. No distress call was reported. No wreckage was found."),
('c',"During World War One, people feared a German attack. But the U.S. Navy later found no evidence that an enemy ship sank her."),
('d',"The strongest explanation is less mysterious. The Cyclops may have been vulnerable to a combination of heavy ore, a ship design built for coal, and rough seas."),
('e',"That theory fits the evidence, but no one can prove it."),
('f',"The ship has never been found. What do you think happened?")]
TM={'l':{},'d':{}}; t=.6
for key,txt in L:
    a,sr=k.create(txt,voice='am_michael',speed=1.12,lang='en-us'); sf.write(f'vo23/{key}.wav',a,sr); d=round(len(a)/sr,2)
    TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+.45
TM['total']=round(t+2.2,1); json.dump(TM,open('vo23/timing.json','w')); print(TM)
