// The same scene (the Lady in White outside the palace) in six visual styles.  SAMPLE.name(t, k): t = seconds, k = 0..1
const SAMPLE = {}, POOL = {};
function buf(name, w = W, h = H){ const c = POOL[name] || (POOL[name] = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: w < W })); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.clearRect(0, 0, w, h); return c; }
function onto(name, fn){ const c = buf(name), back = x; x = c; c.save(); fn(); c.restore(); x = back; return c.canvas; }     // draw off screen
function sil(name, fn, col){ onto(name, fn); const c = POOL[name]; c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; return c.canvas; }
function cached(key, name, fn){ const c = POOL[name]; if (!c || c.key !== key){ onto(name, fn); POOL[name].key = key; } return POOL[name].canvas; }   // for styles animated at 8-16 drawings a second
const noise = document.createElement('canvas'); noise.width = noise.height = 512;
{ const g = noise.getContext('2d'), d = g.createImageData(512, 512); let r = 7; for (let i = 0; i < d.data.length; i += 4){ r = (r * 16807) % 2147483647; const v = r % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
function texture(a, s = 1, op = 'multiply', ox = 0){ x.save(); x.globalAlpha = a; x.globalCompositeOperation = op; x.scale(s, s); x.translate(-ox, -ox); x.fillStyle = x.createPattern(noise, 'repeat'); x.fillRect(0, 0, W / s + ox, H / s + ox); x.restore(); }
function windows(cx, base, s, fn){ for (let i = -2; i <= 2; i++){ fn(cx + i * 196 * s, base - 322 * s, 92 * s, 208 * s, i, 1); fn(cx + i * 196 * s, base, 138 * s, 246 * s, i, 0); } }
const sheHolds = t => [[-16, -178], [44 + Math.sin(t * 1.6) * 6, -206]];
function baseScene(t, o = {}){
  fill(grad(0, 1180, [[0, '#1a2450'], [1, '#6f80b4']])); stars(t, 50, 600, 3); moon(800, 350, 110, .4);
  x.save(); cam(1 + t * .012, 540, 1100); palace(540, 1180, .98, t, { stone: '#a9aeca', lit: .5 }); fill(grad(1175, H, [[0, '#4d5a88'], [1, '#161c34']]), -200, 1175, 1500, 900);
  for (let i = -8; i < 9; i++) line([[540 + i * 70, 1180], [540 + i * 230, 1920]], 'rgba(10,14,36,.35)', 4); for (let i = 1; i < 7; i++) line([[-100, 1180 + i * i * 13], [1200, 1180 + i * i * 13]], 'rgba(10,14,36,.35)', 4);
  if (!o.bare) [[50, 1260, 700, 1], [1040, 1260, 640, 4]].forEach(([a, b, h, s]) => palm(a, b, h, t, '#16204a', s)); x.restore();
  dama(330 + t * 46, 1500, 1.75, t, { hands: sheHolds(t), rose: true, plain: o.plain });
}
// ink outlines (and optional flat comic colours) from a finished picture, at half size
function trace(src, o){
  const w = 540, h = 960, c = buf('trace', w, h); c.filter = o.pre || 'none'; c.drawImage(src, 0, 0, w, h); c.filter = 'none';
  const im = c.getImageData(0, 0, w, h), d = im.data, L = new Float32Array(w * h), src2 = o.flat ? new Uint8ClampedArray(d) : null; for (let i = 0; i < w * h; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .5 + d[i * 4 + 2] * .2;
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++){
    const i = y * w + q, j = i * 4; let e = 0;
    let u = q, v = y; if (o.boil !== undefined){ u = q + Math.round(1.6 * Math.sin(y * .055 + o.boil * 2.1) + .8 * Math.sin(q * .09 + o.boil)); v = y + Math.round(1.4 * Math.sin(q * .06 + o.boil * 1.7)); }
    if (u > 1 && v > 1 && u < w - 2 && v < h - 2){ const n = v * w + u, gx = L[n + 1] * 2 + L[n + 1 - w] + L[n + 1 + w] - L[n - 1] * 2 - L[n - 1 - w] - L[n - 1 + w], gy = L[n + w] * 2 + L[n + w - 1] + L[n + w + 1] - L[n - w] * 2 - L[n - w - 1] - L[n - w + 1]; e = clamp((Math.hypot(gx, gy) - o.thr) / o.soft); }
    if (o.flat){ const a = (q + y) % 8 - 3.5, b = ((q - y) % 8 + 8) % 8 - 3.5, dot = a * a + b * b < 11 * (1 - L[i] / 150) ? .62 : 1; for (let m = 0; m < 3; m++) d[j + m] = Math.round(src2[j + m] / 51) * 51 * dot * (1 - e) + 10 * e; d[j + 3] = 255; }
    else { d[j] = o.ink[0]; d[j + 1] = o.ink[1]; d[j + 2] = o.ink[2]; d[j + 3] = e * 255; }
  }
  c.putImageData(im, 0, 0); return c.canvas;
}

// ---------- 1. shadow puppet ----------
SAMPLE.puppet = t => {
  const f = 1 + .05 * Math.sin(t * 9) + .04 * Math.sin(t * 23), g = x.createRadialGradient(540, 860, 60, 540, 860, 1250); [[0, '#fff0b0'], [.25, '#ffc04d'], [.6, '#e0591c'], [1, '#4a0d10']].forEach(([p, c]) => g.addColorStop(p, c)); fill(g); fill(`rgba(60,5,0,${.25 * (1.1 - f)})`);
  const sway = (i, a = .012) => Math.sin(t * 1.5 + i) * a, lay = (name, fn, col, blur, a = 1) => { const s = sil(name, fn, col); x.save(); x.globalAlpha = a; if (blur) x.filter = `blur(${blur}px)`; x.drawImage(s, 0, 0); x.restore(); };
  // moon and clouds hang on threads
  const mx = 800 + Math.sin(t * .9) * 16; line([[800, -10], [mx, 250]], 'rgba(70,16,8,.7)', 3); lay('p0', () => oval(mx, 340, 92, 92, '#000'), 'rgba(120,34,10,.75)', 2);
  [[230, 300, 0], [560, 200, 2]].forEach(([a, b, i]) => { const px = a + Math.sin(t * .6 + i) * 34; line([[px, -10], [px, b]], 'rgba(70,16,8,.5)', 3); lay('p1', () => [[-70, 0, 46], [0, -22, 62], [74, 4, 44]].forEach(([u, v, r]) => oval(px + u, b + v, r * 1.4, r * .7, '#000')), 'rgba(140,44,12,.55)', 3); });
  // the palace, with real holes for its windows
  onto('p2', () => { palace(540, 1290, .95, t, { lit: 0 }); }); { const c = POOL.p2; c.globalCompositeOperation = 'source-in'; c.fillStyle = '#5a1a0c'; c.fillRect(0, 0, W, H); const b = x; x = c; x.globalCompositeOperation = 'destination-out'; windows(540, 1290, .95, (a, y, w, h, i, up) => { arch(a, y, w * .82, h * .9, '#000'); }); x.globalCompositeOperation = 'source-over'; windows(540, 1290, .95, (a, y, w, h, i, up) => { fill('#5a1a0c', a - 3, y - h * .9, 6, h * .9); fill('#5a1a0c', a - w * .4, y - h * .45, w * .8, 6); }); x = b; } x.save(); x.filter = 'blur(2px)'; x.drawImage(POOL.p2.canvas, 0, 0); x.restore();
  lay('p3', () => { palm(80, 1420, 800, t, '#000', 1); palm(1010, 1420, 720, t, '#000', 4); }, '#2c0a08', 1.2);
  fill('#170504', 0, 1405, W, 600); for (let i = 0; i < 28; i++) leaf(i * 42, 1412, 66 + hs(i) * 50, -Math.PI / 2 + (hs(i + 1) - .5) * .8 + sway(i, .06), '#170504');
  // jointed puppets on rods, their lace cut out so the lamp shines through
  const puppet = (name, px, i, fn, holes, rods) => { const bob = Math.abs(Math.sin(t * 3 + i)) * 14; onto(name, () => { x.translate(px, 1450 - bob); x.rotate(sway(i, .05)); fn(); }); const c = POOL[name]; c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0c0203'; c.fillRect(0, 0, W, H); const b = x; x = c; x.globalCompositeOperation = 'destination-out'; x.save(); x.translate(px, 1450 - bob); x.rotate(sway(i, .05)); holes(); x.restore(); x = b; x.save(); x.shadowColor = 'rgba(30,4,2,.6)'; x.shadowBlur = 16; rods.forEach(([u, v]) => line([[px + u, 1450 - bob + v], [px + u * .6 + 14, 1930]], '#1a0705', 8)); x.drawImage(c.canvas, 0, 0); x.restore(); };
  const e = ease(clamp(t / 1.6)), raise = Math.sin(t * 2.2) * 22;
  puppet('p4', lerp(-250, 380, e) + Math.sin(t) * 10, 0, () => dama(0, 0, 1.8, t, { hands: [[-20, -180], [80, -230 - raise]] }), () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++){ const a = (i - (5 - r) / 2) * 56, b = -60 - r * 66; oval(a, b, 12, 17, '#000'); for (let p = 0; p < 4; p++) oval(a + Math.cos(p * 1.57 + .78) * 21, b + Math.sin(p * 1.57 + .78) * 24, 5, 5, '#000'); } [-1, 1].forEach(d => oval(3 + d * 18, -568, 10, 7, '#000')); poly([[-10, -528], [16, -528], [3, -518]], '#000'); }, [[0, -260], [144, -400 - raise * 1.8]]);
  const e2 = ease(clamp((t - 1.5) / 1.6)); puppet('p5', lerp(1330, 790, e2) - Math.sin(t) * 8, 2, () => caballero(0, 0, 1.8, t, { dir: -1, greet: true, flower: true }), () => { oval(-34, -560, 8, 7, '#000'); oval(-6, -560, 8, 7, '#000'); for (let i = 0; i < 5; i++) poly([[70 + i * 28, -330 + i * 52], [84 + i * 28, -312 + i * 52], [70 + i * 28, -292 + i * 52], [56 + i * 28, -312 + i * 52]], '#000'); }, [[0, -260]]);
  texture(.16, 2); x.fillStyle = 'rgba(80,20,5,.07)'; for (let i = 0; i < 240; i++) x.fillRect(0, i * 8, W, 2); for (let i = 0; i < 135; i++) x.fillRect(i * 8, 0, 2, H);
  // stage frame
  fill('#1d0607', 0, 0, 46, H); fill('#1d0607', W - 46, 0, 46, H); fill('#1d0607', 0, 0, W, 70); for (let i = 0; i < 12; i++) oval(i * 98, 70, 50, 38, '#1d0607'); fill('#120304', 0, 1700, W, 240);
};

// ---------- 2. old silent film ----------
SAMPLE.silent = t => {
  const n = Math.floor(t * 16), s = n / 16, CARD = 1.9;
  if (t < CARD){ fill('#0d0c0b'); x.strokeStyle = '#d8d2c4'; x.lineWidth = 6; x.strokeRect(90, 520, 900, 820); x.lineWidth = 2; x.strokeRect(110, 540, 860, 780); [[90, 520, 1, 1], [990, 520, -1, 1], [90, 1340, 1, -1], [990, 1340, -1, -1]].forEach(([a, b, u, v]) => { for (let i = 0; i < 3; i++){ x.beginPath(); x.arc(a + u * (44 + i * 34), b + v * (44 + i * 34), 26 - i * 6, 0, TAU); x.stroke(); } });
    words('At the stroke', 540, 830, 'italic 82px Georgia, serif', '#efe9da', 1, 12); words('of midnight,', 540, 930, 'italic 82px Georgia, serif', '#efe9da', 1, 12); words('she returned.', 540, 1080, 'italic 82px Georgia, serif', '#efe9da', clamp((s - .7) / .3), 12); }
  else {
    const im = cached(n, 's0', () => baseScene((s - CARD) * 1.3 + 1)), jx = (hs(n) - .5) * 3, jy = (hs(n + 3) - .5) * 4;
    x.save(); x.translate(jx, jy); x.filter = 'grayscale(1) contrast(1.75) brightness(1.12)'; x.drawImage(im, -10, -10, W + 20, H + 20); x.globalCompositeOperation = 'screen'; x.globalAlpha = .4; x.filter = 'grayscale(1) contrast(1.6) blur(16px)'; x.drawImage(im, -10, -10, W + 20, H + 20); x.restore();
    const r = Math.min(ease(clamp((t - CARD) / 1)) * 1250, lerp(1250, 0, ease(clamp((t - 5.5) / .85)))), px = 330 + ((s - CARD) * 1.3 + 1) * 46; x.fillStyle = '#060505'; x.beginPath(); x.rect(0, 0, W, H); x.arc(px, 950, Math.max(1, r), 0, TAU, true); x.fill();
  }
  fill(`rgba(0,0,0,${.03 + hs(n + 7) * .07})`); texture(.3, 1.6, 'overlay', hs(n) * 300); x.save(); x.globalCompositeOperation = 'color'; fill('rgba(118,96,62,.45)'); x.restore();
  for (let i = 0; i < 3; i++) if (hs(n + i * 13) > .45){ const a = 120 + hs(Math.floor(n / 9) + i * 7) * 850 + hs(n + i) * 8; line([[a, 0], [a + 6, H]], `rgba(240,235,220,${.12 + hs(n + i) * .2})`, 2); } for (let i = 0; i < 9; i++) if (hs(n * 3 + i) > .5) oval(hs(n + i * 5) * W, hs(n + i * 9) * H, 2 + hs(n + i) * 7, 2 + hs(n + i + 1) * 5, hs(i + n) > .5 ? 'rgba(10,8,6,.8)' : 'rgba(250,245,230,.75)');
  const v = x.createRadialGradient(540, 960, 420, 540, 960, 1130); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.92)'); fill(v);
};

