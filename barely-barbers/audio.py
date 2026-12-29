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

def pz(n,v=92,l=.25): return [(t,p,l,v) for t,p in n]
def arp(ch,b0,l=4,st=.5,v=78): return [(b0+i*st,ch[i%len(ch)],st*1.6,v) for i in range(int(l/st))]
def mari(bars,mel,ch,wal=1): # guitarron, vihuela and paired trumpets
    g,v=[],[]
    for i,(r,f,c) in enumerate(ch[:bars]): o=i*3; g+=[(o,r,.8,104),(o+1.5,f,.6,84)]; v+=[(o+1,c,.35,86),(o+2,c,.35,80)]
    third=lambda p:{0:4,2:3,4:3,5:4,7:4,9:3,11:3}.get((P(p))%12,4)
    return [(32,118,g),(24,110,v),(56,96,[(t,p,d*.92,98) for t,p,d in mel]),(56,84,[(t,P(p)-({0:5,2:3,4:4,5:3,7:3,9:4,11:4}.get(P(p)%12,3)),d*.92,88) for t,p,d in mel]),(48,60,[(i*3,c,2.8,58) for i,(r,f,c) in enumerate(ch[:bars])])]
C=('C2','G2',['E4','G4','C5']);F=('F2','C3',['F4','A4','C5']);G=('G2','D3',['F4','G4','B4'])
MEL=[(0,'E5',1),(1,'G5',.5),(1.5,'E5',.5),(2,'C5',1),(3,'F5',1),(4,'A5',.5),(4.5,'F5',.5),(5,'C5',1),(6,'D5',.5),(6.5,'E5',.5),(7,'F5',.5),(7.5,'D5',.5),(8,'B4',1),(9,'C5',2.6)]
def boom(b): return [('drum',118,[x for i in range(b) for o in [i*4] for x in [(o,36,.2,112),(o+1,39,.2,96),(o+1.75,36,.2,84),(o+2.5,36,.2,104),(o+3,39,.2,100)]+[(o+k*.5,42,.1,70-18*(k%2)) for k in range(8)]]),(38,110,[x for i in range(b) for x in [(i*4,'A1',.9,104),(i*4+1.75,'A1',.4,84),(i*4+2.5,['G1','F1'][i%2],1.2,100)]]),(4,76,[(i*4+k,['A3','C4','E4','G4'] if i%2==0 else ['F3','A3','C4','E4'],.3,70) for i in range(b) for k in (0,2.5)])]
DUN=[(48,120,[(0,['C3','D#3','F#3','A3','C5'],1.8,120)]),(61,110,[(0,['C3','F#3','C4'],1.6,118)]),(47,120,[(0,'C2',1,124)]),(0,90,[(0,['C2','C3','D#5','F#5'],1.8,112)])]
MUS={
 'beat':(.24,92,boom(3)),'home':(.20,84,[(4,100,[(i*4+k,c,3.4 if k==0 else .4,66) for i,c in enumerate([['C3','E4','G4','B4'],['A2','C4','E4','G4'],['F2','A3','C4','E4'],['G2','B3','D4','F4']]) for k in (0,)]),(73,70,[(0,'G5',2,66),(2,'E5',2,64),(4,'C5',3,64),(8,'A5',2,66),(10,'G5',2,64),(12,'D5',3,64)]),(48,56,[(i*4,c,3.8,56) for i,c in enumerate([['E4','G4'],['C4','E4'],['A3','C4'],['B3','D4']])])]),
 'title':(.46,168,mari(4,MEL,[C,F,G,C])),'end':(.44,168,mari(4,MEL,[C,F,G,C])),
 'dun':(.34,100,[(p,v,[(t,q,.42,w) for t,q,l,w in n]) for p,v,n in DUN]),'dundun':(.46,112,[(p,v,[(0,q,.35,100) for t,q,l,w in n]+[(.5,q,.35,106) for t,q,l,w in n]+[(1,[P(z)-1 for z in (q if isinstance(q,list) else [q])],2.2,124) for t,q,l,w in n]) for p,v,n in DUN]),
 'guitar':(.34,96,[(24,120,arp(['A2','E3','A3','C4','E4','C4'],0,3,.25,88)+arp(['G2','D3','G3','B3','D4','B3'],3,3,.25,86)+[(6,['F2','C3','F3','A3','C4'],3,92)]),(48,62,[(0,['A3','C4','E4'],3,58),(3,['G3','B3','D4'],3,58),(6,['F3','A3','C4'],3,60)]),(56,56,[(1,'E5',1.4,66),(2.5,'D5',.5,64),(3,'D5',1.5,66),(4.5,'C5',1,64),(6,'C5',3,66)])]),
 'romance':(.34,88,[(40,110,[(0,'E5',1,88),(1,'G5',1,90),(2,'F#5',.5,86),(2.5,'E5',1,88)]),(24,96,arp(['E3','B3','E4','G4'],0,3.5,.5,78))]),
 'duel':(.30,150,[(24,120,[(i*.5,['A3','C4','E4'] if i%8<4 else ['G3','B3','D4'],.3,92 if i%2==0 else 72) for i in range(16)]),(32,112,[(i,['A1','E2'][i%2],.6,98) for i in range(8)]),('drum',90,[(i*.5,39,.1,82 if i%4==1 else 52) for i in range(16)]),(56,72,[(0,'A5',.4,84),(1,'E5',.4,84),(2,'A5',.4,86),(2.5,'B5',.4,86),(3,'C6',1,90),(4,'B5',.4,86),(5,'G5',.4,84),(6,'E5',1.6,86)])]),
 'choir':(.44,80,[(52,120,[(0,['C4','E4','G4','C5'],1,100),(1,['F4','A4','C5'],1,100),(2,['C4','G4','C5','E5'],2,108)]),(19,84,[(0,['C3','C4','E4','G4'],1,80),(1,['F3','C4','F4','A4'],1,80),(2,['C2','C3','G3','C4','E4'],2,88)])]),
 'western':(.34,96,[(78,96,[(0,'A5',.22,90),(.25,'D6',.22,90),(.5,'A5',.22,90),(.75,'D6',.22,90),(1,'A5',1.5,92),(2.7,'F5',.6,84),(3.3,'G5',.6,84),(3.9,'D5',1.4,88)]),(24,100,[(0,['D3','A3','D4'],2.4,84),(2.5,['A#2','F3','D4'],2.4,84)]),(14,60,[(1,'D4',2,80)])]),
 'adios':(.28,96,mari(4,[(0,'G5',2),(2,'E5',1),(3,'F5',2),(5,'D5',1),(6,'E5',1.5),(7.5,'D5',.5),(8,'C5',1),(9,'C5',2.6)],[C,F,G,C])),
 'harp':(.26,150,[(46,110,[(i*.18,p,1.4,78) for i,p in enumerate(['C4','E4','G4','B4','D5','E5','G5','B5','C6'])])]),
 'drone':(.30,60,[(48,100,[(0,['D3','G#3'],1.4,80)]),(44,84,[(0,['D5','D#5'],1.4,64)])]),
 'ragtime':(.32,196,[(3,120,[x for i,(r,c) in enumerate([('C3',['E4','G4','C5']),('G2',['F4','B4']),('C3',['E4','G4','C5']),('G2',['F4','B4'])]*3) for x in [(i*2,r,.4,96),(i*2+1,c,.3,76)]]+[(t,p,.4,102) for b in (0,8,16) for t,p in [(b,'E5'),(b+.5,'F5'),(b+1,'E5'),(b+1.5,'G5'),(b+2.5,'D5'),(b+3,'B4'),(b+4,'C5'),(b+4.5,'E5'),(b+5.5,'G5'),(b+6,'A5'),(b+6.5,'G5'),(b+7,'E5')]]),(58,84,[(i*2,['C2','G2'][i%2],.6,90) for i in range(12)]),('drum',60,[(i,42 if i%2 else 37,.1,64) for i in range(24)])]),
}
T=lambda s:np.arange(int(s*SR))/SR
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a): return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
ns=lambda s:rng.normal(size=int(s*SR))
osc=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
saw=lambda f:2*((np.cumsum(f)/SR)%1)-1
dec=lambda s,k:np.exp(-T(s)*k)

