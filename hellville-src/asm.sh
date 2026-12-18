#!/bin/bash
cd /tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad
python3 - <<'P'
s=open('az3/s.js').read()
head=s[:s.index('  /* ============ 1 — THE LAB')]
out=head+open('az4/h.js').read()+open('az4/bg.js').read()
for f in ['gx.js','g1.js','g2.js','g3.js']: out+=open('gr/'+f).read()
out+="\n  /* PREWARM */ document.querySelectorAll('#stage .armL,#stage .armR,#stage .legL,#stage .legR,#stage .gaL,#stage .gaR').forEach(e => { gsap.set(e, { transformOrigin: '400px 400px', smoothOrigin: false }); });\n"
open('gr/s.js','w').write(out)
P
python3 gr/build.py
