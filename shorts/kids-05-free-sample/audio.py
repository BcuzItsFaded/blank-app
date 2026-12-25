"""Soundtrack: a quiet shop and the things in it. No music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,'../kids-shared')
from kit import *
s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]; L=S['later'][0]
for a,b in ((0,L),(S['later'][1],TOTAL)): drone(a,b,(60,120.6),.010); noise(a,b,.018,90)      # fridges
munch=lambda a,b,g=.13:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,8/12)]
walk=lambda t:[step(t+i*.16,.4) for i in range(5)]
munch(.15,s0('r1')-.1,.2); [put(sin(1480,T(.08)),q,.035) for q in (s0('r3')-.4,S['name'][0]+.2,s0('o4'))]   # till, far away
walk(S['man'][0]); munch(s0('s9')+.3,s0('s9')+4)
clunk(L+.05,.8)
clunk(s0('r18')-.02,.35);
r=s0('r22')+.95; put(rng.normal(size=int(.22*SR))*np.linspace(.2,1,int(.22*SR))**2,r-.18,.5); step(r+.05,.4)     # the mustache comes off
ticks(s1('r22')+.5,s0('s12')-.1,.05,.5)
munch(s1('r24')+.5,s0('r25')-.15,.2); walk(S['tag'][0]); creak(s0('u5')-.35,s0('u5')-.05,.04)
finish()