def crowd(L,f,sd,mod=5): # wordless human voices from pulses through vowel filters
    x=np.zeros(int(L*SR));t=T(L)
    for j,h in enumerate(f): g=h*(1+.03*np.sin(2*np.pi*mod*t+j))*(1+sd*t/L);q=saw(g);x+=(bp(q,500,900)+.6*bp(q,1000,1500)+.25*bp(q,2300,2900))*np.clip((t-j*.05)*12,0,1)
    return x*np.minimum(1,(L-t)*5)
def seq(L,items):
    x=np.zeros(int(L*SR))
    for at,q in items: i=int(at*SR);q=q[:max(0,len(x)-i)];x[i:i+len(q)]+=q
    return x
def tone(f,s,k): return osc(np.full(int(s*SR),float(f)))*dec(s,k)
def sfx(k):
    if k=='zap': t=T(.45);return bp(ns(.45),900,8000)*(rng.random(len(t))>.55)*np.exp(-t*5)+.3*saw(np.full(len(t),100.))*np.exp(-t*7),.32
    if k=='boom': t=T(1.5);return osc(90*np.exp(-t*2.4)+28)*np.exp(-t*3)*1.2+lp(ns(1.5),700)*np.exp(-t*4.5)*2,.6
    if k=='portal_hum': t=T(3.2);return (osc(110+8*np.sin(t*5))+.6*osc(165+9*np.sin(t*4))+.3*osc(440+60*np.sin(t*7)))*np.minimum(1,t*3)*np.minimum(1,(3.2-t)*.8),.09
    if k in('ting','shine'): return seq(1.3,[(i*.07,tone(f,1.0,5)+.4*tone(f*2.76,1.0,9)) for i,f in enumerate([2093] if k=='ting' else [1568,2093,2637,3136])]),.18
    if k=='awk': return seq(.55,[(i*.12,tone(4200,.04,60)*np.sin(T(.04)*900)) for i in range(4)]),.07
    if k=='whoosh': t=T(.32);return bp(ns(.32),400,3200)*np.sin(np.pi*t/.32)**2,.26
    if k=='swirl': t=T(1.25);return bp(ns(1.25),300,2400)*np.sin(np.pi*t/1.25)+.5*osc(300+900*t+120*np.sin(t*26))*np.sin(np.pi*t/1.25),.28
    if k=='slap': return bp(ns(.12),700,6000)*dec(.12,45)+.4*tone(180,.12,40),.34
    if k=='creak_soft': t=T(1.1);return bp(saw(260+60*np.sin(t*6)),500,2000)*np.sin(np.pi*t/1.1),.05
    if k=='gasp': t=T(.5);return bp(ns(.5),900,4200)*np.sin(np.pi*np.minimum(1,t/.45))**2,.22
    if k=='thud': return lp(ns(.4),260)*dec(.4,14)*3+tone(70,.4,14),.5
    if k=='snips': return seq(1.0,[(i*.075,(bp(ns(.05),2600,10000)*dec(.05,75)+.35*tone(4300+300*(i%3),.05,70))*(1 if i%2 else .7)) for i in range(13)]),.22
    if k=='sob': return seq(1.5,[(i*.34,crowd(.3,[330-i*18,262-i*12,415-i*20],-.18,9)) for i in range(4)]),.17
    if k=='pop': t=T(.11);return osc(420+7000*t)*np.exp(-t*32),.36
    if k=='buzz': t=T(2.4);return bp(saw(np.full(len(t),118.))+.25*ns(2.4),180,5200)*np.minimum(1,np.minimum(t*30,(2.4-t)*12)),.08
    if k=='slam': return seq(.9,[(0,lp(ns(.4),900)*dec(.4,16)*2.4+tone(82,.4,12)),(.09,bp(ns(.2),300,2500)*dec(.2,25)*.6)]),.62
    if k=='groan': return crowd(.85,[104,131,156],-.28,4),.2
    if k=='sigh': t=T(.6);return bp(ns(.6),500,1900)*np.sin(np.pi*t/.6)**1.0*np.exp(-t*2),.14
    if k=='blip': t=T(.22);return osc(1300-5000*t)*np.exp(-t*12),.3
    if k=='fly': t=T(1.3);return bp(saw(205+25*np.sin(t*9)+12*np.sin(t*31)),300,3000)*(.4+.6*np.sin(np.pi*t/1.3)),.05
    raise SystemExit('no sound for '+k)
