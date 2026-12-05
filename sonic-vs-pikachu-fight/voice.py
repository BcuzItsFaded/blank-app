import json, sys, soundfile as sf
from kokoro_onnx import Kokoro
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
L=[
 ('intro',"Two iconic characters. Incredible speed. Unbelievable power. But if Sonic the Hedgehog and Pikachu fought to the death, who would actually survive?",.5),
 ('rules',"Forget favoritism. Let's look at their official abilities and accomplishments.",.4),
 ('pika',"Starting with Pikachu.",.6),
 ('feats',"Ash's Pikachu isn't your average Pokemon. He's defeated legendary Pokemon like Tapu Koko, and defeated Leon's Charizard, helping Ash become world champion.",.35),
 ('moves',"His arsenal includes Thunderbolt, Quick Attack, Iron Tail and Electroweb, making him dangerous at both close and long range.",.5),
 ('volt',"His strongest demonstrated attack, Ten Million Volt Thunderbolt, even countered Gigantamax Charizard's G Max Wildfire. However, that attack normally requires Ash's assistance.",.5),
 ('sonic',"Now, let's talk about Sonic.",.7),
 ('abil',"Sonic possesses supersonic speed, incredible agility, powerful homing attacks, and devastating spin attacks.",.35),
 ('emer',"But his biggest advantage comes from the seven Chaos Emeralds.",.5),
 ('super',"According to Sega, Super Sonic can fly at speeds approaching the speed of light, possesses dramatically enhanced abilities, and is described as invincible, although his transformation has a time limit.",.45),
 ('how',"So, how would the fight unfold?",.7),
 ('f1',"Pikachu opens with Thunderbolt, forcing Sonic to dodge. Sonic closes the distance, but Pikachu counters with Iron Tail, and attempts to trap him inside an Electroweb.",.4),
 ('f2',"Base Sonic could actually struggle against Pikachu's electrical attacks.",.4),
 ('f3',"But everything changes when Sonic transforms.",.5),
 ('f4',"Pikachu unleashes his electricity, desperately trying to stop the golden hedgehog.",.4),
 ('f5',"Super Sonic charges through the battlefield, overwhelming Pikachu with his superior speed, durability, and offensive power.",.35),
 ('f6',"Pikachu's best chance would be surviving long enough for Sonic's transformation to expire.",.4),
 ('f7',"Unfortunately, that's unlikely.",.35),
 ('f8',"Sonic delivers one final, devastating attack, ending the battle.",.45),
 ('win',"The winner?",.8),
 ('win2',"Sonic the Hedgehog.",.35),
 ('stats',"Pikachu is an extraordinary Pokemon, but against Super Sonic, he's completely outmatched.",.7),
 ('outro',"Do you agree, or does Pikachu have a chance?",.5),
]
sp=float(sys.argv[1]) if len(sys.argv)>1 else 1.2
out=[]; t=.3
for i,(sc,txt,gap) in enumerate(L):
    x,sr=k.create(txt,voice='am_michael',speed=sp,lang='en-us'); d=len(x)/sr
    t+=gap if i else 0; sf.write(f'audio/v{i}.wav',x,sr)
    out.append(dict(i=i,scene=sc,t=round(t,2),dur=round(d,2),sr=sr,text=txt)); print(i,sc,round(t,2),round(d,2)); t+=d
print('END',round(t,2))
json.dump(out,open('audio/voice.json','w'),indent=1)
