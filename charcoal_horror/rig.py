from engine import *
sin,cos,pi=math.sin,math.cos,math.pi
class Cam:
    def __init__(s,pos,f,yaw=0,pitch=0,dist=0,t=0,H=3.3,roll=0):
        s.p=A(pos); s.f=f; s.yaw=yaw; s.pitch=pitch; s.d=dist; s.t=t; s.H=H; s.roll=roll
    def P(s,p,warp=True):
        p=np.atleast_2d(A(p)).copy()
        if s.d and warp:
            y,x,z=p[:,1].copy(),p[:,0].copy(),p[:,2].copy()
            p[:,0]+=s.d*(.22*np.sin(y*2.1+s.t*1.3)+.1*np.sin(y*5+z*2-s.t*2.1))-s.d*.13*x*np.clip(y,0,4)*.5
            p[:,1]+=s.d*(.16*np.sin(x*1.9-s.t*1.1+z)+.06*np.sin(x*5+s.t*2))
        q=p-s.p; cy,sy=cos(s.yaw),sin(s.yaw)
        x=q[:,0]*cy+q[:,2]*sy; z=-(-q[:,0]*sy+q[:,2]*cy); y=q[:,1]
        cp,sp_=cos(s.pitch),sin(s.pitch); y,z=y*cp-z*sp_, z*cp+y*sp_
        z=np.maximum(z,.12); return np.c_[s.f*x/z,-s.f*y/z]
    def Z(s,p):
        q=A(p)-s.p; z=q[0]*sin(s.yaw)-q[2]*cos(s.yaw); return max(.12,z*cos(s.pitch)+q[1]*sin(s.pitch))
def seg3(a,b,n=14): t=np.linspace(0,1,n)[:,None]; return A(a)*(1-t)+A(b)*t
def poly3(ps,n=10): return np.vstack([seg3(ps[i],ps[(i+1)%len(ps)],n)[:-1] for i in range(len(ps))])
def L3(cv,c,a,b,w=2,al=.8,**k): cv.line(c.P(seg3(a,b)),w,al,**k)
def F3(cv,c,ps,tone,line=0,al=.8,**k):
    q=c.P(poly3(ps)); cv.fill(q,tone,**k)
    if line: cv.line(np.vstack([q,q[:1]]),line,al)

DX0,DX1,DH=.72,1.52,2.02     # the door
CAN=A([-.90,.93,2.55])      # the candle
GIRL=A([-.42,0,2.05])
@stable(1)
def room(cv,c,door=0.,dopen=0.,portraits=True,wren=False):
    W=2.35; EV=c.H*.62; PK=c.H; ZF=5.2
    prof=lambda z:[[-W,0,z],[-W,EV,z],[-.95,PK,z],[.95,PK,z],[W,EV,z],[W,0,z]]
    F3(cv,c,prof(0),.70)
    F3(cv,c,[[-W,0,0],[-W,EV,0],[-W,EV,ZF],[-W,0,ZF]],.46); F3(cv,c,[[W,0,0],[W,EV,0],[W,EV,ZF],[W,0,ZF]],.4)
    F3(cv,c,[[-W,EV,0],[-.95,PK,0],[-.95,PK,ZF],[-W,EV,ZF]],.33); F3(cv,c,[[W,EV,0],[.95,PK,0],[.95,PK,ZF],[W,EV,ZF]],.3)
    F3(cv,c,[[-.95,PK,0],[.95,PK,0],[.95,PK,ZF],[-.95,PK,ZF]],.2)
    F3(cv,c,[[-W,0,0],[W,0,0],[W,0,ZF],[-W,0,ZF]],.6)
    # back wall planks
    r=np.random.default_rng(5); x=-W+.3
    while x<W-.1:
        top=PK if abs(x)<.95 else EV+(PK-EV)*(W-abs(x))/(W-.95); L3(cv,c,[x,0,0],[x+r.normal(0,.02),top,0],2,.75)
        for _ in range(3):
            y=r.uniform(.1,top-.3); xx=x+r.uniform(.05,.25); L3(cv,c,[xx,y,0],[xx+r.normal(0,.02),y+r.uniform(.2,.7),0],1.2,.4,passes=1)
        x+=r.uniform(.27,.36)
    for x in np.linspace(-W,W,15)[1:-1]: L3(cv,c,[x,0,0],[x,0,ZF],2,.8)
    for i in range(9): x=-W+(i*.618%1)*2*W; z=(i*.37%1)*3.5; L3(cv,c,[x,0,z],[x+.3,0,z],1.6,.6,passes=1)
    for sg in(-1,1):
        for y in np.arange(.34,EV,.34): L3(cv,c,[sg*W,y,0],[sg*W,y,ZF],1.8,.6)
        for z in np.arange(.9,ZF,.95):       # rafters
            F3(cv,c,[[sg*W,EV,z],[sg*.95,PK,z],[sg*.95,PK,z+.16],[sg*W,EV,z+.16]],.14,1.6); F3(cv,c,[[sg*W,0,z],[sg*W,EV,z],[sg*W,EV,z+.13],[sg*W,0,z+.13]],.24,1.6)
    p=prof(0)
    for i in range(5): L3(cv,c,p[i],p[i+1],3.2,.95)
    L3(cv,c,p[0],p[5],3.4,1); F3(cv,c,[[-W,0,.01],[W,0,.01],[W,.13,.01],[-W,.13,.01]],.4,1.8)
    if portraits:
        for i,(x,y,a,b) in enumerate([(-1.75,1.72,.19,.26),(-1.18,2.02,.14,.19),(.28,1.98,.17,.23),(1.93,1.72,.17,.23)]):
            if c.H<3 and y>1.9: y-=.1
            th=np.linspace(0,2*pi,25)[:-1]; el=lambda k,oy=0:np.c_[x+a*k*np.cos(th),y+oy+b*k*np.sin(th),0*th+.02]
            L3(cv,c,[x,y+b*1.2,0],[x,y+b*1.55,0],1.4,.7)
            q=c.P(el(1.2)); cv.fill(q,.16); cv.line(np.vstack([q,q[:1]]),2.4,.9); q=c.P(el(.95)); cv.fill(q,.42); cv.line(np.vstack([q,q[:1]]),1.4,.8)
            bu=np.c_[x+a*A([-.75,-.5,-.15,.15,.5,.75]),y+b*A([-.75,-.45,-.3,-.3,-.45,-.75]),0*A([1]*6)+.03]; cv.fill(c.P(bu),.12)
            hh=np.c_[x+a*.52*np.cos(th),y+b*(.1+.5*np.sin(th)),0*th+.03]; cv.fill(c.P(hh),.13)
            hh=np.c_[x+a*.34*np.cos(th),y+b*(.04+.38*np.sin(th)),0*th+.04]; q=c.P(hh); cv.fill(q,.86); cv.line(np.vstack([q,q[:1]]),1.2,.7)
            if wren and i==1:
                for sg in(-1,1): cv.fill(c.P(np.c_[x+sg*a*A([0,.45,.55,.6,.33,.33,.3]),y+b*A([.52,.4,.0,-.75,-.75,0,.25]),A([.05]*7)]),.08)
                cv.fill(c.P(np.c_[x+a*A([-.3,-.1,0,.1,.3,.12,0,-.12]),y+b*A([-.5,-.42,-.46,-.42,-.5,-.6,-.55,-.6]),A([.05]*8)]),.95)
            cv.line(c.P([[x-a*.2,y+b*.1,.05],[x+a*.22,y+b*.06,.05]]),1.2,.25,passes=1)   # rubbed out
    if door>0: draw_door(cv,c,door,dopen)
