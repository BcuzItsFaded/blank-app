import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
K, Kw, J, M, W = ('am_puck',1.05), ('am_puck',.88), ('am_liam',1.0), ('bm_george',.82), ('af_bella',.86)
S=[0,20,48,86,108]; TOTAL=120
LN=[('1a',K,"Two seconds, Julian. Don't move.",3.6),('1b',J,"Go!",11.2),('1c',K,"Julian! Wait!",12.4),
('2a',J,"Down! Now!",26.2),('2b',K,"Stay right here!",27.8),('2c',Kw,"No... no. We didn't turn.",39.0),
('3a',M,"Away from the glass.",53.0),('3b',J,"Out! Out!",55.8),('3c',K,"Shh! Please, shh!",57.3),
('3d',W,"Kevin. You left the back gate open. Your mom's crying.",76.0),
('4a',Kw,"We don't have a gate.",89.6),('4b',W,"Then come show me. Bring the little one. He's tired of waiting.",93.2),
('4c',J,"Mama.",100.6),('4d',K,"That's not her. Don't look at her face!",102.4),('5a',J,"Hi.",116.0)]
TM={'s':S,'l':{},'d':{}}; end=0
for key,(v,sp),txt,t in LN:
    s,sr=k.create(txt,voice=v,speed=sp,lang='en-us'); sr=int(sr*(1.32 if v=='am_liam' else 1))
    sf.write(f'vo8/{key}.wav',s,sr); d=round(len(s)/sr,2)
    assert t>=end-.05,(key,t,end); end=t+d
    TM['l'][key]=t; TM['d'][key]=d; print(key,d,round(end,2))
TM['total']=TOTAL; json.dump(TM,open('vo8/timing.json','w'),indent=1)
