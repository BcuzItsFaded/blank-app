# dark medieval folk score + sound design, synthesised, timed to the narration. -> mix_pre.wav (stereo)
import numpy as np, soundfile as sf, json, librosa
from scipy.signal import butter, sosfilt
SR=48000; DUR=138.76; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
L=json.load(open('lines.json')); S=lambda i:L[i]['s']; E=lambda i:L[i]['e']
at=lambda i,w:S(i)+(E(i)-S(i))*L[i]['text'].index(w)/len(L[i]['text'])
def filt(x,f,kind='low',o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def env(pts): p=np.array(pts,float); return np.interp(t,p[:,0],p[:,1])
fx=np.zeros((N,2)); 
def put(x,tm,g=1,pan=0):
    i=int(tm*SR); a=max(0,i); b=min(N,i+len(x)); 
    if b>a: s=x[a-i:b-i]*g; fx[a:b,0]+=s*(1-max(0,pan)); fx[a:b,1]+=s*(1+min(0,pan))
def tt(d): return np.arange(int(d*SR))/SR
def noise(d): return rng.standard_normal(int(d*SR))
def boom(d=2.6,f=46): x=tt(d); return np.sin(2*np.pi*(f*x+18*(1-np.exp(-x*9))/9*3))*np.exp(-x*2.1)+filt(noise(d),260)*np.exp(-x*5)*1.6
def riser(d): x=tt(d); k=(x/d)**2.2; n=noise(d); return (filt(n,900,'high')*k*0.35+np.sin(2*np.pi*(90*x+170*x**2/d))*k*0.3)
def whoosh(d=.45): x=tt(d); return filt(noise(d),[350,2600],'band')*np.sin(np.pi*x/d)**2
def crackle(d): 
    x=np.zeros(int(d*SR)); 
    for _ in range(int(d*26)):
        i=rng.integers(0,max(1,len(x)-2400)); m=rng.integers(200,2300); x[i:i+m]+=rng.standard_normal(m)*np.exp(-np.arange(m)/m*4)*rng.uniform(.2,1)
    return filt(x,1200,'high')
def static(d): return filt(noise(d),[700,4200],'band')*(0.55+0.45*np.sign(np.sin(2*np.pi*7.3*tt(d))+np.sin(2*np.pi*3.1*tt(d))))
def alarm(d): x=tt(d); f=np.where((x%0.9)<0.45,622,466); return filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),1500)*np.minimum(1,x/.2)*np.minimum(1,(d-x)/.4)
def heart(): x=tt(.6); b=lambda o:np.where(x>o,np.sin(2*np.pi*52*(x-o))*np.exp(-(x-o)*17),0); return b(0)+.7*b(.2)
def gun(): x=tt(.9); return noise(.9)*np.exp(-x*26)+filt(noise(.9),700)*np.exp(-x*7)*2+np.sin(2*np.pi*70*x)*np.exp(-x*12)
def scream(d): 
    x=tt(d); f=620+130*np.sin(2*np.pi*6.5*x)*.4+180*np.sin(np.pi*x/d); p=np.cumsum(f)/SR; s=2*(p%1)-1; s=filt(s,[700,1600],'band')+.5*filt(noise(d),[900,2200],'band'); return filt(s,1300)*np.sin(np.pi*np.minimum(1,x/d))**.5
def roar(d): 
    x=tt(d); e=np.minimum(1,x/.18)*np.exp(-np.maximum(0,x-d*.5)*2.2/d*1.6)*np.minimum(1,(d-x)/.25)
    f=88*np.exp(-x*.45)+26+9*np.sin(2*np.pi*5*x); s=2*((np.cumsum(f)/SR)%1)-1; s2=2*((np.cumsum(f*1.51)/SR)%1)-1
    g=.55+.45*np.sin(2*np.pi*(27+5*np.sin(2*np.pi*.8*x))*x); n=filt(noise(d),[180,1700],'band')*2.2
    return np.tanh((filt(s+.7*s2,1500)*1.2+n*.7)*g*2.2)*e+np.sin(2*np.pi*37*x)*e*.7
