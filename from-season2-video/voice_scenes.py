# narration placed on the script's own scene timecodes -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[(0,0,["Imagine being trapped in a town where human-looking monsters hunt you every night.","You finally discover how to keep them outside.","Then something even worse arrives.","Something that can kill you inside your dreams.","Welcome to Season Two of FROM."]),
(0,0,["The season begins with a bus full of unsuspecting passengers arriving in town.","Donna desperately tries to convince everyone to take shelter before sunset.","Unfortunately, several passengers refuse to believe her.","When darkness falls, the creatures emerge, and the newcomers quickly discover that the smiling strangers approaching them are anything but human."]),
(0,0,["Meanwhile, Tabitha discovers an enormous network of tunnels beneath the town.","Inside, she finds the creatures sleeping during daylight.","Victor helps her escape, but Tabitha begins seeing terrifying children who repeatedly chant a mysterious word.","Anghkooey.","And these children appear to be connected to the town's darkest secrets."]),
(0,0,["Elsewhere, Sheriff Boyd discovers an elderly man named Martin chained inside a mysterious dungeon.","Martin warns him that the creatures wandering through town are only the beginning.","Before dying, Martin scratches Boyd's arm, transferring something horrifying into his bloodstream.","Tiny worm-like creatures begin crawling beneath Boyd's skin."]),
(0,0,["When Boyd's son Ellis is stabbed, he desperately needs a blood transfusion.","But Boyd fears transferring the parasites into his son.","Instead, he walks outside, cuts open his hand and transfers the infected blood into one of the creatures.","Known as Smiley.","And for the first time, the survivors successfully kill one of these monsters."]),
(0,0,["During the autopsy, Kristi discovers something deeply unsettling.","The creature possesses human-like internal organs, but they're completely dried out.","The only remaining liquid is bile.","Even more disturbing, the parasites have disappeared.","And soon, an entirely new nightmare begins terrorizing the town."]),
(0,0,["Residents begin experiencing terrifying hallucinations involving cicadas and a mysterious music box.","Then a woman dies horribly inside her own home while sleeping.","The talismans offer no protection against this threat.","Boyd orders everyone to stay awake.","But eventually, three people fall into supernatural comas.","Julie, Marielle and Randall."]),
(0,0,["Boyd realizes he accidentally released something during his encounter with Martin.","He returns to the mysterious ruins and discovers Julie, Marielle and Randall chained inside the dungeon.","An apparition of his dead wife attempts to stop him.","Ignoring her, Boyd destroys the music box, releasing all three victims from their supernatural imprisonment."]),
(0,0,["Meanwhile, Jade enters the underground tunnels searching for answers about a symbol that's been haunting him.","He discovers seven children lying on stone slabs.","Above them, tangled tree roots form the exact symbol he's been seeing.","Elsewhere, Victor reveals that his mother once attempted to rescue children imprisoned inside a mysterious tower."]),
(0,0,["Determined to save the children, Tabitha travels through a magical tree and reaches a lighthouse.","At the very top, she encounters the mysterious Boy in White.","He apologizes before pushing her through the window.","But instead of dying, Tabitha wakes up in a hospital.","Outside her window is an ordinary city.","Somehow, she's escaped.","And the terrifying question is...","why did the Boy in White want her outside?"])]
from concurrent.futures import ThreadPoolExecutor
GAP={2:.22,3:.3,7:.25,11:.2,12:.3,20:.3,21:.45,31:.2,32:.2,43:.25,44:1.0,46:.2,47:.3,48:.35}
flat=[(si,l) for si,(_,_,ls) in enumerate(SC) for l in ls]
def chant():
    w=[]
    for v,sp,st in (('af_sky',.8,3.5),('af_nicole',.85,2.5),('af_bella',.78,4.5)):
        y=librosa.effects.trim(k.create('Ahng, koo-ee.',voice=v,speed=sp,lang='en-us')[0],top_db=38)[0]; w.append(librosa.effects.pitch_shift(y,sr=24000,n_steps=st))
    n=max(map(len,w)); o=np.zeros(int(n*1.0)+24000*2)
    for i,y in enumerate(w): o[i*1100:i*1100+len(y)]+=y*.5
    sf.write('chant.wav',o.astype(np.float32),24000); return o[:n+2400]
def say(l): return chant() if l=='Anghkooey.' else librosa.effects.trim(k.create(l.replace('Marielle','Mary-elle'),voice='am_michael',speed=1.31,lang='en-us')[0],top_db=38)[0]
cl=[say(l) for _,l in flat]
#.effects.trim(k.create(l.replace('Eye-Ra','Eye Rah'),voice='am_michael',speed=1.12,lang='en-us')[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=(1.0 if i==4 else 0.42) if last else GAP.get(i,0.13)
    if i+1==len(flat): g=2.2
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
out=np.concatenate(parts); print('END',round(t,2))
sf.write('voice.wav',out.astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:50])
