# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["An enormous dragon destroys an entire kingdom, massacres its inhabitants and claims a mountain filled with treasure.", "Years later, thirteen dwarves decide to reclaim their homeland.", "And the person who could determine their success is a tiny Hobbit who has never experienced an adventure."], ["Bilbo Baggins enjoys a peaceful life in the Shire until a mysterious wizard named Gandalf arrives.", "Soon, thirteen dwarves invade his home, led by Thorin Oakenshield, the rightful heir to the fallen kingdom of Erebor.", "They need someone small and quiet enough to infiltrate the dragon's mountain.", "A burglar."], ["Despite initially refusing, Bilbo joins the expedition.", "Their journey quickly becomes dangerous when three enormous trolls capture the group.", "Gandalf saves everyone by exposing the trolls to sunlight, transforming them into stone.", "Inside their treasure cave, Bilbo discovers a small Elven blade that will eventually become known as Sting."], ["Meanwhile, a terrifying Orc named Azog is hunting Thorin.", "Years earlier, Thorin severed Azog's arm during battle and believed him dead.", "But Azog survived.", "Now he intends to destroy Thorin's entire bloodline.", "The company escapes to Rivendell, where Elrond discovers instructions revealing a secret entrance into Erebor."], ["While crossing the Misty Mountains, the company is captured by goblins.", "Bilbo becomes separated from everyone and falls into an underground cavern.", "There, he discovers a mysterious golden ring belonging to a disturbing creature named Gollum.", "The two compete in a deadly game of riddles.", "If Bilbo loses, Gollum will eat him."], ["Bilbo accidentally discovers that wearing the ring makes him invisible.", "He escapes and has an opportunity to kill Gollum.", "Instead, he chooses mercy.", "Without realizing it, Bilbo has just spared the creature who will eventually play a crucial role in destroying the most dangerous object in Middle-earth."], ["Azog finally catches the company and nearly kills Thorin.", "But Bilbo charges forward, risking his own life to protect him.", "The Great Eagles arrive and rescue the survivors.", "Thorin, who previously doubted Bilbo's courage, finally accepts him as a member of their company."], ["In the distance, the travelers finally see the Lonely Mountain.", "But beneath an enormous mountain of gold, something begins moving.", "A gigantic eye opens.", "Smaug is awake.", "And inside Bilbo's pocket lies something considerably more dangerous than any dragon.", "The One Ring."]]
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
PH=lambda l:k.tokenizer.phonemize(l,'en-us')
if len(sys.argv)<2: [print(i,PH(l)) for i,(_,l) in enumerate(flat) if i in (3,4,8,9,11,16,23,30,36)]; sys.exit()
SP=float(sys.argv[1]); G=float(sys.argv[2])
GAP={0:.3,3:.35,5:.3,6:.4,17:.35,21:.45,29:.5,30:.3,32:.8}
cl=[librosa.effects.trim(k.create(PH(l),voice='am_michael',speed=SP,lang='en-us',is_phonemes=True)[0],top_db=38)[0] for _,l in flat]
spk=sum(len(c) for c in cl)/24000; g0=sum(max(GAP.get(i,.65 if (i+1==len(flat) or flat[i+1][0]!=flat[i][0]) else .22),.65 if (i+1<len(flat) and flat[i+1][0]!=flat[i][0]) else 0) for i in range(len(flat)-1)); G=(131.0-.5-2.0-spk)/g0; print('speech',round(spk,1),'gap scale',round(G,2),file=sys.stderr)
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si; g=GAP.get(i,.65 if last else .22)*G
    if last and i+1<len(flat): g=max(g,.65*G)
    if i+1==len(flat): g=2.0
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['sc']+1,m['s'],m['e'],m['text'][:60])
