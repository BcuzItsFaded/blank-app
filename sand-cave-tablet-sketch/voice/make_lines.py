import json, os, re
# id|caption phrases separated by "/" (the narration, word for word). SAY only changes how the voice reads it.
T = """a1|Floyd Collins was trapped/about sixty feet underground.
a2|A reporter could crawl/close enough to speak to him.
a3|His brothers could bring him/food and water.
a4|And still, nobody/could get him out.
a5|Then the cave collapsed/between Collins and the people/trying to save him.
b1|It was January thirtieth,/nineteen twenty-five, in Kentucky.
b2|Collins already had a cave/his family could show to tourists,/but it was off the main road/and drew few visitors.
b3|Sand Cave was easier/for travelers to reach.
b4|He went inside to see whether it was/worth opening to the public.
c1|On his way back through a passage/so narrow he had to crawl/on his stomach,
c2|Collins dislodged a rock/that pinned his ankle.
c3|The next day, neighbors found/his coat near the entrance.
c4|A seventeen-year-old named Jewell Estes/squeezed far enough into the cave/to speak to him.
c5|Collins was alive.
c6|Getting a person through/the passage was hard enough.
c7|Getting someone past him/to reach his foot/was another problem.
d1|A Louisville reporter named/William “Skeets” Miller/crawled in to interview him/and ended up helping the rescue.
d2|Rescuers tried pulling Collins/with a harness.
d3|Miller tried using a jack/to lift the rock,/but the setup kept slipping.
d4|On February fourth,/part of the passage gave way.
d5|The route that had let people/reach Collins was now blocked.
e1|The next day, crews started/digging a shaft from above.
e2|They worked in shifts,/using picks and shovels/because they feared heavier equipment/could set off another collapse.
e3|Mud, rock and rain/slowed the digging.
e4|Up on the surface,/crowds came to watch.
e5|Vendors set up near the site,/and newspapers carried updates/far beyond Kentucky.
f1|Some people even claimed/the whole thing was/a publicity stunt.
f2|That rumor spread while the rescue/was still underway.
f3|Miller had already spoken/to Collins underground.
f4|And while people argued above ground,/the crews digging toward him/still had solid rock between them/and the man they came to save.
g1|On February sixteenth,/the crew finally broke through.
g2|They’d dug fifty-five feet down,/then tunneled sideways.
g3|They found Collins dead,/his leg still pinned.
g4|The exact date of his death/is uncertain.
g5|The following year, Miller won/the Pulitzer Prize for his/reporting on the case.
g6|His work preserved an account/of Collins from inside the cave,/while there was still someone/there to answer.
g7|Follow WAIT RG… WHAT?! FACTS/for more true stories/that sound impossible."""
SAY = [("WAIT RG… WHAT?! FACTS", "Wait, R G, What? Facts,"), ("“", ""), ("”", ""), ("’", "'")]
def say(s):
    for a, b in SAY: s = s.replace(a, b)
    return s
count = lambda s: len([w for w in re.split(r'[ -]', say(s)) if re.search('[A-Za-z]', w)])   # spoken words in a caption phrase
L = []
for l in T.split('\n'):
    i, x = l.split('|'); s = x.replace('/', ' ')
    for a, b in SAY: s = s.replace(a, b)
    L.append(dict(id=i, text=s, cut=x.split('/'), n=[count(p) for p in x.split('/')], caption=x.replace('/', ' '), voice=os.environ.get('V', 'am_michael'), speed=float(os.environ.get('SP', '1.02'))))
json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines.json'), 'w'), indent=1, ensure_ascii=False)
