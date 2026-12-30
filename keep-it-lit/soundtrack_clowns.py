"""The Last Show. usage: python soundtrack_clowns.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=66.0
# synth + foley kit: add, T, nz, env, curve, boom, creak, bones, breath, heart, whisper, shriek, swell, step, bell
exec(read('soundtrack.py').split('# --- wind')[0].replace('D=84.0','D=%r'%LENGTH))
exec('def step'+read('soundtrack2.py').split('def step',1)[1].split('tune=')[0])

# ---- The Last Show
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*.08*t+i))+.4*np.sin(4*np.pi*f*1.004*t))*curve(pts)*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
def click(q,g,p=0):add(q,nz(.02,2000,7000)*np.exp(-T(.02)*200),g,p,.3)
def organ(q,f,d,g,p=0):
    x=T(d);v=1+.006*np.sin(2*np.pi*5.5*x)
    y=sum(np.sin(2*np.pi*f*h*x*v)/h for h in(1,2,3,5))*np.minimum(1,x/.02)*np.minimum(1,(d-x)/.05)
    add(q,y,g,p,.45)
def honk(q,f=230,g=.22):
    x=T(.28);y=np.tanh(4*np.sin(2*np.pi*f*x*(1-.25*x)))*np.minimum(1,x/.01)*np.minimum(1,(.28-x)/.06);add(q,y,g,.1,.35)
def haha(q,n,f,g,p=0,rate=.17):
    for i in range(n):
        x=T(.13);y=sum(np.sin(2*np.pi*f*h*x*(1-.5*x))/h for h in(1,2,3))*np.sin(np.pi*x/.13)
        add(q+i*rate,y+nz(.13,600,2500)*np.sin(np.pi*x/.13)*.4,g*(1-.4*i/n),p,.5);f*=.95
# an original waltz, on a fairground organ that sags as things go wrong
TUNE=[392,466.2,554.4,523.3,440,370,392,466.2,587.3,554.4,523.3,415.3]
def waltz(a,b,g,slow=0,flat=1):
    q=a;i=0;beat=.3
    while q<b:
        organ(q,TUNE[i%12]*flat,beat*.9,g,-.2)
        organ(q,(98,146.8,146.8)[i%3]*flat,beat*.6,g*1.3,.2)
        q+=beat;i+=1;beat*=1+slow;flat*=1-slow*.25
drone([46,69.3],[(0,0),(3,.5),(15,.6),(24,1.4),(26,1),(35,1.5),(41,.4),(48,1.4),(49,1.5),(51.5,.3),(55,1.6),(57.6,.2),(66,.5)],.03)
drone([277,293,415],[(0,0),(15,0),(19,.5),(24,1),(26,.3),(31,1.2),(34.9,0),(35.4,.4),(40.6,1.3),(40.8,0),(43,0),(47.5,1),(47.7,0),(49,1.3),(51.3,1.4),(51.5,0),(53,.3),(57.2,1.6),(57.6,0),(63,.8),(64.4,0),(66,0)],.014)
# A: the walk up
waltz(.5,6.8,.035)
for q in np.arange(.4,6.4,.6):step(q,.11,False,pan=-.5+q*.1)
boom(6.8,.3)
# B: the first clown (starts at 7)
click(8.2,.4);boom(8.2,.35,70,.5);waltz(8.4,12.0,.05);honk(12.1);honk(12.55,205)
for i,q in enumerate(np.arange(11.5,13.3,.26)):click(q,.12,-.3 if i%2 else .3)
breath(14.0,.6,.09);creak(13.5,.6,.12,.2,30,70)
# C: more of them (16)
waltz(16,25.4,.04,.012,.97)
for i,q in enumerate([17.6,19.8,21.8,23.6]):
    click(q,.45);boom(q,.3+i*.12);click(q+.45,.35);honk(q+.5,180-i*18,.1+i*.03)
for i in range(6):haha(23.0+i*.35,4,300+90*(i%3),.05,(-1)**i*.6)
for q in np.arange(19,26,.55):heart(q,.22)
whisper(20.4,1.0,.1,-.4);breath(22.3,.5,.16,True)
# D: it unfolds (26)
waltz(26,31,.03,.04,.9)
for i,q in enumerate([27.1,28.1,28.9,29.7,30.4]):bones(q,9,.3+i*.04,(-1)**i*.4,.025)
swell(28.0,2.6,.2);creak(31.1,1.3,.2,0,10,34);boom(31.0,.7)
for i,q in enumerate([32.4,33.2,33.9]):haha(q,5,330-i*20,.13,-.5,.15)
breath(34.4,.5,.2,True)
# H: the roof (35)
for i,q in enumerate([.5,1.5,2.4,3.2,3.9,4.5,5.0,5.4]):
    w=35+q;click(w,.4);boom(w,.2+i*.07,60-i*2,.6);bones(w+.02,8+i,.28+i*.03,.8-i*.22,.022);honk(w+.03,120+i*9,.04+i*.008)
for q in np.arange(35.2,40.8,.42):heart(q,.24)
for q in np.arange(35.4,40.4,.8):breath(q,.3,.12,True)
boom(40.75,1.0,36,1.5)
# R: the flame (41). Almost silence, then it is there.
for q in np.arange(41.6,47,1.15):breath(q,.6,.1,True)
for q in np.arange(42,46.6,.85):heart(q,.2)
for f,q in((659.3,41.8),(587.3,42.9),(523.3,44.1),(415.3,45.5)):bell(q,f,.035)
creak(42.6,3.4,.09,.5,6,16);whisper(45.0,1.2,.09,.6);bones(46.7,3,.3,.3,.05)
shriek(47.45,.3,.1,1100);haha(46.3,3,95,.16,.3,.3);boom(47.6,1.1,36,1.8)
# E: the face (49)
shriek(49.1,1.7,.2,700);boom(49.05,1.0);honk(49.1,150,.3);haha(49.5,9,520,.14,0,.13);boom(51.35,1.0,34,.4)
# P: the smile (51.6)
for q in np.arange(51.9,57.4,.5):heart(q,.2+.03*(q-52))
breath(51.9,.5,.18,True);breath(52.6,.45,.18,True)
creak(53.2,2.4,.3,0,14,60)
for i in range(9):bones(53.2+i*.27,2,.18,(-1)**i*.3,.02)
click(55.5,.5);boom(55.5,.8);swell(55.6,2.0,.28);shriek(56.2,1.4,.12,480)
for i in range(7):haha(55.8+i*.22,6,160+60*(i%4),.05+i*.008,(-1)**i*.7,.15)
boom(57.6,1.0,34,1.2)
# F: the new seat (58)
click(58.8,.4);waltz(59.2,62.2,.045);honk(62.6,230,.12);haha(63.6,6,140,.12,0,.26);boom(64.4,.9);bell(64.5,207.7,.07)
shriek(65.25,.45,.24,880);boom(65.25,1.0,36,.7);honk(65.25,160,.3)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
