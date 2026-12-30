"""Bedroom, Daniel, the woman and the thing on the ceiling."""
from rig import *
CH=3.15; W2=2.25
BX0,BX1,BZ0,BZ1,BT,BU=-1.32,.98,1.0,2.05,.80,.47   # bed: x, z, mattress top, underside
def at(cv,c,x,y,z,rot=0,k=1,sx=1,sy=1):
    o=c.P([[x,y,z]])[0]; cv.push(o[0],o[1],c.f/c.Z([x,y,z])*k,rot,sx,sy)
@stable(31)
def bedroom(cv,c,t=0,door=0.,clock=True):
    F3(cv,c,[[-W2,0,0],[-W2,CH,0],[W2,CH,0],[W2,0,0]],.62)
    F3(cv,c,[[-W2,0,0],[-W2,CH,0],[-W2,CH,6],[-W2,0,6]],.38,2); F3(cv,c,[[W2,0,0],[W2,CH,0],[W2,CH,6],[W2,0,6]],.36,2)
    F3(cv,c,[[-W2,CH,0],[W2,CH,0],[W2,CH,6],[-W2,CH,6]],.40,2.5); F3(cv,c,[[-W2,0,0],[W2,0,0],[W2,0,6],[-W2,0,6]],.5,2.5)
    for x in np.arange(-W2+.2,W2,.24):
        L3(cv,c,[x,.2,0],[x,CH,0],1.4,.5)
        for y in np.arange(.5+((x*7)%1)*.3,CH,.55): q=c.P([[x+.12,y,.0]])[0]; e=7*c.f/1600; cv.line(sp([(q[0]-e,q[1]),(q[0],q[1]-e*1.6),(q[0]+e,q[1]),(q[0],q[1]+e*1.6),(q[0]-e,q[1])]),1.5,.5,1,.6)
    for z in np.arange(.4,6,.42): L3(cv,c,[-W2,0,z],[W2,0,z],1.8,.75)
    for x in np.arange(-W2+.4,W2,.7): L3(cv,c,[x,CH,0],[x,CH,6],1.5,.6)
    for i in range(3): L3(cv,c,[-.5+i*.4,CH,.9],[-.3+i*.5,CH,2.2+i*.3],1.6,.6)
    F3(cv,c,[[-W2,0,.01],[W2,0,.01],[W2,.17,.01],[-W2,.17,.01]],.42,2.2)
    # window
    x0,x1,y0,y1=-.22,.72,1.32,2.42; F3(cv,c,[[x0-.09,y0-.09,.02],[x1+.09,y0-.09,.02],[x1+.09,y1+.09,.02],[x0-.09,y1+.09,.02]],.25,2.6); F3(cv,c,[[x0,y0,.03],[x1,y0,.03],[x1,y1,.03],[x0,y1,.03]],1.0,2)
    m=c.P([[.45,2.1,.03]])[0]; rr=.13*c.f/c.Z([0,2,0]); th=np.linspace(0,2*pi,20); cv.line(np.c_[m[0]+rr*np.cos(th),m[1]+rr*np.sin(th)],2,.6)
    sw=.02*sin(t*.9)
    for a,b,q,w in [((-.22,1.5),(.1,1.8),(.36,1.92),3),((.1,1.8),(.2,2.1),(.17,2.35),2.2),((.02,1.72),(-.02,2.0),(-.12,2.2),2),((.2,1.85),(.4,1.72),(.62,1.76),2)]: cv.line(c.P([[a[0],a[1],.03],[b[0]+sw,b[1],.03],[q[0]+sw*2,q[1],.03]]),w*1.6,1)
    F3(cv,c,[[(x0+x1)/2-.02,y0,.04],[(x0+x1)/2+.02,y0,.04],[(x0+x1)/2+.02,y1,.04],[(x0+x1)/2-.02,y1,.04]],.2,1.5); F3(cv,c,[[x0,1.9,.04],[x1,1.9,.04],[x1,1.94,.04],[x0,1.94,.04]],.2,1.5)
    for s,x in((-1,x0-.06),(1,x1+.06)):
        P=[[x-s*.10,y1+.16,.06],[x-s*(.02+sw),1.8,.06],[x-s*(.06+sw*2),1.12,.06],[x+s*.26,1.10,.06],[x+s*.2,1.8,.06],[x+s*.24,y1+.16,.06]]; q=sp(c.P(P),True,5); cv.fill(q,.30); cv.line(np.vstack([q,q[:1]]),2.2,.9)
        for i in range(4): u=.2+i*.2; cv.line(sp(c.P([[lerp(P[0][0],P[5][0],u),y1+.14,.07],[lerp(P[1][0],P[4][0],u),1.8,.07],[lerp(P[2][0],P[3][0],u),1.13,.07]])),1.7,.8,1)
    L3(cv,c,[x0-.4,y1+.17,.08],[x1+.4,y1+.17,.08],5,1)
    F3(cv,c,[[-.55,0,2.3],[.75,0,2.3],[1.15,0,3.5],[-.55,0,3.5]],1.,a=.55,keep=True)   # moon on the boards
    if clock:
        at(cv,c,-1.02,2.12,.05); th=np.linspace(0,2*pi,25)[:-1]; cv.form(np.c_[.17*np.cos(th),.17*np.sin(th)],.3,.12,(-.02,-.02),.03,2.5); cv.fill(np.c_[.135*np.cos(th),.135*np.sin(th)],.95)
        for q in range(12): h=q*pi/6; cv.line([(.11*cos(h),.11*sin(h)),(.128*cos(h),.128*sin(h))],1.8,.9,1,.3)
        cv.line([(0,0),(.055,-.05)],3.4,1,2,.4); cv.line([(0,0),(-.02,-.10)],2.4,1,2,.4); h=math.floor(t)*pi/30; cv.line([(0,0),(.115*sin(h),-.115*cos(h))],1.4,1,1,.3)
        s=.22*sin(t*pi); cv.line([(0,.17),(s*.35,.42)],2,.9); e=(s*.35,.45); cv.fill(np.c_[e[0]+.035*np.cos(th),e[1]+.035*np.sin(th)],.2); cv.pop()
    # door, right
    dx0,dx1,h=1.26,1.98,2.05; F3(cv,c,[[dx0-.08,0,.02],[dx0-.08,h+.08,.02],[dx1+.08,h+.08,.02],[dx1+.08,0,.02]],.28,2.4); F3(cv,c,[[dx0,0,.03],[dx0,h,.03],[dx1,h,.03],[dx1,0,.03]],.45 if door<=0 else .95,2.4)
    M=(lambda x,y:[x,y,.04]) if door<=0 else (lambda x,y:[dx1+(x-dx1)*cos(door*1.5),y,.04+(dx1-x)*sin(door*1.5)])
    if door>0: F3(cv,c,[M(dx0,0),M(dx0,h),M(dx1,h),M(dx1,0)],.4,2.4)
    for a,b in((.2,.9),(1.1,1.88)): p=[M(dx0+.12,a),M(dx0+.12,b),M(dx1-.12,b),M(dx1-.12,a)]; [L3(cv,c,p[i],p[(i+1)%4],1.8,.8) for i in range(4)]