def door_paths():
    x0,x1,h=DX0,DX1,DH; m=.11
    return [([x0,0],[x0,h]),([x0,h],[x1,h]),([x1,h],[x1,0]),([x0-m,0],[x0-m,h+m]),([x0-m,h+m],[x1+m,h+m]),([x1+m,h+m],[x1+m,0]),
     ([x0+.14,1.12],[x0+.14,h-.17]),([x0+.14,h-.17],[x1-.14,h-.17]),([x1-.14,h-.17],[x1-.14,1.12]),([x1-.14,1.12],[x0+.14,1.12]),
     ([x0+.14,.17],[x0+.14,.92]),([x0+.14,.92],[x1-.14,.92]),([x1-.14,.92],[x1-.14,.17]),([x1-.14,.17],[x0+.14,.17]),([x1-.1,.99],[x1-.05,1.03])]
def door_tip(u):
    ps=door_paths(); u=min(.9999,max(0,u))*len(ps); i=int(u); a,b=ps[i]; f=ss(u-i); return [lerp(a[0],b[0],f),lerp(a[1],b[1],f),.02]
@stable(2)
def draw_door(cv,c,door,op=0.):
    x0,x1,h=DX0,DX1,DH; ps=door_paths(); g=ss(door,.35,1)
    if g>0:
        F3(cv,c,[[x0-.11,0,.01],[x0-.11,h+.11,.01],[x1+.11,h+.11,.01],[x1+.11,0,.01]],.33,a=g*.9)
        F3(cv,c,[[x0,0,.012],[x0,h,.012],[x1,h,.012],[x1,0,.012]],.47,a=g*.9)
    if op>0: F3(cv,c,[[x0,0,.013],[x0,h,.013],[x1,h,.013],[x1,0,.013]],0.0)
    if op<=0:
        for i,(a,b) in enumerate(ps):
            u=door*len(ps)-i
            if u>0: L3(cv,c,[*a,.02],[*b,.02],3 if i<6 else 2,1,upto=min(1,u),passes=3)
        if door>=1:
            kn=c.P([[x1-.075,1.01,.05]])[0]; rr=.035*c.f/c.Z([x1,1,0]); th=np.linspace(0,2*pi,12); cv.fill(np.c_[kn[0]+rr*np.cos(th),kn[1]+rr*np.sin(th)],.08)
    else:
        for i in range(3,6): a,b=ps[i]; L3(cv,c,[*a,.02],[*b,.02],3,1)
        th=op*1.9; M=lambda x,y:[x0+(x-x0)*cos(th),y,.02+(x-x0)*sin(th)]
        F3(cv,c,[M(x0,0),M(x0,h),M(x1,h),M(x1,0)],.42,3)
        for a,b in ps[6:14]: L3(cv,c,M(*a),M(*b),2,.9)

@stable(3)
def shadow(cv,c,x=-.05,lift=0.,turn=0.,reach=0.,dark=.10,s=1.55):
    """Wren's shadow on the back wall. It has its own ideas."""
    f=c.f/c.Z([x,1,0]); o=c.P([[x,0,.01]])[0]; cv.push(o[0],o[1],f)
    g=lambda p:[[q[0]*s,-q[1]] for q in p]; hx=turn*.16; hy=lift*.13
    B=sp(g([(-.36,0),(-.38,.9),(-.3,1.3),(-.1,1.42),(.1,1.42),(.3,1.3),(.38,.9),(.36,0)]),n=4)
    hd=sp(g([(hx-.21,1.22+hy),(hx-.2,1.62+hy),(hx-.1,1.88+hy),(hx+.02,1.93+hy),(hx+.14,1.86+hy),(hx+.2+turn*.03,1.62+hy),(hx+.2,1.22+hy)]),True,5)
    cv.fill(B,dark,.93,.05,2,keep=True); cv.fill(hd,dark,.93,.035,2,keep=True)
    if reach>0:
        ex=lerp(.42,1.0,reach); arm=cv.tube(g([(.25,1.15),(lerp(.3,.52,reach),1.0),(ex*.62+.06,lerp(.8,1.12,reach)),(ex*.75+.05,lerp(.7,1.12,reach))]),[.1,.07,.05,.045]); cv.fill(arm,dark,.93,.02,2,keep=True)
        for i in range(4):
            a=(i-1.5)*.23; hx0,hy0=ex*.75+.05,lerp(.7,1.12,reach); cv.fill(cv.tube(g([(hx0,hy0),(hx0+.1*reach,hy0+.1*a),(hx0+.21*reach,hy0+.21*a-.02)]),[.025,.016,.006]),dark,.93,.008,1,keep=True)
    cv.pop()

