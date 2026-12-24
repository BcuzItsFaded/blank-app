"""Kokoro voices for VACANCY. Writes assets/voice/<id>.wav (48k mono) and prints durations."""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
from kokoro_onnx import Kokoro
C=os.path.expanduser('~/.cache/hyperframes/tts')
k=Kokoro(C+'/models/kokoro-v1.0.onnx',C+'/voices/voices-v1.0.bin')
SR=48000
mix=lambda a,b,w:k.get_voice_style(a)*w+k.get_voice_style(b)*(1-w)
HOST=mix('bm_george','am_santa',.6); EARL=mix('am_michael','am_fenrir',.55); DRV=mix('am_onyx','bm_george',.7)
TROY=mix('am_michael','am_puck',.6)
CAL=mix('am_puck','am_adam',.7); NOR=mix('af_nicole','af_sarah',.3); GHOST=mix('am_onyx','bm_george',.75)
L=[ # id, who, text, speed. S = the Host's shriek, V = the drowned man, N = Nora
('h1','S','Kih! kih! kih! Ssss! Aaaaaah! hah! haaah.',.95),
('h2','H','Welcome back, night owls!',.95),
('h3','H',"Ever check into a motel, and feel like someone's still in the room?",.93),
('h4','H','Relax.',.8),
('h5','H','They just, never checked out.',.84),
('v1','V','You took my rent money, Nora.',.7),
('n1','N','Hah!',1.1),
('n2','N','Aaah! No!',1.1),
('h6','S','Haaah! kih! Eeeeeeh! Aaaaah! kih! kih!',.95),
('h7','H','Guess Nora finally got a room with a view.',.95),
('h8','H','Straight from the floorboards!',.95),
('h9','H',"Don't forget to leave the light on, kiddies.",.86),
('h10','S','Hee! hee! hee!',1.0)]
rng=np.random.default_rng(3)
def shift(x,semi):  # pitch+formant shift; duration compensated by the speed passed to Kokoro
    r=2**(semi/12); n=int(len(x)/r); return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def trim(x):
    e=np.convolve(np.abs(x),np.ones(480)/480,'same'); i=np.where(e>.012*max(.2,e.max()/.2))[0]
    return x[max(0,i[0]-600):i[-1]+2400]
n=int(SR*1.1); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*5.5); ir=sosfilt(butter(2,[250,3800],'band',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
out={}
for id,who,t,sp in L:
    semi={'H':2.2,'S':4.6,'C':.9,'N':-.5,'P':-1.2,'V':-3.2}[who]
    x,sr=k.create(t,voice={'H':HOST,'S':HOST,'C':CAL,'N':NOR,'P':CAL,'V':GHOST}[who],speed=sp/2**(semi/12),lang='en-gb' if who in 'HS' else 'en-us')
    x=trim(shift(resample_poly(x.astype(float),SR,sr),semi)); d=len(x)/SR
    if who=='H':
        tt=np.arange(len(x))/SR
        grit=np.interp(np.arange(len(x)),np.arange(0,len(x),300),rng.uniform(-1,1,len(np.arange(0,len(x),300))))
        x=x*(1-.30*(.5+.5*np.sin(2*np.pi*(62*tt+.5*np.cumsum(grit)/SR*20))))   # throat rasp
        x=np.tanh(x*2.2)/1.6
        w=fftconvolve(np.pad(x,(0,n)),ir)[:len(x)+n]; x=np.pad(x,(0,n))+.16*w
    if who=='S': # shriek: pitch bends, torn throat, dies into a hiss, thrown round the stone
        m=len(x); u=np.arange(m)/m; warp=np.cumsum(1+.16*np.sin(2*np.pi*(1.3*u+.1))+.05*np.sin(2*np.pi*11*u)); warp*=(m-1)/warp[-1]; x=np.interp(warp,np.arange(m),x)
        e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same')); br=sosfilt(butter(2,[1300,6500],'band',fs=SR,output='sos'),rng.standard_normal(m))
        tt=np.arange(m)/SR; x=np.tanh(x*(1-.55*(.5+.5*np.sin(2*np.pi*(47+30*u)*tt)))*(3.2+2*u))/1.7+br*e*(.6+1.5*u)
        h=int(1.25*SR); q=np.arange(h)/SR; hs=sosfilt(butter(2,[900,5200],'band',fs=SR,output='sos'),rng.standard_normal(h))*np.minimum(1,q*9)*np.exp(-q*2.6)*(.6+.4*np.sin(2*np.pi*(19-7*q)*q)); hs*=.09/np.sqrt((hs**2).mean())
        x=np.concatenate([x,np.zeros(h)]); o=int(.18*SR); x[m-o:m-o+h]+=hs; w=fftconvolve(np.pad(x,(0,n)),ir)[:len(x)+n]; x=np.pad(x,(0,n))+.34*w; d=(m+h)/SR
    if who=='C': # half-whispered, close to the mic
        e=np.sqrt(np.convolve(x**2,np.ones(720)/720,'same')); x=x*.85+sosfilt(butter(2,[1500,7000],'band',fs=SR,output='sos'),rng.standard_normal(len(x)))*e*.38
    if who in 'PV': # through headphones: wobbling tape, narrow band
        m=len(x); u=np.arange(m)/SR; x=np.interp(np.clip(np.arange(m)+SR*.0035*np.sin(2*np.pi*2.3*u)+SR*.0008*np.sin(2*np.pi*13*u),0,m-1),np.arange(m),x)
        e=np.sqrt(np.convolve(x**2,np.ones(720)/720,'same')); br=sosfilt(butter(2,[600,4500],'band',fs=SR,output='sos'),rng.standard_normal(m))
        if who=='V': x=x*(1-.3*(.5+.5*np.sin(2*np.pi*(31*u+.6*np.sin(9*u)))))+br*e*.5+sosfilt(butter(2,[250,1500],'band',fs=SR,output='sos'),rng.standard_normal(m))*e*np.abs(np.sin(2*np.pi*7*u))*.7
        x=sosfilt(butter(2,[200 if who=='V' else 420,5200 if who=='V' else 2300],'band',fs=SR,output='sos'),np.tanh(x*(3 if who=='V' else 5))/2); x+=br*.004
    if id=='n2': x=sosfilt(butter(4,900,'low',fs=SR,output='sos'),x) # hand over her mouth
    a=np.sqrt((x[:int(d*SR)]**2).mean()); x=x*(.13/a); x=np.tanh(x*1.0/.85)*.85
    f=48; x[:f]*=np.linspace(0,1,f); x[-960:]*=np.linspace(1,0,960)
    sf.write(f'assets/voice/{id}.wav',x,SR,subtype='PCM_16'); out[id]=round(d,3)
json.dump(out,open('assets/voice/durations.json','w')); print(out)
