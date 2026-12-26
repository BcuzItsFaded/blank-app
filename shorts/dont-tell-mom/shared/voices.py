"""Kokoro voices for Don't Tell Mom. Run from an episode folder.
usage: ../shared/voices.py <kokoro_model_dir> <out_dir> [takes_dir part/of]
Each line in script.py can be directed in ACT as pieces: (words, pace, semitones, liveliness, pause after, stretch).
With takes_dir, records every take of every line there, to be compared. Otherwise records the take named in TAKES."""
import os, sys, numpy as np, soundfile as sf, parselmouth, onnxruntime as ort
from parselmouth.praat import call
from scipy.signal import resample, butter, sosfilt
from kokoro_onnx import Kokoro
sys.path.insert(0,os.getcwd())
import script; from script import LINES
ACT,TAKES,PHON,EXTRA,CLIP,HUSH=[getattr(script,k,{}) for k in ('ACT','TAKES','PHON','EXTRA','CLIP','HUSH')]   # CLIP: seconds of stray breath to cut from the front of a line; HUSH: seconds of stray puff to fade out at the end
# who: Kokoro voices blended, pitch, pace
VOICE={'i':({'am_puck':.5,'af_sky':.5},1.27,1.08),'b':({'am_echo':.4,'af_jessica':.6},1.22,1.17),'s':({'af_heart':.65,'af_kore':.35},1.12,1.0),'g':({'am_eric':.5,'af_alloy':.5},1.06,.86),
 'x':({'bf_lily':.6,'af_aoede':.4},1.0,.92),'z':({'bm_george':1},.84,.92),'v':({'am_fenrir':.7,'am_michael':.3},.80,.98),'p':({'bf_emma':.7,'bf_isabella':.3},.96,1.0),'k':({'am_michael':.5,'am_adam':.5},.80,1.0),'u':({'bm_fable':1},1.12,.94),'n':({'bf_isabella':.55,'bf_emma':.45},.90,.92)}
