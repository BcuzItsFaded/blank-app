import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
r=lambda f:open(P+f).read()
TM=json.load(open(P+'kok/vo20/timing.json'))
core=r('kz/core.js').replace("  const GROUND = 735;\n","",1)
first,rest=core.split('\n',1)
NS=11
foot=r('ll/foot.js').replace("tl.set({}, {}, 179.5);","tl.set({}, {}, TM.total);")
foot=foot.replace("['#s2', '#s3', '#s4', '#s5', '#s6', '#s7', '#s8']",json.dumps(['#s%d'%i for i in range(2,NS+1)]).replace('"',"'"))
svg=r('kp/svg.html').replace('<g id="s8"></g>',''.join('<g id="s%d"></g>'%i for i in range(8,NS+1)))
svg=svg.replace('viewBox="0 0 900 1600"','viewBox="0 0 1600 900"').replace('width="900" height="1600"','width="1600" height="900"')
kjs=r('kj/scenes.js'); kjh=kjs[:kjs.index('  /* ============ SCENE 1')]
kzs=r('kz/scenes.js'); kzh=kzs[:kzs.index('  /* ============ SCENE 1')]
kws=r('kw/scenes.js'); kwh=kws[:kws.index('  /* ============ 1 — THE BACKYARD')]
s12=r('kw2/s12.js'); s12h=s12[:s12.index('  /* ============ 1 — THE GRAB')]
k3=r('kw3/s.js'); k3h=k3[:k3.index('  /* ============ 1 — SOMETHING IN THE DARK')]
mom="""  CAST.mom = person('#f2d4bc', '#d86a8a', '#4a3a6a', '#333', '<path d="M-46 -2 Q-54 -58 0 -58 Q54 -58 46 -2 Q34 -34 0 -34 Q-34 -34 -46 -2Z" fill="#5a3a24"/>', { back: '<path d="M-48 -10 Q-58 40 -44 62 L44 62 Q58 40 48 -10Z" fill="#5a3a24"/>', face: '<circle cx="-28" cy="18" r="6" fill="#ff9aa8" opacity=".35"/><circle cx="28" cy="18" r="6" fill="#ff9aa8" opacity=".35"/>' });
"""
js=first+"\n  const TM = "+json.dumps(TM)+";\n"+rest+r('kz/cast.js')+r('kz/cast2.js')+r('ll/lib.js')+r('kz/lib2.js')+kjh+kzh+r('kp/art_base.js')+r('kp/art.js')+kwh+mom+s12h+k3h+r('kw4/h.js')+''.join(r('kw4/'+f) for f in ['s1.js','s2.js','s3.js'])+"\n"+foot
js=js.replace('width="900" height="1600"','width="1600" height="900"')
head=r('kp/head.html').replace('Disneyland After Dark',"Don't Open the Window Part 4")
svg=svg.replace('Kevin and Julian: Disneyland After Dark',"Don't Open the Window Part 4")
out=head+svg+js
open('/home/user/blank-app/dont-open-the-window-part-4.html','w').write(out)
print(len(out), TM['total'])
