"""Schedule: voice-line start times, scene starts, named beats -> story.json / story.js (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
gaps = [.8, .4, .4, .9, .7, .15, 1.0, .35, .8, .25, 1.0, .35]
t = 0; V = {}
for n, g in enumerate(gaps, 1):
    i = f'N{n:02d}'; t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
def word(i, w, lead=0):      # moment a word is spoken, estimated from its position in the line
    s = lines[i]['sub']; return at(i, dur[i] * s.index(w) / len(s) - lead)
SC = [('street', 0), ('court', at('N02', -.3)), ('sketch', at('N04', -.5)), ('mirrors', word('N04', 'witnessed', .3)),
      ('vedado', at('N06', -.2)), ('colon', word('N06', 'and the sweeping', .1)), ('angel', at('N07', -.5)), ('dama', at('N08', -.2)),
      ('caballero', at('N09', -.4)), ('capitolio', at('N10', -.1)), ('final', at('N11', -.5))]
T = dict(
  title=at('N01', .2), palace=word('N01', 'stands', .2), storm=word('N01', 'hurricanes', .2),
  day=at('N02', 0), night=at('N03', -.2), chains=word('N03', 'dragging', .3), shadows=word('N03', 'vanishing', .2), spirits=word('N03', 'restless', .2), plaza=word('N03', 'Plaza', .2),
  late=at('N04', 0), post=word('N04', 'royal', .2), power=word('N04', 'seat', .2),
  intrigue=word('N04', 'intrigue', .3), prison=word('N04', 'imprisonment', .2), betray=word('N04', 'betrayal', .2), famous=at('N05', 0),
  vedado=at('N06', 0), colon=word('N06', 'sweeping'), turn=word('N06', 'statues', .1),
  legend=at('N07', 0), monster=word('N07', 'monster', .3),
  dama=at('N08', .2), search=word('N08', 'forever', .2), wed=word('N08', 'lost love', .4), lost=word('N08', 'murdered', .1),
  cab=word('N09', 'El Caballero', .2), cape=word('N09', 'black cape', .3), death=word('N09', 'until', .1),
  still=word('N10', 'locals', .2), capitol=word('N10', 'gliding', .3), midnight=word('N10', 'after', .1),
  never=at('N11', 0), sea=word('N12', 'sea fog', .2), memory=word('N12', 'bittersweet', .2), share=word('N12', 'where the living', .2),
  fade=round(end_v + .6, 2), end=round(end_v + 2.4, 2))
DUR = round(T['end'] + 1.0, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i]['sub'], spk='N') for i in V]
o = dict(dur=DUR, vo=vo, scenes=SC, T=T)
json.dump(o, open(os.path.join(D, 'story.json'), 'w'), indent=1)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(o) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC); print(T)