def tones(fs,a): 
    o=np.zeros((N,2))
    for j,f in enumerate(fs):
        for c in (0,1):
            d=1+(.0022 if c else -.0022)*(1+j%2); o[:,c]+=np.sin(2*np.pi*f*d*t+j)+.45*np.sin(4*np.pi*f*d*t)+.2*np.sin(6*np.pi*f*d*t+.4)
    return o*a[:,None]/len(fs)


P=lambda n:440*2**((n-69)/12)
mus=np.zeros((N,2))
def pm(x,tm,g=1,pan=0):
    i=int(tm*SR); a=max(0,i); b=min(N,i+len(x))
    if b>a: s=x[a-i:b-i]*g; mus[a:b,0]+=s*(1-max(0,pan)); mus[a:b,1]+=s*(1+min(0,pan))
def strg(ns,a,b,g,rise=1):
    d=b-a; x=tt(d)
    for j,n in enumerate(ns):
        o=np.zeros(len(x))
        for q in (-.004,0,.0045): o+=2*((P(n)*(1+q)*x+j*.31+q*90)%1)-1
        pm(filt(o,1400)/3*(x/d if rise else np.minimum(1,x/.8))*np.minimum(1,(d-x)/.25),a,g,(-.5,.5,-.2,.2)[j%4])
def bell(n,d=1.8,det=0.0): x=tt(d); f=P(n+det); return (np.sin(2*np.pi*f*x)+.45*np.sin(2*np.pi*f*3.01*x)*np.exp(-x*7)+.2*np.sin(2*np.pi*f*5.43*x)*np.exp(-x*12))*np.exp(-x*2.8)*np.minimum(1,(d-x)/.1)

D=36.71
def pluck(n,tm,g=.3,p=0,d=2.4):   # karplus-strong lute/harp
    f=P(n); L_=max(2,int(SR/f)); m=int(d*SR); b=filt(noise(L_/SR+.001)[:L_],5200); o=np.zeros(m); buf=b.copy(); k=0
    while k<m:
        e=min(L_,m-k); o[k:k+e]=buf[:e]; buf=.996*(.5*buf+.5*np.roll(buf,1)); k+=L_
    o/=np.abs(o).max()+1e-9; pm(o*np.minimum(1,(d-tt(d)[:m])/.3),tm,g,p)
def flute(n,tm,d,g): x=tt(d); f=P(n)*(1+.006*np.sin(2*np.pi*5.2*x)*np.minimum(1,x/.4)); p=2*np.pi*np.cumsum(f)/SR; pm((np.sin(p)+.22*np.sin(2*p)+.08*np.sin(3*p)+.05*filt(noise(d),[900,3500],'band'))*np.minimum(1,x/.09)*np.minimum(1,(d-x)/.15),tm,g,.15)
def cello(n,tm,d,g,p=0): x=tt(d); f=P(n)*(1+.005*np.sin(2*np.pi*4.8*x)*np.minimum(1,x/.6)); q=np.cumsum(f)/SR; s=2*(q%1)-1; pm(filt(s,1100)*np.minimum(1,x/.25)*np.minimum(1,(d-x)/.35),tm,g,p)
def drum(tm,g=1,f=62): x=tt(.9); pm(np.sin(2*np.pi*(f*x+5*(1-np.exp(-x*22))))*np.exp(-x*5)+filt(noise(.9),420)*np.exp(-x*16),tm,g,rng.uniform(-.3,.3))
def march(a,b,g,st=.36):
    k=a; i=0
    while k<b: drum(k,g*(1 if i%8 in (0,3,6) else .3),50 if i%8==0 else 68); k+=st; i+=1
def bow(tm,g=.9,p=-.2):
    x=tt(.5); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*r) for f,r in ((172,14),(344,20),(517,30)))+filt(noise(.5),[1200,5000],'band')*np.exp(-x*60),tm,g,p); y=tt(.55); put(filt(noise(.55),[900,4200],'band')*np.exp(-((y-.16)/.12)**2),tm+.03,g*.9,.3)
