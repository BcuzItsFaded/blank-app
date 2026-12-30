"""DON'T LOOK UNDER THE BED - 90 s, 9:16"""
from bed_rig import *
import film as F
from film import hold,pulse,flick,kf
FW=[(-999,-1200),(999,-1200),(999,1200),(-999,1200)]
def C(x=-.15,y=1.42,z=6.,f=1620,p=-.03,**k): return Cam((x,y,z),f,pitch=p,H=CH,**k)
def moon(cv,c,t,I=.85,amb=.10,ph=None):
    w=c.P([[.25,1.85,0]])[0]+[cv.W/2,cv.H/2]; s=c.f/c.Z([0,1,1]); cv.lights=[(w[0],w[1],s*1.25,I),(w[0]+s*.1,w[1]+s*2.0,s*.9,I*.45)]; cv.amb=amb
    if ph is not None: cv.lights.append((ph[0],ph[1],s*.30,.85*flick(t,.05)))
def reacher(cv,root,h,t,bend=.0,ang=None,hs=.25,curl=.2,spread=.9,shade=.10):
    """a pale arm out of the dark; the root dissolves into black"""
    r,h=A(root),A(h); d=h-r; n=A([-d[1],d[0]]); m=(r+h)/2+n*bend; P=[r,m,h]
    cv.form(cv.tube(P,[.045,.036,.028]),.97,.4,(-.012,-.012),.015,2.4); e=h-m
    bone_hand(cv,h,math.atan2(e[1],e[0]) if ang is None else ang,hs,curl,t,spread,skin=True,ln=1.25)
    th=np.linspace(0,2*pi,17)[:-1]; cv.fill(np.c_[r[0]+shade*np.cos(th),r[1]+shade*np.sin(th)],.0,.95,shade*.45); cv.scrib([r,m],[.06,.05],7,2.4)
def bedroom_set(cv,c,t,man=True,mid=None,door=0,knee=.12,**kw):
    bedroom(cv,c,t,door)
    if mid: mid()
    bed_back(cv,c); p=None
    if man: at(cv,c,-.72,BT,1.5); p=daniel_bed(cv,t,**kw); cv.pop()
    bed_front(cv,c,knee,breath=sin(t*1.8)); return p
# ------------------------------------------------------------------ 1
def s1a(cv,t,V):
    k=ss(t,0,5); c=C(x=lerp(-.05,-.17,k),z=lerp(6.35,5.8,k)); p=bedroom_set(cv,c,t,gy=.6,pitch=.12,gx=.35+.2*sin(t*2.2),blink=max(.15,pulse(t,1.7,.15)))
    u=ss(hold(t,8),2.3,4.3)
    if u>0: at(cv,c,.12,0,2.12); reacher(cv,(.0,-.20),(lerp(.02,-.10,u),lerp(-.16,-.03,u)+.0),t,ang=lerp(1.2,2.6,u),hs=.24,curl=.1+.3*abs(sin(t*4))); cv.pop()
    moon(cv,c,t,ph=p)
def s1b(cv,t,V):
    c=C(x=lerp(-.42,-.40,t/3),y=.92,z=4.55,p=-.02); T=hold(t,12); look=ss(t,1.35,1.55); gone=ss(t,1.72,1.88)
    p=bedroom_set(cv,c,t+4.4,gy=lerp(.6,.95,look),pitch=lerp(.12,.38,look),gx=lerp(.4,.85,look),blink=.12*(1-look),fear=.6*look,brow=look,mouth=.2*look)
    u=ss(T,0,1.4)*(1-gone); 
    if gone<1: at(cv,c,.02,BU-.10,2.13); reacher(cv,(.03,.10),(-.02-.05*u,.04-.42*u),t,bend=.18*u,ang=-pi/2-.5+.1*sin(T*5),hs=.27,curl=.15+.15*sin(T*6),shade=.12); cv.pop()
    if gone>0 and t<2.6: 
        a=c.P([[.0,.45,2.13]])[0]; [cv.line(sp([(a[0]-40+q*18,a[1]-60),(a[0]-36+q*18+10*sin(t*20),a[1]-10),(a[0]-40+q*18,a[1]+40)]),3,.8*(1-ss(t,1.9,2.6)),1) for q in range(6)]
    moon(cv,c,t,ph=p,I=.95,amb=.13)
def facebg(cv,t,c=None,d=0,**k):
    c=c or Cam((-.35,1.45,3.2),1500,H=CH,dist=d,t=t); bedroom(cv,c,t,**k); return c
def bust(cv,x,y,k,style='dan',br=0,**kw):
    """head and shoulders; k = px per head unit"""
    cv.push(x,y,k/HK); g=style=='ghost'; tr=lambda:torso(cv,style,(0,(.235 if g else .222)+br*.004),(0,.95),.235,3)
    if g: tr()
    S={'dan':DN,'ghost':GH,'ten':TN}[style]; hd(cv,(0,0),kw.pop('rot',0),**{**S,**kw})
    if not g: tr()
    cv.pop()
def s1c(cv,t,V):
    facebg(cv,t+7); k=ss(t,0,2.6); g=kf(t,(.3,.9),(.5,.9),(.9,-.7),(1.6,-.7),(1.75,.3)); bust(cv,-10,-60+20*k,250*(1+.05*k),br=sin(t*6),yaw=.05+.06*g,gx=g*.8,gy=kf(t,(1.6,.7),(1.8,.95)),pitch=.12,fear=.9,brow=1.1,mouth=.22+.08*sin(t*6),pupil=.7,blink=pulse(t,1.15,.13))
    cv.lights=[(540,1500,620,1.15*flick(t)),(900,350,600,.45)]; cv.amb=.12
