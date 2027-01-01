# eerie piano + strings score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=193.0; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
# ---- helpers
def howl(tm,g,d=2.6,p=0,f0=330): x=tt(d); u=x/d; f=f0*(1+.75*np.sin(np.pi*np.minimum(1,u*1.25))**.7-.35*np.maximum(0,u-.7))*(1+.008*np.sin(2*np.pi*5.5*x)); q=2*np.pi*np.cumsum(f)/SR; put((np.sin(q)+.4*np.sin(2*q)+.16*np.sin(3*q)+.08*filt(noise(d),[500,2000],'band'))*np.sin(np.pi*u)**.6,tm,g,p)
def baa(tm,g,p=0,f=330): d=.6; x=tt(d); s=2*((np.cumsum(f*(1+.06*np.sign(np.sin(2*np.pi*11*x))))/SR)%1)-1; put(filt(s,[500,2300],'band')*(.6+.4*np.sin(2*np.pi*11*x))*np.sin(np.pi*x/d)**.6,tm,g,p)
def toll(tm,g): x=tt(3.6); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r)*a for f,r,a in ((196,.9,1),(392,1.4,.6),(466,1.8,.45),(588,2.4,.3),(784,3.2,.25))),tm,g,.3)
def clash(tm,g): x=tt(.9); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in ((1320,6),(2170,8),(3480,11),(5210,15)))*.5+filt(noise(.9),3000,'high')*np.exp(-x*25),tm,g,rng.uniform(-.3,.3))
def rain_(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[1200,6500],'band')*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.3),a,g)
def wind(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[180,800],'band')*(.55+.45*np.sin(2*np.pi*.35*x+a))*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.5),a,g)
def drip(a,b,g):
    k=a

# ---- Widow's Bay cues
def adventure(a,b,g,st=.42,up=0):
    ns=[62,66,69,74,73,69,71,66,67,71,74,79,78,74,76,73]; k=a; i=0
    while k<b-.1: flute(ns[i%16]+up,k,min(st*1.4,b-k),g); k+=st; i+=1
def march(a,b,g,st=.5):
    k=a; i=0
    while k<b: drum(k,g*(1 if i%2==0 else .55),58); k+=st; i+=1
def A_(i,w,d=0.1): return at(i,w)-d
def bells(tm,g=1.0): toll(tm,g)
def shiphorn(tm,g,d=1.6): horn(34,tm,d,g); horn(41,tm,d,g*.7)
def gasp(tm,g): x=tt(.55); u=x/.55; put(filt(noise(.55),[600,3200],'band')*u**1.6*np.minimum(1,(1-u)*12),tm,g)
def muffled(tm,g,d=1.1): put(filt(scream(d),520),tm,g)
def waves_(a,b,g):
    water(a,b,g); k=a
    while k<b-1.2: x=tt(1.6); put(filt(noise(1.6),[120,1800],'band')*np.sin(np.pi*x/1.6)**3,k,g*1.3,rng.uniform(-.5,.5)); k+=2.4

def sirenS(a,b,g): siren(a,b,g)
def beat_(a,b,g,bpm=124):
    st=60/bpm; k=a; i=0
    while k<b-.1:
        x=tt(.25); put(np.sin(2*np.pi*(48*x+60*(1-np.exp(-x*30))/30))*np.exp(-x*12),k,g)
        put(filt(noise(.08),6000,'high')*np.exp(-tt(.08)*60),k+st/2,g*.35,.3)
        if i%2: put(filt(noise(.14),[800,2600],'band')*np.exp(-tt(.14)*30),k,g*.5,-.2)
        k+=st; i+=1
def pulse(a,b,g,n=33,st=.24):
    k=a; i=0
    while k<b-.05:
        d=st*.9; x=tt(d); f=P(n+(0,0,1,0,0,0,3,1)[i%8]); q=(np.cumsum(np.full(len(x),f))/SR)%1
        pm(filt(2*q-1,520)*np.minimum(1,x/.01)*np.exp(-x*9),k,g); k+=st; i+=1
