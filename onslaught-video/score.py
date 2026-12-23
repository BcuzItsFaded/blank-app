# military horror action score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=131.98; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
L=json.load(open('lines.json')); S=lambda i:L[i]['s']; E=lambda i:L[i]['e']
at=lambda i,w:S(i)+(E(i)-S(i))*L[i]['text'].index(w)/len(L[i]['text'])
def filt(x,f,kind='low',o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def env(pts): p=np.array(pts,float); return np.interp(t,p[:,0],p[:,1])
fx=np.zeros((N,2)); 
def put(x,tm,g=1,pan=0):
    i=int(tm*SR); a=max(0,i); b=min(N,i+len(x)); 
    if b>a: s=x[a-i:b-i]*g; fx[a:b,0]+=s*(1-max(0,pan)); fx[a:b,1]+=s*(1+min(0,pan))
def tt(d): return np.arange(int(d*SR))/SR
def noise(d): return rng.standard_normal(int(d*SR))
def boom(d=2.6,f=46): x=tt(d); return np.sin(2*np.pi*(f*x+18*(1-np.exp(-x*9))/9*3))*np.exp(-x*2.1)+filt(noise(d),260)*np.exp(-x*5)*1.6
def riser(d): x=tt(d); k=(x/d)**2.2; n=noise(d); return (filt(n,900,'high')*k*0.35+np.sin(2*np.pi*(90*x+170*x**2/d))*k*0.3)
def whoosh(d=.45): x=tt(d); return filt(noise(d),[350,2600],'band')*np.sin(np.pi*x/d)**2
def crackle(d): 
    x=np.zeros(int(d*SR)); 
    for _ in range(int(d*26)):
        i=rng.integers(0,max(1,len(x)-2400)); m=rng.integers(200,2300); x[i:i+m]+=rng.standard_normal(m)*np.exp(-np.arange(m)/m*4)*rng.uniform(.2,1)
    return filt(x,1200,'high')
def static(d): return filt(noise(d),[700,4200],'band')*(0.55+0.45*np.sign(np.sin(2*np.pi*7.3*tt(d))+np.sin(2*np.pi*3.1*tt(d))))
def alarm(d): x=tt(d); f=np.where((x%0.9)<0.45,622,466); return filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),1500)*np.minimum(1,x/.2)*np.minimum(1,(d-x)/.4)
def heart(): x=tt(.6); b=lambda o:np.where(x>o,np.sin(2*np.pi*52*(x-o))*np.exp(-(x-o)*17),0); return b(0)+.7*b(.2)
def gun(): x=tt(.9); return noise(.9)*np.exp(-x*26)+filt(noise(.9),700)*np.exp(-x*7)*2+np.sin(2*np.pi*70*x)*np.exp(-x*12)
def scream(d): 
    x=tt(d); f=620+130*np.sin(2*np.pi*6.5*x)*.4+180*np.sin(np.pi*x/d); p=np.cumsum(f)/SR; s=2*(p%1)-1; s=filt(s,[700,1600],'band')+.5*filt(noise(d),[900,2200],'band'); return filt(s,1300)*np.sin(np.pi*np.minimum(1,x/d))**.5
def roar(d): 
    x=tt(d); e=np.minimum(1,x/.18)*np.exp(-np.maximum(0,x-d*.5)*2.2/d*1.6)*np.minimum(1,(d-x)/.25)
    f=88*np.exp(-x*.45)+26+9*np.sin(2*np.pi*5*x); s=2*((np.cumsum(f)/SR)%1)-1; s2=2*((np.cumsum(f*1.51)/SR)%1)-1
    g=.55+.45*np.sin(2*np.pi*(27+5*np.sin(2*np.pi*.8*x))*x); n=filt(noise(d),[180,1700],'band')*2.2
    return np.tanh((filt(s+.7*s2,1500)*1.2+n*.7)*g*2.2)*e+np.sin(2*np.pi*37*x)*e*.7
