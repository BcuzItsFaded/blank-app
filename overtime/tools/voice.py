"""Kokoro voices for OVERTIME. Writes assets/voice/<id>.wav (48k mono) and prints durations."""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
from kokoro_onnx import Kokoro
C=os.path.expanduser('~/.cache/hyperframes/tts')
k=Kokoro(C+'/models/kokoro-v1.0.onnx',C+'/voices/voices-v1.0.bin')
SR=48000
mix=lambda a,b,w:k.get_voice_style(a)*w+k.get_voice_style(b)*(1-w)
HOST=mix('bm_george','am_santa',.6); AL=mix('am_fenrir','am_onyx',.6)
L=[ # id, who, text, speed
('h1','H','Heh! heh! heh! heh!',.95),
('h2','H','Tick tock, kiddies!',.86),
('h3','H',"Time flies, when you're having fun!",.98),
('h4','H',"But wait till you see what happens",1.0),
('h5','H',"when a greedy crook tries to steal, a few extra seconds!",1.0),
('a1','A','Five bucks, for a magic antique?',.88),
('a2','A','Suckers!',.85),
('a3','A','Ha! ha! ha! ha!',1.05),
('h6','H','Guess Al really ran out of spare time!',1.0),
('h7','H','Next time, kiddies, remember:',1.0),
('h8','H',"Crime doesn't pay.",.88),
('h9','H','It just, ages you!',.85),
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
    semi=2.2 if who=='H' else -1.0
    x,sr=k.create(t,voice=HOST if who=='H' else AL,speed=sp/2**(semi/12),lang='en-gb' if who=='H' else 'en-us')
    x=trim(shift(resample_poly(x.astype(float),SR,sr),semi)); d=len(x)/SR
    if who=='H':
        tt=np.arange(len(x))/SR
        grit=np.interp(np.arange(len(x)),np.arange(0,len(x),300),rng.uniform(-1,1,len(np.arange(0,len(x),300))))
        x=x*(1-.30*(.5+.5*np.sin(2*np.pi*(62*tt+.5*np.cumsum(grit)/SR*20))))   # throat rasp
        x=np.tanh(x*2.2)/1.6
        w=fftconvolve(np.pad(x,(0,n)),ir)[:len(x)+n]; x=np.pad(x,(0,n))+.16*w
    a=np.sqrt((x[:int(d*SR)]**2).mean()); x=x*(.13/a); x=np.tanh(x*1.0/.85)*.85
    f=48; x[:f]*=np.linspace(0,1,f); x[-960:]*=np.linspace(1,0,960)
    sf.write(f'assets/voice/{id}.wav',x,SR,subtype='PCM_16'); out[id]=round(d,3)
json.dump(out,open('assets/voice/durations.json','w')); print(out)
