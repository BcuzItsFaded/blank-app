"""Soundtrack for this episode. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,'../kids-shared')
from kit import *
intro(); s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
def bubble(a,b,g=.10): [put(np.sin(2*np.pi*(180*x+900*x*x))*np.sin(np.pi*x/.12),q,g) for x in [T(.12)] for q in np.arange(a,b,.27)]
a,b=S['hook']; tune(a,s0('r1'),.03); dun(s1('r1')+.02,.3); boing(s1('u9')+.1,.2)
a,b=S['rules']; bubble(a,b,.06); tune(a,b,.025)
a,b=S['door']; bubble(a,b,.10); dun(a+.4,.4)
a,b=S['soup']; bubble(a,b,.05); choir(s1('w2')+.05,s0('w3')+.3); choir(s1('w5'),b)
a,b=S['mom']; tune(a,s0('r2'),.03); boing(s0('y2')-.1,.25); ding(s0('y1')-.4,.08)
a,b=S['street']; tune(a,b,.03,.3)
a,b=S['proof']; [step(s0('o3')+i*.33,.5) for i in range(5)]; gasp(s1('o3')+.1); win(s1('m2')+.02,.08)
a,b=S['tower']; [step(q,.5) for q in np.arange(a,b,.34)]; creak(s1('w6'),s0('o4')-.1,.06); trombone(s1('o4')+.12,.10)
a,b=S['ask']; tune(a,b,.03)
a,b=S['trek']; bubble(a,s0('h1')-.7); [drum(q,.4) for q in np.arange(a,s0('h1')-.7,.3)]; [pluck(m,a+i*.15,.12) for i,m in enumerate((60,60,67,65,64,67,72)) ]; creak(s0('h1')-.5,s0('h1')-.05,.09); boing(s1('w4')+.1,.2)
a,b=S['again']; win(s1('r3')+.1,.10); tune(s0('u6'),b,.03)
a,b=S['ceiling']; dun(a,.3); [clunk(s1('r4')+.08+i*.09,.6) for i in range(5)]
a,b=S['tag']; [creak(q,q+.3,.03) for q in np.arange(a+.1,s0('u7')-.3,.55)]; trombone(s1('h2')+.3,.12); bubble(b-1.4,b,.06)
finish()
