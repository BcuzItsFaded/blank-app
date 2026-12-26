"""Soundtrack: voices and sounds from the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../../kids-shared")
from kit import *
_put=put; FX=.55
def put(a,t,g=1.): _put(a,t,g*FX)   # effects stay under the voices
import kit; kit.put=put
for n,q in (('g3',1.3),('g2',1.6),('k1',1.2),('i2',1.2),('s1',1.2),('g1',1.2),('i4',1.2),('i1',1.2),('b1',1.2),('b2',1.15),('b3',1.15),('s2',1.15),('s3',1.2),('i5',1.2),('i3',1.1),('i6',1.1)): i0,i1=[int(x*SR) for x in spans[n]]; mix[i0:i1]*=q   # lift the quieter lines
A=lambda n:S[n][0]; s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.35,r=6:[step(q,g) for q in np.arange(a,b,1/r)]
munch=lambda a,b,g=.12,d=.45:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,d)]
def smooch(t,g=.35): x=T(.26); put(np.sin(2*np.pi*(900+2600*x)*x)*(x/.26)**2*(.6+.4*sin(38,x)),t,g*.55); y=T(.07); put(np.sin(2*np.pi*(1500-9000*y)*y)*np.exp(-45*y)+rng.normal(size=len(y))*np.exp(-160*y)*.7,t+.26,g*1.3)
def squeak(t,g=.14,d=.22,f=1300): x=T(d); put(np.sin(2*np.pi*(f*x+900*x*x))*np.sin(np.pi*x/d)*(1+.5*np.sign(sin(60,x))),t,g)
pop=lambda t,g=.3:put(np.sin(2*np.pi*(500+4000*T(.06))*T(.06))*np.exp(-35*T(.06)),t,g)
def drip(t,g=.12): x=T(.12); put(np.sin(2*np.pi*(900+5200*x)*x)*np.exp(-32*x),t,g); put(np.sin(2*np.pi*(900+5200*x)*x)*np.exp(-32*x),t+.09,g*.3)
def gurgle(a,b,g=.2):
    for q in np.arange(a,b,.11): x=T(.13); f=rng.uniform(120,330); put(np.sin(2*np.pi*(f*x+f*2.2*x*x))*np.sin(np.pi*x/.13),q,g*rng.uniform(.5,1))
def flush(t,g=.5): x=T(2.3); n=np.convolve(rng.normal(size=len(x)),np.ones(12)/12,'same'); put(n*np.minimum(1,x*5)*np.exp(-1.1*x)*(1+.5*sin(9,x)),t,g*1.4); clunk(t-.05,.4); gurgle(t+1.1,t+2.3,.2)
def splash(t,g=.3): x=T(.4); put(np.convolve(rng.normal(size=len(x)),np.ones(6)/6,'same')*np.exp(-11*x),t,g*2); drip(t+.05,g*.5)
def rumble(a,b,g=.35): x=T(b-a); n=np.convolve(rng.normal(size=len(x)),np.ones(160)/160,'same'); put((n*5+sin(43,x)*.6)*(1+.5*np.sign(sin(11,x)))*np.minimum(1,np.minimum(x,b-a-x)*4),a,g)
def roar(t,d=1.0,g=.4): x=T(d); p=2*np.pi*np.cumsum(95+40*np.sin(np.pi*x/d)+10*sin(17,x))/SR; put(np.tanh((np.sin(p)+.6*np.sign(np.sin(p*1.5))+.5*np.convolve(rng.normal(size=len(x)),np.ones(8)/8,'same')*2)*(1+.4*sin(28,x)))*np.sin(np.pi*np.minimum(1,x/d)**.6),t,g)
def paperfl(t,g=.14): x=T(.16); put(rng.normal(size=len(x))*np.sin(np.pi*x/.16)*(1+.8*np.sign(sin(47,x))),t,g)
def raspberry(a,b,g=.25): x=T(b-a); f=150+60*np.sin(2*np.pi*2.3*x)-30*x; p=2*np.pi*np.cumsum(f)/SR; put(np.sign(np.sin(p))*(.6+.4*rng.random(len(x)))*np.minimum(1,np.minimum(x,b-a-x)*12),a,g)
def snore(t,g=.22): x=T(.9); put((np.sign(sin(46,x))*.5+np.convolve(rng.normal(size=len(x)),np.ones(14)/14,'same')*2)*np.sin(np.pi*x/.9)**2,t,g); y=T(.6); put(np.sin(2*np.pi*(700-300*y)*y)*np.sin(np.pi*y/.6),t+1.0,g*.25)
def zipper(t,d=.55,g=.16): [put(rng.normal(size=120)*np.exp(-T(120/SR)*700),t+q,g*(.6+q)) for q in np.arange(0,d,.012)]
def thunder(t,g=.5): x=T(2.2); n=np.convolve(rng.normal(size=len(x)),np.ones(110)/110,'same'); put(n*7*(np.exp(-2.2*x)+.6*np.exp(-9*abs(x-.55)))*np.minimum(1,x*30),t,g); put(rng.normal(size=int(.25*SR))*np.exp(-T(.25)*18),t,g*.5)
def rain(a,b,g=.05): noise(a,b,g,4)
def buzz(a,b,g=.05): x=T(b-a); f=205+30*np.sin(2*np.pi*3.1*x)+14*np.sin(2*np.pi*7.7*x); p=2*np.pi*np.cumsum(f)/SR; put(np.sign(np.sin(p))*(.6+.4*sin(2.3,x))*np.minimum(1,np.minimum(x,b-a-x)*15),a,g)
def breath(t,g=.12,d=.75): x=T(d); put(np.convolve(rng.normal(size=len(x)),np.ones(20)/20,'same')*4*np.sin(np.pi*x/d)**2,t,g)
def sniff(t,g=.16): [put(np.convolve(rng.normal(size=int(.16*SR)),np.ones(4)/4,'same')*np.linspace(0,1,int(.16*SR))**1.5,t+q,g) for q in (0,.24)]
def hiss(a,b,g=.2): x=T(b-a); put(np.diff(rng.normal(size=len(x)+1))*.7*np.minimum(1,np.minimum(x*60,(b-a-x)*30)),a,g)
def cricket(t,g=.05): [put(sin(4300,T(.05))*np.sin(np.pi*T(.05)/.05),t+q,g) for q in (0,.08,.16)]
def stretch(t,g=.18,d=.45): x=T(d); p=2*np.pi*np.cumsum(170+520*(x/d)**2+20*sin(31,x))/SR; put(np.sign(np.sin(p))*.4*np.sin(np.pi*x/d),t,g)   # wool under strain
def wash(a,b,g=.12,rate=1.5): noise(a,b,g*1.6,30); [splash(q,g*1.1) for q in np.arange(a+.1,b-.3,1/rate)]; x=T(b-a); put((sin(58,x)+.4*sin(116,x))*np.minimum(1,np.minimum(x,b-a-x)*4),a,g)
def spin(a,b,g=.16): x=T(b-a); p=2*np.pi*np.cumsum(60+170*np.minimum(1,x/(b-a)*1.4))/SR; put((np.sin(p)+.5*np.sign(np.sin(p*.5)))*np.minimum(1,np.minimum(x,b-a-x)*5),a,g); [clunk(q,.4) for q in np.arange(a+.2,b,.26)]
def shine(t,g=.07): [put(tone(f,.7,6),t+i*.07,g) for i,f in enumerate((1568,2093,2637,3136))]
s=A('sock'); buzz(s+.3,s+1.9); [breath(s+q) for q in (.05,1.0,1.95)]; put(np.sin(2*np.pi*(1500-1300*T(.35)/.35)*T(.35))*np.exp(-4*T(.35)),s+1.9,.12); clunk(s+2.2,.25); paperfl(s+2.75,.2)
[stretch(s+q,.12) for q in (5.6,6.1,6.6)]; boing(s+6.8,.25); clunk(s+6.95,.35); [breath(q,.07) for q in np.arange(s+7.3,S['sock'][1],1.85)]; z=s1('g1'); raspberry(z+.9,z+1.35,.16); walk(z+1.7,z+2.4,.35,8); munch(z+2.6,z+3.6,.13,.25)
b=A('basket'); [(squeak(b+q,.06,.12,500),clunk(b+q+.05,.25)) for q in (.5,1.0)]; stretch(b+1.65,.16,.3); walk(b+2.2,b+2.9,.4,10); [paperfl(b+q,.2) for q in (3.6,3.75,3.95,5.2,5.38)]; z=s1('s1'); paperfl(z+1.5,.2); z=s1('i2'); [breath(z+q,.08) for q in (.8,2.6)]; ding(z+1.2,.03); pop(z+2.8,.15)
w=A('awake'); birds(w,w+.7,.03); thunder(w+.72,.5); rain(w+.7,s0('k1')-.2,.04); rain(s0('k1')-.2,S['awake'][1],.012); thunder(w+3.0,.35); thunder(w+5.6,.4); [stretch(w+q,.2) for q in (3.1,3.7,4.3,4.9)]; rumble(w+2.4,w+5.3,.2); [boing(w+q,.2) for q in (3.35,3.95,4.55,5.15)]; roar(w+6.6,.9,.22)
z=s0('k1'); noise(s1('k1')+.15,s1('k1')+1.1,.3,30); roar(s1('k1')+.25,.8,.28); z=s1('g2'); whoosh(z+.7,.4); clunk(z+1.05,.8); boing(z+1.1,.25); clunk(z+1.65,.4); roar(z+3.1,1.5,.38); walk(z+3.9,z+4.8,.5,12)
g=A('garage'); walk(g+.1,g+1.7,.5,10); clunk(g+1.75,1.2); [breath(g+q,.1,.5) for q in (2.2,2.8,3.4)]; z=s1('i4'); [clunk(z+q,.6) for q in (.6,.85,1.1,1.35)]; roar(z+1.5,1.2,.3); z=s1('b3'); hiss(z+.25,z+2.3,.17); [cricket(z+q) for q in (3.3,4.7,6.9)]; pop(z+3.1,.22); drip(z+4.2,.1); pop(z+5.8,.2); pop(z+6.4,.2); [squeak(z+q,.05,.15,300) for q in (6.75,7.1,7.4)]
c=A('chase'); rumble(c,c+2.9,.25); [stretch(c+q,.2) for q in (.4,1.0,1.7)]; [boing(c+q,.22) for q in (.65,1.25,1.95)]; gurgle(c+.2,c+2.9,.16); z=s1('i5'); y=s0('g3'); walk(z+.1,y,.45,12); [clunk(q,.55) for q in np.arange(z+.3,y,.5)]; roar(z+.5,1.0,.3); roar(z+2.4,1.0,.3); squeak(y-.35,.12,.3,900)
z=s1('g3'); walk(z+.1,z+.95,.4,10); roar(z+.3,1.0,.3); squeak(z+1.2,.12,.35,700); clunk(z+1.6,.4); munch(z+2.4,z+3.3,.2,.2); put(np.sin(2*np.pi*(190-60*T(1.))*T(1.))*np.sin(np.pi*T(1.))*(1+.3*sin(6,T(1.))),z+3.7,.22); gurgle(z+3.5,z+5.6,.2); munch(z+5.95,z+6.8,.15,.17); walk(z+5.9,z+6.8,.5,12); roar(z+6.0,.9,.28)
l=A('laundry'); walk(l+.1,l+1.6,.5,10); z=s0('s3'); clunk(z+.7,.5); creak(z+.7,z+.95,.05); z=s1('s3'); [clunk(z+q,.6) for q in (.35,.6,.85,1.1)]; roar(z+.3,.9,.28); shine(z+1.9)
z=s1('k3'); whoosh(z+.3,.35); splash(z+1.15,.5); clunk(z+1.3,.7); wash(z+1.35,s0('b4')-.05,.09); z=s1('b4'); click(z+.1,.4); wash(z+.15,z+3.6,.1,3); spin(z+.5,z+3.6,.13); ding(z+3.75,.12); clunk(z+4.2,.4); boing(z+4.35,.3); whoosh(z+4.3,.3); clunk(z+4.95,.3); shine(z+5.0); sniff(z+5.85); whoosh(z+6.3,.3); clunk(z+6.9,.35); munch(z+7.3,z+7.9,.18,.18); gurgle(z+7.9,z+8.2,.15); pop(z+8.75,.35)
t=A('twist'); walk(t+.1,t+1.5,.35); shine(t+.3,.04); creak(t+1.5,t+1.75,.06); paperfl(t+2.3,.15); clunk(t+2.9,.5); z=s0('i6'); paperfl(z+.95,.12); paperfl(z+1.5,.12); z=s1('i6'); [paperfl(z+q,.18) for q in (.1,.3,.5)]; stretch(z+.7,.14,.8); boing(z+1.5,.18); whoosh(z+2.1,.2); [squeak(z+q,.04,.1,1500) for q in (2.9,3.2)]
z=s1('u1'); [heart(z+.6,z+2.5,.5,.35)]
finish()
