// Every shot of the film: name(T, k, t) with T = film time, k = 0..1 through the shot, t = seconds into it.
// Helpers and props come from engine.js. Keep important picture above y = 1480: captions sit below that.

// ---------- 3D-perspective street ----------
let CZ = 0, CX = 0, CY = 1.7, HY = 900; const F = 950;
const P = (X, Y, Z) => { const z = Math.max(Z - CZ, .25); return [540 + (X - CX) * F / z, HY - (Y - CY) * F / z]; };
const quad = (pts, col) => poly(pts.map(p => P(...p)), col);
const size = Z => F / Math.max(Z - CZ, .25);
function archOnWall(X, zc, half, y0, spring){ const pts = [[X, y0, zc - half], [X, spring, zc - half]]; for (let i = 1; i < 8; i++){ const a = Math.PI - i * Math.PI / 8; pts.push([X, spring + Math.sin(a) * half, zc + Math.cos(a) * half]); } pts.push([X, spring, zc + half], [X, y0, zc + half]); return pts; }
const PASTEL = ['#d98f76', '#7fb0a4', '#d9b56a', '#8fa3c4', '#c98494', '#a3b878', '#d8a48a', '#76a0ae'], BLOCK = 4.6, HALF = 3.2;
function building(i, side, T, o){
  const z0 = i * BLOCK, z1 = z0 + BLOCK, X = side * HALF, sd = i * 7 + (side > 0 ? 3 : 0), h = 6.6 + hs(sd) * 2.6, d = clamp((z0 - CZ) / 36) * .8;
  const tint = (c, k = 1) => mixc(mixc(c, o.tone, o.toneK * k), o.haze, d), base = tint(PASTEL[(sd * 5 + 2) % 8]), dark = tint('#15101a', .4);
  quad([[X, 0, z0], [X, h, z0], [X + side * 7, h, z0], [X + side * 7, 0, z0]], mixc(base, '#08070c', .5));
  quad([[X, 0, z0], [X, h, z0], [X, h, z1], [X, 0, z1]], base);
  for (let j = 0; j < 6; j++){ const pz = z0 + .5 + hs(sd + j) * (BLOCK - 1), py = .6 + hs(sd + j + 9) * (h - 1.4), r = .2 + hs(sd + j + 4) * .4; quad(Array.from({ length: 8 }, (_, a) => [X, py + Math.sin(a * TAU / 8) * r * (.6 + hs(sd + a + j)), pz + Math.cos(a * TAU / 8) * r * (.6 + hs(sd + a * 2 + j))]), mixc(base, tint('#6e5c52'), .55)); }
  quad([[X, 0, z0], [X, .8, z0], [X, .8, z1], [X, 0, z1]], mixc(base, dark, .5));
  quad([[X - side * .22, h - .3, z0], [X - side * .22, h, z0], [X - side * .22, h, z1], [X - side * .22, h - .3, z1]], mixc(base, tint('#fff0d8'), .3));
  quad([[X, 3.05, z0], [X, 3.2, z0], [X, 3.2, z1], [X, 3.05, z1]], mixc(base, tint('#fff0d8'), .3));
  const lw = clamp(size((z0 + z1) / 2) * .028, 1, 7);
  for (let b = 0; b < 2; b++){
    const zc = z0 + BLOCK * (.27 + .46 * b);
    quad(archOnWall(X, zc, .66, 0, 1.95), mixc(base, tint('#fff0d8'), .35)); quad(archOnWall(X, zc, .54, 0, 1.95), b ? tint('#3c2a22', .5) : dark);
    if (b) [-.27, .27].forEach(q => quad([[X, .25, zc + q - .18], [X, 1.7, zc + q - .18], [X, 1.7, zc + q + .18], [X, .25, zc + q + .18]], tint('#5a3c2c', .5)));
    for (let f = 1; f < 3; f++){
      const y = f * 2.75 + .5; if (y + 2.1 > h) continue;
      const lit = hs(sd * 3 + b * 5 + f) < o.lit, fl = .85 + .15 * Math.sin(T * 5 + sd + b);
      quad(archOnWall(X, zc, .52, y, y + 1.35), mixc(base, tint('#fff0d8'), .4)); quad(archOnWall(X, zc, .42, y, y + 1.35), lit ? mixc('#ffc05a', o.haze, d * .8) : dark);
      if (lit){ const [gx, gy] = P(X, y + .8, zc); glow(gx, gy, Math.min(420, size(zc) * 1.1), '255,180,90', .26 * fl); }
      const sh = tint(['#2f6f68', '#3a6a94', '#5e7a3c', '#7a3f36'][(sd + f) % 4]);
      [[-.86, -.44], [.44, .86]].forEach(([a, c]) => quad([[X - side * .05, y, zc + a], [X - side * .05, y + 1.55, zc + a], [X - side * .05, y + 1.55, zc + c], [X - side * .05, y, zc + c]], sh));
      const XB = X - side * .6, za = zc - .95, zb = zc + .95;
      quad([[X, y, za], [XB, y, za], [XB, y, zb], [X, y, zb]], mixc(base, dark, .55)); quad([[XB, y - .13, za], [XB, y, za], [XB, y, zb], [XB, y - .13, zb]], mixc(base, dark, .3));
      x.strokeStyle = tint('#0a0a0e', .3); x.lineWidth = lw; x.beginPath();
      const seg = (p, q) => { x.moveTo(...P(...p)); x.lineTo(...P(...q)); };
      seg([XB, y + .8, za], [XB, y + .8, zb]); seg([XB, y + .12, za], [XB, y + .12, zb]); seg([X, y + .8, za], [XB, y + .8, za]); seg([X, y + .8, zb], [XB, y + .8, zb]);
      for (let r = 0; r <= 10; r++){ const zr = lerp(za, zb, r / 10); seg([XB, y, zr], [XB, y + .8, zr]); } x.stroke();
      if (hs(sd + f + b + 2) > .6) for (let c = 0; c < 3; c++){ const sw = Math.sin(T * 1.8 + c + sd) * .06; quad([[XB - side * .02, y + .8, za + .3 + c * .5], [XB - side * .02, y + .8, za + .68 + c * .5], [XB + sw, y + .1, za + .66 + c * .5], [XB + sw, y + .1, za + .32 + c * .5]], tint(['#e8e0d4', '#c8685a', '#88a8c0'][c])); }
    }
  }
}
function lantern(px, py, r, on){ poly([[px - r * .7, py - r], [px + r * .7, py - r], [px + r * .45, py + r], [px - r * .45, py + r]], mixc('#22222a', '#ffdf9a', +on)); poly([[px - r, py - r], [px + r, py - r], [px, py - r * 1.9]], '#0b0a0e'); fill('#0b0a0e', px - r * .5, py + r, r, r * .35); }
function street(T, o){
  CZ = o.z; CX = o.x || 0; CY = o.y || 1.7; HY = o.hy || 900; const n = o.n || 7, end = n * BLOCK;
  if (o.back) o.back();
  const yEnd = P(0, 0, end)[1];
  fill(grad(HY, H, [[0, o.haze], [.2, o.ground], [1, '#08080d']]), -500, Math.min(HY + 2, yEnd), W + 1000, H + 400);
  // cobbles
  x.lineWidth = 2;
  for (let r = Math.floor(CZ / .42); r < CZ / .42 + 62; r++){ const Z = r * .42; if (Z < CZ + .7) continue; x.strokeStyle = `rgba(0,0,0,${.33 * clamp((24 - Z + CZ) / 16)})`; x.beginPath(); const a = P(-HALF, 0, Z), b = P(HALF, 0, Z); x.moveTo(...a); x.lineTo(...b); if (Z < CZ + 13) for (let c = 0; c < 13; c++){ const X = -HALF + (c + (r % 2 ? .5 : 0)) * .5; x.moveTo(...P(X, 0, Z)); x.lineTo(...P(X, 0, Z + .42)); } x.stroke(); }
  const order = []; for (let i = n - 1; i >= 0; i--) if ((i + 1) * BLOCK > CZ + .4) order.push(i);
  if (o.wet){ // shiny ground: the walls mirrored faintly, then lamp streaks
    group(.17, () => order.forEach(i => [-1, 1].forEach(s => { const z0 = i * BLOCK, h = 5; const g = mixc(mixc(PASTEL[((i * 7 + (s > 0 ? 3 : 0)) * 5 + 2) % 8], o.tone, o.toneK), o.haze, clamp((z0 - CZ) / 36)); quad([[s * HALF, 0, z0], [s * HALF, -h, z0], [s * HALF, -h, z0 + BLOCK], [s * HALF, 0, z0 + BLOCK]], g); })), 16);
  }
  order.forEach(i => [-1, 1].forEach(s => building(i, s, T, o)));
  order.forEach(i => [-1, 1].forEach(s => {
    if ((i + (s > 0 ? 1 : 0)) % 2) return; const Z = i * BLOCK + .15; if (Z < CZ + 1) return; const on = o.lamp ? o.lamp(Z) : true, r = size(Z) * .17, [px, py] = P(s * (HALF - .75), 3.5, Z), [wx, wy] = P(s * HALF, 3.9, Z);
    line([[wx, wy], [px, wy], [px, py - r * 1.8]], '#0b0a0e', Math.max(2, r * .22)); lantern(px, py, r, on);
    if (on){ const f = on * (.9 + .1 * Math.sin(T * 9 + i * 3)); glow(px, py, Math.min(620, size(Z) * 2), '255,185,95', .5 * f); if (o.wet){ const [gx, gy] = P(s * (HALF - 1), 0, Z); x.save(); x.translate(gx, gy + size(Z) * .7); x.scale(.3, 1); glow(Math.sin(T * 3 + i) * 12, 0, Math.min(700, size(Z) * 1.3), '255,190,105', .55 * f); x.restore(); } }
  }));
  (o.cast || []).sort((a, b) => b[1] - a[1]).forEach(([X, Z, draw]) => { if (Z > CZ + .9) draw(...P(X, 0, Z), size(Z) * 1.75 / 330); });
}
function rain(T, n, a = .3, slant = .12){ x.strokeStyle = `rgba(200,215,235,${a})`; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i < n; i++){ const v = 1.5 + hs(i) * .9, p = fr(hs(i + 1) + T * v), l = 40 + hs(i + 2) * 60, py = p * 2100 - 120, px = hs(i + 3) * (W + 500) - 100 - py * slant; x.moveTo(px, py); x.lineTo(px - l * slant, py + l); } x.stroke(); }
function ripples(T, n, y0){ for (let i = 0; i < n; i++){ const c = T * 1.3 + hs(i), p = fr(c), id = Math.floor(c) * 31 + i, py = y0 + Math.pow(hs(id), .8) * (H - y0), s = (py - y0) / (H - y0) + .15; x.strokeStyle = `rgba(210,225,240,${.4 * (1 - p)})`; x.lineWidth = 2; x.beginPath(); x.ellipse(hs(id + 5) * W, py, 46 * s * p, 13 * s * p, 0, 0, TAU); x.stroke(); } }
function bolt(px, y0, y1, seed, a){ const pts = [[px, y0]]; for (let i = 1; i < 12; i++) pts.push([px + (hs(seed + i) - .5) * 190, lerp(y0, y1, i / 11)]); line(pts, `rgba(225,235,255,${a})`, 7); line(pts.slice(3, 7).concat([[pts[6][0] + 150, pts[7][1] + 60]]), `rgba(225,235,255,${a * .7})`, 4); }

// a coconut-palm frond: a drooping rib with hanging leaflets
function frond(px, py, len, ang, col, droop = .9, dr = Math.cos(ang) >= 0 ? 1 : -1){
  const R = []; let a = px, b = py, g = ang; const n = 16; for (let i = 0; i <= n; i++){ R.push([a, b, g]); a += Math.cos(g) * len / n; b += Math.sin(g) * len / n; g += dr * droop / n; }
  line(R.map(p => [p[0], p[1]]), col, Math.max(2, len * .018));
  x.fillStyle = col; x.beginPath(); for (let i = 1; i <= n; i++){ const [u, v, h] = R[i], L = len * .34 * Math.sin((.12 + .82 * i / n) * Math.PI) + len * .05, w = len * .02; [-1, 1].forEach(s => { const q = h + s * .75; x.moveTo(u - Math.cos(h) * w, v - Math.sin(h) * w); x.lineTo(u + Math.cos(q) * L, v + Math.sin(q) * L + L * .22); x.lineTo(u + Math.cos(h) * w, v + Math.sin(h) * w); }); } x.fill();
}
palm = function(px, base, h, T, col, seed = 0){
  const lean = (hs(seed + 3) - .5) * h * .3, sw = Math.sin(T * .8 + seed) * h * .012, tx = px + lean + sw, ty = base - h;
  x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < 12; i++){ const u = i / 12, v = (i + 1) / 12, q = k => [px + (lean + sw) * k * k, base - h * k]; x.lineWidth = h * lerp(.052, .03, u); x.beginPath(); x.moveTo(...q(u)); x.lineTo(...q(v)); x.stroke(); }
  for (let i = 0; i < 11; i++) frond(tx, ty, h * (.42 + hs(seed + i) * .1), -Math.PI / 2 + (i - 5) * .37 + Math.sin(T * 1.2 + i + seed) * .05, col, 1.1, i > 5 || (i === 5 && hs(seed + 1) > .5) ? 1 : -1);
  for (let i = 0; i < 4; i++) oval(tx + (i - 1.5) * h * .022, ty + h * .02, h * .017, h * .02, col);
};