# ------------------------------------------------------------------ under-bed view
@stable(41)
def under(cv,t,top=-330,wall=20,sway=0,dust=True,legs=True):
    """lying under the bed, looking out into the moonlit strip"""
    cv.fill(FW,.05); cv.fill([(-999,top-40),(999,top-40),(999,wall),(-999,wall)],.78); 
    for x in range(-540,560,66): cv.line([(x,top-40),(x,wall-50)],1.7,.5)
    cv.fill([(-999,wall-52),(999,wall-52),(999,wall),(-999,wall)],.42); cv.line([(-600,wall-52),(600,wall-52)],2.4,.9); cv.line([(-600,wall),(600,wall)],3,1)
    cv.fill([(-999,wall),(999,wall),(999,wall+330),(-999,wall+330)],.78); cv.fill([(-999,wall+300),(999,wall+300),(999,1200),(-999,1200)],.32,1,30)
    cv.fill([(-260,wall+10),(210,wall+10),(330,wall+330),(-420,wall+330)],1,.8,20,keep=True)
    for i in range(13): x=(i-6)*60; cv.line([(x,wall+4),(x*5.2,1000)],2.2,.85)
    for i in range(9): r=cv.rng(False); y=wall+20+r.random()*420; x=r.uniform(-500,500); cv.line([(x,y),(x*1.18,y+60)],1.5,.5,1)
    # underside of the bed
    cv.fill([(-999,-1200),(999,-1200),(999,top),(-999,top)],.10)
    for i in range(6): y=top-60-i*i*24-i*50; cv.fill([(-700,y-36-i*8),(700,y-36-i*8),(700,y),(-700,y)],.24-.02*i); cv.line([(-700,y),(700,y)],2.4,.9); cv.line([(-600,y-14),(600,y-18)],1.6,.35,1,white=True)
    P=[(x,top+26*sin(x*.021+1)+14*sin(x*.05+t*.8)+sway*30*sin(x*.01+t*3)) for x in range(-620,640,40)]; cv.fill([(-620,top-70)]+P+[(620,top-70)],.2); cv.line(P,3,1)
    for x in range(-560,600,58): cv.line(sp([(x,top-66),(x+4,top-30),(x+3,top+20)]),2,.8,1)
    if legs:
        for s in(-1,1): cv.fill([(s*470,top-60),(s*560,top-60),(s*560,wall+190),(s*478,wall+190)],.12); cv.line([(s*470,top-60),(s*478,wall+190)],3,1)
def ulight(cv,t,I=.95,amb=.10,y=1010,R=430,ph=None):
    cv.lights=[(540,y,R,I)]+([ph] if ph else []); cv.amb=amb
def s2a(cv,t,V):
    u=ss(t,.7,1.7)-ss(t,3.75,4.4); under(cv,t,sway=.4*pulse(t,1.2,.6)); g=kf(t,(1.9,0),(2.1,-.9),(2.7,-.9),(2.9,.9),(3.4,.9),(3.6,0))
    if u>0:
        y=lerp(-900,-215,u)+5*sin(t*3); cv.push(-30,y,1,.06*sin(t*1.3)); k=165/HK
        cv.push(0,0,k,pi); torso(cv,'dan',(0,.235),(0,1.2),.22,2.6); arm(cv,'dan',(.18,.3),(.50,-.02),side=-1,ang=-1.6,hs=.2); arm(cv,'dan',(-.18,.3),(-.44,.0),side=1,ang=-1.5,hs=.2); hd(cv,(0,0),**DN,gx=-g,gy=-.1,yaw=-.14*g,brow=.8,fear=.6,mouth=.5,blink=max(pulse(t,2.4,.14),pulse(t,3.55,.12))); cv.pop(); cv.pop()
        P=[(x,-330+26*sin(x*.021+1)+14*sin(x*.05+t*.8)) for x in range(-620,640,40)]; cv.fill([(-620,-1200)]+P+[(620,-1200)],.13); cv.line(P,3,1); [cv.line([(-600,y),(600,y+4)],2,.6,1,white=True) for y in(-430,-560,-720)]
    ulight(cv,t)
def s2b(cv,t,V):
    k=ss(t,0,5.6); c=C(x=-.13,y=1.5,z=lerp(5.85,6.05,k),p=.02,dist=.10*ss(t,1,5),t=t); T=hold(t,8); ph=T*4.6 if (T%1.5)<1.1 else math.floor(T/1.5)*1.5*4.6+1.1*4.6; x=kf(T,(.8,-2.9),(1.9,-1.45),(2.2,-1.45),(3.4,.05),(3.7,.02),(5.2,1.9))
    sit=ss(t,.1,1.1); 
    def mid():
        at(cv,c,x,CH-.02,1.05); crawler(cv,T,ph); cv.pop()
        at(cv,c,x+.25,2.5,.02); cv.fill(sp([(-.9,-.3),(0,-.38),(.8,-.25),(.7,.05),(0,.12),(-.8,.02)],True,5),.15,.55,.07,keep=True); cv.pop()   # its shadow lags behind
    p=bedroom_set(cv,c,t+14.6,mid=mid,lean=.55*(1-sit),yaw=lerp(.7,.35,sit),pitch=.12,gy=.6,gx=.4,brow=1-sit,blink=pulse(t,2.1,.16),mouth=.2*pulse(t,1.3,.6)); moon(cv,c,t,ph=p,I=.85,amb=.12)
