"""Schedule: voice-line start times, scene starts, named beats -> story.json / story.js (read by scene.html and mix.py)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
dur = json.load(open(os.path.join(D, 'voices/dur.json'))); lines = {l['id']: l for l in json.load(open(os.path.join(D, 'lines.json')))}
gaps = [2.0, .45, .4, .7, 1.0, .4, .35, .4, .6, .35, .5, .5, .5, .35, .6, .35, .45, .3, .8, .5, .4, .9, 2.1, .4, .35, 1.9]
t = 0; V = {}
for n, g in enumerate(gaps, 1):
    i = f'N{n:02d}'; t += g; V[i] = round(t, 2); t += dur[i]
end_v = t
at = lambda i, o=0: round(V[i] + o, 2)
def word(i, w, lead=0):
    s = lines[i]['sub']; return at(i, dur[i] * s.index(w) / len(s) - lead)
SC = [('hall', 0), ('porch', at('N02', -.25)), ('lookup', at('N03', -.25)), ('online', at('N05', -.5)), ('car', at('N06', -.25)), ('movie', at('N07', -.2)),
      ('wrong', at('N08', -.25)), ('eyes', at('N11', -.3)), ('drive', at('N13', -.2)), ('forums', at('N15', -.35)), ('homes', at('N16', -.2)), ('permit', at('N17', -.25)),
      ('what', at('N19', -.45)), ('skeptic', at('N20', -.3)), ('bed', at('N22', -.7)), ('window', at('N23', -.3)), ('final', round(V['N25'] + dur['N25'] + .35, 2))]
T = dict(title=.5, knock1=.55, imagine=at('N01'), two=at('N02'), pale=word('N02', 'pale', .1), calm=word('N02', 'strangely', .1), ask=word('N02', 'asking', .1),
  look=word('N03', 'look up', .2), black=at('N04', -.05), blackw=word('N04', 'black', .15),
  early=at('N05'), bethel=word('N05', 'Brian', .15), y98=word('N05', '1998', .2), alleged=word('N05', 'alleged', .1),
  abilene=at('N06', .05), sitting=word('N06', 'sitting', .1), boys=word('N06', 'two young', .2),
  movie=word('N07', 'watch', .1), money=word('N07', 'forgotten', .1), ride=word('N07', 'ride', .3),
  wrong=word('N08', 'terribly', .1), fear=word('N09', 'overwhelming', .1), insist=at('N10', .1), just=word('N10', 'just', .2),
  noticed=at('N11'), pupils=at('N12'), white=word('N12', 'No white', .05), dark=word('N12', 'Just', .05),
  drove=at('N13'), beginning=at('N14'), forums=at('N15'), phone=word('N16', 'telephone', .3), cold=word('N16', 'escape', .1), parents=word('N16', 'wait', .1), homes=word('N16', 'visited', .1),
  shared=word('N17', 'disturbing', .1), permission=word('N18', 'permission', .15),
  demons=word('N19', 'demons', .15), ghosts=word('N19', 'ghosts', .15), aliens=word('N19', 'extra', .1), human=word('N19', 'something', .1),
  skeptics=at('N20'), earlier=word('N20', 'earlier', .1), evidence=word('N21', 'no credible', .1),
  knock3=round(V['N22'] + dur['N22'] + .1, 2), waking=word('N22', 'waking', .1), curtains=word('N23', 'open your', .1), see=word('N23', 'see', .2), whisper=at('N24'), say=at('N25'), yes=word('N25', 'yes', .1),
  hush=round(V['N25'] + dur['N25'] + .3, 2), ask2=at('N26'), handle=round(V['N26'] + dur['N26'] + .35, 2), fade=round(end_v + 1.9, 2), end=round(end_v + 2.5, 2))
DUR = round(T['end'] + .8, 2)
vo = [dict(id=i, t=V[i], dur=dur[i], text=lines[i]['sub'], spk='F' if i == 'N25' else 'N') for i in V]
o = dict(dur=DUR, vo=vo, scenes=SC, T=T)
json.dump(o, open(os.path.join(D, 'story.json'), 'w'), indent=1, ensure_ascii=False)
open(os.path.join(D, 'story.js'), 'w').write('window.STORY=' + json.dumps(o) + ';')
print('duration', DUR, 'voice end', round(end_v, 1)); print(SC); print(T)
