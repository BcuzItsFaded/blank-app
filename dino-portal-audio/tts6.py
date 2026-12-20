import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
K, J, C = ('am_puck', 1.05), ('am_liam', 1.0), ('am_michael', .9)
SC = [
 [('1a',K,"Julian, wait! Don't knock over the—"),
  ('1b',J,"Ooooh! Sparkles!"),
  ('1c',K,"Julian, NO! Stay back!"),
  ('1d',K,"Mom is gonna be SO mad!")],
 [('2a',K,"Okay, braces are still intact. Good. Wait... where's the backyard?"),
  ('2b',J,"Buggy! Go, go, go!"),
  ('2c',K,"Put that down! That bug is bigger than my shoe!"),
  ('2d',K,"Freeze, Julian. Don't move a muscle."),
  ('2e',J,"PUPPY!"),
  ('2f',K,"Not a puppy! RUN!")],
 [('3a',J,"Faster! Wee!"),
  ('3b',K,"Why are you so heavy?!"),
  ('3c',K,"Uh... hi? Do you guys have Wi-Fi?"),
  ('3d',C,"Shiny teeth! Magic!"),
  ('3e',K,"Wait... you think my braces are magic?")],
 [('4a',J,"Mine! Hungry!"),
  ('4b',K,"Dude, I can't bite into bone with braces! We need soft food... and a way home."),
  ('4c',K,"Look, we need shelter before dark. And we gotta find a way to reopen that portal."),
  ('4d',J,"Ball!"),
  ('4e',K,"Julian, no, those aren't balls!")],
 [('5a',K,"Okay, survival rule number one: never let the two-year-old wander off!")],
]
GAP, PAD0, PAD1 = .3, 6.0, 8.0
meta, TM = {}, {'s': [], 'l': {}, 'd': {}}
t = 0.0
for si, lines in enumerate(SC, 1):
    TM['s'].append(round(t, 2)); t += PAD0
    for key, (voice, sp), text in lines:
        sr_adj = 1.32 if voice == 'am_liam' else (.86 if voice == 'am_michael' else 1.0)
        s, sr = k.create(text, voice=voice, speed=sp, lang='en-us')
        if sr_adj != 1.0: sr = int(sr * sr_adj)
        sf.write(f'vo6/{key}.wav', s, sr); d = len(s) / sr
        meta[key] = {'text': text, 'voice': voice, 'dur': round(d, 2)}
        TM['l'][key] = round(t, 2); TM['d'][key] = round(d, 2); t += d + GAP
        print(key, round(d, 2), flush=True)
    t += PAD1 - GAP
TM['total'] = round(t + 4.0, 2)
json.dump(meta, open('vo6/meta.json', 'w'), indent=1); json.dump(TM, open('vo6/timing.json', 'w'), indent=1)
print('done', TM['s'], TM['total'])
