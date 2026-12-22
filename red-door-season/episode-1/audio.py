import numpy as np,wave,json
J=json.load(open('tl.json'));sr=48000;TT=120;n=sr*TT;t=np.arange(n)/sr;R=np.random.default_rng(4);M=np.zeros((n,2));V=np.zeros((n,2))
A=[a for a,_ in J['shots']];D=[d for _,d in J['shots']]
def add(a,x,g=1,pan=0,B=None):
    B=M if B is None else B;i=int(a*sr);x=x[:n-i];B[i:i+len(x),0]+=x*g*(1-max(0,pan));B[i:i+len(x),1]+=x*g*(1+min(0,pan))
def noise(d,lo,hi):
    m=int(d*sr);F=np.fft.rfft(R.standard_normal(m));f=np.fft.rfftfreq(m,1/sr);F*=np.exp(-(f/hi)**4)*(1-np.exp(-(f/lo)**4));x=np.fft.irfft(F,m);return x/np.abs(x).max()
T=lambda d:np.arange(int(d*sr))/sr
def env(*p):return np.interp(t,[a for a,_ in p],[b for _,b in p])
s=lambda k:A[k-1]
# beds
add(0,noise(TT,120,700)*(.6+.4*np.sin(t*1.3)),.05)
cr=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*24*t)>0)*(np.sin(2*np.pi*1.4*t)>.1)
add(0,cr*env((0,1),(9.3,1),(9.5,0),(s(6),0),(s(6)+.3,1),(s(7),.1),(s(8),.6),(s(11),.1),(s(12),.5),(s(13),0),(s(14)+2,.5),(s(15),0),(s(19),0),(s(19)+.5,.5),(s(20),0),(s(22),.5),(119,1),(119.1,0)),.012,.4)
dr=sum(np.sin(2*np.pi*f*t+np.sin(t*k)) for f,k in((55,.7),(58.3,.5),(82.4,.9),(110.6,1.1)))/4
add(0,dr*env((0,.3),(9.4,.3),(10,.1),(s(5),.1),(s(6),.4),(s(7)+4,1),(s(8),.35),(s(11),.7),(s(12),.8),(s(13)+5,1.2),(s(14),.4),(s(14)+7,.8),(s(15),.15),(s(16),.4),(s(17)+1,1.2),(s(18),.45),(s(20)+3,1),(s(21),.2),(s(22),.4),(119,.7),(119.1,0)),.30)
hum=np.sin(2*np.pi*60*t)+.5*np.sin(2*np.pi*180*t)
add(0,hum*env((0,0),(s(6)+1,0),(s(7),1),(s(8),.2),(s(10),0),(s(11),1),(s(12),.2),(s(13),1),(s(14),.2),(s(15),.7),(s(18),.7),(s(19),0),(s(21),.5),(s(22),0)),.035)
# music box: sad waltz over memories and truth, detuned elsewhere
def box(a,f,g=.09,p=-.2,det=1):
    q=T(1.8);f*=det;add(a,(np.sin(2*np.pi*f*q)+.4*np.sin(2*np.pi*f*3.01*q))*np.exp(-q*3.2),g,p)
