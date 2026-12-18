import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N,A,M,E,W,G,Mo = ('am_michael',.93),('am_michael',1.0),('am_adam',.9),('af_bella',1.0),('bf_emma',.82),('am_onyx',.72),('bf_alice',.9)
T={
'1a':"We received an invitation to celebrate Christmas in a town that didn't exist on any map.",
'1b':"Hellville.",
'1c':"Free food. Free lodging. And the most unforgettable Christmas experience of our lives. We should have paid attention to the last sentence.",
'1d':"Attendance is voluntary. Departure is not.",
'1e':"“Probably some immersive Christmas attraction.”",
'2a':"“Why is everyone staring at us?”",
'2b':"Nobody blinked. Nobody moved until we stepped out of the car. Then everyone started clapping at exactly the same time.",
'2c':"An elderly woman approached us.",
'2d':"“Three visitors! He'll be delighted.”",
'2e':"“Who?”",
'2f':"“Our beloved Grinch.”",
'3a':"They invited us to dinner. That's when Emily noticed the photographs hanging on the walls. Hundreds of missing tourists. Every photograph had a date underneath it.",
'3b':"December twenty-fourth.",
'3c':"Marcus lifted the lid from his dinner plate.",
'3d':"“What the hell?!”",
'3e':"“Oh, dear. You've broken the first rule.”",
'3f':"“Never scream after sunset.”",
'4a':"“Someone's been naughty.”",
'4b':"Marcus grabbed a chair and swung it at him. It didn't even slow him down.",
'4c':"The creature dragged Marcus into the darkness. His screaming suddenly stopped. The townspeople began singing Christmas carols.",
'4d':"“Two little presents left!”",
'5a':"“Those aren't presents.”",
'5b':"We found hundreds of belongings. Phones, wallets, shoes. Then an old journal that explained everything.",
'5c':"Hellville wasn't a town. It was a prison. Every Christmas, the residents sacrificed outsiders to keep the Grinch from killing them.",
'5d':"There were three rules for surviving. Never scream. Never answer when he calls your name. Escape before the final Christmas bell.",
'5e':"“Alex? Help me!”",
'6a':"“Marcus?!”",
'6b':"I tried to stop her. But it was too late.",
'6c':"Marcus's body began twisting. His arms stretched. His head tilted unnaturally. The Grinch stepped out of the shadows behind him. He had been imitating Marcus's voice.",
'6d':"“Found you.”",
'6e':"“Alex! Please!”",
'6f':"A bloody Christmas ornament rolled beneath the door.",
'7a':"I ran into the town square and begged them to help me. They just smiled.",
'7b':"“If he doesn't get three visitors, he'll take one of us.”",
'7c':"“You're all monsters.”",
'7d':"“No. We're survivors.”",
'7e':"“Where's my last present?”",
'7f':"Midnight was approaching. I had minutes to escape.",
'8a':"I broke into the abandoned bell tower. Inside, I found a map.",
'8b':"The road we arrived on had disappeared. But there was another exit. An abandoned railway tunnel beneath the Grinch's mountain.",
'8c':"And I realized something. Every time the Christmas bells rang, the creature stopped moving. The sound seemed to hurt him.",
'8d':"“Stop that ringing!”",
'9a':"I ran through the snowy railway tunnel. I could see the exit. Then I heard Emily's voice.",
'9b':"“Alex... don't leave me.”",
'9c':"I kept running. Then Marcus.",
'9d':"“Alex, wait for me!”",
'9e':"Then my mother's voice.",
'9f':"“Alex, sweetheart. Come home.”",
'9g':"The creature was getting closer.",
'9h':"“Christmas isn't over!”",
'9i':"I dove out seconds before midnight. The creature slammed into an invisible barrier. The final bell rang. And the whole town vanished.",
'10a':"The police never found Marcus or Emily. They said there was no town in those mountains. I thought I had escaped. Until someone knocked.",
'10b':"“Thank you for visiting Hellville. Next Christmas, we're coming to you.”",
'10c':"“Merry Christmas, Alex.”"}
vc={'1e':M,'2a':E,'2d':W,'2e':A,'2f':W,'3d':M,'3e':W,'3f':W,'4a':G,'4d':G,'5a':E,'5e':M,'6a':E,'6d':G,'6e':E,'7b':W,'7c':A,'7d':W,'7e':G,'8d':G,'9b':E,'9d':M,'9f':Mo,'9h':G,'10b':G,'10c':G}
ST={'1a':3.4,'1b':10.0,'1c':11.4,'1d':21.1,'1e':24.8,'2a':31.4,'2b':34.2,'2c':44.8,'2d':47.4,'2e':50.8,'2f':52.2,
'3a':60.6,'3b':71.6,'3c':74.4,'3d':77.6,'3e':81.6,'3f':86.8,'4a':91.4,'4b':94.6,'4c':104.0,'4d':113.6,
'5a':121.2,'5b':123.6,'5c':131.5,'5d':140.7,'5e':150.0,'6a':152.0,'6b':153.4,'6c':157.0,'6d':169.6,'6e':172.4,'6f':175.8,
'7a':180.8,'7b':187.2,'7c':192.4,'7d':194.8,'7e':200.4,'7f':204.2,'8a':210.6,'8b':215.2,'8c':224.0,'8d':233.4,
'9a':240.6,'9b':247.3,'9c':249.2,'9d':251.6,'9e':253.2,'9f':255.2,'9g':258.0,'9h':261.0,'9i':264.0,
'10a':276.0,'10b':290.4,'10c':296.25}
TM={'s':[0,30,60,90,120,150,180,210,240,276],'l':{},'d':{},'total':300.0,'t':T}
fix=lambda s: s.replace('“','').replace('”','').replace('Hellville','Hell-vill').replace('...',',')
for key,txt in T.items():
    v,sp=vc.get(key,N)
    a,sr=k.create(fix(txt),voice=v,speed=sp,lang='en-us'); sf.write(f'vo35/{key}.wav',a,sr)
    TM['l'][key]=ST[key]; TM['d'][key]=round(len(a)/sr,2)
json.dump(TM,open('vo35/timing.json','w'),indent=1)
prev=0
for key,st in ST.items():
    e=st+TM['d'][key]; print(key,st,'->',round(e,1), 'OVERLAP' if st<prev else ''); prev=e
