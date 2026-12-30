"""The Last Show. usage: python soundtrack_clowns.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=48.0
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
drone([46,69.3],[(0,0),(3,.5),(17,.6),(26,1.4),(28,1),(39,1.4),(39.7,.2),(48,.5)],.03)
drone([277,293,415],[(0,0),(17,0),(21,.5),(26,1),(28,.3),(33,1.2),(36.7,0),(37,1.3),(39.4,1.4),(39.6,0),(46,1),(48,0)],.014)
waltz(.6,7.6,.035)
for q in np.arange(.5,7.4,.62):step(q,.11,False,pan=-.5+q*.1)
boom(7.7,.3)
click(9.2,.4);boom(9.2,.35,70,.5);waltz(9.4,13.0,.05);honk(13.1);honk(13.55,205)
for i,q in enumerate(np.arange(12.5,14.3,.26)):click(q,.12,-.3 if i%2 else .3)
breath(15.0,.6,.08);creak(14.5,.6,.1,.2,30,70)
waltz(18,27.4,.04,.012,.97)
for i,q in enumerate([19.6,21.8,23.8,25.6]):
    click(q,.45);boom(q,.3+i*.12);click(q+.45,.35);honk(q+.5,180-i*18,.1+i*.03)
for i in range(6):haha(25.0+i*.35,4,300+90*(i%3),.05,(-1)**i*.6)
for q in np.arange(21,28,.55):heart(q,.2)
whisper(22.4,1.0,.08,-.4);breath(24.3,.5,.14,True)
waltz(28,33,.03,.04,.9)
for i,q in enumerate([29.1,30.1,30.9,31.7,32.4]):bones(q,9,.3+i*.04,(-1)**i*.4,.025)
swell(30.0,2.6,.2);creak(33.1,1.3,.2,0,10,34);boom(33.0,.7)
for i,q in enumerate([34.4,35.2,35.9]):haha(q,5,330-i*20,.13,-.5,.15)
for i in range(9):haha(34.6+i*.24,5,170+55*(i%5),.06+i*.006,(-1)**i*.7,.14)
shriek(37.3,1.6,.19,700);boom(37.3,1.0);honk(37.35,150,.3);haha(37.8,9,520,.14,0,.13);shriek(38.7,.9,.19,930);boom(39.62,1.0,34,1.6)
click(40.8,.4);waltz(41.2,44.2,.045);honk(44.7,230,.12);haha(45.6,7,140,.12,0,.28);boom(46.7,.9);bell(46.8,207.7,.07)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
