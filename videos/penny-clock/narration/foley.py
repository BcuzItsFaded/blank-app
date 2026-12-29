# Marker scratch follows the real pen speed (track.json from penTrack()); the rest are bundled Pixabay effects on visible actions.
import json,re,sys,subprocess,numpy as np,soundfile as sf
SR=48000;D=114.2;N=int(SR*D);J=json.load(open(sys.argv[1]));track=J['track'];SFX=sys.argv[2];rng=np.random.default_rng(7)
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
for a,d,k in J['tr']:
    if k=='pan':put('whoosh',a+.28,.12)
put('whoosh-short',T('a1','right')+.25,.1);put('pop',T('a1','right')+.5,.18)          # penny lands
put('whoosh-short',T('a2','penny')+.3,.1);put('pop',T('a2','penny')+.85,.12)
put('whoosh-short',T('a4','penny')+.25,.08);put('pop',T('a4','penny')+.5,.14);put('impact-bass-1',T('a4','six')+.05,.2)
put('click',T('b2','but')+.3,.12);put('ping',T('b2','great')+.6,.12)                  # bell
put('whoosh-short',T('b5','giant')+.3,.12);put('whoosh-cinematic',T('b5','wind')+.1,.12)
for i in range(3):put('pop',T('c1','pennies')+i*.12,.1)
put('whoosh',T('c2','behind')+.45,.12)                                                # dial swings open
for a in(T('c3','shelf')+.5,T('c3','heavy')+.7):put('click-soft',a,.16)
put('pop',T('c4','shelf')+.05,.2);put('whoosh-short',T('c4','upward')+.1,.08)
put('pop',T('d2','penn')+.1,.1)
for i in range(7):put('click-soft',W['d3'][0][1]+.45+i*.23,.13)
put('sparkle',T('d3','almost')+.9,.1);put('whoosh-short',T('d4','off')+.5,.13)
put('pop',T('e2','placed')+.4,.2);put('impact-bass-2',T('e3','what')+.05,.22);put('sparkle',T('e3','impossible')+.5,.1)
sf.write('assets/audio/foley.wav',np.clip(out,-.6,.6),SR,subtype='PCM_16');print('peak',np.abs(out).max(),'rms',out.std())
