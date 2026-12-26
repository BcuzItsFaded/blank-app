"""Soundtrack: voices and sounds from the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../../kids-shared")
from kit import *
_put=put; FX=.55
def put(a,t,g=1.): _put(a,t,g*FX)   # effects stay under the voices
import kit; kit.put=put
cry=lambda n,t,g=.55:_put(sf.read(f'{src}/{n}.wav')[0],t,g)   # screams from EXTRA in script.py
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
def schoolbell(t,g=.06): x=T(1.3); put((sin(1180,x)+.7*sin(1770,x))*(sin(19,x)>0)*np.minimum(1,(1.3-x)*5),t,g)
for n in ('hall','chase'): noise(*S[n],.012,120)
for n in ('title','enter','lid','nugget','feast','mess'): drone(*S[n],(60,119.6),.008); [drip(q,.07) for q in np.arange(S[n][0]+.7,S[n][1]-.3,1.9)]
a=A('title'); [drip(a+q,.2) for q in (.4,1.0,1.6)]
h=A('hall'); clunk(h+1.0,1.0); walk(h+1.05,h+1.75,.6); boing(h+1.75,.3); whoosh(h+1.7,.3); clunk(h+2.15,.8); walk(h+2.6,h+3.3,.5); q=s1('s1'); munch(q+.9,q+2.0,.14,.3)
e=A('enter'); walk(e+.1,e+2.5,.3); flush(e+3.2); walk(e+5.3,e+6.1,.3); gurgle(s0('v1')-.3,s1('v1')+.1,.12); whoosh(s1('v1')+.1,.25); clunk(s1('v1')+.25,.3)
l=A('lid'); creak(l+1.0,l+2.9,.09); gurgle(l+3.5,l+5.0,.2); splash(l+4.6,.25); drip(s1('v3')+.5,.2)
n=A('nugget'); smooch(n+1.2,.3); whoosh(n+2.5,.35); splash(n+3.15,.2); munch(n+3.3,n+4.5,.2,.17); x=T(.35); put(np.convolve(rng.normal(size=len(x)),np.ones(5)/5,'same')*np.exp(-9*x),n+5.42,.7); pop(n+5.42,.5); splash(n+5.86,.18); clunk(n+5.86,.3)
z=s1('v5'); ding(z+.75,.05); pop(z+2.35,.25)
f=A('feast'); [paperfl(q) for q in np.arange(f+.1,s0('i3')-.1,.21)]; munch(f+.3,s0('i3')-.1,.13,.17); [paperfl(q,.07) for q in np.arange(s0('i3'),s1('b3')+.8,.4)]; k=s1('b3')
rumble(k+.9,k+5.6,.24); [clunk(k+q,.6) for q in (1.5,1.9,2.2)]; [boing(k+q,.4) for q in (2.4,3.0,3.6,4.2)]; roar(k+4.4,1.2,.3); rumble(s0('v6'),s1('v6')+.2,.25); walk(s1('v6')+.5,S['feast'][1],.6,9)
c=A('chase'); walk(c+.2,c+2.0,.6,9); [clunk(c+q,.6) for q in (1.45,1.65,1.85)]; clunk(c+2.0,1.0); put(rng.normal(size=int(.6*SR))*np.exp(-T(.6)*7),c+2.0,.3); roar(c+2.15,.85,.42)
walk(c+3.0,c+8.2,.45,12); [clunk(q,.55) for q in np.arange(c+3.1,c+8.1,.67)]; roar(c+3.6,.9,.28); roar(c+6.3,1.0,.3); munch(c+5.2,c+6.3,.13,.3); [paperfl(c+q,.2) for q in (4.3,4.6,6.3,6.6)]
[cry(n,c+q) for n,q in (('q1',2.95),('q2',3.7),('q3',4.6),('q1',5.4),('q2',6.9))]; squeak(c+8.2,.22,.4,900); squeak(c+9.1,.08,.3,400); clunk(c+9.6,.5); whoosh(c+10.8,.4); clunk(c+11.6,.7); munch(c+11.62,c+11.85,.2,.1); x=T(.3); put(np.sin(2*np.pi*(240-420*x)*x)*np.exp(-6*x),c+11.95,.6); x=T(1.0); put(np.sin(2*np.pi*(190-60*x)*x)*np.sin(np.pi*x)*(1+.3*sin(6,x)),c+13.0,.3); clunk(c+14.3,1.1); rumble(c+14.3,c+14.7,.5)
[snore(q) for q in np.arange(c+14.8,s1('s3')+1.0,2.1)]; w=s1('s3'); raspberry(w+1.2,w+2.95,.16); pop(w+3.0,.4); clunk(w+3.05,.4)
m=A('mess'); noise(m,S['mess'][1],.05,18); walk(m+1.5,m+2.7,.45); splash(m+3.1,.4); noise(m+3.1,m+4.1,.3,10); p=s1('p1'); whoosh(p+.2,.25); [(whoosh(p+q-.1,.22),pop(p+q+.15,.25)) for q in (.95,1.12,1.3,1.55)]; creak(p+2.0,p+2.3,.06); clunk(p+2.3,.6); splash(s1('g3')+.9,.3)
o=A('morning'); birds(*S['morning'],.03); walk(o+.2,o+1.7,.3); gurgle(o+1.9,o+2.3,.12); gurgle(o+2.6,o+2.9,.12); zipper(o+3.8); creak(o+4.4,o+4.6,.03); pop(o+5.2,.2); gurgle(o+5.3,o+5.8,.1); gurgle(s0('v8')-.35,s0('v8'),.15)
flush(A('black')+.12,.4)
finish()
