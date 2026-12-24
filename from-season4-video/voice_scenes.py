# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["The survivors have spent years protecting themselves from monsters outside their homes.","But now, something far more dangerous is living among them, pretending to be human.","And before this season ends, their greatest protection will disappear."],
["Following Jim's brutal murder, a pastor and a mysterious woman named Sophia arrive in town.","But that night, Sophia secretly murders the pastor.","And we discover her terrifying identity.","She's actually the Man in Yellow, disguised as an ordinary survivor to infiltrate the community."],
["While searching for food, the survivors discover enormous straw dolls submerged inside a lake.","Eventually, the dolls come alive and attack, killing Roger.","Tabitha remembers them from a previous life and realizes something horrifying.","Someone's nightmares brought these creatures into existence."],
["After giving birth to Smiley, Fatima develops a strange connection with him.","When Kenny is cornered by the creature, Fatima manages to control it and saves his life.","But mysterious markings appear across her body.","And when Kristi examines her, she discovers something impossible.","Fatima should already be dead."],
["Jade recovers memories from his previous lives and discovers where the sacrificed children are buried.","He believes recovering their bones could finally save them.","But the Boy in White warns Victor against destroying the bottle tree above the burial chamber.","Boyd ignores the warning and proceeds with the mission."],
["Jade and Tabitha enter the tunnels and discover the children's remains.","When Boyd's group uproots the bottle tree, an earthquake strikes.","Darkness suddenly consumes the town.","Their escape ladder breaks, trapping them underground.","Meanwhile, Smiley enters the clinic and fatally attacks Marielle."],
["Boyd, Ellis and Fatima enter the tunnels to rescue Jade and Tabitha.","Using her supernatural connection, Fatima locates the creatures.","But to give everyone a chance to escape, she undergoes a horrifying transformation.","Fatima becomes one of the very monsters they've spent years running from."],
["After murdering Elgin, Sophia and Clara collect the town's protective talismans.","The Boy in White warns Sophia that she'll finally lose.","But Sophia throws the talismans into a mysterious tree.","And now, with darkness surrounding the town, the survivors have lost their greatest defense."]]
GAP={0:.3,1:.3,4:.25,5:.35,8:.25,9:.25,10:.3,14:.3,15:.45,20:.2,21:.25,23:.25,26:.3,27:.3,29:.3,30:.35,31:.35}
SAY=lambda l:l.replace('Marielle','Mary-elle')
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
import sys; SP=float(sys.argv[1])
cl=[librosa.effects.trim(k.create(SAY(l),voice='am_michael',speed=SP,lang='en-us')[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=0.5 if last else GAP.get(i,0.16)
    if i+1==len(flat): g=3.6
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:46])