# ------------------------------------------------------------------ 3
def s3a(cv,t,V):
    c=C(x=.1,y=1.5,z=4.6); bedroom(cv,c,t+20); cv.fill(FW,.03,.72,keep=True)
    j=(6*sin(t*2.3)+3*sin(t*9),8*sin(t*1.7)+2*sin(t*11)); cv.push(j[0],-40+j[1],1,.03*sin(t*1.1)); w,h=345,690; R=[(-w,-h),(w,-h),(w,h),(-w,h)]
    B=sp([(-w-28,-h+30),(-w,-h-34),(w,-h-34),(w+28,-h+30),(w+28,h-30),(w,h+34),(-w,h+34),(-w-28,h-30)],True,5); cv.fill(B,.05); cv.line(np.vstack([B,B[:1]]),4,1)
    cv.clip(R); front=t>2.0; fl=pulse(t,2.0,.14)
    if not front:
        d=Cam((lerp(.2,-.7,ss(t,.2,1.7)),1.2,4.2),1300,yaw=lerp(-.25,.28,ss(t,.2,1.7)),pitch=-.05,H=CH); bedroom(cv,d,t+20); bed_back(cv,d); bed_front(cv,d); cv.fill(FW,.12,.45,keep=True)
    else:
        d=Cam((-.2,1.55,3.6),1250,H=CH); bedroom(cv,d,t+20); cv.fill(FW,.06,.62,keep=True)
        a=ss(t,2.9,4.1); T=hold(t,6)
        if a>0:
            cv.push(128,-205-20*a,1,.05*sin(T*3)); bust(cv,0,0,150,'ghost',gx=-.3,gy=.35,fear=.5,pupil=.5,mouth=0,brow=-.6,rot=.10+.16*ss(T,4.2,4.9)); cv.pop(); cv.fill(FW,.05,.80*(1-a),keep=True)
        n=ss(t,4.35,4.6); bust(cv,-70,190+8*sin(t*2),205,br=sin(t*3),gy=lerp(.55,-.1,n),gx=lerp(-.1,.75,n),fear=1.1*n,pupil=1-.5*n,brow=.4+.8*n,mouth=.08+.35*n,blink=pulse(t,3.3,.13))
    g=max(ss(t,3.0,4.4)*.5,pulse(t,4.45,.25),fl)
    r=np.random.default_rng(cv.k)
    for q in range(int(26*g)): y=r.uniform(-h,h); hh=r.uniform(2,16); x0=r.uniform(-w,w*.4); cv.fill([(x0,y),(x0+r.uniform(100,600),y),(x0+r.uniform(100,600),y+hh),(x0,y+hh)],r.choice([0.,1.]),.75,wob=0)
    if fl>0: cv.fill(FW,1,fl)
    b=[((-w+40,-h+40),(1,1)),((w-40,-h+40),(-1,1)),((w-40,h-40),(-1,-1)),((-w+40,h-40),(1,-1))]
    for (x,y),(a_,b_) in b: cv.line([(x+a_*60,y),(x,y),(x,y+b_*60)],4,.9,2,white=True)
    cv.unclip(); cv.line(R+[R[0]],3,1)
    for s in(-1,1):    # his hands
        cv.form(cv.tube([(s*(w+330),h+420),(s*(w+150),h+90),(s*(w+75),h-120)],[95,80,72]),.95,.4,(-12,-14),20,3)
        for q in range(3): cv.form(cv.tube([(s*(w+95),h-270+q*88),(s*(w+30),h-285+q*88),(s*(w-16),h-262+q*88)],[34,32,26]),.95,.4,(-6,-8),10,2.6)
        cv.form(cv.tube([(s*(w+70),h-60),(s*(w-10),h-20),(s*(w-105),h-70+8*sin(t*3+s))],[44,38,30]),.97,.45,(-8,-8),12,3)
    cv.pop(); sh=.65 if not front else 1.; cv.lights=[(540,920,560,1.0*flick(t,.06+.3*g))]; cv.amb=.13
def s3b(cv,t,V):
    k=ss(t,0,4.4); z=1.4; c=Cam((lerp(-.55,.05,k),1.5,3.9),1500,H=CH,dist=.12*k,t=t); bedroom(cv,c,t+25.6); y=kf(t,(0,.1),(.28,2.4),(1.7,2.4),(2.0,3.0),(3.0,3.0),(3.35,5.9)); turned=y>4.6; yy=y-2*pi if y>4.2 else y
    br=sin(t*7); f=pulse(t,.15,.15); bust(cv,lerp(-60,-150,k)+30*f,170,205,br=br,yaw=yy,hair_t=t,gx=.2*turned,gy=0,fear=.8,brow=1.1,mouth=.25+.06*br,pupil=.6,blink=pulse(t,3.8,.12))
    moon(cv,c,t,I=1.0,amb=.14)
# ------------------------------------------------------------------ 4
def s4a(cv,t,V):
    c=C(x=lerp(-.30,-.22,ss(t,0,4.4)),y=.80,z=4.75,p=.02); T=hold(t,8); e=ss(T,.2,1.9); sn=ss(t,2.0,2.5); pt=ss(t,3.2,3.6)
    p=bedroom_set(cv,c,t+30,yaw=.45,gy=.9,gx=.7,pitch=.35,fear=1,brow=1.2,mouth=.35,pupil=.6,lean=.25-.3*ss(t,1,2)+.01*sin(t*30))
    at(cv,c,-.17,0,2.2); hx,hy=lerp(.12,.16,e),lerp(.12,-.60,e)
    cv.t.save();cv.l.save(); pa=cv._path(cv.X([(-3,-.47-.9*ss(T,.7,1.4)),(3,-.47-.9*ss(T,.7,1.4)),(3,.25),(-3,.25)])); cv.t.clipPath(pa,True); cv.l.clipPath(pa,True)
    torso(cv,'ghost',(hx-.0,hy+.235),(hx-.10,hy+.95),.2)
    hd(cv,(hx,hy),lerp(.9,.06,e),**GH,yaw=-.35*(1-pt),gx=-.6*(1-pt),gy=-.5-.4*pt,fear=.3,brow=.2,pitch=-.1*pt,hair_t=t*2,blink=pulse(t,2.8,.15))
    if e>.5:
        h1=A([lerp(-.30,-.02,sn),lerp(-.02,-.56+.0,sn)+.10*sn]); arm(cv,'ghost',(hx-.17,hy+.28),(hx-.03 if sn>.9 else lerp(-.30,hx-.05,sn),lerp(-.03,hy+.255,sn)),side=1,ang=lerp(1.6,-1.35,sn),hs=.17,hk=dict(spread=lerp(.9,.5,sn),point=sn>.4))
        arm(cv,'ghost',(hx+.17,hy+.28),(lerp(.46,.50,pt),lerp(-.03,hy-.30,pt)),l1=.32,l2=.32,side=-1,ang=lerp(1.4,-1.5,pt),hs=.2,hk=dict(spread=lerp(.9,.5,pt),point=pt>.3))
    cv.t.restore();cv.l.restore(); cv.pop(); moon(cv,c,t,I=1.,amb=.15)
    cv.lights.append((540,1500,420,.35))
