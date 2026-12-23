/* Sets: still backgrounds, cached once per scene so only the actors boil. */
(function () {
const O = window.OT, { INK, TAU, hash, noise, clamp, lerp, mixc, curve, poly, ell, rect, paint, ln, cap, at, glow, text, cached } = O;
const C = () => O.ctx();
const S = (O.sets = {});
/* ---- pawn shop: world x -300..2400, floor line y 1230, counter top y 960 ---- */
function junk() {
  const it = [
    () => { paint(rect(-60, -92, 120, 92), '#7d5a3a'); paint(rect(-46, -80, 74, 62), '#5f7f78', { sh: 5 }); ln([[-10, -94], [-40, -140]], 6); ln([[6, -94], [34, -136]], 6); },
    () => { paint(curve([[-30, 0], [-44, -40], [-20, -76], [-24, -104], [24, -104], [20, -76], [44, -40], [30, 0]]), '#3f8fa0'); ln([[-36, -44], [0, -36], [36, -44]], 6, '#f2d58a'); },
    () => { paint(ell(0, -48, 40, 44), '#e8dcc0'); C().fillStyle = INK; C().fill(ell(-15, -50, 10, 13)); C().fill(ell(15, -50, 10, 13)); C().fill(poly([[0, -36], [-6, -24], [6, -24]])); paint(rect(-20, -14, 40, 14), '#e8dcc0', { sh: 4 }); },
    () => { paint(rect(-52, -66, 104, 66), '#3b3350'); paint(ell(0, -33, 26), '#9ab', { sh: 6 }); paint(ell(0, -33, 12), '#223', { sh: 0 }); paint(rect(-20, -84, 40, 18), '#3b3350', { sh: 3 }); },
    () => { cap([[-60, -20], [20, -30], [52, -44]], 14, '#e0ac3a'); paint(poly([[44, -72], [96, -88], [96, -4], [44, -30]]), '#e0ac3a', { sh: 8 }); paint(ell(-10, -24, 30, 20), '#e0ac3a', { sh: 5 }); },
    () => { for (let i = 0; i < 5; i++) paint(rect(-58 + i * 23, -86 + (i % 3) * 12, 21, 86 - (i % 3) * 12), ['#a83c3c', '#3c6f8a', '#c8923a', '#5c7a48', '#73488a'][i], { sh: 4, lw: 5 }); },
    () => { paint(poly([[-40, -60], [40, -60], [62, -8], [-62, -8]]), '#c65a3a'); cap([[0, -8], [0, 0]], 10, '#c99a3a'); paint(ell(0, -72, 10), '#c99a3a', { sh: 0 }); },
    () => { paint(curve([[-36, 0], [-50, -30], [-30, -56], [-34, -84], [0, -96], [34, -84], [30, -56], [50, -30], [36, 0]]), '#b5652f'); cap([[0, -90], [0, -170]], 12, '#6a4326'); C().fillStyle = INK; C().fill(ell(0, -40, 14)); },
    () => { paint(ell(0, -44, 44), '#d8c27c'); paint(ell(0, -44, 33), '#f1ead2', { sh: 5 }); ln([[0, -44], [0, -66]], 5, INK, 0); ln([[0, -44], [16, -36]], 5, INK, 0); for (const q of [-1, 1]) paint(ell(q * 26, -92, 15, 12), '#d8c27c', { sh: 3 }); },
  ];
  const col = [[0, 7, 2, 5, 3, 1], [4, 8, 5, 0, 6, 2], [1, 3, 7, 2, 5, 8]];
  [470, 640, 810].forEach((y, r) => { col[r].forEach((k, i) => at(935 + i * 128, y, (hash(i + r * 9) - 0.5) * 0.08, 0.92, it[k])); paint(rect(860, y, 780, 22), '#7a4c2c', { sh: 6 }); });
}
S.shopBg = () => cached('shop', -300, -500, 2700, 2900, () => {
  paint(rect(-320, -520, 2760, 1760), '#8a7a52', { lw: 0, sh: 0 });
  for (let i = 0; i < 28; i++) { C().fillStyle = i % 2 ? '#7f6f4a' : '#94845a'; C().fillRect(-300 + i * 100, -520, 50, 1760); }
  paint(rect(-320, 1000, 2760, 230), '#5c3b2a', { sh: 0 }); for (let i = 0; i < 27; i++) ln([[-290 + i * 100, 1012], [-290 + i * 100, 1222]], 5, '#472b1e');
  paint(rect(-320, 1230, 2760, 1200), '#6e4a34', { sh: 0 }); for (let i = 0; i < 12; i++) ln([[-320, 1262 + i * i * 9], [2440, 1262 + i * i * 9]], 6, '#51331f'); for (let i = 0; i < 40; i++) { const x = -900 + i * 120; ln([[x + 0, 1232], [x + (x - 1000) * 0.6, 2300]], 4, '#51331f', 0); }
  // front window + night street
  paint(rect(-60, 330, 440, 470), '#4a2f22', { sh: 10 }); C().fillStyle = '#16204a'; C().fillRect(-34, 356, 388, 418); C().fillStyle = '#22306a'; for (const [x, w, h] of [[-34, 90, 190], [70, 80, 130], [170, 100, 230], [280, 74, 160]]) C().fillRect(x, 774 - h, w, h); C().fillStyle = '#e8c04a'; for (let i = 0; i < 9; i++) C().fillRect(-20 + hash(i) * 340, 620 + hash(i + 3) * 120, 12, 16);
  // door openings
  S.opening(470); S.opening(1790);
  paint(rect(860, 330, 26, 900), '#6a4026'); paint(rect(1614, 330, 26, 900), '#6a4026'); paint(rect(886, 340, 728, 480), '#51362a', { sh: 0 }); junk();
  // guitar, mask on wall, moose sign
  at(1735, 640, 0.12, 1, () => { cap([[0, -40], [0, -220]], 15, '#5a3820'); paint(curve([[-40, -46], [-34, 10], [-66, 60], [-50, 120], [0, 136], [50, 120], [66, 60], [34, 10], [40, -46], [0, -60]]), '#b5442f'); C().fillStyle = INK; C().fill(ell(0, 22, 20)); });
  at(170, 200, -0.03, 1, () => { paint(rect(-190, -58, 380, 104), '#7e2230', { sh: 10 }); text('AL’S PAWN', 0, -4, 78, '#f2c84a'); });
});
S.opening = (x) => { paint(rect(x - 24, 396, 338, 840), '#4a2f22', { sh: 10 }); C().fillStyle = '#131c46'; C().fillRect(x, 420, 290, 810); C().fillStyle = '#1f2c66'; C().fillRect(x, 700, 120, 530); C().fillRect(x + 190, 600, 100, 630); C().fillStyle = '#ffdf8a'; C().beginPath(); C().arc(x + 150, 540, 17, 0, TAU); C().fill(); ln([[x + 150, 560], [x + 150, 1220]], 8, '#0b1030', 0); C().fillStyle = '#0d1434'; C().fillRect(x, 1190, 290, 40); glow(x + 150, 540, 150, '#caa050', 0.7); };
/* door leaf, hinge at left (h=1) or right (h=-1); k 0 closed..1 open */
S.door = (x, k, h, col = '#8c4a30') => { const w = 290 * (1 - k * 0.8), d = 60 * k, x0 = h > 0 ? x : x + 290, x1 = x0 + h * w; paint(poly([[x0, 420], [x1, 420 - d], [x1, 1230 + d], [x0, 1230]]), col, { sh: 12 }); const a = (u, v) => [lerp(x0, x1, u), lerp(420, 1230, v) + (v - 0.5) * 2 * d * u]; paint(poly([a(0.16, 0.1), a(0.84, 0.1), a(0.84, 0.42), a(0.16, 0.42)]), h > 0 ? '#2a3a78' : '#7a3e28', { sh: 6 }); paint(poly([a(0.16, 0.54), a(0.84, 0.54), a(0.84, 0.92), a(0.16, 0.92)]), '#7a3e28', { sh: 6 }); const q = a(0.9, 0.5); paint(ell(q[0], q[1], 13), '#d8a23a', { sh: 3 }); };
S.bell = (x, a) => at(x, 372, a, 1, () => { ln([[0, -30], [0, 0]], 6); paint(curve([[-26, 34], [-18, 0], [0, -8], [18, 0], [26, 34], [0, 38]]), '#e2ae38', { sh: 6, dot: 0 }); paint(ell(0, 42, 8), '#b07c1c', { sh: 0, lw: 4 }); });
S.neon = (t, on = 1) => { const f = on * (noise(t * 13, 4) > 0.72 ? 0.25 : 0.88 + 0.12 * noise(t * 40, 5)); at(160, 500, -0.04, 1, () => { paint(rect(-160, -66, 320, 132), '#1a1018', { sh: 0 }); const c = C(); c.save(); c.globalAlpha = 0.3 + 0.7 * f; c.strokeStyle = '#ff3b46'; c.lineWidth = 7; c.shadowColor = '#ff2030'; c.shadowBlur = 40 * f; c.strokeRect(-146, -52, 292, 104); c.restore(); c.save(); c.globalAlpha = 0.35 + 0.65 * f; c.shadowColor = '#ff2030'; c.shadowBlur = 40 * f; text('CLOSED', 0, 4, 92, '#ffb0a8', { ink: '#e81c30', lw: 12 }); c.restore(); }); glow(160, 500, 560, '#c01424', 0.55 * f); return f; };
S.counter = () => cached('counter', 780, 930, 960, 400, () => { paint(rect(830, 985, 860, 260), '#7c4a2a', { sh: 14 }); for (let i = 0; i < 4; i++) paint(rect(860 + i * 206, 1016, 184, 190), '#8f5a34', { sh: 8, lw: 6 }); paint(poly([[806, 960], [1714, 960], [1714, 994], [806, 994]]), '#b5793f', { sh: 6 }); });
S.lamp = (sw = 0) => at(1250, -300, sw, 1, () => { ln([[0, 0], [0, 370]], 8, INK, 0); paint(poly([[-34, 370], [34, 370], [110, 450], [-110, 450]]), '#2f6a58'); paint(ell(0, 454, 34, 20), '#ffe9a0', { sh: 0 }); });
S.dust = (wt, x0, y0, w, h, swirl = 0, N = 70) => { const c = C(); for (let i = 0; i < N; i++) { const a = hash(i) * TAU + wt * 0.3, x = x0 + ((hash(i + 100) * w + wt * (12 + hash(i) * 18) + Math.sin(wt * 0.8 + i) * 16 + swirl * Math.sin(wt * 7 + i) * 170) % w + w) % w, y = y0 + ((hash(i + 200) * h - wt * (6 + hash(i + 4) * 10) + swirl * Math.cos(wt * 6 + i * 2) * 150) % h + h) % h; c.globalAlpha = 0.25 + hash(i + 7) * 0.5; c.fillStyle = '#ffeec0'; c.beginPath(); c.arc(x, y, 2 + hash(i + 9) * 3.6, 0, TAU); c.fill(); } c.globalAlpha = 1; };
/* ---- vault: x -300..2300, floor 1230 ---- */
S.vaultBg = () => cached('vault', -300, -500, 2600, 2900, () => {
  paint(rect(-320, -520, 2660, 1760), '#5d7c86', { lw: 0, sh: 0 });
  for (let r = 0; r < 13; r++) for (let i = 0; i < 19; i++) { const x = 500 + i * 96, y = -330 + r * 96; if (y > 1130) continue; const op = hash(i * 7 + r * 13) > 0.94; paint(rect(x, y, 88, 86, 0.4), op ? '#26343c' : mixc('#7c9ca4', '#6c8a94', hash(i + r * 5)), { sh: 6, dot: 0, lw: 4 }); if (!op) { C().fillStyle = '#d8b24a'; C().fillRect(x + 36, y + 32, 16, 12); C().fillStyle = INK; C().beginPath(); C().arc(x + 44, y + 60, 4, 0, TAU); C().fill(); } }
  paint(rect(-320, 1130, 2660, 100), '#3f5862', { sh: 0 }); paint(rect(-320, 1230, 2660, 1200), '#8aa4a8', { sh: 0 }); for (let i = 0; i < 9; i++) ln([[-320, 1250 + i * i * 13], [2340, 1250 + i * i * 13]], 5, '#6b868c', 0); for (let i = 0; i < 34; i++) { const x = -900 + i * 140; ln([[x, 1232], [x + (x - 900) * 0.7, 2300]], 4, '#6b868c', 0); }
  // round door frame + open door
  paint(ell(130, 780, 400, 440, 0, 24), '#38505a', { sh: 20, lw: 12 }); paint(ell(130, 780, 330, 370, 0, 24), '#141d33', { sh: 0, lw: 9 }); C().fillStyle = '#5d7c86'; paint(rect(-320, 1190, 860, 40), '#38505a', { sh: 0 });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; paint(ell(130 + Math.cos(a) * 366, 780 + Math.sin(a) * 405, 15), '#9db6bc', { sh: 4, dot: 0, lw: 5 }); }
  // cash shelf
  paint(rect(1240, 700, 620, 530), '#4a3a30', { sh: 14 }); for (const y of [860, 1030]) { paint(rect(1240, y, 620, 20), '#6b5342', { sh: 4 }); }
  for (const [y, m] of [[860, 6], [1030, 6], [1214, 6]]) for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) { paint(rect(1262 + i * 98, y - 34 - j * 32, 84, 30, 0.6), '#9fca86', { sh: 5, dot: 0, lw: 4 }); C().fillStyle = '#f0e6c4'; C().fillRect(1294 + i * 98, y - 32 - j * 32, 20, 27); }
  paint(rect(960, 980, 200, 250), '#38505a', { sh: 12 }); paint(rect(940, 960, 240, 26), '#9db6bc', { sh: 5 });
  at(1060, 956, 0, 1, () => paint(rect(-84, -22, 168, 26), '#7a2440', { sh: 5 }));
});
S.lasers = (t) => { const c = C(); c.save(); for (const [x0, y0, x1, y1] of [[430, 300, 1700, 1010], [470, 1080, 1800, 420], [520, 640, 2200, 760], [450, 860, 1500, 1215], [900, 200, 2100, 1190]]) { c.shadowColor = '#ff1030'; c.shadowBlur = 26; c.strokeStyle = '#ff2a44'; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.shadowBlur = 0; c.strokeStyle = '#ffd4d4'; c.lineWidth = 2.6; c.stroke(); } c.restore(); };
S.guard = (x, y, s) => at(x, y, 0, s, () => {
  cap([[-60, 0], [-60, -150]], 12, '#4a3a30'); cap([[60, 0], [60, -150]], 12, '#4a3a30'); paint(rect(-86, -170, 172, 26), '#6b5342', { sh: 5 }); paint(rect(-90, -360, 30, 200), '#6b5342', { sh: 5 });
  for (const q of [-1, 1]) { cap([[q * 26, -180], [q * 26 + 70, -160], [q * 26 + 74, -40]], 42, '#27375e'); paint(curve([[q * 26 + 50, 0], [q * 26 + 54, -28], [q * 26 + 94, -26], [q * 26 + 126, 0]]), '#1c1c28', { sh: 4 }); }
  paint(curve([[-66, -352], [66, -352], [92, -240], [80, -160], [-76, -160], [-88, -240]]), '#3a5390', { sh: 16, lw: 8 }); paint(poly([[-10, -350], [10, -350], [14, -230], [0, -214], [-14, -230]]), '#1c1c28', { sh: 0 }); O.star(40, -290, 24); paint(ell(40, -290, 13), '#f2c84a', { sh: 3 });
  O.arm(-70, -330, -104, -440, -30, 38, '#3a5390'); O.hand(-104, -452, 0.2, 'open', '#d79a72', 0.85); // stretching
  at(6, -462, -0.16, 1, () => { paint(curve([[-92, -50], [-64, -102], [0, -116], [64, -102], [92, -50], [104, 20], [84, 92], [0, 124], [-84, 92], [-104, 20]]), '#d79a72', { sh: 16, lw: 8 }); for (const q of [-1, 1]) { ln([[q * 60, -22], [q * 40, -10], [q * 18, -20]], 8); ln([[q * 62, -32], [q * 46, -28]], 4); cap([[q * 18, -44], [q * 44, -56], [q * 70, -46]], 9, '#4a3328', 3); } O.mouth(0, 34, 38, 66, -4, { teeth: 'top' }); paint(ell(0, 6, 21, 17), '#e0845e', { sh: 4 }); paint(curve([[-52, 34], [-24, 20], [0, 28], [24, 20], [52, 34], [26, 40], [0, 36], [-26, 40]]), '#4a3328', { sh: 0, lw: 5 }); paint(curve([[-104, -74], [-86, -146], [0, -170], [86, -146], [104, -74], [0, -92]]), '#27375e', { sh: 10 }); paint(curve([[-104, -76], [0, -100], [108, -76], [116, -56], [0, -76], [-112, -56]]), '#1c1c28', { sh: 0 }); paint(ell(0, -122, 16), '#f2c84a', { sh: 3 }); paint(curve([[66, -20], [76, -4], [66, 6], [56, -4]]), '#a6e4ff', { sh: 0, lw: 4 }); });
  // coffee frozen mid-spill
  O.arm(70, -330, 128, -262, 24, 38, '#3a5390'); at(150, -276, 0.95, 1, () => { paint(poly([[-24, -30], [24, -30], [18, 32], [-18, 32]]), '#f3ead8', { sh: 6 }); }); O.hand(132, -262, 1.2, 'grip', '#d79a72', 0.85); paint(curve([[176, -296], [206, -290], [212, -250], [200, -206], [190, -240], [180, -262]]), '#6a3d1e', { sh: 5, lw: 5 }); for (const [u, v, r] of [[206, -170, 10], [196, -136, 7], [222, -196, 6]]) paint(ell(u, v, r, r * 1.3), '#6a3d1e', { sh: 0, lw: 4 });
});
/* ---- crypt ---- drawn for a 1080x1920 screen */
S.cryptBg = () => cached('crypt', -200, -200, 1480, 2320, () => {
  paint(rect(-220, -220, 1520, 2360), '#3d3560', { lw: 0, sh: 0 });
  for (let r = 0; r < 24; r++) for (let i = 0; i < 9; i++) paint(rect(-220 + i * 190 + (r % 2) * 95, -210 + r * 98, 184, 92, 3), mixc('#4b4376', '#38305c', hash(i * 3 + r * 7)), { lw: 5, sh: 7, dot: hash(i + r * 3) > 0.5 });
  // arched barred window
  const W = curve([[640, 470], [640, 190], [700, 70], [790, 30], [880, 70], [940, 190], [940, 470], [790, 476]]); paint(W, '#241c42', { lw: 26, sh: 0 }); 
  // niches with skulls
  for (const [x, y] of [[130, 300], [130, 620]]) { paint(curve([[x - 90, y + 90], [x - 90, y - 40], [x, y - 110], [x + 90, y - 40], [x + 90, y + 90]]), '#1c1534', { sh: 0, lw: 9 }); at(x, y + 86, 0.05, 1.15, () => { paint(ell(0, -58, 46, 48), '#cfc39c'); C().fillStyle = INK; C().fill(ell(-17, -58, 12, 15)); C().fill(ell(17, -58, 12, 15)); C().fill(poly([[0, -42], [-7, -28], [7, -28]])); paint(rect(-24, -20, 48, 20), '#cfc39c', { sh: 4 }); for (const q of [-9, 0, 9]) ln([[q, -18], [q, -2]], 3, INK, 0); }); }
  for (let i = 0; i < 6; i++) { ln([[-20, -20 + i * 46], [120 + i * 30, 10 + i * 10], [240 + i * 26, -30]], 3, 'rgba(230,225,255,.5)', 0); } for (let i = 0; i < 5; i++) ln([[-20, -40], [60 + i * 80, 300 - i * 70]], 3, 'rgba(230,225,255,.5)', 0);
});
S.crypt = (t, fl) => { const c = C(); S.cryptBg(); c.save(); const W = curve([[653, 465], [653, 195], [708, 82], [790, 44], [872, 82], [927, 195], [927, 465], [790, 466]], true, 0); c.clip(W); c.fillStyle = mixc('#2a3a7a', '#e8f0ff', fl); c.fillRect(600, 0, 400, 500); c.fillStyle = mixc('#e9edc8', '#ffffff', fl); c.beginPath(); c.arc(830, 180, 50, 0, TAU); c.fill(); if (fl > 0.25) { c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(720, 40); c.lineTo(760, 160); c.lineTo(716, 190); c.lineTo(770, 330); c.lineTo(738, 350); c.lineTo(790, 470); c.stroke(); } c.strokeStyle = 'rgba(190,210,255,.55)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = 640 + hash(i) * 320, y = ((hash(i + 3) * 560 + t * 900) % 560) - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 58); c.stroke(); } c.restore(); for (const x of [720, 790, 860]) cap([[x, 60], [x, 466]], 12, '#2c2440', 4); cap([[650, 280], [930, 280]], 12, '#2c2440', 4); };
S.candle = (x, y, h, t, s) => { paint(curve([[x - 28, y], [x - 26, y - h + 8], [x - 10, y - h], [x + 26, y - h + 6], [x + 28, y]]), '#e6d9b8', { sh: 8 }); cap([[x - 20, y - h + 10], [x - 21, y - h + 46]], 10, '#e6d9b8', 3); const w = noise(t * 7, s) * 9; ln([[x, y - h], [x + 1, y - h - 12]], 4); paint(curve([[x, y - h - 6], [x + 17, y - h - 26], [x + w, y - h - 78 - noise(t * 11, s) * 8], [x - 17, y - h - 26]]), '#ffb62e', { sh: 0, lw: 5, ink: '#e0561c' }); C().fillStyle = '#fff6c0'; C().fill(ell(x, y - h - 26, 7, 13)); glow(x, y - h - 30, 330, '#d06a1c', 0.55 + 0.1 * noise(t * 9, s)); };
S.coffin = () => cached('coffin', -200, 1080, 1480, 900, () => { paint(poly([[-120, 1180], [1200, 1180], [1200, 1262], [-120, 1262]]), '#8a5530', { sh: 12, lw: 9 }); paint(rect(-120, 1262, 1320, 760), '#6b3f24', { sh: 0, lw: 9 }); for (let i = 0; i < 5; i++) ln([[-120, 1340 + i * 130], [500, 1348 + i * 130], [1200, 1336 + i * 130]], 6, '#4d2a18'); at(540, 1560, 0, 1, () => { paint(poly([[-60, -170], [60, -170], [60, -60], [150, -60], [150, 40], [60, 40], [60, 220], [-60, 220], [-60, 40], [-150, 40], [-150, -60], [-60, -60]]), '#c99a3a', { sh: 14 }); }); });
S.fog = (t, y, a = 0.5) => { for (let i = 0; i < 7; i++) glow(((i * 230 + t * (18 + i * 5)) % 1500) - 200, y + Math.sin(t * 0.6 + i) * 24, 300, '#5a4a9a', a); };
})();