st=lambda x:np.stack([x,x],1) if x.ndim==1 else x
def add(bus,x,t,g):
    i=max(0,int(t*SR));x=st(x);n=min(len(x),N-i)
    if n>0: bus[i:i+n]+=x[:n]*g
mus,fxb,vox=(np.zeros((N,2)) for _ in range(3))
with ThreadPoolExecutor(4) as ex: R={k:v.result() for k,v in {k:ex.submit(render,k,b,p) for k,(g,b,p) in MUS.items()}.items()}
sc=[x['t'] for x in Q['scenes']]+[Q['dur']];mt=sorted(x['t'] for x in Q['sfx'] if x['k'] in MUS and x['k'] not in('harp',))
LONG={'beat':5.0,'home':12,'duel':3.2,'adios':9,'ragtime':6.0,'western':3.4}
for e in Q['sfx']:
    k,t,g=e['k'],e['t'],e['g']
    if k in MUS:
        x=R[k].copy();end=min([q for q in sc if q>t+.2]+[1e9]) if k in LONG else 1e9;L=min(LONG.get(k,1e9),end-t,(min([q for q in mt if q>t+.3]+[1e9])-t+.05))
        if k=='beat': L=min(L,4.55)
        n=min(len(x),int(min(L,60)*SR));x=x[:n];f=min(n,int(.1*SR));x[-f:]*=np.linspace(1,0,f)[:,None];add(mus,x,t,MUS[k][0]*g)
    else: x,v=sfx(k);add(fxb,x/np.abs(x).max(),t,v*g)
