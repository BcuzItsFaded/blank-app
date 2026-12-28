# eerie piano + strings score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf_, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=178.04; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
# ---- Werwulf cues
def howl(tm,g,d=2.6,p=0,f0=330): x=tt(d); u=x/d; f=f0*(1+.75*np.sin(np.pi*np.minimum(1,u*1.25))**.7-.35*np.maximum(0,u-.7))*(1+.008*np.sin(2*np.pi*5.5*x)); q=2*np.pi*np.cumsum(f)/SR; put((np.sin(q)+.4*np.sin(2*q)+.16*np.sin(3*q)+.08*filt(noise(d),[500,2000],'band'))*np.sin(np.pi*u)**.6,tm,g,p)
def baa(tm,g,p=0,f=330): d=.6; x=tt(d); s=2*((np.cumsum(f*(1+.06*np.sign(np.sin(2*np.pi*11*x))))/SR)%1)-1; put(filt(s,[500,2300],'band')*(.6+.4*np.sin(2*np.pi*11*x))*np.sin(np.pi*x/d)**.6,tm,g,p)
def toll(tm,g): x=tt(3.6); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r)*a for f,r,a in ((196,.9,1),(392,1.4,.6),(466,1.8,.45),(588,2.4,.3),(784,3.2,.25))),tm,g,.3)
def clash(tm,g): x=tt(.9); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in ((1320,6),(2170,8),(3480,11),(5210,15)))*.5+filt(noise(.9),3000,'high')*np.exp(-x*25),tm,g,rng.uniform(-.3,.3))
def rain_(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[1200,6500],'band')*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.3),a,g)
def wind(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[180,800],'band')*(.55+.45*np.sin(2*np.pi*.35*x+a))*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.5),a,g)
def drip(a,b,g):
    k=a
    while k<b: z=tt(.16); put(np.sin(2*np.pi*(1100+1800*z)*z)*np.exp(-z*30),k,g,rng.uniform(-.7,.7)); k+=rng.uniform(.5,1.2)
