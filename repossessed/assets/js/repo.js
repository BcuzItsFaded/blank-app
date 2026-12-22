/* REPOSSESSED cast and sets, built on the rig. Vehicles: side view, nose to the left, origin on the ground. */
(function () {
const O = window.OT, { TAU, INK, K, clamp, lerp, noise, hash, mixc, curve, poly, ell, rect, paint, ln, cap, at, glow, text, eye, mouth, hand, arm, cached } = O;
const C = () => O.ctx();
const R = (O.repo = {});
const fill = (P, col) => { C().fillStyle = col; C().fill(P); };

/* ---------- vehicles ---------- */
const wheel = (x, y, r, spin, white = 1) => at(x, y, 0, 1, () => {
  paint(ell(0, 0, r, r, 0, 16), '#1b1822', { sh: 10, lw: 7 }); if (white) paint(ell(0, 0, r * 0.68, r * 0.68, 0, 16), '#e9e2cf', { sh: 7, dot: 0, lw: 4 });
  paint(ell(0, 0, r * 0.46, r * 0.46, 0, 14), '#aab6c4', { sh: 6, dot: 0, lw: 4 });
  for (let i = 0; i < 5; i++) { const a = spin + (i / 5) * TAU; fill(ell(Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.27, r * 0.08, r * 0.08, 0, 6), INK); } fill(ell(0, 0, r * 0.1), '#e8eef5');
});
/* coffin, side view, centred on its base; open 0..1 */
R.coffin = (x, y, s, open = 0, rot = 0) => at(x, y, rot, s, () => {
  const wood = '#8e3a22';
  if (open > 0.02) { paint(poly([[-170, -76], [172, -76], [150, -104], [-148, -104]]), '#b01f3c', { sh: 8, lw: 5 }); for (let i = 0; i < 7; i++) ln([[-130 + i * 44, -100], [-122 + i * 44, -80]], 4, '#7c0f2a', 0.3); }
  paint(poly([[-184, -72], [186, -72], [166, 0], [-160, 0]], true, 0.6), wood, { sh: 12, lw: 7 });
  ln([[-166, -50], [-40, -44], [60, -52], [170, -48]], 4, '#5e1e12', 0.4); ln([[-156, -24], [-20, -30], [160, -20]], 4, '#5e1e12', 0.4);
  for (const q of [-96, 40]) paint(rect(q, -40, 62, 12, 0.3), '#e0b040', { sh: 3, lw: 3.5 });
  at(-182, -74, -open * 0.85, 1, () => { paint(poly([[0, 0], [370, 0], [336, -30], [30, -30]], true, 0.6), '#a4462a', { sh: 9, lw: 7 }); ln([[40, -20], [190, -14], [320, -22]], 3.5, '#e8a070', 0.3); paint(rect(176, -8, 24, 20, 0.2), '#f2c84a', { sh: 3, lw: 3.5 }); });
  paint(rect(-6, -68, 24, 18, 0.2), '#e0b040', { sh: 3, lw: 3.5 });
});
/* hearse: 900 long. o: tilt (front up, rad), door 0..1, coffin, lid, coffinOut px, lights 0..1, spin, driver */
R.hearse = (x, y, o = {}) => at(x, y, 0, [(o.s || 1), (o.s || 1)], () => at(280, -70, o.tilt || 0, 1, () => at(-280, 70, 0, 1, () => {
  const L = o.lights || 0, body = '#231d2e';
  if (L > 0) { const c = C(); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(-445, 0, -1450, 0); g.addColorStop(0, `rgba(255,250,220,${0.85 * L})`); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-440, -165); c.lineTo(-1500, -430); c.lineTo(-1500, 70); c.lineTo(-440, -115); c.fill(); c.restore(); }
  const B = curve([[-448, -92], [-452, -150], [-430, -182], [-300, -196], [-184, -204], [-150, -262], [-112, -332], [20, -346], [250, -348], [390, -336], [440, -296], [456, -200], [452, -98], [420, -70], [360, -68], [346, -130], [280, -156], [214, -130], [200, -68], [-222, -68], [-234, -130], [-300, -156], [-366, -130], [-380, -68], [-430, -70]], true, 0.6);
  paint(B, body, { sh: 24, lw: 8 });
  ln([[-420, -186], [-300, -190], [-190, -198]], 5, '#8f86a8', 0.3); ln([[-130, -322], [60, -336], [300, -334], [420, -312]], 6, '#8f86a8', 0.3);
  const win = (p) => { const P = poly(p, true, 0.4); paint(P, '#3a4a72', { sh: 6, dot: 0, lw: 6 }); return P; };
  const FW = win([[-168, -212], [-108, -312], [-34, -314], [-34, -212]]); if (o.driver) { const c = C(); c.save(); c.clip(FW); at(-92, -238, -0.05, 0.3, () => R.skullHead(0, 0, 0)); c.restore(); }
  ln([[-150, -230], [-100, -300]], 6, 'rgba(255,255,255,.35)', 0);
  const open = o.door || 0;
  if (open < 0.05) { const W = win([[-4, -212], [-4, -316], [330, -318], [372, -270], [372, -212]]); const c = C(); c.save(); c.clip(W); for (const q of [-4, 300]) paint(curve([[q, -330], [q + 76, -330], [q + 40, -270], [q + 64, -205], [q, -205]]), '#8c1c34', { sh: 8, dot: 0 }); c.restore(); c.stroke(W);
    cap([[96, -232], [140, -224], [178, -262], [196, -270], [214, -262], [250, -224], [292, -232]], 9, '#d8dee8', 4); for (const q of [96, 292]) paint(ell(q, -232, 11), '#d8dee8', { sh: 3, lw: 4 }); }
  else { const I = poly([[-6, -126], [-6, -316], [380, -318], [442, -262], [442, -126]], true, 0.4); paint(I, '#4a0d1e', { sh: 0, lw: 8 }); const c = C(); c.save(); c.clip(I); for (let i = 0; i < 9; i++) ln([[20 + i * 52, -316], [6 + i * 52, -200]], 7, '#6d1830', 0.4); glow(210, -200, 210, '#6a1a2a', 0.6); paint(rect(-10, -146, 470, 30, 0.4), '#2a0610', { sh: 0 }); if (o.coffin !== false) R.coffin(215 + (o.coffinOut || 0), -144, 1.02, o.lid || 0); c.restore();
    const w = 40 + open * 150; paint(poly([[452, -300], [452 + w, -336 - open * 20], [462 + w, -96 + open * 10], [452, -100]], true, 0.6), body, { sh: 12, lw: 8 }); paint(poly([[468, -286], [436 + w, -310 - open * 16], [444 + w, -220], [468, -214]], true, 0.4), '#3a4a72', { sh: 4, dot: 0, lw: 5 }); paint(rect(440 + w * 0.8, -190, 34, 12, 0.2), '#d8dee8', { sh: 2, lw: 3 }); }
  ln([[-442, -118], [-240, -112]], 9, '#cfd6e2', 0.3); ln([[-224, -112], [204, -112]], 9, '#cfd6e2', 0.3);
  for (const [bx, w] of [[-470, 56], [430, 44]]) paint(curve([[bx, -100], [bx + w, -102], [bx + w, -72], [bx, -70]]), '#cfd6e2', { sh: 8, dot: 0, lw: 6 });
  paint(ell(-432, -146, 20, 26), L > 0.05 ? '#fffdf0' : '#8fa0b8', { sh: L > 0 ? 0 : 6, lw: 6 }); if (L > 0) glow(-440, -146, 260 * L, '#fff2c0', 1);
  paint(rect(440, -176, 16, 46, 0.3), '#b8202c', { sh: 3, lw: 4 });
  wheel(-300, -70, 70, o.spin || 0); wheel(280, -70, 70, o.spin || 0);
})));
/* where the hearse's front bumper is, in world space */
R.bumper = (x, y, tilt = 0, s = 1) => { const px = -722, py = -26, c = Math.cos(tilt), sn = Math.sin(tilt); return [x + (280 + px * c - py * sn) * s, y + (-70 + px * sn + py * c) * s]; };
/* tow truck: nose left, boom out the back (right). Boom tip at [392,-432] */
R.truck = (x, y, o = {}) => at(x, y, 0, o.s || 1, () => {
  const col = '#d9902a', t = o.t || 0;
  if (o.lights) { const c = C(); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(-350, 0, -1200, 0); g.addColorStop(0, 'rgba(255,230,160,.6)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-346, -175); c.lineTo(-1250, -380); c.lineTo(-1250, 40); c.lineTo(-346, -130); c.fill(); c.restore(); }
  cap([[40, -200], [250, -350], [392, -432]], 30, '#59657c', 7); cap([[150, -190], [240, -330]], 16, '#59657c', 6); paint(ell(392, -432, 24), '#8b97ad', { sh: 6, lw: 6 }); paint(ell(60, -214, 44), '#3c4356', { sh: 8, lw: 6 });
  for (let i = 0; i < 5; i++) ln([[30 + i * 12, -250], [44 + i * 12, -184]], 4, '#aeb8ca', 0.3);
  paint(poly([[-70, -196], [262, -196], [262, -96], [-70, -96]], true, 0.6), '#7a4a1e', { sh: 14, lw: 7 }); for (let i = 0; i < 6; i++) fill(poly([[-50 + i * 54, -110], [-20 + i * 54, -110], [6 + i * 54, -182], [-24 + i * 54, -182]], true, 0.3), '#f2c430');
  const B = curve([[-348, -96], [-352, -190], [-334, -222], [-276, -232], [-250, -350], [-224, -378], [-90, -382], [-68, -362], [-66, -96], [-110, -90], [-124, -146], [-190, -176], [-256, -146], [-270, -90]], true, 0.5); paint(B, col, { sh: 22, lw: 8 });
  const W = poly([[-254, -246], [-232, -350], [-96, -354], [-96, -246]], true, 0.4); paint(W, '#2c3c60', { sh: 6, dot: 0, lw: 7 }); if (o.driver) { const c = C(); c.save(); c.clip(W); at(-168, -270, 0, 0.42, () => R.earlHead({ eyes: { x: -0.7, lid: 0.3 }, mouth: { open: 6, cv: -2 } })); c.restore(); c.stroke(W); }
  ln([[-236, -262], [-206, -340]], 7, 'rgba(255,255,255,.35)', 0); text('EARL’S REPO', -176, -200, 34, '#2a1608', { lw: 0 }); for (let i = 0; i < 6; i++) fill(ell(-330 + hash(i) * 250, -120 - hash(i + 3) * 90, 5 + hash(i + 7) * 10, 4 + hash(i + 2) * 6), 'rgba(110,40,10,.55)');
  const on = o.flash ? Math.floor(t * 5) % 2 : -1; for (let i = 0; i < 2; i++) { paint(rect(-206 + i * 62, -406, 46, 26, 0.3), on === i ? '#ffd23a' : '#a8641a', { sh: on === i ? 0 : 5, lw: 5 }); if (on === i) glow(-183 + i * 62, -394, 190, '#ff9a10', 0.9); }
  paint(rect(-372, -116, 52, 34, 0.4), '#8b97ad', { sh: 6, lw: 6 }); paint(ell(-338, -164, 15, 20), o.lights ? '#fff6c8' : '#8fa0b8', { sh: 0, lw: 5 }); paint(rect(246, -130, 24, 20, 0.2), '#b8202c', { sh: 2, lw: 4 });
  wheel(-190, -76, 76, o.spin || 0, 0); wheel(150, -76, 76, o.spin || 0, 0);
});
R.chain = (x0, y0, x1, y1, sag = 0, hook = true) => { const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 26)); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag, x2 = lerp(x0, x1, k + 0.02), y2 = lerp(y0, y1, k + 0.02) + Math.sin((k + 0.02) * Math.PI) * sag, a = Math.atan2(y2 - y, x2 - x); at(x, y, a, 1, () => { const c = C(); c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.ellipse(0, 0, 18, i % 2 ? 3 : 11, 0, 0, TAU); c.stroke(); c.strokeStyle = '#b4bfd0'; c.lineWidth = 5; c.stroke(); }); } if (hook) cap([[x1, y1], [x1 + 8, y1 + 26], [x1 - 14, y1 + 34], [x1 - 22, y1 + 14]], 9, '#b4bfd0', 4); };

