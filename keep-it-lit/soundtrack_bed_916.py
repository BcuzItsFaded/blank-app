"""Don't Look Under the Bed. usage: python soundtrack_bed_916.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=90.0
# synth + foley kit: add, T, nz, env, curve, boom, creak, bones, breath, heart, whisper, shriek, swell, step, bell
exec(read('soundtrack.py').split('# --- wind')[0].replace('D=84.0','D=%r'%LENGTH))
exec('def step'+read('soundtrack2.py').split('def step',1)[1].split('tune=')[0])

# ---- Don't Look Under the Bed. Times follow CUT in src/shots_bed_916.js
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*.08*t+i))+.4*np.sin(4*np.pi*f*1.004*t))*curve(pts)*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
def tock(q,g=.10,k=0):x=T(.05);add(q,(np.sin(2*np.pi*(1500 if k else 1150)*x)*.5+nz(.05,900,4500)*.6)*np.exp(-x*120),g,.25,.35)
def scratch(q,g,p=0):
    for i in range(4):d=.09;add(q+i*.05,nz(d,1400,6000)*np.sin(np.pi*T(d)/d)*(1+np.sign(np.sin(2*np.pi*70*T(d))))*.5,g*(1-.15*i),p+.1*i,.25)
def static(q,d,g):
    x=nz(d,500,9000);n=max(2,int(d*26));add(q,x*np.repeat(R.random(n)>.35,int(np.ceil(len(x)/n)))[:len(x)]+.4*np.sin(2*np.pi*3100*T(d))*(R.random()*.3),g,0,.15)
def violin(q,d,f0,f1,g,p=0,grit=.5):
    x=T(d);f=np.linspace(f0,f1,len(x))*(1+.012*np.sin(2*np.pi*5.7*x+R.random()*6)+.004*np.interp(x,np.linspace(0,d,int(d*14)+2),R.uniform(-1,1,int(d*14)+2)))
    y=np.tanh((saw(f,d,11)+grit*nz(d,1500,6000)*(1+np.sin(2*np.pi*31*x)))*1.3);add(q,y*np.clip(x/d*1.3,.05,1)*np.minimum(1,(d-x)/.05),g,p,.5)
def sting(q,g):
    boom(q,g,44,2.0,.6);shriek(q,.9,g*.22,587)
    for f in(110,116.5,164.8,233):add(q,saw(f,1.6,7)*np.exp(-T(1.6)*2.4),g*.10,R.uniform(-.5,.5),.5)
def rustle(q,d,g,p=0):add(q,nz(d,700,4200)*np.abs(np.interp(T(d),np.arange(0,d+.2,.07),R.uniform(-1,1,len(np.arange(0,d+.2,.07)))))*np.sin(np.pi*T(d)/d),g,p,.2)

for c in(0,1):
    w=filt(R.standard_normal(N),90,420);dry[:,c]+=w/w.std()*.010
drone([36.7,55,58.3],[(0,0),(4,.35),(10,.5),(15,1),(20,.7),(24.6,.9),(27.2,1.2),(30,.6),(36.6,1.2),(40,1.7),(42.4,1),(52,1),(60,1.3),(65,1.6),(69,1.9),(73.1,2.1),(73.2,0),(78.5,0),(82,.5),(88,1.6),(88.9,1.8),(88.95,0),(90,0)],.036)
drone([293.7,311.1,440],[(0,0),(15,0),(17,.5),(20,.1),(25.4,.9),(27,.4),(30,.1),(37,.6),(40,1.2),(42,.3),(52,.3),(55,0),(69,1),(73.1,1.4),(73.2,0),(84,0),(88,.9),(88.9,1),(88.95,0),(90,0)],.012)
# a small lullaby that keeps losing its way
for q,f in((.8,659.3),(1.6,587.3),(2.4,523.3),(3.6,493.9),(10.6,659.3),(11.5,587.3),(12.4,493.9),(20.6,523.3),(21.6,466.2),(79.0,659.3),(80.0,587.3),(81.0,523.3),(82.4,493.9),(83.6,466.2)):bell(q,f,.035)
# 1 clock, scratching, the hand
for i,q in enumerate(np.arange(.5,23.0,.5)):tock(q,.10 if q<10 else .05,i%2)
for q in(4.5,5.1,5.6,6.3,6.8,7.2):scratch(q,.10+.02*(q-4),.35)
rustle(7.74,.22,.35,.35);boom(7.74,.25);breath(8.0,.45,.16,True)
# 2 leaning over; something overhead
rustle(10.3,1.4,.12,.3);creak(11.0,1.1,.12,.3,12,34);boom(14.6,.35,38,3);rustle(13.6,.7,.12)
for i,q in enumerate(np.arange(15.0,19.4,.53)):creak(q,.42,.13,.7-i*.17,14,46);bones(q+.1,3,.10,.7-i*.17,.05)
add(14.6,filt(R.standard_normal(int(5.2*SR)),28,80)/6*env(5.2,1.5,1.5),1.0,0,.3);breath(16.0,.9,.12)
# 3 the photograph
rustle(20.2,.6,.10);click=lambda q,g:add(q,nz(.02,2000,7000)*np.exp(-T(.02)*200),g,0,.3)
click(23.5,.3);static(24.7,.72,.20);sting(25.4,.85);breath(25.9,.5,.2,True)
rustle(27.02,.35,.3);sting(27.1,.5);static(27.1,.25,.10);breath(28.2,1.1,.14);breath(29.3,.6,.10)
# 4 the warning: the heart runs faster and faster
q=30.2;gap=.95
while q<41.8:heart(q,.22+.012*(q-30));q+=gap;gap=max(.40,gap*.945)
for q in(30.7,31.3,31.9,32.5):rustle(q,.4,.2);bones(q+.1,3,.16,0,.06)
breath(31.4,.5,.2,True);add(34.35,nz(.95,2600,7500)*env(.95,.12,.4),.13,.1,.4)
bones(35.4,3,.2,.3,.04);boom(36.6,.7,40)
for i,q in enumerate(np.arange(37.1,39.9,.45)):bones(q,7,.2+.03*i,(-1)**i*.3,.035);creak(q,.4,.14,0,10,34)
swell(37.6,2.4,.25)
# 5 under the bed
rustle(40.7,.9,.3,.3);boom(41.3,.35);rustle(42.0,.4,.25,.2)
boom(43.36,.8,52,1.2);boom(43.44,.5,48,1);creak(43.5,.9,.24,.2,9,30)
for q,p in((45.0,.1),(46.3,-.15),(47.6,-.4),(49.0,-.7),(50.6,-.9)):step(q,.42*(1 if q<50 else .5),False,p);creak(q+.03,.75,.26*(1 if q<50 else .5),p,9,32)
for i,q in enumerate(np.arange(43.9,54.5,1.25)):breath(q,.62,.13,True);breath(q+.62,.55,.10)
for q in np.arange(43.4,52,.62):heart(q,.17)
# 6 photographs: a violin climbing out of tune
violin(52.4,12.5,146.8,440,.085,-.3);violin(55.0,9.9,155.6,622,.075,.35,.8);violin(60.5,4.5,311,932,.05,0,1)
for q in(55.3,56.9,58.2,59.6):rustle(q,.5,.16,-.2);bell(q+.25,370,.03)
for q in np.arange(60,69,.55):heart(q,.2)
# 7 the trap
boom(65.5,.6,38);creak(66.4,2.2,.34,0,10,70);bones(66.5,12,.2,0,.14);violin(65.2,3.75,622,1245,.07,0,1)
for i,q in enumerate(np.arange(69.05,70.2,.2)):step(q,.3,False,(-1)**i*.3)
for i in range(14):rustle(69.8+i*.13,.3,.22,R.uniform(-.8,.8));scratch(70.0+i*.2,.14,R.uniform(-.8,.8))
shriek(70.9,2.1,.13,494);swell(70.6,2.5,.34);violin(69.1,4.0,740,1480,.07,.2,1.2)
for q in np.arange(69,73,.33):heart(q,.3)
boom(73.12,1.3,42,.6,.1);add(73.12,nz(.10,300,5000)*np.exp(-T(.10)*50),.8,.3,.05)
# 8 the next night
for i,q in enumerate(np.arange(78.5,88,.5)):tock(q,.09,i%2)
creak(78.35,.9,.18,.6,14,48);[step(q,.2,False,.5) for q in(79.0,79.5,80.0,80.5)];boom(81.0,.3,70,.5);rustle(81.4,.9,.14);breath(82.8,1.2,.09);breath(85,1.3,.07)
for q in(84.2,84.7,85.3,86.0,86.6):scratch(q,.12,-.2)
creak(85.4,2.0,.18,-.1,8,26);bones(86.4,8,.2,-.1,.12);swell(86.0,2.15,.4)
shriek(88.14,.76,.36,784);shriek(88.14,.76,.26,1108);boom(88.14,1.4,40,.9,.2);static(88.14,.7,.16)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry*=curve([(0,1),(73.35,1),(73.9,0),(78.0,0),(78.3,1),(88.88,1),(88.94,.12),(89.8,0),(90,0)])[:,None]
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
