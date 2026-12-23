# supernatural horror score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=179.98; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
TUNE=[76,79,83,81,79,76,77,76, 72,76,79,77,76,72,71,0]   # original lullaby
def lullaby(a,b,g=.2,step=.34,warp=.25,slow=False):
    tm=a; i=0
    while tm<b:
        n=TUNE[i%16]
        if n: pm(bell(n,1.6,warp*rng.uniform(-1,1)+(-4*((tm-a)/(b-a))**2 if slow else 0)),tm,g,.45*np.sin(i))
        tm+=step*(1+(2.4*((tm-a)/(b-a))**2 if slow else 0)); i+=1
def cicadas(a,b,g,p=0):
    d=b-a; x=tt(d); am=(np.maximum(0,np.sin(2*np.pi*88*x))**3)*(.6+.4*np.sin(2*np.pi*.7*x+p))+(np.maximum(0,np.sin(2*np.pi*117*x+1))**3)*(.5+.5*np.sin(2*np.pi*1.3*x))
    put(filt(noise(d),[3800,7600],'band')*am*np.minimum(1,x/(d*.35))*np.minimum(1,(d-x)/.15),a,g,p)
def scratch(a,n,g):
    for i in range(n): d=rng.uniform(.12,.35); x=tt(d); put(filt(noise(d),[2200,6500],'band')*(rng.random(len(x))>.5)*np.sin(np.pi*x/d)+.25*np.sin(2*np.pi*(2400+900*x/d)*x)*np.sin(np.pi*x/d),a+i*rng.uniform(.18,.4),g,rng.uniform(-.8,.8))
def shatter(tm,g):
    x=tt(1.4); put(filt(noise(1.4),2500,'high')*np.exp(-x*6),tm,g)
    for i in range(46): d=.14; z=tt(d); put(np.sin(2*np.pi*rng.uniform(2200,7600)*z)*np.exp(-z*40),tm+rng.uniform(0,.8)**1.5,g*.25,rng.uniform(-1,1))
def clink(tm,g,p=0):
    x=tt(.3); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in ((1870,28),(2930,36),(4410,50))),tm,g,p)
def chains(a,b,g):
    k=a
    while k<b:
        for j in range(rng.integers(2,6)): clink(k+j*.05,g*rng.uniform(.4,1),rng.uniform(-.8,.8))
        k+=rng.uniform(.45,1.1)
def growl(tm,d,g,f=48):
    x=tt(d); s=2*((np.cumsum(f+8*np.sin(2*np.pi*3*x))/SR)%1)-1; put(filt(s,420)*(.6+.4*np.sin(2*np.pi*23*x))*np.sin(np.pi*x/d),tm,g)
def breath(a,b,g,T0=1.7):
    k=a
    while k<b-.6: x=tt(1.3); put(filt(noise(1.3),[300,1300],'band')*np.sin(np.pi*x/1.3)**2*(.7+.3*np.sin(2*np.pi*33*x)),k,g,.3); k+=T0
def hbeat(a,b,g,T0=.85):
    k=a
    while k<b: put(heart(),k,g); k+=T0
def crickets(a,b,g):
    k=a
    while k<b:
        for j in range(3): z=tt(.04); put(np.sin(2*np.pi*4200*z)*np.hanning(len(z)),k+j*.06,g,.6)
        k+=rng.uniform(.6,1.0)
D=36.71
# cue points
hl=at(0,'human-looking'); br=at(8,'the smiling')-.5; hu=at(8,'anything'); ch=at(11,'terrifying'); sc=at(16,'scratches'); cut=at(20,'cuts'); tx=at(20,'transfers'); kl=at(22,'successfully'); die=at(29,'dies'); smsh=at(37,'destroys'); rel=at(37,'releasing'); mg=at(42,'magical'); lh=at(42,'lighthouse'); ps=at(44,'pushing'); out=at(49,'outside')
# ---- dark drone bed
slow=1+.2*np.sin(2*np.pi*.11*t)
dark=env([(0,.5),(S(2),.9),(S(4),1.1),(E(4),.5),(S(5),.25),(S(8),.7),(br,1),(S(9)-.3,.7),(S(14),.7),(sc,1.1),(E(17),.8),(S(18),.5),(tx,1),(kl+1,1.2),(E(22),0),(S(23),.45),(S(27),.9),(die,1.2),(S(31),.7),(S(34),.9),(smsh-.05,1.3),(smsh+1.4,0),(S(38),.6),(E(40),1.1),(E(41),.8),(mg,.3),(S(43),.7),(ps,1.1),(E(44),0),(S(45),0),(S(48)-.5,.0),(S(48),.8),(out+.5,1.3),(DUR,0)])*slow
mus+=tones([D,D*1.002*1.5,D*2,D*2*1.0595],dark*.85)
mus+=tones([D*8*1.0595,D*8,D*12.1],env([(0,0),(S(2),.3),(E(4),0),(S(9),.25),(S(14),.0),(S(14)+1,.3),(E(17),.4),(S(18),0),(S(27),.35),(die,.6),(S(31),0),(S(34),.35),(smsh,.6),(smsh+.1,0),(S(48),.3),(out,.7),(DUR,0)])*(.5+.5*np.sin(2*np.pi*.23*t))*.3)
rumble=filt(rng.standard_normal(N),90)*env([(0,.5),(E(4),.6),(S(5),.15),(S(8),.9),(E(13),.9),(S(18),.3),(kl,1.6),(E(22),0),(S(27),1.2),(S(34),.7),(smsh,1.6),(smsh+1.2,0),(S(38),.8),(E(40),1.4),(mg,.6),(E(44),.2),(S(48),.8),(DUR,0)]); mus+=rumble[:,None]*.9
for a,b,st,g in [(S(8),br,.5,.45),(S(9),E(11),.62,.3),(S(20),kl,.4,.55),(S(31),S(34),.45,.45),(S(35),smsh,.4,.55),(S(38),E(41),.6,.35),(mg-1,ps,.45,.5)]:
    k=a
    while k<b: x=tt(.22); pm(np.sin(2*np.pi*(55+40*np.exp(-x*50))*x)*np.exp(-x*17),k,g); k+=st
