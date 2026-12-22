# neon-noir jazz score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=148.4; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
def bass(n,d): x=tt(d+.12); f=P(n); return (np.sin(2*np.pi*f*x)+.5*np.sin(4*np.pi*f*x)*np.exp(-x*6)+.22*np.sin(6*np.pi*f*x)*np.exp(-x*12)+filt(noise(d+.12),900)*np.exp(-x*90)*.4)*np.exp(-x*2.2)*np.minimum(1,x/.004)*np.minimum(1,(d+.12-x)/.08)
def rhodes(n,d): x=tt(d+.5); f=P(n); return (np.sin(2*np.pi*f*x+1.1*np.exp(-x*5)*np.sin(2*np.pi*f*x))+.18*np.sin(2*np.pi*f*4*x)*np.exp(-x*9))*np.exp(-x*1.5)*np.minimum(1,x/.006)*np.minimum(1,(d+.5-x)/.3)*(1+.18*np.sin(2*np.pi*5*x))
def vibes(n,d=1.6): x=tt(d); f=P(n); return (np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*4*x)*np.exp(-x*8))*np.exp(-x*2.6)*(1+.3*np.sin(2*np.pi*6*x))*np.minimum(1,(d-x)/.1)
def sax(n,d): 
    x=tt(d); vib=.012*np.minimum(1,x/.35)*np.sin(2*np.pi*5.4*x); sc=-.03*np.exp(-x*14); ph=np.cumsum(P(n)*(1+vib+sc))/SR; s=2*(ph%1)-1
    s=filt(s,[P(n)*.8,min(P(n)*5,5200)],'band',1)+.10*filt(noise(d),[1500,5000],'band'); return s*np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12)*(.8+.2*np.sin(np.pi*x/d))
def ride(): x=tt(.5); return filt(noise(.5),6500,'high')*np.exp(-x*11)
def brush(): x=tt(.2); return filt(noise(.2),[1500,7000],'band')*np.sin(np.pi*x/.2)**1.5
def kick(): x=tt(.3); return np.sin(2*np.pi*(48*x+5*(1-np.exp(-x*35))))*np.exp(-x*11)
def clap(): x=tt(.25); return filt(noise(.25),[900,4500],'band')*np.exp(-x*20)
def strg(ns,a,b,g,rise=1):
    d=b-a; x=tt(d)
    for j,n in enumerate(ns):
        o=np.zeros(len(x))
        for q in (-.004,0,.0045): o+=2*((P(n)*(1+q)*x+j*.31+q*90)%1)-1
        pm(filt(o,1500)/3*(x/d if rise else np.minimum(1,x/.8))*np.minimum(1,(d-x)/.25),a,g,(-.5,.5,-.2,.2)[j%4])
# chords: (bass root, voicing)
DM=[(38,(53,57,60,64)),(43,(53,58,62,65)),(40,(55,58,62,67)),(45,(55,58,61,66))]
FM=[(41,(57,60,64,67)),(38,(57,60,65,69)),(43,(58,62,65,69)),(36,(58,62,64,69))]
def jazz(a,b,bpm=100,ch=DM,g=1,lead=1,drums=1,seed=1):
    r=np.random.default_rng(seed); q=60/bpm; k=0; tm=a; pent=[62,65,67,69,72,74,77] if ch is DM else [65,67,69,72,74,77,79]
    while tm<b-.05:
        bar=k//4; bt=k%4; root,v=ch[bar%4]; nx=ch[(bar+1)%4][0]; w=[root,root+(3 if ch is DM and bar%4<3 else 4),root+7,nx+(1 if r.random()<.6 else -1)][bt]
        pm(bass(w,q*.95),tm,.62*g)
        if drums: 
            pm(ride(),tm,.13*g,.3)
            if bt%2: pm(brush(),tm-.05,.3*g,-.25); pm(ride(),tm+q*.66,.08*g,.3)
        if bt==0 or (bt==2 and r.random()<.35):
            for j,n in enumerate(v): pm(rhodes(n,q*(1.7 if bt else 2.4)),tm+(q*.66 if bt else 0)+j*.006,.15*g,-.3+.2*j)
        k+=1; tm+=q
    if lead:
        tm=a+4*q; 
        while tm<b-1.2:
            for _ in range(r.integers(3,6)):
                d=q*r.choice([.66,1,1.34,2]); 
                if tm+d>b-.1: break
                n=int(r.choice(pent)); pm(sax(n,d*.95) if lead==1 else vibes(n+12),tm,(.2 if lead==1 else .16)*g,.25); tm+=d
            tm+=q*r.choice([2,3])
