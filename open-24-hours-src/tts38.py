import json, subprocess, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
# (key, speaker, text, gap before)
LN=[
(1,'1a','C',"Please tell me you're eating here.",4.2),
(1,'1b','D',"Uh, yeah. Why?",.45),
(1,'1c','C',"Thank God.",1.0),
(1,'1d','D',"Rough night?",.9),
(1,'1e','C',"You have no idea.",.5),
(2,'2a','D',"Hey! You're forgetting my drink!",3.0),
(2,'2b','D',"Service?",6.6),
(3,'3a','D',"Hello?! Anybody back there?!",3.6),
(3,'3b','A',"Welcome to your first shift, Daniel.",4.2),
(3,'3c','D',"How do you know my name?",1.2),
(4,'4a','D',"No. No, I'm not doing this.",6.6),
(4,'4b','C',"I'm sorry, man.",2.0),
(4,'4c','D',"What the hell is happening?!",.35),
(4,'4d','C',"I was in there for eleven years.",.6),
(5,'5a','D',"Why didn't you just call the police?",6.4),
(5,'5b','C',"I did.",.5),
(5,'5c','C',"Look inside the freezer.",2.0),
(6,'6a','O',"Don't let anyone else inside.",6.6),
(6,'6b','D',"You're alive?",.5),
(6,'6c','O',"We can't die here.",.7),
(7,'7a','W',"Hi! Is your dining room still open? My little boy needs to use the bathroom.",2.2),
(7,'7b','A',"Your replacement has arrived.",1.5),
(7,'7c','D',"No! Listen to me! Get out of here! Don't come inside!",.5),
(7,'7d','W',"Oh, perfect! Thank you!",.6),
(8,'8a','R',"Of course! Come on inside. We're open twenty-four hours!",2.2),
(8,'8b','D',"That's not what I said!",.4),
(8,'8c','K',"Mommy, can we eat here?",1.6),
(8,'8d','W',"Of course, sweetheart.",.4),
(8,'8e','K',"Mommy?",7.0),
(8,'8f','A',"Welcome to your first shift.",1.3)]
V={'D':('am_puck',1.06,.97),'C':('am_eric',.95,1.0),'A':('bf_emma',.88,1.0),'O':('am_onyx',.8,.9),'W':('af_heart',1.05,1.0),'K':('af_nova',1.0,1.32),'R':('am_puck',1.0,1.03)}
SHOUT={'2a','3a','4c','7c','8b'}
TM={'s':[],'l':{},'d':{},'t':{},'w':{}}; t=0.; cur=0
for sc,key,w,txt,gap in LN:
    v,sp,p=V[w]
    if key in SHOUT: sp=1.12
    if key in('8e','8f','5b','1c'): sp*=.88
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-us'); sf.write('/tmp/_b.wav',a,sr)
    pp=p*(1.06 if key in SHOUT else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_b.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo38/{key}.wav'],check=True)
    x,sr=sf.read(f'vo38/{key}.wav'); d=len(x)/sr
    if sc!=cur: TM['s'].append(round(t+(0 if cur==0 else .25),2)); cur=sc
    t+=gap; TM['l'][key]=round(t,2); TM['d'][key]=round(d,2); TM['w'][key]=w
    TM['t'][key]='“'+txt+'”'; t+=d
TM['total']=round(t+3.2,2)
json.dump(TM,open('vo38/timing.json','w'),indent=1)
print(TM['s'],TM['total'])
print(' '.join(f"{q}:{TM['l'][q]}+{TM['d'][q]}" for q in TM['l']))
