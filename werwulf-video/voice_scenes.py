# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["Imagine making a deal with the Devil to become a monster.", "Years later, you fall in love, start a family and desperately want your humanity back.", "The Devil agrees.", "But first, you must spend two more full moons killing innocent people."],
["Set in fourteenth-century England, Werwulf follows a mysterious man living with his wife and children.", "Every full moon, he transforms into a monstrous wolf.", "His wife knows about his condition and encourages him to feed exclusively on animals.", "But the Devil has other plans.", "He wants the man to hunt humans again."],
["Through flashbacks, we discover that the man experienced a horrifying childhood.", "An abusive friar imprisoned him inside a cave.", "After escaping and killing his captor, the starving child was brutally punished by villagers for stealing food.", "Consumed by hatred for humanity, he encountered the Devil disguised as a wolf.", "And willingly accepted the power to become a beast."],
["A coven transforms the boy into a werewolf, leaving him unable to speak to anyone except the Devil.", "Years later, the Devil asks why he suddenly wants his humanity back.", "The answer is simple.", "He's discovered love.", "His wife and children have given him something he never experienced growing up.", "A family."],
["Three hunters arrive under orders from the king to eliminate the wolves attacking livestock.", "Unaware that they're speaking to the creature itself, they invite the man to join their hunt.", "During the next full moon, he transforms and massacres several villagers.", "The Devil promises that after one more lunar cycle, he'll finally be free."],
["The hunters discover an elderly woman who claims her deceased husband suffered from an identical curse.", "Later, when the man visits her alone, she transforms into a younger woman and assaults him.", "She claims to embody multiple sins.", "Afterward, the Devil appears, mockingly questioning whether this is what the man considers love."],
["During the next full moon, the hunters prepare an elaborate trap.", "The werewolf destroys several of them before an experienced hunter manages to sever one of his front legs.", "By morning, the man returns to human form with a missing arm.", "He eventually kills the surviving hunter.", "Then something extraordinary happens.", "His voice returns."],
["For the first time since childhood, the man can speak to another human being.", "He returns home and tells his family that the curse has finally been lifted.", "But when the next full moon arrives, his body begins transforming again.", "The Devil has deceived him."],
["The man desperately runs away, hoping to protect his family.", "His wife follows him, only to discover that he's returned to their home.", "Their children are already dead.", "As she lies helpless before him, she tells him that she still loves him.", "And despite everything they've shared", "he kills her too."],
["The following morning, the man discovers that he cannot even end his own suffering.", "The Devil reveals that his soul was already lost.", "With his entire family destroyed, he finally embraces the Devil and retreats into the same cave where his childhood nightmare began.", "He spent his life trying to escape that darkness.", "And ended exactly where it started."]]
GAP={0: 0.3, 2: 0.45, 3: 0.6, 8: 0.6, 13: 0.6, 19: 0.6, 23: 0.6, 27: 0.6, 33: 0.6, 37: 0.6, 43: 0.6, 48: 0.6, 6: 0.3, 16: 0.3, 17: 0.45, 18: 0.6, 29: 0.35, 34: 0.5, 35: 0.8, 39: 0.75, 42: 0.8, 44: 0.55, 45: 0.9, 47: 0.6, 49: 0.4}
PH=lambda l:k.tokenizer.phonemize(l.replace('Werwulf','Werewolf'),'en-us')
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
import sys; SP=float(sys.argv[1])
cl=[librosa.effects.trim(k.create(PH(l),voice='am_michael',speed=SP,lang='en-us',is_phonemes=True)[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=GAP.get(i,0.5 if last else 0.13)*0.86
    if i+1==len(flat): g=2.2
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:46])
