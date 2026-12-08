import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo12/timing.json'))
core=r('kz/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);")
kjs=r('kj/scenes.js'); kjh=kjs[:kjs.index('  /* ============ SCENE 1')]
kzs=r('kz/scenes.js'); kzh=kzs[:kzs.index('  /* ============ SCENE 1')]
kxs=r('kx/scenes.js'); kxh=kxs[:kxs.index('  const NAR =')]
# samurai /scenery helpers after NAR are not needed
out=r('kp/head.html').replace('Disneyland After Dark','Stonehenge Apocalypse')+r('kp/svg.html')+first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kz/cast.js')+r('kz/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kp/art_base.js')+r('kp/art.js')+kxh+r('ks/s0.js')+r('ks/s1.js')+r('ks/s2.js')+r('ks/s3.js')+"\n"+foot
open('/home/user/blank-app/stonehenge-apocalypse.html','w').write(out)
print(len(out), TM['total'])
