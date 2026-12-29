# Marker scratch follows the real pen speed (track.json from penTrack()); the rest are bundled Pixabay effects on visible actions.
import json,sys,subprocess,numpy as np,soundfile as sf
SR=48000;D=61.8;N=int(SR*D);track=json.load(open(sys.argv[1]));SFX=sys.argv[2];rng=np.random.default_rng(7)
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
for a,d in((11.35,.65),(31.05,.6),(43.1,.45),(51.8,.6)):
    u=(t-a)/d;out+=band(350,1600)*np.where((u>0)&(u<1),np.abs(np.sin(u*np.pi*5))**.7,0)*.03
def load(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{SFX}/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(r,np.float32);return x/np.abs(x).max()
def put(n,at,g):
    global out
    x=load(n);x=x[:int(SR*2.2)].copy();k=int(np.argmax(np.abs(x)));s=int(at*SR)-k   # peak lands on the action
    a=max(0,s);x=x[a-s:][:N-a];out[a:a+len(x)]+=x*g
for a in(3.75,4.1,5.1,5.8,6.65):put('pop',a,.13)
for a in(9.55,9.85,10.15,10.5):put('whoosh-short',a,.07)
for a in(23.38,37.48):put('whoosh',a,.12)
for a in(25.9,29.3):put('whoosh-short',a,.13)
for a in(27.6,30.1):put('click-soft',a,.16)
for i in range(6):put('pop',36.65+i*.09,.06)
put('click',41.42,.3);put('whoosh-short',42.0,.12);put('pop',42.42,.14)
for a in(46.9,47.82,48.82):put('whoosh-short',a,.1);put('pop',a+.16,.13)
for a in(54.75,55.55,56.6):put('pop',a,.1)
put('sparkle',59.0,.12)
sf.write('assets/audio/foley.wav',np.clip(out,-.6,.6),SR,subtype='PCM_16');print('peak',np.abs(out).max(),'rms',out.std())
