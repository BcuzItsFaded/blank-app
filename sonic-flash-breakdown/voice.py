import json, soundfile as sf
from kokoro_onnx import Kokoro
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
# (scene, text, gap-before)
L=[
 ('intro',"Everyone knows Sonic is the fastest thing alive. But what happens when he races the fastest man alive?",.6),
 ('intro2',"And more importantly, who actually wins, according to their official feats?",.35),
 ('sonic',"Let's start with Sonic.",.6),
 ('sound',"The speed of sound is approximately seven hundred sixty-seven miles per hour at room temperature. Sonic can exceed that speed, but that's nowhere near the full extent of his abilities.",.35),
 ('hole',"In Sonic Colors, Sonic attempts to outrun a collapsing black hole, although he ultimately needs to be rescued by the Wisps.",.5),
 ('super',"With the seven Chaos Emeralds, Sonic transforms into Super Sonic, gaining dramatically enhanced abilities, and the power to fight enemies that threaten space and time itself.",.5),
 ('flash',"But now, let's talk about the Flash.",.7),
 ('wally',"We're not talking about the TV version of Barry Allen. We're talking about Wally West, one of the most powerful speedsters in DC Comics.",.35),
 ('light',"Wally has repeatedly exceeded the speed of light. That's over six hundred seventy million miles per hour.",.5),
 ('f138',"In The Flash number one thirty-eight, Wally accomplished something even more ridiculous. By borrowing kinetic energy from Earth's population, and receiving help from an alien speedster, he beat opponents using instantaneous teleportation.",.5),
 ('time',"He's also capable of traveling through time, crossing dimensions, and absorbing speed from other moving objects.",.4),
 ('vs',"But what about Super Sonic?",.7),
 ('vs2',"Super Sonic is incredibly powerful, but defeating a cosmic entity doesn't automatically prove that he can run faster than the Flash. And neither character has a consistently established maximum speed.",.35),
 ('who',"So, who wins?",.7),
 ('verdict',"In a straight race, Wally West has the stronger documented speed feats. Even when we include Super Sonic, the Flash remains the favorite.",.5),
 ('archie',"Archie Comics Sonic could make this a much more complicated debate, but that's an entirely different version of the character.",.45),
 ('winner',"The winner? The Flash. Wally West.",.6),
 ('outro',"Sonic breaks the sound barrier. Flash breaks the rules of space and time.",.6),
 ('outro2',"But do you agree, or is Sonic being underestimated? Let me know in the comments.",.5),
]
import sys; sp=float(sys.argv[1]) if len(sys.argv)>1 else 1.12
out=[]; t=.3
for i,(sc,txt,gap) in enumerate(L):
    x,sr=k.create(txt,voice='am_michael',speed=sp,lang='en-us'); d=len(x)/sr
    t+=gap if i else 0; sf.write(f'audio/v{i}.wav',x,sr)
    out.append(dict(i=i,scene=sc,t=round(t,2),dur=round(d,2),sr=sr,text=txt)); print(i,sc,round(t,2),round(d,2)); t+=d
print('END',round(t,2))
json.dump(out,open('audio/voice.json','w'),indent=1)