def pop(a,b,g=1,bpm=122):
    q=60/bpm; k=0; tm=a
    while tm<b-.03:
        c=[(38,(62,65,69)),(34,(62,65,70)),(41,(60,65,69)),(36,(60,64,67))][(k//4)%4]; pm(kick(),tm,.8*g); pm(ride(),tm+q/2,.2*g)
        if k%2: pm(clap(),tm,.45*g)
        for h in (0,.5): 
            if tm+h*q<b-.05: x=tt(q*.42); pm(filt(np.sign(np.sin(2*np.pi*P(c[0])*x)),520)*np.exp(-x*5),tm+h*q,.34*g)
        for j,n in enumerate(c[1]): x=tt(min(q*.9,b-tm)); pm(filt(2*((P(n+12)*x)%1)-1,2400)*np.exp(-x*3.5),tm,.10*g,-.4+.4*j)
        k+=1; tm+=q
mgr=at(0,'your own'); gs=E(1)+.12; md=at(9,'murdered'); m2=at(12,'murdered'); rv=at(16,'reveals'); rk=at(16,'risking'); bv=at(18,'Barry'); sec=at(21,'secretly'); ex=at(22,'exposing'); fall=S(23)+.45; bo=at(24,'explosion')-.05; conv=at(26,'convert')-.15; sto=at(26,'store'); inv=at(4,'investigate')
D=36.71
# ---- beds, scene by scene
pop(0,mgr-.08,.95); strg((50,53,56,59),mgr,gs,.10); jazz(mgr,gs-.3,84,g=.55,lead=0,drums=0)
jazz(S(2)-.35,E(4)+.35,104,g=1,seed=3)
jazz(E(4)+.4,at(7,'actually'),112,g=.85,lead=2,seed=5); strg((62,65,69),S(6),at(7,'actually'),.07); jazz(at(7,'actually'),E(8)+.35,118,g=1,seed=8)
mus+=tones([D,D*1.5,D*2.0],env([(0,0),(mgr,.0),(mgr+.3,.35),(gs-.02,.7),(gs,0),(E(8),0),(S(9)-.3,.6),(md-.02,.8),(md,.1),(S(10),.6),(S(13),.85),(E(13)+.3,.6),(S(14),.4),(80.2,.3),(80.5,0),(rk+.4,0),(S(17),.35),(S(18),.7),(bv,1),(S(20),.8),(E(20)+.3,1.1),(S(21),.6),(sec,1),(S(23),.8),(bo-.03,1.2),(bo,0),(DUR,0)]))*.5
jazz(S(10)-.2,m2-.6,88,g=.6,lead=0,drums=1,seed=11)
jazz(S(14)-.3,S(16)-.15,92,g=.8,lead=2,seed=13)
pop(S(16)-.12,rv,1.0); strg((62,65,69,74),rv,rk,.16,1)
strg((50,57,62),S(17)-.2,E(17)+.2,.09,0)
strg((50,56,59,62),S(18)-.2,bv,.16); strg((38,45,50,53),bv,S(20),.11,0)
strg((50,53,57,62),S(20),at(20,'generates'),.17); strg((57,62,65,69),at(20,'never ages'),E(20)+.5,.2)
strg((50,51,57),S(21),ex,.13); strg((50,57,62,66),ex,S(23),.13,0); strg((50,53,56,62),S(24)-.2,bo-.02,.24)
a=S(20)-.1
while a<bo-.1:   # ticking synth pulse
    if a<E(20)+.4 or a>S(21)-.3: x=tt(.16); pm(filt(np.sign(np.sin(2*np.pi*73.4*x)),420)*np.exp(-x*20),a,.34)
    a+=.3
a=S(25); i=0
while a<S(27)-.15: # electronic pulse
    x=tt(.3); n=[62,69,74,77,74,69][i%6]; pm(filt(2*((P(n)*x)%1)-1,900+900*np.sin(i*.4)**2)*np.exp(-x*9),a,.2,.5*np.sin(i)); 
    if i%4==0: pm(kick(),a,.6)
    a+=.17; i+=1
strg((50,57,62,65),S(26),conv,.15); strg((53,57,60,64),conv,S(27),.12,0)
jazz(S(27)-.05,DUR-2.6,72,ch=FM,g=1.05,seed=21)
strg((53,60,64,69),S(29)-.6,DUR-.1,.12,0)
for j,n in enumerate((41,57,60,64,67,72,76)): pm(rhodes(n,3) if j else bass(41,2.2),DUR-2.55+j*.05,.2 if j else .7)
# ---- cues
def siren(d): x=tt(d); f=720+230*np.sin(2*np.pi*.62*x); return filt(2*((np.cumsum(f)/SR)%1)-1,1500)*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.6)
def crowdn(d,m=1): x=tt(d); n=filt(noise(d),[500,2600],'band'); return n*(1+.4*np.sin(2*np.pi*.9*x)*m)*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.25)
def shut(): x=tt(.12); return filt(noise(.12),[2200,8000],'band')*(np.exp(-x*140)+.8*np.where(x>.055,np.exp(-(x-.055)*150),0))
def expl(): x=tt(4.2); return filt(noise(4.2),520)*np.exp(-x*1.3)*3+filt(noise(4.2),[500,3500],'band')*np.exp(-x*3.2)*1.1+np.sin(2*np.pi*(34*x+6*(1-np.exp(-x*8))))*np.exp(-x*1.3)*1.6
def zap(d=.9): x=tt(d); return np.sin(2*np.pi*np.cumsum(1900*np.exp(-x*4)+160+90*np.sin(2*np.pi*38*x))/SR)*np.exp(-x*3)
def spark(d,g=1):
    for i in range(int(d*14)): yield i/14+rng.uniform(0,.05),int(rng.choice([86,89,91,93,96,98]))
