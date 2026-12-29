"""Score (General MIDI through fluidsynth), sound effects (synthesised) and the final mix.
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
TUBA,CLAR,BANJO,PIZZ,TROM,XYL,GLOCK,ACC,HARPS,TRUMP,BASSOON,WHIS,MBOX,NYL,STR,TIMP,SAX=58,71,105,45,57,13,9,21,6,56,70,78,10,24,48,47,66
def oompah(ch,b0=0):
    tu,ba,dr=[],[],[]
    for i,(r,f,c) in enumerate(ch):
        o=b0+i*4; tu+=[(o,r,.6,100),(o+2,f,.6,92)]; ba+=[(o+1,c,.35,84),(o+1.5,c,.2,58),(o+3,c,.35,84),(o+3.5,c,.2,58)]
        dr+=[(o,36,.2,92),(o+1,40,.2,70),(o+2,36,.2,86),(o+3,40,.2,74)]+[(o+k*.5,42,.1,46+18*(k%2)) for k in range(8)]
    return tu,ba,dr
C=('C2','G2',['E4','G4','C5']);F=('F2','C3',['F4','A4','C5']);G=('G2','D2',['F4','G4','B4']);A=('A2','E2',['E4','A4','C#5'])
MEL=[(0,'G4',.5),(.5,'C5',.5),(1,'E5',1),(2,'D5',.5),(2.5,'C5',.5),(3,'A4',.9),(4,'A4',.5),(4.5,'C5',.5),(5,'F5',1),(6,'E5',.5),(6.5,'D5',.5),(7,'C5',.9),
     (8,'G5',.5),(8.5,'F#5',.5),(9,'G5',.5),(9.5,'E5',.5),(10,'C#5',1),(11,'E5',.9),(12,'D5',.5),(12.5,'E5',.5),(13,'F5',.5),(13.5,'D5',.5),(14,'B4',.5),(14.5,'D5',.5),(15,'G5',.9)]
def haircut(b): # shave and a haircut... two bits
    m=[(b,'C6',.7),(b+1,'G5',.45),(b+1.5,'G5',.45),(b+2,'A5',.8),(b+3,'G5',.8),(b+5,'B5',.6),(b+6,'C6',1.4)]
    low=[(b,'C2',.7),(b+1,'G2',.45),(b+1.5,'G2',.4),(b+2,'A2',.8),(b+3,'G2',.8),(b+5,'G2',.6),(b+6,'C2',1.4)]
    return m,low,[(b+5,[39,40],.2,115),(b+6,[39,40,49],.4,120)]
def theme(bars):
    tu,ba,dr=oompah([C,F,A,G][:bars] if bars==4 else [C,F,G]); mel=MEL if bars==4 else MEL[:12]+[(t-4,p,l) for t,p,l in MEL[18:]]
    m,l,h=haircut(bars*4)
    return [(TUBA,115,tu+[(t,p,d,110) for t,p,d in l]),(BANJO,95,ba+[(t,p,d,100) for t,p,d in m]),(CLAR,112,[(t,p,d*.85,100) for t,p,d in mel+m]),(WHIS,60,[(t,P(p)+12,d*.8,80) for t,p,d in mel]),(XYL,70,[(t,p,.3,88) for t,p,d in m]),('drum',105,dr+h)]
def pz(n,v=92,l=.25): return [(t,p,l,v) for t,p in n]
SC={x['k']:x['t'] for x in Q['sfx']}; ROM=max(3,SC['romance_stop']-SC['romance'])
MUS={ # name: (gain, bpm, parts)
 'theme':(.50,150,theme(4)),'theme_end':(.50,150,theme(3)),
 'sting_open':(.36,150,[(CLAR,110,[(t,p,d*.8,92) for t,p,d in [(0,'G4',.5),(.5,'C5',.5),(1,'E5',1),(2,'D5',.5),(2.5,'C5',.5),(3,'A4',.9),(4,'G4',.5),(4.5,'B4',.5),(5,'D5',.5),(5.5,'B4',.5),(6,'C5',1.2)]]),(TUBA,105,[(0,'C2',.6,92),(2,'F2',.6,88),(4,'G2',.6,92),(6,'C2',1,96)]),(BANJO,85,[(1,C[2],.3,80),(3,F[2],.3,80),(5,G[2],.3,80),(6,C[2],.8,88)])]),
 'sad_trombone':(.42,100,[(TROM,120,[(0,'A#3',.55,100,-.6),(.65,'A3',.55,98,-.6),(1.3,'G#3',.55,96,-.6),(1.95,'G3',1.3,100,-1.4)])]),
 'hurry':(.30,176,[(PIZZ,120,pz([(i*.5,p) for i,p in enumerate(['A3','C4','E4','C4','A3','C4','E4','C4','G#3','B3','E4','B3','G#3','B3','E4','B3','A3','C4','F4','C4','B3','D4','F4','D4','E4','F4','F#4','G4','G#4','B4','A4'])])),(BASSOON,100,[(i,p,.4,88) for i,p in enumerate(['A2','E2','A2','E2','E2','B2','E2','B2','F2','C3','G2','D3','E2','G#2','E2','A2'])]),(XYL,70,[(15,'A5',.3,90)]),('drum',70,[(i+.5,42,.1,64) for i in range(15)])]),
 'sting_dread':(.38,90,[(BASSOON,115,[(0,'E2',.4,100),(.5,'F2',.4,100),(1,'E2',1.2,104)]),(STR,70,[(1,['A#3','E4'],1.4,74)])]),
 'noon':(.42,120,[(14,115,[(0,'C4',1.4,110),(1,'C4',1.4,104),(2,'C4',2,108)]),(TIMP,80,[(0,'C2',.5,90)])]),
 'judge_march':(.40,132,[(HARPS,115,[(t,p,d,95) for t,p,d in [(0,['C4','E4','G4'],.7),(.75,'G4',.2),(1,['E4','G4','C5'],.7),(1.75,'G4',.2),(2,['G4','B4','D5'],.5),(2.5,'E5',.25),(2.75,'D5',.25),(3,['G4','B4','D5'],.7),(3.75,'B4',.2),(4,['E4','G4','C5'],1.4)]]),(TRUMP,80,[(0,'C5',.7,84),(1,'E5',.7,86),(2,'G5',1.6,90),(4,'C5',1.4,90)]),('drum',80,[(t,38,.1,v) for t,v in [(0,90),(.75,60),(1,86),(1.75,60),(2,88),(2.5,56),(2.75,60),(3,84),(3.75,60),(4,100)]])]),
 'sting_inspect':(.34,120,[(PIZZ,120,pz([(0,'E3'),(.5,'G3'),(1,'A#3'),(1.5,'C#4'),(2,'E4')]))]),
 'music_box':(.30,84,[(MBOX,120,[(t,p,.9,86) for t,p in [(0,'E5'),(.5,'G5'),(1,'C6'),(1.5,'B5'),(2,'G5'),(2.5,'E5'),(3,'A5'),(3.5,'C6'),(4,'G5'),(4.5,'E5'),(5,'D5'),(5.5,'E5'),(6,'C5')]]),(STR,55,[(0,['C4','E4','G4'],3,60),(3,['F3','A3','C4'],1,60),(4,['G3','B3','D4'],2,60),(6,['C3','G3','E4'],1.4,60)])]),
 'romance':(.26,92,[(ACC,105,[(t,p,d,84) for t,p,d in [(0,'E4',1.4),(1.5,'F4',.5),(2,'A4',1.8),(4,'G4',1.4),(5.5,'F4',.5),(6,'D4',1.8),(8,'E4',1.4),(9.5,'F4',.5),(10,'C5',2)]]),(NYL,100,[(b+k,p,.8,70) for b,ch in [(0,['A2','E3','C4']),(3,['D3','A3','F4']),(6,['G2','D3','B3']),(9,['C3','G3','E4'])] for k,p in enumerate(ch)])]),
 'sting_scheme':(.36,120,[(PIZZ,120,pz([(0,'C3'),(.5,'D#3'),(1,'F#3'),(1.5,'A3'),(2,'C4')])),(CLAR,90,[(2,'F#5',.2,84),(2.25,'G5',1,90)])]),
 'sting_evening':(.36,112,[(CLAR,110,[(0,'G4',.5,84),(.5,'C5',.5,86),(1,'E5',1,90),(2,'D5',.5,86),(2.5,'B4',.5,84),(3,'C5',1.2,88)]),(NYL,95,[(0,['C3','E3','G3'],1,74),(1,['A2','C3','E3'],1,72),(2,['G2','D3','F3'],1,72),(3,['C3','G3','E4'],1.4,76)])]),
 'button':(.44,150,[(XYL,110,[(0,'G5',.3,100),(.5,'A5',.3,100),(1,'G5',.3,100),(2,'B5',.3,104),(2.5,'C6',.6,110)]),(TUBA,115,[(0,'C2',.4,100),(1,'G2',.4,96),(2,'G2',.3,104),(2.5,'C2',.6,112)])]),
}
RIM=[(.40,150,[('drum',120,[(0,45,.2,104),(.33,41,.2,108),(1,[55,37],.6,104)])]),(.32,150,[(PIZZ,120,pz([(0,'G4'),(.5,'E4'),(1,'C4')],100)),(GLOCK,60,[(1.5,'C6',.5,80)])]),(.36,150,[(BASSOON,120,[(0,'C3',.2,100),(.5,'B2',.2,98),(1,'C3',.5,106)])]),(.40,150,[('drum',120,[(0,45,.2,104),(.33,41,.2,108),(1,[55,37],.6,104)])])]
# ---- sound effects ----
T=lambda s:np.arange(int(s*SR))/SR
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a): return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
ns=lambda s:rng.normal(size=int(s*SR))
osc=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
saw=lambda f:2*((np.cumsum(f)/SR)%1)-1
dec=lambda s,k:np.exp(-T(s)*k)
def sfx(k):
    if k=='birds':
        x=np.zeros(3*SR)
        for t in (.2,.42,.64,1.7,1.9,2.4):
            f=3000+rng.uniform(-300,500)+900*np.sin(T(.13)*50);q=osc(f)*np.hanning(len(f));i=int(t*SR);x[i:i+len(q)]+=q
        return x,.05
    if k=='snore':
        t=T(1.5);r=np.where(t<.8,np.sin(np.pi*t/.8)**1.5,0);w=np.where(t>.85,np.sin(np.pi*np.clip((t-.85)/.6,0,1)),0)
        g=bp(saw(38+14*t)+.6*ns(1.5),160,900)*(.55+.45*np.sign(np.sin(2*np.pi*27*t)));return lp(g,1500)/3*r+osc(900+500*t)*w*.10,.30
    if k in('buzz','buzz_hit'):
        L=2.5 if k=='buzz' else .75;t=T(L);f=np.full(len(t),118.) if k=='buzz' else 118+90*np.minimum(1,t*3);x=bp(saw(f)+.25*ns(L),180,5200);return x*np.minimum(1,np.minimum(t*30,(L-t)*12)),.10 if k=='buzz' else .34
    if k=='flutter': t=T(1.6);return osc(1500-520*t+170*np.sin(t*31))*np.minimum(1,(1.6-t)*4)*np.minimum(1,t*20),.10
    if k=='pop': t=T(.11);return osc(420+7000*t)*np.exp(-t*32),.40
    if k=='tick': t=T(.09);return (osc(np.full(len(t),2100.))+.5*bp(ns(.09),1500,6000))*np.exp(-t*70),.35
    if k=='doorbell':
        x=np.zeros(int(1.6*SR))
        for i,(at,f) in enumerate([(0,2093),(.11,2637),(.24,2093),(.36,2637)]):
            q=sum(a*osc(np.full(int(1.1*SR),f*m))*dec(1.1,d) for m,a,d in [(1,1,5),(2.76,.5,9),(5.4,.25,16)]);j=int(at*SR);x[j:j+len(q)]+=q*(1-.15*i)
        return x,.20
    if k in('doorcreak','creak'): t=T(.6 if k=='doorcreak' else .85);f=(210 if k=='doorcreak' else 330)+90*np.sin(t*7);return bp(saw(f)*(.5+.5*np.sign(np.sin(2*np.pi*(24+20*t)*t))),500,2600)*np.sin(np.pi*t/t[-1]),.12
    if k=='doorclose': return lp(ns(.3),380)*dec(.3,22)*3,.35
    if k=='whoosh': t=T(.28);return bp(ns(.28),500,3000)*np.sin(np.pi*t/.28)**2,.22
    if k=='slide': t=T(.45);return osc(1250-1700*t)*np.minimum(1,(.45-t)*20)*np.minimum(1,t*60),.13
    if k=='clunk':
        x=np.zeros(int(.8*SR))
        for at,g in [(0,1),(.28,.45),(.40,.2)]: q=(osc(np.full(int(.2*SR),390.))+.7*osc(np.full(int(.2*SR),880.))+.5*bp(ns(.2),300,2500))*dec(.2,34);j=int(at*SR);x[j:j+len(q)]+=q*g
        return x,.5
    if k=='heartbeat':
        x=np.zeros(int(1.0*SR))
        for at in (0,.17,.6,.77): q=osc(75-60*T(.16))*dec(.16,20);j=int(at*SR);x[j:j+len(q)]+=q[:len(x)-j]
        return x,.55
    if k=='kettle': t=T(2.0);return (osc(900+900*(t/2)**2+22*np.sin(t*44))+.3*bp(ns(2.0),2000,6000))*(t/2)**1.2*np.minimum(1,(2-t)*12),.20
    if k=='boom': t=T(1.1);return osc(95*np.exp(-t*2.5)+30)*np.exp(-t*4)+lp(ns(1.1),500)*np.exp(-t*6)*1.4,.55
    if k=='gust': t=T(1.2);return bp(ns(1.2),350,2600)*np.minimum(1,t*14)*np.exp(-t*2.6)*(1+.4*np.sin(t*23)),.36
    if k=='slidewhistle': t=T(1.7);q=t/1.7;return osc(700+900*np.sin(np.pi*q)-250*q+18*np.sin(t*38))*np.minimum(1,t*20)*np.minimum(1,(1.7-t)*9),.12
    if k=='splat': t=T(.25);return bp(ns(.25),200,1800)*np.exp(-t*24)+osc(300-700*t)*np.exp(-t*18)*.6,.45
    if k=='scratch': t=T(.42);return bp(ns(.42),700,4500)*np.abs(np.sin(2*np.pi*(3+5*t)*t))*np.minimum(1,(.42-t)*14),.35
    raise SystemExit('no sound for '+k)
st=lambda x:np.stack([x,x],1) if x.ndim==1 else x
def add(bus,x,t,g):
    i=int(t*SR);x=st(x);n=min(len(x),N-i)
    if n>0: bus[i:i+n]+=x[:n]*g
mus,fxb,vox=(np.zeros((N,2)) for _ in range(3))
with ThreadPoolExecutor(4) as ex:
    R={k:ex.submit(render,k,b,p) for k,(g,b,p) in MUS.items()};RR=[ex.submit(render,f'rim{i}',b,p) for i,(g,b,p) in enumerate(RIM)]
    R={k:v.result() for k,v in R.items()};RR=[r.result() for r in RR]
scr=next(x['t'] for x in Q['sfx'] if x['k']=='scratch');rim=0
for e in Q['sfx']:
    k,t,g=e['k'],e['t'],e['g']
    if k=='romance_stop': add(fxb,sfx('scratch')[0]/3,t,.25);continue
    if k=='ding_joke': add(mus,RR[rim%4],t,RIM[rim%4][0]*g);rim+=1;continue
    if k in MUS:
        x=R[k].copy();L={'romance':ROM,'music_box':scr-t}.get(k)
        if L: n=int(L*SR);x=x[:n];f=min(len(x),int(.05*SR));x[-f:]*=np.linspace(1,0,f)[:,None]
        add(mus,x,t,MUS[k][0]*g)
    else: x,v=sfx(k);add(fxb,x/np.abs(x).max(),t,v*g)
duck=np.ones(N)
for s in Q['says']:
    x,sr=sf.read(f"{B}/voice/{s['id']}.wav");add(vox,resample_poly(x,2,1),s['t'],1.0);duck[int(max(0,s['t']-.05)*SR):int((s['end']+.05)*SR)]=.42
w=int(.12*SR);duck=np.convolve(np.pad(duck,(w//2,w-w//2-1),'edge'),np.ones(w)/w,'valid')
ir=np.stack([ns(.35)*dec(.35,16) for _ in 'LR'],1);ir/=np.sqrt((ir**2).sum(0))   # small tiled room
wet=np.stack([fftconvolve(vox[:,i]+.5*fxb[:,i],ir[:,i])[:N] for i in (0,1)],1)
room=bp(ns(N/SR),80,500)[:N]*.0012
mix=vox*1.15+wet*.09+mus*duck[:,None]*.95+fxb*.9+room[:,None]
sf.write(B+'/mix_raw.wav',np.tanh(mix*.95),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',B+'/mix_raw.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar',str(SR),B+'/mix.wav'],check=True)
v=20*np.log10(np.sqrt((vox[np.abs(vox)>.01]**2).mean()));m=mus*duck[:,None];sp=duck<.5
print('voice rms %.1f dB, music under speech %.1f dB, peak %.2f'%(v,20*np.log10(np.sqrt((m[sp]**2).mean())),np.abs(mix).max()))