duck=np.ones(N)
for s in Q['says']:
    x,_=sf.read(f"{B}/voice/{s['id']}.wav");add(vox,resample_poly(x,2,1),s['t'],1.0);duck[int(max(0,s['t']-.05)*SR):int((s['end']+.05)*SR)]=.38
w=int(.12*SR);duck=np.convolve(np.pad(duck,(w//2,w-w//2-1),'edge'),np.ones(w)/w,'valid')
ir=np.stack([ns(.4)*dec(.4,14) for _ in 'LR'],1);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(vox[:,i]+.4*fxb[:,i],ir[:,i])[:N] for i in (0,1)],1)
send=np.full(N,.05)
for a,b in zip(Q['scenes'],sc[1:]):
    if a['k']=='mx': send[int(a['t']*SR):int(b*SR)]=.13   # tiled room rings more than the paper one
mix=vox*1.15+wet*send[:,None]+mus*duck[:,None]+fxb*.9*(.6+.4*duck[:,None])
sf.write(B+'/mix_raw.wav',np.tanh(mix*.95),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',B+'/mix_raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),B+'/mix.wav'],check=True)
m=mus*duck[:,None];print('voice %.1f dB, music under speech %.1f dB'%(20*np.log10(np.sqrt((vox[np.abs(vox)>.01]**2).mean())),20*np.log10(np.sqrt((m[duck<.45]**2).mean()))))
