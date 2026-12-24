# supernatural horror score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=141.21; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
def flute(n,tm,d,g): x=tt(d); f=P(n)*(1+.006*np.sin(2*np.pi*5.2*x)*np.minimum(1,x/.4)); p=2*np.pi*np.cumsum(f)/SR; pm((np.sin(p)+.22*np.sin(2*p)+.08*np.sin(3*p)+.05*filt(noise(d),[900,3500],'band'))*np.minimum(1,x/.09)*np.minimum(1,(d-x)/.15),tm,g,.15)
def cello(n,tm,d,g,p=0): x=tt(d); f=P(n)*(1+.005*np.sin(2*np.pi*4.8*x)*np.minimum(1,x/.6)); q=np.cumsum(f)/SR; s=2*(q%1)-1; pm(filt(s,1100)*np.minimum(1,x/.25)*np.minimum(1,(d-x)/.35),tm,g,p)
def drum(tm,g=1,f=62): x=tt(.9); pm(np.sin(2*np.pi*(f*x+5*(1-np.exp(-x*22))))*np.exp(-x*5)+filt(noise(.9),420)*np.exp(-x*16),tm,g,rng.uniform(-.3,.3))
def flames(a,b,g): d=b-a; put(crackle(d),a,g,.3); x=tt(d); put(filt(noise(d),[90,500],'band')*(.7+.3*np.sin(2*np.pi*.7*x))*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.3),a,g*1.4)
def birds(tm,g):
    for i in range(7): x=tt(.12); put(np.sin(2*np.pi*(2600+900*np.sin(np.pi*x/.12))*x)*np.sin(np.pi*x/.12),tm+i*rng.uniform(.12,.4),g,rng.uniform(-.7,.7))
def engine(a,b,g,f0=60,f1=95): d=b-a; x=tt(d); f=np.linspace(f0,f1,len(x))+3*np.sin(2*np.pi*3*x); s=2*((np.cumsum(f)/SR)%1)-1; put(np.tanh(filt(s,700)*2)*np.minimum(1,x/.2)*np.minimum(1,(d-x)/.1),a,g)
def siren(a,b,g): x=tt(b-a); f=780+320*np.sin(2*np.pi*.55*x*2); put(filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),1800)*np.minimum(1,x/.2)*np.minimum(1,(b-a-x)/.2),a,g,-.2)
def screech(tm,d,g): x=tt(d); put((np.sin(2*np.pi*np.cumsum(1500-420*x/d+60*np.sin(2*np.pi*23*x))/SR)*.5+filt(noise(d),[1200,3600],'band'))*np.sin(np.pi*np.minimum(1,x/d))**.4,tm,g)
D=36.71
im=at(0,"why they're"); kd=at(0,'mysterious children'); hn=at(4,'Henry'); vs=at(5,'experienced'); tr=at(5,'becoming'); ac=at(6,'car accident')+.15; rt=at(6,'return'); lr=at(8,'deliberately'); fc=at(10,'force'); tx=at(10,'they torture')+.55
bl=at(12,'human blood'); nb=at(13,'no baby'); ti=at(14,'Tillie')-.1; kw=at(15,'mysterious woman'); sc=at(15,'secretly'); df=at(16,'she can'); rp=at(17,'threw'); rb=at(23,'is reborn')+.12; sa=at(24,'sacrificed'); xl=at(24,'in exchange'); mn=at(25,'represent'); kc=at(26,'the children'); dg=at(28,'including'); rem=at(29,'remember')
fj=at(30,'a future'); sj=at(30,'desperately'); yw=at(31,'dressed')+.5; hit=at(31,'tears')+.3; dl=at(32,'daylight'); sf=E(32)+.45
slow=1+.2*np.sin(2*np.pi*.11*t)
dark=env([(0,.6),(S(2),1.1),(E(2)+.2,.4),(S(3),.2),(vs,.35),(tr,1),(ac,1.2),(rt,.9),(S(7),.6),(lr,1),(fc,1.2),(tx+.1,1.2),(tx+1,.2),(S(11),.5),(bl,.9),(E(13),.9),(ti,1.3),(ti+.8,.2),(kw,.8),(E(15),.9),(S(16),.4),(E(18),.5),(E(19),.4),(S(20),1),(rb,1.4),(S(24),.6),(sa,1),(E(24),1.1),(S(25),.25),(E(28),.15),(S(29),.5),(E(29),.5),(S(30),.3),(yw,.9),(hit,1.4),(hit+1,.2),(S(32),.3),(dl,1.2),(sf,1.5),(DUR,0)])*slow
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.85)
mus+=tones([D*8*1.0595,D*8,D*12.1],env([(0,0),(im,.3),(E(2),0),(tr,.3),(ac,.3),(ac+.1,0),(lr,.3),(tx,.6),(tx+.1,0),(S(13),.3),(ti,.6),(ti+.1,0),(kw,.35),(E(15),0),(S(20),.3),(rb,.7),(rb+1,0),(sa,.35),(E(24),0),(S(31),.1),(hit,.6),(hit+.1,0),(dl,.4),(sf,.8),(DUR,0)])*(.5+.5*np.sin(2*np.pi*.23*t))*.3)
mus+=filt(rng.standard_normal(N),90)[:,None]*env([(0,.7),(E(2),.8),(S(3),.1),(ac,1.4),(S(7),.4),(tx,1.4),(tx+.6,.1),(S(11),.4),(ti,1.4),(ti+.5,.1),(S(16),.4),(S(20),1),(rb,1.7),(E(24),1),(S(25),.1),(E(29),.2),(S(30),.5),(hit,1.6),(hit+.6,.1),(dl,1),(sf,1.8),(DUR,0)])[:,None]*.9
for a,b,st,g in [(im,S(2),.5,.4),(ac-1.3,ac,.31,.5),(rt,E(6),.46,.4),(S(8),lr,.42,.45),(lr,S(9),.34,.5),(S(14),ti,.4,.5),(S(18),E(19),.45,.35),(S(22),rb,.4,.5),(fj,hit,.33,.5)]:
    k=a
    while k<b: x=tt(.22); pm(np.sin(2*np.pi*(55+40*np.exp(-x*50))*x)*np.exp(-x*17),k,g); k+=st
