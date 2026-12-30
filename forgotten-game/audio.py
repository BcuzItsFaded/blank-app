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


def loop(bars,L,f): return [(b*L+t,p,l,v) for b in range(bars) for t,p,l,v in f(b)]
GAME=[(0,'C5'),(.5,'D#5'),(1,'F5'),(1.5,'D#5'),(2,'G5'),(3,'F#5'),(3.5,'D#5'),(4,'C5'),(5,'G4'),(5.5,'A#4'),(6,'C5')] # the board's tune
UP={'D#5':'E5','F#5':'F5','A#4':'B4','G#4':'A4','D#4':'E4'}
kal=lambda b,o=0,v=84:[(t,P(p)+o,.9,v) for t,p in GAME]
tk=lambda pat,v=100:lambda b:[(t,n,.3,min(127,int(v*k))) for t,n,k in pat]
FAR=[(0,'C3',1),(.75,'C3',.6),(1.5,'G2',.8),(2.5,'C3',.7),(3,'G2',.9)]
WAR=[(0,'C3',1),(.5,'C3',.6),(1,'G2',.95),(1.5,'C3',.7),(1.75,'C3',.6),(2,'C3',1),(2.5,'G2',.8),(3,'G2',1),(3.25,'G2',.7),(3.5,'C3',.9)]
pad=lambda ch,L,v:lambda b:[(0,ch[b%len(ch)],L,v)]
DK=[['C3','G3','D#4'],['G#2','D#3','C4'],['F2','C3','G#3'],['G2','D3','B3']];JOY=[['C3','G3','E4'],['F3','A3','C4'],['G3','B3','D4'],['C3','G3','E4']]
MUS={
 'movie':(.20,128,[(4,90,loop(3,8,lambda b:[(t,p,.45,88) for t,p in [(0,'E5'),(.5,'G5'),(1,'C6'),(2,'A5'),(2.5,'G5'),(3,'E5'),(4,'F5'),(4.5,'A5'),(5,'G5'),(6,'D5'),(7,'G4')]])),(32,84,loop(12,2,lambda b:[(0,['C3','A2','F2','G2'][b%4],.8,90),(1,['G2','E2','C3','D3'][b%4],.8,80)])),('drum',70,loop(24,1,lambda b:[(0,36 if b%2==0 else 38,.1,80),(.5,42,.1,60)]))]),
 'night':(.20,60,[(89,90,loop(2,8,pad([['C3','G3'],['G#2','D#3']],8,64))),(11,60,loop(2,8,lambda b:[(2,'G5',3,50),(5,'D#5',3,46)]))]),
 'mystery':(.32,84,[(108,110,loop(6,8,lambda b:kal(b))),(48,66,loop(6,8,pad(DK,8,60))),(47,60,loop(6,8,lambda b:[(0,'C2',1,64)]))]),
 'tense':(.30,96,[(44,84,loop(16,4,lambda b:[(0,['C4','C#4'] if b%2==0 else ['B3','D4'],4,76)])),(116,84,loop(16,4,tk(FAR,74))),(108,80,loop(8,8,lambda b:kal(b,-12,70)))]),
 'drums':(.36,92,[(116,112,loop(14,4,tk(FAR,92))),(43,80,loop(7,8,pad([['C2'],['C#2']],8,74))),(75,64,loop(4,16,lambda b:[(2,'G5',3,64,),(5,'F#5',1,60),(6,'D#5',5,64)]))]),
 'chase':(.42,150,[(116,122,loop(14,4,tk(WAR,112))),(48,96,loop(56,1,lambda b:[(k*.25,['C4','C4','D#4','C4'][k] if (b//4)%2==0 else ['C4','C4','C#4','B3'][k],.2,92) for k in range(4)])),(57,94,loop(7,8,lambda b:[(0,['C3','G3'],1.5,100),(4,['C#3','G#3'],1.5,100)]))]),
 'village':(.32,58,[(91,96,loop(5,8,pad([['C3','F#3','B3'],['C#3','G3','C4']],8,74))),(75,84,loop(5,8,lambda b:[(1,'C5',2,70),(3.5,'D#5',.5,62),(4,'C#5',3,66)])),(116,60,loop(5,8,lambda b:[(0,'C2',.4,80),(4,'C2',.4,60)]))]),
 'dread':(.42,66,[(57,104,loop(8,4,lambda b:[(0,['C2','G2'],2.6,104),(3,'C#2',.9,96)])),(52,98,loop(8,4,lambda b:[(0,[['C3','D#3','G3'],['C#3','E3','G#3']][b%2],4,90)])),(116,120,loop(8,4,lambda b:[(0,'C2',.5,120),(.5,'C2',.5,92),(2,'C2',.5,112)]))]),
 'nightmare':(.34,72,[(98,84,loop(12,4,lambda b:[(k*.5,['C5','F#5','B4','F5','C#5','G5','A#4','E5'][k],.6,74) for k in range(8)])),(44,84,loop(6,8,lambda b:[(0,['C4','C#4','F#4'],8,72)])),(52,84,loop(6,8,pad([['C3','F#3'],['B2','F3']],8,76)))]),
 'hope':(.34,84,[(108,110,loop(4,8,lambda b:[(t,P(UP.get(p,p)),.9,88) for t,p in GAME])),(48,88,loop(8,4,pad([['C3','G3','E4'],['F3','A3','C4']],4,74))),(73,70,loop(4,8,lambda b:[(0,'E5',2,66),(2,'G5',2,68),(4,'C6',4,70)]))]),
 'temple':(.30,64,[(52,96,loop(6,8,pad([['C3','G3','C4'],['A#2','F3','D4']],8,74))),(108,90,loop(6,8,lambda b:kal(b,0,66))),(14,60,loop(6,8,lambda b:[(0,'C3',5,60)]))]),
 'battle':(.36,112,[(116,118,loop(20,4,tk(WAR,98))),(52,96,loop(10,8,pad([['C3','G3','D#4'],['G#2','D#3','C4']],8,88))),(48,92,loop(80,1,lambda b:[(k*.5,['C4','D#4'][k] if (b//4)%2==0 else ['C4','D4'][k],.4,84) for k in range(2)])),(57,88,loop(10,8,lambda b:[(0,'C3',2,92),(2,'D#3',1,90),(3,'F3',1,90),(4,'G3',3,96)]))]),
 'escape':(.36,126,[(48,104,loop(5,16,lambda b:[(t,p,l,98) for t,p,l in [(0,'E5',1.5),(1.5,'F5',.5),(2,'G5',2),(4,'A5',1.5),(5.5,'G5',.5),(6,'E5',2),(8,'F5',1.5),(9.5,'A5',.5),(10,'C6',2),(12,'B5',2),(14,'G5',2)]])),(61,92,loop(20,4,pad(JOY,3.8,86))),(116,112,loop(20,4,tk(WAR,84))),(108,90,loop(40,2,lambda b:[(k*.5,['C5','E5','G5','E5'][k],.4,80) for k in range(4)])),(43,96,loop(20,4,lambda b:[(0,['C2','F2','G2','C2'][b%4],3.8,90)]))]),
 'morning':(.27,92,[(24,96,loop(9,4,lambda b:[(k*.5,[['C3','G3','C4','E4'],['F3','A3','C4','F4'],['G3','B3','D4','G4'],['C3','G3','C4','E4']][b%4][k%4],.9,78) for k in range(8)])),(108,92,loop(4,8,lambda b:[(t,P(UP.get(p,p)),.9,70) for t,p in GAME])),(48,60,loop(9,4,pad(JOY,4,58)))]),
 'keeper':(.44,70,[(57,120,[(0,['C2','G2'],3.4,118)]),(52,110,[(0,['C3','D#3','F#3'],4,104)]),(116,127,[(0,'C2',.5,127),(.25,'C2',.5,96),(2,'G1',.6,118)])]),
 'sting':(.40,100,[(48,120,[(0,['C3','C#4','F#4','G4','C5'],1.6,120)]),(57,100,[(0,['C3','F#3'],1.2,110)]),(116,127,[(0,'C2',1,124)])]),
 'win':(.38,126,[(14,96,[(0,['C5','G5'],3,96)]),(46,110,[(i*.12,p,1.5,92) for i,p in enumerate(['C5','E5','G5','C6','E6','G6'])]),(48,96,[(0,['C4','E4','G4','C5'],3,96)])]),
 'win2':(.46,126,[(61,110,[(0,['C4','E4','G4'],.45,104),(.5,['C4','E4','G4'],.45,104),(1,['F4','A4','C5'],.9,108),(2,['G4','C5','E5'],3,116)]),(48,100,[(2,['C4','G4','E5'],3,104)]),('drum',100,[(2,49,1,110)]),(116,120,[(0,'C3',.3,110),(.5,'C3',.3,110),(1,'G2',.3,118),(2,'C3',.5,124)])]),
 'scare':(.01,100,[(48,1,[(0,'C3',.2,20)])]),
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
    knock=lambda f,g=1:(tone(f,.13,34)+.6*tone(f*2.3,.13,50)+.5*bp(ns(.13),700,5000)*dec(.13,70))*g
    if k=='doorbell': return seq(2.2,[(0,tone(659,1.2,3)+.4*tone(1318,1.2,5)),(.45,tone(523,1.5,2.6)+.4*tone(1046,1.5,5))]),.22
    if k=='dice': return seq(1.4,[(a,knock(rng.uniform(420,900),g)) for a,g in ((.02,.6),(.1,.7),(.2,.6),(.33,1),(.39,.7),(.52,.8),(.66,1),(.73,.6),(.84,.7),(.93,.9),(1.0,.5))]),.34
    if k=='shake': return seq(1.0,[(i*.068+rng.uniform(0,.02),knock(rng.uniform(500,1100),rng.uniform(.4,1))) for i in range(13)]),.22
    if k=='dicedrop': return seq(.8,[(a,knock(f)) for a,f in ((0,480),(.14,560),(.29,430),(.38,600))]),.36
    if k=='woodpop': t=T(.25);return osc(220+500*t/.25)*np.exp(-t*16)+.5*bp(ns(.25),600,3000)*np.exp(-t*50),.30
    if k=='hop': return seq(1.4,[(i*.21,knock(300+i*30,.9)) for i in range(6)]),.24
    if k=='chime': return seq(2.6,[(i*.11,tone(f,2,2.6)+.3*tone(f*2.76,2,6)) for i,f in enumerate((523,622,784,1047))]),.17
    if k=='rustle': t=T(2.4);return bp(ns(2.4),1200,8000)*(.35+.65*np.abs(np.sin(t*7+2*np.sin(t*3))))*env(t,2.4,2,1.2)*(rng.random(len(t))>.25),.17
    if k=='tvoff': t=T(.5);return osc(9000*np.exp(-t*9)+60)*np.exp(-t*7)+bp(ns(.5),2000,9000)*np.exp(-t*30),.14
    if k=='bugs': t=T(2.2);return bp(ns(2.2),2500,9000)*(np.sin(2*np.pi*31*t)>.75)*env(t,2.2,3,3)+.2*osc(np.full(len(t),3900.))*(np.sin(2*np.pi*17*t)>.2)*env(t,2.2,3,3),.13
    if k=='jungleair': return seq(3,[(a,osc(f+400*np.sin(np.pi*T(.22)/.22)+120*np.sin(T(.22)*110))*np.sin(np.pi*T(.22)/.22)) for a,f in ((.2,1900),(.5,2100),(1.3,1400),(1.55,1500),(2.2,2300),(2.4,2350))]),.12
    if k in('stone','stoneturn'): L=1.4 if k=='stone' else .7;t=T(L);return (lp(ns(L),420)*4*(.5+.5*np.sin(t*37)**2)+.5*bp(ns(L),900,2600)*(rng.random(len(t))>.6))*env(t,L,6,4),.42
    if k=='river': t=T(12);return (bp(ns(12),300,1800)*(.6+.4*np.sin(t*1.1))+.7*lp(ns(12),260)*2)*env(t,12,1,.6),.09
    if k=='crackwood': return seq(1.2,[(a,bp(ns(.12),300,4500)*dec(.12,40)+tone(150,.12,26)) for a in (0,.05,.2,.33,.5,.58,.8,.95)]),.34
    if k=='page': t=T(.45);return bp(ns(.45),1800,9000)*np.sin(np.pi*t/.45)**2*(.6+.4*np.sin(t*70)),.13
    if k=='step1': t=T(1.0);return osc(62*np.exp(-t*3)+28)*np.exp(-t*4.5)*1.6+lp(ns(1.0),240)*np.exp(-t*7)*3,.66
    if k=='magic': t=T(1.6);return seq(1.7,[(0,bp(ns(1.6),600,7000)*(t/1.6)**1.5*.7+osc(200+1400*(t/1.6)**2)*(t/1.6)*.5)])+0,.32
    if k=='glass': return seq(1.4,[(i*.17,tone(f,1.1,5)) for i,f in enumerate((2093,1976,2217,1865))]),.10
    if k=='echosteps': return seq(2.8,[(i*.33+j*.13,(lp(ns(.1),1400)*dec(.1,45)*3)*(.55**j)) for i in range(7) for j in range(4)]),.24
    if k=='laughs':
        y,_=sf.read(B+'/voice/cl1.wav');y=resample_poly(y,2,1);return seq(2.4,[(0,y[:int(2.2*SR)]*.8),(.22,resample_poly(y,5,4)[:int(2*SR)]*.8),(.4,resample_poly(y,4,5)[:int(1.8*SR)]*.6)]),.40
    if k=='growls': t=T(2.0);return lp(saw(58+12*np.sin(t*5))*(1+.8*np.sin(2*np.pi*24*t)),800)*env(t,2.0,2,1.5)+.6*lp(ns(2.0),420)*env(t,2.0,2,1.5),.34
    if k=='maskcrack': return seq(.9,[(a,(bp(ns(.14),500,7000)*dec(.14,42)+.8*tone(210,.14,30))*g) for a,g in ((0,1),(.07,.6),(.24,.8),(.31,.5),(.52,.9),(.6,.4))]),.46
    if k=='cheer':
        L=3.0;t=T(L);x=0
        for j in range(14): f=rng.uniform(190,520);x=x+bp(saw(f*(1+.05*np.sin(t*rng.uniform(3,8)+j))+20*np.sin(t*2+j)),500+60*j,1500+110*j)*(.5+.5*np.sin(t*rng.uniform(2,5)+j))
        return (x/6+.5*bp(ns(L),700,3500))*env(t,L,2.5,.9),.15
    if k=='slam': return seq(.8,[(0,tone(92,.5,10)*1.5+lp(ns(.5),900)*dec(.5,24)*3),(.03,knock(260))]),.52
    if k=='collapse': return seq(2.2,[(rng.beta(1.6,2.6)*2.0,knock(rng.uniform(240,900),rng.uniform(.3,1))) for i in range(70)]),.44
    if k=='crumble': t=T(2.2);return (bp(ns(2.2),500,6000)*(rng.random(len(t))>.7)+lp(ns(2.2),300)*1.5)*env(t,2.2,3,.8)**1.3,.26
    if k=='leaf': return seq(4.5,[(i*.62,tone(f,1.6,3)) for i,f in enumerate((1047,1319,1568,1319,1760,2093))]),.09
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
BED={'movie','night','mystery','tense','drums','chase','village','dread','nightmare','hope','temple','battle','escape','morning'}   # beds run until the next bed or a stop
ev=sorted(Q['sfx'],key=lambda e:e['t']);bt=[e['t'] for e in ev if e['k'] in BED or e['k'] in STOPS]+[Q['dur']]
for e in ev:
    k,t,g=e['k'],e['t'],e['g']
    if k=='stop': continue
    if k in MUS:
        x=R[k].copy();e2=min([q for q in bt if q>t+.02]) if k in BED else 1e9;n=int(min(len(x),(e2-t+(.35 if k in BED else 0))*SR));hard=any(abs(q['t']-e2)<.01 and q['k'] in STOPS for q in ev)
        x=x[:n];f=min(n,int((.03 if hard else .5)*SR));x[-f:]*=np.linspace(1,0,f)[:,None];add(mus,x,t,MUS[k][0]*g)
    else: x,v=sfx(k);add(fxb,x/np.abs(x).max(),t,v*g)
# jungle air under every outdoor scene: crickets, leaves and far-off calls
sc=Q['scenes']+[{'t':Q['dur'],'k':''}]
for a,b in zip(sc,sc[1:]):
    if a['k'] in('jungle','river','village','laugh') and b['t']-a['t']>.6:
        L=b['t']-a['t'];t=T(L);x=osc(np.full(len(t),4300.))*(np.sin(2*np.pi*22*t)>0)*(np.sin(2*np.pi*.9*t)>-.2)*.3+osc(np.full(len(t),3650.))*(np.sin(2*np.pi*15*t)>.3)*(np.sin(2*np.pi*.53*t+1)>.1)*.25;x=lp(x,6500)+bp(ns(L),500,2600)*.5*(.6+.4*np.sin(t*.8))
        for i in range(int(L/3.2)): x+=seq(L,[(1+i*3.2+rng.uniform(0,1.2),osc(rng.uniform(500,1500)*(1+.25*np.sin(np.pi*T(.5)/.5)))*np.sin(np.pi*T(.5)/.5)*.35)])[:len(x)]
        add(fxb,x*env(t,L,3,3),a['t'],.020)
duck=np.ones(N)
for s in Q['says']:
    x,_=sf.read(f"{B}/voice/{s['id']}.wav");x=resample_poly(x,2,1);add(vox,x,s['t'],.8 if s['who']=='beast' else 1.0);duck[int(max(0,s['t']-.05)*SR):int((s['end']+.05)*SR)]=.4
w=int(.12*SR);duck=np.convolve(np.pad(duck,(w//2,w-w//2-1),'edge'),np.ones(w)/w,'valid')
ir=np.stack([ns(.9)*dec(.9,6) for _ in 'LR'],1);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(.6*vox[:,i]+.8*fxb[:,i],ir[:,i])[:N] for i in (0,1)],1)
mix=vox*1.15+wet*.10+mus*duck[:,None]+fxb*.9*(.6+.4*duck[:,None])
sf.write(B+'/mix_raw.wav',np.tanh(mix*.95),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',B+'/mix_raw.wav','-af','loudnorm=I=-14:TP=-2:LRA=14,lowpass=f=15000,aresample=192000,alimiter=limit=0.66:attack=2:release=60:level=0','-ar',str(SR),B+'/mix.wav'],check=True)
m=(mus+fxb)*duck[:,None];on=duck<.45;print('voice %.1f dB, music and effects under speech %.1f dB'%(20*np.log10(np.sqrt((vox[on]**2).mean())),20*np.log10(np.sqrt((m[on]**2).mean()))))
