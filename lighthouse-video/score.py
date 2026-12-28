# eerie piano + strings score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=179.6; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
    while k<b: z=tt(.16); put(np.sin(2*np.pi*(1100+1800*z)*z)*np.exp(-z*30),k,g,rng.uniform(-.7,.7)); k+=rng.uniform(.5,1.2)
# ---- The Lighthouse cues: foghorn, sea, storm, gulls, creaking wood
def foghorn(tm,g,d=2.4,f=58):
    x=tt(d); e=np.minimum(1,x/.12)*np.minimum(1,(d-x)/.5); q=np.cumsum(np.where(x<d*.72,f,f*.75)*(1-.02*np.exp(-x*6)))/SR
    s=2*(q%1)-1; s2=2*((q*1.007)%1)-1; put((np.tanh(filt(s+s2,520)*1.6)+.5*np.sin(2*np.pi*q)+.18*filt(noise(d),[80,400],'band'))*e,tm,g)
def cryG(tm,g,p=.3,n=3):
    for i in range(n): d=.34; x=tt(d); f=1500-650*(x/d)**.7+120*np.sin(2*np.pi*22*x); q=np.cumsum(f)/SR; put(filt((2*(q%1)-1)*.6+np.sin(2*np.pi*q),[800,4200],'band')*np.sin(np.pi*x/d)**.6,tm+i*.3,g*(1-.12*i),p)
def surf(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[120,2400],'band')*(.35+.65*np.sin(2*np.pi*.16*x+a)**2)*np.minimum(1,x/.6)*np.minimum(1,(d-x)/.6),a,g)
def creak(tm,g,d=.9): x=tt(d); f=130+70*np.sin(2*np.pi*1.3*x)+25*np.sin(2*np.pi*4*x); put(filt((2*((np.cumsum(f)/SR)%1)-1)*(rng.random(len(x))>.35),[300,1900],'band')*np.sin(np.pi*x/d),tm,g,rng.uniform(-.5,.5))
def gears(a,b,g):
    k=a; i=0
    while k<b: clink(k,g*(1 if i%4==0 else .4),.3); thud(k,g*.6,120,.1); k+=.24; i+=1
