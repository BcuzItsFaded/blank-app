import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
K, Kw, J, M, MW, MS, OK, MO, OM, DAD, W, N, CR = ('am_puck',1.05), ('am_puck',.9), ('am_liam',1.0), ('bm_george',.85), ('bm_george',.8), ('bm_george',1.0), ('am_puck',.72), ('af_nicole',.9), ('af_nicole',.78), ('am_michael',1.0), ('af_bella',.78), ('am_onyx',.95), ('am_onyx',.7)
# scenes: (lead, tail, lines[(key, voice, text, gap)])
SC=[
 (3.0,3.4,[('1a',OM,"Come inside, sweetheart. It's cold.",0),('1b',K,"Where's our real mom?!",.5),('1c',OM,"Right here.",.6),('1d',J,"Kevin... scared.",7.5),('1e',Kw,"Don't look at them.",.5)]),
 (5.0,2.0,[('2a',K,"AHH!",0),('2b',MW,"Quiet! It's me!",.3),('2c',K,"How did you escape?!",1.6),('2d',M,"The doorway stayed open long enough.",.4),('2e',K,"They took everybody!",.4),('2f',M,"Not everybody. Look carefully.",.4),('2g',M,"You're not home. Not completely.",2.8),('2h',K,"What do you mean?",.4),('2i',M,"We're standing between both worlds. They're trying to pull yours into theirs.",.4)]),
 (2.5,2.6,[('3a',M,"Seventeen years ago, I opened that same window. I thought something outside needed help.",0),('3b',M,"By the time I understood what happened, something had stolen my face, my family, my entire life.",3.6),('3c',K,"Why didn't you stop it?",.5),('3d',MW,"I was afraid.",.6),('3e',M,"But your brother is still connected to their world. Those marks are keeping the doorway open.",1.4),('3f',K,"How do we get rid of them?",.4),('3g',M,"We have to send the creatures back, and close the original doorway before sunrise.",.4)]),
 (2.4,2.2,[('4a',Kw,"Did you hear that?",0),('4b',MO,"Kevin! Can you hear me?!",2.6),('4c',K,"MOM!",.3),('4d',DAD,"Take your brother and get somewhere safe!",1.6),('4e',K,"I'm not leaving you!",.3),('4f',M,"The creatures are keeping them alive until the replacement is permanent.",.4),('4g',MO,"Kevin, remember what I always tell you.",.6),('4h',Kw,"Take care of Julian.",.5),('4i',MO,"And come home together.",.4)]),
 (3.2,2.6,[('5a',OK,"You always have to take care of him, don't you?",0),('5b',K,"Stay away from us!",.3),('5c',OK,"You could've left him behind. Nobody would've blamed you.",.4),('5d',J,"Play with me!",2.4),('5e',MS,"GET TO THE SHED!",3.0)]),
 (2.6,1.6,[('6a',M,"The doorway needs something from both worlds to stay open.",0),('6b',K,"What?",.3),('6c',M,"Julian's mark connects this side. The creatures connect the other.",.3),('6d',K,"So we make them go back?",.4),('6e',M,"Exactly. The stone will break their disguises. But we need to get them close enough.",.3),('6f',Kw,"I have an idea.",3.2)]),
 (1.6,3.2,[('7a',K,"You want to be me?!",0),('7b',K,"Then come get me!",1.0),('7c',OK,"You're not special anymore. Nobody needs you.",.5),('7d',K,"Julian does.",.6),('7e',OK,"STOP!",5.6)]),
 (1.0,3.2,[('8a',OM,"MY BABY!",0),('8b',J,"NO!",.2),('8c',K,"TAKE MY HAND!",2.6),('8d',MW,"Sarah?",2.0),('8e',M,"Kevin, listen to me. When your parents come through, break the stone.",1.0),('8f',K,"But what about you?!",.3),('8g',MW,"I've waited seventeen years to find her.",.4)]),
 (2.6,6.4,[('9a',K,"MOM! DAD! HURRY!",0),('9b',K,"COME ON!",3.6),('9c',CR,"YOU BELONG TO US!",4.0)]),
 (3.2,3.2,[('10a',MO,"You're safe. You're both safe.",0),('10b',J,"Mommy!",.3),('10c',MW,"Thank you, Kevin.",2.8),('10d',K,"Is it over?",.6),('10e',M,"That doorway is gone. It can't open again.",.4)]),
 (4.4,5.0,[('11a',MO,"Goodnight, boys.",0),('11b',W,"Sweetheart, your mommy sent me.",7.4),('11c',N,"Kevin and Julian escaped. Their family survived. But their window was never the only one.",4.2)]),
]
TM={'s':[],'l':{},'d':{}}; t=0.0
for lead,tail,lines in SC:
    TM['s'].append(round(t,2)); t+=lead; first=True
    for key,(v,sp),txt,gap in lines:
        s,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if v=='am_liam': sr=int(sr*1.32)
        if not first: t+=gap
        first=False
        sf.write(f'vo20/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; print(key,round(t,2),d); t+=d
    t+=tail
TM['total']=round(t,1); json.dump(TM,open('vo20/timing.json','w'),indent=1); print('scenes',TM['s'],'total',TM['total'])