def tones(fs,a): 
    o=np.zeros((N,2))
    for j,f in enumerate(fs):
        for c in (0,1):
            d=1+(.0022 if c else -.0022)*(1+j%2); o[:,c]+=np.sin(2*np.pi*f*d*t+j)+.45*np.sin(4*np.pi*f*d*t)+.2*np.sin(6*np.pi*f*d*t+.4)
    return o*a[:,None]/len(fs)


P=lambda n:440*2**((n-69)/12)
mus=np.zeros((N,2))
def pm(x,tm,g=1,pan=0):
    i=int(tm*SR); a=max(0,i); b=min(N,i+len(x))
    if b>a: s=x[a-i:b-i]*g; mus[a:b,0]+=s*(1-max(0,pan)); mus[a:b,1]+=s*(1+min(0,pan))
def strg(ns,a,b,g,rise=1):
    d=b-a; x=tt(d)
    for j,n in enumerate(ns):
        o=np.zeros(len(x))
        for q in (-.004,0,.0045): o+=2*((P(n)*(1+q)*x+j*.31+q*90)%1)-1
        pm(filt(o,1400)/3*(x/d if rise else np.minimum(1,x/.8))*np.minimum(1,(d-x)/.25),a,g,(-.5,.5,-.2,.2)[j%4])
def bell(n,d=1.8,det=0.0): x=tt(d); f=P(n+det); return (np.sin(2*np.pi*f*x)+.45*np.sin(2*np.pi*f*3.01*x)*np.exp(-x*7)+.2*np.sin(2*np.pi*f*5.43*x)*np.exp(-x*12))*np.exp(-x*2.8)*np.minimum(1,(d-x)/.1)
def shatter(tm,g):
    x=tt(1.4); put(filt(noise(1.4),2500,'high')*np.exp(-x*6),tm,g)
    for i in range(46): d=.14; z=tt(d); put(np.sin(2*np.pi*rng.uniform(2200,7600)*z)*np.exp(-z*40),tm+rng.uniform(0,.8)**1.5,g*.25,rng.uniform(-1,1))
def clink(tm,g,p=0):
    x=tt(.3); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in ((1870,28),(2930,36),(4410,50))),tm,g,p)

