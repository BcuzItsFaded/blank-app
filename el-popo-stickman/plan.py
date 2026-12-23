"""Schedule: voice-line start times, scene starts, named beats -> story.json / story.js (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
gaps = [.6, .3, .35, .8, .3, .5, .2, .8, .4, .4, .7, .4]
t = 0; V = {}
for n, g in enumerate(gaps, 1):
    i = f'N{n:02d}'; t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
def word(i, w, lead=0):      # moment a word is spoken, estimated from its position in the line
    s = lines[i]['sub']; return at(i, dur[i] * s.index(w) / len(s) - lead)
SC = [('aerial', 0), ('station', at('N02', -.2)), ('legend', at('N04', -.5)), ('feeds', at('N06', -.3)),
      ('storm', at('N08', -.5)), ('town', at('N08', 3.0)), ('theory', at('N09', -.2)), ('skeptic', at('N10', -.2)),
      ('debate', at('N11', -.4)), ('final', at('N12', -.2))]
T = dict(
  streak=at('N01', 1.6), title=at('N01', .2), popo=word('N01', 'Popocatépetl', .2), elpopo=word('N01', 'El Popo', .2),
  geo=at('N02', 0), strange=word('N03', 'captured', .2), objects=word('N03', 'glowing'),
  aztec=at('N04', 0), warrior=word('N04', 'living', .3), sleeping=word('N04', 'sleeping'), fused=at('N05', 0),
  million=word('N06', 'twenty-five'), blink=word('N06', 'never'),
  orbs=word('N07', 'luminous'), cigar=word('N07', 'cigar'), hover=word('N07', 'hovering'), dive=word('N07', 'diving'), shoot=word('N07', 'shooting'),
  bolt1=at('N08', -.2), atlixco=word('N08', 'Atlixco', .3),
  maussan=word('N09', 'Enthusiasts'), base=word('N09', 'underground', .2), portal=word('N09', 'magnetic', .2),
  sat=word('N10', 'satellites', .2), plane=word('N10', 'high-altitude', .2), lightn=word('N10', 'volcanic lightning', .2), bug=word('N10', 'insects', .2), ember=word('N10', 'or even', .1),
  upload=at('N11', .3), flash=word('N11', 'brilliant'), debate=word('N11', 'debate'),
  opt=word('N12', 'optical', .2), atm=word('N12', 'atmospheric', .2), beyond=word('N12', 'something', .1), secrets=word('N12', 'El Popo'),
  fade=round(end_v + .2, 2), end=round(end_v + 1.8, 2))
DUR = round(T['end'] + .8, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i]['sub'], spk='N') for i in V]
o = dict(dur=DUR, vo=vo, scenes=SC, T=T)
json.dump(o, open(os.path.join(D, 'story.json'), 'w'), indent=1)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(o) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC); print(T)
