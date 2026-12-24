"""Builds the soundtrack and per-frame mouth shapes. usage: audio.py <voice_wav_dir> <out_dir>"""
import sys, json, numpy as np, soundfile as sf
src, out = sys.argv[1:3]
SR, FPS, DUR = 24000, 12, 18.0
rng = np.random.default_rng(4)
mix = np.zeros(int(SR*DUR))
def put(a, t, g=1.0):
    i = int(t*SR); a = a[:len(mix)-i]; mix[i:i+len(a)] += a*g
T = lambda d: np.arange(int(d*SR))/SR
lines = {'b1':('bea',2.55),'w1':('walt',4.85),'b2a':('bea',9.0),'b2b':('bea',10.45),'b2c':('bea',11.55),'w2':('walt',13.25)}
mouth = {'bea':['rest']*int(DUR*FPS), 'walt':['rest']*int(DUR*FPS)}
spans = {}
for n,(who,t0) in lines.items():
    a,_ = sf.read(f'{src}/{n}.wav'); put(a, t0, .95); spans[n] = [t0, round(t0+len(a)/SR,3)]
    # one mouth shape per frame: loudness sets how open, brightness picks ee/s vs. ah/oh
    for f in range(int(t0*FPS), int((t0+len(a)/SR)*FPS)+1):
        i = int((f/FPS-t0)*SR); w = a[max(0,i):max(0,i)+SR//FPS]
        if len(w) < 400: continue
        rms = np.sqrt((w**2).mean()); sp = abs(np.fft.rfft(w*np.hanning(len(w)))); fr = np.fft.rfftfreq(len(w),1/SR)
        c = (sp*fr).sum()/sp.sum()
        mouth[who][f] = 'rest' if rms<.03 else 'ee' if c>2300 else 'small' if rms<.09 else 'oh' if c<1000 else 'wide' if rms>.17 else 'open'
# sound effects, all synthesised
t=T(DUR); hum=(np.sin(2*np.pi*60*t)+.5*np.sin(2*np.pi*120*t)+.2*np.sin(2*np.pi*180*t))*.018
hum[int(16.0*SR):]*=0; mix+=hum
for k in np.arange(.2,15.6,.93):
    d=T(.26); put(np.sin(2*np.pi*4300*d)*(np.sin(2*np.pi*27*d)>0)*np.sin(np.pi*d/.26), k, .016)
def step(): d=T(.09); return np.sin(2*np.pi*(150-600*d)*d)*np.exp(-45*d)
for k in range(6): put(step(), .25+k/3, .4)
def tone(f,d,dec): x=T(d); return np.sin(2*np.pi*f*x)*np.exp(-dec*x)
put(tone(988,.5,7),7.0,.22); put(tone(1319,.7,6),7.14,.22)
for k in range(7): put(rng.normal(size=int(.05*SR))*np.hanning(int(.05*SR)), 7.5+k*.11, .10)
d=T(2.4)
for f in (110,116.5,164.8): put(np.sin(2*np.pi*f*d)*np.sin(np.pi*d/2.4), 15.0-.35, .07)
n=rng.normal(size=int(.05*SR))*np.exp(-T(.05)*70); put(n,16.0,.4); put(n,16.09,.3)
put(tone(2600,.8,5)*np.linspace(0,1,int(.8*SR)),16.15,.03)
mix = np.tanh(mix*1.1); sf.write(f'{out}/mix.wav', mix*.9/abs(mix).max(), SR)
json.dump({'fps':FPS,'dur':DUR,'mouth':mouth,'spans':spans}, open(f'{out}/timeline.json','w'))
print(spans); print(''.join({'rest':'.','small':'s','open':'o','wide':'W','ee':'e','oh':'O'}[m] for m in mouth['bea']))
