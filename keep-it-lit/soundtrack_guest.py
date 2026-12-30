"""The Guest. usage: python soundtrack_guest.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=46.0
# synth + foley kit: add, T, nz, env, curve, boom, creak, bones, breath, heart, whisper, shriek, swell, step, bell
exec(read('soundtrack.py').split('# --- wind')[0].replace('D=84.0','D=%r'%LENGTH))
exec('def step'+read('soundtrack2.py').split('def step',1)[1].split('tune=')[0])

# ---- The Guest
def drone(fs,pts,g):
    for i,f in enumerate(fs):
        x=(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*.08*t+i))+.4*np.sin(4*np.pi*f*1.004*t))*curve(pts)*g
        dry[:,i%2]+=x*.6;dry[:,1-i%2]+=x*.3;wet[:,0]+=x*.2;wet[:,1]+=x*.2
def click(q,g,p=0):add(q,nz(.02,2000,7000)*np.exp(-T(.02)*200),g,p,.3)
def knock(q):
    for k in range(3):
        x=T(.25);add(q+k*.32,np.sin(2*np.pi*(95-30*x)*x)*np.exp(-x*24)+nz(.25,200,900)*np.exp(-x*40)*.5,.5,.2,.6)
def legs(a,b,rate,g,p=0):
    for q in np.arange(a,b,rate):click(q+R.uniform(0,rate*.5),g*R.uniform(.5,1),p+R.uniform(-.4,.4))
# rain: loud outside, muffled indoors
for c in(0,1):
    r=R.standard_normal(N);hi=filt(r,900,7000);lo=filt(r,90,420)
    dry[:,c]+=hi/hi.std()*.035*curve([(0,0),(1,1),(8,1),(8.1,.12),(39.5,.1),(39.9,1),(45,1),(46,0)])+lo/lo.std()*.02
drone([48,72.3],[(0,0),(3,.6),(17,.7),(24,1.4),(28,1),(39.4,1.3),(39.6,.3),(46,.4)],.03)
drone([293,311,440],[(0,0),(11,0),(15,.5),(17.5,1),(18,0),(21,0),(26,1.2),(27.6,0),(33,.3),(36,1),(36.7,0),(37,1.3),(39.2,1.5),(39.4,0),(43,0),(44.6,1),(45,0),(46,0)],.015)
for q in np.arange(.6,4.4,.62):step(q,.13,False,pan=-.5+q*.12)
knock(4.7);creak(5.7,1.1,.22,.2,14,40);boom(7.3,.3)
click(9.0,.3);creak(11.2,.7,.08,.3,20,50)
for i,q in enumerate([11.4,12.4,13.4,14.4]):bones(q,4,.14+i*.03,.4,.05)
bell(16.5,466.2,.05);bones(16.5,3,.3,.3,.03);whisper(16.8,1.0,.09,.3)
creak(19.0,.8,.18,0,12,40);bones(19.9,6,.35,0,.04);bones(20.8,8,.35,0,.04)
for i,q in enumerate([21.0,21.9,22.8,23.7]):
    bones(q,9,.3+i*.04,(-1)**i*.5,.022);boom(q,.3+i*.08)
breath(21.5,.6,.14,True);swell(23.5,2.6,.22);shriek(26.2,1.3,.17);boom(26.2,1.0,36,2.2);legs(26.4,27.6,.06,.2)
legs(28.2,31.3,.075,.3,-.5);legs(31.9,33.3,.075,.25,.5)
for q in np.arange(28.5,36.7,.55):heart(q,.22)
for q in np.arange(29,33.5,1.2):breath(q,.4,.08,True)
creak(33.4,2.0,.16,.3,8,30);whisper(34.6,1.4,.08,.4);bones(35.5,8,.3,.4,.06);swell(35.4,1.6,.25)
shriek(36.95,1.9,.2,700);boom(37.0,.9);legs(37.2,39.1,.045,.4);shriek(38.4,.85,.2,930);boom(39.25,1.0,34,1.6)
for q in np.arange(40.4,41.0,.3):step(q,.1,False)
knock(40.3);creak(41.6,1.0,.2,.2,14,40);legs(43.0,44.4,.09,.22,.2);bones(44.3,4,.3,0,.04);boom(45.0,.8);bell(45.1,207.7,.07)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
