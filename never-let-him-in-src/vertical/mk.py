import re
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/nv/'
g=open(P+'gx.js').read(); s=open(P+'s.js').read()
def G(a,b,n=1):
    global g; assert a in g,('GX',a[:90]); g=g.replace(a,b) if n==0 else g.replace(a,b,n)
def R(a,b,n=1):
    global s; assert a in s,('S',a[:90]); s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# ---- camera
G("  const W = 1600, H = 900;","""  const W = 1600, H = 900;
  const cT = c => `translate(${(450 - c[0] * c[1]).toFixed(2)},${(800 - c[0] * c[2]).toFixed(2)}) scale(${c[0]})`;
  /* cam: [k, cx, cy] or [k, cx, cy, k2, cx2, cy2, tStart, tEnd] */
  const shotW = (sc, a, b, c = [1.3, 800, 450]) => { window.__W = [a, b]; const o = shotC(sc, a, b), m = html(o, '<g></g>').firstChild; m.setAttribute('transform', cT(c)); if (c.length > 3) tl.fromTo(m, { attr: { transform: cT(c) } }, { attr: { transform: cT(c.slice(3)) }, duration: c[7] - c[6], ease: c[8] || 'sine.inOut', immediateRender: false }, c[6]); const w = html(m, ''); w.__ov = o; return w; };""")
G('x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-200" y="-150" width="2000" height="1200"','gradientUnits="userSpaceOnUse" x1="0" y1="-200" x2="0" y2="1100"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-600" y="-1200" width="2800" height="3400"')
G('<rect x="-200" y="-150" width="2000" height="1200" fill="${col}"','<rect x="-600" y="-1200" width="2800" height="3400" fill="${col}"')
i=g.index('  const vig = '); j=g.index('\n',i)
g=g[:i]+"""  const vig = (p, a0 = .85) => { const a = a0 * .82, id = nid('vg'); html(p.__ov || p, `<defs><radialGradient id="${id}" cx=".5" cy=".46" r=".74"><stop offset=".52" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a}"/></radialGradient></defs><rect x="-10" y="-10" width="920" height="1620" fill="url(#${id})"/>`); };"""+g[j:]
G("-150 V1050\" stroke=\"${col}\"","-1200 V2200\" stroke=\"${col}\"")
G("const g = shotW(sc, t0, t1); wallB(g, o.a || '#24406a'","const g = shotW(sc, t0, t1, [1.35, o.x || 800, 440]); wallB(g, o.a || '#24406a'")
G("const g = shotW(sc, t0, t1), k = o.k || 5.8, x = o.x || 800;","const k = o.k || 5.8, x = o.x || 800, g = shotW(sc, t0, t1, [1.35, x, 520]);")
G("i * 90 - 10} -150 V600","i * 90 - 10} -1200 V600")
G("${i * 90 + 35} ${40 + (i % 2) * 60} q14 18 0 36 q-14 -18 0 -36Z","${i * 90 + 35} ${-140 + (i % 2) * 60} q14 18 0 36 q-14 -18 0 -36Z M${i * 90 + 35} ${40 + (i % 2) * 60} q14 18 0 36 q-14 -18 0 -36Z")
G("clock(w, 880, 190, 62)","clock(w, ...(o.ckp || [880, 190]), 62)")
G('width="2000" height="400" fill="${day','width="2000" height="1600" fill="${day')
G('${800 + (i - 7) * 270} 1050"','${800 + (i - 7) * 150 + (i - 7) * 330} 1690"')
G("i * 230 - 200} 0 L${i * 230 - 60} 900","i * 230 - 340} -900 L${i * 230 + 80} 1800")
g+="""
  /* one tall page: art above, art below */
  const pageV = w => html(w, '<path d="M490 -96 H1120 V1012 H490Z" fill="#22306c" stroke="#000" stroke-width="12" stroke-linejoin="round"/><path d="M514 -78 H1102 V994 H514Z" fill="#d8ccb0" stroke="#000" stroke-width="6"/><path d="M514 -84 Q800 -64 1088 -84 V984 Q800 1000 514 984Z" fill="#f0e6cc" stroke="#000" stroke-width="7"/><path d="M514 -84 Q556 -78 590 -76 V990 Q556 988 514 984Z" fill="#6a4a2a" opacity=".22"/>');
  const topV = (w, a) => html(w, `<g transform="translate(810,196) scale(.8) translate(-490,-450)">${a}</g>`), botV = (w, a) => html(w, `<g transform="translate(810,716) scale(.84) translate(-1145,-450)">${a}</g>`);
"""
open('gx.js','w').write(g)

