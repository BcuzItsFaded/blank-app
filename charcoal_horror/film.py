"""THE CORRECTION - shot list. t in seconds."""
from rig import *
def hold(t,q): return math.floor(t*q+1e-6)/q
def pulse(t,c,w): return max(0,1-abs(t-c)/w)
def flick(t,amp=.06): return 1+amp*(sin(t*13.1)*.5+sin(t*7.3+1)*.5+sin(t*29)*.35)
def kf(t,*ks):
    if t<=ks[0][0]: return ks[0][1]
    for (a,u),(b,v) in zip(ks,ks[1:]):
        if t<b: return u+(v-u)*ss(t,a,b)
    return ks[-1][1]
def cam(V,x=.12,y=1.45,z=6.,f=None,pitch=None,**k): return Cam((x,y,z),f or (1620 if V else 1690),pitch=(-.06 if V else -.075) if pitch is None else pitch,H=3.7 if V else 3.0,**k)
def light(cv,p,f,t,I=1.42,R=.85,amb=.09,fl=.06): cv.lights=[(p[0],p[1],f*R,I*flick(t,fl))]; cv.amb=amb
def scribhand(t): return [-.32+.09*sin(t*6.3)*(.6+.4*sin(t*1.1)),.80,2.6+.05*sin(t*9.1)]

# ---- the page -----------------------------------------------------------
def psize(V): return (1.,1.25) if V else (1.45,1.02)
def rect(a,b): return [(-a,-b),(a,-b),(a,b),(-a,b)]
def book(cv,a,b,sheets=5):
    """sketchbook in the current transform; page is 2a x 2b"""
    m=a*7
    cv.fill(rect(m,m),.42)
    for i in range(-12,13): cv.line([(-m,i*.42*a),(m,i*.42*a+.05*a)],2.2,.8); cv.line(sp([(-m*.6,i*.42*a+.2*a),(0,i*.42*a+.13*a),(m*.6,i*.42*a+.24*a)]),1.4,.45,1)
    cv.fill(np.array(rect(a*1.09,b*1.08))+[a*.05,b*.06],.02,.8,.06*a,keep=True); cv.fill(rect(a*1.07,b*1.06),.1); cv.line(rect(a*1.07,b*1.06)+[(-a*1.07,-b*1.06)],3,1)
    for i in range(sheets,0,-1): o=i*.009*a; q=np.array(rect(a,b))+[o,o]; cv.fill(q,.8); cv.line(np.vstack([q,q[:1]]),1.5,.8)
def leaf(cv,a,b):
    q=rect(a,b); cv.fill(q,.97); cv.line(q+[q[0]],2.2,.9)
def spiral(cv,a,b,n=17):
    for i in range(n):
        x=-a*.94+i*a*1.88/(n-1); th=np.linspace(0,2*pi,9); cv.fill(np.c_[x+.014*a*np.cos(th),-b*.955+.014*a*np.sin(th)],.05); cv.line(sp([(x,-b*.955),(x-.018*a,-b*1.03),(x+.004*a,-b*1.075),(x+.02*a,-b*1.02)]),3.4,.95)
PC=lambda V:Cam((.12,1.33 if V else 1.2,6.),2.95 if V else 3.1,H=3.7 if V else 3.,pitch=0)
def page(cv,V,t,door=1.,mon=None,ger=0.,girlpose=0):
    a,b=psize(V); c=PC(V); book(cv,a,b); leaf(cv,a,b); cv.clip(rect(a*.93,b*.9 if V else b*.9)); cv.sketch=.75; cv.lw=.62; cv.boil=.5
    room(cv,c,min(1,door)); shadow(cv,c,dark=.05); girl_body(cv,c,hk=dict(pitch=.3,gy=.8,blink=.25,detail=.5,er=ger)); desk(cv,c); girl_arms(cv,c,[-.3,.8,2.6],[-.66,.8,2.55]); candle(cv,c,0)
    if door>1:                                          # ink in the drawn doorway
        F3(cv,c,[[DX0,0,.03],[DX0,DH,.03],[DX1,DH,.03],[DX1,0,.03]],.0,a=min(1,door-1))
    cv.sketch=0
    if mon: draw_mon(cv,c,t,*mon)
    cv.lw=1.; cv.boil=1.
    return c
def draw_mon(cv,c,t,x,z,rise,open_=.3,alpha=1):
    o=c.P([[x,0,z]])[0]; f=c.f/c.Z([x,1,z]); cv.push(o[0],o[1],f)
    th=np.linspace(0,2*pi,19)[:-1]; r=1+.2*np.sin(th*3+1)+.1*np.sin(th*7+t); cv.fill(np.c_[.45*r*np.cos(th)*min(1,rise*2+.2),.10*r*np.sin(th)],.0,wob=2)
    creature(cv,[(-.75,-1.1*rise),(.62,-.8*rise)],rise,t,lean=-.35,open_=open_,headtilt=-.15,parts='BAH'); cv.pop()
