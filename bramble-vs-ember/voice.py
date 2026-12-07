import json, sys, soundfile as sf
from kokoro_onnx import Kokoro
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
L=[
 "Two legendary platform mascots. One scrappy critter named Bramble. One fire-breathing dragon named Ember.",
 "Both have defeated powerful villains, survived impossible adventures and saved entire worlds.",
 "But what happens when they finally face each other?",
 "Don't let Bramble's goofy grin fool you.",
 "He's incredibly agile. He smashes reinforced crates, performs devastating tornado spins and delivers powerful body slams.",
 "A tiki spirit gives him temporary protection, while his fruit launcher gives him ranged attacks.",
 "His greatest strength is unpredictable movement and the ability to overcome dangerous obstacles.",
 "Ember, however, brings an entirely different arsenal.",
 "She can breathe fire, charge through enemies, glide across enormous gaps and perform powerful headbutts.",
 "Her dragonfly companion, Glint, shields her from damage.",
 "The battle begins. Bramble launches himself at Ember with a spinning attack.",
 "Ember dodges and unleashes a stream of fire.",
 "The tiki spirit absorbs the blast, and Bramble counters with a fruit launcher shot.",
 "A fruit strikes Ember, sending her tumbling backward.",
 "She recovers, charges forward and knocks Bramble across the arena.",
 "Bramble jumps onto a platform and attempts a devastating body slam.",
 "But Ember glides away at the last second.",
 "With Bramble exposed, Ember unleashes another burst of fire, burning away his protection.",
 "Bramble attempts one final tornado spin. Ember dodges, charges from the side and delivers a powerful headbutt.",
 "Bramble collapses, dizzy and defeated.",
 "Bramble has impressive agility, unpredictable attacks and useful gear.",
 "However, Ember's ranged fire, aerial mobility and versatile combat give her the advantage.",
 "Bramble could certainly win under different circumstances, but in a neutral arena, Ember has more ways to control the fight.",
 "Winner: Ember the Dragon.",
 "Do you agree, or are we underestimating Bramble?",
]
SAY=[("Bramble","Bramble"),("Ember","Ember")]
GAP=[.5,.45,.5,.4,.4,.4,.4,.5,.4,.4,.5,.35,.4,.35,.35,.4,.35,.4,.45,.4,.35,.4,.4,.5,.4]
sp=float(sys.argv[1]) if len(sys.argv)>1 else 1.2
out=[]; t=.8
for i,txt in enumerate(L):
    s=txt
    for a,b in SAY: s=s.replace(a,b)
    x,sr=k.create(s,voice='bm_george',speed=sp,lang='en-gb'); d=len(x)/sr
    if i: t+=GAP[i-1]
    sf.write(f'audio/v{i}.wav',x,sr)
    out.append(dict(i=i,t=round(t,2),dur=round(d,2),sr=sr,text=txt)); t+=d
print('END',round(t,2))
json.dump(out,open('audio/voice.json','w'),indent=1)
