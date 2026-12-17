import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N,S,Y,P,D,M = ('am_michael',.93),('af_bella',1.0),('am_adam',.88),('am_onyx',.72),('am_eric',.95),('bm_george',1.0)
T={
'1a':"Five hundred years ago, they didn't wake a god. They fed one.",
'1b':"And tonight, it finishes eating.",
'1c':"Dawn broke over Mexico City. Thousands of the dead lay still across the Zócalo. But one body was missing.",
'2a':"“The stone chose you, Sofia. It is a lock. And locks need a keeper.”",
'2b':"“Where is Daniel?”",
'2c':"“The god cannot enter this world without a body that wants it. Your friend wanted to know. The curse answers curiosity.”",
'2d':"“Subject moving underground. Templo Mayor. It's opening the floor!”",
'3a':"Beneath Templo Mayor, a chamber no archaeologist had ever entered.",
'3b':"“Ma'am, I've seen a lot of things. But these things aren't just hungry. They're herding us.”",
'3c':"“Move! The walls are alive with them!”",
'3d':"Then the lights died. And the dark began to breathe.",
'4a':"Mendoza never screamed. He didn't have time. All that came back to her feet was his helmet.",
'4b':"Ahead, a chamber vast as a cathedral. And in the center, whole and unbroken, the idol.",
'4c':"“Yaotl. You destroyed it.”",
'4d':"“I destroyed a copy.”",
'4e':"“We never wished to resurrect the dead, little warrior. We wished to feed the door.”",
'5a':"Fifteen hundred and two. The emperor lay dying, and the high priest made a bargain with Mictlantecuhtli, lord of the dead.",
'5b':"“Let my empire live forever.”",
'5c':"The price was simple. One living soul, for every year the empire lived. A thousand were sacrificed on the pyramid steps. And one warrior learned the truth.",
'5d':"Yaotl, the last jaguar warrior, tried to stop it.",
'6a':"The priest tore the heart from his chest, and sealed it inside the idol.",
'6b':"“I was never the hero who broke the idol. I was the lock. Five hundred years, I held the door shut. And you put my heart back into the world.”",
'6c':"“Sofia. I'm still in here.”",
'7a':"Then the lock broke.",
'7b':"“Open.”",
'7c':"The portal tore the sky apart. And from it rose the lord of the dead, wearing a priest's face like a mask.",
'7d':"“It cannot be destroyed from above. Someone must go down, and break its heart. The place where I was bound.”",
'7e':"“Then I'm going down.”",
'8a':"Mictlan. Nine levels of the underworld. No one had ever come back.",
'8b':"First, the river of bones, where the skeletal dogs wait.",
'8c':"Then the valley of knives, where the wind itself cuts.",
'8d':"Then the hill of the hungry dead.",
'8e':"“Sofia! Over here!”",
'9a':"The fifth level. The god's court, where the priests of the old ritual still chant.",
'9b':"And in the center, a heart the size of a house, chained with five hundred years of gold. Yaotl's heart.",
'9c':"“You came to kill me. You should have come to kneel.”",
'9d':"“Do it. Better me than the whole city. Do it!”",
'10a':"She didn't strike Daniel. She struck the heart.",
'10b':"“Thank you, Sofia. I am free.”",
'10c':"Dawn came. And Daniel breathed.",
'10d':"But in a museum in Madrid, the other half of the idol opened its eye."}
V={'1a':(N,.5),'1b':(N,5.4),'1c':(N,21.0),'2a':(Y,31.0),'2b':(S,38.2),'2c':(Y,40.4),'2d':(M,52.5),
'3a':(N,61.0),'3b':(M,67.5),'3c':(Y,79.0),'3d':(N,84.5),'4a':(N,91.0),'4b':(N,99.5),'4c':(S,107.5),'4d':(Y,110.5),'4e':(P,113.5),
'5a':(N,121.0),'5b':(P,131.0),'5c':(N,135.0),'5d':(N,148.5),'6a':(N,153.5),'6b':(Y,160.5),'6c':(D,172.5),
'7a':(N,181.0),'7b':(P,184.5),'7c':(N,188.0),'7d':(Y,198.0),'7e':(S,206.5),
'8a':(N,211.0),'8b':(N,218.0),'8c':(N,225.5),'8d':(N,232.5),'8e':(D,237.5),
'9a':(N,241.0),'9b':(N,249.0),'9c':(P,257.5),'9d':(D,262.5),
'10a':(N,271.0),'10b':(Y,277.5),'10c':(N,283.5),'10d':(N,288.5)}
TM={'s':[i*30 for i in range(10)],'l':{},'d':{},'total':300.0,'t':T}
for key,((v,sp),st) in V.items():
    txt=T[key].replace('“','').replace('”','').replace('Zócalo','Soh-kah-lo').replace('Mictlantecuhtli','Mick-tlan-teh-koo-tlee').replace('Mictlan','Mick-tlan').replace('Yaotl','Yow-tl').replace('Mendoza','Men-doh-za')
    a,sr=k.create(txt,voice=v,speed=sp,lang='en-us'); sf.write(f'vo34/{key}.wav',a,sr)
    TM['l'][key]=st; TM['d'][key]=round(len(a)/sr,2)
json.dump(TM,open('vo34/timing.json','w'),indent=1)
prev=0
for key,st in TM['l'].items():
    e=st+TM['d'][key]; print(key,st,'->',round(e,1), 'OVERLAP' if st<prev else ''); prev=e
