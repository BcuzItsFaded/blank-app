"""Foley for VACANCY, synthesised (no sound library reachable). Writes assets/sfx/*.wav and scenes/sfx.json."""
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

# ---- the morgue ----
t=T(1.6); save('match',filt(N(1.6),'band',[1200,9000])*(np.exp(-((t-.12)/.07)**2)*1.3+np.exp(-np.maximum(0,t-.2)*3.2)*(t>.2)*.8)+filt(N(1.6),'low',300)*np.exp(-t*3)*.6)
save('flame',filt(N(13),'band',[120,1100])*(.5+.5*np.abs(filt(N(13),'low',9))/np.abs(filt(N(13),'low',9)).max()),.5)
b=T(30); h=sum(np.sin(2*np.pi*f*b)*a for f,a in [(59.5,1),(119,.7),(178.5,.25),(238,.18)])*(1+.12*np.sin(2*np.pi*.7*b))+filt(N(30),'low',260)*.7; save('fridge',h,.6)
b=T(26); z=sum(np.sin(2*np.pi*120*k*b)/k**.7 for k in range(1,22)); g=np.repeat((rng.random(26*12)>.16)*.75+.25,SR//12+1)[:len(b)]; save('tubes',filt(z,'high',500)*filt(g,'low',50),.5)
y=np.zeros(int(3.2*SR))
for k in range(5): u=T(.34); put(y,np.sin(2*np.pi*np.cumsum(1750+420*np.sin(np.pi*u/.34))/SR)*np.sin(np.pi*u/.34)**2*.35,k*.62+.1)
y+=filt(N(3.2),'band',[150,900])*.12*np.minimum(1,(3.2-T(3.2))*2); save('cart',y)
def roll(d,up=0): u=T(d); return filt(N(d),'band',[180,2600])*(.7+.3*np.sin(2*np.pi*27*u))*np.sin(np.pi*np.minimum(1,u/d))**.6+np.sin(2*np.pi*(140+60*u)*u)*.12
y=np.zeros(int(1.3*SR)); put(y,roll(.95),0,1); put(y,thud(.4,95),.88,1.0); save('roll',y); save('roll-long',roll(2.2))
y=np.zeros(int(1.4*SR))
for k in range(4): u=T(.24); put(y,(np.sin(2*np.pi*np.cumsum(620+300*u/.24+40*np.sin(u*300))/SR)*.5+filt(N(.24),'band',[500,2500])*.4)*np.sin(np.pi*u/.24),k*.33)
save('tug',y)
y=np.zeros(int(.5*SR)); u=T(.09); put(y,np.sin(2*np.pi*np.cumsum(420+1500*u/.09)/SR)*np.exp(-u*18),0,1.4); put(y,burst(.05,900,7000,120),0,.7); put(y,ring([(3100,1),(4700,.6)],.4,12),.05,.3); save('pop',y)
y=np.zeros(int(.7*SR)); put(y,burst(.03,900,6000,190),0,1.2); put(y,thud(.5,72),.0,1.0); put(y,ring([(2400,1),(3900,.5)],.3,16),.02,.2); save('tube-off',y)
y=np.zeros(int(1.3*SR))
for a in (0,.65):
    u=T(.5); q=sum(np.sin(2*np.pi*np.cumsum(f+500*u+60*filt(N(.5),'low',60)/.05*.05)/SR) for f in (2100,2870,3650)); put(y,(q*.25+filt(N(.5),'band',[1500,8000])*.8)*(.6+.4*np.sign(np.sin(2*np.pi*46*u)))*np.sin(np.pi*u/.5),a)
save('scratch',y)
y=np.zeros(int(1.7*SR)); put(y,bang[:int(.4*SR)],0,.5)
for k in range(34): put(y,ring([(rng.uniform(1900,4200),1),(rng.uniform(4500,8200),.7),(rng.uniform(8500,12000),.3)],.35,rng.uniform(12,30)),.03+rng.random()**1.5*1.2,rng.uniform(.3,1))
save('clatter',y)
def mlatch(): y=np.zeros(int(.32*SR)); put(y,burst(.02,1200,7000,240),0,1.2); put(y,ring([(rng.uniform(900,1300),1),(rng.uniform(2300,2900),.6)],.28,24),.01,.8); put(y,thud(.2,140),.01,.5); return y
save('dlatch',mlatch()); y=np.zeros(int(2.6*SR))
for a in np.cumsum(np.maximum(.035,.16-np.arange(60)*.004)): 
    if a<2.3: put(y,mlatch(),a,rng.uniform(.4,1))
save('wave',y)
def beat(): y=np.zeros(int(.8*SR)); put(y,thud(.3,52),0,1); put(y,thud(.3,46),.24,.7); return filt(y,'low',220)
y=np.zeros(int(4*SR)); [put(y,beat(),k*.78) for k in range(5)]; save('heart',y)
y=np.zeros(int(1.6*SR)); [put(y,thud(.4,100)+burst(.4,300,2600,24)*.8+ring([(330,1),(710,.5)],.4,14)*.4,k*.35) for k in range(4)]; save('pound',y)
u=T(1.5); save('sizzle',filt(N(1.5),'high',2600)*np.minimum(1,u*5)*np.exp(-u*1.2)*(.7+.3*np.abs(filt(N(1.5),'low',30))/np.abs(filt(N(1.5),'low',30)).max()))
save('blink',wet(.3)); save('riser2',filt(N(2.4),'band',[300,3800])*(T(2.4)/2.4)**2.5+np.sin(2*np.pi*np.cumsum(90+380*(T(2.4)/2.4)**2)/SR)*(T(2.4)/2.4)**2*.5)
# the scream: a buzzing throat through open-vowel formants, voice cracking upward, in a tiled room
d=1.9; u=T(d); f=(430+330*np.minimum(1,u/.18)-150*np.maximum(0,u-1.2)+16*np.sin(2*np.pi*6.5*u)+14*filt(N(d),'low',40)/np.abs(filt(N(d),'low',40)).max()); ph=2*np.pi*np.cumsum(f)/SR
src=sum(np.sin(ph*k)/k**.7 for k in range(1,16))*(1+.35*np.sin(ph/2))+N(d)*.5
v=filt(src,'band',[750,1150])*1.3+filt(src,'band',[1250,1750])*1.0+filt(src,'band',[2600,3500])*.7
v=np.tanh(v*1.2)*np.minimum(1,u*22)*np.minimum(1,(d-u)*4); n=int(1.5*SR); y=np.zeros(len(v)+n); ir=N(1.5)*np.exp(-T(1.5)*3.4); ir=filt(ir,'band',[300,4500]); ir/=np.sqrt((ir**2).sum())
from scipy.signal import fftconvolve
y[:len(v)]+=v; w=fftconvolve(v,ir); y[:min(len(w),len(y))]+=w[:len(y)]*.3; save('scream',y)
u=T(1.6); sk=np.sin(2*np.pi*np.cumsum(820+130*np.sin(u*17))/SR); save('heels',(sk*.35+filt(N(1.6),'band',[600,3000])*.7)*(.5+.5*np.sin(2*np.pi*3.4*u)**2))
y=np.zeros(int(1.0*SR)); 
for k in range(5): put(y,burst(.05,1500,7000,90),k*.07+rng.random()*.03,.8)
put(y,sum(np.sin(2*np.pi*120*k*T(.7))/k for k in range(1,12))*np.exp(-T(.7)*4),.2,.3); save('tube-on',y)
# ---- the wax museum ----
t=T(1.6); save('inhale',filt(N(1.6),'band',[500,3600])*(t/1.6)**1.2*np.minimum(1,(1.6-t)*14)*(.45+.55*np.abs(np.sin(2*np.pi*(15*t+5*t*t))))+sum(ring([(rng.uniform(2200,5200),1)],1.6,20)*0 for _ in range(1)))
y=np.zeros(int(1.6*SR))
for k in range(40): put(y,burst(.02,2500,8000,220),rng.random()*1.4,rng.uniform(.1,.5))
save('glass',y)
t=T(1.7); f=150+70*t+26*np.sin(2*np.pi*1.7*t); save('waxcreak',filt(np.sign(np.sin(2*np.pi*np.cumsum(f*.35)/SR))*np.exp(-((np.cumsum(f*.35)/SR)%.5)*9),'band',[220,1900])*np.sin(np.pi*t/1.7)**.7+filt(N(1.7),'band',[200,900])*.15*np.sin(np.pi*t/1.7))
y=np.zeros(int(.8*SR)); put(y,thud(.7,92),0,1.2); put(y,ring([(210,1),(340,.6),(520,.4)],.6,12),0,.8); save('hollow',y)
y=np.zeros(int(1.5*SR))
for k in range(9): put(y,ring([(rng.uniform(900,1400),1),(2700,.5)],.12,45),.02+k*.15*(1+k*.02),.8*.9**k)
put(y,filt(N(1.4),'band',[250,1300])*np.exp(-T(1.4)*1.6)*.3,0); save('rollaway',y)
y=np.zeros(int(1.6*SR)); put(y,bang,0,.9); put(y,ring([(310,1),(742,.8),(1190,.6),(2010,.4)],1.5,3),0,1.1); save('gong',y)
y=np.zeros(int(.5*SR)); u=T(.4); put(y,filt(np.sign(np.sin(2*np.pi*120*u))+N(.4),'band',[900,6000])*np.exp(-u*7),0); put(y,burst(.03,1500,9000,200),0,2); save('zap',y)
t=T(4.0); save('pour',(filt(N(4),'band',[180,900])*(.6+.4*np.sin(2*np.pi*(3*t+.6*np.sin(5*t))))+filt(N(4),'high',3500)*.16*(.6+.4*np.sin(2*np.pi*9*t)))*np.minimum(1,t*3)*np.minimum(1,(4-t)*2))
y=np.zeros(int(.9*SR)); u=T(.22); put(y,np.sin(2*np.pi*np.cumsum(330-700*u)/SR)*np.sin(np.pi*u/.22),.0); put(y,wet(.4),.08,.9); put(y,thud(.3,70),.2,.6); save('gulp',y)
u=T(.5); save('croak',filt(N(.5),'band',[600,2600])*(np.sin(2*np.pi*28*u)>0)*np.sin(np.pi*u/.5)*.8)
t=T(7); save('birds',sum(np.sin(2*np.pi*np.cumsum(f0+500*np.sin(2*np.pi*r*t))/SR)*(np.sin(2*np.pi*q*t+p)>.72) for f0,r,q,p in [(3300,11,.7,0),(4100,14,.53,2),(2900,9,.41,4)])*.5,.4)
y=np.zeros(int(.4*SR)); put(y,burst(.03,1500,9000,190),0,1.6); put(y,ring([(1500,1),(2600,.6)],.2,40),0,.9); save('matchsnap',y)
y=np.zeros(int(.5*SR)); put(y,burst(.04,2500,9000,120),0); put(y,ring([(3900,1),(5600,.6)],.3,24),.05,.5); put(y,filt(N(.35),'low',900)*np.exp(-T(.35)*9),.08,.9); save('lighter',y)
b=T(30); save('hall',filt(N(30),'low',240)+sum(np.sin(2*np.pi*f*b)*a for f,a in [(49,.018),(73.5,.012)]),.5)
# ---- dead air ----
def hiss(d): x=filt(N(d),'band',[700,8000]); return x*(.75+.25*np.sign(filt(N(d),'low',14)))
save('hiss',hiss(16),.5); save('hiss-short',hiss(1.4)*np.minimum(1,T(1.4)*30))
u=T(2.0); f=96+34*np.sin(np.pi*u/2.0)+5*np.sin(2*np.pi*5*u); src=buzz(f,24)*(1+.3*np.sin(2*np.pi*23*u))+N(2.0)*.25
g=(filt(src,'band',[280,560])*1.4+filt(src,'band',[700,1000])+filt(src,'band',[2200,2700])*.25)*np.sin(np.pi*u/2.0)**.6; y=np.zeros(int(3.0*SR)); put(y,g,0); w=fftconvolve(g,filt(N(1.2)*np.exp(-T(1.2)*4),'band',[200,2500])); put(y,w/np.abs(w).max()*np.abs(g).max()*.6,0); save('groan',y)
def ding(f): return ring([(f,1),(f*2.01,.5),(f*3.02,.25)],.5,9)
save('ding',ding(1320)); y=np.zeros(int(2.4*SR))
for k in range(17): put(y,ding(rng.choice([1320,1568,1760,2093])),k*.12+rng.random()*.03,rng.uniform(.4,1))
save('dings',y)
y=np.zeros(int(.7*SR)); u=T(.1); put(y,burst(.03,700,3000,160),.0,.9); put(y,np.sin(2*np.pi*np.cumsum(260+900*u/.1)/SR)*np.sin(np.pi*u/.1),.06,.8); put(y,wet(.4),.1,.9); put(y,thud(.2,120),.2,.5); save('swallow',y)
u=T(1.9); save('drag',filt(N(1.9),'band',[140,1500])*(.35+.65*np.abs(np.sin(2*np.pi*(9*u+1.5*np.sin(4*u)))))*np.sin(np.pi*u/1.9)**.5+filt(np.sign(np.sin(2*np.pi*np.cumsum(70+20*np.sin(7*u))/SR)),'band',[200,1200])*.12*np.sin(np.pi*u/1.9))
def fb(d,f0,f1): u=T(d); return np.tanh((np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*(u/d)+14*np.sin(2*np.pi*7*u))/SR)+.4*np.sin(2*np.pi*np.cumsum(2.01*(f0+(f1-f0)*(u/d)))/SR))*2)*np.minimum(1,u*5)
x=fb(1.6,2350,2700); x*=np.minimum(1,(1.6-T(1.6))*2); save('feedback',x*.8+hiss(1.6)*.15,.7)
x=fb(1.2,1900,3100)*(T(1.2)/1.2)**.5+hiss(1.2)*.2; n0=int(1.2*SR); sf.write('assets/sfx/feedback-cut.wav',x/np.abs(x).max()*.75,SR,subtype='PCM_16')
u=T(.35); save('drop',np.sin(2*np.pi*np.cumsum(620-900*u)/SR)*np.exp(-u*7)); save('mic-thump',thud(.4,75)+burst(.4,200,1500,40)*.6)
y=np.zeros(int(.9*SR)); put(y,thud(.4,140),0,.9); put(y,burst(.05,2500,10000,120),0,1.6)
for k in range(12): put(y,ring([(rng.uniform(3500,7500),1)],.2,40),.02+rng.random()*.35,rng.uniform(.2,.7))
save('glasscrack',y)
u=T(1.1); save('muffle',filt(buzz(300+70*np.sin(2*np.pi*3*u)+60*np.sin(17*u),14),'band',[180,620])*np.sin(np.pi*u/1.1)**.5)
y=np.zeros(int(1.4*SR)); 
for k in range(22): put(y,burst(.05,200,1600,90),rng.random()*1.2,rng.uniform(.2,.9))
save('dirt',y); save('roomtone',filt(N(30),'low',200),.5)
u=T(27); rn=filt(N(27),'band',[250,2600])*.5+filt(N(27),'low',300)*.5; save('rain-in',rn,.6); save('rain-b',rn[::-1][:int(21.8*SR)],.6); save('rain-c',rn[:int(19.8*SR)],.03)
u=T(.5); save('notify',ring([(587,1),(1174,.4)],.5,7)+np.pad(ring([(440,1),(880,.4)],.36,6),(int(.14*SR),0))[:int(.5*SR)])
# ---- vacancy ----
rn=filt(N(30),'band',[300,5000])*.5+filt(N(30),'low',300)*.4
def rainbed(d,muf): x=rn[:int(d*SR)].copy(); x=filt(x,'low',900) if muf else x; f=int(.4*SR); x[-f:]*=np.linspace(1,0,f); x[:f]*=np.linspace(0,1,f); return x
save('rain-crypt',rainbed(16.8,1),.6); save('rain-out',rainbed(16.2,0),.5); save('rain-room',rainbed(28.6,1),.6); save('rain-taken',rainbed(29.6,1),.6)
u=T(3.4); save('fly',filt(np.sign(np.sin(2*np.pi*np.cumsum(190+34*np.sin(2*np.pi*1.7*u)+22*filt(N(3.4),'low',6)*8)/SR)),'band',[300,4000])*(.35+.65*np.abs(np.sin(2*np.pi*.55*u))))
def dripd(): y=np.zeros(int(1.3*SR)); u=T(.12); d=np.sin(2*np.pi*np.cumsum(900+1500*u/.12)/SR)*np.exp(-u*30); [put(y,d,k*.17,.75**k*(1 if k==0 else .4)) for k in range(6)]; return y
save('drip-room',dripd()); y=np.zeros(int(.6*SR)); put(y,dripd()[:int(.5*SR)],0,1); put(y,burst(.1,900,6000,50),.02,.7); save('plip',y)
y=np.zeros(int(1.0*SR)); put(y,wet(.55),.0,1); put(y,wet(.4)[::-1],.28,.7); put(y,thud(.25,70),.0,.7); save('squelch-step',y)
y=np.zeros(int(.4*SR)); put(y,mlatch(),0,1); put(y,burst(.02,3000,9000,200),.0,1.2); save('case-latch',y)
y=np.zeros(int(1.0*SR)); put(y,burst(.05,1500,12000,110),0,2.2); put(y,thud(.2,160),0,.6)
for k in range(9): put(y,ring([(rng.uniform(3500,7500),1)],.2,40),.05+rng.random()*.5,rng.uniform(.15,.5))
save('bulb-snap',y)
u=T(8); save('lamp-buzz',filt(buzz(np.full(len(u),120.),20),'band',[200,3000])*(1+.2*np.sin(2*np.pi*9*u)))
y=np.zeros(int(1.7*SR))
for k in range(13): put(y,rng.choice([.6,1])*mlatch(),k*.12+rng.random()*.03,rng.uniform(.5,1))
save('rattle',y)
u=T(1.5); save('floor-roll',(filt(N(1.5),'band',[200,1400])*(.6+.4*np.sin(2*np.pi*(14-6*u)*u)))*np.exp(-u*1.6))
u=T(1.5); x=filt(N(1.5),'band',[900,5200])*(.25+.75*np.abs(np.sin(2*np.pi*(13*u+1.2*np.sin(9*u)))))*np.sin(np.pi*u/1.5)**.5; save('claw-floor',x+filt(N(1.5),'band',[150,700])*np.sin(np.pi*u/1.5)*.7)
u=T(1.5); gg=np.zeros(len(u))
for k in range(26):
    q=T(.07); put(gg,np.sin(2*np.pi*np.cumsum(rng.uniform(180,420)+rng.uniform(900,2600)*q)/SR)*np.sin(np.pi*q/.07),rng.random()*1.35,rng.uniform(.3,1))
