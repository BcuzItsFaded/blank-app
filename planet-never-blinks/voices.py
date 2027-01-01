"""Kokoro voices, creature treatments and Rhubarb mouth shapes.
usage: python3 voices.py <kokoro dir> <rhubarb binary> [line ids...]"""
import sys,json,os,subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/build/voice';MODEL,RHUB=sys.argv[1:3];SR=24000
# blend, speed, size shift (>1 smaller), intonation, treatment
CAST={'daniel':({'am_michael':.7,'am_fenrir':.3},1.04,1.0,1.25,None),'radio':({'am_michael':.7,'am_fenrir':.3},1.0,1.0,.55,'radio'),'computer':({'af_sarah':1},.92,1.0,.15,'robot'),
 'elder':({'bm_george':.7,'bm_lewis':.3},.86,.93,.8,'elder'),'young':({'af_nova':.5,'af_sky':.5},1.0,1.14,1.1,'young'),'collective':({'af_bella':.4,'am_adam':.6},.95,1.0,.5,'hive'),'whisper':({'af_nicole':1},.9,1.0,1.0,'whisper')}
k=None
def init():
    global k
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    o=ort.SessionOptions();o.intra_op_num_threads=1
    k=Kokoro.from_session(ort.InferenceSession(MODEL+'/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),MODEL+'/voices-v1.0.bin')
memo={}
def world(x,f,whisper=False):
    import pyworld as pw
    if memo.get('x') is not x: # analyse each take once, however many layers are built from it
        d=x.astype(np.float64);f0,t=pw.harvest(d,SR);memo.update(x=x,a=(f0,pw.cheaptrick(d,f0,t,SR),pw.d4c(d,f0,t,SR)))
    f0,sp,ap=memo['a']
    if whisper: ap=np.ones_like(ap)*.999;f0=f0*0
    return pw.synthesize(f(f0),sp,ap,SR)
def trim(x):
    i=np.where(np.abs(x)>.012*np.abs(x).max())[0];return x[max(0,i[0]-360):i[-1]+1400]
def filt(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
norm=lambda x,l=.17:np.tanh(x/np.sqrt(np.mean(x[np.abs(x)>.05*np.abs(x).max()]**2))*l)
def slow(x,r): return resample_poly(x,round(100*r),100) # r>1 = lower and longer
def fit(y,n): return np.pad(y,(0,max(0,n-len(y))))[:n]
def tail(x,s=.8,k=6,wet=.3,seed=1):
    r=np.random.default_rng(seed).normal(size=int(s*SR))*np.exp(-np.arange(int(s*SR))/SR*k);r/=np.sqrt((r**2).sum());y=fftconvolve(x,r)*wet;y[:len(x)]+=x;return y
def one(L):
    id,who,text,*o=L;o=o[0] if o else {};bl,sp,shift,ex,fx=CAST[who];style=sum(k.get_voice_style(v)*w for v,w in bl.items())
    def shaped(ratio=1,ex=ex,whisper=False):
        def g(f0):
            v=f0>0;f0=f0.copy()
            if v.any(): m=np.exp(np.log(f0[v]).mean());f0[v]=m*o.get('up',1)*ratio*(f0[v]/m)**ex
            return f0
        return trim(resample_poly(world(raw,g,whisper),100,round(100*shift)))
    raw=k.create(text,voice=style,speed=float(np.clip(sp*o.get('speed',1)/shift,.55,1.9)),lang='en-us')[0];x=norm(shaped());y=x.copy() # y drives the mouth
    n=len(x);t=np.arange(n)/SR;rng=np.random.default_rng(len(text))
    if fx=='keeper': x=tail(norm(x+fit(norm(shaped(.5,.6)),n)*.65+filt(x,90,400)*.4),1.8,2.8,.45)
    elif fx=='water': q=x*.7+fit(norm(shaped(.75,1)),n)*.3;d=(np.arange(n)-40*(1+np.sin(2*np.pi*2.3*t))).clip(0);q=np.interp(d,np.arange(n),q);x=tail(norm(sosfilt(butter(2,2300,'low',fs=SR,output='sos'),q)+.4*q),1.6,3,.55)
    elif fx=='stone': x=tail(norm(fit(shaped(1,1,True),n)*.8+x*.45),1.2,4,.4)
    elif fx=='beast': x=tail(norm(x*.5+fit(shaped(.5,.7),n)*.8+fit(shaped(1,1,True),n)*.7),1.0,5,.45)
    elif fx=='door': x=tail(sosfilt(butter(2,1500,'low',fs=SR,output='sos'),x)*1.35,.5,9,.25)
    elif fx=='echo': x=tail(filt(x,280,3000)*1.1+fit(norm(shaped(.72)),n)*.35,.9,5,.5)
    elif fx=='mimic': x=tail(norm(filt(x,200,3800)+fit(norm(shaped(.5,.6)),n)*(.75 if o.get('low') else .28)),.5,8,.25)
    elif fx=='null': x=tail(norm(x*.8+fit(norm(shaped(.5,.5)),n)*.9+fit(shaped(1,1,True),n)*.35),1.8,2.6,.6)
    elif fx=='whisper': x=tail(norm(shaped(1,1,True),.13)+fit(x,n)*.12 if len(shaped(1,1,True))==n else norm(fit(shaped(1,1,True),n),.13)+x*.12,1.2,4,.35)
    if fx=='radio':
        q=np.tanh(filt(x,350,3200)*3)*.75; hiss=filt(rng.normal(size=n),500,3500)*.035; drop=1-(np.sin(2*np.pi*3.1*t+1)>.985)*.8; x=tail(q*drop+hiss,.35,12,.15)
    elif fx=='robot': x=tail(norm(x*(.7+.3*np.sin(2*np.pi*62*t))+np.pad(x,(260,0))[:n]*.5),.8,6,.3)
    elif fx=='elder': x=tail(norm(x+fit(norm(shaped(1,1,True)),n)*.22+fit(norm(shaped(.5,.6)),n)*.2),1.4,4,.3)
    elif fx=='young': x=tail(norm(x+np.pad(x,(int(.018*SR),0))[:n]*.4),1.1,4.5,.28)
    elif fx=='hive':
        late=lambda q,d:np.pad(q,(int(d*SR),0))[:n]
        q=x*.75+late(fit(norm(shaped(1.5,.5)),n),.022)*.55+late(fit(norm(shaped(.62,.5)),n),.012)*.7+late(fit(norm(shaped(1,1,True)),n),.035)*.5; x=tail(norm(q),1.8,3,.45)
    x=x/max(1,np.abs(x).max()/.95);a=int(.005*SR);x[:a]*=np.linspace(0,1,a);b=int(.02*SR);x[-b:]*=np.linspace(1,0,b)
    w=f'{OUT}/{id}.wav';sf.write(w,x,SR,subtype='PCM_16');sf.write(w+'.y.wav',y,SR,subtype='PCM_16');open(f'{OUT}/{id}.txt','w').write(text)
    cues=[[c['start'],c['value']] for c in json.loads(subprocess.run([RHUB,'-q','-f','json','--threads','1','-d',f'{OUT}/{id}.txt',w+'.y.wav'],capture_output=True,text=True,check=True).stdout)['mouthCues']];os.remove(w+'.y.wav')
    h=SR//24;e=[float(np.sqrt(np.mean(y[i:i+h]**2))) for i in range(0,len(y),h)];m=max(e)
    return id,dict(who=who,text=text,dur=round(len(y)/SR,3),cues=cues,env=[round(v/m,2) for v in e])
if __name__=='__main__':
    L=json.load(open(HERE+'/lines.json'));only=sys.argv[3:];p=HERE+'/build/voice.json';D=json.load(open(p)) if only else {}
    with ProcessPoolExecutor(4,initializer=init) as ex: D.update(ex.map(one,[l for l in L if not only or l[0] in only]))
    json.dump(D,open(p,'w'));print(len(D),'lines',round(sum(d['dur'] for d in D.values()),1),'s')
