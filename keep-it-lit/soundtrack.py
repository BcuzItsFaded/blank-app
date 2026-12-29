"""Synthesises the whole soundtrack (no samples). usage: python soundtrack.py out.wav"""
import sys,wave,numpy as np
SR=48000;D=84.0;N=int(SR*D);R=np.random.default_rng(13)
dry=np.zeros((N,2));wet=np.zeros((N,2))
def T(d):return np.arange(int(d*SR))/SR
def filt(x,lo,hi,soft=.35):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR)+1e-6
    return np.fft.irfft(X/np.sqrt(1+(lo/f)**4)/np.sqrt(1+(f/hi)**4),len(x))
def nz(d,lo,hi):
    x=filt(R.standard_normal(int(d*SR)),lo,hi);return x/(np.abs(x).max()+1e-9)
def add(t,x,g=1,pan=0,rev=.3):
    i=int(t*SR);g=g*1.5
    if i>=N:return
    x=x[:N-i]*g;l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4);s=np.stack([x*l,x*r],1);dry[i:i+len(x)]+=s*(1-rev*.5);wet[i:i+len(x)]+=s*rev
def env(d,a,r):
    t=T(d);return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def curve(pts):return np.interp(np.arange(N)/SR,*zip(*pts))
def saw(f,d,k=8):
    p=2*np.pi*np.cumsum(np.broadcast_to(f,int(d*SR)))/SR;return sum(np.sin(p*n)/n for n in range(1,k+1))
t=np.arange(N)/SR
# --- wind (outside) and room tone
for ch,sd in((0,1),(1,2)):
    w=filt(R.standard_normal(N),180,650);w/=w.std();g=np.interp(t,np.arange(0,D+1,1.5),.35+.65*R.random(len(np.arange(0,D+1,1.5))))
    wh=filt(R.standard_normal(N),700,900);wh/=wh.std()
    o=curve([(0,0),(3,1),(40,1),(41,1.5),(53.4,1.6),(54,.16),(70.7,.12),(70.76,0),(72.2,0),(75,1),(82.2,1),(82.4,0)])
    dry[:,ch]+=(w*g*.030+wh*g**3*.010)*o
# --- drones: detuned minor-second clusters, swelling
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*.07*t+i))+.4*np.sin(4*np.pi*f*1.003*t)+.18*np.sin(6*np.pi*f*t);p=(-1)**i*.5
        x*=curve(pts)*g*(.75+.25*np.sin(2*np.pi*(.05+.013*i)*t+i));dry[:,0]+=x*(1-p)*.5;dry[:,1]+=x*(1+p)*.5;wet[:,0]+=x*.2;wet[:,1]+=x*.2
drone([41.2,43.6,61.7],[(0,0),(5,.8),(20,.9),(32,1.2),(39.9,1.5),(40,.6),(53,1),(54,.35),(60,.5),(66.9,1.5),(70.7,1.7),(70.74,0),(73.6,0),(77,.8),(81,1.3),(82.25,1.6),(82.3,0)],.036)
drone([311,329.6,466],[(0,0),(21,0),(29,.35),(31.9,1),(32,.15),(38,.5),(39.95,1.2),(40,0),(60,0),(64,.6),(67,.8),(70.7,1.4),(70.74,0),(79.5,0),(82.25,1),(82.3,0)],.018)
# --- foley
def step(q,g,out=True,pan=0):
    x=nz(.16,90,1800 if out else 700)*np.exp(-T(.16)*34)+.7*np.sin(2*np.pi*70*T(.16))*np.exp(-T(.16)*40);add(q,x,g,pan,.15)
    if out:
        for _ in range(4):add(q+R.random()*.08,nz(.012,2000,7000)*np.exp(-T(.012)*300),g*.35*R.random(),pan,.1)
def squeak(q,g):
    d=.22;f=1150+260*np.sin(np.pi*T(d)/d);add(q,saw(f,d,3)*env(d,.06,.12)*(1+.5*np.sin(2*np.pi*47*T(d))),g,.15,.25)
