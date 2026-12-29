"""Kokoro voices, accents, bleeps and Rhubarb mouth shapes. {braces} = Spanish. [bleep] = censor tone.
usage: python3 voices.py <kokoro dir> <rhubarb binary> [line ids...]"""
import sys,json,os,re,subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/build/voice';MODEL,RHUB=sys.argv[1:3];SR=24000
# blend of Kokoro voices, speed, size shift (>1 smaller), intonation, accent
CHUY={'em_alex':.5,'am_puck':.5}
CAST={'bcuz':({'am_michael':.55,'em_alex':.45},1.08,1.0,1.15,'chicano'),'porque':({'em_alex':.75,'am_michael':.25},1.0,.92,1.15,'mx'),
 'vince':({'am_fenrir':1},1.12,1.0,1.2,None),'vicente':({'em_santa':.8,'am_fenrir':.2},1.0,.97,1.55,'mx'),
 'dez':({'am_puck':.7,'am_echo':.3},1.02,1.07,1.2,None),'desiderio':({'em_alex':.6,'am_echo':.4},.98,1.03,1.05,'mx'),
 'gus':({'am_santa':.7,'am_onyx':.3},1.02,.98,.8,None),'dongus':({'em_santa':.6,'am_onyx':.4},1.0,.88,1.0,'mx'),
 'chuy':(CHUY,1.08,1.06,1.3,'chicano'),'primo':(CHUY,1.08,1.06,1.3,'mx'),'old':({'am_liam':.6,'am_puck':.4},1.1,1.16,1.35,None)}