def s4b(cv,t,V):
    c=Cam((-.35,1.9,3.2),1500,pitch=.1,H=CH); bedroom(cv,c,t+34); u=ss(t,0,.6); cv.fill(sp([(-700,-1100),(700,-1100),(520,-620+300*u),(0,-520+330*u),(-520,-640+260*u)],True,5),.03,.8*u,90,keep=True); bust(cv,0,60,262,br=sin(t*9),pitch=-.55*u,gy=-1.1*u,yaw=.05,fear=1.2*u,brow=1.3,mouth=.2+.5*u,pupil=1-.55*u); cv.lights=[(540,250,900,.75),(540,1500,700,.45)]; cv.amb=.12
def s4c(cv,t,V):
    T=hold(t,6 if t>1 else 8); k=ss(t,0,4.4); c=Cam((.0,.95,lerp(5.0,4.3,k)),1250,pitch=.24,H=CH,dist=.75*k,t=t); bedroom(cv,c,t+35.4)
    r=kf(T,(.1,.0),(.7,.16),(1.1,.15),(1.8,.42),(2.3,.40),(3.0,.70),(3.4,.67),(4.2,.92)); at(cv,c,.12,CH,1.7,sy=-1)
    th=np.linspace(0,2*pi,40)[:-1]; g=ss(t,-.2,2.5); R=(1+.15*np.sin(3*th+t)+.12*np.sin(7*th-t)); cv.fill(np.c_[1.35*g*R*np.cos(th),.02+.34*g*R*np.sin(th)],.0,wob=4)
    creature(cv,[(-.95+.1*sin(T*5),-1.35*r-.75*ss(T,.8,3.6)),(.85,-1.2*r-.85*ss(T,1.4,4.))],r,T,lean=.15*sin(T*2),open_=.2+.8*ss(t,2.6,4.2),headtilt=.4*sin(T*2.6),look=(0,-.6),shoulder=.1*sin(T*4),pool_y=.1); cv.pop()
    moon(cv,c,t,I=1.05-.35*k,amb=.12)
# ------------------------------------------------------------------ 5
def s5a(cv,t,V):
    c=C(x=-.18,y=.62,z=4.95,p=.05); T=hold(t,12); cr=ss(t,1.5,3.5); bedroom(cv,c,t+40); 
    at(cv,c,.3,CH,1.2,sy=-1); creature(cv,[(-.7,-1.6),(.7,-1.5-.1*sin(T*3))],.80+.10*ss(t,0,3),hold(t,6),open_=.6,headtilt=.3*sin(T*3),pool_y=.1); cv.pop()
    bed_back(cv,c); bed_front(cv,c,knee=0,fold=1)
    at(cv,c,.42,0,2.05); hd(cv,(0,-.20),.25,**GH,gx=-.8,gy=-.2,fear=.3,hair_t=t); w=.5+.5*sin(t*7); arm(cv,'ghost',(-.12,-.05),(-.34,-.14),side=-1,ang=lerp(-2.6,-.9,w*(t<1.9)+.2),hs=.2,hk=dict(curl=.2+.5*w)); th=np.linspace(0,2*pi,17); cv.fill(np.c_[.22+.3*np.cos(th),-.02+.30*np.sin(th)],0,.7,.10); cv.pop()
    # Daniel drops to the floor and crawls in, feet last
    cv.t.save();cv.l.save()
    at(cv,c,lerp(-1.15,-.30,cr),0,lerp(2.55,2.1,cr)); s=1-.0*cr; hy=lerp(-.74,-.17,ss(t,.2,1.5)); a=sin(t*9)*(cr<1)
    if cr>0:
        pa=cv._path(cv.X([(-3,-.47 if cr>.55 else -2),(3,-.47 if cr>.55 else -2),(3,.3),(-3,.3)])); cv.t.clipPath(pa,True); cv.l.clipPath(pa,True)
    bx=-.42; cv.form(cv.tube([(bx,hy+.27),(bx-.30,-.10),(bx-.62-.05*a,-.07)],[.12,.09,.05]),.3,.1,(-.02,-.03),.03,2.4); cv.form(cv.tube([(bx,hy+.27),(bx-.22+.07*a,-.07),(bx-.55+.05*a,-.05)],[.12,.09,.05]),.34,.12,(-.02,-.03),.03,2.4)
    torso(cv,'dan',(-.02,hy+.16),(bx,hy+.27 if cr<.3 else -.12),.15); arm(cv,'dan',(.02,hy+.2),(.20+.07*a,-.02),side=1,ang=.2,hs=.18); arm(cv,'dan',(-.02,hy+.24),(.10-.07*a,-.0),side=1,ang=.2,hs=.18)
    hd(cv,(.10,hy),.35,**DN,yaw=.5,gx=.6,fear=.9,brow=1.2,mouth=.35,pupil=.6); cv.pop(); cv.t.restore();cv.l.restore()
    if cr>.35: F3(cv,c,[[BX0+.05,0,2.12],[BX1,0,2.12],[BX1,BU-.05,2.12],[BX0+.05,BU-.05,2.12]],0,a=.75*ss(cr,.5,1))
    moon(cv,c,t,I=1.,amb=.14)