// ---------- 3. vintage Cuban poster ----------
SAMPLE.poster = t => {
  const C = { cream: '#f7e8c6', teal: '#0f7f86', red: '#e2432a', gold: '#f3ae2b', navy: '#13203f' }, on = i => clamp((t - .1 - i * .4) / .22), slam = p => 1 + (1 - ease(p)) * .5;
  fill(C.cream); const p0 = on(0); if (p0 > 0){ x.save(); x.globalAlpha = p0; x.translate(540, 800); x.rotate(t * .07); for (let i = 0; i < 24; i++) if (i % 2){ poly([[0, 0], [Math.cos(i * TAU / 24) * 1700, Math.sin(i * TAU / 24) * 1700], [Math.cos((i + 1) * TAU / 24) * 1700, Math.sin((i + 1) * TAU / 24) * 1700]], C.teal); } x.restore(); for (let r = 0; r < 34; r++) for (let q = 0; q < 28; q++){ const a = q * 40 + (r % 2) * 20, b = 40 + r * 26, s = 9 * (1 - r / 34); if (s > .8) oval(a, b, s, s, 'rgba(19,32,63,.8)'); } }
  const p1 = on(1); if (p1 > 0){ x.save(); x.globalAlpha = p1; const s = slam(p1); oval(548, 812, 416 * s, 416 * s, C.gold); oval(540, 800, 400 * s, 400 * s, C.red); x.restore(); }
  const p2 = on(2); if (p2 > 0){ const y = 1400 + (1 - ease(p2)) * 500; x.save(); x.drawImage(sil('q0', () => palace(540, y, .92, t, { lit: 0 }), C.navy), 0, 0); windows(540, y, .92, (a, b, w, h, i, up) => arch(a + 5, b + 3, w * .86, h * .94, up ? (hs(i + Math.floor(t * 2)) > .35 ? C.gold : C.teal) : C.teal)); fill(C.navy, 0, y - 6, W, 700); x.drawImage(sil('q1', () => { palm(70, y + 20, 860, t, '#000', 1); palm(1020, y + 20, 780, t, '#000', 4); }, C.navy), 0, 0); x.restore(); }
  const p3 = on(3); if (p3 > 0){ const y = 1520 + (1 - ease(p3)) * 700, d = () => dama(540 + Math.sin(t * 1.2) * 12, y, 2.35, t, { hands: sheHolds(t), rose: true }); x.drawImage(sil('q2', d, C.red), -20, 14); x.drawImage(sil('q3', d, C.gold), 16, -8); x.drawImage(sil('q5', d, C.cream), 0, 0); const im = onto('q4', d); x.save(); x.filter = 'grayscale(1) contrast(3)'; x.globalCompositeOperation = 'multiply'; x.drawImage(im, 0, 0); x.restore(); }
  const big = (s, y, sz, col, p, sh) => { if (p <= 0) return; x.save(); x.translate(540, y); x.scale(slam(p), slam(p)); x.globalAlpha = p; x.textAlign = 'center'; x.font = `900 ${sz}px "DejaVu Sans", Impact, sans-serif`; x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = sh; x.lineWidth = sz * .13; x.strokeText(s, 0, 0, 900); x.strokeText(s, 9, 11, 900); x.fillStyle = col; x.fillText(s, 0, 0, 900); x.restore(); };
  big('LA DAMA', 235, 210, C.cream, on(4), C.navy); big('DE BLANCO', 385, 150, C.gold, on(5), C.navy); if (p2 > 0){ fill(C.red, 0, 1560, W, 130); fill(C.gold, 0, 1548, W, 12); } big('LA HABANA', 1662, 92, C.cream, on(6), C.navy);
  texture(.2, 1.3); texture(.16, .7, 'screen'); x.strokeStyle = C.cream; x.lineWidth = 44; x.strokeRect(0, 0, W, H);
};

