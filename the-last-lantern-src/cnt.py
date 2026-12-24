import json,numpy as np,soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); sr=24000; o=np.zeros(int(3.85*sr)); p=1.32
for i,w in enumerate(['One!','Two!','Three!','Four!','Five!']):
    x,_=k.create(w,voice='af_sky',speed=.72,lang='en-us'); x=signal.resample(x,int(len(x)/p)); a=np.where(np.abs(x)>.02)[0]; x=x[max(0,a[0]-300):a[-1]+900]; x=x/np.abs(x).max()*.9; print(w,len(x)/sr); j=int(i*.75*sr); x=x[:int((.75 if i<4 else .9)*sr)]; o[j:j+len(x)]+=x[:len(o)-j]
sf.write('voL/8a.wav',o,sr); R=json.load(open('voL/raw.json')); n=1000; e=[float(np.sqrt((o[i:i+n]**2).mean())) for i in range(0,len(o),n)]; m=np.percentile(e,90)
R['8a'][1]=round(len(o)/sr,2); R['8a'][3]=[round(min(1,q/m),2) for q in e]; json.dump(R,open('voL/raw.json','w'))
