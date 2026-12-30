"""Charcoal engine: every stroke is redrawn per drawing, then 'developed' onto paper."""
import numpy as np, cv2, skia, math
cv2.setNumThreads(1)
def ss(t,a=0.,b=1.):
    x=min(1,max(0,(t-a)/(b-a))) if b!=a else float(t>=a); return x*x*(3-2*x)
def lerp(a,b,t): return a+(b-a)*t
def A(p): return np.asarray(p,float)
def sp(pts,closed=False,n=8):
    """Catmull-Rom through pts"""
    p=A(pts); N=len(p)
    if N<3: 
        t=np.linspace(0,1,n+1)[:,None]; return p[0]*(1-t)+p[-1]*t
    if closed: q=np.vstack([p[-1],p,p[0],p[1]]); m=N
    else: q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); m=N-1
    t=np.linspace(0,1,n,endpoint=False)[None,:,None]
    a,b,c,d=(q[i:i+m][:,None] for i in range(4))
    r=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3)
    r=r.reshape(-1,2)
    return r if closed else np.vstack([r,p[-1]])
def noise(h,w,cell,seed):
    r=np.random.default_rng(seed)
    g=r.random((int(h/cell)+3,int(w/cell)+3)).astype(np.float32)
    return cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)
def sstep(x,a,b):
    y=np.clip((x-a)/(b-a),0,1); return y*y*(3-2*y)

def stable(i):
    def d(f):
        def g(cv,*a,**k):
            n=cv.n; cv.n=i*2000+(n%7)*0; o=f(cv,*a,**k); cv.n=n+1; return o
        return g
    return d
class Stock:
    """paper, tooth and hatch sheets, shared by all drawings of a format"""
    NV=4
    def __init__(s,W,H):
        s.W,s.H=W,H
        fib=noise(H,W,3,1)*.25+noise(H,W,1.6,2)*.35+noise(H,W,9,3)*.2+noise(H,W,60,4)*.2
        s.paper=[]; s.tooth=[]
        for v in range(s.NV):
            n=.5*noise(H,W,1.5,10+v)+.3*noise(H,W,3.2,20+v)+.2*fib
            s.tooth.append(np.clip((n-.5)*1.9+.5,0,1))
            s.paper.append((.80+.13*(fib-.5)+.05*(noise(H,W,170,5)-.5)+.03*(noise(H,W,2,30+v)-.5)).astype(np.float32))
        s.hatch=[[s._hatch(a,sp_,w,77+i) for i,(a,sp_,w) in enumerate([(-52,8.5,2.1),(38,9.5,2.1),(-8,8,2.3)])]]
        base=s.hatch[0]; s.hatch=[]
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
        for v in range(s.NV):
            dx=(noise(H,W,70,40+v)-.5)*13; dy=(noise(H,W,70,50+v)-.5)*13
            s.hatch.append([cv2.remap(b,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)*(.55+.6*s.tooth[v]) for b in base])
        s.edge=[]
        for v in range(s.NV):
            ex=(noise(H,W,5,90+v)-.5)*5.5+(noise(H,W,22,95+v)-.5)*8; ey=(noise(H,W,5,100+v)-.5)*5.5+(noise(H,W,22,105+v)-.5)*8
            s.edge.append((xx+ex,yy+ey))
        s.streak=cv2.blur(noise(H,W,2.5,60),(151,1)); s.streak=(s.streak-s.streak.min())/np.ptp(s.streak)
        s.blot=.5*noise(H,W,210,61)+.3*noise(H,W,80,62)+.15*noise(H,W,25,63)+.05*noise(H,W,4,64)
        r=np.hypot((xx/W-.5)*1.7,(yy/H-.5)*1.7); s.vig=np.clip(1.12-.62*r**2.2,0,1).astype(np.float32)
    def _hatch(s,ang,gap,w,seed):
        W,H=s.W,s.H; r=np.random.default_rng(seed)
        su=skia.Surface(W,H); c=su.getCanvas(); c.clear(0xFF000000)
        a=math.radians(ang); R=math.hypot(W,H)/2+50
        p=skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)
        c.translate(W/2,H/2); c.rotate(ang)
        y=-R
        while y<R:
            x=-R+r.uniform(-90,0)
            while x<R:
                L=r.uniform(70,210); j=r.normal(0,2.0,2); g=int(r.uniform(110,255))
                p.setColor(skia.Color(g,g,g)); p.setStrokeWidth(w*r.uniform(.6,1.35))
                pa=skia.Path(); pa.moveTo(x,y+j[0]); pa.quadTo(x+L/2,y+r.normal(0,3)+2.5,x+L,y+j[1]); c.drawPath(pa,p)
                x+=L*r.uniform(.8,1.02)
            y+=gap*r.uniform(.75,1.25)
        return su.toarray()[:,:,0].astype(np.float32)/255