mel=[659,784,622,740,587,659,494,622,659,784,880,740,784,659,587,494];bass=[165,196,156,185]
def tune(a,b,step,g=.08,det=1):
    k=0
    while a+k*step<b:
        box(a+k*step,mel[k%16],g,-.2,det)
        if k%4==0:box(a+k*step,bass[k//4%4]*2,g*.8,.3,det)
        k+=1
tune(.3,9.2,.62,.07);tune(9.5,s(6)-.4,.42,.09);tune(s(9)+1.3,s(10)+1.8,.32,.05,.97);tune(s(15)+.6,s(16),.7,.05,.94);tune(s(18)+.2,s(19)+1.2,.6,.05,.97);tune(s(21),s(22),.6,.09);tune(s(23)+1.8,s(23)+7.6,.72,.07)
# run: heartbeat pulse
q=T(.3);k=0
while s(12)+k*.36<s(13): add(s(12)+k*.36,np.sin(2*np.pi*(48*q+7*(1-np.exp(-q*20))))*np.exp(-q*13),.34 if k%2==0 else .2);k+=1
for j in range(14):
    q2=T(.5);add(s(12)+j*.55,np.sign(np.sin(2*np.pi*[82,82,87,78][j//2%4]*q2))*np.exp(-q2*7),.035)
# footsteps
def steps(a,b,w,g=.13,p=0):
    k=1
    while a+k*np.pi/w<b:
        x=noise(.11,900,5000);add(a+k*np.pi/w-.05,x*np.exp(-T(.11)*38),g,p);k+=1
for a in[(0,3.9,10.5),(4,8.2,10.5),(s(2),s(2)+2,10.5),(s(3),s(3)+2.8,10.5),(s(9)+1.3,s(10),15),(s(10),s(10)+1.9,14),(s(12),s(13),21),(s(14)+5.4,s(14)+7,10.5),(s(18),s(19)+2.2,8),(s(22),s(23),20),(s(23),s(23)+1.6,13)]:steps(*a)
# doors
def creak(a,d=.75,g=.08):
    q=T(d);ph=2*np.pi*np.cumsum(150+90*q+45*np.sin(q*17))/sr;add(a,np.sign(np.sin(ph))*np.sin(ph*4.1)*np.sin(np.pi*q/d)*(.5+.5*np.sin(q*88)),g)
def slam(a,g=.6):
    q=T(.7);add(a,np.sin(2*np.pi*(52*q+6*(1-np.exp(-q*25))))*np.exp(-q*9),g);add(a,noise(.25,80,1400)*np.exp(-T(.25)*25),g*.7)
creak(s(6)+.6);slam(s(9)+.7,.5);creak(s(10)+2.7);slam(s(14)+7.7,.8);creak(s(23)+7.9,1,.09)
for k in range(4):creak(s(12)+1.2+k*1.7,.4,.05)
add(s(14)+8.15,noise(.3,80,900)*np.exp(-T(.3)*22),.35)
# train
q=T(4.4);add(s(4),(np.sin(2*np.pi*440*q)+np.sin(2*np.pi*554*q)+np.sin(2*np.pi*659*q))*np.interp(q,[0,.1,.9,1.2],[0,1,1,0]),.03,.4)
a=s(4)+.6;g=.42
while a<s(6)-.3:
    for o in(0,.1):add(a+o,noise(.09,150,1800)*np.exp(-T(.09)*40),.2)
    a+=g;g=max(.3,g*.93)
# birds in the park
for k in range(5):
    q=T(.16);add(s(3)+.2+k*.5,np.sin(2*np.pi*np.cumsum(2600+900*np.sin(q*60))/sr)*np.sin(np.pi*q/.16),.025,.5)
# rises
for a,b in((s(7)+2.5,s(7)+5.4),(s(13)+3,s(13)+6),(s(16)+1,s(17)+.9),(s(20),s(20)+3.4),(s(23)+7.6,119.05)):
    q=T(b-a);u=q/(b-a);ph=2*np.pi*np.cumsum(220*2**(u*1.2))/sr;add(a,(np.sin(ph)+np.sin(ph*1.06)+.6*np.sin(ph*1.51))*u**2*(.8+.2*np.sin(2*np.pi*11*q)),.065)
# static, matched to every glitch in the picture
for a,d,p in J['G']:
    d=min(d,TT-a);q=T(d);x=noise(d,500,9000)*(np.sin(2*np.pi*31*q)>-.3)+.5*np.sign(np.sin(2*np.pi*(90+400*(np.floor(q*24)%3))*q));add(a,x*np.sin(np.pi*np.clip(q/d,0,1))**.5,.15*p)
    if p>=.9:
        q=T(1.2);add(a,np.sin(2*np.pi*(38*q+9*(1-np.exp(-q*14))))*np.exp(-q*4),.55*p)
q=T(.5);add(119.05,np.sin(2*np.pi*np.cumsum(5200*np.exp(-q*14)+60)/sr)*np.exp(-q*12),.2);add(119.05,noise(.1,100,3000)*np.exp(-T(.1)*50),.4)
M*=env((0,1),(119.6,1),(120,0))[:,None]
# voice
act=np.zeros(n)
for name,a,*_ in J['VO']:
    w=wave.open(f'../kokoro/{name}.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;r=w.getframerate();x=np.interp(np.arange(int(len(x)/r*sr))/sr,np.arange(len(x))/r,x)
    x=x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.15
    if name=='wait':
        x=np.interp(np.arange(0,len(x),.72),np.arange(len(x)),x);q=np.arange(len(x))/sr;x=x*(.65+.35*np.sin(2*np.pi*47*q))+noise(len(x)/sr+.001,700,6000)[:len(x)]*np.convolve(np.abs(x),np.ones(900)/900,'same')*.5
        for k in range(4):add(a+k*.24,x,.85*.5**k,[0,.6,-.6,.3][k],V)
    else:add(a,x,1,0,V)
    act[int(a*sr):int(a*sr)+len(x)]=1
k=int(.25*sr);c=np.cumsum(np.r_[np.zeros(k),act,np.zeros(k)]);sm=(c[2*k:]-c[:-2*k])/(2*k)
L=np.tanh((M*.8*(1-.5*sm[:n,None])+V)*1.35);L*=.84/np.abs(L).max()
print('voice/music rms dB while speaking',20*np.log10(np.sqrt(np.mean(V[act>0]**2))/np.sqrt(np.mean((M*.4)[act>0]**2))))
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((L*32767).astype('<i2').tobytes())