D=36.71
def kick(tm,g=1): x=tt(.3); pm(np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*38))))*np.exp(-x*12)+filt(noise(.3),3000,'high')*np.exp(-x*120)*.25,tm,g)
def snare(tm,g=1): x=tt(.22); pm(filt(noise(.22),[900,6500],'band')*np.exp(-x*22)+.6*np.sin(2*np.pi*190*x)*np.exp(-x*30),tm,g,.1)
def tom(tm,g=1,f=78): x=tt(.6); pm(np.sin(2*np.pi*(f*x+6*(1-np.exp(-x*20))))*np.exp(-x*6.5)+filt(noise(.6),500)*np.exp(-x*20),tm,g,rng.uniform(-.4,.4))
def bassn(n,tm,d,g): x=tt(d); s=2*((P(n)*x)%1)-1; s2=2*((P(n)*1.007*x)%1)-1; pm(np.tanh(filt(s+s2,700)*1.6)*np.minimum(1,x/.006)*np.minimum(1,(d-x)/.03)*np.exp(-x*1.2),tm,g)
BASS=[26,26,26,29,26,26,31,27]
def drive(a,b,bpm,g,lvl=2):
    st=60/bpm/2; k=a; i=0
    while k<b-.05:
        bassn(BASS[(i//2)%8]+(12 if i%8==7 else 0),k,st*.9,.42*g)
        if i%4==0 or (lvl>1 and i%8==5): kick(k,g)
        if lvl>1 and i%4==2: snare(k,.5*g)
        if lvl>2 and i%8 in (3,6,7): tom(k,.6*g,60+i%3*18)
        x=tt(.05); pm(filt(noise(.05),7000,'high')*np.exp(-x*90),k,.14*g,.3); k+=st; i+=1
def march(a,b,g,st=.31):
    k=a; i=0
    while k<b:
        tom(k,g*(1 if i%8 in (0,3,6) else .3),46 if i%8==0 else 62)
        if i%8 in (4,7): snare(k,.22*g)
        k+=st; i+=1
def beep(tm,f=988,d=.13,g=.13): z=tt(d); put(np.sin(2*np.pi*f*z)*np.minimum(1,z/.005)*np.minimum(1,(d-z)/.02),tm,g,.3)
def burst(a,b,g,rate=9):
    k=a
    while k<b: x=gun(); put(x[:int(.35*SR)]*np.linspace(1,0,int(.35*SR)),k,g*rng.uniform(.6,1),rng.uniform(-.7,.7)); k+=1/rate*rng.uniform(.8,1.7)
def hbeat(a,b,g,T0=.85,T1=None):
    k=a
    while k<b: put(heart(),k,g); k+=T0+((T1 or T0)-T0)*(k-a)/(b-a)
def breath(a,b,g,T0=1.7):
    k=a
    while k<b-.6: x=tt(1.3); put(filt(noise(1.3),[260,1200],'band')*np.sin(np.pi*x/1.3)**2*(.7+.3*np.sin(2*np.pi*31*x)),k,g,.1); k+=T0
def flames(a,b,g): put(crackle(b-a),a,g,.3); x=tt(b-a); put(filt(noise(b-a),[90,500],'band')*(.7+.3*np.sin(2*np.pi*.7*x))*np.minimum(1,x/.4)*np.minimum(1,(b-a-x)/.4),a,g*1.4)
def engine(a,b,g,f0=60,f1=95): d=b-a; x=tt(d); f=np.linspace(f0,f1,len(x))+3*np.sin(2*np.pi*3*x); s=2*((np.cumsum(f)/SR)%1)-1; put(np.tanh(filt(s,700)*2)*np.minimum(1,x/.2)*np.minimum(1,(d-x)/.1),a,g)
def siren(a,b,g): x=tt(b-a); f=780+320*np.sin(2*np.pi*.55*x*2); put(filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),1800)*np.minimum(1,x/.2)*np.minimum(1,(b-a-x)/.2),a,g,-.2)
def saw(a,b,g):
    d=b-a; x=tt(d); f=78+58*np.minimum(1,x/.5)+16*np.sin(2*np.pi*1.7*x)+9*np.sin(2*np.pi*7*x); p=np.cumsum(f)/SR
    s=2*(p%1)-1+.6*np.sign(np.sin(2*np.pi*p*2.01)); put(np.tanh(filt(s+.5*noise(d)*(np.sin(2*np.pi*p)>.2),2600)*1.5)*np.minimum(1,x/.12)*np.minimum(1,(d-x)/.1),a,g)
def screech(tm,d,g): x=tt(d); put((np.sin(2*np.pi*np.cumsum(1500-420*x/d+60*np.sin(2*np.pi*23*x))/SR)*.5+filt(noise(d),[1200,3600],'band'))*np.sin(np.pi*np.minimum(1,x/d))**.4,tm,g)
def expl(tm,g): x=tt(2.6); put(np.tanh(filt(noise(2.6),900)*np.exp(-x*2.2)*4)+np.sin(2*np.pi*42*x)*np.exp(-x*3),tm,g); put(crackle(1.4),tm+.1,g*.6)
# cues
dk=at(0,'capable'); sv=at(0,'surviving'); kw=at(0,'and killing'); ca=at(1,'cardiac'); aw=at(6,'awaken'); ms=at(6,'massacre'); es=at(6,'escape'); td=at(8,'the three'); ob=at(11,'observe')
k1=at(16,'kills')+.12; cb=at(17,'Crybaby'); sh=at(18,'shoot')+.05; cr=at(18,'crashing')+.2; rv=at(20,'revealing'); so=at(20,'someone'); chg=at(25,'charges'); cs=at(26,'chainsaw'); sev=at(26,'severs'); fk=at(26,'finally'); su=at(30,'a success'); dp=at(31,'destructive'); im=E(33)+.35
# drone bed
dark=env([(0,.6),(ca,1),(ca+.3,.3),(S(3),.7),(S(5),.5),(aw-.05,.7),(aw,1.2),(E(6),.8),(S(7),.25),(S(8),.4),(S(8)+.7,1.1),(E(9),.9),(S(10),.7),(S(12)-.1,1.0),(S(12),.3),(S(13),.8),(E(14),1.0),(S(15),.7),(cr,.9),(cr+1,.5),(S(19),1),(rv-.5,1.1),(rv-.4,.12),(so,.7),(S(21),.2),(E(23),.2),(S(24),.9),(chg,1.1),(fk+.8,.6),(E(26)+.2,.0),(S(27),.1),(S(28)-.1,.15),(S(28),1.1),(S(29),.6),(su,.9),(dp,1.1),(S(32)-.1,1),(S(32),.12),(S(33)-.2,.3),(S(33)+.6,1.1),(im,1.4),(DUR,0)])
mus+=tones([D,D*1.5,D*2,D*2*1.0595],dark*.9)*(1+.2*np.sin(2*np.pi*.13*t))[:,None]
mus+=(filt(rng.standard_normal(N),85)*dark)[:,None]*.8
# s1: distorted heartbeat, alarms, distant gunfire
hbeat(.2,ca-.6,1.2,.95,.55); burst(.5,2.6,.10,4); march(dk-.1,kw+1.8,.8); drive(sv-.05,kw+1.7,124,.55,2)
for i in range(9): x=tt(.2); put(np.sin(2*np.pi*rng.uniform(900,2400)*x)*np.exp(-x*26),sv+.1+i*.19,.18,rng.uniform(-.7,.7)); 
burst(sv,kw-.1,.16,7); put(boom(),kw,1.1)
k=S(1)
while k<ca-.1: beep(k); beep(k+.09,1180,.08,.08); k+=.62
x=tt(1.9); put(np.sin(2*np.pi*940*x)*np.minimum(1,x/.01)*np.minimum(1,(1.9-x)/.4),ca,.16); put(alarm(1.9),ca+.05,.16); put(boom(),ca,1.2); strg((50,51,57),S(2),E(2)+.3,.12)
# s2
march(S(3),E(3),.55); strg((38,45,50,53),S(3),E(3),.10,0)
for w in ('The Butcher','Cockroach','Crybaby'): put(boom(),at(4,w)-.08,1.0); put(whoosh(.35),at(4,w)-.3,.6); put(heart(),at(4,w)+.1,.8)
k=S(5); q=.42
while k<S(6)-.3: beep(k); put(heart(),k,.6); k+=q; q*=1.42
x=tt(1.6); put(np.sin(2*np.pi*940*x)*np.minimum(1,(1.6-x)/.2),aw-1.75,.11); put(riser(1.6),aw-1.6,.8); put(boom(),aw+.05,1.7); put(roar(1.1),aw+.08,.5)
burst(ms-.02,es-.1,.42,10); put(alarm(es-ms+.3),ms-.1,.2); drive(ms-.05,E(6)+.3,140,1.0,3)
for o,p in ((.1,-.6),(.7,.5)): put(filt(scream(.9),1900),ms+o,.16,p)
expl(es,1.1); flames(es,E(6)+.4,.35)
# s3
for i,n in enumerate((62,65,69,74,72,69)): pm(bell(n,2.0),S(7)+i*.62,.10)
strg((50,57,62,65),S(7),E(7)+.2,.10,0); x=tt(.7); put(filt(noise(.7),[400,1500],'band')*np.sin(np.pi*x/.7),S(7),.2)
s7=S(8)+.7; put(boom(),s7,1.4); burst(s7,td-.35,.34,8); shatter(s7+.15,.5)
for o,p in ((.2,-.5),(.8,.6)): put(filt(scream(1.0),1700),s7+o,.18,p)
engine(td-.3,E(8)+.1,.35,45,70); march(td,E(8),1.1); put(boom(),td,1.2)
drive(S(9)-.05,E(9)+.25,140,1.0,3); shatter(S(9)+.4,.9); burst(S(9),E(9),.3,7); flames(S(9),E(9)+.4,.35)
for i,o in enumerate((.1,.8,1.5,2.2)): put(filt(scream(.9),2300),S(9)+o,.2,(-.6,.6,-.3,.4)[i])
expl(at(9,'battlefield'),.9)
# s4: radio interference, military percussion
for a,d in ((S(10),.5),(S(10)+1.6,.3),(S(11)+.2,.35),(ob,.5),(S(13)+.1,.3),(S(14),.4)): put(static(d),a,.24,.3); beep(a+d,1400,.06,.08)
engine(S(10)-.1,S(10)+1.5,.25,70,40); march(S(10),E(11)+.1,.9); strg((50,53,57,63),S(11),E(11)+.2,.16); put(filt(scream(.9),1100),ob+.3,.1,.5); burst(ob,E(11),.1,5); put(boom(),S(12),1.7)
march(S(13),E(14)+.2,1.15,.28); strg((50,56,59,62),S(13),E(14)+.2,.18); put(boom(),at(13,'civilian'),1.2)
for i in range(6): beep(at(13,'civilian')-.1+i*.06,1700,.04,.12)
# s5
drive(S(15)-.05,k1-.6,132,.9,2); flames(S(15),E(15),.2); hbeat(k1-.75,k1,1.2,.4); put(gun(),k1,1.5); put(boom(),k1,1.0)
siren(S(17)-.05,cr-.05,.10); engine(S(17)-.05,cr,.33,70,120); drive(S(17)-.05,cr-.1,146,1.0,3)
shatter(cb,.8); put(roar(1.2),cb+.05,.55); put(boom(),cb,1.2); put(gun(),sh,1.7); screech(cr-.95,.9,.6)
put(boom(),cr,1.8); expl(cr,1.4); shatter(cr+.03,1.2); x=tt(.7); put(filt(noise(.7),[300,2600],'band')*np.exp(-x*7),cr,1.4); flames(cr+.2,S(19)+1.8,.4)
march(S(19),rv-.55,1.1,.34); put(boom(),S(19),1.2)
# s6: music stops, heavy breathing
breath(rv-.45,E(20)+.2,.55,1.5); clinkm=tt(.5); put(sum(np.sin(2*np.pi*f*clinkm)*np.exp(-clinkm*9) for f in (640,1530,2210)),rv+.35,.25); hbeat(so,E(20)+.3,1.0,.6); put(boom(),so,1.1)
for i,n in enumerate((57,62,65,64,62,57)): pm(bell(n,2.0),S(21)+i*.5,.10)
strg((50,57,60,65),S(21),E(22),.09,0); march(S(22),S(23)+.3,.6,.27); put(whoosh(.5),S(23)+.3,1.0); put(boom(),S(23)+.8,1.3)
x=tt(1.6); put(filt(noise(1.6),[500,2200],'band')*np.sin(np.pi*x/1.6)*(.6+.4*np.sin(2*np.pi*9*x)),S(23)+.8,.3)
strg((38,50,51,57),S(24),E(24)+.3,.24); hbeat(S(24),E(24),1.1,.75,.5); breath(S(24)+.4,E(24),.3)
# s7
drive(S(25)-.05,E(26)+.15,150,1.15,3); flames(S(25),E(26),.25); put(roar(1.5),chg,.7); put(whoosh(.4),at(25,'fire axe'),.8)
x=tt(.6); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*7) for f in (1210,1880,3120)),S(25)+.5,.25,-.4)
saw(cs-.35,sev+.05,.55); saw(sev,fk+.25,.85); put(boom(),sev,1.8); put(roar(1.4),sev+.1,.6); put(boom(),fk,1.4); put(boom(),fk+.95,1.2)
for i,n in enumerate((62,66,69,74,78,81)): pm(bell(n,2.4),S(27)+.35+i*.42,.12)
strg((50,57,62,66,69),S(27)+.2,E(27)+.2,.15,0); put(boom(),S(28),1.5); strg((38,44,50,51),S(28),E(28)+.3,.25)
# s8
strg((50,53,57,60),S(29),E(29),.10,0); march(S(30),E(31)+.1,.75,.34); put(boom(),su,1.4); x=tt(.4); put(filt(noise(.4),700)*np.exp(-x*14),su,1.5)
for i in range(3): put(boom(),S(31)+.3+i*.4,.7)
strg((38,45,50,51,57),dp-.2,E(31)+.25,.26); put(boom(),dp,1.5)
for i in range(8): x=tt(.35); put(filt(noise(.35),[200,900],'band')*np.exp(-x*11),dp-.2+i*.12,.5,(-1)**i*.5)
for i,n in enumerate((74,69,65)): pm(bell(n,1.8),S(32)+i*.4,.11)
for a,d in ((S(33)-.1,.35),(S(33)+.7,.3),(E(33)-.1,.4)): put(static(d),a,.35)
for i in range(3): beep(S(33)+.2+i*.5,1250,.07,.14)
strg((50,51,57,63),S(33),im,.25)
x=tt(1.9); st=sum(2*((P(n)*x)%1)-1 for n in (26,38,44,50,51,57)); put(filt(st,2600)*np.exp(-x*1.5)/4,im,1.3); put(boom(),im,2.0)
for tm,d in [(kw,1.2),(ms,.5),(s7,.6),(cb,1.0),(chg,1.4),(sev,.9),(dp,1.2),(im,1.4)]: put(riser(d),tm-d,.65)
evs=json.load(open('ev.json')); last={}
for e in evs:
    k=e['type']; 
    if k=='whoosh': put(whoosh(),e['t']-.12,.5,rng.uniform(-.5,.5))
    elif k=='hit' and e['t']-last.get(k,-9)>.12: z=tt(.22); put(np.sin(2*np.pi*(90+160*np.exp(-z*60))*z)*np.exp(-z*22)+filt(noise(.22),2500)*np.exp(-z*60)*.5,e['t'],.5)
    elif k=='pop': z=tt(.12); put(np.sin(2*np.pi*(300+500*z/.12)*z)*np.exp(-z*32),e['t'],.25)
    last[k]=e['t']
