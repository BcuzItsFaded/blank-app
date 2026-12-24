"""Schedule: voice-line start times, scene starts, named beats -> story.json / story.js (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
gaps = [1.2, .6, .8, 1.0, .7, .7, 1.0, .8, 1.0, 1.0]
t = 0; V = {}
for n, g in enumerate(gaps, 1):
    i = f'N{n:02d}'; t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
def word(i, w, lead=0):      # moment a word is spoken, estimated from its position in the line
    s = lines[i]['sub']; return at(i, dur[i] * s.index(w) / len(s) - lead)
SC = [('river', 0), ('elder', word('N01', 'elders', .2)), ('pool', at('N02', -.3)), ('name', at('N03', -.4)), ('ink', at('N04', -.4)),
      ('emerge', word('N04', 'is said', .2)), ('face', at('N05', -.35)), ('cattle', at('N06', -.3)), ('canoe', word('N06', 'overturning', .15)), ('swim', word('N06', 'and dragging', .15)),
      ('origins', at('N07', -.4)), ('remedios', word('N07', 'became', .2)), ('porch', at('N08', -.4)), ('net', word('N08', 'was to trap', .2)),
      ('today', at('N09', -.4)), ('creek', at('N10', -.4)), ('last', round(end_v + .5, 2))]
T = dict(
  title=.9, elders=word('N01', 'elders'), kids=word('N01', 'children'), linger=at('N02', .1), splash=word('N02', 'splash', .1),
  waters=at('N03', .1), name=word('N03', 'El Güije', .1), legend=word('N03', 'oldest', .1),
  small=word('N04', 'small', .1), child=word('N04', 'no taller', .1), east=word('N04', 'eastern', .1), chichi=word('N04', 'Chichiricú', .1),
  rivers=word('N04', 'rivers', .1), swamps=word('N04', 'swamps', .1), lagoons=word('N04', 'hidden', .1), sun=word('N04', 'whenever', .1),
  eyes=word('N05', 'glowing', .1), hair=word('N05', 'tangled', .1), web=word('N05', 'webbed', .1), rarely=word('N05', 'he rarely', .1),
  trick=word('N06', 'relentless', .1), cattle=word('N06', 'luring', .1), canoe=word('N06', 'overturning', .0), swim=word('N06', 'dragging', .0),
  taino=word('N07', 'Taíno', .1), africa=word('N07', 'African', .1), spain=word('N07', 'Spanish', .1), remedios=word('N07', 'Remedios', .3), claimed=word('N07', 'villagers', .1), haunted=word('N07', 'he haunted', .1),
  tales=at('N08', .1), curse=word('N08', 'break', .1), power=word('N08', 'capture', .1), trap=word('N08', 'trap', .0), net=word('N08', 'fishing', .0), dawn=word('N08', 'before dawn', .1), sunup=word('N08', 'rising', .2), weak=word('N08', 'powerless', .3),
  today=at('N09', .1), believe=word('N09', 'believe', .2), creek=at('N10', .1), mist=word('N10', 'mist', .1), still=word('N10', 'suddenly', .1), step=word('N10', 'stepping', .1),
  last=round(end_v + .5, 2), ripple=round(end_v + 1.6, 2), hush=round(end_v + 4.9, 2), fade=round(end_v + 3.0, 2), end=round(end_v + 5.4, 2))
DUR = round(T['end'] + 1.0, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i]['sub'], spk='N') for i in V]
o = dict(dur=DUR, vo=vo, scenes=SC, T=T)
json.dump(o, open(os.path.join(D, 'story.json'), 'w'), indent=1, ensure_ascii=False)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(o) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC); print(T)