def snap(q,g,pan=0):
    for k in range(5):add(q+k*.014*R.random(),nz(.05,700,5500)*np.exp(-T(.05)*110),g*(1-.15*k),pan,.45)
def bones(q,n,g,pan=0,sp=.09):
    for k in range(n):
        d=.045;f=380+900*R.random();add(q+k*sp*(.6+.8*R.random()),(np.sin(2*np.pi*f*T(d))*.6+nz(d,500,4500))*np.exp(-T(d)*95),g*(.5+.5*R.random()),pan+R.uniform(-.2,.2),.35)
def creak(q,d,g,pan=0,f0=20,f1=55,body=(310,620,1150)):
    f=np.linspace(f0,f1,int(d*SR))*(1+.25*np.interp(T(d),np.linspace(0,d,9),R.uniform(-1,1,9)));p=np.cumsum(f)/SR;x=np.zeros(len(p));x[np.flatnonzero(np.diff(np.floor(p)))]=1
    k=T(.05);h=sum(np.sin(2*np.pi*b*k)*np.exp(-k*90)/(i+1) for i,b in enumerate(body));n=len(x)+len(h);y=np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)];add(q,y/(np.abs(y).max()+1e-9)*env(d,.1,.25),g,pan,.45)
def boom(q,g,f=46,d=2.6,rev=.6):
    k=T(d);add(q,np.sin(2*np.pi*(f*k+26*(1-np.exp(-k*9))/9))*np.exp(-k*2.1)+.25*nz(d,40,260)*np.exp(-k*7),g,0,rev)
def swell(q,d,g,lo=300,hi=3800):add(q,nz(d,lo,hi)*(T(d)/d)**3.2*np.clip((d-T(d))/.02,0,1),g,0,.3)
def shriek(q,d,g,b=622):
    for i,m in enumerate((1,1.059,1.414,1.498,2.12)):
        f=b*m*(1+.012*np.sin(2*np.pi*(6.3+i)*T(d)))*(1+.05*T(d)/d);add(q,saw(f,d,9)*env(d,.008,d*.75)*np.exp(-T(d)*1.4),g*.3,(-.6,.6,-.3,.3,0)[i],.55)
def whisper(q,d,g,pan):
    x=np.zeros(int(d*SR))
    for lo,hi in((700,1100),(1800,2600),(3800,6000)):x+=nz(d,lo,hi)
    syl=np.clip(np.interp(T(d),np.arange(0,d+.1,.085),R.uniform(-.5,1,len(np.arange(0,d+.1,.085)))),0,1);add(q,x*syl*env(d,.2,.4),g,pan,.6)
def breath(q,d,g,inn=False,pan=0):add(q,nz(d,900 if inn else 450,3200 if inn else 1700)*np.sin(np.pi*T(d)/d)**1.4,g,pan,.08)
def heart(q,g):
    for o,a in((0,1),(.17,.7)):k=T(.22);add(q+o,np.sin(2*np.pi*(48*k+3*np.exp(-k*30)))*np.exp(-k*17),g*a,0,.05)
def bell(q,f,g):
    k=T(4);w=1+.0025*np.sin(2*np.pi*3.1*k);add(q,sum(a*np.sin(2*np.pi*f*r*k*1.0+.3*w)*np.exp(-k*dc) for r,a,dc in((1,1,1.1),(2.01,.45,1.9),(3.02,.2,3),(5.4,.12,6))),g,R.uniform(-.4,.4),.7)
def flame(q,d,g):
    x=nz(d,60,900)*(.5+.5*np.interp(T(d),np.arange(0,d+.1,.05),R.random(len(np.arange(0,d+.1,.05)))));add(q,x*env(d,.03,.05),g,0,.1)
