"""Soundtrack: voices and sounds from the house, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path[:0]=["../shared","../../kids-shared"]
from sounds import *
E=lambda n:S[n][1]
# the house: quiet air, a clock in the living room, tiles in the bathroom, a fridge in the kitchen, night outside
for n in S:
    if n!='black': noise(S[n][0],E(n),.04,150)
def fridge(a,b,g=.03): x=T(b-a); put((sin(60,x)+.4*sin(120,x))*.5,a,g)
# 1 door
d=A('door'); bellpress(d+.1); creak(d+.9,d+1.5,.09); wind(d+.95,s1('b1')+.4,.10); cloth(d+1.5,.08)
munch(s1('i1')+.1,s0('n2')-.05,.08); squeak(s1('i1')+.3,.02); z=s1('g1'); squeak(z+.27,.025); squeak(z+.52,.025); squeak(z+.77,.025); whoosh(z+1.0,.55); wind(z,z+3.3,.08); cricket(z+1.55,.035); munch(z+1.9,z+2.3,.10,.35); breath(z+1.8,.07,.4); cloth(z+2.33,.16,.25); paperfl(z+3.36,.2); fridge(z+3.35,E('door'),.05)
# 2 couch
c=A('couch'); tick(c+.05,E('couch')-.05,.10); cloth(s0('b2')-.3,.12); cloth(s1('i2')+.2,.08); z=s1('s1'); yawn(z+.55,1.55,.42); cloth(z+.65,.12,.4); z=s1('g2'); whoosh(z+.35,.3); clunk(z+.52,.25); [click(z+.5+i*.05,.18) for i in range(3)]; squeak(z+1.1,.02)
# 3 bathroom
b=A('bath'); scrub(b,s0('n3')-.05,.09); scrub(b+.06,s0('n3')-.1,.06); [glass(b+q,.02) for q in (.7,1.6)]
z=s1('n3'); click(z+.05,.15); z=s1('i3'); glass(z+.48,.10); slurp(z+.7,.45,.12); clunk(z+1.2,.12)
x=T(.5); put(np.convolve(rng.normal(size=len(x)),np.ones(3)/3,'same')*np.exp(-6*x)*1.4,z+1.25,.22); glass(z+1.72,.08); scrub(z+1.85,E('bath')-.05,.05)
# 4 kitchen
k=A('kitchen'); fridge(k,E('kitchen')); tick(k+.2,E('kitchen'),.05); cloth(k+.1,.12); clunk(s0('i4')-.12,.12); [glass(s0('i4')+q,.012) for q in (0,2.6)]
paperfl(s0('s2')+.05,.16); z=s1('i5'); crunch(z+.48,.4); munch(z+.65,z+1.2,.16,.24); cricket(z+1.35,.05)
# 5 trap
t=A('trap'); tick(t+.1,E('trap')-.1,.06); [cloth(t+q,.09,.18) for q in (.05,.35,.65,.95)]; walk(t+.55,t+1.6,.16,4); z=s0('i6'); click(z-.12,.8); cloth(z-.1,.25,.3); clunk(z-.05,.3); z=s1('n4'); click(z+.12,.9); cloth(z-.75,.10)
u=z+.6; spray(u+.25,u+1.2,.2); whoosh(u+.1,.45); clunk(u+.35,.45); [click(u+q,.12) for q in np.arange(.5,1.4,.09)]
g=s0('g4'); walk(g-1.35,g-.35,.35,4); z=s1('g4'); breath(z+.05,.3,.95); [stretch(z+q,.04,.2) for q in (.95,1.1)]; pop(z+.95,.3); creak(z+1.0,z+1.35,.05); clunk(z+1.15,.35); glass(z+1.17,.04); [click(z+q,.16) for q in (1.35,1.75)]; cricket(z+1.9,.03)
z=s1('n5'); cloth(z+.25,.2,.25); clunk(z+.5,.95); smack(z+.5,.3); clunk(z+.68,.4)
# she is already there: every time they stop, so does everything else
h=A('chase'); cloth(h+.35,.10); z=h+.75; cry('q1',z); cry('q2',z+.05,.7); cry('q1',z+.09,.4,1.16); cry('q2',z+.07,.35,.8)
z=h+1.5; patter(z,z+1.25,.55); cry('q2',z+.1,.55,1.05); cry('q1',z+.45,.45,1.08); [step(z+q,.5) for q in (1.1,1.35,1.6)]; cloth(z+1.1,.08)
z=h+3.25; patter(z,z+.58,.5); squeak(z+.55,.06,.2,900); squeak(z+.62,.05,.18,1000); cry('q1',z+.68); cry('q2',z+.72,.7); cry('q2',z+.75,.35,.8); cry('q1',z+.76,.35,1.18)
z=h+4.55; clunk(z,.9); click(z+.02,.6); [breath(z+q,.09,.3) for q in (.25,.6,.95)]; click(z+.7,.15); squeak(z+1.3,.02)
# 6 bed
n=A('bed'); wind(n,E('bed'),.05); cloth(n+.05,.25,.4); creak(n+.4,n+1.1,.05); breath(n+.3,.06,.4); cloth(s0('i7')-.12,.22,.25); cricket(s1('n6')+.45,.03)
z=s0('n7')-.25; cloth(z,.2,.25); creak(z+.18,z+.5,.11); clunk(z+.22,.55); [stretch(z+q,.05,.15) for q in (.25,.4)]; cloth(s0('n8')-.15,.06)
z=s1('n8')+.6; cloth(z,.25,.5); paperfl(z+.25,.2); z=s1('i8'); clunk(z+.12,.25)
[snore(q,.17 if not s0('g5')-1.2<q<s1('g5') else .08) for q in np.arange(z+.3,E('bed')-1.2,1.8)]; z=s1('g5'); paperfl(z+.5,.16); click(z+1.75,.5)
# 7 morning
m=A('morning'); birds(m-.1,m+2.0,.05); snore(m+.05,.18); [creak(m+q,m+q+.3,.03) for q in (.5,1.5)]
z=s1('i9'); munch(s0('i9')+.1,z,.05,.5); bellpress(z+.42,.18); creak(z+1.4,z+1.85,.08); birds(z+1.5,E('morning'),.03); clunk(z+1.75,.3); wind(z+1.5,E('morning'),.04)
z=s1('b5'); munch(s0('b5')+.2,s0('g6')-.1,.07,.4); z=s1('g6'); squeak(z+.22,.03); squeak(z+.4,.03)

room(0,A('bath'),.28,.16,7); room(A('bath'),A('trap'),.40,.24,3); room(A('trap'),A('chase'),.28,.16,7); room(A('chase'),A('bed'),.42,.24,5); room(A('bed'),A('black'),.26,.14,8)
finish()
