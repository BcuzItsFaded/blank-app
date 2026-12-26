# magical orchestral score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=178.86; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
D=36.71; rng=np.random.default_rng(21)
wz=at(0,'murdered'); ak=at(0,'attempted'); so=at(0,'somehow'); sc1=at(1,'mysterious scar'); jl=at(3,'murdering'); ly=at(3,'Lily')+.35; ex=at(4,'something'); hs=at(5,'and Harry'); li=at(6,'to live')
bn=at(8,'beneath'); rf=at(10,'appears'); cs=at(11,'causes'); ad=at(12,'addressed'); mr=at(14,'the more appear'); iso=at(15,'isolated'); ek=at(16,'someone knows'); xc=at(16,'exactly')
ca=at(17,'arrives'); wi=at(18,'a wizard'); ac=at(18,'has been'); mb=at(19,'murdered'); gi=at(21,'takes him'); pk=at(24,'he retrieves'); hp=at(24,'from a heavily'); bi=at(25,'breaks')
st=at(26,'struggles'); mg=at(29,'magical'); be=at(29,'belonging'); sr=at(30,'the scar'); pf=at(31,'discover'); nn=at(31,'Nine'); fr=at(32,'he befriends'); nv=at(33,'the nervous'); dr=at(33,'an arrogant')
mc=at(35,'Professor'); sh=at(35,'the Sorting'); hv=at(40,'the house'); fp=at(41,'finally'); lk=at(42,'Harry looks'); bg=at(43,'begins'); dm=at(44,'the darkest'); ds=at(46,'a dangerous'); wt=at(46,'waiting'); cb=E(46)+.3; fin=cb+.45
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
def whisper(a,b,g,T0=.6):
    k=a; i=0
    while k<b:
        for j in range(rng.integers(2,5)): d=rng.uniform(.07,.17); x=tt(d); lo=rng.uniform(900,2600); put(filt(noise(d),[lo,lo*2.1],'band')*np.sin(np.pi*x/d)**.8,k+j*rng.uniform(.12,.19),g*rng.uniform(.5,1),(-1)**i*rng.uniform(.3,.9))
        k+=T0*rng.uniform(.8,1.3); i+=1
