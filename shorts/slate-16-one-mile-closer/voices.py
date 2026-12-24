"""Kokoro voices. usage: voices.py <kokoro_model_dir> <out_dir>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample, butter, sosfilt
from kokoro_onnx import Kokoro
from script import LINES, VOICE
md,out=sys.argv[1:3]; k=Kokoro(md+'/kokoro-v1.0.onnx',md+'/voices-v1.0.bin'); tot=0
for n,(w,t) in LINES.items():
    v,p,s=VOICE[w]; a,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); a=resample(a,int(len(a)/p))
    i=np.where(abs(a)>.012)[0]; a=a[max(0,i[0]-500):i[-1]+1500]
    if w in 'gp':   # ghosts: breathy, with a long echo
        env=np.convolve(abs(a),np.ones(600)/600,'same'); a=a*.8+np.random.default_rng(1).normal(size=len(a))*env*.45
        a=sosfilt(butter(2,[220,5200],'band',fs=sr,output='sos'),a); b=np.concatenate([a,np.zeros(int(sr*.9))]); o=b.copy()
        for d,g in ((.11,.5),(.23,.36),(.37,.25),(.55,.16),(.78,.1)): o[int(d*sr):]+=b[:-int(d*sr)]*g
        a=o
    a=a/abs(a).max()*.8; sf.write(f'{out}/{n}.wav',a,sr); tot+=len(a)/sr
print('speech seconds',round(tot,1),'words',sum(len(t.split()) for _,t in LINES.values()))
