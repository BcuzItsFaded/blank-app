# Marker scratch follows the real pen speed (track.json from penTrack()); the rest are bundled Pixabay effects on visible actions.
import json,re,sys,subprocess,numpy as np,soundfile as sf
SR=48000;D=182.3;N=int(SR*D);J=json.load(open(sys.argv[1]));track=J['track'];SFX=sys.argv[2];rng=np.random.default_rng(7)
def band(lo,hi):
    X=np.fft.rfft(rng.standard_normal(N));f=np.fft.rfftfreq(N,1/SR)
    X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(X,N);return x/np.abs(x).std()
v=np.zeros(len(track))
for i in range(1,len(track)):
    a,b=track[i-1],track[i]
    if a and b:
        d=np.hypot(b[0]-a[0],b[1]-a[1]);v[i]=min(d,45)/45 if d<140 else 0
v=np.convolve(v**.6,np.ones(3)/3,'same');t=np.arange(N)/SR
out=band(1800,5200)*np.interp(t,np.arange(len(v))/60,v)*.011
for a,d in[(a,d) for a,d,k in J['tr'] if k=='erase']:
    u=(t-a)/d;out+=band(350,1600)*np.where((u>0)&(u<1),np.abs(np.sin(u*np.pi*8))**.7,0)*.03
def load(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{SFX}/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(r,np.float32);return x/np.abs(x).max()
def put(n,at,g):
    global out
    x=load(n);x=x[:int(SR*2.2)].copy();k=int(np.argmax(np.abs(x)));s=int(at*SR)-k   # peak lands on the action
    a=max(0,s);x=x[a-s:][:N-a];out[a:a+len(x)]+=x*g
W=json.load(open('narration/words.json'))
def T(i,w,n=0):return [x for k,x in W[i] if re.sub(r"[^a-z0-9'-]","",k.lower()).startswith(w)][n]
def bed(a,b,g,fade=1.0):                      # dry desert wind: slow-gusting filtered noise
    global out
    env=np.clip((t-a)/fade,0,1)*np.clip((b-t)/fade,0,1); gust=.65+.35*np.sin(t*.9)*np.sin(t*.37+1)
    out+=band(180,700)*env*gust*g
for a,d,k in J['tr']:
    if k=='pan':put('whoosh-short',a+.28,.09)
def burst(at_,dur,lo,hi,g,am=0,attack=.04):     # shaped noise: water rush, drain, splash
    global out
    env=np.clip((t-at_)/attack,0,1)*np.clip((at_+dur-t)/(dur*.6),0,1)
    out+=band(lo,hi)*env*((.6+.4*np.sin(t*am*2*np.pi)*np.sin(t*am*.61*2*np.pi)) if am else 1)*g
def blip(at_,g=.03,f=420):                      # one bubble
    global out
    u=t-at_;env=np.where((u>0)&(u<.09),np.sin(np.pi*np.clip(u/.09,0,1))**2,0)
    out+=np.sin(2*np.pi*(f*u+2600*u*u))*env*g
def bubbling(a,b,g=.02,every=.55):
    x=a
    while x<b: blip(x,g*(.5+rng.random()),300+rng.random()*420); x+=every*(.4+rng.random())
burst(.1,2.6,250,2600,.05,7,.35); bubbling(.4,4.3,.028,.28)                 # water rushes in
burst(T('a2','drained')-.1,1.3,300,3200,.04,11); bubbling(T('a2','drained'),T('a2','drained')+1.1,.03,.12)
burst(T('a3','fished')-.15,.7,500,5000,.045,19); put('pop',T('a2','alive')-.1,.16)
for i in range(7): put('click-soft',W['a4'][0][1]+.4+i*(T('a4','week')-W['a4'][0][1]-.3)/7,.16)   # seven days
bubbling(W['a6'][0][1]-.2,T('a6','before'),.012,.7)              # silence on "some of them did", then soft water
burst(T('a6','before')-.3,1.1,300,2600,.02,11)
bed(W['b1'][0][1]-.5,W['b6'][0][1]+.8,.017,1.2)                                  # soft wind
def rain(a,b,g,fade=1.2,hi=1700):
    global out
    env=np.clip((t-a)/fade,0,1)*np.clip((b-t)/fade,0,1); out+=band(350,hi)*env*g
rain(W['b6'][0][1]+.3,W['b6'][-1][1]+.9,.02)                                     # muffled rain
bubbling(T('b6','fills'),W['b6'][-1][1]+.4,.022,.3)
bed(W['c1'][0][1]-.4,W['c1'][-1][1]+.5,.006)
for n,i in (('eight',0),('full',0),('seven',0)): put('click',T('c4',n),.22)          # three ticks
for i in range(8): put('click-soft',T('c5','eight')-.25+i*.17,.1)
put('ping',T('c6','alive')+.3,.08); put('pop',T('c8','how'),.14)
bubbling(W['d1'][0][1]-.4,W['d9'][-1][1]+.3,.011,.85)
for w,n in (('d2','carbon'),('d3','down'),('d8','lactate')): put('click',T(w,n),.2); put('ping',T(w,n)+.05,.035)
for w,n in (('e1','down'),('e2','oxygen'),('e2','energy')): put('click-soft',T(w,n)-.4,.24)
burst(T('e3','came')-.5,1.6,300,3000,.038,9); bubbling(T('e3','came')-.4,T('e3','came')+.6,.026,.12)   # drain
put('pop',T('e3','jumped')-.25,.13)
bed(W['f1'][0][1]-.5,W['f2'][0][1],.006)
rain(W['f2'][0][1]-.2,W['f4'][-1][1]+1.0,.017,1.5,3200)
for i in range(46): put('click-soft',W['f2'][0][1]+rng.random()*(W['f4'][-1][1]-W['f2'][0][1])*(rng.random()*.5+.5),.03)
put('impact-bass-2',T('f5','what')+.05,.18)
sf.write('assets/audio/foley.wav',np.clip(out,-.6,.6),SR,subtype='PCM_16');print('peak',np.abs(out).max(),'rms',out.std())
