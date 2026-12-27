// Characters: the carved figure (and its Miguel twin), and the people.
const soft = (T, per, off = 0) => Math.max(0, 1 - Math.abs(fr(T / per + off) * per - .12) / .12);        // a blink, 0..1
function limb(pts, w0, w1, col){ taper(pts, w0, w1, col); }

// ---------- the Chichiricú: a gnarled little root carving, about 420*s tall, feet at (px, base) ----------
// o.glow eyes alight 0..1, o.mouth 0..1, o.tilt head, o.turn -1..1, o.lid 0..1 (1 open), o.sit, o.wet, o.crumbs, o.arm [l, r] raise 0..1
const WOOD = { hi: '#d09a62', mid: '#9c6838', lo: '#5d3a1f', dark: '#2a180c' };
function woodGrain(cx, cy, rx, ry, n, seed){ for (let i = 0; i < n; i++){ const u = -.78 + 1.56 * (i + .5) / n, w = hs(seed + i) * 14 - 7; curve([[cx + u * rx * .7, cy - ry * .82], [cx + u * rx + w, cy - ry * .2], [cx + u * rx * .92 - w, cy + ry * .34], [cx + u * rx * .6, cy + ry * .8]], 'rgba(60,32,14,.34)', 3.5); } }
function chichiHead(T, o = {}){                                  // centred at 0,0, about 300 wide
  const glowA = o.glow || 0, m = o.mouth || 0, lid = (o.lid === undefined ? 1 : o.lid) * (1 - .9 * soft(T, 4.3, .3)), turn = (o.turn || 0) * 26;
  // twigs and leaves for hair, always stirring
  [[-92, -112, -2.25, 118], [-40, -142, -1.85, 140], [22, -146, -1.45, 128], [82, -122, -.95, 122], [-124, -66, -2.75, 76], [120, -72, -.45, 82]].forEach(([a, b, ang, len], i) => {
    const s = Math.sin(T * 1.7 + i * 1.9) * .07, ex = a + Math.cos(ang + s) * len, ey = b + Math.sin(ang + s) * len, mx = (a + ex) / 2 + (i % 2 ? 14 : -14), my = (b + ey) / 2;
    taper([[a, b], [mx, my], [ex, ey]], 22, 3, WOOD.lo); taper([[mx, my], [mx + (i % 2 ? 30 : -30), my - 26]], 9, 2, WOOD.lo);
    if (i % 2 === 0 || i === 3){ leaf(ex, ey, 46, ang + s * 3 + .5, '#5c7a3a'); leaf(mx, my, 34, ang - 1.1 + s * 4, '#48642e'); } });
  const head = [[0, -168], [88, -150], [146, -84], [152, 6], [126, 88], [70, 140], [0, 156], [-70, 140], [-126, 90], [-154, 8], [-144, -86], [-86, -150]];
  blob(head, WOOD.mid);
  clipTo(head, () => { glow(-70, -90, 210, '230,180,120', .75); glow(130, 110, 230, '40,20,8', .75); glow(0, 180, 160, '40,20,8', .5); woodGrain(0, 0, 150, 160, 9, 3);
    oval(-106, 74, 18, 24, 'rgba(50,28,12,.75)', .4); oval(-106, 74, 8, 11, 'rgba(25,12,4,.8)', .4); oval(96, -108, 13, 17, 'rgba(50,28,12,.7)', -.5); oval(96, -108, 6, 8, 'rgba(25,12,4,.8)', -.5); });
  if (o.wet){ clipTo(head, () => { fill(`rgba(20,40,70,${.34 * o.wet})`, -160, -180, 320, 350); }); for (let i = 0; i < 7; i++){ const p = fr(T * (.7 + hs(i) * .4) + hs(i + 4)); oval(-120 + i * 40, 60 + p * 180, 5, 9, `rgba(180,215,255,${(1 - p) * .85 * o.wet})`); } }
  x.save(); x.translate(turn, 0);
  // brow ridge and deep sockets
  taper([[-112, -58], [-62, -82], [-18, -48]], 16, 30, WOOD.lo); taper([[112, -58], [62, -82], [18, -48]], 16, 30, WOOD.lo);
  [-1, 1].forEach(d => { const ex = d * 60, ey = -22; oval(ex, ey, 40, 34, WOOD.dark, d * .14); oval(ex, ey + 3, 30, 25, '#0d0603', d * .14);
    if (glowA > 0 && lid > .06){ glow(ex, ey + 2, 92, '255,166,40', .62 * glowA * lid); oval(ex, ey + 2, 17, 15 * lid, `rgba(255,190,60,${glowA})`); oval(ex + Math.sin(T * .9) * 4, ey + 2, 5, 12 * lid, `rgba(40,12,0,${glowA})`); oval(ex - 6, ey - 3, 4, 3.4 * lid, `rgba(255,248,220,${glowA})`); }
    if (lid < 1){ x.save(); x.beginPath(); x.ellipse(ex, ey, 41, 35, d * .14, 0, TAU); x.clip(); fill(WOOD.mid, ex - 46, ey - 40, 92, 76 * (1 - lid)); line([[ex - 44, ey - 38 + 76 * (1 - lid)], [ex + 44, ey - 38 + 76 * (1 - lid)]], WOOD.dark, 8); x.restore(); } });
  taper([[0, -34], [6, 6], [-4, 26]], 14, 30, WOOD.hi); oval(-9, 28, 4, 3, WOOD.dark); oval(8, 29, 4, 3, WOOD.dark);
  // a crack for a mouth, splinters for teeth
  const open = 6 + m * 62, top = [[-92, 54], [-56, 66], [-28, 58], [0, 70], [30, 59], [58, 68], [94, 50]];
  const bot = [[94, 50], [62, 74 + open * .8], [30, 78 + open], [0, 84 + open], [-30, 76 + open], [-60, 74 + open * .8], [-92, 54]];
  poly(top.concat(bot.slice(1, -1)), '#170a04'); if (m > .2) glow(0, 72 + open * .5, 60, '150,40,20', .5 * m);
  [-58, -28, 2, 32, 60].forEach((a, i) => { poly([[a - 9, 62 + (i % 2) * 5], [a + 9, 62 + (i % 2) * 5], [a + 1, 62 + 14 + open * .24]], '#e8d2a4'); if (i > 0 && i < 4) poly([[a - 24, 74 + open * .92], [a - 8, 76 + open * .92], [a - 15, 74 + open * .7 - 6]], '#dcc290'); });
  line(top, WOOD.lo, 7); line(bot, WOOD.lo, 7);
  x.restore();
  if (o.crumbs){ for (let i = 0; i < 9; i++) oval(-60 + hs(i) * 120 + turn, 92 + open * .7 + hs(i + 3) * 34, 6, 5, '#e2b96e'); }
}
function chichi(px, base, s, T, o = {}){
  const sit = o.sit ? 1 : 0, breathe = Math.sin(T * 1.6) * 3 * (o.still ? 0 : 1), arm = o.arm || [0, 0];
  x.save(); x.translate(px, base); x.scale(s, s);
  if (!o.noShadow) oval(0, 2, 150, 20, 'rgba(0,0,0,.4)');
  // legs
  [-1, 1].forEach(d => { const step = o.walk ? Math.max(0, Math.sin(T * 9 + d * 1.57)) * 22 : 0;
    const pts = sit ? [[d * 34, -74], [d * 110, -58], [d * 118, -14]] : [[d * 36, -96], [d * 62, -52 - step * .5], [d * 56, -10 - step]];
    limb(pts, 52, 30, WOOD.lo); const [fx, fy] = pts[2]; [-1, 0, 1].forEach(t => taper([[fx, fy], [fx + t * 24 + d * 8, fy + 12]], 17, 6, WOOD.lo)); });
  x.translate(0, (sit ? 34 : 0) + breathe);
  const body = [[-58, -214], [58, -214], [82, -146], [66, -84], [0, -62], [-66, -84], [-82, -146]];
  blob(body, WOOD.mid); clipTo(body, () => { glow(-40, -180, 120, '230,180,120', .6); glow(70, -90, 130, '40,20,8', .8); woodGrain(0, -140, 80, 80, 5, 11); });
  curve([[-70, -108], [-20, -90], [24, -98], [72, -112]], '#c9a45c', 13); [-30, -8, 16, 40].forEach((a, i) => taper([[a, -96], [a + Math.sin(T * 2 + i) * 5 - 4, -56]], 9, 2, '#c9a45c'));
  [-1, 1].forEach((d, i) => { const up = arm[i], hx = d * (126 - up * 6), hy = lerp(-78, -262, up), ex = d * (122 + up * 22), ey = lerp(-140, -168, up);
    limb([[d * 62, -188], [ex, ey], [hx, hy]], 44, 24, WOOD.lo); [-.55, 0, .55].forEach(a => { const ang = lerp(Math.PI / 2, -Math.PI / 2, up) + a * d + Math.sin(T * 3 + a * 4 + i) * .08; taper([[hx, hy], [hx + Math.cos(ang) * 40, hy + Math.sin(ang) * 40]], 15, 4, WOOD.lo); }); });
  x.translate(0, -298); x.rotate((o.tilt || 0) + Math.sin(T * .8) * .025 * (o.still ? 0 : 1)); chichiHead(T, o);
  x.restore();
}
// the second carving: Miguel, in the same wood. About 440*s tall.
function twinHead(T, o = {}){
  const head = [[0, -156], [92, -138], [120, -60], [112, 40], [80, 112], [32, 146], [-32, 146], [-80, 112], [-112, 40], [-120, -60], [-92, -138]];
  blob([[-40, 90], [40, 90], [46, 190], [-46, 190]], WOOD.lo);
  [-1, 1].forEach(d => { oval(d * 118, -4, 17, 30, WOOD.mid, d * -.15); oval(d * 118, -2, 7, 15, WOOD.lo, d * -.15); });
  blob(head, WOOD.mid); clipTo(head, () => { glow(-60, -70, 190, '230,180,120', .7); glow(110, 100, 200, '40,20,8', .72); woodGrain(0, 0, 112, 150, 7, 21); });
  const hair = [[-124, -30], [-132, -110], [-92, -170], [-10, -188], [76, -178], [126, -128], [126, -36], [104, -96], [52, -112], [20, -96], [-30, -122], [-84, -104], [-108, -76]];
  blob(hair, WOOD.lo); [-90, -52, -14, 26, 66, 102].forEach((a, i) => curve([[a, -110 - (i % 2) * 6], [a + 16, -150], [a + 40, -170 + i * 4]], 'rgba(30,16,6,.7)', 6));
  const lx = (o.look || 0) * 9;
  [-1, 1].forEach(d => { const ex = d * 46, ey = -14; curve([[ex - 30, ey - 40 - d * 6], [ex, ey - 46], [ex + 30, ey - 40 + d * 6]], WOOD.dark, 9);
    oval(ex, ey, 27, 21, WOOD.dark); oval(ex, ey, 22, 16, '#d8b48a'); oval(ex + lx, ey, 9, 11, '#1a0c04'); oval(ex + lx - 3, ey - 4, 3, 3, '#fff6e0'); });
  curve([[-2, -12], [-12, 40], [4, 50], [14, 44]], WOOD.lo, 8);
  oval(0, 90, 24, 17 + (o.mouth || 0) * 8, WOOD.dark);                                     // mouth caught open
  for (let i = 0; i < 46; i++){ const a = hs(i) * Math.PI, r = .62 + hs(i + 9) * .36; oval(Math.cos(a) * 100 * r, 62 + Math.sin(a) * 74 * r, 2.6, 2.6, 'rgba(35,18,6,.55)'); }
  if (o.tear > 0){ const p = o.tear; oval(-50, 6 + p * 92, 6, 10, `rgba(190,220,255,${.9 * Math.min(1, p * 4)})`); line([[-50, 10], [-50, 6 + p * 92]], 'rgba(190,220,255,.35)', 5); }
}
function twin(px, base, s, T, o = {}){
  x.save(); x.translate(px, base); x.scale(s, s); oval(0, 2, 120, 18, 'rgba(0,0,0,.4)');
  [-1, 1].forEach(d => { limb([[d * 34, -150], [d * 38, -80], [d * 40, -12]], 56, 38, WOOD.lo); oval(d * 46, -8, 36, 16, WOOD.dark); });
  const body = [[-84, -300], [-30, -322], [30, -322], [84, -300], [76, -200], [66, -140], [-66, -140], [-76, -200]];
  blob(body, WOOD.mid); clipTo(body, () => { glow(-40, -280, 130, '230,180,120', .6); glow(80, -170, 150, '40,20,8', .8); woodGrain(0, -226, 80, 90, 5, 31); });
  poly([[-30, -322], [0, -276], [-46, -288]], WOOD.hi); poly([[30, -322], [0, -276], [46, -288]], WOOD.hi); line([[0, -276], [0, -146]], WOOD.lo, 5); [-240, -206, -172].forEach(v => oval(0, v, 7, 7, WOOD.dark));
  [-1, 1].forEach(d => { limb([[d * 78, -292], [d * 112, -220], [d * 100, -152]], 46, 30, WOOD.lo); oval(d * 100, -140, 17, 20, WOOD.mid); });
  x.translate(0, -440); x.rotate(o.tilt || 0); x.scale(.86, .86); twinHead(T, o); x.restore();
}

