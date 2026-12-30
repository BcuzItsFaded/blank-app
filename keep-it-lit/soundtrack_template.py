"""STARTER SCORE: copy to soundtrack_<name>.py. usage: python soundtrack_<name>.py out.wav"""
import sys,os
here=os.path.dirname(os.path.abspath(__file__))
def read(f):return open(os.path.join(here,f)).read()
LENGTH=10.0
# synth + foley kit: add, T, nz, env, curve, boom, creak, bones, breath, heart, whisper, shriek, swell, step, bell
exec(read('soundtrack.py').split('# --- wind')[0].replace('D=84.0','D=%r'%LENGTH))
exec('def step'+read('soundtrack2.py').split('def step',1)[1].split('tune=')[0])

# ---- the story's sounds: (time in seconds, ...)
for c in(0,1):
    w=filt(R.standard_normal(N),180,650);dry[:,c]+=w/w.std()*.03
creak(2.4,1.2,.2);bones(2.5,12,.25,0,.08);boom(3.6,.5)
for q in np.arange(5.5,8.8,.5):heart(q,.2)
swell(6.0,3.0,.3);shriek(8.4,1.0,.15);boom(8.4,.8)

# ---- reverb and master (keep as is)
L=int(3.2*SR);k=np.arange(L)/SR;M=1<<int(np.ceil(np.log2(N+L)))
for c in(0,1):
    h=filt(R.standard_normal(L),120,3600)*np.exp(-k*1.9)*np.clip(k/.012,0,1);h/=np.sqrt((h**2).sum());dry[:,c]+=.75*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(h,M),M)[:N]
dry*=np.interp(t,[0,LENGTH-.6,LENGTH],[1,1,0])[:,None]
for c in(0,1):dry[:,c]=filt(dry[:,c],26,14000)
dry/=np.percentile(np.abs(dry),99.7);x=np.tanh(dry*.85)*.9
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