# A forest: sparse music box, a semitone sour by the end
for q,f in((1.6,659.3),(2.5,622.3),(3.4,493.9),(4.9,659.3),(5.8,622.3),(6.7,466.2),(8.6,329.6)):bell(q,f,.055)
for q in np.arange(1.0,11,.72/.62):step(q,.05,pan=-.1)
creak(7.2,1.5,.16,.45);bones(8.0,5,.10,.45);boom(8.4,.22)
# B tracking: footsteps, and a second heavier set half a beat late
for k,q in enumerate(np.arange(11.4,16.6,1.0)):
    step(q,.17);squeak(q+.45,.022);step(q+.33,.09,pan=-.6);creak(q+.30,.35,.03,-.6)
snap(16.95,.42,-.5);flame(16.4,.6,.1);step(17.3,.11,pan=-.6);breath(17.7,.7,.09,True);creak(18.0,.5,.05)
boom(18.05,.35);whisper(18.8,1.6,.045,-.7);bones(19.85,9,.22,-.55,.05);swell(19.4,1.55,.10)
# C blackouts
for q in(23.5,25.7,27.8):
    flame(q-.7,.7,.14);boom(q,.55,40);bones(q+.12,7+int((q-23)*2),.20+.03*(q-23),-.4,.05);swell(q-.05,.6,.05);breath(q+.62,.5,.10,True,.3)
for i,q in enumerate(np.arange(22,31.8,.9)):heart(q,.12+.02*i)
creak(28.9,1.9,.24,-.35,14,70);bones(28.9,22,.26,-.3,.09);swell(28.6,3.4,.24,200,3000);bones(30.1,14,.3,-.3,.05)
shriek(30.85,1.15,.10,466);boom(30.4,.6)
# D close-up
k=32.5
while k<37.6:
    p=1.5 if k<34.3 else .95;breath(k,p*.42,.13,True,.1);breath(k+p*.48,p*.46,.16,False,.1);k+=p
for i in range(5):bones(35.9+i*.33,1,.34,-.35);k_=T(.12);add(35.9+i*.33,np.sin(2*np.pi*90*k_)*np.exp(-k_*40),.20,-.3,.2)
for i in range(12):bones(37.8+i*.11,1,.14,-.35)
for q in np.arange(34.4,39.9,.62):heart(q,.24)
whisper(36.6,2.8,.09,-.8);whisper(37.3,2.6,.07,.7);creak(37.0,1.8,.12,-.4,12,40);breath(38.4,.8,.24,True,.1);swell(37.4,2.58,.34)
# E chase
boom(40,1.0,38,3);shriek(40,1.6,.17)
for i,q in enumerate(np.arange(40,46.5,1.35/4.6)):step(q,.22,pan=.15)
for i,q in enumerate(np.arange(40.1,46.5,1/2.1)):
    for j,o in enumerate((0,.07,.25,.32)):kk=T(.15);add(q+o,np.sin(2*np.pi*58*kk)*np.exp(-kk*28)+.35*nz(.15,200,2500)*np.exp(-kk*50),.17+.022*i,-.5+.05*i,.2)
    bones(q,3,.08+.01*i,-.4,.05)
for i,q in enumerate(np.arange(40,49,.2935)): # pulse
    d=.27;add(q,saw(55 if i%8<6 else 58.3,d,10)*np.exp(-T(d)*9),.085,.3*(-1)**i,.25)
