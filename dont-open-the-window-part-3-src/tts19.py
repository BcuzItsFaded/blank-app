import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
K, Kw, J, M, MW, MS, OK, MO, W, N = ('am_puck',1.05), ('am_puck',.9), ('am_liam',1.0), ('bm_george',.85), ('bm_george',.8), ('bm_george',1.0), ('am_puck',.72), ('af_nicole',.9), ('af_bella',.78), ('am_onyx',.95)
S=[0,20,45,65,90,108]; TOTAL=134
LN=[('1a',K,"Where are you?!",2.4),('1b',MW,"Don't move. Don't make a sound.",4.8),('1c',W,"Mommy's going to miss you.",10.6),('1d',MS,"RUN!",14.0),
('2a',Kw,"Why do they look like us?",24.4),('2b',M,"They can't leave this place without replacing someone. Once they touch you, they can become you.",26.4),
('2c',K,"But nothing touched me!",0),('2d',MW,"They only needed one of you to open the way.",0),
('3a',MO,"Did you boys have fun outside?",47.0),('3b',OK,"We made some new friends.",0),('3c',OK,"Stop. She'll notice.",56.2),('3d',MO,"What was that?",59.4),('3e',OK,"Nothing, Mom.",0),
('4a',M,"Every doorway opens both ways. But this one only opens at midnight.",68.2),('4b',K,"Then we can go home?",0),('4c',M,"Only if you destroy what's wearing your faces.",0),('4d',MS,"GO! I'll hold them back!",84.8),
('5a',K,"We made it!",92.0),('5b',J,"Mommy!",93.8),('5c',OK,"Shhhhhhh.",102.2),
('6a',K,"MOM! That's not us!",108.6),('6b',MO,"Kevin, sweetheart. You're not supposed to be outside.",113.4),('6c',J,"That's not Mommy.",0),
('6d',OK,"Welcome home.",0),('6e',N,"Will Kevin and Julian ever get their real family back? Watch the full-length final episode, Part 4, to discover how this nightmare ends.",0)]
GAP={'2c':.6,'2d':.6,'3b':.5,'3e':.4,'4b':.6,'4c':.5,'6c':1.4,'6d':1.6,'6e':1.8}
TM={'s':S,'l':{},'d':{}}; end=0
for key,(v,sp),txt,t in LN:
    s,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
    if key in('5b','6c'): sr=int(sr*1.32)
    if t==0: t=round(end+GAP[key],2)
    sf.write(f'vo19/{key}.wav',s,sr); d=round(len(s)/sr,2)
    print(key,t,d,round(t+d,2),'OVERLAP' if t<end-.05 else '')
    end=t+d; TM['l'][key]=t; TM['d'][key]=d
TM['total']=round(end+1.5,1); json.dump(TM,open('vo19/timing.json','w'),indent=1); print('total',TM['total'])