// ---------- the people ----------
const WHO = {
  miguel:  { skin: '#b97f58', hair: '#17100c', shirt: '#4c7a86', pant: '#2c3348', w: 1, style: 'short', stubble: 1 },
  gran:    { skin: '#b98a6c', hair: '#d9d6d0', shirt: '#6d5a86', pant: '#4a3c60', w: 1, style: 'bun', old: 1, glasses: 1 },
  girl:    { skin: '#c49068', hair: '#2a160c', shirt: '#e3a7b4', pant: '#c98494', w: .98, style: 'pig', eye: 1.3, child: 1 },
  mother:  { skin: '#bb8862', hair: '#24140c', shirt: '#7c9a78', pant: '#566a58', w: .94, style: 'long' },
  neighbor:{ skin: '#8f5e3e', hair: '#8d8a84', shirt: '#c9a15c', pant: '#4a4438', w: 1.02, style: 'short', old: 1, hat: 1 },
  vecina:  { skin: '#c89a76', hair: '#3a2418', shirt: '#b5574a', pant: '#5a3430', w: .95, style: 'scarf' },
};
// head centred on 0,0, about 330 wide. o.lid, o.wide 0..1, o.mouth 0..1, o.smile -1..1, o.look [dx,dy], o.brow -1 (angry) .. 1 (frightened)
function head(T, who, o = {}){
  const C = WHO[who], wide = o.wide || 0, lid = (o.lid === undefined ? 1 : o.lid) * (1 - .92 * soft(T, 3.4, C.w)), m = o.mouth || 0, sm = o.smile || 0, brow = o.brow || 0;
  const look = o.look || [Math.sin(T * .9) * .35, Math.sin(T * .6) * .15], w = C.w, P2 = pts => pts.map(([a, b]) => [a * w, b]);
  if (C.style === 'long') blob(P2([[-170, -60], [-150, -190], [0, -238], [150, -190], [170, -60], [186, 180], [120, 270], [-120, 270], [-186, 180]]), C.hair);
  if (C.style === 'pig') [-1, 1].forEach(d => { const s = Math.sin(T * 2.1 + d) * 8; taper([[d * 140, -90], [d * 208 + s, -10], [d * 196 + s * 1.6, 120]], 90, 26, C.hair); oval(d * 156, -72, 22, 22, '#d9586c'); });
  if (C.style === 'bun') oval(0, -232, 78, 62, C.hair);
  [-1, 1].forEach(d => { oval(d * 154 * w, 14, 24, 42, C.skin, d * -.12); oval(d * 154 * w, 16, 10, 22, 'rgba(90,40,30,.3)', d * -.12); });
  const face = P2(C.child ? [[0, -196], [100, -178], [152, -96], [158, 30], [128, 122], [70, 178], [0, 194], [-70, 178], [-128, 122], [-158, 30], [-152, -96], [-100, -178]]
                         : [[0, -204], [102, -186], [150, -104], [152, 20], [130, 118], [74, 196], [28, 222], [-28, 222], [-74, 196], [-130, 118], [-152, 20], [-150, -104], [-102, -186]]);
  blob(face, C.skin); clipTo(face, () => { glow(-70, -90, 220, '255,230,200', .38); glow(150, 120, 240, '80,34,12', .42); if (C.stubble){ glow(0, 190, 150, '40,26,22', .55); for (let i = 0; i < 90; i++) oval((hs(i) - .5) * 220, 116 + hs(i + 3) * 104, 2.4, 2.4, 'rgba(30,18,14,.4)'); } if (C.old){ [-1, 1].forEach(d => { curve([[d * 40, 60], [d * 68, 110], [d * 66, 150]], 'rgba(90,45,35,.45)', 4); curve([[d * 108, -12], [d * 126, 2], [d * 134, 22]], 'rgba(90,45,35,.45)', 3.5); }); [-132, -108].forEach(v => curve([[-60, v], [0, v - 10], [60, v]], 'rgba(90,45,35,.4)', 4)); }
    if (wide > 0) fill(`rgba(40,50,110,${.2 * wide})`, -180, -240, 360, 480); });
  const es = C.eye || 1;
  [-1, 1].forEach(d => { const ex = d * 62 * w, ey = -8, hw = 34 * es, h = (20 + wide * 13) * es * lid;
    curve([[ex - hw - 6, ey - 42 - wide * 16 - d * brow * 15], [ex, ey - 52 - wide * 20], [ex + hw + 6, ey - 42 - wide * 16 + d * brow * 15]], C.old ? '#b5b0a8' : C.hair, C.child ? 8 : 12);
    if (h > 2){ const sh = [[ex - hw, ey], [ex - hw * .5, ey - h * .85], [ex, ey - h], [ex + hw * .55, ey - h * .8], [ex + hw, ey], [ex + hw * .5, ey + h * .66], [ex - hw * .5, ey + h * .66]];
      clipTo(sh, () => { fill('#f4efe9', ex - hw - 4, ey - 50, hw * 2 + 8, 100); const ix = ex + look[0] * 10, iy = ey + look[1] * 7; oval(ix, iy, 15 * es, 15 * es, '#4a2a16'); oval(ix, iy, (8 - wide * 3) * es, (8 - wide * 3) * es, '#0c0604'); oval(ix - 6 * es, iy - 6 * es, 4.4 * es, 4 * es, 'rgba(255,255,255,.9)'); });
      line(spline(sh.concat([sh[0]]), 6), '#3a1f18', 3.5); curve(sh.slice(0, 5), '#24120c', 6); }
    else curve([[ex - hw, ey], [ex, ey + 9], [ex + hw, ey]], '#3a1f18', 6); });
  curve([[2, 2], [-10, 58], [2, 72], [18, 68]], 'rgba(100,52,40,.6)', 6);
  const my = 122 + (C.child ? -14 : 0);
  if (m > .08) blob([[-44, my - sm * 8], [0, my - 7], [44, my - sm * 8], [26, my + 8 + m * 46], [0, my + 14 + m * 52], [-26, my + 8 + m * 46]], '#3a0f12');
  if (m > .25 && sm > 0) poly([[-32, my - 4], [32, my - 4], [24, my + 9], [-24, my + 9]], '#f1e9dc');
  curve([[-48, my - sm * 12], [-20, my - 3 + sm * 4], [0, my + sm * 7], [20, my - 3 + sm * 4], [48, my - sm * 12]], '#7c3b33', 7);
  curve([[-28, my + 16 + m * 50], [0, my + 25 + m * 54], [28, my + 16 + m * 50]], '#9c5c52', 8);
  if (C.style === 'short'){ const h = P2([[-160, -20], [-166, -130], [-104, -214], [0, -234], [110, -212], [164, -128], [158, -22], [138, -100], [90, -140], [20, -128], [-40, -156], [-104, -130], [-136, -88]]); blob(h, C.hair); [-90, -40, 14, 70].forEach((a, i) => curve([[a, -156], [a + 26, -194], [a + 62, -204 + i * 3]], 'rgba(150,120,100,.22)', 7)); }
  if (C.style !== 'short' && C.style !== 'scarf'){ const h = P2([[-162, -10], [-164, -130], [-96, -212], [0, -228], [96, -212], [164, -130], [162, -10], [134, -108], [60, -152], [4, -164], [-4, -140], [-12, -164], [-64, -150], [-136, -108]]); blob(h, C.hair); curve([[-100, -172], [-40, -200], [30, -204]], 'rgba(255,240,220,.2)', 9); }
  if (C.style === 'scarf'){ blob(P2([[-164, -40], [-160, -170], [0, -240], [160, -170], [164, -40], [120, -130], [0, -158], [-120, -130]]), '#2f7f86'); taper([[120, -150], [210, -130], [230, -60]], 40, 12, '#2f7f86'); [-80, 0, 80].forEach(a => oval(a, -190, 9, 9, '#e8e0c8')); }
  if (C.hat){ oval(0, -150, 214, 34, '#c7b077'); blob([[-118, -158], [-100, -244], [0, -264], [100, -244], [118, -158]], '#d8c288'); line([[-112, -176], [112, -176]], '#6a4a2a', 18); }
  if (C.glasses){ x.strokeStyle = '#c9b27a'; x.lineWidth = 6; [-1, 1].forEach(d => { x.beginPath(); x.arc(d * 64, -6, 48, 0, TAU); x.stroke(); glow(d * 64 - 14, -22, 26, '255,255,255', .25); }); line([[-16, -12], [16, -12]], '#c9b27a', 5); }
}
function mitt(a, b, s, ang, col){ x.save(); x.translate(a, b); x.rotate(ang); x.scale(s, s); oval(10, 0, 22, 19, col); [-12, -4, 4, 12].forEach((q, i) => taper([[16, q], [40 + (i === 1 || i === 2 ? 5 : 0), q * 1.12]], 10, 8, col)); taper([[4, 14], [22, 32]], 12, 9, col); x.restore(); }
// a person about 900*s tall (children shorter), feet at (px, base). o.hands [[x,y],[x,y]] in local units, o.walk, o.run, o.lean, o.front [bool,bool]
function human(px, base, s, T, who, o = {}){
  const C = WHO[who], k = C.child ? .62 : 1, ph = T * (o.run ? 11 : 5.4), walk = o.walk || o.run ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * (o.run ? 20 : 8) : Math.sin(T * 1.3 + C.w * 7) * 3;
  x.save(); x.translate(px, base); x.scale(s * k, s * k);
  if (!o.noShadow) oval(0, 6, 180, 26, 'rgba(0,0,0,.35)');
  [-1, 1].forEach(d => { const st = d * walk * (o.run ? 2.1 : 1), lift = Math.max(0, st) * 34; limb([[d * 46, -420], [d * 52 + st * 34, -220 - lift], [d * 56 + st * 74, -30 - lift * 1.3]], 98, 62, C.pant); blob([[d * 56 + st * 74 - 44, -44 - lift * 1.3], [d * 56 + st * 74 + 14, -50 - lift * 1.3], [d * 56 + st * 74 + 56, -12 - lift * 1.3], [d * 56 + st * 74 + 40, 6 - lift * 1.3], [d * 56 + st * 74 - 46, 2 - lift * 1.3]], '#1b140f'); });
  x.translate(0, bob); x.rotate(o.lean || 0);
  const skirt = C.style === 'bun' || C.style === 'long' || C.style === 'scarf';
  const body = [[-138, -690], [-54, -732], [54, -732], [138, -690], [120, -540], [skirt ? 150 : 116, skirt ? -300 : -400], [skirt ? -150 : -116, skirt ? -300 : -400], [-120, -540]];
  blob(body, C.shirt); clipTo(body, () => { glow(130, -500, 260, '10,6,20', .55); glow(-90, -690, 220, '255,235,210', .22); });
  if (who === 'miguel'){ line([[0, -716], [0, -410]], 'rgba(0,0,0,.28)', 6); [-640, -570, -500].forEach(v => oval(0, v, 9, 9, '#e8e0d0')); }
  const hands = o.hands || [[-170 - walk * 50, -380], [170 + walk * 50, -380]];
  const arm = front => hands.forEach(([hx, hy], n) => { if (!!(o.front && o.front[n]) !== front) return; const d = n ? 1 : -1, sx = d * 118, sy = -672, ex = (sx + hx) / 2 + d * 46, ey = (sy + hy) / 2 + 40;
    limb([[sx, sy], [ex, ey], [hx, hy]], 78, 42, C.shirt); limb([[lerp(ex, hx, .45), lerp(ey, hy, .45)], [hx, hy]], 50, 36, C.skin); mitt(hx, hy, 1.25, Math.atan2(hy - ey, hx - ex), C.skin); });
  arm(false);
  limb([[0, -740], [0, -700]], 74, 76, C.skin);
  x.save(); x.translate(0, -845 + (C.child ? -16 : 0)); x.rotate((o.tilt || 0) + Math.sin(T * .75 + C.w * 9) * .025); const hk = C.child ? .84 : .62; x.scale(hk, hk); head(T, who, o); x.restore();
  arm(true); x.restore();
}