def plight(cv,V,t,I=1.05,R=1.15,amb=.12): cv.lights=[(cv.W*.12,cv.H*.12,cv.W*R if V else cv.W*R*.75,I*flick(t,.04))]; cv.amb=amb
def zig(x0,y0,x1,y1,n,u):
    p=[(x0+(x1-x0)*(.5+.5*(1 if i%2 else -1)*(.85+.15*sin(i*2.3))),y0+(y1-y0)*i/n) for i in range(n+1)]; q=sp(p,n=6); m=max(2,int(len(q)*min(1,u))); return q[:m]

# ---- shots --------------------------------------------------------------
def s_attic(cv,t,V):
    k=ss(t,0,9.5); c=cam(V,x=lerp(.22,-.03,k),z=lerp(6.9,5.8,k))
    room(cv,c); lz=min(t,6.2); sh=.018*sin(lz*2.2)
    shadow(cv,c,x=-.05+sh+.03*sin(t*8)*.2,lift=ss(t,6.8,8.2),turn=ss(t,7.6,8.6)*1.2,dark=.05)
    bl=max(pulse(t,3.1,.17),pulse(t,5.6,.17),pulse(t,8.7,.17)); 
    girl_body(cv,c,lean=.02*sin(t*2.2),breath=sin(t*1.7),hx=.012*sin(t*2.2),hk=dict(pitch=.34,gy=.9,gx=.3*sin(t*3),blink=max(.35,bl),hair_t=t))
    desk(cv,c); girl_arms(cv,c,scribhand(t),[-.66,.8,2.55],sin(t*1.7)); p,f=candle(cv,c,t); light(cv,p,f,t)
def s_door(cv,t,V):
    k=ss(t,0,8); cv.push(lerp(-60,-190,k) if V else lerp(-60,-250,k),lerp(40,90,k),lerp(500,640,k) if V else lerp(500,680,k),lerp(-.05,-.015,k))
    u=ss(t,1.0,6.6)*.35+min(1,max(0,(t-1)/5.6))*.65; c=page(cv,V,t,door=u if t>1 else 0)
    cv.unclip(); spiral(cv,*psize(V))
    tip=c.P([door_tip(u)])[0]; off=A([.35,.3])*(1-ss(t,.2,1)); out=ss(t,6.9,8)
    cv.push(tip[0]+off[0]+out*.7,tip[1]+off[1]+out*.75-.02*abs(sin(t*9))*(1<t<6.6),.62,.03*sin(t*3)); hand(cv,'pencil',t=t); cv.pop(); cv.pop(); plight(cv,V,t)
def cu(V): return (-150,1130,1950) if V else (-300,960,1480)
def cu_bg(cv,V,door,d=0,t=0,op=0):
    c=Cam((.42,1.5,3.3),1500 if V else 1350,pitch=0,H=3.7 if V else 3.,dist=d,t=t); room(cv,c,door,op); return c
def cu_light(cv,V,t,I=1.05,amb=.10): cv.lights=[(cv.W*(.10 if V else .2),cv.H*(.80 if V else .85),cv.W*(1.0 if V else .55),1.3*I*flick(t))]; cv.amb=amb
def s_face(cv,t,V):
    x,y,s=cu(V); k=ss(t,0,8.5); u=min(1,max(0,(t-2.3)/3.6)); cu_bg(cv,V,u); br=sin(t*2.1)
    bl=max(pulse(t,1.5,.18),pulse(t,6.35,.2),pulse(t,6.9,.15)); up=ss(t,6.3,6.6); side=ss(t,7.1,7.35)
    girl_body(cv,None,breath=br,at=(x-20*k,y+10*br*.5,s*(1+.05*k)),lean=.015*sin(t*2.6),turn=.10*side+.02*sin(t*2.6),hk=dict(pitch=.3*(1-up),gy=.9*(1-up)-.1*up,gx=lerp(.25*sin(t*3.2),.95*side,up),blink=max(bl,.38*(1-up)),brow=up*.8,mouth=.25*side+.05*max(0,br),fear=.5*side,pupil=1-.25*side,hair_t=t)); cu_light(cv,V,t)
def s_turn(cv,t,V):
    k=ss(t,0,9); c=cam(V,x=lerp(.0,.3,k),z=lerp(5.8,5.35,k),y=1.4,pitch=-.03,dist=.14*ss(t,3,9),t=t)
    op=kf(t,(2.6,0),(3.2,.12),(3.7,.13),(4.3,.34),(4.7,.35),(6.2,.86)); room(cv,c,1,op); r=ss(t,5.6,7.8)
    shadow(cv,c,turn=.9*ss(t,5.3,6),lift=.5*ss(t,5.1,6),reach=r+.04*sin(t*11)*r,dark=.04)
    yw=kf(t,(.7,0),(1.0,.25),(2.4,2.0)); girl_body(cv,c,breath=sin(t*3)*1.4,turn=yw,hx=.02*ss(t,1,2.4)+.004*sin(t*17)*ss(t,4,6),hk=dict(gx=.9*ss(t,.3,.7),brow=.8,mouth=.2,fear=.4,blink=pulse(t,.35,.15),hair_t=t+2*ss(t,1,2)))
    desk(cv,c); girl_arms(cv,c,[-.3,.8,2.6],[-.66,.8,2.55],sin(t*3)); p,f=candle(cv,c,t,flick=2*sin(t*8)*ss(t,3,5)); light(cv,p,f,t,I=1.42-.3*ss(t,4,8),fl=.06+.1*ss(t,3.5,6))
