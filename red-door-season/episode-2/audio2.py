import numpy as np,wave,json
J=json.load(open('tl.json'));sr=48000;TT=110.4;n=int(sr*TT);t=np.arange(n)/sr;R=np.random.default_rng(9);M=np.zeros((n,2));V=np.zeros((n,2))
A=[a for a,_ in J['shots']];s=lambda k:A[k-1]
def add(a,x,g=1,pan=0,B=None):
    B=M if B is None else B;i=int(a*sr);x=x[:max(0,n-i)];B[i:i+len(x),0]+=x*g*(1-max(0,pan));B[i:i+len(x),1]+=x*g*(1+min(0,pan))
def noise(d,lo,hi):
    m=int(d*sr);F=np.fft.rfft(R.standard_normal(m));f=np.fft.rfftfreq(m,1/sr);F*=np.exp(-(f/hi)**4)*(1-np.exp(-(f/lo)**4));x=np.fft.irfft(F,m);return x/np.abs(x).max()
T=lambda d:np.arange(int(d*sr))/sr
env=lambda *p:np.interp(t,[a for a,_ in p],[b for _,b in p])
add(0,noise(TT,120,700)[:n]*(.6+.4*np.sin(t*1.3))*env((0,1),(s(3)-.3,1),(s(3),.25),(TT,.25)),.055)
dr=sum(np.sin(2*np.pi*f*t+np.sin(t*k)) for f,k in((55,.7),(58.3,.5),(82.4,.9),(110.6,1.1)))/4
add(0,dr*env((0,.5),(s(3),.25),(s(4),.1),(s(6),.25),(s(7),.8),(s(9),.9),(s(11),.4),(s(12)+2.9,1.2),(s(14),.6),(s(15),.9),(s(16)+4.4,1.2),(s(17),.05),(s(18)+5.5,.4),(s(19),.4),(s(19)+7,1),(TT-.9,.8),(TT-.8,0)),.30)
def tick(a,b,step,g=.1,rev=False):
    k=0
    while a+k*step<b:
        e=np.exp(-T(.05)*110);x=noise(.05,1500,6000)*(e[::-1] if rev else e);add(a+k*step,x,g*(1 if k%2 else .7),-.3);k+=1
tick(s(3),s(4),.5);tick(s(6),s(7),.5);tick(s(7),s(9),.5,.08);tick(s(9),s(10),.25,.2,True);tick(s(10),s(11),.4,.07,True);tick(s(11),s(12)+2.9,.8,.09,True);tick(s(15),s(16)+1.2,.18,.08,True);tick(s(17),s(17)+3,.6,.05);tick(s(19),TT-1,1,.1,True)
def box(a,f,g=.09,p=-.2):
    q=T(1.8);add(a,(np.sin(2*np.pi*f*q)+.4*np.sin(2*np.pi*f*3.01*q))*np.exp(-q*3.2),g,p)
