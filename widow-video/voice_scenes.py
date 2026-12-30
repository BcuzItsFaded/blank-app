# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["Imagine living on an island where anyone born there can never leave, terrifying legends come to life, and every time a mysterious church bell rings, someone has to die.", "Welcome to Widow's Bay."], ["Located forty miles off the coast of New England, Widow's Bay is a struggling island community.", "Mayor Tom Loftis desperately wants to transform it into a tourist destination.", "Despite warnings from superstitious residents, he successfully attracts visitors.", "Then a mysterious fog arrives, and everything begins going terribly wrong."], ["A missing fisherman returns with completely white eyes before attacking Tom.", "A chained church bell mysteriously rings nine times.", "And inside a supposedly haunted inn, Tom befriends a mysterious stranger.", "But when he checks the security footage, he discovers he spent the evening talking to absolutely nobody."], ["The story takes us back to 1702.", "The island's founder, Richard Warren, made a supernatural agreement with a demonic entity to protect his struggling colony.", "In exchange for survival, the island demanded human sacrifices.", "When the townspeople discovered his secret, they buried him alive."], ["In the present, a local man named Wyck discovers Richard's grave and digs him up.", "And somehow, after more than three hundred years underground, Richard is still alive.", "His supernatural agreement granted him immortality.", "Meanwhile, the island's terrifying creatures continue returning, and a devastating storm approaches."], ["Tom discovers that his elderly assistant, Ruth, is supposedly the last surviving descendant of Richard Warren.", "Believing eliminating the bloodline could end the curse, Tom secretly poisons her tea.", "But before she dies, Ruth reveals a horrifying family secret.", "She's the biological mother of Tom's deceased wife."], ["That means Tom's own son, Evan, is the last surviving descendant.", "And there's something even worse.", "The town's authorities have secretly continued sacrificing people for generations.", "Beneath the emergency shelter lies a hidden chamber containing an entrance to whatever lives underneath the island."], ["When a custodian named Kenny is accidentally trapped inside the chamber, something drags him underground.", "The storm immediately stops.", "Everyone believes they're safe.", "Then the church bell rings again.", "Eight times.", "The island has accepted its first sacrifice.", "And it still wants eight more."]]
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
PH=lambda l:k.tokenizer.phonemize(l.replace("1702","seventeen oh two").replace("Wyck","Wick"),'en-us')
if len(sys.argv)<2: [print(i,PH(l)) for i,(_,l) in enumerate(flat) if i in (1,4,11,14,15,30)]; sys.exit()
SP=float(sys.argv[1]); G=float(sys.argv[2])
GAP={0:.45,19:.4,28:.4,29:.6,30:.55,31:.6}
cl=[librosa.effects.trim(k.create(PH(l),voice='am_michael',speed=SP,lang='en-us',is_phonemes=True)[0],top_db=38)[0] for _,l in flat]
spk=sum(len(c) for c in cl)/24000; g0=sum(max(GAP.get(i,.65 if (i+1==len(flat) or flat[i+1][0]!=flat[i][0]) else .22),.65 if (i+1<len(flat) and flat[i+1][0]!=flat[i][0]) else 0) for i in range(len(flat)-1)); G=(133.0-.5-2.0-spk)/g0; print('speech',round(spk,1),'gap scale',round(G,2),file=sys.stderr)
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
