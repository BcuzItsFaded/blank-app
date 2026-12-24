"""Timing, lip-sync and soundtrack (all effects synthesised). usage: audio.py <voice_dir> <out_dir>"""
import sys, json, numpy as np, soundfile as sf
from script import LINES, SHOTS, TOTAL
src,out=sys.argv[1:3]; SR,FPS=24000,12; rng=np.random.default_rng(7); T=lambda d:np.arange(int(d*SR))/SR
V={n:sf.read(f'{src}/{n}.wav')[0] for n in LINES}; D={n:len(a)/SR-(.9 if LINES[n][0] in 'gp' else 0) for n,a in V.items()}  # echo tail not counted
raw=sum(tail+sum(g+D[n] for n,g in L) for _,L,tail in SHOTS); pads=sum(tail+sum(g for _,g in L) for _,L,tail in SHOTS)
k=(TOTAL-(raw-pads))/pads; print('raw',round(raw,1),'pause scale',round(k,3))
k0=k; t=0; shots=[]; spans={}
for name,L,tail in SHOTS:
    t0=t
    for n,g in L: t+=g*k; spans[n]=[t,t+D[n]]; t+=D[n]
    t+=tail*k; shots.append([name,t0,t])
S={n:(a,b) for n,a,b in shots}; N=int(TOTAL*FPS); mix=np.zeros(int(TOTAL*SR)+SR)
def put(a,t,g=1.): i=int(t*SR); a=a[:len(mix)-i]; mix[i:i+len(a)]+=a*g
mouth={w:['rest']*N for w in 'wgp'}
for n,a in V.items():
    w=LINES[n][0]; t0=spans[n][0]; put(a,t0,1.0)
    if w not in mouth: continue
    for f in range(int(t0*FPS),min(N,int(spans[n][1]*FPS)+1)):
        i=max(0,int((f/FPS-t0)*SR)); x=a[i:i+SR//FPS]
        if len(x)<400: continue
        r=np.sqrt((x**2).mean()); p=abs(np.fft.rfft(x*np.hanning(len(x)))); b=(p*np.fft.rfftfreq(len(x),1/SR)).sum()/p.sum()
        mouth[w][f]='rest' if r<.03 else 'ee' if b>2500 else 'small' if r<.08 else 'oh' if b<1050 else 'wide' if r>.16 else 'open'
sin=lambda f,x:np.sin(2*np.pi*f*x)
def tone(f,d,dec): x=T(d); return sin(f,x)*np.exp(-dec*x)
def beep(t,g=.16): x=T(.55); put(sin(1000,x)*np.minimum(1,np.minimum(x,.55-x)*200),t,g)
def ring(t,g=.13,d=.9): x=T(d); put((sin(440,x)+sin(480,x))*(.6+.4*np.sign(sin(20,x)))*np.minimum(1,np.minimum(x,d-x)*100)*.5,t,g)
def clunk(t,g=.6): x=T(.35); put(sin(70,x)*np.exp(-14*x)+rng.normal(size=len(x))*np.exp(-60*x)*.5,t,g)
def step(t,g=.35): x=T(.08); put(np.sin(2*np.pi*(180-700*x)*x)*np.exp(-50*x),t,g)
def swell(a,b,fs,g):
    x=T(b-a); e=(x/x[-1])**2; put(sum(sin(f*(1+.004*np.sin(2*np.pi*(.3+i*.17)*x)),x) for i,f in enumerate(fs))*e/len(fs),a,g)
def drone(a,b,fs,g):
    x=T(b-a); e=np.minimum(1,np.minimum(x/1.2,(b-a-x)/.4)); put(sum(sin(f,x)*(1+.4*sin(.13+i*.07,x)) for i,f in enumerate(fs))*e/len(fs),a,g)
def noise(a,b,g,sm=60):
    n=np.convolve(rng.normal(size=int((b-a)*SR)),np.ones(sm)/sm,'same'); x=T(b-a)[:len(n)]; put(n[:len(x)]*np.minimum(1,np.minimum(x,b-a-x)*2),a,g)
def sting(t,g=.3):
    x=T(1.4); put(sum(np.sign(sin(f,x))*.3+sin(f,x) for f in (466,494,698,740,1109))*np.exp(-2.6*x)/5,t,g); put(rng.normal(size=len(x))*np.exp(-18*x),t,g*.6); put(sin(48,x)*np.exp(-3*x),t,.5)
def pluck(m,t,g): x=T(1.2); f=440*2**((m-69)/12); put((sin(f,x)+.35*sin(2.01*f,x)+.15*sin(5.4*f,x))*np.exp(-4.5*x),t,g)
def bell(t,g=.2):
    for q in (0,.13): x=T(1.6); put((sin(2093,x)+.6*sin(4310,x)+.3*sin(5560,x))*np.exp(-4*x),t+q,g)
def wheels(a,b,g=.05,rate=7):   # freewheel ticks and road hiss
    noise(a,b,g*7,40)
    for q in np.arange(a,b,1/rate): put(rng.normal(size=140)*np.exp(-T(140/SR)*500),q,g*1.6)
def whoosh(t,g=.5): x=T(.9); n=np.convolve(rng.normal(size=len(x)),np.ones(18)/18,'same'); put(n*np.sin(np.pi*x/.9)**2*3,t,g)
def crickets(a,b,g=.014):
    for q in np.arange(a,b-.3,.93): x=T(.26); put(sin(4300,x)*(sin(27,x)>0)*np.sin(np.pi*x/.26),q,g)
def heart(a,b,gap=.8,g=.5):
    for q in np.arange(a,b-.3,gap): put(tone(52,.25,12),q,g); put(tone(47,.25,12),q+.18,g*.7)
def owl(t,g=.06): [put(np.sin(2*np.pi*(380-40*T(d))*T(d))*np.sin(np.pi*T(d)/d),t+o,g) for o,d in ((0,.22),(.38,.2),(.62,.55))]
theme=lambda t,g=.15,gap=.34:[pluck(m,t+i*gap,g) for i,m in enumerate((57,64,63,56))]   # original four-note theme
a,b=S['hook']; wheels(a,b); drone(a,b,(55,58.3),.11); swell(a,b,(233,247),.08); whoosh(b-.75,.5)
a,b=S['title']; clunk(a,.7); theme(a+.15,.18)
a,b=S['ride'][0],S['ahead'][1]; crickets(a,b); wheels(a,b,.035); drone(a,b,(55,82.4),.04); owl(a+1.0); bell(a+.3,.05); theme(a+2.5,.06,.5)
for n in ('mile5','mile4'): whoosh(S[n][1]-1.25,.35); pluck(56 if n=='mile4' else 57,S[n][0]+.2,.14); pluck(45,S[n][0]+.2,.14)
a,b=S['mile3'][0],S['hand'][1]; wheels(a,b,.045,5); drone(a,b,(55,58.3,82.4),.075); pluck(55,a+.2,.15); pluck(44,a+.2,.15)
for q in np.arange(a+.5,S['bell'][0],.62): x=T(.22); put(np.sin(2*np.pi*(620+260*x/.22)*x)*np.sin(np.pi*x/.22),q,.045)   # strained creak
bell(S['bell'][0]+.7,.24); a,b=S['waiting']; [put(tone(110*2**(-i/12),.8,3),a+i*(b-a)/4+.1,.22) for i in range(4)]
a,b=S['mile2']; pluck(54,a+.2,.16); pluck(43,a+.2,.16); swell(a,b,(233,247,277),.10); whoosh(b-1.0,.4)
a,b=S['hand']; heart(a,b,.72,.5); swell(a,b,(311,330,349),.13); wheels(a,b,.04,9)
a,b=S['mile1']; wheels(a,b,.07,13); heart(a,b,.45,.5); swell(a,b,(233,247,262,349),.22)
a,b=S['through']; whoosh(a,.9); put(rng.normal(size=int(.12*SR)),a,.12); drone(a,b,(41,43.6,87),.10)
a,b=S['house']; crickets(a,b); clunk(a+.9,.5); [put(tone(f,.6,6),a+.95+q,.08) for f,q in ((1400,0),(1900,.05),(1100,.12))]; [step(a+1.3+i*.16,.5) for i in range(8)]; clunk(a+2.9*k,1.0)
a,b=S['locks']; [clunk(a+(b-a)*q,.7) for q in (.15,.4,.65)]; [put(tone(1700,.12,40),a+(b-a)*q,.3) for q in (.15,.4,.65)]
a,b=S['safe'][0],S['behind'][1]; drone(a,b,(49,51.9,73.4),.055)
for q in np.arange(a,b,1.0): put(rng.normal(size=300)*np.exp(-T(.0125)*300),q,.10)                                          # clock
a=S['window'][0]; put(tone(233,1.4,2),a+.6,.12); put(tone(247,1.4,2),a+.6,.12)
a,b=S['thumb']; [pluck(m,spans['k6'][1]+.15+i*.2,.15) for i,m in enumerate((56,55))]
a,b=S['realize']; heart(a,b,.9,.55); swell(a,b,(233,247,262,349),.15); bell(a+(b-a)*.42,.13)
a,b=S['behind']; swell(a,b,(311,330,349,370),.17); drone(a,b,(36.7,38.9),.14)
sting(S['eyes'][0]+.3,.45)
a,b=S['keeper']; drone(a,b,(55,82.4,98),.07); theme(a+.2,.10,.45)
for q in (spans['k8'][1]+.15,): x=T(.16); put(rng.normal(size=len(x))*np.sin(np.pi*x/.16)*.5+sin(3200,x)*np.exp(-30*x)*.4,q,.2)
a,b=S['loop']; crickets(a,b); wheels(a,b,.045); drone(a,b,(55,58.3),.11); swell(a,b,(233,247),.10); bell(a+1.3,.08); whoosh(b-.8,.5)
mix=np.tanh(mix[:int(TOTAL*SR)]*1.05); sf.write(f'{out}/mix.wav',mix*.9/abs(mix).max(),SR)
json.dump({'fps':FPS,'pause':k0,'dur':TOTAL,'mouth':mouth,'spans':spans,'shots':shots,'lines':{n:list(v) for n,v in LINES.items()}},open(f'{out}/timeline.json','w'))
print('\n'.join(f'{n:9s}{a:7.2f} - {b:6.2f}  ({b-a:.1f}s)' for n,a,b in shots))