// ---------- buildings ----------
function arch(cx, base, w, h, col){ x.fillStyle = col; x.beginPath(); x.moveTo(cx - w / 2, base); x.lineTo(cx - w / 2, base - h + w / 2); x.arc(cx, base - h + w / 2, w / 2, Math.PI, 0); x.lineTo(cx + w / 2, base); x.fill(); }
// Palacio del Segundo Cabo; about 1000 wide, 600 tall
function palace(cx, base, s, T, o = {}){
  const st = o.stone || '#c9b28a', hi = mixc(st, '#ffffff', .22), lo = mixc(st, '#140e14', .45), dk = o.dark || '#130e14', lit = o.lit === undefined ? .5 : o.lit;
  x.save(); x.translate(cx, base); x.scale(s, s);
  fill(st, -500, -590, 1000, 592);
  for (let i = 0; i < 46; i++) oval(-480 + hs(i) * 960, -570 + hs(i + 1) * 540, 14 + hs(i + 2) * 40, 8 + hs(i + 3) * 26, mixc(st, '#4a3c34', .22 + hs(i) * .14));
  for (let r = 0; r < 13; r++) fill('rgba(0,0,0,.09)', -500, -590 + r * 46, 1000, 3);
  fill(hi, -530, -622, 1060, 36); fill(lo, -530, -588, 1060, 10); fill(hi, -512, -312, 1024, 22); fill(lo, -512, -290, 1024, 7);
  x.fillStyle = hi; x.beginPath(); x.moveTo(-150, -620); x.quadraticCurveTo(-90, -636, -80, -680); x.quadraticCurveTo(0, -734, 80, -680); x.quadraticCurveTo(90, -636, 150, -620); x.fill(); oval(0, -664, 26, 30, lo); line([[0, -712], [0, -760]], lo, 6); line([[-14, -742], [14, -742]], lo, 6);
  for (let i = -2; i <= 2; i++){
    const ax = i * 196; arch(ax, 2, 164, 262, hi); arch(ax, 2, 138, 246, dk); if (o.glow) glow(ax, -90, 120, '255,170,80', .35 * o.glow);
    [-1, 1].forEach(d => { fill(hi, ax + d * 98 - 13, -292, 26, 294); fill(lo, ax + d * 98 + 7, -280, 6, 280); });
    arch(ax, -318, 116, 226, hi); arch(ax, -322, 92, 208, dk); const on = hs(i + 12) < lit ? 1 : o.fade || 0; if (on > 0){ x.save(); x.globalAlpha = on * (.8 + .2 * Math.sin(T * 6 + i)); arch(ax, -322, 92, 208, '#ffb951'); x.restore(); glow(ax, -420, 170, '255,180,90', .4 * on); fill(lo, ax - 3, -520, 6, 200); fill(lo, ax - 46, -440, 92, 6); }
    fill(lo, ax - 74, -322, 148, 12); for (let r = -6; r <= 6; r++) fill('#0c0a0f', ax + r * 11.5 - 1.5, -376, 3, 56); fill('#0c0a0f', ax - 72, -380, 144, 6);
  }
  x.restore();
}
function capitolio(cx, base, s, T, o = {}){
  const st = o.stone || '#b9b4ac', hi = mixc(st, '#ffffff', .25), lo = mixc(st, '#0c1020', .5), warm = o.warm || 0;
  x.save(); x.translate(cx, base); x.scale(s, s);
  fill(st, -620, -170, 1240, 172); fill(hi, -634, -186, 1268, 18);
  for (let i = -15; i <= 15; i++) if (Math.abs(i) > 4){ fill(lo, i * 40 - 9, -138, 18, 104); }
  fill(st, -190, -216, 380, 218); poly([[-206, -214], [206, -214], [0, -276]], hi); poly([[-160, -222], [160, -222], [0, -262]], lo); fill(lo, -170, -196, 340, 170);
  for (let i = -5; i <= 5; i++) fill(hi, i * 31 - 9, -198, 18, 172);
  for (let i = 0; i < 6; i++) fill(i % 2 ? st : hi, -170 - i * 18, -26 + i * 10, 340 + i * 36, 10);
  fill(st, -128, -350, 256, 90); fill(hi, -140, -362, 280, 14); for (let i = -6; i <= 6; i++){ fill(lo, i * 19 - 6, -344, 12, 70); }
  x.fillStyle = st; x.beginPath(); x.moveTo(-122, -360); x.bezierCurveTo(-118, -500, -50, -545, 0, -548); x.bezierCurveTo(50, -545, 118, -500, 122, -360); x.fill();
  x.strokeStyle = lo; x.lineWidth = 3; for (let i = -4; i <= 4; i++){ x.beginPath(); x.moveTo(i * 28, -362); x.quadraticCurveTo(i * 27, -500, i * 5, -546); x.stroke(); }
  fill(hi, -22, -596, 44, 52); for (let i = -1; i <= 1; i++) fill(lo, i * 13 - 3, -590, 6, 42); oval(0, -598, 24, 20, st); line([[0, -616], [0, -650]], hi, 6);
  if (warm){ glow(0, -90, 330, '255,190,110', .35 * warm); glow(0, -320, 180, '255,190,110', .3 * warm); }
  x.restore();
}
function skyline(base, T, scroll, col, lit, alive = 1){
  for (let i = 0; i < 34; i++){ const px = i * 74 - scroll, w = 78, h = 60 + hs(i) * 130; if (px > W + 60 || px < -140) continue; fill(col, px, base - h, w, h + 40); if (hs(i + 2) > .7) fill(col, px + 20, base - h - 26, 24, 28); if (hs(i + 7) > .75) line([[px + 60, base - h], [px + 60, base - h - 34]], col, 3);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++){ const id = i * 12 + r * 3 + c; if (24 + r * 34 < h - 10 && hs(id) < lit && hs(id + 500) < alive){ fill('#ffc56e', px + 12 + c * 22, base - h + 18 + r * 34, 9, 14); } } }
}
function malecon(T, y, col){ // sea wall and lamps
  fill(col, -100, y, W + 200, 60); fill(mixc(col, '#ffffff', .14), -100, y - 10, W + 200, 14);
}
function splash(px, py, s, p){ // a wave bursting on the wall: soft plume plus fine spray
  if (p <= 0 || p >= 1) return; const up = 1 - Math.pow(1 - Math.min(1, p * 1.8), 2), fade = 1 - ease(clamp((p - .35) / .65));
  for (let i = 0; i < 80; i++){ const u = hs(i), a = (hs(i + 1) - .5) * (.5 + u), h = s * .85 * u * up, fall = Math.max(0, p - .4) * s * .8 * u; glow(px + a * h * 1.1 + (hs(i + 2) - .5) * s * .3, py - h * (.7 + .3 * hs(i + 3)) + fall, s * (.09 + .1 * (1 - u)), '226,235,246', .2 * fade * ease(clamp(p * 4))); }
  for (let i = 0; i < 170; i++){ const a = -Math.PI / 2 + (hs(i) - .5) * 1.7, v = (.35 + hs(i + 1) * .9) * s, f = (.75 + hs(i + 2) * .4) * p, qx = px + Math.cos(a) * v * f * 1.2, qy = py + Math.sin(a) * v * f * 2.3 + f * f * s * 1.9, r = 1.4 + hs(i + 3) * 2.6; if (qy < py + 20) oval(qx, qy, r, r * 1.5, `rgba(236,243,250,${.8 * fade * ease(clamp(p * 6))})`); } }
function sea(y0, T, c0, c1, rows = 6, foam = .3){
  for (let j = 0; j < rows; j++){ const yy = y0 + j * j * 9 + j * 24; x.fillStyle = mixc(c0, c1, j / rows); x.beginPath(); x.moveTo(-60, H); for (let px = -60; px <= W + 60; px += 20) x.lineTo(px, yy + Math.sin(px * (.02 - j * .0015) + T * (1.4 + j * .15) + j * 2.1) * (5 + j * 3.4)); x.lineTo(W + 60, H); x.fill();
    x.strokeStyle = `rgba(225,235,245,${foam})`; x.lineWidth = 1.5 + j * .6; x.beginPath(); for (let px = -60; px <= W + 60; px += 20){ const py = yy + Math.sin(px * (.02 - j * .0015) + T * (1.4 + j * .15) + j * 2.1) * (5 + j * 3.4); (Math.sin(px * .013 + j * 5 + T * .4) > .1) ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
}
function moon(px, py, r, a = .35){ glow(px, py, r * 5, '205,220,255', a); oval(px, py, r, r, '#eef0f4'); [[-.3, -.2, .2], [.25, .2, .15], [-.05, .45, .12]].forEach(([u, v, q]) => oval(px + u * r, py + v * r, q * r, q * r, 'rgba(150,160,185,.3)')); }

// ---------- characters ----------
function dama(px, base, s, T, o = {}){ // La Dama de Blanco, ~370 tall
  const w = (i, a = 10) => Math.sin(T * 1.7 + i) * a;
  x.save(); x.translate(px, base); x.scale(s * (o.dir || 1), s);
  const veil = grad(-370, 0, [[0, 'rgba(240,244,255,.75)'], [1, 'rgba(200,214,245,.12)']]);
  x.fillStyle = veil; x.beginPath(); x.moveTo(6, -366); x.bezierCurveTo(-60, -368, -70, -250, -120 + w(0, 20), -150); x.bezierCurveTo(-160 + w(1, 26), -70, -230 + w(2, 30), -40, -250 + w(3, 34), -6 + w(1, 8)); x.lineTo(-40, -10); x.lineTo(20, -300); x.fill();
  x.fillStyle = grad(-260, 0, [[0, '#f6f5fa'], [.7, '#d5dcf0'], [1, '#aab8dc']]); x.beginPath(); x.moveTo(-34, -262); x.quadraticCurveTo(-32, -215, -21, -192); x.bezierCurveTo(-50, -130, -92, -70, -128 + w(0, 12), 0);
  for (let i = 0; i < 8; i++){ const a = -128 + i * 32; x.quadraticCurveTo(a + 16 + w(i, 6), 16, a + 32 + w(i, 5), 0); } x.bezierCurveTo(88, -70, 50, -130, 21, -192); x.quadraticCurveTo(32, -215, 34, -262); x.quadraticCurveTo(0, -272, -34, -262); x.fill();
  x.strokeStyle = 'rgba(110,125,170,.45)'; x.lineWidth = 2; [-60, -28, 0, 28, 60].forEach((a, i) => { x.beginPath(); x.moveTo(a * .2, -190); x.quadraticCurveTo(a * .8, -90, a * 1.5 + w(i, 8), -4); x.stroke(); });
  for (let r = 0; r < 3; r++){ const y = -8 - r * 42, hw = 122 - r * 27; for (let i = 0; i <= 14 - r * 2; i++){ const a = lerp(-hw, hw, i / (14 - r * 2)) + w(r, 6); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 2.5; x.beginPath(); x.arc(a, y, 8, 0, Math.PI); x.stroke(); oval(a, y + 1, 2, 2, '#fff'); } }
  const hd = o.hands || [[-16, -178], [18, -176]]; hd.forEach(([a, b], n) => { const d = n ? 1 : -1; line([[d * 31, -252], [d * 44 * .6 + a * .5, (-252 + b) / 2 + 6 + 40 * (o.bend || 0)], [a, b]], '#eceef8', 15); oval(a, b, 7, 7, '#efe2de'); });
  if (o.rose){ const [a, b] = hd[1]; line([[a, b], [a + 4, b - 26]], '#3f6a3a', 3); oval(a + 4, b - 30, 9, 9, '#b01828'); oval(a + 2, b - 32, 4, 4, '#d8384a'); }
  oval(0, -318, 40, 48, '#1a1420'); x.fillStyle = '#1a1420'; x.beginPath(); x.moveTo(-38, -322); x.quadraticCurveTo(-56 + w(4, 5), -260, -40 + w(5, 7), -214); x.lineTo(-18, -262); x.lineTo(18, -262); x.lineTo(38 + w(5, 5), -218); x.quadraticCurveTo(50, -270, 38, -322); x.fill();
  fill('#e6d8d6', -9, -284, 18, 26); oval(2, -312, 25, 33, '#efe3e2');
  [-1, 1].forEach(d => { oval(2 + d * 10, -316, 5.5, fr(T * .27 + .4) < .035 && !o.plain ? .8 : 4, '#2a2030'); if (!o.plain) oval(2 + d * 10, -306, 8, 5, 'rgba(120,100,140,.35)'); }); line([[-3, -293], [2, -294], [7, -293]], '#a05a64', 3); line([[2, -314], [1, -302], [4, -301]], 'rgba(150,120,130,.6)', 1.8);
  x.fillStyle = 'rgba(245,247,255,.26)'; x.beginPath(); x.moveTo(-42, -330); x.quadraticCurveTo(0, -386, 42, -330); x.quadraticCurveTo(50, -280, 46 + w(6, 6), -236); x.quadraticCurveTo(0, -262, -46 + w(7, 6), -236); x.quadraticCurveTo(-50, -280, -42, -330); x.fill();
  for (let i = -4; i <= 4; i++) oval(i * 9, -352 + i * i * .9, 4.5, 4.5, '#fff');
  x.restore();
}
function caballero(px, base, s, T, o = {}){ // El Caballero de París, ~345 tall
  const c = Object.assign({ skin: '#b98a6c', hair: '#5b524c', cloth: '#0d0c12', cape: '#17151f', edge: '#5b5470', paper: '#e4d8b8' }, o.c), pc = o.pace || 4.6, st = o.walk ? Math.sin(T * pc) : 0, bob = o.walk ? -Math.abs(Math.cos(T * pc)) * 5 : 0, lid = !o.still && fr(T * .29) < .035 ? .7 : 3.4, w = i => o.still ? 0 : Math.sin(T * 2.3 + i) * 13;
  x.save(); x.translate(px, base); x.scale(s * (o.dir || 1), s);
  [-1, 1].forEach(d => { const f = d * st; line([[d * 11, -150], [d * 11 + f * 24, -78], [d * 11 + f * 40, -8 - Math.max(0, f) * 9]], c.cloth, 25); line([[d * 11 + f * 40, -6 - Math.max(0, f) * 9], [d * 11 + f * 40 + 18, -5 - Math.max(0, f) * 9]], c.cloth, 13); });
  x.translate(0, bob);
  x.fillStyle = c.cape; x.beginPath(); x.moveTo(26, -272); x.quadraticCurveTo(-40, -284, -56, -232); x.bezierCurveTo(-92 + w(0) * .5, -170, -132 + w(1), -100, -158 + w(2) * 1.8, -34 + w(3) * .5); x.quadraticCurveTo(-100 + w(4), -22, -40 + w(5) * .5, -40); x.lineTo(30, -150); x.fill(); x.strokeStyle = c.edge; x.lineWidth = 2.5; x.stroke();
  x.fillStyle = c.cloth; x.beginPath(); x.moveTo(-36, -124); x.quadraticCurveTo(-42, -230, -30, -268); x.lineTo(30, -268); x.quadraticCurveTo(40, -220, 36, -124); x.fill();
  poly([[-4, -266], [12, -266], [6, -214]], '#cfc8ba'); fill(c.paper, 12, -196, 58, 72); line([[14, -180], [66, -180]], 'rgba(0,0,0,.3)', 2); line([[14, -164], [60, -164]], 'rgba(0,0,0,.3)', 2);
  line([[28, -254], [58, -206], [40, -160]], c.cape, 21); oval(42, -158, 10, 10, c.skin);
  if (o.greet > 0){ const g = o.greet, a = Math.sin(T * 5) * 10 * g + (g - 1) * 100; line([[-14, -254], [lerp(-20, 44, g), lerp(-205, -300, g)], [78 + a, lerp(-170, -356, g)]], c.cape, 19); x.save(); x.translate(0, (1 - g) * 186); oval(80 + a, -364, 10, 11, c.skin); if (o.flower){ line([[80 + a, -366], [86 + a, -404]], '#3f7a3a', 4); for (let i = 0; i < 6; i++) oval(86 + a + Math.cos(i) * 8, -410 + Math.sin(i) * 8, 7, 7, '#d8384a'); oval(86 + a, -410, 5, 5, '#ffd36a'); } x.restore(); }
  oval(-6, -312, 40, 44, c.hair); x.fillStyle = c.hair; x.beginPath(); x.moveTo(-40, -328); x.quadraticCurveTo(-66, -270, -50 + w(6) * .4, -232); x.lineTo(-8, -250); x.lineTo(12, -300); x.fill();
  oval(8, -306, 25, 32, c.skin); x.fillStyle = c.hair; x.beginPath(); x.moveTo(-16, -304); x.quadraticCurveTo(-12, -236, 16 + w(7) * .25, -226); x.quadraticCurveTo(38, -250, 33, -298); x.quadraticCurveTo(12, -284, -16, -304); x.fill(); oval(6, -336, 32, 16, c.hair, -.15);
  oval(19, -311, 3.4, lid, '#120c10'); oval(2, -311, 3.4, lid, '#120c10'); line([[-5, -319], [6, -321]], c.hair, 4); line([[14, -321], [25, -319]], c.hair, 4); line([[11, -308], [16, -298], [10, -297]], 'rgba(60,30,20,.55)', 2.6); line([[4, -285], [18, -285]], 'rgba(50,20,20,.8)', 3);
  x.restore();
}
function gent(px, base, s, T, seed, o = {}){ // 1700s officer with tricorn and coat
  person(px, base, s, T, seed, Object.assign({ robe: false }, o)); x.save(); x.translate(px, base); x.scale(s * (o.dir || 1), s); const c = o.col || '#0a0708', b = o.walk ? -Math.abs(Math.cos(T * (o.pace || 6) + seed)) * 7 * (o.stride || 1) : 0; x.translate(0, b);
  poly([[-46, -222], [46, -222], [66, -92], [18, -100], [0, -136], [-18, -100], [-66, -92]], c); const hat = o.hatCol || mixc(c, '#1c2a4c', .5); oval(0, -346, 31, 21, hat); x.fillStyle = hat; x.beginPath(); x.moveTo(-60, -338); x.quadraticCurveTo(-30, -350, 0, -338); x.quadraticCurveTo(30, -350, 60, -338); x.quadraticCurveTo(38, -316, 0, -312); x.quadraticCurveTo(-38, -316, -60, -338); x.fill(); x.restore();
}
function chains(pts, col, w){ for (let i = 0; i < pts.length - 1; i++){ const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / (w * 2.2))); for (let j = 0; j < n; j++){ x.strokeStyle = col; x.lineWidth = w * .45; x.beginPath(); x.ellipse(lerp(a, c, j / n), lerp(b, d, j / n), w * 1.4, j % 2 ? w * .4 : w * .85, Math.atan2(d - b, c - a), 0, TAU); x.stroke(); } } }
function angel(cx, base, s, q, T){ // q: 0 = looking down and away, 1 = facing you
  const m = '#d9dde6', sh = '#8f9ab4', dk = '#4a546e';
  x.save(); x.translate(cx, base); x.scale(s, s);
  [-1, 1].forEach(d => { x.save(); x.scale(d, 1); const T3 = [[300, -930, 0], [250, -900, 1], [200, -860, 2]];
    T3.forEach(([tx, ty], l) => { const n = 12 - l * 2; for (let i = 0; i < n; i++){ const u = i / (n - 1), px = lerp(70, tx, Math.sin((1 - u) * 1.45)), py = lerp(-590, ty, Math.pow(1 - u, .8)) + l * 14; leaf(px, py, (500 - u * 210) * (1 - l * .27), lerp(1.28, 1.72, u) - .1 * l, mixc(m, dk, .32 - l * .1 + (i % 2) * .1)); } });
    x.strokeStyle = m; x.lineWidth = 40; x.lineCap = 'round'; x.beginPath(); x.moveTo(50, -585); x.bezierCurveTo(70, -760, 150, -900, 290, -930); x.stroke(); x.strokeStyle = sh; x.lineWidth = 8; x.beginPath(); x.moveTo(66, -580); x.bezierCurveTo(90, -740, 165, -872, 292, -912); x.stroke(); x.restore(); });
  x.fillStyle = x.createLinearGradient(-150, 0, 150, 0); x.fillStyle.addColorStop(0, m); x.fillStyle.addColorStop(1, sh); x.beginPath(); x.moveTo(-74, -604); x.bezierCurveTo(-96, -420, -140, -160, -156, 0); x.lineTo(156, 0); x.bezierCurveTo(140, -160, 96, -420, 74, -604); x.quadraticCurveTo(0, -650, -74, -604); x.fill();
  for (let i = 0; i < 9; i++){ const a = -4 + i; x.strokeStyle = i % 2 ? 'rgba(74,84,110,.55)' : 'rgba(255,255,255,.35)'; x.lineWidth = 7; x.beginPath(); x.moveTo(a * 13, -470); x.quadraticCurveTo(a * 20 + 8, -240, a * 34, -4); x.stroke(); }
  line([[-70, -590], [-108, -470], [-14, -430]], m, 46); line([[70, -590], [106, -470], [12, -426]], sh, 46); oval(0, -430, 34, 28, m);
  for (let i = 0; i < 7; i++){ const a = -1.9 + i * .22; line([[0, -440], [Math.cos(a) * 90, -440 + Math.sin(a) * 90]], '#6f7f72', 4); oval(Math.cos(a) * 96, -440 + Math.sin(a) * 96, 13, 13, '#e8e4ea'); }
  fill(sh, -26, -660, 52, 60);
  x.translate(0, -720); x.rotate(lerp(-.24, 0, q)); const fx = lerp(-34, 0, q), fy = lerp(16, 0, q);
  oval(0, -8, 80, 92, sh); for (let i = 0; i < 18; i++){ const a = i / 17 * Math.PI * 1.35 + Math.PI * .83; oval(Math.cos(a) * 74, -10 + Math.sin(a) * 84, 21, 21, mixc(m, sh, hs(i))); }
  const fg = x.createLinearGradient(-60, 0, 66, 0); fg.addColorStop(0, '#eef0f6'); fg.addColorStop(1, '#a4aec6'); oval(fx * .5, 8, 60, 76, fg);
  [-1, 1].forEach(d => { const ex = fx + d * 25; x.strokeStyle = dk; x.lineWidth = 5; x.beginPath(); x.arc(ex, -10 + fy, 17, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); if (q < .55) { x.beginPath(); x.arc(ex, 2 + fy, 14, .15, Math.PI - .15); x.stroke(); } else { const e = clamp((q - .55) / .3); oval(ex, 6, 15, 9 * e, '#0a0c14'); oval(ex, 6, 4 * e, 4 * e, '#dfe8ff'); glow(ex, 6, 34, '190,210,255', .5 * e); } });
  line([[fx, -2 + fy], [fx - 7, 28 + fy], [fx + 6, 30 + fy]], 'rgba(74,84,110,.7)', 5); line([[fx - 15, 50 + fy * .8], [fx, 47 + fy * .8], [fx + 15, 50 + fy * .8]], dk, 6);
  if (q > .1) line([[fx - 25, 18], [fx - 27, 18 + 44 * q]], 'rgba(40,46,66,.55)', 5);
  x.restore();
}
function tomb(px, base, s, kind, c, d){
  x.save(); x.translate(px, base); x.scale(s, s); const lo = mixc(c, d, .45);
  if (kind === 0){ fill(c, -26, -230, 52, 230); fill(c, -84, -176, 168, 44); fill(lo, 14, -230, 12, 230); fill(lo, -84, -140, 168, 8); fill(lo, -64, -34, 128, 36); }
  if (kind === 1){ fill(c, -110, -190, 220, 190); poly([[-130, -188], [130, -188], [0, -270]], c); poly([[-90, -196], [90, -196], [0, -250]], lo); arch(0, 0, 76, 150, d); [-90, -56, 56, 90].forEach(a => fill(lo, a - 8, -180, 16, 180)); line([[0, -268], [0, -322]], c, 10); line([[-20, -302], [20, -302]], c, 10); }
  if (kind === 2){ fill(lo, -116, -70, 232, 72); fill(c, -126, -90, 252, 22); fill(c, -40, -150, 80, 62); arch(0, -88, 80, 90, c); }
  if (kind === 3){ poly([[-26, -30], [-17, -290], [0, -326], [17, -290], [26, -30]], c); poly([[4, -30], [2, -326], [17, -290], [26, -30]], lo); fill(lo, -52, -40, 104, 42); }
  x.restore();
}
function mirrorFrame(cx, cy, rx, ry, T, inside, cracks = 1){
  x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.clip(); inside();
  x.save(); x.translate(cx, cy); x.rotate(-.5); fill('rgba(255,255,255,.07)', -rx * .5 + Math.sin(T * .6) * 40, -ry * 1.6, rx * .3, ry * 3.2); fill('rgba(255,255,255,.05)', -rx * .05 + Math.sin(T * .6) * 40, -ry * 1.6, rx * .1, ry * 3.2); x.restore();
  if (cracks > 0){ const ox = cx + rx * .32, oy = cy - ry * .34; for (let i = 0; i < 13; i++){ let a = i / 13 * TAU + (hs(i) - .5) * .4, r = 0; const pts = [[ox, oy]]; for (let j = 0; j < 6; j++){ r += ry * (.1 + hs(i * 7 + j) * .2) * cracks; a += (hs(i * 3 + j) - .5) * .4; pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); } line(pts.map(([a2, b2]) => [a2 + 2, b2 + 2]), 'rgba(0,0,0,.55)', 4); line(pts, 'rgba(235,242,255,.75)', 2); } }
  for (let i = 0; i < 40; i++){ const a = hs(i) * TAU; oval(cx + Math.cos(a) * rx * .97, cy + Math.sin(a) * ry * .97, 8 + hs(i + 1) * 34, 6 + hs(i + 2) * 24, 'rgba(40,32,24,.35)'); }
  x.restore();
  x.strokeStyle = '#4e3714'; x.lineWidth = rx * .16; x.beginPath(); x.ellipse(cx, cy, rx * 1.05, ry * 1.04, 0, 0, TAU); x.stroke(); x.strokeStyle = '#c1963e'; x.lineWidth = rx * .1; x.stroke(); x.strokeStyle = '#f0d58a'; x.lineWidth = rx * .02; x.stroke();
  for (let i = 0; i < 28; i++){ const a = i / 28 * TAU; oval(cx + Math.cos(a) * rx * 1.13, cy + Math.sin(a) * ry * 1.09, rx * .055, rx * .055, i % 2 ? '#a87d2c' : '#d9b257'); }
  [-1, 1].forEach(d => { for (let i = 0; i < 5; i++) leaf(cx, cy - ry * 1.08, rx * (.62 - i * .08), d > 0 ? -.15 - i * .32 : Math.PI + .15 + i * .32, i % 2 ? '#a87d2c' : '#d9b257'); }); oval(cx, cy - ry * 1.12, rx * .13, rx * .13, '#f0d58a');
}
function chandelier(cx, cy, s, T, lit = 1){
  const sw = Math.sin(T * 1.2) * .05; x.save(); x.translate(cx, cy - 400 * s); x.rotate(sw); x.scale(s, s); line([[0, -600], [0, 300]], '#6b4f20', 7); x.translate(0, 400);
  [[210, 0], [120, -80]].forEach(([r, y], l) => { x.strokeStyle = '#b88c3a'; x.lineWidth = 9; x.beginPath(); x.ellipse(0, y, r, r * .2, 0, 0, TAU); x.stroke(); for (let i = -2; i <= 2; i++){ const a = i * r / 2, yy = y + (l ? -4 : 4) + Math.sqrt(Math.max(0, 1 - i * i / 4)) * r * .16; fill('#e8dec4', a - 6, yy - 34, 12, 34); if (lit > .1) flame(a, yy - 36, .8 * lit, T, i + l * 7); for (let j = 0; j < 3; j++) oval(a, yy + 14 + j * 17, 4, 7, `rgba(220,235,255,${.4 + .4 * Math.sin(T * 3 + i + j)})`); } line([[-r, y], [0, y - 110], [r, y]], '#b88c3a', 5); }); x.restore();
}
function sepia(a){ x.save(); x.globalCompositeOperation = 'color'; fill(`rgba(150,105,55,${a})`); x.restore(); }

