"""House of M episode generator: timeline.json + shots.py -> compositions/*.html + index.html"""
import json, math, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "build"))
from art import *
import art
from shots import SHOTS

TL = json.load(open(os.path.join(ROOT, "build", "timeline.json")))
TOTAL = 360.0
WIPE = 0.3
HEAD = ["THREE WORDS", "THE TRAGEDY OF WANDA", "SHOULD SHE DIE?", "THE WORLD IS REWRITTEN", "EVERYONE GETS THEIR DREAM",
        "WOLVERINE REMEMBERS", "THE GIRL WHO CAN BREAK IT", "THE ATTACK ON MAGNETO", "THE REAL MASTERMIND",
        "A FATHER'S RAGE", "NO MORE MUTANTS", "THE ENDING EXPLAINED"]
HOT = set("""scarlet witch wanda wanda's tragedy forever three grief dead vision billy tommy destroyed genosha magneto magneto's xavier
dangerous quicksilver execute reality mutants magnus m gwen stacy uncle ben steve rogers wolverine logan's helicarrier remembers erased luke cage hawkeye
layla miller spider-man devastating supremacy dominance dynasty strange truth pietro brother rage kills horrifying resurrect
m-day extinction disappears missing peace tragedy children no more sister""".split())
norm = lambda w: re.sub(r"[^a-z0-9'-]", "", w.lower().replace("’", "'"))

CSS = """
#root{position:absolute;inset:0;overflow:hidden;background:var(--bg);font-family:'Archivo Black',sans-serif}
.layer{position:absolute;inset:0}
.act{position:absolute}
.act .b{position:absolute;inset:0}
.paper{position:absolute;inset:0;z-index:6;filter:drop-shadow(0 7px 0 rgba(0,0,0,.28))}
.grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.35;z-index:40;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.55 0'/></filter><rect width='400' height='400' filter='url(%23g)'/></svg>");}
.vign{position:absolute;inset:0;z-index:29;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.5) 100%)}
.banner{position:absolute;left:460px;width:1000px;top:40px;height:104px;z-index:30}
.banner .strip{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.banner .strip span{font-size:50px;line-height:1;color:#141210;letter-spacing:-.5px;white-space:nowrap}
.banner .tape{position:absolute;width:110px;height:44px;background:rgba(214,196,140,.92);top:-16px;box-shadow:0 2px 0 rgba(0,0,0,.12)}
.cap{position:absolute;left:180px;width:1560px;top:890px;height:150px;z-index:31}
.chunk{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:8px 12px}
.w{display:inline-block;position:relative}
.w .wp{display:block;color:#fbeedd;font-family:'Playfair Display',serif;font-weight:900;font-size:62px;line-height:1;
 padding:12px 22px 20px;text-shadow:0 3px 0 rgba(60,20,8,.55)}
.w.hot .wp{color:#a81f26;text-shadow:none}
.wipe{position:absolute;left:-40px;width:2000px;top:0;height:1240px;z-index:60;background:#2a2320}
.wipe .edge{position:absolute;left:0;width:100%;height:60px}
"""

ACT_JS = """
  function q(n){ return n.charAt(0)==='.'||n.charAt(0)==='#' ? n : '#PFX-'+n; }
  function arm(n,s,t,deg,dur){ tl.to('.PFX-'+n+'-arm'+s,{rotation:deg,svgOrigin:s==='L'?'47 136':'153 136',duration:dur||.35,ease:'back.out(2)'},t); }
  function pop(n,t,st){ gsap.utils.toArray(q(n)).forEach(function(el,i){ tl.fromTo(el,{scale:0,opacity:0},{scale:1,opacity:1,duration:.35,ease:'back.out(2.4)'},t+i*(st||0)); }); }
  function slam(n,t,amp){ tl.fromTo(q(n),{scale:2.6,opacity:0,rotation:-9},{scale:1,opacity:1,rotation:0,duration:.22,ease:'power4.in'},Math.max(0,t-.22)); shake(t,amp||12,.35); }
  function slide(n,t,dx,dy,dur){ if (t>.3) { tl.set(q(n),{opacity:0},0); tl.set(q(n),{opacity:1},t); } tl.fromTo(q(n),{x:dx,y:dy||0},{x:0,y:0,duration:dur||.7,ease:'expo.out'},t); }
  function to(n,t,v,dur,ease){ v.duration=dur||.5; v.ease=ease||'power2.inOut'; tl.to(q(n),v,t); }
  function fadein(n,t,dur,st){ gsap.utils.toArray(q(n)).forEach(function(el,i){ tl.fromTo(el,{opacity:0},{opacity:1,duration:dur||.5,ease:'none'},t+i*(st||0)); }); }
  function fadeout(n,t,dur,st){ gsap.utils.toArray(q(n)).forEach(function(el,i){ tl.to(el,{opacity:0,duration:dur||.5,ease:'none'},t+i*(st||0)); }); }
  function flash(n,t,op,out){ tl.to(q(n),{opacity:op||.95,duration:.06,ease:'none'},t); tl.to(q(n),{opacity:0,duration:out||.6,ease:'none'},t+.08); }
  function boom(n,t){ tl.fromTo(q(n),{scale:.1,opacity:0,rotation:0},{scale:1,opacity:1,rotation:20,duration:.18,ease:'expo.out'},t); tl.to(q(n),{opacity:0,scale:1.25,duration:.35,ease:'power1.in'},t+.24); }
  function spin(n,deg,o){ tl.fromTo(q(n),{rotation:0,svgOrigin:o},{rotation:deg,svgOrigin:o,duration:D,ease:'none'},0); }
  function bob(n,amp,per,t0){ gsap.utils.toArray(q(n)).forEach(function(el,i){ var s=(t0||0)+i*.13; tl.fromTo(el,{y:0},{y:-amp,duration:per,ease:'sine.inOut',yoyo:true,repeat:Math.max(1,Math.floor((D-s)/per)),immediateRender:false},s); }); }
  function draw(n,t,dur,st){ gsap.utils.toArray(q(n)).forEach(function(el,i){ tl.fromTo(el,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:dur||.4,ease:'power2.out'},t+i*(st||0)); }); }
"""

