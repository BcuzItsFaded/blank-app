"""Soundtrack: voices and sounds from the room, no music. Run from this folder. usage: audio.py <voice_dir> <out_dir>"""
import sys; sys.path.insert(0,"../../kids-shared")
from kit import *
_put=put; FX=.55
def put(a,t,g=1.): _put(a,t,g*FX)   # effects stay under the voices
import kit; kit.put=put
A=lambda n:S[n][0]; s0=lambda n:spans[n][0]; s1=lambda n:spans[n][1]
walk=lambda a,b,g=.35,r=6:[step(q,g) for q in np.arange(a,b,1/r)]
munch=lambda a,b,g=.12,d=.45:[put(rng.normal(size=600)*np.exp(-T(600/SR)*130),q,g) for q in np.arange(a,b,d)]
pop=lambda t,g=.3:put(np.sin(2*np.pi*(500+4000*T(.06))*T(.06))*np.exp(-35*T(.06)),t,g)
def paperfl(t,g=.14): x=T(.16); put(rng.normal(size=len(x))*np.sin(np.pi*x/.16)*(1+.8*np.sign(sin(47,x))),t,g)
def snore(t,g=.22): x=T(.9); put((np.sign(sin(46,x))*.5+np.convolve(rng.normal(size=len(x)),np.ones(14)/14,'same')*2)*np.sin(np.pi*x/.9)**2,t,g); y=T(.6); put(np.sin(2*np.pi*(700-300*y)*y)*np.sin(np.pi*y/.6),t+1.0,g*.25)
def breath(t,g=.12,d=.75): x=T(d); put(np.convolve(rng.normal(size=len(x)),np.ones(20)/20,'same')*4*np.sin(np.pi*x/d)**2,t,g)
def sniff(t,g=.16): [put(np.convolve(rng.normal(size=int(.16*SR)),np.ones(4)/4,'same')*np.linspace(0,1,int(.16*SR))**1.5,t+q,g) for q in (0,.24)]
def stretch(t,g=.18,d=.45): x=T(d); p=2*np.pi*np.cumsum(170+520*(x/d)**2+20*sin(31,x))/SR; put(np.sign(np.sin(p))*.4*np.sin(np.pi*x/d),t,g)   # wool under strain
def shine(t,g=.07): [put(tone(f,.7,6),t+i*.07,g) for i,f in enumerate((1568,2093,2637,3136))]
def jingle(t,n=5,g=.05,gap=.09): [put(sum(tone(f*rng.uniform(.98,1.02),.22,18) for f in (3100,4150,5300)),t+i*gap*rng.uniform(.8,1.2),g*rng.uniform(.6,1)) for i in range(n)]   # sleigh bells, as a sound not a song
def crackle(a,b,g=.05): [put(rng.normal(size=90)*np.exp(-T(90/SR)*900),q,g*rng.uniform(.3,1)) for q in np.sort(rng.uniform(a,b,int((b-a)*5)))]
def tick(a,b,g=.05): [click(q,g) for q in np.arange(a,b,1.)]
def slurp(t,d=.7,g=.25): x=T(d); n=np.convolve(rng.normal(size=len(x)),np.ones(7)/7,'same'); put((n*1.6+np.sin(2*np.pi*(500*x+1100*x*x/d))*.35)*(1+.8*np.sign(sin(34,x)))*np.minimum(1,np.minimum(x*20,(d-x)*30)),t,g)
def poof(t,g=.6): x=T(1.1); put(np.convolve(rng.normal(size=len(x)),np.ones(50)/50,'same')*6*np.exp(-4*x),t,g); drum(t,g)
def squeak(t,g=.05,d=.12,f=700): x=T(d); put(np.sin(2*np.pi*(f*x+900*x*x))*np.sin(np.pi*x/d),t,g)   # shoe on floorboards
def cloth(t,g=.2,d=.35): x=T(d); put(np.convolve(rng.normal(size=len(x)),np.ones(12)/12,'same')*3*np.sin(np.pi*x/d)*(.6+.4*sin(9,x)),t,g)
def smack(t,g=.7): put(rng.normal(size=int(.07*SR))*np.exp(-T(.07)*90),t,g); put(tone(210,.09,45),t,g*.7)
def rip(t,g=.22,d=.24): x=T(d); put(rng.normal(size=len(x))*(.35+.65*(rng.random(len(x))>.55))*np.linspace(.4,1,len(x))*np.minimum(1,(d-x)*60),t,g)
def rustle(a,b,g=.2,n=14): [put(np.convolve(rng.normal(size=int(.09*SR)),np.ones(3)/3,'same')*np.sin(np.pi*T(.09)/.09)*2,q,g*rng.uniform(.4,1)) for q in rng.uniform(a,b,n)]
def glass(t,g=.05): put(tone(2350,.35,14)[:int(.3*SR)]+.5*tone(3710,.35,18)[:int(.3*SR)],t,g)
def bauble(t,g=.09): [glass(t+q,g*k) for q,k in ((0,1),(.22,.6),(.36,.35),(.45,.2))]
def burp(t,g=.4,d=.55): x=T(d); f=105+25*np.sin(np.pi*x/d)-20*x; p=2*np.pi*np.cumsum(f)/SR; put((np.sign(np.sin(p))*.5+np.sin(2*p)*.4)*(.6+.4*np.sign(sin(27,x)))*np.sin(np.pi*x/d)**.7,t,g)
def wind(a,b,g=.05): x=T(b-a); put(np.convolve(rng.normal(size=len(x)),np.ones(90)/90,'same')*9*(.7+.3*sin(.5,x))*np.minimum(1,np.minimum(x,b-a-x)*6),a,g)
def yelp(n,t,g=.75): _put(sf.read(f'{src}/{n}.wav')[0],t,g)   # wordless, so not in the script's line list
crunch=lambda t,g=.3:[put(rng.normal(size=500)*np.exp(-T(500/SR)*160),t+q,g*k) for q,k in ((0,1),(.05,.7),(.11,.8))]
cricket=lambda t,g=.04:[put(sin(4300,T(.05))*np.sin(np.pi*T(.05)/.05),t+q,g) for q in (0,.08,.16)]
E=lambda n:S[n][1]

