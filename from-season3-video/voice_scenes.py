# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["After three seasons, we finally discover where the monsters came from, why they're immortal and what happened to the mysterious children.","And the truth is more disturbing than anyone imagined.","Here's FROM Season Three explained."],
["Tabitha awakens in a hospital in Camden, Maine.","Using an address inside Victor's lunchbox, she discovers his father, Henry.","She learns that Victor's mother, Miranda, experienced visions of the town before becoming trapped there.","But following a car accident, Tabitha and Henry return to the nightmare inside an ambulance."],
["Meanwhile, the town's food supply begins disappearing.","The monsters release the farm animals, deliberately luring residents outside.","Boyd and Tian-Chen become trapped inside the barn.","The creatures restrain Boyd and force him to watch as they torture Tian-Chen to death."],
["Fatima's pregnancy takes a horrifying turn.","She begins consuming rotten vegetables and human blood.","An ultrasound reveals no baby inside her.","Her behavior becomes increasingly violent, eventually leading her to kill Tillie.","Elgin, manipulated by a mysterious woman wearing a kimono, secretly imprisons Fatima inside a hidden cellar."],
["Julie enters mysterious ruins and discovers she can experience events from different points in time.","Remember when someone threw Boyd a rope while he was trapped inside the shaft?","That person was Julie.","She had unknowingly participated in the past."],
["Fatima finally gives birth.","The Kimono Woman takes the mysterious newborn into the underground tunnels.","Boyd follows and witnesses something impossible.","Smiley, the monster he killed in Season Two, is reborn.","Fatima reveals that the original townspeople sacrificed their own children in exchange for eternal life."],
["Jade discovers that the numbers inside the bottle tree represent musical notes.","When he plays the melody, the children appear.","Tabitha and Jade remember their previous lives.","They've repeatedly returned to save the sacrificed children, including their own daughter.","And the mysterious word Anghkooey means remember."],
["Without warning, a future version of Julie appears, desperately trying to save her father.","But a mysterious man dressed in yellow emerges in broad daylight and tears Jim's throat open.","And suddenly, even daylight is no longer safe."]]
GAP={0:.25,1:.3,9:.2,12:.2,18:.3,19:.25,20:.35,22:.3,25:.3,28:.3,30:.3,31:.3,32:.45,34:.3,35:.5}
SAY=lambda l:l.replace('Tian-Chen','Tyen Chen').replace('Anghkooey','Ahng-koo-ee').replace('Tillie','Tilly')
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