LIFE = LIFE_JS.replace('tl.set(CAM,{scale:1,x:0,y:0,transformOrigin:"50% 48%"},0);',
                       'tl.set(CAM,{x:0,y:0,transformOrigin:"50% 48%"},0); tl.fromTo(CAM,{scale:CUT?1.09:1},{scale:1,duration:.45,ease:"power3.out"},0);')
LIFE = LIFE.replace("{x:-16},{x:16", "{x:-22},{x:22").replace("{x:26},{x:-26", "{x:34},{x:-34")


def line_words(l, off):
    """Words with start/end times, spread over the detected speech segments by length."""
    toks = [(w, len(re.sub(r"[^A-Za-z0-9]", "", w)) + 1.5 + (1.2 if re.search(r"[.,?]$", w) else 0)) for w in l["text"].split()]
    segs, S = l["segs"], sum(e - s for s, e in l["segs"])
    tot = sum(x for _, x in toks)
    def at(f):
        x = f * S
        for s, e in segs:
            if x <= e - s + 1e-6: return s + x
            x -= e - s
        return segs[-1][1]
    out, acc = [], 0
    for w, wt in toks:
        out.append((w, off + at(acc / tot), off + at((acc + wt) / tot), l["who"])); acc += wt
    return out


def chunks_of(words):
    """Caption groups: break at punctuation, then keep each under 6 words / 34 characters."""
    cl, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.,?!]$", w[0]) and w[0] != "S.H.I.E.L.D.": cl.append(cur); cur = []
    if cur: cl.append(cur)
    out = []
    ln = lambda c: sum(len(w[0]) + 1 for w in c)
    for c in cl:
        k = max(math.ceil(len(c) / 6), math.ceil(ln(c) / 35))
        parts, tgt = [[]], ln(c) / k
        for w in c:
            if parts[-1] and len(parts) < k and ln(parts[-1]) + len(w[0]) / 2 > tgt: parts.append([])
            parts[-1].append(w)
        for ch in parts:
            if out and len(ch) <= 2 and not re.search(r"[.?!]$", out[-1][-1][0]) and len(out[-1]) + len(ch) <= 6 and ln(out[-1]) + ln(ch) <= 35: out[-1] = out[-1] + ch
            else: out.append(ch)
    return out


def captions(p, seed, words, D):
    raw, chunks, pl, ps = chunks_of(words), [], -9, -9
    for ch in raw:
        w0 = ch[0][1]
        st = w0 + 0.0 if not chunks else min(max(w0, pl + .4, ps + .75), w0 + .35)
        chunks.append([(w, a + st - w0, b + st - w0, who) for w, a, b, who in ch]); pl, ps = chunks[-1][-1][1], st
    H_, js = [], []
    for n, ch in enumerate(chunks):
        s = max(0.0, ch[0][1] - .06)
        e = chunks[n+1][0][1] - .06 if n + 1 < len(chunks) else min(D - .02, max(ch[-1][2] + 1.2, ch[-1][1] + .8))
        ws = []
        for m, (w, a, b, who) in enumerate(ch):
            a = max(s + .05, min(a, e - .5 - (len(ch) - 1 - m) * .07))
            wid = f"{p}-c{n}w{m}"
            hot = who == "W" or norm(w) in HOT
            clip = torn_bg(seed * 131 + n * 17 + m, "#f3e7c9" if hot else "#b9481f", jag=.09, n=8)
            rot = (((seed * 7 + n * 13 + m * 29) % 100) / 100 - .5) * 5
            ws.append(f'<span class="w{" hot" if hot else ""}" id="{wid}"><span class="wp" style="{clip};transform:rotate({rot:.1f}deg)">{esc(w)}</span></span>')
            js.append(f'tl.fromTo("#{wid}",{{opacity:0,scale:.55,y:24}},{{opacity:1,scale:1,y:0,duration:.16,ease:"back.out(2.2)"}},{a:.3f});')
        H_.append(f'<div id="{p}-c{n}" class="chunk clip" data-start="{s:.3f}" data-duration="{e-s:.3f}" data-track-index="5">{"".join(ws)}</div>')
    return "\n".join(H_), "\n".join(js), [[w[0] for w in c] for c in chunks]


