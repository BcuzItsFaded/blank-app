"""Render the dialogue with Kokoro (local TTS), then bend it into cartoon voices.
usage: python voices.py <kokoro model.onnx> <voices.bin>"""
import sys, json, subprocess, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[1], sys.argv[2])
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vo')
A, B, G = 'bm_george', 'am_puck', 'bf_emma'
# id, voice, text, tts speed, pitch, tempo, [pitch curve over the line], vibrato
L = [
 ('a1', A, "Oh! Last one. You take it.", .95, 1.0, 1.0, [1.06,1,.96,1.04], 0),
 ('b1', B, "No, no! You. I insist.", .95, 1.28, .84, [1.08,1,1.05,.95], 0),
 ('a2', A, "I insist. Harder.", .85, 1.0, 1.0, [1,1,1.04,.98], 0),
 ('b2', B, "Okay!", 1.1, 1.38, 1.0, [1,1.18], 0),
 ('a3', A, "You said NO!", 1.0, 1.1, 1.0, [1,1.05,1.2,1.05], 0),
 ('b3', B, "I was being polite!", 1.05, 1.36, .84, [1,1.05,1.2,1.1], 0),
 ('a4', A, "That... was a load-bearing wall.", .85, .98, 1.0, [1.04,1,1,.9], 0),
 ('a5', A, "Mommy.", .8, 1.85, .8, [1.1,.95,1.05], .02),
 ('b5', B, "Oooh.", .9, 1.28, .9, [1.1,.9], 0),
 ('a6', A, "Dumpling!", .8, 1.08, .7, [1,1.15,1.15,1.1], .012),
 ('b6', B, "Dumpling!", .8, 1.3, .72, [1,1.15,1.15,1.1], .012),
 ('g1', G, "Hmm. It needs salt.", .75, .9, 1.0, [1,1.02,.96], .01),
 ('a7', A, "Get her!", 1.05, 1.12, 1.0, [1,1.12], 0),
 ('b7', B, "Get her!", .95, 1.28, .9, [1,1.12], 0),
 ('g2', G, "Kids these days.", .8, .9, 1.0, [1.02,.96], .01),
 ('g3', G, "Break time!", .8, .92, 1.0, [1,1.06], .008),
 ('a8', A, "You take it.", .85, .97, 1.0, [1,.95], 0),
 ('b8', B, "No, no! You.", .85, 1.26, .84, [1,1,.92], 0),
]
SR = 48000; meta = {}
for i, v, txt, sp, pitch, tempo, curve, vib in L:
    s, r = k.create(txt, voice=v, speed=sp, lang='en-gb' if v[0]=='b' else 'en-us')
    s = np.asarray(s, float)
    nz = np.where(np.abs(s) > .012)[0]; s = s[max(0,nz[0]-300): nz[-1]+1500]
    n = len(s); u = np.linspace(0,1,n)
    rate = np.interp(u, np.linspace(0,1,len(curve)), curve) * (1+vib*np.sin(2*np.pi*6.2*np.arange(n)/r))
    s = np.interp(np.arange(0, np.cumsum(1/rate)[-1]), np.cumsum(1/rate), s)
    sf.write('/tmp/_v.wav', s, r)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_v.wav','-af',
      f'rubberband=pitch={pitch}:tempo={tempo}:formant={"shifted" if pitch>1.2 else "preserved"},highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=4,aresample={SR}','-ac','1',f'{out}/{i}.wav'],check=True)
    s, _ = sf.read(f'{out}/{i}.wav'); s = s/np.abs(s).max()*.85; sf.write(f'{out}/{i}.wav', s, SR)
    h = SR//30; e = np.array([np.sqrt(np.mean(s[j:j+h]**2)) for j in range(0,len(s),h)])
    e = np.clip(e/np.percentile(e,95),0,1.1)
    # brightness decides wide "ee" vs round "oh" mouths
    b = []
    for j in range(0,len(s),h):
        f = np.abs(np.fft.rfft(s[j:j+h],2048)); fr = np.fft.rfftfreq(2048,1/SR)
        b.append(float(np.clip(((f*fr).sum()/(f.sum()+1e-9)-900)/2200,0,1)))
    meta[i] = dict(dur=round(len(s)/SR,2), env=[round(float(x),2) for x in e], br=[round(x,2) for x in b], text=txt)
    print(i, meta[i]['dur'])
json.dump(meta, open(out+'/../vo.json','w'))
