"""Record every line with Kokoro, cartoon-shift it, and extract mouth shapes with Rhubarb.
usage: python3 voices.py <dir with kokoro-v1.0.onnx + voices-v1.0.bin> <rhubarb binary> [line ids...]"""
import sys,json,os,subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=HERE+'/build/voice'
MODEL,RHUB=sys.argv[1:3]
# voice, base speed, resample shift (>1 = higher and smaller), intonation exaggeration
CAST={'gus':('am_santa',1.12,.94,1.25),'dot':('af_kore',1.08,1.0,1.15),'wendell':('am_puck',.98,1.20,1.3),
      'plunk':('bf_isabella',.90,1.22,1.4),'judge':('bm_fable',.96,1.0,1.35)}
SR=24000
k=None
def init():
    global k
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    o=ort.SessionOptions(); o.intra_op_num_threads=1
    k=Kokoro.from_session(ort.InferenceSession(MODEL+'/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),MODEL+'/voices-v1.0.bin')
def world(x,f):
    import pyworld as pw
    x=x.astype(np.float64); f0,t=pw.harvest(x,SR); sp=pw.cheaptrick(x,f0,t,SR); ap=pw.d4c(x,f0,t,SR)
    f0,sp,ap=f(f0,sp,ap); return pw.synthesize(np.ascontiguousarray(f0),np.ascontiguousarray(sp),np.ascontiguousarray(ap),SR)
def exaggerate(e):
    def g(f0,sp,ap):
        v=f0>0
        if v.any():
            m=np.exp(np.log(f0[v]).mean()); f0=f0.copy(); f0[v]=m*(f0[v]/m)**e
        return f0,sp,ap
    return g
def hold(sec,hz,rise=0,vib=.03):
    """freeze the vowel and sustain it: screams and sneeze build-ups"""
    def g(f0,sp,ap):
        e=sp.sum(1)*(f0>0); i=int(np.argmax(e)); n=int(sec*200); t=np.arange(n)/200
        idx=np.clip(i+(3*np.sin(t*9)).astype(int),0,len(f0)-1)
        F=hz*(1+rise*t/sec)*(1+vib*np.sin(2*np.pi*6.5*t)); return F,sp[idx].copy(),ap[idx].copy()
    return g
def env(x,a,r):
    n=len(x);a=int(a*SR);r=int(r*SR);w=np.ones(n);w[:a]=np.linspace(0,1,a);w[-r:]*=np.linspace(1,0,r);return x*w
def nz(n,lo,hi,seed):
    return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),np.random.default_rng(seed).normal(size=n))
def one(L):
    id,who,text,*o=L; o=o[0] if o else {}; v,sp,shift,ex=CAST[who]; fx=o.get('fx')
    say=lambda t,s:k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us')[0]
    if fx in('build','scream'):
        a=say('Ah!',.8)
        if fx=='scream': x=env(world(a,hold(1.9,330,.35,.05)),.03,.12)
        else:
            parts=[]
            for j,(d,h) in enumerate([(.42,150),(.42,185),(.7,230)]):
                b=env(world(a,hold(d,h,.25,.01)),.12,.10); b+=env(nz(len(b),900,5000,j),.1,.1)*.02
                parts+=[b/np.abs(b).max()*(.4+.2*j),np.zeros(int(.22*SR))]
            x=np.concatenate(parts[:-1])
    elif fx=='sneeze':
        x=say('Achoo!',.95); x=world(x,lambda f,s,a:(f*1.35,s,a)); n=len(x)
        blast=env(nz(int(.5*SR),1200,8000,9),.01,.4); p=int(n*.42); m=max(n,p+len(blast)); y=np.zeros(m); y[:n]=x/np.abs(x).max(); y[p:p+len(blast)]+=blast/np.abs(blast).max()*.6; x=y
    elif fx=='yell':
        x=say('Wendell!',.72); x=world(x,lambda f,s,a:(f*1.45*(1+.04*np.sin(np.arange(len(f))/200*2*np.pi*7)),s,a)); x=np.tanh(x/np.abs(x).max()*2.2)
    else:
        x=say(text,sp*o.get('speed',1)/shift); x=world(x,exaggerate(ex))
    if shift!=1: x=resample_poly(x,100,round(100*shift))
    nzr=np.where(np.abs(x)>.012*np.abs(x).max())[0]; x=x[max(0,nzr[0]-480):nzr[-1]+1500]
    r=np.sqrt(np.mean(x[np.abs(x)>.05*np.abs(x).max()]**2)); x=np.tanh(x/r*.17*(1.5 if fx in('yell','scream','sneeze') else 1))
    x=env(x,.005,.03); w=f'{OUT}/{id}.wav'; sf.write(w,x,SR,subtype='PCM_16'); open(f'{OUT}/{id}.txt','w').write(text)
    if fx in('build','scream'): cues=[]
    else:
        j=json.loads(subprocess.run([RHUB,'-q','-f','json','--threads','1','-d',f'{OUT}/{id}.txt',w],capture_output=True,text=True,check=True).stdout)
        cues=[[c['start'],c['value']] for c in j['mouthCues']]
    # loudness envelope at 24 fps drives head bobs and mouth size
    h=SR//24; e=[float(np.sqrt(np.mean(x[i:i+h]**2))) for i in range(0,len(x),h)]; m=max(e)
    if not cues: cues=[[i/24,'D' if v>.35*m else 'C' if v>.1*m else 'A'] for i,v in enumerate(e)]
    return id,dict(who=who,text=text,dur=round(len(x)/SR,3),cues=cues,env=[round(v/m,2) for v in e],fx=fx)
if __name__=='__main__':
    L=json.load(open(HERE+'/lines.json')); only=sys.argv[3:]; p=HERE+'/build/voice.json'
    D=json.load(open(p)) if only else {}
    with ProcessPoolExecutor(4,initializer=init) as ex: D.update(ex.map(one,[l for l in L if not only or l[0] in only]))
    json.dump(D,open(p,'w')); print(len(D),'lines',round(sum(d['dur'] for d in D.values()),1),'s')
