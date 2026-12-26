"""Kokoro voices for Don't Tell Mom. Run from an episode folder. usage: ../shared/voices.py <kokoro_model_dir> <out_dir>"""
import os, sys, numpy as np, soundfile as sf
from scipy.signal import resample, butter, sosfilt
from kokoro_onnx import Kokoro
sys.path.insert(0,os.getcwd())
import script; from script import LINES, SAY, SPEED
CUT,PHON,HOLD=[getattr(script,k,{}) for k in ('CUT','PHON','HOLD')]   # silenced bits, spelled-out sounds, seconds to hold a yell
def hush(a,n):   # silence the stray hums, keep the length so lip-sync stays put
    m=int(.012*SR)
    for x,y in CUT.get(n,[]):
        i,j=int(x*SR),min(int(y*SR),len(a)); a[i:j]=0; q=a[j:j+m]; q*=np.linspace(0,1,m)[:len(q)]
        if i>m: a[i-m:i]*=np.linspace(1,0,m)
    return a
VOICE={'i':('am_puck',1.36,.76),'b':('am_echo',1.46,.72),'s':('af_bella',1.20,.82),'g':('am_onyx',1.50,.66),'x':('bf_isabella',.97,.92),'z':('bm_george',.80,1.12),'v':('am_fenrir',.80,1.12),'p':('bf_emma',.94,.96),'k':('am_michael',.78,1.14),'u':('bm_fable',1.22,.84)}   # voice, pitch, speed
md,out=sys.argv[1:3]; k=Kokoro(md+'/kokoro-v1.0.onnx',md+'/voices-v1.0.bin'); SR=24000
def ghost(a):   # wobble plus a hollow echo
    t=np.arange(len(a))/SR; a=np.interp(np.arange(len(a))+38*np.sin(2*np.pi*4.6*t),np.arange(len(a)),a); a=np.concatenate([a,np.zeros(int(.45*SR))]); o=a.copy()
    for d,g in ((.09,.42),(.17,.30),(.29,.20),(.40,.12)): n=int(d*SR); o[n:]+=a[:-n]*g
    return o
def stone(a): t=np.arange(len(a))/SR; return np.tanh((a+sosfilt(butter(2,260,'lp',fs=SR,output='sos'),a)*.8)*(1+.25*np.sign(np.sin(2*np.pi*31*t)))*1.6)
def drain(a):   # a big wet voice at the bottom of a pipe
    t=np.arange(len(a))/SR; a=np.interp(np.arange(len(a))+22*np.sin(2*np.pi*7.3*t),np.arange(len(a)),a); a=np.tanh((a+sosfilt(butter(2,240,'lp',fs=SR,output='sos'),a)*.9)*(1+.22*np.sin(2*np.pi*21*t+3*np.sin(2*np.pi*3*t)))*1.5)
    a=np.concatenate([a,np.zeros(int(.22*SR))]); o=a.copy()
    for d,g in ((.031,.38),(.067,.24),(.13,.13)): n=int(d*SR); o[n:]+=a[:-n]*g
    return o
def hold(a,d):   # MOM becomes MOOOOOM: repeat a steady slice of the loudest vowel, with a little rise and fall
    h=int(.02*SR); e=[np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]; c=int(np.argmax(e))*h; w=int(.09*SR); hop=w//2; W=np.hanning(w); need=int(d*SR); mid=np.zeros(need+w); base=a[max(0,c-w):c+w]
    for i in range(0,need,hop):
        j=max(range(0,len(base)-w,6),key=lambda j:(mid[i:i+hop]*(base[j:j+hop]*W[:hop])).sum()) if i else len(base)//2-w//2
        mid[i:i+w]+=base[j:j+w]*W
    f=int(.03*SR); L=a[:c]; R=a[c:]; x=np.linspace(0,1,f); m=mid[hop:need]
    o=np.concatenate([L[:-f],L[-f:]*(1-x)+m[:f]*x,m[f:-f],m[-f:]*(1-x)+R[:f]*x,R[f:]]); n=np.arange(len(o)); q=np.cumsum(1+.05*np.sin(np.pi*n/len(o))+.008*np.sin(2*np.pi*6*n/SR))
    return np.interp(q[q<len(o)-1],n,o)
def wool(a):   # a grump talking through a very thick sock
    t=np.arange(len(a))/SR; a=a*.62+sosfilt(butter(2,300,'lp',fs=SR,output='sos'),a)*1.1; return np.tanh(a*(1+.16*np.sin(2*np.pi*24*t))*1.6)
for n,(w,t) in LINES.items():
    if os.path.exists(f'{out}/{n}.wav'): continue   # delete a line's wav to record it again
    v,p,s=VOICE[w]; a,sr=k.create(PHON.get(n) or SAY.get(n,t),is_phonemes=n in PHON,voice=v,speed=s*SPEED.get(n,1),lang='en-gb' if v[0]=='b' else 'en-us'); a=resample(a,int(len(a)/p))
    i=np.where(abs(a)>.012)[0]; a=a[max(0,i[0]-500):i[-1]+1500]
    if n in HOLD: a=hold(a/abs(a).max()*.8,HOLD[n])
    if w=='x': a=ghost(a)
    if w=='z': a=stone(a)
    if w=='v': a=drain(a)
    if w=='k': a=wool(a)
    if w=='u': a=np.tanh(a/np.sqrt((a**2).mean())*.27)   # soft-spoken, so even it out
    a=hush(a/abs(a).max()*.8,n); sf.write(f'{out}/{n}.wav',a,sr); print(n,round(len(a)/sr,2),flush=True)
