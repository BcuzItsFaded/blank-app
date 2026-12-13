import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo19/timing.json'))
core=r('kz/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);")
svg=r('kp/svg.html').replace('<g id="s8"></g>','<g id="s8"></g><g id="s9"></g>') if False else r('kp/svg.html')
kjs=r('kj/scenes.js'); kjh=kjs[:kjs.index('  /* ============ SCENE 1')]
kzs=r('kz/scenes.js'); kzh=kzs[:kzs.index('  /* ============ SCENE 1')]
kws=r('kw/scenes.js'); kwh=kws[:kws.index('  /* ============ 1 — THE BACKYARD')]
s12=r('kw2/s12.js'); s12h=s12[:s12.index('  /* ============ 1 — THE GRAB')]
mom="""  CAST.mom = person('#f2d4bc', '#d86a8a', '#4a3a6a', '#333', '<path d="M-46 -2 Q-54 -58 0 -58 Q54 -58 46 -2 Q34 -34 0 -34 Q-34 -34 -46 -2Z" fill="#5a3a24"/>', { back: '<path d="M-48 -10 Q-58 40 -44 62 L44 62 Q58 40 48 -10Z" fill="#5a3a24"/>', face: '<circle cx="-28" cy="18" r="6" fill="#ff9aa8" opacity=".35"/><circle cx="28" cy="18" r="6" fill="#ff9aa8" opacity=".35"/>' });
"""
out=r('kp/head.html').replace('Disneyland After Dark','Don\'t Open the Window Part 3')+svg+first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kz/cast.js')+r('kz/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kp/art_base.js')+r('kp/art.js')+kwh+mom+s12h+r('kw3/s.js')+"\n"+foot
open('/home/user/blank-app/dont-open-the-window-part-3.html','w').write(out)
print(len(out), TM['total'])
