import json, subprocess, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
LN=[('1a','N',"Everyone remembers Peter Pan as the boy who never grew up."),('1b','N',"But nobody ever asked why Captain Hook was so desperate to escape Neverland."),('1c','N',"The truth was far more terrifying than any fairy tale."),
('2a','S',"Captain! Peter has brought another visitor."),('2b','H',"Another one? How many more, before he's satisfied?"),
('3a','P',"Remember, nobody grows old here. Nobody goes home."),('3b','L',"I want to see my mother."),('3c','P',"What mother?"),('3d','L',"I... don't remember."),
('4a','N',"Captain Hook had once been one of Peter's Lost Boys."),('4b','N',"But unlike the others, he remembered his real name, his family, and the world outside Neverland."),('4c','N',"Peter hadn't stopped him from growing older. He had stopped him from leaving."),('4d','H',"My name is James. And I want to go home."),
('5a','N',"The crocodile wasn't hunting Captain Hook. It carried the only clock in Neverland that could move time forward."),('5b','N',"When the clock struck midnight, a passage to the real world would appear."),('5c','N',"That was why Peter wanted the crocodile gone."),
('6a','P',"Leaving without saying goodbye, Captain?"),('6b','H',"Let us go, Peter."),('6c','P',"But if everyone leaves... who will remember me?"),
('7a','S',"We're going to make it, Captain!"),('7b','P',"You can leave Neverland, James. But Neverland never leaves you."),
('8a','N',"After decades of imprisonment, James had finally returned home."),('8b','P',"Ready for another adventure?")]
V={'N':('bm_george',1.0,.95),'H':('bm_lewis',.98,.93),'S':('bm_fable',1.05,1.0),'P':('bf_isabella',.95,1.13),'L':('af_heart',.95,1.27)}
SL={'3c':.88,'6c':.92,'8b':.86,'3d':.88,'7b':.95}; O={}
for key,w,txt in LN:
    v,sp,p=V[w]; sp*=SL.get(key,1)*(1.1 if key=='7a' else 1)
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us'); sf.write('/tmp/_c.wav',a,sr); pp=p*(.95 if key in('6c','7b') else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_c.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo43/{key}.wav'],check=True)
    x,sr=sf.read(f'vo43/{key}.wav'); O[key]=[w,round(len(x)/sr,2),txt]
json.dump(O,open('vo43/raw.json','w'),indent=1); print(' '.join(f'{q}:{O[q][1]}' for q in O)); print(sum(o[1] for o in O.values()))
