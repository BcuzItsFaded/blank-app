"""Sound, final files and checks for the Shorts. Run after ./build.sh: python3 shorts.py"""
import json,subprocess as sp,os,re
import numpy as np,soundfile as sf
from scipy.signal import resample_poly,correlate
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('shorts',exist_ok=True)
P=json.loads(sp.run(['node','shorts.mjs','plan'],capture_output=True,text=True,check=True).stdout);Q=json.load(open('build/cues.json'));SR=48000
mix,_=sf.read('build/mix.wav');key,_=sf.read('build/m_keeper.wav')
def make(n):
    p=P[n];N=int(p['dur']*SR);o=np.zeros((N+SR,2));u=0
    for a,b in p['seg']:
        i=int(a*SR);x=mix[i:int((b+.1)*SR)].copy();f=int(.05*SR);x[:f]*=np.linspace(0,1,f)[:,None];g=int(.1*SR);x[-g:]*=np.linspace(1,0,g)[:,None];j=int(u*SR);o[j:j+len(x)]+=x;u+=b-a
    e=p['seg'][-1][1]
    for q in Q['says']: # a line still echoing at the cut rings out under the end card
        v,_=sf.read(f"build/voice/{q['id']}.wav");v=resample_poly(v,2,1);k=int((e-q['t'])*SR)
        if 0<k<len(v): a=int(q['t']*SR);m=mix[a:a+k].mean(1);v=v*(m@v[:k])/(v[:k]@v[:k]);r=v[k:].copy();h=int(.1*SR);r[:h]*=np.linspace(0,1,h);j=int(u*SR);o[j:j+len(r)]+=r[:,None]
    j=int(u*SR);d=mix[int(29.98*SR):int(31.5*SR)];k=key[:N-j]/np.abs(key).max()*.5;o[j:j+len(k)]+=k;o[j+int(.5*SR):j+int(.5*SR)+len(d)]+=d*.8
    o=o[:N];g=int(.25*SR);o[-g:]*=np.linspace(1,0,g)[:,None];w=f'build/s{n}.wav';sf.write(w,o,SR);f=f"shorts/{n+1}-{p['id']}"
    sp.run(['node','shorts.mjs','video',str(n),f'build/s{n}.mp4'],check=True);sp.run(['node','shorts.mjs','thumb',str(n),f+'-cover.png'],check=True)
    sp.run(['ffmpeg','-y','-loglevel','error','-i',f'build/s{n}.mp4','-i',w,'-c:v','copy','-af','loudnorm=I=-14:TP=-2:LRA=14,lowpass=f=15000,aresample=192000,alimiter=limit=0.66:attack=2:release=60:level=0,aresample=48000','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f+'.mp4'],check=True)
    info=sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height:format=duration,size','-of','csv=p=0',f+'.mp4'],capture_output=True,text=True).stdout.split()
    r=sp.run(['ffmpeg','-hide_banner','-i',f+'.mp4','-af','ebur128=peak=true','-vf','blackdetect=d=.1:pix_th=.05,freezedetect=n=-55dB:d=1.5','-f','null','-'],capture_output=True,text=True).stderr
    y=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f+'.mp4','-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,np.float32);off=[];cut=[]
    for s in Q['says']:
        u=0
        for a,b in p['seg']:
            if a<=s['t']<b:
                v,_=sf.read(f"build/voice/{s['id']}.wav");v=resample_poly(v,1,3);t=u+s['t']-a;i=max(0,int(t*8000)-1600);c=correlate(y[i:i+len(v)+3200],v,'valid') if s['t']+len(v)/8000<b+2 else [];(off.append(round((np.argmax(np.abs(c))+i)/8-t*1000)) if len(c) else cut.append(s['id']))
            elif s['t']<a<s['end']: cut.append(s['id'])
            u+=b-a
    return f,info,re.findall(r'(I|Peak): +(\S+) (LUFS|dBFS)',r.split('Summary')[-1]),re.findall(r'(black_start:\S+|freeze_start: \S+|freeze_duration: \S+)',r),'voice offsets ms',off,'cut lines',cut
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(make,range(len(P))): print(*r)