# the room itself: quiet air, a fire in the evening, a clock at night, a fridge in the kitchen, wind outside
for n in S:
    if n!='black': noise(S[n][0],E(n),.045,150)
crackle(0,E('santa'),.10); noise(0,E('santa'),.05,400)
hum=T(E('kitchen')-A('kitchen')); k9=s1('g4')+.9; h=k9-A('kitchen'); put((sin(60,T(h))+.4*sin(120,T(h)))*.5,A('kitchen'),.03)

# 1 plate
p=A('plate'); cloth(p+.25,.14,.45); squeak(p+.9,.03); squeak(p+1.1,.03); whoosh(p+1.05,.35); smack(p+1.43); cloth(p+1.5,.2,.25); cloth(p+2.05,.12,.15); crunch(p+2.33,.12); whoosh(p+2.1,.2)
cloth(s0('i1')+.4,.08); z=s1('i1'); squeak(z+.2,.02,.1,500); z=s1('s1'); cloth(z+.95,.14); crunch(z+1.15,.08); squeak(z+1.3,.03); crunch(z+2.65,.12); paperfl(z+3.6,.2); jingle(z+3.65,3,.02)
# 2 plan
n=A('plan'); walk(n+.02,n+.95,.55,7); jingle(n+.05,9,.04,.11); rustle(n+1.0,n+1.8,.5,26); clunk(n+1.0,.9); yelp('q1',n+1.02,.8); jingle(n+1.1,8,.05,.08); [bauble(n+1.6+i*.13,.08) for i in range(5)]
z=s1('b1'); rustle(z+.3,z+.62,.45,12); pop(z+.36,.25); glass(z+.62,.06); jingle(z+.4,4,.04)
z=s1('i2'); click(z+.22,.7); x=T(.7); put(np.sin(2*np.pi*(2500*x+1800*x*x))*x/.7*np.minimum(1,(.7-x)*20),z+.5,.012); walk(s1('g2')+.75,s1('g2')+1.5,.3,6); jingle(s1('g2')+.8,6,.025,.11); z=s1('g2'); breath(z+1.35,.06,.35); crunch(z+1.78,.35); munch(z+2.0,E('plan')-.05,.18,.27)
# 3 santa
c=A('santa'); whoosh(c+.1,.3); clunk(c+.9,.8); creak(c+.92,c+1.2,.035); cloth(c+.35,.25,.3); jingle(c+.75,5,.04)
z=s1('i3'); cloth(z+.33,.45,.35); clunk(z+.68,.45); munch(z+1.3,s0('s2')-.1,.09,.28)
z=s1('b2'); [stretch(z+q,.07,.22) for q in (.48,.78)]; whoosh(z+.9,.25); paperfl(z+1.95,.25); crunch(z+3.0,.35); [stretch(z+q,.03,.12) for q in (3.35,3.6)]; crunch(z+3.62,.3); munch(z+3.8,E('santa')-.05,.13,.3); squeak(z+4.15,.015,.05,1900)
# 4 wait
w=A('wait'); wind(w,w+1.55,.13); [jingle(w+q,1,.015) for q in (.4,.9)]; tick(w+1.5,E('wait')-.1,.08)
for j in range(4):
    q=w+1.5+j*1.35; cloth(q+.35,.10,.25); crunch(q+.75,.25); q+1.35<s0('i4')-1.6 and munch(q+1.0,q+1.3,.12,.2)
