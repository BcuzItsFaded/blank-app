# supernatural horror score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=144.59; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
D=36.71; rng=np.random.default_rng(11)
pt=at(1,'pretending'); wd=at(2,'will disappear'); so=at(3,'named Sophia'); mu=at(4,'murders'); td=at(5,'terrifying'); ap=at(6,'the Man in'); ds=at(6,'disguised'); dc=at(7,'discover'); sb=at(7,'submerged')+.9; al=S(8)+.5; ak=at(8,'attack'); kr=at(8,'killing')+.35; pl=at(9,'a previous'); rz=at(9,'realizes'); br=at(10,'brought')
cn=at(11,'strange'); fm=at(12,'Fatima manages')+.55; sv=at(12,'saves'); mk=at(13,'across'); ip=at(14,'impossible'); wb=at(16,'discovers'); s5=at(17,'finally'); dt=at(18,'destroying'); pr=at(19,'proceeds'); d6=at(20,'discover'); up=at(21,'uproots'); qk=at(21,'an earthquake'); bk=at(23,'breaks'); tr=at(23,'trapping'); mr=at(24,'attacks')
re=at(25,'to rescue'); lc=at(26,'Fatima locates'); es=at(27,'to escape')-.5; ug=at(27,'she undergoes'); mo=S(28)+.85; sp=at(28,"they've spent"); eg=S(29)+.62; cl=at(29,'Sophia'); co=at(29,'collect'); fl=at(30,"she'll finally"); th=at(31,'throws'); mt=at(31,'a mysterious'); sv8=at(32,'the survivors'); ls=at(32,'lost'); cb=E(32)+.42
slow=1+.2*np.sin(2*np.pi*.11*t)
dark=env([(0,.6),(S(2),1.1),(E(2)+.4,.6),(S(3),.4),(S(4),.8),(mu,1.3),(mu+1,.2),(td,1),(ap,1.4),(E(6),.8),(S(7),.4),(dc,.9),(al,1.2),(kr,1.4),(kr+.8,.2),(S(9),.4),(pl,.4),(br,1.2),(S(11),.8),(S(12),1),(fm,1.2),(sv,.4),(S(13),.7),(ip,1),(E(15),.6),(S(16),.4),(E(17),.3),(dt,1.1),(S(19),.6),(S(20),.6),(d6,.3),(E(20),.3),(up,1),(qk,1.6),(S(22),1.2),(bk,1.3),(S(24),1),(mr,1.4),(mr+.7,.2),(S(25),.7),(S(26),.8),(S(27),.9),(ug,1.2),(mo,1.6),(E(28),.8),(eg,1.2),(cl,.6),(S(30),.6),(th,1.1),(mt+1.4,1.5),(S(32),.9),(ls,1.3),(cb,1.5),(DUR,0)])*slow
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.85)
mus+=tones([D*8*1.0595,D*8,D*12.1],env([(0,0),(pt,.3),(S(2),.1),(S(4),.2),(mu,.6),(mu+.1,0),(S(5),.3),(ap,.6),(ap+1,.1),(sb,.4),(kr,.6),(kr+.1,0),(rz,.3),(br+1,.4),(S(11),.1),(S(12),.3),(fm,.6),(fm+.6,0),(mk,.3),(ip,.5),(E(15),.2),(S(16),0),(dt,.5),(E(18),0),(up,.2),(qk,.6),(bk,.6),(S(24),.4),(mr,.7),(mr+.1,0),(S(26),.3),(ug,.4),(mo,.8),(mo+1,.1),(eg,.5),(eg+.1,0),(fl,.2),(th,.4),(mt+1.4,.6),(S(32),.2),(cb,.8),(DUR,0)])*(.5+.5*np.sin(2*np.pi*.23*t))*.3)
mus+=filt(rng.standard_normal(N),90)[:,None]*env([(0,.7),(E(2),.9),(S(3),.3),(mu,1.3),(mu+.6,.1),(ap,1.4),(S(7),.3),(al,1.3),(kr,1.5),(kr+.6,.1),(br,1.2),(S(11),.6),(fm,1.2),(S(13),.4),(E(15),.5),(S(16),.2),(E(17),.2),(dt,.9),(S(20),.4),(up,1),(qk,2.2),(S(22),1.4),(bk,1.6),(S(24),.7),(mr,1.5),(mr+.6,.1),(S(25),.5),(ug,1.2),(mo,1.8),(S(29),.5),(th,.8),(mt+1.4,1.6),(S(32),.8),(cb,1.7),(DUR,0)])[:,None]*.9
for a,b,st,g in [(S(1),S(2),.5,.38),(td,ap,.34,.5),(ds,E(6),.48,.35),(al,kr,.3,.55),(S(12),fm,.4,.5),(dt,E(18),.42,.42),(S(19),E(19),.46,.42),(S(21),qk,.36,.5),(qk,E(23),.32,.5),(S(24),mr,.4,.5),(S(25),E(25),.42,.42),(S(27),ug,.36,.45),(ug,mo,.3,.55),(co,E(29),.44,.35),(sv8,cb,.38,.45)]:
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
def beeps(a,b,g):
    k=a
    while k<b: z=tt(.12); put(np.sin(2*np.pi*988*z)*np.minimum(1,z/.005)*np.minimum(1,(.12-z)/.02),k,g,-.3); k+=.83