def creak(tm,d,g): x=tt(d); put(filt(np.sign(np.sin(2*np.pi*np.cumsum(38+30*x/d)/SR))*rng.uniform(.6,1,len(x)),[300,1400],'band')*(x/d),tm,g,-.2)
def thud(tm,g): x=tt(.4); put(np.sin(2*np.pi*(90*x))*np.exp(-x*16)+filt(noise(.4),900)*np.exp(-x*22)*1.4,tm,g)
def dig(tm,g=.6): x=tt(.5); put(filt(noise(.5),[500,3400],'band')*np.exp(-x*11)+.5*np.sin(2*np.pi*1450*x)*np.exp(-x*30),tm,g,.2); put(filt(noise(.5),[250,1600],'band')*np.sin(np.pi*x/.5)**2,tm+.42,g*.6,-.2)
def thunder(tm,g,d=3.4): x=tt(d); put(np.tanh(filt(noise(d),240)*(np.exp(-x*1.3)+.6*np.exp(-((x-.7)/.35)**2))*5)*np.minimum(1,x/.02),tm,g)
def rainb(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[1500,7000],'band')*np.minimum(1,x/.4)*np.minimum(1,(d-x)/.3),a,g)
def waves(a,b,g): d=b-a; x=tt(d); put(filt(noise(d),[200,1400],'band')*(.35+.65*np.sin(np.pi*x/3.6)**2)*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.4),a,g)
def flames(a,b,g): d=b-a; put(crackle(d),a,g,.3); x=tt(d); put(filt(noise(d),[90,500],'band')*(.7+.3*np.sin(2*np.pi*.7*x))*np.minimum(1,x/.3)*np.minimum(1,(d-x)/.3),a,g*1.4)
def cbell(tm,g,f=196): x=tt(4.5); put(sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in ((.5,.5,.5),(1,1,.8),(1.19,.6,1.1),(1.5,.4,1.4),(2,.5,1.8),(2.74,.25,2.8))),tm,g,.3)
def hearts(a,b,g,T0,T1):
    k=a
    while k<b: put(heart(),k,g); k+=T0+(T1-T0)*(k-a)/(b-a)
def birds(tm,g):
    for i in range(7): x=tt(.12); put(np.sin(2*np.pi*(2600+900*np.sin(np.pi*x/.12))*x)*np.sin(np.pi*x/.12),tm+i*rng.uniform(.12,.4),g,rng.uniform(-.7,.7))