def resolver(name, starts, words):
    def f(m):
        if m.group(1):
            key, _, nth = m.group(1).partition("#")
            hits = [w[1] for w in words if norm(w[0]) == key.lower()]
            if not hits: raise SystemExit(f"{name}: word '{key}' not in {[norm(w[0]) for w in words]}")
            v = hits[int(nth or 1) - 1]
        else:
            v = starts[int(m.group(2))]
        return f"{max(0, v + float(m.group(3) or 0)):.3f}"
    return lambda s: re.sub(r"@(?:\[([^\]]+)\]|(\d+))([+-][\d.]+)?", f, s)


def adur(path):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(ROOT, path)])), 3)

GAIN = {"impact-bass-1": .2, "impact-bass-2": .2, "riser": .3, "whoosh": .6, "whoosh-short": .6, "whoosh-cinematic": .45, "sparkle": .5, "pop": .6}   # keeps effects under the voice
TIGHT = {"impact-bass-1": "impact-tight-1", "impact-bass-2": "impact-tight-2"}   # same hits, shorter tail
BIG = {("a4", "impact-bass-1"), ("a4", "impact-bass-2"), ("a46", "impact-bass-1"), ("a46", "impact-bass-2")}   # the two "No more mutants" hits play in the clear
PEAK = {"impact-bass-1": .07, "impact-bass-2": .37, "pop": .12, "riser": 3.97, "sparkle": .03, "whoosh-cinematic": 2.55, "whoosh-short": .16, "whoosh": .16}


