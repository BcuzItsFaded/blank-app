# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["You know Robin Hood as the legendary hero who stole from the rich and gave to the poor.","But in A24's terrifying version of the legend, Robin Hood is actually a murderer.","And the families of his victims are hunting him down."],
["In England, 1247, an elderly Robin Hood lives alone in the wilderness.","A young woman approaches him, seeking revenge for her murdered family.","Robin kills her and buries her alongside countless others who attempted the same thing.","Then an old friend returns.","Little John."],
["Little John needs Robin's help reclaiming his farm and rescuing his family.","Together, they attack the men occupying the property.","John's daughter, Margaret, survives.","His wife doesn't.","During the attack, Robin shoots a young boy named Hendrie to prevent him from warning the others.","The boy dies."],
["Hendrie's family retaliates, burning the farm and leaving Robin critically wounded.","Little John takes him to an isolated religious sanctuary.","There, a mysterious healer named Sister Brigid saves his life.","Robin conceals his identity, introducing himself as Randolph."],
["After Little John is killed, his daughter Margaret arrives at the sanctuary.","Robin takes responsibility for her, teaching her how to hunt and survive.","For perhaps the first time in years, he's using his abilities to protect someone.","But his past is about to catch up with him."],
["A dying man reveals himself as Guy of Gisbourne, Robin's former enemy.","He warns Robin never to reveal his identity to Sister Brigid.","Robin eventually confesses anyway.","And that's when he discovers the horrifying truth.","Years earlier, Robin burned Brigid's husband and children alive.","The woman who saved him was one of his victims."],
["Brigid briefly considers taking revenge.","But Robin, overwhelmed by the destruction he's caused, asks her to let him die through bloodletting.","When she offers to stop the bleeding, he refuses.","He can no longer live with the memories of the people he's destroyed."],
["Before dying, Robin tells Margaret a heroic version of his adventures with her father.","He gives her a bow and helps her release an arrow.","As it flies, Robin dies.","The murderer is gone.","But the legend of the hero lives forever."]]
GAP={1:.25,5:.2,6:.45,10:.3,11:.4,12:.35,24:.35,25:.3,26:.4,28:.3,30:.25,33:.4,34:.55,35:.45}
SAY=lambda l:l.replace('1247','twelve forty-seven').replace("A24's","A twenty-four's").replace('Gisbourne','Gizborn')
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
import sys; SP=float(sys.argv[1])
cl=[librosa.effects.trim(k.create(SAY(l),voice='am_michael',speed=SP,lang='en-us')[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=0.5 if last else GAP.get(i,0.16)
    if i+1==len(flat): g=2.2
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:46])