const FILM = {};
const DUSK = { haze: '#6a5a78', ground: '#33304a', tone: '#3a2f55', toneK: .34, lit: .55, wet: true };
const NIGHT = { haze: '#1c2540', ground: '#141a2c', tone: '#141c38', toneK: .66, lit: .16, wet: true };

// ---------- 1. gliding down a rain-slicked street to the palace ----------
FILM.street = (T, k, t) => {
  const e = ease(clamp(k * 1.05));
  fill(grad(0, 950, [[0, '#1b1c3e'], [.6, '#6a4f7c'], [1, '#d58a78']])); mist(420, T, .22, 40, 5, '230,170,180'); mist(640, T, .2, 26, 9, '250,190,160');
  street(T, { ...DUSK, z: e * 22, x: Math.sin(t * .5) * .25, y: 1.7 + (1 - e) * 1.5, back: () => { const z = 41, [a, b] = P(0, 0, z); glow(a, b - size(z) * 6, size(z) * 14, '255,190,130', .4); palace(a, b, size(z) * 19 / 1000, T, { stone: mixc('#d8bd90', '#6a5a78', .32 * (1 - e)), lit: .8, glow: 1 }); },
    cast: [[-1.7, 15 + t * .5, (a, b, s) => { person(a, b, s, T, 2, { walk: true, pace: 3.2, col: '#15121c', rim: 'rgba(255,190,130,.6)', hands: [[-40, -140], [30, -260]] }); x.save(); x.translate(a, b); x.scale(s, s); x.fillStyle = '#8c2430'; x.beginPath(); x.moveTo(-110, -390); x.quadraticCurveTo(20, -510, 150, -390); x.quadraticCurveTo(20, -412, -110, -390); x.fill(); line([[20, -260], [20, -450]], '#0c0a10', 6); x.restore(); }], [1.5, 24 - t * .45, (a, b, s) => person(a, b, s, T, 5, { walk: true, pace: 3, hat: 'cap', dir: -1, col: '#15121c', rim: 'rgba(255,190,130,.6)' })]] });
  ripples(T, 40, 1150); rain(T, 210, .28);
};

// ---------- 2. hurricanes, pirates and revolution ----------
FILM.storm = (T, k, t) => {
  const b = clamp((k - .34) / .1), c = clamp((k - .6) / .1), flash = Math.max(0, 1 - Math.abs(t - .55) / .12, 1 - Math.abs(t - 1.0) / .1) * (1 - b);
  fill(grad(0, 1200, [[0, mixc(mixc('#0c1424', '#1c0f1a', b), '#260a0c', c)], [1, mixc(mixc('#40566c', '#a4562c', b), '#d0401c', c)]]));
  for (let i = 0; i < 12; i++){ const px = fr(hs(i) + T * .12) * 1700 - 300; x.save(); x.translate(px, 180 + hs(i + 1) * 420); x.scale(1, .32); glow(0, 0, 420, [[18, 90], [24, 20], [38, 14]].map(([p, q]) => Math.round(lerp(p, q, c))).join(), .6); x.restore(); }
  if (flash > 0){ fill(`rgba(210,225,255,${flash * .5})`); bolt(t < .8 ? 250 : 800, 0, 900, t < .8 ? 3 : 14, flash); }
  x.save(); cam(1.02 + k * .1, 540, 1100); palace(540, 1290, 1.02, T, { stone: mixc(mixc('#8393a0', '#b08a66', b), '#b8694a', c), lit: .2, fade: c, glow: c }); x.restore();
  fill(grad(1285, H, [[0, mixc('#2a3440', '#3a1812', c)], [1, '#07070b']]), 0, 1285, W, 700);
  if (b < 1){ x.save(); x.globalAlpha = 1 - b; [[90, 520, 1], [990, 600, 2]].forEach(([px, h, sd]) => { const bend = 210 + Math.sin(T * 7 + sd) * 30; x.strokeStyle = '#0b1218'; x.lineWidth = 24; x.beginPath(); x.moveTo(px, 1440); x.quadraticCurveTo(px, 1440 - h * .7, px - bend, 1440 - h); x.stroke(); for (let i = 0; i < 9; i++) frond(px - bend, 1440 - h, 300, Math.PI + (i - 4) * .24 + Math.sin(T * 13 + i) * .1, '#0a1414', .25); });
    rain(T * 1.5, 340, .4, .75); for (let i = 0; i < 16; i++){ const p = fr(hs(i) + T * 1.1); leaf(1200 - p * 1500, 500 + hs(i + 1) * 900 + Math.sin(p * 9) * 60, 34, T * 9 + i, '#18281e'); } x.restore(); }
  if (b > 0 && c < 1){ x.save(); x.globalAlpha = b * (1 - c); sea(1330, T * 1.6, '#24405a', '#0a1624', 5, .35); const sx = 1000 - (t - 1.4) * 330; ship(sx, 1350 + Math.sin(T * 3) * 12, 1.15, T); for (let i = 0; i < 4; i++){ const p = fr(T * .9 + i * .27), on = clamp(p / .06); if (p < .35){ glow(sx - 140 + i * 90, 1360, 120 * (1 - p), '255,190,90', .75 * on * (1 - p / .35)); } glow(sx - 140 + i * 90 - p * 90, 1330 - p * 130, 40 + p * 90, '190,180,175', .4 * on * (1 - p)); } x.restore(); }
  if (c > 0){ x.save(); x.globalAlpha = c; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++){ const up = Math.abs(Math.sin(T * 5 + i * 1.3 + r)) * 30; person(20 + i * 130 + r * 60, 1450 + r * 90, .95 + r * .3, T, i + r * 9, { col: r ? '#0a0406' : '#1a090a', rim: 'rgba(255,130,60,.7)', hat: i % 3 === 1 ? 'sombrero' : i % 3 ? 'cap' : undefined, hold: i % 2 ? 'torch' : undefined, hands: [[-44, -140], [52, -310 - up]] }); }
    [[300, 0], [760, 2]].forEach(([fx, ph]) => { line([[fx, 1460], [fx, 960]], '#14090a', 11); for (let i = 0; i < 5; i++){ x.fillStyle = i % 2 ? '#e8dcc8' : '#5a1a20'; x.beginPath(); x.moveTo(fx, 965 + i * 27); for (let j = 1; j <= 8; j++) x.lineTo(fx + j * 27, 965 + i * 27 + Math.sin(j * .8 - T * 7 + ph) * 11); for (let j = 8; j >= 0; j--) x.lineTo(fx + j * 27, 993 + i * 27 + Math.sin(j * .8 - T * 7 + ph) * 11); x.fill(); } });
    for (let i = 0; i < 50; i++){ const p = fr(hs(i) + T * .35); oval(hs(i + 3) * W + Math.sin(p * 8 + i) * 40, 1500 - p * 1300, 3.5, 4.5, `rgba(255,170,80,${1 - p})`); } x.restore(); }
};
function ship(px, py, s, T){
  x.save(); x.translate(px, py); x.scale(s, s); x.rotate(Math.sin(T * 1.6) * .05); x.fillStyle = '#120c12'; x.beginPath(); x.moveTo(-250, -60); x.lineTo(-210, 50); x.quadraticCurveTo(0, 90, 190, 46); x.lineTo(270, -40); x.lineTo(150, -20); x.lineTo(-150, -30); x.lineTo(-170, -95); x.lineTo(-250, -100); x.fill();
  [[-90, 340], [50, 400], [180, 270]].forEach(([mx, h], i) => { line([[mx, -20], [mx, -h]], '#120c12', 10); [[-h + 24, 96, 105], [-h + 150, 130, 115]].forEach(([y, w, sh], j) => { if (y + sh > -40) return; const b = 26 + Math.sin(T * 2 + i + j) * 9; x.fillStyle = '#2a2430'; x.beginPath(); x.moveTo(mx - w / 2, y); x.lineTo(mx + w / 2, y); x.quadraticCurveTo(mx + w / 2 - b, y + sh / 2, mx + w / 2, y + sh); x.quadraticCurveTo(mx, y + sh - 22, mx - w / 2, y + sh); x.quadraticCurveTo(mx - w / 2 - b, y + sh / 2, mx - w / 2, y); x.fill(); }); });
  const f = Math.sin(T * 7) * 8; poly([[50, -400], [-46, -392 + f], [-46, -338 + f], [50, -344]], '#08070a'); oval(4, -372 + f * .5, 13, 12, '#e8e2d4'); line([[-14, -356 + f * .5], [22, -350 + f * .5]], '#e8e2d4', 4); line([[-14, -350 + f * .5], [22, -356 + f * .5]], '#e8e2d4', 4); x.restore();
}

