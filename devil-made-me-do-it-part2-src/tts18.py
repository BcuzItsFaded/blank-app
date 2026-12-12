import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
V={'N':('am_onyx',1.0),'D':('am_onyx',.78),'R':('am_onyx',.84),'L':('am_onyx',.9),'C':('am_fenrir',.82),'Q':('bm_george',.95),'P':('am_puck',.95)}
SC=[[('ti',None,2.2,0),('n1','N',"The moment I said yes, every light exploded.",.5),('n2','N',"My mother's corpse crawled across the ceiling.",.5),('n3','N',"Her skin began peeling away, revealing something underneath that wasn't human.",.4),('d1','D',"Your brother resisted me for seventeen years. You lasted three weeks.",.4),('n4','N',"It dropped directly onto me.",.1),('j1',None,2.2,0)],
[('n5','N',"I ran into the bathroom, and locked the door.",.4),('n6','N',"But my reflection wasn't moving with me.",.5),('n7','N',"It smiled.",.6),('n8','N',"Then it began tearing at its own face.",.4),('n9','N',"Blood poured from the mirror into the sink.",.4),('r1','R',"You're not in control anymore.",.4),('n10','N',"Suddenly, my reflection reached through the glass, and grabbed my throat.",.1),('gr',None,1.8,0)],
[('n11','N',"I woke up inside a stranger's house.",.4),('n12','N',"Blood covered my hands. The walls were splattered red.",.4),('n13','N',"Three lifeless bodies surrounded me.",.5),('n14','N',"I screamed.",.3),('n15','N',"But the sound coming from my mouth, was laughter.",.1),('la','L',"Ha. Ha ha ha. Ha ha ha ha ha!",.3),('n16','N',"Something inside me was enjoying this.",.2),('j2',None,1.4,0),('c1','C',"Look what you did!",.8)],
[('n17','N',"The police arrested me.",.4),('n18','N',"During questioning, the detective showed me security footage.",.4),('n19','N',"I watched myself walk through the house with a twisted smile.",.4),('n20','N',"But behind me stood a tall, black figure, with long, stretched fingers.",.5),('q1','Q',"Why did you do it?",.5),('n21','N',"I tried explaining everything. Instead, my mouth moved on its own.",.3),('d2','R',"The devil made me do it.",1.0)],
[('n22','N',"Years passed. The voice finally disappeared.",.5),('n23','N',"Then last night, my new cellmate woke up screaming.",.4),('n24','N',"Something inside the wall was whispering his name.",.4),('n25','N',"I tried warning him. But my jaw began cracking.",.4),('n26','N',"My eyes turned black.",.3),('n27','N',"Something forced me to crawl toward his bed.",.4),('d3','D',"Would you like me to make it stop?",.6),('c2','P',"Yes.",.4),('bo',None,3.0,0),('em',None,1.4,0),('d4','D',"Can I come into your house next?",.2),('j3',None,2.4,0)]]
TM={'s':[],'l':{},'d':{}}; t=0.6
for sc in SC:
    TM['s'].append(round(t,2))
    for key,v,txt,gap in sc:
        if v is None: d=txt
        else:
            s,sr=k.create(txt,voice=V[v][0],speed=V[v][1],lang='en-us'); sf.write(f'vo18/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(gap*.8 if v else 0)
TM['total']=round(t+1.5,1); json.dump(TM,open('vo18/timing.json','w'),indent=1); print(TM['s'],TM['total']); print({k:(TM['l'][k],TM['d'][k]) for k in TM['l']})