ROWS=(0,70,150); PACE=(1.,.93)   # takes: how long a speech the voice thinks it is giving, and how fast
md,out=sys.argv[1:3]; so=ort.SessionOptions(); so.intra_op_num_threads=1; k=Kokoro.from_session(ort.InferenceSession(md+'/kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),md+'/voices-v1.0.bin'); SR=24000
blend={w:sum(k.get_voice_style(v)*q for v,q in b.items()) for w,(b,_,_) in VOICE.items()}
low=lambda a,f:sosfilt(butter(2,f,'lp',fs=SR,output='sos'),a)
def trim(a): i=np.where(abs(a)>.03*abs(a).max())[0]; a=a[max(0,i[0]-360):i[-1]+1400].copy(); n=min(300,len(a)//4); a[:n]*=np.linspace(0,1,n); a[-n:]*=np.linspace(1,0,n); return a
def room(a,L,tail):
    a=np.concatenate([a,np.zeros(int(tail*SR))]); o=a.copy()
    for d,g in L: n=int(d*SR); o[n:]+=a[:-n]*g
    return o
def held(a,k):   # hold the vowels, not the whole word; the note swells up, wavers and falls like a real yell
    S=parselmouth.Sound(a.astype(float),SR); P=S.to_pitch(.01,60,600); f=P.selected_array['frequency']; x=P.xs(); runs=[]; i=0
    while i<len(f):
        j=i
        while j<len(f) and f[j]>0: j+=1
        if j-i>7: runs.append((x[i],x[j-1]))
        i=j+1
    M=call(S,'To Manipulation',.01,60,600); D=call('Create DurationTier','d',0,S.duration); call(D,'Add point',0,1)
    for b,e in runs: q=(e-b)*.3; [call(D,'Add point',float(t),v) for t,v in ((b+q,1),(b+q+.004,k),(e-q*.7-.004,k),(e-q*.7,1))]
    call([M,D],'Replace duration tier'); a=call(M,'Get resynthesis (overlap-add)').values[0]; n=np.arange(len(a)); u=n/len(a)
    y=np.cumsum(1+.07*np.sin(np.pi*u**.8)-.05*u**3+.006*np.sin(2*np.pi*5.5*n/SR)*np.minimum(1,u*2)); return np.interp(y[y<len(a)-1],n,a)
def big(a,g=.26):   # a second, deeper throat underneath
    S=parselmouth.Sound(a.astype(float),SR); f=[v for v in S.to_pitch(.01,50,500).selected_array['frequency'] if v>0] or [100]
    d=call(S,'Change gender',50,500,.86,float(np.median(f))*.5,1,1).values[0][:len(a)]; o=a.copy(); o[:len(d)]+=d*g; return o+low(o,240)*.25
FX={'x':lambda a:room(np.interp(np.arange(len(a))+6*np.sin(2*np.pi*4.6*np.arange(len(a))/SR),np.arange(len(a)),a),((.13,.13),(.24,.08)),.3),'z':lambda a:a+low(a,260)*.3,
 'v':lambda a:room(big(a),((.045,.13),),.1),'k':lambda a:big(a,.2)}
def say(w,text,pace,semi,live,stretch,row,q):
    _,p,s=VOICE[w]; ph=text[1:-1] if text[0]=='/' else k.tokenizer.phonemize(text,'en-gb' if w in 'xzpun' else 'en-us')
    st=blend[w]; st=np.repeat(st[row:row+1],len(st),0) if row>len(ph) else st
    a,_=k.create(ph,is_phonemes=True,voice=st,speed=float(np.clip(s*pace*q/p,.5,2)),lang='en-us'); a=trim(resample(a,int(len(a)/p)))
    if text.lower().startswith(('aa','waa')): h=480; e=[(a[i:i+h]**2).mean()**.5 for i in range(0,len(a)-h,h)]; i=next(i for i,v in enumerate(e) if v>.6*max(e))*h; a=a[i:].copy(); a[:360]*=np.linspace(0,1,360)   # a scream starts at full tilt, with no mumble in front
    if stretch!=1: a=held(a,stretch); n=int(min(.22*SR,len(a)*.3)); a[-n:]*=np.linspace(1,0,n)**1.3   # a yell runs out of breath
    if semi or live!=1:
        S=parselmouth.Sound(a.astype(float),SR); f=[v for v in S.to_pitch(.01,60,600).selected_array['frequency'] if v>0]
        if f: a=call(S,'Change gender',60,600,1.,float(np.median(f))*2**(semi/12),live,1).values[0]
    return a/abs(a).max()*.8
def record(n,take):
    w,t=LINES[n] if n in LINES else EXTRA[n]; row,q=ROWS[take//len(PACE)],PACE[take%len(PACE)]; L=[]
    for piece in ACT.get(n,[(t,)]):
        text,pace,semi,live,gap,stretch=(tuple(piece)+(1,0,1,0,1)[len(piece)-1:])[:6]; L+=[say(w,text,pace,semi,live,stretch,row,q),np.zeros(int(gap*SR))]
    a=np.concatenate(L)[int(CLIP.get(n,0)*SR):]; a[:240]*=np.linspace(0,1,240);
    if n in HUSH: q,e=int(HUSH[n]*SR),int(.16*SR); a[-q:]=0; a[-q-e:-q]*=np.cos(np.linspace(0,np.pi/2,e))
    a=FX[w](a) if w in FX else a; a=np.tanh(a/np.sqrt((a[abs(a)>.02]**2).mean())*.24)   # even loudness
    return a/abs(a).max()*.8
names=[*LINES,*EXTRA]
if len(sys.argv)>3:
    a,b=map(int,sys.argv[4].split('/'))
    for i,(n,t) in enumerate((n,t) for n in names for t in range(len(ROWS)*len(PACE))):
        if i%b==a and not os.path.exists(f'{sys.argv[3]}/{n}_{t}.wav'): sf.write(f'{sys.argv[3]}/{n}_{t}.wav',record(n,t),SR)
else:
    for n in names:
        if not os.path.exists(f'{out}/{n}.wav'): a=record(n,TAKES.get(n,0)); sf.write(f'{out}/{n}.wav',a,SR); print(n,round(len(a)/SR,2),flush=True)   # delete a wav to record it again
