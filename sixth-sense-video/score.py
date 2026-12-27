# eerie piano + strings score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=117.79; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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

gh=at(0,"weren't"); yb=at(2,'a young boy'); op=at(2,'and one'); ce=at(3,'changes'); sp=E(3)+.25; su=at(4,'who survives'); sg=at(4,'a shooting'); fp=at(4,'by a former'); lb=at(5,'a lonely'); tv=at(5,'terrified'); vi=at(5,'visions'); wk=at(7,'walking'); ps=at(8,'a psychological'); hh=at(9,'he hears'); mv=at(9,'mysterious'); fr=at(9,'that forces')
ub=at(10,'spirits'); tl=at(11,'to listen'); ev1=at(12,'evidence'); po=at(12,'poisoned'); alw=at(12,'allowing'); cf=at(13,'confident'); ms=at(13,'Malcolm struggles'); mg=at(14,'and their'); fl=at(14,'falling'); rv=S(15); di=at(16,'died'); rl=at(16,'at the beginning'); al=at(17,'Cole can'); wy=at(18,'why his'); rz=at(19,'and realizes')
pl=at(20,'in plain'); an=at(21,'with anyone'); wi=at(21,'and we interpret'); mt=at(21,'marital'); gf=at(22,'Malcolm finds'); hc=at(23,'hidden clues'); fw=at(23,'follow'); ra=at(23,'R&A')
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

def piano(n,tm,g=.2,d=2.4,p=0):
    x=tt(d); f=P(n); s=sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*x)*a*np.exp(-x*(1.5+k*.9)) for k,a in ((1,1),(2,.5),(3,.28),(4,.16),(5,.08),(6,.05))); pm((s+filt(noise(d),900)*np.exp(-x*60)*.3)*np.minimum(1,x/.004)*np.minimum(1,(d-x)/.2),tm,g,p)
