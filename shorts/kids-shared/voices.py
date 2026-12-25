"""Kokoro voices, plus one synthesised goose. Run from the episode folder. usage: ../kids-shared/voices.py <kokoro_model_dir> <out_dir>"""
import os, sys, numpy as np, soundfile as sf
from scipy.signal import resample, butter, sosfilt
from kokoro_onnx import Kokoro
sys.path.insert(0,os.getcwd())
from script import LINES
import script; SPEED=getattr(script,'SPEED',{})   # per-line delivery, 1 = the character's normal speed
from cast import VOICE
md,out=sys.argv[1:3]; k=Kokoro(md+'/kokoro-v1.0.onnx',md+'/voices-v1.0.bin'); tot=0
def honk(t,sr=24000):
    out=[]; rng=np.random.default_rng(len(t))
    for w in t.lower().replace('!',' !').replace('.',' .').split():
        if 'honk' not in w: continue
        d=.62 if '!' in t else .30; x=np.arange(int(d*sr))/sr; u=x/d
        f=(330+150*np.sin(np.pi*np.minimum(1,u*1.3))-60*u)*rng.uniform(.94,1.08); p=2*np.pi*np.cumsum(f)/sr
        a=sum(np.sin(h*p)*(np.exp(-((h*380-1000)/520)**2)+.6*np.exp(-((h*380-2300)/600)**2)+.12) for h in range(1,12))
        a=np.tanh(1.6*a+rng.normal(size=len(x))*.25)*np.minimum(1,np.minimum(u*14,(1-u)*7)); out+=[a,np.zeros(int(.09*sr))]
    return np.concatenate(out)*.6
for n,(w,t) in LINES.items():
    if os.path.exists(f'{out}/{n}.wav'): continue   # delete a line's wav to record it again
    if w=='h': a,sr=honk(t),24000; sf.write(f'{out}/{n}.wav',a,sr); tot+=len(a)/sr; continue
    v,p,s=VOICE[w]; s*=SPEED.get(n,1); a,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); a=resample(a,int(len(a)/p))
    i=np.where(abs(a)>.012)[0]; a=a[max(0,i[0]-500):i[-1]+1500]
    a=a/abs(a).max()*.8; sf.write(f'{out}/{n}.wav',a,sr); tot+=len(a)/sr
print('speech seconds',round(tot,1),'words',sum(len(t.split()) for _,t in LINES.values()))
