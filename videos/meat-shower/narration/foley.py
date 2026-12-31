# Marker scratch follows the real pen speed (track.json from penTrack()); the rest are bundled Pixabay effects on visible actions.
import json,re,sys,subprocess,numpy as np,soundfile as sf
SR=48000;D=127.0;N=int(SR*D);J=json.load(open(sys.argv[1]));track=J['track'];SFX=sys.argv[2];rng=np.random.default_rng(7)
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
def burst(at_,dur,lo,hi,g,am=0):               # shaped noise: paper rustle, wing rush
    global out
    env=np.clip((t-at_)/.04,0,1)*np.clip((at_+dur-t)/(dur*.6),0,1)
    out+=band(lo,hi)*env*((.5+.5*np.sin(t*am*2*np.pi)) if am else 1)*g
def chirp(at_,g=.022):                          # a distant bird, outdoors
    global out
    for k in range(3):
        u=t-at_-k*.14; env=np.where((u>0)&(u<.09),np.sin(np.pi*np.clip(u/.09,0,1)),0)
        out+=np.sin(2*np.pi*(3100*u+4200*u*u))*env*g
bed(1.6,W['a4'][0][1]-.3,.010,.5); bed(W['a5'][0][1],W['b1'][0][1],.008)
bed(T('b2','mrs')-.3,W['b4'][-1][1]+1,.009); bed(W['d1'][0][1]-.4,W['d5'][-1][1]+1.5,.009); bed(115.6,127,.011)
for c in (7.6,T('b2','mrs')+.4,T('b3','next')+.3,T('d4','clear'),116.4,118.3): chirp(c)
put('impact-bass-1',1.3,.2)                                             # the soft thud
for i in range(7): put('click-soft',W['a3'][0][1]+.8+i*.28,.12)         # pieces landing
put('pop',T('a1','meat'),.14); put('impact-bass-2',T('a4','preserved')-.35,.13)
burst(T('b2','york')-1.5,.5,1500,7000,.045,17); burst(T('b2','york')-.9,.35,1200,6000,.03,23)   # paper
for i in range(6): put('click-soft',T('b2','pieces')+.7+i*.17,.11)
put('click',T('b4','mutton'),.12); put('click',T('b4','venison'),.12)
for w,n in (('b5','papers'),('b5','taste')): put('ping',T(w,n)+.45,.06)
for n in ('muscle','cartilage','lung'): put('click',T('c3',n),.22)      # one quiet click per finding
put('pop',T('c2','nostoc'),.12); put('click-soft',T('c4','harder')+.6,.2)
a=T('d1','vultures')-.45                                                # wing rush at the reveal
burst(a,1.7,120,900,.075,5.5); put('whoosh',a+.2,.13)
put('pop',T('d2','disturbed')-.5,.14); put('whoosh-short',T('d3','birds'),.08)
for i in range(10): put('click-soft',T('d3','regurgitated')+.95+i*.3,.09)
for w,n in (('d4','fence'),('d4','clear'),('d4','different')): put('ping',T(w,n)+.25,.05)
put('pop',T('e2','fell'),.1); put('click-soft',T('e3','overhead'),.2)
put('impact-bass-2',T('f1','what')+.05,.18)
sf.write('assets/audio/foley.wav',np.clip(out,-.6,.6),SR,subtype='PCM_16');print('peak',np.abs(out).max(),'rms',out.std())
