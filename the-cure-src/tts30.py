import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, E, K = ('am_michael',1.0), ('af_bella',1.0), ('af_sky',.85)
SC=[
 (1.8,1.4,[('1a',N,"The year is 2089. The outbreak has already won.",0),
  ('1b',E,"I'm not here to cure it. I'm here to strangle it in its crib.",.5),
  ('1c',N,"Doctor Elena Voss injects herself with the only living sample. Target: 2029. The pod's alarm screams. Carrier state. Asymptomatic.",.5),
  ('1d',N,"She crushes the alarm.",.4)]),
 (1.4,1.0,[('2a',N,"But the pod doesn't land in 2029. It lands in London. 1665.",0),
  ('2b',K,"Are you an angel?",.6),
  ('2c',E,"No. I'm the cure.",.5),
  ('2d',N,"Her hand shakes. She trips. The vial shatters, and the glass slices her palm. The boy grabs her wrist to steady her. Her blood smears into a scrape on his hand.",.5),
  ('2e',N,"Then he sucks his thumb.",.6),
  ('2f',E,"No. No, no, no.",.5)]),
 (1.0,1.0,[('3a',N,"The child convulses. Black bile pours from his mouth. His jaw unhinges with a wet crack.",0),
  ('3b',N,"And he bites.",.4)]),
 (1.0,1.0,[('4a',E,"Stay back! It's in his blood!",0),
  ('4b',N,"His mother runs to him. He tears out her throat.",.5),
  ('4c',N,"A man drives a pitchfork through the boy's back. The boy keeps crawling, up the shaft, teeth snapping, until he finds the man's face.",.6)]),
 (1.0,5.0,[('5a',N,"Elena runs for the pod. It won't open.",0),
  ('5b',E,"I only meant to save them.",.7),
  ('5c',N,"A bloody face rises over her shoulder.",.9),
  ('5d',N,"The Great Plague began three hundred and sixty-four years early.",2.6)]),
]
TM={'s':[],'l':{},'d':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo30/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo30/timing.json','w'),indent=1); print(TM['s'],TM['total']); print(TM['l'])
