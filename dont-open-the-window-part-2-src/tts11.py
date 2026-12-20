import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
K, Kw, J, M, MS, OJ, OK, MO = ('am_puck',1.05), ('am_puck',.88), ('am_liam',1.0), ('bm_george',.85), ('bm_george',1.0), ('am_liam',.8), ('am_puck',.72), ('af_nicole',.9)
S=[0,20,45,70,80,95,110]; TOTAL=122
LN=[('1a',J,"Kevin! Kevin!",1.0),('1b',K,"Hold on, Julian!",2.9),('1c',M,"Did it touch him?",9.6),('1d',K,"His wrist! Why?!",11.6),
('1e',M,"Oh, no. Now it knows him.",16.2),
('2a',K,"What are those things?",22.0),('2b',M,"Nobody knows. They watch us. Listen to us. Learn everything about us.",24.0),
('2c',K,"How do we get home?",31.6),('2d',M,"I've been asking myself that for seventeen years.",33.6),
('2e',K,"That's our house!",40.2),('2f',M,"That's where I came through.",42.0),
('3a',OJ,"Kevin! Open!",48.2),('3b',OJ,"Kevin! I'm scared!",52.4),('3c',Kw,"That's impossible.",58.0),('3d',OJ,"Your turn to hide.",63.6),
('4a',MS,"Upstairs! Now!",73.4),('4b',J,"Bad people!",82.0),('4c',K,"I know, buddy. Hold on!",84.0),('4d',M,"Whatever you hear, don't stop.",90.4),
('6a',J,"Home!",101.2),('6b',K,"Julian, we found it!",104.0),('6c',MS,"Wait! Something's wrong!",106.6),
('7a',MO,"Oh, my babies. Come here.",111.4),('7b',OK,"You weren't supposed to survive.",115.0)]
TM={'s':S,'l':{},'d':{}}; end=0
for key,(v,sp),txt,t in LN:
    s,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
    if key in('1a','4b','6a'): sr=int(sr*1.32)
    elif key in('3a','3b','3d'): sr=int(sr*1.2)
    elif key=='7b': sr=int(sr*.93)
    sf.write(f'vo11/{key}.wav',s,sr); d=round(len(s)/sr,2)
    print(key,t,d,round(t+d,2), 'OVERLAP' if t<end-.05 else '')
    end=t+d
    TM['l'][key]=t; TM['d'][key]=d
TM['total']=TOTAL; json.dump(TM,open('vo11/timing.json','w'),indent=1)
