"""Soundtrack: only what is in the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../kids-shared")
from kit import *
s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.4:[step(q,g) for q in np.arange(a,b,1/6)]
munch=lambda a,b,g=.13:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,.62)]
for n in S:
    if n!="later": drone(*S[n],(60,120.6),.007); noise(*S[n],.010,90)
bell(s1("d3")+.9,.06); walk(s1("d3")+.25,S["case"][1]-.1,.35); ticks(S["alone"][0]+.2,s0("u1")-.1,.06,.5)
put(np.sin(2*np.pi*(260*T(.16)-500*T(.16)**2))*np.sin(np.pi*T(.16)/.16),S["oops"][0]+.05,.25); [noise(q,q+.14,.16,12) for q in np.arange(s1("b1")+.05,s1("b1")+.85,.17)]
ticks(S["horse"][0]+.2,s0("o4")-.1,.06,.5); bell(S["home"][0]+.05,.08); walk(S["home"][0],s0("d4"),.35); ticks(s1("b8")+.4,s0("d5")-.1,.06,.5); ticks(s1("w2")+.3,s0("d7")-.1,.05,.5)
bell(S["sale"][0]+.05,.08); walk(S["sale"][0],s0("m1")-.1,.35); [step(q,.5) for q in np.arange(s1("d11")+.1,S["sale"][1],.1)]; bell(S["sale"][1]-.35,.08)
clunk(S["later"][0]+.05,.8); walk(s1("m6")+.25,S["again"][1]-.1,.35); bell(s1("m6")+.9,.06); ticks(S["tag"][0]+.2,s0("u3")-.1,.06,.5)
finish()