# ---- scene 1: screaming, scratching, distorted music box
for tm,p in [(.4,-.6),(2.6,.7),(hl+1.2,-.2)]: put(filt(scream(1.1),1500),tm,.14,p)
scratch(.6,7,.3); scratch(S(1)+.3,6,.45); lullaby(.2,E(4)+.6,.13,.36,.45); cicadas(S(2),E(3),.10)
crickets(.2,S(2),.05)
# ---- scene 2: bus brakes, screaming, glass
x=tt(2.4); put(filt(2*((np.cumsum(52+26*np.sin(np.pi*x/2.4))/SR)%1)-1,300)*np.sin(np.pi*x/2.4),S(5)-.4,.55)
x=tt(.9); put((np.sin(2*np.pi*np.cumsum(2300-700*x/.9)/SR)*.4+filt(noise(.9),[2000,5000],'band'))*np.sin(np.pi*x/.9),S(5)+1.9,.35)
x=tt(.8); put(filt(noise(.8),[900,6000],'band')*np.exp(-x*5),S(5)+2.85,.45)
strg((50,57,62,65),S(6),E(7)+.3,.07,0); crickets(S(7),S(8)+1,.06)
for i,o in enumerate((0,.55,1.3,1.9)): put(filt(scream(.9),2300),br+.1+o,.2,(-.6,.6,-.3,.4)[i])
scratch(br-1.4,4,.4); shatter(br,.9); strg((62,63,68),br-1.8,br,.13); growl(hu,1.8,.8,55)
# ---- scene 3: echoing whispers, underground growling
ch0,cs=sf.read('chant.wav'); ch0=librosa.resample(ch0,orig_sr=cs,target_sr=SR); ch0/=np.abs(ch0).max()
def echo(tm,g,p=0):
    for i in range(5): put(ch0,tm+i*.33,g*.55**i,p*(-1)**i)
echo(ch,.16,.6); echo(S(12)+.5,.2,-.5); echo(E(13)-.2,.12,.6)
for tm in (S(9)+.6,S(10)+.3,S(10)+2,S(11)+1.2): growl(tm,1.7,.5,rng.uniform(40,58))
breath(S(10),E(10)+.5,.16,1.9)
for i in range(22): z=tt(.09); put(np.sin(2*np.pi*rng.uniform(900,2100)*z)*np.exp(-z*55),rng.uniform(S(9),E(13)),.12,rng.uniform(-1,1))
# ---- scene 4: chains, breathing, heartbeat
chains(S(14)-.4,E(15)+.3,.17); breath(S(14),E(16),.28); hbeat(S(15),sc,.8,1.05); put(boom(),sc,1.3); hbeat(sc,E(17)+.4,1.3,.6)
put(filt(noise(.35),[800,3000],'band')*np.sin(np.pi*tt(.35)/.35),sc-.15,1.0)
def squirm(a,b,g):
    k=a
    while k<b: d=.12; z=tt(d); put(np.sin(2*np.pi*np.cumsum(np.linspace(rng.uniform(250,600),rng.uniform(150,900),len(z)))/SR)*np.hanning(len(z)),k,g,rng.uniform(-.8,.8)); k+=rng.uniform(.04,.13)