class CV:
    def __init__(s,stock,k):
        s.S=stock; s.W,s.H=stock.W,stock.H; s.k=k; s.n=0
        s.ts=skia.Surface(s.W,s.H); s.ls=skia.Surface(s.W,s.H)
        s.t=s.ts.getCanvas(); s.l=s.ls.getCanvas(); s.t.clear(0xFFFFFFFF); s.l.clear(0xFF000000)
        s.M=[np.array([[1,0,s.W/2],[0,1,s.H/2],[0,0,1.]])]; s.sketch=0.; s.boil=1.; s.lw=1.
        s.lights=[]; s.amb=.25; s.px=min(s.W,s.H)/1080
    # transforms -----------------------------------------------------------
    def push(s,x=0,y=0,sc=1,rot=0,sx=1,sy=1):
        c,q=math.cos(rot)*sc,math.sin(rot)*sc
        s.M.append(s.M[-1]@np.array([[c*sx,-q*sy,x],[q*sx,c*sy,y],[0,0,1]]))
    def pop(s): s.M.pop()
    def X(s,p):
        p=np.atleast_2d(A(p)); m=s.M[-1]; return p@m[:2,:2].T+m[:2,2]
    def scale(s): return math.sqrt(abs(np.linalg.det(s.M[-1][:2,:2])))
    def clip(s,poly):
        pa=s._path(s.X(poly))
        for c in (s.t,s.l): c.save(); c.clipPath(pa,True)
    def unclip(s): s.t.restore(); s.l.restore()
    def rng(s,live=True):
        s.n+=1; return np.random.default_rng((s.n*7919+(s.k*104729 if live else 0))&0xffffffff)
    def _path(s,q,closed=True):
        pa=skia.Path(); pa.addPoly([skia.Point(float(a),float(b)) for a,b in q],closed); return pa
    def _wob(s,q,amp,r,r0):
        """slow static wobble (r0) + boiling wobble (r)"""
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
        o=np.zeros_like(q)
        for rr,am in((r0,amp*.7),(r,amp*s.boil)):
            for f in(260,95,38):
                ph=rr.uniform(0,6.28,2); o+=am*(f/260)**.6*np.sin(d[:,None]/f*6.28*rr.uniform(.8,1.25)+ph)
        return q+o
    # marks ----------------------------------------------------------------
    def fill(s,p,tone,a=1,blur=0,wob=1.,keep=False):
        q=s.X(p)
        if wob: q=s._wob(np.vstack([q,q[:1]]),wob*s.px,s.rng(),s.rng(False))
        pa=s._path(q); tone=1-(1-tone)*(1-.62*s.sketch)
        g=int(255*min(1,max(0,tone))); P=skia.Paint(AntiAlias=True,Color=skia.Color(g,g,g,int(255*a)))
        if blur: P.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,blur*s.scale()))
        s.t.drawPath(pa,P)
        if not keep:
            P=skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,int(255*a)))
            if blur: P.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,blur*s.scale()))
            s.l.drawPath(pa,P)
        return pa
    def form(s,p,tone,shade,d,soft,line=2.2,a=1):
        """filled form, lit from direction d: shade inside away from light"""
        pa=s.fill(p,shade,a); g=int(255*(1-(1-tone)*(1-.62*s.sketch)))
        s.t.save(); s.t.clipPath(pa,True)
        q=A(p)+A(d); P=skia.Paint(AntiAlias=True,Color=skia.Color(g,g,g,int(255*a)))
        P.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,max(.5,soft*s.scale())))
        s.t.drawPath(s._path(s.X(q)),P); s.t.restore()
        if line: s.line(np.vstack([p,p[:1]]),line,a)
    def line(s,p,w=2.,a=1.,passes=2,wob=1.5,white=False,taper=True,upto=1.):
        q=s.X(p)
        if upto<1:
            m=max(2,int(math.ceil(len(q)*upto))); q=q[:m]
        if len(q)<2: return
        L=np.hypot(*np.diff(q,axis=0).T).sum()
        if L<1.5: return
        n=int(min(90,max(4,L/9))); d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
        u=np.linspace(0,d[-1],n); q=np.c_[np.interp(u,d,q[:,0]),np.interp(u,d,q[:,1])]
        w=w*s.px*s.lw; r0=s.rng(False)
        for i in range(passes):
            r=s.rng(); z=s._wob(q,wob*s.px*(1 if L>60 else L/60),r,r0)
            t=np.gradient(z,axis=0); t/=np.hypot(*t.T)[:,None]+1e-6; nn=np.c_[-t[:,1],t[:,0]]
            e=np.linspace(0,1,n); pr=.62+.38*np.sin(e*r.uniform(4,15)+r.uniform(0,6))
            if taper: pr=pr*np.clip(np.minimum(e,1-e)*7+.25,0,1)
            hw=(w*r.uniform(.7,1.15)*pr/2)[:,None]
            g=int(255*min(1,a)*r.uniform(.6,1))
            P=skia.Paint(AntiAlias=True,Color=skia.Color(0,g,0) if white else skia.Color(g,0,0))
            P.setBlendMode(skia.BlendMode.kScreen)
            s.l.drawPath(s._path(np.vstack([z+nn*hw,(z-nn*hw)[::-1]])),P)
    def tube(s,pts,ws,n=10):
        p=sp(pts,n=n); w=np.interp(np.linspace(0,1,len(p)),np.linspace(0,1,len(ws)),ws)[:,None]
        t=np.gradient(p,axis=0); t/=np.hypot(*t.T)[:,None]+1e-9; nn=np.c_[-t[:,1],t[:,0]]
        cap=lambda c,d,n0,w0:[c+w0*(n0*math.cos(h)+d*math.sin(h)) for h in np.linspace(0,math.pi,6)[1:-1]]
        return np.vstack([p+nn*w,cap(p[-1],t[-1],nn[-1],w[-1]),(p-nn*w)[::-1],cap(p[0],-t[0],-nn[0],w[0])])
    def scrib(s,pts,ws,cnt,w=3,a=.9,white=False):
        """ragged scribble following a limb"""
        p=sp(pts,n=6); W=np.interp(np.linspace(0,1,len(p)),np.linspace(0,1,len(ws)),ws)
        t=np.gradient(p,axis=0); t/=np.hypot(*t.T)[:,None]+1e-9; nn=np.c_[-t[:,1],t[:,0]]
        for i in range(cnt):
            r=s.rng(); i0=r.integers(0,max(1,len(p)-6)); i1=min(len(p),i0+r.integers(5,16))
            o=r.uniform(-1.15,1.15)+np.cumsum(r.normal(0,.13,i1-i0))
            s.line(p[i0:i1]+nn[i0:i1]*(o*W[i0:i1])[:,None],w,a,1,2.5,white)
    def rub(s,pts,w,strength=.8,paper=.93):
        """eraser stroke: lifts charcoal, leaves dirty streaks. w in local units"""
        q=s.X(pts); sc=s.scale(); r=s.rng(False)
        for i in range(9):
            o=r.normal(0,w*.27,2)*sc; ww=w*sc*r.uniform(.16,.5)
            pa=s._path(q+o,False); al=int(255*strength*r.uniform(.35,.9)); g=int(255*r.uniform(paper-.2,paper))
            for c,col in((s.t,skia.Color(g,g,g,al)),(s.l,skia.Color(0,0,0,al))):
                P=skia.Paint(AntiAlias=True,Color=col,Style=skia.Paint.kStroke_Style,StrokeWidth=ww,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)
                P.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,max(.6,ww*.07))); c.drawPath(pa,P)
        for i in range(5): s.line(A(pts)+r.normal(0,w*.45,2),1.6,.35,1,2)
    def smear(s,pts,w,tone=.15,a=.35):
        q=s.X(pts); sc=s.scale(); r=s.rng(False)
        for i in range(7):
            ww=w*sc*r.uniform(.08,.4); g=int(255*tone)
            P=skia.Paint(AntiAlias=True,Color=skia.Color(g,g,g,int(255*a*r.uniform(.3,1))),Style=skia.Paint.kStroke_Style,StrokeWidth=ww,StrokeCap=skia.Paint.kRound_Cap)
            P.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,max(.6,ww*.2))); s.t.drawPath(s._path(q+r.normal(0,w*.35,2)*sc,False),P)
    # develop --------------------------------------------------------------
    def ink(s):
        S=s.S; v=(s.k*3+s.k//4)%S.NV
        T=s.ts.toarray()[:,:,0].astype(np.float32)/255; Ln=s.ls.toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)
        T=cv2.remap(T,*S.edge[v],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        dk=Ln[:,:,0].astype(np.float32)/255; wh=Ln[:,:,1].astype(np.float32)/255
        h,w=s.H//8,s.W//8; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)*8; L=np.full((h,w),s.amb,np.float32)
        for x,y,R,I in s.lights: L+=I/(1+((xx-x)**2+(yy-y)**2)/R**2)**1.25
        L=cv2.resize(L,(s.W,s.H))*S.vig
        D=1-np.clip(T*L,0,1.1); th=S.tooth[v]; H1,H2,H3=S.hatch[v]
        soft=.55*D+.45*cv2.resize(cv2.blur(cv2.resize(D,(s.W//4,s.H//4),interpolation=cv2.INTER_AREA),(5,5)),(s.W,s.H))
        wash=np.clip(soft*1.3-th*.62-.05,0,1)
        k=1-.74*wash
        k*=1-.72*H1*np.clip((D-.20)*2.2,0,1); k*=1-.78*H2*np.clip((D-.42)*2.4,0,1); k*=1-.8*H3*np.clip((D-.62)*3,0,1)
        k*=1-.93*sstep(D,.8,.99)
        k*=1-np.clip(dk*(1.35-.75*th),0,1)*.95
        k=np.clip(k+wh*(.8-.75*th)*np.clip(L*1.1+.12,0,1),0,1)
        return k          # paper transmission 0 black..1 bare
    def paper(s): return s.S.paper[(s.k*3+s.k//4)%s.S.NV]
def finish(k,paper): return (np.clip(.025+k*(paper*1.08),0,1)*255).astype(np.uint8)

# transitions act on ink --------------------------------------------------
def tr_smear(S,a,b,t,dirn=1):
    """a palm drags the charcoal sideways, the next drawing is underneath"""
    H,W=a.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); n=S.streak
    f=xx/W if dirn>0 else 1-xx/W
    front=t*1.9-.45+(n-.5)*.55
    d=np.clip((front-f)*2.2,0,1)
    pull=(d*(1-d*.3))*W*.5*(.3+n)*dirn
    aa=cv2.remap(a,np.clip(xx-pull,0,W-1).astype(np.float32),yy,cv2.INTER_LINEAR)
    aa=aa*(1-.8*sstep(d,.02,.45)*(.55+.45*n))
    m=sstep(d,.55,1); return aa*(1-m)+b*m
def tr_dark(S,a,b,t):
    """darkness spreads as blots, then drains"""
    n=S.blot; n=(n-n.min())/np.ptp(n); u=ss(t,0,.55)*1.25-.12; v=ss(t,.45,1)*1.25-.12
    m=sstep(n,u-.06,u+.06); o=a*m; m2=1-sstep(n[::-1,::-1],v-.06,v+.06); return np.maximum(o,b*m2) if t>.42 else o
def tr_dissolve(S,a,b,t):
    """strokes of the old sketch are lifted away one hatch at a time"""
    n=.55*S.hatch[0][0]+.45*S.blot; lo,hi=np.percentile(n[::8,::8],[1,99]); n=np.clip((n-lo)/(hi-lo),0,1)
    m=sstep(n,1-t*1.3,1.15-t*1.3); return a*(1-m)+b*m