STEPS=[1.5,2.7,3.8,4.9,6.0,7.1]            # footfalls inside s5b
def s5b(cv,t,V):
    T=hold(t,12); under(cv,t,sway=.5*pulse(t,1.5,.4)); sc=640
    # two feet land, then walk: right, away behind the camera side, back
    land=ss(t,1.32,1.5); 
    if land>0:
        def fx(i): return [-60,90,90,250,250,410][i] if i<6 else 410
        def step(t0,a,b): u=ss(t,t0-.55,t0); return lerp(a,b,u),70*sin(pi*u)
        x1,l1=-190,0; x2,l2=30,0
        for n,(a,b) in ((1,(30,230)),(3,(230,420)),(5,(420,760))): 
            if t>STEPS[n]-.55: x2,l2=step(STEPS[n],a,b)
        for n,(a,b) in ((2,(-190,60)),(4,(60,330))):
            if t>STEPS[n]-.55: x1,l1=step(STEPS[n],a,b)
        dy=-520*(1-land); sq=pulse(t,1.55,.15)
        for x,l,yy in((x1,l1,175),(x2,l2,215)):
            cv.fill(sp([(x-60,yy+4),(x+80,yy-8),(x+230,yy+6),(x+80,yy+24)],True,5),.0,.7*(1-l/90),8,keep=True)
            cv.push(x,yy+dy-l,sc,-.12*l/70); foot(cv,t,1,.6*pulse(t,2.1,.3)+.4*(l>0)); cv.pop()
        for q in range(10): r=cv.rng(False); u=ss(t,1.45,2.6); 
    cv.n=90000; P=[(x,-330+26*sin(x*.021+1)+14*sin(x*.05+t*.8)) for x in range(-620,640,40)]; cv.fill([(-620,-1200)]+P+[(620,-1200)],.13); cv.line(P,3,1); [cv.line([(-600,y),(600,y+4)],2,.6,1,white=True) for y in(-430,-560,-720)]
    # woman watches from the dark; Daniel in the foreground, facing us
    cv.push(330,360,1,-.18); bust(cv,0,0,118,'ghost',gx=-.8,gy=.1,fear=.2,brow=-.4,blink=pulse(t,4.4,.12)); cv.pop(); cv.fill(sp([(90,200),(560,130),(600,700),(120,640)],True,5),.02,.55,60,keep=True)
    fol=kf(t,(1.4,-.2),(1.6,-.4),(2.6,-.2),(5,.5),(7,.95)); j=3*sin(t*37); bust(cv,-120+j,520,190,br=1.5*sin(t*5.5),yaw=.05,gx=fol,gy=-.55,fear=1.15,brow=1.3,mouth=.25 if t<1.6 else .0,pupil=.45,blink=max(pulse(t,2.35,.1),pulse(t,5.4,.12)),pitch=.02)
    u=ss(t,1.6,2.0)
    if u>0:
        cv.push(-120+j,520); cv.form(cv.tube([(330,620),(250,lerp(560,300,u)),(lerp(260,140,u),lerp(600,205,u))],[70,58,46]),.95,.4,(-14,-14),20,3); cv.push(lerp(260,118,u),lerp(600,196,u),285,pi+.08); bone_hand(cv,(0,0),0,1,.05,t,.28,skin=True,ln=1.); cv.pop(); cv.pop()
    ulight(cv,t,I=1.0,amb=.10); cv.lights.append((420,1500,330,.62))
# ------------------------------------------------------------------ 6
SL=[dict(style=None,hair=.10),dict(style='ten',hair=.62),dict(style='dan',hair=.7),dict(style='ten',hair=.15),dict(style='dan',hair=.25)]
@stable(42)
def photo(cv,i,x,y,rot,k,t=0,close=0):
    cv.push(x,y,k,rot); cv.fill([(-.52,-.6),(.56,-.6),(.56,.72),(-.52,.72)],.0,.6,.04,keep=True); cv.form([(-.5,-.62),(.5,-.62),(.5,.7),(-.5,.7)],.97,.7,(-.05,-.05),.1,2.6)
    r=[(-.42,-.54),(.42,-.54),(.42,.42),(-.42,.42)]; cv.clip(r); cv.fill(r,.42); cv.lw=.7
    for q in range(8): cv.line([(-.4+q*.115,-.54),(-.4+q*.115,.05)],1.3,.45,1)
    cv.fill([(.02,-.5),(.27,-.5),(.27,-.17),(.02,-.17)],.95); cv.line([(.02,-.5),(.27,-.5),(.27,-.17),(.02,-.17),(.02,-.5)],2,.9); cv.line([(.145,-.5),(.145,-.17)],2,.9)   # the same window
    cv.fill([(-.42,.27),(.42,.27),(.42,.42),(-.42,.42)],.6)
    cv.fill([(-.36,.13),(.37,.13),(.37,.33),(-.36,.33)],.02); cv.fill([(-.36,.0),(.37,.0),(.37,.13),(-.36,.13)],.8); cv.line([(-.36,.13),(.37,.13)],2,.9); cv.fill([(-.42,-.2),(-.36,-.2),(-.36,.34),(-.42,.34)],.2); cv.fill([(.37,-.04),(.42,-.04),(.42,.34),(.37,.34)],.2)
    cv.form(sp([(-.34,.02),(-.32,-.07),(-.14,-.07),(-.12,.02)],True,5),1,.7,(-.02,-.02),.02,1.6)
    hd(cv,(-.225,-.065),-1.15,.056,**SL[i],blink=1,detail=.35,pitch=0)
    cv.form(sp([(-.15,.02),(-.12,-.08),(.1,-.12),(.34,-.06),(.38,.08),(.36,.14),(-.13,.14)],True,5),.55,.25,(-.02,-.03),.04,1.8); [cv.line(sp([(-.08+q*.08,-.07),(-.06+q*.08,.02),(-.08+q*.08,.13)]),1.3,.6,1) for q in range(5)]
    gx=[.1,-.12,.2,.0,.16][i]; b=ss(close); hd(cv,(gx,.232),.0 if i%2 else .2,.048,**GH,gx=0,gy=0,smile=.25*b,detail=.3); [cv.line(sp([(gx+s*.07,.32),(gx+s*.10,.29),(gx+s*.12,.325)]),3,.9,2,white=True) for s in(-1,1)]
    cv.lw=1; cv.unclip(); cv.line(r+[r[0]],2,.9)
    for q in range(16): rr=cv.rng(False); X_,Y_=rr.uniform(-.48,.48),rr.uniform(-.6,.68); cv.line([(X_,Y_),(X_+rr.normal(0,.08),Y_+rr.normal(0,.05))],1.3,.4,1,white=rr.random()<.5)
    cv.line([(.5,-.35),(.38,-.5),(.33,-.62)],1.8,.7); cv.pop()