# ---------------------------------------------------------------- Wren
@stable(4)
def head(cv,yaw=0,pitch=0,blink=0,gx=0,gy=0,brow=0,mouth=0,pupil=1,er=0,ld=(-.35,.3),detail=1,hair_t=0,fear=0,erL=None,style=None,black=0,smile=0,hair=.12):
    """units: face half-width = 1. er: features erased 0..1; erL=(eyeL,eyeR,nose,mouth) overrides"""
    lt=A(ld); hs=lambda n,a:n*a
    er4=erL if erL is not None else (er,)*4
    fx=lambda a:sin(max(-pi/2,min(pi/2,a+yaw)))
    # hair behind
    sw=.05*sin(hair_t*1.7)
    bk=sp([(-.55,-1.32),(0,-1.45),(.55,-1.32),(1.05,-.8),(1.2,.0),(1.24,1.0),(1.28+sw,2.1),(1.12+sw,2.6),(.98+sw,2.35),(.8+sw,2.75),(.6,2.2),(.3,1.9),(-.3,1.9),(-.6,2.2),(-.8+sw,2.75),(-.98+sw,2.35),(-1.12+sw,2.6),(-1.3+sw,2.1),(-1.24,1.0),(-1.2,0),(-1.05,-.8)],True,5)
    short=style in('dan','ten')
    if short:
        k=1 if style=='dan' else 1.12
        bk=sp([(-.6,-1.42),(0,-1.55),(.6,-1.42),(1.04,-.95),(1.13*k,-.2),(1.0*k,.1 if k==1 else 1.05),(.6,.3 if k==1 else 1.2),(-.6,.3 if k==1 else 1.2),(-1.0*k,.1 if k==1 else 1.05),(-1.13*k,-.2),(-1.04,-.95)],True,5)
    cv.fill(bk,hair*.85,wob=1.5)
    if style=='dan':
        for s in(-1,1): cv.form(sp([(s*.92,-.12),(s*1.12,-.2),(s*1.16,.1),(s*1.02,.42),(s*.9,.4)],True,5),.9,.45,(-.05,.05),.06,2)
    # neck
    if abs(yaw)<2 or style in('dan','ten'): ny=.9 if cos(yaw)>-.1 else .1; cv.form(sp([(-.36 if ny>.5 else -.5,ny),(-.34 if ny>.5 else -.44,1.8 if ny>.5 else 1.1),(-.6,2.35),(.6,2.35),(.34 if ny>.5 else .44,1.8 if ny>.5 else 1.1),(.36 if ny>.5 else .5,ny)],False,4),.62 if ny>.5 else .85,.3 if ny>.5 else .42,(-.1,.42),.12,1.6)
    if cos(yaw)>-.35:
        o=sin(yaw)*.16; ch=sin(yaw)*.28; py=pitch
        F=sp([(o-.62,-1.0),(o,-1.15),(o+.62,-1.0),(o+.96,-.35),(o+.95,.25),(o+.74+ch*.2,.82),(ch+.36,1.24),(ch,1.38),(ch-.36,1.24),(o-.74+ch*.2,.82),(o-.95,.25),(o-.96,-.35)],True,6)
        cv.form(F,1. if style=='ghost' else .96,.36 if style=='ghost' else .5,tuple(lt*.55),.28,2)
        vis=lambda a:max(0,(cos(a+yaw)-.12)/.88)
        # sockets, eyes
        for i,a in enumerate((-.43,.43)):
            v=vis(a); e=er4[i]
            if v<=.02: continue
            x,y=fx(a)*.97,.06+py*.35; w=.30*v**.75; op=1-e
            if op>.02:
                th=np.linspace(0,2*pi,17)[:-1]
                cv.fill(np.c_[x+w*1.45*np.cos(th),y+.02+.33*np.sin(th)],.42,.55*op,.10,keep=True)
                if style=='ghost': cv.fill(np.c_[x+w*1.5*np.cos(th),y+.05+.42*np.sin(th)],.22,.7*op,.12,keep=True)
                b=blink; up=.2*(1+.35*fear)*(1-b)+.012; lo=.14*(1+.3*fear)*(1-b*.6)
                eye=np.vstack([sp([(x-w,y+.03),(x-w*.4,y-up*.9),(x+w*.35,y-up),(x+w,y+.0)],n=5),sp([(x+w,y),(x+w*.3,y+lo),(x-w*.4,y+lo),(x-w,y+.03)],n=5)])
                if b<.85:
                    cv.fill(eye,.98,op,wob=.4); pa=cv._path(cv.X(eye)); 
                    for c in(cv.t,cv.l): c.save(); c.clipPath(pa,True)
                    ix,iy=x+gx*w*.5,y-.02+gy*.11; R=.165; I=lambda r,k=1:np.c_[ix+r*v**.6*np.cos(th),iy+r*np.sin(th)]
                    cv.fill(I(R),.30,op,wob=.4); cv.line(np.vstack([I(R),I(R)[:1]]),2.6,op,3,.8)
                    for q in range(10): h=q*.63; cv.line([(ix+R*.45*cos(h),iy+R*.45*sin(h)),(ix+R*.95*cos(h),iy+R*.95*sin(h))],1.4,.8*op,1,.3)
                    cv.fill(I(.085*pupil),.0,op,wob=.3); cv.fill(np.c_[ix-.06+.034*np.cos(th),iy-.06+.034*np.sin(th)],1.,op,wob=0)
                    cv.fill([(x-w,y-up-.1),(x+w,y-up-.1),(x+w,y-up*.45),(x-w,y-up*.45)],.3,.45*op,.05,keep=True)
                    if black>0: cv.fill([(x-w,y-.5),(x+w,y-.5),(x+w,y+.5),(x-w,y+.5)],0,black,wob=0)
                    for c in(cv.t,cv.l): c.restore()
                if black>.5:
                    for q in range(6): rr=cv.rng(False); xx=x+rr.uniform(-.7,.7)*w; cv.line(sp([(xx,y+lo*.8),(xx+.02,y+lo+.18),(xx-.01,y+lo+.25+.45*rr.random()*black)]),3,.8*black,1)
                n=len(eye)//2; cv.line(eye[:n],5.2,op,4,1.2); cv.line(eye[n:],2,.75*op,2)
                for q in range(6):   # lashes, tired creases
                    j=int((q+.8)*n/7); sg=(q-2.5)*.018; p0=eye[j]; cv.line([p0,(p0[0]+sg*1.6,p0[1]-.075*(1-1.9*b))],1.7,.75*op,1,.4)
                cv.line(sp([(x-w*.9,y-up-.10+b*.1),(x,y-up-.17+b*.1),(x+w*.9,y-up-.08+b*.1)]),1.6,.6*op)
                for q in range(3): cv.line(sp([(x-w*.75,y+lo+.06+q*.05),(x,y+lo+.12+q*.055),(x+w*.7,y+lo+.05+q*.05)]),1.3,(.55-.13*q)*op,1)
                s=-1 if a<0 else 1; bi=-.36-brow*.16+py*.35; bo=-.33+brow*.05+py*.35
                bp=sp([(x-s*w*.95,bi),(x,bi*.55+bo*.45-.07),(x+s*w*1.15,bo+.03)])
                for q in range(4): cv.line(bp+[0,q*.014],3,.75*op,1,1.2)
        op=1-er4[2]
        if op>.02 and cos(yaw)>.1:
            nx=sin(yaw)*1.12; s=-1 if lt[0]>0 else 1; y=py*.35
            cv.fill(sp([(nx+s*.03,.05+y),(nx+s*.16,.55+y),(nx+s*.05,.62+y)],True,4),.4,.45*op,.05,keep=True)
            cv.line(sp([(nx+s*.07,.12+y),(nx+s*.09,.36+y),(nx+s*.15,.5+y),(nx+s*.12,.6+y)]),1.9,.7*op); cv.line(sp([(nx-.12,.575+y),(nx-.03,.62+y),(nx+.05,.62+y),(nx+.13,.57+y)]),2.4,.9*op)
        op=1-er4[3]
        if smile>0:
            op=0; mx=sin(yaw)*.95; w=lerp(.25,.80,smile); y=.9+py*.33; g=.03+.30*smile*(.35+mouth); u=np.linspace(-1,1,15)
            T_=np.c_[mx+w*u,y-.42*smile*np.abs(u)**2.2]; B_=np.c_[mx+w*u,y+g*(1-u*u)**.6-.42*smile*np.abs(u)**2.2]
            cv.fill(np.vstack([T_,B_[::-1]]),.02,wob=1); cv.line(T_,4,1,3); cv.line(B_,4,1,3)
            for q in range(1,14):
                a_,b_=T_[q],B_[q]; h_=b_[1]-a_[1]; e_=w*.055
                if h_>.05: cv.fill([(a_[0]-e_,a_[1]+.01),(a_[0]+e_,a_[1]+.01),(a_[0]+e_*.7,a_[1]+h_*.43),(a_[0]-e_*.7,a_[1]+h_*.43)],.9,1,wob=.5); cv.fill([(b_[0]-e_*.8,b_[1]-h_*.38),(b_[0]+e_*.8,b_[1]-h_*.38),(b_[0]+e_,b_[1]-.01),(b_[0]-e_,b_[1]-.01)],.8,1,wob=.5)
            for s in(-1,1):
                for q in range(3): cv.line(sp([(mx+s*w*(1.02+.05*q),y-.42*smile-.12),(mx+s*w*(1.1+.06*q),y-.36*smile+.05),(mx+s*w*(.98+.05*q),y-.2*smile+.18)]),2,.7*smile,1)
        if op>.02 and cos(yaw)>.1:
            mx=sin(yaw)*.95; w=.25*max(.4,cos(yaw))*(1-.2*mouth); y=.9+py*.33; m=mouth*.19
            if mouth>.12: cv.fill(sp([(mx-w*.8,y),(mx-w*.35,y-.01-m*.42),(mx+w*.35,y-.01-m*.42),(mx+w*.8,y),(mx+w*.35,y+m),(mx-w*.35,y+m)],True,4),.03,op,wob=.5)
            cv.line(sp([(mx-w,y+.015),(mx-w*.35,y-.03-m*.45),(mx,y-.005-m*.4),(mx+w*.35,y-.03-m*.45),(mx+w,y+.015)]),2.8,.95*op,3); cv.line(sp([(mx-w*.5,y+.085+m),(mx,y+.105+m),(mx+w*.5,y+.085+m)]),1.8,.7*op)
        # freckles of dirt / cheek hatching on shade side
        s=1 if lt[0]<0 else -1
        for q in range(9):
            yy=.15+q*.095; xx=o+s*(.86-.03*q*q*.12); 
            if (xx-o)*s>.3: cv.line([(xx,yy),(xx-s*.26,yy+.17)],1.5,.5,1,.8)
    # hair curtains
    cv.n=4900
    if short:
        k=max(-1.57,min(1.57,yaw)); o=sin(k)*.55; bkv=ss(abs(yaw),1.3,2.1)
        if bkv>0: cv.fill(bk,hair,1 if bkv>.5 else bkv*2)
        n=6; e=[]
        for q in range(n+1):
            u=q/n*2-1; a=u*1.15+yaw; x=sin(max(-1.57,min(1.57,a)))*.98; hy=-.92+.42*abs(u)**3+(.0 if style=='dan' else .12)
            e.append((x,hy-.12)); 
            if q<n: a2=(u+1/n)*1.15+yaw; e.append((sin(max(-1.57,min(1.57,a2)))*.96+.10,hy+[.20,.34,.24,.30,.16,.22][q]))
        cap=np.vstack([sp([(-1.12,-.2),(-1.06,-.95),(-.6,-1.44),(0,-1.58),(.6,-1.44),(1.06,-.95),(1.12,-.2)],n=6),A(e)[::-1]])
        cv.fill(cap,hair,wob=2); cv.line(np.vstack([cap,cap[:1]]),2.6,.95)
        for q in range(int(46*detail)):
            rr=cv.rng(False); u=rr.uniform(-1,1); y0=-1.5+.35*abs(u)**2; L=rr.uniform(.25,.6)
            cv.line(sp([(u*.85,y0-.03),(u*.95+o*.15,y0+L*.5),(u*1.02+o*.25+rr.normal(0,.05),y0+L)]),rr.uniform(1.6,3.4),.9 if hair<.4 else .6,1,1.5,white=(q%7==0 and hair<.4))
        for q in range(int(14*detail)):
            rr=cv.rng(False); u=rr.uniform(-1,1); x=u*.9; y0=-1.52+.4*u*u; cv.line(sp([(x,y0+.1),(x*1.08+.03,y0-.08),(x*1.2+rr.normal(0,.06),y0-.16-rr.random()*.1)]),3,1,1)
        if style=='ten':
            for s in(-1,1):
                P=[(s*.98,-.75),(s*1.14,-.2),(s*1.2,.5),(s*1.12,1.12),(s*.86,1.18),(s*.88,.4),(s*.86,-.2)]; cv.fill(sp(P,True,5),hair)
                for q in range(9): u=q/8; cv.line(sp([(s*(.92+.15*u),-.6),(s*(.9+.26*u),.3),(s*(.88+.24*u),1.12)]),2,.8,1)
        return
    rows=np.linspace(0,1,9); ys=-1.2+rows*3.75
    ap=[-.02,.42,.74,.93,1.0,1.05,1.12,1.2,1.25]
    for sd in(-1,1):
        out=[(-1.03*sd*-1*1.0*[.18,.86,1.1,1.17,1.2,1.24,1.28,1.3,1.14][i]+(sw if i>5 else 0),y) for i,y in enumerate(ys)]
        inn=[]
        for i,y in enumerate(ys):
            a=sd*ap[i]+yaw
            x=sin(max(-pi/2,min(pi/2,a)))*(.93 if i<6 else .8)
            inn.append((x+(sw if i>5 else 0),y))
        out[0]=(sin(yaw)*.5 if abs(yaw)<1.6 else 0,-1.4); inn[0]=(sin(max(-1.57,min(1.57,yaw)))*.8,-1.12)
        wd=[(o_[0]-i_[0])*sd for o_,i_ in zip(out,inn)]
        if max(wd)<.05: continue
        O=sp(out,n=5); I=sp(inn,n=5); cv.fill(np.vstack([O,I[::-1]]),.13,wob=1.5)
        N=int(26*detail)
        for q in range(N):
            u=(q+.5)/N; st=O*(1-u)+I*u; r=cv.rng(False); st=st+np.cumsum(r.normal(0,.006,st.shape),0)
            i0=r.integers(0,10); hl=abs(u-.55)<.2 and q%2
            cv.line(st[i0:i0+r.integers(16,36)],2.2 if not hl else 1.5,.9 if not hl else .5,1,1.6,white=bool(hl))
        cv.line(I,3,1,2); cv.line(O,2.6,.9,2)
        for q in range(int(16*detail)):      # strands breaking the silhouette
            rr=cv.rng(False); st=O+np.cumsum(rr.normal(sd*.004,.011,O.shape),0); i0=rr.integers(0,26); cv.line(st[i0:i0+rr.integers(8,20)],rr.uniform(1.4,4),.95,1,2.2)
        for q in range(int(7*detail)):
            rr=cv.rng(False); x0=lerp(out[7][0],inn[7][0],rr.random()); cv.line(sp([(x0,2.05),(x0+.03*sd,2.45),(x0+rr.normal(0,.09),2.75+rr.random()*.35)]),5,1,2,2)
    # flyaway strands
    for q in range(6):
        r=cv.rng(False); x=r.uniform(-1.2,1.2); cv.line(sp([(x*.6,-1.36),(x*1.05,-.7-r.random()),(x*1.2+.1*sin(hair_t+q),.4+r.random())]),1.2,.6,1,3)

