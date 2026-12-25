"""Soundtrack: only what is in the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../kids-shared")
from kit import *
s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.4:[step(q,g) for q in np.arange(a,b,1/6)]
munch=lambda a,b,g=.13:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,.62)]
for n in S:
    if n!="later": drone(*S[n],(55,110.4),.006); noise(*S[n],.010,90)
ticks(S["couch"][0]+.4,s0("u1")-.1,.05,.5); ticks(s1("w1")+.3,S["couch"][1],.05,.5); clunk(S["later"][0]+.05,.8)
ticks(S["stuck"][0]+.3,s0("u3")-.1,.05,.5); munch(s1("u8")+.1,s0("w5")-.1,.25); creak(s1("b4")+.5,s0("o4")-.9,.03)
a=S["mom"][0]; b=s1("y1")+.25; x=T(b-a); e=np.minimum(1,np.minimum(x*3,(b-a-x)*6)); put((np.sign(sin(118,x))*.3+sin(236,x)*.5+rng.normal(size=len(x))*.5)*e,a,.045); clunk(b,.3); walk(a,s0("y1")-.2,.25)
creak(S["squeeze"][0]+.1,S["squeeze"][0]+.9,.05); ticks(s1("y7")+.4,s0("b7")-.2,.05,.5)
ring(S["call"][0]-.35,.09,.5); munch(s1("b9")+.1,s0("r3")-.1,.2); munch(S["back"][0],s0("r4")-.2,.2)
[step(s1("r4")+.4+i*.11,.5) for i in range(5)]; q=s1("r5")+.25; [clunk(q+i*.07,.5) for i in range(5)]
for i in np.arange(q+.4,S["back"][1],.34): noise(i,i+.3,.12,30)
a,b=S["tag"]; wheels(a+.2,s0("u7")-.3,.03); [bell(a+(s0("u7")-a)*k,.10) for k in (.35,.55)]
finish()