def s_stain(cv,t,V):
    k=ss(t,0,8.5); cv.push(lerp(-170,-60,k) if V else lerp(-230,-80,k),lerp(60,-20,k),lerp(640,590,k),.02)
    th=hold(t,8); r1=kf(th,(.8,0),(1.5,.35),(1.8,.36),(2.8,1)); near=t>5.5; dz=1+ss(t,.1,1.0)
    mon=(1.12,.12,r1,.25) if not near else (lerp(.98,.72,ss(th,5.5,7.4)),lerp(.4,1.9 if V else 1.,ss(th,5.5,7.4)),lerp(.6,1 if V else .82,ss(th,5.5,6.6)),.25+.5*ss(t,6.8,7.6))
    c=page(cv,V,t,door=dz,mon=mon if r1>0 else None) if not near else page(cv,V,t,door=dz)
    u=ss(t,3.5,5.4); a=c.P([[.7,2.35,.1],[1.62,.1,.1]])
    if u>0: 
        cv.rub(zig(*a[0],*a[1],9,u),.17,.62,.8); cv.smear(zig(a[0][0]-.12,a[0][1],a[1][0]+.12,a[1][1],7,u),.2,.12,.5)
    if near: cv.lw=.7; draw_mon(cv,c,th,*mon); cv.lw=1
    cv.unclip(); spiral(cv,*psize(V))
    z=zig(*a[0],*a[1],9,max(.02,u))[-1]; en=ss(t,2.7,3.4); ex=ss(t,6.,6.5); sh=.012*sin(t*31)*ss(t,5.4,5.8)
    cv.push(z[0]+(1-en)*1.2+ex*1.3+sh,z[1]+(1-en)*1.1+ex*1.1+.25*ss(t,5.4,5.7),.62,0)
    if t>2.6 and t<6.6: hand(cv,'eraser',t=t)
    cv.pop(); cv.pop(); plight(cv,V,t,I=1.05-.15*ss(t,1,6))
def pool(cv,c,t,g,cx=1.12):
    th=np.linspace(0,2*pi,61)[:-1]; r=1+.13*np.sin(3*th+t*.7)+.09*np.sin(5*th-t)+.10*np.maximum(0,np.sin(9*th+t*.4))**3*2.4
    p=np.c_[cx+(.42+.62*g)*r*np.cos(th)*min(1,g*3),0*th,.05+(.75*g+(.75*g+.03)*r*np.sin(th))*1.55]; p[:,2]=np.maximum(p[:,2],.02); q=c.P(p); cv.fill(q,.0,wob=3); cv.line(np.vstack([q,q[:1]]),6,1,3,4)
    for i in range(3): m=(.35+.2*i+.1*((t*.6+i*.3)%1))*g; cv.line(c.P(np.c_[cx+m*np.cos(th[:34]+i+t),0*th[:34],.05+.75*g+m*.8*np.sin(th[:34]+i+t)]),1.5,.4,1,2,white=True)
def s_pool(cv,t,V):
    T=hold(t,8) if t<6 else hold(t,6); dd=ss(t,2.5,12)
    c=Cam((lerp(.95,.72,ss(t,0,12)),.85,lerp(4.1,3.75,ss(t,0,12))),1260 if V else 930,pitch=(.03 if V else .13)+.05*ss(t,6,11),H=3.7 if V else 3.,dist=dd*1.0,t=t,yaw=.04)
    room(cv,c,1,.9+.05*sin(t*2)); g=ss(t,.1,5); 
    F3(cv,c,[[DX0,0,.02],[DX1,0,.02],[DX1+.1,0,.3],[DX0-.1,0,.3]],0); pool(cv,c,t,g)
    if t>2.6:
        o=c.P([[1.05,0,.85]])[0]; f=c.f/c.Z([1.05,.9,.85]); cv.push(o[0],o[1],f)
        rise=kf(T,(6.2,0),(6.9,.30),(7.3,.27),(7.9,.55),(8.4,.52),(9.6,1.0)); 
        h1=kf(T,(2.6,.35),(3.6,-.42),(4.2,-.40),(4.7,-.05)); h2=kf(T,(4.0,.35),(4.9,-.36),(5.5,-.05)); up=ss(T,8.,10.4)
        P1=(kf(T,(2.6,-.12),(4.7,-.52),(8,-.55),(10.4,-.92 if V else -1.15)),h1-up*1.35); P2=(kf(T,(4,.16),(5.5,.58),(8,.6),(10.4,.72)),h2-up*.95)
        tilt=kf(T,(6.5,.7),(8.1,.6),(8.2,-.5),(9.4,-.5),(9.6,.25),(11.3,.25),(11.45,-.55)); jr=.0
        cv.push(0,0,1,-.0); creature(cv,[P1,P2],rise,T,reach=ss(T,3,5),lean=-.55*ss(t,8,10.5),open_=kf(t,(10.2,.1),(12.2,1.)),headtilt=tilt,look=(-.3,.5),shoulder=.10*sin(T*3)); cv.pop(); cv.pop()
        if rise<.6:   # charcoal strings back to the pool
            for q in range(7): x=.9+q*.06; cv.line(c.P([[x,.3*rise+.05,.8],[x+.01,0,.9]]),4,.9,1)
    p=cv.X(c.P([[-.5,1.0,2.2]]))[0]; f=c.f/2.2
    e=1.05-.25*ss(t,5,10); cv.lights=[(p[0],p[1],f*1.1,e*flick(t,.12)),(cv.W*.45,cv.H*.5,cv.W*(.5 if V else .32),.55)]; cv.amb=.05