def main():
    out = os.path.join(ROOT, "compositions"); os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(os.path.join(out, f))
    durs = {n: adur(f"assets/sfx/{TIGHT.get(n, n)}.mp3") for n in PEAK}
    hosts, audio, report, marks = [], [], [], {}
    by = {}
    for sh in SHOTS: by.setdefault(sh["scene"], []).append(sh)
    n = 0
    for sc in TL:
        i, shots, used = sc["i"], by.get(sc["i"], []), 0
        if not shots: print("NO SHOTS for scene", i); continue
        for l_i, l in enumerate(sc["lines"]):
            audio.append(f'<audio id="vo{i}_{l_i}" class="clip" src="assets/vo/s{i:02d}-{l_i:02d}.wav" data-start="{sc["start"] + l["t"]:.3f}" data-duration="{l["dur"]}" data-track-index="2" data-volume="{1 if l["who"] == "N" else .78}"></audio>')
        for k, sh in enumerate(shots):
            n += 1
            p = f"a{n}"
            a, b = used, used + sh["n"]; used = b
            # cut a hair before the line starts
            t0 = 0.0 if k == 0 else round(sc["lines"][a]["t"] - .12, 2)
            t1 = sc["dur"] if k == len(shots) - 1 else round(sc["lines"][b]["t"] - .12, 2)
            D = round(t1 - t0, 2)
            words, starts = [], []
            for l in sc["lines"][a:b]:
                starts.append(l["t"] - t0); words += line_words(l, l["t"] - t0)
            res = resolver(f"{p} (scene {i}.{k})", starts, words)
            js = res(sh["js"]).replace("§", p)
            body = sh["body"](p).replace("FARCLS", p + "-far").replace("FGCLS", p + "-fg")
            noidle = sorted(set(re.findall(r'arm\("(\w+)"', js))) + sh.get("noidle", [])
            cap_html, cap_js, cap_words = captions(p, n * 7 + 3, words, D)
            first, last = k == 0, k == len(shots) - 1
            wi = first and i > 1; wo = last and i < 12
            wipes = (f'<div id="{p}-wipein" class="wipe"><div class="edge" style="bottom:-26px;{torn_bg(12, "#e2673a", jag=.4, n=40)}"></div></div>' if wi else "") + \
                    (f'<div id="{p}-wipeout" class="wipe"><div class="edge" style="top:-26px;{torn_bg(14, "#e2673a", jag=.4, n=40)}"></div></div>' if wo else "")
            wjs = (f'tl.fromTo("#{p}-wipein",{{y:0}},{{y:-1340,duration:{WIPE},ease:"power3.out"}},0);' if wi else "") + \
                  (f'tl.fromTo("#{p}-wipeout",{{y:1200}},{{y:-60,duration:{WIPE},ease:"power3.in"}},{D - WIPE:.3f});' if wo else "")
            bjs = f'tl.fromTo("#{p}-bannerin",{{y:-220,rotation:-5}},{{y:0,rotation:-1,duration:.55,ease:"back.out(1.6)"}},.12);' if first else f'tl.set("#{p}-bannerin",{{rotation:-1}},0);'
            ban = "" if sh.get("nobanner") else f'''<div class="banner"><div id="{p}-bannerin" style="position:absolute;inset:0"><div class="strip" style="{torn_bg(i*31, "#efe3c8", jag=.07, n=22)}"><span>{esc(HEAD[i-1])}</span></div>
<div class="tape" style="left:-30px;transform:rotate(-24deg)"></div><div class="tape" style="right:-30px;transform:rotate(22deg)"></div></div></div>'''
            if not ban: bjs = ""
            boil = f"""
  (function(){{ var seed={n*9973+17}; function rnd(){{ seed=(seed*1664525+1013904223)%4294967296; return seed/4294967296-.5; }}
    var steps=Math.ceil(D*10);
    document.querySelectorAll('.{p}-b').forEach(function(el){{ for(var k=0;k<=steps;k++) tl.set(el,{{x:rnd()*2.8,y:rnd()*2.8,rotation:rnd()*.9}},k/10); }});
    document.querySelectorAll('.{p}-flame').forEach(function(el){{ for(var k=0;k<=steps;k++) tl.set(el,{{scaleY:1+rnd()*.14,scaleX:1+rnd()*.08,skewX:rnd()*6}},k/10); }});
  }})();"""
            open(os.path.join(out, f"{p}.html"), "w").write(f"""<template>
<style>
{CSS}
#root{{--bg:{sh["bg"]}}}
</style>
<div id="root" data-composition-id="{p}" data-width="{W}" data-height="{H}" data-layout-allow-overflow data-layout-allow-overlap>
{defs(p)}
<div id="{p}-cam" class="layer" style="z-index:1">
{body}
</div>
{ban}
<div class="cap">
{cap_html}
</div>
<div class="grain"></div><div class="vign"></div>
{wipes}
</div>
<script>
(function(){{
  var D = {D}, CUT = {str(not first).lower()};
  var tl = gsap.timeline({{paused:true}});
  var CAM = "#{p}-cam", NOIDLE = {json.dumps([f"{p}-{x}" for x in noidle])};
  {LIFE.replace("PFX", p)}
  {ACT_JS.replace("PFX", p)}
  {bjs}
  {js}
  {cap_js}
  {wjs}
  {boil}
  {PTS_JS.replace("PFX", p)}
  window.__timelines["{p}"] = tl;
}})();
</script>
</template>
""")
            st = round(sc["start"] + t0, 3)
            hosts.append(f'<div id="{p}" data-composition-id="{p}" data-composition-src="compositions/{p}.html" data-start="{st}" data-duration="{D}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>')
            if wi:
                audio.append(f'<audio id="seam{i}" class="clip" src="assets/sfx/whoosh.mp3" data-start="{st - .13:.3f}" data-duration="{durs["whoosh"]}" data-track-index="3" data-volume="0.25"></audio>')
            for m, (nm, tx, vol) in enumerate(sh.get("sfx", [])):
                t = float(res(str(tx))); a0 = max(0, round(st + t - PEAK[nm] + .03, 3))
                audio.append(f'<audio id="fx{n}_{m}" class="clip" src="assets/sfx/{TIGHT.get(nm, nm)}.mp3" data-start="{a0}" data-duration="{min(durs[nm], round(TOTAL - a0, 3))}" data-track-index="4" data-volume="{vol * (.45 if (p, nm) in BIG else GAIN[nm]):.3f}"></audio>')
            report.append({"id": p, "scene": i, "start": st, "dur": D, "caps": cap_words})
        assert used == len(sc["lines"]), f"scene {i}: shots cover {used} of {len(sc['lines'])} lines"
    if os.path.exists(os.path.join(ROOT, "assets/score/score.mp3")):
        audio.append(f'<audio id="score" class="clip" src="assets/score/score.mp3" data-start="0" data-duration="{TOTAL}" data-track-index="6" data-volume="1"></audio>')
    open(os.path.join(ROOT, "index.html"), "w").write(f"""<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #120c10; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
{chr(10).join('      ' + h for h in hosts)}
{chr(10).join('      ' + a for a in audio)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""")
    json.dump(report, open(os.path.join(ROOT, "build", "report.json"), "w"), indent=1)
    print(n, "shots;", " ".join(f'{r["id"]}@{r["start"]:.1f}' for r in report))


main()
