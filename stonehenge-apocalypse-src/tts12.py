import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
SC=[[('1a',"Over four thousand years ago, in ancient Britain, a tribe was building a mysterious monument that would one day become Stonehenge."),
('1b',"But when workers uncovered a buried black stone covered in strange symbols, something beneath the earth awakened."),
('1c',"That night, a dead worker crawled out of his burial mound."),
('1d',"By sunrise, half the village had become flesh-eating monsters.")],
[('2a',"Villagers screamed as the undead stormed their settlements. Warriors fought with stone axes, wooden spears, and burning torches."),
('2b',"But every warrior who fell eventually rose again."),
('2c',"A powerful druid named Eogan examined the mysterious stone and discovered a terrifying truth."),
('2d',"They hadn't uncovered a burial chamber. They had broken an ancient seal, imprisoning an evil older than humanity itself.")],
[('3a',"Eogan gathered the remaining druids."),
('3b',"He revealed that the unfinished stone circle could contain the infection, but only if it was completed before the coming lunar eclipse."),
('3c',"Survivors desperately dragged enormous stones into position, while warriors defended the construction site."),
('3d',"In the distance, hundreds of undead emerged from the forest."),
('3e',"The final battle had begun.")],
[('4a',"Flaming arrows illuminated the night."),
('4b',"Warriors charged into the undead army, as druids summoned supernatural barriers and waves of fire."),
('4c',"Suddenly, a gigantic undead creature emerged from beneath the earth, smashing through their defenses."),
('4d',"Eogan realized the final stone was too heavy to move before the eclipse."),
('4e',"He planted his wooden staff into the ground, and unleashed forbidden magic."),
('4f',"The enormous stone slowly rose into the air.")],
[('5a',"As the final stone fell into position, the entire monument began glowing."),
('5b',"The undead screamed."),
('5c',"But the seal demanded a living sacrifice."),
('5d',"Eogan stepped into the center of the circle."),
('5e',"Let my life be the price of tomorrow."),
('5f',"A blinding explosion consumed the battlefield. Every undead creature collapsed. Silence returned.")],
[('6a',"Thousands of years later, Stonehenge remains standing."),
('6b',"Millions of visitors admire its mysterious construction, never knowing its true purpose."),
('6c',"But deep beneath the monument, Eogan remains imprisoned, alongside the ancient evil."),
('6d',"And during the next lunar eclipse, one of the stones begins to crack. From beneath the ground, something whispers."),
('6e',"Finally."),
('6f',"The end.")]]
V={'5e':('bm_fable',.9),'6e':('bm_lewis',.6)}
TM={'s':[],'l':{},'d':{}}; t=1.4
for sc in SC:
    TM['s'].append(round(t-1.0,2))
    for key,txt in sc:
        v,sp=V.get(key,('bm_george',1.34))
        s,sr=k.create(txt,voice=v,speed=sp,lang='en-us')
        if key=='6e': sr=int(sr*.92)
        sf.write(f'vo12/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(.65 if key in('4c','5b','5e','6d','6e') else .22)
    t+=.35
TM['total']=round(t+2.5,1); json.dump(TM,open('vo12/timing.json','w'),indent=1); print(TM['s'],TM['total'])
