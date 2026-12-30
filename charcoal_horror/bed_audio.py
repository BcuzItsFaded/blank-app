"""Original score + effects for DON'T LOOK UNDER THE BED, synthesised from the film's cue times.  python bed_audio.py out.wav"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000; N=90*SR; R=np.random.default_rng(7); dry=np.zeros((N,2)); wet=np.zeros((N,2))
tt=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def ns(d): return R.standard_normal(int(d*SR))
def nz(x): return x/(np.abs(x).max()+1e-9)
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.minimum(1,(n/SR-t)/max(r,1e-4))
def put(x,t,g=1.,pan=0.,rv=.25):
    i=int(t*SR); x=x[:max(0,N-i)]*g; p=np.c_[x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)]*1.2; dry[i:i+len(x)]+=p; wet[i:i+len(x)]+=p*rv
def curve(d,pts): return np.interp(tt(d),*zip(*pts))
def drone(d,f,g=1.):
    t=tt(d); x=sum(np.sin(2*np.pi*f*k*(1+dt)*t+R.uniform(0,6))/k**1.3 for k in(1,2,3,5) for dt in(0,.004,-.006)); return nz(x*(1+.25*np.sin(.7*t))+.8*lp(ns(d),f*4)*4)*g
def tick(k): 
    t=tt(.09); return nz(np.sin(2*np.pi*(2300 if k else 1750)*t)*np.exp(-t*110)+.6*hp(ns(.09),2500)*np.exp(-t*260)+.5*np.sin(2*np.pi*420*t)*np.exp(-t*60))
def scratch(d=.5):
    t=tt(d); x=bp(ns(d),1400,5200); gate=np.clip(np.sin(2*np.pi*R.uniform(16,24)*t+3*np.sin(9*t)),0,1)**2; return nz(x*gate)*env(len(t),.02,.12)
def creak(d,f0=95,f1=140):
    t=tt(d); f=curve(d,[(0,f0),(d*.4,f1),(d*.7,f1*.8),(d,f0*1.15)])*(1+.04*np.interp(t,np.linspace(0,d,20),R.standard_normal(20))); ph=np.cumsum(f)/SR; s=(ph%1<.10).astype(float)*(1+.5*R.standard_normal(len(t)))
    return nz(bp(s,300,900)+.7*bp(s,1100,2100)+.4*bp(s,160,280))*env(len(t),.05,.12)*(.5+.5*np.abs(np.sin(5*t+1)))
def thud(g=1,f=58,d=.7): t=tt(d); return nz(np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*30))/30*3))*np.exp(-t*9)+.35*lp(ns(d),500)*np.exp(-t*35))*g
def heart(): 
    a=thud(1,46,.5); x=np.zeros(int(.62*SR)); x[:len(a)]+=a; j=int(.19*SR); b=thud(.7,52,.42); x[j:j+len(b)]+=b; return x
def breath(d,inh=True): t=tt(d); u=t/d; x=bp(ns(d),350 if inh else 250,1900 if inh else 1100)+.5*bp(ns(d),1800,3800)*(1 if inh else .3); return nz(x)*np.sin(np.pi*u**(.7 if inh else .45))**1.5
def static(d): t=tt(d); x=hp(ns(d),900); cut=np.repeat(R.random(int(d*30)+2)>.35,SR//30+1)[:len(t)]; h=np.sign(np.sin(2*np.pi*(120+900*np.repeat(R.random(int(d*14)+2),SR//14+1)[:len(t)])*t))*.35; return nz(np.round((x*.5+h)*6)/6*cut)
def violin(d,pts,g=1,vib=5.5,dist=2.):
    t=tt(d); f=curve(d,pts)*(1+.012*np.sin(2*np.pi*vib*t+2*np.sin(t))+.004*lp(ns(d),30)*30); ph=np.cumsum(f)/SR; x=2*(ph%1)-1; x=np.tanh(dist*(x+.22*bp(ns(d),900,5000))); return nz(bp(x,350,4200)+.6*bp(x,700,1300)+.4*bp(x,2300,3300))*g
def cluster(d,fs,a,r,**k): x=sum(violin(d,[(0,f),(d,f*R.uniform(.97,1.05))],vib=R.uniform(5,8),**k) for f in fs); return nz(x)*env(len(x),a,r)
def scream(d): 
    t=tt(d); x=0
    for f in(610,655,870,1240,1310,1755): p=np.cumsum(f*(1+.10*np.sin(2*np.pi*R.uniform(18,34)*t)+.05*lp(ns(d),60)*20)*np.interp(t,[0,.12,d],[.6,1.15,.95]))/SR; x=x+2*(p%1)-1
    return np.tanh(1.8*nz(x)+1.0*nz(bp(ns(d),700,6000)))
def rev(x): return x[::-1]
def swell(d): return rev(nz(cluster(d,[233,247,370,392],.002,d*.95)+.4*nz(hp(ns(d),1500))*np.exp(-tt(d)*3)))
# ---- beds
def bed(t0,t1,f,g,a=1.5,r=1.5,pan=0): x=drone(t1-t0,f); put(x*env(len(x),a,r),t0,g,pan,.3)
bed(0,30,43.7,.20,2.5,2); bed(8,30,65.4,.10,5,1); bed(29,52,41.2,.25,1,1.5); bed(34,52,58.3,.13,3,1.5); bed(51,69.5,38.9,.24,2,.3); bed(58,69.5,55,.14,5,.2); bed(78,87.6,41.2,.22,1.5,.05); bed(82,87.6,61.7,.16,3,.03)
x=nz(bp(ns(74.8),180,620))*(.6+.4*np.sin(.5*tt(74.8)))*env(int(74.8*SR),2,.02); put(x,0,.022,.2,.2)       # night air
# sparse music-box melody: his room, then hers
def box(f,d=2.4): t=tt(d); return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(2.2+m))*g for m,g in((1,1),(2.76,.35),(5.4,.15)))
mel=[(1.2,587),(2.2,698),(3.2,880),(4.2,831),(6.0,587),(10.8,587),(12.0,698),(13.2,622),(16.2,587),(18.6,554)]
for t,f in mel: put(box(f*(1-.002*t)),t,.075,-.3,.9)
for t,f in[(79,587),(80,698),(81,880),(82,831),(83.6,587),(85.0,554)]: put(box(f*.94),t,.085,.3,1.0)
# ---- 1  clock, scratching
for k in range(20): put(tick(k%2),k+.02,.20*(1 if k<10 else .75),-.45,.35)
for t in(2.3,2.9,3.5,4.0,4.6,5.1,5.6): put(scratch(R.uniform(.35,.6)),t,.13+.02*(t-2),.25,.3)
put(nz(hp(ns(.22),900))*np.exp(-tt(.22)*14),6.12,.34,.2,.4); put(thud(1,70,.4),6.2,.30,.2)
put(cluster(1.3,[311,330,466],.01,1.2),6.3,.13,0,.6); put(breath(.55),7.5,.18); put(breath(.6,False),8.4,.12); put(breath(.5),9.2,.14)
# ---- 2  rumble, ceiling creaks
put(creak(.7,120,170),10.7,.16,-.2); x=nz(lp(ns(10),75,4))*curve(10,[(0,0),(3,.5),(8,1),(10,0)]); put(x,10,.55,0,.1)
put(creak(.6,110,150),14.0,.15,-.2)
for t,p in((15.5,-.8),(16.2,-.55),(17.1,-.2),(17.7,0),(18.6,.4),(19.2,.75)): put(creak(R.uniform(.45,.8),70,115),t,.24,p,.5); put(thud(1,85,.25),t+.05,.12,p,.4)
# ---- 3  static, sting
for t,d,g in((21.9,.25,.26),(22.9,.35,.10),(23.4,.7,.15),(24.2,.8,.24)): put(static(d)*env(int(d*SR),.01,.04),t,g,0,.15)
x=violin(1.6,[(0,220),(1.6,900)])*env(int(1.6*SR),1.3,.02); put(x,22.75,.10,0,.5)
put(cluster(3.0,[440,466,622,659,932,988],.004,2.7,dist=3),24.42,.34,0,.7); put(thud(1,40,1.6),24.42,.75,0,.4)
put(nz(bp(ns(.35),300,2500))*env(int(.35*SR),.12,.2),25.65,.22,0,.3)
for t in(26.4,27.3,28.2,29.0): put(breath(.45),t,.17); put(breath(.4,False),t+.45,.12)
put(nz(bp(ns(.3),300,2000))*env(int(.3*SR),.1,.18),28.7,.16,0,.3)
# ---- 4  escalating heartbeat
t=30.2; gap=1.08
while t<43.6: u=(t-30.2)/13.4; put(heart(),t,.42+.40*min(1,u*1.3),0,.12); gap=1.08-.62*min(1,u*1.35); t+=gap
put(scratch(.6),30.4,.10,.1); put(breath(1.1,False),31.9,.16,.2,.8); put(cluster(1.6,[277,294],.7,.8),33.1,.08,0,.7)
x=cluster(5.0,[98,104,147,156],2.5,.4,dist=3); put(x,35.4,.24,0,.6); x=violin(4.4,[(0,300),(4.4,1250)])*env(int(4.4*SR),4.,.05); put(x,35.6,.12,.1,.6); put(cluster(1.0,[587,622,880],.004,.95),34.55,.18,0,.6)
for t in(36.3,37.4,38.6,39.4): put(creak(.8,48,80),t,.26,0,.6)
# ---- 5  crawl, feet, breathing
for t in(41.3,41.7,42.1,42.5,42.9): put(nz(bp(ns(.28),250,1800))*env(int(.28*SR),.08,.15),t,.13,-.3+.1*(t-41))
F0=43.8
def step(t,p,g=1): put(thud(1,52,.55),t,.62*g,p,.3); put(creak(.75,85,130),t+.06,.27*g,p,.45)
step(F0+1.5,0,1.35); put(thud(1,47,.6),F0+1.56,.5,.1)
for s,p in zip([2.7,3.8,4.9,6.0,7.1],(.1,.3,.5,.7,.9)): step(F0+s,p)
t=45.8
while t<51.6: put(breath(.62),t,.24,-.2,.12); put(breath(.62,False),t+.66,.20,-.2,.12); t+=1.42
for k in range(8): put(heart(),44.2+k*1.0,.24,0,.1)
# ---- 6  photographs, rising violin
for t in(52.4,53.1,54.1,55.1): put(nz(bp(ns(.4),1200,6000))*env(int(.4*SR),.1,.25),t,.12,.1,.2)
put(violin(13,[(0,196),(3,208),(5,233),(7.5,311),(9,330),(11,494),(13,880)],dist=3.2)*curve(13,[(0,0),(2,.35),(7,.6),(12.9,1),(13,0)]),52,.21,-.2,.6)
put(violin(9,[(0,185),(4,247),(6,330),(9,932)],vib=7,dist=4)*curve(9,[(0,0),(5,.6),(8.95,1),(9,0)]),56,.17,.3,.6)
put(thud(1,38,1.5),58.6,.45,0,.5); put(creak(1.6,40,64),62.2,.16,.3,.6)
# ---- 7  the trap
put(cluster(4.5,[62,65,93,98],.6,.1,dist=4),65,.30,0,.5); put(creak(1.0,55,130),67.0,.30,0,.5); put(creak(1.4,45,170),67.9,.36,0,.5); put(violin(4.6,[(0,880),(2,784),(4.6,1500)],vib=9,dist=4)*curve(4.6,[(0,.5),(4.5,1),(4.6,0)]),65,.17,0,.6)
put(cluster(3.0,[370,392,554,587,831],.01,.12,dist=4),69.6,.26,0,.4)
for q in range(30): t=70.6+q*.066; put(nz(bp(ns(.25),500,3500))*np.exp(-tt(.25)*16),t,.17,R.uniform(-.9,.9),.3); put(thud(1,R.uniform(60,95),.25),t,.16,R.uniform(-.7,.7),.2)
put(np.tanh(3*thud(1,34,1.4)),72.45,.95,0,0); put(nz(ns(.12))*np.exp(-tt(.12)*45),72.45,.6,.2,0)      # the impact ...
CUT=72.62                                                     # ... then nothing
# ---- 8
S0=int(CUT*SR); mixdry,mixwet=dry,wet
def rev_ir(d=2.6): t=tt(d); return np.c_[lp(ns(d),4200)*np.exp(-t*2.4),lp(ns(d),4200)*np.exp(-t*2.4)]
for k in range(9): put(tick(k%2),78.6+k,.20,-.45,.35)
put(creak(.9,100,150),78.3,.18,.7,.5)
for s in(78.9,79.35,79.8,80.2): put(thud(1,75,.3),s,.22,.5-.3*(s-78.9),.2)
put(creak(.7,120,175),80.7,.18,-.2); put(breath(1.2,False),81.6,.14,-.3,.3)
for t in(83.4,84.0,84.7,85.3,85.9): put(scratch(.5),t,.13,-.3,.3)
put(creak(1.3,45,90),85.4,.24,.3,.6); put(swell(2.6),85.0,.30,0,.2)
x=scream(1.2); put(x*env(len(x),.002,.004),87.6,.95,0,0); put(np.tanh(3*thud(1,36,1.2)),87.6,.95); put(cluster(1.2,[466,494,698,740,1047],.002,.004,dist=4),87.6,.5)
ir=rev_ir(); ir/=np.sqrt((ir**2).sum(0)); w=np.c_[fftconvolve(wet[:,0],ir[:,0])[:N],fftconvolve(wet[:,1],ir[:,1])[:N]]
m=dry+w*.9; f=np.ones(N); a,b=int(72.72*SR),int(78.0*SR); r_=int(.10*SR); f[a-r_:a]=np.linspace(1,0,r_); f[a:b]=0   # complete silence
e=int(88.8*SR); f[e:]=0; m*=f[:,None]; m=hp(m.T,28).T if False else m
m=np.tanh(m*1.25)/np.tanh(1.25); m*=.89/np.abs(m).max(); wavfile.write(sys.argv[1],SR,(m*32767).astype(np.int16))
for i in range(0,90,5): s=m[i*SR:(i+5)*SR]; print(i,'rms dB %.1f'%(20*np.log10(np.sqrt((s**2).mean())+1e-9)),end=' | ')
