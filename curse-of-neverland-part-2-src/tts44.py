import json, subprocess, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
LN=[('1a','P',"Ready for another adventure?"),('1b','J',"You're not real. I escaped."),('1c','P',"Did you?"),
('2a','J',"Excuse me. Where is everybody?"),('2b','N',"James hadn't returned to London. He had entered another part of Neverland, built entirely from his childhood memories."),
('3a','W',"James! In here!"),('3b','J',"Who are you?"),('3c','W',"My name is Wendy. Peter brought me here a long time ago."),('3d','W',"He doesn't let us grow up, because growing up means forgetting him."),
('4a','W',"Peter's shadow is the source of Neverland's magic. Separate them, and the illusion disappears."),('4b','P',"Wendy... you've been telling stories again."),
('5a','S',"Captain! We've been waiting for you!"),('5b','H',"Wendy, we're going back."),('5c','W',"Back to Neverland?"),('5d','H',"This time, we're bringing everyone home."),
('6a','P',"Why does everybody want to leave me?"),('6b','H',"Because friendship isn't supposed to be a prison."),('6c','X',"Stay forever. Stay forever. Stay forever."),
('7a','W',"That's where he's keeping everyone's stolen years!"),('7b','H',"Smee! Get us to that tower!"),
('8a','P',"Before you rescue them, there's something you should remember."),('8b','J',"Don't worry. You'll never have to go home again."),('8c','P',"Who do you think helped me build Neverland?")]
V={'N':('bm_george',1.0,.95),'H':('bm_lewis',.98,.93),'S':('bm_fable',1.05,1.0),'P':('bf_isabella',.95,1.13),'J':('bf_emma',1.0,1.2),'W':('bf_lily',1.0,1.04),'X':('bf_isabella',.9,.98)}
SL={'1c':.85,'4b':.92,'8c':.88,'6a':.93,'8a':.97}; O={}
for key,w,txt in LN:
    v,sp,p=V[w]; sp*=SL.get(key,1)*(1.1 if key in('5a','7b') else 1)
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us'); sf.write('/tmp/_d.wav',a,sr); pp=p*(.95 if key in('4b','8a') else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_d.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo44/{key}.wav'],check=True)
    x,sr=sf.read(f'vo44/{key}.wav'); O[key]=[w,round(len(x)/sr,2),txt]
json.dump(O,open('vo44/raw.json','w'),indent=1); print(' '.join(f'{q}:{O[q][1]}' for q in O)); print(sum(o[1] for o in O.values()))
