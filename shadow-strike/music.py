# Shadow Strike: synthesized score + foley (numpy only). usage: python music.py out.wav
import sys, wave, numpy as np
SR=48000; D=60.6; rng=np.random.default_rng(31)
buf=np.zeros((int(SR*D),2))
HOLDS=[8.2,23.0,37.0,42.2,50.0,52.4]; HOLD=4/24
rt=lambda a:a+sum(HOLD for h in HOLDS if a>=h+1e-4)
t=lambda d:np.arange(int(SR*d))/SR
def add(snd,a,gain=1.0,pan=0.0):
    i=int(rt(a)*SR); n=min(len(snd),len(buf)-i)
    if n<=0: return
    buf[i:i+n,0]+=snd[:n]*gain*(1-max(0,pan)); buf[i:i+n,1]+=snd[:n]*gain*(1+min(0,pan))
def box(x,n): return np.convolve(x,np.ones(n)/n,mode='same')
def noise(d,n=1): return box(rng.normal(size=int(SR*d)),n)
def kick(d=.3,f0=160,f1=44): x=t(d); return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*24))/SR)*np.exp(-x*10)
def snare(d=.2): x=t(d); return noise(d,2)*np.exp(-x*22)*1.5+np.sin(2*np.pi*185*x)*np.exp(-x*28)*.5
def hat(d=.04): x=t(d); return (rng.normal(size=len(x))-box(rng.normal(size=len(x)),8))*np.exp(-x*80)*.6
def thump(d=.2,f=80): x=t(d); return np.sin(2*np.pi*f*x*np.exp(-x*6))*np.exp(-x*16)
def whoosh(d,up=True): x=t(d); e=(x/d)**2 if up else (1-x/d)**2; return noise(d,14)*e*5
def swish(d,f0,f1): x=t(d); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(x/d))/SR)*np.exp(-x*(4/d))*.35+noise(d,3)*np.exp(-x*(5/d))*.8
def clang(d=.9): x=t(d); return sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in[(1650,5),(2480,6),(3900,9),(5200,12)])*.28+noise(.05,1).__class__(0) if False else sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in[(1650,5),(2480,6),(3900,9),(5200,12)])*.28
def pluck(f,d=.5): x=t(d); return (np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*2*f*x)*np.exp(-x*6)+.25*np.sin(2*np.pi*3*f*x)*np.exp(-x*10))*np.exp(-x*7)*.4
def wood(d=.07): x=t(d); return np.sin(2*np.pi*900*x)*np.exp(-x*60)*.5+np.sin(2*np.pi*1350*x)*np.exp(-x*80)*.3
def brass(f,d=.6): x=t(d); w=sum(np.sin(2*np.pi*f*k*x)/k for k in range(1,8)); return w*np.minimum(1,x*50)*np.exp(-x*4)*.3
def riser(d,f0,f1): x=t(d); ph=np.cumsum(f0*(f1/f0)**(x/d))/SR; return (2*(ph%1)-1)*(x/d)**1.5*.3+noise(d,6)*(x/d)**2*1.2
def crash(d=1.0): x=t(d); return noise(d,3)*np.exp(-x*5)*.5
def roar(d): x=t(d); n=noise(d,5)*(1+.5*np.sin(2*np.pi*38*x)); return n*np.minimum(1,x*8)*np.minimum(1,(d-x)*6)*2.2+np.sin(2*np.pi*70*x)*.3
def whirr(d): x=t(d); return noise(d,9)*(.6+.4*np.sin(2*np.pi*26*x))*np.minimum(1,x*10)*np.minimum(1,(d-x)*10)*2.2
def ding(f=1760,d=1.4): x=t(d); return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.01*x))*np.exp(-x*3.5)*.4
def poof(): x=t(.45); return noise(.45,20)*np.exp(-x*8)*4+thump(.45,60)*.6
# ---- score: koto-like pentatonic plucks over a woodblock tick; drums join in the later rounds ----
SC=[164.8,196.0,220.0,246.9,293.7,329.6,392.0]
B=60/104
pat=[0,2,4,2,3,1,0,4]
def plucks(a0,a1,g=1.0,step=1):
    n=int((a1-a0)/B*2)
    for i in range(0,n,step): add(pluck(SC[pat[i%8]]),a0+i*B/2,.5*g,rng.uniform(-.3,.3))
