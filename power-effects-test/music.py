# Power-effects test: synthesized charge hums, beam roar, explosion (numpy only). usage: python music.py out.wav
import sys, wave, numpy as np
SR=48000; D=20.5; rng=np.random.default_rng(21)
buf=np.zeros((int(SR*D),2))
HOLDS=[3.0,5.4,15.0]; HOLD=4/24
rt=lambda a:a+sum(HOLD for h in HOLDS if a>=h+1e-4)
t=lambda d:np.arange(int(SR*d))/SR
def add(snd,a,gain=1.0,pan=0.0):
    i=int(rt(a)*SR); n=min(len(snd),len(buf)-i)
    if n<=0: return
    buf[i:i+n,0]+=snd[:n]*gain*(1-max(0,pan)); buf[i:i+n,1]+=snd[:n]*gain*(1+min(0,pan))
def box(x,n): return np.convolve(x,np.ones(n)/n,mode='same')
def noise(d,n=1): return box(rng.normal(size=int(SR*d)),n)
def kick(d=.3,f0=160,f1=44): x=t(d); return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*24))/SR)*np.exp(-x*10)
def snare(d=.22): x=t(d); return noise(d,2)*np.exp(-x*22)*1.6+np.sin(2*np.pi*185*x)*np.exp(-x*28)*.5
def hat(d=.04): x=t(d); return (rng.normal(size=len(x))-box(rng.normal(size=len(x)),8))*np.exp(-x*80)*.6
def thump(d=.2,f=80): x=t(d); return np.sin(2*np.pi*f*x*np.exp(-x*6))*np.exp(-x*16)
def whoosh(d,up=True): x=t(d); e=(x/d)**2 if up else (1-x/d)**2; return noise(d,14)*e*5
def brass(f,d=.6): x=t(d); w=sum(np.sin(2*np.pi*f*k*x)/k for k in range(1,8)); return w*np.minimum(1,x*50)*np.exp(-x*4)*.3
def riser(d,f0,f1,saw=True):
    x=t(d); ph=np.cumsum(f0*(f1/f0)**(x/d))/SR; w=(2*(ph%1)-1) if saw else np.sin(2*np.pi*ph)
    return w*(x/d)**1.5*.35+noise(d,6)*(x/d)**2*1.2
def crash(d=1.0): x=t(d); return noise(d,3)*np.exp(-x*5)*.5
def roar(d): # a sustained beam: banded noise with a growl LFO
    x=t(d); n=noise(d,5)*(1+.5*np.sin(2*np.pi*38*x)); return n*np.minimum(1,x*8)*np.minimum(1,(d-x)*6)*2.2+np.sin(2*np.pi*70*x)*.3
def ding(f=1760,d=1.4): x=t(d); return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.01*x))*np.exp(-x*3.5)*.4
# --- power-up 1 (Red Scarf), power-up 2 (Calm): rising hums, then a burst ---
add(riser(2.0,90,420,False),1.0,.6,-.4); add(noise(2.0,30)*np.linspace(0,1,int(SR*2.0))*3,1.0,.3,-.4)
add(kick(.6,130,36),3.0,1.1); add(crash(1.6),3.0,.55); add(brass(110,1.2),3.0,.9); add(whoosh(.9,False),3.05,.6,-.3)
add(riser(2.0,110,520,False),3.4,.6,.4)
add(kick(.6,130,40),5.4,1.0); add(crash(1.4),5.4,.5); add(brass(147,1.0),5.4,.85); add(whoosh(.8,False),5.45,.6,.3)
# aura crackle
for a in np.arange(3.3,5.6,.13): add(hat(.03)*1.5,a+rng.random()*.05,.3,rng.uniform(-.6,.6))
# --- super-speed flurry: 12 exchanges at 0.25 s ---
B=.25/2
for i in range(0,24): add(hat(),6.0+i*B,.35)
for k in range(12):
    a=6.0+k*.25; add(whoosh(.12),a-.08,.55,rng.uniform(-.7,.7)); add(thump(.18,rng.uniform(70,130)),a,.9); add(snare(.14),a,.5); add(hat(.03),a,.5)
    if k%3==0: add(crash(.35),a,.3)
# --- charges, beams ---
add(riser(2.2,200,1400),9.2,.55,-.3); add(riser(1.3,260,1500),10.2,.5,.3)
add(roar(3.45),11.6,.75); add(kick(.6,120,34),11.6,1.0); add(brass(110,1.0),11.6,.7)
for a in np.arange(12.0,15.0,.06): add(hat(.03)*2,a+rng.random()*.03,.28,rng.uniform(-.8,.8))
add(riser(1.5,60,300,False),13.5,.4)
# --- explosion ---
add(kick(.9,110,26),15.0,1.3); add(noise(3.0,4)*np.exp(-t(3.0)*1.6)*3.0,15.0,.9); add(crash(2.2),15.0,.7); add(brass(73,1.5),15.0,.9)
for a in np.arange(15.1,15.8,.07): add(hat(.03)*2,a,.3,rng.uniform(-.8,.8))   # the frame cracks
add(whoosh(1.0),15.05,.7); add(ding(),16.3,.5,-.4)
# --- aftermath ---
add(brass(147,.9),18.0,.7); add(brass(220,.9),18.0,.4); add(kick(.5,150,40),18.0,.8); add(crash(1.5),18.0,.35)
buf=np.tanh(buf*.7)*.92
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
