"""Kokoro voice lines. Run beside the two Kokoro model files. usage: voices.py <out_dir>"""
import sys
import soundfile as sf, numpy as np
from scipy.signal import resample
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
# spoken slower, then sped up: classic pitched-up cartoon kid voices
L=[('b1','af_nova',1.2,.78,'Guys! The machine knows my name.'),('w1','am_adam',1.3,.72,'So? It gave me soup.'),
('g1','am_puck',1.25,.66,'It gave me a sock! I love this machine.'),
('b2a','af_nova',1.2,.8,"It's a photo."),('b2b','af_nova',1.2,.8,'Of us.'),('b2c','af_nova',1.2,.72,'Right now.'),
('w2','am_adam',1.3,.68,"Then who's taking it?")]
for n,v,p,s,t in L:
    a,sr=k.create(t,voice=v,speed=s,lang='en-us'); a=resample(a,int(len(a)/p))
    i=np.where(abs(a)>.012)[0]; a=a[max(0,i[0]-500):i[-1]+1200]; a=a/abs(a).max()*.8
    sf.write(sys.argv[1]+'/'+n+'.wav',a,sr); print(n,round(len(a)/sr,2))