def crow(tm,g): x=tt(.34); s=2*((np.cumsum(560-190*x/.34)/SR)%1)-1; put(filt(s*(.6+.4*np.sign(np.sin(2*np.pi*74*x))),[700,2600],'band')*np.sin(np.pi*x/.34),tm,g,.4)
HERO=[69,74,76,77,76,74,72,74,69,72,74,76,77,79,81,81]; FOLK=[62,65,69,67,65,64,62,60,62,65,67,69,72,69,65,62]
def heroic(a,b,g=.26,st=.27):
    k=a; i=0
    while k<b-.1:
        flute(HERO[i%16],k,st*1.02,g*.55)
        for q,n in ((0,50),(.5,57),(1,62)): 
            if q<1 or i%2: pluck(n+(5 if (i//4)%4==2 else 0),k+q*st*.5,g*.8,.3*np.sin(i),1.2)
        if i%2==0: drum(k,.32*g/.26,80)
        k+=st; i+=1
def folk(a,b,g=.3,st=.42,up=0,j=0):
    k=a; i=j
    while k<b-.1:
        pluck(FOLK[i%16]+up,k,g,.4*np.sin(i)); 
        if i%4==0: pluck((38,41,36,38)[(i//4)%4]+up+12,k,g*.8,-.2,3.2)
        k+=st; i+=1
stl=at(0,'stole'); tf=at(1,'terrifying'); mu=at(1,'Robin Hood')-.05; md=at(1,'murderer'); rvn=at(4,'revenge'); kl=S(5); bu=at(5,'buries'); ct=at(5,'countless')
hn=at(12,'Hendrie'); wn=at(12,'warning'); bn=at(14,'burning'); lv=at(14,'leaving'); sb=at(16,'Sister'); hr=at(17,'Randolph'); ma=at(18,'his daughter'); sv=at(19,'teaching'); gg=at(22,'Guy'); br=at(26,'burned'); vc=at(27,'one of')
lt=at(29,'let him'); he=at(32,'heroic'); rl=at(33,'release')+.25; rd=at(34,'Robin'); im=E(36)+.45
dark=env([(0,.05),(S(1),.1),(tf,.9),(mu,1.2),(E(2),1.1),(S(3),.6),(rvn,.9),(kl,1.2),(E(5),.8),(S(6),.4),(S(8),.5),(S(9),.9),(S(10),.35),(S(11),.7),(S(12),.9),(hn,1.2),(E(13),.7),(bn,1.2),(E(14),.9),(S(15),.4),(E(17),.4),(S(18),.7),(S(19),.12),(E(20),.2),(S(21),1),(S(22),.6),(S(23),.9),(S(24),.4),(S(25),.8),(br,1.3),(E(26)+.05,.9),(S(27),.25),(vc,.9),(S(28),.8),(S(29),.6),(E(31),.6),(S(32),.25),(he,.05),(S(33),.1),(rd,.1),(S(35),.4),(S(36),.1),(DUR,0)])
mus+=tones([D,D*1.5,D*2,D*2*1.0595],dark*.8)*(1+.2*np.sin(2*np.pi*.11*t))[:,None]; mus+=(filt(rng.standard_normal(N),80)*dark)[:,None]*.7
wind=env([(0,0),(tf,.1),(mu,.6),(E(7),.6),(S(8),.3),(E(13),.4),(S(14),.1),(S(18),.5),(S(19),.15),(S(21),.4),(S(22),.08),(S(33)-.2,.08),(S(33),.35),(rd,.35),(rd+.3,.05),(S(35)-.3,.4),(S(36)-.2,.05),(DUR,0)]); fx+=(filt(rng.standard_normal(N),[180,900],'band')*wind*(.6+.4*np.sin(2*np.pi*.17*t)))[:,None]*.16
# s1
bow(.12,1.1,-.5); heroic(.4,tf-.1); flames(tf-.1,mu,.45)
for i,n in enumerate((69,68,66,63)): flute(n,tf-.05+i*.28,.34,.10)
thunder(mu,1.5); put(boom(),mu,1.4); rainb(mu,E(1)+.2,.10); thunder(md,1.2); cello(38,mu,E(1)-mu+.3,.3); cello(45,md,1.4,.22); march(S(2),E(2)+.3,.9,.33); cello(38,S(2),1.6,.25); cello(39,S(2)+1.5,1.4,.27); flames(S(2),E(2)+.2,.25)
# s2
folk(S(3),E(3)+.1,.26,.52); crow(S(3)+.4,.3); crow(S(3)+.9,.25); flames(S(3),E(3)+.2,.16); put(boom(),at(3,'1247'),.6)
cello(50,S(4),2.2,.2); cello(51,rvn-1.6,2.6,.24); x=tt(.6); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*6) for f in (2100,3340,4720)),rvn-.4,.22); hearts(rvn-1.4,kl+.2,.9,.6,.42)
creak(kl-.45,.65,.35); bow(kl+.25,1.3); put(boom(),kl+.3,1.3)
for i in range(6): crow(kl+.5+i*.14,.16)
rainb(bu,E(5)+.1,.07)
for i in range(3): dig(bu+.1+i*1.2,.9)
cello(38,bu,E(5)-bu+.2,.24); cello(41,ct,1.8,.2); put(boom(),ct,1.0); cbell(ct,.18,147)
for i in range(3): thud(S(6)+.2+i*.5,.5)
cello(45,S(6),1.8,.2); pluck(50,S(7),.4); pluck(57,S(7)+.05,.36); pluck(65,S(7)+.1,.34); put(boom(),S(7),.9)
# s3
folk(S(8),E(8),.24,.44,0,4); flames(S(8),E(8)+.1,.22); march(S(9)-.05,E(9)+.2,1.2,.27); cello(38,S(9),1.4,.3); cello(41,S(9)+1.3,1.5,.3)
for i in range(4): bow(S(9)+.35+i*.667,.6,-.4)
for i in range(7): x=tt(.4); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*13) for f in rng.uniform(900,3600,4)),S(9)+.6+i*.33,.12,rng.uniform(-.7,.7)); thud(S(9)+.7+i*.33,.4)
for i,n in enumerate((62,65,69,74)): pluck(n,S(10)+i*.3,.3); flute(n+12 if i==3 else n+7,S(10)+i*.42,.6,.07)
cello(50,S(11)-.05,1.6,.26); cello(53,S(11)-.05,1.6,.2); rainb(S(11)-.1,E(11)+.2,.09); cbell(S(11),.22,165)
hearts(S(12),hn,1.0,.7,.45); creak(hn-1.1,1.1,.4); strg((38,44,50,51),S(12),hn,.2); bow(hn,1.7,-.3); put(boom(),hn,1.5); cello(37,hn+.1,2.0,.32)
x=tt(1.6); put(filt(noise(1.6),[700,3800],'band')*np.sin(np.pi*x/1.6)**2,wn-.1,.4,.1); cello(36,S(13)-.3,1.7,.26); pluck(74,S(13)+.05,.22); pluck(70,S(13)+.45,.2)
# s4
march(S(14),E(14),1.1,.31); flames(S(14)-.1,E(14)+.7,.7); put(boom(),bn,1.3); cello(38,S(14),2.2,.3); cello(44,S(14)+2,2.4,.3); hearts(lv,E(14)+.4,1.0,.6,.95)
waves(S(15)-.3,E(17)+.2,.34); cbell(S(15)+.6,.3); cbell(S(15)+2.6,.26); cbell(sb,.22,262)
for i,n in enumerate((57,62,64,69,65,64,62,57)): pluck(n,S(15)+i*.46,.24,.3*np.sin(i))
for i,n in enumerate((69,72,74,72,69)): flute(n,S(16)+i*.62,.7,.07)
strg((50,57,62,65),S(16),E(16)+.2,.10,0); folk(S(17),hr-.1,.2,.5,0,8); pluck(50,hr,.35); pluck(56,hr+.04,.33); cello(44,hr,1.2,.2)
# s5
rainb(S(18)-.1,E(18)+.1,.11); cello(50,S(18),2.0,.26); cello(46,ma-.1,2.2,.24); cbell(S(18)+.2,.2,165); birds(S(19)+.1,.10); birds(S(19)+2.2,.08); folk(S(19),E(20)-.2,.3,.36,0,0); strg((50,57,62,69),S(19),E(20),.12,0)
for i in range(2): bow(sv+1.05+i*1.7,.5,.1); thud(sv+1.2+i*1.7,.45)
for i,n in enumerate((74,77,76,74,72,69)): flute(n,S(20)+i*.55,.62,.075)
creak(at(20,'protect')-.3,.9,.25); strg((38,44,50,51,57),S(21)-.1,E(21)+.35,.3); march(S(21),E(21)+.2,.8,.34); put(boom(),at(21,'catch'),1.2)
# s6
flames(S(22),E(24),.08); breathx=tt(1.4)
for i in range(3): put(filt(noise(1.4),[300,1500],'band')*np.sin(np.pi*breathx/1.4)**2,S(22)+.1+i*1.7,.28,-.3)
cello(43,S(22),2.4,.2); put(boom(),gg,1.2); cello(44,gg,1.6,.26); strg((38,50,51),S(23),E(23)+.2,.2); hearts(S(23),E(23),.8,.9,.6); put(boom(),at(23,'never'),1.0)
for i,n in enumerate((62,60,57,56)): pluck(n,S(24)+i*.5,.28)
strg((38,44,50,56,57),S(25),E(25)+.25,.28); flames(S(25)+.3,S(26),.22); put(riser(2.2),br-2.2,.7); put(boom(),br,1.6); flames(S(26)-.1,E(26)+.05,.85); cello(38,br,E(26)-br,.34); cello(39,br+.1,E(26)-br-.1,.3)
pluck(62,vc,.26); cello(38,vc,1.6,.26); cello(45,vc+.05,1.6,.2)
# s7: slowing heartbeat + mournful strings
hearts(S(28),E(31)+.1,1.25,.72,1.75); x=tt(.7); put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*5) for f in (2100,3340,4720)),S(28)+.2,.2); strg((38,45,51),S(28),at(28,'revenge')+.3,.2)
LAM=[(62,1.5),(60,1.0),(57,1.5),(58,1.2),(57,1.0),(53,1.6),(55,1.2),(52,1.2),(50,2.0)]; k=S(29)-.1; i=0
while k<E(31)-.3: n,d=LAM[i%9]; cello(n,k,d*1.12,.24,.15); cello(n-(12 if i%2 else 9),k,d*1.12,.15,-.25); k+=d; i+=1
strg((38,45,50,53),S(29),E(31)+.2,.10,0)
# s8
folk(S(32),he-.2,.26,.46,0,0); waves(S(32),he,.14); heroic(he-.15,E(32)+.1,.24); waves(S(33)-.1,E(33)+.4,.26); strg((50,57,62,65,69),S(33),rl+.1,.18); creak(rl-1.0,.95,.35); bow(rl,1.7,-.1); put(boom(),rl,.8)
x=tt(2.0); put(filt(noise(2.0),[600,3200],'band')*np.sin(np.pi*x/2.0)**1.4*(.8+.2*np.sin(2*np.pi*13*x)),rl+.1,.55,.2); flute(81,rl+.35,1.6,.09); put(heart(),rd,1.0); put(filt(noise(.5),[400,1800],'band')*np.sin(np.pi*tt(.5)/.5)**2,rd+.4,.3)
waves(S(35)-.2,E(35)+.5,.24); cbell(S(35),.3,165); cello(50,S(35)-.1,1.6,.2)
heroic(S(36)-.15,im-.1,.28,.255); strg((50,57,62,66,69,74),S(36)-.1,im+.3,.26); 
for i in range(3): drum(at(36,'lives')+i*.42,1.0,58)
bow(im-.35,.9,-.4); thud(im,1.6); put(boom(),im,1.3)
for n in (38,50,57,62,66): pluck(n,im,.4,0,1.6)
for tm,d in [(mu,1.0),(kl+.25,.6),(hn,.9),(bn,.8),(at(21,'catch'),1.0),(gg,.6)]: put(riser(d),tm-d,.45)
evs=json.load(open('ev.json')); last={}
for e in evs:
    k=e['type']; 
    if k=='whoosh': put(whoosh(),e['t']-.12,.5,rng.uniform(-.5,.5))
    elif k=='hit' and e['t']-last.get(k,-9)>.12: z=tt(.22); put(np.sin(2*np.pi*(90+160*np.exp(-z*60))*z)*np.exp(-z*22)+filt(noise(.22),2500)*np.exp(-z*60)*.5,e['t'],.5)
    elif k=='pop': z=tt(.12); put(np.sin(2*np.pi*(300+500*z/.12)*z)*np.exp(-z*32),e['t'],.25)
    last[k]=e['t']
