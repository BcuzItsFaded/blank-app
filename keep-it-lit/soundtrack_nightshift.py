"""The Night Shift. usage: python soundtrack_nightshift.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=64.0
# synth + foley kit: add, T, nz, env, curve, boom, creak, bones, breath, heart, whisper, shriek, swell, step, bell
exec(read('soundtrack.py').split('# --- wind')[0].replace('D=84.0','D=%r'%LENGTH))
exec('def step'+read('soundtrack2.py').split('def step',1)[1].split('tune=')[0])

# ---- The Night Shift
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*.08*t+i))+.4*np.sin(4*np.pi*f*1.004*t))*curve(pts)*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
def click(q,g):add(q,nz(.02,2000,7000)*np.exp(-T(.02)*200),g,0,.3)
def tick(q,n,g=.07):bell(q,(523.3,587.3,659.3,698.5,523.3*.944,466.2)[n],g);click(q,.14)
# hum of the shop, then drones that tighten with each round
drone([50,100.4],[(0,0),(2,.5),(52,.5),(53,.4),(62,.5),(62.3,0),(64,0)],.022)
drone([41.2,43.6,61.7],[(0,0),(20,.3),(30,1),(33,.5),(40,1.4),(40.4,0),(41.5,1.5),(43,.8),(52,1.6),(52.2,0),(56,.4),(62,1.6),(62.3,0),(64,0)],.036)
drone([311,329.6,466],[(0,0),(27,0),(30,1),(33,0),(39,1),(40.4,0),(50,.6),(52,1.3),(52.2,0),(61,1),(62.3,0),(64,0)],.015)
def rnd(start,times):
    for i,q in enumerate(times):tick(start+q,i)
for q in np.arange(.6,8.6,.72):step(q,.14,False,pan=-.3)
boom(5.0,.25)
for q in np.arange(9.3,15.6,.6):step(q,.1,False)
rnd(9,[2,3.5,5,6.5]);click(9.2,.25)
for q in np.arange(21.2,27.4,.6):step(q,.1,False)
rnd(21,[1.2,2.3,3.4,4.5,6.4]);boom(27.45,.5);breath(28.4,.7,.14,True)
click(29.9,.3);click(30.1,.25);creak(30.1,1.2,.2,.4,12,50);bones(30.15,6,.22,.4,.06);swell(30.4,2.55,.14)
rnd(33,[1.4,2.1,2.8,3.5,4.4,6.0]);creak(34.0,.9,.15,0,30,60);bones(37.6,3,.26,.3,.04);boom(39.0,.55)
for q in np.arange(34,40.3,.62):heart(q,.2)
click(40.4,.35);bones(40.7,24,.22,-.4,.045);breath(41.0,.4,.15,True)
click(41.5,.3);shriek(41.5,1.4,.17);boom(41.5,1.0,38,2.4)
for q in np.arange(43.3,49,.6):step(q,.2,False,pan=-.8+(q-43)*.28);bones(q+.25,3,.14,-.8+(q-43)*.28,.06)
for q in np.arange(43.2,51.3,.5):heart(q,.24)
for q in np.arange(43.4,49,1.1):breath(q,.45,.08,True)
creak(49.2,1.6,.22,-.2,9,40);bones(49.3,14,.18,-.2,.1);whisper(50.0,1.4,.08,-.5);bones(51.0,2,.4,0,.03)
shriek(51.4,.9,.19,740);boom(51.4,.9)
for q in np.arange(53.6,58.9,.6):step(q,.1,False)
rnd(53,[1.4,2.1,2.8,3.5,4.4,5.8]);click(53.2,.25)
creak(60.0,1.7,.2,-.5,10,36);bones(60.1,18,.2,-.5,.09);swell(60.6,1.75,.3);shriek(61.6,.75,.14,554)
boom(62.35,1.0,34,1.6);bell(62.5,233,.07)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