save('gurgle',gg)
u=T(2.4); save('low-hit',np.sin(2*np.pi*np.cumsum(62-14*u/2.4)/SR)*np.exp(-u*1.7)+burst(2.4,60,300,3)*.5)
u=T(3.0); save('eerie',filt(sum(np.sin(2*np.pi*f*u+np.sin(2*np.pi*.7*u+f)*2) for f in (311,329,466,493)),'band',[200,1200])*np.sin(np.pi*u/3.0)**2)
save('candle-out',burst(.35,400,5000,14)); u=T(3.2); save('birds2',sum((np.sin(2*np.pi*np.cumsum(f+500*np.sin(2*np.pi*r*u))/SR)*(np.sin(2*np.pi*q*u+p)>.55)) for f,r,q,p in ((3100,9,1.1,0),(4200,13,.8,2),(3600,7,1.4,4))))
# cue sheet: name, start (s on the film clock), volume
A=19.4;B=35.6;D=64.2;M=98.2;O=109.8
run=lambda a,b,st,n,v:[(n,round(x,3),v) for x in np.arange(a,b,st)]
C=[('rain-crypt',0,.16),('thunder',.25,.4),('bones',.7,.6),('swish',1.25,.5),('drone',1.6,.16),('drone',8.3,.12),('thunder',8.2,.12),('zap',17.0,.5),('zap',17.3,.4),('zap',17.5,.4),('neon',17.55,.4),('low-hit',17.0,.5),
('rain-out',A,.3),('thunder',A+.3,.45),('neon',A+.4,.3),('fly',A+2.8,.16),('keys',A+3.0,.4),('keys',A+4.7,.7),('click',A+6.4,.5),('static',A+6.4,.1),('creak',A+6.6,.3),*run(A+8.2,A+10.4,.55,'step',.22),('thud',A+7.5,.35),*run(A+10.7,A+12.2,.16,'tick',.5),('swish',A+13.4,.5),('click',A+13.7,.5),('swish',A+13.9,.5),*run(A+14.2,A+15.8,.43,'step',.4),('dlatch',A+14.6,.6),('creak',A+14.7,.3),
('rain-room',B,.2),('dlatch',B+.2,.5),('creak',B+.35,.35),('step',B+1.0,.3),('step',B+1.45,.3),('creak',B+1.8,.25),('latch',B+2.6,.4),('eerie',B+3.4,.18),('case-latch',B+5.1,.9),('case-latch',B+5.45,.9),('creak',B+6.1,.3),('shimmer',B+6.3,.3),('bills',B+7.0,.6),('gasp',B+8.0,.45),('bills',B+8.9,.5),('drip-room',B+10.5,.6),('drip-room',B+11.15,.7),('drip-room',B+12.3,.35),('drone',B+11.7,.3),('eerie',B+12.8,.2),('plip',B+15.2,.9),('gasp',B+15.35,.5),('drone',B+16.4,.5),('waxcreak',B+16.8,.4),('drip-room',B+17.6,.4),('drip-room',B+18.4,.4),('click',B+19.36,.9),('zap',B+19.38,.3),('lamp-buzz',B+19.5,.10),('lamp-buzz',B+27.5,.08),('squelch-step',B+20.4,.8),('squelch-step',B+22.6,.8),('squelch-step',B+23.7,.8),('squelch-step',B+24.8,.85),('heart',B+26.4,.7),('eerie',B+25.6,.25),
('rain-taken',D,.18),('heart',D+.4,.5),('step',D+.8,.25),('step',D+1.6,.25),('polish',D+2.9,.25),('low-hit',D+4.35,.6),('squelch',D+4.35,.5),('gasp',D+5.6,.5),('swish',D+5.6,.6),('creak',D+7.8,.7),('drone',D+7.3,.2),('drip-room',D+9.4,.3),('gurgle',D+9.0,.12),('gurgle',D+12.2,.25),('zap',D+13.0,.4),('bulb-snap',D+13.45,1.0),('clatter',D+14.2,.45),('floor-roll',D+14.35,.6),('rattle',D+16.15,.8),('creak',D+18.1,.3),('squelch-step',D+19.1,.75),('squelch-step',D+20.2,.8),('drip-room',D+19.6,.3),('drip-room',D+20.8,.3),('low-hit',D+21.85,.45),('squelch',D+21.9,.5),('inhale',D+22.9,.4),('heart',D+23.0,.5),('heart',D+24.4,.5),('drone',D+25.4,.28),('riser2',D+25.6,.2),('gurgle',D+26.6,.5),('low-hit',D+27.25,.4),('gurgle',D+28.0,.45),('swish',D+29.3,.8),('slam',D+29.5,.7),('squelch',D+29.5,.7),('claw-floor',D+30.3,.55),('drag',D+30.3,.2),('thud',D+31.8,.7),('zap',D+32.7,.15),
('birds2',M+.1,.10),('birds2',M+3.0,.07),('cart',M+.1,.4),('keys',M+3.2,.5),('dlatch',M+3.8,.5),('creak',M+4.0,.35),('eerie',M+5.2,.22),('scratch',M+8.3,.3),('scratch',M+9.1,.3),('drip-room',M+8.6,.4),('drip-room',M+9.8,.4),('low-hit',M+10.1,.6),('keys',M+10.2,.15),
*[('keys',O+x,.25) for x in (.1,.75)],('drone',O+1.4,.16),('drone',O+7.6,.1),('candle-out',O+14.1,.8),
('creak',126.52,.5),('slam',126.9,.4)]
C=[c for c in C if c[2]>0]
json.dump([list(c) for c in C],open('scenes/sfx.json','w'))
import os,glob
used={c[0] for c in C}
for p in glob.glob('assets/sfx/*.wav'):
    if os.path.basename(p)[:-4] not in used: os.remove(p)
