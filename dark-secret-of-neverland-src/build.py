import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo45/timing.json'))
core=r('kz/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
NS=12
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);")
foot=foot.replace("['#s2', '#s3', '#s4', '#s5', '#s6', '#s7', '#s8']",json.dumps(['#s%d'%i for i in range(2,NS+1)]).replace('"',"'"))
svg=r('kp/svg.html').replace('viewBox="0 0 900 1600"','viewBox="0 0 1600 900"').replace('width="900" height="1600"','width="1600" height="900"').replace('<g id="s8"></g>',''.join('<g id="s%d"></g>'%i for i in range(8,NS+1)))
kjs=r('kj/scenes.js'); kjh=kjs[:kjs.index('  /* ============ SCENE 1')]
kzs=r('kz/scenes.js'); kzh=kzs[:kzs.index('  /* ============ SCENE 1')]
kws=r('kw/scenes.js'); kwh=kws[:kws.index('  /* ============ 1 — THE BACKYARD')]
s12=r('kw2/s12.js'); s12h=s12[:s12.index('  /* ============ 1 — THE GRAB')]
k3=r('kw3/s.js'); k3h=k3[:k3.index('  /* ============ 1 — SOMETHING IN THE DARK')]
h4=r('kw4/h.js'); nbs=r('nb/s.js'); nbh=nbs[:nbs.index('  /* ============ 1 — THE BREATHING')]
rv=r('rv2/s.js'); rv2h=rv[:rv.index('  /* ============ 1 — THE CELLAR')]
js=first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kz/cast.js')+r('kz/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kp/art_base.js')+r('kp/art.js')+kwh+s12h+k3h+h4+nbh+rv2h+r('az2/helpers.js')+r('nv/hdr.js')+'\n{\n'+r('nv/ss.js')+'\n{\n'+r('nv5/gx.js')+r('hk3/s.js')+'\n}\n}\n'+"\n"+foot
head=r('kp/head.html').replace('Disneyland After Dark',"The Dark Secret of Neverland")
svg=svg.replace('Kevin and Julian: Disneyland After Dark',"The Dark Secret of Neverland")
head=head.replace('</style>','#stage{filter:contrast(1.22) saturate(.9) brightness(1.2) sepia(.12)}</style>',1)
js=js.replace('transformOrigin: TOP, ','').replace(', transformOrigin: TOP','')
def sub(a,b):
    global js
    assert js.count(a)>=1,a[:60]; js=js.replace(a,b)
i=js.index('  function walk(c, t, d'); k=js.index('  const run = ',i)
js=js[:i]+r('hk3/walk.js')+js[k:]
sub("t < t1 - .02; t += r * (n % 3","t < t1 - .1; t += r * (n % 3")
sub('''const ppl = (n, p, x, y, s, dir = 1, o = {}) => fg(n, p, x, y, { scale: s, dir, ...o });''','''const ppl = (n, p, x, y, s, dir = 1, o = {}) => { const c = fg(n, p, x, y, { scale: s, dir, ...o }); if (o.shadow === false && c.shadow) c.shadow.setAttribute(\'visibility\', \'hidden\'); if (FIG[n].long) ['armL', 'armR'].forEach(w => { const f = [...c[w].querySelectorAll('g')].find(g => /0 52\\)/.test(g.getAttribute('transform') || '')); [f.querySelector('path'), f.querySelector('circle')].forEach(e => e.setAttribute('fill', FIG[n].sleeve)); }); return c; };''')
out=head+svg+js
open('/home/user/blank-app/dark-secret-of-neverland.html','w').write(out)
print(len(out), TM['total'])