// ---------- 4. ink and paper ----------
SAMPLE.ink = t => {
  fill(grad(0, H, [[0, '#ecdcb6'], [1, '#c9a971']])); for (let i = 0; i < 40; i++) glow(hs(i) * W, hs(i + 1) * H, 80 + hs(i + 2) * 220, '110,70,30', .07);
  const n = Math.floor(t * 10), im = cached(n, 'i0', () => baseScene(n / 10 * .7 + .6, { plain: true })), blots = [[330, 900, 0], [760, 420, .3], [540, 700, .55], [200, 1350, .8], [880, 1150, 1.0], [560, 1400, 1.2], [140, 420, 1.4], [980, 760, 1.5]];
  const mask = (c, lag, r) => { const b = x; x = buf(c + 'm'); blots.forEach(([a, y, d], i) => { const p = clamp((t - .1 - d - lag) / 1.7); if (p <= 0) return; const R = r * (1 - Math.pow(1 - p, 2.2)); for (let j = 0; j < 14; j++){ const g = j / 14 * TAU, q = R * (.42 + .3 * hs(i * 20 + j)); glow(a + Math.cos(g) * R * .55, y + Math.sin(g) * R * .6, q * 1.3, '0,0,0', 1); } glow(a, y, R, '0,0,0', 1); }); x = b; return POOL[c + 'm'].canvas; };
  const wash = onto('i1', () => { x.filter = 'blur(9px) sepia(.55) saturate(1.5) brightness(1.5)'; x.drawImage(im, 0, 0); }), wc = POOL.i1; wc.globalCompositeOperation = 'destination-in'; wc.drawImage(mask('w', .5, 560), 0, 0); wc.globalCompositeOperation = 'source-over';
  x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .62; x.drawImage(wash, 0, 0); x.restore();
  const ln = onto('i2', () => { x.drawImage(trace(im, { thr: 40, soft: 90, ink: [44, 24, 12], boil: Math.floor(t * 4) * .35 }), 0, 0, W, H); }), lc = POOL.i2; lc.globalCompositeOperation = 'destination-in'; lc.drawImage(mask('l', 0, 640), 0, 0); lc.globalCompositeOperation = 'source-over'; x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(ln, 0, 0); x.globalAlpha = .7; x.drawImage(ln, 1.5, 1); x.restore();
  for (let i = 0; i < 9; i++){ const a = 1.0 + i * .36, p = clamp((t - a) / .12), px = 90 + hs(i * 3) * 900, py = 160 + hs(i * 5 + 1) * 1300; if (p <= 0) continue; const r = (8 + hs(i) * 20) * p; oval(px, py, r, r, 'rgba(36,18,8,.88)'); for (let j = 0; j < 8; j++){ const g = hs(i + j) * TAU, q = r * (1.4 + hs(i * j + 2) * 2.2); oval(px + Math.cos(g) * q, py + Math.sin(g) * q, r * .2, r * .2, 'rgba(36,18,8,.85)'); } if (hs(i + 4) > .4){ const len = 230 * ease(clamp((t - a) / 2.4)) * hs(i + 6); line([[px, py], [px, py + len]], 'rgba(36,18,8,.85)', r * .32); oval(px, py + len, r * .3, r * .42, 'rgba(36,18,8,.88)'); } }
  words('La Dama de Blanco', 540, 1660, 'italic 78px Georgia, serif', '#3a2010', clamp((t - 3) / .8), 0); texture(.13, 1.5);
};

