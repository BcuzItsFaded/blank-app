"""Timing, lip-sync and soundtrack (all effects synthesised). usage: audio.py <voice_dir> <out_dir>"""
import sys, json, numpy as np, soundfile as sf
from script import LINES, SHOTS, TOTAL
src,out=sys.argv[1:3]; SR,FPS=24000,12; rng=np.random.default_rng(7); T=lambda d:np.arange(int(d*SR))/SR
V={n:sf.read(f'{src}/{n}.wav')[0] for n in LINES}; D={n:len(a)/SR for n,a in V.items()}  # echo tail not counted
raw=sum(tail+sum(g+D[n] for n,g in L) for _,L,tail in SHOTS); pads=sum(tail+sum(g for _,g in L) for _,L,tail in SHOTS)
k=(TOTAL-(raw-pads))/pads; print('raw',round(raw,1),'pause scale',round(k,3))
k0=k; t=0; shots=[]; spans={}
for name,L,tail in SHOTS:
    t0=t
    for n,g in L: t+=g*k; spans[n]=[t,t+D[n]]; t+=D[n]
    t+=tail*k; shots.append([name,t0,t])
S={n:(a,b) for n,a,b in shots}; N=int(TOTAL*FPS); mix=np.zeros(int(TOTAL*SR)+SR)
def put(a,t,g=1.): i=int(t*SR); a=a[:len(mix)-i]; mix[i:i+len(a)]+=a*g
mouth={w:['rest']*N for w in 'bwuorhqmn'}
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
def birds(a,b,g=.045):
    for q in np.arange(a+.3,b-.5,1.7):
        for j in range(3): x=T(.07); put(np.sin(2*np.pi*(2900+300*(j%2)+9000*x)*x)*np.sin(np.pi*x/.07),q+j*.11,g)
def bounce(t,n,g=.09,gap=.26): [pluck((55,62,59,62,57,62,54,62)[i%8],t+i*gap,g) for i in range(n)]      # the kids' walk-in tune from the sample
def creak(a,b,g=.05):
    for q in np.arange(a,b,.62): x=T(.22); put(np.sin(2*np.pi*(620+260*x/.22)*x)*np.sin(np.pi*x/.22),q,g)
def click(t,g=.6): put(tone(2100,.09,60),t,g*.5); put(tone(320,.12,40),t,g); put(rng.normal(size=300)*np.exp(-T(.0125)*350),t,g*.5)
def ding(t,g=.12): put(tone(784,1.1,3.5),t,g); put(tone(622,1.3,3),t+.32,g)
def ticks(a,b,g=.13,gap=.5): [put(rng.normal(size=300)*np.exp(-T(.0125)*300),q,g) for q in np.arange(a,b,gap)]
def blips(a,b,g=.03):   # arcade noise in the next room
    r=np.random.default_rng(3)
    for q in np.arange(a,b-.2,.31):
        x=T(.09); put(np.sign(sin(float(r.choice([392,523,659,784,988])),x))*np.exp(-20*x),q,g)
def motor(a,b,g=.05): x=T(b-a); put((np.sign(sin(92,x))*.4+sin(184,x))*np.minimum(1,np.minimum(x,b-a-x)*20),a,g)
def win(t,g=.12): [pluck(m,t+i*.08,g) for i,m in enumerate((67,71,74,79,83))]
def boing(t,g=.25): x=T(.5); put(np.sin(2*np.pi*(150*x+18*np.sin(2*np.pi*9*x)/9))*np.exp(-6*x),t,g)
def snatch(t): whoosh(t-.35,.45); clunk(t+.15,.7)
def school(t,g=.10):
    x=T(1.1); put((sin(1180,x)+.7*sin(1770,x)+.4*sin(2960,x))*(np.sin(2*np.pi*22*x)>0)*np.minimum(1,(1.1-x)*8),t,g)
def trombone(t,g=.16):   # wah, wah, wah, waaah
    for i,(m,d) in enumerate(((58,.3),(57,.3),(56,.3),(55,.9))):
        x=T(d); f=440*2**((m-69)/12)*(1+.012*np.sin(2*np.pi*6*x)*(d>.5)); p=2*np.pi*np.cumsum(f*np.ones(len(x)))/SR
        put(sum(np.sin(h*p)/h for h in range(1,7))*np.minimum(1,np.minimum(x*30,(d-x)*12))*(.6+.4*np.sin(np.pi*x/d)),t+i*.32,g)
