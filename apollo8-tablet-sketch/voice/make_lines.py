import json, os, re
# id|caption phrases separated by "/" (the narration, word for word). SAY only changes how the voice reads it.
T = """a1|On Christmas morning in 1968,/NASA was waiting to hear/whether three astronauts/were on their way home.
a2|Their spacecraft had just fired/its engine behind the Moon,/where Houston couldn’t hear them.
a3|Then astronaut Jim Lovell/came over the radio.
a4|“Please be informed/there is a Santa Claus.”
a5|Houston finally knew/the engine had worked.
b1|Four days earlier, Frank Borman,/Jim Lovell and Bill Anders/had launched aboard Apollo 8.
b2|On Christmas Eve, they became/the first humans to orbit the Moon.
b3|Every time they flew behind it,/the Moon itself blocked/their radio signals.
b4|They could be looking out the window/at terrain no human had/ever seen directly,/while back in Houston,/the people tracking them had to wait/for their voices to return.
c1|During their fourth orbit,/the crew spotted something/they hadn’t expected/to see right then.
c2|A blue Earth was coming into view/above the gray lunar horizon.
c3|Bill Anders caught it in color.
c4|Think about how familiar/a sunrise looks from your window.
c5|From theirs, the thing rising/over the horizon was home.
c6|The motion of the spacecraft/brought Earth into view,/and the photograph/became known as Earthrise.
d1|Later on Christmas Eve, the crew/turned on a television camera.
d2|People on Earth watched images/beamed back from lunar orbit.
d3|The astronauts showed them/the Moon’s surface,/described what they were seeing,/and took turns reading/the opening verses of Genesis.
d4|Frank Borman closed the broadcast/by wishing everyone on Earth/a Merry Christmas.
d5|There was still one major maneuver/between that sign-off/and the trip home.
e1|At the end of their tenth orbit,/Apollo 8 passed/behind the Moon again.
e2|That was where the crew had to/fire the main engine/to leave lunar orbit.
e3|The burn lasted three minutes/and twenty-three seconds.
e4|During those minutes, Mission Control/had no live radio contact.
e5|Houston had to wait for Apollo 8/to come back into range/to learn whether/the maneuver had worked.
e6|Contact returned on schedule.
e7|It was already Christmas Day/in Houston when Lovell made/his Santa Claus joke.
f1|Two days later, Apollo 8/splashed down safely/in the Pacific Ocean.
f2|Seven months later, Apollo 11/would land on the Moon.
f3|That Christmas, people on Earth/saw a live broadcast/from lunar orbit.
f4|And the most memorable line/of the trip came at the moment/Houston learned those three men/were coming home.
f5|Follow WAIT RG… WHAT?! FACTS/for more true stories/that sound impossible."""
SAY = [("1968", "nineteen sixty-eight"), ("Apollo 8", "Apollo eight"), ("Apollo 11", "Apollo eleven"), ("WAIT RG… WHAT?! FACTS", "Wait, R G, What? Facts,"), ("“", ""), ("”", ""), ("’", "'")]
def say(s):
    for a, b in SAY: s = s.replace(a, b)
    return s
count = lambda s: len([w for w in re.split(r'[ -]', say(s)) if re.search('[A-Za-z]', w)])   # spoken words in a caption phrase
L = []
for l in T.split('\n'):
    i, x = l.split('|'); s = x.replace('/', ' ')
    for a, b in SAY: s = s.replace(a, b)
    L.append(dict(id=i, text=s, cut=x.split('/'), n=[count(p) for p in x.split('/')], caption=x.replace('/', ' '), voice=os.environ.get('V', 'am_michael'), speed=float(os.environ.get('SP', '1.04'))))
json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines.json'), 'w'), indent=1, ensure_ascii=False)
