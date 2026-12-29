"""Synthesise every sound effect and the score, place the voices, and mix. usage: python mix.py"""
import json, os, zlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
D=os.path.dirname(os.path.abspath(__file__)); SR=48000
C=json.load(open(D+'/cues.json')); N=int((C['total']+.6)*SR)
R=np.random.default_rng(7); T=lambda d:np.arange(int(d*SR))/SR
def filt(x,kind,f,o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
nz=lambda d:R.standard_normal(int(d*SR))
ex=lambda t,k:np.exp(-t*k)
def osc(f,d,shape='sin'):
    f=np.broadcast_to(np.asarray(f,float),(int(d*SR),)); p=np.cumsum(f)/SR*2*np.pi
    return np.sin(p) if shape=='sin' else np.tanh(3*np.sin(p)) if shape=='sq' else np.sin(p)+.33*np.sin(2*p)+.15*np.sin(3*p)
def sweep(a,b,d,c=1): return a*(b/a)**(np.linspace(0,1,int(d*SR))**c)
def fade(x,a=.004,b=.02):
    n,m=int(a*SR),int(b*SR); x=x.copy(); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); return x
def modal(fs,ds,d,am=None):
    t=T(d); return sum((am[i] if am else 1/(i+1))*np.sin(2*np.pi*f*t+i)*ex(t,k) for i,(f,k) in enumerate(zip(fs,ds)))
def lay(*p):
    n=max(int(o*SR)+len(x) for o,x in p); y=np.zeros(n)
    for o,x in p: i=int(o*SR); y[i:i+len(x)]+=x
    return y
def bandsweep(d,f0,f1,q=.5,env=None):
    x=nz(d); n=len(x); out=np.zeros(n); B=1024; w=np.hanning(2*B)
    for i in range(0,n-2*B,B):
        u=i/n; f=f0*(f1/f0)**u; S=np.fft.rfft(x[i:i+2*B]); fr=np.fft.rfftfreq(2*B,1/SR)+1
        out[i:i+2*B]+=np.fft.irfft(S*np.exp(-(np.log(fr/f)/q)**2))*w
    return out*(env if env is not None else np.sin(np.linspace(0,np.pi,n))**1.5)
def thud(f=70,d=.45,n=.5): t=T(d); return osc(f*(1+2.2*ex(t,38)),d)*ex(t,9)+n*filt(nz(d),'low',900)*ex(t,40)
def wood(f=900,d=.13): return modal([f,f*2.42,f*4.1,f*6.3],[45,60,80,110],d)+.4*filt(nz(d),'high',2500)*ex(T(d),160)
def punch(big=0):
    d=.35+.5*big; t=T(d); return np.tanh(1.8*(thud(85-25*big,d,.2)+.9*filt(nz(d),'band',[500,4200])*ex(t,30-14*big)+.6*filt(nz(d),'low',400)*ex(t,16-7*big)))
def boing(d=.55,f=170): t=T(d); return osc(f*(1+.9*t)*(1+.35*np.sin(2*np.pi*(17-9*t)*t)*ex(t,3)),d,'x')*ex(t,5)
def crash(d=1.7):
    parts=[(0,punch(1)*1.2),(0,filt(nz(d),'band',[300,6000])*ex(T(d),4.5)*.7)]
    for i in range(34): parts.append((.02+R.random()**2*1.2,wood(R.uniform(250,1500),.12)*R.uniform(.15,.6)))
    return lay(*parts)
def bell(f,d=1.4): return modal([f,f*2.76,f*5.4,f*8.9],[3.2,5,8,12],d)
def yelp(): d=.42; return filt(osc(np.concatenate([sweep(420,1050,.12),sweep(1050,520,.30)])*(1+.05*np.sin(2*np.pi*28*T(.42))),d,'sq'),'band',[600,2600])*np.sin(np.linspace(0,np.pi,int(d*SR)))**.6
def slurp(): d=.6; e=np.sin(np.linspace(0,np.pi,int(d*SR)))**.7*(1+.8*np.sin(2*np.pi*31*T(d))); return bandsweep(d,700,3000,.28,e)*1.4
def steps(d=.7,r=9.2): return lay(*[(i/r,(thud(120,.12,.9)+wood(420,.08)[:0].sum())*.8) for i in range(int(d*r))])
def choir(d=1.8):
    t=T(d); y=sum(osc(f*(1+.006*np.sin(2*np.pi*5.2*t+k)+dt),d,'x') for k,f in enumerate([261.6,329.6,392,523.3,659.3]) for dt in(-.003,.003)); y=filt(y,'band',[350,3200]); return y*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.4)*.3+lay((.1,bell(2093)*.5),(.3,bell(2637)*.4),(.5,bell(3136)*.4))[:len(t)] if True else y