# whispered children: noise carrier shaped by the chant's spectrum
ch0,cs=sf_.read('chant.wav')
ch0=librosa.resample(ch0,orig_sr=cs,target_sr=SR); ch0=ch0/np.abs(ch0).max()
Z=librosa.stft(ch0,n_fft=2048,hop_length=256); from scipy.ndimage import uniform_filter1d
M=uniform_filter1d(np.abs(Z),25,axis=0); wh=librosa.istft(M*np.exp(1j*rng.uniform(0,2*np.pi,M.shape)),hop_length=256,length=len(ch0)); wh=filt(wh,500,'high'); wh/=np.abs(wh).max()
def whisper(a,b,g,T0=.7):
    k=a; i=0
    while k<b: put(wh,k,g*rng.uniform(.6,1),(-1)**i*rng.uniform(.3,.9)); k+=T0*rng.uniform(.7,1.3); i+=1
def echo(tm,g,p=0,src=None):
    for i in range(5): put(ch0 if src is None else src,tm+i*.33,g*.55**i,p*(-1)**i)
# S1 children's whispering, distant screaming, unsettling heartbeat
whisper(.05,E(1),.30,.8); whisper(kd-.3,S(1),.3,.4)
for tm,p in ((.35,-.7),(2.9,.6),(S(1)+.9,-.4)): put(filt(scream(1.2),1400),tm,.17,p)
hbeat(.15,im,.8,1.0); hbeat(im,S(2),1.0,.75); put(boom(),im+.95,1.1); growl(im+.8,1.3,.7,60); put(boom(),S(2),1.3); strg((50,51,57,62),S(2),E(2)+.3,.15); echo(S(2)+.5,.12,.5)
# S2 ambulance sirens, sudden impact
def beeps(a,b,g):
    k=a
    while k<b: z=tt(.12); put(np.sin(2*np.pi*988*z)*np.minimum(1,z/.005)*np.minimum(1,(.12-z)/.02),k,g,-.3); k+=.83
