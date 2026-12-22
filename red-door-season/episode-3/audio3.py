import numpy as np,wave,json
J=json.load(open('tl.json'));sr=48000;TT=138;n=sr*TT;t=np.arange(n)/sr;R=np.random.default_rng(3);M=np.zeros((n,2));V=np.zeros((n,2));F=np.zeros((n,2))
A=[a for a,_ in J['shots']];s=lambda k:A[k-1]
def add(a,x,g=1,pan=0,B=None):
    B=M if B is None else B;i=int(a*sr);x=x[:max(0,n-i)];B[i:i+len(x),0]+=x*g*(1-max(0,pan));B[i:i+len(x),1]+=x*g*(1+min(0,pan))
def noise(d,lo,hi):
    m=int(d*sr);Q=np.fft.rfft(R.standard_normal(m));f=np.fft.rfftfreq(m,1/sr);Q*=np.exp(-(f/hi)**4)*(1-np.exp(-(f/lo)**4));x=np.fft.irfft(Q,m);return x/np.abs(x).max()
T=lambda d:np.arange(int(d*sr))/sr
env=lambda *p:np.interp(t,[a for a,_ in p],[b for _,b in p])
P=2*np.pi
# room tone and a very low drone that drops out before each scare
add(0,noise(TT,60,350)[:n]*(.6+.4*np.sin(t*.9)),.045)
dr=sum(np.sin(P*f*t+np.sin(t*k)*1.5) for f,k in((41,.31),(43.6,.23),(61.7,.41),(87.3,.17)))/4
add(0,dr*env((0,0),(4,.5),(s(3),.6),(s(3)+.1,.12),(s(4),.3),(s(5),.6),(s(5)+3.6,1),(s(6),.5),(s(6)+6,1),(s(7),0),(s(7)+3,.3),(s(8)+6,.7),(s(9)-.1,1.2),(s(9),.3),(s(10),.7),(s(11),.8),(s(11)+3.2,1),(s(11)+3.5,0),(s(11)+4.2,1.3),(s(12),.7),(s(13),1),(s(14),.7),(s(14)+7,.9),(s(14)+7.2,0),(s(15),0),(s(16),0),(s(18),.05),(s(19)+3,.7),(s(20),.4),(s(20)+5,.2),(s(21),.3),(s(21)+4,.1),(TT-1.4,1.2),(TT-.9,0)),.42)
# bowed, detuned strings creeping up
def creep(a,b,f0,up,g):
    q=T(b-a);u=q/(b-a);x=0
    for d in(1,1.059,1.122,1.414):
        ph=P*np.cumsum(f0*d*2**(u*up)*(1+.006*np.sin(q*P*5.3*d)))/sr;x=x+np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph)
    add(a,x*u**1.6/4,g)
creep(s(5)+.8,s(5)+4,180,.5,.10);creep(s(6)+2.8,s(7),240,.8,.11);creep(s(8)+5,s(9),260,1,.12);creep(s(10)+3,s(11)+3.4,140,1.2,.13);creep(s(12),s(13),170,.8,.11);creep(s(14)+1,s(14)+7,300,.7,.07);creep(s(19)+.5,s(20),200,.4,.07)
def knock(a,g=1):
    q=T(.35)
    for o in(0,.012):add(a+o,(np.sin(P*(92*q+3*(1-np.exp(-q*60))))*np.exp(-q*26)+.5*np.sin(P*187*q)*np.exp(-q*40)+.35*noise(.35,200,1600)*np.exp(-q*90)),.62*g,0,F)
    for k in(1,2,3):add(a+k*.11,noise(.2,80,500)*np.exp(-T(.2)*22),.10*g*.6**k,[.6,-.6,.3][k-1],F)
for a,g in J['KN']:knock(a,g)
def breath(a,g=1):
    for o,d,lo,hi in((0,.9,500,2600),(1.25,1.3,250,1700)):
        q=T(d);add(a+o,noise(d,lo,hi)*np.sin(np.pi*q/d)**2*(.75+.25*np.sin(P*23*q)),.16*g,-.3 if o else .3,F)
def scream(a,d,g):
    q=T(d);u=q/d;x=0
    for f,k in((620,1),(655,1.3),(933,.8),(1240,1.1),(1319,.9)):
        ph=P*np.cumsum(f*(1+.35*np.exp(-q*9)+.05*np.sin(P*(29*k)*q)-.18*u))/sr;x=x+np.tanh(3*np.sin(ph))
    x=x/5+noise(d,700,7000)*.8;add(a,x*np.minimum(1,q*200)*np.minimum(1,(d-q)*30),.42*g,0,F)
    add(a,np.sin(P*(34*q+10*(1-np.exp(-q*12))))*np.exp(-q*1.5),.8*g,0,F)
