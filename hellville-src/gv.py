import json, subprocess, soundfile as sf, re
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
src=open('tts35.py').read()
ns={}
exec(src.split("vc={")[0].replace("from kokoro_onnx import Kokoro","").replace("k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')",""),ns)
T=ns['T']; tm=json.load(open('vo35/timing.json'))
import sys
VOICE=sys.argv[1]; SPD=float(sys.argv[2])
fix=lambda s:s.replace('“','').replace('”','').replace('Hellville','Hell-vill')
for key in ['4a','4d','6d','7e','8d','9h','10b','10c']:
    a,sr=k.create(fix(T[key]),voice=VOICE,speed=SPD,lang='en-gb')
    sf.write(f'vo35g/{key}_raw.wav',a,sr)
    d=len(a)/sr; want=tm['d'][key]
    print(key,round(d,2),'orig',round(want,2))