beeps(S(3)-.1,E(3),.12); strg((57,60,64,69),S(3),E(3)+.2,.06,0); siren(S(3)+.6,E(3)+.1,.035)
clink(S(4)+.3,.3); strg((53,57,60,65),S(4),E(4),.06,0)
for i,n in enumerate((74,78,81,85,86,90)): pm(bell(n,2.2),vs+i*.16,.13)
put(boom(),tr,.9); growl(tr+.3,1.7,.6)
engine(S(6),ac,.3,60,130); screech(ac-.6,.6,.4); put(boom(),ac,1.6); shatter(ac,1.0); x=tt(.9); put(filt(noise(.9),1200)*np.exp(-x*8)*2.4,ac,1.1)
siren(ac+.8,E(6)+.3,.14); beeps(ac+.9,rt,.12); engine(rt,E(6)+.3,.16,58,70)
# S3 chains, a woman's scream
def moo(tm,g,f=130,p=0): x=tt(1.3); fr=f*(1+.22*np.sin(np.pi*x/1.3)); s=2*((np.cumsum(fr)/SR)%1)-1; put(filt(s,[150,750],'band')*np.sin(np.pi*x/1.3)**.6,tm,g,p)
def baa(tm,g,p=0): x=tt(.7); s=2*((np.cumsum(420+40*np.sin(2*np.pi*13*x))/SR)%1)-1; put(filt(s,[600,2200],'band')*(.6+.4*np.sin(2*np.pi*13*x))*np.sin(np.pi*x/.7)**.5,tm,g,p)
crickets(S(7),E(9),.05); strg((50,53,57),S(7),E(7),.08); 
for i in range(6): clink(S(7)+.5+i*.36,.13,rng.uniform(-.6,.6))
moo(S(8)+.3,.4,130,-.5); baa(S(8)+.9,.25,.6); moo(S(8)+1.7,.35,110,.4); baa(S(8)+2.2,.22,-.6)
for i in range(16): z=tt(.09); put(np.sin(2*np.pi*85*z)*np.exp(-z*40),S(8)+i*.17,.5,rng.uniform(-.7,.7))
put(boom(),lr,1.0); growl(lr+.4,1.8,.6); hbeat(S(9),E(9)+.2,1.0,.62); scratch(S(9)+.2,6,.4)
for tm in (S(9)+.5,S(9)+1.5): put(boom(.9),tm,.8)
chains(S(10)-.1,tx,.24); breath(S(10),fc,.22); hbeat(S(10),tx,1.1,.55); strg((50,51,57,62),fc,tx,.18); growl(fc,1.5,.6)
put(filt(scream(1.5),2600),tx-.35,.42,.2); put(boom(),tx+.25,1.5)
# S4 distorted heartbeat and whispering voices
k=S(11)
while k<ti: z=heart(); put(np.tanh(z*4)*.6+filt(np.tanh(z*9),900)*.3,k,.95); k+=max(.5,1.15-.6*(k-S(11))/(ti-S(11)))
whisper(at(11,'horrifying'),ti,.2,.75); strg((50,53,56),S(11),E(11),.08); squirm=None
for i in range(7): z=tt(.07); put(filt(noise(.07),[700,3000],'band')*np.exp(-z*50),S(12)+.3+i*.33,.5,rng.uniform(-.4,.4))
put(boom(),bl,1.1); clink(bl,.3); beeps(S(13)-.1,nb,.12); put(boom(),nb,1.2); strg((50,51,57),nb,E(13)+.2,.15)
strg((50,51,57,63),S(14),ti,.16); put(whoosh(.4),ti-.25,.9); put(boom(),ti,1.5); shatter(ti+.05,.4)
whisper(kw-.4,sc,.34,.38); lullaby(kw-.2,sc,.09,.42,.7); x=tt(.6); put(filt(noise(.6),700)*np.exp(-x*10)*2.6,sc+1.25,1.1); chains(sc+1.4,E(15)+.3,.14); breath(sc,E(15)+.2,.2)
# S5 echoing voices, a rope falling into darkness
echo(S(16)-.1,.2,.6); echo(S(16)+1.7,.16,-.6); echo(df+.3,.2,.4,wh); strg((50,57,62,64,69),S(16),df,.10,0); strg((53,60,64,67,72),df,E(16)+.2,.13,0)
for i in range(4): pm(bell((69,74,76,81)[i],2),df+i*.28,.12); put(whoosh(.6),df+i*.28,.45,(-.5,.5,-.4,.4)[i])
x=tt(1.3); put(filt(noise(1.3),[250,1600],'band')*np.sin(np.pi*x/1.3)*(.7+.3*np.sin(2*np.pi*9*x)),rp,.7); x=tt(.4); put((np.sin(2*np.pi*70*x)+filt(noise(.4),600)*1.5)*np.exp(-x*13),rp+1.15,1.0); echo(rp+1.2,.13,.7)
put(boom(),at(18,'Julie'),1.1); strg((55,59,62,67),S(18),E(19)+.3,.13,0); birds(S(18)+.1,.05)
# S6 horrifying cries transforming into sinister laughter
x=tt(1.5); 
for tm,g in ((S(20)+.2,.4),(S(20)+1.2,.45)): put(filt(scream(1.4),2000),tm,g)
hbeat(S(20),S(21),1.3,.5); put(boom(),S(21)-.1,1.1); growl(S(21)+.2,2,.7,52); growl(S(21)+2.4,1.6,.7,60); flames(S(21),E(22),.12)
def cry(tm,g,p=0): x=tt(.75); f=(430+110*np.sin(np.pi*x/.75))*(1+.02*np.sin(2*np.pi*9*x)); s=2*((np.cumsum(f)/SR)%1)-1; put(filt(s,[500,2400],'band')*np.sin(np.pi*x/.75)**.7*(.75+.25*np.sin(2*np.pi*31*x)),tm,g,p)
for i in range(6): cry(S(21)+.4+i*.8,.22+.02*i,(-1)**i*.3)
strg((50,51,56,62),S(22),rb,.17); put(boom(),at(22,'witnesses'),1.0)
def laugh(tm,g,f=150,n=8,st=.2):
    for i in range(n): x=tt(.15); fr=f*(1.25-.05*i)*(1-.8*x); s=2*((np.cumsum(fr)/SR)%1)-1; put((filt(s,[250,1500],'band')*1.6+filt(noise(.15),[600,2600],'band')*.25)*np.sin(np.pi*x/.15)**.7,tm+i*st,g*(1-.05*i),.25)
