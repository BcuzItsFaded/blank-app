import re
S='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/hk2/'
h=open('/home/user/blank-app/curse-of-neverland-part-2.html').read()
i=h.index('  const NSC = 8, XO'); pre,a=h[:i],h[i:]
def P(x,y,last=False):
    global pre
    assert x in pre,x[:80]
    if last: k=pre.rindex(x); pre=pre[:k]+y+pre[k+len(x):]
    else: pre=pre.replace(x,y)
def Q(x,y):
    global a
    if x not in a: print('skip',x[:50]); return
    a=a.replace(x,y)
P('viewBox="0 0 1600 900"','viewBox="0 0 900 1600"'); P('<rect width="1600" height="900" fill="#000"/>','<rect width="900" height="1600" fill="#000"/>')
P('<rect x="-200" y="-150" width="2000" height="1200" fill="${col}" opacity="${op}"/>','<rect x="-400" y="-1500" width="2400" height="4100" fill="${col}" opacity="${op}"/>')
P('<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-200" y="-150" width="2000" height="1200"','<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="1150"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-400" y="-1500" width="2400" height="4100"',True)
k=pre.rindex("  const vig = (p, a = .85) =>"); e=pre.index('\n',k); pre=pre[:k]+"  const vig = () => {};"+pre[e:]
P("M${i * 230 - 200} 0 L${i * 230 - 60} 900","M${i * 230 - 433} -1500 L${i * 230 + 204} 2600")
P("const shotW = (sc, a, b, ...r) => { window.__W = [a, b]; return shotC(sc, a, b, ...r); };","""const shotW = (sc, a, b, ...r) => { window.__W = [a, b]; const w = shotC(sc, a, b, ...r), n = window.__N = (window.__N ?? -1) + 1, K = CAM(n, a, b), g = w.parentNode, o = { x: K[0][0], y: K[0][1], w: K[0][2] }; (window.__S ||= []).push([n, a, b]);
    const put = () => { const k = 900 / o.w; g.setAttribute('transform', `translate(${450 - o.x * k},${800 - o.y * k}) scale(${k})`); }; put();
    let p = K[0]; K.slice(1).forEach(([t, d, x, y, z]) => { tl.fromTo(o, { x: p[0], y: p[1], w: p[2] }, { x, y, w: z, duration: d, ease: 'power2.inOut', immediateRender: false, onUpdate: put }, t); p = [x, y, z]; }); return w; };
  const CAM = (n, a, b) => { const F = [800, 530, 640]; return ({
 0: [[800, 430, 900]], 1: [[800, 470, 900], [a + 1.2, .9, 960, 480, 1060]], 2: [F], 3: [[860, 480, 1290], [a + .5, 1.6, 650, 520, 800]], 4: [[900, 500, 1080]],
 5: [[560, 500, 960], [a, 2.0, 850, 500, 960]], 6: [[800, 420, 1380], [a + .1, 1.7, 800, 490, 840]], 7: [[890, 490, 1100]], 8: [[800, 500, 760]], 9: [F], 10: [[800, 420, 1180]],
 11: [[810, 440, 1120]], 12: [[825, 480, 1000]], 13: [F], 14: [[800, 450, 820]], 15: [F], 16: [[480, 480, 740], [a + 1.0, .8, 1105, 490, 780]], 17: [[835, 470, 1160]], 18: [[800, 480, 980]], 19: [[800, 440, 1100]], 20: [[800, 380, 860]],
 21: [[830, 480, 1200]], 22: [[800, 450, 900]], 23: [[850, 490, 1210]], 24: [[810, 490, 1020]], 25: [F], 26: [F], 27: [[770, 470, 1250]], 28: [[800, 520, 960]], 29: [F], 30: [F], 31: [[800, 470, 1200]],
 32: [[800, 480, 1260]], 33: [[800, 450, 760]], 34: [[800, 450, 1010]], 35: [[800, 450, 920]], 36: [[835, 490, 1080]], 37: [[720, 480, 1100]], 38: [[830, 480, 880]], 39: [[870, 500, 1400]], 40: [F], 41: [F], 42: [[800, 430, 900]], 43: [[800, 450, 960]] })[n]; };""")
