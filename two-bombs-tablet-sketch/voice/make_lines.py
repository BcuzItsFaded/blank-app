import json,os
T="""a1|Imagine surviving an atomic bombing,
a2|returning to your hometown to reunite with your family,
a3|and experiencing another nuclear disaster just three days later.
a4|It sounds impossible, but this actually happened to a Japanese engineer named Tsutomu Yamaguchi.
a5|Even more extraordinary, he survived both disasters and lived to be 93 years old.
b1|In August 1945, during the final days of World War II, Yamaguchi was a 29-year-old engineer working for Mitsubishi.
b2|He was temporarily assigned to Hiroshima on business and was preparing to return home.
b3|But on August 6, Hiroshima suffered an atomic bombing that devastated the city and changed history forever.
b4|Yamaguchi survived, although he suffered serious burns.
c1|Despite his injuries, Yamaguchi managed to return to his hometown of Nagasaki, where his wife and young son lived.
c2|He received medical treatment and eventually returned to his workplace.
c3|But his hometown would soon experience another devastating nuclear attack.
d1|On August 9, 1945, Nagasaki became the second Japanese city subjected to an atomic bombing.
d2|Incredibly, Yamaguchi survived again.
d3|His wife and son also survived.
d4|However, the physical consequences of radiation exposure and his injuries continued to affect him.
d5|Surviving the immediate disasters was only the beginning of his recovery.
e1|After World War II ended, Yamaguchi gradually rebuilt his life.
e2|He worked as an interpreter, became an English teacher and eventually returned to the shipbuilding industry.
e3|He also expressed his experiences through poetry and later became an advocate for nuclear disarmament.
e4|Rather than allowing his extraordinary survival to become merely a historical curiosity, he used his testimony to educate future generations.
f1|In 2009, Japanese authorities officially recognized Yamaguchi as a survivor of both atomic bombings.
f2|Other people are believed to have survived both disasters, so he wasn't necessarily the only double survivor.
f3|What made his case historically significant was his official recognition and extensively documented personal testimony.
f4|He even shared his experiences at the United Nations, advocating for a world without nuclear weapons.
g1|On January 4, 2010, Tsutomu Yamaguchi died from stomach cancer at the age of 93.
g2|He had lived for more than six decades after experiencing two of history's most devastating events.
g3|His story is not just about extraordinary survival. It's also about resilience, remembrance and the human cost of war.
g4|Two atomic bombings.
g5|One remarkable life.
g6|And a story that sounds almost impossible to believe.
g7|Follow WAIT RG… WHAT?! FACTS for more true stories that sound impossible."""
# say = how the voice should read it, when that differs from the caption
SAY=[("Tsutomu","Tsoo-toh-moo"),("Yamaguchi","Yama-goochy"),("1945","nineteen forty-five"),("World War II","World War Two"),
("August 6","August sixth"),("August 9","August ninth"),("January 4, 2010","January fourth, twenty ten"),("In 2009","In two thousand nine"),
("WAIT RG… WHAT?! FACTS","Wait, R G, What? Facts,"),("93","ninety-three"),("29-year-old","twenty-nine-year-old")]
L=[]
for l in T.split('\n'):
    i,x=l.split('|'); s=x
    for a,b in SAY: s=s.replace(a,b)
    L.append(dict(id=i,text=s,caption=x,voice=os.environ.get('V','am_michael'),speed=float(os.environ.get('SP','1.2'))))
json.dump(L,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lines.json'),'w'),indent=1,ensure_ascii=False)
