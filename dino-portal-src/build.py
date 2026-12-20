import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo6/timing.json'))
core=r('kd/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);")
kjh=r('kj/scenes.js'); kjh=kjh[:kjh.index('  /* ============ SCENE 1')]
kzh=r('kz/scenes.js'); kzh=kzh[:kzh.index('  /* ============ SCENE 1')]
out=r('kd/head.html')+r('kd/svg.html')+first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kd/cast.js')+r('kd/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kd/art.js')+r('kd/scenes.js')+"\n"+foot
open('/home/user/blank-app/backyard-dinosaur-portal.html','w').write(out)
print(len(out), TM['total'])
