"""Soundtrack for this episode. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,'../kids-shared')
from kit import *
intro(); s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
splat=lambda t,g=.4:(put(np.convolve(rng.normal(size=int(.22*SR)),np.ones(14)/14,'same')*np.exp(-T(.22)*18)*3,t,g),step(t,.3))
a,b=S['hook']; choir(a,s0('d1')+.2,.05); boing(s1('d2')+.05,.2)
a,b=S['store']; tune(a,b,.03); ding(a+.05,.08)
a,b=S['heroes']
for n in ('b1','r1','w2','u2','o2'): whoosh(s0(n)-.45,.4); [pluck(m,s0(n)-.12+i*.07,.11) for i,m in enumerate((60,64,67,72))]; drum(s0(n)-.12,.5)
trombone(s1('o2')+.06,.07)
a,b=S['gone']; gasp(a+.1); dun(s1('d5')+.05,.35)
a,b=S['lineup']; [pluck(m,a+i*.5,.07) for i,m in enumerate((45,48,50,51)*12) if a+i*.5<b]; ticks(s1('b4')+.2,s0('w3'),.14,.4); boing(s1('m4')+.1,.2)
a,b=S['found']; [pluck(m,a+i*.5,.06) for i,m in enumerate((45,48,50,51)*2)]; splat(s1('r3')+.1,.5); trombone(s1('r5')+.15,.10)
a,b=S['auction']; [clunk(s1(n)+.02,.6) for n in ('m2','q1')]
a,b=S['jam']; tune(a,b,.07,.12); [splat(q,.45) for q in np.arange(a+.1,b,.16)]
a,b=S['read']; splat(a+.2,.4); choir(s0('d8')-.3,b,.05)
a,b=S['tag']; tune(a,s0('d9'),.03); trombone(s1('u5')+.15,.12)
finish()
