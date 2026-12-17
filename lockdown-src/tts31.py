import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, M, H, W = ('am_michael',1.0), ('am_liam',.82), ('am_eric',.9), ('am_onyx',.55)
LINES=[('1a',N,"Everyone went home. Marcus never made it out of the locker room.",1.6),
 ('1b',M,"Just get to the side door.",9.2),
 ('1c',N,"He bites down on a towel, so no one hears him scream.",17.6),
 ('2a',N,"His body is breaking. He drags himself toward the exit.",26.0),
 ('2b',M,"No. No, no, no.",35.2),
 ('2c',N,"The chain holds. But his hands are changing.",43.5),
 ('2d',H,"Hey! Who's in there?",49.0),
 ('2e',M,"Run! Don't open it. Run!",52.0),
 ('3a',N,"Mister Hale has cleaned this school for thirty years. He has never heard a sound like this.",56.0),
 ('3b',H,"Marcus?",68.6),
 ('4a',N,"The thing in the doorway remembers hunger. Nothing else.",87.0),
 ('4b',H,"Please. Please. Please.",103.6),
 ('5b',W,"Run.",116.4)]
T={'1a':"Everyone went home. Marcus never made it out of the locker room.",'1b':"“Just get to the side door…”",'1c':"He bites down on a towel, so no one hears him scream.",'2a':"His body is breaking. He drags himself toward the exit.",'2b':"“No. No, no, no—”",'2c':"The chain holds. But his hands are changing.",'2d':"“Hey! Who's in there?”",'2e':"“Run! Don't open it. Run!”",'3a':"Mr. Hale has cleaned this school for thirty years. He has never heard a sound like this.",'3b':"“Marcus…?”",'4a':"The thing in the doorway remembers hunger. Nothing else.",'4b':"“Please. Please. Please…”",'5b':"“Run.”"}
TM={'s':[0,25,55,85,110],'l':{},'d':{},'total':121.0,'t':T}
for key,(v,sp),txt,st in LINES:
    a,sr=k.create(txt,voice=v,speed=sp,lang='en-us'); sf.write(f'vo31/{key}.wav',a,sr)
    TM['l'][key]=st; TM['d'][key]=round(len(a)/sr,2)
json.dump(TM,open('vo31/timing.json','w'),indent=1); print(TM['d'])
for key,st in TM['l'].items():
    print(key,st,'->',round(st+TM['d'][key],1))
