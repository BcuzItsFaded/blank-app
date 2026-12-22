# narration placed on the script's own scene timecodes -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[(0,0,["Imagine being the most famous singer in the world, only to discover that your own manager believes you're worth more dead than alive.","And he's already figured out how to continue your career without you."]),
(0,0,["Welcome to Metropia, a futuristic city where humans and aliens live together.","Ray Gunn is a struggling private detective, working alongside his one-eyed alien partner, Eye-Ra.","One day, a wealthy businessman named Arnold Dom hires Ray to investigate his wife, international superstar Venus Nova."]),
(0,0,["Arnold claims Venus is cheating on him.","But Ray discovers something suspicious about the photographs.","A tiny heart-shaped tattoo reveals that the woman is actually Venus's professional double, Levity Love.","Arnold staged the entire affair to secure a massive divorce settlement."]),
(0,0,["Then Arnold is murdered.","And Venus becomes the prime suspect after publicly threatening to kill him.","Shortly afterward, Levity announces she's discovered Venus's biggest secret.","Before she can expose it, she's murdered too.","Ray discovers Venus beside her body."]),
(0,0,["Ray discovers that Venus has been using a special drug to conceal her alien features.","She's also been disguising herself as an ordinary woman named Red to escape her celebrity life.","Eventually, Venus reveals her alien identity during a concert, risking everything she's built."]),
(0,0,["But Venus never committed either murder.","The real killer is Barry Vogel, her manager and first husband.","Barry discovers that controversy increases her popularity.","His plan is to eliminate Venus and replace her with a digital replica that never ages, never complains and generates unlimited profits."]),
(0,0,["Ray realizes that the city's holographic advertisements have secretly been recording everyone.","He recovers surveillance data from Levity's apartment, exposing Barry as the murderer.","Barry falls to his death while attempting to escape.","But Venus has already seemingly died in a devastating flying-car explosion."]),
(0,0,["Except Venus survived.","Seconds before the explosion, Ray used an alien weapon to convert her body into particles and store her inside the gun.","He finally reassembles her at his cabin.","The world believes its biggest superstar is dead.","And Venus is finally free."])]
from concurrent.futures import ThreadPoolExecutor
GAP={0:0.35,9:0.55,12:0.5,17:0.5,24:0.9,25:0.6,27:0.45,28:0.7}
flat=[(si,l) for si,(_,_,ls) in enumerate(SC) for l in ls]
cl=[librosa.effects.trim(k.create(l.replace('Eye-Ra','Eye Rah'),voice='am_michael',speed=1.12,lang='en-us')[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=(1.5 if i==1 else 0.7) if last else GAP.get(i,0.26)
    if i+1==len(flat): g=3.2
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
out=np.concatenate(parts); print('END',round(t,2))
sf.write('voice.wav',out.astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:50])