for i in range(4): cry(S(23)+i*.42,.26-.04*i)
laugh(S(23)+1.2,.4,170,5,.19); put(boom(),rb,1.6); laugh(rb+.35,.6,135,9,.18); echo(rb+.9,.08,.6)
flames(S(24),E(24),.14); whisper(S(24)+1.2,sa,.22,.6); strg((45,52,57,60),S(24)+1.4,sa,.15); put(boom(),sa,1.3); echo(sa+.6,.15,.6); strg((45,53,57,62,65),sa,xl,.17,0)
put(boom(),xl+.85,1.4); laugh(xl+1.0,.38,125,7,.2)
# S7 haunting violin melody, then children's whispers
def violin(n,tm,d,g,p=.1):
    x=tt(d); f=P(n)*(1+.0065*np.sin(2*np.pi*5.6*x)*np.minimum(1,x/.35))*(1-.015*np.exp(-x*22)); q=np.cumsum(f)/SR; s=2*(q%1)-1
    s=filt(s,4200)*.55+filt(s,[900,2600],'band')*.6+filt(noise(d),[2500,6000],'band')*.035; pm(s*np.minimum(1,x/.09)*np.minimum(1,(d-x)/.14)*(.8+.2*np.sin(np.pi*x/d)),tm,g,p)
MEL=[(69,1),(72,.5),(76,1.5),(75,.5),(76,.5),(72,1),(69,1),(68,1),(71,.5),(74,1.5),(72,.5),(71,.5),(69,2),(76,1),(77,.5),(81,1.5),(80,.5),(77,.5),(76,1),(74,.5),(72,.5),(71,1),(68,1),(69,2.5)]
for i in range(12): pm(bell((69,72,76,75,76,72,69,68,71,74,72,71)[i],1.6),mn+i/3.6,.13)
k=mn+.5; i=0; B=.46
while k<S(29)-.4:
    n,b=MEL[i%len(MEL)]; violin(n,k,min(b*B+.1,S(29)-k),.30 if k>S(26)-.2 else .2); k+=b*B; i+=1