# ---- hard silence at the end, tiny room reverb on fx
ir=noise(1.3)*np.exp(-tt(1.3)*5.5); ir/=np.sqrt((ir**2).sum()); from scipy.signal import fftconvolve
for c in (0,1): fx[:,c]+=.28*fftconvolve(fx[:,c],np.roll(ir,c*37))[:N]

for c in (0,1): mus[:,c]+=.16*fftconvolve(mus[:,c],np.roll(ir,c*53))[:N]
def hush(a,b,k=8):
    i,j=int(a*SR),int(b*SR); g=np.exp(-np.arange(j-i)/SR*k)[:,None]; mus[i:j]*=np.exp(-np.arange(j-i)/SR*30)[:,None]; fx[i:j]*=g
hush(rv-.5,rv+.1,8); hush(E(26)+.25,S(27)+.3,7); hush(im+1.0,DUR-.02,2)
fo=np.clip((DUR-t)/.5,0,1)[:,None]; mus*=fo; fx*=fo
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-6/20)*(1-duck*.55))[:,None]
fx*=(vr/rms(fx)*10**(-7/20)*(1-duck*.5))[:,None]
mix=voice[:,None]*1.0+mus+fx; mix=np.tanh(mix/np.abs(voice).max()*.8)/.8
mix/=np.abs(mix).max()/.95; sf.write('mix_pre.wav',mix.astype(np.float32),SR)
bed=(mus+fx).mean(1); print('bed under voice dB',round(20*np.log10(rms(bed[sp])/vr),1),'gaps',round(20*np.log10(rms(bed[~sp])/vr),1),'n',N)
