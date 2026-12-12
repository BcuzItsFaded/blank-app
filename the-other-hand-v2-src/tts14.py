import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
SC=[[('1a',"Dalia's shadow waved at her father before she did."),
('1b',"She was crossing the street when she saw him outside the bakery. The first time in two years."),
('1c',"They'd argued over the last thing her mother said, and neither had called since."),
('1d',"Dalia kept walking."),
('1e',"Her shadow stopped. It lifted one hand, and waved."),
('1f',"Her father looked up. Dalia hurried away before he could see her face.")],
[('2a',"That night, she caught her shadow reaching for her phone."),
('2b',"She had a message from him. I found your mother's recipe book. Want it?"),
('2c',"She put the phone facedown."),
('2d',"The next morning, her shadow picked it up."),
('2e',"Dalia snatched it back.")],
[('3a',"For three days, the shadow kept moving a moment before she did."),
('3b',"It opened the curtains. It pulled a chair to the window."),
('3c',"It even held the door when Dalia tried to leave.")],
[('4a',"On the fourth day, her father was waiting outside her apartment. He held the old recipe book against his chest."),
('4b',"Dalia froze in the doorway."),
('4c',"Her shadow stepped forward without her. It reached out its hand."),
('4d',"Her father looked down at the floor. His own shadow reached back.")],
[('5a',"Dalia remembered the argument. Her mother hadn't chosen sides."),
('5b',"She'd asked them to keep showing up for each other."),
('5c',"Dalia stepped beside her shadow, and took the book."),
('5d',"Come in, she said."),
('5e',"Her father smiled, but neither of them knew what to say next.")],
[('6a',"Behind them, on the sunlit wall, two shadows stood close together."),
('6b',"For once, neither moved first.")]]
TM={'s':[],'l':{},'d':{}}; t=2.6
for sc in SC:
    TM['s'].append(round(t-1.0,2))
    for key,txt in sc:
        s,sr=k.create(txt,voice='af_nicole',speed=.95,lang='en-us')
        sf.write(f'vo14/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(.7 if key in('1d','2c','4b','5d','6a') else .3)
    t+=.4
TM['total']=round(t+3.5,1); json.dump(TM,open('vo14/timing.json','w'),indent=1); print(TM['s'],TM['total'])
