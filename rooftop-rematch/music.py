# Rooftop Rematch: synthesized foley + score for the 60 s episode (numpy only). usage: python music.py out.wav
import sys, wave, numpy as np
SR=48000; D=60.5; rng=np.random.default_rng(11)
buf=np.zeros((int(SR*D),2))
HITS=[(9.2,.45),(22.0,1.0),(29.5,.55),(32.0,.6),(34.5,.6),(52.0,1.0)]
HOLD=4/24
rt=lambda a:a+sum(HOLD for h,_ in HITS if a>=h+1e-4)           # animation time -> film time
t=lambda d:np.arange(int(SR*d))/SR
def add(snd,a,gain=1.0,pan=0.0,film=False):
    at=a if film else rt(a); i=int(at*SR); n=min(len(snd),len(buf)-i)
    if n<=0: return
    buf[i:i+n,0]+=snd[:n]*gain*(1-max(0,pan)); buf[i:i+n,1]+=snd[:n]*gain*(1+min(0,pan))
def box(x,n): return np.convolve(x,np.ones(n)/n,mode='same')
def noise(d,n=1): return box(rng.normal(size=int(SR*d)),n)
def kick(d=.3,f0=160,f1=44): x=t(d); return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*24))/SR)*np.exp(-x*10)
def snare(d=.22): x=t(d); return noise(d,2)*np.exp(-x*22)*1.6+np.sin(2*np.pi*185*x)*np.exp(-x*28)*.5
def hat(d=.05): x=t(d); return (rng.normal(size=len(x))-box(rng.normal(size=len(x)),8))*np.exp(-x*70)*.7
def thump(d=.18,f=90): x=t(d); return np.sin(2*np.pi*f*x*np.exp(-x*6))*np.exp(-x*18)
def step(): return thump(.08,140)*.6+noise(.08,6)*np.exp(-t(.08)*40)*.4
def whoosh(d,up=True): x=t(d); e=(x/d)**2 if up else (1-x/d)**2; return noise(d,14)*e*5
def slide(d,f0,f1): x=t(d); return np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*x/d)/SR)*np.exp(-x*1.5)*.45
def brass(f,d=.5): x=t(d); w=sum(np.sin(2*np.pi*f*k*x)/k for k in range(1,8)); return w*np.minimum(1,x*50)*np.exp(-x*5)*.3
def bass(f,d=.3): x=t(d); return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*2*f*x))*np.exp(-x*7)*.6
def beep(f,d=.14): x=t(d); return np.sign(np.sin(2*np.pi*f*x))*.35*np.minimum(1,(d-x)*80)
def crash(d=1.0): x=t(d); return noise(d,3)*np.exp(-x*5)*.5
def boing(f=520,d=.35): x=t(d); return np.sin(2*np.pi*np.cumsum(f*(1+.35*np.sin(x*38))*np.exp(-x*3))/SR)*np.exp(-x*5)*.5
# ---- score: a 112 bpm groove whose layers come and go with the story ----
B=60/112
def groove(a0,a1,kicks=True,hats=True,snares=False,bassline=None,g=1.0):
    n=int((a1-a0)/B)
    for i in range(n):
        a=a0+i*B
        if kicks and i%2==0: add(kick(),a,.55*g)
        if snares and i%2==1: add(snare(),a,.5*g)
        if hats: add(hat(),a+B/2,.35*g)
        if bassline: add(bass(bassline[i%len(bassline)]),a,.55*g)
groove(4.0,19.4,kicks=False,hats=True,bassline=[110,110,131,98],g=.55)             # round 1: sneaky, light
groove(19.4,22.0,kicks=True,hats=True,snares=True,bassline=[110,110,131,98])       # build to the kick
groove(24.5,37.0,kicks=True,hats=True,snares=True,bassline=[98,98,110,131])        # round 2/3: the exchanges
# tension in the wind: a rising drone + a snare roll before the gust
x=t(14); drone=np.sin(2*np.pi*55*x)*.25+np.sin(2*np.pi*82.4*x)*.15; add(drone*(x/14)**1.2*1.0,38.0)
for k in range(0,34): add(snare(.12),46.4+k*.045*(1-k/60),.25*(k/34+.3))
# ---- wind bed ----
w=noise(60,40)*5; wa=np.zeros(len(w)); tt=np.arange(len(w))/SR
def wind(a): return .12 if a<38 else (.12+.88*min(1,(a-38)/8) if a<48.5 else (1.0 if a<52 else max(.15,1-(a-52)/3)))
wa=np.array([wind(v) for v in (tt[::480])]); wa=np.interp(np.arange(len(w))/480,np.arange(len(wa)),wa)
wa*=1+.25*np.sin(tt*1.7)
buf[:len(w),0]+=w*wa*.5; buf[:len(w),1]+=np.roll(w,3000)*wa*.5
# ---- foley ----
for a in np.arange(1.7,4.4,.38): add(step(),a,.5,.2)       # Red Scarf walks in
for a in np.arange(1.1,3.2,.38): add(step(),a,.5,-.2)      # Calm walks in
add(whoosh(.35),7.0,.7,-.2); add(whoosh(.3),7.45,.6,.2); add(whoosh(.25),8.95,.5,.2)
for a in np.arange(20.3,21.7,.19): add(step(),a,.55)       # the run-up
add(whoosh(1.2),20.5,.55); add(slide(1.0,900,150),22.1,.3,.3); add(thump(.3,70),22.65,.8); add(thump(.3,60),23.1,.9)
add(boing(480),23.9,.5,.4)
for a in (28.9,31.0,34.2): add(whoosh(.35),a,.6)
add(thump(.3,70),36.0,.8); add(boing(420),36.6,.4,-.3)
add(whoosh(.5),46.2,.7); add(thump(.2,100),46.9,.5)
add(whoosh(1.4),48.3,.9); add(slide(1.5,700,110),49.0,.3,.4)
add(boing(560),53.6,.5,.5); add(boing(440),54.0,.4,.5)
for k in range(8): add(beep(880 if k%2==0 else 660),53.1+k*.38,.5,.5)   # the car alarm
add(brass(147,.9),56.6,.8); add(brass(220,.9),56.6,.45); add(kick(.5,150,40),56.6,.9); add(crash(1.5),56.6,.35)
# ---- the six hits ----
for a,p in HITS:
    add(kick(.45,200,38),a,1.0*p); add(snare(),a,.9*p); add(crash(.9*p+.3),a,.45*p); add(brass(110 if p>.9 else 165),a,.9*p)
add(kick(.6,150,34),52.0,.9); add(thump(.4,55),52.05,1.0)
buf=np.tanh(buf*.8)*.92
with wave.open(sys.argv[1],'wb') as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((buf*32767).astype('<i2').tobytes())
