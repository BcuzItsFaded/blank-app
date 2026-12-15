import json
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/'
TM=json.load(open(P+'kok/vo24/timing.json'))
gantry=''.join(f'<path d="M{x} -22 V-74 M{x-14} -74 H{x+14}"/>' for x in range(-110,100,36))
head='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What happened to the USS Cyclops</title>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Inter:wght@600;800&family=Special+Elite&display=swap" rel="stylesheet">
<style>html,body{margin:0;height:100%;background:#05080e}svg{display:block;width:100vw;height:100vh}.h{font-family:Oswald,Impact,sans-serif;font-weight:700}.b{font-family:Inter,system-ui,sans-serif;font-weight:800}.s{font-family:"Special Elite",Georgia,serif}.s2{font-family:"Special Elite",Georgia,serif}</style></head><body>
<svg id="stage" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet"><defs>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a44"/><stop offset="1" stop-color="#06141f"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c28"/><stop offset="1" stop-color="#3a4656"/></linearGradient>
<radialGradient id="vg" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
<g id="ship"><path d="M-170 0 L170 0 L150 34 L-150 34Z" fill="#c9d2dc"/><rect x="-150" y="-22" width="300" height="22" fill="#aeb8c4"/><g fill="none" stroke="#c9d2dc" stroke-width="6">'''+gantry+'''</g><rect x="110" y="-60" width="34" height="38" fill="#c9d2dc"/><rect x="118" y="-92" width="14" height="32" fill="#c9d2dc"/><rect x="-160" y="-46" width="30" height="24" fill="#c9d2dc"/></g>
</defs><rect width="1600" height="900" fill="#05080e"/><g id="scenes"></g><g id="cap"></g><rect width="1600" height="900" fill="url(#vg)" pointer-events="none"/></svg>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script><script>(()=>{
'''
open('/home/user/blank-app/uss-cyclops-long.html','w').write(head+open(P+'cl/body.js').read().replace('__TM__',json.dumps(TM))+'\n})();</script></body></html>')
print('ok',TM['total'])
