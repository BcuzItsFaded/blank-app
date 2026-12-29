"""Score, effects and mix. usage: python sound.py <voice_dir> <out.wav>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
V, OUT = sys.argv[1:3]; SR=48000; D=97; N=SR*D; R=np.random.default_rng(7)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def put(b,t,x,g=1.):
    i=int(t*SR); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
def tt(d): return np.arange(int(d*SR))/SR
def nz(d): return R.standard_normal(int(d*SR))
def env(d,a,r): t=tt(d); return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def verb(x,d=2.2,g=.35):
    t=tt(d); ir=nz(d)*np.exp(-t*5/d); ir=lp(ir,3200); ir/=np.sqrt((ir**2).sum()); return x+g*fftconvolve(x,ir)[:len(x)]
# ---- music box
def pluck(m,d=2.4,det=0):
    f=440*2**((m-69+det)/12); t=tt(d)
    return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,2.2),(2.76,.32,5),(5.4,.12,11),(8.9,.05,20)))*np.clip(t/.002,0,1)
A=[(76,1),(79,1),(83,1),(81,2),(79,1),(78,1),(76,1),(75,1),(76,3),(72,1),(76,1),(79,1),(78,2),(75,1),(71,1),(75,1),(78,1),(76,3)]
def tune(t0,beat,g,tr=0,wrong=0,slow=0,end=1e9):
    t=t0
    for i,(m,l) in enumerate(A):
        if t>end: break
        det=tr+R.normal(0,.06)+(-1 if wrong and i%5==3 else 0)-slow*i*.06
        put(mus,t,pluck(m,2.6,det),g); 
        if i%3==0: put(mus,t,pluck(m-24+(0 if m!=75 else -4),3,det),g*.55)
        t+=l*beat*(1+slow*i*.05)
tune(3.7,.42,.10); tune(12.0,.5,.05,-12); tune(20.4,.46,.07,-5,1,.6,31)
tune(56.6,.55,.055,-5,1,.8,66); tune(67.4,.62,.075,-7,1,1,78); tune(93.4,.6,.09,-12,1,2,96)
# ---- drones follow the dread
t=np.arange(N)/SR
lvl=np.interp(t,[0,3,11,12,20,26,36,43,44.6,50,56,60,66,67,75,79,85,88,90.5,91.3,91.5,97],[0,.05,.1,.3,.25,.3,.42,.8,.5,.65,.9,.6,1.05,.25,.4,.5,.95,1.05,1.2,.9,0,0])
dr=sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*w*t)) for f,w in((41.2,.05),(43.6,.07),(61.7,.031),(82.9,.043)))*.055
cl=sum(np.sin(2*np.pi*f*t+5*np.sin(2*np.pi*w*t+f)) for f,w in((311,.11),(329.6,.08),(349,.13),(466,.07)))*.012
rise=np.interp(t,[0,38,43.4,43.7,49,56,56.3,60,66.8,67,79,87,90.9,91.1,97],[0,0,1,0,.2,1,0,0,1.5,0,0,1.2,2.2,0,0])
mus+=verb(dr*lvl+cl*rise,2.5,.3)
# ---- wind outside, room tone
w=bp(nz(9.4),180,900)*(.5+.5*np.sin(tt(9.4)*1.3)*np.sin(tt(9.4)*.7+1))*env(9.4,1,1); put(fx,10.9,w,.10)
put(fx,20,lp(nz(47),240),.05)
# ---- helpers for foley
def creak(d,f0,f1):
    q=tt(d); f=np.interp(q,[0,d*.6,d],[f0,f1,f0*.8])*(1+.05*np.sin(q*23)); ph=np.cumsum(f)/SR
    return bp(((ph%1)<.12).astype(float)-.12+.03*nz(d)[:len(q)],250,2600)*env(d,.08,.2)*(.6+.4*np.sin(q*9))
def click(): q=tt(.09); return (nz(.09)*np.exp(-q*140)+np.sin(2*np.pi*95*q)*np.exp(-q*50))
def thud(f=52,d=.7): q=tt(d); return np.sin(2*np.pi*(f*q+14*(1-np.exp(-q*18))/18))*np.exp(-q*7)
def scrape(d): return bp(nz(d),900,4200)*np.abs(np.sin(tt(d)*13))**6*env(d,.05,.1)
def swell(d,f=196): q=tt(d); return (sum(np.sin(2*np.pi*f*k*q+.4*np.sin(q*30)) for k in(1,1.06,1.5,2.13))*.2+bp(nz(d),400,3000)*.35)*(q/d)**3
def whisper(d): # breathy formants, no words
    q=tt(d); x=nz(d); a=np.interp(q,np.arange(0,d+.2,.13),R.random(len(np.arange(0,d+.2,.13)))**2)
    return (bp(x,600,1100)+bp(x,1700,2600)*.8+bp(x,3000,5200)*.5)*a*env(d,.3,.3)
def buzz(d): q=tt(d); return bp(np.sign(np.sin(2*np.pi*100*q)),300,3500)*(.4+.6*(R.random(int(d*20)+1).repeat(SR//20+1)[:len(q)]>.35))
for a in(17.3,13.1,22.9,25.2,29.3,33.9,43.15,60.7,64.9): put(fx,a,click(),.10); put(fx,a,buzz(.35),.03)
put(fx,18.0,thud(),.35); put(fx,4.0,creak(1.5,40,55),.0)
put(fx,28.9,creak(1.7,38,64),.12); put(fx,34.1,creak(1.8,30,44),.12); put(fx,41.6,creak(1.8,22,34),.13); put(fx,42.2,scrape(1.2),.05)
put(fx,43.5,verb(np.r_[thud(38,1.2),np.zeros(SR*2)]),.6)
for a,b in((49.9,51.1),(52.3,53.6),(54.7,55.9)):
    put(fx,a,click(),.35); put(fx,b,click(),.35); put(fx,b,verb(np.r_[thud(44,1),np.zeros(SR)]),.5); put(fx,b,buzz(.4),.045)
    n=int((b-a)/.17)
    for i in range(1,n): put(fx,a+i*.17+R.random()*.04,thud(75+R.random()*30,.18),.16); put(fx,a+i*.17,scrape(.13),.10)
    put(fx,a,whisper(b-a),.05)
def heart(a,b,r0,r1,g):
    x=a
    while x<b: put(fx,x,thud(46,.3),g); put(fx,x+.19,thud(40,.3),g*.7); x+=60/np.interp(x,[a,b],[r0,r1])
heart(49.5,56,64,92,.25); heart(57,66.8,70,112,.28); heart(80,91,54,118,.30)
put(fx,61.2,creak(2,24,40),.09); put(fx,63.4,scrape(2.8),.06)
q=tt(3); put(fx,63.3,sum(np.sin(2*np.pi*(150+k*7)*(1+.10*q)*q)*(np.sin(2*np.pi*(11+k)*q)>.6) for k in range(4))*env(3,.4,.05),.018)  # skin-tight stretch
put(fx,64.6,swell(2.4),.55); put(fx,41.4,swell(2.1,147),.3)
for a in(70.3,71.9,73.5): put(fx,a,thud(50,.6),.3)
put(fx,75.1,verb(np.r_[thud(36,1.4),np.zeros(SR*2)]),.6)
put(fx,78.8,bp(np.sign(np.sin(2*np.pi*50*tt(9.2))),80,900),.012); put(fx,78.8,np.sin(2*np.pi*15625/2*tt(9.2)),.0025)
put(fx,81.5,creak(2.4,20,30),.12); put(fx,83.6,whisper(4.2),.07); put(fx,84.6,scrape(3),.05)
put(fx,85.6,swell(2.4,131),.5); put(fx,88,verb(np.r_[thud(34,1.6),np.zeros(SR*2)]),.8)
put(fx,88.2,whisper(2.9),.12); put(fx,88.1,swell(2.95,98),.75)
# ---- voices
def load(n,rate=1.):
    x,sr=sf.read(f'{V}/{n}.wav'); x=np.interp(np.arange(0,len(x),rate),np.arange(len(x)),x); return resample_poly(x,SR//sr,1)
CUE=[("hello",4.1,1),("title",6.4,1),("house",12.2,1),("every",21.3,1),("one",26.6,1),("two",31.7,1),("three",36.8,1),("nocoat",40.4,.98),("worry",45.2,1),("smile",56.8,.97),("wider",61.9,.93),
 ("again",67.3,.95),("c1",70.75,.93),("c2",72.3,.9),("c3",73.9,.87),("c4",76.1,.8),("room",79.9,.88)]
for n,a,r in CUE: put(vo,a,load(n,r),.95)
s=load("sure",.72); put(vo,84.6,s,1.0); s2=load("sure",.36); put(vo,84.6,lp(s2,500),.35)   # the coat, an octave under itself
vo=verb(np.tanh(bp(vo,170,4600)*2.3)*.52,.9,.13)
# ---- tape: duck, wow+flutter, bandwidth, hiss, hum
e=np.sqrt(np.maximum(lp(vo**2,4,1),0)); duck=1/(1+4*e)
x=(mus*1.5+fx)*duck+vo
wow=.0011*np.sin(2*np.pi*.55*t)+.00018*np.sin(2*np.pi*7.3*t)+np.interp(t,[0,43,43.3,43.7,65.4,66.9,67,86.8,87.9,97],[0,0,.012,0,0,.05,0,0,.03,.03])*1
x=np.interp(t-wow,t,x)
hiss=bp(R.standard_normal(N),1200,9500)*.007+np.sin(2*np.pi*50*t)*.004+np.sin(2*np.pi*150*t)*.002
gate=np.where((t>91.35)&(t<93),0,1.)*np.where(t>96.75,0,1.); gate=lp(gate,60,1)
x=np.tanh(lp(x,8200)*1.25)+hiss
def static(d): return bp(nz(d),300,9000)
put(x,0,static(1.4)*np.interp(tt(1.4),[0,.3,1.4],[1,1,0]),.10); put(x,.3,click(),.3); put(x,93,static(.6)*np.linspace(1,0,int(.6*SR)),.09)
put(x,1.3,np.sin(2*np.pi*1000*tt(1.75))*env(1.75,.01,.01),.05)
x*=gate; put(x,91.3,click(),.5); put(x,96.7,click(),.4)
x*=.89/np.abs(x).max(); l=x; r=np.interp(t-.00035*np.sin(t*.4),t,x)  # a slightly skewed head
sf.write(OUT,np.c_[l,r],SR); print('peak ok',[round(float(np.sqrt((x[i*SR:(i+6)*SR]**2).mean())),3) for i in range(0,96,6)])
