import json, os, re
# id|caption phrases separated by "/" (the narration, word for word). SAY only changes how the voice reads it.
T = """a1|Did you know there’s a town/in Pennsylvania where a fire/has been burning beneath the ground/for more than 60 years?
a2|Roads cracked open, dangerous gases/escaped from underground, and/hundreds of families were forced/to abandon their homes.
a3|But the strangest part is how/this disaster may have started.
a4|With burning garbage.
b1|Before 1962, Centralia was/a small coal-mining community/with approximately 1,100 residents.
b2|Families lived ordinary lives,/children attended school,/and local businesses operated/throughout the town.
b3|However, beneath their homes was/a network of abandoned coal mines.
b4|Those mines would eventually become/the source of a disaster that/would destroy their community.
c1|In May 1962, a fire was discovered/at a local garbage dump located/inside an abandoned mining pit.
c2|The most widely accepted explanation/is that workers deliberately burned/garbage to clean up the area/before Memorial Day.
c3|Unfortunately, the fire spread/into underground coal deposits.
c4|Firefighters attempted to extinguish it,/but the burning coal continued/spreading beneath the surface.
c5|The exact circumstances that started/the original fire remain disputed.
d1|Unlike an ordinary house fire,/an underground coal fire has access/to enormous quantities of natural fuel.
d2|Cracks in the surrounding rock/allow oxygen to reach the burning coal,/keeping the fire alive.
d3|Authorities attempted several methods/to contain it, spending/millions of dollars.
d4|But the fire continued spreading.
d5|And eventually, the ground above/became increasingly dangerous.
e1|Dangerous gases, including/carbon monoxide, threatened residents.
e2|The ground became unstable,/and sections of roads/suffered severe damage.
e3|In 1983, a government study estimated/that extinguishing the fire could cost/approximately 663 million dollars.
e4|Instead of attempting such/an expensive operation,/the government decided/to help residents relocate.
f1|In 1984, Congress approved/42 million dollars to help relocate/affected residents and businesses.
f2|Over the following years, hundreds/of properties were acquired,/families moved away, and abandoned/buildings were demolished.
f3|By 2003, Centralia had even/lost its ZIP code.
f4|What was once a functioning/American community had become/an almost deserted town.
g1|Centralia’s underground fire remains/one of America’s most extraordinary/environmental disasters.
g2|Scientists understand why/the coal continues burning,/but nobody can predict exactly/when the fire will finally stop.
g3|What may have started as/an ordinary garbage cleanup/turned into a disaster that/displaced an entire community.
g4|Imagine losing your hometown/because of a fire/you couldn’t even see.
g5|This isn’t an urban legend/or a fictional horror movie.
g6|It’s a real place/with a terrifying history.
g7|Follow WAIT RG… WHAT?! FACTS/for more true stories/that sound impossible."""
SAY = [("1,100", "eleven hundred"), ("1962", "nineteen sixty-two"), ("In 1983", "In nineteen eighty-three"), ("In 1984", "In nineteen eighty-four"), ("By 2003", "By two thousand three"), ("663", "six hundred sixty-three"), ("42 million", "forty-two million"), ("60 years", "sixty years"), ("ZIP", "zip"), ("WAIT RG… WHAT?! FACTS", "Wait, R G, What? Facts,"), ("’", "'")]
def say(s):
    for a, b in SAY: s = s.replace(a, b)
    return s
count = lambda s: len([w for w in re.split(r'[ -]', say(s)) if re.search('[A-Za-z]', w)])   # spoken words in a caption phrase
L = []
for l in T.split('\n'):
    i, x = l.split('|'); s = x.replace('/', ' ')
    for a, b in SAY: s = s.replace(a, b)
    L.append(dict(id=i, text=s, cut=x.split('/'), n=[count(p) for p in x.split('/')], caption=x.replace('/', ' '), voice=os.environ.get('V', 'am_michael'), speed=float(os.environ.get('SP', '1.2'))))
json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines.json'), 'w'), indent=1, ensure_ascii=False)
