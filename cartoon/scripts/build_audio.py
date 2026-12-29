"""script/episode.json -> public/audio/mix.wav + src/timeline.json (Kokoro voices, phoneme lip-sync, synthesized SFX + music)."""
import os
os.environ.setdefault('HF_HUB_DISABLE_XET','1')
import json, pathlib, hashlib, pickle, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from fractions import Fraction
R=pathlib.Path(__file__).resolve().parent.parent; SR=48000; FPS=30
ep=json.loads((R/'script/episode.json').read_text()); rng=np.random.default_rng(7)
CACHE=R/'.voice-cache'; CACHE.mkdir(exist_ok=True); _p=None
def pipe(text,voice,speed):
    # cached Kokoro takes: [(audio, [(start,end,phonemes)])]
    global _p
    f=CACHE/(hashlib.sha1(f'{text}|{voice}|{speed}'.encode()).hexdigest()+'.pkl')
    if f.exists(): return pickle.loads(f.read_bytes())
    if _p is None:
        from kokoro import KPipeline
        _p=KPipeline(lang_code='a',repo_id='hexgrad/Kokoro-82M')
    out=[(r.audio.numpy(),[(t.start_ts,t.end_ts,t.phonemes) for t in r.tokens or []]) for r in _p(text,voice=voice,speed=speed)]
    f.write_bytes(pickle.dumps(out)); return out
V={}
for c in 'ɑaæʌAI': V[c]='A'
for c in 'ɛeiɪəᵊɜɝY': V[c]='E'
for c in 'ɔoOW': V[c]='O'
for c in 'uʊwɹQ': V[c]='U'
for c in 'mbp': V[c]='M'
for c in 'fv': V[c]='F'
for c in 'lnðθtdɾT': V[c]='L'
for c in 'szʃʒʤʧkɡhjŋ': V[c]='S'
V['Y']='O'
def voice(b):
    v=ep['voices'][b['who']]; aud=[];vis=[];words=[];off=0.
    for a,toks in pipe(b.get('say',b['text']),voice=v['kokoro'],speed=v['speed']):
        for t0,t1,phon in toks:
            if t0 is None or t1 is None or not phon: continue
            ph=[c for c in phon if c in V]
            if not ph: continue
            w=np.array([2. if V[c] in 'AEOU' else 1. for c in ph]); e=np.cumsum(w)/w.sum(); s=np.r_[0,e[:-1]]; d=t1-t0
            vis+=[[off+t0+x*d,off+t0+y*d,V[c]] for c,x,y in zip(ph,s,e)]
            words.append([off+t0,off+t1])
        aud.append(a);off+=len(a)/24000
    a=np.concatenate(aud); f=Fraction(2/v['pitch']).limit_denominator(100); a=resample_poly(a,f.numerator,f.denominator); k=1/v['pitch']
    lo=max(0,words[0][0]*k-.06); hi=min(len(a)/SR,words[-1][1]*k+.12)
    a=a[int(lo*SR):int(hi*SR)]
    if v.get('robot'):
        t=np.arange(len(a))/SR; a=.62*a+.4*a*np.sin(2*np.pi*95*t)
        for d,g in((.006,.5),(.011,.35)): n=int(d*SR); a[n:]+=g*a[:-n]
    a=a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.13; a=np.tanh(a*1.3)/1.3
    fd=int(.01*SR); a[:fd]*=np.linspace(0,1,fd); a[-fd:]*=np.linspace(1,0,fd)
    return a,[[round(x*k-lo,3),round(y*k-lo,3),c] for x,y,c in vis]
t=0.; cues={};lines={};clips=[]
for b in ep['beats']:
    if 'gap' in b: t+=b['gap']
    elif 'cue' in b: cues[b['cue']]=round(t,3); t+=b['dur']
    else:
        a,vis=voice(b); d=len(a)/SR; n=int(SR/FPS); env=[round(float(min(1,np.sqrt(np.mean(a[i:i+n]**2))*5)),2) for i in range(0,len(a),n)]
        lines[b['id']]=dict(who=b['who'],text=b['text'],start=round(t,3),end=round(t+d,3),vis=[[round(x+t,3),round(y+t,3),c] for x,y,c in vis],env=env)
        clips.append((t,a)); t+=d
total=t; N=int(total*SR); C=cues; L=lines
vox=np.zeros(N+SR);fx=np.zeros(N+SR);mus=np.zeros(N+SR)
def put(bus,at,a,g=1.):
    i=int(at*SR); a=a[:max(0,len(bus)-i)]; bus[i:i+len(a)]+=a*g
for at,a in clips: put(vox,at,a)
T=lambda d:np.arange(int(d*SR))/SR
def bp(a,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),a)
noise=lambda d:rng.standard_normal(int(d*SR))
def bell(f,d=1.4): x=T(d);return sum(g*np.sin(2*np.pi*f*m*x)*np.exp(-x*k) for m,g,k in((1,.5,3),(2,.2,5),(3.01,.12,7)))
def whoosh(d=.45): x=T(d);return bp(noise(d),300,2600)*np.sin(np.pi*x/d)**2*.6
def step(): x=T(.09);return (np.sin(2*np.pi*95*x)*.6+bp(noise(.09),500,1800)*.5)*np.exp(-x*45)
def boing(): x=T(.9);f=170+110*np.exp(-x*2)*np.sin(2*np.pi*9*x)+90*x;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*3.5)*.6
def slam(): x=T(.35);return (np.sin(2*np.pi*70*x)*np.exp(-x*14)+bp(noise(.35),200,3000)*np.exp(-x*32)*.8)*.9
def crash():
    o=np.zeros(int(1.3*SR))
    for i in range(9):
        q=T(.5);f=rng.uniform(500,2600);c=sum(np.sin(2*np.pi*f*m*q) for m in(1,1.47,2.09))*np.exp(-q*rng.uniform(9,20))*.18; put(o,i*.07+rng.uniform(0,.04),c)
    put(o,0,slam(),.7);return o
