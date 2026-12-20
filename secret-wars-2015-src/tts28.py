import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Nw, SUP, W, SG, P = ('am_michael',1.16), ('am_michael',.92), ('am_onyx',1.0), ('af_bella',.85), ('bm_george',.8), ('am_michael',1.2)
N, C, W, M, SD = ('am_michael',.98), ('bm_george',.9), ('af_bella',1.05), ('af_sky',1.0), ('am_onyx',.95)
N=('am_michael',1.1)
N=('am_michael',1.16)
SC=[
 (0.9,.6,[('1a',N,"Forget the 1984 original, where heroes just fought on a weird planet for toy sales.","Forget the 1984 original, where heroes just fought on a weird planet for toy sales.",0),
  ('1b',N,"2015's Secret Wars is the story of how the entire Marvel multiverse actually died.","2015's Secret Wars is the story of how the entire Marvel Multiverse actually died.",.3),
  ('1c',N,"For months, alternate universes were colliding in events called Incursions. The rule was brutal: destroy the other Earth, or both realities are erased.","For months, alternate universes were colliding in events called “Incursions.” The rule was brutal: destroy the other Earth, or both realities are erased.",.3),
  ('1d',N,"Behind it all were the Beyonders, godlike beings running an experiment to wipe out existence.","Behind it all were the Beyonders — godlike beings running an experiment to wipe out existence.",.3)]),
 (0.6,.6,[('2a',N,"With the heroes failing to stop it, Doctor Doom stepped up. Teaming up with Doctor Strange and the Molecule Man,","With the heroes failing to stop it, Doctor Doom stepped up. Teaming up with Doctor Strange and the Molecule Man,",0),
  ('2b',N,"Doom confronted the Beyonders, stole their omnipotent power, and did the impossible: he saved what was left.","Doom confronted the Beyonders, stole their omnipotent power, and did the impossible: he saved what was left.",.1),
  ('2c',N,"Using fragments of dying universes, Doom stitched together a single patchwork planet called Battleworld.","Using fragments of dying universes, Doom stitched together a single patchwork planet called Battleworld.",.3),
  ('2d',N,"With Strange as his sheriff, Doom wiped everyone's memories of the old multiverse, and crowned himself God Emperor Doom.","With Strange as his Sheriff, Doom wiped everyone's memories of the old multiverse and crowned himself God Emperor Doom.",.3)]),
 (0.6,.6,[('3a',N,"There was just one problem. Doom couldn't save everything.","There was just one problem — Doom couldn't save everything.",0),
  ('3b',N,"A handful of survivors from the main universe, including Reed Richards, Black Panther, and Spider-Man, plus Miles Morales from the Ultimate Universe, escaped the end of reality in a life raft.","A handful of survivors — including Reed Richards, Black Panther, and Spider-Man, plus Miles Morales from the Ultimate Universe — escaped the end of reality in a “life raft.”",.2),
  ('3c',N,"When they woke up years later, and Doctor Strange helped them escape Doom's wrath, they sparked a full-scale rebellion across Battleworld's kingdoms, from Marvel Zombies to Thor cops.","When they woke up years later and Doctor Strange helped them escape Doom's wrath, they sparked a full-scale rebellion across Battleworld's kingdoms — from Marvel Zombies to Thor cops.",.3)]),
 (0.6,.6,[('4a',N,"In the final battle, Black Panther wielded an Infinity Gauntlet to distract Doom,","In the final battle, Black Panther wielded an Infinity Gauntlet to distract Doom,",0),
  ('4b',N,"while Reed Richards confronted him at the source of his power: the Molecule Man.","while Reed Richards confronted him at the source of his power: the Molecule Man.",.1),
  ('4c',N,"Knowing Doom's ego, Reed forced him to admit one truth: that Reed could have rebuilt the multiverse better.","Knowing Doom's ego, Reed forced him to admit one truth — that Reed could have rebuilt the multiverse better.",.3),
  ('4d',N,"Hearing that, Molecule Man stripped Doom's godhood, and handed the power to Reed.","Hearing that, Molecule Man stripped Doom's godhood and handed the power to Reed.",.3)]),
 (0.7,5.2,[('5a',N,"With his family's help, Reed rebuilt the entire Marvel multiverse from scratch,","With his family's help, Reed rebuilt the entire Marvel Multiverse from scratch,",0),
  ('5b',N,"folded Miles Morales into the main timeline,","folded Miles Morales into the main timeline,",.1),
  ('5c',N,"and even healed Doom's scarred face, giving Marvel a fresh start.","and even healed Doom's scarred face — giving Marvel a fresh start.",.1)]),
]
TM={'s':[],'l':{},'d':{},'t':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,cap,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo28/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; TM['t'][key]=cap; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo28/timing.json','w'),indent=1,ensure_ascii=False); print(TM['s'],TM['total']); print(TM['l'])
