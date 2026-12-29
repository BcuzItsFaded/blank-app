"""Checks the finished MP4: format, loudness, black/frozen stretches, the five bleeps, and voice sync against the timeline."""
import json,subprocess as sp,re,sys,os
import numpy as np
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));F=H+'/barely-barbers-el-multiverso.mp4';Q=json.load(open(H+'/build/cues.json'));SR=8000
run=lambda *a:sp.run(['ffmpeg','-hide_banner','-i',F,*a,'-f','null','-'],capture_output=True,text=True).stderr
def info(): return sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate:format=duration,size','-of','csv=p=0',F],capture_output=True,text=True).stdout.split()
def loud(): return re.findall(r'(I|Peak): +(\S+) (LUFS|dBFS)',run('-vn','-af','ebur128=peak=true').split('Summary')[-1])
def still(): return re.findall(r'(black_start:\S+ black_end:\S+|freeze_start: \S+|freeze_duration: \S+)',run('-an','-vf','scale=270:-1,blackdetect=d=.15:pix_th=.08,freezedetect=n=-55dB:d=1.6'))
def audio():
    import soundfile as sf
    from scipy.signal import resample_poly,correlate
    x=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',F,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32);off=[]
    for s in Q['says']:
        y,_=sf.read(f"{H}/build/voice/{s['id']}.wav");y=resample_poly(y,1,3);a=int(s['t']*SR)-1600;seg=x[max(0,a):a+len(y)+3200]
        if len(seg)<len(y): continue
        c=correlate(seg,y,'valid');off.append((round((np.argmax(np.abs(c))+max(0,a))/SR*1000-s['t']*1000),s['id']))
    b=[]
    for s in Q['says']:
        if s['bleep']: q=x[int((s['t']+s['bleep'][0]+.05)*SR):int((s['t']+s['bleep'][1]-.05)*SR)];f=np.abs(np.fft.rfft(q*np.hanning(len(q))));b.append((s['id'],round(float(np.argmax(f)*SR/len(q)))))
    return 'worst voice offsets (ms): %s of %d lines'%(sorted(off,key=lambda o:-abs(o[0]))[:4],len(off)),'bleeps (Hz): %s'%b
with ThreadPoolExecutor(4) as ex:
    for r in [ex.submit(f) for f in (info,loud,still,audio)]: print(r.result())