// ---------- 3 & 4. the courtyard by day, and by night ----------
function patio(T, k, day){
  const wall = day ? '#e8cf9c' : '#2c3a58', hi = day ? '#fff2d0' : '#4a5c80', dk = day ? '#6a4c38' : '#0a0f1e', fl = day ? '#dcc7a0' : '#1c2740', fl2 = day ? '#a8876a' : '#111a2e';
  fill(day ? grad(0, 500, [[0, '#4a9ad4'], [1, '#bfe2ee']]) : grad(0, 500, [[0, '#050814'], [1, '#1a2444']]));
  if (day){ mist(200, T, .5, 30, 7, '255,255,255'); glow(820, 120, 560, '255,240,180', .6); } else { stars(T, 70, 380); moon(800, 170, 60); }
  fill(wall, -200, 400, W + 400, 900); fill(hi, -200, 384, W + 400, 26); fill(hi, -200, 790, W + 400, 24); fill(dk, -200, 814, W + 400, 6);
  for (let i = -2; i <= 2; i++){ const ax = 540 + i * 232; arch(ax, 784, 176, 330, hi); arch(ax, 784, 150, 314, dk); arch(ax, 1290, 196, 430, hi); arch(ax, 1290, 168, 412, dk);
    if (day){ x.save(); x.globalAlpha = .35; arch(ax + 16, 1290, 130, 380, '#c89a62'); x.restore(); }
    for (let j = -6; j <= 6; j++){ fill(hi, ax + j * 13 - 3, 720, 6, 64); } fill(hi, ax - 84, 712, 168, 10);
    [-1, 1].forEach(d => { if (i === 2 && d > 0) return; const cx = ax + d * 116; fill(hi, cx - 14, 840, 28, 450); fill(day ? 'rgba(120,80,50,.25)' : 'rgba(0,0,0,.3)', cx + 4, 840, 10, 450); fill(hi, cx - 24, 836, 48, 18); fill(hi, cx - 24, 1274, 48, 18); }); }
  fill(fl, -200, 1290, W + 400, 800); for (let r = 0; r < 7; r++){ const y0 = 1290 + r * r * 12 + r * 12, y1 = 1290 + (r + 1) * (r + 1) * 12 + (r + 1) * 12, s0 = 1 + r * .28, s1 = 1 + (r + 1) * .28; for (let c = -7; c < 7; c++) if ((c + r) & 1) poly([[540 + c * 110 * s0, y0], [540 + (c + 1) * 110 * s0, y0], [540 + (c + 1) * 110 * s1, y1], [540 + c * 110 * s1, y1]], fl2); }
}
function fountain(T, day){
  const st = day ? '#c8b494' : '#3a4866', lo = day ? '#8a7458' : '#1c2740', w = day ? '225,245,255' : '150,180,225';
  oval(540, 1420, 250, 58, lo); oval(540, 1402, 250, 58, st); oval(540, 1400, 220, 46, day ? '#5fa8b8' : '#1a3050'); fill(st, 518, 1200, 44, 200); oval(540, 1210, 112, 26, lo); oval(540, 1200, 112, 26, st); fill(st, 528, 1120, 24, 80);
  for (let i = 0; i < 80; i++){ const p = fr(hs(i) + T * .9), a = hs(i + 1) * TAU; oval(540 + Math.cos(a) * p * 96, 1118 - Math.sin(p * Math.PI) * 60 + p * p * 90, 3.4, 5, `rgba(${w},.85)`); } for (let i = 0; i < 90; i++){ const p = fr(hs(i + 4) + T * 1.1), a = hs(i + 6) * TAU; oval(540 + Math.cos(a) * (110 + p * 30), 1204 + Math.sin(a) * 20 + p * p * 190, 2.8, 8, `rgba(${w},.7)`); }
  for (let i = 0; i < 4; i++){ const p = fr(T * .7 + i / 4); x.strokeStyle = `rgba(${w},${.6 * (1 - p)})`; x.lineWidth = 3; x.beginPath(); x.ellipse(540, 1400, 80 + p * 130, 16 + p * 28, 0, 0, TAU); x.stroke(); }
}
function pot(px, base, s, T, col, green){ x.save(); x.translate(px, base); x.scale(s, s); for (let i = 0; i < 17; i++) leaf(0, -70, 170, -Math.PI / 2 + (i - 8) * .18 + Math.sin(T * 1.3 + i) * .05, i % 2 ? green : mixc(green, '#000000', .25)); poly([[-56, -80], [56, -80], [38, 0], [-38, 0]], col); fill(mixc(col, '#ffffff', .15), -62, -90, 124, 18); x.restore(); }
FILM.courtyard = (T, k, t) => {
  x.save(); cam(1.18 - k * .14, 540, 900); patio(T, k, true);
  x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++){ const sw = Math.sin(T * .3 + i) * 26; poly([[780 + i * 60, -100], [850 + i * 60, -100], [150 + i * 190 + sw, 1700], [-10 + i * 190 + sw, 1700]], 'rgba(255,226,150,.055)'); } x.restore();
  [[70, 1330, .8, 1], [985, 1335, .8, -1]].forEach(([px, b, s, d], i) => person(px + d * t * 34, b, s, T, i * 2, { walk: true, pace: 3.4, stride: .45, skin: i ? '#c08a64' : '#8a5a3e', hair: '#2a1a14', dir: d, col: i ? '#7a3a34' : '#2f5570', hat: i ? 'sombrero' : undefined }));
  person(765 - t * 14, 1380, .92, T, 8, { walk: true, pace: 3.4, stride: .45, skin: '#d3a07a', hair: '#3a2018', dir: -1, robe: true, col: '#c0524a' });
  fountain(T, true); pot(130, 1480, 1.3, T, '#b5603a', '#4f8a3e'); pot(950, 1480, 1.35, T, '#b5603a', '#4f8a3e'); pot(320, 1330, .6, T, '#b5603a', '#5f9a44'); pot(760, 1330, .6, T, '#b5603a', '#5f9a44');
  person(330, 1470, 1.15, T, 4, { col: '#40465e', skin: '#c79270', hair: '#2c1c16', hands: [[-26, -286], [34, -286]] }); x.save(); x.translate(330, 1470); x.scale(1.15, 1.15); x.rotate(Math.sin(T * 1.1 + 4) * .025); fill('#1d1f28', -28, -318, 64, 40); fill('#1d1f28', -8, -326, 24, 10); oval(4, -297, 15, 15, '#0c0d12'); oval(4, -297, 9, 9, '#5a7a9a'); x.restore(); const fl = fr(t / 1.5); if (fl < .12 && t > .4 && t < 4) glow(336, 1128, 260, '255,255,255', .85 * clamp(fl / .02) * (1 - fl / .12));
  x.restore();
  for (let i = 0; i < 11; i++){ const go = Math.max(0, t - .5 - i * .06); bird(200 + i * 46 + go * (140 + i * 9), 1130 - go * (250 + hs(i) * 130), 1, T, i, '#f2f2f2'); }
  motes(T, 50, 9, '255,240,190');
};
FILM.night = (T, k, t) => {
  x.save(); cam(1.04 + k * .14, 540, 1000); patio(T, k, false); fountain(T, false); pot(130, 1480, 1.3, T, '#3a2c3a', '#1c3440'); pot(950, 1480, 1.35, T, '#3a2c3a', '#1c3440');
  // the guard's torch beam sweeps the arches
  const sw = Math.sin(t * 1.1) * .22 - .12, gx = 205, gy = 1190; x.save(); x.translate(gx + 70, gy); x.rotate(sw); const bm = x.createLinearGradient(0, 0, 900, 0); bm.addColorStop(0, 'rgba(255,240,190,.5)'); bm.addColorStop(1, 'rgba(255,240,190,0)'); poly([[0, -6], [950, -170], [950, 170], [0, 6]], bm); x.restore();
  person(gx, 1440, 1.15, T, 3, { hat: 'cap', col: '#0a0e1a', rim: 'rgba(170,195,255,.75)', hands: [[-44, -142], [62, -212]] }); glow(gx + 72, 1194, 60, '255,240,190', .9);
  // the chained spirit crosses, seen only while the beam is near it
  const px = 1010 - t * 92, a = clamp(t / .8) * clamp((5.6 - t) / 1.2) * (.55 + .15 * Math.sin(T * 9)); group(a, () => { person(px, 1400, 1.3, T, 6, { walk: true, pace: 2.4, dir: -1, lean: .16, robe: false, col: '#b9cdf2', hands: [[-24, -170], [46, -164]] }); chains([[px - 60, 1190], [px - 10, 1260], [px + 40, 1390], [px + 160, 1408], [px + 250, 1412]], '#dbe6ff', 11); oval(px + 278, 1392, 34, 34, '#8fa6d6'); }, 1.5);
  const s2 = clamp((t - 1.6) / .5) * clamp((3.8 - t) / .6); group(s2 * .8, () => gent(772, 784, .9, T, 2, { col: '#02040a' }));   // a shadow on the gallery that vanishes
  x.restore(); mist(1420, T, .2, 40, 30, '170,190,230'); motes(T, 40, 19, '190,210,255');
};

// ---------- 5. the Plaza de Armas ----------
FILM.plaza = (T, k, t) => {
  fill(grad(0, 1100, [[0, '#040716'], [1, '#2a3a66']])); stars(T, 90, 700, 5); moon(250, 330, 74);
  x.save(); cam(1.03 + k * .14, 540, 1050); palace(540, 1150, .94, T, { stone: '#52618a', dark: '#070a16', lit: .3 });
  fill(grad(1140, H, [[0, '#26345a'], [1, '#070a14']]), -200, 1140, 1500, 900); for (let i = -9; i < 10; i++) line([[540 + i * 60, 1145], [540 + i * 210, 1920]], 'rgba(0,0,0,.25)', 3); for (let i = 0; i < 8; i++) line([[-200, 1160 + i * i * 13], [1300, 1160 + i * i * 13]], 'rgba(0,0,0,.25)', 3);
  [[60, 1220, 620, 1], [1010, 1230, 680, 4], [250, 1180, 400, 7], [850, 1180, 420, 9]].forEach(([px, b, h, sd]) => palm(px, b, h, T, '#0a1226', sd));
  fill('#5d6c94', 468, 1120, 144, 170); fill('#7484ac', 452, 1106, 176, 20); fill('#3c496e', 440, 1284, 200, 30); person(540, 1108, .95, T, 0, { col: '#8a9ac2', sway: 0, rim: 'rgba(220,232,255,.7)', hands: [[-40, -150], [36, -205]] });
  [[330, 1330], [760, 1330]].forEach(([px, b]) => { line([[px, b], [px, b - 260]], '#080c18', 11); lantern(px, b - 285, 19, true); glow(px, b - 285, 240, '255,195,110', .55); });
  // spirits rising out of the paving
  [[180, 1400, 1.05, .3, 0], [420, 1450, 1.2, .9, 1], [680, 1460, 1.25, .6, 2], [910, 1400, 1.05, 1.2, 3], [560, 1350, .8, 1.6, 4]].forEach(([px, b, s, at, i]) => { const p = clamp((t - at) / 1.3); if (p <= 0) return;
    x.save(); x.beginPath(); x.rect(-300, -300, 2000, b + 300); x.clip(); group(p * (.5 + .12 * Math.sin(T * 2 + i)), () => { const o = { col: '#c3d4f7', robe: i % 2 === 0, hat: i === 2 ? 'hood' : i === 0 ? 'shawl' : undefined, cloth: '#dbe6ff' }; i === 1 || i === 3 ? gent(px, b + (1 - ease(p)) * 330 * s, s, T, i, { col: '#c3d4f7' }) : person(px, b + (1 - ease(p)) * 330 * s, s, T, i, o); }, 1.5); x.restore(); glow(px, b, 130 * s, '170,195,255', .3 * p); });
  x.restore(); mist(1300, T, .32, 46, 44, '175,195,240'); mist(1480, T, .24, 60, 50, '175,195,240');
};