def western():  # lonely whistle
    y=[]
    for f,d in[(587,.16),(784,.16),(587,.16),(784,.16),(587,.85)]: t=T(d); y.append(fade(osc(f*(1+.012*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*4)),d)+.05*filt(nz(d),'band',[600,1800]),.015,.03))
    return np.concatenate(y)*.6
def drone(d=2.0): t=T(d); return filt(osc(55,d,'sq')+osc(55.6,d,'sq')+osc(82.4,d,'sq')*.5,'low',420)*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.3)*.5
def creak(d=.7): t=T(d); f=85+50*np.sin(2*np.pi*1.4*t)+20*R.random(); return filt(np.maximum(0,osc(f,d))**14,'band',[500,2600])*np.sin(np.linspace(0,np.pi,len(t)))*1.3
def wobble(d=2.2): t=T(d); return osc(310*(1+.22*np.sin(2*np.pi*15*t)),d,'x')*(.5+.5*np.sin(2*np.pi*15*t+1))*ex(t,1.5)*.6
def tweet(): return lay(*[(i*.16,fade(osc(sweep(R.uniform(2300,2900),R.uniform(3300,4100),.09)*(1+.04*np.sin(2*np.pi*40*T(.09))),.09),.01,.02)*.35) for i in range(8)])
gong=lambda:modal([92,184,247,311,402,523,688,871,1130,1490,1980],[.9,1,1.1,1.3,1.6,2,2.4,3,4,5,7],3.4,[1,.8,.9,.8,.7,.6,.55,.5,.4,.35,.3])*(1+.25*np.sin(2*np.pi*5*T(3.4)))+lay((0,punch()*1.2),(0,np.zeros(int(3.4*SR))))[:int(3.4*SR)]
F=dict(
 wind=lambda:bandsweep(3.6,300,500,.4)*.35, thud=lambda:thud(), shine=lambda:lay(*[(i*.05,bell(f,.9)*.35) for i,f in enumerate([2093,2637,3136,4186])]),
 whoosh=lambda:bandsweep(.26,500,2600,.55)*1.5, slurp=slurp, gulp=lambda:osc(np.concatenate([sweep(300,130,.09),sweep(150,420,.08)]),.17)*np.sin(np.linspace(0,np.pi,int(.09*SR)+int(.08*SR)))[:int(.17*SR)] if int(.09*SR)+int(.08*SR)==int(.17*SR) else thud(),
 ding=lambda:bell(1568), choir=choir, drone=drone, tick=lambda:wood(2100,.07), western=western, creak=creak, clack=lambda:wood(R.uniform(900,1500)),
 pop=lambda:osc(sweep(280,1300,.07),.07)*np.sin(np.linspace(0,np.pi,int(.07*SR))), slideup=lambda:fade(osc(sweep(420,1900,.5)*(1+.01*np.sin(2*np.pi*6*T(.5))),.5),.03,.08)*.55, slidedn=lambda:fade(osc(sweep(1700,320,.75)*(1+.012*np.sin(2*np.pi*6*T(.75))),.75),.03,.08)*.55,
 splat=lambda:lay((0,filt(nz(.25),'band',[200,1800])*ex(T(.25),22)),(0,thud(150,.2,.4)*.6)), drum=lambda:lay((0,thud(62,.8,.35)*1.2),(.15,thud(62,.8,.35))), bonk=lambda:lay((0,modal([310,790,1290],[18,28,40],.35)*1.1),(0,thud(110,.3)*.8)),
 crashlite=lambda:crash(.8)*.5, blink=lambda:wood(1900,.06)*.6, punch=lambda:punch(), boing=boing, chomp=lambda:lay((0,wood(700,.1)),(.03,filt(nz(.12),'band',[900,5000])*ex(T(.12),40)*.8),(0,thud(130,.15)*.6)), yelp=yelp,
 wind_up=lambda:fade(osc(sweep(150,900,.84,1.6)*(1+.12*np.sin(2*np.pi*np.cumsum(sweep(4,16,.84))/SR)),.84,'x')*np.linspace(.2,.7,int(.84*SR)),.02,.01), bigpunch=lambda:punch(1)*1.4, crash=crash,
 debris=lambda:lay(*[(R.random()*1.1,wood(R.uniform(300,1600),.1)*R.uniform(.1,.4)) for _ in range(16)]), tonk=lambda:modal([520,1130,1750],[16,24,34],.35)*1.1, crack=lambda:lay(*[(i*.07+R.random()*.03,filt(nz(.05),'high',1200)*ex(T(.05),90)*.7) for i in range(6)]),
 steps=steps, jump=lambda:fade(osc(sweep(220,720,.22),.22,'x'),.01,.05)*.6, slow=lambda:bandsweep(1.2,900,220,.6)*1.1, tinybell=lambda:bell(3520,1.2)*.35, squeak=lambda:fade(osc(sweep(1500,2300,.3)*(1+.03*np.sin(2*np.pi*22*T(.3))),.3,'x'),.02,.08)*.35,
 gong=gong, wobble=wobble, stretch=lambda:fade(osc(sweep(180,420,1.0)*(1+.06*np.sin(2*np.pi*23*T(1.0))),1.0,'sq'),.1,.05)*.22, tweet=tweet, ting=lambda:bell(2794,1.2)*.7, chew=lambda:lay((0,filt(nz(.1),'band',[400,2200])*ex(T(.1),35)*.6),(.1,filt(nz(.07),'band',[700,3000])*ex(T(.07),45)*.4)),
 clunk=lambda:lay((0,modal([190,470,930],[14,22,30],.4)*1.1),(0,thud(75,.35)*.9)), bubbles=lambda:lay(*[(R.random()*3,osc(sweep(f:=R.uniform(350,900),f*1.8,.06),.06)*np.sin(np.linspace(0,np.pi,int(.06*SR)))*.3) for _ in range(46)]), plate=lambda:modal([1450,3300,5200],[14,22,30],.4)*.7)