@stable(32)
def bed_back(cv,c,flat=False):
    x0,x1,z0,z1,T,U=BX0,BX1,BZ0,BZ1,BT,BU
    F3(cv,c,[[x0,0,z0],[x1,0,z0],[x1,0,z1+.05],[x0,0,z1+.05]],.05,a=.9)
    F3(cv,c,[[x0-.05,U-.05,z0],[x0-.05,1.42,z0],[x0-.05,1.42,z1],[x0-.05,U-.05,z1]],.22,2.6)
    F3(cv,c,[[x0,T,z0],[x1,T,z0],[x1,T,z1],[x0,T,z1]],.9,2)
    at(cv,c,x0+.32,T+.06,(z0+z1)/2); pl=sp([(-.30,.05),(-.33,-.12),(-.22,-.24 if not flat else -.14),(.1,-.20 if not flat else -.13),(.27,-.05),(.28,.08),(0,.11)],True,6); cv.form(pl,1.,.6,(-.06,-.05),.07,2.2)
    for q in range(5): cv.line(sp([(-.2+q*.09,-.1),(-.15+q*.09,-.02),(-.17+q*.1,.05)]),1.4,.5,1)
    cv.pop()
@stable(33)
def bed_front(cv,c,knee=.12,x_from=-.42,breath=0,fold=0):
    """blanket, rail, legs, and the black gap"""
    x0,x1,z0,z1,T,U=BX0,BX1,BZ0,BZ1,BT,BU
    F3(cv,c,[[x0,0,z1],[x1,0,z1],[x1,U,z1],[x0,U,z1]],.0)
    F3(cv,c,[[x0,U,z1],[x1,U,z1],[x1,T,z1],[x0,T,z1]],.72,2.4)
    P=c.P([[x_from,T+.15+.01*breath,1.35],[x_from+.35,T+.2+.012*breath,1.35],[.05,T+.17+knee,1.4],[.35,T+.18+knee*.6,1.4],[.85,T+.22,1.4],[x1+.02,T+.1,1.5],[x1+.03,T-.02,z1+.02],[x1+.02,U-.03,z1+.04],[.55,U-.07,z1+.04],[.2,U-.02,z1+.04],[-.1,U-.08,z1+.04],[x_from,U-.03,z1+.04],[x_from-.03,T,z1+.02]])
    q=sp(P,True,6); s=c.f/3.5; cv.form(q,.5,.16,(-.06*s,-.10*s),.12*s,2.8)
    for i in range(13):
        x=x_from+.08+i*.1; cv.line(sp(c.P([[x+.03,T+.1,1.6],[x,T-.03,z1+.03],[x+.02*sin(i*2),U-.02,z1+.04]])),2,.65,1)
    for i in range(6): x=x_from+.1+i*.2; cv.line(sp(c.P([[x,T+.13,1.5],[x+.12,T+.15+knee*.6,1.45],[x+.2,T+.1,1.6]])),1.7,.55,1)
    a=c.P([[x_from,T+.15,1.35],[x_from-.03,T,z1+.02],[x_from,U-.03,z1+.04]]); cv.line(sp(a)+[10,0],10,.0) ; b=sp(a); cv.fill(np.vstack([b,(b+[.12*s,0])[::-1]]),.92); cv.line(b,2.4,.9); cv.line(b+[.12*s,0],2,.8)
    F3(cv,c,[[x0-.05,0,z1],[x0-.05,1.42,z1],[x0+.05,1.42,z1],[x0+.05,0,z1]],.3,2.6); F3(cv,c,[[x1,0,z1],[x1,.95,z1],[x1+.08,.95,z1],[x1+.08,0,z1]],.3,2.6); F3(cv,c,[[x0+.05,U-.06,z1+.0],[x_from,U-.06,z1],[x_from,U+.05,z1],[x0+.05,U+.05,z1]],.26,2.2)