function quill(tip, a, b){ line([tip, [tip[0] + 30, tip[1] - 60]], '#1a0f08', 6); for (let i = 0; i < 20; i++){ leaf(tip[0] + 26 + i * 9, tip[1] - 54 - i * 15, 84 - i, -.4, a); leaf(tip[0] + 26 + i * 9, tip[1] - 54 - i * 15, 70 - i, -1.9, b); } }
// ---------- 6. an eighteenth-century sketch that draws itself ----------
FILM.sketch = (T, k, t) => {
  fill(grad(0, H, [[0, '#d8bf8e'], [1, '#a88452']])); for (let i = 0; i < 60; i++) glow(hs(i) * W, hs(i + 1) * H, 60 + hs(i + 2) * 190, '90,56,24', .08);
  x.save(); cam(1.0 + k * .13, 540, 850, 0, -k * 20); const ink = '#4a2c14', D = clamp(t / 2.4);
  const pen = (pts, w = 5, from = 0) => { const n = clamp((D - from) / .45) * (pts.length - 1); if (n <= 0) return; const out = []; for (let i = 0; i <= Math.floor(n); i++) out.push(pts[i]); const f = n % 1, i = Math.floor(n); if (f && pts[i + 1]) out.push([lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]); if (out.length > 1) line(out, ink, w); return out[out.length - 1]; };
  x.strokeStyle = ink; x.lineWidth = 6; x.strokeRect(70, 190, 940, 1230); x.lineWidth = 2; x.strokeRect(86, 206, 908, 1198);
  // hills, city wall, church towers and roofs
  pen(Array.from({ length: 30 }, (_, i) => [90 + i * 31, 640 - Math.sin(i * .3) * 60 - hs(i) * 24]), 3);
  const roofs = [[96, 860]]; for (let i = 0; i < 13; i++){ const a = 110 + i * 62, h = 740 + hs(i) * 70; roofs.push([a, 860], [a, h], [a + 27, h - 34], [a + 54, h], [a + 54, 860]); } pen(roofs, 4, .05);
  [[330, 560], [410, 560], [700, 600]].forEach(([a, h], i) => pen([[a, 800], [a, h], [a + 26, h - 60], [a + 52, h], [a + 52, 800]], 5, .15 + i * .05)); [356, 436, 726].forEach((a, i) => { pen([[a, 502 + (i === 2 ? 40 : 0)], [a, 456 + (i === 2 ? 40 : 0)]], 4, .56); pen([[a - 14, 474 + (i === 2 ? 40 : 0)], [a + 14, 474 + (i === 2 ? 40 : 0)]], 4, .55); });
  pen([[92, 900], [300, 900], [300, 870], [330, 870], [330, 900], [560, 900], [560, 870], [590, 870], [590, 900], [988, 900]], 6, .2);
  pen([[820, 890], [820, 660], [806, 660], [842, 610], [878, 660], [864, 660], [864, 890]], 6, .3); // the Morro light
  // ship
  const rx = 420 + t * 14, ry = 1255 + Math.sin(T * 1.7) * 6; const hull = [[-190, 0], [-150, 80], [0, 100], [150, 78], [215, -14], [120, 6], [-110, 0], [-130, -46], [-190, -50], [-190, 0]].map(([a, b]) => [rx + a, ry + b]), waves = () => { for (let r = 0; r < 7; r++) pen(Array.from({ length: 24 }, (_, i) => [100 + i * 38, 960 + r * 64 + Math.sin(i * 1.1 + r + T * 1.5) * 7]).filter((_, i) => hs(i + r * 9) > .12), 2.5, .1 + r * .05); }; waves(); x.save(); x.globalAlpha = clamp((D - .55) / .2); poly(hull, '#bd9d68'); x.restore(); pen(hull, 6, .3);
  [[-80, 230], [30, 280], [120, 200]].forEach(([m, h], i) => { pen([[m, 0], [m, -h]].map(([a, b]) => [rx + a, ry + b]), 5, .42); pen([[m - 46, -h + 20], [m + 46, -h + 20], [m + 28, -h + 66], [m + 50, -h + 112], [m, -h + 98], [m - 50, -h + 112], [m - 68, -h + 66], [m - 46, -h + 20]].map(([a, b]) => [rx + a, ry + b]), 4, .5); });
  for (let i = 0; i < 70 * D; i++){ const a = 110 + hs(i) * 860, b = 760 + hs(i + 1) * 130; line([[a, b], [a - 14, b + 26]], 'rgba(74,44,20,.4)', 2); }
  words('LA HABANA', 540, 312, 'bold 78px Georgia, serif', ink, clamp((t - .3) / .6), 0); words('siglo XVIII', 540, 366, 'italic 44px Georgia, serif', ink, clamp((t - .7) / .6), 0);
  const lift = ease(clamp((t - 2.3) / .8)); if (lift < 1) quill([190 + D * 640 + Math.sin(t * 11) * 14 + lift * 500, 980 + Math.sin(t * 3.4) * 150 + Math.sin(t * 13) * 9 - lift * 1300], '#efe4cc', '#d6c7a4');
  x.restore(); fill('rgba(60,30,8,.12)');
};

// ---------- 7. the royal post office ----------
function letter(px, py, r, s, seal){ x.save(); x.translate(px, py); x.rotate(r); x.scale(s, s); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 22; fill('#e9dab6', -190, -120, 380, 240); x.shadowBlur = 0; line([[-190, -120], [0, 26], [190, -120]], '#b79d6c', 5); line([[-190, 120], [-40, 0]], '#cdb584', 3); line([[190, 120], [40, 0]], '#cdb584', 3); if (seal){ for (let i = 0; i < 11; i++) oval(Math.cos(i * .571) * 30, 22 + Math.sin(i * .571) * 30, 15, 15, '#8e1720'); oval(0, 22, 34, 34, '#b3212c'); poly([[-19, 34], [-22, 8], [-10, 20], [0, 4], [10, 20], [22, 8], [19, 34]], '#6e0f17'); } x.restore(); }
FILM.postoffice = (T, k, t) => {
  fill('#2a170d'); for (let i = 0; i < 9; i++){ fill(i % 2 ? '#38200f' : '#301b0e', i * 124, 0, 122, H); fill('#180c06', i * 124 + 120, 0, 5, H); } glow(250, 480, 950, '255,180,90', .42 + .03 * Math.sin(T * 9));
  x.save(); cam(1.03 + k * .12, 540, 850); x.save(); x.translate(620, 610); x.rotate(.1); fill('#efe2c2', -290, -360, 580, 760); x.restore();
  words('REAL CORREO', 612, 340, 'bold 50px Georgia, serif', '#4a2c14', 1, 0); words('de La Habana', 610, 392, 'italic 38px Georgia, serif', '#4a2c14', 1, 0);
  const n = clamp(t / 4.2) * 7; let tip = [400, 460]; for (let r = 0; r < 7; r++){ const f = clamp(n - r); if (!f) break; const pts = []; for (let i = 0; i <= 300 * f; i++) pts.push([380 + i * 1.52 + r * -5 + Math.sin(i * .5) * 4, 462 + r * 66 + i * .152 + Math.sin(i * .5 + r) * 7 * (.5 + Math.abs(Math.sin(i * .071 + r * 2)))]); if (pts.length > 1) line(pts, '#3a2210', 4); tip = pts[pts.length - 1]; }
  for (let b = 0; b < 4; b++) for (let a = 0; a <= 3 - b; a++){ const px = 872 + a * 40 + b * 20, py = 1010 - b * 27; oval(px, py + 6, 27, 20, 'rgba(0,0,0,.35)'); oval(px, py, 25, 19, '#b5872a'); oval(px, py - 4, 24, 17, '#ecc764'); oval(px, py - 4, 15, 10, '#d3a53f'); }
  quill(tip, '#f4efe4', '#dcd4c2');
  [[190, 1010, -.3, 0], [860, 1190, .24, .5], [470, 1250, -.08, 1.0]].forEach(([a, b, r, at], i) => { const p = clamp((t - at) / .45), e = 1 - Math.pow(1 - p, 3); if (p > 0) letter(a + (1 - e) * (i === 1 ? 900 : -900), b - (1 - e) * 300, r + (1 - e) * 3, 1, i < 2 || t > 2.25); });
  // the wax stamp comes down
  const d = t < 1.9 ? 1 : t < 2.15 ? 1 - ease((t - 1.9) / .25) : t < 2.45 ? 0 : ease(clamp((t - 2.45) / .4)); const sx = 472, sy = 1266 - d * 300; if (t > 1.4 && t < 3.6){ x.save(); x.translate(sx + d * 1000, sy); x.rotate(d * .35); oval(0, 0, 42, 18, '#b08a3a'); fill('#8a6a28', -20, -60, 40, 58); fill('#4a2414', -26, -190, 52, 140); oval(0, -192, 40, 34, '#4a2414'); line([[18, -150], [150, -250], [420, -330]], '#1d2c50', 92); oval(34, -150, 56, 46, '#b9835f'); x.restore(); }
  if (t > 2.12 && t < 2.6) glow(472, 1270, 200, '255,120,80', .5 * (1 - (t - 2.12) / .48));
  candle(90, 640, 240, 64, false, T, 3); oval(90, 644, 66, 18, '#8a6a28');
  x.restore(); motes(T, 50, 90);
};