PH=[(0,-170,-300,-.22,430),(1,230,-60,.16,430),(2,-190,260,.10,430),(3,250,430,-.14,430),(4,-20,-560,.3,400)]
def s6a(cv,t,V):
    z=1+.05*t/7.6+1.75*ss(t,5.0,7.4); f=ss(t,5.0,7.4); tx,ty=PH[2][1]-20,PH[2][2]+100; cv.push(-tx*f*z,-ty*f*z,z,lerp(.03,-.09,f))
    cv.fill(np.array(FW)*2,.42); [cv.line([(-1100,y),(1100,y+20)],3,.95) for y in range(-1100,1200,210)]; [cv.line(sp([(-700,y+60),(0,y+95),(700,y+50)]),1.5,.45,1) for y in range(-1100,1200,105)]
    for q in range(60): r=cv.rng(False); x,y=r.uniform(-560,560),r.uniform(-950,950); cv.line([(x,y),(x+r.normal(0,20),y+r.normal(0,12))],2,.4,1,white=True)
    show=[(4,.0),(0,.0),(1,1.1),(3,2.1),(2,3.1)]
    for i,t0 in show:
        _,x,y,ro,k=PH[i]; u=ss(t,t0,t0+.7) if t0>0 else 1; photo(cv,i,x+(1-u)*160,y+(1-u)*40,ro+(1-u)*.25,k,t,close=ss(t,6.2,7.4)*(i==2))
    # dust lying over everything until his hand wipes it
    for i,t0 in show[2:]: 
        if t<t0+.3: _,x,y,ro,k=PH[i]; cv.fill(sp([(x-280,y-330),(x+280,y-340),(x+290,y+350),(x-280,y+340)],True,5),.42,.88*(1-ss(t,t0,t0+.3)),40)
    hp=kf(t,(.3,0),(1.1,1),(1.6,1),(2.1,2),(2.6,2),(3.1,3),(3.6,3),(4.3,4)); pts=A([(700,900),(330,150),(360,620),(-60,470),(800,1200)]); i=min(3,int(hp)); q=pts[i]*(1-(hp-i))+pts[i+1]*(hp-i)
    if t<4.4: 
        w=30*sin(t*12); q=q+[w,0]; cv.form(cv.tube([q+[520,700],q+[230,330],q],[95,80,58]),.95,.4,(-16,-16),24,3); bone_hand(cv,q,-2.3,330,.1,t,.7,skin=True,ln=.95)
    cv.pop(); cv.lights=[(560+40*sin(t*1.7),960+60*sin(t*1.2),lerp(430,620,f),1.2*flick(t,.05))]; cv.amb=.06
def s6b(cv,t,V):
    under(cv,t,top=-480,wall=-240); y=kf(t,(.8,.0),(1.6,.12),(1.8,.10),(4.6,.95)); lk=ss(t,.9,1.3)
    cv.push(285,40,1,-.05); bust(cv,0,0,140,'ghost',yaw=-.1,gx=lerp(-.2,-.85,ss(t,0,.5)),gy=.05,fear=.1,brow=-.5,smile=.22*ss(t,3.6,5.2),pupil=lerp(1,1.6,ss(t,3,5))); cv.pop(); cv.fill(sp([(30,-300),(560,-260),(600,600),(60,560)],True,5),.02,.62*(1-.75*ss(t,1.8,4.2)),60,keep=True)
    bust(cv,-170+2*sin(t*31),260,215,br=sin(t*6)*1.3,yaw=y,gx=lerp(-.1,.9,lk),gy=lerp(.8,-.15,lk),fear=lerp(.6,1.2,ss(t,3.5,5)),brow=1.2,mouth=.15+.3*ss(t,4,5.2),pupil=.55,pitch=lerp(.25,0,lk),blink=pulse(t,.55,.15)); cv.lights=[(330,1650,620,.95*flick(t,.05)),(540,650,330,.5)]; cv.amb=.10