def s_fingers(cv,t,V):
    x,y,s=cu(V); x+=90 if V else 260; c=cu_bg(cv,V,1,1.3,t,.9); cv.fill(rect(2000,2000),.03,.72*ss(t,-.5,2.5),keep=True)
    tr=(3+5*ss(t,1,5)); jx,jy=tr*sin(t*41),tr*sin(t*37+1); m=ss(hold(t,6),1.2,3.8); u=s*.165
    cv.push(x+(330 if V else 420)-(40*m),y-s*.66-u*lerp(-.6,1.35,m),u*.92,.20+.05*sin(t*4)); cv.fill(sp([(-1.2,-1.5),(0,-1.9),(1.2,-1.5),(1.25,1.5),(.5,2.5),(-.5,2.5),(-1.25,1.5)],True,5),.0,wob=6)
    if m>0: cface(cv,.2+.6*ss(t,3.6,5.6),1,0,t,(-.8,.8))
    cv.scrib([(0,-1.6),(0,2.4)],[1.35,1.3],10,4); cv.pop()
    girl_body(cv,None,breath=sin(t*7)*1.6,at=(x+jx,y+jy,s*(1+.10*ss(t,0,6))),lean=.01*sin(t*33),hk=dict(gx=kf(t,(.4,-.9),(.55,.9),(1.7,.9),(1.85,-.8),(2.7,-.8),(2.85,.95),(4.0,.95),(4.2,0)),gy=-.1*ss(t,4,4.2),blink=pulse(t,1.,.12),brow=1.3,mouth=.35+.3*sin(t*7)*.3+.3*ss(t,3,5),fear=1.2,pupil=lerp(.9,.42,ss(t,.5,4)),hair_t=t))
    T=hold(t,6)
    for sd,dl in((-1,.3),(1,1.0)):
        k=kf(T,(dl,0),(dl+1.1,.55),(dl+1.7,.52),(dl+4,1.)); W2=cv.W/2; r=520 if V else 560; px=sd*(W2+r*.9-k*r*(1.02 if V else 1.55)); py=(230 if sd<0 else -60)+20*sin(T*2)
        cv.scrib([(px,py),(px+sd*600,py+240)],[60,90],1); cv.fill(cv.tube([(px,py),(px+sd*700,py+260)],[50,80]),.02,wob=4)
        cv.push(px,py,1,0,sx=-sd,sy=1); bone_hand(cv,(0,0),-.25+.12*sin(T*3),r,.25+.30*k,T,.8); cv.pop()
    cu_light(cv,V,t,I=1.0,amb=.13)
def eraser_room_path(c,u): a=c.P([[-.15,3.0,.9],[1.85,-.1,.9]]); return zig(*a[0],*a[1],10,u)
def s_scrub1(cv,t,V):
    cv.push(-40 if V else -90,-20,620 if V else 640,.02+.006*sin(t*20)); c=page(cv,V,t,door=2,mon=(.72,1.9,1,.8) if V else (.72,1.,.82,.8))
    a=c.P([[.05,2.7,1.7],[1.7,.0,1.7]]); u=min(1,t/3.1); cv.rub(zig(*a[0],*a[1],13,u),.17,.75,.88); cv.unclip(); spiral(cv,*psize(V))
    z=zig(*a[0],*a[1],13,max(.02,u))[-1]; cv.push(*z,.62,.08*sin(t*22)); hand(cv,'eraser',t=t); cv.pop(); cv.pop(); plight(cv,V,t)