def cry(tm,g,p=0): x=tt(.75); f=(430+110*np.sin(np.pi*x/.75))*(1+.02*np.sin(2*np.pi*9*x)); s=2*((np.cumsum(f)/SR)%1)-1; put(filt(s,[500,2400],'band')*np.sin(np.pi*x/.75)**.7*(.75+.25*np.sin(2*np.pi*31*x)),tm,g,p)
def laugh(tm,g,f=150,n=8,st=.2):
    for i in range(n): x=tt(.15); fr=f*(1.25-.05*i)*(1-.8*x); s=2*((np.cumsum(fr)/SR)%1)-1; put((filt(s,[250,1500],'band')*1.6+filt(noise(.15),[600,2600],'band')*.25)*np.sin(np.pi*x/.15)**.7,tm+i*st,g*(1-.05*i),.25)
def violin(n,tm,d,g,p=.1):
    x=tt(d); f=P(n)*(1+.0065*np.sin(2*np.pi*5.6*x)*np.minimum(1,x/.35))*(1-.015*np.exp(-x*22)); q=np.cumsum(f)/SR; s=2*(q%1)-1
    s=filt(s,4200)*.55+filt(s,[900,2600],'band')*.6+filt(noise(d),[2500,6000],'band')*.035; pm(s*np.minimum(1,x/.09)*np.minimum(1,(d-x)/.14)*(.8+.2*np.sin(np.pi*x/d)),tm,g,p)
def caw(tm,g,p=.4): x=tt(.34); s=2*((np.cumsum(560-190*x/.34)/SR)%1)-1; put(filt(s*(.6+.4*np.sign(np.sin(2*np.pi*74*x))),[700,2600],'band')*np.sin(np.pi*x/.34),tm,g,p)

def thud(tm,g,f=70,d=.4): x=tt(d); put((np.sin(2*np.pi*f*x)+filt(noise(d),600)*1.6)*np.exp(-x*13),tm,g)
def steps(a,b,g,st=.42):
    k=a
    while k<b: z=tt(.09); put(np.sin(2*np.pi*80*z)*np.exp(-z*40)+filt(noise(.09),1200)*np.exp(-z*60)*.4,k,g,rng.uniform(-.3,.3)); k+=st
def wood(tm,n,g):
    for i in range(n): d=.12; z=tt(d); put((filt(noise(d),[500,3200],'band')*np.exp(-z*46)*2+np.sin(2*np.pi*rng.uniform(180,420)*z)*np.exp(-z*50)),tm+rng.uniform(0,.9),g*rng.uniform(.4,1),rng.uniform(-.7,.7))
