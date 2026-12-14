import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Nw, SUP, W, SG, P = ('am_michael',1.16), ('am_michael',.92), ('am_onyx',1.0), ('af_bella',.85), ('bm_george',.8), ('am_michael',1.2)
SC=[
 (1.2,1.0,[('1a',N,"My first night working hospital security, my supervisor gave me one strange instruction.",0),('1b',SUP,"If Room 309 calls, disconnect the telephone.",.3),('1c',N,"The room had been sealed since 1987, when an entire medical team disappeared.",.4),('1d',N,"At midnight, my telephone rang. Room 309.",1.4)]),
 (1.4,3.0,[('2a',N,"A woman whispered through the telephone.",0),('2b',W,"Please help me. They won't stop operating.",.3),('2c',N,"Every monitor showed an abandoned operating room. A woman in a bloodstained gown stood under a flickering light.",.6),('2d',N,"Her head slowly twisted backward.",.5)]),
 (2.6,2.4,[('3a',N,"I rushed upstairs. Blood was leaking from underneath Room 309.",0),('3b',N,"Something inside was dragging metal instruments across the floor.",.4),('3c',SUP,"Help! Somebody help me!",.5),('3d',N,"I opened the door. He was lying on an operating table, surrounded by faceless surgeons.",.6),('3e',SG,"You're early for your appointment.",1.4)]),
 (2.0,2.6,[('4a',N,"I ran, but the hallway stretched endlessly. Every door opened into another operating room.",0),('4b',N,"Inside each room was a different version of me.",.3),('4c',P,"DON'T LET THEM PUT YOU TO SLEEP!",.8),('4d',N,"Something grabbed my shoulders. Everything went black.",.8)]),
 (1.6,4.4,[('5a',N,"I woke up strapped to an operating table. The calendar read December fourteenth, 1987.",0),('5b',N,"Every night, they operate. Every morning, my body heals.",.6),('5c',N,"And whenever a new guard arrives, they allow me one telephone call. Tonight, someone finally answered.",.6),('5d',Nw,"Please help me. They won't stop operating.",.8),('5e',SG,"Time for your next procedure.",1.4)]),
]
TM={'s':[],'l':{},'d':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo22/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo22/timing.json','w'),indent=1); print(TM['s'],TM['total']); print(TM['l'])
