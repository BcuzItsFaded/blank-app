"""Foley for OVERTIME, synthesised (no sound library reachable). Writes assets/sfx/*.wav and scenes/sfx.json."""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR=48000; rng=np.random.default_rng(7)
T=lambda d:np.arange(int(d*SR))/SR
N=lambda d:rng.standard_normal(int(d*SR))
filt=lambda x,kind,f,o=2:sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
def put(y,x,at,g=1.0):
    i=int(at*SR); n=min(len(x),len(y)-i)
    if n>0: y[i:i+n]+=x[:n]*g
def ring(freqs,d,decay):  # struck metal/wood: inharmonic partials
    t=T(d); return sum(a*np.sin(2*np.pi*f*t+rng.random()*6)*np.exp(-t*decay*(1+i*.35)) for i,(f,a) in enumerate(freqs))
def burst(d,lo,hi,decay): t=T(d); return filt(N(d),'band',[lo,hi])*np.exp(-t*decay)
def save(name,x,peak=.9):
    f=min(240,len(x)//4); x=x.copy(); x[:96]*=np.linspace(0,1,96); x[-f:]*=np.linspace(1,0,f)
    sf.write(f'assets/sfx/{name}.wav',x*peak/(np.abs(x).max()+1e-9),SR,subtype='PCM_16')
def thunder(d=3.6):
    t=T(d); y=burst(d,200,6000,11)*.9
    roll=filt(N(d),'low',140,3); am=np.abs(filt(N(d),'low',7)); am/=am.max()
    y+=roll/np.abs(roll).max()*(.35+am)*np.exp(-t*.9)*np.minimum(1,t*9)*1.6
    return y
save('thunder',thunder())
r=np.zeros(int(15*SR)); h=filt(N(15),'band',[900,7000]); r+=h*.25
for k in range(900): put(r,burst(.012,1500,8000,400),rng.random()*14.9,rng.random()*1.4)
save('rain',r,.7)
def tick(f): y=burst(.05,f,f*2.6,160); y+=ring([(f*1.1,.5),(f*1.9,.3)],.05,110); return y
tk=np.zeros(int(.6*SR)); put(tk,tick(2300),0); save('tick',tk)
def ticks(d,times,hi=2300):
    y=np.zeros(int(d*SR))
    for i,a in enumerate(times): put(y,tick(hi if i%2==0 else hi*.72),a)
    return y
save('ticks-slow',ticks(5,np.arange(0,4.9,.5)))
save('ticks-fast',ticks(4.4,np.cumsum(np.maximum(.055,.2-np.arange(60)*.006))[np.cumsum(np.maximum(.055,.2-np.arange(60)*.006))<4.3],2600))
bz=T(14); b=sum(np.sin(2*np.pi*120*k*bz)/k for k in range(1,14))*.3+filt(N(14),'band',[2500,6000])*.12
g=np.repeat((rng.random(14*14)>.2)*.7+.3,SR//14+1)[:len(b)]; save('neon',b*filt(g,'low',60),.5)
def thud(d=.5,f=90): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.6*np.exp(-t*30)))/SR)*np.exp(-t*11)+burst(d,120,1800,35)*.5
save('thud',thud()); save('step',thud(.25,120)+burst(.25,600,2500,60)*.3)
lk=np.zeros(int(.6*SR)); put(lk,burst(.05,1500,6000,120),0); put(lk,ring([(1250,.5),(2900,.3)],.12,50),0); put(lk,burst(.09,700,4000,60),.2,1.3); put(lk,thud(.25,150),.2,.6); save('lock',lk)
bell=np.zeros(int(2.4*SR)); put(bell,ring([(2093,1),(3136,.6),(4699,.35),(5920,.2)],2.0,3.2),0); put(bell,ring([(2637,.8),(3951,.4),(5588,.2)],2.0,3.2),.16); save('bell',bell)
sh=np.zeros(int(2.2*SR))
for k in range(160): a=rng.random()**1.6*1.9; put(sh,ring([(rng.uniform(3200,9500),1)],.09,45),a,rng.random()*(1-a/2.4))
save('shimmer',sh,.6)
t=T(1.0); fz=ring([(523,.6),(787,.4),(1319,.3)],1.0,3.5)[::-1]*.8+filt(N(1.0),'high',3000)*(t/1.0)**3*.4; save('freeze-in',fz)
y=np.zeros(int(1.6*SR)); put(y,thud(1.2,46),0,1.4); t=T(1.4); put(y,np.sin(2*np.pi*np.cumsum(900*np.exp(-t*3)+40)/SR)*np.exp(-t*2.6),0,.4); put(y,burst(.3,2000,9000,20),0,.5); save('time-stop',y)
rs=T(1.3); save('riser',filt(N(1.3),'band',[400,5000])*(rs/1.3)**2.4+np.sin(2*np.pi*np.cumsum(120+520*(rs/1.3)**2)/SR)*(rs/1.3)**2*.35)
def swish(d=.35): t=T(d); return filt(N(d),'band',[500,3500])*np.sin(np.pi*t/d)**2
save('swish',swish()); 
p=np.zeros(int(2.4*SR))
for k in range(12): put(p,swish(.11)*1.2+burst(.11,2500,8000,40)*.5,k*.17+.02,.8+rng.random()*.4); put(p,thud(.16,110),k*.17+.12,.5)
save('bills',p)
def clink(): return ring([(rng.uniform(4200,5200),1),(rng.uniform(6500,7800),.6),(rng.uniform(9000,11000),.3)],.22,26)
c=np.zeros(int(.9*SR))
for k in range(14): put(c,clink(),rng.random()**1.5*.6,rng.uniform(.3,1))
save('gems',c)
yw=T(1.5); ph=2*np.pi*np.cumsum(330-150*yw/1.5+9*np.sin(2*np.pi*5*yw))/SR; v=sum(np.sin(ph*k)/k**1.6 for k in range(1,9)); save('yawn',(filt(v,'band',[250,1400])+filt(N(1.5),'band',[500,2000])*.15)*np.sin(np.pi*yw/1.5)**1.4)
cr=np.zeros(int(.9*SR))
for k in range(46): put(cr,burst(.02,500,2600,200),.05+.75*(k/46)**.85,.4+.6*rng.random())
save('creak',cr)
gs=np.zeros(int(.5*SR)); put(gs,burst(.5,900,5000,9)*np.minimum(1,T(.5)*6),0); save('gasp',gs)
bang=thud(1.0,62)*1.2+burst(1.0,300,7000,9)*.8; bang=np.tanh(bang*1.6); save('slam',bang)
gl=np.zeros(int(1.6*SR)); put(gl,bang[:int(.5*SR)],0,.6)
for k in range(10): put(gl,ring([(rng.uniform(250,1400),1),(rng.uniform(1500,3800),.5)],.5,9),.04+rng.random()*.7,rng.uniform(.25,.7))
save('gears',gl)
def crumble(d,n,up=False):
    y=np.zeros(int(d*SR))
    for k in range(n):
        a=rng.random()**(.6 if up else 1.6)*(d-.06); put(y,burst(.035,rng.uniform(300,1800),rng.uniform(2500,7000),120),a,rng.uniform(.2,1))
    return y