def horn(n,tm,d,g,p=0): x=tt(d); q=np.cumsum(P(n)*(1+.003*np.sin(2*np.pi*4.6*x)))/SR; s=2*(q%1)-1; b=filt(s,700)*.8+filt(s,1700)*.4*np.minimum(1,x/.12); pm(b*np.minimum(1,x/.06)*np.minimum(1,(d-x)/.18),tm,g,p)
def timp(tm,g,n=38): x=tt(1.3); pm((np.sin(2*np.pi*P(n)*x)+.5*np.sin(2*np.pi*P(n)*1.5*x)*np.exp(-x*6))*np.exp(-x*3.6)+filt(noise(1.3),500)*np.exp(-x*30),tm,g)
def spark(tm,g,n=12,up=1):
    for i in range(n): pm(bell(84+(0,2,4,7,9)[i%5]+12*(i//5)*(1 if up else -1)*.5//1,1.1),tm+i*.045,g*rng.uniform(.5,1),rng.uniform(-.8,.8))
def zap(tm,g,d=1.0): x=tt(d); put((np.sin(2*np.pi*(180*x+500*x*x/d))*.4+filt(noise(d),[600,4200],'band')*(.5+.5*np.sign(np.sin(2*np.pi*31*x))))*np.exp(-x*3.2)*np.minimum(1,x/.02),tm,g)
def flutter(a,b,g):
    d=b-a; x=tt(d); put(filt(noise(d),[1500,6500],'band')*(.35+.65*np.maximum(0,np.sin(2*np.pi*(13+3*np.sin(2*np.pi*.9*x))*x)))*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.25),a,g)
    k=a
    while k<b: z=tt(.07); put(filt(noise(.07),[900,5000],'band')*np.exp(-z*55),k,g*rng.uniform(.6,1.6),rng.uniform(-.9,.9)); k+=rng.uniform(.03,.09)
def hiss(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[3200,9000],'band')*np.sin(np.pi*x/d)**.6*(.75+.25*np.sin(2*np.pi*17*x)),a,g,.2)
def thunder(tm,g): x=tt(3); put(filt(noise(3),170)*np.exp(-x*1.4)*(1+.6*np.sin(2*np.pi*3.3*x))*3+filt(noise(3),1800)*np.exp(-x*12),tm,g,rng.uniform(-.4,.4))
def whistle(tm,d,g): x=tt(d); s=sum(np.sin(2*np.pi*f*(1+.012*np.minimum(1,x/.15))*x+i) for i,f in enumerate((587,698,880)))/3+filt(noise(d),[900,3500],'band')*.35; put(s*np.minimum(1,x/.08)*np.minimum(1,(d-x)/.3),tm,g,-.2)
def chug(a,b,g,T0=.24):
    k=a; i=0
    while k<b: x=tt(.2); put(filt(noise(.2),[250,2400],'band')*np.exp(-x*19)*np.minimum(1,x/.01),k,g*(1 if i%4==0 else .55),.15); k+=T0; i+=1
def steam(tm,d,g): x=tt(d); put(filt(noise(d),2200,'high')*np.exp(-x*2.2/d)*np.minimum(1,x/.04),tm,g,.4)
def crowd(a,b,g):
    d=b-a; x=tt(d); s=sum(filt(noise(d),[f*.8,f*1.25],'band')*(.6+.4*np.sin(2*np.pi*r*x+f)) for f,r in ((420,3.1),(760,4.3),(1300,5.2))); put(s*np.minimum(1,x/.4)*np.minimum(1,(d-x)/.5),a,g)
def claps(a,b,g):
    n=int((b-a)*95)
    for _ in range(n): u=rng.uniform(0,1); z=tt(.05); c=rng.uniform(900,2400); put(filt(noise(.05),[c*.7,c*1.6],'band')*np.exp(-z*90),a+u*(b-a),g*rng.uniform(.3,1)*min(1,u*8)*min(1,(1-u)*4),rng.uniform(-1,1))
def cheer(tm,d,g): x=tt(d); put(sum(filt(2*((np.cumsum(f*(1+.08*np.sin(np.pi*x/d)+.01*np.sin(2*np.pi*5*x+f)))/SR)%1)-1,[500,2000],'band') for f in (210,262,315,392,470))*.3*np.sin(np.pi*x/d)**.5+filt(noise(d),[600,2600],'band')*np.sin(np.pi*x/d)*.5,tm,g)
def lock(tm,g): thud(tm,g,95,.25); clink(tm,g*.3); clink(tm+.07,g*.2)
# ---- original celesta waltz (own melody), D minor / F major
WAL=[74,81,79,77,76,77,79,72,0,74,77,81,84,82,81,79,76,0]; WMJ=[77,81,84,82,81,79,81,77,0,79,82,86,84,81,79,77,72,0]
def waltz(a,b,g,mj=0,st=.29,low=1):
    tm=a; i=0; T_=WMJ if mj else WAL
    while tm<b:
        n=T_[i%18]
        if n: pm(bell(n,1.7),tm,g,.4*np.sin(i)); pm(bell(n+12,1.0),tm,g*.3,-.4*np.sin(i))
        if low and i%3==0: c=((53,57,60),(50,53,57),(58,62,65),(48,52,55))[(i//3)%4] if mj else ((50,53,57),(46,50,53),(43,50,58),(45,49,52))[(i//3)%4]; strg(c,tm,min(b,tm+st*3.1),g*.62,0); cello(c[0]-12,tm,st*2.6,g*.9)
        tm+=st; i+=1
dark=env([(0,.9),(S(1),.7),(S(2),.3),(S(3),1),(jl,1.3),(S(4),1),(ex,1.3),(S(5),.8),(hs,.2),(S(7),.4),(E(8),.5),(S(9),.4),(cs,.9),(S(12),.3),(S(15),.8),(ek,1.2),(xc+.6,.3),(S(17),.2),(S(19),.6),(mb,1.1),(S(20),.1),(S(23),.5),(S(24),.8),(bi,1.3),(E(25),.8),(S(26),.2),(S(28),.9),(be,1.3),(E(30),1),(S(31),0),(dr,.5),(S(34),0),(S(35),.2),(S(36),0),(S(40),.9),(hv,1.2),(S(41),.4),(fp,0),(lk,.8),(S(43),1.4),(S(44),1),(dm,1.4),(S(45),.1),(S(46),.9),(ds,1.3),(cb,1.4),(cb+.05,0),(DUR,0)])
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.6*(1+.2*np.sin(2*np.pi*.11*t)))
mus+=tones([D*8*1.0595,D*8,D*12.1],env([(0,.1),(ak,.3),(S(1),.05),(S(3),.2),(jl,.5),(ly+.2,.1),(ex,.5),(ex+.3,0),(S(15),0),(ek,.4),(xc,.05),(mb,.4),(S(20),0),(S(25),.2),(bi,.6),(E(25),0),(S(28),.3),(be,.5),(S(31),0),(hv,.4),(S(41),0),(lk,.2),(S(43),.6),(E(43),.5),(dm,.6),(S(45),0),(S(46),.2),(cb,.7),(cb+.05,0),(DUR,0)])*(.5+.5*np.sin(2*np.pi*.23*t))*.28)
# S1 thunder, distant magical explosions, ominous orchestral build
thunder(.05,.9); thunder(2.2,.6); x=tt(8.6); put(filt(noise(8.6),[1800,7000],'band')*.12*np.minimum(1,(8.6-x)/.6),0,.5)
for tm,g in ((.9,.7),(1.9,.6),(3.0,.8)): put(filt(boom(),240),tm,g); zap(tm,.07,.7)
strg((38,45,50,53),0.1,wz,.2); put(boom(),wz+.55,1.5); shatter(wz+.55,.35); strg((38,45,51,57),wz,so,.22); cry(ak+.3,.1,.3); cry(ak+1.1,.09,.3); hbeat(ak,so,.9,.6)
put(boom(),so,1.6); zap(so,.4,1.4); strg((41,50,53,58,62),so,S(1)-.05,.24,0); horn(50,so,.9,.2); horn(57,so+.5,1.2,.2)
pm(bell(81,3),S(1),.14); pm(bell(77,3),S(1)+.7,.13); hbeat(S(1),S(2),.7,.9); pm(bell(82,3),sc1,.18); strg((50,53,57),S(1),S(2),.1,0)
spark(S(2)-.1,.12,16); waltz(S(2)-.1,S(3)-.2,.17); timp(S(2)-.1,.5); horn(62,S(2)+.2,1.0,.18); horn(69,S(2)+1.2,1.3,.18)
# S2 magical impact followed by a baby's distant cries
crickets(S(3),jl,.04); caw(S(3)+.4,.13,.4); lullaby(S(3),jl,.08,.5,.4); steps(S(3)+.6,jl,.45,.5); strg((38,44,50,53),S(3)+1,ly,.2); put(boom(),jl,.9); zap(ly-.05,.5,1.2); put(boom(),ly,1.7)
for i in range(4): cry(S(4)+.1+i*.62,.15,.2)
strg((38,45,51,56),S(4),ex,.2); hbeat(S(4),ex,1.1,.5); zap(ex,.55,1.5); put(boom(),ex,1.9); shatter(ex+.1,.2); spark(ex+.15,.13,16); put(whoosh(1.0),S(5)+.3,.9); thud(S(5)+1.4,.5,50,.6)
strg((53,57,60,65),hs-.1,S(6)-.1,.2,0); flute(77,hs,.9,.18); flute(81,hs+.6,1.0,.16); cry(hs+.5,.06)
for i in range(5): cry(li+.4+i*.8,.05,.5)
crickets(S(6),E(6),.05); steps(S(6),li-.2,.35,.55); lullaby(S(6),S(7)-.2,.12,.42,.05); strg((50,53,57,62),S(6),li,.1,0); strg((46,50,53,58),li,S(7)-.1,.11,0); flute(69,li,1.4,.13); flute(65,li+1.5,1.4,.12)
# S3 hissing, frightened screams, mysterious musical sting
for i in range(6): x=tt(.3); put(filt(noise(.3),[1500,5000],'band')*np.sin(np.pi*x/.3)**2,S(7)+.1+i*.42,.16,.3*(-1)**i)
for i in range(10): cello((38,41,45,41,37,40,45,40,36,41)[i],S(7)+i*.55,.5,.3)
for tm in (at(7,'Uncle'),at(7,'Aunt'),at(7,'spoiled')): thud(tm,.7,85,.3)
strg((50,53,57),S(8),E(8)+.2,.12,0); thud(bn-.25,1.0,70,.4); lock(bn-.1,.4); lullaby(bn,S(9)-.1,.1,.4,.1)
waltz(S(9),S(10)-.1,.15); 
for i in range(7): clink(S(9)+.2+i*.24,.12,rng.uniform(-.7,.7))
put(whoosh(.5),rf-.2,1.0); zap(rf,.14,.6); crowd(rf,E(10),.35); birds(rf,.05); pm(bell(86,2),rf+.1,.16)
crowd(S(11),cs,.18); hiss(S(11)+.7,cs-.2,.16); hiss(cs,E(11)+.2,.24); put(boom(),cs+.1,1.0); shatter(cs+.1,.4); put(filt(scream(1.1),2400),cs+.35,.2,.3); put(filt(scream(.9),2600),cs+1.1,.15,-.4)
strg((50,51,57,63),cs,E(11)+.3,.2); pm(bell(69,2.4,.2),E(11)-.3,.18); pm(bell(75,2.6,.2),E(11),.18)
# S4 hundreds of fluttering envelopes, thunderous impact against the door
waltz(S(12)-.1,S(13)-.1,.17); clink(S(12)+.3,.2); flutter(S(12)+.4,S(12)+1.3,.16); spark(ad,.13,12)
flames(S(13)-.1,S(14),.2); 
for i in range(8): cello((45,45,48,45,50,48,45,44)[i],S(13)+i*.29,.27,.3)
flutter(S(13)+.2,S(14),.12); flutter(S(14)-.1,E(14)+.2,.45); rumble(S(14)+.2,mr+.6,.6); put(boom(),mr,1.1); strg((45,50,53,57,62),S(14),E(14)+.1,.2)
for i in range(4): x=tt(.35); put(filt(np.sin(2*np.pi*(410-70*x/.35)*x)*np.sin(np.pi*x/.35),900),mr+.2+i*.42,.22,rng.uniform(-.6,.6))
water(S(15)-.1,S(16),.26); thunder(S(15)+.3,.7); thunder(iso+1.0,.7); d=S(17)-S(15); x=tt(d); put(filt(noise(d),[1500,7000],'band')*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.5),S(15),.12); strg((38,45,50,53),S(15),iso,.16); strg((38,44,50,56),iso,ek,.16)
for q,g in ((ek+.15,1.7),(ek+.57,1.9)): put(boom(1.4,60),q,g); thud(q,1.3,75,.5); wood(q,5,.4)
put(boom(),xc,2.0); wood(xc,26,.7); thud(xc+.05,1.4,55,.7); thunder(xc,.9); strg((38,45,50,57),xc,S(17)-.1,.2,0)
# S5 warm orchestral music gradually replacing tension
strg((53,57,60),S(17),ca,.12,0); horn(53,S(17)+.3,1.2,.17); horn(57,S(17)+1.5,1.1,.17); horn(60,S(17)+2.6,1.0,.18); steps(S(17),S(17)+2,.5,.6)
waltz(ca-.1,S(18)-.1,.2,1); flames(ca,S(18),.05); strg((53,57,60,65),S(18),wi,.16); timp(wi,.8,41); spark(wi-.05,.2,20); put(boom(),wi,.8)
for i,n in enumerate((65,69,72,77)): horn(n,wi+i*.3,.5,.17)
strg((46,53,58,62,65),ac-.1,ac+1.4,.2,0); strg((53,57,60,65,69),ac+1.4,E(18)+.2,.22,0); waltz(ac,E(18),.15,1,.29,0); horn(65,ac,.9,.2); horn(70,ac+.9,.9,.2); horn(72,ac+1.8,1.2,.2)
strg((50,53,57),S(19),mb,.14,0); violin(74,S(19)+.2,1.0,.16); violin(72,S(19)+1.1,.7,.15); put(boom(),mb,1.4); strg((38,44,50,56),mb,E(19)+.1,.2,0); whisper(mb,E(19),.12)
crowd(S(20)-.2,S(21)-.1,.6); cheer(S(20)+.3,1.9,.2); claps(S(20),E(20),.25); waltz(S(20)-.1,S(21)-.2,.17,1); timp(S(20),.6,41)
# S6 heavy vault doors opening, metallic locks engaging
crowd(S(21),gi,.4); waltz(S(21)-.1,gi,.18,1,.26); birds(S(21)+.2,.05); steps(gi,E(21),.35,.5)
for i in range(6): horn((50,57,55,53,57,62)[i],gi+i*.34,.36,.15); 
for i in range(9): clink(gi+.2+i*.23,.12,rng.uniform(-.7,.7))
strg((38,50,57,62),gi,E(21)+.2,.13,0); lock(S(22)+.02,.8); rumble(S(22)+.1,S(22)+1.4,.9); spark(S(22)+.7,.16,20); strg((53,57,60,65,69),S(22)+.4,E(22)+.2,.2)
for i in range(18): clink(S(22)+.9+i*.09,.14,rng.uniform(-.8,.8))
pm(bell(69,2.2,.2),S(23),.15); pm(bell(68,2.2,.2),S(23)+.6,.15); flames(S(23),S(24),.06)
rumble(S(24)-.1,pk,1.0); k=S(24)
while k<pk: thud(k,.5,120,.12); thud(k+.09,.35,140,.1); clink(k,.12); k+=.27
for i in range(7): cello((38,38,41,38,43,41,44)[i],S(24)+i*.26,.24,.34)
strg((50,51,57,62),pk,hp,.15); whisper(pk,hp,.08); pm(bell(81,2.6,.2),pk+.4,.15)
for i in range(7): lock(hp+.05+i*.24,.5+.07*i)
chains(hp,E(24),.2); rumble(hp,E(24)+.1,.6); put(boom(),E(24)-.15,1.3)
hbeat(S(25),bi,1.1,.4); steps(S(25),bi,.35,.24); put(boom(),bi,2.0); shatter(bi,.4); rumble(bi,E(25)+.3,1.4); put(alarm(E(25)+.4-bi),bi+.1,.09); strg((38,44,50,51,57),bi,E(25)+.4,.24)
# S7 a magical surge followed by unsettling silence
waltz(S(26)-.1,st,.17); clink(S(26)+.5,.15)
for q in (st+.35,st+1.3): zap(q,.4,.8); put(boom(),q,1.3); wood(q,20,.6)
strg((50,53,57,60),S(27)-.3,S(27)+.1,.2); spark(S(27),.2,26); put(whoosh(1.2),S(27)-.2,.8); timp(S(27)+.1,1.0,41); strg((53,57,60,65,69,72),S(27)+.1,E(27)+.35,.26,0)
for i,n in enumerate((65,72,77)): horn(n,S(27)+.1+i*.32,.7,.2)
pm(bell(57,3,.1),S(28)+.2,.2); pm(bell(63,3,.1),S(28)+1.1,.18)
strg((50,51,57),S(29),mg,.13); zap(mg,.22,1.5); put(boom(),mg,1.1); 
for i in range(4): pm(bell((74,81,75,82)[i],1.8),mg+i*.18,.14)
put(boom(),be+.3,1.4); whisper(be,E(30),.1); strg((38,44,50,56),be,E(29)+.25,.22,0); hbeat(S(30),E(30),1.2,.62); strg((38,45,51,57),S(30),E(30)+.2,.18); put(boom(),sr,1.0); x=tt(1.4); put(filt(noise(1.4),[2500,8000],'band')*np.exp(-x*2.4)*np.minimum(1,x/.05),sr,.2)
# S8 steam escaping, train whistles, excited conversations
crowd(S(31)-.2,pf+.4,.55); steam(S(31)+.1,1.6,.22); whistle(S(31)+1.1,.7,.12); waltz(S(31)-.1,pf,.16,1); steps(pf,nn+.3,.6,.19)
strg((53,57,60,65),pf,nn+.4,.2); put(whoosh(.7),nn+.05,1.1); spark(nn+.35,.2,22); zap(nn+.4,.14,.8); put(boom(),nn+.4,1.0); timp(nn+.4,.9,41)
whistle(S(32)-.05,1.0,.24); whistle(S(32)+1.05,.4,.2); chug(S(32)-.1,fr,.5,.2); chug(fr,S(35)-.2,.11,.24); steam(S(32),1.3,.25)
RT=[(53,57,60,65),(58,62,65,70),(48,55,60,64),(53,57,60,65)]
for i in range(4): strg(RT[i],S(32)+i*.7,S(32)+i*.7+.75,.18,0)
for i in range(8): horn((65,65,69,72,70,69,67,65)[i],S(32)+i*.34,.34,.17)
crowd(fr,dr,.14); waltz(fr,nv,.13,1,.27); 
for i in range(6): x=tt(.2); put(filt(noise(.2),[1800,6000],'band')*np.sin(np.pi*x/.2),S(33)+.4+i*.5,.12,rng.uniform(-.6,.6))
for i in range(4): x=tt(.16); put(filt(2*((np.cumsum(130+60*np.sin(np.pi*x/.16))/SR)%1)-1,[250,1200],'band')*np.sin(np.pi*x/.16),nv+.25+i*.45,.3,.4)
for i in range(6): cello((45,43,41,40,41,43)[i],nv+i*.33,.2,.22)
for i in range(6): cello((38,41,44,41,38,37)[i],dr+i*.42,.38,.32)
strg((50,53,56),dr,E(33)+.1,.14,0); strg((53,57,60,65),S(34)-.1,S(34)+1.6,.17,0); strg((58,62,65,69),S(34)+1.6,E(34)+.2,.18,0); flute(77,S(34)+.1,.8,.16); flute(81,S(34)+.9,.8,.16); flute(84,S(34)+1.7,1.2,.16)
# S9 a moment of silence, then thunderous applause
water(S(35)-.1,mc,.2); strg((50,57,62,65,69),S(35)-.1,mc,.18,0); pm(bell(81,3),S(35),.16); horn(62,S(35),1.0,.18); horn(69,S(35)+.9,1.0,.18); steps(mc,sh-.4,.25,.5); waltz(mc,S(36)-.4,.13)
growl(sh+.3,1.0,.25,70); pm(bell(57,2.6),sh,.2); flames(mc,S(36),.05)
for i,(k_,c) in enumerate(((36,(53,57,60,65)),(37,(55,59,62,67)),(38,(57,60,64,69)),(39,(38,50,53,56)))): timp(S(k_)-.05,1.2,(41,43,45,38)[i]); put(boom(),S(k_)-.05,.9); strg(c,S(k_)-.05,S(k_)+.75,.24,0); horn(c[3],S(k_)-.05,.6,.24); claps(S(k_)+.1,S(k_)+.8,.12)
hiss(S(39)+.1,S(39)+.9,.15)
strg((50,53,57,60),S(40),hv,.14); hbeat(S(40),hv,.9,.6); whisper(S(40)+.2,hv,.13); hiss(S(40)+.8,S(40)+1.7,.1); put(boom(),hv,1.2); strg((38,44,50,56),hv,E(40)+.2,.2,0); hiss(hv+.5,E(40)+.2,.13)
waltz(S(41)-.1,fp-.75,.14); growl(S(41)+.4,1.0,.22,66); strg((50,53,57,62),S(41)+.9,fp-.6,.18)
put(boom(),fp+.1,1.3); timp(fp+.1,1.2,41); cheer(fp+.05,3.2,.42); claps(fp+.05,E(41)+.4,.6); crowd(fp,E(41)+.4,.7)
for c,a,b in (((53,57,60,65,69),fp+.1,fp+1.3),((58,62,65,70),fp+1.3,fp+2.2),((53,60,65,69,72),fp+2.2,E(41)+.35)): strg(c,a,b,.24,0)
for i,n in enumerate((65,69,72,77,74,72,77)): horn(n,fp+.1+i*.42,.42,.2)
# S10 whispers, sharp magical disturbance, final ominous note
crowd(S(42)-.1,lk+.3,.45); waltz(S(42)-.1,lk,.16,1)
for i in range(7): clink(S(42)+.1+i*.25,.12,rng.uniform(-.7,.7))
strg((38,45,50,53),lk+.2,S(43)+.1,.2); whisper(lk+.5,S(43)+.2,.14); hbeat(lk+.6,S(43)+.1,1.0,.5)
put(filt(noise(.9),[2200,7000],'band')*np.exp(-tt(.9)*3),S(43)+.25,.4); zap(S(43)+.25,.4,1.2); put(boom(),S(43)+.25,1.7); strg((50,51,57,62,63),S(43)+.2,E(43)+.2,.24,0); hbeat(S(43)+.5,E(43),1.6,.42)
x=tt(1.5); put(filt(noise(1.5),[1800,7000],'band')*np.sin(np.pi*x/1.5)*(.7+.3*np.sin(2*np.pi*14*x)),bg-.1,.22)
whisper(S(44)-.1,E(44)+.2,.24,.4); strg((38,44,50,51),S(44),dm,.16); put(boom(),dm,1.6); zap(dm,.34,1.4); cry(dm+.4,.13); cry(dm+1.1,.1); strg((38,45,51,57),dm,E(44)+.1,.2,0)
flames(S(45)-.1,S(46),.12); strg((53,57,60,65),S(45)-.1,S(45)+1.1,.18,0); strg((58,62,65,69),S(45)+1.1,E(45)+.2,.18,0); waltz(S(45),E(45),.14,1,.29,0); flute(81,S(45)+.2,.8,.16); flute(77,S(45)+1.1,.9,.15)
thunder(S(46)+.7,.8); whisper(S(46)+.6,ds,.13); strg((38,44,50,53),S(46),ds,.18); hbeat(S(46)+.4,ds,.9,.75)
for q in (ds+.6,ds+1.15): put(boom(1.4,58),q,1.5); thud(q,1.2,72,.5); chains(q,q+.4,.3)
strg((38,45,50,51,57,63),ds,cb,.27); hbeat(ds,cb,1.4,.42); growl(wt,cb-wt,.7,44); put(boom(),wt+.25,1.2); rumble(ds+1.2,cb,.8)
fn=np.zeros((N,2)); keep=mus; mus=fn
for n,g in ((26,.5),(38,.45),(50,.3),(51,.16),(57,.18)): x=tt(1.9); s=2*((P(n)*x)%1)-1; pm(filt(s,900)*np.exp(-x*1.5)*np.minimum(1,x/.01),fin,g,rng.uniform(-.3,.3))
pm(bell(74,1.9),fin,.35); pm(bell(75,1.9),fin+.25,.22); pm(boom(1.9,40),fin,.9); fn=mus; mus=keep
for tm,d,g in [(wz+.55,.7,.6),(so,1.3,.6),(ly,.8,.6),(ex,1.3,.7),(cs+.1,.7,.5),(xc,.4,.4),(wi,.6,.35),(bi,.8,.7),(S(27)+.1,.7,.5),(nn+.4,.6,.5),(fp+.1,.7,.6),(S(43)+.25,.9,.7),(dm,.9,.6),(cb,2.0,.7)]: put(riser(d),tm-d,g)
evs=json.load(open('ev.json')); last={}
for e in evs:
    k=e['type']
    if k=='whoosh' and e['t']<cb-.1: put(whoosh(),e['t']-.12,.4,rng.uniform(-.5,.5))
    elif k=='hit' and e['t']<cb and e['t']-last.get(k,-9)>.12: z=tt(.22); put(np.sin(2*np.pi*(90+160*np.exp(-z*60))*z)*np.exp(-z*22)+filt(noise(.22),2500)*np.exp(-z*60)*.5,e['t'],.4)
    elif k=='pop': z=tt(.12); put(np.sin(2*np.pi*(300+500*z/.12)*z)*np.exp(-z*32),e['t'],.25)
    last[k]=e['t']
ir=noise(1.3)*np.exp(-tt(1.3)*5.0); ir/=np.sqrt((ir**2).sum()); from scipy.signal import fftconvolve
for c in (0,1): fx[:,c]+=.26*fftconvolve(fx[:,c],np.roll(ir,c*37))[:N]; mus[:,c]+=.24*fftconvolve(mus[:,c],np.roll(ir,c*53))[:N]
def hush(a,b,k=8,m=24):
    i,j=int(a*SR),int(b*SR); g=np.arange(j-i)/SR; mus[i:j]*=np.exp(-g*m)[:,None]; fx[i:j]*=np.exp(-g*k)[:,None]
hush(ly+.75,S(4)-.15,8); hush(E(27)+.3,S(28)+.15,12); hush(fp-.6,fp+.02,14,30); hush(cb,DUR,40,60)
fo=np.clip((DUR-t)/.15,0,1)[:,None]
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-5.5/20)*(1-duck*.55))[:,None]; fx*=(vr/rms(fx)*10**(-8/20)*(1-duck*.55))[:,None]
i0=int(fin*SR); mus+=fn*(vr*1.1/rms(fn[i0:i0+SR]))
mus*=fo; fx*=fo
# keep the bed well below the narrator whenever they are speaking
from scipy.ndimage import maximum_filter1d, uniform_filter1d
b2=(mus+fx).mean(1); en=np.sqrt(uniform_filter1d(b2**2,int(.12*SR))+1e-12); cap=vr*10**((-.5-6.5*np.clip(duck*1.4,0,1))/20)
gn=np.minimum(1,cap/en); gn=uniform_filter1d(-maximum_filter1d(-gn,int(.08*SR)),int(.08*SR))[:,None]; mus*=gn; fx*=gn
mix=voice[:,None]+mus+fx; mix=np.tanh(mix/np.abs(voice).max()*.8)/.8
mix/=np.abs(mix).max()/.95; sf_.write('mix_pre.wav',mix.astype(np.float32),SR)
bed=(mus+fx).mean(1); print('bed under voice dB',round(20*np.log10(rms(bed[sp])/vr),1),'gaps',round(20*np.log10(rms(bed[~sp])/vr),1),'n',N)
# loudest bed moments under the narration
w=SR//2; r=[(round(20*np.log10(rms(bed[i:i+w])/vr),1),i/SR) for i in range(0,N-w,w) if sp[i:i+w].mean()>.8]; print(sorted(r,reverse=True)[:8])
