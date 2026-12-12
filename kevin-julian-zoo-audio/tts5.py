import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, K, J, Z = ('af_heart', 1.0), ('am_puck', 1.05), ('am_liam', 1.0), ('bm_lewis', .8)
SC = [
 [('1a',N,"At the zoo, nine-year-old Kevin and his little brother Julian were watching the monkeys."),
  ('1b',N,"Then, the sirens went off! The zookeeper turned into a green-faced zombie. Even the monkeys turned into zombies!"),
  ('1d',K,"Julian! We gotta get out of here!"),
  ('1e',J,"No! Monkey!"),
  ('1f',N,"A zombie monkey stole Julian's snack."),
  ('1g',J,"HEY! MINE!")],
 [('2a',N,"Kevin grabbed Julian's hand and raced through the zoo, while a herd of zombie penguins waddled after them."),
  ('2b',N,"Kevin spotted an abandoned zoo wagon."),
  ('2c',K,"Hold on!"),
  ('2d',J,"Faster! Faster!"),
  ('2e',N,"The wagon sped downhill, and popcorn flew everywhere!")],
 [('3a',N,"But a gigantic zombie gorilla blocked their path."),
  ('3b',K,"Uh... nice gorilla?"),
  ('3c',N,"Julian threw a banana. The gorilla caught it, ate it, and started to dance!"),
  ('3d',K,"Well... that worked!"),
  ('3e',J,"Bye-bye, monkey!")],
 [('4a',N,"Zombie zookeepers surrounded them! But a friendly giraffe lowered its head beside a platform."),
  ('4b',J,"WHEEEEE!"),
  ('4c',K,"This is NOT a normal zoo visit!")],
 [('5a',N,"The giraffe dropped them beside a pond. Suddenly, three zombie hippos rose from the water!"),
  ('5b',N,"They hopped into a paddleboat, but Julian grabbed the wheel."),
  ('5c',K,"The other way, Julian!"),
  ('5d',J,"My turn!")],
 [('6a',N,"In the souvenir shop, Kevin found a remote-controlled toy truck, and loaded it with bananas and squeaky ducks."),
  ('6b',N,"The noisy truck attracted the zombies. But Julian grabbed the remote!"),
  ('6c',J,"Vroom, vroom!"),
  ('6d',N,"The truck crashed into the popcorn machine. POOF! Popcorn rained down on the confused zombies.")],
 [('7a',N,"Kevin spotted an electric safari jeep, and a friendly guard waved them aboard."),
  ('7b',N,"Zombie ostriches chased them, until one crashed into a cotton candy stand, and came out with gigantic pink hair!"),
  ('7c',J,"Funny chicken!"),
  ('7d',N,"The jeep raced through the closing gates.")],
 [('8a',N,"Safely back with their parents, Kevin smiled proudly."),
  ('8b',K,"No more zoos for a while."),
  ('8c',N,"Suddenly, Julian's backpack started to shake. A tiny zombie monkey popped out, holding a banana!"),
  ('8e',K,"JULIAN!"),
  ('8f',J,"My baby!"),
  ('8g',N,"The monkey burped... and everyone screamed! The end!")],
]
GAP, PAD0, PAD1 = .3, .5, .5
meta, TM = {}, {'s': [], 'l': {}, 'd': {}}
t = 0.0
for si, lines in enumerate(SC, 1):
    TM['s'].append(round(t, 2)); t += PAD0
    for key, (voice, sp), text in lines:
        s, sr = k.create(text, voice=voice, speed=sp, lang='en-gb' if voice.startswith('b') else 'en-us')
        if voice == 'am_liam': sr = int(sr * 1.32)
        sf.write(f'vo5/{key}.wav', s, sr); d = len(s) / sr
        meta[key] = {'text': text, 'voice': voice, 'dur': round(d, 2)}
        TM['l'][key] = round(t, 2); TM['d'][key] = round(d, 2); t += d + GAP
        print(key, round(d, 2), flush=True)
    t += PAD1 - GAP
TM['total'] = round(t + 3.2, 2)
json.dump(meta, open('vo5/meta.json', 'w'), indent=1); json.dump(TM, open('vo5/timing.json', 'w'), indent=1)
print('done', TM['s'], TM['total'])
