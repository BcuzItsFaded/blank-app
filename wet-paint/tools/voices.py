"""Synthesise every line with local Kokoro, pitch it into a character, write WAVs.
usage: voices.py <kokoro.onnx> <voices.bin> <outdir>"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro(sys.argv[1],sys.argv[2]); out=sys.argv[3]; os.makedirs(out,exist_ok=True)
CH={ # voice, speed, pitch ratio, extra ffmpeg filters
 'f':('af_bella',0.98,1.22,'treble=g=2'),
 'g':('am_puck',0.88,0.89,'vibrato=f=6.5:d=0.18,acompressor=threshold=0.1:ratio=3'),
 'b':('bm_george',0.78,0.78,'bass=g=4,aecho=0.8:0.6:45:0.18')}
L=[('f1','One blank wall. One full can.'),('f2',"Let's get loud!"),('g1','Yo!'),
('f3','Whoa! It talks!'),('g2','You forgot my arms.'),('f4','Oh! My bad.'),
('g3','Wow! Jazz hands!'),('b1','Grey.'),('b2','Everything, must be, grey.'),('f5','Run!'),
('g4',"I'm a wall! Where do I run?"),('g5','Mmm... needs flavor.'),('f6','Uh oh.'),
('b3','My uniform!'),('b4','Do I look, fresh?'),('f7','So fresh!'),('g6','So fresh!')]
d={}
for id,t in L:
    v,s,p,x=CH[id[0]]; a,sr=k.create(t,voice=v,speed=s,lang='en-us')
    i=np.where(np.abs(a)>.02)[0]; a=a[max(0,i[0]-400):i[-1]+1500]; sf.write('/tmp/_l.wav',a,sr)
    f=f'{out}/{id}.wav'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_l.wav','-af',f'rubberband=pitch={p}:formant=shifted,{x},aresample=44100','-ac','1',f],check=True)
    a,sr=sf.read(f); a=a/np.abs(a).max()*.9; sf.write(f,a,sr); d[id]=round(len(a)/sr,2)
print(json.dumps(d))