plucks(3.0,16.0,.8,1)
for a in np.arange(3.0,16.0,B): add(wood(),a,.5)
plucks(16.0,28.0,1.0,1)
for a in np.arange(16.0,29.0,B): add(kick(.25,120,50),a,.6); add(wood(),a+B/2,.5)
add(riser(1.4,120,700),28.4,.6); add(kick(.6,130,36),29.6,.9); add(brass(98,1.0),29.6,.7); add(crash(1.0),29.6,.35)
plucks(28.0,36.0,1.1,1)
for a in np.arange(28.0,36.0,B/2): add(hat(),a,.35)
for a in np.arange(28.0,36.0,B): add(kick(.25,120,50),a,.7)
for a in np.arange(28.0+B,36.0,2*B): add(snare(),a,.5)
plucks(40.0,50.0,1.0,1)
for a in np.arange(40.0,50.0,B/2): add(hat(),a,.35)
for a in np.arange(40.0,50.0,B): add(kick(.25,120,50),a,.8)
for a in np.arange(40.0+B,50.0,2*B): add(snare(),a,.55)
plucks(52.0,60.0,.6,2)
# ---- foley ----
add(poof(),1.55,.7); add(swish(.4,600,2000),2.2,.2)
for i in range(5): add(swish(.18,2600,900),6.0+i*.012,.5,rng.uniform(-.5,.5))
add(thump(.1,300),6.55,.6); add(swish(.4,900,2800),7.5,.55,.3)
add(clang(),8.2,.8); add(kick(.3,160,50),8.2,.7); add(crash(.5),8.2,.3)
add(swish(.5,2000,5200),12.4,.6); add(clang(.5),12.55,.3)
add(poof(),17.4,.7)
for a in (19.0,19.7,20.4,22.2): add(swish(.4,1800,4600),a-.1,.6,.2); add(whoosh(.3),a-.05,.5)
for a in np.arange(18.9,21.3,.19): add(thump(.08,140)*.6,a,.4)
add(poof(),21.2,.5); add(kick(.5,200,38),23.0,1.1); add(snare(),23.0,.9); add(crash(.8),23.0,.5); add(brass(110,.8),23.0,.8)
for i in range(3): add(poof(),23.1+i*.04,.5,(i-1)*.5)
add(whirr(3.6),30.6,.55); add(whirr(2.5),31.4,.4,.2)
for a,p in [(33.0,.7),(33.6,.75),(34.2,.9)]: add(kick(.3,180,44),a,p); add(snare(.15),a,p*.7); add(wood(),a,.8)
add(riser(2.0,110,520),35.0,.6); add(kick(.6,130,36),37.0,1.0); add(crash(1.4),37.0,.5); add(brass(110,1.0),37.0,.85)
for a in np.arange(35.2,38.0,.13): add(hat(.03)*1.5,a,.3,rng.uniform(-.6,.6))
add(whirr(2.8),43.8,.45); add(riser(2.0,200,1400),44.6,.5)
add(riser(1.8,200,900),44.6,.6); add(ding(1100,1.6),46.4,.6); add(brass(110,1.0),46.4,.6); add(kick(.6,120,34),46.4,1.0)
for a in np.arange(46.9,48.2,.11): add(clang(.12)*.6,a+rng.random()*.03,.2,rng.uniform(-.8,.8))
for a in np.arange(47.7,49.0,.1): add(wood(.07),a,.5,-.6)
# exchange: kick into guard, slash, punch
add(thump(.2,90),40.6,.9); add(clang(.6),40.6,.7); add(swish(.4,2200,900),41.3,.7,.3); add(whoosh(.3),41.3,.4)
add(kick(.4,200,40),42.2,1.0); add(snare(.2),42.2,.8); add(crash(.5),42.2,.3)
# uppercut, launch, axe kick slam (no explosion)
add(kick(.7,170,34),50.0,1.2); add(snare(.2),50.0,.8); add(riser(.5,300,1500),49.5,.5); add(whoosh(1.4),50.1,.7)
add(riser(1.2,200,900),51.0,.5); add(swish(.6,3000,500),51.9,.6)
add(kick(1.0,100,24),52.4,1.4); add(noise(2.0,6)*np.exp(-t(2.0)*3)*3.0,52.4,.8); add(crash(1.8),52.4,.6); add(brass(73,1.2),52.4,.8)
add(ding(),53.2,.5,-.4)
for k,f in enumerate([880,1100,1320]): add(ding(f,.9),54.0+k*.3,.18)
add(brass(147,.9),57.0,.7); add(brass(220,.9),57.0,.4); add(kick(.5,150,40),57.0,.8); add(crash(1.5),57.0,.35)
buf=np.tanh(buf*.75)*.92
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