# ---- people: local metres, y down ----------------------------------------
HK=.135
TOP={'dan':(.80,.34),'ten':(.30,.08),'ghost':(.88,.38)}
def torso(cv,style,sh,hip,w=.21,line=2.6):
    sh,hip=A(sh),A(hip); u=(hip-sh)/np.hypot(*(hip-sh)); n=A([-u[1],u[0]]); a,b=TOP[style]
    P=sp([sh+n*w*.35-u*.04,sh+n*w,sh+n*w*1.02+u*.12,hip+n*w*.82,hip-n*w*.82,sh-n*w*1.02+u*.12,sh-n*w,sh-n*w*.35-u*.04],True,5); cv.form(P,a,b,(-.06,-.03),.06,line)
    if style=='dan':
        for k in(.26,.38): q=lambda s:sh+n*s*w*(1.0-.1*k)+u*np.hypot(*(hip-sh))*k; cv.line(sp([q(-1),sh+u*np.hypot(*(hip-sh))*(k+.05),q(1)]),7,.8,2)
    if style=='ghost':
        for i in range(11): s=(i/5-1)*.9; cv.line(sp([sh+n*s*w*.8+u*.05,(sh+hip)/2+n*s*w,hip+n*s*w*.9]),1.7,.55,1)
def arm(cv,style,sh,h,l1=.29,l2=.27,side=1,ang=None,hk={},bend=None,hs=.23,sleeve=None):
    sh,h=A(sh),A(h); a,b=TOP[style]; e=ik(sh,h,l1,l2,side); sk=(.96,.5)
    if bend is not None: e=A(bend)
    cv.form(cv.tube([sh,e,h],[.05,.04,.03]),*sk,(-.012,-.01),.015,2.2)
    full=style in('ghost','ten'); f=e+(h-e)*(.75 if full else 0) if full else sh+(e-sh)*.62
    cv.form(cv.tube([sh,e,f] if full else [sh,(sh+f)/2,f],[.07,.06,.065] if full else [.075,.075,.08]),a,b,(-.02,-.015),.025,2.4)
    d=h-e; bone_hand(cv,h,math.atan2(d[1],d[0]) if ang is None else ang,hs,skin=True,ln=.95,**hk)
def hd(cv,p,rot=0,k=HK,**kw): cv.push(p[0],p[1],k,rot); head(cv,**kw); cv.pop()
GH=dict(style='ghost',hair=.07)
DN=dict(style='dan',hair=.10)
DEAD=dict(style='dan',hair=.08,black=1)
TN=dict(style='ten',hair=.55)
def phone(cv,p,rot,k=1,back=True):
    cv.push(p[0],p[1],k,rot); cv.form([(-.045,-.09),(.045,-.09),(.045,.09),(-.045,.09)],.25 if back else 1.3,.08 if back else 1.,(-.01,-.01),.02,2.4)
    if back: cv.fill([(-.032,-.077),(-.012,-.077),(-.012,-.05),(-.032,-.05)],.02)
    cv.pop()
