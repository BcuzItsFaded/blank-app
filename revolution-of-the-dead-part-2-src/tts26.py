import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, Nw, SUP, W, SG, P = ('am_michael',1.16), ('am_michael',.92), ('am_onyx',.6), ('af_bella',.85), ('bm_george',.5), ('am_michael',1.2)
N, C, W, M, SD = ('am_michael',1.05), ('bm_george',.6), ('af_bella',1.1), ('af_sky',.6), ('am_onyx',.95)
SC=[
 (2.0,1.6,[('1a',N,"Part two. The dead did not kill me. I woke in a cellar, chained beside my daughter, my arm torn open.",0),('1b',N,"Black veins crawled from the wound toward my heart. They looked like ink.",.4),('1c',M,"Papa. Your hand is writing by itself.",.5),('1d',N,"The plague was never a curse. It was a page. And I was the one who had filled it.",.6)]),
 (1.2,1.6,[('2a',N,"Above us, the Committee barricaded the palace with every soldier left in Paris.",0),('2b',C,"Fire! Cut off their heads! Cut off every head!",.4),('2c',N,"They cut off a hundred heads. The bodies kept walking.",.6),('2d',N,"Soldiers fell. The walls ran red. By midnight, the Committee had stopped giving orders.",.7)]),
 (1.2,1.4,[('3a',N,"Then I understood the rule. The dead hunt a name, until it is struck from the page.",0),('3b',M,"Then strike them out, Papa. All of them.",.4),('3c',N,"Ten thousand names, in a ledger locked in the Tribunal. We ran through the catacombs, over bones, and worse.",.5),('3d',N,"Behind us, the dead were learning to run.",.8)]),
 (1.2,1.4,[('4a',N,"I tore through the ledger, scratching out name after name. With every stroke, the dead behind us fell.",0),('4b',N,"But the black veins reached my shoulder. My hand began to shake, and to hunger.",.5),('4c',M,"Papa. There is one more name. At the bottom.",.5),('4d',N,"Margot Leclerc. In Citizen Valois's handwriting. Insurance, in case I ever refused him.",.8)]),
 (1.2,4.4,[('5a',N,"A name can only be struck out by another name. I knew whose.",0),('5b',N,"I wrote my own, in the ink already in my veins. The dead turned from my daughter, and came for me.",.5),('5c',W,"PAPA!",.4),('5d',N,"At dawn, my daughter walked out of Paris. In her hand, she carried my quill.",1.2),('5e',N,"Every list has an author. Sooner or later, the ink asks for his name.",1.0)]),
]
TM={'s':[],'l':{},'d':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,gap in lines:
        a,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if not first: t+=gap
        first=False
        sf.write(f'vo26/{key}.wav',a,sr); d=round(len(a)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo26/timing.json','w'),indent=1); print(TM['s'],TM['total']); print(TM['l'])
