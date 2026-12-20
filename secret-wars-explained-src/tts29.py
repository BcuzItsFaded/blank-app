import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Nw, SUP, W, SG, P = ('am_michael',1.16), ('am_michael',.92), ('am_onyx',1.0), ('af_bella',.85), ('bm_george',.8), ('am_michael',1.2)
N, C, W, M, SD = ('am_michael',.98), ('bm_george',.9), ('af_bella',1.05), ('af_sky',1.0), ('am_onyx',.95)
N=('am_michael',1.1)
N=('am_michael',1.02)
SC=[
 (0.9,1.0,[('1a',N,"Secret Wars started in 1984. Jim Shooter wrote it, and Mike Zeck drew it.","Secret Wars started in 1984. Jim Shooter wrote it, and Mike Zeck drew it.",0),
  ('1b',N,"An all-powerful being called the Beyonder pulls heroes and villains from across Earth onto a patchwork planet called Battleworld, just to watch what they do.","An all-powerful being called the Beyonder pulls heroes and villains from across Earth onto a patchwork planet called Battleworld, just to watch what they do.",.5),
  ('1c',N,"The heroes and villains fight, and the series is remembered for Spider-Man getting his black costume.","The heroes and villains fight, and the series is remembered for Spider-Man getting his black costume.",.5)]),
 (0.8,1.0,[('2a',N,"Thirty-one years later, in 2015, Jonathan Hickman and Esad Ribitch brought the name back.","Thirty-one years later, in 2015, Jonathan Hickman and Esad Ribić brought the name back.",0),
  ('2b',N,"Parallel Earths start colliding in events called Incursions, and the survivors get stitched together into Battleworld.","Parallel Earths start colliding in events called Incursions, and the survivors get stitched together into Battleworld.",.5),
  ('2c',N,"Doctor Doom rules it.","Doctor Doom rules it.",.5),
  ('2d',N,"The event ended thirty-three of Marvel's most popular series, and its ideas still shape Marvel's current stories.","The event ended 33 of Marvel's most popular series, and its ideas still shape Marvel's current stories.",.7)]),
 (0.8,1.0,[('3a',N,"Battleworld stayed in the spotlight afterward, as a setting for smaller stories.","Battleworld stayed in the spotlight afterward as a setting for smaller stories.",0),
  ('3b',N,"In September 2025, Christos Gage and Marcus To launched a five-issue Battleworld miniseries, that brought back the planet's patchwork of worlds.","In September 2025, Christos Gage and Marcus To launched a five-issue Battleworld miniseries that brought back the planet's patchwork of worlds.",.5)]),
 (0.8,5.2,[('4a',N,"If you only read a few, start with the 1984 original for the roots,","If you only read a few, start with the 1984 original for the roots,",0),
  ('4b',N,"then Hickman's 2015 run for the big story.","then Hickman's 2015 run for the big story.",.3),
  ('4c',N,"The rest is tie-ins.","The rest is tie-ins.",.4)]),
]
TM={'s':[],'l':{},'d':{},'t':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,cap,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo29/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; TM['t'][key]=cap; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo29/timing.json','w'),indent=1,ensure_ascii=False); print(TM['s'],TM['total']); print(TM['l'])