def ik(a,b,l1,l2,s=1):
    a,b=A(a),A(b); d=b-a; D=min(np.hypot(*d),l1+l2-1e-3); u=d/np.hypot(*d); x=(D*D+l1*l1-l2*l2)/(2*D); h=math.sqrt(max(0,l1*l1-x*x))
    return a+u*x+s*h*A([-u[1],u[0]])
@stable(20)
def girl_body(cv,c,lean=0,breath=0,hk={},hx=0,turn=0,hy=0,at=None):
    if at: o,f=at[:2],at[2]
    else: f=c.f/c.Z(GIRL+[0,1,0]); o=c.P([GIRL+[0,1.0,0]],False)[0]
    cv.push(o[0],o[1],f)
    b=breath*.008
    T=sp([(-.115,-.42-b),(-.27,-.35-b),(-.345,-.2-b),(-.36,.2),(-.33,.6),(.33,.6),(.36,.2),(.345,-.2-b),(.27,-.35-b),(.115,-.42-b)],True,5)
    cv.form(T,.44,.12,(-.07,.05),.08,2.8)
    for i in range(12): x=-.28+i*.051; cv.line(sp([(x*.8,-.3+abs(x)*.2),(x,0),(x*1.02,.4)]),1.4,.5,1)
    def _c():
        for s in(-1,1):   # pale collar
            col=sp([(0,-.40-b),(s*.07,-.43-b),(s*.145,-.385-b),(s*.165,-.30-b),(s*.075,-.315-b)],False,4); cv.form(col,.98,.6,(-.03,.02),.03,2)
    if turn>1.1: _c()
    cv.push(hx-.0,-.66-b+hy,.165,lean); head(cv,yaw=turn,**hk); cv.pop()
    if turn<=1.1: _c()
    cv.pop(); return f,o
