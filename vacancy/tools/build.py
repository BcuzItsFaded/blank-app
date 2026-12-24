"""Writes scene files, captions and index.html from the scene scripts in scenes/*.js"""
import json,re
SC=[('crypt',0,19.4),('office',19.4,16.2),('room',35.6,28.6),('taken',64.2,34),('morning',98.2,11.6),('outro',109.8,16.6),('endcard',126.4,3.2)]; TOTAL=129.6
for id,s,d in SC:
    title=css=''
    js=open(f'scenes/{id}.js').read()
    open(f'compositions/{id}.html','w').write(f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #140d1c; }}
    #{id}-cv {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }}
    {css}
  </style>
  <div id="root" data-composition-id="{id}" data-width="1080" data-height="1920">
    <canvas id="{id}-cv" width="1080" height="1920"></canvas>
    {title}
  </div>
  <script>
{js}
  </script>
</template>
''')
D=json.load(open('assets/voice/durations.json'))
V=[('h1',1.6,"Kh-kh-kh-SSSS-AAAAHHH!"),('h2',6.0,"Welcome back,|night owls!"),('h3',8.3,"Ever check into a motel@and feel like someone’s|still in the room?"),('h4',12.8,"Relax..."),('h5',14.2,"they just never|checked out."),
('v1',74.0,"You took my|rent money, Nora."),('n1',69.8,None),('n2',95.0,None),
('h6',111.3,"EEEEE-AAAAHHH-kh-kh!"),('h7',115.2,"Guess Nora finally got|a room with a view—"),('h8',118.45,"straight from|the floorboards!"),('h9',120.5,"Don’t forget to|leave the light on@kiddies..."),('h10',124.3,None)]
V.sort(key=lambda v:v[1])
caps=[];tw=[]
for id,s,t in V:
    if t is None: continue
    parts=t.split('@'); d=D[id]
    for i,p in enumerate(parts):
        a=s+d*(i*.57); b=s+d*(.57 if len(parts)>1 and i==0 else 1)+(.0 if len(parts)>1 and i==0 else .25); b=min(b,{'h1':5.2,'h6':114.2}.get(id,b)); b=min([b]+[q for _,q,_ in V if q>s]); k=f'cap-{id}{"b" if i else ""}'
        who={'c':'al','p':'ghost','v':'ghost'}.get(id[0],'host')
        caps.append(f'    <div id="{k}" class="clip cap {who}" data-start="{a:.2f}" data-duration="{b-a:.2f}"><span id="{k}-t">{p.replace("|","<br>")}</span></div>')
        tw.append(f'    tl.fromTo("#{k}-t",{{scale:.7,opacity:0}},{{scale:1,opacity:1,duration:.12,ease:"back.out(2)"}},{a:.2f});')
caps.append('    <div id="page-tag" class="clip tag" data-start="0" data-duration="126.4">No Sleeps Here</div>')
open('compositions/captions.html','w').write('''<template>
  <style>
    #root { position: absolute; inset: 0; }
    .cap { position: absolute; left: 130px; width: 820px; top: 1075px; height: 200px; display: flex; align-items: center; justify-content: center; text-align: center; font: 400 70px/80px Bangers; letter-spacing: .02em; }
    .cap span { display: inline-block; -webkit-text-stroke: 16px #140d1c; paint-order: stroke fill; }
    .tag { position: absolute; left: 340px; width: 400px; top: 1400px; height: 50px; text-align: center; font: 400 42px/50px Bangers; letter-spacing: .04em; color: #fff; opacity: .8; -webkit-text-stroke: 9px #140d1c; paint-order: stroke fill; }
    .host { color: #c9f06a; } .al { color: #ffd45a; } .ghost { color: #ff6a5a;  }
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
'''+'\n'.join(caps)+'''
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
'''+'\n'.join(tw)+f'''
    tl.set({{}}, {{}}, {TOTAL});
    window.__timelines["captions"] = tl;
  </script>
</template>
''')
import wave
FX=json.load(open('scenes/sfx.json')); au=[]; lanes=[]
def clip(cid,path,s,v):
    with wave.open(path) as w: d=w.getnframes()/w.getframerate()
    d=round(min(d,TOTAL-s),3)
    k=next((i for i,end in enumerate(lanes) if end<=s),len(lanes))
    if k==len(lanes): lanes.append(0)
    lanes[k]=s+d+.001
    au.append(f'      <audio id="{cid}" class="clip" src="{path}" data-start="{round(s,3)}" data-duration="{d}" data-track-index="{10+k}" data-volume="{v}"></audio>')
todo=[(s,f'vo-{i}',f'assets/voice/{i}.wav',1) for i,s,_ in V]+[(s,f'fx-{k:02d}-{n}',f'assets/sfx/{n}.wav',v) for k,(n,s,v) in enumerate(FX)]
for s,cid,path,v in sorted(todo): clip(cid,path,s,v)
hosts='\n'.join(f'      <div id="{id}" data-composition-id="{id}" data-composition-src="compositions/{id}.html" data-start="{s}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for id,s,d in SC)
open('index.html','w').write(f'''<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>VACANCY</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="assets/js/voice.js"></script>
    <script src="assets/js/rig.js"></script>
    <script src="assets/js/sets.js"></script>
    <script src="assets/js/motel.js"></script>
    <style>
      @font-face {{ font-family: Creepster; src: url("assets/fonts/creepster-latin-400-normal.woff2") format("woff2"); }}
      @font-face {{ font-family: Bangers; src: url("assets/fonts/bangers-latin-400-normal.woff2") format("woff2"); }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #140d1c; }}
      #captions {{ z-index: 5; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{hosts}
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920"></div>
{chr(10).join(au)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
