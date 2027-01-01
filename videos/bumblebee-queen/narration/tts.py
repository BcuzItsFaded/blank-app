import json,os,sys,urllib.request,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
S=sys.argv[1]  # folder holding (or receiving) the Kokoro model files
for f in('kokoro-v1.0.onnx','voices-v1.0.bin'):
    if not os.path.exists(f'{S}/{f}'): os.system(f'curl -sSfL -o {S}/{f} https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{f}')
k=Kokoro(f'{S}/kokoro-v1.0.onnx',f'{S}/voices-v1.0.bin')
out=[np.zeros(int(24000*.3))];t=.3;AT=dict(a=.3,b=27,c=56,d=87,e=126,f=156);seen=set()
meta=[]
for id,text,gap in json.load(open('narration/lines.json')):
    if id[0] not in seen:
        seen.add(id[0]); pad=int(24000*max(0,AT[id[0]]-t)); out.append(np.zeros(pad)); t+=pad/24000
    a,sr=k.create(text,voice='af_heart',speed=0.97,lang='en-us')
    nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-400):nz[-1]+1500]
    f=np.linspace(1,0,1200);a[-1200:]*=f
    meta.append(dict(id=id,text=text,start=round(t,3),end=round(t+len(a)/sr,3)))
    out+=[a,np.zeros(int(sr*gap))];t+=len(a)/sr+int(sr*gap)/sr
x=np.concatenate(out);sf.write('assets/audio/narration.wav',x/np.abs(x).max()*.89,24000)
json.dump(meta,open('narration/timing.json','w'),indent=1);print(t);[print(m) for m in meta]
