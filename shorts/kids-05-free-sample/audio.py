"""Soundtrack for this episode. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,'../kids-shared')
from kit import *
intro(); s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
scan=lambda t,g=.10:put(sin(1480,T(.09)),t,g)
muzak=lambda a,b,g=.028:tune(a,b,g,.27,(64,67,71,72,71,67,64,62,60,64,69,71,69,64,62,59))
munch=lambda a,b:[put(rng.normal(size=500)*np.exp(-T(500/SR)*160),q,.12) for q in np.arange(a,b,.17)]
a,b=S['hook']; muzak(a,b); munch(a+.1,s0('s1')); boing(s0('r1')-.15,.2); win(s1('s2')+.05,.08)
a,b=S['list']; muzak(a,b); [scan(q) for q in (a+.15,a+.4)]; boing(s1('s3')+.1,.2)
a,b=S['soup']; choir(a+.1,b,.06)
a,b=S['disguise']; muzak(a,b); [whoosh(q,.35) for q in (a-.05,s1('s4')+.1,s1('s5')+.1)]; [scan(s1(n)+.04,.12) for n in ('s4','s5','s6')]; boing(s1('r4')+.1,.2)
a,b=S['aisle']; noise(a,b,.05); creak(s0('h1')-.6,s0('h1')-.1,.07); trombone(s1('u3')+.08,.08)
a,b=S['full']; dun(a,.25); ticks(s1('o3'),s0('r5'),.12,.25)
a,b=S['law']; dun(a,.35); clunk(s1('i2')-.5,.9); win(s1('i2')+.05,.10); boing(s1('r7')+.1,.2)
a,b=S['open']; muzak(a,b,.035); ding(a+.1,.08); ding(s0('h2')-.2,.06)
a,b=S['stars']; [pluck(m,s0('r9')+i*.4,.08) for i,m in enumerate((60,64,67,72,71,67,64,62)*3) if s0('r9')+i*.4<b]; snare(s1('r9')+.12,.7); step(s1('r9')+.12,.6); [pluck(72+i*2,s0('q2')+i*.13,.13) for i in range(5)]
a,b=S['closed']; [put(sin(70,x)*np.exp(-3*x)*(1+.6*np.sin(2*np.pi*9*x)),a+.15,.3) for x in [T(.9)]]; clunk(s1('i3')-.7,.9); trombone(s1('i3')+.02,.07)
a,b=S['again']; muzak(a,b); boing(a+.2,.2); win(s1('s7')+.05,.09)
a,b=S['tag']; win(a+.1,.08); creak(s0('h3')-.45,s0('h3')-.05,.09); boing(s0('u5')-.4,.2); trombone(s1('s9')+.2,.12); scan(b-.8)
finish()