@stable(5)
def girl_arms(cv,c,tip,tipL,breath=0,tone=.44,shade=.1,skin=.95,creat=False):
    """arms over the desk, world hand positions"""
    f=c.f/c.Z(GIRL+[0,1,0]); o=c.P([GIRL+[0,1.0,0]],False)[0]
    for s,h in((-1,tipL),(1,tip)):
        q=(c.P([h],False)[0]-o)/f; q=q+[s*.035,-.03]; cv.push(o[0],o[1],f)
        sh=A([s*.29,-.24-breath*.008]); w=q+[s*.05,-.055]; e=ik(sh,w,.36,.33,-s); e[1]=min(e[1],.2)
        cv.form(cv.tube([sh,(sh+e)/2+[s*.02,0],e,(e+w)/2,w],[.085,.078,.07,.055,.048]),tone,shade,(-.03,.03),.035,2.4)
        cv.form(cv.tube([w,(w+q)/2,q],[.034,.04,.026]),skin,.55,(-.015,.012),.015,1.8)
        for k in range(4): 
            a=(k-1.5)*.017; cv.form(cv.tube([q+[a,-.008],q+[a*1.4-s*.012,.022],q+[a*1.3-s*.03,.043]],[.0105,.0095,.006],4),skin,.6,(-.004,.004),.005,1.3)
        cv.pop()
