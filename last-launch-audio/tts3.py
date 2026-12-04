import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, C, M, T = ('bm_george', 1.05), ('am_michael', 1.0), ('am_adam', .85), ('bm_lewis', .88)
SC = [
 [('1a',N,"Earth has fallen. Cities are burning, governments have collapsed, and billions have become infected."),
  ('1b',N,"Deep beneath the Nevada desert, humanity's last surviving scientists have spent months preparing an escape into space."),
  ('1c',N,"But tonight, the infected have breached their sanctuary.")],
 [('2a',N,"Emergency sirens echo throughout the underground bunker."),
  ('2b',N,"Scientists abandon their research as soldiers desperately defend the corridors."),
  ('2c',N,"The evacuation shuttle is their only remaining hope. They have six minutes before the launch window closes.")],
 [('3a',N,"Commander Carter leads three scientists toward the launch platform."),
  ('3b',N,"Behind them, the infected tear through the security doors."),
  ('3c',N,"Astronaut Miller falls behind during the chaos. He eventually catches up, clutching his left arm beneath his spacesuit."),
  ('3d',N,"Nobody notices.")],
 [('4a',N,"The survivors enter the spacecraft and seal the hatch seconds before the infected reach them."),
  ('4b',N,"The engines ignite."),
  ('4c',N,"As the shuttle climbs through the atmosphere, the crew watches the burning planet disappear beneath the clouds."),
  ('4d',N,"For the first time in months, they feel safe.")],
 [('5a',N,"Their destination is Genesis Station, an orbital colony housing two hundred and fourteen uninfected survivors."),
  ('5b',N,"It contains medical facilities, food supplies, and everything necessary to preserve humanity."),
  ('5c',N,"All they need to do is survive the next forty minutes.")],
 [('6a',N,"Doctor Elena notices Miller trembling uncontrollably. Sweat covers his forehead."),
  ('6b',N,"When she removes his glove and pulls back his sleeve, she discovers a horrifying bite wound."),
  ('6m',M,"I just didn't want to die down there.")],
 [('7a',N,"Before Elena can administer a sedative, Miller stops breathing."),
  ('7b',N,"The crew watches in silence."),
  ('7c',N,"Then his fingers begin twitching. His eyes reopen."),
  ('7d',N,"And his teeth sink into Elena's shoulder.")],
 [('8a',N,"Panic erupts inside the spacecraft."),
  ('8b',N,"Carter shuts down the artificial gravity system, hoping to slow the infected."),
  ('8c',N,"Instead, the creatures begin floating through the cabin, grabbing seats and equipment to propel themselves toward the remaining survivors."),
  ('8d',N,"There is nowhere to run.")],
 [('9a',N,"Carter reaches the cockpit and attempts to cancel the docking procedure."),
  ('9b',N,"But during the struggle, the navigation controls are damaged. The spacecraft continues approaching Genesis Station on autopilot."),
  ('9c',N,"Carter desperately activates the radio."),
  ('9m',C,"Genesis, do not let us dock! We're infected!"),
  ('9d',N,"Only static answers.")],
 [('10a',N,"Inside Genesis Station, families gather near the observation windows."),
  ('10b',N,"Children cheer as the spacecraft approaches."),
  ('10c',N,"They believe the arriving scientists will help rebuild civilization."),
  ('10d',N,"The station's automated docking system activates.")],
 [('11a',N,"A station technician finally receives Carter's damaged transmission."),
  ('11m',T,"Do not... open... the hatch..."),
  ('11b',N,"He rushes toward the docking chamber."),
  ('11c',N,"But the indicator has already turned green."),
  ('11d',N,"Docking complete.")],
 [('12a',N,"The hatch slowly opens."),
  ('12b',N,"A bloodstained astronaut floats motionless inside the dark spacecraft."),
  ('12c',N,"A medical officer approaches him."),
  ('12d',N,"Suddenly, the astronaut opens his eyes."),
  ('12e',N,"Humanity had escaped Earth. But it had brought the apocalypse with it.")],
]
GAP, PAD0, PAD1 = .4, .6, .6
meta, TM = {}, {'s': [], 'l': {}, 'd': {}}
t = 0.0
for si, lines in enumerate(SC, 1):
    TM['s'].append(round(t, 2)); t += PAD0
    for key, (voice, sp), text in lines:
        s, sr = k.create(text, voice=voice, speed=sp, lang='en-gb' if voice.startswith('b') else 'en-us')
        sf.write(f'vo3/{key}.wav', s, sr); d = len(s) / sr
        meta[key] = {'text': text, 'voice': voice, 'dur': round(d, 2)}
        TM['l'][key] = round(t, 2); TM['d'][key] = round(d, 2); t += d + GAP
        print(key, round(d, 2), flush=True)
    t += PAD1 - GAP
    if si == 11: t += 1.0   # suspense before reveal
TM['total'] = round(t + 2.5, 2)   # outro hold
json.dump(meta, open('vo3/meta.json', 'w'), indent=1); json.dump(TM, open('vo3/timing.json', 'w'), indent=1)
print('done', TM['s'], TM['total'])
