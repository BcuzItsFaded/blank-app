import json, subprocess, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
# (key, speaker, text, gap before)
LN=[
(1,'1a','S',"What's your husband's name, darling?",4.3),
(1,'1b','E',"William Ashford.",.4),
(1,'1c','S',"Oh, sweetheart.",2.1),
(1,'1d','S',"He's still doing it?",1.3),
(2,'2a','E',"Doing what?",.7),
(2,'2b','E',"Hello?",2.9),
(2,'2c','N',"Sorry I kept you waiting.",1.3),
(2,'2d','E',"Where did the older lady go?",.4),
(2,'2e','N',"What older lady?",.4),
(2,'2f','E',"Her.",1.5),
(2,'2g','N',"That's my grandmother.",1.1),
(3,'3a','N',"She died thirty years ago.",.9),
(3,'3b','E',"That's impossible. She was just fixing my dress.",.8),
(3,'3c','N',"Where did you get this?",.7),
(3,'3d','E',"William gave it to me. He said it belonged to his mother.",.3),
(3,'3e','N',"My grandmother made this dress.",1.6),
(4,'4a','E',"Who are these women?",7.6),
(4,'4b','N',"I remember these photographs.",1.6),
(4,'4c','E',"That's William.",2.4),
(5,'5a','E',"He's thirty-four years old.",4.2),
(5,'5b','N',"Every one of these women died on her wedding night.",.7),
(5,'5c','E',"Get this thing off me!",1.4),
(6,'6a','S',"He takes the years they would have lived.",3.6),
(6,'6b','E',"Please help me.",.6),
(6,'6c','S',"I made him this dress when I was young. I didn't understand what he was.",.4),
(6,'6d','S',"I've been trying to undo my mistake ever since.",.7),
(7,'7a','E',"Is it over?",4.0),
(7,'7b','N',"I think so.",.6),
(7,'7c','W',"There you are, beautiful.",1.8),
(8,'8a','E',"Thank you.",6.6),
(8,'8b','S',"Don't thank me yet.",.7),
(8,'8c','S',"Someone has to carry all those stolen years.",4.2)]
V={'E':('af_bella',1.03,1.0),'S':('bf_isabella',.86,.9),'N':('af_kore',1.02,.95),'W':('bm_george',.92,.94)}
SHOUT={'5c'}
TM={'s':[],'l':{},'d':{},'t':{},'w':{}}; t=0.; cur=0
for sc,key,w,txt,gap in LN:
    v,sp,p=V[w]
    if key in SHOUT: sp=1.12
    if key in('1d','2f','8b'): sp*=.88
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-us'); sf.write('/tmp/_c.wav',a,sr)
    pp=p*(1.06 if key in SHOUT else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_c.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo39/{key}.wav'],check=True)
    x,sr=sf.read(f'vo39/{key}.wav'); d=len(x)/sr
    if sc!=cur: TM['s'].append(round(t+(0 if cur==0 else .25),2)); cur=sc
    t+=gap; TM['l'][key]=round(t,2); TM['d'][key]=round(d,2); TM['w'][key]=w
    TM['t'][key]='“'+txt+'”'; t+=d
TM['total']=round(t+3.2,2)
json.dump(TM,open('vo39/timing.json','w'),indent=1)
print(TM['s'],TM['total'])
print(' '.join(f"{q}:{TM['l'][q]}+{TM['d'][q]}" for q in TM['l']))