# ------------------------------------------------------------------ 7
def s7a(cv,t,V):
    cv.fill(FW,.05); T=hold(t,12); k=ss(t,0,4.6); b=ss(t,.7,2.1); s=ss(T,2.0,2.5)*.35+ss(T,2.9,4.3)*.65; j=(2+5*s)*sin(t*47)*(t>2.0)
    for q in range(9): r=cv.rng(False); x=(q-4)*130; cv.line(sp([(x,-960),(x+r.normal(0,30),-400),(x+r.normal(0,60),-100)]),3,.35,1,3,white=True)
    bust(cv,j,-40,lerp(235,330,k),'ghost',gx=0,gy=0,fear=.3+.5*b,black=b,smile=s,mouth=.7*ss(t,3.4,4.5),brow=-.7,rot=.05+.22*ss(T,2.6,4.2),pupil=1+1.2*ss(t,0,.8),hair_t=t*2)
    cv.lights=[(480,1500,820,1.05*flick(t,.05+.12*s))]; cv.amb=.11
def s7b(cv,t,V):
    T=hold(t,12); under(cv,t,top=-420,wall=-130,legs=False) if 0 else cv.fill(FW,.03)
    # we are outside now, at floor level: mouth of the gap, boards running at us
    cv.fill([(-999,-1200),(999,-1200),(999,-560),(-999,-560)],.42); P=[(x,-520+22*sin(x*.02)+10*sin(x*.05+t*6)) for x in range(-620,640,40)]; cv.fill([(-620,-1000)]+P+[(620,-1000)],.36); cv.line(P,3,1); [cv.line(sp([(x,-980),(x+8,-700),(x+4,-510)]),2.2,.7,1) for x in range(-560,600,64)]
    cv.fill([(-999,330),(999,330),(999,1200),(-999,1200)],.62,1,26); cv.n=70000; [cv.line([((i-6)*95,330),((i-6)*330,1000)],2.4,.9) for i in range(13)]
    out=ss(t,0,1.1); bk=kf(T,(1.35,0),(1.6,.22),(2.1,.16),(2.5,.5),(2.9,.44),(3.35,1.)); z=lerp(.55,1.1,out)*(1-.72*bk); y=lerp(-60,120,out)-190*bk; j=8*sin(t*39)*(t>1.3); kk=185*z
    if bk<1:
        cv.push(j,y,kk/HK); torso(cv,'dan',(0,.24),(0,.75),.23); a=sin(t*11)*(t<1.4)
        for s in(-1,1): arm(cv,'dan',(s*.2,.28),(s*(.42+.06*a*s),.62-.10*s*a+.05),side=-s,ang=1.3+.2*s,hs=.27,hk=dict(spread=1.1,curl=-.1))
        hd(cv,(0,0),.10*sin(t*9)*(t>1.3),**DN,fear=1.3,brow=1.4,mouth=.6+.4*ss(t,1.3,1.7),pupil=.4,gx=.4*sin(t*7),gy=0); cv.pop(); cv.fill([(-999,-520),(999,-520),(999,330),(-999,330)],0,.94*ss(bk,.35,1),30)
    n=0
    for q in range(26):
        r=np.random.default_rng(q); t0=1.05+q*.055; u=ss(T,t0,t0+.35)*(1-ss(t,3.2,3.7))
        if u<=0: continue
        an=r.uniform(.96*pi,2.04*pi); R0=r.uniform(430,620); rt=A([R0*cos(an),-90+.62*R0*sin(an)]); tg=A([j+r.uniform(-300,300),lerp(y+r.uniform(-120,430),-60+r.uniform(-130,130),bk)]); h=rt+(tg-rt)*u*.86; cv.n=71000+q*40
        cv.push(0,0,560); reacher(cv,rt/560,h/560,T+q,bend=r.uniform(-.2,.2),hs=.24,curl=.25+.2*sin(T*5+q),shade=.13); cv.pop()
    # phone
    f=ss(t,2.4,2.4+.45); 
    if t>2.3:
        b=abs(sin((t-2.85)*9))*60*math.exp(-(t-2.85)*5) if t>2.85 else 0; cv.push(170,lerp(-60,640,f*f)-b,1350,lerp(-1.2,.42,f)); q=[(-.09,-.055),(.09,-.055),(.10,.05),(-.10,.05)]; cv.fill(np.array(q)+[.0,.012],.0,.6,.01,keep=True); cv.form(q,.2,.05,(-.01,-.01),.02,3); cv.fill([(-.08,-.045),(.08,-.045),(.088,.04),(-.088,.04)],1.2); cv.pop()
    cv.lights=[(540,1500,700,.8)]+([(710,1560,260,.9*flick(t,.12))] if t>2.85 else []); cv.amb=.17
def s7c(cv,t,V):
    c=C(x=lerp(-.10,-.13,t/3.2),y=.95,z=5.3,p=-.03); bedroom(cv,c,40); bed_back(cv,c); bed_front(cv,c,knee=0); lit=1-ss(t,1.9,2.0)*.7-ss(t,2.25,2.3)*.3
    at(cv,c,.25,0,2.75,.12,1.5); q=[(-.10,-.035),(.07,-.045),(.10,.03),(-.08,.04)]; cv.form(q,.15,.05,(-.01,-.01),.02,2.6); cv.fill(np.array(q)*.86,.2+1.*lit); p=cv.X([(0,0)])[0]; cv.pop(); moon(cv,c,0,I=.85,amb=.11); cv.lights.append((p[0],p[1],190,.95*lit))
