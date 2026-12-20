"""Schedule: voice-line start times, scene starts, named beats -> story.json (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
seq = [('N01',.8),('N02',.5),('N03',1.1),('N04',.3),('G01',.4),('N05',.5),('N06',1.4),('N07',.5),('M01',.6),('N08',.5),
       ('N09',1.1),('N10',.3),('N11',.4),('N12',1.9),('G02',.2),('N13',.9),('N14',2.1),('F01',.2),('N15',1.0),('N16',.8),
       ('N17',1.5),('N18',.2),('N19',.3),('N20',1.9),('N21',.3),('N22',.8),('N23',.5),('L01',1.3)]
t = 0; V = {}
for i, g in seq:
    t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
SC = [('warning', 0), ('arrival', at('N03', -.6)), ('animal', at('N06', -.9)), ('morph', at('N09', -.3)), ('secret', at('N12', -.4)),
      ('inside', at('N15', -.2)), ('escape', at('N17', -.5)), ('twist', at('N20', -.4))]
T = dict(
  far_twist=at('N01', 5.2), eyes1=at('N01', 6.6), push=at('N02', 0), shadow_dog=at('N02', 3.2),
  lock1=at('N04', 1.2), lock2=at('N04', 2.0), lock3=at('N04', 2.9), whisper=at('G01', 0), laugh=at('N05', 0), stare=at('N05', 1.7),
  scratch=at('N06', 1.7), dogwin=at('N06', 5.2), yelloweyes=at('N06', 6.4), mouth=at('N07', 1.5), mvoice=at('M01', 0),
  legs=at('N09', 1.4), spine=at('N09', 3.8), rise=at('N09', 5.6), stand=at('N10', 0), smile=at('N11', .45),
  rush=at('N12', 0), pull=at('N12', 1.8), nahual=at('G02', 0), knock1=at('N13', 1.9), knock2=at('N13', 2.5), knock3=at('N13', 3.1), father=at('F01', 0),
  silence=at('N15', 0), crawl=at('N15', 2.4), drop=at('N16', 1.55), dark=at('N16', 1.9), scream=at('N16', 3.5), lights=at('N16', 5.4),
  run=at('N17', 0), emerge=at('N17', 3.3), glow=at('N18', .1), twist=at('N18', 2.7), circle=at('N19', 0),
  morning=at('N20', 0), still=at('N21', 0), night=at('N22', 0), name=at('N23', 0), jump=round(V['L01'] - .15, 2), black=round(V['L01'] + 1.55, 2))
DUR = round(T['black'] + 1.2, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i].get('sub', lines[i]['text']), spk=('N' if i[0] == 'N' else i[0])) for i, _ in seq]
json.dump(dict(dur=DUR, vo=vo, scenes=SC, T=T), open(os.path.join(D, 'story.json'), 'w'), indent=1)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(dict(dur=DUR, vo=vo, scenes=SC, T=T)) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC)
