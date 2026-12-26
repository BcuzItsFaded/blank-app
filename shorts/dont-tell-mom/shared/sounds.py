"""Everyday sounds for the show, all under the voices, no music. In an episode: sys.path.insert(0,"../shared"); from sounds import *"""
import sys; sys.path.insert(0,"../../kids-shared")
from kit import *
import kit; kit._raw=put; _put=put; FX=.55
def put(a,t,g=1.): _put(a,t,g*FX)   # effects stay under the voices
kit.put=put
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
def bellpress(t,g=.16): put(tone(659,1.2,3.2)+.3*tone(1318,1.2,5),t,g); put(tone(523,1.5,2.8)+.3*tone(1046,1.5,5),t+.42,g)   # front door
def scrub(a,b,g=.07): [put(np.convolve(rng.normal(size=int(.11*SR)),np.ones(2)/2,'same')*np.sin(np.pi*T(.11)/.11),q,g*rng.uniform(.7,1)) for q in np.arange(a,b,.17)]   # toothbrush
def spray(a,b,g=.16): [(click(q,.25),put(np.convolve(rng.normal(size=int(.14*SR)),np.ones(2)/2,'same')*np.exp(-T(.14)*22),q+.03,g)) for q in np.arange(a,b,.3)]
def yawn(t,d=1.7,g=.3):   # a very old, very tired breath: no words, no roar
    x=T(d); f=210+70*np.sin(np.pi*x/d)-60*x/d; p=2*np.pi*np.cumsum(f)/SR; put((np.sin(p)*.35+np.sin(2*p)*.12+np.convolve(rng.normal(size=len(x)),np.ones(9)/9,'same')*.9)*np.sin(np.pi*x/d)**1.3,t,g)
def patter(a,b,g=.5): [step(q+rng.uniform(-.02,.02),g*rng.uniform(.6,1)) for q in np.arange(a,b,.045)]   # four kids at full speed
def cry(n,t,g=.75,sp=1.): x=sf.read(f'{src}/{n}.wav')[0]; kit._raw(np.interp(np.arange(0,len(x)-1,sp),np.arange(len(x)),x),t,g)
def room(a,b,d,wet,sm):
    i,j=int(a*SR),int(b*SR); dry=mix[i:j].copy(); x=T(d); ir=np.convolve(rng.normal(size=len(x)),np.ones(sm)/sm**.5,'same')*np.exp(-6.9*x/d); ir[:int(.006*SR)]=0; ir/=np.sqrt((ir**2).sum())
    L=1<<int(np.ceil(np.log2(len(dry)+len(ir)))); w=np.fft.irfft(np.fft.rfft(dry,L)*np.fft.rfft(ir,L),L)[:len(dry)]; mix[i:j]=dry+w*wet
