"""Soundtrack: only what is in the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../kids-shared")
from kit import *
s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.4:[step(q,g) for q in np.arange(a,b,1/6)]
munch=lambda a,b,g=.13:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,.62)]
crack=lambda t,g=.45:[put(rng.normal(size=500)*np.exp(-T(500/SR)*160),t+o,g) for o in (0,.05,.09)]
def toot(m,t,d,g=.30):   # one proud, slightly flat tuba note
    x=T(d); f=440*2**((m-69)/12)*(1-.05*np.exp(-14*x)+.010*np.sin(2*np.pi*5*x)*(x>.25)); p=2*np.pi*np.cumsum(f)/SR
    put(np.tanh(sum(np.sin(h*p)/h**1.1 for h in range(1,10))*1.3)*np.minimum(1,np.minimum(x*18,(d-x)*14)),t,g)
for n in ("cookie","dibble","dessert","night"): drone(*S[n],(60,120.6),.007); noise(*S[n],.012,90)
crack(.1); munch(s1("w1")+.5,S["cookie"][1],.12); crack(S["dibble"][0]+.15); ticks(s1("m1")+.3,s0("m2")-.1,.05,.5); walk(s1("m2")+.3,S["dibble"][1]-.1); bell(S["dibble"][1]-.3,.06)
ticks(s1("l1")+.2,s0("b3")-.1,.05,.5); clunk(S["later"][0]+.05,.8); [creak(q,q+.3,.02) for q in np.arange(S["night"][0]+.2,s0("l4")-.2,.6)]; crack(s0("b8")-.6); crack(s0("u1")-.7); ticks(s1("u1")+.3,S["night"][1],.05,.5)
a=S["kitchen"][0]; drone(*S["kitchen"],(50,100.5),.008); [click(q,.16) for q in np.arange(a+.1,s0("e1")-.35,.15)]; ding(s0("e1")-.3,.05)
toot(41,s1("o5")+.45,.7,.07); toot(36,s1("o5")+1.2,.5,.07)
for n in ("tuba","tag"): noise(*S[n],.022,70)
toot(41,s1("b10")+.3,max(.4,s0("m4")-.5-s1("b10")),.30)
t=s1("m4")+.35; i=0
while t+.8<S["tuba"][1]: toot((41,41,43,38,41,46,34,40,36)[i%9],t,.72,.30); t+=1.0; i+=1
crack(S["tag"][0]+.25)
finish()