// ---------- 5. comic book ----------
SAMPLE.comic = t => {
  fill('#f4efe2'); for (let r = 0; r < 56; r++) for (let q = 0; q < 31; q++) oval(q * 36 + (r % 2) * 18, r * 35, 5, 5, 'rgba(230,120,60,.16)'); const pan = (i, at, pts, src, crop, pre) => { const p = clamp((t - at) / .22); if (p <= 0) return; const cx = pts.reduce((a, b) => a + b[0], 0) / 4, cy = pts.reduce((a, b) => a + b[1], 0) / 4, s = lerp(1.35, 1, ease(p)), im = onto('c' + i, src), tr = trace(im, { flat: true, thr: 70, soft: 60, pre: pre || 'brightness(1.65) saturate(1.7) contrast(1.15)' });
    x.save(); x.globalAlpha = p; x.translate(cx, cy); x.scale(s, s); x.translate(-cx, -cy); x.save(); x.beginPath(); pts.forEach(([a, b], n) => n ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.clip(); const [bx, by, bw] = [Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])) - Math.min(...pts.map(q => q[0]))]; x.drawImage(tr, crop[0] / 2, crop[1] / 2, crop[2] / 2, crop[3] / 2, bx, by, bw, bw * crop[3] / crop[2]); x.restore(); x.strokeStyle = '#0b0a10'; x.lineWidth = 12; x.lineJoin = 'miter'; x.beginPath(); pts.forEach(([a, b], n) => n ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.stroke(); x.restore(); };
  const box = (s, a, b, at) => { if (t < at) return; x.save(); x.font = 'bold italic 33px "DejaVu Sans", sans-serif'; x.textAlign = 'left'; const w = x.measureText(s).width + 40; fill('#0b0a10', a - 5, b - 5, w + 10, 74); fill('#ffd84a', a, b, w, 64); x.fillStyle = '#0b0a10'; x.fillText(s, a + 20, b + 45); x.restore(); };
  const bang = (s, a, b, sz, rot, col, at) => { const p = clamp((t - at) / .15); if (p <= 0) return; x.save(); x.translate(a, b); x.rotate(rot + Math.sin(t * 24) * .012); const k = lerp(2.2, 1, ease(p)); x.scale(k, k); x.globalAlpha = p; x.textAlign = 'center'; x.font = `900 italic ${sz}px "DejaVu Sans", sans-serif`; x.lineJoin = 'round'; x.strokeStyle = '#0b0a10'; x.lineWidth = sz * .26; x.strokeText(s, 0, 0); x.strokeStyle = '#fff'; x.lineWidth = sz * .1; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); };
  const loop = (a, b) => a + (t * .8) % (b - a);
  pan(0, .1, [[40, 50], [1040, 50], [1040, 560], [40, 640]], () => FILM.mansion(48 + t, .3, clamp(t + 1.25, 0, 3.4) ), [180, 480, 720, 430], 'brightness(1.3) saturate(1.8) contrast(1.2)');
  pan(1, 1.35, [[40, 670], [560, 628], [480, 1130], [40, 1130]], () => FILM.angel(56 + t, .8, 1.3 + clamp((t - 1.8) / 1.2) * 1.5), [215, 400, 640, 640], 'brightness(1.02) saturate(2.2) contrast(1.25)');
  pan(2, 2.65, [[590, 626], [1040, 590], [1040, 1130], [510, 1130]], () => FILM.dama(67 + t, .5, loop(1.5, 3.8)), [255, 400, 560, 580], 'brightness(1.08) saturate(2) contrast(1.15)');
  pan(3, 3.95, [[40, 1160], [1040, 1160], [1040, 1720], [40, 1720]], () => FILM.corridor(38 + t, .2, 1.4), [140, 620, 800, 450]);
  bang('KRAKOOM!', 640, 210, 128, -.09, '#ffd21f', .5); box('HAVANA. MIDNIGHT.', 70, 78, .35); box('THE STATUE TURNED…', 66, 1050, 1.8);
  if (t > 3){ x.save(); const p = ease(clamp((t - 3) / .2)); x.translate(790, 690); x.scale(p, p); x.fillStyle = '#fff'; x.strokeStyle = '#0b0a10'; x.lineWidth = 7; x.beginPath(); x.ellipse(0, 0, 218, 70, 0, 0, TAU); x.stroke(); x.fill(); x.fillStyle = '#0b0a10'; x.textAlign = 'center'; x.font = 'bold 40px "DejaVu Sans", sans-serif'; x.fillText('You came back…', 0, 14); x.restore(); }
  bang('CREEEAK', 730, 1290, 96, .07, '#ff4a2e', 4.35);
};