// ---------- 8. the corridor of mirrors ----------
FILM.corridor = (T, k, t) => {
  CZ = ease(k) * 6; CX = Math.sin(t * .8) * .18; CY = 1.65; HY = 860; const E = 17, R = 2.1, C = 4.6, fl = 1 - .3 * Math.pow(clamp(Math.sin(T * 3.1) * Math.sin(T * 1.9 + 1) + .15 * Math.sin(T * 11)), 2);
  fill('#0a0709');
  quad([[-R, 0, E], [-R, C, E], [R, C, E], [R, 0, E]], '#3a2a26');
  for (let s of [-1, 1]) quad([[s * R, 0, CZ + .3], [s * R, C, CZ + .3], [s * R, C, E], [s * R, 0, E]], s < 0 ? '#4c3430' : '#553a33');
  quad([[-R, C, CZ + .3], [R, C, CZ + .3], [R, C, E], [-R, C, E]], '#241a1c');
  for (let r = 16; r >= Math.floor(CZ); r--) for (let c = 0; c < 6; c++){ const a = -R + c * .7, z0 = Math.max(r, CZ + .3), z1 = r + 1; if (z1 <= z0) continue; quad([[a, 0, z0], [a + .7, 0, z0], [a + .7, 0, z1], [a, 0, z1]], mixc((r + c) & 1 ? '#c9b9a4' : '#2c2226', '#1a1114', clamp((r - CZ) / 15) * .7)); }
  const [ex, ey] = P(0, 0, E), es = size(E) * 1.8 / 330, seen = clamp((t - .7) / .3) * clamp((fl - .78) / .14) * clamp((4.3 - t) / .25); arch(ex, ey, size(E) * 1.9, size(E) * 3.4, '#0b0a12'); glow(ex, ey - 160, 200, '150,180,255', .35); group(seen, () => gent(ex, ey, es * 1.15, T, 1, { col: '#020205' }));
  for (let i = 5; i >= 0; i--){ const z = 2.4 + i * 2.6; if (z + 1 < CZ + .6) continue; const dm = clamp((z - CZ) / 15) * .6;
    [-1, 1].forEach(s => { const X = s * (R - .02);
      if ((i + (s > 0 ? 1 : 0)) % 2){ quad(archOnWall(X, z, .78, 0, 2.5), mixc('#8a6a3a', '#1a1114', dm)); quad(archOnWall(X, z, .66, 0, 2.45), mixc('#3a2016', '#120b0c', dm)); [-.34, .34].forEach(q => [[.3, 1.1], [1.35, 2.3]].forEach(([a, b]) => quad([[X, a, z + q - .22], [X, b, z + q - .22], [X, b, z + q + .22], [X, a, z + q + .22]], mixc('#5c3520', '#120b0c', dm)))); }
      else { const el = (rz, ry) => Array.from({ length: 26 }, (_, a) => [X, 2.05 + Math.sin(a / 26 * TAU) * ry, z + Math.cos(a / 26 * TAU) * rz]); quad(el(.88, 1.32), mixc('#6b4c1c', '#120b0c', dm)); quad(el(.82, 1.25), mixc('#d0a54a', '#1a1114', dm)); const inner = el(.7, 1.12); quad(inner, mixc('#5d7288', '#16141c', dm));
        const pz = P(X, 2, z); x.save(); x.beginPath(); inner.map(p => P(...p)).forEach(([a, b], n) => n ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.clip(); const sc = size(z); glow(pz[0], pz[1] - sc * .4, sc, '190,215,245', .3);
        const vis = .45 + .35 * Math.sin(T * 1.4 + i * 2); group(vis, () => { x.translate(pz[0], P(X, .7, z)[1]); x.scale(.42, 1); (i % 3 ? gent : (a, b, c2, d) => dama(a, b, c2, d))(0, 0, sc * 1.75 / 330, T, i, { col: '#0a0c16' }); });
        for (let c = 0; c < 9; c++){ let a = c * .7, r = 0, pts = [[X, 2.5, z + .15]]; for (let j = 0; j < 4; j++){ r += .16 + hs(c * 5 + j + i) * .26; a += (hs(c + j * 3 + i) - .5) * .6; pts.push([X, 2.5 + Math.sin(a) * r, z + .15 + Math.cos(a) * r]); } line(pts.map(p => P(...p)), 'rgba(235,242,255,.7)', Math.max(1, sc * .012)); } x.restore(); }
      const [cx, cy] = P(X - s * .18, 2.35, z + 1.3); if (z + 1.3 > CZ + .8){ const q = size(z + 1.3) / 330, near = clamp((z + .5 - CZ) / 1.6); fill('#c9a24a', cx - 5 * q, cy, 10 * q, 40 * q); flame(cx, cy, 1.5 * q * fl, T, i * 3 + s); glow(cx, cy, 420 * q, '255,170,80', .28 * fl * near); } }); }
  [14, 9.5, 5].forEach((z, i) => { const a = clamp((z - CZ - 2) / 1.1); if (a) group(a, () => chandelier(P(0, 0, z)[0], P(0, 3.35, z)[1], size(z) * .0036, T + i, fl)); });
  fill(`rgba(0,0,0,${(1 - fl) * .8})`); motes(T, 80, 60, '230,210,180');
};

// ---------- 9. shadows spreading across the city ----------
FILM.skyline = (T, k, t) => {
  fill(grad(0, 1050, [[0, '#050818'], [.7, '#22305c'], [1, '#6a5a86']])); stars(T, 130, 800, 21); moon(790, 400, 92); mist(560, T, .2, 36, 60, '150,165,215');
  x.save(); cam(1.04 + k * .12, 540, 1050); const sc = t * 34, alive = 1 - k * 1.05;
  skyline(1010, T, 60 + sc * .4, '#1b2548', .18, alive); capitolio(420 - sc * .55, 1040, .62, T, { stone: '#3a4a78' }); skyline(1080, T, 330 + sc * .75, '#121a38', .4, alive);
  [[770 - sc, 1110], [866 - sc, 1110]].forEach(([a, b]) => { fill('#0b1128', a, b - 270, 62, 280); x.fillStyle = '#0b1128'; x.beginPath(); x.arc(a + 31, b - 270, 34, Math.PI, 0); x.fill(); line([[a + 31, b - 300], [a + 31, b - 350]], '#0b1128', 6); line([[a + 17, b - 332], [a + 45, b - 332]], '#0b1128', 6); arch(a + 31, b - 200, 26, 50, '#ffbf6a'); });
  skyline(1170, T, 640 + sc * 1.3, '#090e22', .5, alive); fill('#070a18', -200, 1190, 1600, 800);
  [[90, 1350, 330, 1], [1060, 1360, 400, 4], [1330, 1350, 300, 7]].forEach(([a, b, h, i]) => palm(a - sc * .9, b, h, T, '#04060f', i));
  // long fingers of shadow crawl over the rooftops
  for (let f = 0; f < 6; f++){ const g = clamp(k * 1.5 - f * .06), bx = 60 + f * 200; if (g <= 0) continue; const len = 640 * ease(g), pts = []; for (let j = 0; j <= 12; j++) pts.push([bx + Math.sin(j * .5 + f + T * .7) * 36 + (j / 12) * 60, 1420 - len * j / 12, 74 * (1 - j / 12) + 6]); poly(pts.map(([a, b, w]) => [a - w, b]).concat(pts.reverse().map(([a, b, w]) => [a + w, b])), 'rgba(2,3,10,.62)'); }
  fill('rgba(2,3,10,.62)', -200, 1420, 1600, 700); x.restore(); bats(T, 9, 540, 700, 760); mist(1120, T, .2, 50, 66, '130,145,200');
};

// ---------- 10. the abandoned mansion ----------
FILM.mansion = (T, k, t) => {
  const fl = Math.max(0, 1 - Math.abs(t - 1.9) / .1, .7 - Math.abs(t - 2.12) / .1); fill(grad(0, 1200, [[0, '#070a14'], [1, '#3d4a5c']])); for (let i = 0; i < 8; i++){ x.save(); x.translate(fr(hs(i) + T * .03) * 1600 - 260, 260 + hs(i + 1) * 420); x.scale(1, .3); glow(0, 0, 400, '12,16,28', .55); x.restore(); }
  if (fl > 0){ fill(`rgba(205,220,250,${fl * .5})`); bolt(180, 0, 800, 41, fl); }
  x.save(); cam(1.0 + k * .2, 540, 900); const w = mixc('#6d7268', '#c8d2e0', fl * .4), hi = mixc(w, '#ffffff', .2), dk = '#0a0b10';
  fill(w, 170, 640, 740, 640); fill(hi, 150, 612, 780, 34); fill(w, 330, 520, 420, 96); poly([[310, 524], [770, 524], [540, 410]], hi); poly([[370, 512], [710, 512], [540, 432]], mixc(w, dk, .3));
  for (let i = 0; i < 50; i++) oval(180 + hs(i) * 720, 640 + hs(i + 1) * 620, 14 + hs(i + 2) * 42, 10 + hs(i + 3) * 40, `rgba(30,36,30,${.1 + hs(i) * .2})`);
  [230, 350, 730, 850].forEach((a, i) => { arch(a, 860, 78, 170, dk); arch(a, 1160, 78, 200, dk); [[-52, 690], [40, 960]].forEach(([d, y], j) => { x.save(); x.translate(a + d, y); x.rotate((hs(i * 3 + j) - .5) * .5 + Math.sin(T * 1.6 + i) * .05); fill('#38504a', 0, 0, 34, j ? 190 : 160); for (let q = 0; q < 8; q++) fill('#22332f', 4, 10 + q * 18, 26, 5); x.restore(); }); });
  arch(540, 880, 130, 220, dk); const on = clamp((t - .8) / .15) * (.6 + .4 * clamp(1.7 * lerp(hs(Math.floor(T * 7)), hs(Math.floor(T * 7) + 1), ease(fr(T * 7))))); if (on){ x.save(); x.globalAlpha = on; arch(540, 880, 130, 220, '#e9b65c'); x.restore(); glow(540, 780, 330, '255,190,95', .55 * on); group(on * clamp((t - 1.1) / .4), () => { x.beginPath(); x.rect(476, 660, 128, 220); x.clip(); person(540, 960, .78, T, 3, { robe: true, hat: 'shawl', col: '#05050a', cloth: '#05050a' }); }); }
  fill(hi, 440, 880, 200, 16); for (let i = -7; i <= 7; i++) fill('#0c0d12', 538 + i * 13, 826, 4, 56); fill('#0c0d12', 440, 820, 200, 6);
  [420, 480, 600, 660].forEach(a => { fill(hi, a - 16, 910, 32, 370); fill('rgba(0,0,0,.25)', a + 4, 910, 12, 370); fill(hi, a - 24, 900, 48, 16); }); arch(540, 1280, 84, 290, dk); for (let i = 0; i < 4; i++) fill(mixc(hi, dk, i * .12), 390 - i * 22, 1280 + i * 14, 300 + i * 44, 14);
  for (let v = 0; v < 9; v++){ let a = 170 + v * 92, b = 1290; const pts = [[a, b]]; for (let j = 0; j < 12; j++){ a += (hs(v * 13 + j) - .5) * 60; b -= 24 + hs(v + j) * 34; pts.push([a, b]); } line(pts, '#16231a', 7); pts.forEach(([p, q], j) => { leaf(p, q, 36, hs(j + v) * 6 + Math.sin(T * 1.7 + j) * .1, '#1f3324'); leaf(p, q, 30, hs(j + v + 4) * 6, '#2b4430'); }); }
  fill(grad(1278, H, [[0, '#1c261c'], [1, '#05070a']]), -200, 1278, 1500, 900); for (let i = 0; i < 4; i++) fill(mixc(hi, dk, i * .12), 390 - i * 22, 1280 + i * 14, 300 + i * 44, 14); x.restore();
  // fence sliding past in front
  const o = -t * 42; for (let i = 0; i < 26; i++){ const a = i * 58 + o; fill('#05060a', a, 1110, 11, 420); poly([[a - 9, 1112], [a + 20, 1112], [a + 5, 1064]], '#05060a'); } fill('#05060a', -20, 1160, W + 40, 13); fill('#05060a', -20, 1440, W + 40, 13);
  for (let i = 0; i < 40; i++) leaf(hs(i) * W, 1560, 120 + hs(i + 1) * 130, -Math.PI / 2 + (hs(i + 2) - .5) * 1.2 + Math.sin(T * 1.5 + i) * .07, '#070c0a'); falling(T, 14, '#2e3a28', 26, 15, 1.6); bats(T, 7, 540, 540, 700); mist(1350, T, .24, 50, 71, '160,175,190');
};

// ---------- 11. Colón Cemetery ----------
FILM.cemetery = (T, k, t) => {
  fill(grad(0, 1000, [[0, '#060a1a'], [1, '#34466e']])); stars(T, 110, 760, 33); moon(270, 360, 86);
  x.save(); cam(1.04 + k * .1, 540, 1000); const s = t * 26;
  // the domed chapel at the end of the avenue
  const c = '#7f86a2', d = '#141c34'; fill(c, 420, 790, 240, 220); arch(540, 1010, 74, 150, d); [450, 630].forEach(a => arch(a, 940, 34, 86, d)); fill(mixc(c, '#ffffff', .2), 408, 776, 264, 18); fill(c, 462, 690, 156, 90); for (let i = 0; i < 5; i++) arch(478 + i * 31, 776, 16, 56, d); x.fillStyle = mixc(c, '#ffffff', .12); x.beginPath(); x.moveTo(452, 694); x.bezierCurveTo(456, 590, 510, 560, 540, 558); x.bezierCurveTo(570, 560, 624, 590, 628, 694); x.fill(); line([[540, 560], [540, 490]], c, 9); line([[518, 514], [562, 514]], c, 9); glow(540, 960, 110, '255,190,100', .5);
  fill(grad(1000, H, [[0, '#2b3a5e'], [1, '#080c18']]), -200, 1000, 1500, 1000); poly([[500, 1004], [580, 1004], [1050, 1920], [30, 1920]], '#47557c'); for (let i = 0; i < 9; i++) line([[500 - i * i * 6, 1010 + i * i * 11], [580 + i * i * 6, 1010 + i * i * 11]], 'rgba(0,0,0,.25)', 3);
  for (let r = 0; r < 6; r++){ const p = r / 5, y = 1030 + p * p * 420, sc = .34 + p * p * 1.15; [-1, 1].forEach(sd => { for (let j = 0; j < 3; j++){ const px = 540 + sd * (110 + p * 200 + j * (150 + p * 190)) - s * p * .7 * sd * -1; if (px > -250 && px < 1330) tomb(px, y, sc * .8, (r * 2 + j + (sd > 0 ? 1 : 0)) % 4, mixc('#8b98bc', '#e4e9f5', p * .8), '#1a2340'); } }); if (r === 2) mist(1090, T, .3, 40, 80, '170,188,230'); }
  [[60, 1130, 520, 2], [1030, 1130, 560, 5]].forEach(([a, b, h, sd]) => palm(a, b, h, T, '#0a1124', sd));
  const g = clamp((t - .8) / .8); group(g * .55, () => dama(540, 1150 + Math.sin(T * 1.5) * 5, .5, T), 1); x.restore();
  mist(1240, T, .3, 56, 85, '170,188,230'); mist(1420, T, .26, 70, 90, '170,188,230'); fireflies(T, 12, 0, 1000, W, 400, 4);
};

// ---------- 12. the statue turns its head ----------
FILM.angel = (T, k, t) => {
  fill(grad(0, H, [[0, '#050815'], [.6, '#1d2948'], [1, '#05070f']])); stars(T, 60, 900, 51); glow(540, 620, 720, '150,175,235', .38); for (let i = 0; i < 7; i++) palm(i * 180 - 20, 1420, 460 + hs(i) * 330, T, '#0a1022', i);
  x.save(); cam(1.0 + ease(k) * .42, 540, 640); const q = ease(clamp((t - 1.3) / 1.5)); fill('#5b6888', 330, 1370, 420, 900); fill('#8492b4', 300, 1340, 480, 40); angel(540, 1342, .96, q, T); x.restore();
  const f = .5 + .5 * Math.sin(T * 8); glow(200, 1300, 460, '255,170,80', .26 + .06 * f); glow(880, 1340, 460, '255,170,80', .26 + .06 * f);
  [[90, 1500, 230, 0], [210, 1520, 150, 0], [880, 1520, 180, 0], [1000, 1500, 260, 0]].forEach(([a, b, h, r], i) => candle(a, b, h, 48, !!r, T, i * 4)); falling(T, 16, '#cfd6ea', 20, 32, 1); mist(1440, T, .28, 46, 95, '165,185,230');
};

// ---------- 13. a figure at the iron gate ----------
FILM.gate = (T, k, t) => {
  fill(grad(0, 1300, [[0, '#0a1022'], [1, '#6a7ea2']])); moon(540, 560, 150, .5); mist(760, T, .4, 60, 100, '190,205,235'); [[130, 1240, 720, 3], [940, 1240, 780, 6]].forEach(([a, b, h, s]) => palm(a, b, h, T, '#0b1428', s));
  fill(grad(1220, H, [[0, '#34456a'], [1, '#05070f']]), 0, 1220, W, 800); mist(1180, T, .5, 80, 103, '190,205,235');
  const px = 540 + (1 - ease(clamp(t / 3))) * 300; x.save(); cam(1.02 + k * .16, 540, 1000); group(.96, () => { dama(px, 1310, 1.45, T, { dir: -1 }); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .9 * (1 - ease(clamp((t - 2.4) / 2))); fill('#0a0f20', -300, 0, 1700, 1500); }); glow(px, 1050, 330, '225,235,255', .3); // starts as a dark shape, then whitens
  const op = ease(clamp((t - 2.6) / 2.6)) * .55, ir = '#04060c'; [-1, 1].forEach(sd => { x.save(); x.translate(540 + sd * 400, 0); x.scale(1 - op, 1); for (let i = 0; i <= 8; i++){ const a = -sd * i * 49, top = 860 - Math.sin(i / 8 * Math.PI / 2) * 190; fill(ir, a - 7, top, 14, 1420 - top); leaf(a, top + 4, 50, -Math.PI / 2, ir); } [930, 1180, 1390].forEach(y => fill(ir, sd > 0 ? -400 : 0, y, 400, 14)); for (let i = 0; i < 4; i++){ x.strokeStyle = ir; x.lineWidth = 9; x.beginPath(); x.arc(-sd * (50 + i * 98), 1055, 40, 0, TAU); x.stroke(); x.beginPath(); x.arc(-sd * (50 + i * 98), 1055, 18, 0, 5); x.stroke(); } x.restore(); });
  [90, 990].forEach(a => { fill('#1b2540', a - 62, 700, 124, 740); fill('#33426a', a - 76, 676, 152, 32); lantern(a, 620, 32, true); glow(a, 620, 320, '255,190,105', .5); }); x.restore();
  mist(1330, T, .5, 110, 106, '190,205,235'); mist(1470, T, .42, 140, 111, '190,205,235');
};

// ---------- 14. La Dama de Blanco, close ----------
FILM.dama = (T, k, t) => {
  fill(grad(0, H, [[0, '#0a0e20'], [1, '#141a34']])); glow(540, 700, 900, '170,190,255', .4); for (let i = 0; i < 9; i++) glow(fr(hs(i) + T * .02) * 1300 - 100, hs(i + 1) * 1200, 34 + hs(i + 2) * 50, '255,190,110', .22);
  x.save(); cam(1.0 + k * .16, 540, 760); const w = (i, a) => Math.sin(T * 1.5 + i) * a;
  x.fillStyle = 'rgba(214,224,250,.4)'; x.beginPath(); x.moveTo(540, 290); x.bezierCurveTo(280, 300, 260, 760, 150 + w(0, 40), 1200); x.lineTo(60 + w(1, 50), 2100); x.lineTo(1020 + w(2, 50), 2100); x.bezierCurveTo(900 + w(3, 40), 1200, 820, 300, 540, 290); x.fill();
  x.fillStyle = '#15101c'; x.beginPath(); x.moveTo(540, 370); x.bezierCurveTo(330, 370, 330, 700, 330 + w(4, 14), 1080); x.lineTo(450, 1120); x.lineTo(630, 1120); x.lineTo(752 + w(5, 14), 1080); x.bezierCurveTo(750, 700, 750, 370, 540, 370); x.fill();
  poly([[478, 860], [602, 860], [626, 1040], [560, 1140], [520, 1140], [454, 1040]], '#d8c6ca'); x.fillStyle = grad(1010, 1700, [[0, '#f4f4fb'], [1, '#aab6dc']]); x.beginPath(); x.moveTo(456, 1040); x.bezierCurveTo(330, 1060, 210, 1120, 190, 1300); x.lineTo(130, 2100); x.lineTo(950, 2100); x.lineTo(890, 1300); x.bezierCurveTo(870, 1120, 750, 1060, 624, 1040); x.quadraticCurveTo(540, 1180, 456, 1040); x.fill();
  for (let r = 0; r < 6; r++) for (let i = 0; i < 15; i++){ const a = 214 + i * 46 + (r % 2) * 23, b = 1200 + r * 54 + Math.pow(Math.abs(i - 7) / 7, 2) * 60 - (r ? 0 : 0); x.strokeStyle = 'rgba(120,134,180,.5)'; x.lineWidth = 3; for (let p = 0; p < 5; p++){ x.beginPath(); x.arc(a + Math.cos(p * 1.257) * 9, b + Math.sin(p * 1.257) * 9, 7, 0, TAU); x.stroke(); } } for (let i = 0; i < 17; i++){ const u = i / 16, a = lerp(456, 624, u), b = 1040 + Math.sin(u * Math.PI) * 72; oval(a, b, 9, 9, '#ffffff'); }
  const fg = x.createLinearGradient(400, 0, 690, 0); fg.addColorStop(0, '#f6ecee'); fg.addColorStop(1, '#b9a8be'); x.fillStyle = fg; x.beginPath(); x.moveTo(402, 620); x.bezierCurveTo(400, 430, 680, 430, 678, 620); x.bezierCurveTo(676, 780, 610, 906, 540, 908); x.bezierCurveTo(470, 906, 404, 780, 402, 620); x.fill();
  x.fillStyle = '#15101c'; x.beginPath(); x.moveTo(540, 446); x.bezierCurveTo(430, 456, 404, 560, 396, 700); x.bezierCurveTo(350, 560, 400, 400, 540, 392); x.bezierCurveTo(680, 400, 730, 560, 684, 700); x.bezierCurveTo(676, 560, 650, 456, 540, 446); x.fill();
  const op = ease(clamp((t - .9) / .5)) * (1 - Math.max(0, 1 - Math.abs(fr(t / 2.6 + .1) - .05) / .04)); [-1, 1].forEach(d => { const a = 540 + d * 62; oval(a, 668, 46, 30, 'rgba(110,84,130,.4)'); line([[a - d * 36, 584], [a - d * 6, 590], [a + d * 20, 602], [a + d * 42, 622]], '#3a2c38', 7); if (op > .01){ oval(a, 664, 33, 19 * op, '#f4f2f6'); oval(a, 664, 15, 15 * op, '#6d86b8'); oval(a, 664, 7, 7 * op, '#0a0a12'); oval(a - 5, 658, 4, 4 * op, '#fff'); } x.strokeStyle = '#1c1420'; x.lineWidth = 7; x.beginPath(); x.moveTo(a - 36, 663); x.quadraticCurveTo(a, lerp(692, 622, op), a + 36, 663); x.stroke(); });
  line([[540, 676], [530, 752], [550, 758]], 'rgba(130,100,120,.6)', 5); x.fillStyle = '#a5566a'; x.beginPath(); x.moveTo(498, 822); x.quadraticCurveTo(524, 798, 540, 807); x.quadraticCurveTo(556, 798, 582, 822); x.quadraticCurveTo(540, 842, 498, 822); x.fill(); line([[498, 822], [540, 816], [582, 822]], '#5e2a3a', 4);
  const tr = clamp((t - 1.5) / 1.5); if (tr > 0){ line([[484, 692], [476, 692 + tr * 130]], 'rgba(225,238,255,.75)', 5); oval(476, 694 + tr * 130, 7, 10, '#eaf4ff'); }
  const v = ease(clamp((t - .3) / 1.2)); x.save(); x.translate(0, -v * 60); x.globalAlpha = 1 - v; x.fillStyle = 'rgba(240,244,255,.28)'; x.beginPath(); x.moveTo(350, 560); x.quadraticCurveTo(540, 300, 730, 560); x.lineTo(760 + w(6, 16), 980); x.quadraticCurveTo(540, 930 + w(7, 14), 320 + w(8, 16), 980); x.fill(); for (let i = 0; i < 19; i++){ const u = i / 18; oval(lerp(322, 758, u), 978 - Math.sin(u * Math.PI) * 24, 11, 11, 'rgba(255,255,255,.6)'); } x.restore();
  for (let i = -6; i <= 6; i++){ const a = 540 + i * 27, b = 392 + i * i * 2.4; for (let p = 0; p < 5; p++) oval(a + Math.cos(p * 1.257) * 10, b + Math.sin(p * 1.257) * 10, 9, 9, '#f4f4fb'); oval(a, b, 6, 6, '#f0cf8a'); }
  x.restore(); falling(T, 18, '#eef1ff', 24, 71, 1.1); motes(T, 40, 14, '220,230,255');
};

// ---------- 15. searching the dimly lit streets ----------
FILM.alley = (T, k, t) => {
  fill(grad(0, 950, [[0, '#050814'], [1, '#2a3860']])); stars(T, 60, 560, 15); moon(560, 330, 60);
  const z = 13 - t * 1.75; street(T, { ...NIGHT, z: 1.2, x: .2, lit: .1, lamp: Z => Math.max(clamp((z + .5 - Z) / 1.6), clamp(Z - 25)), cast: [[-.2 + Math.sin(t * 1.2) * .5, z, (a, b, s) => { glow(a, b - 170 * s, 420 * s, '205,220,255', .5); group(.93, () => dama(a, b - (8 + Math.sin(T * 2) * 6) * s, s, T, { hands: [[-70 - Math.sin(t * 1.6) * 8, -214 + Math.sin(t * 1.6) * 22], [76, -226 - Math.sin(t * 1.6) * 22]] })); }]] });
  mist(1010, T, .35, 50, 120, '170,190,235'); mist(1260, T, .3, 80, 126, '170,190,235'); mist(1450, T, .26, 110, 131, '170,190,235');
};

// ---------- 16. the wedding night ----------
FILM.wedding = (T, k, t) => {
  const dead = ease(clamp((t - 1.7) / .7)); fill(grad(0, H, [[0, mixc('#4a2a2c', '#0b0d1c', dead)], [.6, mixc('#a8683e', '#27203c', dead)], [1, '#0c0608']])); glow(540, 800, 850, '255,200,130', .5 * (1 - dead * .75));
  x.save(); cam(1.02 + k * .12, 540, 1000); const wl = mixc('#c08a5c', '#2a2644', dead); fill(wl, -100, 380, 1300, 920); for (let i = 0; i < 4; i++){ const a = 120 + i * 280; arch(a, 1290, 190, 700, mixc(wl, '#ffffff', .18)); arch(a, 1290, 160, 680, mixc('#5a3028', '#0d0f20', dead)); } fill(mixc('#6a3a28', '#0e0c18', dead), -100, 1290, 1300, 800);
  for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 90, 1290], [540 + (i - 4) * 260, 1900]], 'rgba(0,0,0,.2)', 4); chandelier(540, 560, 1.25, T, 1 - dead * .85);
  // the killer's shadow climbs the wall
  const sh = clamp((t - 1.05) / .6); group(sh * .75 * (1 - clamp((t - 3) / .8)), () => { person(870 - sh * 90, 1320, 2.5, T, 2, { robe: true, hat: 'hood', dir: -1, col: '#060308', hands: [[-60, -150], [70, -330 + dead * 90]] }); x.save(); x.translate(870 - sh * 90, 1320); x.scale(-2.5, 2.5); poly([[64, -330 + dead * 90], [78, -326 + dead * 90], [104, -412 + dead * 90]], '#060308'); x.restore(); });
  const sw = Math.sin(t * 2.2) * 28 * (1 - dead); dama(470 + sw, 1430, 1.45, T, { bend: dead, hands: [[lerp(-10, -8, dead), lerp(-190, -258, dead)], [lerp(74, 10, dead), lerp(-226, -260, dead)]] });
  group(1 - dead, () => { person(655 + sw, 1430, 1.5, T, 3, { dir: -1, col: '#17131c', rim: 'rgba(255,215,160,.8)', hands: [[-36, -150], [72, -214]] }); x.save(); x.translate(655 + sw, 1430); x.scale(-1.5, 1.5); oval(8, -300, 24, 31, '#c2936f'); oval(0, -324, 32, 17, '#241812'); oval(14, -302, 3, 3, '#1a1010'); poly([[2, -258], [18, -258], [10, -204]], '#f2ece0'); oval(-16, -238, 7, 7, '#d8384a'); x.restore(); });
  if (dead > 0) for (let i = 0; i < 90; i++){ const p = clamp((t - 1.75 - hs(i) * .4) / 2.2); if (p <= 0) continue; const a = 655 + (hs(i + 1) - .5) * 150 + Math.sin(p * 7 + i) * 60 * p, b = 1430 - hs(i + 2) * 480 + p * p * 560 - p * 130; if (b < 1500) leaf(a, b, 26, T * 3 + i, `rgba(${170 + hs(i) * 60},24,44,${1 - p * .5})`); }
  const r = clamp((t - 2.3) / .7); if (r > 0){ x.save(); x.globalAlpha = clamp((t - 2.3) / .25); const y = 1180 + Math.min(1, r * r * 1.0) * 260 - Math.abs(Math.sin(clamp((t - 3) / .8) * Math.PI)) * 60; x.strokeStyle = '#f4cf62'; x.lineWidth = 9; x.beginPath(); x.ellipse(650 + (t - 2.3) * 34, y, 24, 24 * Math.abs(Math.cos(T * 7)) + 3, 0, 0, TAU); x.stroke(); glow(650 + (t - 2.3) * 34, y, 80, '255,220,120', .6); x.restore(); }
  x.restore(); falling(T, 14 * (1 - dead) | 0, '#f4e8ea', 24, 84, 1); sepia(.35 * (1 - dead));
};