mel=[659,784,622,740,587,659,494,622,659,784,880,740,784,659,587,494];bass=[165,196,156,185]
def tune(a,b,step,g=.07,det=1,rev=False):
    k=0
    while a+k*step<b:
        box(a+k*step,mel[(-k if rev else k)%16]*det,g)
        if k%4==0:box(a+k*step,bass[k//4%4]*2*det,g*.8,.3)
        k+=1
tune(s(2)+2.6,s(4)-.3,.62,.06);tune(s(4),s(6)-.3,.42,.08);tune(s(10),s(11)+4,.6,.07,.97,True);tune(s(14),s(15)-.3,.5,.07,.95);tune(s(18)+1.5,s(18)+5.5,.8,.05);tune(s(19),s(19)+5.4,.72,.08)
def steps(a,b,w,g=.13):
    k=1
    while a+k*np.pi/w<b:add(a+k*np.pi/w-.05,noise(.11,300 if a>12 else 900,3500)*np.exp(-T(.11)*38),g);k+=1
for a in[(0,3,18),(s(2)+3,s(2)+4.4,11),(s(4)+2.9,s(4)+4.4,12),(s(6)+5.4,s(7),9),(s(15),s(15)+2.2,18),(s(17)+1.2,s(17)+3.6,10)]:steps(*a)
def creak(a,d=.75,g=.08):
    q=T(d);ph=2*np.pi*np.cumsum(150+90*q+45*np.sin(q*17))/sr;add(a,np.sign(np.sin(ph))*np.sin(ph*4.1)*np.sin(np.pi*q/d)*(.5+.5*np.sin(q*88)),g)
def slam(a,g=.6):
    q=T(.7);add(a,np.sin(2*np.pi*(52*q+6*(1-np.exp(-q*25))))*np.exp(-q*9),g);add(a,noise(.25,80,1400)*np.exp(-T(.25)*25),g*.7)
creak(s(2)+.6);slam(s(3)-.15,.6);slam(s(4)+4.4,.5);creak(s(6)+4.6,1,.07);creak(s(12)+.5,1.9,.07);creak(s(19)+6.4,1,.09);slam(s(19)+5.6,.6)
for k in range(9):add(s(5)+.6+k*.25,noise(.15,900,6000)*np.exp(-T(.15)*25),.14,.3*(-1)**k)   # calendar pages
for k in range(3):add(s(14)+.9+k*.9,noise(.5,1500,8000)*np.sin(np.pi*T(.5)/.5),.07)          # faces wiped away
# telephone
r=0
while r<4:
    q=T(.8);add(s(17)+r,(np.sin(2*np.pi*1180*q)+np.sin(2*np.pi*1490*q))*(np.sin(2*np.pi*20*q)>0)*np.exp(-q*1.2),.06,-.4);r+=1.3
add(s(17)+4,noise(.06,400,3000)*np.exp(-T(.06)*60),.3)
q=T(8.3);add(s(18)+.3,noise(8.3,600,3800)*(.6+.4*np.sin(q*3.1)*np.sin(q*7.7)),.05)
for a,b in((s(7)+5.5,s(8)+.9),(s(12)+.4,s(12)+3),(s(13)+3,s(14)),(s(15)+2.4,s(16)+1.2),(s(19)+5.8,TT-.95)):
    q=T(b-a);u=q/(b-a);ph=2*np.pi*np.cumsum(220*2**(u*1.2))/sr;add(a,(np.sin(ph)+np.sin(ph*1.06)+.6*np.sin(ph*1.51))*u**2*(.8+.2*np.sin(2*np.pi*11*q)),.06)
for a,d,p in J['G']:
    q=T(d);x=noise(d,500,9000)*(np.sin(2*np.pi*31*q)>-.3)+.5*np.sign(np.sin(2*np.pi*(90+400*(np.floor(q*24)%3))*q));add(a,x*np.sin(np.pi*np.clip(q/d,0,1))**.5,.14*p)
    if p>=.9:
        q=T(1.2);add(a,np.sin(2*np.pi*(38*q+9*(1-np.exp(-q*14))))*np.exp(-q*4),.55*p)
q=T(.5);add(TT-.95,np.sin(2*np.pi*np.cumsum(5200*np.exp(-q*14)+60)/sr)*np.exp(-q*12),.2)
M*=env((0,1),(TT-.4,1),(TT,0))[:,None]
act=np.zeros(n)
for name,a in J['VO']:
    w=wave.open(f'../kokoro/e2/{name}.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;r=w.getframerate();x=np.interp(np.arange(int(len(x)/r*sr))/sr,np.arange(len(x))/r,x)
    x=x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.15
    if name=='sorry':                       # telephone band, broken up
        F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);F*=(f>450)*(f<2600);x=np.fft.irfft(F,len(x))*1.5;x=np.tanh(x*4)*.2*(.75+.25*np.sign(np.sin(2*np.pi*13*np.arange(len(x))/sr)));add(a,x,1,0,V);add(a+.3,x,.35,.6,V);add(a+.55,x,.2,-.6,V)
    elif name in('c3','d2'):                # the family: low and high together
        lo=np.interp(np.arange(0,len(x),.8),np.arange(len(x)),x);add(a,x,.8,0,V);add(a,lo,.6,-.4,V)
        if name=='d2':add(a,np.interp(np.arange(0,len(x),.66),np.arange(len(x)),x),.5,.4,V)
        for k in(1,2,3):add(a+k*.17,x,.35*.55**k,[.6,-.6,.3][k-1],V)
    else:add(a,x,1,0,V)
    act[int(a*sr):int(a*sr)+len(x)]=1
k=int(.25*sr);c=np.cumsum(np.r_[np.zeros(k),act[:n],np.zeros(k)]);sm=(c[2*k:]-c[:-2*k])/(2*k);sm=np.r_[sm,np.zeros(n)][:n]
L=np.tanh((M*.8*(1-.5*sm[:,None])+V)*1.35);L*=.84/np.abs(L).max()
i=act[:n]>0;print('voice over music dB',20*np.log10(np.sqrt(np.mean(V[i]**2))/np.sqrt(np.mean((M*.4)[i]**2))))
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((L*32767).astype('<i2').tobytes())
