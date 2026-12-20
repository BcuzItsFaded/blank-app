import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
SC=[[('1a',"The new Hunger Games movie, Sunrise on the Reaping, completely reframes Woody Harrelson's Haymitch."),
('1b',"And that surprise epilogue has everyone talking."),
('1c',"Spoiler warning: here's the entire movie and ending, explained in under three minutes.")],
[('2a',"The story is set twenty-four years before Katniss, on the morning of the fiftieth Hunger Games: the Second Quarter Quell."),
('2b',"Because it's a Quarter Quell, President Snow, played by Ralph Fiennes, doubles the tributes. Forty-eight kids instead of twenty-four."),
('2c',"It's also sixteen-year-old Haymitch Abernathy's birthday. Technically, his name isn't even called first."),
('2d',"When the second boy picked from District Twelve tries to run and gets shot, Haymitch steps in, and as punishment, he's thrown in as the replacement."),
('2e',"Meanwhile, a young Plutarch Heavensbee, played by Jesse Plemons, resets the cameras, so the rest of Panem thinks Haymitch's reaping went off without a hitch.")],
[('3a',"Once he's in the Capitol, Haymitch teams up with District Twelve's Maysilee Donner, plus familiar faces like Beetee and Wiress, to do something unthinkable:"),
('3b',"sabotage the arena from the inside."),
('3c',"The Gamemakers throw everything at them. Mutt birds. Poison plants. Even an erupting volcano."),
('3d',"Haymitch fights to keep his promise to his girlfriend, Lenore Dove: that he'll help stop another dawn from breaking on a Reaping.")],
[('4a',"Here's the devastating twist. Haymitch survives and wins, but the Capitol controls the edit."),
('4b',"Instead of letting Panem see his rebellion, they spin the footage to make it look like his negligence got his friends killed, and that he only won through selfish, savage cunning."),
('4c',"Snow makes Haymitch the Capitol's poster child, and destroys the people he loves back home."),
('4d',"Which is why the Haymitch we meet in the original movies is so broken.")],
[('5a',"And then comes the flash-forward, after the war."),
('5b',"Woody Harrelson, Jennifer Lawrence, and Josh Hutcherson all return as older Haymitch, Katniss, and Peeta, standing together in a world with no more Reaping."),
('5c',"It proves Haymitch's quiet rebellion, twenty-four years earlier, wasn't for nothing. He kept his promise, and helped light the spark that finally ended the Games."),
('5d',"Save this if you're rewatching the whole series, and tell me what you thought of that ending!")]]
TM={'s':[],'l':{},'d':{}}; t=1.2
for sc in SC:
    TM['s'].append(round(t-1.0,2))
    for key,txt in sc:
        s,sr=k.create(txt,voice='am_michael',speed=1.22,lang='en-us')
        sf.write(f'vo13/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(.5 if key in('1c','3a','4a','4d') else .2)
    t+=.3
TM['total']=round(t+1.5,1); json.dump(TM,open('vo13/timing.json','w'),indent=1); print(TM['s'],TM['total'])
