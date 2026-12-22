"""Foley for REPOSSESSED, synthesised (no sound library reachable). Writes assets/sfx/*.wav and scenes/sfx.json."""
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

# ---- new for this film ----
def buzz(f,n=14): ph=2*np.pi*np.cumsum(f)/SR; return sum(np.sin(ph*k+k*k)/k**.8 for k in range(1,n))
def engine(d,f): # f: firing frequency array; pulsed exhaust noise on a low harmonic stack
    p=np.maximum(0,np.sin(2*np.pi*np.cumsum(f)/SR))**3; return np.tanh(filt(buzz(f),'low',700)*.5+filt(N(d),'low',900)*p*2.2)
def var(d,k=.04): v=filt(N(d),'low',5); return 1+k*v/np.abs(v).max()
save('idle',engine(17,44*var(17)),.7); save('cab-hum',filt(engine(13,52*var(13)),'low',420),.7)
t=T(3.2); save('drive-off',engine(3.2,(40+62*(t/3.2)**.7+14*np.sin(t*2.2))*var(3.2))*np.minimum(1,t*4)*np.exp(-np.maximum(0,t-1.4)*1.1))
t=T(1.3); cr=buzz(26+4*np.sin(2*np.pi*7*t),20)*(.5+.5*np.sin(2*np.pi*7*t)); save('crank',np.tanh(filt(cr,'band',[90,1800])))
t=T(2.6); save('hearse-start',engine(2.6,(30+95*np.minimum(1,t/.5)*np.exp(-t*.55))*var(2.6))*np.minimum(1,t*9)*np.exp(-np.maximum(0,t-1.7)*2.4)+np.pad(thud(1.0,50),(0,int(1.6*SR)))[:len(t)]*.6)
save('hearse-idle',engine(9,34*var(9,.08)),.8)
t=T(1.9); f=240+430*np.minimum(1,t/.7)-90*np.maximum(0,t-1.2); save('winch',(filt(buzz(f,9),'band',[300,4200])+filt(N(1.9),'band',[1500,5000])*.3)*np.minimum(1,t*10)*np.minimum(1,(1.9-t)*5))
t=T(2.4); y=np.zeros(len(t))
for k in range(3): put(y,np.sign(np.sin(2*np.pi*1050*T(.28)))*.6*np.hanning(int(.28*SR))**.2,k*.55)
save('beep',filt(y,'band',[700,3500]),.6)
def link(): return ring([(rng.uniform(1100,2300),1),(rng.uniform(2700,4300),.7),(rng.uniform(5200,7600),.4)],.2,34)
y=np.zeros(int(1.3*SR))
for k in range(26): put(y,link(),rng.random()**1.2*1.05,rng.uniform(.2,1))
save('chain',y)
y=np.zeros(int(1.1*SR)); put(y,thud(.5,130),0,.8); put(y,ring([(420,1),(1130,.8),(1870,.5),(3100,.3)],1.0,7),0); save('clank',y)
y=np.zeros(int(1.9*SR)); put(y,burst(.3,1500,12000,26),0,2); put(y,thud(.8,70),0,1.2); put(y,ring([(610,1),(1480,.8),(2770,.6),(5100,.4)],1.6,4),0,.8)
for k in range(34): put(y,link(),.05+rng.random()**1.6*1.5,rng.uniform(.2,.8))
save('snap',np.tanh(y*1.3))
y=np.zeros(int(1.3*SR)); u=T(.5); sq=filt(N(.5),'band',[500,2200])*np.sin(np.pi*u/.5)**2
put(y,sq,0,.8); put(y,thud(.1,170),.52,.4); put(y,sq[::-1],.66,.7); put(y,thud(.1,170),1.17,.4); save('wiper',y)
save('static',(filt(N(1.0),'band',[400,7000])*(.6+.4*np.sign(filt(N(1.0),'low',18)))+np.sin(2*np.pi*np.cumsum(900+700*np.sin(T(1.0)*9))/SR)*.25)*np.minimum(1,T(1.0)*30))
y=np.zeros(int(.2*SR)); put(y,burst(.03,1500,7000,220),0); put(y,burst(.04,900,4000,150),.06,.7); save('click',y)
y=np.zeros(int(.7*SR)); put(y,burst(.04,1800,9000,150),0,1.4); put(y,ring([(1850,1),(3420,.7),(5600,.4)],.6,11),0); put(y,thud(.2,190),.01,.5); save('latch',y)
t=T(1.9); ph=np.cumsum(1050-260*(t/1.9)+45*filt(N(1.9),'low',30)/.05*.05)/SR*2*np.pi; sc=np.sin(ph)+.7*np.sin(ph*1.503)+.4*np.sin(ph*2.01); save('screech',(np.tanh(sc*2)*.5+filt(N(1.9),'band',[900,4500])*.7)*np.minimum(1,t*25)*np.minimum(1,(1.9-t)*2.2))
def wet(d): u=T(d); return filt(N(d),'band',[250,1700])*np.abs(np.sin(2*np.pi*(9*u+16*u*u)))*np.exp(-u*7)
save('squelch',wet(.6)+np.pad(thud(.3,110),(0,int(.3*SR)))[:int(.6*SR)]*.6); save('mudstep',wet(.28)+thud(.28,120)*.5)
y=np.zeros(int(1.0*SR)); put(y,wet(.9),0,1.2); put(y,thud(.8,60),0,1.1); save('splat',y)
y=np.zeros(int(1.2*SR)); put(y,thud(.8,48),0,1.2)
for k in range(26): put(y,burst(.05,400,3500,80),rng.random()**1.4*.6,rng.uniform(.4,1.2))
save('crunch',np.tanh(y))
t=T(.7); save('slide',filt(N(.7),'band',[180,1300])*(.6+.4*np.sin(2*np.pi*23*t))*np.sin(np.pi*t/.7))
y=np.zeros(int(1.2*SR)); put(y,thud(1.1,58),0,1.2); put(y,ring([(190,1),(330,.6),(610,.3)],.6,14),0,.8); save('woodthud',y)
def bone(): return ring([(rng.uniform(700,1500),1),(rng.uniform(1900,3000),.5)],.08,70)
y=np.zeros(int(.6*SR))
for k in range(8): put(y,bone(),k*.055+rng.random()*.02,rng.uniform(.4,1))
save('bones',y)
y=np.zeros(int(.8*SR))
for k in range(3): put(y,burst(.05,500,3000,110),k*.085,.7)
put(y,thud(.5,85),.27,1.3); put(y,ring([(380,1),(980,.6)],.5,14),.27,.8); save('shift',y)
y=np.zeros(int(2.4*SR))
for k in range(30): put(y,clink(),(k//5)*.4+rng.random()*.16,rng.uniform(.3,1))
save('keys',y)
y=np.zeros(int(1.9*SR))
for k in range(7): u=T(.2); put(y,(filt(N(.2),'band',[700,2600])+np.sin(2*np.pi*np.cumsum(900+500*u/.2)/SR)*.12)*np.sin(np.pi*u/.2),k*.26,.7 if k%2 else 1)
save('polish',y)
u=T(.22); save('drip',np.sin(2*np.pi*np.cumsum(520+1300*(u/.22)**2)/SR)*np.exp(-u*18))
t=T(3.4); save('drone',sum(np.sin(2*np.pi*f*t+f)*a for f,a in [(55,1),(58.3,.8),(82,.4),(110.7,.3)])*np.minimum(1,t)*np.minimum(1,(3.4-t)*2))
y=np.zeros(int(2.2*SR)); put(y,bang,0,1.4); put(y,thud(1.6,38),0,1.5); put(y,filt(N(2.0),'low',500)*np.exp(-T(2.0)*2.6),.03,1.2); save('lid-slam',np.tanh(y))
# cue sheet: name, start (s on the film clock), volume
A=14.6; B=32.0; D=46.2; O=68.6
run=lambda a,b,st,n,v:[(n,round(x,3),v) for x in np.arange(a,b,st)]
C=[('thunder',0.0,.7),('rain',0.0,.1),('thunder',2.2,.35),('thunder',10.2,.5),('polish',2.45,.0),('polish',4.8,.3),('polish',6.6,.26),('polish',10.95,.3),('drip',1.3,.3),('drip',4.3,.25),('drip',9.6,.3),('drip',11.9,.25),('swish',12.1,.45),('slam',12.5,.6),
('rain',A,.24),('idle',A,.2),('beep',A+1.2,.4),('neon',A,.05),('step',A+3.25,.3),('clank',A+6.0,.12),('chain',A+8.75,.55),('clank',A+9.9,.85),('chain',A+10.3,.35),('winch',A+11.0,.6),('creak',A+11.7,.45),('chain',A+11.2,.35),
*run(A+12.9,A+13.75,.25,'step',.35),('slam',A+13.95,.4),('crank',A+14.0,.0),('drive-off',A+14.05,.75),
('rain',B,.15),('cab-hum',B,.28),*run(B+.05,B+12.2,1.3,'wiper',.3),('creak',B+4.0,.75),('drone',B+4.0,.35),('click',B+8.85,.6),('static',B+8.95,.45),('thunder',B+9.62,.25),('drone',B+9.6,.45),('gasp',B+11.05,.5),('screech',B+12.38,.75),('thud',B+12.55,.6),
('rain',D,.24),('rain',D+14.5,.24),('clank',D+.0,.2),('mudstep',D+.6,.7),*run(D+1.1,D+3.3,.435,'mudstep',.42),('drone',D+3.3,.45),('latch',D+5.2,.95),('creak',D+5.25,.35),('gasp',D+6.35,.5),('squelch',D+6.9,.85),
('creak',D+7.35,.5),('snap',D+7.9,.95),('winch',D+7.95,.45),('chain',D+8.5,.4),*run(D+9.2,D+10.4,.2,'mudstep',.42),('time-stop',D+10.45,.55),('gasp',D+10.6,.5),('hearse-start',D+11.15,.95),('hearse-idle',D+12.2,.42),
('swish',D+12.35,.5),('splat',D+13.3,.9),('hearse-start',D+13.9,.4),('crunch',D+15.3,.85),('slide',D+16.55,.7),('woodthud',D+17.3,.9),('creak',D+17.4,.4),
('drone',D+18.3,.5),('bones',D+18.75,.45),('shimmer',D+19.3,.15),('bones',D+20.1,.4),('shift',D+21.12,.95),('hearse-start',D+21.6,.7),
('thunder',O+.05,.45),('rain',O,.1),*[('keys',O+x,.32) for x in (.1,2.7,5.1,7.7)],('thunder',O+6.2,.35),('swish',O+10.42,.6),('lid-slam',O+10.71,1.0)]
C=[c for c in C if c[2]>0]
C+=[('creak',81.0+.12,.5),('slam',81.0+.5,.4)]
json.dump([list(c) for c in C],open('scenes/sfx.json','w'))
import os,glob
used={c[0] for c in C}
for p in glob.glob('assets/sfx/*.wav'):
    if os.path.basename(p)[:-4] not in used: os.remove(p)