# taller art
a=re.sub(r'V1100 H-200Z','V2600 H-200Z',a); Q('V1150 H-700Z','V2600 H-700Z')
Q("y = rnd(30, y1), r = rnd(2, 5)","y = rnd(-560, y1), r = rnd(2, 5)"); Q("Array.from({ length: n }, () => { const x = rnd(-60","Array.from({ length: Math.round(n * 1.9) }, () => { const x = rnd(-60")
Q("M${x - k} 760 Q${x - k * .4} 400 ${x - k * .8} -60 H${x + k * .7}","M${x - k} 760 Q${x - k * .4} 400 ${x - k * .8} -60 V-1500 H${x + k * .7} V-60")
Q("-30 -620 H40 Q30","-30 -620 V-2300 H40 V-620 Q30")
Q("c2 = '#101834') => `<g transform=\"translate(${x},${y}) scale(${s})\">","c2 = '#101834') => `<g transform=\"translate(${x},${y}) scale(${s})\"><path d=\"M-460 10 V1600 H460 V10Z\" fill=\"${c2}\"/>")
Q("L${800 + (i - 8) * 230} 1050","L${800 + (i - 8) * 622} 2600"); Q("L${800 + (i - 6) * 290} 1050","L${800 + (i - 6) * 866} 2600")
Q('M${x} -150 V${yb}','M${x} -1500 V${yb}'); Q('M${x + 11 * s} -150','M${x + 11 * s} -1500'); a=a.replace(', 1100);',', 2600);')
Q("M-200 ${i * 92 - 20} H1800 M${(i * 370) % 900 + 60} ${i * 92 - 20} v92 M${(i * 370) % 900 + 860} ${i * 92 - 20} v92","M-200 ${i * 92 - 1124} H1800 M${(i * 370) % 900 + 60} ${i * 92 - 1124} v92 M${(i * 370) % 900 + 860} ${i * 92 - 1124} v92"); Q("Array.from({ length: 9 }, (_, i) => `<path d=\"M-200 ${i * 92 - 1124}","Array.from({ length: 41 }, (_, i) => `<path d=\"M-200 ${i * 92 - 1124}")
Q("const CAB = (w, t0, t1) => { PLANK(w);","const CAB = (w, t0, t1) => { PLANK(w); html(w, '<path d=\"M-200 835 H1800 V2600 H-200Z\" fill=\"#4a3022\" stroke=\"#000\" stroke-width=\"10\"/>' + Array.from({ length: 13 }, (_, i) => `<path d=\"M${800 + (i - 6) * 170} 835 L${800 + (i - 6) * 700} 2600\" stroke=\"#000\" stroke-width=\"5\" opacity=\".45\"/>`).join(''));")
Q("M770 -60 V70","M770 -1500 V70")
Q("M-200 -150 H1800 V120 ${Array.from({ length: 14 }","M-200 -1500 H1800 V120 ${Array.from({ length: 14 }"); Q("M-200 -150 H60 Q160 200 70 420 Q130 640 40 1050 H-200Z M1800 -150 H1540 Q1440 220 1530 440 Q1470 660 1560 1050 H1800Z","M-200 -1500 H60 V-150 Q160 200 70 420 Q130 640 40 1050 V2600 H-200Z M1800 -1500 H1540 V-150 Q1440 220 1530 440 Q1470 660 1560 1050 V2600 H1800Z")
Q("M-200 -150 H1800 V96","M-200 -1500 H1800 V96"); Q("M-200 1050 H1800 V812","M-200 2600 H1800 V812"); a=a.replace("V1050 M","V2600 M").replace("V1050\" stroke","V2600\" stroke").replace(" -150 V1050"," -1500 V2600").replace(" -150 V2600"," -1500 V2600").replace(" -150 V700"," -1500 V700")
Q("M1118 -100","M1118 -1500"); a=a.replace("M700 -150 H1300 L900 1050 H200Z","M1262 -1500 H1862 L254 2600 H-446Z").replace("M700 -150 H1200 L700 1050 H100Z","M1375 -1500 H1762 L54 2600 H-675Z")
Q("M-200 -150 H560 Q420","M-200 -1500 H560 V-150 Q420"); Q("M1800 -150 H1040 Q1180","M1800 -1500 H1040 V-150 Q1180")
print(re.findall(r'-150 [HV][^`\']{0,40}|[VHL ]1050[^`\']{0,30}',a)[:20])
a=a.replace("(() => {","(() => {") 
Q('<rect x="-200" y="-150" width="2000" height="1300" fill="#6aa0c8"/>','<rect x="-400" y="-1500" width="2400" height="4100" fill="#6aa0c8"/>')
Q("const sea = (w, t0, t1, y, cols, gap = 52, h = 24) => cols.map((c, i) => { const q = 190 + i * 40, yy = y + i * gap;","const sea = (w, t0, t1, y, cols, gap = 52, h = 24) => (cols.length > 1 ? cols.concat(/38204a|4a2a5a/.test(cols[0]) ? ['#1a0d28', '#170b24', '#150a20', '#12081c', '#0f0718', '#0c0514'] : ['#122348', '#101f42', '#0e1b3c', '#0c1836', '#0a1430', '#08102a']) : cols).map((c, i) => { const x = Math.max(0, i - cols.length + 1), q = 190 + i * 40, yy = y + i * gap + x * (x + 1) * 9;")
# ---- part 2 art, taller
a=a.replace('V1050','V2600').replace('M560 1050 V330','M560 2600 V330').replace(' -150 V720',' -1500 V720').replace('V600 H-900Z','V2600 H-900Z')
Q('M20 90 H360 V720 H20Z','M20 -1500 H360 V720 H20Z'); Q('M1240 90 H1580 V720 H1240Z','M1240 -1500 H1580 V720 H1240Z')
Q('${[0, 1, 2, 3, 4].map(r => BOOKR(40, 200 + r * 120, 300, 9, r + 3) + BOOKR(1260, 200 + r * 120, 300, 9, r + 13)).join','${Array.from({ length: 15 }, (_, i) => i - 10).map(r => BOOKR(40, 200 + r * 120, 300, 9, r < 0 ? 40 - r : r + 3) + BOOKR(1260, 200 + r * 120, 300, 9, r < 0 ? 60 - r : r + 13)).join')
Q('Array.from({ length: 6 }, (_, r) => Array.from({ length: 16 }','Array.from({ length: 34 }, (_, r) => Array.from({ length: 16 }')
Q('M200 -150 H1400 V760 H200Z','M200 -1500 H1400 V760 H200Z'); Q('Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }','Array.from({ length: 50 }, (_, q) => q - 41).map(r => Array.from({ length: 9 }'); Q('(r % 2) * 66} ${-20 + r * 34}','Math.abs(r % 2) * 66} ${-20 + r * 34}')
Q('Array.from({ length: 7 }, (_, i) => `<path d="M-200 ${i * 150 - 60} H1800"','Array.from({ length: 30 }, (_, i) => `<path d="M-200 ${i * 150 - 1560} H1800"')
Q("[[300, 430, -7, '1904', 0], [640, 480, 4, '1931', 1], [970, 420, -4, '1968', 2], [1300, 470, 6, '2004', 3]]","[[628, 210, -6, '1904', 0], [974, 250, 5, '1931', 1], [630, 670, 4, '1968', 2], [972, 710, -5, '2004', 3]]")
Q('M-200 -150 H1800 L1250 420 H350Z','M-1503 -1500 H3103 L1250 420 H350Z'); Q('M${-200 + i * 333} -150 L${350 + i * 150} 420','M${-1503 + i * 767} -1500 L${350 + i * 150} 420'); Q('M350 420 H1250 V1100 H350Z" fill="#3a2c30" stroke="#000" stroke-width="9"/>','M350 420 H1250 V1100 H350Z" fill="#3a2c30" stroke="#000" stroke-width="9"/><path d="M350 940 H1250 L2500 2600 H-900Z" fill="#5a3a2a" stroke="#000" stroke-width="9"/>')
Q('[[330, 270, -10, 1.5], [820, 210, 4, 1.35], [1290, 290, 9, 1.5], [250, 660, 7, 1.6], [800, 640, -4, 1.9], [1330, 670, -9, 1.6]]','[[620, -130, -9, 1.2], [985, 30, 8, 1.2], [610, 270, 6, 1.25], [990, 440, -6, 1.25], [615, 690, -5, 1.3], [985, 870, 7, 1.3]]')
Q('M-300 -300 H1900 V1200 H-300Z M800 -20 C1260 -20 1440 180 1440 450 C1440 720 1260 920 800 920 C340 920 160 720 160 450 C160 180 340 -20 800 -20Z','M-400 -1500 H2000 V2600 H-400Z M800 -260 C1110 -260 1215 80 1215 450 C1215 820 1110 1160 800 1160 C490 1160 385 820 385 450 C385 80 490 -260 800 -260Z')
Q('M420 120 L560 40 M330 230 L640 60','M500 40 L640 -120 M480 180 L720 -100')
Q("ISLE(0, 0, 1, '#7aa86a', '#4a7a4a')","ISLE(0, 0, 1, '#7aa86a', '#4a7a4a').replace(/<path d=\"M-460 10[^>]*>/, '')")
Q('M800 -60 V60','M800 -1500 V60'); Q('${x - k * .8} -160 H${x + k * .7} Q','${x - k * .8} -160 V-1500 H${x + k * .7} V-160 Q')
Q('L${800 + (i - 6) * 300} 1050','L${800 + (i - 6) * 829} 2600')
Q('<path d="M250 706 H1350 L1290 780 H310Z" fill="#8a8a92" stroke="#000" stroke-width="9" stroke-linejoin="round"/>','<path d="M230 770 H1370 V2600 H230Z" fill="#2c3450" stroke="#000" stroke-width="9"/>${Array.from({ length: 16 }, (_, r) => `<path d="M230 ${880 + r * 110} H1370 ${[0, 1, 2, 3].map(k => `M${370 + k * 280 + (r % 2) * 140} ${770 + r * 110} v110`).join(" ")}" stroke="#000" stroke-width="6" opacity=".5" fill="none"/>`).join("")}<path d="M210 706 H1390 L1370 780 H230Z" fill="#8a8a92" stroke="#000" stroke-width="9" stroke-linejoin="round"/>')
# frame vignette
m=re.search(r'<rect[^>]*url\(#vignette\)[^>]*>',h); print(m and m.group(0))
V='<rect width="900" height="1600" fill="url(#vignette)" pointer-events="none"/>'
out=pre+a
out=re.sub(r'<rect[^>]*url\(#vignette\)[^>]*>',V,out) if m else out
open('/home/user/blank-app/curse-of-neverland-part-2-vertical.html','w').write(out)
