"""Kokoro voices. usage: voices.py <kokoro_model_dir> <out_dir>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample, butter, sosfilt
from kokoro_onnx import Kokoro
from script import LINES, VOICE
md,out=sys.argv[1:3]; k=Kokoro(md+'/kokoro-v1.0.onnx',md+'/voices-v1.0.bin'); tot=0
for n,(w,t) in LINES.items():
    v,p,s=VOICE[w]; a,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us'); a=resample(a,int(len(a)/p))
    i=np.where(abs(a)>.012)[0]; a=a[max(0,i[0]-500):i[-1]+1500]
    if w=='c':   # the machine: buzzy, with a tinny speaker
        x=np.arange(len(a))/sr; a=a*(.55+.45*np.sign(np.sin(2*np.pi*58*x))); a=np.tanh(2.5*sosfilt(butter(2,[260,3600],'band',fs=sr,output='sos'),a)/abs(a).max())
    if n=='u8': a=sosfilt(butter(2,1300,fs=sr,output='sos'),a)   # behind glass
    a=a/abs(a).max()*.8; sf.write(f'{out}/{n}.wav',a,sr); tot+=len(a)/sr
print('speech seconds',round(tot,1),'words',sum(len(t.split()) for _,t in LINES.values()))
