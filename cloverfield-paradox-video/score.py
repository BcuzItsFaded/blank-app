# horror score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=146.6; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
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
gone=at(0,'Earth has')+.05; wr=at(1,'horribly'); ov=at(7,'overloads'); beg=at(26,'desperately'); roarA=at(27,'rises')+.4; roarB=E(30)+.35; cut=roarB+2.3; ej=at(22,'ejecting'); mo=at(27,'enormous')-.15
# ---- music beds
D=36.71; slow=1+.25*np.sin(2*np.pi*.11*t)
dark=env([(0,.4),(gone-.05,.95),(gone,.0),(gone+1.3,0),(7.6,.7),(wr,1),(13,.6),(27,1),(36.4,.55),(38,1),(50,1),(58,1.05),(70,.9),(78,.8),(87,.5),(88.5,.12),(93.4,.25),(95,1.1),(104,1),(105,.35),(110,.35),(116,.15),(118.8,.4),(beg-.03,.9),(beg,0),(125.4,0),(mo-.1,.25),(mo+.5,1.15),(130.5,.9),(135.6,.55),(139,1.1),(cut-.02,1.3),(cut,0),(DUR,0)])*slow
mus=tones([D,D*1.002*1.5,D*2,D*2*1.0595],dark*.9)
mus+=tones([D*8*1.0595,D*8,D*12.1],env([(0,0),(8,.0),(28,.2),(37,.3),(38,.05),(44,.4),(51,.22),(58,.4),(70,.18),(78,.3),(87,0),(95,.35),(105,0),(131,.3),(135,.4),(136,.05),(139,.35),(cut-.02,.6),(cut,0),(DUR,0)])*(.5+.5*np.sin(2*np.pi*.23*t))*.35)
mus+=tones([146.83,185,220,293.66],env([(0,0),(87.3,0),(88.6,.5),(89.7,.5),(90.1,.1),(91.9,.2),(92.3,.6),(95,.25),(95.1,0),(103.5,0),(105,.4),(108.2,.35),(115.4,.2),(117,.75),(118.6,.45),(119.3,.1),(beg,0),(DUR,0)])*.5)
rumble=filt(rng.standard_normal(N),90)*env([(0,.4),(gone,.9),(gone+.02,0),(8,.6),(36,1),(38.5,1.4),(50,.8),(87,.4),(95,1),(104,.4),(119,.4),(beg,0),(125.5,0),(mo,2.2),(131,1),(139,1.8),(cut-.02,2.6),(cut,0),(DUR,0)]); mus+=rumble[:,None]*1.1
# pulse: ticking sub ostinato through tension scenes
for a,b,st,g in [(13.6,31.2,.5,.35),(32.1,36,.4,.5),(38.5,50.2,.45,.45),(95,104,.36,.6),(108.7,118.6,.5,.35),(126.2,135.4,.45,.6),(139,roarB,.4,.7)]:
    k=a
    while k<b: x=tt(.22); i=int(k*SR); n=min(len(x),N-i); mus[i:i+n]+=((np.sin(2*np.pi*(55+40*np.exp(-x*50))*x)*np.exp(-x*17)*g)[:n])[:,None]; k+=st