DZ0,DZ1,DX_0,DX_1,DY=2.28,3.02,-1.12,.52,.78
@stable(6)
def desk(cv,c,book=True,t=0,candle=1.):
    F3(cv,c,[[DX_0,DY-.12,DZ1],[DX_1,DY-.12,DZ1],[DX_1,0,DZ1],[DX_0,0,DZ1]],.10)
    for x in(DX_0+.04,DX_1-.12): F3(cv,c,[[x,DY-.1,DZ1],[x+.09,DY-.1,DZ1],[x+.075,0,DZ1],[x+.015,0,DZ1]],.3,2.4)
    F3(cv,c,[[DX_0,DY,DZ0],[DX_1,DY,DZ0],[DX_1,DY,DZ1],[DX_0,DY,DZ1]],.66,2.8)
    F3(cv,c,[[DX_0,DY,DZ1],[DX_1,DY,DZ1],[DX_1,DY-.13,DZ1],[DX_0,DY-.13,DZ1]],.3,2.8)
    for z in np.linspace(DZ0,DZ1,7)[1:-1]: L3(cv,c,[DX_0,DY,z],[DX_1,DY,z+.01],1.5,.55)
    if book:
        for dx,y in((0,.006),(.01,.018)): F3(cv,c,[[-.68+dx,DY+y,2.4],[-.1+dx,DY+y,2.42],[-.08+dx,DY+y,2.84],[-.72+dx,DY+y,2.82]],.98,2)
@stable(7)
def candle(cv,c,t,lit=1.,flick=0.):
    b=CAN*[1,0,1]+[0,DY,0]; f=c.f/c.Z(CAN); o=c.P([b],False)[0]; cv.push(o[0],o[1],f)
    th=np.linspace(0,2*pi,17)[:-1]
    cv.form(np.c_[.1*np.cos(th),.028*np.sin(th)],.5,.15,(-.02,-.01),.02,2)
    cv.form(sp([(-.034,0),(-.034,-.12),(-.036,-.145),(-.01,-.152),(.03,-.145),(.036,-.1),(.034,0)],True,4),1,.6,(-.014,0),.014,2)
    cv.line([(-.03,-.14),(-.028,-.07),(-.034,-.03)],2,.6); cv.line([(0,-.15),(.002,-.175)],2.6,1)
    if lit>0:
        l=.03*sin(t*5.1)*.4+flick*.05; h=.11*lit*(1+.12*sin(t*9))
        fl=sp([(0,-.16),(.021,-.185),(.017+l*.4,-.215),(l,-.17-h),(-.015+l*.4,-.215),(-.021,-.185)],True,5)
        cv.fill(np.c_[l*.4+.1*np.cos(th),-.21+.13*np.sin(th)],1,.55*lit,.05,keep=False); cv.fill(fl,1.6); cv.line(np.vstack([fl,fl[:1]]),1.4,.55)
    cv.pop(); p=cv.X(c.P([CAN],False))[0]; return p,f*cv.scale()

# ---------------------------------------------------------------- The Artist
@stable(8)
def cface(cv,open_=.3,eyes=1.,tilt=0,t=0,look=(0,0),k=1.):
    """long rubbed-out mask. half width ~1"""
    cv.push(0,0,1,tilt)
    F=sp([(-.5,-1.5),(0,-1.62),(.5,-1.5),(.88,-.9),(.86,-.1),(.66,.75),(.5,1.5+open_*.5),(.2,1.95+open_*.75),(-.2,1.95+open_*.75),(-.5,1.5+open_*.5),(-.66,.75),(-.86,-.1),(-.88,-.9)],True,6)
    cv.form(F,.93,.34,(-.2,.1),.3,3)
    for s in(-1,1):
        dr=.12 if s>0 else 0
        e=sp([(s*.09,-.5),(s*.26,-.92),(s*.60,-.86),(s*.76,-.35),(s*.62,.22+dr),(s*.36,.42+dr),(s*.17,.1)],True,6); cx,cy=s*.43,-.28
        cv.fill(e*1.02,.3,.8,.16,keep=True); cv.fill(e,0.0,wob=4)
        for q in range(12): r=cv.rng(); h=r.uniform(0,6.28); cv.line(sp([(cx+.24*cos(h),cy+.45*sin(h)),(cx+.4*cos(h+.3),cy+.68*sin(h+.3)),(cx+.42*cos(h+.7),cy+.78*sin(h+.7))]),2.4,.8,1,2)
        for q in range(5): r=cv.rng(False); x=cx+r.uniform(-.2,.2); cv.line(sp([(x,cy+.5),(x+.04*sin(t*3+q),cy+1.0),(x+.02,cy+1.2+r.random()*.8)]),3.4,.85,1)
        if eyes>0:
            th=np.linspace(0,2*pi,11); cv.fill(np.c_[cx+look[0]*.12+.03*np.cos(th),cy+look[1]*.12+.03*np.sin(th)],1.,eyes*.9,wob=.3)
    cv.line([(-.05,.35),(-.09,.6),(-.03,.64)],2.4,.8); cv.line([(.06,.36),(.08,.6),(.03,.64)],2.4,.8)
    y=.86; m=open_*1.05+.03; w=.2+.13*open_
    M=sp([(-w*.7,y+.02),(0,y-.03),(w*.75,y+.03),(w,y+m*.45),(w*.62,y+m*.95),(0,y+m*1.05),(-w*.7,y+m*.9),(-w,y+m*.4)],True,6); cv.fill(M*1.0,.3,.7,.1,keep=True); cv.fill(M,0,wob=4)
    for q in range(8):
        x=-w*.8+q*w*.23; cv.line([(x,y-.12),(x*1.02,y+.02+m*(.22+.1*(q%2)))],2,.75,1,1.5); cv.line([(x,y+.02),(x*.98,y+m*(.2+.1*(q%2)))],1.6,.75,1,1,white=True)
    for q in range(8):   # where someone once tried to rub it out
        r=cv.rng(False); yy=r.uniform(-1.2,1.4); cv.smear([(-.7,yy),(.7,yy+r.uniform(-.3,.3))],.18,.45,.22)
    for q in range(11): r=cv.rng(False); a=r.uniform(-.7,.7); yy=r.uniform(-1.3,1.6); cv.line([(a,yy),(a+.12,yy+.3)],1.5,.4,1)
    cv.pop()
