import json, subprocess, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
# (key, speaker, text, gap before)
LN=[
(1,'1a','D',"Hello?",3.2),
(1,'1b','F',"Whatever your children ask you to do tonight, don't do it.",.35),
(1,'1c','D',"Who is this?",.35),
(1,'1d','F',"I'm you, Daniel. Ten years from tonight.",.4),
(2,'2a','D',"Look, whoever this is...",.7),
(2,'2b','F',"You buried your mother's wedding ring beneath the apple tree, because Dad was going to sell it.",.1),
(2,'2c','F',"You told everyone she lost it.",.7),
(2,'2d','D',"Nobody knows that.",.4),
(2,'2e','F',"I know.",.35),
(2,'2f','F',"Now please, listen to me.",.8),
(3,'3a','F',"Emma and Lucas discovered something when they were little. They could make people obey them.",.5),
(3,'3b','D',"What?",.15),
(3,'3c','F',"At first, it was harmless. Making teachers dance. Making strangers bark.",.2),
(3,'3d','F',"Then they started making people hurt each other.",.35),
(3,'3e','D',"My children wouldn't do that.",.2),
(3,'3f','F',"They made an entire classroom hold their breath, Daniel.",.25),
(3,'3g','F',"Just to see who lasted longest.",1.1),
(4,'4a','E',"Daddy?",1.2),
(4,'4b','E',"Can we play before bed?",.9),
(4,'4c','D',"Play what, sweetheart?",.25),
(4,'4d','L',"Simon Says.",.5),
(4,'4e','F',"That's how it starts.",.7),
(4,'4f','E',"Simon says, touch your nose.",.4),
(4,'4g','L',"He's supposed to do it.",1.5),
(5,'5a','F',"They need you to obey willingly the first time. After that, you can't refuse anything.",.5),
(5,'5b','D',"Okay. I'm taking Sarah, and we're leaving.",.2),
(5,'5c','F',"Where's Sarah?",.7),
(5,'5d','D',"She's upstairs, putting away laundry.",.2),
(5,'5e','E',"No, she isn't.",.7),
(5,'5f','E',"Mommy's already playing.",.8),
(6,'6a','D',"Sarah?!",2.0),
(6,'6b','D',"What did you do to her?!",.4),
(6,'6c','L',"Simon said, stop breathing.",.3),
(6,'6d','D',"Let her breathe!",.15),
(6,'6e','E',"Only if you play with us.",.5),
(6,'6f','F',"Daniel, don't. That's exactly how they got me.",.2),
(7,'7a','D',"Okay! I'll play!",.7),
(7,'7b','E',"Simon says, touch your nose.",.5),
(7,'7c','E',"Mommy, Simon says breathe.",1.3),
(7,'7d','L',"Can we tell him now?",2.0),
(7,'7e','L',"Simon says, forget we played this game.",.8),
(7,'7f','D',"Hello? Who is this?",1.6),
(7,'7g','F',"Oh, God. You forgot again.",1.1)]
V={'D':('am_michael',1.02,1.0),'F':('am_michael',.91,.86),'E':('af_sky',.95,1.2),'L':('af_nova',1.0,1.32)}
SHOUT={'6a','6b','6d','7a'}
TM={'s':[],'l':{},'d':{},'t':{},'w':{}}; t=0.; cur=0
for sc,key,w,txt,gap in LN:
    v,sp,p=V[w]
    if key in SHOUT: sp=1.12
    if key in('7g','2e','7f','4d'): sp*=.88
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-us'); sf.write('/tmp/_a.wav',a,sr)
    pp=p*(1.06 if key in SHOUT else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_a.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo37/{key}.wav'],check=True)
    x,sr=sf.read(f'vo37/{key}.wav'); d=len(x)/sr
    if sc!=cur: TM['s'].append(round(t+(0 if cur==0 else .25),2)); cur=sc
    t+=gap*1.2; TM['l'][key]=round(t,2); TM['d'][key]=round(d,2); TM['w'][key]=w
    TM['t'][key]='“'+txt+'”'; t+=d
TM['total']=round(t+3.2,2)
json.dump(TM,open('vo37/timing.json','w'),indent=1)
print(TM['s'],TM['total'])
print(' '.join(f"{q}:{TM['l'][q]}+{TM['d'][q]}" for q in TM['l']))