def s_torn(cv,t,V):
    c=cam(V,x=.18,z=lerp(5.9,5.6,ss(t,0,3.6)),y=1.42,pitch=-.03,dist=.9*(1-ss(t,1.4,3.5)),t=t); T=hold(t,8); room(cv,c,1,.9); shadow(cv,c,dark=.05,x=-.05+.05*sin(t*19),lift=.3); pool(cv,c,t,1-.5*ss(t,1.5,3.4))
    o=c.P([[1.02,0,.9]])[0]; f=c.f/c.Z([1,1,.9]); cv.push(o[0],o[1],f); w=ss(t,.2,1.6); creature(cv,[(-.95+.25*sin(T*17)*w,-1.75-.3*w),(.55+.2*sin(T*13)*w,-1.6)],1,T,lean=-.4+.3*sin(T*11)*w,open_=1,headtilt=.7*sin(T*15)*w,shoulder=.15*sin(T*9)); cv.pop()
    u=ss(t,.9,3.3); p_=eraser_room_path(c,u); cv.rub(p_,190*(1.15 if V else 1),.85,.80)
    if u>.5: cv.rub(eraser_room_path(c,u*1.9-.9)[::1]+[18,30],230,.9,.74)
    girl_body(cv,c,breath=sin(t*8),lean=.05*sin(t*22),hx=.02*sin(t*22),hk=dict(pitch=.34,gy=.9,brow=1.2,mouth=.5,fear=.8,blink=.1,hair_t=t*4)); desk(cv,c)
    girl_arms(cv,c,[-.34+.16*sin(t*22),.8,2.6+.08*sin(t*11)],[-.66,.8,2.55],sin(t*8)); p,f=candle(cv,c,t,flick=2*sin(t*8)); light(cv,p,f,t,I=1.2)
def s_scrub2(cv,t,V):
    k=ss(t,0,3); cv.push(lerp(-40,60,k) if V else lerp(-90,120,k),0,lerp(620,700,k),.02); c=page(cv,V,t,door=0,ger=ss(t,1.6,2.1))
    a=c.P([[.02,2.7,1.7],[1.75,.0,1.7]]); cv.rub(zig(*a[0],*a[1],13,1),.17,.8,.88); cv.rub(zig(a[0][0],a[0][1]+.05,a[1][0],a[1][1]-.1,9,1),.2,.55,.92)
    h=c.P([GIRL+[0,1.66,0]])[0]; u=ss(t,.9,2.5); g=zig(h[0]-.07,h[1]-.05,h[0]+.10,h[1]+.10,5,u)
    if u>0: cv.rub(g,.055,.6,.95)
    cv.unclip(); spiral(cv,*psize(V)); st=A([.75,-.1]); z=lerp(st+[.1*sin(t*20),.1*sin(t*9)],g[-1],ss(t,.4,1)); ex=ss(t,2.9,3.6); cv.push(z[0]+ex*.4,z[1]+ex*.4,.62,.08*sin(t*22)*(1-ex)); hand(cv,'eraser',t=t); cv.pop(); cv.pop(); plight(cv,V,t)
def ghost(cv,c):
    a=c.P([[.55,2.3,.02],[1.7,.05,.02]]); cv.smear(zig(*a[0],*a[1],8,1),110,.4,.3); cv.rub(zig(*a[0],*a[1],7,1),110,.3,.8)
def s_relief(cv,t,V):
    k=ss(t,0,6); c=cam(V,x=lerp(.3,.05,k),z=lerp(5.6,5.0,k)); room(cv,c); ghost(cv,c); ex=ss(t,1.2,2.6); shadow(cv,c,dark=.05,lift=ss(t,3.4,4.6)*.4,turn=-.9*ss(t,3.6,4.8))
    girl_body(cv,c,breath=lerp(sin(t*6)*1.5,-2.2+.5*sin(t*1.5),ex),hy=.02*ex,hk=dict(pitch=.12*ex,gx=kf(t,(.2,.9),(.8,.9),(1.1,0)),blink=kf(t,(1.3,0),(2.0,1)),mouth=.35*pulse(t,2.1,.9),brow=1-ex,hair_t=t))
    desk(cv,c); girl_arms(cv,c,[-.24,.8,2.6],[-.66,.8,2.55],0); p,f=candle(cv,c,t); light(cv,p,f,t,fl=.03)
def s_noface(cv,t,V):
    k=ss(t,-.5,4.2); c=PC(V); h=c.P([GIRL+[0,1.62,0]])[0]; sc=lerp(760,2100,k); cv.push(-h[0]*sc*ss(k,0,.8)+(1-ss(k,0,.8))*60,-h[1]*sc*ss(k,0,.8),sc,.02); page(cv,V,t,door=0,ger=1)
    a=c.P([[.02,2.7,1.7],[1.75,.0,1.7]]); cv.rub(zig(*a[0],*a[1],13,1),.17,.8,.88); cv.rub(zig(a[0][0],a[0][1]+.05,a[1][0],a[1][1]-.1,9,1),.2,.55,.92)
    cv.rub(zig(h[0]-.07,h[1]-.08,h[0]+.10,h[1]+.07,5,1),.055,.6,.95); cv.unclip(); spiral(cv,*psize(V)); cv.pop(); plight(cv,V,t,I=1.0)
