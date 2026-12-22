"""Mouth openness per frame (30 fps) from each recorded line -> assets/js/voice.js"""
import json,glob,os,numpy as np,soundfile as sf
o={}
for f in sorted(glob.glob('assets/voice/*.wav')):
    x,sr=sf.read(f); h=sr//30; e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x),h)])
    e=np.clip((e/np.percentile(e,92)-.12)/.88,0,1)**.8; e=np.convolve(np.pad(e,1),[.2,.6,.2],'valid'); o[os.path.basename(f)[:-4]]=[round(float(v),2) for v in e]+[0,0]
open('assets/js/voice.js','w').write('window.OT_VOICE='+json.dumps(o,separators=(',',':'))+';\n')
