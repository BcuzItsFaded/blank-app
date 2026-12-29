"""Episode 2 score. Borrows the synth and foley kit from soundtrack.py. usage: python soundtrack2.py out.wav"""
import sys,os
kit=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'soundtrack.py')).read().split('# --- wind')[0]
exec(kit.replace('D=84.0','D=72.0'))
# wind outside, hush indoors
for ch in(0,1):
    w=filt(R.standard_normal(N),180,650);w/=w.std();g=np.interp(t,np.arange(0,D+1,1.5),.35+.65*R.random(len(np.arange(0,D+1,1.5))))
    dry[:,ch]+=w*g*.030*curve([(0,0),(2,1),(11.9,1),(12.1,.18),(22.9,.18),(23,.45),(35,.45),(35.1,.2),(40,.9),(44,1.5),(52,1),(70,1),(72,0)])
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*.07*t+i))+.4*np.sin(4*np.pi*f*1.003*t);x*=curve(pts)*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
drone([41.2,43.6,61.7],[(0,0),(4,.8),(20,1),(34,1.6),(35,.7),(44,1.5),(52,1.3),(61,1.7),(64.4,.4),(70,.6),(72,0)],.036)
drone([311,329.6,466],[(0,0),(28,0),(33,1),(35,.1),(41,1),(44,.2),(59,.8),(64,1.2),(64.5,0),(72,0)],.016)
def step(q,g,out=True,pan=0):
    add(q,nz(.16,90,1800 if out else 700)*np.exp(-T(.16)*34)+.7*np.sin(2*np.pi*70*T(.16))*np.exp(-T(.16)*40),g,pan,.15)
def bones(q,n,g,pan=0,sp=.09):
    for k in range(n):
        d=.045;add(q+k*sp*(.6+.8*R.random()),(np.sin(2*np.pi*(380+900*R.random())*T(d))*.6+nz(d,500,4500))*np.exp(-T(d)*95),g*(.5+.5*R.random()),pan+R.uniform(-.2,.2),.35)
def creak(q,d,g,pan=0,f0=20,f1=55):
    f=np.linspace(f0,f1,int(d*SR))*(1+.25*np.interp(T(d),np.linspace(0,d,9),R.uniform(-1,1,9)));x=np.zeros(len(f));x[np.flatnonzero(np.diff(np.floor(np.cumsum(f)/SR)))]=1
    k=T(.05);h=sum(np.sin(2*np.pi*b*k)*np.exp(-k*90)/(i+1) for i,b in enumerate((310,620,1150)));n=len(x)+len(h);y=np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)];add(q,y/(np.abs(y).max()+1e-9)*env(d,.1,.25),g,pan,.45)
def boom(q,g,f=46,d=2.6,rev=.6):
    k=T(d);add(q,np.sin(2*np.pi*(f*k+26*(1-np.exp(-k*9))/9))*np.exp(-k*2.1)+.25*nz(d,40,260)*np.exp(-k*7),g,0,rev)
def swell(q,d,g):add(q,nz(d,300,3600)*(T(d)/d)**3.2*np.clip((d-T(d))/.02,0,1),g,0,.3)
def shriek(q,d,g,b=622):
    for i,m in enumerate((1,1.059,1.414,1.498,2.12)):
        add(q,saw(b*m*(1+.012*np.sin(2*np.pi*(6.3+i)*T(d))),d,9)*env(d,.008,d*.75)*np.exp(-T(d)*1.4),g*.3,(-.6,.6,-.3,.3,0)[i],.55)
def whisper(q,d,g,pan):
    x=sum(nz(d,lo,hi) for lo,hi in((700,1100),(1800,2600),(3800,6000)))
    add(q,x*np.clip(np.interp(T(d),np.arange(0,d+.1,.085),R.uniform(-.5,1,len(np.arange(0,d+.1,.085)))),0,1)*env(d,.2,.4),g,pan,.6)
def breath(q,d,g,inn=False,pan=0):add(q,nz(d,900 if inn else 450,3200 if inn else 1700)*np.sin(np.pi*T(d)/d)**1.4,g,pan,.08)
def heart(q,g):
    for o,a in((0,1),(.17,.7)):k=T(.22);add(q+o,np.sin(2*np.pi*(48*k+3*np.exp(-k*30)))*np.exp(-k*17),g*a,0,.05)
