import json, subprocess, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
# (key, speaker, text, gap before)
LN=[
(1,'1a','V',"Such a quiet house. And so many empty pages.",12.8),
(1,'1b','S',"Daniel... how did he get inside?",.7),
(2,'2a','D',"You need to leave.",1.3),
(2,'2b','V',"Leave? But I haven't written a word yet.",2.6),
(2,'2c','V',"Three games. Three chances to go home.",10.6),
(3,'3a','V',"You have ten seconds to hide.",1.5),
(3,'3b','V',"Seven.",3.6),
(3,'3d','V',"Eight.",1.5),
(3,'3e','V',"Nine.",1.6),
(3,'3c','V',"Found you.",5.4),
(4,'4a','S',"Daniel! I'm in here!",5.6),
(4,'4b','V',"Your sister lost the first game. Would you like to try the second?",4.6),
(5,'5a','D',"When the visitor arrives, finish the story. Never let him write the ending.",14.2),
(5,'5b','V',"Ready for our final game?",3.0),
(6,'6a','V',"Tell me how our story ends.",4.6),
(6,'6b','D',"The games were over. The visitor went back to his world, and everyone went home.",1.6),
(6,'6c','V',"That's not how I remember it.",1.2),
(6,'6d','D',"It's my story. Not yours.",.7),
(7,'7a','S',"Was any of that real?",13.2),
(7,'7b','D',"Let's never talk about it again.",3.0),
(8,'8a','V',"Who wants to play next?",13.4)]
V={'D':('am_michael',1.0,1.0),'S':('af_heart',1.03,1.02),'V':('bm_lewis',.84,.86)}
SHOUT={'4a'}
TM={'s':[],'l':{},'d':{},'t':{},'w':{}}; t=0.; cur=0
for sc,key,w,txt,gap in LN:
    v,sp,p=V[w]
    if key in SHOUT: sp=1.12
    if key in('3c','8a','2c'): sp*=.93
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-us'); sf.write('/tmp/_c.wav',a,sr)
    pp=p*(1.06 if key in SHOUT else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_c.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo40/{key}.wav'],check=True)
    x,sr=sf.read(f'vo40/{key}.wav'); d=len(x)/sr
    if sc!=cur: TM['s'].append(round(t+(0 if cur==0 else .25),2)); cur=sc
    t+=gap; TM['l'][key]=round(t,2); TM['d'][key]=round(d,2); TM['w'][key]=w
    TM['t'][key]='“'+txt+'”'; t+=d
TM['total']=round(t+5.6,2)
json.dump(TM,open('vo40/timing.json','w'),indent=1)
print(TM['s'],TM['total'])
print(' '.join(f"{q}:{TM['l'][q]}+{TM['d'][q]}" for q in TM['l']))