// ---------- 17. El Caballero de París ----------
function flatHouse(px, base, i, T, day){ const c = PASTEL[(i * 3 + 80) % 8], col = day ? c : mixc(c, '#1a2244', .6), hi = mixc(col, '#ffffff', .35), h = 900 + hs(i) * 160, dk = '#2a1c24';
  fill(col, px, base - h, 420, h); for (let j = 0; j < 7; j++) oval(px + 30 + hs(i * 9 + j) * 360, base - 60 - hs(i * 7 + j) * (h - 120), 20 + hs(j + i) * 40, 14 + hs(j + i + 1) * 34, mixc(col, '#7a6a60', .35)); fill(hi, px - 6, base - h - 18, 432, 30); fill(hi, px, base - 480, 420, 18); fill(mixc(col, dk, .4), px, base - 70, 420, 70);
  [105, 315].forEach((a, b) => { arch(px + a, base, 150, 400, hi); arch(px + a, base, 122, 384, b ? '#5a3826' : dk); if (b){ fill('#3c2418', px + a - 2, base - 330, 4, 330); [-34, 34].forEach(q => fill('#754a32', px + a + q - 20, base - 250, 40, 180)); }
    arch(px + a, base - 500, 130, 290, hi); arch(px + a, base - 500, 104, 274, hs(i + b) > .5 ? '#ffd48a' : dk); const sc = ['#2f7f74', '#3a72a4', '#6a8a3c'][i % 3 < 0 ? 0 : i % 3]; [-1, 1].forEach(d => { fill(sc, px + a + (d > 0 ? 54 : -98), base - 740, 44, 236); for (let q = 0; q < 10; q++) fill('rgba(0,0,0,.22)', px + a + (d > 0 ? 58 : -94), base - 730 + q * 23, 36, 6); });
    fill(mixc(col, dk, .5), px + a - 100, base - 502, 200, 16); for (let r = -8; r <= 8; r++) fill('#15131a', px + a + r * 12 - 2, base - 590, 4, 90); fill('#15131a', px + a - 100, base - 596, 200, 8); for (let q = 0; q < 6; q++) leaf(px + a - 70 + q * 28, base - 590, 40, -Math.PI / 2 + (q - 2.5) * .3 + Math.sin(T * 2 + q) * .1, '#4f8a3e'); }); }
function classicCar(px, py, s, T, col, dir = 1){ x.save(); x.translate(px, py + Math.sin(T * 24) * 1.5); x.scale(s * dir, s); x.fillStyle = col; x.beginPath(); x.moveTo(-300, -30); x.lineTo(-320, -100); x.lineTo(-296, -152); x.quadraticCurveTo(-200, -130, -150, -132); x.quadraticCurveTo(-110, -220, -20, -224); x.quadraticCurveTo(70, -222, 110, -136); x.quadraticCurveTo(230, -138, 280, -108); x.quadraticCurveTo(304, -70, 292, -30); x.closePath(); x.fill(); poly([[-126, -136], [-90, -202], [-26, -208], [-26, -136]], '#bcd8de'); poly([[-10, -136], [-10, -208], [44, -198], [86, -136]], '#bcd8de'); fill('#f4ecdc', -300, -92, 560, 16); fill('#d8dce0', -316, -40, 620, 18); oval(284, -88, 16, 18, '#fff3bc'); oval(-308, -112, 10, 18, '#d02a24'); [-186, 178].forEach(w => { oval(w, -24, 56, 56, '#121014'); oval(w, -24, 34, 34, '#eceae4'); oval(w, -24, 18, 18, '#9aa0a8'); for (let j = 0; j < 4; j++) line([[w, -24], [w + Math.cos(T * 9 + j * 1.57) * 26, -24 + Math.sin(T * 9 + j * 1.57) * 26]], '#70767e', 4); }); x.restore(); }
FILM.caballero = (T, k, t) => {
  fill(grad(0, 700, [[0, '#4f7fae'], [1, '#f2c790']])); mist(180, T, .4, 40, 140, '255,235,210'); glow(900, 260, 620, '255,220,150', .6);
  x.save(); cam(1.04 + k * .08, 540, 1100); const s = t * 190; for (let i = Math.floor((s - 300) / 420); i * 420 - s < W + 150; i++) flatHouse(i * 420 - s, 1310, i, T, true); x.save(); x.globalCompositeOperation = 'multiply'; fill(grad(300, 1310, [[0, '#fff2dc'], [1, '#d8a88c']]), -100, 200, 1300, 1112); x.restore();
  fill('#c8b498', -100, 1306, 1300, 50); fill('#8f7c6a', -100, 1350, 1300, 10); fill(grad(1360, H, [[0, '#7c7078'], [1, '#2a2430']]), -100, 1360, 1300, 700); for (let i = 0; i < 60; i++){ const a = fr(hs(i) - t * .1) * 1300 - 100; oval(a, 1380 + hs(i + 1) * 380, 22, 7, 'rgba(0,0,0,.16)'); }
  // neighbours who greet him
  [[1240, 0, '#a83c44', '#c08a64'], [1700, 1, '#3c5a88', '#7a4e36'], [2160, 2, '#6a8a44', '#d3a07a']].forEach(([a, i, c, sk]) => { const px = a - s * 1.02; if (px > -200 && px < 1300) person(px, 1345, 1.06, T, i, { dir: -1, skin: sk, hair: '#241712', col: mixc(c, '#1a1218', .35), robe: i === 0, hat: i === 1 ? 'cap' : i === 2 ? 'sombrero' : undefined, hands: [[-40, -140], [70, -330 + Math.sin(T * 7 + i) * 26]] }); });
  const cx = -420 + (t - 1.2) * 460; if (cx < 1500) classicCar(cx, 1360, .95, T, '#2f9aa0');
  oval(470, 1462, 190, 24, 'rgba(0,0,0,.35)'); caballero(480, 1462, 2.0, T, { walk: true, pace: 4, greet: ease(clamp((t - 2.2) / .6)), flower: true }); x.restore();
  for (let i = 0; i < 7; i++) bird(fr(hs(i) + t * .07) * 1300 - 100, 200 + hs(i + 1) * 220, .9, T, i, '#3a3440'); const a = clamp((t - .7) / .6) * clamp((5.4 - t) / .5); words('EL CABALLERO DE PARÍS', 540, 210, 'bold 66px Georgia, serif', '#fff4dc', a, 26);
};
FILM.statue = (T, k, t) => {
  fill(grad(0, 1200, [[0, '#1c2348'], [.6, '#7a5a86'], [1, '#e09a80']])); mist(320, T, .3, 30, 150, '240,180,190'); x.save(); cam(1.02 + k * .16, 540, 900);
  const c = '#8a7284', d = '#241a34'; fill(c, 90, 620, 900, 690); fill(mixc(c, '#ffffff', .2), 70, 604, 940, 24); for (let i = 0; i < 3; i++){ arch(240 + i * 300, 1310, 190, 520, mixc(c, '#ffffff', .2)); arch(240 + i * 300, 1310, 156, 500, d); oval(240 + i * 300, 706, 38, 38, d); } fill(c, 760, 210, 170, 410); fill(mixc(c, '#ffffff', .2), 746, 400, 198, 16); arch(845, 560, 76, 130, d); arch(845, 372, 76, 130, d); oval(845, 200, 70, 54, c); line([[845, 150], [845, 90]], c, 9);
  fill(grad(1300, H, [[0, '#6a5068'], [1, '#140e1c']]), -100, 1300, 1300, 800); for (let i = -8; i < 9; i++) line([[540 + i * 70, 1306], [540 + i * 230, 1920]], 'rgba(0,0,0,.2)', 4); for (let i = 0; i < 8; i++) line([[-100, 1320 + i * i * 13], [1200, 1320 + i * i * 13]], 'rgba(0,0,0,.2)', 4);
  glow(540, 960, 460, '255,205,150', .35); oval(540, 1462, 190, 24, 'rgba(0,0,0,.45)'); caballero(540, 1460, 2.05, T, { still: true, c: { skin: '#a5794a', hair: '#6a4a2a', cloth: '#4a3420', cape: '#5c4228', edge: '#c89a5a', paper: '#94703e' } }); const sh = fr(t / 2.4); x.save(); x.globalCompositeOperation = 'lighter'; glow(500 + sh * 90, 800 + sh * 420, 130, '255,215,140', .15 * Math.sin(sh * Math.PI)); x.restore();
  // a passer-by leaves flowers
  for (let i = 0; i < 9; i++){ leaf(660 + i * 14, 1462, 60, -2.2 - i * .1, '#3f6a3a'); oval(620 + i * 15, 1424 + hs(i) * 26, 13, 13, i % 2 ? '#d8384a' : '#f2d7dc'); } person(880 + Math.max(0, t - 1) * 26, 1450, 1.2, T, 5, { walk: t > 1, robe: true, dir: 1, col: '#1e1630', rim: 'rgba(255,190,150,.7)' }); x.restore();
  falling(T, 16, '#d8687a', 24, 96, 1.1); const a = clamp((t - .4) / .6); words('José María López Lledín', 390, 250, 'italic 58px Georgia, serif', '#fff0dc', a, 26); words('† 1985', 390, 326, '46px Georgia, serif', '#fff0dc', clamp((t - .9) / .6), 26);
};

