import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
V={'C':('af_sky',.82),'H':('bm_george',.88),'D':('am_michael',.95),'G':('af_sky',.8),'B':('am_puck',.95),'M':('bf_emma',.86),'X':('am_liam',.92),'J':('af_bella',.92)}
# (key, voice or None, text-or-silence-seconds, gap after)
SC=[[('c1','C',"...thirty-three... thirty-four... thirty-five.",.9),('h1','H',"Daniel Cole, thirty-eight, promised his family ten minutes. This is the thirty-sixth time he's keeping that promise.",1.2)],
[('g1',None,8.0,0)],
[('st',None,5.5,0)],
[('hx',None,5.0,0),('fr',None,4.2,0),('d1','D',"Hello? It's Dad.",1.0),('gr','G',"The man who's ten minutes late...",.35),('bo','B',"...has been late for fifty years.",1.3),('d2','D',"It's okay. I'm not here to hurt you.",.8),('gs','G',"That's what you said last year.",1.0)],
[('ki',None,2.2,0),('d3','D',"Maggie, why are they afraid of me?",.6),('m1','M',"Because you don't age, Daniel. Everyone else does.",.5),('dr',None,3.4,0),('m2','M',"You keep leaving them behind. Now we keep them too.",.9),('x1','X',"Dad died in 2031. You came to the funeral. You sat in the back. You didn't know whose it was.",.9),('d4','D',"...Whose funeral?",1.0),('m3','M',"Yours. The man who raised us. He wasn't you. He was the one who stayed.",.7),('fl',None,2.4,0),('j1','J',"He's thirty-eight. He's always thirty-eight.",.5),('wb',None,2.6,0)],
[('g6',None,9.0,0)],
[('po',None,3.2,0),('h2','H',"Some men chase time. Others get chased by it, and learn the people they leave behind always finish the story without them.",.8),('su',None,4.0,0)]]
TM={'s':[],'l':{},'d':{}}; t=1.0
for sc in SC:
    TM['s'].append(round(t,2))
    for key,v,txt,gap in sc:
        if v is None: d=txt
        else:
            s,sr=k.create(txt,voice=V[v][0],speed=V[v][1],lang='en-us'); sf.write(f'vo15/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(gap if v else 0)
TM['total']=round(t+1.5,1); json.dump(TM,open('vo15/timing.json','w'),indent=1); print(TM['s'],TM['total']); print({k:(TM['l'][k],TM['d'][k]) for k in TM['l']})
