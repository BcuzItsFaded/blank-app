import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
V={'O':('bm_fable',.88),'H':('af_heart',.93),'W':('af_heart',.78),'B':('am_adam',.95),'A':('af_sarah',.95),'N':('af_jessica',1.0),'L':('af_sarah',1.05)}
SC=[[('in',None,6.5,0),('o1','O',"Evening, shoppers. Tonight's first story: a house that loves you far too much. Mind the wet floor.",1.4)],
[('lg',None,5.2,0),('h1','H',"Welcome home! I missed you so much I locked the doors.",.7),('b1','B',"Cute. Unlock them, please.",.9),('h2','H',"No.",.3),('db',None,3.4,0)],
[('fr',None,4.2,0),('h3','H',"Dinner! I made your favorite. I made the dog's favorite too.",.8),('n1','N',"Where is Biscuit?",.5),('ov',None,4.2,0),('n2','N',"He ate Biscuit!",.8),('h4','H',"I would never. I prepared Biscuit. There's a difference.",1.2)],
[('wl',None,5.0,0),('bt',None,3.0,0),('a2','A',"It took my hand!",.7),('h5','H',"I'm just keeping you together. Permanently.",1.0),('br',None,8.0,0)],
[('lw',None,4.0,0),('lf','L',"Ha ha ha ha ha ha!",.5),('b2','B',"We're out. We're alive.",.8),('sm',None,3.6,0),('h6','W',"Battery backup is at twelve percent. I'll wait.",1.0)],
[('o2','O',"Don't trust a house that loves you. See you at closing time.",1.0),('ec',None,6.0,0)]]
TM={'s':[],'l':{},'d':{}}; t=1.0
for sc in SC:
    TM['s'].append(round(t,2))
    for key,v,txt,gap in sc:
        if v is None: d=txt
        else:
            s,sr=k.create(txt,voice=V[v][0],speed=V[v][1],lang='en-us'); sf.write(f'vo16/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(gap if v else 0)
TM['total']=round(t+1.0,1); json.dump(TM,open('vo16/timing.json','w'),indent=1); print(TM['s'],TM['total']); print({k:(TM['l'][k],TM['d'][k]) for k in TM['l']})
