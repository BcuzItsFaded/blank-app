import re
S='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/hk/'
h=open('/home/user/blank-app/captain-hooks-warning.html').read()
i=h.index('  const NSC = 8, XO'); pre,a=h[:i],h[i:]
def P(x,y,last=False):
    global pre
    assert x in pre,x[:80]
    if last: k=pre.rindex(x); pre=pre[:k]+y+pre[k+len(x):]
    else: pre=pre.replace(x,y)
def Q(x,y):
    global a
    assert x in a,x[:80]; a=a.replace(x,y)
P('viewBox="0 0 1600 900"','viewBox="0 0 900 1600"'); P('<rect width="1600" height="900" fill="#000"/>','<rect width="900" height="1600" fill="#000"/>')
P('<rect x="-200" y="-150" width="2000" height="1200" fill="${col}" opacity="${op}"/>','<rect x="-400" y="-1500" width="2400" height="4100" fill="${col}" opacity="${op}"/>')
P('<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-200" y="-150" width="2000" height="1200"','<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="1150"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-400" y="-1500" width="2400" height="4100"',True)
k=pre.rindex("  const vig = (p, a = .85) =>"); e=pre.index('\n',k); pre=pre[:k]+"  const vig = () => {};"+pre[e:]
P("M${i * 230 - 200} 0 L${i * 230 - 60} 900","M${i * 230 - 433} -1500 L${i * 230 + 204} 2600")
P("const shotW = (sc, a, b, ...r) => { window.__W = [a, b]; return shotC(sc, a, b, ...r); };","""const shotW = (sc, a, b, ...r) => { window.__W = [a, b]; const w = shotC(sc, a, b, ...r), n = window.__N = (window.__N ?? -1) + 1, K = CAM(n, a, b), g = w.parentNode, o = { x: K[0][0], y: K[0][1], w: K[0][2] }; (window.__S ||= []).push([n, a, b]);
    const put = () => { const k = 900 / o.w; g.setAttribute('transform', `translate(${450 - o.x * k},${800 - o.y * k}) scale(${k})`); }; put();
    let p = K[0]; K.slice(1).forEach(([t, d, x, y, z]) => { tl.fromTo(o, { x: p[0], y: p[1], w: p[2] }, { x, y, w: z, duration: d, ease: 'power2.inOut', immediateRender: false, onUpdate: put }, t); p = [x, y, z]; }); return w; };
  const CAM = (n, a, b) => { const F = [800, 530, 640], t4 = L('4b'); return ({
    0: [[790, 470, 1060]], 1: [[500, 500, 780], [a + .6, 2.0, 1075, 470, 830]], 2: [F], 3: [[640, 470, 720], [a + 1.2, 1.4, 930, 480, 1080]],
    4: [[945, 510, 1090]], 5: [[800, 530, 760]], 6: [[470, 460, 760], [a + .25, .5, 1130, 460, 760]],
    7: [[800, 540, 1290]], 8: [F], 9: [[805, 560, 1170]], 10: [F], 11: [F], 12: [F],
    13: [[600, 500, 1000], [a, 1.8, 890, 480, 1200]], 14: [[735, 500, 1290]], 15: [[420, 450, 760], [t4 + 2.7, .5, 800, 420, 760], [t4 + 3.85, .5, 1270, 440, 760], [t4 + 4.6, .4, 805, 440, 1660]], 16: [[850, 480, 1130]], 17: [[860, 520, 1130]], 18: [F],
    19: [[880, 500, 1100]], 20: [[770, 500, 1230]], 21: [[800, 450, 620]], 22: [[800, 470, 900]], 23: [[800, 560, 760]],
    24: [[825, 500, 1160]], 25: [[800, 440, 800]], 26: [[800, 520, 1280]], 27: [F], 28: [F], 29: [[830, 420, 980]], 30: [F],
    31: [[800, 450, 800]], 32: [[790, 460, 1450]], 33: [[850, 560, 1100]], 34: [[800, 500, 1120]], 35: [[800, 470, 760]], 36: [[770, 460, 1080]],
    37: [[800, 500, 860]], 38: [[620, 480, 1130]], 39: [[720, 500, 1290]], 40: [F], 41: [[790, 430, 880]], 42: [[800, 430, 880]], 43: [[800, 470, 780]], 44: [[800, 450, 720]] })[n]; };""")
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
Q("const sea = (w, t0, t1, y, cols, gap = 52, h = 24) => cols.map((c, i) => { const q = 190 + i * 40, yy = y + i * gap;","const sea = (w, t0, t1, y, cols, gap = 52, h = 24) => (cols.length > 1 ? cols.concat(['#122348', '#101f42', '#0e1b3c', '#0c1836', '#0a1430', '#08102a']) : cols).map((c, i) => { const x = Math.max(0, i - cols.length + 1), q = 190 + i * 40, yy = y + i * gap + x * (x + 1) * 9;")
# frame vignette
m=re.search(r'<rect[^>]*url\(#vignette\)[^>]*>',h); print(m and m.group(0))
V='<rect width="900" height="1600" fill="url(#vignette)" pointer-events="none"/>'
out=pre+a
out=re.sub(r'<rect[^>]*url\(#vignette\)[^>]*>',V,out) if m else out
open('/home/user/blank-app/captain-hooks-warning-vertical.html','w').write(out)