bus={k:np.zeros((N,2)) for k in('sfx','vo','mus')}
def place(b,x,t,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; a=(pan+1)*np.pi/4
    bus[b][i:i+len(x),0]+=x*g*np.cos(a)*1.414; bus[b][i:i+len(x),1]+=x*g*np.sin(a)*1.414
for e in C['events']:
    if e['k']=='vo':
        s,_=sf.read(f"{D}/vo/{e['n']}.wav"); place('vo',s/np.sqrt(np.mean(s[np.abs(s)>.03]**2))*.17,e['t'],1,{'a':-.18,'b':.18}.get(e['n'][0],0))
    else:
        R=np.random.default_rng(zlib.crc32(f"{e['n']}{e['t']:.3f}".encode())); s=F[e['n']](); s=s/(np.abs(s).max()+1e-9)
        lvl=dict(wind=.12,choir=.3,drone=.3,western=.28,slurp=.3,creak=.28,wobble=.25,bubbles=.14,tweet=.14,stretch=.14,crash=.75,bigpunch=.8,gong=.6,punch=.45,clack=.4,tick=.35,whoosh=.3,steps=.35,squeak=.2,slidedn=.22,slideup=.22,chew=.3,shine=.22,ding=.28,debris=.3,yelp=.4,ting=.3,tinybell=.18,slow=.35,wind_up=.32).get(e['n'],.42)
        place('sfx',fade(s,.001,.01),e['t'],lvl*e['g'],R.uniform(-.25,.25))
# ---------- score: plucked strings, taiko, bass ----------
def pluck(f,d=1.1,br=.5,dec=.996):
    n=int(SR/f); b=R.uniform(-1,1,n); b=np.convolve(b,np.ones(3)/3,'same')*br+b*(1-br); x=np.zeros(int(d*SR)); x[:n]=b
    a=np.zeros(n+2); a[0]=1; a[n]=-dec*.5; a[n+1]=-dec*.5; return fade(lfilter([1],a,x),.001,.05)*.6
cache={}
def note(m,d=1.1,br=.5): 
    k=(m,d,br); cache.setdefault(k,pluck(440*2**((m-69)/12),d,br)); return cache[k]
taiko=thud(58,.6,.5); tak=filt(nz(.09),'band',[900,5000])*ex(T(.09),55); shk=filt(nz(.05),'high',6000)*ex(T(.05),70)
P5=[57,60,62,64,67,69,72,74,76,79,81]  # A minor pentatonic
segs=[]
for m in C['mus']:
    if segs and segs[-1]['m']==m['m']: segs[-1]['e']=m['t']+m['d']
    else: segs.append(dict(m=m['m'],s=m['t'],e=m['t']+m['d']))
muts=[(m['t']+m['mut'][0],m['t']+m['mut'][1]) for m in C['mus'] if m.get('mut')]
R=np.random.default_rng(3)
for g in segs:
    s,e,k=g['s'],g['e'],g['m']; M=lambda x,t,v,p=0: place('mus',x,t,v,p) if t<e-.02 else None
    if k in('night','calm'):
        b=60/92; mel=[7,5,4,5,None,2,4,1,2,None,4,5,7,8,7,None]
        for i in range(int((e-s)/(b/2))+1):
            t=s+i*b/2; n=mel[i%16]
            if n is not None: M(note(P5[n],1.4,.7),t,.32,.2)
            if i%8==0: M(note(45,1.8,.8),t,.4); M(note(52,1.6,.8),t+b/4,.2)
            if i%4==2: M(note(57,.8,.8),t,.16,-.3)
    if k=='polite':  # tiptoe pizzicato
        b=60/112; mel=[4,None,5,4,None,2,None,3,4,None,6,5,None,3,2,None]; bas=[45,52,43,50]
        for i in range(int((e-s)/(b/2))+1):
            t=s+i*b/2; n=mel[i%16]
            if n is not None: M(note(P5[n]+12,.22,.6),t,.34,.25)
            if i%2==0: M(note(bas[(i//4)%4] if i%4==0 else bas[(i//4)%4]+12,.25,.8),t,.4,-.2)
            if i%4==2: M(tak,t,.07)
    if k=='tense':
        for i in range(int((e-s)/.42)+1): M(taiko,s+i*.42,.34 if i%2==0 else .2); M(note(45+(i%4==3),.5,.4),s+i*.42,.3)
    if k=='fight':
        b=60/156; riff=[0,0,3,0,4,3,2,0, 0,0,3,0,5,4,3,2]; root=[0,0,-2,-2,0,0,3,-2]
        for i in range(int((e-s)/(b/2))+1):
            t=s+i*b/2; bar=(i//8)%8; r=root[bar]
            M(note(P5[riff[i%16]]+(12 if bar%4==3 else 0)+(r if bar%2 else 0),.35,.2),t,.42,.2)
            if i%2==0: M(note(33+r+(12 if i%4==2 else 0),.4,.6),t,.6)
            if i%8 in(0,3,6): M(taiko,t,.55)
            if i%4==2: M(tak,t,.26,-.2)
            M(shk,t,.07 if i%2 else .12,.3)
            if i%32>=28: M(taiko,t+b/4,.3)
    if k=='sting':
        for i,n in enumerate([57,64,69,76]): M(note(n,2,.5),s+.62+i*.02,.45)
        M(taiko,s+.6,.7)
        for i,n in enumerate([69,72,74,76,79,81]): M(note(n,1.6,.6),s+1.7+i*.13,.28,.2)
g=np.ones(N)
for a,b in muts: g[int(a*SR):int(b*SR)]=0
w=np.hanning(1201); g=np.convolve(g,w/w.sum(),'same'); bus['mus']*=g[:,None]
# duck the score under dialogue
env=np.abs(bus['vo']).max(1); n=int(.12*SR); env=np.convolve(env,np.ones(n)/n,'same'); bus['mus']*=(1-.6*np.clip(env/.06,0,1))[:,None]
# small wooden-room reverb
t=T(.55); ir=np.stack([filt(np.random.default_rng(q).standard_normal(len(t)),'band',[250,5500])*ex(t,11) for q in(1,2)],1); ir/=np.sqrt((ir**2).sum(0))
dry=bus['sfx']+bus['vo']*1.15+bus['mus']*.62; snd=bus['sfx']*.22+bus['vo']*.1+bus['mus']*.2
wet=np.stack([fftconvolve(snd[:,c],ir[:,c])[:N] for c in(0,1)],1)
out=np.tanh((dry+wet)*1.25)*.9
sf.write(D+'/mix.wav',out,SR)
for k in bus: print(k,'rms %.3f peak %.2f'%(np.sqrt((bus[k]**2).mean()),np.abs(bus[k]).max()))
