"""Episode 3 score. Borrows the synth and foley kit from the earlier scores. usage: python soundtrack3.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here,'soundtrack.py')).read().split('# --- wind')[0].replace('D=84.0','D=80.0'))
OFF=12.0
_add=add
def add(q,*a,**k):_add(q+OFF,*a,**k)
exec('def step'+open(os.path.join(here,'soundtrack2.py')).read().split('def step',1)[1].split('tune=')[0])
def coin(q,g):
    k=T(.5);add(q,sum(np.sin(2*np.pi*f*k)*np.exp(-k*d) for f,d in((2350,11),(3720,14),(5300,20))),g,.1,.4)
def snip(q,g):
    for o in(0,.07):add(q+o,nz(.03,3000,9000)*np.exp(-T(.03)*150),g,-.1,.25)
def glass(q,g,pan=0):
    k=T(1.2);f=1200+1400*R.random();add(q,(np.sin(2*np.pi*f*k)+.5*np.sin(2*np.pi*f*2.76*k))*np.exp(-k*5),g,pan,.55)
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*.09*t+i))+.4*np.sin(4*np.pi*f*1.004*t))*curve([(0,0)]+[(a+OFF,v) for a,v in pts if a+OFF>0])*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
drone([55,58.3,82.4],[(0,0),(3,.7),(22,.9),(32,1.6),(34,.6),(45,.9),(46,.7),(55,1.7),(61.8,1.6),(62,.4),(66,1.2),(68,0)],.036)
drone([277,293.7,415],[(0,0),(24,0),(31,1),(34,0),(42,.6),(46,.2),(55,1.2),(61.9,0),(65,.7),(67.7,1),(68,0)],.015)
# A market: a crooked waltz, cart wheels, hanging glass
for i,f in enumerate((440,523.3,659.3,415.3,523.3,659.3,392,466.2,622.3,370,466.2,587.3)):bell(.8+i*.55+(i//3)*.2,f,.045)
for q in np.arange(.6,10.8,.62):step(q,.09,pan=-.2)
for q in np.arange(1,10.8,1.35):creak(q,.6,.07,-.3,14,34);glass(q+.4,.02,-.3)
# B the offer
for q in np.arange(14.9,18,.17):add(q,np.sin(2*np.pi*np.cumsum(np.linspace(260,520+200*R.random(),int(.09*SR)))/SR)*np.sin(np.pi*T(.09)/.09),.09,-.1,.3)
coin(14.4,.08);swell(15.5,2.5,.06)
whisper(12.6,2.2,.06,.5);whisper(17.4,1.8,.06,.5);creak(20.4,.7,.09,.4,20,40);boom(20.8,.3)
for q in np.arange(19,22,.75):heart(q,.14)
# C the cut
for q in np.arange(23.5,26,.349):snip(q,.2)
boom(26.1,.6,52,1.6);shriek(26.2,1.1,.07,830)
for q in np.arange(26.4,31,.33):add(q,nz(.3,800,5000)*np.sin(np.pi*T(.3)/.3),.07,R.uniform(-.4,.4),.4)
for q in np.arange(24,31.4,.55):heart(q,.2)
swell(29.4,2.2,.16);creak(28.2,3.0,.15,.2,30,9);boom(31.55,.9,62,.9);glass(31.55,.12,.3)
# D unseen: the crowd, then nothing
for q in np.arange(34.2,45.6,.27):step(q+.1*R.random(),.075*(1-.6*(q-34)/12),pan=R.uniform(-.8,.8))
for q in(36.4,37.0,37.6):whisper(q,.5,.035,R.uniform(-.8,.8))
breath(40.5,.8,.13,True);breath(43.2,1.2,.16,False);bell(43.4,329.6,.04)
# E the tent
for q in np.arange(46.3,52.5,.35):glass(q,.012+.004*(q-46),R.uniform(-.8,.8))
for q in np.arange(48.6,52.6,.22):add(q,nz(.04,600,3000)*np.exp(-T(.04)*120),.11,R.uniform(-.7,.7),.3)
for q in np.arange(46.6,51,.8):step(q,.09,False)
for q in np.arange(49,53,.6):heart(q,.2)
creak(52.2,.5,.16,0,40,110);boom(52.95,.9);glass(53.0,.2)
for i in range(16):add(53+i*.09,nz(.9,600+80*i,5200)*np.sin(np.pi*T(.9)/.9),.07,R.uniform(-.8,.8),.55)
swell(53.0,2.9,.3)
# F collection, then home
for q in np.arange(56,61.4,.45):whisper(q,.8,.05+.006*(q-56),R.uniform(-.9,.9))
boom(58.75,.9,40);shriek(58.75,2.2,.16,700);bones(58.8,26,.2,0,.07);boom(61.6,.6,34)
for i,f in enumerate((440,523.3,659.3)):bell(62.2+i*.42,f,.06)
for q in(62.9,63.6):add(q,nz(.35,500,2400)*np.sin(np.pi*T(.35)/.35),.1,(-.4,.4)[int(q>63)],.3)
creak(65.3,.9,.2,.3,10,44);bones(65.4,6,.24,.3,.05);boom(65.45,.8);whisper(65.6,1.9,.11,.4);coin(66.9,.14)
# R: the forest after episode 2
OFF=0.0
for ch in(0,1):
    w=filt(R.standard_normal(N),180,650);w/=w.std();dry[:,ch]+=w*.028*curve([(0,0),(1,1),(11.6,1),(12.4,0)])
drone([41.2,43.6,61.7],[(0,0),(3,.7),(7,.9),(10,1.6),(11.8,1.3),(12.4,0)],.036)
for q,f in((.8,659.3),(1.7,622.3),(2.6,493.9),(3.8,466.2)):bell(q,f*.944,.055)
for q in(2.6,4.3):boom(q,.3,50,1.2);add(q,nz(.3,2500,8000)*np.exp(-T(.3)*12),.08,0,.3)
for q in np.arange(5.4,9,.93):step(q,.12,pan=.2)
creak(7.0,2.6,.2,-.4,10,50);bones(7.2,22,.2,-.4,.11);swell(8.4,1.55,.14);boom(9.95,.85,40);whisper(10.2,1.7,.07,-.5)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,79,80],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
print('rms by 6s:',[round(float(20*np.log10(x[i*SR:(i+6)*SR].std()+1e-6)),1) for i in range(0,80,6)])