def splashS(tm,g,d=1.3): x=tt(d); put(filt(noise(d),[400,5200],'band')*np.exp(-x*3.4)*np.minimum(1,x/.03),tm,g,rng.uniform(-.4,.4)); put(filt(noise(d),300)*np.exp(-x*5)*2,tm,g)
def water(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[200,1500],'band')*(.55+.45*np.sin(2*np.pi*.6*x))*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.3),a,g)
def bubbles(a,b,g):
    k=a
    while k<b: z=tt(.11); f=rng.uniform(300,900); put(np.sin(2*np.pi*(f*z+f*2.4*z*z))*np.sin(np.pi*z/.11),k,g,rng.uniform(-.7,.7)); k+=rng.uniform(.05,.2)
def bones(a,n,g,st=.13):
    for i in range(n): z=tt(.07); put((filt(noise(.07),[1100,5200],'band')*2+np.sin(2*np.pi*rng.uniform(500,1300)*z))*np.exp(-z*70),a+i*st+rng.uniform(0,.06),g*rng.uniform(.5,1),rng.uniform(-.5,.5))
def rumble(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),110)*(.7+.3*np.sin(2*np.pi*7*x))*np.minimum(1,x/.15)*np.minimum(1,(d-x)/.5),a,g)
# S1 distorted whispers, distant screaming, deep heartbeat
whisper(.05,E(0),.30,.8); hbeat(.15,S(1),.9,1.0); hbeat(S(1),S(2),1.1,.8)
for tm,p in ((.4,-.7),(2.5,.6),(S(2)+.3,-.4)): put(filt(scream(1.2),1400),tm,.17,p)
for i in range(3): thud(at(0,'monsters')+.35+i*.3,.4,110,.2)
growl(pt+.4,1.3,.6,60); put(boom(),pt+.5,1.1); put(boom(),wd-.35,1.1); pm(bell(79,2.4),S(2)+.1,.14); shatter(wd-.4,.25); put(boom(),wd+.1,1.4); strg((50,51,57,62),wd,S(3)-.1,.17,0); caw(wd+.3,.16,-.4); caw(wd+.8,.15,.4)
# S2 suffocated breathing, a sudden musical impact
strg((50,53,57),S(3),so,.09,0); x=tt(5.0); put(filt(noise(5.0),[900,5000],'band')*.5*np.minimum(1,x/.4)*np.minimum(1,(5-x)/.8),S(3)-.1,.10); pm(bell(69,3),S(3)+.2,.12); steps(at(3,'a pastor'),so,.35,.4); caw(at(3,'a pastor')+.3,.13,-.5); pm(bell(76,2.4,.3),so,.12); pm(bell(77,2.4,.3),so+.35,.1)
crickets(S(4),mu,.05); x=tt(.9); put(filt(2*((np.cumsum(150+70*np.sin(np.pi*x/.9)+6*np.sin(2*np.pi*31*x))/SR)%1)-1,[300,1600],'band')*np.sin(np.pi*x/.9),S(4)+.4,.10,.3)
put(boom(),mu,1.3); hbeat(mu,mu+1.1,1.1,.4)
for i in range(4): x=tt(.32); put(filt(noise(.32),[250,1100],'band')*np.sin(np.pi*x/.32)**2,mu+.05+i*.3,.75-.14*i,.2)
strg((50,51,57,62),S(5),ap,.16); put(boom(),td,1.1); shatter(td,.3); put(boom(),ap,2.0); 
for n in (38,45,50,51,57,63): x=tt(1.8); s=2*((P(n)*x)%1)-1; pm(filt(s,2200)*np.exp(-x*2.2),ap,.34,rng.uniform(-.5,.5))
lullaby(ap+.6,E(6)+.2,.10,.42,.6); laugh(ap+1.0,.28,140,6,.2); whisper(ds,E(6),.18,.7)
# S3 wood cracking, splashing water, unnatural screeching
water(S(7),dc,.22); 
for i in range(3): splashS(S(7)+.4+i*.85,.14,.6)
bubbles(dc-.1,S(8),.12); strg((45,51,57),dc,S(8),.13); put(boom(),sb,1.2); growl(sb,1.2,.6,44)
splashS(al-.2,.95); splashS(al+.05,.7); splashS(al+.2,.6); wood(al,26,.55); screech(al+.35,1.1,.32); put(boom(),al,1.2); wood(ak-.6,24,.6); screech(ak-.3,.8,.34); steps(ak-.6,kr,.6,.2)
put(filt(scream(1.0),2400),kr-.5,.34,.1); put(boom(),kr,1.7); wood(kr,16,.7); thud(kr,1.0)
whisper(S(9)+.3,pl,.2,.7); flute(74,pl,1.2,.16); flute(72,pl+.9,.9,.14); wood(pl+.2,5,.18); strg((45,52,57,60),pl,rz,.10,0); strg((50,51,56,62),rz,E(9)+.2,.17); put(boom(),rz+.8,.8)
lullaby(S(10)-.1,br+.2,.12,.4,.7); breath(S(10),br,.18); put(boom(),br+.4,1.5); wood(br+.2,22,.6); screech(br+.7,1.0,.3)
# S4 heartbeat slowing into silence
for i in range(3): cry(S(11)+.3+i*.55,.2-.03*i)
laugh(S(11)+2.0,.3,150,5,.19); hbeat(cn,S(12)-.1,1.3,.42); strg((50,51,57),S(11),cn,.12); steps(S(12),fm-.5,.4,.5); growl(S(12)+.3,1.6,.6,54); growl(S(12)+1.8,.8,.7,60)
put(boom(),fm,1.4); x=tt(1.5); put(np.sin(2*np.pi*(180*x+260*x*x))*np.sin(np.pi*x/1.5)*.6+filt(noise(1.5),[300,2000],'band')*np.sin(np.pi*x/1.5)*.4,fm-.1,.35); growl(fm+.2,.9,.5,70); strg((53,57,60,65),sv,E(12)+.2,.12,0)
whisper(S(13),E(13),.24,.5); 
for i in range(9): z=tt(.08); put(filt(noise(.08),[600,2600],'band')*np.exp(-z*45),S(13)+.2+i*.13,.35,rng.uniform(-.5,.5))
strg((50,53,56),S(13),E(13)+.2,.12)
k=S(14); g=.75
while k<E(15)-.2: put(heart(),k,1.5*max(.2,1-(k-S(14))/(E(15)-S(14))*.8)); k+=g; g*=1.24
beeps(S(14),ip-.6,.10); put(np.sin(2*np.pi*988*tt(2.6))*np.minimum(1,tt(2.6)/.01)*np.minimum(1,(2.6-tt(2.6))/1.2),ip,.09,-.3); put(boom(),ip,1.0); pm(bell(57,3.2),S(15),.2)
# S5 children's whispers, a rising orchestral pulse
whisper(S(16),E(17),.22,.55)
for i in range(4): pm(bell((69,72,76,81)[i],2),S(16)+.2+i*.4,.12); put(whoosh(.5),S(16)+.2+i*.4,.35,(-.5,.5,-.4,.4)[i])
strg((45,52,57,60),S(16),wb,.11,0); strg((41,48,53,57,60),wb,S(17)-.1,.13,0); strg((43,50,55,59,62),S(17),s5,.13,0); strg((45,52,57,61,64),s5-.2,E(17)+.3,.16,0)
for i in range(8): violin((69,72,76,75,76,81,80,81)[i],S(17)+i*.42,.5,.14)
crickets(S(18),dt,.04); whisper(S(18),E(18),.2,.6); put(boom(),dt,1.2); shatter(dt+.1,.45); strg((50,51,57,63),dt,E(18)+.2,.16)
steps(S(19),pr,.5,.4); birds(S(19),.04)
for i,n in enumerate((45,45,48,45,50,45,52,53)): cello(n,S(19)+i*.38,.34,.26)
for i in range(8): drum(S(19)+i*.38,.5+.05*i)
for i in range(3): x=tt(.5); put(filt(noise(.5),[200,900],'band')*(.6+.4*np.sin(2*np.pi*19*x))*np.sin(np.pi*x/.5),pr+.1+i*.5,.35)
# S6 earth collapsing, screaming, an emergency alarm
flames(S(20)-.1,d6,.14); steps(S(20),d6,.35,.45); 
for i in range(10): z=tt(.09); put(np.sin(2*np.pi*rng.uniform(1100,1900)*z)*np.exp(-z*50),S(20)+rng.uniform(0,3.8),.12,rng.uniform(-.8,.8))
for i,n in enumerate((76,72,69,72,76,81)): pm(bell(n,2.4),d6+i*.3,.12)
whisper(d6,E(20)+.2,.26,.5); strg((45,52,57,60,64),d6,E(20)+.2,.12,0)
for i in range(4): x=tt(.6); put(filt(2*((np.cumsum(85+25*np.sin(np.pi*x/.6)+8*np.sin(2*np.pi*27*x))/SR)%1)-1,900)*np.sin(np.pi*x/.6),S(21)+.1+i*.5,.35)
wood(up,18,.8); rumble(up,S(22)+.3,1.3); rumble(qk,E(23)+.2,1.9); put(boom(),qk,2.0); put(boom(),qk+.7,1.6); wood(qk+.5,20,.8)
for tm,p in ((qk+.5,-.4),(qk+1.1,.5)): put(filt(scream(1.2),2400),tm,.26,p)
x=tt(1.9); put(filt(noise(1.9),700)*(x/1.9)**2*1.6,S(22)-.1,.8); put(boom(),E(22)-.2,1.5); caw(S(22)+.2,.16,.5); caw(S(22)+.6,.15,-.3); growl(E(22)-.6,1.2,.6,46)
wood(bk-.05,20,1.0); put(boom(),bk,1.3); put(filt(scream(1.1),2200),bk+.1,.3,.1); thud(tr,1.5,55,.7); rumble(bk,S(24),.8)
put(alarm(mr-S(24)+.2),S(24)-.1,.10); steps(S(24),mr-.5,.45,.5); growl(S(24)+.6,1.6,.5,52); breath(S(24),mr-.3,.2)
put(whoosh(.35),mr-.25,1.1); put(boom(),mr,1.8); put(filt(scream(1.3),2400),mr-.25,.38,.1)
# S7 bones cracking, a distorted supernatural growl
flames(S(25)-.1,re,.13); steps(S(25),re,.5,.34); strg((45,50,53,57),S(25),E(25)+.1,.13,0); thud(re+.4,.8); 
for i in range(6): thud(re+.2+i*.27,.22,140,.15)
hbeat(S(26),E(26),1.3,.62); whisper(S(26),lc,.24,.5); put(whoosh(.8),lc-.4,.8); 
for i,d in enumerate((.1,.35,.6,.85,1.05)): thud(lc+d,.5+.08*i,60,.35)
strg((50,51,56,62),lc,E(26)+.2,.15); steps(S(27),es,.6,.19); growl(S(27)+.3,1.4,.6,50); strg((57,60,64,69),es,ug,.12,0); pm(bell(81,2.6),es+.1,.13)
bones(ug+.3,8,.8); bones(ug+1.0,9,.95); bones(ug+1.55,8,1.1,.09); put(scream(1.3),ug+.5,.3); put(boom(),ug+1.0,1.1); put(boom(),ug+1.62,1.7); put(roar(2.2),ug+1.5,.55); strg((50,51,57,62,63),ug,mo,.2)
put(boom(),mo,1.8); put(roar(1.8),mo+.05,.6); laugh(mo+1.0,.45,190,7,.19); laugh(sp+.3,.3,130,7,.2); violin(69,sp,.9,.2); violin(68,sp+.8,1.4,.2); strg((45,51,57,60),sp,E(28)+.3,.14,0)
# S8 gone
put(whoosh(.35),eg-.25,1.0); put(boom(),eg,1.6); thud(eg,1.2)
strg((50,51,57),cl,co,.12); lullaby(cl,E(29),.09,.44,.6); steps(cl,co,.4,.42)
for q in (co+.2,co+1.35): clink(q,.35,-.3); clink(q+.45,.3,.1); put(whoosh(.4),q+.05,.45)
crickets(S(30),fl,.05); pm(bell(81,3),S(30),.15); flute(69,S(30)+.2,1.0,.14); flute(72,S(30)+1.1,1.1,.14); put(boom(),fl+.3,1.0); laugh(fl+.5,.38,150,6,.2)
put(whoosh(.7),th-.1,1.1); chains(th,th+.8,.2)
for i in range(9): clink(th+.15+i*.09,.22,rng.uniform(-.5,.5))
x=tt(1.5); put(np.sin(2*np.pi*(220*x+420*x*x))*np.sin(np.pi*x/1.5)*.4+filt(noise(1.5),[400,3500],'band')*(x/1.5),mt-.05,.5); put(boom(),mt+1.38,1.8); echo(mt+1.4,.12,.5)
for tm,p in ((S(32)+.4,-.6),(S(32)+1.4,.6)): put(filt(scream(1.2),1300),tm,.13,p)
growl(S(32)+.2,2.2,.55,46); caw(S(32)+.5,.14,.4); steps(S(32),sv8,.3,.55); hbeat(sv8,cb,1.4,.6); breath(sv8,ls,.24); strg((38,45,50,51,57),sv8,cb,.2); put(boom(),ls+.05,1.1); put(boom(.9),cb-.02,1.6)
# three gentle knocks against glass, in silence
kn=np.zeros((N,2)); keep=fx; fx=kn
for i in range(3): x=tt(.3); put(np.sin(2*np.pi*310*x)*np.exp(-x*30)+.6*np.sin(2*np.pi*840*x)*np.exp(-x*46)+filt(noise(.3),1600)*np.exp(-x*70)*.6,cb+.55+i*.55,.8)
kn=fx; fx=keep
for tm,d in [(pt+.5,.8),(wd+.1,1.2),(mu,1.0),(ap,1.8),(al,1.2),(kr,1.4),(br+.4,1.3),(fm,1.4),(ip,1.0),(dt,1.0),(qk,1.6),(bk,1.2),(mr,1.7),(mo,2.0),(eg,.6),(mt+1.38,1.4),(cb,2.2)]: put(riser(d),tm-d,.62)
evs=json.load(open('ev.json')); last={}
for e in evs:
    k=e['type']; 
    if k=='whoosh' and e['t']<cb-.1: put(whoosh(),e['t']-.12,.5,rng.uniform(-.5,.5))
    elif k=='hit' and e['t']-last.get(k,-9)>.12: z=tt(.22); put(np.sin(2*np.pi*(90+160*np.exp(-z*60))*z)*np.exp(-z*22)+filt(noise(.22),2500)*np.exp(-z*60)*.5,e['t'],.5)
    elif k=='pop': z=tt(.12); put(np.sin(2*np.pi*(300+500*z/.12)*z)*np.exp(-z*32),e['t'],.25)
    last[k]=e['t']
# ---- hard silence at the end, tiny room reverb on fx
ir=noise(1.3)*np.exp(-tt(1.3)*5.5); ir/=np.sqrt((ir**2).sum()); from scipy.signal import fftconvolve
for c in (0,1): fx[:,c]+=.28*fftconvolve(fx[:,c],np.roll(ir,c*37))[:N]

for c in (0,1): mus[:,c]+=.16*fftconvolve(mus[:,c],np.roll(ir,c*53))[:N]
def hush(a,b,k=8):
    i,j=int(a*SR),int(b*SR); g=np.exp(-np.arange(j-i)/SR*k)[:,None]; mus[i:j]*=np.exp(-np.arange(j-i)/SR*30)[:,None]; fx[i:j]*=g
hush(mu+.95,S(5)-.2,7); hush(kr+.75,S(9)-.15,8); hush(mr+.55,S(25)-.2,8); hush(eg+.5,cl-.1,7); hush(cb,DUR,40); fx+=kn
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