def gone(cv,V,t,x,y,s,full=False):
    """Wren's close-up as her features are rubbed away. shared by the CU and the pull-back"""
    T=[3.3,4.5,5.7,6.3]; e=[1. if full else ss(t,a+.05,a+.75) for a in T]; br=sin(t*2)
    wide=ss(t,2.0,2.5); pan=ss(t,3.5,4.2); 
    girl_body(cv,None,breath=br+pan*sin(t*8),at=(x,y,s),turn=.02*sin(t*2.3)+.06*pan*sin(t*5)*(1-e[1]),lean=.012*sin(t*2.6)+.02*pan*sin(t*6)*(0 if full else 1),hk=dict(erL=e,pitch=kf(t,(0,.12),(1.2,.25),(2.0,0)),gy=kf(t,(.8,.2),(1.0,.95),(1.9,.95),(2.1,0)),gx=kf(t,(3.9,0),(4.05,-.9)),blink=kf(t,(.4,1),(.9,.1)),fear=1.1*wide,brow=1.2*wide,pupil=1-.5*wide,mouth=.12+.25*wide+.8*ss(t,4.9,5.6),hair_t=t))
    u=s*.165; hx,hy=x,y-s*.66
    for i,(cx,cy,w,h,n) in enumerate([(-.42,.05,.42,.36,5),(.42,.05,.42,.36,5),(0,.95,.45,.3,5),(0,.42,.26,.4,4)]):
        k=1. if full else ss(t,T[i],T[i]+.85)
        if k>0:
            z=zig(hx+u*(cx-w),hy+u*(cy-h),hx+u*(cx+w),hy+u*(cy+h),n,k); cv.rub(z,u*.24,.8,.96); cv.smear(z,u*.26,.45,.16)
    k=1. if full else ss(t,6.7,8.0); j=0 if full else sin(t*17)*4*k
    if k>0:
        for sd in(-1,1):
            q=(hx+sd*u*(1.35+.1*(1-k))+j,hy+u*(1.55+(1-k)*3.4)); cv.form(cv.tube([(q[0]+sd*u*.5,q[1]+u*2.6),(q[0]+sd*u*.1,q[1]+u*.5),q],[u*.42,u*.33,u*.22]),.4,.1,(-u*.1,u*.05),u*.1,3)
            cv.push(q[0],q[1],u*1.55,-pi/2-sd*.38,sy=-sd); bone_hand(cv,(0,0),0,1,.12+.1*(0 if full else sin(t*6)*.3),0 if full else t,.75,False,True,1.15); cv.pop()
def s_correct(cv,t,V):
    x,y,s=cu(V); x*=.2; cu_bg(cv,V,0,.8*ss(t,3,8),t); gone(cv,V,t,x,y,s*1.04); cu_light(cv,V,t,I=1.1,amb=.13)
def s_pull(cv,t,V):
    k=ss(t,.3,6.5); z=math.exp(lerp(0,math.log(.50 if V else .52),k)); ph=(800,1000) if V else (1000,700); x,y,s=cu(V); x*=.2
    cv.push(0,lerp(0,-60,k),z,lerp(0,-.07,k)); book(cv,*ph); leaf(cv,*ph); cv.clip(rect(*ph)); cv.sketch=.25*k; cv.lw=lerp(1,.6,k); cv.boil=lerp(1,.25,k)
    c=Cam((.42,1.5,3.3),1500 if V else 1350,H=3.7 if V else 3.,dist=.8,t=9); room(cv,c); gone(cv,V,9,x,y,s*1.04,True); cv.sketch=0
    b=lerp(0,1,k)
    for i,(p,q) in enumerate([((-1,-1),(1,-1)),((-1,1),(1,1)),((-1,-1),(-1,1)),((1,-1),(1,1))]): cv.rub(sp([(p[0]*ph[0]*1.02,p[1]*ph[1]*1.02),((p[0]+q[0])/2*ph[0],(p[1]+q[1])/2*ph[1]),(q[0]*ph[0]*1.02,q[1]*ph[1]*1.02)]),75,.9,.97)
    cv.unclip(); cv.lw=1; cv.boil=1; spiral(cv,*ph); T=hold(t,8)
    ex=ss(T,4.6,7.4); u=s*.165; hp=A([x+u*.5+ex*650+18*sin(T*9)*(T<4.4),y-s*.66+u*.6+ex*700+10*sin(T*13)*(T<4.4)]); en=1-ss(t,1.2,2.9)
    cv.push(hp[0]+en*900,hp[1]+en*1200,640,.0); hand(cv,'eraser',True,t=T); cv.pop(); cv.pop()
    a=cv.lights=[(cv.W*lerp(.1,.16,k),cv.H*lerp(.80 if V else .85,.2,k),cv.W*(1.0 if V else .55)*1.05,1.35*flick(t))]; cv.amb=.13