bm=at(0,'to become'); fa=at(1,'start a'); hb=at(1,'and desperately'); ki=at(3,'killing'); tr=at(5,'he transforms'); enc=at(6,'and encourages'); mn=at(9,'the man'); st_=at(11,'the starving'); br=at(11,'was brutally'); en_=at(12,'he encountered'); pw=at(13,'the power'); lv=at(14,'leaving'); ex=at(14,'except'); nv=at(18,'something'); od=at(20,'under orders'); el=at(20,'to eliminate'); ms=at(22,'and massacres'); lc=at(23,'after one'); fr=at(23,"he'll finally"); cl=at(24,'who claims'); sf=at(24,'suffered'); yg=at(25,'she transforms'); as_=at(25,'and assaults'); mk=at(27,'mockingly'); lo=at(27,'this is what'); hu=at(28,'the hunters'); be=at(29,'before an'); sv=at(29,'manages'); ma=at(30,'with a missing'); sk=at(34,'the man can'); tl=at(35,'and tells'); bd=at(36,'his body'); hp_=at(38,'hoping'); rt=at(39,'only to'); sl=at(41,'she tells'); nd=at(44,'the man discovers'); emb=at(46,'he finally'); rc=at(46,'and retreats'); wh=at(46,'where his')
dark=env([(0,1),(bm,1.2),(S(1),.2),(fa,.1),(hb,.6),(S(2),1.3),(S(3),1),(E(3),1.2),(S(4),.3),(S(5),1),(tr,1.4),(S(6),.3),(enc,.7),(S(7),1.1),(E(8),1.2),(S(9),.8),(S(10),1.1),(st_,.6),(br,1.2),(S(12),1.2),(E(13),1.4),(S(14),1.3),(lv,.6),(ex,1.1),(S(15),.9),(S(16),.2),(E(19),.05),(S(20),.6),(el,.9),(S(21),.6),(S(22),1.2),(E(22),1.4),(S(23),.9),(fr,.2),(S(24),.8),(sf,1.1),(S(25),.9),(yg,1.3),(as_,1.2),(S(26),1),(S(27),1),(lo,.9),(S(28),1.2),(E(29),1.4),(S(30),.3),(S(31),.8),(S(32),.2),(S(33),0),(S(35),0),(E(35),.1),(S(36),.9),(bd,1.4),(S(37),1.5),(S(38),1.1),(S(39),.9),(rt,1.2),(S(40),.4),(S(41),.9),(sl,.4),(S(42),.5),(S(43),1),(E(43),.1),(S(44),.4),(S(45),1.3),(S(46),.4),(emb,1),(wh,.8),(S(47),.6),(S(48),.9),(DUR-1,1),(DUR,0)])
mus+=tones([D,D*1.5*1.002,D*2,D*2*1.0595],dark*.55*(1+.2*np.sin(2*np.pi*.11*t)))
# 1 bargain: wolves, breathing, distant bell
wind(0,S(1),.3); howl(.05,.3,2.4,-.4); howl(1.5,.16,2.2,.6,392); toll(.5,.22); breath(.4,S(1),.3); strg((45,51,57,60),0,bm,.2,0); put(boom(),bm+.3,1.6); growl(bm+.3,1.2,.6)
theme(S(1)-.1,hb,.2,.32,1); birds(fa,.04); violin(69,hb,1.0,.2); violin(68,hb+.8,.9,.18)
put(boom(),S(2)+.3,1.9); growl(S(2)-.1,1.5,.7); strg((33,45,51,57),S(2)-.1,S(3)-.05,.24,0); piano(33,S(2)+.3,.5,3)
for q in (.7,1.05): put(boom(),S(3)+q-.1,.9); piano(45 if q<1 else 44,S(3)+q-.1,.35)
strg((45,51,57,62),S(3),ki,.2); hbeat(ki,S(4)-.1,1.3,.42); howl(ki,.22,1.8,.4); put(scream(.8),ki+.7,.08,.6); strg((45,51,57,63,69),ki,S(4)-.05,.24)
# 2 the man
theme(S(4)-.1,at(4,'Werwulf'),.17,.34); toll(S(4),.15); baa(S(4)+.5,.12,-.4); baa(S(4)+1.2,.1,.5,370)
w0=at(4,'Werwulf'); put(boom(),w0+.15,2.0); howl(w0+.1,.22,1.7); strg((33,45,52,57,60),w0,at(4,'living'),.26,0)
theme(at(4,'living')-.05,S(5)-.1,.18,.32,1); flames(S(4)+3,S(5),.1)
hbeat(S(5),tr,1.4,.4); strg((45,51,57,63),S(5),tr,.24); bones(S(5)+.4,9,.5,.15); put(boom(),tr,1.7); put(roar(1.5),tr+.05,.42)
flames(S(6),enc,.18); theme(S(6),enc,.16,.38); steps(enc,S(7),.7,.16)
for i in range(6): baa(enc+i*.3,.16,(-1)**i*.6,300+30*i)
growl(enc+.2,1.6,.6); wood(enc+.4,8,.3); put(boom(),S(7),1.3); growl(S(7),1.7,.8,40); strg((45,51,57,58),S(7),S(8),.22,0); whisper(S(7)+.4,E(8)+.3,.16); hbeat(S(8),S(9)-.1,1.2,.5); strg((44,50,56,62),S(8),S(9)-.1,.24)
# 3 origin: whispers, supernatural rumble
put(whoosh(1.1),S(9)-.1,.8); whisper(S(9),mn,.2); 
for i,n in enumerate((76,72,69,68)): pm(bell(n,2.2,.2),S(9)+i*.42,.17,(-1)**i*.4)
rain_(mn,S(10)-.1,.2); theme(mn,S(10)-.1,.17,.42)
rumble(S(10),S(11),.7); drip(S(10),S(11)+1.5,.18); chains(S(10)+.2,S(11),.18); steps(S(10)+.9,S(11),.5,.5); lock(S(10)-.02,.9); strg((44,50,56,57),S(10),S(11),.2)
steps(S(11),st_,.5,.24); breath(S(11),st_,.35,.7); chains(S(11),S(11)+.6,.25); thud(S(11)+.9,.8,80); theme(st_-.05,br,.17,.34)
put(boom(),br,1.4); flames(br,E(11)+.2,.35); crowd(br,E(11)+.3,.5); strg((45,51,57,63),br,E(11)+.2,.24); hbeat(br,E(11),1.2,.4)
rumble(S(12),S(14)-.1,.9); strg((33,45,51,57),S(12),en_,.22); growl(en_,1.9,.8,40); howl(en_,.2,2.0,.4); whisper(en_,S(13),.2); put(boom(),en_+.1,1.4)
strg((45,52,57,60),S(13),pw,.2,0); put(boom(),S(13)+.95,1.6); put(boom(),pw+.5,2.0); put(roar(1.3),pw+.35,.3); strg((33,45,51,57,63),pw,S(14)-.1,.27,0)
# 4 coven, then gentle strings turning uneasy
whisper(S(14),lv,.4,.3); flames(S(14),lv,.4); 
for i in range(5): drum(S(14)+i*.55,1.0,56)
strg((45,46,51,57,58),S(14),lv,.22); theme(lv-.05,ex,.15,.4); put(boom(),lv+.75,.9); growl(ex,1.2,.5); whisper(ex,S(15),.2); growl(S(15),2.0,.55,42); strg((45,51,57),S(15),S(16)-.1,.17); howl(S(15)+.2,.1,2.0,-.6)
theme(S(16)-.1,E(19)+.4,.2,.36,1); flames(S(16),S(17),.15); strg((48,55,60,64),S(17)-.05,S(18),.2,0); violin(76,S(17),1.2,.2); violin(74,S(18),1.4,.17); violin(72,S(18)+1.4,1.3,.17); rain_(nv,nv+1.0,.07); strg((41,48,57,60),S(18),nv,.18,0); strg((41,47,57,59),nv,S(19)-.1,.18); strg((48,55,60,64,67),S(19)-.1,S(20)-.3,.24,0); violin(79,S(19),.9,.2); violin(80,S(19)+.6,.6,.12)
# 5 hunters: weapons, screams, growling
for i in range(6): drum(S(20)-.1+i*.42,1.0)
for q in (.3,.75,1.2): clash(S(20)+q,.24)
steps(S(20),od,.6,.42); horn(45,S(20),.7,.24); horn(52,S(20)+.7,1.0,.24); put(whoosh(.5),od,.6); thud(od+.35,.5,120); theme(od,el,.15,.32); howl(el,.24,2.0,-.5); howl(el+.5,.18,1.7,.5,392)
for i in range(5): baa(el+.3+i*.3,.16,(-1)**i*.6,300+30*i)
theme(S(21)-.1,S(22)-.1,.16,.36); put(boom(),S(21)+1.0,1.1); growl(S(21)+.9,1.4,.4); clash(at(21,'they invite')+.4,.12)
hbeat(S(22),S(22)+1,1.5,.33); bones(S(22)+.3,8,.6,.1); strg((45,51,57,63),S(22),ms,.25); put(boom(),S(22)+1.0,1.8); put(roar(1.5),S(22)+1.0,.4)
crowd(ms,E(22)+.3,.4); steps(ms,E(22),.7,.17)
for i in range(4): put(scream(.7),ms+.15+i*.4,.12,(-1)**i*.7)
for q in (.45,1.2): put(whoosh(.3),ms+q-.05,1.3); put(boom(),ms+q,1.6)
strg((44,50,56,62,68),ms,E(22)+.3,.27,0); growl(S(23),1.9,.6,42); strg((45,51,57),S(23),lc,.18)
for i in range(3): pm(bell(69+(0,3,7)[i],2.4),lc+i*.35,.17)
strg((41,48,57,60,65),fr-.05,S(24)-.1,.22,0); chains(fr+.4,fr+.9,.4); clash(fr+.6,.15); spark(fr+.6,.14,14); flute(77,fr+.6,1.0,.16); pm(bell(80,2,.4),E(23)+.1,.14)
# 6 the witch: distorted whispers, unnatural laugh
crickets(S(24),cl,.12); wind(S(24),cl,.25); theme(S(24)-.1,cl,.14,.44); whisper(cl,sf,.22); strg((44,45,51,57),cl,sf,.17); put(boom(),sf+.4,1.2); howl(sf+.3,.18,1.6); growl(sf+.5,1.0,.5)
bubbles(S(25),yg,.2); wood(S(25)+.1,4,.3); steps(S(25),yg,.35,.5); strg((45,50,51,57),S(25),yg,.17)
put(whoosh(1.0),yg+.2,.9); spark(yg+.4,.14,18); laugh(yg+.55,.4,330,7,.13); laugh(yg+.62,.2,233,7,.13); put(boom(),yg+.7,1.3); strg((44,45,51,56,63),yg,as_,.22)
thud(as_+.22,1.4,70,.5); lock(as_+.25,.8); hbeat(as_+.2,S(26)-.1,1.6,.36); whisper(as_,S(26),.35,.25); strg((39,45,46,51,57),as_,S(26)-.1,.27); put(whoosh(.35),as_+.75,.6)
for i in range(5): put(boom(),S(26)+.1+i*.2,.6); piano(57-i,S(26)+.1+i*.2,.25)
laugh(S(26)+1.1,.4,310,8,.12); whisper(S(26),S(27),.3,.3)
wind(S(27),mk,.25); piano(57,S(27),.24,3); piano(56,S(27)+.7,.2,3); growl(S(27)+.4,1.5,.5,40); laugh(mk,.5,95,8,.17); put(boom(),mk,1.1); violin(69,lo,1.0,.2); violin(68,lo+.8,1.2,.2); shatter(lo+.6,.2); put(boom(),lo+.7,1.0)
# 7 the final hunt: battle, then complete silence
howl(S(28)-.05,.26,1.7); strg((45,52,57),S(28),hu,.18)
for i in range(12): drum(S(28)+i*.28,1.0 if i%4==0 else .6)
for q in (.3,.8,1.3): clash(hu+q,.2)
wood(hu+.2,8,.3); strg((45,51,57,63),hu,S(29),.23)
put(roar(1.6),S(29)+.15,.42); put(boom(),S(29)+.4,1.9); put(whoosh(.3),S(29)+.35,1.2); wood(S(29)+.4,20,.8); put(scream(.8),S(29)+.5,.12,-.6); put(scream(.8),S(29)+.9,.1,.6)
k=S(29)
while k<sv+.4: drum(k,.8); k+=.21
for q in (0,.5,1.1): clash(S(29)+q,.22); clash(be+q,.18)
strg((44,50,56,62,69),S(29),sv+.45,.25); growl(be,1.8,.7); put(boom(),sv+.5,2.6); clash(sv+.5,.5); howl(sv+.6,.24,1.2,0,420)
birds(S(30)+.6,.05); birds(S(30)+1.8,.04); wind(S(30),S(31),.16); piano(57,S(30)+.3,.2,3); piano(60,S(30)+1.0,.18,3); piano(64,ma,.2,3); piano(63,ma+.6,.2,3); breath(ma,S(31),.3,1.0)
drum(S(31),1.2); drum(S(31)+.5,1.2); clash(S(31)+.4,.2); put(boom(),S(31)+1.05,1.7); thud(S(31)+1.45,1.1,60,.6)
strg((41,48,57,60),S(32),S(33)-.1,.2); 
for i,n in enumerate((69,72,76,77)): piano(n,S(32)+.2+i*.4,.2,2.6)
strg((48,55,60,64,67,72),S(33)-.1,S(34)-.1,.27,0); spark(S(33)+.2,.16,22); flute(84,S(33)+.2,1.1,.18); timp(S(33)+.1,.8,36)
# 8 false happy ending
theme(S(34)-.1,E(35)+.35,.2,.31,1); birds(S(34)+.3,.05); birds(sk+.2,.05); birds(S(35)+.3,.04); strg((41,48,57,60),S(35),tl,.16,0); strg((43,50,59,62,67),tl,E(35)+.2,.2,0); flute(79,tl,.8,.15); flute(81,tl+.8,.9,.15)
k=S(36); T0=.8
while k<S(37)+1.0: put(heart(),k,1.5); k+=T0; T0=max(.24,T0*.88)
pm(bell(81,2.6,.5),S(36)+.1,.2); strg((45,51,57,58),S(36)-.05,bd,.2); bones(bd,16,.9,.12); put(boom(),bd+.5,1.4); put(boom(),bd+1.2,1.6); growl(bd+.6,1.4,.8); strg((44,50,56,62,68),bd,S(37)-.05,.27)
put(boom(),S(37)+.6,2.2); laugh(S(37)+.1,.5,90,8,.16); strg((33,45,46,51,57),S(37)-.05,S(38)-.2,.27,0); piano(33,S(37)+.6,.6,3)
# 9 the twist: crying, low growl, sudden silence
steps(S(38),hp_,.6,.2); breath(S(38),hp_,.4,.6); wood(S(38),8,.35)
for i in range(6): drum(S(38)+i*.3,.8)
strg((45,51,57,60),S(38),hp_,.2); violin(72,hp_,1.0,.2); violin(71,hp_+.9,.9,.2); wind(S(39),rt,.3); steps(S(39),rt,.4,.36); theme(S(39),rt,.13,.44); put(boom(),rt+.1,1.6); growl(rt+.1,2.0,.8,40); strg((44,45,51,57),rt,S(40)-.6,.22,0)
piano(69,S(40)+.1,.24,3.4); piano(68,S(40)+.8,.2,3.4); piano(64,S(40)+1.5,.18,3.4); pm(bell(88,3),S(40)+.4,.08)
for q in (.2,1.0): cry(S(41)+q,.13,-.2)
growl(S(41),1.8,.6,42); strg((45,51,57),S(41),sl,.18); violin(76,sl,1.0,.2); violin(74,sl+.9,.9,.2); violin(72,sl+1.7,.9,.2); strg((41,48,57,60),sl,S(42),.2,0); cry(sl+1.5,.1,.2)
hbeat(S(42),E(42)+.5,1.4,.6); violin(71,S(42),1.6,.2); strg((44,50,56,59),S(42),E(42)+.3,.22); growl(E(42),1.0,.7,40)
put(boom(),S(43)+.42,2.6); put(whoosh(.3),S(43)+.38,.9)
# 10 the ending
rain_(S(44),S(45)-.2,.2); toll(S(44)+.2,.2); toll(S(44)+2.6,.16); cello(45,S(44),2.2,.22); cello(44,S(44)+2.1,2.2,.22); thunder(nd,.6); violin(69,nd,1.6,.2); violin(68,nd+1.5,1.2,.2)
growl(S(45),2.6,.7,38); rumble(S(45),E(45)+.3,.8); ghosty(S(45)+.6,.16,2.0,76); put(boom(),S(45)+1.7,2.0); strg((33,45,51,57,58),S(45),S(46)-.3,.25)
piano(69,S(46),.22,3); piano(64,S(46)+.7,.2,3); piano(60,S(46)+1.4,.18,3); strg((41,48,57,60),S(46),emb,.17,0); put(boom(),emb+.5,1.4); growl(emb,1.6,.5,38); strg((44,51,57,60),emb,rc,.2,0); steps(rc,wh,.4,.5); wind(rc,S(48),.3); drip(rc,DUR-1,.2); theme(rc,S(47),.16,.44); ghosty(wh+.3,.12,1.8,72)
steps(S(47),E(47),.4,.24); strg((41,48,57,60,64),S(47),S(48)-.1,.21); violin(76,S(47),1.2,.18); violin(74,S(47)+1.1,1.2,.18)
piano(57,S(48),.26,3.4); piano(52,S(48)+.8,.24,3.4); piano(45,S(48)+1.5,.3,3.4); breath(S(48),DUR-.3,.3,1.4); put(boom(),E(48)+.1,2.0); howl(E(48)+.25,.32,DUR-E(48)-.35,.3,300)
for tm,d,g in [(bm+.3,.7,.6),(S(2)+.3,.6,.6),(w0+.15,.7,.6),(tr,.8,.6),(en_,.9,.5),(pw+.5,.8,.6),(S(22)+1.0,.8,.6),(yg+.6,.8,.5),(S(29)+.4,.8,.6),(sv+.5,.6,.6),(bd+1.2,1.0,.6),(rt+.1,.8,.6),(S(45)+1.7,1.0,.6)]: put(riser(d),tm-d,g)
# v2 extra shots
growl(at(1,'humanity')+.05,.9,.6); put(whoosh(.5),at(6,'about his')+.2,.8); growl(at(6,'about his')+.4,.8,.5)
put(whoosh(.7),at(6,'exclusively')+.3,1.0); steps(at(6,'exclusively'),S(7)-.1,.5,.13)
thunder(at(10,'inside')+.1,.8); rain_(at(10,'inside'),S(11)-.1,.2); put(whoosh(.35),at(11,'and killing')+.2,1.0); thud(at(11,'and killing')+.6,1.3,60,.6); clink(at(11,'and killing')+.9,.3)
steps(at(11,'by villagers'),E(11)+.2,.6,.17); put(whoosh(.8),at(12,'disguised')+.1,1.0); put(boom(),at(12,'disguised')+.55,1.3)
put(boom(),at(14,'into a were')+.45,1.4); howl(at(14,'into a were')+.4,.22,1.0); spark(at(18,'and children')+.3,.1,10)
put(boom(),at(21,'the creature')+.35,1.3); growl(at(21,'the creature')+.3,1.0,.7)
for d in (.2,.35,.5,.8): thud(ms+.95+d,.5,110,.15)
bubbles(S(25)+.85,S(25)+1.8,.25); laugh(S(25)+1.1,.22,300,5,.13)
wood(hu+.6,5,.4); put(whoosh(.6),at(28,'prepare')+.5,.9); clash(at(28,'prepare')+1.29,.55); thud(at(28,'prepare')+1.29,1.2,80,.3)
for d in range(9): put(whoosh(.16),at(29,'several')+.05+d*.09,.7,(-1)**d*.6); thud(at(29,'several')+.35+d*.09,.3,150,.1)
put(whoosh(1.0),at(30,'the man returns'),.6); spark(at(35,'the curse')+.2,.14,20); chains(at(35,'the curse')+.2,at(35,'the curse')+.8,.3); claps(at(35,'finally'),E(35)+.3,.2)
bones(at(36,'transforming'),10,1.0,.08); wood(rt-.2,3,.4); x=tt(.7); put(filt(2*((np.cumsum(140+60*np.sin(2*np.pi*3*x))/SR)%1)-1,[400,1800],'band')*np.sin(np.pi*x/.7)*(rng.random(len(x))>.4),rt-.25,.25)
spark(at(41,'still loves'),.12,12); flames(at(42,'everything'),E(42)+.5,.5)
whisper(at(44,'cannot'),E(44)+.2,.25,.4)
for d in (.4,.8,1.2): put(whoosh(.25),at(46,'entire')+d,.5)
put(boom(),emb+1.2,1.8); put(roar(.9),emb+1.0,.25); drum(at(47,'trying')+.1,1.1); drum(at(47,'trying')+.6,1.1); drum(at(47,'trying')+1.1,1.2)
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
hush(sv+1.35,S(30)+.25,7,16); hush(E(35)+.15,S(36)-.02,8); hush(S(43)+.95,S(44)-.05,7)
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
