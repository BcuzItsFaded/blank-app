# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["The American government secretly created three super soldiers capable of seeing in darkness, surviving devastating injuries and killing without hesitation.","But during a military experiment, all three suddenly suffer cardiac arrest.","At least, that's what the scientists believe."],
["Inside a secret facility in New Mexico, a former Nazi scientist has been experimenting on three men.","The Butcher, Cockroach and Crybaby.","They've deliberately slowed their heart rates to fake their deaths.","When the researchers approach, the soldiers awaken, massacre everyone inside and escape."],
["Meanwhile, a former Army sniper named Celeste lives with her young daughter, Daisy, at a nearby trailer park.","After slaughtering everyone at a truck stop, the three soldiers arrive in their neighborhood.","Within minutes, an ordinary community becomes a battlefield."],
["The government sends an operative named Cyrus to investigate.","But instead of rescuing the civilians, he's ordered to observe the massacre.","Why?","Because these soldiers were specifically designed to attack civilian populations.","And the government wants to see how effective they really are."],
["With help from a Vietnam veteran named Josiah, Celeste fights to protect her daughter.","She eventually kills Cockroach.","But while escaping inside a police cruiser, Crybaby attacks from inside the passenger seat.","The officer manages to shoot him before crashing, killing them both.","Only one super soldier remains."],
["The Butcher removes his mask, revealing someone Celeste recognizes.","Years earlier, they served together in the military.","He challenged her to a fight, believing she would be an easy opponent.","Instead, she humiliated him.","And despite everything the experiments changed, he never forgot that defeat."],
["Armed with a meat cleaver and fire axe, the Butcher charges toward Celeste.","She grabs a chainsaw, severs his leg and finally kills him.","Against impossible odds, Celeste saves her daughter.","But the real villains are still alive."],
["Cyrus offers the survivors new lives in exchange for their silence.","Meanwhile, the woman controlling the experiment declares the operation a success.","Despite losing all three soldiers, the program has demonstrated their destructive potential.","And the survivors?","They're still being watched."]]
GAP={0:.3,1:.35,3:.25,4:.25,8:.25,11:.3,12:.4,14:.2,20:.3,23:.3,25:.3,27:.3,29:.2,31:.35,32:.35}
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
import sys; SP=float(sys.argv[1])
cl=[librosa.effects.trim(k.create(l,voice='am_michael',speed=SP,lang='en-us')[0],top_db=38)[0] for _,l in flat]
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