def footage(a,b,dens,g):
    k=a
    while k<b: put(shut(),k,g*rng.uniform(.5,1),rng.uniform(-.7,.7)); k+=rng.exponential(1/dens)
footage(.15,mgr,7,.8); put(crowdn(mgr+.1),0,.34); 
for i in range(4): put(filt(scream(.9),2600)*.5,.3+i*.95,.10,rng.uniform(-.7,.7))
put(gun(),gs,1.7); put(boom(),gs,1.1); put(boom(),gs+.55,.7)
put(filt(noise(20.5),[90,420],'band')*np.hanning(int(20.5*SR))**.3,S(2)-.4,.18)
for tm,p in [(13.1,-.6),(15.2,.6),(20.5,-.3),(28.8,.5)]: x=tt(1.9); put(filt(2*((np.cumsum(210-70*np.tanh((x-.95)*3))/SR)%1)-1,700)*np.hanning(len(x)),tm,.16,p)
for i in range(3): put(shut(),S(5)+.35+i*.18,.8)
footage(S(6)-.1,E(6),2.2,1.0); footage(S(10),E(10),4,.6); footage(S(11),E(11),6,.7); put(crowdn(4.6),S(11)-.1,.12)
put(gun(),md,1.5); put(gun(),m2,1.5); x=tt(1.2); put(filt(noise(1.2),3500,'high')*np.exp(-x*5),m2+.08,.7)
put(siren(4.4),S(10)-.3,.13,-.4); put(siren(3.6),S(13)-.5,.2,.4)
k=S(13)
while k<S(14)+1.2: put(heart(),k,1.2); k+=.82
k=md+.4
while k<S(10): put(heart(),k,.9); k+=.7
put(zap(1.0),at(14,'conceal'),.18)
for o in range(6): put(vibes(74+o*3,1.2),at(14,'special')+o*.09,.16)
put(whoosh(.7),at(15,'ordinary')-.4,1); put(crowdn(rv-S(16)+.5),S(16)-.1,.38); footage(S(16),rv,6,.6)
for i,n in enumerate((62,69,74,77,81,86)): put(vibes(n,2),rv+.1+i*.16,.2)
put(filt(crowdn(.9),900),rk-.7,.2)
put(static(1.0),S(20)-.05,.3); put(static(.5),at(20,'replace'),.35); put(static(.45),sec-.1,.5); put(static(2.2),S(22),.08); put(static(.3),ex-.1,.4)
for w in ('never ages','never complains','generates'): put(boom(),at(20,w),.8)
for i in range(4): z=tt(.13); put(np.sin(2*np.pi*1500*z)*np.hanning(len(z)),sec+.1+i*.3,.14)
for i in range(9): z=tt(.1); put(np.sin(2*np.pi*(2300+i*150)*z)*np.exp(-z*45),at(8,'massive')+i*.09,.16)
z=tt(2.4); put(filt(noise(2.4),[250,1500],'band')*(z/2.4)**.6*np.minimum(1,(2.4-z)/.3),fall,.7)
put(scream(.01),0,0); z=tt(bo-S(24)); put(filt(2*((np.cumsum(90+120*(z/z[-1])**2)/SR)%1)-1,700)*(z/z[-1]),S(24),.45); put(crackle(1.4),bo-1.5,.8)
put(expl(),bo,2.6)
x=tt(1.1); put(static(1.1)*np.minimum(1,x/.1),S(26)-.3,.28); put(expl()[:int(1.2*SR)][::-1]*1,S(26)-.4,.35)
put(zap(1.4),conv,.75); put(crackle(1.2),conv,.6)
for a,d in ((conv+.2,2.2),(sto,1.8),(S(27)+.1,1.9),(S(25)+.1,1.4)):
    for o,n in spark(d): put(vibes(n,.7),a+o,.07,rng.uniform(-.7,.7))
