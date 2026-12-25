"""Soundtrack for this episode. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,'../kids-shared')
from kit import *
intro(); s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
crack=lambda t,g=.3:[put(rng.normal(size=400)*np.exp(-T(400/SR)*220),t+d,g) for d in (0,.035,.06)]
a,b=S['hook']; crack(a+.2); boing(s1('w1')+.1,.2)
a,b=S['order']; ding(a+.05,.09); tune(a,b,.03,.28); whoosh(s0('b1'),.3)
a,b=S['nine']; [(clunk(a+(i+1)*.24,.45),pluck((60,62,64,65,67,69,71,72,76)[i],a+(i+1)*.24,.13)) for i in range(9)]; choir(a+2.3,b,.06)
a,b=S['sticks']; tune(a,b,.03,.28); [crack(s1('r1')+.1+i*.2,.2) for i in range(3)]
a,b=S['cookies']; tune(a,b,.03,.28); [crack(q) for q in (a+.2,s1('b2')+.2,s1('b2')+.4)]
a,b=S['future']; tune(a,s0('w4'),.03,.28); ticks(s1('w4')+.2,b,.14,.4); boing(b-.35,.2)
a,b=S['panic']; tune(a,b,.05,.13); crack(a+.2); boing(s1('h1')+.05,.2)
a,b=S['who']; tune(a,b,.03,.28)
type_=lambda a,b:[click(q,.10) for q in np.arange(a,b,.13)]
a,b=S['kitchen']; type_(a,s0('e1')-.1); choir(a+.1,s0('e1')+.2,.04); type_(s0('u3'),s1('u3')); ding(s1('u3')+.1,.05); boing(s1('e3')+.1,.2)
a,b=S['kind']; [pluck(m,a+.1+i*.42,.08) for i,m in enumerate((60,64,67,72,71,67,64,62)*4) if a+.1+i*.42<s0('e5')]; crack(s0('o5')-.4); trombone(s1('e5')+.12,.09)
a,b=S['tag']; crack(a+.3); crack(s0('u5')-.5); creak(s0('h2')-.4,s0('h2')-.03,.09); trombone(s1('u7')+.2,.10); win(b-.9,.08)
finish()
