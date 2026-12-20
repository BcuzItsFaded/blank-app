import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo18/timing.json'))
core=r('kz/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);")
kjs=r('kj/scenes.js'); kjh=kjs[:kjs.index('  /* ============ SCENE 1')]
kzs=r('kz/scenes.js'); kzh=kzs[:kzs.index('  /* ============ SCENE 1')]
kxs=r('kx/scenes.js'); kxh=kxs[:kxs.index('  const NAR =')]
out=r('kp/head.html').replace('Disneyland After Dark','The Devil Wears My Face')+r('kp/svg.html')+first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kz/cast.js')+r('kz/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kp/art_base.js')+r('kp/art.js')+kxh+r('dv2/h0.js')+r('sd2/head.js')+r('sd2/hair.js')+r('sd2/face.js')+r('pl/cast.js')+r('pl/art.js')+r('hh/cast.js')+r('hh/art.js')+r('dv/cast.js')+r('dv/art.js')+r('dv2/art.js')+r('dv2/scenes.js')+"\n"+foot
open('/home/user/blank-app/devil-made-me-do-it-part2.html','w').write(out)
print(len(out), TM['total'])
