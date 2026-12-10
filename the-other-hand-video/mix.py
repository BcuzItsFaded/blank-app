import numpy as np, soundfile as sf, json, librosa
from scipy.signal import butter, lfilter
SR=48000; DUR=100.5; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(4)
mus=np.zeros(N); mid=lambda m:440*2**((m-69)/12)
def pad(f,s,d,a):
    i0=int(s*SR); n=min(int(d*SR),N-i0)
    if n<=0: return
    tt=np.arange(n)/SR; env=np.minimum(1,tt/1.5)*np.minimum(1,(d-tt)/1.8)
    mus[i0:i0+n]+=a*env*(np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*f*1.004*tt)+0.15*np.sin(4*np.pi*f*tt))
def pl(f,s,a):
    i0=int(s*SR); n=min(int(2.5*SR),N-i0)
    if n<=0: return
    tt=np.arange(n)/SR; mus[i0:i0+n]+=a*np.exp(-tt*2.2)*(np.sin(2*np.pi*f*tt)+0.2*np.sin(4*np.pi*f*tt))
prog=[[48,55,64],[45,52,60],[41,48,57],[43,50,59]]  # C Am F G, slow
s=0;k=0
while s<DUR:
    c=prog[k%4]
    for m in c: pad(mid(m),s,6.4,0.05)
    for j,m in enumerate([c[2]+12,c[1]+12,c[2]+7,c[1]+12]): pl(mid(m),s+j*1.6+0.4,0.035)
    s+=6.4;k+=1
mus*=np.minimum(1,t/2)*np.minimum(1,(DUR-t)/3)
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
words=json.load(open('words.json')); sp=np.zeros(N,bool)
for w in words: sp[int(w['s']*SR):int((w['e']+0.3)*SR)]=True
vr=rms(voice[sp]); g=vr/rms(mus)*10**(-14/20)
env=np.where(sp,g,g*10**(3/20)); env=np.convolve(env,np.ones(7200)/7200,'same'); mus*=env
# room tone: brown-ish low noise + faint hum
b,a=butter(2,[60/(SR/2),900/(SR/2)],'band'); room=lfilter(b,a,rng.standard_normal(N)); room=room/rms(room)*vr*10**(-38/20)
room+=vr*10**(-46/20)*np.sin(2*np.pi*60*t)
# footsteps
sfx=np.zeros(N)
def foot(tm,gain=1.0):
    n=int(0.35*SR); tt=np.arange(n)/SR
    thump=np.sin(2*np.pi*(70+60*np.exp(-tt*30))*tt)*np.exp(-tt*22)
    bb,aa=butter(2,[300/(SR/2),3000/(SR/2)],'band'); scuff=lfilter(bb,aa,rng.standard_normal(n))*np.exp(-tt*45)*0.5
    x=thump+scuff; i0=int(tm*SR); m=min(n,N-i0); sfx[i0:i0+m]+=gain*x[:m]
evs=json.load(open('ev.json')); steps=[e['t'] for e in evs if e['type']=='step']
for tm in steps: foot(tm)
pk=np.abs(sfx).max(); sfx*=vr*10**(-4/20)*2.5/pk
def soft(path,tm,gn):
    x,_=librosa.load(path,sr=SR,mono=True); x=x/np.abs(x).max(); i0=max(0,int(tm*SR)-int(np.argmax(np.abs(x)))); m=min(len(x),N-i0); sfx[i0:i0+m]+=gn*vr*x[:m]
for e in evs:
    if e['type']=='pop': soft('/root/media/sfx_dl/pop_2356-preview.mp3',e['t'],0.25)
    if e['type']=='hit': soft('/root/media/sfx_dl/hit_2073-preview.mp3',e['t'],0.35)
    if e['type']=='whoosh': soft('/root/media/sfx_dl/whoosh_1485-preview.mp3',e['t'],0.5)
mix=voice+mus+room+sfx; mix/=max(1,np.abs(mix).max()/0.95)
sf.write('mix_pre.wav',mix.astype(np.float32),SR); print('steps',len(steps))
