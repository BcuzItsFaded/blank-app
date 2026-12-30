# eerie piano + strings score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=133.0; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
dark=env([(0,.9),(S(1),.5),(S(2),.25),(S(4),.3),(S(5),.9),(S(6),1),(S(8),.6),(S(9),1.1),(S(10),.7),(S(11),1.2),(S(13),1.3),(S(14),.8),(S(17),1.1),(S(18),.5),(S(19),1),(S(21),.5),(S(22),.9),(S(25),1.3),(S(26),1.1),(S(27),.3),(S(28),.2),(S(29),.9),(S(30),1.3),(S(32),1.3),(E(32)+.4,.9),(DUR,0)])
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.5*(1+.2*np.sin(2*np.pi*.11*t)))
# 1 island: waves, whispers, church bell
waves_(0,S(2),.3); whisper(.3,S(0)+4,.3,.6); wind(0,S(2),.2)
ghosty(at(0,'terrifying'),.14,1.8,63); growl(at(0,'terrifying')+.3,1.2,.3,70); put(boom(),at(0,'terrifying')+.5,1.6)
for w,g in (('every',.6),('bell',.75),('die',.6)): bells(at(0,w),g)
put(boom(),at(0,'die'),2.2); hbeat(at(0,'someone'),S(1),.7,.4)
bells(S(1)+.05,.5); strg((45,52,57,60),S(1),S(2),.2)
# 2 mayor
waves_(S(2),S(4),.2); birds(S(2)+.3,.08); adventure(S(2),S(4)-.2,.1,.5); shiphorn(S(2)+.2,.16)
strg((50,57,62,66),S(3),S(4),.16); spark(at(3,'tourist'),.14,14)
crowd(S(4),S(4)+1.8,.1); shiphorn(at(4,'attracts'),.26); crowd(at(4,'attracts'),S(5),.14); cheer(at(4,'attracts')+.2,1.2,.08)
shiphorn(S(5)+.1,.24,2.2); whisper(S(5),S(6),.5,.3); wind(S(5),S(6),.45); thunder(at(5,'wrong'),.9); strg((44,50,56,57),S(5),S(6),.24)
# 3 legends: distorted laughter, static
rain_(S(6),S(7),.2); waves_(S(6),A_(6,'before'),.25); thunder(S(6)+.1,.7); ghosty(at(6,'completely'),.16,2.0,75); clash(at(6,'attacking')+.1,.25); put(boom(),at(6,'attacking')+.1,2.2); growl(at(6,'attacking'),.9,.45,110); put(scream(.8),at(6,'attacking')+.15,.07)
chains(S(7),at(7,'mysteriously'),.3)
for i in range(9): bells(A_(7,'mysteriously')+i*.095+.02,.2 if i<8 else .7)
flames(S(8),S(9),.1); strg((50,57,61,66),S(8),S(9),.14); piano(62,S(8)+.3,.16,2); piano(65,S(8)+1.3,.14,2); piano(68,S(8)+2.4,.13,2)
for k,(dt,f) in enumerate(((0,150),(.35,128),(.75,105))): laugh(at(9,'discovers')+dt,.12-k*.02,f,6,.19)
put(static(1.0),at(9,'checks')-.1,.12); put(static(.9),at(9,'spent'),.08); put(static(.8),at(9,'nobody')-.15,.3); put(boom(),at(9,'nobody'),2.4)
# 4 1702: shovels, muffled screaming
waves_(S(10),S(11),.3); wind(S(10),S(11),.2); cello(38,S(10),2.0,.24); spark(S(10)+.2,.1,12)
march(S(11),at(11,'made a'),.9,.22); strg((45,52,57,64),S(11),at(11,'made a'),.18); crickets(S(11),at(11,'made a'),.04)
growl(at(11,'demonic'),1.8,.6,50); put(boom(),at(11,'demonic'),2.4); whisper(at(11,'made a'),at(11,'to protect'),.5,.25); flames(at(11,'made a'),at(11,'to protect'),.12)
strg((50,57,62,65),at(11,'to protect'),S(12),.18); toll(at(12,'human'),.4); hbeat(S(12),S(13),.8,.4)
crowd(S(13),at(13,'they buried'),.16); flames(S(13),at(13,'they buried'),.22); march(S(13),at(13,'they buried'),.55,.3)
def shovelS(tm,g): scratch(tm,3,g*.14); thud(tm+.12,g*1.3,85,.35)
k=at(13,'they buried')
while k<S(14)-.1: shovelS(k,.9); k+=.45
muffled(at(13,'alive'),.14,1.2); put(boom(),at(13,'alive'),1.8)
# 5 buried three centuries: gasp then thunder
crickets(S(14),S(15),.05); wind(S(14),S(15),.25); steps(S(14),S(14)+1.1,.5,.2); ghosty(at(14,"Richard's"),.1,1.8,70)
k=at(14,'digs')
while k<S(15)-.1: shovelS(k,.8); k+=.42
hbeat(S(15),at(15,'still'),1.0,.4); strg((44,45,51,57),S(15),at(15,'still'),.2)
gasp(at(15,'still')-.35,.4); put(boom(),at(15,'still')+.15,2.4); thunder(at(15,'still')+.3,1.0)
ghosty(at(16,'immortality')-.2,.16,2.2,81); spark(at(16,'granted'),.14,18); strg((45,51,57,63),S(16),S(17),.2)
growl(at(17,'terrifying'),1.2,.45,80); growl(at(17,'creatures')+.4,1.1,.35,120); waves_(S(17),S(18),.3); rain_(at(17,'and a devastating'),S(18),.35); wind(at(17,'and a devastating'),S(18),.5); thunder(at(17,'storm'),1.0); thunder(at(17,'approaches'),.9)
# 6 poison: teacup dropping, complete silence
piano(62,S(18),.18,2.4); piano(61,S(18)+1.4,.16,2.4); strg((45,52,56,60),S(18),S(19),.14); spark(at(18,'last surviving'),.1,12)
hbeat(S(19),at(20,'Ruth'),.9,.42); cello(41,S(19),2.4,.24)
for i in range(6): drip(at(19,'poisons')+i*.18,at(19,'poisons')+i*.18+.2,.25)
hiss(at(19,'poisons'),at(19,'poisons')+1.3,.12); clink(at(19,'tea'),.4)
cello(44,S(20),2.6,.22); piano(57,S(20)+.2,.2,3); piano(56,at(20,'horrifying'),.2,3); strg((45,51,57,58),at(20,'horrifying'),S(21)+2.0,.18)
td=A_(21,"Tom's deceased",-.45)+.5
shatter(td,.9); clink(td,.8); clink(td+.14,.4)
# 7 chamber: growling, rattling chains
piano(62,S(22),.2,2.5); cello(38,S(22),2.4,.24); hbeat(S(22),S(24),.85,.45); put(boom(),at(22,'last'),2.0); put(boom(),S(23)+.1,1.6)
march(S(24),S(25),1.0,.24); strg((44,50,56,57),S(24),S(25),.2); scratch(at(24,'sacrificing'),4,.12)
drip(S(25),S(26),.4); chains(at(25,'hidden'),S(26),.4); growl(at(25,'containing'),2.0,.45,55); growl(at(25,'lives'),1.6,.6,42); rumble(at(25,'containing'),S(26),.7)
# 8 finale
steps(S(26),S(26)+.9,.5,.2); clash(S(26)+1.3,.35); thud(S(26)+1.3,2.0,60,.6); hbeat(S(26),S(27),.65,.45)
tg=at(26,'drags'); chains(at(26,'something'),S(27)-.1,.45); growl(at(26,'something'),2.0,.65,48); muffled(tg+.1,.12,1.0); put(boom(),tg,2.6); rumble(tg,S(27)-.1,.9)
rain_(S(27),S(27)+.7,.25); birds(at(28,'safe')-.3,.14); strg((50,57,62,66),S(27)+.6,S(29)-.45,.22,0); flute(81,S(28),.9,.12); flute(78,S(28)+.8,.8,.1); waves_(S(27),S(29)-.4,.2)
bells(at(29,'bell'),1.0); wind(S(29),DUR,.2)
for i in range(8): bells(S(30)+i*.085,.22 if i<7 else .8)
put(boom(),S(30),2.8); strg((44,45,51,57,63),S(30),E(32)+.4,.24,0)
toll(at(31,'first'),.55); put(boom(),at(31,'first'),1.8); put(riser(1.3),at(32,'eight')-1.3,.7)
growl(S(32),1.8,.6,45); put(boom(),at(32,'eight'),3.0); whisper(S(32),E(32)+.4,.4,.25)
put(boom(),E(32)+.5,2.6); toll(E(32)+.55,1.0)
for tm,d in [(at(0,'die'),.7),(at(9,'nobody'),.6),(at(11,'demonic'),.6),(at(15,'still'),.7),(S(30),.6)]: put(riser(d),tm-d,.6)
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
hush(A_(21,"Tom's deceased")+.7,A_(21,"Tom's deceased")+1.25,6); hush(S(29)-.4,S(29)-.02,6)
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