def s_artist(cv,t,V):
    k=ss(t,0,8); c=cam(V,x=lerp(-.12,.02,k),z=lerp(5.5,6.1,k),dist=.25,t=t*.5); room(cv,c,wren=True); T=hold(t,6)
    shadow(cv,c,x=.0,dark=.03,lift=1,s=1.9); o=c.P([GIRL*[1,0,1]])[0]; f=c.f/c.Z(GIRL+[0,1,0]); cv.push(o[0],o[1],f)
    pt=ss(T,1.8,3.2); dr=ss(t,4,4.6)*(t<6.6); w=lambda x,y,z:(c.P([[x,y,z]])[0]-o)/f
    pr=w(lerp(-.05,-.72,pt)+(1-ss(T,3.4,4.2))*0+.5*ss(T,3.4,4.2),.86+.22*sin(pi*pt),2.62)+[.04*sin(T*21)*dr,0]; pl=w(-.72,.84,2.6)
    kw=dict(lean=.10+.04*sin(T*2)*.5,open_=.12+.25*ss(t,6.5,7.5),headtilt=kf(T,(.5,.12),(1,.35),(6.3,.35),(6.6,-.18)),look=(0,kf(t,(6.3,.9),(6.6,0))),reach=.6,al=.62)
    creature(cv,[pl,pr],.66,T,parts='BH',**kw); cv.pop(); desk(cv,c)
    if 0<pt<1:   # the leaf turns
        th=pi*pt; x0=-.38; yy=DY+.02; e=[x0+.30*cos(th),yy+.30*sin(th)]; F3(cv,c,[[x0,yy,2.42],[e[0],e[1],2.4],[e[0],e[1],2.82],[x0,yy,2.83]],.95,2.4)
    cv.push(o[0],o[1],f); creature(cv,[pl,pr],.66,T,parts='A',**kw); cv.pop(); p,f=candle(cv,c,t); light(cv,p,f,t)
def bigeye(cv,pr,open_,gx,gy,pup,t,live):
    """unit = half eye width. pr 0..1 is how much has been drawn. returns pencil tip"""
    up=lambda o:sp([(-1,.12),(-.5,-.30*o+.05),(.05,-.46*o+.08),(.6,-.30*o+.05),(1.02,.06)],n=8); lo=sp([(-1,.12),(-.5,.33),(.05,.40),(.6,.29),(1.02,.06)],n=8)
    th=np.linspace(-1.2,2*pi-1.2,40); I=np.c_[gx+.36*np.cos(th),gy+.02+.36*np.sin(th)]; Pp=np.c_[gx+.17*pup*np.cos(th),gy+.02+.17*pup*np.sin(th)]
    U=up(open_); crease=U*[1.04,1.1]+[0,-.17]; br=[sp([(-1.05,-.72),(-.3,-1.02),(.5,-.95),(1.15,-.62)])+[0,q*.03] for q in range(3)]
    eye=np.vstack([U,lo[::-1]])
    seq=[(U,8),(lo,4),(I,4),(Pp,4),]+[(b,4) for b in br]; n=len(seq); tip=U[0]
    if pr>.35:
        A2=np.linspace(0,2*pi,30); cv.fill(np.c_[1.25*np.cos(A2),-.02+.62*np.sin(A2)],.5,.6*ss(pr,.5,1),.16,keep=True)
        cv.fill(eye,.99,wob=0); pa=cv._path(cv.X(eye)); [ (q.save(),q.clipPath(pa,True)) for q in(cv.t,cv.l)]
        a=ss(pr,.3,.45); cv.fill(I,.45,a); f2=ss(pr,.45,.7)
        for q in range(int(46*f2)): h=q*2.4; cv.line([(gx+.18*cos(h),gy+.02+.18*sin(h)),(gx+.35*cos(h),gy+.02+.35*sin(h))],2.6,.85,1,1)
        cv.fill(Pp,0,ss(pr,.4,.5)); cv.fill(np.c_[gx-.11+.045*np.cos(th),gy-.10+.05*np.sin(th)],1.1,ss(pr,.5,.6)); cv.fill(U-[0,.0]+[0,0],.3,0) ; cv.fill(np.vstack([U+[0,-.2],(U+[0,.11])[::-1]]),.2,.55*a,.05,keep=True)
        cv.line(np.vstack([I,I[:1]]),4,a)
        for s in(-1,1): 
            for q in range(4): cv.line(sp([(s*.98,.1),(s*(.8-.04*q),.0+.07*q),(s*(.6-.03*q),-.03+.09*q)]),1.6,.55*a,1,3)
        [q.restore() for q in(cv.t,cv.l)]
    for i,(p,w) in enumerate(seq):
        u=pr*n-i
        if u<=0: break
        if not(i in(2,3) and pr>.35): cv.line(p,w,1,3,2,upto=min(1,u))
        tip=p[min(len(p)-1,int(len(p)*min(1,u)))]
    m=ss(pr,.6,1)
    N=30
    for q in range(int(N*m)):
        J=int((q+.6)/N*len(U)); g=(q-N/2)/N; l=(.19+.10*((q*7)%5)/4)*(1.15-1.3*g*g); o2=open_
        cv.line(sp([U[J],U[J]+[g*.12,-l*.55*o2+.05*(1-o2)],U[J]+[g*.55,-l*o2+.16*(1-o2)]]),5.5,1,2,1.5)
    for q in range(int(12*m)): J=int((q+.6)/12*len(lo)); cv.line([lo[J],lo[J]+[(q-6)*.012,.08]],2,.7,1)
    for q in range(int(24*m)): x=-1.1+q*.09; cv.line([(x,.5+.05*sin(q)),(x+.2,.72+.05*sin(q*2))],2,.45,1)
    return tip