// ---------- 19. gliding past the Capitolio ----------
FILM.capitolio = (T, k, t) => {
  fill(grad(0, 1100, [[0, '#04071a'], [1, '#2c3c70']])); stars(T, 120, 800, 71); moon(760, 330, 120, .45); mist(480, T, .24, 34, 160, '150,170,225');
  x.save(); cam(1.0 + k * .14, 540, 1000); capitolio(540, 1230, 1.02, T, { stone: '#7a86ae', warm: 1 }); fill(grad(1225, H, [[0, '#2b3860'], [1, '#060914']]), -200, 1225, 1500, 800); for (let i = 0; i < 9; i++) line([[-200, 1240 + i * i * 9], [1300, 1240 + i * i * 9]], 'rgba(0,0,0,.2)', 3);
  [[60, 1290, 560, 1], [1020, 1290, 600, 3]].forEach(([a, b, h, s]) => palm(a, b, h, T, '#070c1c', s)); [[230, 1350], [850, 1350]].forEach(([a, b]) => { line([[a, b], [a, b - 300]], '#070b18', 12); lantern(a, b - 326, 22, true); glow(a, b - 326, 260, '255,195,110', .5); });
  const px = -130 + t * 190; for (let i = 3; i > 0; i--) group(.13, () => caballero(px - i * 62, 1440 - 8, 1.55, T - i * .12, { c: { skin: '#aebcf0', hair: '#7a88c4', cloth: '#101630', cape: '#18204a', edge: '#aebcf0' } }), 3);
  group(.86 * clamp((6.6 - t) / 1.4), () => caballero(px, 1434 + Math.sin(T * 2) * 6, 1.55, T, { c: { skin: '#9fb0e6', hair: '#4e5a94', cloth: '#060a1a', cape: '#0a1030', edge: '#9fb4ff' } }), .8); glow(px, 1200, 300, '150,175,255', .22); x.restore();
  mist(1330, T, .4, 90, 165, '160,180,235'); mist(1470, T, .32, 120, 170, '160,180,235');
  // midnight
  const a = clamp((t - .3) / .5), cx = 190, cy = 330; x.save(); x.globalAlpha = a; glow(cx, cy, 200, '255,225,160', .3); oval(cx, cy, 92, 92, '#c9a24a'); oval(cx, cy, 80, 80, '#f0e6cc'); for (let i = 0; i < 12; i++) line([[cx + Math.sin(i * TAU / 12) * 62, cy - Math.cos(i * TAU / 12) * 62], [cx + Math.sin(i * TAU / 12) * 73, cy - Math.cos(i * TAU / 12) * 73]], '#2a1c12', 5); const m = lerp(-.5, .22, clamp(t / 5)); line([[cx, cy], [cx + Math.sin(m) * 62, cy - Math.cos(m) * 62]], '#2a1c12', 6); line([[cx, cy], [cx + Math.sin(m / 12) * 40, cy - Math.cos(m / 12) * 40]], '#2a1c12', 9); oval(cx, cy, 7, 7, '#2a1c12'); x.restore();
};

// ---------- 20. the reflection moves a second late, then strikes the glass ----------
function palmPrint(cx, cy, s, d, a){ x.save(); x.translate(cx, cy); x.scale(s * d, s); x.globalAlpha = a; const c = '#dfe6f6', e = '#8b97b8'; [[-44, -40, -.34, 92], [-16, -62, -.12, 112], [16, -62, .06, 106], [46, -44, .26, 84]].forEach(([u, v, r, l]) => { x.save(); x.translate(u, v); x.rotate(r); x.fillStyle = c; x.beginPath(); x.roundRect(-15, -l, 30, l + 34, 15); x.fill(); line([[-9, -l * .48], [9, -l * .48]], e, 2.5); oval(0, -l + 17, 12, 14, '#f6f8ff'); x.restore(); }); x.save(); x.translate(-58, 26); x.rotate(-.95); x.fillStyle = c; x.beginPath(); x.roundRect(-16, -78, 32, 96, 16); x.fill(); x.restore(); oval(0, 20, 64, 66, c); x.strokeStyle = e; x.lineWidth = 3; x.beginPath(); x.arc(-34, 34, 46, -1.1, .5); x.stroke(); x.beginPath(); x.arc(8, -36, 48, .35, 2.4); x.stroke(); x.restore(); }
FILM.mirror = (T, k, t) => {
  const S = CUES[9].end + .55 - (T - t);                       // the blow lands just after "...stay quiet."
  const step = (a, d = .55) => ease(clamp((t - a) / d)), me = step(1.2) * (1 - step(S - 2)), it = step(2.3), rush = step(S - .3, .3), after = t - S, shake = after > 0 ? Math.exp(-after * 4) * 22 : 0;
  fill('#17101a'); for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) leaf(i * 135 + (j % 2) * 67, j * 140 + 40, 66, -Math.PI / 2, 'rgba(190,140,80,.07)'); glow(540, 760, 900, '255,170,90', .2);
  x.save(); x.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake); cam(1 + t * .012, 540, 760);
  mirrorFrame(540, 760, 380, 560, t, () => {
    fill(grad(180, 1340, [[0, '#2b3c56'], [1, '#0d1424']])); glow(540, 660, 480, '170,200,250', .4); for (let i = 0; i < 3; i++) arch(300 + i * 240, 1160, 130, 560, '#141f36');
    // the other two gather behind her
    const g = clamp((t - S + 1.5) / 1.3) * .62; group(g, () => gent(325, 1290, 1.75, t, 2, { col: '#b6c8ee' }), 2); group(g, () => caballero(765, 1290, 1.75, t, { dir: -1, c: { skin: '#cfdcff', hair: '#8fa0d0', cloth: '#5c6ca0', cape: '#7484b8', edge: '#dbe6ff' } }), 2);
    const s = lerp(2.0, 3.2, rush), y = lerp(1360, 1690, rush); dama(540, y, s, t, { hands: [[lerp(-16, -66, rush), lerp(-178, -281, rush)], [lerp(18, lerp(74, 66, rush), it), lerp(-176, lerp(-318, -281, rush), it)]] });
    if (rush > .5) { [-1, 1].forEach(d => { const ex = 540 + s * (2 + d * 10), ey = y - s * 315; oval(ex, ey, 8.5 * s, 8 * s, '#05030a'); line([[ex, ey], [ex + d * 3, ey + s * 34 * clamp(after)]], '#0a0610', 3 * s); oval(ex, ey, 1.6 * s, 1.6 * s, '#e8f0ff'); }); oval(540 + 2 * s, y - s * 291, 8 * s, 5 * s + 7 * s * clamp(after / .3), '#0a0408'); }
    if (after > -.05){ const a = clamp((after + .05) / .06); palmPrint(330, 700, 1.25, 1, a); palmPrint(752, 690, 1.25, -1, a); [330, 752].forEach(q => glow(q, 700, 190, '225,235,255', .35 * Math.exp(-Math.max(0, after) * 1.2))); }
  }, clamp(after / .45) * 1.25);
  x.restore();
  const viewer = col => { dama(540, 2080, 2.75, t, { hands: [[-16, -178], [lerp(18, 104, me), lerp(-176, -318, me)]] }); x.globalCompositeOperation = 'source-in'; fill(col); };
  group(.55, () => { x.translate(-5, -4); viewer('#ffb469'); }, 5); group(1, () => viewer('#09070e'));
  [[70, 1700, 330], [1010, 1700, 360]].forEach(([a, b, h], i) => candle(a, b, h, 56, false, t, i * 3));
  if (after > 0) fill(`rgba(225,235,255,${.3 * Math.exp(-after * 7)})`);
};

// ---------- 21. sea fog on the Malecón ----------
FILM.malecon = (T, k, t) => {
  fill(grad(0, 900, [[0, '#0a1024'], [1, '#54678e']])); moon(270, 380, 96, .5); mist(560, T, .3, 50, 190, '180,198,232'); x.save(); cam(1.03 + k * .1, 540, 1000);
  // seafront terrace on the right, the bay on the left
  for (let i = 0; i < 6; i++){ const a = 420 + i * 122, h = 330 + hs(i + 3) * 110, c = mixc(PASTEL[(i * 3) % 8], '#24345c', .6); fill(c, a, 932 - h, 124, h + 20); fill(mixc(c, '#ffffff', .2), a - 3, 922 - h, 130, 12); for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++){ const on = hs(i * 6 + r * 2 + q) > .55; arch(a + 34 + q * 56, 932 - h + 104 + r * 104, 30, 66, on ? '#ffca78' : '#0c1428'); if (on) glow(a + 34 + q * 56, 932 - h + 74 + r * 104, 56, '255,190,100', .4); fill('#0c1122', a + 14 + q * 56, 932 - h + 104 + r * 104, 40, 4); } }
  fill('#2b3858', 412, 918, 900, 60); fill('#5a6a92', 408, 910, 900, 12); sea(948, T, '#3c5480', '#0d1830', 6, .4); poly([[1300, 1040], [330, 1030], [-200, 1330], [-200, 1420], [1300, 1420]], '#38466a'); poly([[1300, 1016], [330, 1010], [-200, 1290], [-200, 1336], [330, 1040], [1300, 1048]], '#64749c');
  fill(grad(1400, H, [[0, '#28345a'], [1, '#060914']]), -200, 1400, 1500, 700); for (let i = 0; i < 4; i++){ const a = 420 + i * 220; line([[a, 1092], [a, 860]], '#0a1022', 11); poly([[a - 20, 1100], [a + 20, 1100], [a + 9, 1066], [a - 9, 1066]], '#0a1022'); lantern(a, 836, 19, true); glow(a, 836, 210, '255,200,120', .5); }
  splash(170, 1140, 640, fr(t / 2.3 + .12)); splash(400, 1050, 440, fr(t / 1.9 + .5)); splash(30, 1240, 560, fr(t / 2.1 + .75)); classicCar(1500 - t * 330, 1390, .62, T, '#a8323a', -1); x.restore();
  mist(980, T, .4, 90, 194, '185,202,235'); mist(1200, T, .42, 130, 199, '185,202,235'); mist(1400, T, .3, 160, 205, '185,202,235');
};

// ---------- 22. the living and the dead ----------
FILM.streets = (T, k, t) => {
  fill(grad(0, 950, [[0, '#0b0f28'], [1, '#4a4478']])); stars(T, 60, 560, 91); moon(520, 340, 64);
  const gh = clamp((t - .6) / 1.1), spirit = (X, Z, fn, i) => [X, Z, (a, b, s) => { glow(a, b - 170 * s, 300 * s, '180,200,255', .26 * gh); group(gh * (.7 + .08 * Math.sin(T * 2 + i)), () => fn(a, b, s), 1); }];
  const live = (X, Z, i, o) => [X, Z, (a, b, s) => person(a, b, s, T, i, { walk: true, pace: 3.2, stride: .6, rim: 'rgba(255,195,130,.8)', ...o })];
  street(T, { ...NIGHT, haze: '#3a3a66', lit: .6, toneK: .48, z: 1 + t * .9, cast: [
    live(-2.05, 9 - t * .3, 0, { col: '#3a1c26', robe: true }), live(.4, 13 + t * .3, 2, { col: '#1c2a3c', hat: 'cap' }), live(1.8, 8.4 - t * .1, 4, { col: '#22303a', hat: 'sombrero', dir: -1 }), live(-.6, 19, 6, { col: '#2c2030' }),
    spirit(-.4, 8.3 - t * .15, (a, b, s) => dama(a, b - 8 * s, s, T), 0), spirit(.95, 10 - t * .2, (a, b, s) => caballero(a, b, s, T, { walk: true, pace: 2, dir: -1, c: { skin: '#cfdcff', hair: '#9fb0dc', cloth: '#6a7ab0', cape: '#7f90c6', edge: '#e4ecff' } }), 1), spirit(-1.9, 13, (a, b, s) => gent(a, b, s, T, 3, { walk: true, pace: 2, col: '#b9caf2' }), 2), spirit(1.7, 15, (a, b, s) => gent(a, b, s, T, 8, { walk: true, pace: 2, dir: -1, col: '#b9caf2' }), 3) ] });
  mist(1080, T, .28, 60, 210, '180,190,235'); mist(1400, T, .26, 90, 215, '180,190,235');
};

// ---------- 23. pulling back from an empty balcony ----------
FILM.balcony = (T, k, t) => {
  const e = ease(clamp(t / 4)); fill(grad(0, 1000, [[0, '#050a20'], [1, '#4a5c90']])); stars(T, 120, 760, 101);
  x.save(); cam(1.6 - .6 * e, 540, 820); moon(620, 470, 92, .5); mist(640, T, .24, 30, 220, '165,185,235'); skyline(900, T, 90, '#1c274c', .4); capitolio(300, 912, .4, T, { stone: '#3e4e80', warm: .8 }); skyline(945, T, 420, '#121a38', .5); sea(960, T, '#3a5080', '#0c1630', 6, .42);
  for (let i = 0; i < 26; i++){ const p = i / 26; x.fillStyle = `rgba(225,235,255,${.4 * (1 - p)})`; x.fillRect(620 - (30 + p * 90) * (.5 + .5 * hs(i)) + Math.sin(T * 1.5 + i) * 9, 966 + p * 300, (60 + p * 180) * (.5 + .5 * hs(i)), 4); }
  splash(180, 1080, 260, fr(t / 3)); splash(860, 1100, 280, fr(t / 2.7 + .5)); x.restore();
  // doors, curtains and the empty chair come into frame
  x.save(); cam(2.3 - 1.3 * e, 540, 900); const w = '#2a2c46'; fill('#1a1c30', -700, 1420, 2500, 900); fill('#2e3252', -700, 1410, 2500, 16);
  for (let i = 0; i < 40; i++){ const a = -700 + i * 62; fill('#05070f', a, 1130, 9, 290); x.strokeStyle = '#05070f'; x.lineWidth = 6; x.beginPath(); x.arc(a + 35, 1275, 21, 0, TAU); x.stroke(); } fill('#05070f', -700, 1116, 2500, 20); fill('#05070f', -700, 1392, 2500, 12);
  [-1, 1].forEach(d => { fill(w, d < 0 ? -900 : 960, -300, 1020, 2600); fill('#454a72', d < 0 ? 96 : 960, -300, 24, 2600); x.save(); x.translate(540 + d * 420, 0); x.scale(d, 1); fill('#24443f', -76, 250, 76, 1290); for (let q = 0; q < 36; q++) fill('#152c29', -68, 270 + q * 35, 60, 9); x.restore(); }); fill(w, -900, -600, 2900, 760); x.fillStyle = w; x.beginPath(); x.moveTo(120, 100); x.lineTo(120, 420); x.quadraticCurveTo(140, 190, 540, 170); x.quadraticCurveTo(940, 190, 960, 420); x.lineTo(960, 100); x.fill();
  [-1, 1].forEach(d => { for (let l = 0; l < 3; l++){ const g = Math.sin(T * 1.2 + l * .7) * 46 + 60; x.fillStyle = `rgba(222,230,252,${.3 - l * .05})`; x.beginPath(); x.moveTo(540 + d * 430, 200); x.lineTo(540 + d * (350 - l * 20), 210); x.bezierCurveTo(540 + d * (330 - g * .5), 700, 540 + d * (330 - g * 1.6 + l * 24), 1000, 540 + d * (300 - g * 2 + l * 34), 1470); x.lineTo(540 + d * 430, 1500); x.fill(); } });
  x.save(); x.translate(330, 1476); x.rotate(Math.sin(T * 1.5) * .11); const c = '#0a0a14'; x.strokeStyle = c; x.lineWidth = 13; x.beginPath(); x.arc(0, -210, 210, Math.PI * .24, Math.PI * .76); x.stroke(); line([[-90, -30], [-74, -170], [-120, -400]], c, 13); line([[84, -30], [78, -170], [-74, -170]], c, 13); line([[-92, -260], [84, -250], [80, -170]], c, 11); for (let i = 0; i < 6; i++) line([[-78 - i * 7, -190 - i * 34], [-52 - i * 7, -196 - i * 34]], c, 7); x.restore(); x.restore();
  mist(1000, T, .22, 40, 225, '175,192,235');
};
