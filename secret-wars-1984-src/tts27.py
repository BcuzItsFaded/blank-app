import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Nw, SUP, W, SG, P = ('am_michael',1.16), ('am_michael',.92), ('am_onyx',1.0), ('af_bella',.85), ('bm_george',.8), ('am_michael',1.2)
N, C, W, M, SD = ('am_michael',.98), ('bm_george',.9), ('af_bella',1.05), ('af_sky',1.0), ('am_onyx',.95)
N=('am_michael',1.1)
SC=[
 (0.9,.6,[('1a',N,"In 1984, Marvel changed comics forever with Secret Wars.","In 1984, Marvel changed comics forever with Secret Wars.",0),
  ('1b',N,"A twelve-issue crossover literally created to sell action figures, that ended up delivering some of the most iconic moments in Marvel history.","A 12-issue crossover literally created to sell action figures, that ended up delivering some of the most iconic moments in Marvel history.",.3),
  ('1c',N,"It starts when a godlike cosmic entity called the Beyonder gets curious about human desire.","It starts when a godlike cosmic entity called the Beyonder gets curious about human desire.",.3),
  ('1d',N,"So he kidnaps Earth's greatest heroes, the Avengers, X-Men, Fantastic Four, and Spider-Man, along with their deadliest villains,","So he kidnaps Earth's greatest heroes — the Avengers, X-Men, Fantastic Four, and Spider-Man — along with their deadliest villains,",.3),
  ('1e',N,"and drops them onto a patchwork planet called Battleworld.","and drops them onto a patchwork planet called Battleworld.",.1)]),
 (0.6,.6,[('2a',N,"The Beyonder's rule is simple: Slay your enemies, and all that you desire shall be yours.","The Beyonder's rule is simple: “Slay your enemies, and all that you desire shall be yours.”",0),
  ('2b',N,"Chaos erupts immediately.","Chaos erupts immediately.",.3),
  ('2c',N,"Heroes clash with villains, and even each other, as the X-Men split off under Magneto.","Heroes clash with villains — and even each other — as the X-Men split off under Magneto.",.3),
  ('2d',N,"We get all-time classic feats, like the Hulk single-handedly holding up a hundred and fifty billion ton mountain range to keep the heroes from being crushed.","We get all-time classic feats, like the Hulk single-handedly holding up a 150-billion-ton mountain range to keep the heroes from being crushed.",.3)]),
 (0.6,.6,[('3a',N,"Meanwhile, after his classic red and blue costume gets shredded in battle, Spider-Man uses what he thinks is a fabric repair machine in an alien base.","Meanwhile, after his classic red-and-blue costume gets shredded in battle, Spider-Man uses what he thinks is a fabric-repair machine in an alien base.",0),
  ('3b',N,"Instead, it covers him in a sleek, living black suit that responds to his thoughts.","Instead, it covers him in a sleek, living black suit that responds to his thoughts.",.3),
  ('3c',N,"He has no idea yet, but he's just bonded with the alien symbiote that will eventually become Venom.","He has no idea yet, but he's just bonded with the alien symbiote that will eventually become Venom.",.4)]),
 (0.6,.6,[('4a',N,"While the heroes scramble to survive, Doctor Doom plays the long game.","While the heroes scramble to survive, Doctor Doom plays the long game.",0),
  ('4b',N,"When Galactus tries to devour Battleworld to escape, Doom uses the distraction to siphon Galactus's cosmic energy,","When Galactus tries to devour Battleworld to escape, Doom uses the distraction to siphon Galactus's cosmic energy —",.3),
  ('4c',N,"and then turns it directly on the Beyonder, stealing his omnipotent power for himself.","and then turns it directly on the Beyonder, stealing his omnipotent power for himself.",.15),
  ('4d',N,"For a brief moment, Doom becomes a god.","For a brief moment, Doom becomes a god.",.5)]),
 (0.7,5.2,[('5a',N,"Doom's own paranoia and the Beyonder's tricks ultimately cost him that power,","Doom's own paranoia and the Beyonder's tricks ultimately cost him that power,",0),
  ('5b',N,"and the heroes make it back to Earth, forever changed,","and the heroes make it back to Earth — forever changed —",.15),
  ('5c',N,"with Spider-Man unknowingly bringing Venom home with him.","with Spider-Man unknowingly bringing Venom home with him.",.1)]),
]
TM={'s':[],'l':{},'d':{},'t':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,cap,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo27/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; TM['t'][key]=cap; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo27/timing.json','w'),indent=1,ensure_ascii=False); print(TM['s'],TM['total']); print(TM['l'])