/* ---------- EARL ---------- feet at origin, about 690 tall */
R.earlHead = (p = {}) => {
  const pale = p.pale || 0, skin = mixc('#e3a57a', '#cfd3c4', pale), dk = mixc('#b8744e', '#98a096', pale), tn = (p.turn || 0) * 28, m = p.mouth || {}, op = m.open || 0, jaw = op * 0.45;
  for (const q of [-1, 1]) paint(ell(q * 112 - tn * 0.4, 0, 24, 34), skin, { sh: 6, dot: 0 });
  const H = curve([[-104, -96], [0, -122], [104, -96], [108, 0], [100, 78], [78, 152 + jaw], [0, 178 + jaw], [-78, 152 + jaw], [-100, 78], [-108, 0]]); paint(H, skin, { lw: 8, sh: 20 });
  const c = C(); c.save(); c.clip(H); c.fillStyle = 'rgba(80,50,45,.3)'; for (let i = 0; i < 90; i++) { const x = (hash(i) - 0.5) * 200 + tn * 0.6, y = 62 + hash(i + 200) * (110 + jaw); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); } c.restore();
  for (const q of [-1, 1]) paint(curve([[q * 112, -70], [q * 82, -68], [q * 84, 30], [q * 104, 44], [q * 116, -10]]), '#4a2c1c', { sh: 6, dot: 0, lw: 5 });
  const e = p.eyes || {}, sz = e.size || 1, lid = e.lid ?? 0.28;
  for (const q of [-1, 1]) { const x = q * 46 + tn, y = -30; fill(ell(x, y + 14, 36, 36), dk); eye(x, y, 30 * sz, 33 * sz, e.x || 0, e.y || 0, e.pr || 11, clamp(lid + (q > 0 ? e.sq || 0 : 0)), dk, { iris: '#2a3c4a' }); }
  const b = p.brow || {}; for (const q of [-1, 1]) { const y = -74 - (b.y || 0) - (q > 0 ? b.d || 0 : 0), a = (b.a || 0) * q; cap([[q * 16 + tn, y + a], [q * 48 + tn, y - 6], [q * 80 + tn, y - a + 4]], 17, '#4a2c1c', 3); }
  mouth(tn * 1.1, 108 + (m.y || 0), m.w || 52, op, m.cv ?? -4, { teeth: m.teeth ?? 'top', tcol: '#eadfb4' });
  paint(curve([[-80 + tn, 96], [-52 + tn, 70], [tn, 62], [52 + tn, 70], [80 + tn, 96], [46 + tn, 88], [tn, 96], [-46 + tn, 88]]), '#5a3620', { sh: 8, lw: 6 });
  paint(curve([[tn * 1.4 - 12, -20], [tn * 1.4 + 12, -20], [tn * 1.5 + 26, 40], [tn * 1.5 + 10, 62], [tn * 1.5 - 10, 62], [tn * 1.5 - 26, 40]]), mixc('#dd8a64', '#c2c4b6', pale), { sh: 8, dot: 0, lw: 6 });
  if (p.pick !== false) { const w = Math.sin((p.pt || 0) * 7) * 7; cap([[30 + tn, 112 + jaw * 0.2], [118 + tn, 116 + w]], 7, '#e8c888', 4); }
  const cy = p.capY || 0; at(tn * 0.3, cy, p.capR || 0, 1, () => { paint(curve([[-112, -88], [-104, -170], [-40, -204], [50, -202], [106, -166], [112, -88], [0, -100]]), '#b83430', { sh: 18, lw: 8 }); paint(curve([[-52, -106], [-46, -172], [46, -174], [54, -106]]), '#efe6d2', { sh: 6, dot: 0, lw: 5 }); at(0, -136, 0, [p.flip || 1, 1], () => text('REPO', 0, 0, 42, '#2a1020', { lw: 0 })); paint(curve([[-116, -90], [0, -108], [118, -90], [136 + tn, -66], [0, -84], [-132 + tn, -66]]), '#8c2224', { sh: 8, lw: 7 }); });
  for (let i = 0; i < 4 * (p.sweat || 0); i++) { const q = i % 2 ? 1 : -1, d = ((p.st || 0) * 0.6 + i * 0.29) % 1; at(q * (88 + i * 5) + tn * 0.4, -60 + d * 140, 0, 0.9 * Math.min(1, d * 5) * (1 - Math.max(0, d - 0.8) * 5), () => paint(curve([[0, -18], [11, 6], [0, 15], [-11, 6]]), '#a6e4ff', { sh: 0, lw: 4 })); }
};
R.earl = (p) => at(p.x, p.y, p.rot || 0, [(p.s || 1) * (p.flip || 1) * (2 - (p.sq || 1)), (p.s || 1) * (p.sq || 1)], () => {
  const skin = mixc('#e3a57a', '#cfd3c4', p.pale || 0), jk = '#4f6a4a', w = p.walk;
  if (!p.nolegs) for (const q of [-1, 1]) { const a = w == null ? 0 : Math.sin(w * TAU + (q > 0 ? Math.PI : 0)), l = w == null ? 0 : Math.max(0, Math.cos(w * TAU + (q > 0 ? Math.PI : 0))), fx = q * 40 + a * 70 + (p.kick || 0) * q * 30, fy = -16 - l * 40 - (p.kick || 0) * (q > 0 ? 40 : 0); cap([[q * 34, -190], [q * 40 + a * 46, -104 - l * 16], [fx, fy - 8]], 46, '#38466a'); paint(curve([[fx - 30, fy + 16], [fx - 26, fy - 22], [fx + 14, fy - 18], [fx + 52, fy + 2], [fx + 52, fy + 16]]), '#3b2a1c', { sh: 6, dot: 0 }); }
  const by = w == null ? 0 : -Math.abs(Math.sin(w * TAU)) * 14;
  at(0, by, p.lean || 0, 1, () => {
    const T = curve([[-70, -402], [0, -420], [70, -402], [106, -310], [96, -196], [60, -166], [0, -162], [-60, -166], [-96, -196], [-106, -310]]); paint(T, jk, { lw: 8, sh: 18 });
    paint(poly([[-26, -410], [26, -410], [8, -330], [-8, -330]]), '#c9c2ae', { sh: 4 }); ln([[0, -330], [0, -170]], 6); paint(rect(30, -330, 62, 30, 0.4), '#efe6d2', { sh: 4, lw: 4.5 }); at(61, -314, 0, [p.flip || 1, 1], () => text('EARL', 0, 0, 24, '#8a2a2a', { lw: 0 })); paint(rect(-98, -214, 196, 20, 0.4), '#2a1c14', { sh: 4 }); paint(rect(-16, -218, 32, 26, 0.3), '#d8b24a', { sh: 3, lw: 4 });
    const doArm = (q, h) => { if (!h) return; arm(q * 82, -370, h.x, h.y, h.b ?? q * 34, 46, jk); if (h.habs) h.habs(); if (h.hold) at(h.x, h.y, 0, 1, h.hold); hand(h.x, h.y, h.a || 0, h.pose || 'fist', skin, 1.14, { flip: q > 0 ? -1 : 1 }); if (h.over) h.over(); };
    if (p.L?.back) doArm(-1, p.L); if (p.R?.back) doArm(1, p.R);
    const hd = p.head || {}; at(hd.x || 0, -548 + (hd.y || 0), hd.r || 0, 1, () => R.earlHead(p));
    if (p.L && !p.L.back) doArm(-1, p.L); if (p.R && !p.R.back) doArm(1, p.R);
  });
});
R.clipboard = (a = 0) => at(0, -36, a, 1, () => { paint(rect(-60, -80, 120, 158, 0.6), '#a8743e', { sh: 8, lw: 6 }); paint(rect(-48, -62, 96, 128, 0.4), '#f2ecd8', { sh: 4, dot: 0, lw: 3 }); paint(rect(-22, -90, 44, 22, 0.3), '#9aa6b8', { sh: 4, lw: 5 }); for (let i = 0; i < 5; i++) ln([[-36, -36 + i * 18], [34 - (i % 2) * 16, -36 + i * 18]], 4, '#8a8478', 0); text('OVERDUE', 2, 44, 27, '#c4152c', { lw: 0, rot: -0.2 }); });
R.flashlight = (a, beam = 1) => at(0, 0, a, 1, () => { if (beam > 0) { const c = C(); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(30, 0, 720, 0); g.addColorStop(0, `rgba(255,240,170,${0.62 * beam})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(56, -20); c.lineTo(760, -190); c.lineTo(760, 190); c.lineTo(56, 20); c.fill(); c.restore(); } paint(rect(-44, -16, 76, 32, 0.3), '#59657c', { sh: 6, lw: 6 }); paint(poly([[30, -18], [56, -28], [56, 28], [30, 18]], true, 0.3), '#aeb8ca', { sh: 6, lw: 6 }); paint(ell(57, 0, 8, 27), '#fff8c8', { sh: 0, lw: 4 }); });

/* ---------- the chauffeur ---------- */
R.skullHead = (op = 0, tn = 0, tip = 0) => {
  const bone = '#e9dfbe';
  paint(curve([[-60, 70], [-52 + tn, 130 + op], [tn, 146 + op], [52 + tn, 130 + op], [60, 70], [0, 96]]), bone, { sh: 8, lw: 7 });
  paint(curve([[-98, -60], [-60, -118], [0, -128], [60, -118], [98, -60], [100, 10], [72, 52], [58 + tn, 92], [-58 + tn, 92], [-72, 52], [-100, 10]]), bone, { sh: 18, lw: 8 });
  for (const q of [-1, 1]) { fill(ell(q * 40 + tn, -6, 31, 36), '#120a18'); glow(q * 40 + tn, -4, 62, '#5cff7a', 0.75); fill(ell(q * 38 + tn, -2, 8, 8), '#eaffd8'); }
  fill(poly([[tn, 30], [tn - 14, 58], [tn - 2, 54]]), INK); fill(poly([[tn + 3, 30], [tn + 16, 56], [tn + 4, 54]]), INK);
  for (let i = -3; i <= 3; i++) { ln([[i * 16 + tn, 74], [i * 16 + tn, 100]], 5, INK, 0); ln([[i * 15 + tn, 102 + op], [i * 15 + tn, 122 + op]], 5, INK, 0); } ln([[-54 + tn, 88], [54 + tn, 88]], 5);
  at(tip * 26, -tip * 52, tip * 0.34, 1, () => { paint(curve([[-118, -96], [-124, -160], [-50, -190], [50, -190], [124, -160], [118, -96]]), '#232133', { sh: 16, lw: 8 }); paint(curve([[-108, -104], [0, -118], [108, -104], [106, -78], [0, -92], [-106, -78]]), '#3a3652', { sh: 6, lw: 6 }); paint(curve([[-104, -80], [0, -94], [104, -80], [130, -46], [0, -66], [-130, -46]]), '#14101c', { sh: 6, lw: 7 }); ln([[-90, -58], [-30, -68]], 5, 'rgba(255,255,255,.5)', 0); paint(ell(0, -136, 24, 27), '#e0b040', { sh: 6, lw: 5 }); text('✦', 0, -135, 34, '#5a3a0a', { lw: 0, font: 'serif' }); });
};
R.chauffeur = (p) => at(p.x, p.y, 0, p.s || 1, () => {
  paint(curve([[-90, 150], [-210, 200], [-260, 330], [-280, 640], [280, 640], [260, 330], [210, 200], [90, 150], [0, 140]]), '#232133', { sh: 24, lw: 9 }); paint(poly([[-48, 160], [48, 160], [30, 330], [-30, 330]]), '#e8e2d0', { sh: 6 }); paint(poly([[-12, 186], [12, 186], [24, 300], [0, 336], [-24, 300]]), '#14101c', { sh: 3 });
  for (const q of [-1, 1]) { paint(poly([[q * 46, 162], [q * 130, 190], [q * 70, 300], [q * 108, 330], [q * 30, 470]], true, 1), '#332f48', { sh: 8 }); for (let i = 0; i < 3; i++) paint(ell(q * 92, 390 + i * 70, 16), '#e0b040', { sh: 4, lw: 5 }); }
  cap([[0, 100], [0, 170]], 40, '#cfc39c'); at(0, 0, p.r || 0, 1, () => R.skullHead(p.open || 0, (p.turn || 0) * 20, p.tip || 0));
  if (p.front) p.front();
});

/* ---------- weather ---------- screen space */
R.rain = (t, a = 1, slant = -0.18, ground = 0) => { const c = C(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; for (let i = 0; i < 170; i++) { const far = i % 3 === 0, v = far ? 1900 : 2900, len = far ? 46 : 84, y = ((hash(i + 40) * 2200 + t * v) % 2200) - 180, x = ((hash(i) * 1500 + y * slant) % 1500 + 1500) % 1500 - 200; c.strokeStyle = `rgba(200,225,255,${a * (far ? 0.2 : 0.38)})`; c.lineWidth = far ? 2.5 : 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * slant, y + len); c.stroke(); } if (ground) for (let i = 0; i < 26; i++) { const k = (t * 2.3 + hash(i + 7)) % 1, x = hash(i + Math.floor(t * 2.3 + hash(i + 7)) * 31) * 1080, y = ground + hash(i + 90) * 420; c.strokeStyle = `rgba(210,230,255,${a * 0.5 * (1 - k)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 6 + k * 30, 2 + k * 8, 0, 0, TAU); c.stroke(); } c.restore(); };
R.fog = (t, y, a = 0.5, col = '#5a6a9a') => { for (let i = 0; i < 8; i++) glow(((i * 330 + t * (24 + i * 7)) % 2600) - 500, y + Math.sin(t * 0.7 + i) * 30, 330, col, a); };

/* repeat a 3000-wide set sideways and carry its ground down, so no camera sees an edge */
const tiled = (ground, f) => { const c = C(); c.fillStyle = ground; c.fillRect(-4000, 2090, 9000, 1500); for (const q of [-1, 1, 0]) { c.save(); c.translate(q * 2996, 0); f(); c.restore(); } };
/* ---------- sets ---------- ground line y = 1200 */
R.alley = () => tiled('#1a1c30', () => cached('alley', -900, -500, 3000, 2600, () => {
  paint(rect(-920, -520, 3040, 1720), '#1d2347', { lw: 0, sh: 0 });
  [[-880, 40, 560, '#2e2a52'], [-300, 260, 420, '#36305a'], [140, -60, 620, '#2a2a50'], [780, 180, 460, '#38325c'], [1260, -10, 800, '#2c2850']].forEach(([x, y, w, col], k) => { paint(rect(x, y, w, 1210 - y, 2), col, { sh: 16, lw: 8, dot: 0 }); paint(rect(x - 16, y - 24, w + 32, 34), '#4a406c', { sh: 6 }); for (let r = 0; r < 7; r++) for (let i = 0; i < Math.floor(w / 150); i++) { const wy = y + 70 + r * 150; if (wy > 900) continue; const lit = hash(k * 31 + r * 7 + i) > 0.84; paint(rect(x + 46 + i * 150, wy, 66, 92, 1), lit ? '#e8b850' : '#10142c', { sh: 6, dot: 0, lw: 6 }); ln([[x + 79 + i * 150, wy], [x + 79 + i * 150, wy + 92]], 5, INK, 0); } for (let j = 0; j < 46; j++) { const bx = x + 20 + hash(j + k * 50) * (w - 80), by = y + 40 + hash(j + 9 + k) * (1100 - y - 60); ln([[bx, by], [bx + 40, by]], 4, 'rgba(10,8,24,.55)', 0); } });
  for (let i = 0; i < 4; i++) { paint(rect(-240, 420 + i * 170, 260, 16), '#14101e', { sh: 0, lw: 4 }); for (let j = 0; j < 7; j++) ln([[-232 + j * 40, 370 + i * 170], [-232 + j * 40, 420 + i * 170]], 5, '#14101e', 0); ln([[-240, 372 + i * 170], [20, 372 + i * 170]], 6, '#14101e', 0); }
  paint(poly([[1440, 990], [1680, 990], [1660, 1196], [1460, 1196]]), '#2f5a50', { sh: 14 }); paint(rect(1424, 968, 272, 30), '#3f7466', { sh: 6 });
  paint(rect(-920, 1196, 3040, 920), '#1a1c30', { sh: 0, lw: 8 }); paint(rect(-920, 1196, 3040, 26), '#4a4a68', { sh: 6, lw: 5 }); for (let i = 0; i < 70; i++) { const x = -900 + hash(i) * 2960, y = 1250 + hash(i + 3) * 700; ln([[x, y], [x + 30 + hash(i + 5) * 60, y]], 4, 'rgba(140,150,200,.25)', 0); } for (let i = 0; i < 9; i++) paint(ell(-760 + i * 330 + hash(i) * 90, 1290 + hash(i + 8) * 260, 130, 26, 0, 14), '#2c3c6c', { sh: 0, lw: 0 });
}, 1));
R.streetlight = (x, t) => { const f = noise(t * 14, 6) > 0.55 ? 0.2 : 0.9 + 0.1 * noise(t * 40, 7); cap([[x, 1200], [x, 330], [x + 30, 270], [x + 130, 262]], 24, '#2a2c44', 7); paint(poly([[x + 108, 248], [x + 196, 248], [x + 220, 300], [x + 86, 300]]), '#3a3d5c', { sh: 8 }); paint(ell(x + 153, 304, 48, 18), mixc('#4a4a5a', '#fff2b0', f), { sh: 0, lw: 5 }); const c = C(); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 310, 0, 1230); g.addColorStop(0, `rgba(255,215,130,${0.42 * f})`); g.addColorStop(1, 'rgba(255,215,130,0.02)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 106, 306); c.lineTo(x + 200, 306); c.lineTo(x + 520, 1240); c.lineTo(x - 220, 1240); c.fill(); c.restore(); glow(x + 153, 306, 260 * f, '#e0a030', 0.8); return f; };
R.road = () => tiled('#3a2a2e', () => cached('road', -900, -500, 3000, 2600, () => {
  const c = C(), g = c.createLinearGradient(0, -200, 0, 1200); g.addColorStop(0, '#0e1230'); g.addColorStop(1, '#35306a'); c.fillStyle = g; c.fillRect(-900, -500, 3000, 1720);
  glow(980, 330, 330, '#6a70b0', 0.8); paint(ell(980, 330, 96, 96, 0, 18), '#e6e8c8', { sh: 22, lw: 0 }); for (const [x, y, w] of [[720, 300, 330], [1180, 400, 260], [200, 190, 400], [-500, 330, 380], [1700, 250, 340]]) paint(curve([[x - w / 2, y + 20], [x - w / 4, y - 24], [x, y], [x + w / 4, y - 34], [x + w / 2, y + 16], [x, y + 44]]), '#242458', { sh: 0, lw: 0 });
  paint(curve([[-920, 960], [-500, 860], [-100, 950], [400, 850], [900, 960], [1500, 840], [2120, 950], [2120, 1230], [-920, 1230]]), '#1b1a40', { sh: 0, lw: 6 });
  const tree = (x, s, k) => at(x, 1140, 0, s, () => { const col = '#0d0b20'; cap([[0, 40], [-8, -180], [6, -330]], 38, col, 0); [[-8, -170, -150, -300], [2, -240, 140, -380], [4, -320, -90, -470], [0, -300, 70, -500]].forEach(([a, b, d, e], i) => { cap([[a, b], [(a + d) / 2 + 20 * (hash(k + i) - 0.5), (b + e) / 2], [d, e]], 16, col, 0); cap([[(a + d) / 2, (b + e) / 2], [(a + d) / 2 + (d > 0 ? 80 : -80), (b + e) / 2 - 20]], 8, col, 0); }); });
  for (let i = 0; i < 9; i++) tree(-800 + i * 340 + hash(i) * 110, 0.7 + hash(i + 2) * 0.6, i);
  paint(rect(-920, 1190, 3040, 930), '#3a2a2e', { sh: 0, lw: 8 }); paint(rect(-920, 1190, 3040, 30), '#565070', { sh: 4, lw: 4 });
  for (const y of [1262, 1420]) { cap([[-900, y], [-300, y + 12], [400, y - 8], [1100, y + 10], [2100, y]], 30, '#22161c', 0); ln([[-900, y - 20], [-300, y - 8], [400, y - 28], [1100, y - 10], [2100, y - 20]], 5, '#6a5460', 0.5); }
  for (let i = 0; i < 90; i++) fill(ell(-900 + hash(i) * 2960, 1230 + hash(i + 3) * 640, 5 + hash(i + 5) * 16, 3 + hash(i + 6) * 7), hash(i) > 0.5 ? '#5a4048' : '#22161c');
  for (let i = 0; i < 7; i++) paint(ell(-700 + i * 420, 1330 + hash(i + 8) * 200, 120, 22, 0, 14), '#38406c', { sh: 0, lw: 0 });
}, 1));
})();