def hum(a,b,g,n=57): d=b-a; x=tt(d); f=P(n); put(sum(np.sin(2*np.pi*f*m*(1+.001*m*np.sin(2*np.pi*.4*x))*x)/m for m in (1,2,3,5))*(.7+.3*np.sin(2*np.pi*1.1*x))*np.minimum(1,x/.6)*np.minimum(1,(d-x)/.4),a,g)
kl=S(34)+.75; tr_=at(38,'to absolute'); fl_=at(39,'before falling'); ax=at(25,'but Wake'); kb=at(12,'and kills')
dark=env([(0,1.1),(S(1),1),(S(2),1.2),(S(3),.4),(S(4),.6),(S(5),.8),(S(6),.7),(S(7),1.2),(S(8),1),(S(9),1.1),(S(10),.5),(S(11),1),(S(12),1.1),(S(13),1.3),(S(14),.9),(S(15),.7),(S(17),1),(S(18),.8),(E(18),1.3),(S(19),1.3),(S(20),.6),(S(21),.5),(S(22),1.2),(S(23),.8),(S(24),1.1),(S(25),1.2),(S(27),1.2),(S(28),.8),(S(29),1.1),(S(30),1.4),(S(33),1.4),(kl+.6,1.3),(kl+1.3,.3),(S(35),.8),(S(36),.9),(S(37),.8),(S(38),.5),(tr_,1.5),(fl_+.9,1.4),(fl_+1.1,.05),(S(40),.4),(S(41),.6),(S(42),.8),(S(44),1.2),(S(45),.7),(S(46),1),(DUR-.5,.6),(DUR,0)])
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.55*(1+.2*np.sin(2*np.pi*.11*t)))
surf(0,S(28),.2); surf(S(32),S(33)+2,.12); surf(S(40),DUR,.24)
for a,b,g in ((0,S(1)-.2,.26),(S(2),S(3)-.1,.12),(S(13),S(15),.3),(S(15),S(20)-.1,.1),(S(25),S(28)-.1,.26),(at(32,'before'),S(34),.24),(S(44),S(45),.2)): rain_(a,b,g)
for a,b in ((0,S(1)),(S(13)-.2,S(15)),(S(25),S(28)),(S(41),S(42)),(S(44),DUR-.2)): wind(a,b,.34)
# 1
foghorn(.02,.85,2.8); thunder(1.3,.7); cryG(2.9,.07); lock(at(0,'but being'),.9); chains(at(0,'but being'),at(0,'its most'),.22); put(boom(),at(0,'but being')+.2,1.4); hum(at(0,'its most'),S(1)-.05,.16); strg((45,51,57,60),at(0,'but being'),S(1)-.1,.2)
steps(S(1),at(1,'upstairs'),.6,.36); creak(S(1)+.4,.3); hum(at(1,'upstairs'),S(2)-.2,.2); gears(at(1,'and worships'),S(2)-.2,.16); strg((33,45,52,57,63),at(1,'and worships'),S(2)-.1,.25); whisper(at(1,'and worships'),S(2)-.1,.25)
ghosty(S(2),.16,2.2,64); put(boom(),at(2,'after going'),1.8); laugh(at(2,'after going')+.1,.35,170,7,.15); strg((44,50,56,62),at(2,'after going'),E(2)+.4,.26)
# 2
foghorn(S(3)-.2,.45,2.0); theme(S(3),S(4)-.1,.17,.38); cryG(at(3,'Ephraim'),.08,-.4); cryG(at(3,'on a remote')+.2,.07,.5); water(at(3,'Ephraim'),at(3,'on a remote'),.3)
creak(S(4),.3); theme(S(4),S(5)-.1,.15,.42); wood(S(4)+.2,3,.3); piano(33,at(4,'an elderly'),.4,3); put(boom(),at(4,'an elderly'),1.0)
drum(S(5)+.3,1.2); drum(S(5)+.7,1.2); growl(S(5)+.2,.9,.4,95); strg((45,51,57,58),S(5),at(5,'while'),.18)
for i in range(6): creak(at(5,'forcing')+i*.36,.3,.32)
steps(at(5,'forcing'),at(5,'perform')+.2,.6,.3)
for i in range(5): put(filt(noise(.22),[1500,6000],'band')*np.sin(np.pi*tt(.22)/.22),at(5,'perform')+.3+i*.24,.45,.4)
hum(at(5,'while'),E(5)+.4,.16); clink(at(5,'while')+.3,.35); clink(at(5,'while')+.6,.3); put(boom(),at(5,'while')+.1,1.3)
# 3
put(whoosh(.6),S(6)+.2,.7); theme(S(6),S(7)-.2,.15,.44,0); ghosty(at(6,'of a mermaid'),.15,2.0,76); spark(at(6,'of a mermaid')+.2,.12,14)
put(boom(),S(7)+.6,1.8); hbeat(S(7),at(7,'involving'),1.4,.45); bubbles(at(7,'involving'),at(7,'floating')-.3,.35); rumble(at(7,'involving'),at(7,'and a myst'),.8); put(roar(1.3),at(7,'involving')+.2,.22); water(at(7,'floating')-.3,at(7,'and a myst'),.4); wood(at(7,'floating'),5,.5)
ghosty(at(7,'and a myst'),.26,2.2,81); ghosty(at(7,'and a myst')+.5,.2,1.9,76); strg((45,51,57,63),S(7),E(7)+.4,.22)
creak(S(8)+.2,.35); cello(45,S(8),2.0,.2); cello(46,S(8)+1.8,1.6,.2); hum(at(8,'who appears'),S(9)-.1,.24); gears(at(8,'who appears'),S(9),.16); strg((45,52,57,63),at(8,'who appears'),S(9)-.1,.22); steps(S(9)+.2,E(9),.6,.5); put(boom(),S(9)+.4,1.3); drip(S(9),E(9)+.4,.3); whisper(S(9),E(9)+.4,.22)
# 4
cryG(S(10)-.05,.3,.1,4); cryG(S(10)+1.6,.2,.5,3); flutter(at(10,'repeatedly'),S(11)-.2,.5); cryG(at(10,'repeatedly')+.1,.3,-.3,5)
put(boom(),S(11)+.6,1.6); thunder(S(11)+.3,.5); strg((44,50,56,57),S(11),at(11,'because'),.22); ghosty(at(11,'because'),.2,2.4,69); ghosty(at(11,'because')+1.0,.16,2.2,72); flutter(at(11,'because')+.6,E(11),.2)
hbeat(S(12),kb,1.6,.32); growl(S(12),1.4,.5,70); strg((45,51,57,63,69),S(12),kb+.4,.26); cryG(S(12)+.1,.3,.2,3); cryG(kb,.32,0,1); put(boom(),kb+.42,2.6); flutter(kb+.4,kb+1.2,.3)
wind(S(13)-.2,S(14),.8); creak(S(13)+.1,.5); creak(S(13)+.8,.5); thunder(at(13,'and a devast')+.3,1.4); foghorn(at(13,'and a devast'),.6,2.2); splashS(at(13,'and a devast')+.8,.8); strg((33,45,51,57,58),at(13,'and a devast'),S(14)-.1,.25)
# 5
thunder(S(14)+.6,.8); piano(57,S(14),.24,3); piano(56,S(14)+1.0,.22,3); foghorn(S(14)+.9,.35,1.6)
k=S(15)
while k<at(15,'and both'): x=tt(.3); put(np.sin(2*np.pi*(190+30*np.sin(2*np.pi*9*x))*x)*np.sign(np.sin(2*np.pi*190*x))*np.sin(np.pi*x/.3),k,.05,rng.uniform(-.8,.8)); k+=.25
clink(at(15,'and both')+.3,.6); clink(at(15,'and both')+1.0,.5); laugh(at(15,'and both')+.4,.4,120,7,.17); laugh(at(15,'and both')+.9,.35,165,6,.16)
theme(at(15,'and both'),S(17)-.1,.15,.34,1); thud(S(16)+.9,.8,120); flutter(S(17),E(17)+.3,.45); laugh(S(17)+.3,.45,95,8,.15); put(boom(),S(17)+.4,1.3)
clink(S(18)+.4,.4); strg((45,51,57),S(18),at(18,'alternating'),.18); theme(at(18,'alternating'),at(18,'affection'),.24,.22,1); steps(at(18,'alternating'),at(18,'affection'),.8,.26); laugh(at(18,'affection'),.5,110,7,.16); violin(68,at(18,'affection'),1.2,.2)
av=at(18,'and violent'); shatter(av+.35,.5); put(boom(),av+.3,2.0); growl(av,1.4,.7,90); growl(av+.2,1.3,.6,130); strg((44,50,56,62,68),av,S(19)-.1,.28,0)
for q in (.3,.7,1.1): thud(av+q,1.0,85)
swirl=S(19); whisper(S(19),E(19)+.4,.45,.3); ghosty(S(19),.22,2.4,63); hbeat(S(19),E(19)+.3,1.4,.4); strg((44,45,51,57,58),S(19),E(19)+.4,.24); laugh(S(19)+1.0,.25,220,8,.12)
# 6
clink(S(20)+.3,.35); cello(45,S(20),1.8,.22); cello(41,S(20)+1.7,1.8,.22); piano(64,S(20)+.2,.2,3); piano(63,S(20)+1.0,.18,3); hn=at(20,'his real'); scratch(hn+.15,2,.3); put(boom(),hn+.5,2.0); strg((45,51,57,63),hn,S(21)-.1,.22)
water(S(21),S(23)-.2,.4); wood(S(21)+.2,5,.5); caw(S(21)+.5,.15); growl(S(21)+.3,1.2,.45,115); theme(S(21),at(21,'during'),.14,.36); wood(at(21,'during'),9,.7); wood(at(21,'during')+1,8,.7); splashS(at(21,'during')+.6,.6)
splashS(S(22)+.2,1.2); splashS(S(22)+.9,.9); put(scream(1.1),S(22)+.4,.14,.3); wood(S(22)+.2,14,.9); strg((44,50,56,62),S(22),at(22,'during'),.27); put(scream(1.3),at(22,'during')-.3,.05,.5); bubbles(at(22,'during'),S(23)-.1,.45); rumble(at(22,'during'),S(23)-.1,.9); piano(45,at(22,'during')+.2,.35,3)
flutter(S(23),S(23)+.5,.25); put(boom(),S(23)+.7,1.2); strg((45,51,57),S(23),at(23,'hoping'),.18); steps(at(23,'hoping'),S(24)-.1,.6,.3); theme(at(23,'hoping'),S(24)-.1,.15,.36); ghosty(at(23,'hoping')+.4,.14,1.6,58)
water(S(24),E(24)+.4,.35); wood(S(24)+.1,5,.5); put(boom(),S(24)+.8,1.9); ghosty(S(24)+.6,.2,2.0,57); strg((33,45,51,57,63),S(24),E(24)+.4,.24)
# 7
breath(S(25),ax,.45,.6); steps(S(25),ax,.7,.2); creak(S(25)+.3,.6); strg((45,52,57,60),S(25),ax,.22)
put(whoosh(.35),ax+.3,1.4); wood(ax+.55,26,1.1); thud(ax+.6,1.8,80,.5); put(boom(),ax+.6,2.4); thunder(ax+.7,1.0); strg((44,50,56,62,68),ax,S(26)-.2,.26,0)
growl(S(26)+.2,1.1,.5,100); laugh(S(26)+.6,.35,95,6,.17); hd_=at(26,'Howard'); whisper(hd_,S(27)-.1,.4,.3); put(whoosh(.3),hd_+.2,1.0); wood(hd_+.4,8,.7); put(whoosh(.3),hd_+.8,1.0); wood(hd_+1.0,8,.7); strg((44,45,51,57,63),hd_,S(27)-.1,.23)
steps(S(27),at(27,'the severed'),.4,.45); cello(45,S(27),1.8,.22); put(boom(),at(27,'the severed')+.45,2.4); violin(80,at(27,'the severed')+.4,1.4,.2); violin(81,at(27,'the severed')+.4,1.4,.2); strg((44,50,56,62,68),at(27,'the severed'),S(28)-.2,.25)
for i in range(6): flutter(S(28)+i*.24,S(28)+i*.24+.2,.35)
scratch(S(28)+.4,3,.12); theme(S(28),at(28,'he discovers'),.14,.4); hbeat(at(28,'he discovers'),S(29),1.3,.45); strg((45,51,57,58),at(28,'he discovers'),S(29),.2); scratch(S(29),4,.2); thud(S(29)+.55,1.6,75,.5); put(boom(),S(29)+.55,1.8); piano(33,S(29)+.55,.5,3)
# 8
k=S(30)
while k<S(34)+.6: drum(k,.95); k+=.3
rr=at(30,'Howard'); growl(S(30),1.3,.7,75); breath(S(30),S(31),.5,.5); put(roar(1.0),S(30)+.2,.2); strg((44,50,56,62),S(30),rr,.25); thud(rr+.45,1.5,75); wood(rr+.45,12,.8); shatter(rr+.8,.3); put(boom(),rr+.45,1.8); crowd(rr,S(31),.2)
put(roar(1.7),S(31)+.2,.42); bubbles(S(31),at(31,'terrifying'),.3); rumble(S(31),S(32)-.1,1.0); fo_=at(31,'terrifying')
for i in range(4): put(boom(),fo_+i*.42,1.3); put(scream(.38),fo_+i*.42,.09,(-1)**i*.6)
strg((44,45,51,57,63),S(31),S(32)-.1,.26); steps(S(32),at(32,'before'),.6,.45); creak(S(32)+.4,.3); laugh(S(32)+.6,.3,140,6,.17); cello(38,S(32),1.8,.24)
bu=at(32,'before')
for i in range(4): put(filt(noise(.35),[250,2600],'band')*np.exp(-tt(.35)*9),bu+.2+i*.45,1.0,.3); thud(bu+.4+i*.45,.8,65)
thunder(bu+.5,.8); put(boom(),S(33)+.15,2.2); put(roar(1.2),S(33)+.15,.35); thunder(S(33)+.4,1.0); aa=at(33,'and attacks')+.22; put(whoosh(.35),aa+.35,1.5); clash(aa+.6,.4); wood(aa+.62,10,.9); strg((44,50,56,62,68),S(33),kl,.27)
put(whoosh(.35),kl-.35,1.5); put(boom(),kl,3.0); thud(kl+.02,1.8,60,.6)
kt=at(34,'and retrieves')
for q in (0,.12,.2,.34,.5,.62,.8,1.0): clink(kt+q,.5,rng.uniform(-.4,.4))
lock(at(34,'the forbidden'),1.0); creak(at(34,'the forbidden')+.25,.7,1.1); hum(at(34,'the forbidden')+.2,S(35),.3); strg((45,52,57,60),kt,S(35)-.1,.2)
# 9
steps(S(35),S(36)-.1,.8,.27); breath(S(35),S(36),.4,.6); hum(S(35),S(36),.2); strg((45,52,57,60,64),S(35),S(36)-.1,.24); gears(S(35),S(38),.18)
put(whoosh(1.2),S(36)+.8,1.0); hum(S(36),S(37),.32); spark(S(36)+1.0,.16,24); strg((41,48,57,60,65),S(36),S(37)-.05,.24)
hum(S(37),S(38),.36,64); strg((43,50,59,62,67),S(37),S(38)-.05,.25); flute(79,S(37)+.2,1.2,.16); strg((48,55,60,64,67,72),S(38)-.05,tr_,.3,0); spark(S(38),.18,26); flute(84,S(38)+.1,1.3,.18); timp(S(38),.8,36)
put(boom(),tr_+.05,2.8); put(scream(2.0),tr_+.1,.12); strg((44,45,51,57,63,69),tr_,S(39)-.05,.3,0); hbeat(tr_,S(39),1.5,.3); hum(tr_,fl_,.3,51)
x=tt(3.0); put(np.tanh(scream(3.0)*(1+2*x/3)*(.6+.4*np.sign(np.sin(2*np.pi*(17+20*x/3)*x)))),S(39),.3); put(riser(max(.5,fl_-S(39))),S(39),.6); strg((44,50,56,62,68,74),S(39),fl_,.3)
for i in range(7): thud(fl_+.05+i*.15,1.5-.1*i,75-3*i,.35); wood(fl_+i*.15,2,.6)
put(boom(),fl_+.9,3.0)
piano(69,S(40)+.1,.24,3.4); piano(68,S(40)+.9,.22,3.4); whisper(S(40)+.6,E(40)+.3,.25); hum(at(40,'exactly'),E(40)+.3,.16)
for i in range(3): put(boom(),at(40,'exactly')+.05+i*.24,.8)
# 10
cryG(S(41)+.2,.14,-.4); cryG(S(41)+1.3,.18,.4,4); cello(45,S(41),2.2,.24); cello(44,S(41)+2.0,2.0,.24)
for i in range(6): cryG(at(41,'while')+i*.38,.2,(-1)**i*.6,2)
flutter(at(41,'while'),E(41)+.2,.35); strg((45,51,57,63),at(41,'while'),S(42)-.1,.22)
for i in range(4): drum(S(42)+i*.42,1.1,56)
horn(45,S(42),.8,.24); horn(52,S(42)+.8,1.0,.24); flames(S(42),at(42,'and was'),.35); theme(at(42,'who stole'),at(42,'and was'),.18,.28); steps(at(42,'who stole'),at(42,'and was'),.6,.24); chains(at(42,'and was'),at(42,'an eagle'),.45); put(boom(),at(42,'and was')+.2,1.7); screech(at(42,'an eagle')+.1,.9,.16); screech(at(42,'an eagle')+1.2,.8,.12); flutter(at(42,'an eagle'),E(42),.4); strg((44,50,56,62),at(42,'and was'),E(42)+.2,.25)
hum(S(43)-.05,E(43)+.2,.32,60); spark(S(43),.14,16); strg((45,52,57,61),S(43)-.05,S(44)-.1,.22,0)
for i in range(4): thud(S(44)+.1+i*.18,.6,110,.15); cryG(S(44)+.2+i*.3,.18,(-1)**i*.6,2)
hv=at(44,'have become'); cryG(hv+.3,.36,0,5); put(boom(),hv+.5,2.2); thunder(hv+.4,1.0); strg((33,45,51,57,63),S(44),S(45)-.2,.27)
piano(69,S(45),.24,3); piano(64,S(45)+.6,.22,3); piano(60,S(45)+1.2,.2,3)
for i in range(3): thud(S(45)+.1+i*.24,1.0,85)
piano(57,S(46),.28,3.4); piano(45,S(46)+.5,.34,3.4); cryG(S(46)+.1,.14,.5,3); foghorn(E(46)+.06,1.15,1.9); lock(E(46)+.7,1.2)
for tm,d,g in [(at(1,'and worships'),.7,.5),(at(2,'after going'),.6,.6),(S(7)+.6,.6,.6),(kb+.42,.7,.6),(av+.3,.6,.6),(hn+.5,.5,.5),(ax+.6,.5,.6),(at(27,'the severed')+.45,.8,.6),(rr+.45,.6,.6),(kl,.7,.7),(tr_+.05,.6,.7),(hv+.5,.6,.6)]: put(riser(d),tm-d,g)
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
hush(fl_+.95,S(40)-.05,8); hush(kl+.9,at(34,'and retrieves')-.05,7); hush(E(46)+1.05,DUR-.01,5,14)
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