for k,a,g in J['FX']:
    if k=='breath':breath(a,g)
    if k=='lamp' or k=='click':
        add(a,noise(.04,900,7000)*np.exp(-T(.04)*150),.35,0,F)
    if k=='click':q=T(8);add(a,np.sin(P*100*q)+.4*np.sin(P*200*q),.006,0,F)
    if k=='low':q=T(2.5);add(a,np.sin(P*(30*q+12*(1-np.exp(-q*5))))*np.exp(-q*1.3),.85,0,F);add(a,noise(2.5,60,300)*np.exp(-q*2),.2,0,F)
    if k=='glass':
        for i in range(26):
            q=T(.5);add(a+R.random()**2*.5,np.sin(P*(2200+R.random()*5200)*q)*np.exp(-q*(14+R.random()*25)),.05,R.random()*1.6-.8,F)
        add(a,noise(.3,1500,9000)*np.exp(-T(.3)*18),.3,0,F)
    if k=='creak':
        q=T(2.2);ph=P*np.cumsum(110+70*q/2.2+40*np.sin(q*9)+15*np.sin(q*41))/sr;add(a,np.sign(np.sin(ph))*np.sin(ph*4.1)*np.sin(np.pi*q/2.2)*(.5+.5*np.sin(q*63)),.11,.3,F)
    if k=='drag':
        q=T(2.4);add(a,noise(2.4,250,2200)*np.clip(np.sin(P*1.9*q),0,1)**3,.16,.4,F)
        for i in range(9):add(a+R.random()*2.4,noise(.03,1200,6000)*np.exp(-T(.03)*160),.22,.5,F)   # joints and nails
    if k=='sting':scream(a,.75,.55);creep(a+.1,a+2.1,500,.3,.10)
    if k=='laugh':
        for i in range(6):
            q=T(.13);add(a+i*.19,(np.tanh(4*np.sin(P*(88-i*3)*q))*.5+noise(.13,200,1500)*.5)*np.sin(np.pi*q/.13),.20+.03*i,0,F)
    if k=='scream':scream(a,1.1,1)
# heartbeat, faster as it gets nearer
a=s(9);
while a<s(14)+7:
    f=np.clip((a-s(9))/(s(14)-s(9)),0,1)
    if not s(11)+3.4<a<s(11)+5:
        for o,g in((0,.4),(.2,.26)):q=T(.25);add(a+o,np.sin(P*(46*q+5*(1-np.exp(-q*24))))*np.exp(-q*15),g*(.45+.55*f))
    a+=1.15-.55*f
for a,d,p in J['G']:
    if p>1.1 or abs(a-s(15))<.01:continue
    q=T(d);x=noise(d,500,9000)*(np.sin(P*31*q)>-.3)+.5*np.sign(np.sin(P*(90+400*(np.floor(q*24)%3))*q));add(a,x*np.sin(np.pi*np.clip(q/d,0,1))**.5,.15*p)
q=T(.5);add(TT-.95,np.sin(P*np.cumsum(5200*np.exp(-q*14)+60)/sr)*np.exp(-q*12),.2)
end=env((0,1),(TT-.4,1),(TT,0))[:,None];M*=end;F*=end
act=np.zeros(n)
for name,a in J['VO']:
    w=wave.open(f'../kokoro/e3/{name}.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;r=w.getframerate();x=np.interp(np.arange(int(len(x)/r*sr))/sr,np.arange(len(x))/r,x)
    x=x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.15
    if name=='f2':      # Ben's voice with something underneath it
        add(a,x,.85,0,V)
        for k,g in((.62,.6),(.5,.45)):add(a-.03,np.interp(np.arange(0,len(x),k),np.arange(len(x)),x),g,(k-.56)*8,V)
        for k in(1,2,3):add(a+k*.21,x,.3*.6**k,[.7,-.7,.4][k-1],V)
    elif name=='ben':   # behind plaster
        Q=np.fft.rfft(x);fr=np.fft.rfftfreq(len(x),1/sr);x=np.fft.irfft(Q*np.exp(-(fr/750)**2),len(x))*1.5;add(a,x,1,0,V);add(a+.12,x,.4,.6,V)
    elif name=='f4':add(a,x,.6,0,V)
    else:
        add(a,x,1,0,V)
        for k in(1,2,3,4):add(a+k*.083,x,.10*.62**k,[.8,-.8,.5,-.5][k-1],V)   # small dark room
    act[int(a*sr):int(a*sr)+len(x)]=1
k=int(.25*sr);c=np.cumsum(np.r_[np.zeros(k),act[:n],np.zeros(k)]);sm=((c[2*k:]-c[:-2*k])/(2*k))[:n]
L=np.tanh((M*.85*(1-.5*sm[:,None])+F+V)*1.3);L*=.86/np.abs(L).max()
db=lambda a,b:round(20*np.log10(np.sqrt(np.mean(L[int(a*sr):int(b*sr)]**2))),1)
i=act[:n]>0;print('voice over bed dB',20*np.log10(np.sqrt(np.mean(V[i]**2))/np.sqrt(np.mean((M*.42)[i]**2))),'hush before scare',db(s(11)+3.6,s(11)+4.1),'sting',db(s(11)+4.2,s(11)+4.8),'narration',db(s(2)+.6,s(2)+2.5),'scream',db(s(15),s(15)+1))
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((L*32767).astype('<i2').tobytes())