# original theme: a small falling question that only resolves at the end
MEL=[69,72,71,64,0,69,74,72,68,0,65,69,76,74,71,0]; MJ=[72,76,74,67,0,72,77,76,72,0,69,74,79,77,76,0]
CH=[(45,52,60),(41,48,57),(38,45,53),(40,47,56)]; CJ=[(48,55,64),(43,50,59),(45,52,60),(41,48,57)]
def theme(a,b,g=.2,st=.34,mj=0,low=1):
    tm=a; i=0
    while tm<b-.1:
        n=(MJ if mj else MEL)[i%16]
        if n: piano(n,tm,g,2.2,.25*np.sin(i)); pm(bell(n+12,1.6),tm,g*.16,-.4)
        if low and i%4==0:
            c=(CJ if mj else CH)[(i//4)%4]; piano(c[0],tm,g*.9,2.4,-.2); piano(c[1],tm+st,g*.45,1.8,.1); piano(c[2],tm+2*st,g*.45,1.8,.2); strg(c,tm,min(b,tm+st*4.1),g*.4,0)
        tm+=st; i+=1
def tapeh(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[2500,8000],'band')*.35*np.minimum(1,x/.1)*np.minimum(1,(d-x)/.1)+np.sin(2*np.pi*60*x)*.25,a,g)
def ghosty(tm,g,d=2.0,n=69): x=tt(d); f=P(n)*(1+.012*np.sin(2*np.pi*4.3*x)-.03*x/d); q=2*np.pi*np.cumsum(f)/SR; put((np.sin(q)+.4*np.sin(2.01*q)+filt(noise(d),[700,2200],'band')*.35)*np.sin(np.pi*x/d)**1.5,tm,g,rng.uniform(-.5,.5))
dark=env([(0,.8),(S(2),.7),(yb,.8),(op,.3),(S(3),.8),(sp,1.2),(sp+1.3,.2),(S(4),.1),(su,.9),(E(4),.8),(S(5),.2),(tv,.9),(S(6),.4),(S(7),1.1),(E(7),.8),(S(8),.2),(S(9),.6),(mv,1.3),(E(9),1),(S(10),.1),(S(11),.4),(tl,.1),(S(12),.5),(po,1.1),(alw,.1),(S(13),0),(ms,.6),(E(14),.7),(rv,1.1),(S(16),.9),(di,1.4),(E(16),1),(S(17),1.2),(S(18),.7),(E(19),.6),(S(20),.6),(wi,.3),(S(22),0),(DUR,0)])
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.55*(1+.2*np.sin(2*np.pi*.11*t)))
mus+=tones([D*8*1.0595,D*8,D*12.1],env([(0,.15),(S(1),.15),(yb,.3),(op,0),(S(3),.2),(sp,.5),(S(4),0),(sg,.5),(S(5),0),(vi,.5),(S(6),.1),(S(7),.6),(E(7),.3),(S(8),0),(mv,.7),(E(9),.3),(S(10),0),(po,.5),(alw,0),(rv,.2),(di,.6),(S(17),.5),(S(18),.1),(S(20),0),(DUR,0)])*(.5+.5*np.sin(2*np.pi*.23*t))*.25)
# hook
breath(.3,S(1),.2); theme(.2,S(2)-.1,.17,.42); 
for q,n in ((.7,69),(1.6,72),(gh,76),(S(1),74),(S(1)+.8,69)): ghosty(q,.09,2.0,n)
whisper(S(1),E(1),.1); put(boom(),S(2)-.05,1.3); strg((45,52,57,60),S(2)-.05,yb,.2,0); piano(45,S(2)-.05,.4,3.2); piano(33,S(2)-.05,.4,3.2); pm(bell(88,3),S(2)+.35,.12)
breath(yb,op,.3); strg((45,51,57,64),yb,op,.16); whisper(yb,op,.09); theme(op,S(3)-.1,.17,.3)
for i in range(6): x=tt(.12); put(filt(noise(.12),[2500,6000],'band')*np.sin(np.pi*x/.12),op+.3+i*.24,.12,.2)
x=tt(1.7); put(filt(np.sign(np.sin(2*np.pi*(58+22*x)*x))*(.5+.5*np.sin(2*np.pi*13*x)),[200,1100],'band')*np.sin(np.pi*x/1.7),S(3)+.3,.22,.3); strg((45,52,56,60),S(3),ce,.17); put(boom(),ce,1.0)
for i in range(16): z=tt(.03); put(filt(noise(.03),1500,'high')*np.exp(-z*120),ce+i*.07,.35,(-1)**i*.4)
strg((40,47,52,56,62),ce,sp,.2); put(boom(),sp+.1,1.7)
for i in range(3): x=tt(.22); put(filt(np.sign(np.sin(2*np.pi*(520 if i%2 else 660)*x)),1700)*np.minimum(1,x/.01)*np.minimum(1,(.22-x)/.04),sp+.12+i*.36,.22)
# story
theme(S(4)-.1,su,.18,.3,1); claps(S(4)+.2,su,.12); spark(S(4)+.5,.06,8)
strg((45,51,57,63),su,sg,.24); hbeat(su-.1,sg,1.1,.42); put(boom(),sg,2.0); put(filt(noise(.9),900)*np.exp(-tt(.9)*7),sg,.9); piano(33,sg,.5,3); strg((45,52,57),sg+.3,S(5)-.1,.12,0)
for q in (fp,fp+.2): put(whoosh(.3),q,.5); 
thud(fp+.35,.5,120,.15); piano(57,fp+.1,.22); piano(56,fp+.7,.2)
theme(S(5)-.1,tv,.18,.33); steps(S(5),lb,.35,.3); birds(S(5)+.2,.04); 
for i in range(4): clink(lb+.4+i*.35,.07)
strg((45,51,57,62),tv,S(6)-.1,.2); breath(tv,S(6),.3); put(boom(),vi,1.2); ghosty(vi,.14,1.6,68); hbeat(vi,S(6),1.0,.5)
for i in range(6): x=tt(.08); put(np.sin(2*np.pi*880*x)*np.minimum(1,x/.01)*np.minimum(1,(.08-x)/.02),S(6)+i*.68,.07,.4)
theme(S(6),S(7)-.2,.15,.42,0,0); whisper(S(6)+.8,S(7),.08)
put(boom(),S(7)+.4,1.5); strg((45,51,57,58,64),S(7),wk,.22,0); hbeat(S(7),wk,1.2,.5); breath(S(7),wk,.3); piano(33,S(7),.4,3); steps(wk,E(7)+.3,.4,.36); crowd(wk,E(7)+.3,.14)
for i,n in enumerate((69,68,64)): ghosty(wk+i*.45,.1,1.5,n)
theme(S(8)-.1,S(9)-.1,.17,.31); 
for i in range(3): x=tt(.2); put(filt(noise(.2),[1500,5000],'band')*np.sin(np.pi*x/.2),S(8)+.5+i*.6,.13)
for i in range(3): put(whoosh(.2),ps+.15+i*.28,.4); thud(ps+.2+i*.28,.3,170,.1)
clink(S(9)-.05,.3); thud(S(9)-.05,.7,130,.12); tapeh(S(9),E(9),.35); strg((45,52,57),S(9),hh,.1); theme(S(9)+.3,hh,.11,.42,0,0)
whisper(hh,E(9),.32,.4); strg((44,45,51,57,63),hh,mv+.1,.22); put(boom(),mv,1.6); put(static(1.0),mv-.05,.28); ghosty(mv,.2,2.2,57); hbeat(mv,E(9),1.4,.42); put(boom(),fr+.1,1.0); strg((45,51,57,64),fr,E(9)+.25,.2,0)
# ghosts: warmer
theme(S(10)-.1,ub,.19,.32,1); strg((48,55,60,64),ub-.1,E(10)+.3,.17,0); 
for i,n in enumerate((72,76,79,84,79)): flute(n,ub+i*.42,.6,.1)
strg((45,52,57),S(11),tl,.14); breath(S(11),tl,.18); theme(tl-.1,S(12)-.1,.2,.3,1); spark(tl+.2,.1,14)
theme(S(12)-.1,ev1,.17,.3); ghosty(S(12)+.3,.1,1.8,76); thud(ev1,.5,150,.15); spark(ev1,.14,14); strg((45,52,57,62),ev1,po,.18)
put(boom(),po,1.6); put(static(.4),po-.08,.25); strg((45,51,57,63),po,alw-.05,.24,0); bubbles(po+.1,alw,.14); piano(33,po,.4,2.6)
strg((41,48,57,60,64),alw-.05,alw+1.3,.2,0); strg((43,50,59,62,67),alw+1.3,S(13)-.1,.2,0); theme(alw,S(13)-.2,.18,.3,1,0); spark(alw+.9,.13,20)
for i,(n,d) in enumerate(((60,.3),(64,.3),(67,.3),(72,.7),(71,.3),(67,.3),(72,.9))): horn(n,S(13)+.05+i*.32,d,.2)
for i in range(3): timp(S(13)+i*.6,.7,(36,43,36)[i])
crowd(S(13),ms,.35); claps(cf,ms,.35); cheer(cf-.1,1.3,.22); x=tt(.8); put(sum(np.sin(2*np.pi*f*x) for f in (2100,3170,4230))/3*np.exp(-x*5),cf-.3,.3)
d=S(14)-ms; x=tt(d); put(filt(noise(d),[1200,6500],'band')*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.3),ms,.18); thunder(ms+.3,.5); steps(ms,S(14)-.1,.35,.46); violin(69,ms,1.0,.18); violin(68,ms+.9,.8,.17)
theme(S(14)-.1,mg,.17,.36); crowd(S(14),mg,.13); clink(S(14)+.4,.12); clink(S(14)+1.3,.1); violin(64,mg,1.0,.18); violin(65,mg+.8,1.0,.17); put(boom(),fl,1.1); shatter(fl,.4); strg((45,51,57),fl,rv-.1,.17,0)
# twist
put(whoosh(.9),rv-.05,.4)
for i,q in enumerate((.8,1.15,1.38,1.52,1.62,1.7)):
    x=tt(.9); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in ((2637,5),(5320,8),(7910,12)))/2,rv+q-.05,.5*.75**i,.1)