# accents are vowel and consonant shifts on the phonemes; kept light so they stay natural
ACC={'mx':[('ɪ','i'),('æ','a'),('z','s'),('ʒ','ʃ'),('ᵻ','i'),('ɚ','əɾ')],'chicano':[('ᵻ','i'),('ɪŋ','iŋ'),('ʒ','ʃ')]}
k=None
def init():
    global k
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    o=ort.SessionOptions();o.intra_op_num_threads=1
    k=Kokoro.from_session(ort.InferenceSession(MODEL+'/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),MODEL+'/voices-v1.0.bin')
def phon(t,acc):
    r=''
    for part in re.split(r'(\{.*?\})',t):
        if not part.strip(): continue
        if part[0]=='{': p=k.tokenizer.phonemize(part[1:-1],'es-419')
        else:
            p=k.tokenizer.phonemize(part,'en-us')
            for a,b in ACC.get(acc,[]): p=p.replace(a,b)
        r+=' '+p.strip()
    return r.strip()
def world(x,f):
    import pyworld as pw
    x=x.astype(np.float64);f0,t=pw.harvest(x,SR);sp=pw.cheaptrick(x,f0,t,SR);ap=pw.d4c(x,f0,t,SR);return pw.synthesize(f(f0),sp,ap,SR)
def trim(x):
    i=np.where(np.abs(x)>.012*np.abs(x).max())[0];return x[max(0,i[0]-360):i[-1]+1400]
def one(L):
    id,who,text,*o=L;o=o[0] if o else {};bl,sp,shift,ex,acc=CAST[who];style=sum(k.get_voice_style(v)*w for v,w in bl.items())
    def g(f0):
        v=f0>0;f0=f0.copy()
        if v.any(): m=np.exp(np.log(f0[v]).mean());f0[v]=m*o.get('up',1)*(f0[v]/m)**ex
        return f0
    xs=[];bleep=None;n=0
    if o.get('cover'): # say the whole sentence with a hissy stand-in word, then bleep that word: far more natural than fragments
        x=k.create(phon(text.replace('[bleep]',o['cover']),None),voice=style,speed=sp*o.get('speed',1)/shift,is_phonemes=True)[0];x=trim(resample_poly(world(x,g),100,round(100*shift)))
        x=np.tanh(x/np.sqrt(np.mean(x[np.abs(x)>.05*np.abs(x).max()]**2))*.17);hf=np.array([(np.abs(np.fft.rfft(x[i:i+480]*np.hanning(480)))**2)[80:].sum() for i in range(0,len(x)-480,240)]);i=np.where(hf>hf.max()*.06)[0]
        i=[q for q in np.split(i,np.where(np.diff(i)>2)[0]+1) if len(q)>2];a,b=int(i[0][0]*240),int((i[-1][-1]+2)*240);t=np.arange(b-a)/SR;x[a:b]=np.sin(2*np.pi*1000*t)*.16*np.minimum(1,np.minimum(t*200,(t[-1]-t)*200));bleep=[a/SR,b/SR];xs=[x]
    for part in re.split(r'(\[bleep\])','' if xs else text):
        if part=='[bleep]': t=np.arange(int(.42*SR))/SR;b=np.sin(2*np.pi*1000*t)*.16*np.minimum(1,np.minimum(t*200,(.42-t)*200));bleep=[n/SR,(n+len(b))/SR];xs.append(b);n+=len(b);continue
        if not part.strip(): continue
        short=bool(bleep) # a word or two after a bleep: slower, unaccented, so it still reads
        x=k.create(phon(part.strip(),None if short else acc),voice=style,speed=sp*o.get('speed',1)*(.86 if short else 1)/shift,is_phonemes=True)[0];x=world(x,g)
        if shift!=1: x=resample_poly(x,100,round(100*shift))
        x=trim(x);r=np.sqrt(np.mean(x[np.abs(x)>.05*np.abs(x).max()]**2));x=np.tanh(x/r*.17)
        a=int(.005*SR);x[:a]*=np.linspace(0,1,a);b=int(.02*SR);x[-b:]*=np.linspace(1,0,b);xs.append(x);n+=len(x)
    x=np.concatenate(xs);y=x.copy()
    if bleep: y[int(bleep[0]*SR):int(bleep[1]*SR)]*=0
    if o.get('fx')=='far' or who=='old':
        lo,hi=(400,2600) if who=='old' else (250,2600);x=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)*1.5
        if who!='old':
            d=np.zeros(len(x)+int(.9*SR))
            for i,gn in enumerate((1,.45,.25,.13)): j=int(i*.17*SR);d[j:j+len(x)]+=x*gn
            x=d
    w=f'{OUT}/{id}.wav';sf.write(w,x,SR,subtype='PCM_16');sf.write(w+'.y.wav',y,SR,subtype='PCM_16');open(f'{OUT}/{id}.txt','w').write(re.sub(r'[\[\]{}¿¡]','',text.replace('[bleep]','')))
    cmd=[RHUB,'-q','-f','json','--threads','1']+(['-r','phonetic'] if '{' in text else ['-d',f'{OUT}/{id}.txt'])
    cues=[[c['start'],c['value']] for c in json.loads(subprocess.run(cmd+[w+'.y.wav'],capture_output=True,text=True,check=True).stdout)['mouthCues']];os.remove(w+'.y.wav')
    h=SR//24;e=[float(np.sqrt(np.mean(y[i:i+h]**2))) for i in range(0,len(y),h)];m=max(e)
    if o.get('cover'): # short vowels come back as one flat shape, so follow the loudness instead
        cues=[[i/24,'X' if v/m<.1 else 'A' if v/m<.22 else 'B' if v/m<.6 else 'C'] for i,v in enumerate(e)]
    if bleep: # keep the mouth going under the blur
        a,b=bleep;after=[c[1] for c in cues if c[0]<=b][-1];cues=[c for c in cues if not a<=c[0]<=b]+[[a+i*.07,'DCFDBC'[i%6]] for i in range(6)]+[[b,after]];cues.sort()
        for i in range(int(a*24),min(len(e),int(b*24)+1)): e[i]=m*.8
    return id,dict(who=who,text=text,dur=round(len(y)/SR,3),cues=cues,env=[round(v/m,2) for v in e],bleep=bleep)
if __name__=='__main__':
    L=json.load(open(HERE+'/lines.json'));only=sys.argv[3:];p=HERE+'/build/voice.json';D=json.load(open(p)) if only else {}
    with ProcessPoolExecutor(4,initializer=init) as ex: D.update(ex.map(one,[l for l in L if not only or l[0] in only]))
    json.dump(D,open(p,'w'));print(len(D),'lines',round(sum(d['dur'] for d in D.values()),1),'s')
