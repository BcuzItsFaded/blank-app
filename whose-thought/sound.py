"""Score, effects and mix. usage: python sound.py <voice_dir> <out.wav>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
V, OUT = sys.argv[1:3]; SR=48000; D=104; N=SR*D; R=np.random.default_rng(9)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N); wh=np.zeros((2,N)); t=np.arange(N)/SR
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def put(b,at,x,g=1.): i=int(at*SR); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
def tt(d): return np.arange(int(d*SR))/SR
def nz(d): return R.standard_normal(int(d*SR))
def env(d,a,r): q=tt(d); return np.clip(q/a,0,1)*np.clip((d-q)/r,0,1)
def verb(x,d=2.4,g=.4):
    ir=lp(nz(d)*np.exp(-tt(d)*5/d),3000); ir/=np.sqrt((ir**2).sum()); return x+g*fftconvolve(x,ir)[:len(x)]
hz=lambda m:440*2**((m-69)/12)
# vibraphone: cheerful library music that forgets the tune
def vibe(m,d=2.2): q=tt(d); return (np.sin(2*np.pi*hz(m)*q)+.25*np.sin(2*np.pi*hz(m)*4*q)*np.exp(-q*9))*np.exp(-q*2)*(1+.35*np.sin(q*34))*np.clip(q/.003,0,1)
TUNE=[72,76,79,83,81,79,76,74,77,81,84,81,79,78,79,None]
def lib(a,b,beat,g,sour=0,tr=0):
    x=a;i=0
    while x<b:
        m=TUNE[i%16]
        if m: put(mus,x,vibe(m+tr+R.normal(0,.03)-(sour*(i%3==2))),g)
        if i%4==0: put(mus,x,vibe([48,53,43,50][i//4%4]+tr,3),g*1.1)
        x+=beat*(1+sour*.02*i);i+=1
lib(3.5,10.9,.36,.075); lib(11.2,18,.4,.05); lib(21.1,25.2,.42,.045); lib(32.2,38,.46,.05,.35); lib(44.2,48,.42,.04,.5); lib(81.3,87.5,.6,.05,1.,-5); lib(100.5,103.2,.4,.07,1.,-3)
# theremin
def ther(a,notes,g):
    d=sum(n[1] for n in notes); q=tt(d); ts=np.cumsum([0]+[n[1] for n in notes])[:-1]
    m=np.zeros(len(q))
    for s,(n,_) in zip(ts,notes): m[q>=s]=n
    m=lp(np.r_[np.full(SR,m[0]),m],2.2,1)[SR:]; f=hz(m+.35*np.sin(2*np.pi*5.6*q)); ph=np.cumsum(f)/SR*2*np.pi
    put(mus,a,(np.sin(ph)+.18*np.sin(2*ph)+.06*np.sin(3*ph))*env(d,.5,.9),g)
ther(16.8,[(64,1),(71,1.2),(70,1.8)],.05); ther(26.8,[(67,1),(75,1.4),(74,1.6)],.04); ther(37.4,[(59,1),(66,1),(65,1.2),(72,2.8)],.05)
ther(48,[(76,.8),(75,1.4)],.035); ther(63,[(62,1),(69,1),(74,1.6)],.045); ther(71.4,[(64,1.4),(71,1.4),(70,1.6),(77,1.8),(76,2.8)],.06); ther(87.6,[(59,1.2),(65,1.2),(71,1.8)],.05)
# the presence: beating sub + swarm of near-unison voices
lv=np.interp(t,[0,3,16,20,21,26,32,38,43,44,49,57,58,64,67,71,76,80.8,81,87,91.8,95,98.6,98.7,104],[0,.03,.08,.6,.2,.6,.2,.5,.9,.35,.6,1,.3,.9,1,.7,1.2,1.3,.3,.7,1.2,1.1,1.6,0,0])
sub=sum(np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*w*t)) for f,w in((38.9,.06),(41.5,.05),(58.3,.08),(77.8,.03)))*.055
sw=sum(np.sin(2*np.pi*f*t+9*np.sin(2*np.pi*w*t+k)) for k,(f,w) in enumerate(((233,.21),(236,.17),(247,.13),(350,.19),(371,.11),(494,.23),(523,.15))))*.0085
mus=verb(mus+(sub+sw*np.interp(lv,[.4,1.3],[0,1.5]))*lv,2.4,.35)
def click(): q=tt(.09); return nz(.09)*np.exp(-q*140)+np.sin(2*np.pi*95*q)*np.exp(-q*50)
def thud(f=50,d=.9): q=tt(d); return np.sin(2*np.pi*(f*q+14*(1-np.exp(-q*18))/18))*np.exp(-q*6)
def ping(f=1180): q=tt(1.6); return np.sin(2*np.pi*f*q)*np.exp(-q*4)*np.clip(q/.004,0,1)
def wet(d): # many small mouths
    x=np.zeros(int(d*SR))
    for _ in range(int(d*17)):
        q=tt(.05); a=R.uniform(400,1100); i=int(R.random()*(len(x)-len(q))); x[i:i+len(q)]+=np.sin(2*np.pi*(a*q+a*9*q*q))*np.exp(-q*70)*R.random()
    return x
def swell(d,f): q=tt(d); return (sum(np.sin(2*np.pi*f*k*q+.4*np.sin(q*30)) for k in(1,1.06,1.5,2.13))*.2+bp(nz(d),400,3000)*.3)*(q/d)**3
def murmurs(d): # a crowd thinking the same thing, slightly apart
    q=tt(d); x=np.zeros(len(q))
    for _ in range(7):
        k=np.arange(0,d+.3,.15); x+=bp(nz(d),R.uniform(450,900),R.uniform(1300,2700))*np.interp(q,k,R.random(len(k))**3)
    return x*env(d,.6,.4)
for a in(1,2,3.2): put(fx,a,ping(),.05)
for i in range(11): put(fx,16.6+i*.17,ping(900+i*63),.035)
put(fx,11,bp(nz(10),2800,4200)*(np.sin(2*np.pi*11*tt(10))>.3)*env(10,1,2),.012)              # crickets, which stop
put(fx,21,bp(nz(11),500,1900)*env(11,.2,3)*(.5+.5*np.sin(tt(11)*8)),.014)                       # wireless
for a in(25.4,27.3,37.4,40.9,51.2,53.4,60.4,64.3,67.6,75.9,77.4,85,95.9): put(fx,a,click(),.12)
put(fx,27.4,bp(nz(1.6),200,1500)*np.sin(tt(1.6)*2)**2,.10); put(fx,29.4,wet(2.4),.10)
put(fx,37.2,wet(4.2),.13); put(fx,40.4,swell(1.2,110),.4); put(fx,41.6,thud(),.55)
for a in(48.12,54.42,56.52): put(fx,a,thud(90,.25),.35); put(fx,a+.4,wet(.3),.12)
put(fx,51.5,swell(2,165),.35); put(fx,53.5,thud(40),.5)
put(fx,58,bp(nz(13),1500,5000)*env(13,.5,1),.004)
for i in range(4): put(fx,58.6+i*1.31,ping(1650)[:SR//4]*env(.25,.002,.2),.04)                 # tap
put(fx,62.9,wet(5.4),.2); put(fx,63.8,swell(1.8,98),.45); put(fx,65.6,thud(38),.6)
for i in range(5): put(fx,72+i*.45,click(),.3); put(fx,72+i*.45,thud(60,.4),.25)
put(fx,71,murmurs(10),.05); put(fx,77.5,verb(np.r_[thud(34,1.5),np.zeros(SR*2)]),.8); put(fx,88.2,sum(np.sin(2*np.pi*f*tt(1.6)) for f in(61,63.5))*0+bp(nz(1.6),180,700)*np.abs(np.sin(tt(1.6)*17))**5*env(1.6,.2,.2),.13)
def heart(a,b,r0,r1,g):
    x=a
    while x<b: put(fx,x,thud(46,.3),g); put(fx,x+.19,thud(40,.3),g*.7); x+=60/np.interp(x,[a,b],[r0,r1])
heart(59,67,60,104,.22); heart(82,98.3,56,116,.28)
put(fx,92,verb(np.r_[thud(34,1.6),np.zeros(SR*2)]),.8); put(fx,92.2,murmurs(6.3),.10); put(fx,92.2,wet(6),.10); put(fx,96.6,swell(2.05,87),.65)
# voices
def load(n,r=1.):
    x,sr=sf.read(f'{V}/{n}.wav'); x=np.interp(np.arange(0,len(x),r),np.arange(len(x)),x); return resample_poly(x,SR//sr,1)
for n,a,r in[("title",5.4,1),("dobbs",12,1),("had",21.8,1),("nothis",28.6,1),("mind",32.8,1),("room",39,.98),("neigh",44.7,1),("smile",49.6,1),("together",53.8,.98),("self",58.7,1),("notvoice",68.2,.96),("listen",81.8,.95),("whose",85.6,.9)]: put(vo,a,load(n,r))
put(vo,94.0,load("good2",.84),.8)                 # the announcer was never the announcer
vo=verb(np.tanh(bp(vo,190,4300)*2.2)*.52,.8,.12)
for n,a in(("window",25.6),("dobbsname",65.9),("wplenty",74),("good",93.8)):
    x=np.r_[load(n),np.zeros(int(1.5*SR))]
    pre=verb(x[::-1],1.6,1.2)[::-1]*.35           # reversed tail: it arrives before it is spoken
    for r,dl,gl,gr in((1,0,.85,.85),(1,.011,.0,.45),(1,.017,.45,0),(.84,.03,.35,.2),(.5,.0,.3,.3)):
        y=np.r_[load(n,r),np.zeros(SR//2)]; put(wh[0],a+dl,y,gl); put(wh[1],a+dl,y,gr)
    k=int(1.2*SR); p=fftconvolve(x[::-1],lp(nz(1.2)*np.exp(-tt(1.2)*4),4000))[::-1]; p=p/np.abs(p).max()*.16*np.minimum(1,np.arange(len(p))/(1*SR))
    for c in(0,1): put(wh[c],a-1.2,p)
wh=np.stack([bp(w,120,7500)*1.05 for w in wh])
e=np.sqrt(np.maximum(lp((vo+wh[0])**2,4,1),0)); bed=(mus*1.45+fx)/(1+4*e)+vo
wow=.0011*np.sin(2*np.pi*.55*t)+.00018*np.sin(2*np.pi*7.3*t)+np.interp(t,[0,40.8,41.2,41.6,77.2,77.5,77.9,91.3,92,104],[0,0,.01,0,0,.02,0,0,.03,.03])
bed=np.interp(t-wow,t,bed); hiss=bp(R.standard_normal(N),1200,9500)*.006+np.sin(2*np.pi*60*t)*.004
gate=lp(np.where(((t>98.7)&(t<100.2))|(t>103.75),0,1.),60,1)
def static(d): return bp(nz(d),300,9000)
out=[]; s1=static(1.3)*np.interp(tt(1.3),[0,.3,1.3],[1,1,0]); s2=static(.6)*np.linspace(1,0,int(.6*SR))
for w in wh:
    x=np.tanh((lp(bed,8000)+w)*1.2)+hiss; put(x,0,s1,.09); put(x,100.2,s2,.08); x=x*gate; put(x,98.65,click(),.5); put(x,103.7,click(),.35); out.append(x)
out=np.stack(out,1); out*=.89/np.abs(out).max(); sf.write(OUT,out,SR)
print([round(float(np.sqrt((out[i*SR:(i+8)*SR]**2).mean())),3) for i in range(0,104,8)])
