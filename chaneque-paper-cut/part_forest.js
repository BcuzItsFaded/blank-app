// ---------------- the forest engine: parallax layers, path, river, rays, fireflies ----------------
const gl = (gg, x, y, r, col, a) => glow(x, y, r, col, a, gg);
const mixc = (a, b, u) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * u)).join(',')})`; };
function arcs(gg, x, y, t, t0, o = {}) { for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.col || '#f0e3c4'; gg.globalAlpha = (1 - ph) * .8; gg.lineWidth = 7 * (1 - ph) + 2; gg.beginPath(); gg.arc(x, y, r, o.a0 ?? -2.4, o.a1 ?? -.7); gg.stroke(); gg.restore(); } }
const SKY = {
  morn: ['#0f2d2c', '#3a6e58', '#b9c88a'], dusk: ['#0b1d2c', '#2a5a58', '#e0a45c'], night: ['#040a1c', '#0d2a38', '#1e4442'], moon: ['#050c22', '#123246', '#2a5a56']
};
const FOG = { morn: '168,200,150', dusk: '210,160,100', night: '30,70,80', moon: '40,90,110' };
const GRD = { morn: ['#6f9a58', '#4a7a44', '#2e5a36'], dusk: ['#5a7a4a', '#3a5a3c', '#22402c'], night: ['#1a3a34', '#12302c', '#0a2220'], moon: ['#22463e', '#183a34', '#0e2a26'] };
function trunkRow(gg, t, layer, n, base, sc, a, par, cam, mode, seed, o = {}) {
  for (let k = 0; k < n; k++) {
    const x0 = (k + .5) / n * (W + 400) - 200 + (rnd(k, seed) - .5) * (W / n) * .8, x = x0 - cam * par + (o.shift || 0), v = Math.floor(rnd(k, seed + 3) * 3), s = sc * (.85 + rnd(k, seed + 4) * .35);
    if (x < -300 || x > W + 300) continue; put(gg, K.trk[v], mul(Tm(x, base + (rnd(k, seed + 5) - .5) * 14), mul(R((rnd(k, seed + 6) - .5) * .03), S(rnd(k, seed + 7) > .5 ? s : -s, s))), { shadow: layer > 1 ? .6 : 0, alpha: a });
  }
}
function pathPts(o, t) {      // the trail: centre line and width from the horizon (y=640) to the foreground
  const n = 18, L = [], Rr = [], tw = o.twist || 0;
  for (let i = 0; i <= n; i++) { const u = i / n, y = 640 + (1090 - 640) * u, w = 30 + 820 * u ** 1.5, cx = (o.px ?? 900) + (o.bend ?? 0) * (1 - u) ** 1.4 * 300 + Math.sin(u * 6 + st(t) * 1.3) * 240 * tw * u + Math.sin(u * 11 - st(t) * 2.1) * 90 * tw; L.push([cx - w / 2, y]); Rr.push([cx + w / 2, y]); }
  return { L, R: Rr, cx: u => { const uu = Math.max(0, Math.min(1, u)); const i = Math.round(uu * n); return (L[i][0] + Rr[i][0]) / 2; } };
}
function riverPts(o, t) {
  const n = 24, A = [], B = [];
  for (let i = 0; i <= n; i++) { const s = i / n, y = 650 + 440 * s, w = 80 + 1900 * s ** 1.4, cx = (o.rx ?? 1200) - 520 * s + 160 * Math.sin(s * 4.2 + .6) * (1 - s * .3); A.push([cx - w / 2, y]); B.push([cx + w / 2, y]); }
  return { A, B, s2y: s => 650 + 440 * s, cxAt: s => (o.rx ?? 1200) - 520 * s + 160 * Math.sin(s * 4.2 + .6) * (1 - s * .3), wAt: s => 80 + 1900 * s ** 1.4 };
}
function forest(gg, t, o = {}) {
  const mode = o.mode || 'morn', [c0, c1, c2] = SKY[mode], cam = o.cam || 0, gcol = GRD[mode], fog = FOG[mode], ts = st(t);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); const sg = gg.createLinearGradient(0, 0, 0, 700); sg.addColorStop(0, c0); sg.addColorStop(.6, c1); sg.addColorStop(1, c2); gg.fillStyle = sg; gg.fillRect(0, 0, W, H); gg.restore();
  if (mode === 'moon' || mode === 'night') { put(gg, K.moon, mk(1480 - cam * .05, 170, 1.5), { shadow: 0, alpha: .9 }); gl(gg, 1480 - cam * .05, 170, 520, 'rgba(160,210,255,1)', .35); }
  gl(gg, 960 - cam * .1, 640, 1100, `rgba(${fog},1)`, mode === 'morn' ? .55 : .4);
  // far layer
  trunkRow(gg, t, 0, 12, 650, .5, .6, .12, cam, mode, 11); wash(gg, .25, fog);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = gcol[0]; gg.fillRect(0, 650, W, 460); gg.restore();
  wash(gg, 0, fog);
  trunkRow(gg, t, 1, 7, 770, .82, .86, .38, cam, mode, 21);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); { const gr = gg.createLinearGradient(0, 770, 0, 1080); gr.addColorStop(0, gcol[1]); gr.addColorStop(1, gcol[2]); gg.fillStyle = gr; gg.fillRect(0, 770, W, 320); } gg.restore();
  // river
  if (o.river) {
    const r = riverPts(o.river, t), wt = o.river.col || ['#2c8088', '#16444f']; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
    gg.fillStyle = 'rgba(30,50,36,.9)'; gg.beginPath(); r.A.forEach(([x, y], i) => i ? gg.lineTo(x - 36 * (y - 640) / 440, y) : gg.moveTo(x - 4, y)); for (let i = r.B.length - 1; i >= 0; i--) gg.lineTo(r.B[i][0] + 36 * (r.B[i][1] - 640) / 440, r.B[i][1]); gg.closePath(); gg.fill();
    const wg = gg.createLinearGradient(0, 650, 0, 1090); wg.addColorStop(0, wt[0]); wg.addColorStop(1, wt[1]); gg.fillStyle = wg; gg.beginPath(); r.A.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); for (let i = r.B.length - 1; i >= 0; i--) gg.lineTo(...r.B[i]); gg.closePath(); gg.fill();
    gg.clip();
    for (let j = 0; j < 11; j++) { const u = (j + .5) / 11 * 1.8 - .9, sp = .06 + (j % 3) * .02, s0 = (ts * sp + j * .213) % 1, s1 = Math.min(1, s0 + .18 + (j % 2) * .06); gg.fillStyle = `rgba(190,240,230,${.16 + .08 * (j % 3)})`; gg.beginPath();
      for (let i = 0; i <= 8; i++) { const s = s0 + (s1 - s0) * i / 8, w = r.wAt(s), x = r.cxAt(s) + u * w * .46 + Math.sin(s * 30 + j + ts * 1.6) * 6 * s, y = r.s2y(s); i ? gg.lineTo(x, y - 2 - 8 * s) : gg.moveTo(x, y - 2 - 8 * s); }
      for (let i = 8; i >= 0; i--) { const s = s0 + (s1 - s0) * i / 8, w = r.wAt(s), x = r.cxAt(s) + u * w * .46 + Math.sin(s * 30 + j + ts * 1.6) * 6 * s, y = r.s2y(s); gg.lineTo(x, y + 2 + 8 * s); } gg.closePath(); gg.fill(); }
    for (let k = 0; k < 16; k++) { const s = .1 + .85 * ((rnd(k, 3) + ts * .05) % 1), u = rnd(k, 4) * 1.6 - .8, x = r.cxAt(s) + u * r.wAt(s) * .46, y = r.s2y(s), a = Math.max(0, Math.sin(ts * 5 + k * 2)); gg.fillStyle = `rgba(255,255,240,${.7 * a})`; gg.fillRect(x - 2 - 6 * s, y, 4 + 12 * s, 2 + 2 * s); }
    gg.restore();
  }
  if (o.path) { const p = pathPts(o.path, t); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); const pg = gg.createLinearGradient(0, 640, 0, 1090); pg.addColorStop(0, '#9a8a5a'); pg.addColorStop(1, '#c9a96a'); gg.fillStyle = pg; gg.beginPath(); p.L.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); for (let i = p.R.length - 1; i >= 0; i--) gg.lineTo(...p.R[i]); gg.closePath(); gg.fill();
    gg.fillStyle = 'rgba(80,56,30,.35)'; for (let i = 2; i < p.L.length; i += 2) { const u = i / 18, w = (p.R[i][0] - p.L[i][0]); for (const k of [-.3, .1, .32]) { gg.beginPath(); gg.ellipse((p.L[i][0] + p.R[i][0]) / 2 + k * w, p.L[i][1] + 6, w * .06 + 2, w * .018 + 1, 0, 0, 7); gg.fill(); } }
    gg.restore(); if (o.pathTufts !== false) for (let i = 1; i < p.L.length; i += 1) { const u = i / 18, s = .35 + u * 1.1; for (const [pt, d] of [[p.L[i], -1], [p.R[i], 1]]) put(gg, K.fern, mul(Tm(pt[0] + d * 6 * s, pt[1] + 4), S(d * s * .55, s * .5)), { shadow: 0, alpha: .95 }); } }
  // near ground + flanking trunks
  for (const [nx, nv] of [[40, 0], [330, 1], [1620, 2], [1900, 0]]) put(gg, K.trk[nv], mul(Tm(nx - cam * .85, 1030), S(nx > 900 ? -1.3 : 1.3, 1.3)), { shadow: .6 });
  if (o.river) { for (const [s, side, sc] of [[.6, -1, .9], [.8, 1, 1.1], [.93, -1, 1.5], [.45, 1, .6]]) { const r = riverPts(o.river, t), x = r.cxAt(s) + side * (r.wAt(s) * .5 + 50 * sc) - cam * .5, y = r.s2y(s) + 10; put(gg, K.rock, mul(Tm(x, y), S(sc * (1 + s), sc * (1 + s) * .9)), { shadow: .6 }); put(gg, K.reed, mul(Tm(x + side * 60 * sc, y), mul(R(Math.sin(ts * 1.2 + s * 9) * .05), S(sc * (1.2 + s)))), { shadow: .3 }); } }
  // ferns & flowers in front
  for (let k = 0; k < (o.ferns ?? 9); k++) { const x = ((k + .5) / (o.ferns ?? 9) * (W + 300) - 150 - cam * 1.1 + (rnd(k, 9) - .5) * 120), y = 1040 + rnd(k, 10) * 60, s = 1.1 + rnd(k, 11) * .9; put(gg, K.fern, mul(Tm(x, y), mul(R(Math.sin(ts * 1.3 + k) * .03), S(k % 2 ? s : -s, s))), { shadow: .6 }); }
  if (o.flowers) for (let k = 0; k < o.flowers; k++) { const x = rnd(k, 41) * W, y = 960 + rnd(k, 42) * 90, bl = o.bloom == null ? 1 : Math.max(0, Math.min(1, (o.bloom - (rnd(k, 43) * .3)) / .5)); if (bl > 0) put(gg, K.fl[k % 4], mul(Tm(x, y), S(.9 * bl, .9 * bl)), { shadow: .5, alpha: bl }); }
  // canopy overhang
  if (o.canopy !== false) for (let k = 0; k < 9; k++) { const x = (k / 8) * (W + 200) - 100 - cam * .9 + Math.sin(ts * .8 + k) * 12, y = -40 + (k % 3) * 30 + Math.sin(ts * 1.1 + k * 2) * 6, s = 1.5 + (k % 4) * .3; put(gg, k % 3 ? K.lfA : K.lfB, mul(Tm(x, y), mul(R(Math.sin(ts * .9 + k) * .02), S(k % 2 ? s : -s, s))), { shadow: .5, alpha: 1 }); }
  // light
  if (o.rays !== false) { const ra = o.rays ?? (mode === 'morn' ? .17 : mode === 'dusk' ? .13 : .1); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 5; k++) { const x0 = 300 + k * 330 - cam * .3 + Math.sin(ts * .5 + k) * 30, w = 70 + (k % 2) * 40, gr = gg.createLinearGradient(x0, 0, x0 + 380, 1000); gr.addColorStop(0, `rgba(${mode === 'moon' || mode === 'night' ? '150,200,255' : '255,235,170'},${ra * (.7 + .3 * Math.sin(ts * 1.2 + k * 2))})`); gr.addColorStop(1, 'rgba(255,235,170,0)'); gg.fillStyle = gr; gg.beginPath(); gg.moveTo(x0, 0); gg.lineTo(x0 + w, 0); gg.lineTo(x0 + w + 380, 1000); gg.lineTo(x0 + 380 - w * .3, 1000); gg.closePath(); gg.fill(); } gg.restore(); }
  if (mode === 'dusk' || mode === 'night' || mode === 'moon' || o.flies) for (let k = 0; k < (o.flies ?? 26); k++) { const x = (rnd(k, 51) * W + Math.sin(ts * .6 + k * 3) * 60 - cam * .5 + W * 2) % W, y = 400 + rnd(k, 52) * 520 + Math.sin(ts * .9 + k) * 30, a = Math.max(0, Math.sin(ts * 1.6 + k * 1.7)); gl(gg, x, y, 18 + 14 * a, 'rgba(230,255,140,1)', .8 * a); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(250,255,200,${a})`; gg.beginPath(); gg.arc(x, y, 2.4, 0, 7); gg.fill(); gg.restore(); }
  if (o.river && !o.noRings) riverRings(gg, t, o.river, [[.55, -.3], [.75, .35], [.4, .2]]);
  if (o.life !== false) lifeLayer(gg, t, mode, cam, o);
  if (o.mist !== 0) { for (let k = 0; k < 5; k++) gl(gg, (k * 520 + ts * 14 - cam * .4) % (W + 400) - 100, 700 + (k % 2) * 140, 560, `rgba(${fog},1)`, (o.mist ?? .22) * (mode === 'morn' ? 1 : .6)); }
  if (mode === 'dusk') wash(gg, .08, '40,10,30'); if (mode === 'night') wash(gg, .12, '0,6,20');
}

