# Marker scratch follows the real pen speed (track.json from penTrack()); the rest are bundled Pixabay effects on visible actions.
import json,re,sys,subprocess,numpy as np,soundfile as sf
SR=48000;D=180.0;N=int(SR*D);J=json.load(open(sys.argv[1]));track=J['track'];SFX=sys.argv[2];rng=np.random.default_rng(7)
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
bed(0,W['b1'][0][1]+1,.022); bed(W['b1'][0][1],W['c3'][0][1],.008); bed(W['d1'][0][1]-.5,W['d3'][-1][1]+1,.012); bed(W['f3'][0][1]-.5,180,.022)
put('impact-bass-2',T('a1','trail')-.1,.2)                              # pullback
put('pop',T('a2','more')+.1,.14)
put('whoosh',T('b3','shove')+.3,.12); put('pop',T('b4','thick')+.1,.14)
put('click',T('b7','catch'),.3)
put('click-soft',T('c1','time-lapse')+.2,.18); put('ping',T('c2','record'),.09)
for i,(o,g) in enumerate([(0,.3),(.05,.18),(.13,.26),(.19,.12)]): put('click',T('c5','breaking')+o,g)   # ice cracking
put('pop',T('c6','surprise')+.5,.14); put('click',T('c7','three')-.15,.22); put('click',T('c7','three')-.08,.14)
a,b=T('d2','pushed')+.15,T('d3','groove')+1.1                          # soft scrape
env=np.clip((t-a)/.15,0,1)*np.clip((b-t)/.5,0,1); out+=band(500,2400)*env*(.6+.4*np.sin(t*37)*np.sin(t*11))*.022
put('impact-bass-1',T('d2','pushed'),.14)
put('impact-bass-2',T('e1','sixty'),.2)
for o in (-.2,.2,.6): put('click-soft',T('e2','photos')+o,.2)
put('pop',T('e5','turn'),.1); put('pop',T('e6','stay'),.12)
put('pop',T('f1','twenty')+.6,.1); put('sparkle',T('f7','stayed')+.4,.08)
put('impact-bass-2',T('f8','what')+.05,.18)
sf.write('assets/audio/foley.wav',np.clip(out,-.6,.6),SR,subtype='PCM_16');print('peak',np.abs(out).max(),'rms',out.std())