save('crumble',crumble(2.2,420,True)+filt(N(2.2),'band',[1500,6000])*.05)
pf=T(1.1); save('poof',filt(N(1.1),'low',1400)*np.minimum(1,pf*30)*np.exp(-pf*4)+np.pad(thud(.5,70),(0,int(.6*SR)))*.7)
br=np.zeros(int(1.9*SR))
for k,a in enumerate([0,.42,.84,1.3]): put(br,swish(.34)+crumble(.34,30)*.3,a)
save('sweep',br)
w=T(2.0); bl=filt(N(2.0),'band',[250,2600])*np.sin(np.pi*np.minimum(1,w/1.6))**1.5*np.exp(-np.maximum(0,w-1.1)*2.5); save('blow',bl+crumble(2.0,200)*.25)
# cue sheet: name, start (s on the film clock), volume
S=15.0; V=32.4; P=42.8; O=65.4
C=[('thunder',0.0,.75),('rain',0.0,.13),('thunder',4.15,.42),('thunder',8.72,.6),('tick',2.45,.5),('tick',2.85,.5),('tick',3.25,.5),('swish',12.5,.45),('slam',12.98,.55),('tick',14.0,.3),
('ticks-slow',S,.32),('neon',S,.09),('step',S+1.5,.3),('step',S+1.95,.3),('lock',S+2.5,.7),('thud',S+4.88,.45),('swish',S+4.95,.3),('tick',S+6.0,.2),('swish',S+9.0,.5),('riser',S+8.62,.4),
('time-stop',S+9.9,.85),('shimmer',S+9.95,.3),('tick',S+11.0,.25),('swish',S+13.3,.4),('step',S+14.55,.4),('step',S+14.98,.4),('step',S+15.41,.4),('creak',S+15.85,.55),('step',S+16.3,.35),('step',S+16.73,.3),
('shimmer',V,.14),('yawn',V+.15,.3),('step',V+.3,.35),('step',V+.78,.35),('step',V+1.26,.35),('step',V+1.73,.35),('step',V+2.2,.35),('step',V+2.68,.35),('bills',V+3.02,.55),('gasp',V+5.55,.3),('gems',V+8.84,.6),('swish',V+9.2,.55),('step',V+9.45,.45),('step',V+9.67,.45),('step',V+9.89,.45),('step',V+10.11,.45),
('step',P+.15,.45),('step',P+.36,.45),('step',P+.57,.45),('step',P+.78,.45),('slam',P+1.1,.6),('gems',P+1.14,.4),('gasp',P+1.35,.35),('tick',P+2.5,.6),('tick',P+2.95,.7),
('slam',P+3.4,.75),('gears',P+3.42,.6),('ticks-fast',P+3.45,.7),('thunder',P+3.5,.3),('creak',P+5.0,.45),('crumble',P+5.3,.18),('shimmer',P+7.2,.4),('tick',P+8.4,.6),('slam',P+9.3,.25),('creak',P+10.5,.4),('gasp',P+10.6,.55),('crumble',P+11.0,.6),('poof',P+12.95,.8),('crumble',P+13.0,.35),
('creak',P+14.3,.5),('bell',P+14.36,.6),('step',P+15.0,.25),('step',P+15.45,.25),('step',P+15.9,.25),('shimmer',P+17.4,.3),('sweep',P+18.15,.55),('gems',P+21.5,.45),('tick',P+21.85,.4),
('thunder',O+.02,.55),('rain',O,.11),('sweep',O+.3,.25),('thunder',O+7.45,.45),('swish',O+11.4,.4),('blow',O+11.95,.95),('slam',O+13.05,.35)]
C+=[('creak',79.8+.12,.5),('slam',79.8+.5,.4)]
json.dump([list(c) for c in C],open('scenes/sfx.json','w'))