def daniel_bed(cv,t,lean=0,hands='phone',yaw=.35,x=0,**kw):
    """propped on the pillow; origin at hip on the mattress"""
    sh=A([-.22+lean*.3+x,-.46]); hip=A([-.0+x*.3,-.04]); hp=sh+[.03+lean*.05,-.215]
    hd(cv,hp,.05+lean*.3,yaw=yaw,**{**DN,**kw}); torso(cv,'dan',sh,hip)
    if hands=='phone':
        q=sh+[.36,.10+.006*sin(t*2)]; arm(cv,'dan',sh+[-.15,.04],q+[-.02,.05],side=1); phone(cv,q,-.25,1.15); arm(cv,'dan',sh+[.17,.04],q+[.04,.07],side=1)
        cv.push(q[0],q[1]); cv.pop(); return cv.X([q])[0]
    if hands=='down':
        arm(cv,'dan',sh+[-.15,.05],[-.36+x,-.02],side=1); arm(cv,'dan',sh+[.17,.05],[.2+x,-.04],side=-1)
@stable(34)
def crawler(cv,t,ph,face=1.,k=1.):
    """hangs from the ceiling (y=0), body below, moves along x. unnatural gait"""
    b=.05*sin(ph*2); sp_=[(-.62,.30+b),(-.3,.42-b),(.05,.36+b),(.34,.42)]
    def leg(root,x,s,l=.62):
        r=A(root); u=(ph/pi+s)%1; hx=x+.22*(1-2*u if u<.6 else (u-.6)/.4*.4-.2); hy=0 if u<.6 else .12*sin((u-.6)/.4*pi); h=A([hx,hy+.02]); e=ik(r,h,l,l,1 if x>0 else -1)
        if e[1]<r[1]: e=ik(r,h,l,l,-1 if x>0 else 1)
        cv.fill(cv.tube([r,(r+e)/2,e,(e+h)/2,h],[.05,.03,.04,.024,.022]),.02,wob=2.5); cv.scrib([r,e,h],[.05,.05,.03],12,2.4); bone_hand(cv,h,(0 if x>0 else pi)-.2,.32,.2,t,edge=False)
    leg((-.55,.32),-.95,.0); leg((.25,.40),.62,.5)
    cv.fill(cv.tube(sp_,[.07,.10,.09,.13]),.02,wob=4); cv.scrib(sp_,[.09,.13,.12,.16],44,3)
    for q in range(12): r=cv.rng(False); x=r.uniform(-.6,.35); cv.line(sp([(x,.4),(x+.03*sin(t*3+q),.55),(x+.02,.62+r.random()*.3)]),2.6,.9,1)
    leg((-.5,.36),-.62,.5,.7); leg((.3,.44),1.05,0,.7)
    cv.push(.50,.50,.125,pi-.35+.25*sin(ph)); cv.fill(sp([(-1.2,-1.2),(0,-1.9),(1.2,-1.2),(1.1,1.4),(0,2.4),(-1.1,1.4)],True,5),.02,wob=5); cv.scrib([(0,-1.6),(0,2.2)],[1.3,1.1],20,3); cface(cv,.4,1,0,t,(.4,.2)); cv.pop()
@stable(35)
def foot(cv,t,flip=1,curl=0):
    """long pale foot, origin at heel on the floor, toes +x; leg vanishes up into black"""
    cv.push(0,0,1,0,sx=flip)
    cv.form(cv.tube([(.02,-.55),(.0,-.3),(.03,-.10)],[.055,.042,.05]),.9,.3,(-.02,0),.03,2.4)
    cv.form(sp([(-.07,-.02),(-.06,-.10),(.02,-.15),(.12,-.12),(.26,-.055),(.33,-.03),(.33,0),(.0,.005)],True,6),.97,.45,(-.02,-.03),.03,2.6)
    for i in range(5): x=.255+i*.024; cv.form(cv.tube([(x-.03,-.035),(x+.015,-.045-.03*curl),(x+.05,-.012)],[.017,.017,.012]),.97,.5,(-.005,-.006),.01,1.9); cv.fill([(x+.04,-.026),(x+.066,-.02),(x+.062,-.005),(x+.044,-.006)],.12)
    for i in range(4): cv.line(sp([(.02+i*.012,-.13+i*.012),(.13,-.09+i*.012),(.25,-.045+i*.008)]),1.6,.55,1)
    cv.scrib([(.02,-.62),(.0,-.30),(.0,-.2)],[.09,.05,.03],16,3); cv.pop()
