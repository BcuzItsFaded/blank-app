import json, sys, soundfile as sf
from kokoro_onnx import Kokoro
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
NAR='bm_george'
L=[
 ("Two of the strongest heroes around are about to face each other. But there's no punching, kicking or energy blasts. Today, we're finding out who can lift the most weight: Nova, or Gus?",NAR),
 ("The first round starts at one hundred tons. Nova lifts the barbell effortlessly. Gus lifts his with one hand while scratching his head. Neither contestant breaks a sweat.",NAR),
 ("Next, one million tons! Nova powers up into Overdrive and raises the weight above their head. Gus casually lifts his, looking disappointed by the challenge.",NAR),
 ("Nova has trained under hundreds of times normal gravity and battled enemies capable of threatening entire worlds. Overdrive dramatically increases Nova's power, but destructive power doesn't automatically translate into lifting strength.",NAR),
 ("Meanwhile, Gus once tore up the surface of a distant moon in a single afternoon, flipping enormous sections of terrain just to clear a parking space. His strength grew with every fight.",NAR),
 ("For the final round, both contestants must lift a planet-sized weight. Nova activates Max Overdrive, shaking the entire arena. Gus grabs his weight and begins lifting.",NAR),
 ("While Nova possesses extraordinary combat power, Gus has some of the more impressive directly demonstrated physical-strength feats. In this hypothetical weightlifting competition, Gus takes the victory!",NAR),
 ("That was awesome! Wanna fight next?","am_michael"),
 ("Only if we're done before the grocery store closes.","bm_lewis"),
 ("Gus wins the weightlifting challenge. But would he defeat Nova in an actual fight? That's an entirely different debate.",NAR),
]
GAP=[.5,.5,.5,.5,.5,.5,.6,.35,.5]
sp=float(sys.argv[1]) if len(sys.argv)>1 else 1.15
out=[]; t=.8
for i,(txt,vc) in enumerate(L):
    x,sr=k.create(txt,voice=vc,speed=sp,lang='en-us' if vc.startswith('a') else 'en-gb'); d=len(x)/sr
    if i: t+=GAP[i-1]
    sf.write(f'audio/v{i}.wav',x,sr)
    out.append(dict(i=i,t=round(t,2),dur=round(d,2),sr=sr,text=txt)); t+=d
print('END',round(t,2))
json.dump(out,open('audio/voice.json','w'),indent=1)
