# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["Imagine being paid to maintain a lighthouse, but being forbidden from looking inside its most important room.",
"Every night, your partner locks himself upstairs, removes his clothes and worships something inside the light.",
"And his previous assistant died after going insane."],
["Set in the 1890s, Ephraim Winslow arrives on a remote island off the coast of New England.",
"He's been hired to work alongside an elderly lighthouse keeper named Thomas Wake for four weeks.",
"But Wake immediately treats Winslow like a servant, forcing him to perform exhausting labor while reserving the lantern room exclusively for himself."],
["Winslow discovers a mysterious carving of a mermaid hidden inside his mattress.",
"Soon, he begins experiencing terrifying visions involving sea creatures, floating logs and a mysterious mermaid.",
"He also becomes increasingly suspicious of Wake, who appears completely obsessed with the lighthouse.",
"What exactly is he doing upstairs every night?"],
["A particularly aggressive one-eyed seagull repeatedly torments Winslow.",
"Wake warns him never to kill a seagull because sailors believe they carry the souls of dead seamen.",
"But Winslow eventually loses control and kills the bird.",
"Almost immediately, the wind changes direction, and a devastating storm approaches the island."],
["The ship scheduled to collect them never arrives.",
"Their food becomes contaminated, and both men begin drinking heavily.",
"Winslow believes they've been stranded for an additional day.",
"Wake claims it's already been weeks.",
"Their conversations become increasingly disturbing, alternating between friendship, affection, humiliation and violent arguments.",
"Neither man can distinguish reality from madness."],
["During a drunken confession, Winslow reveals that his real name is Thomas Howard.",
"The real Ephraim Winslow was his abusive supervisor during a logging job in Canada.",
"Howard deliberately allowed him to drown during an accident.",
"He then stole the dead man's identity, hoping to escape his past.",
"Those mysterious floating logs suddenly make sense."],
["Howard attempts to escape using a small boat, but Wake destroys it with an axe.",
"Moments later, Wake insists Howard destroyed the boat himself.",
"Howard also discovers what appears to be the severed head of Wake's previous assistant.",
"And inside Wake's secret logbook, he discovers another betrayal.",
"Wake has recommended firing him without pay."],
["Completely consumed by rage, Howard attacks Wake.",
"During the struggle, he hallucinates terrifying versions of the old man.",
"He forces Wake to behave like a dog before attempting to bury him alive.",
"But Wake escapes and attacks Howard with an axe.",
"Howard ultimately kills him and retrieves the keys to the forbidden lantern room."],
["Finally, Howard climbs to the top of the lighthouse.",
"The enormous rotating lens opens before him.",
"He reaches toward the mysterious light.",
"His expression changes from overwhelming pleasure to absolute terror.",
"He begins screaming uncontrollably before falling down the lighthouse stairs.",
"But the audience never discovers exactly what he saw."],
["In the final scene, Howard lies helpless on the rocks while seagulls consume his exposed organs.",
"This mirrors the Greek legend of Prometheus, who stole divine fire and was punished by having an eagle repeatedly consume his liver.",
"Howard stole the forbidden light.",
"And the creatures he was warned never to harm have become his executioners.",
"He finally discovered the secret.",
"And it destroyed him."]]
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
PH=lambda l:k.tokenizer.phonemize(l.replace('the 1890s','the eighteen nineties').replace('Ephraim','Eefrum'),'en-us')
if len(sys.argv)<2: [print(i,PH(l)) for i,(_,l) in enumerate(flat) if i in (3,10,26,27,46)]; sys.exit()
SP=float(sys.argv[1]); G=float(sys.argv[2])
GAP={1:.5,2:.8,9:.75,12:.7,16:.3,17:.3,18:.6,24:.45,25:.6,27:.45,42:.45,44:.45,45:.75,48:.5,49:.4,50:.6}
cl=[librosa.effects.trim(k.create(PH(l),voice='am_michael',speed=SP,lang='en-us',is_phonemes=True)[0],top_db=38)[0] for _,l in flat]
spk=sum(len(c) for c in cl)/24000; g0=sum(max(GAP.get(i,.65 if (i+1==len(flat) or flat[i+1][0]!=flat[i][0]) else .22),.65 if (i+1<len(flat) and flat[i+1][0]!=flat[i][0]) else 0) for i in range(len(flat)-1)); G=(179.6-.5-2.6-spk)/g0; print('speech',round(spk,1),'gap scale',round(G,2),file=sys.stderr)
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si; g=GAP.get(i,.65 if last else .22)*G
    if last and i+1<len(flat): g=max(g,.65*G)
    if i+1==len(flat): g=2.6
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['sc']+1,m['s'],m['e'],m['text'][:60])