def s_eye(cv,t,V):
    k=ss(t,0,9.5); a,b=(800,1000) if V else (1000,700); cv.push(0,30,lerp(.6,.82,k) if V else lerp(.62,.9,k),lerp(-.07,.0,k)); book(cv,a,b); leaf(cv,a,b); spiral(cv,a,b)
    # faint ghost of Wren pressed through from the leaf before
    cv.smear(sp([(-150,-260),(0,-330),(150,-260),(170,200)]),60,.7,.18); cv.smear(sp([(-150,-260),(-175,200)]),60,.7,.18)
    pr=min(1,max(0,(t-.7)/4.3)); live=t>6; sh=ss(t,5.9,6.05); bl=max(pulse(t,6.35,.22),pulse(t,6.95,.16),pulse(t,9.0,.12))
    gx=kf(t,(6.0,0),(7.2,0),(7.35,-.42),(7.9,-.42),(8.05,.40),(8.5,.40),(8.65,0)); gy=kf(t,(8.5,0),(8.65,.0),(10.2,.0),(10.35,-.12)); fr=ss(t,8.7,9.3); j=.012*fr*sin(t*43)
    cv.push(0,10,430 if V else 440); tip=bigeye(cv,pr,(1-.92*bl)*(1+.18*fr),gx+j,gy+j,1+.35*pulse(t,7.4,.6)-.55*fr,t,live)
    T=hold(t,8); en=1-ss(t,.1,.7); ex=ss(T,5.1,5.8)
    if t<5.9: cv.push(tip[0]+en*1.2+ex*2.4,tip[1]+en*1.2+ex*2.2,1.15); hand(cv,'pencil',True,t=T); cv.pop()
    d=ss(T,9.6,11.0)
    if d>0: cv.push(lerp(1.5,.1,d),lerp(-2.6,-.15,d)+.0,lerp(1.5,2.0,d),lerp(-1.6,-1.25,d)); hand(cv,'eraser',True,t=T); cv.pop()
    cv.pop(); cv.pop(); plight(cv,V,t,I=1.1-.35*d,R=1.25,amb=.14*(1-.4*d))
# name, seconds, transition in, seconds of overlap, drawn on ones?
SHOTS=[(s_attic,9.6,'dark',3.0,0),(s_door,8.0,'smear',.9,0),(s_face,8.6,'dissolve',.9,0),(s_turn,9.0,'smear',.8,0),(s_stain,8.4,'dark',1.4,0),(s_pool,12.6,'dark',1.6,0),(s_fingers,6.2,'smear',.6,0),
 (s_scrub1,3.2,'cut',0,1),(s_torn,3.6,'smear',.5,1),(s_scrub2,3.5,'cut',0,1),(s_relief,5.6,'dissolve',1.2,0),(s_noface,4.0,'smear',.8,0),(s_correct,9.0,'dark',1.4,0),(s_pull,8.0,'cut',0,1),(s_artist,8.0,'dark',1.6,0),(s_eye,11.2,'smear',.9,0)]
END=1.8
STARTS=np.r_[0,np.cumsum([s[1] for s in SHOTS])]; TOTAL=float(STARTS[-1]+END)
def ink_of(S,i,t,V,k): cv=CV(S,k); SHOTS[i][0](cv,t,V); return cv.ink()
def drawing(S,f,V):
    """24fps frame index -> (key, ink params)"""
    T=f/24; i=min(len(SHOTS)-1,int(np.searchsorted(STARTS,T+1e-6,side='right')-1)); ones=SHOTS[i][4]; q=f if ones or(T-STARTS[i]<SHOTS[i][3] and SHOTS[i][2]=='smear') else f-f%2; return q,i
def render(S,f,V):
    q,i=drawing(S,f,V); T=q/24; t=T-STARTS[i]; k=q//2; fn,d,tr,td,_=SHOTS[i]; black=np.zeros((S.H,S.W),np.float32)
    if T>STARTS[-1]: 
        a=ink_of(S,i,t,V,k); u=min(1,(T-STARTS[-1])/(END-.5)); n=S.blot; n=(n-n.min())/np.ptp(n); v=ss(u)*1.3-.12; o=a*sstep(n,v-.06,v+.06)
    else:
        o=ink_of(S,i,t,V,k)
        if t<td:
            u=t/td
            if i==0: o=tr_dark(S,black,o,.45+.55*u)
            else: 
                p=ink_of(S,i-1,t+SHOTS[i-1][1],V,k); o={'smear':tr_smear,'dark':tr_dark,'dissolve':tr_dissolve}[tr](S,p,o,u)
    v=(k*3+k//4)%S.NV; return finish(o,S.paper[v])
