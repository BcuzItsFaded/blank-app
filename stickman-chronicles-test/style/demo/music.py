# Stickman Chronicles demo: synthesized foley + drum-hit score (numpy only). usage: python music.py out.wav
import sys, wave, numpy as np
SR=48000; D=6.2; rng=np.random.default_rng(4)
buf=np.zeros((int(SR*D),2))
def add(snd,at,gain=1,pan=0):
    i=int(at*SR); n=min(len(snd),len(buf)-i)
    if n<=0: return
    buf[i:i+n,0]+=snd[:n]*gain*(1-max(0,pan)); buf[i:i+n,1]+=snd[:n]*gain*(1+min(0,pan))
t=lambda d: np.arange(int(SR*d))/SR
def lp(x,a):
    y=np.zeros_like(x); s=0
    for i,v in enumerate(x): s+=a*(v-s); y[i]=s
    return y
def kick(d=.35,f0=170,f1=42): x=t(d); return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*22))/SR)*np.exp(-x*9)
def snare(d=.25): x=t(d); return (rng.normal(size=len(x))*np.exp(-x*20)*.8+np.sin(2*np.pi*190*x)*np.exp(-x*25)*.5)
def whoosh(d,up=True): x=t(d); n=rng.normal(size=len(x)); e=(x/d)**2 if up else (1-x/d)**2; return lp(n,.12)*e*3
def slide(d,f0,f1): x=t(d); return np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*x/d)/SR)*np.exp(-x*2)*.5
def brass(f,d=.5): x=t(d); w=sum(np.sin(2*np.pi*f*k*x)/k for k in range(1,8)); return w*np.minimum(1,x*60)*np.exp(-x*5)*.3
def crash(d=1.2): x=t(d); return rng.normal(size=len(x))*np.exp(-x*5)*.35
# 0.0-1.2: run-up: soft kick pulse + whoosh
for k in range(0,5): add(kick(.2,110,50),.1+k*.25,.35)
add(whoosh(.8),.4,.5,-.3)
# 1.2 hit (visual freeze is 4 frames; the sound is one slam)
add(kick(.5,200,38),1.2,1.1); add(snare(),1.2,.9); add(crash(),1.2,.5); add(brass(110),1.2,1.0)
add(whoosh(.5,False),1.3,.45,.3)
add(slide(1.0,900,140),1.3,.35,.4)                    # victim flying, falling pitch
# 2.4 landing
add(kick(.5,160,34),2.4,1.1); add(snare(.3),2.4,.8); add(brass(82),2.4,.9); add(crash(.8),2.4,.3)
# 2.9-4.3 dazed boings
for k,f in enumerate([520,430,360]): add(slide(.35,f,f*.7)*np.exp(-t(.35)*4)*2,2.95+k*.35,.35,.2)
# 4.4 end card: stinger
add(kick(.6,150,40),4.4,1.0); add(snare(.4),4.4,.7); add(brass(147,.9),4.4,.9); add(brass(220,.9),4.4,.5); add(crash(1.5),4.4,.4)
buf=np.tanh(buf*.9)*.9
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
