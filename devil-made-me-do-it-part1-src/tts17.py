import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
V={'N':('am_onyx',.9),'W':('af_nicole',.75),'B':('am_echo',1.05),'D':('am_onyx',.78),'M':('af_bella',.88),'Y':('am_onyx',.9),'T':('af_bella',.8)}
SC=[[('ti',None,2.2,0),('n1','N',"My brother murdered our parents. When the police found him, he was laughing, and repeatedly smashing his forehead against the kitchen table.",.8),('n2','N',"During his trial, he only said five words.",.6),('n3','N',"The devil made me do it.",1.0),('n4','N',"Three weeks later, I discovered why.",1.0)],
[('n5','N',"Every night at three thirteen, something inside my closet whispered my name.",.2),('w1','W',"Nate... Nate...",.8),('n6','N',"One night, I finally looked inside.",.5),('cl',None,2.0,0),('n7','N',"There was nothing.",.6),('n8','N',"Then something breathed against my neck.",.2),('j1',None,2.4,0)],
[('n9','N',"I visited my brother in prison. His fingernails were missing, and dried blood covered his lips.",.6),('b1','B',"You hear him, don't you? Never answer him. Never say yes!",.4),('ch',None,2.2,0),('d1','D',"I'll see you tonight.",.2),('j2',None,2.2,0)],
[('n10','N',"That night, I recorded myself sleeping.",.4),('n11','N',"What I discovered made me vomit.",.8),('n12','N',"At exactly three thirteen, my body rose from the mattress.",.5),('n13','N',"My limbs twisted backward. Blood began dripping from my eyes.",.5),('n14','N',"Then I crawled toward the camera, on all fours.",.4),('n15','N',"My face pressed against the lens.",.4),('d2','D',"He's watching this right now.",.2),('j3',None,2.2,0)],
[('n16','N',"The prison called. My brother was dead.",.6),('n17','N',"Written in blood across his cell wall were the words:",.3),('n18','N',"He can imitate the dead.",1.0),('kn',None,2.0,0),('m1','M',"Sweetheart? Can I come in?",.7),('n19','N',"Without thinking, I answered.",.4),('ye','Y',"Yes.",.8),('dr',None,2.6,0),('cr',None,1.6,0),('m2','T',"Thank you.",.1),('j4',None,2.4,0)]]
TM={'s':[],'l':{},'d':{}}; t=0.6
for sc in SC:
    TM['s'].append(round(t,2))
    for key,v,txt,gap in sc:
        if v is None: d=txt
        else:
            s,sr=k.create(txt,voice=V[v][0],speed=V[v][1],lang='en-us'); sf.write(f'vo17/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(gap if v else 0)
TM['total']=round(t+1.5,1); json.dump(TM,open('vo17/timing.json','w'),indent=1); print(TM['s'],TM['total']); print({k:(TM['l'][k],TM['d'][k]) for k in TM['l']})
