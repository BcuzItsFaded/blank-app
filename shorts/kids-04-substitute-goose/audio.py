"""Soundtrack: only what is in the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../kids-shared")
from kit import *
s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.4:[step(q,g) for q in np.arange(a,b,1/6)]
munch=lambda a,b,g=.13:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,.62)]
for n in S:
    if n!="later": drone(*S[n],(60,119.6),.007); noise(*S[n],.010,90)
flap=lambda t,g=.3:noise(t,t+.15,g,14)
wad=lambda a,b:[put(np.sin(2*np.pi*(240-600*T(.07))*T(.07))*np.sin(np.pi*T(.07)/.07),q,.22) for q in np.arange(a,b,1/6)]
creak(S["enter"][0]-.3,S["enter"][0]+.2,.06); wad(S["enter"][0]+.1,s0("h1")-.6); ticks(s1("h1")+.4,s0("o1")-.1,.06,.5)
walk(S["plum"][0],s0("q1")-.1); [noise(q,q+.10,.10,6) for q in np.arange(s1("h4")+.1,s0("w2")-.15,.16)]
ticks(S["detention"][0]+.1,s0("o5")-.1,.12,1.); ticks(s1("o5")+.3,s0("o6")-.1,.10,1.); ticks(s1("o6")+.3,s0("h5")-.1,.10,1.); ticks(s1("h5")+.3,s0("o7")-.1,.10,1.)
clunk(S["later"][0]+.05,.8); walk(S["real"][0],s0("t1")-.1); a,b=S["fly"]; [flap(q) for q in np.arange(a+(b-a)*.06,a+(b-a)*.36,.33)]; [flap(q,.10) for q in np.arange(a+(b-a)*.38,a+(b-a)*.68,.33)]; noise(a+(b-a)*.36,a+(b-a)*.7,.06,60)
ticks(a+(b-a)*.75,b,.06,.5); ticks(S["tag"][0]+.2,s0("t6")-.1,.05,.5); ticks(s1("t6")+.3,s0("o13")-.1,.05,.5); ticks(s1("w3")+.3,S["tag"][1],.05,.5)
finish()