for a,b,c in ((S(25),E(25),(45,52,57)),(S(26),E(26)+.2,(45,52,57,60)),(S(27),E(27)+.2,(41,53,57,60)),(S(28),dg,(43,50,59,62)),(dg,S(29)-.2,(45,52,57,64))): strg(c,a,b,.11,0)
whisper(kc,S(27),.24,.5); crickets(S(25),E(26),.04)
whisper(S(29)-.3,E(29)+.2,.5,.42); echo(S(29)+.1,.22,.5); put(boom(),rem,1.0); pm(bell(81,3),rem,.2)
# S8 violent impact, Julie screaming, complete silence
birds(S(30)-.1,.06); birds(S(31)-.1,.05); put(whoosh(.9),fj-.35,1); put(boom(),fj,1.0); strg((50,57,60,65),fj,E(30)+.2,.14)
for i in range(9): z=tt(.1); put(filt(noise(.1),900)*np.exp(-z*40),sj+i*.27,.6,rng.uniform(-.2,.2))
strg((50,51,57),S(31),yw,.10); put(boom(),yw,1.2); lullaby(yw,hit-.5,.1,.5,.6); strg((50,51,56,62,63),yw,hit,.18)
put(whoosh(.35),hit-.25,1.2); put(boom(),hit,1.9); x=tt(.8); put(filt(noise(.8),1500)*np.exp(-x*11)*3,hit,1.3)
put(scream(1.7),hit+.75,.42,-.1); put(filt(scream(1.4),1900),S(32)+.25,.2,-.2)
put(boom(),dl,1.3); strg((38,45,50,51,57),dl,sf,.2); hbeat(dl+.5,sf,1.2,.6); put(boom(.9),sf,1.7); x=tt(.5); put(filt(noise(.5),1600)*np.exp(-x*14)*3,sf,1.3)
# v2: sounds for the added shots
hd=at(4,'she discovers')
for i in range(4): x=tt(.16); put((np.sin(2*np.pi*170*x)+filt(noise(.16),900))*np.exp(-x*34),hd+.12+i*.16,.75,.2)
x=tt(.6); put(filt(2*((np.cumsum(170+90*np.sin(np.pi*x/.6)+6*np.sin(2*np.pi*31*x))/SR)%1)-1,[300,1600],'band')*np.sin(np.pi*x/.6),hd+.75,.10,.2)
x=tt(.7); put(filt(noise(.7),500)*np.exp(-x*9)*3+np.sin(2*np.pi*58*x)*np.exp(-x*8),S(9)+.42,1.5); chains(S(9)+.5,S(9)+.9,.2)
def caw(tm,g,p=.4): x=tt(.34); s=2*((np.cumsum(560-190*x/.34)/SR)%1)-1; put(filt(s*(.6+.4*np.sign(np.sin(2*np.pi*74*x))),[700,2600],'band')*np.sin(np.pi*x/.34),tm,g,p)
for tm,p in ((1.2,-.6),(at(7,'begins')+.2,.6),(at(7,'begins')+.75,.3),(S(31)+.3,-.5),(S(31)+.8,.4),(S(32)+.6,.5),(dl+.3,-.5),(dl+.8,.5)): caw(tm,.16,p)
for i in range(3): x=tt(.2); put((np.sin(2*np.pi*95*x)+filt(noise(.2),500))*np.exp(-x*24),at(15,'hidden')+.2+i*.32,.8)
pm(bell(76,3),at(27,'remember')+.6,.2)
for tm,d in [(im+.95,.8),(S(2),1.2),(ac,1.5),(lr,1.2),(tx,1.7),(nb,1.2),(ti,1.7),(df,1.2),(rb,2.0),(sa,1.4),(xl+.85,.8),(fj,1.2),(hit,1.8),(sf,2.0)]: put(riser(d),tm-d,.65)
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
hush(tx+.9,S(11)-.25,9); hush(ti+.75,S(15)-.1,9); hush(sf+.12,DUR,45)
fo=np.clip((DUR-t)/.1,0,1)[:,None]; mus*=fo; fx*=fo
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-6/20)*(1-duck*.55))[:,None]
fx*=(vr/rms(fx)*10**(-7/20)*(1-duck*.5))[:,None]
mix=voice[:,None]*1.0+mus+fx; mix=np.tanh(mix/np.abs(voice).max()*.8)/.8
mix/=np.abs(mix).max()/.95; sf_.write('mix_pre.wav',mix.astype(np.float32),SR)
bed=(mus+fx).mean(1); print('bed under voice dB',round(20*np.log10(rms(bed[sp])/vr),1),'gaps',round(20*np.log10(rms(bed[~sp])/vr),1),'n',N)
