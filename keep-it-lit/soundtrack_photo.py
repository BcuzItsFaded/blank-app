"""Hold Still. usage: python soundtrack_photo.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=64.0
# synth + foley kit: add, T, nz, env, curve, boom, creak, bones, breath, heart, whisper, shriek, swell, step, bell
exec(read('soundtrack.py').split('# --- wind')[0].replace('D=84.0','D=%r'%LENGTH))
exec('def step'+read('soundtrack2.py').split('def step',1)[1].split('tune=')[0])

# ---- Hold Still
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*.08*t+i))+.4*np.sin(4*np.pi*f*1.004*t))*curve(pts)*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
def click(q,g,p=0):add(q,nz(.02,2000,7000)*np.exp(-T(.02)*200),g,p,.3)
def flash(q,g=.5):
    click(q-.04,g*.8,.4);x=T(.5);add(q,nz(.5,300,8000)*np.exp(-x*13),g,.2,.6);boom(q,g*.8,55,.6)
    x=T(2.2);add(q+.15,np.sin(2*np.pi*(1900*x+260*x*x))*np.exp(-x*1.6)*np.minimum(1,x/.1),.014,.3,.3)
def drip(q,g=.07):x=T(.12);add(q,np.sin(2*np.pi*(900+2600*x)*x)*np.exp(-x*38),g,R.uniform(-.6,.6),.8)
drone([45,67.4],[(0,0),(3,.5),(9,.6),(22,1.3),(23,.6),(33,.9),(41,1.4),(43,.8),(45.9,1.3),(46,.4),(51.7,1.5),(51.9,.2),(58,.6),(60.6,1.3),(61.3,0),(64,0)],.032)
drone([262,277.2,392],[(0,0),(12,0),(17,.5),(22.3,1),(22.6,0),(30,0),(33,.7),(34,.1),(38.5,.3),(42.5,1.3),(42.7,0),(47,.3),(51.6,1.4),(51.8,0),(57.8,0),(60.5,1),(61.3,0),(64,0)],.014)
for q in np.arange(.6,8.8,1.0):click(q,.1,-.5)
creak(7.0,.6,.1,.4,25,60);whisper(8.0,.7,.06,-.3)
for i,q in enumerate([10.6,13.8,17.0,20.2]):
    flash(q,.42+.04*i);bones(q+.1,3+3*i,.12+.06*i,.6-i*.4,.04)
    creak(q+1.2,.5,.12,-.4+i*.1,20,50);boom(q+1.35,.25)
for q in np.arange(15,22.4,.6):heart(q,.18)
breath(18.9,.5,.12,True);breath(22.0,.4,.18,True)
for q in np.arange(23.3,43,.93):drip(q+R.uniform(0,.4))
for i,q in enumerate([24.0,26.0,28.6,31.1]):bell(q,(466.2,440,392,370)[i],.05)
bones(32.4,6,.25,.2,.07);breath(33.0,.5,.12,True)
swell(35,3.4,.1);creak(38.6,2.4,.1,-.4,7,20);whisper(40.2,1.4,.1,-.6)
for q in np.arange(38.5,46,.62):heart(q,.24)
bones(40.7,3,.35,-.3,.04);shriek(41.3,.9,.08,1100);breath(42.0,.6,.16,True)
creak(43.6,2.0,.24,-.6,9,34);bones(43.7,14,.26,-.6,.13);breath(45.1,.5,.2,True);click(45.95,.5)
for q in np.arange(46.1,51.2,.42):heart(q,.28)
for i,q in enumerate([47.0,48.6,50.0]):flash(q,.5+.05*i);bones(q+.4,7,.25+.05*i,-.6+.3*i,.06);breath(q+.9,.35,.16,True)
flash(51.1,.65);shriek(51.1,.7,.24,760);boom(51.1,1.1,36,1.8);boom(51.75,.9,34,1.4)
for q in np.arange(53.6,60.4,1.0):click(q,.1,-.5)
bell(54.2,466.2,.04);bell(56.2,440,.04);bones(58.2,4,.35,-.3,.05);creak(59.2,1.0,.16,-.3,8,24);swell(59.0,1.6,.22)
flash(60.6,.65);shriek(60.65,.6,.16,620);boom(61.3,.9,34,1.8);bell(61.8,207.7,.07)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
