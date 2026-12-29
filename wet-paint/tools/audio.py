"""Places voices, noise-based foley and the music bed; writes assets/audio/mix.wav and data.js (timing + lip-sync).
usage: audio.py <voice dir> <music.wav>"""
import sys,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
SR=44100; END=52; vo,mus=sys.argv[1:3]; n=SR*END; V=np.zeros(n); F=np.zeros(n); R=np.random.default_rng(4)
START=dict(f1=5.9,f2=8.3,g1=12.7,f3=13.4,g2=15.0,f4=16.7,g3=19.0,b1=23.5,b2=24.7,f5=28.1,g4=28.8,g5=33.0,f6=34.9,b3=39.5,b4=41.4,f7=43.3,g6=43.34)
def put(B,x,t,g=1):
    i=int(t*SR); x=x[:len(B)-i]; B[i:i+len(x)]+=x*g
lines={}
for k,t in START.items():
    a,sr=sf.read(f'{vo}/{k}.wav'); put(V,a,t,.62 if k in('f7','g6') else .85)
    h=SR//30; e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a),h)]); e=np.clip(e/np.percentile(e,92),0,1.1)**.8; e[e<.12]=0; e[-1]=0
    lines[k]=dict(t=t,d=round(len(a)/SR,2),env=[round(float(v),2) for v in e])
open('data.js','w').write('const LINES = '+json.dumps(lines)+';\n')
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def noise(d): return R.normal(0,1,int(d*SR))
def tt(d): return np.arange(int(d*SR))/SR
nm=lambda x:x/np.abs(x).max()
def hiss(d): t=tt(d); return nm(bp(noise(d),2800,11000)*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.05)*(.8+.2*np.sin(t*38)))
def rattle(d,rate=15):
    o=np.zeros(int((d+.1)*SR))
    for x in np.arange(0,d,1/rate): c=noise(.04)*np.exp(-tt(.04)*150); c=bp(c,2200+R.random()*900,5200); put(o,nm(c),x+R.random()*.012,.5+.5*R.random())
    return nm(o)
def splatS(big=1): d=.55; t=tt(d); return nm(bp(noise(d),130,1700)*np.exp(-t*13/big)+.6*np.sin(TAU*(150*t*np.exp(-t*7)))*np.exp(-t*12)+.3*bp(noise(d),900,5000)*np.exp(-((t-.09)/.05)**2))
TAU=2*np.pi
def stomp(): d=.7; t=tt(d); return nm(np.sin(TAU*(52*t+9*(1-np.exp(-t*26))))*np.exp(-t*7)+.5*bp(noise(d),90,900)*np.exp(-t*20))
def roll(d): t=tt(d); return nm(bp(noise(d),300,2600)*(.35+.65*np.abs(np.sin(t*8.5)))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.1))
def crunch(): d=.35;t=tt(d); return nm(bp(noise(d),500,6000)*(R.random(len(t))>.4)*np.exp(-t*14)+.9*bp(noise(d),80,500)*np.exp(-t*16))
def whoosh(d): t=tt(d); return nm(bp(noise(d),350,3200)*np.sin(np.pi*t/d)**2)
def burpS(d):
    t=tt(d); f=78+16*np.sin(t*23)+8*R.normal(size=len(t)).cumsum()/200; s=((np.cumsum(f)/SR)%1)*2-1; s=s*(.6+.4*np.sign(np.sin(t*TAU*27)))
    o=bp(s,380,800)*1.4+bp(s,1000,1700)+bp(s,80,250)+.25*bp(noise(d),300,3000); return nm(o*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.25))
S=[(rattle(.5),.05,.3),(hiss(.8),.7,.24),(hiss(.95),1.72,.24),(splatS(2),3.9,.4),(splatS(),4.15,.5),(whoosh(.7),4.45,.15),(rattle(1.1),5.8,.24),(rattle(.35),7.3,.24),(whoosh(.3),8.05,.25),
(hiss(2.1),9.6,.22),(splatS(.5),12.47,.3),(whoosh(.35),13.4,.25),(stomp(),13.95,.4),(rattle(.3),17.3,.2),(hiss(.9),17.6,.24),(splatS(.6),18.6,.4),(stomp(),21.1,.75),(stomp(),21.75,.85),(stomp(),22.35,.95),(roll(.6),22.42,.5),(stomp(),23.2,.95),
(hiss(.65),27.1,.28),(roll(3.7),27.4,.16),(crunch(),31.17,.95)]+[(crunch(),31.55+i*.33,.4) for i in range(4)]+[(burpS(1.4),35.87,.7),(hiss(1.3),35.95,.15)]+[(splatS(),36.05+i*.16,.4) for i in range(7)]+[(whoosh(1),37.4,.16),(splatS(.4),38.45,.18),(splatS(.4),40.6,.18),(whoosh(.3),43.1,.25),(splatS(2),44.58,.6),(roll(1.1),48.6,.4),(rattle(.4),50.7,.2)]
for x,t,g in S: put(F,x,t,g)
m,sr=sf.read(mus); m=np.asarray(m); m=m if m.ndim==1 else m.mean(1); m=resample_poly(m,441,sr//100); m=nm(m)*.9; L=len(m)
M=np.zeros(n); T=np.arange(n)/SR
# trim to the first 96 bpm beat so every cue lands on the film's beat grid (0.625 s)
h=441; e=np.maximum(0,np.diff([np.abs(m[i:i+h]).mean() for i in range(0,L-h,h)])); u=np.arange(len(e))*h/SR
ph=(-np.angle((e*np.exp(-2j*np.pi*1.6*u)).sum())/TAU%1)*.625; print('beat phase',ph); m=m[int(ph*SR):]
put(M,m[:int(22.4*SR)],0); put(M,m[:int(9.5*SR)],27.5); put(M,m[:int(7.6*SR)],44.375)
def g(k): return np.interp(T,[a for a,_ in k],[b for _,b in k])
M*=g([(0,0),(.05,1),(4.4,1),(5.5,.75),(20.7,.75),(21.2,.2),(22.3,0),(27.45,0),(27.5,.7),(31.1,.7),(31.2,.12),(34.6,.12),(35.8,0),(44.37,0),(44.4,1.25),(50.2,1.25),(51.9,0)])
w=np.abs(V); k=int(.08*SR); d=np.convolve(w,np.ones(k)/k,'same'); M*=1-.55*np.clip(d/.12,0,1)
out=V+F*.85+M*.36; out=np.tanh(out*1.15)*.88; sf.write('assets/audio/mix.wav',out,SR); print('music',L/SR,'peak',np.abs(out).max())