# ---- scenes: generic extents
s=s.replace('y="760" width="2000" height="300"','y="760" width="2000" height="1500"')
s=s.replace('i * 100} -150 V1050"','i * 100} -1200 V2200"')
# 1a
R("shotW(sc, 0, a)","shotW(sc, 0, a, [1.25, 800, 440])")
R('<circle cx="1260" cy="170" r="66"','<circle cx="1050" cy="70" r="60"')
R('V1050 H-200Z" fill="#101828"','V2200 H-200Z" fill="#101828"'); R('Q760 800 640 1000 H980 Q850 800 822 704Z','Q760 860 600 1200 H1010 Q850 860 822 704Z')
R("M330 720 V400 M330 560 L220 440 M330 500 L430 380 M330 620 L440 540 M1330 730 V440 M1330 600 L1230 500 M1330 540 L1440 420","M490 730 V330 M490 560 L400 430 M490 470 L560 340 M1125 736 V380 M1125 600 L1060 480 M1125 520 L1210 390")
R("rainH(w, 0, a, .5)","rainH(w, 0, a, .5, 420, 1180, -260, 1100)")
i=s.index("const ti = html(w, '<g>"); j=s.index("').firstChild;",i)
s=s[:i]+"const ti = html(w.__ov, '<g><text x=\"450\" y=\"330\" text-anchor=\"middle\" class=\"bang\" font-size=\"205\" fill=\"#ffd23a\" stroke=\"#000\" stroke-width=\"24\" paint-order=\"stroke\">NEVER LET</text><text x=\"450\" y=\"520\" text-anchor=\"middle\" class=\"bang\" font-size=\"205\" fill=\"#ffd23a\" stroke=\"#000\" stroke-width=\"24\" paint-order=\"stroke\">HIM IN</text></g>"+s[j:]
R("svgOrigin: '800 200'","svgOrigin: '450 420'",0); R("zoomN(w, 0, a, 1, 1.35, 800, 640, 'power1.in')","zoomN(w, 0, a, 1, 1.3, 800, 660, 'power1.in')")
# 1b,c
R("shotW(sc, a, b), r = living(q, a, b - a)","shotW(sc, a, b, [1.3, 830, 430]), r = living(q, a, b - a)")
R("q, 1130, 800, 2.1, -1), d = ppl('dan2', q, 530, 800, 2.2)","q, 1062, 800, 2.1, -1), d = ppl('dan2', q, 598, 800, 2.2)"); R("1, 1.1, 760, 480)","1, 1.08, 830, 480)")
R("e = shotW(sc, b, c), r2 = living(e, b, c - b)","e = shotW(sc, b, c, [1.35, 420, 430]), r2 = living(e, b, c - b)"); R("1, 1.5, 330, 500)","1, 1.22, 340, 470)")
# 1e trio
R("k = shotW(sc, g0, h)","k = shotW(sc, g0, h, [1.3, 790, 380])")
R("vel(k, 1010, 806, 1.4, -1, { r0","vel(k, 790, 800, 1.72, -1, { r0")
R("ppl('dan2F', k, 380, 830, 2.3), s3 = ppl('sarF', k, 610, 810, 2.05)","ppl('dan2F', k, 566, 915, 2.2), s3 = ppl('sarF', k, 1006, 910, 2.0, -1)")
R("1, 1.16, 900, 260)","1, 1.1, 790, 260)")
# 2b
R("w = shotW(sc, a, b), r = living(w, a, b - a); r.ck.set(330, 300, 0); const v = vel(w, 1060, 800, 1.4, -1, { arms: 1 }); table(w, 800, 830); const iw = well(w, 0, 0, .8);","w = shotW(sc, a, b, [1.3, 790, 390]), r = living(w, a, b - a); r.ck.set(330, 300, 0); const v = vel(w, 830, 800, 1.72, -1, { arms: 1 }); table(w, 780, 922, .82); const iw = well(w, 0, 0, .8);")
R("{ x: 965, y: 620 }, { x: 830, y: 796,","{ x: 705, y: 600 }, { x: 775, y: 898,")
R("ppl('dan2F', w, 330, 830, 2.3), s = ppl('sarF', w, 540, 815, 2.05)","ppl('dan2F', w, 560, 925, 2.2), s = ppl('sarF', w, 1022, 920, 2.0, -1)")
R("1, 1.14, 860, 420)","1, 1.08, 790, 420)")
R("armTo(v, 10, -62, a, .5); tl.to(v.armR, { rotation: -46,","armTo(v, 6, -34, a, .5); tl.to(v.armR, { rotation: -16,")
R("ppl('sarF', z, 700,","ppl('sarF', z, 770,"); R("slide(d, -80, 470,","slide(d, 180, 470,")
# 2c
R("q = shotW(sc, b, c); wallB(q, '#34585a'","q = shotW(sc, b, c, [1.25, 800, 440]); wallB(q, '#34585a'"); R("ppl('dan2F', q, 400, 900, 2.8)","ppl('dan2F', q, 545, 930, 2.8)"); R("1, 1.25, 760, 380)","1, 1.12, 780, 420)")
# 2d
R("n = shotW(sc, c, e)","n = shotW(sc, c, e, [1.22, 860, 460])"); R("""html(n, '<rect x="560" y="90" width="700" height="660" fill="#141e40\"""","""html(n, '<rect x="-200" y="930" width="2000" height="1500" fill="#3a261c" stroke="#000" stroke-width="8"/><rect x="560" y="90" width="700" height="660" fill="#141e40\""""); R("ppl('sarF', n, 420, 990, 3.5)","ppl('sarF', n, 610, 1010, 3.4)"); R("1, 1.3, 860, 400)","1, 1.12, 860, 420)")
# 2e
R("m = shotW(sc, e, g)","m = shotW(sc, e, g, [1.3, 800, 480])"); R("1, 1.16, 800, 430); vig(m)","1, 1.14, 800, 470); vig(m)")
# 2f
R("k = shotW(sc, g, L('2c') + 1.65)","k = shotW(sc, g, L('2c') + 1.65, [1.28, 800, 410])"); R("vel(k, 1110, 800, 1.4, -1, {})","vel(k, 800, 795, 1.72, -1, {})")
R("[[620, 846, 1.35, 1], [810, 860, 1.4, 0], [960, 866, 1.2, 2]]","[[690, 960, 1.15, 1], [815, 975, 1.2, 0], [930, 970, 1.05, 2]]")
R("ppl('dan2F', k, 240, 840, 2.3), s4 = ppl('sarF', k, 420, 825, 2.05)","ppl('dan2F', k, 548, 915, 2.15), s4 = ppl('sarF', k, 1052, 910, 1.95, -1)"); R("1, 1.1, 860, 420)","1, 1.06, 800, 440)")
# 3a
R("w = shotW(sc, S, a), r = living(w, S, a - S, { lampOff","w = shotW(sc, S, a, [1.28, 800, 410]), r = living(w, S, a - S, { lampOff"); R("vel(w, 960, 806, 1.42, -1, {})","vel(w, 800, 795, 1.72, -1, {})")
R("[[520, 850, 1.3, 1], [690, 862, 1.3, 0], [1240, 860, 1.2, 2]]","[[560, 930, 1.3, 1], [700, 960, 1.3, 0], [1010, 940, 1.2, 2]]"); R("const ex = 960, ey = 806 - 410 * 1.42;","const ex = 800, ey = 795 - 410 * 1.72;"); R("${ex - 27}\" cy=\"${ey}\" rx=\"16\" ry=\"18\"","${ex - 33}\" cy=\"${ey}\" rx=\"19\" ry=\"22\""); R("${ex + 27}\" cy=\"${ey}\" rx=\"16\" ry=\"18\"","${ex + 33}\" cy=\"${ey}\" rx=\"19\" ry=\"22\""); R("1, 1.35, 960, 200, 'power1.in')","1, 1.35, 800, 150, 'power1.in')")
# 3b
R("q = shotW(sc, a, b); wallB(q, '#2a3a5a'","q = shotW(sc, a, b, [1.35, 300, 520, 1.35, 1130, 125, a, b, 'none']); wallB(q, '#2a3a5a'"); R('M-200 1050 V900 ','M-200 2200 V900 '); R("L1800 120 V1050Z","L1800 120 V2200Z"); R("1.02, 1.1, 800, 450, 'none')","1, 1.001, 800, 450, 'none')")
# 3c-f
R("e = shotW(sc, b, c), k = cl(e)","e = shotW(sc, b, c, [1.28, 800, 440]), k = cl(e)"); R("1, 1.2, 800, 420); vig(e)","1, 1.1, 800, 420); vig(e)")
R("g = shotW(sc, c, g0); bgV(g, '#24345a'","g = shotW(sc, c, g0, [1.5, 815, 410]); bgV(g, '#24345a'")
R("z = shotW(sc, g0, t1)","z = shotW(sc, g0, t1, [1.2, 830, 530])"); R("M200 -150 v700 M360 -150 v760 M1240 -150 v760","M430 -1200 v1750 M560 -1200 v1800 M1180 -1200 v1780"); R("M640 -150 L560 1050 H700 L700 -150Z","M690 -1200 L520 2200 H760 L760 -1200Z")
for a,b in (('cx="1130" cy="330"','cx="985" cy="300"'),('cx="1230" cy="330"','cx="1072" cy="300"'),("M1114 330","M969 300"),("M1214 330","M1056 300")): R(a,b)
R("1, 1.25, 860, 400); vig(z)","1, 1.14, 830, 400); vig(z)")
i=s.index("const j = shotW(sc, t1, X)"); j=s.index("\n",i)
s=s[:i]+"const j = shotW(sc, t1, X, [1.16, 800, 500]); bgV(j, '#1c1838', '#060410'); glow(j, 900, 320, 700, '#ffd23a', .22); const v3 = vel(j, 950, 270 + 398 * 4.3, 4.3, -1, { r0: 10, r1: 16 }); vsay(v3, '3c'); const s3 = ppl('sarF', j, 640, 760 + 207 * 4.6, 4.6); frown(s3, t1); tremble(s3.bob, t1, X - t1, 3); shake(j, t1, 14, .35); zoomN(j, t1, X - t1, 1.02, 1.12, 800, 450); vig(j);"+s[j:]
# 4a
R("w = shotW(sc, S, b), mv = cl2(w)","w = shotW(sc, S, b, [1.22, 830, 440]), mv = cl2(w)"); R("ppl('dan2F', w, 1400, 850, 2.6, -1)","ppl('dan2F', w, 1400, 880, 2.6, -1)"); R("{ x: 1750 }, { x: 1210,","{ x: 1600 }, { x: 1060,"); R("1, 1.22, 850, 430); vig(w)","1, 1.1, 850, 430); vig(w)")
# bath
R('<rect x="420" y="50" width="860" height="600" rx="26"','<rect x="450" y="-60" width="700" height="690" rx="26"'); R('<rect x="452" y="82" width="796" height="536" rx="14"','<rect x="482" y="-28" width="636" height="626" rx="14"'); R('<rect x="457" y="87" width="786" height="526" rx="12"','<rect x="487" y="-23" width="626" height="616" rx="12"')
R('M${440 + i * 100} 0 V700','M${440 + i * 100} -100 V700'); R("i * 100} H1800\" stroke=\"#000\" stroke-width=\"4\"/>`).join('')}</g><rect x=\"450\"","i * 100} H1800\" stroke=\"#000\" stroke-width=\"4\"/>`).join('')}</g><rect x=\"450\"") if False else None
R("Array.from({ length: 10 }, (_, i) => `<path d=\"M-200 ${i * 100} H1800\"","Array.from({ length: 20 }, (_, i) => `<path d=\"M-200 ${i * 100 - 600} H1800\"")
R("M470 330 L700 90 M520 420 L840 90","M510 260 L740 -10 M560 350 L880 -10"); R("M420 740 V1000 H1280 V740Z","M420 740 V2200 H1280 V740Z")
R("q = shotW(sc, b, c), B = bath(q)","q = shotW(sc, b, c, [1.25, 800, 440]), B = bath(q)"); R("ppl('sarG', B.m, 930, 880, 2.9), rd = ppl('dan2F', B.m, 660, 900, 2.9)","ppl('sarG', B.m, 955, 752, 2.6), rd = ppl('dan2F', B.m, 730, 790, 2.6)"); R("ppl('dan2F', q, 330, 1010, 3.7)","ppl('dan2F', q, 565, 1190, 3.3)"); R("{ x: 60 }, { x: 330, duration: 1.0","{ x: 380 }, { x: 565, duration: 1.0"); R("1, 1.16, 800, 330); vig(q)","1, 1.08, 800, 380); vig(q)")
R("n = shotW(sc, c, e), N","n = shotW(sc, c, e, [1.25, 800, 440]), N"); R("N.m, 1065, 1090, 3.9)","N.m, 945, 905, 3.4)",0); R("ppl('dan2F', n, 330, 1080, 4.3)","ppl('dan2F', n, 545, 1230, 3.5)"); R("{ rotation: -88","{ rotation: -88") if False else None
R("armTo(d2, 0, -88, c + .2, .7)","armTo(d2, 0, -104, c + .2, .7)"); R("to(d2.pos, { x: 270,","to(d2.pos, { x: 520,"); R("1, 1.22, 780, 330, 'power1.in')","1, 1.12, 860, 330, 'power1.in')")
R("k = shotW(sc, e, h), K","k = shotW(sc, e, h, [1.25, 800, 440]), K"); R("vel(K.m, 1020, 1000, 1.65","vel(K.m, 965, 905, 1.9"); R("ppl('sarG', K.m, 760, 890, 2.9)","ppl('sarG', K.m, 765, 830, 2.6)"); R("ppl('dan2F', k, 290, 1040, 3.7)","ppl('dan2F', k, 560, 1210, 3.3)"); R("1, 1.22, 900, 300); vig(k)","1, 1.12, 880, 300); vig(k)")
# 5a
R("w = shotW(sc, S, a); bgV(w, '#4a7478'","w = shotW(sc, S, a, [1.25, 800, 400]); bgV(w, '#4a7478'"); R('<rect x="300" y="40" width="1000" height="760" rx="30"','<rect x="460" y="-80" width="680" height="960" rx="30"'); R('<rect x="340" y="80" width="920" height="680" rx="16"','<rect x="500" y="-40" width="600" height="880" rx="16"'); R('<rect x="345" y="85" width="910" height="670" rx="14"','<rect x="505" y="-35" width="590" height="870" rx="14"'); R("{ y: 40 }, { y: 860,","{ y: -60 }, { y: 900,")
R("q = shotW(sc, a, b); wallB(q, '#3a3050'","q = shotW(sc, a, b, [1.25, 800, 440]); wallB(q, '#3a3050'"); R("[[330, 280, 150, 200, 160], [800, 400, 230, 120, 250], [1290, 300, 160, 290, 90], [420, 660, 105, 60, 300], [1200, 680, 120, 250, 30]]","[[615, 60, 125, 200, 160], [800, 440, 225, 120, 250], [985, 30, 140, 290, 90], [600, 830, 120, 60, 300], [990, 860, 140, 250, 30]]"); R("1, 1.18, 800, 400); vig(q)","1, 1.08, 800, 440); vig(q)")
R("e = shotW(sc, b, c); wallB(e, '#5a4668'","e = shotW(sc, b, c, [1.3, 470, 470, 1.3, 640, 470, b, b + 1.9]); wallB(e, '#5a4668'"); R('width="2000" height="360" fill="#3a2838"','width="2000" height="1600" fill="#3a2838"'); R("1, 1.45, 660, 520, 'power1.in')","1, 1.15, 660, 520, 'power1.in')")
R("g = shotW(sc, c, p0); BG(g)","g = shotW(sc, c, p0, [1.24, 800, 450]); BG(g)"); R("1, 1.18, 800, 480); vig(g);\n    const p3","1, 1.08, 800, 450); vig(g);\n    const p3")
i=s.index("BG(z); spread(z); const nx"); j=s.index("tl.to(pg, { opacity: 0",i)
s=s[:i]+"""BG(z); pageV(z); topV(z, l); botV(z, r); const pg = html(z, '<g><path d="M514 -84 Q800 -64 1088 -84 V984 Q800 1000 514 984Z" fill="#f4ecd4" stroke="#000" stroke-width="7"/></g>').firstChild; tl.fromTo(pg, { scaleX: 1, svgOrigin: '514 450', smoothOrigin: false }, { scaleX: 0, duration: .5, ease: 'power1.in', svgOrigin: '514 450', smoothOrigin: false, immediateRender: false }, t0); """+s[j:]
R("tl.to(pg, { opacity: 0, duration: .12 }, t0 + .5); zoomN(z, t0, dt, 1, 1.14 + i * .08, i === 1 ? 520 : (i === 2 ? 900 : 800), 420)","tl.set(pg, { opacity: 0 }, t0 + .5); zoomN(z, t0, dt, 1, 1.06, 800, 450)")
R("BG(y); spread(y); html(y, VMINI(490, 690, 1.18));","BG(y); pageV(y); topV(y, VMINI(490, 780, 1.24)); const mg = botV(y, '').firstChild;")
R("html(y, `<defs><clipPath id=\"${cid}\">","html(mg, `<defs><clipPath id=\"${cid}\">"); R("html(y, `<g clip-path=\"url(#${cid})\">","html(mg, `<g clip-path=\"url(#${cid})\">"); R("1, 1.2, 1130, 440); vig(y)","1, 1.08, 800, 560); vig(y)")
R("for (let cx = 0; cx < 6; cx++) for (let cy = 0; cy < 3; cy++)","for (let cx = 1; cx < 5; cx++) for (let cy = -1; cy < 5; cy++)"); R("((cx * 5 + cy * 7) % 11)","((cx * 5 + cy * 7 + 22) % 11)"); R("1, 1.14, 800, 430); vig(u)","1, 1.08, 800, 430); vig(u)")
R("lines(120, 90, 1360, 26, '#22306c', 32)","lines(440, -240, 720, 46, '#22306c', 32)"); R("1, 1.22, 800, 430); vig(v)","1, 1.12, 800, 430); vig(v)")
# 6
R("const FRAMED = (p, t0, t1, o = {}) => {","const FRAMED = (p0, t0, t1, o = {}) => { const p = html(p0, '<g transform=\"translate(28,-118)\"></g>').firstChild;")
R("armchairB(w, 1090, 826); const v = vel(w, 1090, 985, 1.62","armchairB(w, 945, 826); const v = vel(w, 945, 985, 1.62"); R("armchairF(w, 1090, 826)","armchairF(w, 945, 826)")
s=s.replace("noSofa: true, noPhoto: true, void: true","noSofa: true, noPhoto: true, void: true, ckp: [1010, 0]")
s=s.replace("[[850, 850, 1.25, 1], [1330, 852, 1.25, 0], [1470, 866, 1.1, 2]]","[[765, 960, 1.15, 1], [900, 985, 1.15, 0], [1055, 965, 1.05, 2]]")
R("w = shotW(sc, S, a), r = living(w, S, a - S, { noSofa","w = shotW(sc, S, a, [1.24, 785, 430]), r = living(w, S, a - S, { noSofa"); R("ppl('dan2F', w, 300, 840, 2.35)","ppl('dan2F', w, 540, 935, 2.3)"); R("slide(d, 40, 330,","slide(d, 360, 545,"); R("1, 1.2, 860, 470); vig(w)","1, 1.06, 785, 470); vig(w)")
R("translate(800,905)\"><path d=\"M-380","translate(800,940) scale(.78)\"><path d=\"M-380")
R("q = shotW(sc, m, n), r2","q = shotW(sc, m, n, [1.24, 785, 430]), r2"); R("ppl('dan2', q, 330, 840, 2.35)","ppl('dan2', q, 545, 935, 2.3)"); R("glow(q, 400, 440, 360","glow(q, 600, 620, 360"); R("1.2, 1.05, 860, 470)","1.08, 1.0, 785, 470)")
# 7
R("w = shotW(sc, S, a); BG(w); glow(w, 800, 450, 700, '#ffd23a', .4); const lf = html(w,","w0 = shotW(sc, S, a, [1.25, 800, 450]); BG(w0); glow(w0, 800, 450, 700, '#ffd23a', .4); const w = html(w0, '<g transform=\"translate(800,450) scale(.5,1.15) translate(-800,-450)\"></g>').firstChild; const lf = html(w,")
R("shake(w, S + .48, 26, .4); flashH(w, S + .48, .7, '#fff0c0'); zoomN(w, S, 1, 1, 1.08, 800, 450); vig(w)","shake(w0, S + .48, 26, .4); flashH(w0, S + .48, .7, '#fff0c0'); zoomN(w0, S, 1, 1, 1.08, 800, 450); vig(w0)")
R("q = shotW(sc, a, b); bgV(q, '#f0e6cc'","q = shotW(sc, a, b, [1.24, 785, 430]); bgV(q, '#f0e6cc'"); R("lines(120, 120, 1360, 24, '#22306c', 32)","lines(420, -230, 730, 46, '#22306c', 32)"); R("VMINI(860, 800, 1.25, 1) + BLOTI(560, 790, 1.2, 1) + BLOTI(1130, 790, 1.2, 0) + BLOTI(1290, 796, 1.1, 2)","VMINI(785, 860, 1.7, 1) + BLOTI(520, 870, 1.5, 1) + BLOTI(985, 900, 1.4, 0) + BLOTI(1090, 870, 1.2, 2)")
R("const N = 8, sw = W / N;","const N = 8, X0 = 400, sw = 770 / N;")
R('<rect x="${i * sw - 1}" y="-20" width="${sw + 2}" height="940"/>','<rect x="${X0 + i * sw - 1}" y="-1000" width="${sw + 2}" height="3000"/>'); R('x="${i * sw - 1}" y="-20" width="${sw + 2}" height="940" fill="#000"','x="${X0 + i * sw - 1}" y="-1000" width="${sw + 2}" height="3000" fill="#000"'); R('M${i * sw} -20 V920','M${X0 + i * sw} -1000 V2000'); R("const ox = i % 2 ? (i + 1) * sw : i * sw","const ox = X0 + (i % 2 ? (i + 1) * sw : i * sw)"); R("1, 1.08, 860, 450); vig(q)","1, 1.05, 785, 450); vig(q)")
R("e = shotW(sc, b, c), r2 = living(e, b, c - b, {})","e = shotW(sc, b, c, [1.36, 790, 430]), r2 = living(e, b, c - b, {})"); R("1, 1.2, 790, 540)","1, 1.1, 790, 500)")
R("g = shotW(sc, c, f), r3","g = shotW(sc, c, f, [1.32, 700, 440, 1.32, 460, 440, c + .9, c + 2.2]), r3"); R("ppl('dan2', g, 640, 820, 2.35, -1), s3 = ppl('sar', g, 840, 815, 2.15, -1)","ppl('dan2', g, 520, 850, 2.35, -1), s3 = ppl('sar', g, 700, 845, 2.15, -1)"); R("1, 1.1, 560, 470); vig(g, .5)","1, 1.05, 480, 470); vig(g, .5)")
R("t = shotW(sc, h, k); day(t)","t = shotW(sc, h, k, [1.25, 800, 520]); day(t)"); R('y="620" width="2000" height="500"','y="620" width="2000" height="1600"'); R("table(t, 800, 640, 3.1)","table(t, 800, 700, 1.75)"); R("M640 556 L920 556 L960 590 H600Z","M735 640 H865 L885 664 H715Z"); R("M1050 -150 H1500 L900 1050 H200Z","M1000 -1200 H1300 L900 2200 H100Z"); R("1, 1.2, 800, 540)","1, 1.14, 800, 620)")
# 8
R("w = shotW(sc, S, a), r = living(w, S, a - S, { day","w = shotW(sc, S, a, [1.32, 465, 440]), r = living(w, S, a - S, { day"); R("1, 1.12, 640, 400)","1, 1.06, 465, 440)")
R("q = shotW(sc, a, b); bgV(q, '#a8c0a8'","q = shotW(sc, a, b, [1.02, 800, 440]); bgV(q, '#a8c0a8'"); R("1.02, 2.0, 890, 330","1.0, 1.85, 900, 350")
R("e = shotW(sc, b, c), r2 = living(e, b, c - b, { lampOff","e = shotW(sc, b, c, [1.3, 830, 450]), r2 = living(e, b, c - b, { lampOff")
R("g = shotW(sc, c, j); bgV(g, '#141a38'","g = shotW(sc, c, j, [1.2, 800, 380]); bgV(g, '#141a38'"); R(".98, 1.35, 800, 260)","1, 1.16, 800, 260)")
R("z = shotW(sc, j, k); bgV(z","z = shotW(sc, j, k, [1.28, 800, 430]); bgV(z")
R("o = shotW(sc, k, X)","o = shotW(sc, k, X, [1.3, 800, 470])")
open('s.js','w').write(s)
b=open(P+'build.py').read()
b=b.replace("r('nv/gx.js')+r('nv/s.js')","r('nvv/gx.js')+r('nvv/s.js')").replace(""".replace('viewBox="0 0 900 1600"','viewBox="0 0 1600 900"').replace('width="900" height="1600"','width="1600" height="900"')""","").replace('never-let-him-in.html','never-let-him-in-vertical.html')
open('build.py','w').write(b)
for f in ('render4.js','h3.js','shots.sh','e.js'):
    t=open(P+f).read().replace('never-let-him-in.html','never-let-him-in-vertical.html').replace('width: 1920, height: 1080','width: 1080, height: 1920').replace('width:800,height:450','width:450,height:800').replace('scratchpad/nv/','scratchpad/nvv/').replace('-tile 5x -geometry 480x270+3+3','-tile 11x -geometry 225x400+3+3')
    open(f,'w').write(t)