for i,q in enumerate(np.arange(41.2,46.4,1.17)):shriek(q,.7,.05+.012*i,440*1.059**(i*2))
for q in np.arange(40.4,46.4,.55):breath(q,.24,.13,True,.2);breath(q+.27,.24,.13,False,.2)
swell(44.6,1.9,.3)
# E2 door + the trees kneel their arms down
creak(48.0,.5,.22,.2,30,80);boom(49.0,.95,52,1.8);add(49.0,nz(.25,100,2200)*np.exp(-T(.25)*22),.5,.2,.5)
for q in(50.0,50.45,50.9,51.3,51.7):creak(q,1.3,.12,R.uniform(-.8,.8),9,30,(170,340,700));bones(q+.2,5,.13,R.uniform(-.8,.8),.07)
boom(51.6,.6,34,3)
# F interior
for q in np.arange(54.3,59,1.0):breath(q,.4,.13,True,-.3);breath(q+.46,.46,.14,False,-.3)
for q in(55.7,56.25,56.8):boom(q,.75,62,.9,.5);add(q,nz(.2,80,1200)*np.exp(-T(.2)*28),.55,-.4,.5);creak(q+.05,.2,.05,-.4)
add(54,nz(16.6,60,420)*.5,.05,0,.1)
step(57.4,.13,False,-.3);step(57.95,.13,False,-.25);flame(59.1,.4,.10)
for q in np.arange(58.6,67,.98):heart(q,.10+.012*(q-58))
creak(60.7,2.6,.20,.1,8,46,(150,310,620));bones(61.1,8,.12,.1,.2);boom(60.75,.5,36,3)
for i,q in enumerate((61.4,61.9,62.5,63.0)):bones(q,8,.18+.03*i,(-.5,.5)[i%2],.06);creak(q,.9,.12,(-.5,.5)[i%2],16,60);boom(q,.25,50,1)
whisper(61.3,2.4,.05,-.8);whisper(62.6,3.6,.08,.8);breath(62.0,.7,.17,True,-.2)
swell(61.9,1.72,.22);shriek(63.65,1.4,.13,554);boom(63.62,.8);step(63.9,.35,False,-.2);step(64.0,.3,False,-.1)
for q in np.arange(64.4,67,.42):breath(q,.18,.13,True,-.2);breath(q+.21,.18,.12,False,-.2)
# F2 the pinch
for i,q in enumerate(np.arange(67.1,70.5,.2)):bones(q,1,.10+.012*i,.4-.03*i)
nzs=nz(3.3,500,2400)*(.3+.7*(np.sin(2*np.pi*5*T(3.3))>0));add(67.1,nzs*env(3.3,.4,.2),.035,.3,.2)
whisper(68.0,2.7,.10,.6);whisper(68.2,2.5,.10,-.6);swell(67.6,3.12,.40);flame(67.2,3.4,.10)
for q in np.arange(67.2,70.6,.5):heart(q,.28)
add(70.72,nz(.5,2500,9000)*np.exp(-T(.5)*9),.16,0,.5)  # hiss, then nothing
# G
breath(71.9,.55,.10,True,0)
add(73.5,nz(.35,1500,7000)*np.exp(-T(.35)*8),.13,-.2,.3);flame(73.55,1.6,.12)
for q,f in((75.2,659.3),(76.1,622.3),(77.0,493.9),(78.5,659.3),(79.4,622.3)):bell(q,f*.944,.055)
for q in np.arange(74.0,80.1,1.74):step(q,.15,pan=-.2);creak(q-.1,.5,.06,-.2,12,30,(170,340,700));squeak(q+.6,.016)
creak(77.1,1.0,.10,.3,20,60);bones(77.7,6,.16,.3,.08);breath(78.3,1.1,.06,True,.35)
boom(80.05,.7,38,3);bones(80.1,8,.22,-.05,.05);whisper(80.2,2.05,.09,0);swell(80.3,1.98,.36)
# reverb: two decorrelated exponential tails
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
def cut(a,b,f=.006): # hard silence windows
    global dry;g=np.interp(t,[0,a,a+f,b,b+.02,D],[1,1,0,0,1,1]);dry*=g[:,None]
cut(71.35,71.85,.25)
dry*=np.interp(t,[0,82.3,82.32,D],[1,1,.28,0])[:,None] if False else np.interp(t,[0,82.35,84],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
print('rms by 6s:',[round(float(20*np.log10(x[i*SR:(i+6)*SR].std()+1e-6)),1) for i in range(0,84,6)])