def bell(q,f,g):
    k=T(4);add(q,sum(a*np.sin(2*np.pi*f*r*k+.3*np.sin(2*np.pi*3.1*k))*np.exp(-k*dc) for r,a,dc in((1,1,1.1),(2.01,.45,1.9),(3.02,.2,3))),g,R.uniform(-.4,.4),.7)
tune=(659.3,622.3,493.9,659.3,622.3,466.2,329.6)
# A village
for i,f in enumerate(tune):bell(1.2+i*.95,f*.944,.055)
for q in np.arange(.8,9.2,1.67):step(q,.2,pan=-.2);creak(q-.1,.5,.06,-.2,12,30)
bones(9.2,8,.2,0,.06);swell(9.4,1.1,.12);boom(10.45,.45);whisper(10.3,1.7,.05,.5)
# B bedroom
for q in np.arange(12.3,14.2,1.1):breath(q,.45,.07,True,-.2);breath(q+.5,.5,.07,False,-.2)
for q in(14.4,14.95,15.5):boom(q,.8,62,.9,.5);add(q,nz(.2,80,1200)*np.exp(-T(.2)*28),.55,-.5,.5)
for q in np.arange(15.6,22.8,.82):heart(q,.14)
breath(14.7,.6,.14,True);creak(16.6,3.6,.14,.3,9,24);bones(17.0,9,.08,.3,.3);bones(20.0,7,.2,-.2,.05)
# C window: the music box, waved along to, then sour
for i,f in enumerate(tune[:5]):bell(24.0+i*.8,f,.06)
creak(28.6,1.5,.2,.2,8,50);bones(28.7,16,.2,.2,.08);bones(30.3,6,.26,.1,.05);shriek(30.35,.9,.08,466);boom(30.4,.5)
for q in np.arange(29.0,34.8,.6):heart(q,.2)
creak(32.2,2.6,.14,0,14,40);swell(32.6,2.38,.22);breath(33.0,.8,.2,True,-.3)
# D door
boom(35.0,.8,40)
for i in range(4):bones(36.0+i*.3,1,.34,-.5)
creak(36.6,2.4,.24,-.4,8,46);whisper(38.4,3.0,.07,-.7);bones(39.6,14,.22,-.4,.18)
for q in np.arange(36.5,41.3,.55):heart(q,.22)
shriek(41.2,1.4,.15);boom(41.25,.8)
for q in np.arange(41.4,43.8,.27):step(q,.3,False,.3)
# E flight
boom(44,1.0,38,3);shriek(44,1.3,.12,554)
for q in np.arange(44,50.2,.22):step(q,.18,pan=.2)
for q in np.arange(44.1,50.4,.476):
    for j,o in enumerate((0,.07,.25,.32)):k=T(.15);add(q+o,np.sin(2*np.pi*58*k)*np.exp(-k*28),.2,-.5,.2)
for i,q in enumerate(np.arange(44,50.2,.2935)):add(q,saw(55 if i%8<6 else 58.3,.27,10)*np.exp(-T(.27)*9),.085,.3*(-1)**i,.25)
for q in np.arange(44.3,50,.55):breath(q,.24,.13,True,.2);breath(q+.27,.24,.13,False,.2)
# the tree closes
for i,q in enumerate(np.arange(51.0,53.2,.33)):creak(q,1.1,.16,(-.6,.6)[i%2],10,34);bones(q+.1,4,.1,(-.6,.6)[i%2],.07)
boom(53.3,.7,36,3)
# F search, stare, take
for q in np.arange(56.5,59,.9):step(q,.14,pan=-.4);bones(q+.3,4,.12,-.4,.08)
for q in np.arange(56.3,61.6,1.0):heart(q,.2)
whisper(57.0,2.2,.06,-.8);creak(59.9,.9,.18,.3,10,30);boom(61.45,.7);bones(61.55,4,.4,0,.03)
shriek(62.3,2.0,.17,740);bones(62.3,30,.18,-.5,.07);boom(62.4,1.0,34,3)
creak(64.8,1.4,.14,.3,30,14)
for i,f in enumerate((329.6,493.9,622.3,659.3,987.8)):bell(65.5+i*.85,f,.065)
for q in np.arange(66.9,69.0,.8):step(q,.1,pan=.1)
boom(69.3,.5,44,2.6);whisper(69.4,1.4,.05,0)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,70.4,72],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
print('rms by 6s:',[round(float(20*np.log10(x[i*SR:(i+6)*SR].std()+1e-6)),1) for i in range(0,72,6)])
