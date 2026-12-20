/* Stickman Code Studio engine — browser canvas, deterministic render(t). No dependencies.
   Load before your clips.js. Exposes window.SCS = { ST, setStyle, fig, POSE, bg, FX, burst, cam, captions, ... } */
(function () {
const cv = document.getElementById('c'), ctx = cv.getContext('2d'); const W = cv.width, H = cv.height;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rng = s => { s = s >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } };
const C = { red: '#ff3b4d', blue: '#3bb3ff', green: '#34e08a', gold: '#ffd24a', white: '#fff6dc', violet: '#b58cff', orange: '#ff9a3a', cyan: '#27e0e6', pink: '#ff5c9d' };
// ---------- the five styles (+ light/dark of style 1, 2A/2B) ----------
const STYLES = {
  s1light: { name: 'Style 1 Classic Light', bg: '#ffffff', ink: '#111', line: 7, head: 'hollow', headFill: '#fff', torso: 'line', face: false, accents: [C.red, C.blue, C.gold] },
  s1dark:  { name: 'Style 1 Classic Dark',  bg: '#000000', ink: '#fff', line: 7, head: 'hollow', headFill: '#000', torso: 'line', face: false, accents: [C.red, C.cyan, C.gold] },
  s2a:     { name: 'Style 2A Studio Tech',  bg: '#ffffff', ink: '#111', line: 8, head: 'fill', headFill: '#fff', torso: 'shirt', shirt: '#ffd42a', beanie: '#e8262e', face: 'dots', grid: true, accents: [C.cyan, C.blue, '#7fe9ff'] },
  s2b:     { name: 'Style 2B Cinematic',    bg: 'night', ink: '#111', line: 8, head: 'fill', headFill: '#fff', torso: 'shirt', shirt: '#ffd42a', beanie: '#e8262e', face: 'dots', accents: [C.red, C.blue, C.green, C.gold] },
  s3:      { name: 'Style 3 Prehistoric',   bg: 'prehistoric', ink: '#1a1a1a', line: 9, head: 'fill', headFill: '#fffaf0', torso: 'hide', shirt: '#8a5a32', face: 'expressive', accents: ['#e8742a', '#c9a46a', '#7a8f4a'] },
  s4:      { name: 'Style 4 Cozy Storytelling', bg: 'cozy', ink: '#2b2b3a', line: 8, head: 'fill', headFill: '#fff', torso: 'white', face: 'expressive', accents: ['#ff8fa3', '#ffd166', '#7bd3c0'] },
  s5:      { name: 'Style 5 Historical Cartoon', bg: 'historical', ink: '#111', line: 8, head: 'fill', headFill: '#fff', torso: 'robe', shirt: '#9b2f3a', neck: true, mitten: true, face: 'expressive', accents: ['#9b2f3a', '#c9a24a', '#2f5d8a'] },
};
let ST = STYLES.s2b;
function setStyle(k) { ST = STYLES[k] || ST; SCS.ST = ST; return ST }
// ---------- helpers ----------
function vgrad(y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g }
function glow(x, y, r, rgba, a = 1) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba.replace('A', a)); g.addColorStop(1, rgba.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2) }
const R0 = rng(11), STARS = Array.from({ length: 130 }, () => ({ x: R0() * W, y: R0() * H * .8, r: R0() * 1.6 + .4, p: R0() * 6 }));
const BLD = []; { let x = -20; while (x < W + 40) { const w = 40 + R0() * 55, h = 50 + R0() * 170, win = []; for (let i = 0; i < 14; i++) if (R0() < .55) win.push([R0() * (w - 10) + 3, R0() * (h - 14) + 6]); BLD.push({ x, w, h, win }); x += w + 2 } }
function stars(t, a = 1, maxY = H) { ctx.save(); for (const s of STARS) { if (s.y > maxY) continue; ctx.globalAlpha = a * (.5 + .5 * Math.sin(t * 2 + s.p)) * .8; ctx.fillStyle = '#dfe8ff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill() } ctx.restore() }
function skyline(base, col = '#0b1230', win = true) { for (const b of BLD) { ctx.fillStyle = col; ctx.fillRect(b.x, base - b.h, b.w, b.h + 800); if (win) { ctx.fillStyle = 'rgba(255,214,120,.8)'; for (const [wx, wy] of b.win) ctx.fillRect(b.x + wx, base - b.h + wy, 5, 7) } } }
// ---------- backgrounds: ground line y = ground ----------
function bg(kind, t = 0, ground = H * .78) {
  kind = kind || ST.bg; ctx.save();
  if (kind === 'night') { vgrad(0, ground, [[0, '#050818'], [.6, '#101c4d'], [1, '#31356e']]); ctx.fillRect(-300, -300, W + 600, ground + 300); stars(t, 1, ground); skyline(ground + 12); ctx.fillStyle = '#151b3d'; ctx.fillRect(-300, ground, W + 600, 600); ctx.fillStyle = '#262f63'; ctx.fillRect(-300, ground, W + 600, 8) }
  else if (kind === 'prehistoric') { vgrad(0, ground, [[0, '#e9c58a'], [1, '#f6e1b0']]); ctx.fillRect(-300, -300, W + 600, ground + 300); ctx.fillStyle = '#b98a5b'; ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(120, ground - 260); ctx.lineTo(250, ground - 120); ctx.lineTo(380, ground - 340); ctx.lineTo(560, ground - 150); ctx.lineTo(W, ground - 280); ctx.lineTo(W, ground); ctx.fill(); ctx.fillStyle = '#7a5a36'; ctx.fillRect(-300, ground, W + 600, 600); ctx.fillStyle = 'rgba(0,0,0,.06)'; const r = rng(3); for (let i = 0; i < 80; i++) ctx.fillRect(r() * W, r() * H, 3, 3) }
  else if (kind === 'cozy') { vgrad(0, ground, [[0, '#ffe8d6'], [1, '#ffd6c0']]); ctx.fillRect(-300, -300, W + 600, ground + 300); ctx.fillStyle = '#fff'; ctx.fillRect(W * .15, ground * .18, W * .3, ground * .28); ctx.strokeStyle = '#d9a282'; ctx.lineWidth = 8; ctx.strokeRect(W * .15, ground * .18, W * .3, ground * .28); ctx.fillStyle = '#cfe9ff'; ctx.fillRect(W * .15 + 4, ground * .18 + 4, W * .3 - 8, ground * .28 - 8); ctx.fillStyle = '#c98f6b'; ctx.fillRect(-300, ground, W + 600, 600); ctx.fillStyle = '#b57a58'; ctx.fillRect(-300, ground, W + 600, 10) }
  else if (kind === 'historical') { vgrad(0, ground, [[0, '#f3d9a4'], [1, '#e8b87a']]); ctx.fillRect(-300, -300, W + 600, ground + 300); ctx.fillStyle = '#b9824f'; for (let i = 0; i < 5; i++) { const x = 40 + i * 150; ctx.fillRect(x, ground - 330, 46, 330); ctx.fillRect(x - 12, ground - 345, 70, 20); ctx.fillRect(x - 12, ground - 14, 70, 14) } ctx.fillStyle = '#8a5a32'; ctx.fillRect(-300, ground, W + 600, 600) }
  else if (kind === 'studio') { ctx.fillStyle = '#fff'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, ground); ctx.lineTo(W / 2 + i * 160, H + 100); ctx.stroke() } for (let k = 0; k < 7; k++) { const y = ground + Math.pow(k / 6, 1.7) * (H - ground + 100); ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y); ctx.stroke() } }
  else { ctx.fillStyle = ST.bg === '#000000' ? '#000' : (kind.startsWith('#') ? kind : ST.bg); ctx.fillRect(-300, -300, W + 600, H + 600) }
  ctx.restore();
}
// ---------- figure ----------
function limb(x, y, a, b, L1 = 54, L2 = 54) { const x1 = x + Math.sin(a) * L1, y1 = y + Math.cos(a) * L1, x2 = x1 + Math.sin(b) * L2, y2 = y1 + Math.cos(b) * L2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); return [x2, y2] }
function fig(x, gy, o = {}) {
  o = Object.assign({ la: [.12, .08], ra: [-.12, -.08], ll: [.1, .1], rl: [-.1, -.1], lean: 0, lift: 0, look: [0, 0], mouth: 1, sc: 1, flip: 1, tilt: 0, brow: 0 }, o);
  ctx.save(); ctx.translate(x, gy); ctx.scale(o.sc * o.flip, o.sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hy = -118 - o.lift, ink = ST.ink, lw = ST.line + 1;
  ctx.strokeStyle = ink; ctx.lineWidth = lw; limb(-8, hy, o.ll[0], o.ll[1], 59, 59); limb(8, hy, o.rl[0], o.rl[1], 59, 59);
  const sx = Math.sin(o.lean) * 88, sy = hy - Math.cos(o.lean) * 88;
  if (ST.torso === 'shirt' || ST.torso === 'hide' || ST.torso === 'robe' || ST.torso === 'white') {
    ctx.fillStyle = ink; if (ST.torso === 'shirt') { ctx.beginPath(); ctx.roundRect(-18, hy - 10, 36, 26, 6); ctx.fill() }
    ctx.strokeStyle = ink; ctx.lineWidth = 38; ctx.beginPath(); ctx.moveTo(0, hy - 8); ctx.lineTo(sx, sy + 4); ctx.stroke();
    ctx.strokeStyle = ST.torso === 'white' ? '#fff' : ST.shirt; ctx.lineWidth = 31; ctx.beginPath(); ctx.moveTo(0, hy - 8); ctx.lineTo(sx, sy + 4); ctx.stroke();
    if (ST.torso === 'hide') { ctx.fillStyle = '#5b3a1f'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-8 + i * 6, hy - 30 + (i % 2) * 18, 3, 0, 6.28); ctx.fill() } }
    if (ST.torso === 'robe') { ctx.fillStyle = ST.shirt; ctx.beginPath(); ctx.moveTo(-22, hy - 20); ctx.lineTo(22, hy - 20); ctx.lineTo(30, hy + 34); ctx.lineTo(-30, hy + 34); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#c9a24a'; ctx.fillRect(-22, hy - 6, 44, 8) }
  } else { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(sx, sy); ctx.stroke() }
  ctx.strokeStyle = ink; ctx.lineWidth = lw;
  const lh = limb(sx - 6, sy + 8, o.la[0], o.la[1]), rh = limb(sx + 6, sy + 8, o.ra[0], o.ra[1]);
  ctx.fillStyle = ink; [lh, rh].forEach(h => { ctx.beginPath(); ctx.arc(h[0], h[1], ST.mitten ? 8 : 5, 0, 6.283); ctx.fill() });
  let hx = sx + Math.sin(o.lean) * 34, hyy = sy - Math.cos(o.lean) * 34;
  if (ST.neck) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hyy + 18); ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); hyy -= 6 }
  ctx.translate(hx, hyy); ctx.rotate(o.tilt + o.lean * .5);
  ctx.fillStyle = ST.headFill; ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 31, 0, 6.283); ctx.fill();
  if (ST.beanie) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 31, 0, 6.283); ctx.clip(); ctx.fillStyle = ST.beanie; ctx.fillRect(-34, -34, 68, 34); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-34, -13, 68, 12); ctx.restore() }
  if (ST.torso === 'hide' && !ST.beanie) { ctx.fillStyle = '#5b3a1f'; ctx.beginPath(); ctx.arc(0, -26, 12, Math.PI, 0); ctx.fill() }
  ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 31, 0, 6.283); ctx.stroke();
  if (ST.face) { const ex = o.look[0] * 4, ey = o.look[1] * 4; ctx.fillStyle = ink;
    if (ST.face === 'expressive') { ctx.beginPath(); ctx.ellipse(-10 + ex, 8 + ey, 4.5, 6, 0, 0, 6.283); ctx.ellipse(10 + ex, 8 + ey, 4.5, 6, 0, 0, 6.283); ctx.fill(); if (o.brow) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-17, 0 - o.brow * 4); ctx.lineTo(-5, 0 + o.brow * 4); ctx.moveTo(17, 0 - o.brow * 4); ctx.lineTo(5, 0 + o.brow * 4); ctx.stroke() } }
    else { ctx.beginPath(); ctx.arc(-10 + ex, 9 + ey, 3.6, 0, 6.283); ctx.arc(10 + ex, 9 + ey, 3.6, 0, 6.283); ctx.fill() }
    ctx.lineWidth = 3.5; ctx.beginPath(); if (o.mouth === 1) ctx.arc(ex * .5, 16 + ey * .5, 8, .2, 2.94); else if (o.mouth === 2) ctx.ellipse(ex * .5, 23 + ey * .5, 6, 8, 0, 0, 6.283); else { ctx.moveTo(-6, 24); ctx.lineTo(6, 24) } ctx.stroke() }
  ctx.restore();
  return { lh: [x + o.flip * o.sc * lh[0], gy + o.sc * lh[1]], rh: [x + o.flip * o.sc * rh[0], gy + o.sc * rh[1]] };
}
// ---------- pose library: POSE.name(t[, arg]) -> options for fig() ----------
const UP = Math.PI, POSE = {
  idle: t => ({ la: [.12 + Math.sin(t * 2) * .03, .08], ra: [-.12, -.08], lean: Math.sin(t * 2) * .01 }),
  walk: t => { const w = Math.sin(t * 6); return { ll: [w * .6, w * .6 - Math.max(0, -w) * .8], rl: [-w * .6, -w * .6 - Math.max(0, w) * .8], la: [-w * .5, -w * .5 - .3], ra: [w * .5, w * .5 - .3], lift: Math.abs(w) * 4 } },
  run: t => { const w = Math.sin(t * 12); return { ll: [w * .95, w * .95 - Math.max(0, -w) * 1.4], rl: [-w * .95, -w * .95 - Math.max(0, w) * 1.4], la: [-w * .9, -w * .9 - 1.1], ra: [w * .9, w * .9 - 1.1], lean: .18, lift: Math.abs(w) * 10 } },
  jump: (t, per = 1.6) => { const p = Math.abs(Math.sin(t * Math.PI / per)); return { lift: p * 110, ll: [.3, -.5], rl: [-.3, .5], la: [-UP + .5, -UP + .3], ra: [UP - .5, UP - .3] } },
  wave: t => ({ la: [.15, .1], ra: [UP - .4, UP - .4 + Math.sin(t * 8) * .7], mouth: 1 }),
  dance: t => { const w = Math.sin(t * 6); return { ll: [.3 + w * .4, .3 + w * .4 - .5], rl: [-.3 - w * .4, -.3 - w * .4 + .5], la: [-2.2 + w * .6, -2.6 + w * .8], ra: [2.2 + w * .6, 2.6 + w * .8], lean: w * .15, lift: Math.abs(w) * 14 } },
  cheer: t => ({ la: [-2.5, -2.9], ra: [2.5, 2.9], lift: Math.abs(Math.sin(t * 6)) * 14, mouth: 1 }),
  point: (t, dir = 1) => ({ la: [.15, .1], ra: [dir > 0 ? UP - .15 : UP * 0 + 1.5, dir > 0 ? UP - .15 : 1.5], look: [0, -1] }),
  think: t => ({ la: [.15, .1], ra: [2.4, .3 + Math.sin(t * 2) * .05], tilt: .08, look: [1, -1], mouth: 0 }),
  coverEars: t => ({ la: [-2.0, 2.2], ra: [2.0, -2.2], mouth: 2 }),
  shrug: t => ({ la: [-.9, -.3], ra: [.9, .3], mouth: 0, lift: Math.abs(Math.sin(t * 4)) * 6 }),
  flip: (t, per = 2) => { const p = (t / per) % 1; return { lift: Math.sin(p * Math.PI) * 130, rot: p * Math.PI * 2, ll: [-.6, -1.4], rl: [.6, 1.4], la: [-1, -2], ra: [1, 2] } },
};
// whole-body rotation wrapper (for flips): SCS.spin(x, y, angle, drawFn)
function spin(x, y, a, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.translate(-x, -y); fn(); ctx.restore() }
// ---------- particles / fireworks (deterministic) ----------
function burst(b, t) { // {t0,cx,cy,kind:'ring|flower|heart|willow|peony',n,r,life,g,cols,seed}
  const age = t - b.t0; if (age < 0 || age > b.life) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  if (age < .45) { const a = 1 - age / .45; const g = ctx.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, 60 + age * 420); g.addColorStop(0, `rgba(255,240,200,${.8 * a})`); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(b.cx - 500, b.cy - 500, 1000, 1000) }
  const pos = (i, ag) => { const R = rng(b.seed * 977 + i * 13 + 1); let th = R() * 6.283, sp = 1, s = i / b.n * 6.283, vx, vy;
    if (b.kind === 'ring') { th = s + .03 * R(); sp = .93 + .07 * R(); vx = Math.cos(th) * sp; vy = Math.sin(th) * sp }
    else if (b.kind === 'flower') { sp = .3 + .7 * Math.pow(Math.abs(Math.cos(4 * s)), .6) * (.92 + .08 * R()); vx = Math.cos(s) * sp; vy = Math.sin(s) * sp }
    else if (b.kind === 'heart') { vx = Math.pow(Math.sin(s), 3); vy = -(13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) / 16 }
    else if (b.kind === 'willow') { sp = .35 + .65 * R(); vx = Math.cos(th) * sp; vy = Math.sin(th) * sp * .9 }
    else { sp = Math.sqrt(R()); vx = Math.cos(th) * sp; vy = Math.sin(th) * sp }
    const d = 1 - Math.exp(-2.2 * ag); return [b.cx + vx * b.r * d, b.cy + vy * b.r * d + .5 * b.g * ag * ag] };
  for (let i = 0; i < b.n; i++) { const p = pos(i, age), p0 = pos(i, Math.max(0, age - .07)), al = clamp(1 - Math.pow(age / b.life, 2.2)) * (.75 + .25 * Math.sin(age * 28 + i * 1.7)), col = b.cols[i % b.cols.length];
    ctx.strokeStyle = col; ctx.globalAlpha = al * .55; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
    ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], 3.4, 0, 6.283); ctx.fill(); ctx.globalAlpha = al * .3; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 6.283); ctx.fill() }
  ctx.restore();
}
// ---------- FX cookbook (all from the animation showcase) ----------
const FX = {
  ball(t, x, y, r = 22, col = C.pink) { const p = Math.abs(Math.sin(t * 3)); ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - p * 140, r * (1 - p * .15), r * (1 + p * .25), 0, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + r, r * (1 - p * .5), 5, 0, 0, 6.283); ctx.fill(); ctx.restore() },
  spinner(t, x, y, r = 40, cols = [C.cyan, C.violet, C.pink]) { ctx.save(); ctx.lineWidth = 6; ctx.lineCap = 'round'; cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(x, y, r - i * 12, t * (2 + i) * (i % 2 ? -1 : 1), t * (2 + i) * (i % 2 ? -1 : 1) + 4); ctx.stroke() }); ctx.restore() },
  blob(t, x, y, r = 50) { ctx.save(); ctx.translate(x, y); ctx.rotate(t); const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, C.violet); g.addColorStop(1, C.cyan); ctx.fillStyle = g; ctx.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.283, rr = r * (1 + .22 * Math.sin(3 * a + t * 2) + .12 * Math.sin(5 * a - t * 3)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } ctx.fill(); ctx.restore() },
  cube(t, x, y, s = 60, col = C.cyan) { const v = [], e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]; for (let i = 0; i < 8; i++) { let X = (i & 1 ? 1 : -1) * s / 2, Y = (i & 2 ? 1 : -1) * s / 2, Z = (i & 4 ? 1 : -1) * s / 2; let a = t, b = t * .7; let x1 = X * Math.cos(a) - Z * Math.sin(a), z1 = X * Math.sin(a) + Z * Math.cos(a); let y1 = Y * Math.cos(b) - z1 * Math.sin(b), z2 = Y * Math.sin(b) + z1 * Math.cos(b); const k = 400 / (400 + z2); v.push([x + x1 * k, y + y1 * k]) } ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 10; e.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...v[a]); ctx.lineTo(...v[b]); ctx.stroke() }); ctx.restore() },
  typewriter(t, txt, x, y, cps = 12, font = '700 34px monospace', col = C.cyan) { ctx.save(); ctx.font = font; ctx.fillStyle = col; ctx.textAlign = 'left'; const n = Math.min(txt.length, Math.floor(t * cps)); ctx.fillText(txt.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ''), x, y); ctx.restore() },
  wave(t, x, y, n = 14, col = C.violet) { ctx.save(); for (let i = 0; i < n; i++) { const h = 14 + 60 * Math.pow(Math.abs(Math.sin(t * 4 + i * .5)), 1.5); ctx.fillStyle = h > 50 ? C.cyan : col; ctx.beginPath(); ctx.roundRect(x + i * 14, y - h / 2, 8, h, 4); ctx.fill() } ctx.restore() },
  pulse(t, x, y, col = C.cyan) { ctx.save(); for (let k = 0; k < 2; k++) { const p = ((t + k) % 2) / 2; ctx.globalAlpha = 1 - p; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 14 + p * 70, 0, 6.283); ctx.stroke() } ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 14, 0, 6.283); ctx.fill(); ctx.restore() },
  draw(p, pts, col = C.cyan, w = 5) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); const n = Math.floor(clamp(p) * (pts.length - 1)); for (let i = 0; i <= n; i++) i ? ctx.lineTo(...pts[i]) : ctx.moveTo(...pts[i]); ctx.stroke(); ctx.restore() },
  flipcard(p, x, y, w, h, front, back, fcol = C.violet, bcol = C.pink) { const a = Math.abs(Math.cos(p * Math.PI)), showFront = p < .5; ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(.02, a), 1); ctx.fillStyle = showFront ? fcol : bcol; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 26px Arial'; ctx.textAlign = 'center'; ctx.fillText(showFront ? front : back, 0, 9); ctx.restore() },
  glitch(t, txt, x, y, size = 64) { ctx.save(); ctx.font = `900 ${size}px Arial`; ctx.textAlign = 'center'; const j = Math.floor(t * 12) % 5 === 0 ? 6 : 1; ctx.fillStyle = C.cyan; ctx.fillText(txt, x - j, y); ctx.fillStyle = C.pink; ctx.fillText(txt, x + j, y + (j > 1 ? 3 : 0)); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore() },
  starburst(cx, cy, r, col, k = 1) { ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, rr = i % 2 ? r * .58 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } ctx.closePath(); ctx.fill(); ctx.restore() },
  qmark(x, y, s, a, col) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.font = `900 ${s}px Arial`; ctx.textAlign = 'center'; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.fillText('?', x, y); ctx.restore() },
  stagger(t, x, y, cols = 6, rows = 4, col = C.violet) { ctx.save(); for (let i = 0; i < cols * rows; i++) { const c = i % cols, r = Math.floor(i / cols), p = (Math.sin(t * 3.5 - (c + r) * .5) + 1) / 2; ctx.fillStyle = p > .7 ? C.pink : col; ctx.save(); ctx.translate(x + c * 24, y + r * 24); ctx.rotate(p * 1.5); ctx.scale(1 - p * .6, 1 - p * .6); ctx.fillRect(-8, -8, 16, 16); ctx.restore() } ctx.restore() },
  clock(cx, cy, r, ang) { ctx.save(); ctx.fillStyle = '#f3ecd9'; ctx.strokeStyle = '#2a2a40'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * (r - 14), cy - Math.cos(a) * (r - 14)); ctx.lineTo(cx + Math.sin(a) * (r - 4), cy - Math.cos(a) * (r - 4)); ctx.stroke() } ctx.strokeStyle = '#d02b3a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ang) * (r - 18), cy - Math.cos(ang) * (r - 18)); ctx.stroke(); ctx.restore() },
  trail(pts, col = '#ffb03a') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; pts.forEach(([x, y], i) => { const a = 1 - i / pts.length; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, 3.4 * a + .6, 0, 6.283); ctx.fill() }); ctx.restore() },
  flash(a) { if (a > 0) { ctx.save(); ctx.fillStyle = `rgba(255,250,230,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore() } },
};
// ---------- camera & captions ----------
function cam(o, fn) { o = Object.assign({ zoom: 1, x: W / 2, y: H / 2, shake: 0, t: 0 }, o); ctx.save(); ctx.translate(W / 2 + (o.shake ? Math.sin(o.t * 90) * o.shake : 0), H / 2); ctx.scale(o.zoom, o.zoom); ctx.translate(-o.x, -o.y); fn(); ctx.restore() }
function captions(t, VO) { let v = null; for (const x of VO || []) if (t >= x.start - .1 && t <= x.start + x.dur + .4) v = x; if (!v) return; // latest-started line wins, so captions never overlap
  const words = v.text.split(/\s+/), per = W > H ? 6 : 3, ch = []; for (let i = 0; i < words.length; i += per) ch.push(words.slice(i, i + per).join(' '));
  const wt = ch.map(c => c.length + 6), tot = wt.reduce((a, b) => a + b, 0); let acc = 0, cur = ch.length - 1; const p = (t - v.start) / v.dur * tot; for (let i = 0; i < ch.length; i++) { acc += wt[i]; if (p < acc) { cur = i; break } }
  const txt = ch[Math.max(0, cur)]; ctx.save(); let fs = W > H ? 42 : 46; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; do { ctx.font = `800 ${fs}px Arial, sans-serif`; fs -= 2 } while (ctx.measureText(txt).width > W - 110 && fs > 20);
  const w = ctx.measureText(txt).width + 56, cy = H * .9; ctx.fillStyle = 'rgba(8,10,30,.72)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, cy - 43, w, 86, 26); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText(txt, W / 2, cy); ctx.fillStyle = '#fff'; ctx.fillText(txt, W / 2, cy); ctx.restore() }
// ---------- clip registry ----------
const CLIPS = [];  // [{start, dur, draw(t,u,api)}]
function clip(start, dur, draw) { CLIPS.push({ start, dur, draw }) }
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.clearRect(0, 0, W, H);
  const c = CLIPS.find(c => t >= c.start && t < c.start + c.dur) || CLIPS[CLIPS.length - 1]; if (c) c.draw(t, t - c.start, SCS);
  if (window.SCS_JOIN !== false) { const j = Math.min(...CLIPS.map(c => Math.abs(t - c.start)).filter((_, i) => i > 0), 9); if (j < .12) { ctx.fillStyle = `rgba(0,0,0,${.35 * (1 - j / .12)})`; ctx.fillRect(0, 0, W, H) } }
  captions(t, window.VO);
};
const SCS = window.SCS = { ctx, W, H, C, STYLES, ST, setStyle, clamp, lerp, sm, seg, rng, vgrad, glow, stars, skyline, bg, fig, limb, POSE, spin, burst, FX, cam, captions, clip, CLIPS };
})();
