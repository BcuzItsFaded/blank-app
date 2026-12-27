import json, os, re
# id|caption phrases separated by "/" (the narration, word for word). SAY only changes how the voice reads it.
T = """a1|In 1965, NASA got/its first close-up picture of Mars.
a2|And before the official photo was ready,/engineers were already looking/at a version they’d colored by hand.
a3|They used paper strips, pastels,/and numbers sent back/by a spacecraft.
a4|The wild part is how closely/their picture matched/the real thing.
b1|Mariner 4 launched/in November 1964.
b2|More than seven months later,/on July 14, 1965,/it flew past Mars/and aimed its television camera/at the planet.
b3|At its closest point,/the spacecraft was still/more than six thousand miles/above the surface.
b4|The camera’s pictures were recorded/as digital data.
b5|To see Mars, the team back on Earth/had to turn those numbers/into an image.
c1|Here’s what they were working with.
c2|Each image was/two hundred pixels across/and two hundred pixels down.
c3|Every pixel had a value/representing one of/sixty-four shades of gray.
c4|And the spacecraft was sending data/at just over eight bits per second.
c5|At that speed, the brightness numbers/for a single full frame/take roughly eight hours to transmit,/even before you count/the other information/traveling with them.
d1|At the Jet Propulsion Laboratory/in Pasadena,/a machine printed out the numbers/as they came through.
d2|The telecommunications team/cut the printout into strips/and mounted them side by side.
d3|Then they made a color key.
d4|A number in one range/got a light pastel.
d5|A number in another range/got a darker one.
d6|Follow that rule across the strips/and, little by little,/a picture starts to appear.
d7|It was a paint-by-numbers kit/where the numbers/had come from Mars.
e1|Look at the two versions/side by side.
e2|In the hand-colored image,/you can pick out/the same curved edge of Mars/and the dark space beyond it.
e3|The colors were chosen in Pasadena,/but that curve/came from the camera.
e4|The official image was released/on July fifteenth.
e5|Other frames from the flyby/revealed craters that resembled/ones on the Moon,
e6|giving scientists their first close look/at a landscape/we’d only been able to study/from much farther away.
f1|Today, you can put both versions/on your phone and swipe/between them in a second.
f2|Watch the edge of the planet/as you switch.
f3|The colors change,/but the shape stays put.
f4|That’s what makes the paper version/so good.
f5|Before the official picture was ready,/the team could take a list/of brightness measurements,/give each range a color,/and see the shape of another planet/emerge on a wall.
f6|JPL still has/that hand-colored picture on display.
f7|Follow WAIT RG… WHAT?! FACTS/for more true stories/that sound impossible."""
SAY = [("1965", "nineteen sixty-five"), ("1964", "nineteen sixty-four"), ("July 14", "July fourteenth"), ("Mariner 4", "Mariner four"), ("JPL", "J P L"), ("WAIT RG… WHAT?! FACTS", "Wait, R G, What? Facts,"), ("“", ""), ("”", ""), ("’", "'")]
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