put(boom(),at(18,'Barry'),1.3); put(boom(),ex,1); put(boom(),fall,.7); put(boom(),at(17,'never'),.6); put(boom(),sec,1)
for tm,d in [(gs,1.6),(md,.9),(m2,1.4),(bv,1.8),(sec,1.4),(ex,1.4),(bo,2.2),(conv,1.3)]: put(riser(d),tm-d,.7)
put(crackle(E(28)-S(27)),S(27)-.1,.12)
z=tt(5); put(filt(noise(5),[250,900],'band')*(.5+.5*np.sin(2*np.pi*.3*z))*np.hanning(len(z)),DUR-5.1,.18)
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
def hush(a,b,k=8):   # scripted silences
    i,j=int(a*SR),int(b*SR); g=np.exp(-np.arange(j-i)/SR*k)[:,None]; mus[i:j]*=np.exp(-np.arange(j-i)/SR*30)[:,None]; fx[i:j]*=g
hush(rk,rk+1.5,7); hush(bo+.95,S(25),7); hush(gs+1.1,S(2)-.4,3)
fo=np.clip((DUR-t)/.5,0,1)[:,None]; mus*=fo; fx*=fo
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-6/20)*(1-duck*.55))[:,None]
fx*=(vr/rms(fx)*10**(-7/20)*(1-duck*.5))[:,None]
mix=voice[:,None]*1.0+mus+fx; mix=np.tanh(mix/np.abs(voice).max()*.8)/.8
mix/=np.abs(mix).max()/.95; sf.write('mix_pre.wav',mix.astype(np.float32),SR)
bed=(mus+fx).mean(1); print('bed under voice dB',round(20*np.log10(rms(bed[sp])/vr),1),'gaps',round(20*np.log10(rms(bed[~sp])/vr),1),'bo',round(bo,2))