[snore(w+q,.13) for q in (3.0,4.4,5.8)]; z=s0('i4'); cloth(z-1.6,.2,.3); glass(z-.93,.05)
z=s1('g3'); munch(z+.05,s0('s3')-.35,.1,.2); cloth(s0('s3')-.36,.28,.25); z=s1('s3'); burp(z+.62)
# 5 kitchen
k=A('kitchen'); walk(k+.05,s1('b3')+.1,.42,7); creak(k+.1,k+.3,.04)
land=sorted(q for i in range(7) for m in range(8) for q in [k+(1.1+1.5*m-i*.31)/1.15] if k<q<s1('b3')+.1)
[(clunk(q,rng.uniform(.25,.55)),j%3==0 and glass(q,.04)) for j,q in enumerate(land)]; [whoosh(q-.6,.08) for q in land[::2]]
z=s1('i5'); clunk(z+.05,.35); cloth(z+.45,.12); crunch(z+1.17,.3); put(np.sin(2*np.pi*(420*T(.5)+70*np.sin(2*np.pi*7*T(.5))/7*2))*np.sin(np.pi*T(.5)/.5),z+1.55,.04); clunk(s0('g4')-.12,.3)
z=s1('g4'); cricket(z+.45); cloth(z+1.0,.12); clunk(z+1.28,.6); glass(z+1.3,.05); paperfl(z+1.66,.14); tick(k9,E('kitchen'),.08); cloth(z+2.2,.14,.3); whoosh(z+2.2,.25); smack(z+2.72,.6); cloth(z+2.85,.15,.2)
# 6 night
g=A('night'); tick(g+.1,E('night'),.08); snore(g+.1,.16); snore(g+2.4,.07); u=g+1.3
[(clunk(u+.1+q,.75),jingle(u+.1+q,3,.045)) for q in np.arange(0,1.2,.2)]; glass(u+2.15,.07); [stretch(u+q,.05,.16) for q in (2.3,2.55,2.8)]; whoosh(u+2.75,.2); slurp(u+3.72,.55,.24); slurp(u+4.35,.5,.32); pop(u+4.85,.2); paperfl(u+5.12,.2); [(clunk(u+5.8+q,.6),jingle(u+5.8+q,3,.045)) for q in np.arange(0,.9,.2)]
# 7 morning
m=A('morning'); birds(m-.1,m+1.6,.05); wind(m,m+1.4,.05); snore(m+1.35,.08); gasp(m+2.0,.22); cloth(m+2.3,.3,.35); walk(m+2.7,m+4.2,.5,12); jingle(m+2.7,8,.035,.1); whoosh(m+3.3,.3); clunk(m+3.65,1.0); smack(m+3.65,.4); yelp('q2',m+3.68,.75); clunk(m+3.85,.5); creak(m+3.9,m+4.1,.03)
z=s1('b4'); paperfl(z+.1,.24); z=s1('i6'); clunk(z+.35,.2); glass(z+.37,.05); cricket(z+1.75); glass(z+1.92,.08)
# 8 gifts
f=A('gifts'); [rip(f+q,.2) for q in (.5,.75,1.0,1.25,1.5,1.75)]; pop(f+2.0,.35); whoosh(f+1.9,.4); clunk(f+3.05,.3); shine(f+2.1,.05); 
z=s1('g5')+.35; clunk(z,.2); [rip(z+q,.2) for q in (.6,.82,1.05,1.3,1.5,1.72)]; cloth(z+2.0,.35,.3); poof(z+2.65,.6); clunk(z+2.7,1.0); breath(z+3.2,.1,.5); cloth(z+3.9,.08)
z=s1('s5')+.35; walk(z,z+1.0,.35,6); munch(z+.2,z+1.2,.09,.3); cloth(z+1.4,.16,.7); squeak(z+2.35,.02); cloth(z+3.0,.3,.35); crunch(z+3.3,.15); click(z+4.0,.8)

# everything above happens in a real room: short reflections, brighter off the kitchen tiles
def room(a,b,d,wet,sm):
    i,j=int(a*SR),int(b*SR); dry=mix[i:j].copy(); x=T(d); ir=np.convolve(rng.normal(size=len(x)),np.ones(sm)/sm**.5,'same')*np.exp(-6.9*x/d); ir[:int(.006*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(len(dry)+len(ir)))); w=np.fft.irfft(np.fft.rfft(dry,L)*np.fft.rfft(ir,L),L)[:len(dry)]; mix[i:j]=dry+w*wet
room(0,A('kitchen'),.28,.16,7); room(A('kitchen'),k9,.38,.2,3); room(k9,A('black'),.28,.16,7)
finish()