@stable(9)
def bone_hand(cv,p,ang,sc,curl=0,t=0,spread=1.,edge=True,skin=False,ln=1.,point=False):
    """long-fingered black hand at p pointing along ang"""
    cv.push(p[0],p[1],sc,ang)
    palm=sp([(-.1,-.10),(.18,-.17),(.34,-.12),(.36,.1),(.2,.17),(-.1,.1)],True,5)
    if skin: cv.form(palm,.95,.5,(-.03,-.03),.05,2.4)
    else: cv.fill(palm,.03,wob=1.5)
    for i in range(5):
        a=(i-1.7)*.24*spread; j=.05*sin(t*7+i*2.1); b=A([.3,(i-1.8)*.07]) if i<4 else A([.08,.14])
        if i==4: a=(.75 if skin else 1.0)*spread
        L=[.42,.5,.52,.44,.34][i]*ln*(.72 if skin and i==4 else 1); a1=a+j
        curl_=curl
        if point: L*=1.1 if i==1 else .62; a1=(0 if i==1 else a1*.6); curl_=.02 if i==1 else 2.2
        a2=a1+curl_; a3=a2+curl_*1.1
        p1=b+L*.5*A([cos(a1),sin(a1)]); p2=p1+L*.42*A([cos(a2),sin(a2)]); p3=p2+L*.4*A([cos(a3),sin(a3)])
        if skin: cv.form(cv.tube([b,(b+p1)/2,p1,(p1+p2)/2,p2,p3],[.05,.048,.045,.041,.038,.022],5),.96,.55,(-.015,-.015),.02,2.2); cv.line([p3+(p2-p3)*.35+[.0,-.02],p3+(p2-p3)*.35+[0,.02]],1.3,.6,1,.4); continue
        cv.fill(cv.tube([b,(b+p1)/2,p1,(p1+p2)/2,p2,p3],[.036,.027,.036,.023,.029,.004],5),.03,wob=1)
        if edge: cv.line([b+[0,-.02],p1+[0,-.025],p2+[0,-.018],p3],1.5,.7,1,1,white=True); 
        for q in(p1,p2): cv.line([q+[-.015,-.02],q+[.015,.02]],1.4,.6,1,.5,white=True)
    cv.pop()
@stable(10)
def creature(cv,p,rise,t,reach=.5,lean=0,open_=.4,headtilt=0,look=(0,0),shoulder=0,pool_y=0,parts='BAH',al=1.):
    """local metres, origin on the floor, y down. rise 0..1 unfolds from the pool"""
    H=2.75; jr=.015*sin(t*23)
    y=lambda h:-h*rise+ (1-rise)*.55
    cv.t.save(); cv.l.save(); pa=cv._path(cv.X([(-9,-9),(9,-9),(9,pool_y),(-9,pool_y)])); cv.t.clipPath(pa,True); cv.l.clipPath(pa,True)
    hip=A([.0,y(1.05)]); ch=A([.10*lean+jr,y(1.95)]); nk=A([.34*lean,y(2.35)]); hd=A([.50*lean,y(2.52)+.12*abs(lean)])
    if 'B' in parts:
        for s in(-1,1):
            k=A([s*.2+.05*s*sin(t*2),y(.62)]); cv.fill(cv.tube([hip+[s*.05,0],k,[s*.13,.1]],[.09,.055,.05]),.02,wob=3); cv.scrib([hip,k,[s*.13,.1]],[.12,.09,.12],20,3.2)
        sp_=[hip+[0,.2],hip,(hip+ch)/2+[-.05*lean,0],ch,nk]; cv.fill(cv.tube(sp_,[.075,.07,.09,.2,.06]),.02,wob=5); cv.scrib(sp_,[.12,.11,.14,.26,.11],60,3.6); cv.scrib(sp_,[.07,.06,.08,.17,.05],14,1.4,.45,True)
        for q in range(6): h=lerp(1.45,1.95,q/5); cv.line(sp([(ch[0]*q/5-.13,y(h)),(ch[0]*q/5,y(h)+.05),(ch[0]*q/5+.13,y(h))]),1.6,.6,1,1.5,white=True)
        for q in range(9): r=cv.rng(False); x=r.uniform(-.2,.2); y0=y(r.uniform(.9,1.9)); cv.line(sp([(x,y0),(x+.03*sin(t*4+q),y0+.2),(x*1.1,y0+.3+r.random()*.4)]),4,.95,1)
    for s in((-1,1) if 'A' in parts else ()):
        sh=ch+[s*.2,.02+shoulder*s]; P=p[0 if s<0 else 1]; e=max((ik(sh,P,.85*al,.95*al,q) for q in(-1,1)),key=lambda v:s*v[0]-.25*v[1]); 
        L=[sh,(sh+e)/2+[0,.02],e,(e+A(P))/2,P]; cv.fill(cv.tube(L,[.075,.045,.055,.033,.03]),.02,wob=2.5); cv.scrib(L,[.1,.065,.07,.055,.05],26,3); cv.scrib(L,[.05,.03,.04,.02,.02],6,1.3,.4,True)
        d=A(P)-e; bone_hand(cv,P,math.atan2(d[1],d[0]),.52,.35*(1-reach)+.12*sin(t*5+s),t)
    if 'H' in parts:
        cv.push(hd[0],hd[1]-.08,.165,headtilt)
        hairb=sp([(-.9,-1.5),(0,-1.9),(.9,-1.5),(1.2,-.3),(1.05,1.6),(.5,2.5),(-.5,2.5),(-1.05,1.6),(-1.2,-.3)],True,5); cv.fill(hairb,.02,wob=6); cv.scrib([(0,-1.8),(0,0),(0,2.6)],[1.0,1.35,1.1],46,4)
        cface(cv,open_,1,0,t,look); cv.pop()
    cv.t.restore(); cv.l.restore()

