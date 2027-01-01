"""Score (General MIDI), synthesised sound effects and the final mix.
usage: python3 audio.py <soundfont.sf2>"""
import sys,json,os,subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf, mido
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
H=os.path.dirname(os.path.abspath(__file__));B=H+'/build';SF=sys.argv[1];SR=48000;Q=json.load(open(B+'/cues.json'));rng=np.random.default_rng(9)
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


def loop(bars,L,f): return [(b*L+t,p,l,v) for b in range(bars) for t,p,l,v in f(b)]
tk=lambda pat,v=100:lambda b:[(t,n,.25,min(127,int(v*k))) for t,n,k in pat]
ROCK=[(0,36,1),(.5,42,.6),(1,38,1),(1.5,36,.7),(1.75,42,.5),(2,36,1),(2.5,42,.6),(3,38,1),(3.5,42,.7)]
WAR=[(0,'C3',1),(.5,'C3',.6),(1,'G2',.95),(1.5,'C3',.7),(2,'C3',1),(2.5,'G2',.8),(3,'G2',1),(3.5,'C3',.9)]
pad=lambda ch,L,v:lambda b:[(0,ch[b%len(ch)],L,v)]
RIFF=[(0,'E2',.4),(.5,'E2',.3),(.75,'G2',.5),(1.5,'E2',.3),(2,'A2',.5),(2.5,'G2',.3),(3,'E2',.3),(3.5,'D2',.4)]
riff=lambda o:lambda b:[(t,[P(n)+o,P(n)+o+7],l,100) for t,n,l in RIFF]
LEAD=[(0,'E5',1),(1,'G5',.5),(1.5,'A5',1.5),(3,'B5',1),(4,'A5',.5),(4.5,'G5',1),(5.5,'E5',2.5)]
MUS={
 'drone':(.34,60,[(89,96,loop(4,8,pad([['C2','G2'],['B1','F#2']],8,72))),(95,70,loop(4,8,pad([['C4','D#4','G4'],['B3','D4','F#4']],8,50))),(11,52,loop(4,8,lambda b:[(2,'G5',3,44),(5.5,'C#5',2.5,40)]))]),
 'dread':(.44,64,[(57,104,loop(8,4,lambda b:[(0,['C2','G2'],2.8,102),(3,'C#2',.9,96)])),(44,88,loop(8,4,pad([['C4','C#4'],['D4','D#4']],4,70))),(116,120,loop(8,4,lambda b:[(0,'C2',.5,118),(.75,'C2',.5,80)]))]),
 'chase':(.40,158,[(116,120,loop(12,4,tk(WAR,112))),(48,96,loop(48,1,lambda b:[(k*.25,['C4','C4','C#4','C4'][k],.2,94) for k in range(4)])),(57,90,loop(12,4,lambda b:[(0,['C2','G2'],1,108),(2.5,['C#2','G#2'],1,100)]))]),
 'morning':(.30,84,[(89,92,loop(8,4,pad([['C3','G3','E4'],['A2','E3','C4'],['F3','A3','C4'],['G3','B3','D4']],4,80))),(46,80,loop(4,8,lambda b:[(0,'G4',1,70),(1,'C5',1,74),(2,'E5',3,76),(5,'D5',1,68),(6,'B4',2,70)]))]),
 'sting':(.40,100,[(48,118,[(0,['C3','C#4','F#4','G4','C5'],1.8,116)]),(49,100,[(0,['C6','C#6'],1.4,90)]),(116,127,[(0,'C2',1,124)])]),
}
STOPS={'stop'}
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
    if k=='cheer': 
        L=3.4;t=T(L);x=0
        for j in range(16): f=rng.uniform(190,520);x=x+bp(saw(f*(1+.05*np.sin(t*rng.uniform(3,8)+j))+20*np.sin(t*2+j)),500+60*j,1500+110*j)*(.5+.5*np.sin(t*rng.uniform(2,5)+j))
        return (x/6+.8*bp(ns(L),500,3500))*env(t,L,3,.9),.24
    if k=='airhorn': return seq(1.4,[(a,sum(saw(np.full(int(d*SR),f)) for f in (466,587,698))*env(T(d),d,40,25)) for a,d in ((0,.18),(.24,.18),(.48,.7))]),.14
    if k=='powerdown': t=T(1.5);return (osc(600*np.exp(-t*2.6)+25)+.5*saw(300*np.exp(-t*2.6)+12))*np.exp(-t*1.4)+seq(1.5,[(0,bp(ns(.08),800,6000)*dec(.08,40))]),.34
    if k=='hum': t=T(3);return (osc(55+3*np.sin(t*5))+.5*osc(110+2*np.sin(t*7))+.3*lp(ns(3),200)*3)*env(t,3,1.2,1.2),.30
    if k=='ship': t=T(4.2);u=t/4.2;return (lp(ns(4.2),180)*6+osc(38+14*u)+.5*osc(76+30*u)+.25*osc(420+180*np.sin(t*6))*u)*env(t,4.2,.9,1.5),.46
    if k=='beam': t=T(2.4);return (osc(300+900*t/2.4+60*np.sin(t*60))*.4+bp(ns(2.4),2000,9000)*.4+osc(np.full(len(t),70.)))*env(t,2.4,6,2),.28
    if k=='whoosh': t=T(.6);return bp(ns(.6),400,3800)*np.sin(np.pi*t/.6)**3,.22
    if k=='stomp': t=T(.9);return osc(70*np.exp(-t*3)+30)*np.exp(-t*5)*1.6+lp(ns(.9),260)*np.exp(-t*8)*3,.62
    if k=='slam': return seq(1.0,[(0,osc(95*np.exp(-T(.7)*6)+35)*dec(.7,7)*1.6+lp(ns(.7),900)*dec(.7,22)*3),(.02,bp(ns(.3),200,2500)*dec(.3,18))]),.56
    if k=='bigslam': return seq(2.2,[(0,osc(80*np.exp(-T(2)*2)+26)*dec(2,2.6)*2+lp(ns(2),500)*dec(2,5)*4),(.01,bp(ns(.5),150,3000)*dec(.5,12)*2),(.22,lp(ns(.4),700)*dec(.4,14)*2)]),.80
    if k=='roar':
        t=T(2.2);f=72+40*np.sin(np.pi*t/2.2)+8*np.sin(t*31);x=np.tanh((saw(f)+.8*saw(f*1.51)+.7*saw(f*.5))*(1+.8*np.sin(2*np.pi*33*t))*1.4);return (bp(x,60,2600)+.7*bp(ns(2.2),300,2400)*(1+.6*np.sin(t*70)))*env(t,2.2,7,1.4),.52
    if k=='hypno': t=T(2.4);return (osc(330+30*np.sin(t*9))+osc(334-30*np.sin(t*9))+.5*osc(np.full(len(t),165.)))*env(t,2.4,1.5,1.5),.13
    if k=='vanish': t=T(1.4);return (osc(1400*np.exp(-t*2)+90)*.5+bp(ns(1.4),1500,8000)*.5)*env(t,1.4,10,2),.24
    if k=='bell': return seq(1.8,[(0,sum(tone(f,1.8,d)*g for f,g,d in ((880,1,2.2),(1766,.6,3),(2637,.35,4),(3520,.2,6))))]),.26
    if k=='creak': t=T(1.0);return bp(saw(90+60*t+14*np.sin(t*40))*(rng.random(len(t))>.25),300,2600)*np.sin(np.pi*t),.22
    if k=='bones': return seq(1.2,[(a,bp(ns(.05),600,4200)*dec(.05,80)+.5*tone(210,.05,50)) for a in (0,.09,.3,.46,.62,.8)]),.34
    if k=='screech': t=T(.9);return bp(saw(1500+700*np.sin(t*55)+600*t),900,6000)*env(t,.9,14,5),.24
    if k=='teleport': t=T(.5);return (osc(300+2600*t/.5)*(np.sin(2*np.pi*40*t)>0)+bp(ns(.5),3000,9000)*.4)*np.sin(np.pi*t/.5),.22
    if k=='whisper':
        y,_=sf.read(B+'/voice/wh1.wav');y=resample_poly(y,2,1);L=int(3.2*SR);x=0
        for j,(r,back) in enumerate(((1.0,True),(.86,False),(1.18,False),(.94,True),(1.1,False))):
            q=resample_poly(y,int(100*r),100);q=q[::-1] if back else q;q=np.pad(q,(int(j*.13*SR),0))[:L];x=x+np.pad(q,(0,L-len(q)))
        t=T(3.2);return (x+lp(ns(3.2),3000)*.02)*env(t,3.2,2,1.5),.16
    if k=='alarm': t=T(5.2);f=np.where((t*2.4)%1<.5,880.,620.);return (osc(f)+.35*osc(f*2))*((t*4.8)%1<.75)*env(t,5.2,30,.8),.13
    if k=='water': t=T(1.5);return (bp(ns(1.5),900,6500)*(.7+.3*np.sin(t*47)*np.sin(t*13))+bp(ns(1.5),300,900)*.4)*env(t,1.5,8,4),.22
    if k=='machine': t=T(6);return (lp(saw(np.full(len(t),55.)),500)*(.6+.4*np.sin(2*np.pi*3*t))+bp(ns(6),2000,6000)*(np.sin(2*np.pi*6*t)>.9))*env(t,6,2,2),.15
    if k=='steps': return seq(1.8,[(i*.21,lp(ns(.09),800)*dec(.09,50)*3) for i in range(8)]),.22
    if k=='step1': t=T(.7);return lp(ns(.7),300)*np.exp(-t*9)*3,.3
    if k=='pulse': t=T(.9);return osc(60+140*np.sin(np.pi*t/.9))*np.sin(np.pi*t/.9)+.2*bp(ns(.9),2000,5000)*np.sin(np.pi*t/.9)**4,.26
    if k in('glitch','static'): L=.9 if k=='glitch' else 1.6;t=T(L);gate=np.repeat(rng.random(int(L*40)+1),SR//40+1)[:len(t)];return (bp(ns(L),900,7000)*(gate>.45)+osc(np.repeat(rng.uniform(200,2800,int(L*18)+1),SR//18+1)[:len(t)])*(gate<.3)*.6)*env(t,L,30,8),.20
    if k=='beep': return seq(.3,[(0,tone(1320,.14,14)+tone(1980,.14,18)*.4)]),.16
    if k=='jumpscare': t=T(1.5);return seq(1.5,[(0,(bp(saw(620+30*np.sin(t*45))+saw(667+30*np.sin(t*38))+saw(911+np.zeros(len(t))),400,7000)*.6+bp(ns(1.5),1200,8000)*.7)*np.exp(-t*2.2)),(0,osc(80*np.exp(-T(1)*4)+28)*dec(1,3)*2.4)]),.72
    if k=='micfeedback': t=T(1.1);return osc(2300+60*np.sin(t*8))*np.sin(np.pi*t/1.1)**4,.09
    if k=='rumble': t=T(2.4);return (lp(ns(2.4),110)*7+osc(36+6*np.sin(t*9)))*env(t,2.4,3,1.6),.50
    if k=='chime': return seq(2.4,[(i*.11,tone(f,2,2.6)+.3*tone(f*2.76,2,6)) for i,f in enumerate((523,659,784,1047))]),.20
    if k=='fizzle': t=T(2.0);return bp(ns(2.0),1500,9000)*(rng.random(len(t))>.6)*np.exp(-t*1.4)+osc(500*np.exp(-t*1.6)+50)*np.exp(-t*1.2)*.6,.28
    if k=='count': return seq(.6,[(0,lp(ns(.25),1600)*dec(.25,30)*4+tone(120,.25,18))]),.60
    if k=='surge': t=T(1.6);u=t/1.6;return (osc(80+900*u**2)+.5*bp(ns(1.6),2000,8000)*u)*env(t,1.6,2,6),.30
    if k=='swarm': t=T(3.2);return sum(osc(f+40*np.sin(t*r)) for f,r in ((180,3),(233,5),(311,4),(392,6)))*(t/3.2)*env(t,3.2,1,4),.13
    if k=='riser': t=T(1.6);u=t/1.6;return (bp(ns(1.6),500,7000)*u**2+osc(200+1200*u**2)*u*.5)*np.minimum(1,(1.6-t)*30),.28
    if k=='end': t=T(1.2);return (osc(np.full(len(t),55.))+.6*osc(np.full(len(t),58.))+lp(ns(1.2),200)*2)*np.exp(-t*2.4),.4
    raise SystemExit('no sound for '+k)
st=lambda x:np.stack([x,x],1) if x.ndim==1 else x
def add(bus,x,t,g):
    i=max(0,int(t*SR));x=st(x);n=min(len(x),N-i)
    if n>0: bus[i:i+n]+=x[:n]*g
mus,fxb,vox=(np.zeros((N,2)) for _ in range(3))
with ThreadPoolExecutor(4) as ex: R={k:v.result() for k,v in {k:ex.submit(render,k,b,p) for k,(g,b,p) in MUS.items()}.items()}
BED={'drone','dread','chase','morning'}
ev=sorted(Q['sfx'],key=lambda e:e['t']);bt=[e['t'] for e in ev if e['k'] in BED or e['k'] in STOPS]+[Q['dur']]
for e in ev:
    k,t,g=e['k'],e['t'],e['g']
    if k=='stop': continue
    if k in MUS:
        x=R[k].copy();e2=min([q for q in bt if q>t+.02]) if k in BED else 1e9;n=int(min(len(x),(e2-t+(.35 if k in BED else 0))*SR));hard=any(abs(q['t']-e2)<.01 and q['k'] in STOPS for q in ev)
        x=x[:n];f=min(n,int((.03 if hard else .5)*SR));x[-f:]*=np.linspace(1,0,f)[:,None];add(mus,x,t,MUS[k][0]*g)
    else: x,v=sfx(k);add(fxb,x/np.abs(x).max(),t,v*g)
# night air on the planet: thin wind and something chirping that is not a cricket
for a,b in ((19.8,40),(40,43.3),(99.5,102),(105,120),(120,123.8),(157,161)):
    L=b-a;t=T(L);add(fxb,(lp(ns(L),500)*(.8+.5*np.sin(t*.7)))*env(t,L,3,3),a,.05)
    if a<150: add(fxb,osc(3100+40*np.sin(t*9))*((t*1.7)%1<.09)*(.5+.5*np.sin(t*41))*env(t,L,3,3),a,.006)
duck=np.ones(N)
for s in Q['says']:
    x,_=sf.read(f"{B}/voice/{s['id']}.wav");x=resample_poly(x,2,1);add(vox,x,s['t'],.8 if s['who']=='whisper' else 1.0);duck[int(max(0,s['t']-.05)*SR):int((s['end']+.05)*SR)]=.4
w=int(.12*SR);duck=np.convolve(np.pad(duck,(w//2,w-w//2-1),'edge'),np.ones(w)/w,'valid')
ir=np.stack([ns(.9)*dec(.9,6) for _ in 'LR'],1);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(.6*vox[:,i]+.8*fxb[:,i],ir[:,i])[:N] for i in (0,1)],1)
mix=vox*1.15+wet*.10+mus*duck[:,None]+fxb*.9*(.6+.4*duck[:,None])
sf.write(B+'/mix_raw.wav',np.tanh(mix*.95),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',B+'/mix_raw.wav','-af','loudnorm=I=-12.6:TP=-2:LRA=14,lowpass=f=15000,aresample=192000,alimiter=limit=0.66:attack=2:release=60:level=0','-ar',str(SR),B+'/mix.wav'],check=True)
m=(mus+fxb)*duck[:,None];on=duck<.45;print('voice %.1f dB, music and effects under speech %.1f dB'%(20*np.log10(np.sqrt((vox[on]**2).mean())),20*np.log10(np.sqrt((m[on]**2).mean()))))
