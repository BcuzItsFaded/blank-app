"""Score (General MIDI), synthesised sound effects and the final mix.
usage: python3 audio.py <soundfont.sf2>"""
import sys,json,os,subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf, mido
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
H=os.path.dirname(os.path.abspath(__file__));B=H+'/build';SF=sys.argv[1];SR=48000;Q=json.load(open(B+'/cues.json'));rng=np.random.default_rng(4)
N=int((Q['dur'])*SR)
# ---- music: notes are (start beat, pitch or chord, length, velocity) ----
NM={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
P=lambda s:NM[s[:-1]]+12*(int(s[-1])+1)
def render(name,bpm,parts,tail=1.2):
    m=mido.MidiFile(ticks_per_beat=480);ev=[]
    for ch,(prog,vol,notes) in enumerate(parts):
        ch=9 if prog=='drum' else (ch if ch<9 else ch+1)
        if prog!='drum': ev.append((0,0,mido.Message('program_change',channel=ch,program=prog)))
        ev.append((0,0,mido.Message('control_change',channel=ch,control=7,value=vol)))
        for t,p,l,v,*b in notes:
            for q in (p if isinstance(p,(list,tuple)) else [p]):
                q=P(q) if isinstance(q,str) else q; a=int(t*480);z=int((t+l)*480)
                ev+= [(a,2,mido.Message('note_on',channel=ch,note=q,velocity=v)),(z,1,mido.Message('note_off',channel=ch,note=q))]
            if b: # pitch slide over the note
                for i in range(13): ev.append((int((t+l*i/12)*480),1,mido.Message('pitchwheel',channel=ch,pitch=int(np.clip(b[0]*4096*i/12,-8191,8191)))))
                ev.append((int((t+l)*480)+8,0,mido.Message('pitchwheel',channel=ch,pitch=0)))
    tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)));last=0
    for t,_,x in sorted(ev,key=lambda e:(e[0],e[1])): tr.append(x.copy(time=t-last));last=t
    tr.append(mido.MetaMessage('end_of_track',time=int(tail*bpm/60*480)))
    m.save(f'{B}/m_{name}.mid');subprocess.run(['fluidsynth','-ni','-q','-g','.7','-r',str(SR),'-F',f'{B}/m_{name}.wav',SF,f'{B}/m_{name}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    x,_=sf.read(f'{B}/m_{name}.wav');return x/np.abs(x).max()


sq=80;bell=10
def loop(bars,L,f): return [(b*L+t,p,l,v) for b in range(bars) for t,p,l,v in f(b)]
TUNE=[(0,'C5'),(.5,'E5'),(1,'G5'),(1.5,'E5'),(2,'A5'),(2.5,'G5'),(3,'E5'),(3.5,'D5'),(4,'F5'),(4.5,'A5'),(5,'C6'),(5.5,'A5'),(6,'G5'),(6.5,'E5'),(7,'D5'),(7.5,'B4')]
MINOR={'E5':'D#5','A5':'G#5','E6':'D#6','B4':'A#4'}
CH=[['C4','E4','G4'],['A3','C4','E4'],['F3','A3','C4'],['G3','B3','D4']]
def game(bars,dr=1,mn=0,ml=.42): # the game's jingle; the horror cues are the same tune gone wrong
    q=lambda p:MINOR.get(p,p) if mn else p
    P_=[(sq,78,loop(bars,8,lambda b:[(t,q(p),ml,96) for t,p in TUNE])),(81,56,loop(bars*4,2,lambda b:[(0,['C3','A2','F2','G2'][b%4],.9,96),(1,['C3','A2','F2','G2'][b%4],.45,84)])),(sq,40,loop(bars*4,2,lambda b:[(k*.25,CH[b%4][k%3],.2,70) for k in range(8)]))]
    if dr: P_.append(('drum',84,loop(bars*8,1,lambda b:[(0,36 if b%2==0 else 38,.1,96),(.5,42,.1,70)])))
    return P_
CL=lambda ps,l,v=92:[(0,ps,l,v)]
MUS={
 'happy':(.27,138,game(5)),'tense':(.24,76,game(2,0,1,.8)+[(48,80,CL(['C3','D#3','F#3'],16,64))]),
 'night':(.30,52,[(89,96,loop(3,8,lambda b:[(0,['C3','G3','D#4'],7.8,78),(4,['G#2','C4','F#4'],4,70)])),(bell,60,loop(3,8,lambda b:[(t*2,MINOR.get(p,p),1.8,64) for t,p in TUNE[:4]])),(44,60,loop(3,8,lambda b:[(2,['F#5','G5'],5,58)]))]),
 'drone':(.34,50,[(43,110,loop(3,8,lambda b:[(0,['C2','C#2'],8,84)])),(44,70,loop(3,8,lambda b:[(3,['C5','C#5','F#5'],4,56)])),(95,70,loop(3,8,lambda b:[(0,['C3','F#3'],8,66)]))]),
 'mystery':(.30,92,[(11,96,loop(5,4,lambda b:[(i*.5,p,.9,76) for i,p in enumerate(['C5','D#5','F#5','B4','D5','F5','A#4','C#5'])])),(48,70,loop(5,4,lambda b:[(0,[['C3','D#3'],['C#3','E3'],['C3','F#3'],['B2','F3'],['C3','D#3']][b],4,70)])),(47,80,loop(5,4,lambda b:[(0,'C2',1,72)]))]),
 'dread':(.46,60,[(57,110,loop(3,4,lambda b:[(0,['C2','C#2'],2.8,108+b*4)])),(52,104,loop(3,4,lambda b:[(0,['C3','D#3','G3'] if b%2==0 else ['C#3','E3','G#3'],4,92)])),(47,110,loop(3,4,lambda b:[(0,'C2',.5,112),(.5,'C2',.5,90),(2,'C2',.5,104)])),(48,92,loop(3,4,lambda b:[(0,['C4','F#4','B4'],4,78)]))]),
 'warp':(.36,104,[(sq,60,loop(4,8,lambda b:[(t,P(MINOR.get(p,p))-12,.36,84) for t,p in TUNE])),(38,96,loop(16,2,lambda b:[(k*.5,['C2','C2','C3','C#2'][k],.4,100) for k in range(4)])),(52,84,loop(4,8,lambda b:[(0,['C4','D#4','F#4'],8,80)])),('drum',84,loop(16,2,lambda b:[(0,36,.1,108),(1.5,36,.1,90),(1,40,.1,86)]))]),
 'portal':(.34,120,[(98,90,loop(8,2,lambda b:[(k*.25,['C5','D#5','G5','B5'][k%4],.5,80) for k in range(8)])),(48,86,loop(4,4,lambda b:[(0,['C3','D#3','G3'] if b%2==0 else ['G#2','C3','D#3'],4,80)])),(47,90,loop(16,1,lambda b:[(0,'C2',.4,90+b%4*5)]))]),
 'morning':(.27,96,[(24,96,loop(8,4,lambda b:[(k*.5,[['C3','G3','C4','E4'],['F3','A3','C4','F4'],['G3','B3','D4','G4'],['C3','G3','C4','E4']][b%4][k%4],.9,78) for k in range(8)])),(73,76,loop(2,16,lambda b:[(t*2,p,.95,74) for t,p in TUNE[:8]])),(48,60,loop(8,4,lambda b:[(0,[['E4','G4'],['F4','A4'],['D4','G4'],['E4','G4']][b%4],4,60)]))]),
 'mbox':(.34,66,[(bell,120,loop(3,8,lambda b:[(t,P(MINOR.get(p,p))+12,.9,88-(b*6)) for t,p in TUNE]))]),
 'fanfare':(.30,150,[(sq,96,[(0,'G4',.3,100),(.33,'C5',.3,100),(.66,'E5',.3,100),(1,'G5',.7,104),(1.75,'E5',.3,96),(2,'G5',1.6,106)]),(81,70,[(0,'C3',.9,96),(1,'E3',.9,96),(2,'C3',1.6,100)])]),
 'jingle_bad':(.26,96,[(sq,90,[(0,'G4',.3,96,-1),(.33,'C5',.3,96,-1),(.66,'D#5',.3,96,-2),(1,'F#5',1.8,100,-4)]),(48,90,[(0,['C3','C#3','F#3'],2.6,84)])]),
 'jingle_end':(.42,84,[(sq,96,[(0,'G4',.3,100),(.33,'C5',.3,100),(.66,'D#5',.3,100,-1),(1,'F#5',2.2,104,-7)]),(14,80,[(3,['C3','F#3'],2.5,88)])]),
 'sting':(.40,100,[(48,120,CL(['C3','C#4','F#4','G4','C5'],1.6,122)),(61,100,CL(['C3','F#3'],1.2,112)),(47,120,CL('C2',1,122))]),
 'scare':(.80,100,[(48,127,CL(['C5','C#5','D5','F#5','G5','G#5'],2,127)),(40,127,CL(['B5','C6','C#6','F6'],2,127)),(57,124,CL(['C2','C#2','F#2'],2,127)),(52,120,CL(['C5','C#5','F#5'],2,127)),(47,127,CL(['C2','F2'],1,127)),('drum',127,[(0,49,.3,127),(0,36,.3,127)])]),
}
STOPS={'stop','scare'}
T=lambda s:np.arange(int(s*SR))/SR
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a): return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
ns=lambda s:rng.normal(size=int(s*SR))
osc=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
saw=lambda f:2*((np.cumsum(f)/SR)%1)-1
dec=lambda s,k:np.exp(-T(s)*k)


def seq(L,items):
    x=np.zeros(int(L*SR))
    for at,q in items: i=int(at*SR);q=q[:max(0,len(x)-i)];x[i:i+len(q)]+=q
    return x
def tone(f,s,k): return osc(np.full(int(s*SR),float(f)))*dec(s,k)
env=lambda t,L,a=8,b=8:np.minimum(1,np.minimum(t*a,(L-t)*b))
def sfx(k):
    if k=='ding': return seq(.9,[(i*.09,tone(f,.7,7)+.3*np.sign(tone(f,.7,9))) for i,f in enumerate([1047,1319,1568])]),.16
    if k=='squeak': t=T(.3);return seq(.42,[(0,osc(1300+900*np.sin(np.pi*t/.3)+90*np.sin(t*90))*np.sin(np.pi*t/.3)),(.2,.7*osc(1700+500*np.sin(np.pi*T(.2)/.2))*np.sin(np.pi*T(.2)/.2))]),.20
    if k=='glitch': return seq(.4,[(i*.045,np.sign(osc(np.full(int(.04*SR),rng.uniform(200,3000))))*.6+ns(.04)*.3) for i in range(8)]),.13
    if k=='flicker': return seq(2.5,[(a,bp(saw(np.full(int(.12*SR),120.)),200,5000)*(rng.random(int(.12*SR))>.3)*dec(.12,14)) for a in (0,.08,.45,.8,.9,1.3,1.7,1.85,2.3)]),.16
    if k=='zap': t=T(.6);return bp(ns(.6),900,9000)*(rng.random(len(t))>.55)*np.exp(-t*4)+.4*saw(np.full(len(t),100.)+30*np.sin(t*60))*np.exp(-t*5),.30
    if k=='morph': t=T(1.2);return osc(90+900*(t/1.2)**2+60*np.sin(t*50))*env(t,1.2,6,20)+bp(ns(1.2),300,3000)*(t/1.2)**2,.30
    if k=='growl': t=T(1.5);return lp(saw(48+9*np.sin(t*7))*(1+.7*np.sin(2*np.pi*27*t)),900)*env(t,1.5,4,3)+.5*lp(ns(1.5),500)*env(t,1.5,3,3),.38
    if k=='riser': t=T(1.7);return (bp(ns(1.7),300,4000)*.6+osc(120+260*(t/1.7)**2)+.6*osc(127+280*(t/1.7)**2))*(t/1.7)**2*np.minimum(1,(1.7-t)*30),.30
    if k=='powerdown': t=T(.9);return saw(180*np.exp(-t*3.4)+20)*np.exp(-t*2.6),.26
    if k in('whisper','eyes'):
        L=2.4 if k=='whisper' else 1.2;t=T(L);x=0
        for j in range(4): a=np.repeat(rng.random(int(L*7)+2),SR//7)[:len(t)];a=np.convolve(a,np.ones(2400)/2400,'same');x=x+bp(ns(L),900+j*600,1900+j*900)*a**2
        return x*env(t,L,2,2)+(0 if k=='whisper' else .15*tone(2093,1.2,3)),.24
    if k=='shimmer': return seq(2.4,[(i*.13,tone(rng.choice([1568,1865,2093,2489,3136]),1.0,4)) for i in range(11)]),.13
    if k=='hum': t=T(2.0);return (osc(np.full(len(t),70.))+.6*osc(np.full(len(t),105.))+.3*osc(np.full(len(t),211.)))*env(t,2.0,2,2),.18
    if k=='turnsnap': return seq(.5,[(i*.012,bp(ns(.06),900,6000)*dec(.06,60)*rng.uniform(.5,1)) for i in range(12)])+0,.42
    if k=='alarm': return seq(1.9,[(i*.32,np.sign(osc(np.full(int(.16*SR),[880.,622.][i%2])))*env(T(.16),.16,80,80)) for i in range(6)]),.085
    if k=='blip': t=T(.2);return osc(1300-5000*t)*np.exp(-t*12),.25
    if k=='blip2': return np.sign(tone(988,.09,20))*dec(.09,20)+.6*np.pad(tone(1319,.05,20),(int(.04*SR),0)),.12
    if k=='click': return seq(.1,[(0,bp(ns(.03),1500,8000)*dec(.03,120)),(.05,tone(300,.04,60))]),.26
    if k=='heart': return seq(4.6,[(i*1.1+o,tone(52,.28,14)*g+lp(ns(.28),130)*dec(.28,18)*g) for i in range(4) for o,g in ((0,1),(.24,.7))]),.50
    if k=='knock': return seq(.95,[(i*.26,(lp(ns(.2),700)*dec(.2,30)*3+tone(165,.2,28)+.5*tone(320,.2,38))) for i in range(3)]),.62
    if k=='creak': t=T(1.2);return bp(saw(150+70*np.sin(t*4)+25*np.sin(t*19))*(rng.random(len(t))>.2),500,2600)*env(t,1.2,4,4),.13
    if k=='static': t=T(.5);return bp(ns(.5),700,9000)*np.exp(-t*3),.18
    if k=='gasp': t=T(.5);return bp(ns(.5),900,4200)*np.sin(np.pi*np.minimum(1,t/.45))**2,.24
    if k=='stretch': t=T(1.0);return bp(saw(90+240*t+30*np.sin(t*40)),300,2200)*env(t,1.0,3,5),.12
    if k=='count': return seq(1.0,[(i*.05,np.sign(tone(500+i*42,.03,30))) for i in range(13)]+[(.68,np.sign(tone(330,.3,8)))]),.09
    if k=='vibrate': t=T(.75);return lp(saw(np.full(len(t),155.)),900)*((t%.375)<.27)*env(t,.75,40,40),.22
    if k=='rumble': t=T(4.0);return (lp(ns(4.0),110)*6+osc(34+5*np.sin(t*2)))*env(t,4.0,.8,.8),.55
    if k=='steps': return seq(1.8,[(i*.21,lp(ns(.09),800)*dec(.09,50)*3) for i in range(8)]),.20
    if k=='bones': return seq(1.6,[(a,bp(ns(.05),600,4200)*dec(.05,80)+.5*tone(210,.05,50)) for a in (0,.09,.3,.62,.7,.98,1.05,1.2,1.34)]),.34
    if k=='press': return seq(1.1,[(0,tone(110,.5,8)*1.4),(0,bp(ns(.05),800,6000)*dec(.05,60)),(.06,tone(1568,.9,5)),(.14,tone(2093,.9,5))]),.36
    if k=='dissolve': return seq(3.6,[(rng.uniform(0,2.6),tone(rng.choice([1319,1568,1976,2349,2637,3136,3951]),.9,6)*rng.uniform(.3,1)) for i in range(60)]),.24
    if k=='roar':
        t=T(2.6);f=70+40*np.sin(np.pi*t/2.6)+8*np.sin(t*31);x=np.tanh((saw(f)+.8*saw(f*1.51)+.7*saw(f*.5))*(1+.8*np.sin(2*np.pi*33*t))*1.4);x=bp(x,60,2600)+.7*bp(ns(2.6),300,2400)*(1+.6*np.sin(t*70));return x*env(t,2.6,7,1),.60
    if k=='ring': t=T(1.6);return osc(np.full(len(t),3700.))*np.exp(-t*1.8),.05
    if k=='rattle': return seq(1.7,[(i*.085,bp(ns(.04),700,3500)*dec(.04,70)+.4*tone(420+40*(i%3),.04,60)) for i in range(19)]),.22
    if k=='crack': return seq(.45,[(a,bp(ns(.06),1100,9000)*dec(.06,70)) for a in (0,.03,.09,.13,.21,.3)]),.40
    if k=='crackle': return seq(3.2,[(rng.beta(2.2,1.6)*3.0,bp(ns(.06),900,8000)*dec(.06,70)*rng.uniform(.25,1)) for i in range(80)]),.36
    if k=='rise2': t=T(2.6);u=t/2.6;return (lp(ns(2.6),260)*5*u+osc(40+34*u)+.35*bp(ns(2.6),900,3000)*u**3+.4*osc(300+500*u**2)*u**2)*np.minimum(1,(2.6-t)*40)*u,.52
    raise SystemExit('no sound for '+k)
st=lambda x:np.stack([x,x],1) if x.ndim==1 else x
def add(bus,x,t,g):
    i=max(0,int(t*SR));x=st(x);n=min(len(x),N-i)
    if n>0: bus[i:i+n]+=x[:n]*g
mus,fxb,vox=(np.zeros((N,2)) for _ in range(3))
with ThreadPoolExecutor(4) as ex: R={k:v.result() for k,v in {k:ex.submit(render,k,b,p) for k,(g,b,p) in MUS.items()}.items()}
R['scare']=R['scare']*dec(len(R['scare'])/SR,1.3)[:len(R['scare']),None] if len(R['scare']) else 0
BED={'happy','tense','night','drone','mystery','dread','warp','portal','morning','mbox'}   # beds run until the next bed or a stop
ev=sorted(Q['sfx'],key=lambda e:e['t']);bt=[e['t'] for e in ev if e['k'] in BED or e['k'] in STOPS]+[Q['dur']]
for e in ev:
    k,t,g=e['k'],e['t'],e['g']
    if k=='stop': continue
    if k in MUS:
        x=R[k].copy();e2=min([q for q in bt if q>t+.02]) if k in BED else 1e9;n=int(min(len(x),(e2-t+(.35 if k in BED else 0))*SR));hard=any(abs(q['t']-e2)<.01 and q['k'] in STOPS for q in ev)
        x=x[:n];f=min(n,int((.03 if hard else .5)*SR));x[-f:]*=np.linspace(1,0,f)[:,None];add(mus,x,t,MUS[k][0]*g)
    else: x,v=sfx(k);add(fxb,x/np.abs(x).max(),t,v*g)
duck=np.ones(N)
for s in Q['says']:
    x,_=sf.read(f"{B}/voice/{s['id']}.wav");x=resample_poly(x,2,1);add(vox,x,s['t'],.85 if s['who'] in('res','rootx') else 1.0);duck[int(max(0,s['t']-.05)*SR):int((s['end']+.05)*SR)]=.4
w=int(.12*SR);duck=np.convolve(np.pad(duck,(w//2,w-w//2-1),'edge'),np.ones(w)/w,'valid')
ir=np.stack([ns(.9)*dec(.9,6) for _ in 'LR'],1);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(.6*vox[:,i]+.8*fxb[:,i],ir[:,i])[:N] for i in (0,1)],1)
mix=vox*1.15+wet*.10+mus*duck[:,None]+fxb*.9*(.6+.4*duck[:,None])
sf.write(B+'/mix_raw.wav',np.tanh(mix*.95),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',B+'/mix_raw.wav','-af','loudnorm=I=-14:TP=-2:LRA=14,lowpass=f=15000,aresample=192000,alimiter=limit=0.66:attack=2:release=60:level=0','-ar',str(SR),B+'/mix.wav'],check=True)
m=(mus+fxb)*duck[:,None];on=duck<.45;print('voice %.1f dB, music and effects under speech %.1f dB'%(20*np.log10(np.sqrt((vox[on]**2).mean())),20*np.log10(np.sqrt((m[on]**2).mean()))))
