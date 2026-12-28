"""Schedule: voice-line start times, scene starts, named beats -> story.json / story.js (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
gaps = [.9, .3, .25, .45, .55, .3, .3, .65, .35, .6, .3, .6, .4, .3, .3, .5, .3, .4, .3, .5, .3, .3, .5, .35, .3, .55, .35, .55, .9]
t = 0; V = {}
for n, g in enumerate(gaps, 1):
    i = f'N{n:02d}'; t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
def word(i, w, lead=0):
    s = lines[i]['sub']; return at(i, dur[i] * s.index(w) / len(s) - lead)
SC = [('gate', 0), ('name', at('N04', -.25)), ('bedroom', at('N05', -.3)), ('scream', at('N07', -.2)), ('wind', at('N08', -.35)), ('dark', at('N09', -.2)), ('found', at('N10', -.4)),
      ('burial', at('N12', -.35)), ('caretaker', at('N13', -.25)), ('again', at('N16', -.3)), ('parents', at('N18', -.25)), ('above', at('N19', -.2)), ('offerings', at('N21', -.2)),
      ('haunting', at('N23', -.3)), ('alone', at('N25', -.2)), ('today', at('N26', -.35)), ('ending', at('N28', -.35))]
T = dict(title=.3, toys=word('N01', 'leave toys', .1), legend=at('N02'), company=at('N03'), name=at('N04'),
  fear=word('N05', 'overwhelming', .1), candles=word('N06', 'candles', .2), lights=at('N07'), scream=word('N07', 'screamed', .1), help=word('N07', 'begging', .1),
  gust=word('N08', 'sudden', .15), out=word('N08', 'extinguished', .1), black=word('N09', 'completely', .05),
  found=at('N10'), dead=word('N10', 'Nachito was', .1), fright=word('N11', 'fear', .1),
  belen=word('N12', 'Panteón', .15), morning=at('N13'), discover=word('N13', 'discovered', .1), outside=at('N14'), nobody=at('N15'),
  buried=at('N16'), rise=word('N17', 'repeatedly', .1), convinced=at('N18'), darkness=word('N18', 'couldn', .1), decide=at('N19'), above=word('N19', 'above', .2),
  lit=at('N20'), spread=at('N21'), toy=word('N21', 'toys', .1), flowers=word('N21', 'flowers', .1), candy=word('N21', 'candy', .1), peace=word('N22', 'peace', .2),
  years=at('N23'), wander=word('N24', 'wanders', .2), play=word('N24', 'play', .2), alone=at('N25'),
  today=at('N26'), real=word('N26', 'real', .1), proven=word('N27', 'never', .1), giving=word('N27', 'visitors', .1),
  perhaps=at('N28'), left=at('N29'), hush=round(V['N29'] + dur['N29'] + .5, 2), fade=round(end_v + .45, 2), end=round(end_v + .55, 2))
DUR = round(T['end'] + 1.6, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i]['sub'], spk='N') for i in V]
o = dict(dur=DUR, vo=vo, scenes=SC, T=T)
json.dump(o, open(os.path.join(D, 'story.json'), 'w'), indent=1, ensure_ascii=False)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(o) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC); print(T)
