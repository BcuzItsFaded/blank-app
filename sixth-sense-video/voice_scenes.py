# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["What if the ghosts haunting you weren't trying to hurt you?","What if they needed your help?","In The Sixth Sense, a young boy sees the dead, and one psychologist tries to understand him.","But the biggest twist changes everything we've been watching."],
["Dr. Malcolm Crowe is a respected child psychologist who survives a shooting by a former patient.","Later, he begins treating Cole Sear, a lonely boy terrified by visions nobody else can see.","Cole eventually reveals his secret.","He can see dead people walking among the living.","At first, Malcolm searches for a psychological explanation.","But as he listens to an old recording from a previous patient, he hears a mysterious voice that forces him to reconsider."],
["Malcolm realizes Cole's ability could be used to help spirits who have unfinished business.","Cole gradually learns to listen instead of hiding.","One ghost leads him to evidence that she was poisoned, allowing her death to be understood.","As Cole becomes more confident, Malcolm struggles with his own problems.","His wife barely acknowledges him, and their marriage seems to be falling apart."],
["Here's the reveal.","Malcolm actually died during the shooting at the beginning of the movie.","He has been one of the ghosts Cole can see all along.","Malcolm finally understands why his wife hasn't been responding to him.","He remembers his injury and realizes he never survived."],
["The cleverest part is how the movie hides the truth in plain sight.","Malcolm rarely interacts directly with anyone besides Cole, and we interpret his wife's silence as marital tension.","By helping Cole accept his gift, Malcolm finds a way to let go himself.","For more movie recaps, hidden clues, and unforgettable twists, follow PlotTwistWith R&A.","Did you catch the twist before the ending?","Tell us in the comments."]]
GAP={0:.35,1:.4,3:1.75,6:.4,7:.35,9:.6,15:.9,14:.6,19:.65,16:.5,17:.5,18:.3,20:.25,22:.6,23:.4}
PH=lambda l:k.tokenizer.phonemize(l.replace('PlotTwistWith R&A','Plot Twist With R and A').replace('Dr.','Doctor').replace('Cole Sear','Cole Seer'),'en-us')
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
import sys; SP=float(sys.argv[1])
cl=[librosa.effects.trim(k.create(PH(l),voice='am_michael',speed=SP,lang='en-us',is_phonemes=True)[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=GAP.get(i,0.55 if last else 0.15)
    if i+1==len(flat): g=2.0
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:46])
