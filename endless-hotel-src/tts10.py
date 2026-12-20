import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N='bm_george'
SC=[
[('1a',N,"Imagine checking into a hotel where every room contains a different version of your life."),('1b',N,"And only one room leads back to reality."),('1c',N,"After driving for six hours, you pull into an isolated hotel in the middle of nowhere.")],
[('2a',N,"The receptionist hands you a golden key."),('2b','af_nicole',"Room two oh seven. Whatever happens, don't enter another room."),('2c',N,"You laugh, assuming it's a strange joke.")],
[('3a',N,"At exactly midnight, someone knocks on your door."),('3b',N,"You open it."),('3c',N,"Nobody's there."),('3d',N,"But the hallway has changed."),('3e',N,"Hundreds of doors stretch endlessly into the darkness."),('3f',N,"Curiosity gets the better of you.")],
[('4a',N,"You open Room two oh eight."),('4b',N,"Inside, you see yourself living in a luxurious mansion with millions of dollars."),('4c',N,"Room two oh nine."),('4d',N,"You're sitting in prison, serving a life sentence."),('4e',N,"Room two ten."),('4f',N,"You're celebrating Christmas with relatives who died years ago."),('4g',N,"Every room contains a life you could have lived."),('4h',N,"Different decisions. Different consequences.")],
[('5a',N,"Then you open Room two eleven."),('5b',N,"Inside, your family is gathered around your coffin."),('5c',N,"You quickly slam the door."),('5d','am_adam',"Attention, guest. You have five minutes to return to your original reality.")],
[('6a',N,"You run back toward Room two oh seven."),('6b',N,"But every door now has the same number."),('6c',N,"You open the first."),('6d',N,"Inside, you're an elderly man begging you not to enter."),('6e',N,"Behind another door, you're a child who doesn't recognize you."),('6f',N,"Behind the third, another version of yourself is desperately trying to escape.")],
[('7a',N,"Then you notice something terrifying."),('7b',N,"The versions of you are beginning to leave their rooms."),('7c',N,"They all want your life."),('7d',N,"You sprint through the hallway as hundreds of footsteps echo behind you."),('7e',N,"Thirty seconds remaining."),('7f',N,"At the end of the corridor, you discover a door without a number."),('7g',N,"You open it.")],
[('8a',N,"Your bedroom."),('8b',N,"Your family is asleep."),('8c',N,"Everything looks exactly as you remember."),('8d',N,"You jump inside and slam the door."),('8e',N,"The nightmare is finally over."),('8f',N,"Or so you think.")],
[('9a',N,"The following morning, your wife asks you a strange question."),('9b','af_bella',"Who are you?"),('9c',N,"You look at the family photographs."),('9d',N,"Another man is standing beside her."),('9e',N,"You escaped the hotel."),('9f',N,"But you entered someone else's life."),('9g',N,"And somewhere inside that endless hallway, another version of you is waking up in yours.")]]
LONG={'3c':.9,'7e':.5,'9b':.9,'9d':.7,'9f':.6,'8e':.5}
TM={'s':[],'l':{},'d':{},'v':{}}; t=1.2
for sc in SC:
    TM['s'].append(round(t-1.0,2))
    for key,v,txt in sc:
        s,sr=k.create(txt,voice=v,speed=1.04 if v==N else 1.0,lang='en-us'); sf.write(f'vo10/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; TM['v'][key]=v; t+=d+LONG.get(key,.3)
    t+=.7
TM['total']=round(t+2.6,1); json.dump(TM,open('vo10/timing.json','w'),indent=1); print(TM['s'],TM['total'])