# ---- cues from the script
for tm,d in [(gone,1.5),(wr,2),(at(5,'tear'),1.7),(ov,2.2),(at(11,'worms')-.15,1.5),(at(12,'loses')+.75,1),(at(16,'crashed')+.1,1.2),(at(17,'transported')+.65,1.3),(at(24,'return')-.1,1.3),(roarB,1.8),(mo,1.2)]: put(riser(d),tm-d,.8)
for tm,g in [(gone,1.2),(wr,1.1),(S(2)-.3,.6),(S(3)+.5,.7),(S(3)+1,.8),(S(3)+1.5,.7),(at(5,'tear'),.9),(ov,1.6),(at(8,'their')+.6,.6),(S(9)+.2,.8),(at(11,'worms')-.15,1.1),(at(12,'loses')+.75,1),(at(13,'alive')-.3,.6),(at(14,'missing')-.2,.7),(at(16,'crashed')+.1,1.2),(at(17,'transported')+.65,.9),(S(21)-.4,.9),(S(22)+.3,.8),(S(22)+.9,.8),(ej,1.4),(S(24)+1.1,.8),(mo,1.3),(roarA,1.2),(at(28,'even'),.8),(S(30),1),(S(30)+1.4,1),(roarB,1.5)]: put(boom(),tm,g)
put(filt(noise(1.2),500,'high')*np.exp(-tt(1.2)*9),gone,.5); put(crackle(.7),gone-.25,.9)
x=tt(16.4); f=48+34*(x/16.4)**2; hum=filt(2*((np.cumsum(f)/SR)%1)-1,420)*(.1+.9*(x/16.4)**1.8); put(hum[:int((27.7-19.4)*SR)],19.4,.55); y=tt(ov-32); f=60+130*(y/y[-1])**3; put(filt(2*((np.cumsum(f)/SR)%1)-1,700)*(y/y[-1])**2,32,.75)
put(alarm(E(8)-S(8)+5),S(8)-.2,.13); put(alarm(2.7),57.4,.1); put(alarm(6.2),S(21)-.4,.13); put(alarm(2.2),ej-.1,.05)
scr=at(8,'screaming')
for i,(o,d) in enumerate([(0,.8),(.85,.7),(1.6,.8)]): put(filt(scream(d),900),scr+o,1.1,.4)
put(scream(1.0),S(9)+.35,.42); put(crackle(4.6),S(9)-.1,.7); put(crackle(1.6),ov-.8,.8); put(crackle(2.2),S(12),.45); put(crackle(1.2),at(5,'tear'),.6)
k=51.0
while k<70: q=(k-51)/19; put(heart(),k,.55+.75*q); k+=1.02-.42*q
sq=np.zeros(int(1.6*SR))
for i in range(60): j=rng.integers(0,len(sq)-3000); m=2600; sq[j:j+m]+=np.sin(2*np.pi*np.cumsum(np.linspace(rng.uniform(250,700),rng.uniform(150,900),m))/SR)*np.hanning(m)*.4
put(filt(sq+filt(noise(1.6),[400,1800],'band')*.35*np.exp(-tt(1.6)*2),2200),at(11,'worms')-.1,.6)
w=at(13,'writes')
for i in range(17): d=.1; put(filt(noise(d),[1500,5200],'band')*np.hanning(int(d*SR)),w+i*.17,.35)
for i in range(6): put(filt(noise(.05),1800)*np.exp(-tt(.05)*90),S(13)+.2+i*.52,1.2)
for i in range(4): z=tt(.16); put(np.sin(2*np.pi*(1250 if i<3 else 1760)*z)*np.hanning(len(z)),S(14)+.3+i*.55,.16)
put(static(1.6),at(15,'receive')-.1,.35); put(static(S(17)-S(16)),S(16)-.1,.07); put(static(.6),S(16)-.15,.35); put(static(4.4),S(26)+.2,.08); put(static(.7),beg-.3,.5)
for i in (0,.7): put(gun(),S(21)+.9+i,1.0)
z=tt(3.2); put(filt(noise(3.2),[250,3800],'band')*np.exp(-z*1.15)*np.minimum(1,z/.05),ej,1.2)
z=tt(2.4); put(filt(noise(2.4),[300,1800],'band')*(.4+.4*rng.random(1)[0])*np.sin(np.pi*z/2.4),89.9,.35)
for i in range(5): z=tt(1.4); put(np.sin(2*np.pi*[294,370,440,587,740][i]*z)*np.exp(-z*3.4),at(25,'solved')-.1+i*.09,.13)
z=tt(3.2); put(filt(noise(3.2),[200,900],'band')*np.hanning(len(z)),S(27)-.3,.35)
put(roar(2.3),roarA,1.25); put(roar(1.1),S(28)+1.2,.25); put(roar(1.0),S(30)+1.2,.35); put(roar(cut-roarB+.02),roarB,1.7)
evs=json.load(open('ev.json')); last={}
for e in evs:
    k=e['type']; 
    if k=='whoosh': put(whoosh(),e['t']-.12,.5,rng.uniform(-.5,.5))
    elif k=='hit' and e['t']-last.get(k,-9)>.12: z=tt(.22); put(np.sin(2*np.pi*(90+160*np.exp(-z*60))*z)*np.exp(-z*22)+filt(noise(.22),2500)*np.exp(-z*60)*.5,e['t'],.5)
    elif k=='pop': z=tt(.12); put(np.sin(2*np.pi*(300+500*z/.12)*z)*np.exp(-z*32),e['t'],.25)
    last[k]=e['t']
# ---- hard silence at the end, tiny room reverb on fx
ir=noise(1.3)*np.exp(-tt(1.3)*5.5); ir/=np.sqrt((ir**2).sum()); from scipy.signal import fftconvolve
for c in (0,1): fx[:,c]+=.28*fftconvolve(fx[:,c],np.roll(ir,c*37))[:N]
q=int(cut*SR); fx[q:]*=np.exp(-np.arange(N-q)/SR*60)[:,None]; mus[q:]=0
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-7/20)*(1-duck*.52))[:,None]
fx*=(vr/rms(fx)*10**(-7/20)*(1-duck*.5))[:,None]
mix=voice[:,None]*1.0+mus+fx; mix=np.tanh(mix/np.abs(voice).max()*.8)/.8
mix/=np.abs(mix).max()/.95; sf.write('mix_pre.wav',mix.astype(np.float32),SR)
bed=(mus+fx).mean(1); print('bed under voice dB',round(20*np.log10(rms(bed[sp])/vr),1),'gaps',round(20*np.log10(rms(bed[~sp])/vr),1),'cut',round(cut,2))