# ---- hard silence at the end, tiny room reverb on fx
ir=noise(1.3)*np.exp(-tt(1.3)*5.5); ir/=np.sqrt((ir**2).sum()); from scipy.signal import fftconvolve
for c in (0,1): fx[:,c]+=.28*fftconvolve(fx[:,c],np.roll(ir,c*37))[:N]

for c in (0,1): mus[:,c]+=.16*fftconvolve(mus[:,c],np.roll(ir,c*53))[:N]
def hush(a,b,k=8):
    i,j=int(a*SR),int(b*SR); g=np.exp(-np.arange(j-i)/SR*k)[:,None]; mus[i:j]*=np.exp(-np.arange(j-i)/SR*30)[:,None]; fx[i:j]*=g
hush(E(26)+.05,S(27)-.02,16); hush(rd+.55,S(35)-.3,6); hush(im+.25,DUR-.02,3)
fo=np.clip((DUR-t)/.5,0,1)[:,None]; mus*=fo; fx*=fo
v,_=librosa.load('voice.wav',sr=SR); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
sp=np.zeros(N,bool)
for l in L: sp[int((l['s']-.05)*SR):int((l['e']+.08)*SR)]=True
vr=rms(voice[sp]); ker=np.ones(int(.18*SR))/int(.18*SR); duck=np.convolve(sp.astype(float),ker,'same')
mus*=(vr/rms(mus)*10**(-6/20)*(1-duck*.55))[:,None]
fx*=(vr/rms(fx)*10**(-7/20)*(1-duck*.5))[:,None]
mix=voice[:,None]*1.0+mus+fx; mix=np.tanh(mix/np.abs(voice).max()*.8)/.8
mix/=np.abs(mix).max()/.95; sf.write('mix_pre.wav',mix.astype(np.float32),SR)
bed=(mus+fx).mean(1); print('bed under voice dB',round(20*np.log10(rms(bed[sp])/vr),1),'gaps',round(20*np.log10(rms(bed[~sp])/vr),1),'n',N)
