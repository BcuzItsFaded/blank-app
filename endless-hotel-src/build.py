import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo10/timing.json'))
core=r('kz/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);").replace("['#s2', '#s3', '#s4', '#s5', '#s6', '#s7', '#s8']","['#s2', '#s3', '#s4', '#s5', '#s6', '#s7', '#s8', '#s9']")
kjs=r('kj/scenes.js'); kjh=kjs[:kjs.index('  /* ============ SCENE 1')]
kzs=r('kz/scenes.js'); kzh=kzs[:kzs.index('  /* ============ SCENE 1')]
svg=r('kp/svg.html').replace('<g id="s8"></g>','<g id="s8"></g><g id="s9"></g>')
out=r('kp/head.html').replace('Disneyland After Dark','The Endless Hotel')+svg+first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kz/cast.js')+r('kz/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kp/art_base.js')+r('kp/art.js')+r('kh/partA.js')+r('kh/partB.js')+"\n"+foot
open('/home/user/blank-app/endless-hotel.html','w').write(out)
print(len(out), TM['total'])