# ------------------------------------------------------------------ 8
def s8a(cv,t,V):
    k=ss(t,0,4.8); c=C(x=lerp(.02,-.15,k),z=lerp(6.1,5.75,k)); lie=t>=2.45; d=ss(t,.1,.7)-ss(t,1.5,2.3)*.0
    bedroom(cv,c,t+10,door=max(.001,d) if not lie else 0)
    if not lie:
        bed_back(cv,c); bed_front(cv,c,knee=0); u=ss(t,.4,2.5); x=lerp(1.62,1.02,u); z=lerp(.35,2.5,u); at(cv,c,x,0,z); a=sin(t*7.5)
        for s in(-1,1): f=s*.09*a; cv.form(cv.tube([(s*.07,-.78),(s*.08+f*.5,-.42),(s*.08+f,-.05-.04*max(0,s*a))],[.095,.075,.055]),.32,.1,(-.02,-.02),.03,2.4); cv.form(sp([(s*.08+f-.05,-.04),(s*.08+f-.10,.0),(s*.08+f+.05,.01),(s*.08+f+.05,-.05)],True,4),.9,.5,(0,-.02),.01,1.8)
        torso(cv,'ten',(0,-1.22),(0,-.75),.2); arm(cv,'ten',(.18,-1.16),(.24-.05*a,-.72),side=-1,ang=1.5); arm(cv,'ten',(-.18,-1.16),(-.24-.05*a,-.72),side=1,ang=1.6); hd(cv,(0,-1.455+.008*abs(a)),**TN,yaw=-.45,gx=-.4,blink=max(.2,pulse(t,1.3,.14))); cv.pop()
    else:
        bed_back(cv,c,True); at(cv,c,-1.0,BT+.05,1.5); hd(cv,(.0,-.13),-.95,**TN,yaw=.25,gx=0,gy=0,blink=max(.35,ss(t,3.3,4.0))); torso(cv,'ten',(.24,-.08),(.75,-.04),.15); cv.pop(); bed_front(cv,c,knee=.02,x_from=-.66,breath=1.5*sin(t*1.8))
    moon(cv,c,t,I=.9,amb=.12)
def wback(cv,t,z,x,y,smile=1,mouth=.4,rot=.1): bust(cv,x,y,z,'ghost',gx=0,gy=0,black=1,smile=smile,mouth=mouth,brow=-.7,fear=.6,rot=rot,hair_t=t*3)
def s8b(cv,t,V):
    T=hold(t,8); cv.fill(FW,.04); cv.push(0,0); 
    for i in range(5): y=-560-i*90; cv.fill([(-700,y-40),(700,y-40),(700,y),(-700,y)],.22); cv.line([(-700,y),(700,y)],2.6,.9)
    cv.fill([(-999,640),(999,640),(999,1200),(-999,1200)],.4,1,40); [cv.line([((i-6)*110,640),((i-6)*260,1000)],2.2,.8) for i in range(13)]; cv.pop()
    w=ss(t,1.7,3.4); cv.push(225,-190); wback(cv,t,122,0,0,smile=.55+.45*ss(T,2.6,4.2),mouth=.2+.3*ss(t,3,4.4),rot=.05+.2*ss(T,3,4.3)); cv.pop(); cv.fill(sp([(-40,-520),(520,-480),(560,360),(0,330)],True,5),.02,.97*(1-w),60,keep=(w>.5))
    up=ss(T,.6,3.8); bust(cv,-150,110+10*sin(t),200,br=0,yaw=lerp(.05,.25,up),pitch=lerp(.2,-.35,up),black=1,hair=.08,gy=0,brow=-.3,mouth=.12,rot=.08*sin(T*1.7)-.12*up)
    cv.push(-150,110); r=A([-300,620]); h=A([lerp(-300,-235,up),lerp(520,-470,up)]); m=(r+h)/2+[-60,0]; cv.form(cv.tube([r,m,h],[70,48,34]),.97,.4,(-14,-14),20,3); bone_hand(cv,h,-pi/2-.15+.08*sin(T*5),260,.15+.12*sin(T*4),t,.85,skin=True,ln=1.25); cv.pop()
    cv.lights=[(420,1560,760,.9),(700,760,360,.55*w)]; cv.amb=.12
def s8c(cv,t,V):
    cv.fill(FW,.02); u=min(1,t/.42); z=lerp(140,520,u**2.2)*(1+.10*max(0,t-.42)); r=np.random.default_rng(cv.k); j=r.normal(0,26*u,2); y=lerp(-190,-40,u)+j[1]
    wback(cv,t,z,lerp(225,0,u)+j[0],y-.1*z*u,1,.6+1.3*u,rot=.22*(1-u)+r.normal(0,.05*u))
    for s in(-1,1): cv.push(s*lerp(300,480,u),lerp(400,760,u)+j[1],lerp(120,620,u**2),-pi/2+s*.12*u,sy=-s); bone_hand(cv,(0,0),0,1,.35,t,1.,skin=True,ln=1.4); cv.pop()
    for q in range(26): a=r.uniform(0,2*pi); cv.line([(500*cos(a),800*sin(a)),(900*cos(a),1300*sin(a))],7,.9,1,3)
    cv.lights=[(540,1150,1000,1.35)]; cv.amb=.2+.35*(cv.k%3==0)
def black(cv,t,V): cv.fill(FW,0,wob=0); cv.lights=[]; cv.amb=0
SH=[(s1a,4.4,'dark',1.8,0),(s1b,3.0,'cut',0,1),(s1c,2.6,'cut',0,0),(s2a,4.6,'dark',.7,0),(s2b,5.4,'smear',.5,0),(s3a,5.6,'dissolve',.6,1),(s3b,4.4,'cut',0,1),(s4a,4.4,'dark',.7,0),(s4b,1.2,'cut',0,1),(s4c,4.4,'cut',0,0),
 (s5a,3.8,'smear',.4,0),(s5b,8.2,'dark',.7,0),(s6a,7.6,'dissolve',.7,0),(s6b,5.4,'smear',.5,0),(s7a,4.6,'cut',0,0),(s7b,5.2,'cut',0,1),(s7c,3.2,'cut',0,0),(s8a,4.8,'dark',1.2,0),(s8b,4.8,'dark',.8,0),(s8c,1.2,'cut',0,1),(black,1.2,'cut',0,0)]
F.SHOTS=SH; F.END=0; F.STARTS=np.r_[0,np.cumsum([s[1] for s in SH])].round(4); F.TOTAL=float(F.STARTS[-1])
