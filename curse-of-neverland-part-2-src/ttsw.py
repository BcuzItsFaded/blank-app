import json, subprocess, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
LN=[('wj','X',"James... James... James.")]
V={'N':('bm_george',1.0,.95),'H':('bm_lewis',.98,.93),'S':('bm_fable',1.05,1.0),'P':('bf_isabella',.95,1.13),'J':('bf_emma',1.0,1.2),'W':('bf_lily',1.0,1.04),'X':('bf_isabella',.9,.98)}
SL={'1c':.85,'4b':.92,'8c':.88,'6a':.93,'8a':.97}; O={}
for key,w,txt in LN:
    v,sp,p=V[w]; sp*=SL.get(key,1)*(1.1 if key in('5a','7b') else 1)
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us'); sf.write('/tmp/_d.wav',a,sr); pp=p*(.95 if key in('4b','8a') else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_d.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo44/{key}.wav'],check=True)
    x,sr=sf.read(f'vo44/{key}.wav'); O[key]=[w,round(len(x)/sr,2),txt]
json.dump(O,open('vo44/raw.json','w'),indent=1); print(' '.join(f'{q}:{O[q][1]}' for q in O)); print(sum(o[1] for o in O.values()))