def gasp(t,g=.35): x=T(.55); n=np.convolve(rng.normal(size=len(x)),np.ones(5)/5,'same'); put(n*(x/.55)**1.5*(x<.5),t,g)
def crash(t):
    clunk(t,1.1); put(rng.normal(size=int(.7*SR))*np.exp(-T(.7)*7),t,.4); [put(tone(f,.4,9),t+q,.12) for f,q in ((620,.12),(480,.24),(700,.33),(390,.5))]
def drum(t,g=.5): x=T(.18); put(np.sin(2*np.pi*(150-420*x)*x)*np.exp(-18*x),t,g)
def snare(t,g=.16): x=T(.12); put(rng.normal(size=len(x))*np.exp(-32*x),t,g)
def tune(a,b,g=.045,gap=.24,seq=(60,64,67,64,62,65,69,65,60,64,67,72,71,67,65,62)): [pluck(seq[i%len(seq)],a+i*gap,g) for i in range(max(0,int((b-a)/gap)))]
a,b=S['hook']; school(a+.05); boing(spans['h1'][1]+.05,.2)
a,b=S['intro']; q=(spans['u1'][0]-.12-a)/10   # original theme: seven bouncy bars, one kid per bar
for i in range(12):
    drum(a+i*q,.45); snare(a+(i+.5)*q)
    for j,m in enumerate(((60,67),(64,72),(62,69),(65,74),(64,71),(67,76),(65,72),(69,77),(67,79),(71,74),(72,76),(72,84))[i]): pluck(m,a+(i+j*.5)*q,.15)
    pluck((36,36,38,38,40,40,41,41,43,43,36,36)[i]+12,a+i*q,.16)
a,b=S['title']; clunk(a,.6); boing(a+.7,.2)
a,b=S['meet']; tune(a+.2,spans['q2'][0],.03); boing(spans['q2'][1]+.1)
a,b=S['math']; tune(a,b,.03); [put(rng.normal(size=500)*np.exp(-T(500/SR)*160),spans['b2'][1]+i*.09,.10) for i in range(9)]
a,b=S['pee']; tune(a,spans['h4'][0],.03); boing(spans['u4'][1]+.1,.2)
a,b=S['grades']; tune(a,b,.03); win(spans['w2'][0]-.3,.09); trombone(spans['r1'][1]+.1,.10)
a,b=S['office']; ticks(a,b,.08); boing(spans['q3'][1]+.05,.2); pluck(84,spans['q4'][0]-.1,.12); win(spans['q4'][1]+.1,.07)
a,b=S['parents']; tune(a,b,.03,.4); [pluck(m,spans['h5'][1]+.15+i*.22,.12) for i,m in enumerate((60,64,67,72))]
a,b=S['reveal']; drone(a,spans['o6'][1],(98,146.8),.05); gasp(spans['o6'][1]+.1); ticks(spans['o6'][1]+.7,spans['b4'][0],.14,.4); trombone(spans['h6'][1]+.02,.07)
a,b=S['bye']; [pluck(m,a+.1+i*.42,.09) for i,m in enumerate((72,71,67,64,65,64,60,59)*4) if a+.1+i*.42<spans['h7'][0]]; boing(spans['u5'][1]+.1,.2)
a,b=S['fly']; [step(a+i*.09,.4) for i in range(int((b-a)*.45/.09))]; crash(a+(b-a)*.5); whoosh(a+(b-a)*.45,.6)
a,b=S['soup']; tune(a,b,.03); pluck(79,spans['q5'][1]+.15,.12)
a,b=S['tag']; [step(q,.16) for q in np.arange(a,spans['u6'][0]+.3,.22)]; creak(spans['u6'][1]+.05,spans['h9'][0],.09); clunk(spans['u7'][0]-.12,.9); win(spans['u7'][1]+.15,.10); school(b-1.2,.07)
if 'news' in S: a=S['news'][0]; [pluck(m,a+.05+i*.1,.16) for i,m in enumerate((60,60,67,65,72))]; put(tone(98,.8,4),a+.05,.4)
mix=np.tanh(mix[:int(TOTAL*SR)]*1.05); sf.write(f'{out}/mix.wav',mix*.9/abs(mix).max(),SR)
json.dump({'fps':FPS,'pause':k0,'dur':TOTAL,'mouth':mouth,'spans':spans,'shots':shots,'lines':{n:list(v) for n,v in LINES.items()}},open(f'{out}/timeline.json','w'))
print('\n'.join(f'{n:9s}{a:7.2f} - {b:6.2f}  ({b-a:.1f}s)' for n,a,b in shots))