squirm(S(17),E(17)+.4,.22); squirm(S(19),E(19),.08)
# ---- scene 5: tension, shriek, silence
strg((50,53,56),S(18),E(19),.08); hbeat(S(19),E(19),.9,.75); hbeat(cut-1,tx,1.0,.62)
put(whoosh(.5),cut-.2,.8); strg((50,51,57,62),S(20),kl,.17); squirm(tx,kl,.18)
x=tt(1.9); put((scream(1.9)+.7*np.tanh(3*np.sin(2*np.pi*np.cumsum(900+700*x/1.9+90*np.sin(2*np.pi*31*x))/SR))*np.sin(np.pi*x/1.9)**.5),kl-.1,.55); put(boom(),kl,1.4); growl(kl,1.6,.8,70)
put(boom(),S(21),.9)
# ---- scene 6: metallic instruments, faint buzzing
for tm in (S(23)+.3,S(23)+1.1,S(23)+2.0,S(24)+.5,S(24)+2.1,S(24)+3.2,S(25)+.4): clink(tm,.2,rng.uniform(-.7,.7)); clink(tm+.11,.1)
x=tt(E(27)-S(23)); put(filt(2*((118*x+.6*np.sin(2*np.pi*.4*x))%1)-1,[900,3400],'band')*(.15+.85*(x/x[-1])**3),S(23),.09)
strg((50,57,58),S(27),E(27)+.4,.14); cicadas(S(27)+.6,E(27)+.3,.12)
# ---- scene 7: deafening cicadas + distorted lullaby
cicadas(S(28)-.3,die,.30,-.3); cicadas(S(28),die+.6,.20,.4); lullaby(S(28)-.2,die-.1,.2,.33,.7); lullaby(die+1.2,S(31),.11,.45,.8)
put(boom(),die,1.3); cicadas(die+.2,S(31),.14); put(boom(),at(30,'no'),1.0); shatter(at(30,'no'),.25); hbeat(S(31),S(34),.8,.7)
for i in range(int((E(31)-S(31))/.25)): z=tt(.05); put(filt(noise(.05),3000,'high')*np.exp(-z*90),S(31)+i*.25,.3)
lullaby(S(32),E(33)+.3,.12,.5,.35); cicadas(S(32),S(34)-.2,.07)
for w in ('Julie','Marielle','Randall'): put(boom(),at(33,w),.75)
# ---- scene 8: music box slows, smashing wood, silence
chains(S(35),smsh,.10); cicadas(S(34)+.5,smsh,.09); lullaby(S(34),smsh-.05,.2,.3,.3,slow=True); strg((50,53,57,60),S(36),E(36),.1,0); strg((50,56,59,62),S(37),smsh,.18)
x=tt(1.0); put(filt(noise(1.0),900)*np.exp(-x*9)*3+filt(noise(1.0),[700,4000],'band')*np.exp(-x*14),smsh,1.6); put(crackle(.7),smsh,1.0); put(boom(),smsh,1.0)
for i,n in enumerate((88,83,79,74,70)): pm(bell(n,1.0,-.5),smsh+.02+i*.06,.14)
chains(rel,rel+.9,.25); strg((53,57,60,65),rel+.6,E(37)+.6,.08,0)
# ---- scene 9: children's chanting gradually intensifies
tm=S(38); i=0
while tm<E(40)+.6:
    k=(tm-S(38))/(E(40)-S(38)); put(ch0,tm,.045+.16*min(1,k),(-1)**i*.7); tm+=max(.55,1.9-1.35*k); i+=1
strg((50,55,57,62),S(39),E(40)+.3,.16); put(boom(),at(40,'exact'),1.2)
lullaby(S(41),E(41),.09,.55,.2); strg((46,53,58,62),S(41)+2,E(41)+.4,.09,0); echo(E(41)-1.2,.1,.5)
# ---- scene 10: glass, wind, monitor, sting
for i,n in enumerate((74,78,81,85,86,90)): pm(bell(n,2.2),mg+i*.17,.15)
strg((50,57,62,66,69),mg,lh,.12); x=tt(E(42)-lh+.6); put(filt(noise(len(x)/SR),[150,700],'band')[:len(x)]*(.6+.4*np.sin(2*np.pi*.35*x))*np.sin(np.pi*x/x[-1]),lh-.3,.4)
strg((62,69,74),S(43),ps,.1); hbeat(S(44),ps,1.0,.55); put(boom(),ps,1.0); shatter(ps+.15,1.2); put(boom(),ps+.15,1.2)
x=tt(1.9); put(filt(noise(1.9),[250,2400],'band')*(x/1.9)**.5*np.minimum(1,(1.9-x)/.25),ps+.3,.9)
k=S(45)-.6
while k<E(47): z=tt(.13); put(np.sin(2*np.pi*988*z)*np.minimum(1,z/.005)*np.minimum(1,(.13-z)/.02),k,.13,.35); k+=.83
strg((53,60,64,69),S(46),E(47),.07,0); put(boom(),S(47),.8)
crickets(S(48),out,.05); lullaby(S(48),out,.1,.48,.5)
x=tt(1.6); st=sum(2*((P(n)*x)%1)-1 for n in (38,44,50,51,57,63)); put(filt(st,3200)*np.exp(-x*1.6)/4,out+.5,1.1); put(boom(),out+.5,1.6); shatter(out+.5,.15)
for tm,d in [(S(2),1.8),(hu,1.4),(sc,1.2),(kl,2.0),(die,1.6),(smsh,2.2),(at(40,'exact'),1.6),(ps,1.6),(out+.5,1.6)]: put(riser(d),tm-d,.7)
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
hush(E(22)+.05,S(23)-.3,14); hush(smsh+1.3,rel-.1,6)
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