def cricket():
    o=np.zeros(int(.3*SR))
    for i in range(3): q=T(.05); put(o,i*.07,np.sin(2*np.pi*4300*q)*np.sin(np.pi*q/.05)*.16)
    return o
def scratch(): x=T(.32);return bp(noise(.32),900,4500)*np.abs(np.sin(2*np.pi*5*x))*.6
def pop(): x=T(.09);return np.sin(2*np.pi*(350+3500*x)*x)*np.exp(-x*30)*.6
def gasp(): x=T(.35);return bp(noise(.35),700,3500)*(x/.35)**1.5*.35
S=lambda at,a,g=1.:put(fx,at,a,g)
S(.25,whoosh(.5),.6);S(.75,boing(),.4);S(2.15,whoosh(.4),.5)
for i in range(11): S(.25+i*.3205,step(),.2+.025*i)
p=C['press'];S(p+.35,whoosh(.3),.3);S(p+.85,pop(),.8);S(p+.95,bell(659),.55);S(p+1.35,bell(523,1.8),.55)
S(L['L4']['start']-.12,pop(),.4);S(C['gasp']+.05,gasp(),1.);S(C['gasp']+.1,bell(196,.9),.5)
S(L['L8']['end']+.1,scratch(),.5);S(C['flash'],whoosh(.7),.8)
for i in range(8): S(L['L9']['start']+i*.42,step(),.3)
S(C['sneak']+.15,pop(),.7);S(C['sneak']+.95,crash(),.7)
for i in range(4): S(C['stare']+.5+i*.52,cricket(),.8)
S(C['store']-.2,whoosh(.5),.8);S(C['store']+1.25,slam(),.8)
S(C['reveal'],whoosh(.4),.6);S(C['reveal']+.45,boing(),.75);S(L['L13']['start']-.1,pop(),.4)
S(C['iris'],whoosh(.8),.4);S(C['end']+.1,boing(),.4);S(C['end']+.7,bell(659),.4);S(C['end']+1.05,bell(523),.4)
# music: original plucked comedy vamp
def pluck(m,d=.5,br=1.):
    f=440*2**((m-69)/12);x=T(d);return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(5+3*h))/h**(1.6/br) for h in range(1,7))*.3
def vamp(a,b,bpm,ch,mel,g=1.):
    q=30/bpm;i=0
    while a+i*q<b:
        at=a+i*q;c=ch[(i//8)%len(ch)]
        if i%4==0: put(mus,at,pluck(c[0]-12 if i%8==0 else c[2]-24,.6),g)
        if i%4==2:
            for n in c: put(mus,at,pluck(n+12,.22),.35*g)
        m=mel[i%len(mel)]
        if m: put(mus,at,pluck(m,.4,1.3),.6*g)
        i+=1
F=[[48,52,55],[57,60,64],[53,57,60],[55,59,62]]
M=[76,0,79,76,0,72,74,0, 72,0,76,0,69,0,0,0, 77,0,76,77,0,81,0,77, 74,0,71,74,79,0,0,0]
sc=L['L8']['end']+.12
vamp(0.05,sc,126,F,M); vamp(C['flash']+.3,C['sneak']+.95,96,[[45,48,52],[44,47,52]],[69,0,72,0,71,0,68,0,69,0,0,0,64,0,0,0],.9)
vamp(C['store']+.1,C['reveal'],108,[[50,53,57],[55,59,62],[48,52,55],[57,61,64]],[0,77,0,76,74,0,0,72, 0,74,0,71,0,0,67,0],.6)
vamp(C['iris'],total-1.4,150,F,M); 
for n in(48,60,64,67,72): put(mus,total-1.35,pluck(n,1.3),.8)
fl=int(.03*SR);j=int(sc*SR);mus[j-fl:j]*=np.linspace(1,0,fl);mus[j:int((C['flash']+.28)*SR)]=0
j=int((C['sneak']+.95)*SR);mus[j:int((C['store']+.08)*SR)]=0
j=int(C['reveal']*SR);mus[j:int((C['iris']-.01)*SR)]=0
e=np.convolve(np.abs(vox),np.ones(4800)/4800,'same');duck=1-.62*np.clip(e*18,0,1)
mix=vox*1.15+fx*.5+mus*.3*duck; mix=mix[:N];mix/=max(1,np.abs(mix).max()/.95)
raw=CACHE/'raw.wav'; sf.write(raw,np.stack([mix,mix],1),SR,subtype='PCM_16')
import subprocess; subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af','loudnorm=I=-16:TP=-1.5','-ar',str(SR),str(R/'public/audio/mix.wav')],check=True)
(R/'src/timeline.json').write_text(json.dumps(dict(title=ep['title'],fps=FPS,duration=round(total,3),cues=cues,lines=lines)))
print('total',round(total,2));print(cues)
for k,l in L.items(): print(k,l['who'],l['start'],l['end'],len(l['vis']))