// ---------- 6. paper cut-out ----------
SAMPLE.paper = t => {
  const n = Math.floor(t * 9), s = n / 9;
  x.drawImage(cached(n, 'k9', () => {
    const j = (i, a = 2.4) => (hs(n * 3 + i) - .5) * a;
    const sheet = (i, at, fn, dep = 14, edge = 5) => { const p = clamp((s - at) / .45); if (p <= 0) return; const e = 1 - Math.pow(1 - p, 3), over = Math.sin(p * Math.PI) * -26, c = onto('k0', fn), w = sil('k1', () => { x.drawImage(c, 0, 0); }, '#f7f1e2'); const both = onto('k2', () => { for (let a = 0; a < 10; a++) x.drawImage(w, Math.cos(a / 10 * TAU) * edge, Math.sin(a / 10 * TAU) * edge); x.drawImage(c, 0, 0); });
      x.save(); x.translate(j(i), (1 - e) * 1300 + over + j(i + 5)); x.rotate(j(i + 9, .003)); x.shadowColor = 'rgba(12,10,40,.6)'; x.shadowBlur = dep * 1.3; x.shadowOffsetX = dep * .7; x.shadowOffsetY = dep; x.drawImage(both, 0, 0); x.restore(); };
    fill('#22356f'); for (let i = 0; i < 26; i++){ const a = hs(i) * W, b = hs(i + 1) * 760, r = 7 + hs(i + 2) * 9; x.save(); x.translate(a, b); x.rotate(hs(i) * 3 + s * .4); poly(Array.from({ length: 10 }, (_, q) => [Math.cos(q * .628) * (q % 2 ? r * .45 : r), Math.sin(q * .628) * (q % 2 ? r * .45 : r)]), '#f4dc8a'); x.restore(); }
    const mx = 800 + Math.sin(s * 1.6) * 20; sheet(1, 0, () => { line([[800, -200], [mx, 300]], '#f7f1e2', 3); oval(mx, 350, 118, 118, '#f8e8b4'); oval(mx - 30, 320, 22, 22, '#e4cd8a'); oval(mx + 36, 380, 30, 30, '#e4cd8a'); });
    sheet(2, .25, () => [[180 + s * 26, 420], [760 - s * 20, 620]].forEach(([a, b]) => [[-110, 14, 58], [-34, -18, 84], [60, 0, 70], [130, 18, 46]].forEach(([u, v, r]) => oval(a + u, b + v, r, r * .72, '#8fa7dd'))), 18);
    sheet(3, .5, () => { x.fillStyle = '#3f5599'; x.beginPath(); x.moveTo(-60, 1500); for (let i = 0; i < 16; i++){ const h = 1010 - hs(i + 4) * 190; x.lineTo(-60 + i * 80, h); x.lineTo(20 + i * 80, h); } x.lineTo(1240, 1500); x.fill(); capitolio(230, 960, .5, s, { stone: '#5870b8' }); }, 16);
    sheet(4, .8, () => { palace(560, 1300, .9, s, { stone: '#e8a26a', lit: .6, dark: '#5a2b3a' }); }, 20);
    sheet(5, 1.1, () => { x.fillStyle = '#2f7d78'; x.beginPath(); x.moveTo(-60, 1330); for (let i = 0; i <= 12; i++) x.lineTo(i * 100, 1300 + Math.sin(i * 1.3) * 22); x.lineTo(1160, 2000); x.lineTo(-60, 2000); x.fill(); }, 20);
    sheet(6, 1.35, () => { palm(90, 1440, 800, s * 1.5, '#1d5a4c', 1); palm(1010, 1440, 700, s * 1.5, '#256a55', 4); }, 20, 4);
    sheet(7, 1.7, () => { x.translate(470 + Math.max(0, s - 2.2) * 42, 1540); x.rotate(Math.sin(s * 4) * .035); dama(0, 0, 1.95, s, { hands: [[-16, -178], [70, -215 + Math.sin(s * 3) * 26]], rose: true }); }, 24);
    sheet(8, 2.0, () => { for (let i = 0; i < 15; i++) leaf(i * 80 - 20, 1760, 210 + hs(i) * 110, -Math.PI / 2 + (hs(i + 3) - .5) * .9 + Math.sin(s * 2 + i) * .05, i % 2 ? '#174438' : '#1c5545'); }, 26);
    if (s > 2.4) for (let i = 0; i < 12; i++){ const p = fr(hs(i) + s * .14); x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 7; x.shadowOffsetY = 7; leaf(hs(i + 1) * W + Math.sin(p * 8 + i) * 60, p * 1700, 44, s * 2 + i, i % 2 ? '#e4574e' : '#f7f1e2'); x.restore(); }
  }), 0, 0);
  texture(.2, 1.7); texture(.1, .8, 'screen');
};
