"""Kokoro voices for OVERTIME. Writes assets/voice/<id>.wav (48k mono) and prints durations."""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
from kokoro_onnx import Kokoro
C=os.path.expanduser('~/.cache/hyperframes/tts')
k=Kokoro(C+'/models/kokoro-v1.0.onnx',C+'/voices/voices-v1.0.bin')
SR=48000
mix=lambda a,b,w:k.get_voice_style(a)*w+k.get_voice_style(b)*(1-w)
HOST=mix('bm_george','am_santa',.6); EARL=mix('am_michael','am_fenrir',.55); DRV=mix('am_onyx','bm_george',.7)
TROY=mix('am_michael','am_puck',.6)
L=[ # id, who, text, speed
('h1','H','Heh! heh! heh! heh!',.95),
('h2','H','Quiet down, graveyard shift!',.92),
('h3','H',"Tonight's little bedtime story proves one golden rule:",1.0),
('h4','H',"never steal from the quiet ones.",.9),
('h5','H',"They're dying, to get even!",.88),
('t1','T','Heh. heh heh. heh.',.9),
('h6','H','Guess Troy finally got a cold shoulder,',1.0),
('h7','H','and a whole lot more!',.92),
('h8','H','Sweet dreams, kiddies.',.88),
('h9','H',"Don't let the graveyard shift, bite!",.92),
('h10','H','Heh! heh! heh! heh! heh!',.95)]
rng=np.random.default_rng(3)
def shift(x,semi):  # pitch+formant shift; duration compensated by the speed passed to Kokoro
    r=2**(semi/12); n=int(len(x)/r); return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def trim(x):
    e=np.convolve(np.abs(x),np.ones(480)/480,'same'); i=np.where(e>.012*max(.2,e.max()/.2))[0]
    return x[max(0,i[0]-600):i[-1]+2400]
n=int(SR*1.1); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*5.5); ir=sosfilt(butter(2,[250,3800],'band',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
out={}
for id,who,t,sp in L:
    semi={'H':2.2,'T':.3}[who]
    x,sr=k.create(t,voice={'H':HOST,'T':TROY}[who],speed=sp/2**(semi/12),lang='en-gb' if who=='H' else 'en-us')
    x=trim(shift(resample_poly(x.astype(float),SR,sr),semi)); d=len(x)/SR
    if who=='H':
        tt=np.arange(len(x))/SR
        grit=np.interp(np.arange(len(x)),np.arange(0,len(x),300),rng.uniform(-1,1,len(np.arange(0,len(x),300))))
        x=x*(1-.30*(.5+.5*np.sin(2*np.pi*(62*tt+.5*np.cumsum(grit)/SR*20))))   # throat rasp
        x=np.tanh(x*2.2)/1.6
        w=fftconvolve(np.pad(x,(0,n)),ir)[:len(x)+n]; x=np.pad(x,(0,n))+.16*w
    if who=='V':  # breathy rasp through a car radio, with static
        e=np.sqrt(np.convolve(x**2,np.ones(720)/720,'same')); br=sosfilt(butter(2,[700,4200],'band',fs=SR,output='sos'),rng.standard_normal(len(x)))
        x=x*.75+br*e*1.1
        x=sosfilt(butter(3,[260,3600],'band',fs=SR,output='sos'),np.tanh(x*5)/2.4)
        x=np.pad(x,(2400,int(SR*.5))); x+=sosfilt(butter(2,[500,5000],'band',fs=SR,output='sos'),rng.standard_normal(len(x)))*.012
        d=len(x)/SR
    a=np.sqrt((x[:int(d*SR)]**2).mean()); x=x*(.13/a); x=np.tanh(x*1.0/.85)*.85
    f=48; x[:f]*=np.linspace(0,1,f); x[-960:]*=np.linspace(1,0,960)
    sf.write(f'assets/voice/{id}.wav',x,SR,subtype='PCM_16'); out[id]=round(d,3)
json.dump(out,open('assets/voice/durations.json','w')); print(out)
