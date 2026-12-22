# narration placed on the script's own scene timecodes -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[(0.35,12,["Imagine being an astronaut, looking outside your space station and discovering that Earth has completely disappeared.","That's exactly what happens to these seven scientists after an experiment goes horribly wrong."]),
(12,27,["It's 2028, and Earth is running out of energy.","Nations are preparing for war.","Humanity's last hope is a particle accelerator aboard the Cloverfield space station, capable of producing unlimited energy.","But one man warns that activating it could tear reality apart."]),
(27,42,["After two years of failed attempts, the machine finally activates.","Then it overloads.","Earth disappears, their navigation equipment goes missing, and the astronauts hear screaming coming from inside a wall.","They discover a woman physically fused with the station's electrical wiring."]),
(42,58,["Things become even more disturbing.","One astronaut dies when hundreds of worms burst from his body.","Another loses his arm inside a wall.","But somehow, the severed arm remains alive, and writes a message telling them to examine their dead crewmate.","Inside him, they discover their missing navigation device."]),
(58,73,["When they finally locate Earth, they receive an impossible news report.","Their space station crashed two days ago.","They realize the accelerator transported them into a parallel universe.","The mysterious woman, Jensen, belongs to this reality's version of their crew."]),
(73,91,["Ava discovers that her children, who died in a fire in her universe, are still alive here.","She considers staying.","But Jensen betrays the survivors, determined to keep the accelerator and save her own world.","Ava fights back, ejecting Jensen into space, then sends her alternate self a warning to protect her children."]),
(91,105,["Only Ava and Schmidt survive.","They successfully restart the accelerator and return to their original universe.","They've finally solved humanity's energy crisis.","But when Ava's husband discovers they're returning to Earth, he desperately begs mission control to stop them."]),
(105,120,["As their capsule descends, an enormous monster rises above the clouds.","The experiment may have unleashed creatures across different dimensions, even into the past.","Meaning humanity's attempt to save its future,","may have caused the nightmare of Cloverfield, in 2008."])]
from concurrent.futures import ThreadPoolExecutor
GAP={6:0.45,7:0.7,10:0.4,16:0.6,20:0.7,23:0.6,28:0.45,29:0.55}   # extra dramatic pauses after a line
flat=[(si,l) for si,(_,_,ls) in enumerate(SC) for l in ls]
cl=[librosa.effects.trim(k.create(l,voice='am_michael',speed=1.12,lang='en-us')[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=0.75 if last else GAP.get(i,0.26)
    if i+1==len(flat): g=4.2
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
out=np.concatenate(parts); print('END',round(t,2))
sf.write('voice.wav',out.astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:50])
