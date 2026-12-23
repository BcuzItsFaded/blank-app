/* THE NIGHT SHIFT cast and sets. Floor line y = 1200, drawer n sits at x = (n - 14) * 270, doors at x = 2060. */
(function () {
const O = window.OT, { TAU, INK, K, clamp, lerp, noise, hash, mixc, curve, poly, ell, rect, paint, ln, cap, at, glow, text, eye, mouth, hand, arm, cached, E } = O;
const C = () => O.ctx(), M = (O.night = {}), fill = (P, col) => { C().fillStyle = col; C().fill(P); };
const ROW = [500, 730, 960], DW = 250, DH = 206; M.x = (n) => (n - 14) * 270; M.GLOVE = '#6fd0dc';
M.pop = (t, t0, d, s, x, y, size, col = '#ffd23a', rot = 0) => { if (t >= t0 && t < t0 + d) text(s, x + noise(t * 30) * 4, y, size * E.back(clamp((t - t0) / 0.15)), col, { rot }); };

/* ---------- Troy ---------- feet at origin, about 690 tall */
M.troyHead = (p = {}) => {
  const pale = p.pale || 0, skin = mixc('#c98a5e', '#c3cdbd', pale), dk = mixc('#8a5148', '#808e8c', pale), tn = (p.turn || 0) * 28, m = p.mouth || {}, op = m.open || 0, jaw = op * 0.45, hair = '#2a2030';
  for (const q of [-1, 1]) paint(ell(q * 102 - tn * 0.4, 4, 22, 32), skin, { sh: 6, dot: 0 });
  paint(curve([[-96, -90], [0, -118], [96, -90], [102, 0], [88, 92], [48, 158 + jaw], [0, 172 + jaw], [-48, 158 + jaw], [-88, 92], [-102, 0]]), skin, { lw: 8, sh: 20 });
  const e = p.eyes || {}, sz = e.size || 1, lid = e.lid ?? 0.4;
  for (const q of [-1, 1]) { const x = q * 44 + tn, y = -18; fill(ell(x, y + 12, 38, 38), dk); eye(x, y, 31 * sz, 33 * sz, e.x || 0, e.y || 0, e.pr || 11, clamp(lid), dk, { iris: '#3a5a2a' }); if (lid > 0.2) ln([[x - 22, y + 44], [x, y + 50], [x + 22, y + 44]], 4, dk, 0); }
  const b = p.brow || {}; for (const q of [-1, 1]) { const y = -68 - (b.y || 0) - (q > 0 ? b.d || 0 : 0), a = (b.a || 0) * q; cap([[q * 16 + tn, y + a], [q * 46 + tn, y - 5], [q * 76 + tn, y - a + 5]], 14, hair, 3); }
  mouth(tn * 1.1, 104 + (m.y || 0), m.w || 44, op, m.cv ?? -3, { teeth: m.teeth ?? 'top', tcol: '#f2ecd8' });
  paint(curve([[tn * 1.4 - 9, -14], [tn * 1.4 + 9, -14], [tn * 1.6 + 20, 44], [tn * 1.5, 60], [tn * 1.4 - 20, 46]]), mixc('#bd7850', '#b4beb0', pale), { sh: 7, dot: 0, lw: 6 });
  const up = p.hair || 0; paint(poly([[-112, -14], [-122, -92], [-96 - up * 14, -150 - up * 60], [-58, -138], [-34 - up * 6, -186 - up * 80], [0, -146], [30 + up * 6, -190 - up * 84], [54, -142], [96 + up * 14, -156 - up * 56], [120, -90], [110, -14], [94, -36], [84, -84], [40, -74], [10, -94], [-30, -72], [-78, -86], [-94, -36]], true, 1.4), hair, { sh: 12, lw: 7 });
  for (let i = 0; i < 4 * (p.sweat || 0); i++) { const q = i % 2 ? 1 : -1, d = ((p.t || 0) * 0.6 + i * 0.29) % 1; at(q * (82 + i * 5) + tn * 0.4, -50 + d * 140, 0, 0.9 * Math.min(1, d * 5) * (1 - Math.max(0, d - 0.8) * 5), () => paint(curve([[0, -18], [11, 6], [0, 15], [-11, 6]]), '#a6e4ff', { sh: 0, lw: 4 })); }
};
M.troy = (p) => at(p.x, p.y, p.rot || 0, [(p.s || 1) * (p.flip || 1), p.s || 1], () => {
  const sc = '#4a62b4', w = p.walk;
  if (!p.nolegs) for (const q of [-1, 1]) { const f = w == null ? 0 : w * TAU + (q > 0 ? Math.PI : 0), a = w == null ? 0 : Math.sin(f), l = w == null ? 0 : Math.max(0, Math.cos(f)), fx = q * 36 + a * 74 + (p.kick || 0) * q * 40, fy = -16 - l * 42 - (p.kick || 0) * (q > 0 ? 46 : 8); cap([[q * 30, -190], [q * 36 + a * 48, -104 - l * 16], [fx, fy - 8]], 46, '#3f549c'); paint(curve([[fx - 28, fy + 16], [fx - 24, fy - 20], [fx + 14, fy - 16], [fx + 50, fy + 2], [fx + 50, fy + 16]]), '#e8e4da', { sh: 6, dot: 0 }); }
  at(0, w == null ? 0 : -Math.abs(Math.sin(w * TAU)) * 14, p.lean || 0, 1, () => {
    cap([[0, -440], [0, -396]], 44, mixc('#b87a50', '#b0bbab', p.pale || 0));
    paint(curve([[-64, -402], [0, -414], [64, -402], [98, -310], [90, -190], [0, -160], [-90, -190], [-98, -310]]), sc, { lw: 8, sh: 18 });
    paint(poly([[-34, -412], [34, -412], [0, -340]]), mixc('#c98a5e', '#c3cdbd', p.pale || 0), { sh: 4, lw: 6 }); ln([[-90, -196], [0, -168], [90, -196]], 5, '#34478a', 0);
    paint(rect(22, -330, 54, 66, 0.4), '#f2ecd8', { sh: 4, dot: 0, lw: 4.5 }); at(49, -286, 0, [p.flip || 1, 1], () => text('TROY', 0, 0, 22, '#b02a2a', { lw: 0 })); fill(ell(49, -312, 9, 10), '#8a9ab0');
    paint(rect(-78, -262, 62, 58, 0.5), '#5c74c6', { sh: 5, lw: 5 }); if (p.burn) { const k = p.burn; glow(-47, -238, 120 * k, '#ff7a1a', 1); fill(ell(-47, -236, 17, 15), '#ffd060'); }
    const doArm = (q, h) => { if (!h) return; arm(q * 76, -366, h.x, h.y, h.b ?? q * 34, 44, sc); if (h.hold) at(h.x, h.y, 0, 1, h.hold); hand(h.x, h.y, h.a || 0, h.pose || 'fist', M.GLOVE, 1.12, { flip: q > 0 ? -1 : 1 }); if (h.over) at(h.x, h.y, 0, 1, h.over); };
    if (p.L?.back) doArm(-1, p.L); if (p.R?.back) doArm(1, p.R);
    const hd = p.head || {}; at(hd.x || 0, -556 + (hd.y || 0), hd.r || 0, 1, () => M.troyHead(p));
    if (p.neck) p.neck();
    if (p.L && !p.L.back) doArm(-1, p.L); if (p.R && !p.R.back) doArm(1, p.R);
  });
});

/* ---------- props ---------- */
M.ring = (x, y, s, o = {}) => at(x, y, o.r || 0, s, () => { // signet face 100 wide; band behind
  if (o.band !== 0) { const c = C(); c.lineWidth = 34; c.strokeStyle = INK; c.beginPath(); c.ellipse(0, 62, 62, 66, 0, 0, TAU); c.stroke(); c.lineWidth = 20; c.strokeStyle = '#c08a24'; c.stroke(); }
  paint(ell(0, 0, 66, 52), '#d9a22e', { sh: 14, lw: 8 }); paint(ell(0, 0, 50, 37), '#a8741a', { sh: 6, dot: 0, lw: 4 });
  if (o.live) { glow(0, 0, 190, '#ff5a1a', 0.7 * o.live); const lid = clamp(o.lid || 0); eye(0, 0, 44, 31, o.x || 0, o.y || 0, 13, lid, '#b06a4a', { iris: '#d8401a' }); if (lid < 0.7) { fill(ell(-16, -12, 9, 6), 'rgba(255,255,255,.95)'); ln([[-34, 22], [0, 30], [34, 22]], 4, 'rgba(255,220,220,.8)', 0); } for (let i = 0; i < 2; i++) { const d = ((o.t || 0) * 0.45 + i * 0.5) % 1; paint(ell(-20 + i * 42, 34 + d * 80, 7, 10 + d * 5), '#bfe8f4', { sh: 0, lw: 3.5 }); } }
  else { const c = C(); c.lineWidth = 6; c.strokeStyle = '#5a3a0a'; c.stroke(curve([[-36, 0], [0, -22], [36, 0], [0, 22]])); fill(ell(0, 0, 11, 13), '#5a3a0a'); for (let i = -1; i <= 1; i++) ln([[i * 20, -24 + Math.abs(i) * 5], [i * 27, -33 + Math.abs(i) * 7]], 4, '#5a3a0a', 0); }
});
M.jacket = (x, y, s, r = 0, sag = 0) => at(x, y, r, s, () => { paint(curve([[-150, -40], [-70, -92], [0, -100], [80, -88], [156, -34], [170, 90 + sag], [126, 190 + sag], [70, 150 + sag], [20, 206 + sag], [-40, 150 + sag], [-110, 196 + sag], [-172, 84 + sag]]), '#8a7a54', { sh: 26, lw: 9 }); for (const q of [-80, -10, 70]) ln([[q, -60], [q - 14, 40], [q + 6, 130 + sag]], 6, '#5e5236', 0.6); paint(poly([[-54, -92], [54, -90], [30, -40], [-30, -40]], true, 1), '#a4946a', { sh: 6, lw: 6 }); paint(rect(60, 30, 56, 50, 1), '#a4946a', { sh: 5, lw: 5 }); });
M.cctv = (x, y, s, t, cover) => at(x, y, 0, s, () => { cap([[150, -150], [150, -40], [70, -10]], 34, '#6b7a8a', 8); paint(rect(110, -190, 84, 50, 0.6), '#8696a6', { sh: 8 }); at(0, 0, 0.16, 1, () => { paint(rect(-150, -70, 270, 126, 0.8), '#d4dce2', { sh: 22, lw: 9 }); paint(rect(-196, -56, 54, 98, 0.6), '#39424e', { sh: 8, lw: 8 }); paint(ell(-184, -7, 27, 38), '#16202e', { sh: 0, lw: 6 }); fill(ell(-192, -20, 8, 11), 'rgba(190,225,255,.8)'); text('CAM 4', 20, 22, 34, '#5a6674', { lw: 0 }); const on = t % 1.2 < 0.6; paint(ell(82, -38, 13), on ? '#ff2a20' : '#5a1414', { sh: 0, lw: 5 }); if (on) glow(82, -38, 130, '#ff2010', 1); }); if (cover) cover(); });
M.cart = (x, y, o = {}) => at(x, y, o.r || 0, o.s || 1, () => { for (const q of [-130, 130]) cap([[q, -300], [q, -34]], 14, '#aab8c4', 5); for (const q of [-130, 130]) paint(ell(q, -18, 20), '#2a3040', { sh: 5, lw: 6 }); cap([[-130, -296], [-176, -330]], 13, '#aab8c4', 5); if (o.jacket) { M.jacket(20, -392, 0.62); } if (o.tools !== 0) { paint(rect(-104, -326, 120, 20, 0.4), '#8fa0ae', { sh: 4, lw: 5 }); for (let i = 0; i < 4; i++) cap([[-90 + i * 26, -330], [-76 + i * 26, -350]], 6, '#e8eef4', 3); } for (const yy of [-300, -120]) paint(rect(-150, yy, 300, 26, 0.5), '#cbd6de', { sh: 7, lw: 7 }); paint(rect(-90, -186, 90, 64, 0.8), '#e8e4da', { sh: 6, lw: 5 }); paint(rect(24, -170, 70, 48, 0.8), '#6fa8a0', { sh: 6, lw: 5 }); });
M.tag = (x, y, s, r, a, k = 0) => at(x, y, r, s, () => { ln([[0, -150], [-8, -120], [0, -92]], 5, '#7a5a3a', 1); paint(poly([[-190, -70], [-160, -104], [160, -104], [190, -70], [190, 120], [-190, 120]], true, 1), '#f4eed8', { sh: 12, lw: 8 }); paint(ell(0, -78, 13), '#8a7a5a', { sh: 0, lw: 4 }); const w = (s1, s2, col, al) => { if (al <= 0) return; const c = C(); c.save(); c.globalAlpha *= al; text(s1, 0, -14, 66, col, { lw: 0 }); ln([[-150, 24], [150, 24]], 4, col, 0); text(s2, 0, 74, s2.length > 9 ? 46 : 64, col, { lw: 0 }); c.restore(); }; w('J. HENDRICKS', 'CAUSE UNKNOWN', '#33405a', 1 - k); w('TROY MILLER', 'CLAIMED', '#b0141c', k); });

/* ---------- the morgue ---------- */
const front = (n, w = DW, h = DH) => { paint(rect(-w / 2, 0, w, h, 0.5), '#a9bac6', { sh: 14, lw: 7 }); paint(rect(-w / 2 + 14, 14, w - 28, h - 28, 0.4), '#bccbd5', { sh: 9, lw: 4 }); for (let i = 0; i < 5; i++) ln([[-w / 2 + 28 + i * 20, 30], [-w / 2 + 44 + i * 20, 30]], 3, '#93a6b4', 0); paint(rect(-34, h * 0.62, 68, 20, 0.4), '#e8eff4', { sh: 6, lw: 6 }); paint(rect(-w / 2 + 26, 34, 62, 46, 0.4), '#f4eed8', { sh: 0, lw: 4 }); text(String(n), -w / 2 + 57, 59, 36, '#33405a', { lw: 0 }); paint(rect(w / 2 - 52, h * 0.4, 20, 54, 0.4), '#7d8f9d', { sh: 4, lw: 5 }); };
M.front = front;
const num = (n, r) => (r === 1 ? n : r === 0 ? n + 20 : n + 40);
/* a drawer rolled out toward us by k; what(k) paints on the tray */
M.drawer = (n, r, k, o = {}) => { if (k <= 0.004) return; const x = M.x(n) + (o.dx || 0), y = ROW[r], dy = k * 150, w2 = DW * (1 + k * 0.2), h2 = DH * (1 - k * 0.32); at(x, y, 0, 1, () => { paint(rect(-DW / 2, 0, DW, DH, 0.4), '#07090f', { sh: 0, lw: 7 }); if (o.inside) o.inside(); const yb = DH - 30; paint(poly([[-DW / 2 + 16, yb - 30], [DW / 2 - 16, yb - 30], [w2 / 2 - 10, dy + 60], [-w2 / 2 + 10, dy + 60]], true, 0.4), '#7f93a2', { sh: 0, lw: 6 }); if (o.body && k > 0.25) paint(curve([[-DW / 2 + 40, yb - 60], [-20, yb - 86], [DW / 2 - 40, yb - 60], [w2 / 2 - 40, dy + 56], [-w2 / 2 + 40, dy + 56]]), '#e4ebee', { sh: 14, lw: 6 }); at(0, dy + 40 * k, 0, [w2 / DW, h2 / DH], () => front(num(n, r))); if (o.limp && k > 0.3) { const q = hash(n * 3 + r) > 0.5 ? 1 : -1, sw = Math.sin((o.t || 0) * 1.4 + n) * 5 * k, L = 120 * clamp((k - 0.3) / 0.5) + 40; cap([[q * w2 * 0.36, dy + 34], [q * w2 * 0.43, dy + 60 + L * 0.5], [q * w2 * 0.42 + sw, dy + 60 + L]], 32, '#8fa6b0', 6); at(q * w2 * 0.42 + sw, dy + 78 + L, Math.PI, 1, () => hand(0, 0, 0, 'open', '#8fa6b0', 0.82, { flip: q })); } }); };
const wallArt = () => {
  paint(rect(-2700, -700, 5600, 1900), '#5c8a88', { sh: 0, lw: 0 }); for (let i = 0; i < 38; i++) ln([[-2700 + i * 150, -700], [-2700 + i * 150, 480]], 3, '#4c7674', 0); for (let j = 0; j < 8; j++) ln([[-2700, -700 + j * 150], [2900, -700 + j * 150]], 3, '#4c7674', 0);
  paint(rect(-2700, 430, 5600, 40, 0.5), '#3f6462', { sh: 8, lw: 6 }); paint(rect(-1950, 476, 3570 + 180, 716), '#6d8090', { sh: 0, lw: 8 });
  for (let r = 0; r < 3; r++) for (let n = 7; n <= 20; n++) at(M.x(n), ROW[r], 0, 1, () => front(num(n, r)));
  // doors
  paint(rect(1800, 330, 520, 870, 0.5), '#34504f', { sh: 0, lw: 9 }); for (const q of [0, 1]) { paint(rect(1816 + q * 246, 348, 242, 850, 0.5), '#8fa6a0', { sh: 16, lw: 7 }); paint(rect(1860 + q * 246, 440, 154, 300, 0.5), '#0f1726', { sh: 0, lw: 7 }); for (let i = 0; i < 40; i++) fill(ell(1864 + q * 246 + hash(i + q * 50) * 146, 444 + hash(i + 90) * 292, 3 + hash(i) * 5), 'rgba(150,180,200,.12)'); paint(rect(1836 + q * 246, 800, 202, 34, 0.5), '#d6dfe6', { sh: 8, lw: 6 }); }
  paint(rect(-2700, 1196, 5600, 1500), '#3c5a62', { sh: 0, lw: 8 }); paint(rect(-2700, 1186, 5600, 26), '#2e484c', { sh: 4, lw: 5 }); for (let i = -20; i < 24; i++) ln([[i * 160, 1212], [i * 330, 2600]], 4, '#2e4a52', 0); [1262, 1340, 1450, 1600, 1800, 2060].forEach((y) => ln([[-2700, y], [2900, y]], 4, '#2e4a52', 0));
};
M.wall = () => { fill(rect(-3600, -2200, 7400, 1800, 0), '#5c8a88'); fill(rect(-3600, 2150, 7400, 1800, 0), '#3c5a62'); cached('morgue', -2700, -500, 5600, 2700, wallArt, 0.8); };
M.close = () => { fill(rect(-300, -400, 1700, 2900, 0), '#6d8090'); for (const [n, x, y] of [[34, 0, -1], [13, -1, 0], [15, 1, 0], [54, 0, 1], [53, -1, 1], [55, 1, 1], [33, -1, -1], [35, 1, -1], [14, 0, 0]]) at(540 + x * 1107, 180 + y * 943, 0, 4.1, () => front(n)); };
/* ceiling tubes; lit(i) 0..1, i = -3..3 at x = i*620 */
M.tubes = (lit) => { for (let i = -3; i <= 3; i++) { const x = i * 620, k = lit(i); for (const q of [-150, 150]) ln([[x + q, -500], [x + q, 196]], 6, INK, 0); paint(rect(x - 220, 190, 440, 44, 0.4), '#9fb0ba', { sh: 8, lw: 7 }); paint(rect(x - 200, 224, 400, 20, 0.3), mixc('#4a5a62', '#f4fff8', k), { sh: 0, lw: 5 }); if (k > 0.02) { glow(x, 240, 330 * k, '#a8e0d0', 0.7 * k); const c = C(); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 240, 0, 1300); g.addColorStop(0, `rgba(190,240,225,${0.34 * k})`); g.addColorStop(1, 'rgba(190,240,225,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 190, 244); c.lineTo(x + 190, 244); c.lineTo(x + 460, 1300); c.lineTo(x - 460, 1300); c.fill(); c.restore(); } } };
M.exit = (on) => { paint(rect(1950, 226, 220, 82, 0.4), on ? '#ff3a28' : '#8a2a24', { sh: on ? 0 : 6, lw: 7 }); text('EXIT', 2060, 270, 64, on ? '#fff0d8' : '#e8c8b8', { lw: 0 }); if (on) glow(2060, 270, 900, '#ff1a10', on); };
/* one world shot: art, then darkness, then lights */
M.shot = (t, x, y, z, o, live) => O.cam(x, y, z, o.rot || 0, () => { M.wall(); if (o.back) o.back(); O.boil(t); const d = o.dark || 0; O.rim(o.rim || (d > 0.5 ? 'rgba(170,240,225,.5)' : 'rgba(210,250,240,.35)')); live(); O.rim(null); if (d > 0) { const c = C(); c.save(); c.globalCompositeOperation = 'multiply'; if (o.pool != null) { const g = c.createRadialGradient(o.pool, o.poolY || 800, 60, o.pool, o.poolY || 800, o.poolR || 900); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, mixc('#ffffff', '#1a2238', d * 0.6)); g.addColorStop(1, mixc('#ffffff', o.tint || '#080c1c', d)); c.fillStyle = g; } else c.fillStyle = mixc('#ffffff', o.tint || '#080c1c', d); c.fillRect(-3200, -1200, 6800, 4200); c.restore(); } M.tubes(o.lit || (() => 1)); M.exit(o.exit || 0); });
M.flick = (t, i) => (noise(t * 11, i + 5) > 0.7 ? 0.45 : 0.92 + 0.08 * noise(t * 40, i));
/* Hendricks, lying down: head left, body right, base y = 0, 900 long */
M.body = (sheet, o = {}) => {
  const g = '#a9b6ae'; paint(curve([[-250, -6], [-262, -70], [-200, -120], [-60, -128], [200, -112], [420, -96], [440, -4]]), '#8d9c98', { sh: 14, lw: 7 });
  at(-330, -66, -0.05, 1, () => { paint(curve([[-104, -10], [-96, -66], [-30, -90], [60, -70], [84, -10], [50, 44], [-60, 50]]), g, { sh: 14, lw: 7 }); paint(curve([[-112, 6], [-124, -60], [-70, -94], [-40, -80], [-82, -40], [-86, 20], [-60, 48], [-96, 44]]), '#eef0ec', { sh: 6, lw: 5 }); paint(curve([[-14, -80], [6, -122], [28, -82]]), mixc(g, '#8a8a94', 0.2), { sh: 5, lw: 6 }); ln([[-52, -62], [-38, -56], [-24, -64]], 6, INK, 0.4); paint(curve([[-60, -88], [-40, -96], [-24, -86], [-42, -80]]), '#eef0ec', { sh: 2, lw: 4 }); ln([[42, -66], [54, -52], [64, -58]], 6, INK, 0.4); ln([[-20, 10], [10, 16]], 4, '#7c8a86', 0.4); });
  const sx = lerp(-470, -120, sheet); paint(curve([[sx, 4], [sx + 6, -100 - (1 - sheet) * 66], [sx + 60, -150 - (1 - sheet) * 20], [Math.max(sx + 130, -90), -140], [180, -128], [400, -118], [446, -160], [476, -150], [486, 6]]), '#eef4f6', { sh: 22, lw: 8 }); for (let i = 0; i < 4; i++) ln([[-20 + i * 120, -120], [-34 + i * 120, -50], [-20 + i * 120, -6]], 5, '#b9c8d0', 0.6);
};
})();