dark=env([(0,.9),(S(2),.4),(S(3),.7),(S(5),1.3),(S(8),.5),(S(9),.4),(S(10),1.1),(S(13),1.2),(S(14),.8),(S(16),1.3),(S(21),1),(S(23),1.3),(S(26),.8),(S(27),.9),(S(29),.5),(S(30),1.3),(S(32),.8),(S(35),.5),(S(39),.9),(S(42),1.2),(S(43),.6),(E(43)+.6,.8),(DUR,0)])
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.5*(1+.2*np.sin(2*np.pi*.11*t)))
# 1 hook: club beat, heartbeat, sirens
beat_(0,at(0,'picking'),.55); spark(at(0,'mysterious'),.14,16); engine(at(0,'picking'),at(0,'and accidentally'),.07); put(boom(),at(0,'zombie'),2.0); sirenS(at(0,'zombie'),S(1),.07); growl(at(0,'zombie'),1.4,.4,60)
pulse(S(1),at(1,'where a night'),.22); engine(S(1),at(1,'a French'),.08); steps(at(1,'filmed'),at(1,'where'),.9,.22); beat_(at(1,'where a night'),at(1,'becomes'),.6)
put(boom(),at(1,'nightmare'),2.6); put(scream(1.1),at(1,'nightmare'),.06); hbeat(at(1,'becomes'),S(2),.6,.45)
# 2 the woman
piano(62,S(2),.16,2); piano(65,S(2)+1.1,.14,2); pulse(S(2),S(3),.14,38,.5); spark(at(2,'unfamiliar'),.16,20); ghosty(at(2,'unfamiliar'),.12,1.6,75)
beat_(at(2,'heading'),S(3),.22); engine(S(3),at(3,'encounters')+.4,.14); wind(S(3),at(3,'terrified'),.25); crickets(S(3),at(3,'encounters'),.04)
screech(at(3,'encounters')+.25,.8,.16); put(boom(),at(3,'encounters')+.4,2.4); whisper(at(3,'covered'),S(4),.4,.3); hbeat(at(3,'covered'),S(4),.8,.4)
put(static(.7),S(4),.14); chug(S(4),at(4,'revealing'),.07,.3); cello(38,S(4),3.0,.22); strg((45,51,57,58),at(4,'revealing'),S(5),.2); hiss(at(4,'revealing'),at(4,'revealing')+1.4,.08); ghosty(at(4,'virus'),.16,1.8,63)
put(boom(),at(5,'violently'),2.6); put(filt(scream(1.0),900),at(5,'violently')+.1,.12); put(static(1.1),at(5,'violently'),.22); put(boom(),at(5,'exposing')+.1,1.8); hbeat(at(5,'exposing'),S(6),.55,.5)
ghosty(S(6),.18,2.6,69); ghosty(at(6,'drug-induced'),.14,2.4,70); whisper(S(6),S(7),.6,.25); hbeat(S(6),S(7),.65,.4); put(boom(),S(7)+.5,2.4)
# 3 infection
water(S(8),at(8,'and discovers'),.25); drip(S(8),at(8,'and discovers'),.4); cello(41,S(8),3.0,.2); put(boom(),at(8,'disappeared'),1.6); crickets(at(8,'and discovers'),S(9),.05)
beat_(S(9),at(9,'condition'),.5); put(filt(noise(1.0),300)*np.linspace(0,1,SR),at(9,'condition')-.6,.5)
bones(S(10),9,.25,.16); growl(S(10),1.4,.4,75); hbeat(S(10),S(11),.5,.5)
x=tt(1.8); put(np.sin(2*np.pi*3100*x)*np.minimum(1,x/.5)*np.minimum(1,(1.8-x)/.4),at(10,'senses'),.035)
beat_(at(10,'his senses'),at(10,'and his behavior'),.28); growl(at(10,'aggressive'),1.2,.55,80); put(boom(),at(10,'aggressive'),1.6)
piano(69,S(11),.18,2); piano(73,S(11)+.5,.15,2); piano(76,S(11)+1.0,.14,2); put(boom(),at(11,'bites')+.05,2.8); growl(at(11,'bites'),.9,.5,110); put(scream(.7),at(11,'bites')+.15,.07); hbeat(at(11,'unknowingly'),S(12),.7,.45); hiss(at(11,'spreading'),at(11,'spreading')+1,.1)
march(S(12),S(14)-.6,1.0,.46); pulse(S(12),at(13,'shot'),.22,33,.22); sirenS(S(12),at(13,'shot'),.04)
sh=at(13,'shot'); put(gun(),sh,.4); put(gun(),sh+.09,.3,.3); put(boom(),sh+.15,1.6)
# 4 Anais
piano(62,S(14),.2,2.4); piano(61,S(14)+1.2,.18,2.4); hbeat(S(14),S(16),.75,.4); strg((45,51,57,58),S(15),S(16),.18); water(S(15),S(16),.08)
bones(S(16),12,.22,.13); growl(S(16),1.6,.4,90); laugh(at(16,'she laughs'),.16,310,9,.2); laugh(at(16,'she laughs')+.9,.09,340,6,.17); wood(at(16,'impossible'),14,.9); put(boom(),at(16,'impossible'),2.0)
sq=at(17,'shot'); [put(gun(),sq+i*.22,.28,.4) for i in range(3)]; growl(at(17,'continues'),1.3,.4,85); steps(S(17),S(18),.55,.3)
for k in (0,.6): put(np.sin(2*np.pi*440*tt(.35))*np.minimum(1,tt(.35)/.02),S(18)+k,.08)
strg((45,52,57,60),S(18),at(18,'take'),.18); engine(at(18,'take'),S(19),.13); pulse(at(18,'take'),S(19),.2)
engine(S(19),at(19,'exposes'),.12); screech(at(19,'exposes'),.9,.14); put(boom(),at(19,'exposes')+.1,2.2); put(scream(.6),at(19,'exposes'),.05); hbeat(S(20),S(21),.6,.45); steps(at(20,'abandons'),S(21),.9,.28); engine(at(20,'abandons'),S(21),.05)
# 5 building
cello(38,S(21),3.4,.24); wind(S(21),S(22),.2); steps(S(21),S(21)+1.3,.6,.28); piano(65,at(21,'protect'),.2,2.4); piano(69,at(21,'protect')+.5,.18,2.4)
steps(S(22),S(23),.9,.5); growl(at(22,'follows'),1.4,.4,70); hbeat(S(22),S(23),.65,.45)
crowd(S(23),at(23,'and armed'),.22); put(scream(.9),S(23)+.2,.07); put(scream(.8),S(23)+1.1,.05); sirenS(S(23),S(25),.08); march(at(23,'and armed'),S(24),1.2,.35)
[put(gun(),at(23,'contain')+i*.18,.16,rng.uniform(-.5,.5)) for i in range(4)]
put(boom(),at(24,'attacked'),2.4); wood(at(24,'attacked'),18,.8); put(filt(scream(1.0),600),at(24,'attacked')+.1,.14); growl(at(24,'attacked'),1.5,.5,75)
timp(at(25,'Noa'),1.2); horn(45,at(25,'Noa'),1.2,.2); nk=at(25,'kills'); put(gun(),nk,.45); put(boom(),nk+.1,2.0)
piano(57,S(26),.22,3); piano(56,S(26)+1.3,.2,3); hbeat(S(26),at(26,'takes')-.3,.95,.45); cello(45,at(26,'takes')+.9,3.2,.22); ghosty(at(26,'before'),.12,2.2,64)
# 6 ending
rumble(S(27),S(29)-.4,.5); wind(S(27),S(29),.3); flames(S(27),S(29)-.4,.18); sirenS(S(27),S(29)-.4,.07); strg((45,52,57,60,64),S(27),S(29)-.4,.2)
for w_,g in (('explosions',2.6),('spreading',2.2)): put(boom(),at(28,w_),g)
[put(gun(),at(28,'gunfire')+i*.13,.2,rng.uniform(-.7,.7)) for i in range(5)]
hbeat(S(29),S(30),.9,.5); laugh(at(30,'laughing')-.1,.17,290,10,.21); laugh(at(30,'Romain'),.08,150,7,.2); laugh(at(30,'Anaïs'),.08,320,7,.2); ghosty(at(30,'laughing'),.16,3.0,62); put(boom(),at(30,'laughing'),2.0)
put(boom(),at(31,'infected'),2.6); growl(at(31,'infected'),1.4,.5,60); beat_(S(32),S(33),.18); put(boom(),at(32,'distraction'),1.4)
put(static(.6),S(33),.1); chug(S(33),at(33,'point toward'),.05,.3); pulse(S(33),S(35),.16,38,.48); put(boom(),at(33,'virus'),2.0); ghosty(S(34),.14,2.6,63); whisper(S(34),S(35),.6,.2)
# 7 meaning
adventure(S(35),S(36)-.1,.08,.5); pulse(S(35),S(39),.18,38,.3); strg((50,57,62,65),S(35),S(38),.16)
for w_ in ('Romain','then','finally'): timp(at(36,w_),.9)
beat_(S(37),S(38),.35,140); [put(boom(),at(38,w_),1.6) for w_ in ('no heroic','no confirmed','no guaranteed')]
# 8 close
strg((45,52,57,60),S(39),S(40)-.3,.2); sirenS(S(39),S(40)-.3,.05); flames(S(39),S(40)-.3,.14)
put(boom(),S(40),2.6); hbeat(S(40),S(43),.8,.42); beat_(S(41),at(41,'nobody'),.35); growl(at(41,'already'),1.3,.45,80); growl(S(42),1.6,.5,60); whisper(S(42),S(43),.4,.3)
put(boom(),S(43),2.0); strg((50,57,62,66),S(43),DUR-.2,.2,0); sirenS(S(43),DUR,.05)
# chapter cards and the extra cutaways
for i_ in (2,8,14,21,27,35,39): put(whoosh(.7),S(i_)-.14,.75); put(boom(1.4),S(i_)+.08,.9)
water(A_(8,'cleans',.05),at(8,'and discovers'),.35)
ra=A_(12,'organization',.05)
for k_ in range(4): x=tt(.12); put(np.sin(2*np.pi*1250*x)*np.exp(-x*30),ra+k_*.38,.16)
put(whoosh(1.0),S(14)+.15,.9); spark(A_(14,'to Ana',.25),.14,14)
for i_ in range(4): clink(A_(33,'subsequent',.05)+i_*.24,.3)
put(riser(1.2),A_(28,'throughout',.05),.3)
x=tt(.08); clap_=filt(noise(.08),[900,4200],'band')*np.exp(-x*55); put(clap_,S(37)+.62,1.1)
for k_ in range(8): clink(A_(41,"it's already",.05)+k_*.22,.18)
for tm,d in [(at(0,'zombie'),.7),(at(3,'encounters')+.4,.6),(at(5,'violently'),.7),(at(11,'bites'),.8),(at(16,'impossible'),.6),(at(25,'kills'),.6),(at(30,'laughing'),.8),(S(40),.6)]: put(riser(d),tm-d,.6)
cb=DUR; mus*=1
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
hush(at(26,'takes')-.25,at(26,'takes')+.9,3,10); hush(S(29)-.4,S(29)-.03,6); hush(S(40)-.3,S(40)-.03,5)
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