function lifeLayer(gg, t, mode, cam, o = {}) {      // falling leaves, butterflies, pollen, river rings, embers: things that are always moving
  const ts = st(t);
  if (o.leaves !== false) for (let k = 0; k < 16; k++) { const per = 9 + rnd(k, 61) * 6, q = ((ts + rnd(k, 62) * per) % per) / per, x = (rnd(k, 63) * (W + 300) - 150 + Math.sin(q * 11 + k) * 90 + q * 120 - cam * .7 + W * 2) % (W + 300) - 100, y = -40 + q * 1150; put(gg, K.leaf1[k % 4], mul(Tm(x, y), mul(R(q * 14 * (k % 2 ? 1 : -1) + Math.sin(ts * 2 + k) * .6), S(.9 + rnd(k, 64) * .8, (.9 + rnd(k, 64) * .8) * (.5 + .5 * Math.abs(Math.cos(q * 18 + k)))))), { shadow: 0, alpha: .95 * Math.min(1, q * 8) * Math.min(1, (1 - q) * 8) }); }
  if (mode === 'morn' || mode === 'dusk') for (let k = 0; k < 3; k++) { const px = 300 + k * 600 + Math.sin(ts * .5 + k * 2) * 260 + Math.sin(ts * 1.7 + k) * 40 - cam * .5, py = 600 + k * 70 + Math.sin(ts * .7 + k * 3) * 120 + Math.sin(ts * 2.3 + k) * 25, fl = Math.abs(Math.cos(ts * 11 + k * 2)); for (const d of [-1, 1]) put(gg, K.fly[k % 3], mul(Tm(px, py), mul(R(Math.sin(ts * .7 + k) * .3), S(d * (.5 + .55 * fl), .7))), { shadow: .3, alpha: .95 }); }
  if (o.pollen !== false) motes(gg, t, 0, 100, W, 800, 26, mode === 'morn' ? '255,246,200' : '230,255,190', .5);
}
function riverRings(gg, t, o, spots) { const r = riverPts(o, t), ts = st(t); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = 'rgba(210,245,240,.7)'; gg.lineWidth = 2.5; for (const [s, u] of spots) for (let j = 0; j < 3; j++) { const q = (ts * .5 + j / 3 + s) % 1, x = r.cxAt(s) + u * r.wAt(s) * .46, y = r.s2y(s) + 6; gg.globalAlpha = (1 - q) * .8; gg.beginPath(); gg.ellipse(x, y, 10 + q * 60 * (1 + s), 3 + q * 16 * (1 + s), 0, 0, 7); gg.stroke(); } gg.restore(); }
function embers(gg, t, x, y, n = 14) { const ts = st(t); for (let k = 0; k < n; k++) { const q = ((ts * .45 + k / n) % 1), ex = x + Math.sin(q * 6 + k * 2) * 60 + (rnd(k, 71) - .5) * 80 * q, ey = y - q * 520; gl(gg, ex, ey, 22, 'rgba(255,170,60,1)', .8 * (1 - q)); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(255,220,140,${1 - q})`; gg.beginPath(); gg.arc(ex, ey, 2.6 * (1 - q) + 1, 0, 7); gg.fill(); gg.restore(); } }
function eyesAt(gg, t, x, y, s, t0, o = {}) {      // a pair of glowing eyes in the dark
  const u = t - t0; if (u < 0) return; const bl = o.blink === false ? 1 : (st(t) * 10 + x) % 5 < .5 ? .1 : 1, a = Math.min(1, u / .4) * (o.a ?? 1) * (o.until && t > o.until ? Math.max(0, 1 - (t - o.until) / .3) : 1); if (a <= 0) return;
  gl(gg, x, y, 70 * s, 'rgba(255,220,90,1)', .55 * a); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.fillStyle = '#ffe36a'; for (const d of [-1, 1]) { gg.beginPath(); gg.ellipse(x + d * 15 * s, y, 7 * s, 11 * s * bl, d * .15, 0, 7); gg.fill(); } gg.fillStyle = '#2a1a05'; for (const d of [-1, 1]) { gg.beginPath(); gg.ellipse(x + d * 15 * s, y, 2.4 * s, 8 * s * bl, 0, 0, 7); gg.fill(); } gg.restore();
}