strg((33,45,51,57),S(16)-.1,di,.24); hbeat(S(16),di,1.4,.5); put(boom(),di,2.2); piano(33,di,.6,3.4); piano(21,di,.5,3.4); strg((45,51,56,57,64),di,rl,.24,0); ghosty(di+.2,.18,2.2,81)
x=tt(1.1); put(filt(noise(1.1),[600,5000],'band')*(.5+.5*np.sign(np.sin(2*np.pi*(18+22*x)*x)))+.3*np.sin(2*np.pi*(400*x+700*x*x)),rl-.05,.25); put(boom(),rl+.55,1.3)
put(boom(),S(17)+.4,2.0); strg((45,52,57,60,64),S(17)-.05,al,.26,0); piano(45,S(17)+.4,.4,3); piano(69,S(17)+.4,.3,3)
for i,n in enumerate((69,72,76)): ghosty(S(17)+.4+i*.3,.13,1.9,n)
strg((41,48,57,60),al,S(18)-.1,.22,0); breath(al,S(18),.2); violin(72,al,1.2,.2)
theme(S(18)-.1,S(19)-.1,.21,.36); violin(69,S(18),1.4,.17); violin(72,S(18)+1.4,1.1,.17); violin(71,wy+.6,1.4,.17); breath(S(18),wy,.2); ghosty(wy+.8,.13,1.6,72)
hbeat(S(19),rz,1.3,.62); strg((45,51,57,62),S(19),rz,.2); violin(76,S(19)+.3,1.4,.18); put(boom(),rz,1.4); strg((41,48,57,60,65,69),rz,E(19)+.55,.26,0); put(whoosh(1.4),rz-.2,.7); piano(65,rz,.3,3); piano(72,rz+.4,.28,3); piano(77,rz+.8,.26,3)
# meaning
theme(S(20)-.1,S(21)-.1,.18,.28)
for i in range(4): put(whoosh(.18),S(20)-.1+i*.22,.4); thud(S(20)+i*.22,.4,140,.1)
pm(bell(81,2.6),pl+.1,.18); put(boom(),pl,.8)
theme(S(21)-.1,wi,.17,.32); steps(an,wi,.35,.38); crowd(wi,mt,.12); clink(wi+.4,.12); strg((45,52,57),wi,mt,.14); put(boom(),mt,1.0); violin(76,mt,1.2,.22); violin(74,mt+1.0,1.0,.2)
theme(S(22)-.1,gf,.21,.3,1); strg((41,48,57,60,64),gf-.1,gf+1.1,.22,0); strg((43,50,59,62,67),gf+1.1,gf+1.9,.24,0); strg((48,55,60,64,67,72),gf+1.9,S(23)-.1,.25,0); flute(79,gf,.9,.18); flute(83,gf+1.0,.8,.18); flute(84,gf+1.8,1.3,.19); spark(gf+.8,.16,26)
# outro: light pulse on the major theme
theme(S(23)-.1,DUR-1.0,.2,.27,1); k=S(23)
while k<E(25)+.3: drum(k,.7); x=tt(.06); put(filt(noise(.06),5000,'high')*np.exp(-x*70),k+.27,.16,.2); k+=.54
for i in range(8): put(whoosh(.14),S(23)-.1+i*.07,.22)
for i in range(3): x=tt(.12); put(np.sin(2*np.pi*(300+500*x/.12)*x)*np.exp(-x*32),hc+i*.3,.5)
spark(fw,.12,12); x=tt(.1); put(np.sin(2*np.pi*1200*x)*np.exp(-x*50)+filt(noise(.1),3000)*np.exp(-x*80),ra,.7); spark(ra+.05,.2,18); timp(ra,.7,36)
for i in range(4): x=tt(.12); put(np.sin(2*np.pi*(420+90*i+600*x/.12)*x)*np.exp(-x*30),S(25)+i*.24,.5,(-.4,.4,-.4,.4)[i])
strg((48,55,60,64,67),E(25)-.2,DUR-.1,.24,0); piano(36,E(25)+.1,.4,2.4); piano(84,E(25)+.1,.25,2.4)
for tm,d,g in [(S(2),.8,.4),(sp+.1,.7,.6),(sg,.9,.7),(vi,.6,.5),(S(7)+.4,.6,.6),(mv,1.0,.7),(po,.7,.6),(di,1.4,.7),(S(17)+.4,.6,.6),(rz,.9,.5)]: put(riser(d),tm-d,g)
cb=DUR; mus*=1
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
hush(rv+.95,S(16)-.1,8); hush(E(9)+.2,S(10)-.1,9)
fo=np.clip((DUR-t)/.15,0,1)[:,None]
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-5.5/20)*(1-duck*.55))[:,None]; fx*=(vr/rms(fx)*10**(-8/20)*(1-duck*.55))[:,None]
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
