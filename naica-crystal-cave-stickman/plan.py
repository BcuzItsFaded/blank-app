"""Schedule: voice-line start times, scene starts, named beats -> story.json / story.js (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
seq = [('N01',.8),('N02',.7),('N03',.8),('N04',.5),('N05',1.7),('N06',.5),('N07',.6),('N08',1.7),('N09',.5),('N10',.6),('N11',.5),('N12',1.7),('N13',.5),('N14',.6)]
t = 0; V = {}
for i, g in seq:
    t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
SC = [('desert', 0), ('shaft', at('N01', 4.6)), ('reveal', at('N02', -.4)), ('archive', at('N05', -.5)), ('growth', at('N07', -.3)),
      ('heat', at('N08', -.3)), ('lungs', at('N10', -.3)), ('collapse', at('N11', -.3)), ('sealed', at('N12', -.3)), ('flood', at('N13', -.2)), ('final', at('N14', -.3))]
T = dict(
  chyron=at('N01', .2), cut=at('N01', 4.6), depth=at('N01', 5.0), reveal=at('N02', 0), title=at('N03', 0), warn=at('N04', .2),
  year=at('N05', .5), juan=at('N05', 3.0), pedro=at('N05', 4.4), charge=at('N05', 6.4), blast=at('N06', .5), hole=at('N06', 1.7), lamps=at('N06', 4.0), wide=at('N06', 6.4),
  water=at('N07', .6), count0=at('N07', .3), count1=at('N07', 5.6), feet=at('N07', 7.4), tons=at('N07', 9.4),
  enter=at('N08', .2), therm=at('N09', .9), humid=at('N09', 4.8),
  sweat=at('N10', 0), xray=at('N10', 3.2), chest=at('N10', 8.4),
  timer=at('N11', 0), sway=at('N11', 1.6), fall=at('N11', 3.4),
  door=at('N12', 1.0), lightsout=at('N12', 3.0),
  pumps=at('N13', 0), stop=at('N13', 3.0), rise=at('N13', 4.6),
  fin=at('N14', 0), swing=at('N14', 3.4), lampoff=at('N14', 5.4), fade=at('N14', 6.2), end=at('N14', 7.4))
DUR = round(T['end'] + 1.6, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i].get('sub', lines[i]['text']), spk='N') for i, _ in seq]
json.dump(dict(dur=DUR, vo=vo, scenes=SC, T=T), open(os.path.join(D, 'story.json'), 'w'), indent=1)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(dict(dur=DUR, vo=vo, scenes=SC, T=T)) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC)