# ---------------------------------------------------------------- drawing hand in close-up
@stable(11)
def hand(cv,tool='pencil',creat=False,t=0,press=0):
    """origin at the tool tip; unit ~ hand length"""
    if creat: sk,sh,ln=.05,.0,0
    else: sk,sh,ln=.95,.45,2.6
    k=1.35 if creat else 1.; w=.72 if creat else 1.
    d=(-.05,-.05)
    def fin(ps,ws,**q):
        ps=[A(p_) for p_ in ps]; tb=cv.tube(ps,[x*w for x in ws],6); cv.form(tb,sk,sh,d,.05,ln)
        if creat:
            cv.line(sp(A(ps)-[0,ws[0]*.45]),2,.8,2,1.5,white=True); cv.scrib(ps,ws,4,2.4)
            for m in ps[1:-1]: cv.line([m+[-.05,-.03],m+[0,-.06],m+[.05,-.03]],1.8,.8,1,1,white=True)
        else:
            for m in ps[1:-1]: 
                for o in(-.012,.012): cv.line([m+[o-.02,-.05],m+[o+.012,.045]],1.4,.5,1,.6)
    # sleeve + wrist
    if creat: slv=cv.tube([(1.15,.75),(1.9,1.5),(3.6,3.0)],[.16,.13,.17]); cv.fill(slv,.02,wob=3); cv.scrib([(1.15,.75),(1.9,1.5),(3.6,3.0)],[.2,.17,.22],26,3)
    else:
        cv.form(cv.tube([(1.1,.62),(1.45,1.0),(1.75,1.3)],[.3,.22,.22]),sk,sh,d,.1,2.6)
    cv.fill(sp([(.45,.0),(.95,.0),(1.2,.6),(.9,.8),(.5,.5),(.3,.2)],True,5),sh if not creat else .02)
    fin([(1.05,.75),(.66,.74),(.44,.5),(.52,.38)],[.125,.12,.10,.07]); fin([(1.02,.56),(.55,.5),(.3,.27),(.33,.17)],[.13,.12,.10,.07])
    fin([(1.0,.36),(.52,.24),(.2,.1),(.1,.075)],[.13,.115,.09,.06])
    if tool=='pencil':
        a=A([.72,-.69]); a/=np.hypot(*a); n=A([-a[1],a[0]]); q=lambda u,v:a*u+n*v
        cv.form([q(.17,-.055),q(1.55,-.055),q(1.55,.055),q(.17,.055)],.62,.2,(-.03,-.02),.02,2.4); cv.fill([q(0,0),q(.17,-.055),q(.17,.055)],.88); cv.line([q(0,0),q(.17,-.055)],2,1); cv.line([q(0,0),q(.17,.055)],2,1); cv.fill([q(0,0),q(.06,-.02),q(.06,.02)],.02)
        cv.line([q(.18,.015),q(1.55,.015)],1.6,.7); cv.fill([q(1.5,-.06),q(1.64,-.06),q(1.64,.06),q(1.5,.06)],.3); 
    else:
        cv.push(0,0,1,-.6); cv.form([(-.17,-.42),(.17,-.42),(.17,.05),(.1,.08),(-.12,.07),(-.17,.02)],.9,.45,(-.05,-.03),.05,2.8); cv.fill([(-.17,.02),(.17,.05),(.1,.08),(-.12,.07)],.15,.8,.02); cv.fill([(-.175,-.42),(.175,-.42),(.175,-.2),(-.175,-.2)],.28); cv.pop()
    fin([(1.0,.14),(.68,-.13),(.36,-.17),(.13,-.09)],[.15,.125,.1,.06]); fin([(1.02,.72),(.62,.42),(.36,.16),(.18,-.0)],[.16,.13,.105,.07])
    bk=sp([(.88,-.02),(1.12,-.02),(1.42,.28),(1.58,.72),(1.42,1.05),(1.12,1.05),(.92,.75),(.86,.35)],True,6); cv.form(bk,sk,sh,(-.1,-.1),.14,0)
    if creat:
        cv.scrib([(.95,.3),(1.3,.7),(1.6,1.1)],[.25,.3,.2],16,3)
        for q in range(4): cv.line(sp([(.92+q*.02,.02+q*.2),(1.2,.25+q*.17),(1.5,.7+q*.1)]),1.7,.6,1,2,white=True)
    else:
        cv.line(sp([(.9,-.03),(1.12,-.03),(1.42,.28),(1.6,.75),(1.72,1.08)]),2.8,1); 
        for q in range(3): cv.line(sp([(.98+q*.02,.1+q*.2),(1.18,.27+q*.16),(1.36,.52+q*.12)]),1.5,.45,1)
        for q in range(10): cv.line([(1.28+q*.04,.98-q*.01),(1.43+q*.035,.72+q*.03)],1.5,.5,1)
        cv.line(sp([(.1,-.16),(.16,-.17),(.2,-.13)]),1.6,.7)
        cv.form(cv.tube([(1.95,1.5),(2.4,1.95),(4.2,3.7)],[.36,.42,.5]),.4,.1,(-.12,-.1),.12,3); cv.form(sp([(1.90,.80),(2.08,.98),(1.78,1.36),(1.42,1.64),(1.24,1.46),(1.54,1.18)],True,6),.96,.6,(-.05,-.05),.06,2.6)
        for q in range(9): cv.line(sp([(1.75+q*.12,1.05+q*.13),(1.72+q*.14,1.4+q*.13),(1.5+q*.15,1.7+q*.13)]),1.6,.55,1)
