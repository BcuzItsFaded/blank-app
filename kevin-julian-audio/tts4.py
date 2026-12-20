import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, K, J, Z = ('af_heart', 1.0), ('am_puck', 1.05), ('am_liam', 1.0), ('bm_lewis', .8)
SC = [
 [('1a',N,"This is the story of Kevin and Julian, two brothers who loved big adventures."),
  ('1a2',N,"Kevin was the big brother, with shiny braces and a very big heart. Julian was his little brother. He was only two years old, and he never went anywhere without his teddy bear."),
  ('1b',N,"But one morning, the brothers woke up somewhere very, very strange."),
  ('1c',K,"Julian, stay close to big brother. Where are we?"),
  ('1d',J,"Uh-oh, Kevin! Zombie... Jail!")],
 [('2a',N,"The cell was dark and drippy, and a sleepy zombie guard was snoring right outside."),
  ('2b',Z,"Zzzz... snaaacks... zzzz..."),
  ('2c',K,"We have to escape before dinner. Hold my hand, buddy."),
  ('2d',J,"Shhh! Tip-toe, tip-toe."),
  ('2e',N,"Luckily, the cell door wasn't even locked!"),
  ('2f',N,"Kevin held Julian's tiny hand, and off they went, one careful step at a time.")],
 [('3a',N,"The boys tiptoed down a long hallway, full of silly zombies."),
  ('3b',N,"One was doing the zombie shuffle. Another was hugging a teddy bear."),
  ('3c',K,"Don't look at them, Julian. Just keep walking!"),
  ('3d',N,"But Julian spotted a very big, very squeaky rubber duck, and he could not resist.")],
 [('4a',K,"Julian, no!"),
  ('4b',N,"SQUEEEEAK! Every zombie in the jail woke up."),
  ('4c',Z,"Whaaat? Is it snack time?"),
  ('4d',J,"Run, Kevin, run!"),
  ('4e',N,"So Kevin scooped up his little brother, and ran as fast as he could.")],
 [('5a',N,"The zombies chased them, but they were so wobbly and slow."),
  ('5b',N,"One slipped on a banana peel, and the rest tumbled down like dominoes."),
  ('5c',K,"Ha! They're not so scary!"),
  ('5d',J,"Bye-bye, zombies!")],
 [('6a',N,"At the end of the hall stood a giant door with two buttons. One red. One green."),
  ('6b',K,"Which one, Julian?"),
  ('6c',J,"Green!"),
  ('6d',N,"Julian pointed, Kevin pressed it, and the enormous door creaked open."),
  ('6e',K,"Freedom!")],
 [('7a',N,"They dashed outside, straight to their parents, and a crowd of cheering helpers."),
  ('7b',K,"We did it!"),
  ('7c',J,"Ice cream!"),
  ('7d',N,"Mom and Dad gave them the biggest hugs ever.")],
 [('8a',N,"Later that day, the two brothers shared ice cream cones. Well, Julian wore most of his."),
  ('8b',N,"But look! Something was popping up behind the counter."),
  ('8c',Z,"Sprinkles?"),
  ('8d',J,"Yes, please!"),
  ('8e',N,"The end!")],
]
GAP, PAD0, PAD1 = .3, .5, .5
meta, TM = {}, {'s': [], 'l': {}, 'd': {}}
t = 0.0
for si, lines in enumerate(SC, 1):
    TM['s'].append(round(t, 2)); t += PAD0
    for key, (voice, sp), text in lines:
        s, sr = k.create(text, voice=voice, speed=sp, lang='en-gb' if voice.startswith('b') else 'en-us')
        if voice == 'am_liam': sr = int(sr * 1.32)
        sf.write(f'vo4/{key}.wav', s, sr); d = len(s) / sr
        meta[key] = {'text': text, 'voice': voice, 'dur': round(d, 2)}
        TM['l'][key] = round(t, 2); TM['d'][key] = round(d, 2); t += d + GAP
        print(key, round(d, 2), flush=True)
    t += PAD1 - GAP
TM['total'] = round(t + 3.2, 2)
json.dump(meta, open('vo4/meta.json', 'w'), indent=1); json.dump(TM, open('vo4/timing.json', 'w'), indent=1)
print('done', TM['s'], TM['total'])
