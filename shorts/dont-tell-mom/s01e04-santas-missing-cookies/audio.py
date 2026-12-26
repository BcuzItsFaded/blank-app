"""Soundtrack: voices and sounds from the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../../kids-shared")
from kit import *
_put=put; FX=.55
def put(a,t,g=1.): _put(a,t,g*FX)   # effects stay under the voices
import kit; kit.put=put
A=lambda n:S[n][0]; s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.35,r=6:[step(q,g) for q in np.arange(a,b,1/r)]
munch=lambda a,b,g=.12,d=.45:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,d)]
def squeak(t,g=.14,d=.22,f=1300): x=T(d); put(np.sin(2*np.pi*(f*x+900*x*x))*np.sin(np.pi*x/d)*(1+.5*np.sign(sin(60,x))),t,g)
pop=lambda t,g=.3:put(np.sin(2*np.pi*(500+4000*T(.06))*T(.06))*np.exp(-35*T(.06)),t,g)
def drip(t,g=.12): x=T(.12); put(np.sin(2*np.pi*(900+5200*x)*x)*np.exp(-32*x),t,g); put(np.sin(2*np.pi*(900+5200*x)*x)*np.exp(-32*x),t+.09,g*.3)
def paperfl(t,g=.14): x=T(.16); put(rng.normal(size=len(x))*np.sin(np.pi*x/.16)*(1+.8*np.sign(sin(47,x))),t,g)
def raspberry(a,b,g=.25): x=T(b-a); f=150+60*np.sin(2*np.pi*2.3*x)-30*x; p=2*np.pi*np.cumsum(f)/SR; put(np.sign(np.sin(p))*(.6+.4*rng.random(len(x)))*np.minimum(1,np.minimum(x,b-a-x)*12),a,g)
def snore(t,g=.22): x=T(.9); put((np.sign(sin(46,x))*.5+np.convolve(rng.normal(size=len(x)),np.ones(14)/14,'same')*2)*np.sin(np.pi*x/.9)**2,t,g); y=T(.6); put(np.sin(2*np.pi*(700-300*y)*y)*np.sin(np.pi*y/.6),t+1.0,g*.25)
def breath(t,g=.12,d=.75): x=T(d); put(np.convolve(rng.normal(size=len(x)),np.ones(20)/20,'same')*4*np.sin(np.pi*x/d)**2,t,g)
def sniff(t,g=.16): [put(np.convolve(rng.normal(size=int(.16*SR)),np.ones(4)/4,'same')*np.linspace(0,1,int(.16*SR))**1.5,t+q,g) for q in (0,.24)]
def stretch(t,g=.18,d=.45): x=T(d); p=2*np.pi*np.cumsum(170+520*(x/d)**2+20*sin(31,x))/SR; put(np.sign(np.sin(p))*.4*np.sin(np.pi*x/d),t,g)   # wool under strain
def shine(t,g=.07): [put(tone(f,.7,6),t+i*.07,g) for i,f in enumerate((1568,2093,2637,3136))]
def jingle(t,n=5,g=.05,gap=.09): [put(sum(tone(f*rng.uniform(.98,1.02),.22,18) for f in (3100,4150,5300)),t+i*gap*rng.uniform(.8,1.2),g*rng.uniform(.6,1)) for i in range(n)]   # sleigh bells, as a sound not a song
def crackle(a,b,g=.05): [put(rng.normal(size=90)*np.exp(-T(90/SR)*900),q,g*rng.uniform(.3,1)) for q in np.sort(rng.uniform(a,b,int((b-a)*5)))]
def tick(a,b,g=.05): [click(q,g) for q in np.arange(a,b,1.)]
def slurp(t,d=.7,g=.25): x=T(d); n=np.convolve(rng.normal(size=len(x)),np.ones(7)/7,'same'); put((n*1.6+np.sin(2*np.pi*(500*x+1100*x*x/d))*.35)*(1+.8*np.sign(sin(34,x)))*np.minimum(1,np.minimum(x*20,(d-x)*30)),t,g)
def slide(t,g=.16,d=.5): x=T(d); put(np.sin(2*np.pi*(1100*x-750*x*x/d))*np.sin(np.pi*np.minimum(1,x/d))**.6,t,g)   # slide whistle, for trousers
def poof(t,g=.6): x=T(1.1); put(np.convolve(rng.normal(size=len(x)),np.ones(50)/50,'same')*6*np.exp(-4*x),t,g); drum(t,g)
for a,b in (('plate','santa'),): crackle(A(a)+.1,S[b][1],.05)
p=A('plate'); jingle(p+.1,4,.03); paperfl(p+.6,.1); squeak(p+1.0,.06,.12,500); pop(p+1.45,.25); whoosh(p+1.6,.25); munch(p+2.0,p+2.6,.16,.24); creak(p+3.0,p+3.3,.03); jingle(p+3.6,3,.02); munch(p+5.1,s0('i1')-.15,.15,.25)
z=s1('g1'); munch(z+.1,s0('s1')-.1,.12,.25); z=s1('s1'); munch(z+.3,z+.9,.15,.25); [squeak(z+q,.04,.09,900) for q in (1.0,1.7)]; whoosh(z+2.3,.25); boing(z+2.6,.12); ding(z+3.4,.03)
n=A('plan'); walk(n+.2,n+1.5,.4); jingle(n+.2,12,.035,.11); stretch(n+1.5,.16,.3); noise(n+1.5,n+2.5,.1,8); jingle(n+1.55,10,.06,.09); [ding(n+q,.03) for q in (1.7,2.0,2.3)]; [clunk(n+q,.2) for q in (2.1,2.4,2.7)]; pop(n+2.6,.3)
z=s1('i2'); click(z+.25,.6); noise(z+.27,z+.5,.06,4); z=s1('g2'); [breath(z+q,.05,.4) for q in (.4,1.2)]; munch(z+2.0,S['plan'][1],.18,.24)
c=A('santa'); whoosh(c+.4,.45); clunk(c+1.1,.8); jingle(c+1.1,9,.06); z=s1('i3'); slide(z+.35,.17,.42); paperfl(z+.75,.3); clunk(z+.78,.5); boing(z+1.5,.16); put(tone(1200,.05,60),z+2.2,.1)
z=s1('b2'); stretch(z+.2,.12,.3); [whoosh(z+q,.16) for q in (.5,1.0)]; paperfl(z+1.75,.2); munch(z+3.2,z+4.2,.2,.2); munch(z+4.4,S['santa'][1],.14,.28)
w=A('wait'); tick(w+.3,s0('i4')-.2,.07); [munch(w+q,w+q+.9,.12,.24) for q in (1.5,3.5,5.7,7.0)]; [squeak(w+q,.05,.1,700) for q in (.8,2.7+.7,4.6+.7)]; [snore(w+q,.16) for q in (3.0,4.9,6.9,8.0) if w+q+1.6<s0('i4')]; z=s0('i4'); boing(z-1.25,.14)
z=s1('g3'); munch(z+.1,s0('s3')-.12,.1,.25); tick(s1('s3')+.4,S['wait'][1],.07); z=s1('s3'); [squeak(z+q,.04,.12,420) for q in (.85,1.35,1.8)]
k=A('kitchen'); walk(k+.1,s0('b3')-.1,.35,8)
for q in (*np.arange(k+.6,s0('b3')-.2,.42),*np.arange(s1('i5')+.15,s1('i5')+1.4,.4)): whoosh(q,.14); clunk(q+.2,rng.uniform(.25,.5))
creak(k+.1,k+.4,.05); noise(k+.3,s0('b3')-.1,.02,60); z=s1('i5'); walk(z+.1,z+1.5,.35,8); ding(z+1.6,.05); trombone(z+2.35,.07); squeak(z+2.5,.06,.2,500); clunk(s0('g4')-.3,.25)
z=s1('g4'); [cricketq for cricketq in [put(sin(4300,T(.05))*np.sin(np.pi*T(.05)/.05),z+.7+q,.04) for q in (0,.08,.16)]]; v=z+1.7; walk(v,v+.5,.3); clunk(v+1.2,.6); put(tone(1900,.5,9),v+1.22,.06); paperfl(v+1.4,.14); jingle(v+2.0,3,.03); stretch(v+2.9,.06,.25); tick(v+.4,S['kitchen'][1],.05)
g=A('night'); tick(g+.2,S['night'][1],.05); [snore(g+q,.15) for q in (.1,9.1)]; jingle(g+1.7,14,.035,.12); [(clunk(q,.7),jingle(q,3,.05)) for q in np.arange(g+2.25,g+3.6,.2)]
u=g+2; whoosh(u+2.1,.2); put(tone(1900,.4,9),u+2.7,.07); [stretch(u+q,.06,.2) for q in (2.8,3.1,3.35)]; slurp(u+3.75,.45,.2); slurp(u+4.4,1.1,.3); pop(u+5.5,.3); put(tone(1900,.5,9),u+5.15,.06); paperfl(u+5.85,.22); [(clunk(q,.6),jingle(q,3,.05)) for q in np.arange(u+6.6,u+7.4,.2)]; jingle(u+7.3,10,.03,.11)
m=A('morning'); birds(m,m+3.5,.04); snore(m-.3,.1); boing(m+1.5,.14); walk(m+1.5,m+3.0,.4,9); jingle(m+1.5,6,.03); shine(m+1.7,.05); breath(m+3.1,.12); z=s1('b4'); paperfl(z+.15,.24); z=s1('i6'); [put(sin(4300,T(.05))*np.sin(np.pi*T(.05)/.05),z+q+o,.03) for q in (1.1,2.6) for o in (0,.08,.16)]; put(tone(1900,.4,9),z+1.0,.05)
f=A('gifts'); [squeak(f+q,.04,.1,300) for q in (.4,.8)]; [paperfl(f+q,.18) for q in (1.2,1.5,1.8,2.1,2.4)]; pop(f+2.6,.5); whoosh(f+2.6,.35); shine(f+2.75,.08); clunk(f+3.7,.35)
z=s1('g5')+.4; munch(z+.3,z+.9,.12,.25); [paperfl(z+q,.24) for q in (1.0,1.2,1.4,1.65,1.9,2.1,2.35)]; munch(z+1.5,z+2.6,.08,.3); pop(z+2.7,.4); stretch(z+2.7,.14,.3); poof(z+3.3,.55); clunk(z+3.35,.8); [breath(z+q,.09,.5) for q in (3.9,)]; sniff(z+4.4,.12)
z=s1('s5')+.3; walk(z+.5,z+1.7,.3); munch(z+.6,z+1.5,.1,.3); paperfl(z+1.6,.14); stretch(z+1.9,.07,.9); paperfl(z+4.0,.2); trombone(z+4.1,.08); munch(z+4.4,S['gifts'][1]-.1,.12,.28)
finish()
