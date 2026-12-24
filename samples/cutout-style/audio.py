"""Soundtrack, cue times and per-frame mouth shapes. usage: audio.py <voice_wav_dir> <out_dir>"""
import sys, json, numpy as np, soundfile as sf
src, out = sys.argv[1:3]
SR, FPS = 24000, 12
rng = np.random.default_rng(4); T = lambda d: np.arange(int(d*SR))/SR
V = {n: sf.read(f'{src}/{n}.wav')[0] for n in ('b1','w1','g1','b2a','b2b','b2c','w2')}
D = {n: len(a)/SR for n,a in V.items()}
s, c = {}, {}
s['b1']=2.35; s['w1']=s['b1']+D['b1']+.5; c['walt']=s['w1']-.2
s['g1']=s['w1']+D['w1']+.5; c['gus']=s['g1']-.25
c['shake']=s['g1']+D['g1']+.35; c['slot']=c['shake']+.6; c['bea']=c['slot']+1.4
s['b2a']=c['bea']+.2; s['b2b']=s['b2a']+D['b2a']+.35; s['b2c']=s['b2b']+D['b2b']+.35
s['w2']=s['b2c']+D['b2c']+.7; c['group']=s['w2']-.25
c['turn']=s['w2']+D['w2']+.15; c['flash']=c['turn']+1.4; DUR=round((c['flash']+1.9)*FPS)/FPS
mix=np.zeros(int(SR*DUR)); N=round(DUR*FPS)
def put(a,t,g=1.):
    i=int(t*SR); a=a[:len(mix)-i]; mix[i:i+len(a)]+=a*g
mouth={w:['rest']*N for w in ('bea','walt','gus')}; who={'b':'bea','w':'walt','g':'gus'}
for n,a in V.items():
    t0=s[n]; put(a,t0,.95)
    for f in range(int(t0*FPS), int((t0+D[n])*FPS)+1):
        i=max(0,int((f/FPS-t0)*SR)); w=a[i:i+SR//FPS]
        if len(w)<400: continue
        r=np.sqrt((w**2).mean()); p=abs(np.fft.rfft(w*np.hanning(len(w)))); b=(p*np.fft.rfftfreq(len(w),1/SR)).sum()/p.sum()
        mouth[who[n[0]]][f]='rest' if r<.03 else 'ee' if b>2700 else 'small' if r<.08 else 'oh' if b<1150 else 'wide' if r>.16 else 'open'
t=T(DUR); mix+=(np.sin(2*np.pi*60*t)+.4*np.sin(2*np.pi*120*t))*.010*(t<c['flash'])
def step(): d=T(.08); return np.sin(2*np.pi*(190-700*d)*d)*np.exp(-50*d)
for k in range(8): put(step(),.2+k/4,.35)
def tone(f,d,dec): x=T(d); return np.sin(2*np.pi*f*x)*np.exp(-dec*x)
def chirp(t0):
    for k in range(3): x=T(.07); put(np.sin(2*np.pi*(3000+9000*x)*x)*np.sin(np.pi*x/.07),t0+k*.11,.035)
for k in (.5,4.2,8.1): chirp(k)
def pluck(m,t0,g=.13): x=T(.5); f=440*2**((m-69)/12); put((np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x)+.2*np.sin(6*np.pi*f*x))*np.exp(-9*x),t0,g)
for i,m in enumerate((55,62,59,62,57,62,54,55)): pluck(m,.1+i*.25)   # original walk-in tune
put(tone(988,.5,7),c['shake'],.2); put(tone(1319,.7,6),c['shake']+.14,.2)
for k in range(7): put(rng.normal(size=1200)*np.hanning(1200),c['slot']+.1+k*.11,.10)
x=T(1.9)
for f in (110,116.5,164.8): put(np.sin(2*np.pi*f*x)*np.sin(np.pi*x/1.9),c['turn']-.2,.07)
n=rng.normal(size=1200)*np.exp(-T(.05)*70); put(n,c['flash'],.4); put(n,c['flash']+.09,.3)
mix=np.tanh(mix*1.1); sf.write(f'{out}/mix.wav',mix*.9/abs(mix).max(),SR)
json.dump({'fps':FPS,'dur':DUR,'mouth':mouth,'spans':{n:[s[n],s[n]+D[n]] for n in s},'cue':c},open(f'{out}/timeline.json','w'))
print(round(DUR,2),{k:round(v,2) for k,v in {**s,**c}.items()})
