"""Soundtrack: voices and sounds from the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../../kids-shared")
from kit import *
_put=put; FX=.55
def put(a,t,g=1.): _put(a,t,g*FX)   # effects stay under the voices
import kit; kit.put=put
mix-=0; i0,i1=[int(q*SR) for q in spans['z1']]; mix[i0:i1]*=.6   # the gnome booms
A=lambda n:S[n][0]; s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.35:[step(q,g) for q in np.arange(a,b,1/6)]
munch=lambda a,b,g=.12,d=.45:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,d)]
def smooch(t,g=.35):   # squeak in, wet pop out
    x=T(.26); put(np.sin(2*np.pi*(900+2600*x)*x)*(x/.26)**2*(.6+.4*sin(38,x)),t,g*.55); y=T(.07); put(np.sin(2*np.pi*(1500-9000*y)*y)*np.exp(-45*y)+rng.normal(size=len(y))*np.exp(-160*y)*.7,t+.26,g*1.3)
def squeak(t,g=.14,d=.22,f=1300): x=T(d); put(np.sin(2*np.pi*(f*x+900*x*x))*np.sin(np.pi*x/d)*(1+.5*np.sign(sin(60,x))),t,g)
def powerup(t,g=.2): x=T(1.5); put(sin(110,x)*(1+.6*np.sign(sin(13,x)))*np.exp(-1.3*x)+np.sin(2*np.pi*(220*x+260*x*x))*np.exp(-2.2*x)*.7,t,g); clunk(t,.5)
def shimmer(a,b,g=.03): x=T(b-a); put(sum(sin(f*(1+.01*sin(.7+i,x)),x) for i,f in enumerate((523,659,988)))*np.minimum(1,np.minimum(x,b-a-x)*2)*(.6+.4*sin(5,x)),a,g)
pop=lambda t,g=.3:put(np.sin(2*np.pi*(500+4000*T(.06))*T(.06))*np.exp(-35*T(.06)),t,g)
def sigh(t,g=.4): x=T(1.0); n=np.convolve(rng.normal(size=len(x)),np.ones(9)/9,'same'); put(n*np.sin(np.pi*x**.6)*np.exp(-1.2*x),t,g)
for n in ('title','play'): birds(*S[n],.022); noise(*S[n],.012,90)
for n in ('house','gnome','walk','pizza','twist'): crickets(*S[n],.012); noise(*S[n],.014,120)
for n in ('bed','garage'): drone(*S[n],(60,119.6),.008); noise(*S[n],.008,90)
walk(A('title')+.9,S['title'][1],.6); munch(A('title')+1.0,S['title'][1],.12,.3)
p=A('play'); squeak(p+1.0,.16,.5,700); [squeak(p+q,.13,.16,1000+i*160) for i,q in enumerate((2.0,2.35,2.7))]; whoosh(p+2.9,.2); step(p+3.2,.8); walk(p+2.2,p+3.55,.5); walk(p+3.9,s0('b1')-.3,.5); munch(p+.6,p+2.0,.07)
smooch(s1('g1')+1.5,.4)
h=A('house'); creak(h+.3,h+1.1,.06); clunk(h+1.6,1.0); [put(rng.normal(size=200)*np.exp(-T(200/SR)*300),h+1.62+i*.06,.2) for i in range(5)]
x=T(1.3); put(np.sign(sin(178,x))*np.sin(np.pi*x/1.3)*(1+.4*sin(7,x)),h+2.5,.018); smooch(h+5.1,.22); gasp(s1('i2')+.95,.4); walk(s1('i2')+.95,s1('i2')+1.4,.5)
q=A('gnome'); walk(q+.1,q+1.9); munch(q+3.5,q+4.9,.09); [squeak(q+o,.15,.13,1500) for o in np.arange(5.0,6.3,.3)]; creak(q+7.8,q+8.7,.03); smooch(q+8.85,.3); G=s0('i3')-1.7; pop(G-.9,.8); clunk(G-.88,.4); powerup(G); shimmer(G+.2,S['gnome'][1],.02); clunk(s1('i3')+2.0,.4)
w=A('walk'); walk(w,s0('x1')+.25,.4); [put(rng.normal(size=1800)*np.exp(-T(1800/SR)*22),w+o,.10) for o in (1.5,2.95)]; e=s1('x1'); munch(e+2.4,e+2.5,.16); owl(e+.6,.05); r=s1('i4'); walk(r+.15,r+.95,.6); walk(r+1.35,r+2.5,.6)
b=A('bed'); ticks(b,b+4,.07,1.0); shimmer(b+4.2,b+7.6,.022); smooch(b+4.6,.16); smooch(b+5.1,.16); [put(tone(300,.08,40),b+7.6+o,.25) for o in (0,.2)]; whoosh(s0('x2')-1.3,.25); z=s1('i5'); whoosh(z,.45); clunk(z+1.0,.7); step(z+1.5,.5); walk(z+.75,z+1.8,.6); smooch(z+3.8,.4); pop(z+4.6,.2)
a=A('garage'); [put(rng.normal(size=1500)*np.exp(-T(1500/SR)*30),a+o,.05) for o in np.arange(.1,1.5,.25)]; munch(a+1.7,s0('s2'),.05); y=s1('b3'); munch(y+.1,y+1.2,.12,.3); ticks(y+1.4,y+5.4,.06,.8); squeak(y+4.0,.05,.4,500)
o=A('pizza'); walk(o+.1,o+1.4); clunk(o+1.5,.35); creak(o+1.55,o+1.7,.03); put(rng.normal(size=600)*np.exp(-T(600/SR)*130),o+4.0,.2); munch(o+4.1,o+5.0,.12,.25); step(o+5.2,.4); walk(o+5.6,o+6.5); shimmer(o+6.7,s0('x3')-1.7,.025)
[noise(o+8.5+i*.24,o+8.62+i*.24,.12,5) for i in range(3)]; c=s0('x3'); munch(c-1.6,c-.8,.2,.17); pop(c-.75,.2); v=s1('x4'); whoosh(v+.4,.3); munch(v+.7,v+1.3,.2,.15)
t=A('twist'); smooch(t+1.0,.3); pop(t+2.05,.4); sigh(t+2.6,.5); clunk(t+5.8,.35); shimmer(t+5.8,s0('i7'),.018); ticks(s1('z1')+.3,s0('i7')-.2,.06,.5); j=s1('g3'); [clunk(j+.7+i/3,.5) for i in range(5)]; walk(j+.7,j+2.2,.5)
smooch(A('black')+.5,.45)
finish()
