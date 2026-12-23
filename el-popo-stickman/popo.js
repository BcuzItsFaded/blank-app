// The Lights Inside El Popo — cast, props and scenes. Loaded after scene.html's shell and kit.js.
Object.assign(OUT, {
  geoA: { skin: 1, top: 'vest', topc: '#4a6a8a', trim: '#f08a1c', pants: '#2e3a52', shoes: '#2a1f14', hair: 'short', hairc: '#1c120c', stache: 1 },
  geoB: { skin: 3, top: 'jacket', topc: '#7a3a4a', trim: '#e8dcc4', pants: '#2c2f40', shoes: '#22222a', hair: 'bun', hairc: '#2a1a12' },
  skep: { skin: 0, top: 'jacket', topc: '#2f5a4a', trim: '#e8dcc4', pants: '#33405a', shoes: '#2a1f14', hat: 'cap', hatc: '#8a3a2a', hair: 'short', hairc: '#2a1a12' },
});
function lite(k) {
  WARM = null; RIMX = -1;
  if (k === 'moon')  { AMB = 'rgba(10,18,52,.34)'; RIMC = 'rgba(160,190,255,.85)' }
  if (k === 'screen'){ AMB = 'rgba(10,24,40,.30)'; RIMC = 'rgba(120,230,220,.85)'; RIMX = 1 }
  if (k === 'town')  { AMB = 'rgba(14,10,40,.36)'; RIMC = 'rgba(255,190,120,.8)'; RIMX = 1 }
}
function label(str, x, y, size, k = 1, o = {}) {
  if (k <= 0) return; g.save(); g.globalAlpha = k * (o.a ?? 1); g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = size; do { g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; if (o.ls) g.letterSpacing = o.ls + 'px'; fs -= 2 } while (g.measureText(str).width > (o.max || 1000) && fs > 20);
  const yy = y + (1 - k) * 34; g.lineJoin = 'round'; g.lineWidth = fs * .2; g.strokeStyle = o.stroke || 'rgba(0,0,0,.8)'; g.strokeText(str, x, yy); g.fillStyle = o.col || '#fff'; g.fillText(str, x, yy); g.letterSpacing = '0px'; g.restore();
}
const inout = (t, a, b, f = .45) => ez(t, a, a + f) * (1 - ez(t, b - f, b));
const add_ = fn => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore() };
function nightSky(t, c0 = '#050718', c1 = '#141a44', c2 = '#2c2a5a', sa = 1) { g.fillStyle = lg(0, 0, 0, 1400, [[0, c0], [.6, c1], [1, c2]]); g.fillRect(-100, -100, W + 200, H + 200); stars(t, 1100, 170, sa) }
function puff(x, y, r, col, a) { const q = g.createRadialGradient(x - r * .25, y - r * .3, r * .1, x, y, r); q.addColorStop(0, col.replace('A', a)); q.addColorStop(.7, col.replace('A', a * .75)); q.addColorStop(1, col.replace('A', 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
// ash column rising from (x,y); hot near the vent
function plume(t, x, y, h, w, o = {}) { const n = o.n || 34; for (let i = n - 1; i >= 0; i--) { const k = fr(i / n + t * (o.sp || .045)), px = x + Math.pow(k, 1.6) * (o.lean ?? 1) * w * 1.6 + Math.sin(k * 9 + i) * w * .18, py = y - k * h, r = w * (.18 + k * .75) * (.8 + hh(i) * .4), v = 46 + 40 * (1 - k) | 0;
  puff(px, py, r, `rgba(${v + 14},${v},${v + 16},A)`, .85 * Math.min(1, k * 9) * (1 - Math.pow(k, 3))) ; if (k < .3) add_(() => glow(px, py + r * .4, r * 1.2, 'rgba(255,110,30,A)', .34 * (1 - k / .3) * (o.hot ?? 1))) } }
// Popocatepetl: snow-capped cone. peak (cx,py), base y, half width
function volcano(t, cx, py, by, hw, o = {}) {
  const cw = hw * .12, hot = o.hot ?? 1, side = s => { const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24, x = cx + s * (cw + (hw - cw) * Math.pow(k, 1.25)), y = py + (by - py) * k + (i && i < 24 ? nz(i * .9 + s * 7) * 9 : 0); pts.push([x, y]) } return pts };
  const L = side(-1), R = side(1), path = () => { g.beginPath(); g.moveTo(cx - hw - 400, H + 100); g.lineTo(cx - hw - 400, by + 60); [...L].reverse().forEach(p => g.lineTo(p[0], p[1])); g.quadraticCurveTo(cx, py + cw * .5, R[0][0], R[0][1]); R.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(cx + hw + 400, by + 60); g.lineTo(cx + hw + 400, H + 100); g.closePath() };
  path(); g.fillStyle = lg(0, py, 0, by, [[0, o.c0 || '#2b2f55'], [1, o.c1 || '#0c0e22']]); g.fill();
  g.save(); path(); g.clip();
  g.fillStyle = 'rgba(0,0,10,.35)'; g.beginPath(); g.moveTo(cx + cw * .3, py); g.lineTo(cx + hw * 1.3, by + 60); g.lineTo(cx + hw * .1, by + 60); g.closePath(); g.fill();
  const sn = o.snow || '#aab6e2', H_ = by - py, sy = py + H_ * .24; g.fillStyle = lg(0, py, 0, py + H_ * .46, [[0, sn], [.45, sn], [1, 'rgba(120,135,190,0)']]); g.beginPath(); g.moveTo(cx - hw * .5, py - 30); g.lineTo(cx + hw * .5, py - 30); g.lineTo(cx + hw * .36, sy); for (let i = 11; i >= 0; i--) { const x = cx - hw * .34 + hw * .68 * i / 11; g.quadraticCurveTo(x + hw * .045, sy - H_ * .02, x + hw * .022 + (hh(i) - .5) * 18, sy + H_ * (.04 + hh(i + 5) * .1)); g.quadraticCurveTo(x, sy - H_ * .01, x - hw * .012, sy - H_ * .03) } g.lineTo(cx - hw * .36, sy); g.closePath(); g.fill();
  g.fillStyle = 'rgba(40,52,110,.45)'; g.beginPath(); g.moveTo(cx + cw * .2, py - 20); g.lineTo(cx + hw * .6, py - 20); g.lineTo(cx + hw * .42, sy + 90); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(10,12,34,.5)'; g.lineWidth = 3; for (let i = 0; i < 22; i++) { const s = hh(i) * 2 - 1; g.beginPath(); g.moveTo(cx + s * cw, py + 20); g.quadraticCurveTo(cx + s * hw * .35 + nz(i) * 30, py + (by - py) * .5, cx + s * hw * .9, by) ; g.stroke() }
  add_(() => glow(cx, py + 6, hw * .24, 'rgba(255,110,30,A)', .4 * hot)); g.restore();
  g.strokeStyle = 'rgba(190,205,255,.5)'; g.lineWidth = 3; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  g.fillStyle = '#1a0a0c'; g.beginPath(); g.ellipse(cx, py + 3, cw, cw * .24, 0, 0, 7); g.fill(); add_(() => { glow(cx, py, cw * 2.2, 'rgba(255,140,40,A)', .9 * hot); g.fillStyle = `rgba(255,190,90,${.85 * hot})`; g.beginPath(); g.ellipse(cx, py + 5, cw * .7, cw * .11, 0, 0, 7); g.fill() });
  if (o.sparks) for (let i = 0; i < 22; i++) { const k = fr(t * .5 + hh(i)), vx = (hh(i + 4) - .5) * cw * 4; add_(() => { g.fillStyle = `rgba(255,${150 + 80 * hh(i) | 0},60,${1 - k})`; g.beginPath(); g.arc(cx + vx * k, py - 190 * k + 150 * k * k, 3.5, 0, 7); g.fill() }) }
}
function cloudSea(t, y, a = 1, col = 'rgba(96,108,170,A)', sp = 1) { for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = ((i * 190 + r * 97 + t * (10 + r * 9) * sp) % (W + 500)) - 250; puff(x, y + r * 100 + Math.sin(i * 2.3 + r) * 30, 150 + hh(i + r * 9) * 80 + r * 20, col, (.3 + r * .12) * a) } }
// glowing object; dir = angle of travel for the trail
function orb(x, y, r, a = 1, trail = 0, dir = 0, col = '190,225,255') { if (a <= .01) return; add_(() => { if (trail > 0) { const tx = x - Math.cos(dir) * trail, ty = y - Math.sin(dir) * trail; g.strokeStyle = lg(tx, ty, x, y, [[0, `rgba(${col},0)`], [1, `rgba(${col},${.85 * a})`]]); g.lineWidth = r * 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke() } glow(x, y, r * 7, `rgba(${col},A)`, .75 * a); g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }) }
function seismo(t, x, y, w, h, amp = 1, col = '#5cf0a8') { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 90; i++) { const q = i / 90, u = q * 14 + t * 6, burst = Math.pow(Math.max(0, Math.sin(u * .5)), 6); const yy = y + h / 2 + Math.sin(u * 9) * h * .08 + nz(u * 5) * h * .42 * (burst * amp + .08); i ? g.lineTo(x + q * w, yy) : g.moveTo(x, yy) } g.stroke() }
// a generic night-vision monitoring camera, drawn in a frame (every frame is marked as an illustration)
function webcam(t, x, y, w, h, draw, o = {}) {
  g.save(); g.fillStyle = '#05080a'; g.beginPath(); g.roundRect(x - 14, y - 14, w + 28, h + 28, 26); g.fill(); g.strokeStyle = '#46565e'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
  g.fillStyle = lg(0, 0, 0, h, [[0, '#0e1f1c'], [1, '#22403a']]); g.fillRect(0, 0, w, h); const R = rng(3); g.fillStyle = 'rgba(190,255,225,.5)'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * h * .5, 2, 2);
  volcano(t, w * .5, h * (o.peak || .5), h * 1.02, w * .52, { c0: '#243c37', c1: '#0a1614', snow: '#8fb6a8', hot: .7 }); for (let i = 0; i < 16; i++) { const k = fr(i / 16 + t * .05); puff(w * .5 + k * k * w * .3 + Math.sin(i + k * 6) * 14, h * (o.peak || .5) - k * h * .42, w * (.03 + k * .12), 'rgba(150,185,172,A)', .5 * (1 - k)) }
  draw(w, h, w * .5, h * (o.peak || .5));
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = 0; yy < h; yy += 5) g.fillRect(0, yy, w, 2); const n = rng(Math.floor(t * 24) * 17 + 1); g.fillStyle = 'rgba(200,255,230,.13)'; for (let i = 0; i < 500; i++) g.fillRect(n() * w, n() * h, 3, 2); g.fillStyle = 'rgba(160,255,220,.05)'; g.fillRect(0, fr(t * .23) * h, w, 60);
  const fs = Math.max(20, w * .034); g.font = `700 ${fs}px monospace`; g.textBaseline = 'middle'; g.fillStyle = '#d8fff0'; g.textAlign = 'left'; const s = 37 + Math.floor(t); g.fillText(`CAM ${o.cam || 2}  02:${String(14 + Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, fs * .8, fs * 1.2); if (fr(t) < .6) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(w - fs * 3.4, fs * 1.2, fs * .34, 0, 7); g.fill() } g.fillStyle = '#d8fff0'; g.textAlign = 'right'; g.fillText('REC', w - fs * .8, fs * 1.2); g.fillStyle = 'rgba(216,255,240,.75)'; g.fillText('ILLUSTRATION', w - fs * .8, h - fs * 1.1); g.restore();
}
function cityRows(t, y0, a = 1) { for (let r = 0; r < 3; r++) { const y = y0 + r * 70, R = rng(50 + r); for (let x = -40; x < W + 40;) { const w = 40 + R() * 80, h = 40 + R() * (90 + r * 30); g.fillStyle = ['#141936', '#0e1228', '#090b1a'][r]; g.fillRect(x, y - h, w, h + 200); for (let yy = y - h + 12; yy < y; yy += 24) for (let xx = x + 8; xx < x + w - 10; xx += 20) if (R() < .32) { g.fillStyle = `rgba(255,${190 + 40 * R() | 0},110,${(.5 + .5 * R()) * a})`; g.fillRect(xx, yy, 8, 10) } x += w + 4 } } }

// =============================================================== 1  AERIAL — rising above the clouds
SCN.aerial = (t, u) => {
  const rise = ez(t, 0, 5), z = 1.04 + .12 * seg(t, 0, T.geo); nightSky(t);
  g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); g.translate(0, lerp(520, 0, rise));
  moon(170, 300, 46, .9);
  plume(t, 540, 850, 700, 150, { lean: .9 }); volcano(t, 540, 850, 1520, 620, { sparks: 1 });
  const k = seg(t, T.streak, T.streak + 1.5); if (k > 0) { const x = lerp(1010, 548, k), y = lerp(230, 852, Math.pow(k, 1.25)); orb(x, y, 9, 1 - ez(t, T.streak + 1.45, T.streak + 1.7), 260, Math.atan2(852 - 230, 548 - 1010)) ; if (k >= 1) add_(() => glow(540, 852, 240, 'rgba(170,215,255,A)', .9 * (1 - seg(t, T.streak + 1.5, T.streak + 2.6)))) }
  cloudSea(t, 1330, 1); g.restore();
  cloudSea(t * 1.4, lerp(520, 2100, rise), 1 - ez(t, 1.6, 4.2), 'rgba(130,142,200,A)', 3);
  const a = inout(t, T.title, T.popo); label('THE LIGHTS', 540, 250, 96, a, { ls: 8 }); label('INSIDE EL POPO', 540, 372, 92, inout(t, T.title + .3, T.popo), { col: '#ffb45a' });
  const b = ez(t, T.popo, T.popo + .5); label('POPOCATÉPETL', 540, 270, 92, b); label('“EL POPO”', 540, 372, 64, ez(t, T.elpopo, T.elpopo + .4), { col: '#ffb45a' }); label('17,800 FT  ·  SOUTHEAST OF MEXICO CITY', 540, 458, 34, b, { col: '#c8d4ff' });
};
// =============================================================== 2  STATION — watched around the clock, then something odd
SCN.station = (t, u) => {
  lite('screen'); const zoom = ez(t, T.strange - .2, T.strange + 1.1), z = 1 + .55 * zoom; g.fillStyle = lg(0, 0, 0, H, [[0, '#0b1020'], [1, '#151a2c']]); g.fillRect(-80, -80, W + 160, H + 160);
  g.save(); g.translate(540, 560); g.scale(z, z); g.translate(-540, -560 - 40 * zoom);
  webcam(t, 90, 330, 900, 620, (w, h, px, py) => { const k = seg(t, T.objects, T.objects + 2.2); if (k > 0 && k < 1) { const x = lerp(w * .08, px, k), y = lerp(h * .12, py, k * k); orb(x, y, 9, 1, 150, Math.atan2(py - h * .12, px - w * .08), '210,255,235'); g.strokeStyle = '#ffd21a'; g.lineWidth = 3; g.strokeRect(x - 34, y - 34, 68, 68) } if (k >= 1) add_(() => glow(px, py, 130, 'rgba(210,255,235,A)', .8 * (1 - seg(t, T.objects + 2.2, T.objects + 3.2)))) });
  for (const [x, c] of [[60, '#5cf0a8'], [390, '#ffb45a'], [720, '#6ac8ff']]) { g.fillStyle = '#05080a'; g.beginPath(); g.roundRect(x, 1015, 300, 190, 14); g.fill(); seismo(t + x, x + 16, 1030, 268, 160, x === 390 ? 1.3 : .8, c) }
  g.restore();
  if (zoom < 1) { g.save(); g.globalAlpha = 1 - zoom; g.fillStyle = '#2a2436'; g.fillRect(-40, 1420, W + 80, 30); g.fillStyle = '#17131f'; g.fillRect(-40, 1450, W + 80, 500); g.restore() }
  WARM = { x: 540, y: 700, r: 900, a: .2, c: '130,230,210' }; const point = ez(t, T.strange - .3, T.strange + .3), dy = 460 * zoom;
  man(230, 1470 + dy, { outfit: 'geoA', alpha: 1 - ez(t, T.strange + .2, T.strange + 1), s: 1.85, eyes: point > .5 ? 2 : 1, mouth: point > .5 ? 2 : 4, la: [.2, .7], ra: [lerp(.7, 2.2, point), lerp(1.5, 2.5, point)], tilt: -.1, seed: 2 });
  man(850, 1480 + dy, { outfit: 'geoB', alpha: 1 - ez(t, T.strange + .2, T.strange + 1), s: 1.8, flip: -1, eyes: point > .5 ? 2 : 1, mouth: point > .5 ? 3 : 1, mo: .6, la: [.3, 1.2], ra: [.8, 1.7], tilt: -.08, seed: 5 });
  const a = inout(t, T.geo + .2, T.strange - .3); label('WATCHED', 540, 180, 90, a, { ls: 8 }); label('24 HOURS A DAY', 540, 272, 54, a, { col: '#5cf0a8' });
  label('UNIDENTIFIED?', 540, 250, 90, ez(t, T.objects + .2, T.objects + .7), { col: '#ffd21a' });
};
// =============================================================== 3  LEGEND — the carving, then the mountains themselves
function glyphRow(y) { g.strokeStyle = '#4a3018'; g.lineWidth = 7; for (let x = 70; x < 1010; x += 84) { g.strokeRect(x, y, 66, 42); g.beginPath(); g.moveTo(x + 14, y + 30); g.lineTo(x + 14, y + 12); g.lineTo(x + 50, y + 12); g.lineTo(x + 50, y + 30); g.lineTo(x + 32, y + 30); g.lineTo(x + 32, y + 22); g.stroke() } }
function carving(t, y0, h, kw, ks) {   // an original stone relief: kneeling warrior beside a sleeping woman
  g.save(); g.beginPath(); g.rect(40, y0, 1000, h); g.clip(); g.fillStyle = lg(0, y0, 0, y0 + h, [[0, '#b08a5c'], [1, '#7a5836']]); g.fillRect(40, y0, 1000, h); const R = rng(8); for (let i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? 'rgba(40,22,8,.2)' : 'rgba(255,230,190,.12)'; g.fillRect(40 + R() * 1000, y0 + R() * h, 2 + R() * 6, 2 + R() * 4) }
  glyphRow(y0 + 24); glyphRow(y0 + h - 66); const cut = (fn, lw) => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [dx, c] of [[5, 'rgba(255,230,185,.65)'], [0, '#45290f']]) { g.save(); g.translate(dx, dx); g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); fn(); g.stroke(); g.restore() } };
  const by = y0 + h - 100; g.save(); g.globalAlpha = .35 + .65 * kw;   // the warrior, one knee down, feathered headdress
  cut(() => { g.arc(270, by - 330, 52, 0, 7) }, 14); for (let i = 0; i < 9; i++) { const a = -2.9 + i * .3; cut(() => { g.moveTo(270 + Math.cos(a) * 66, by - 340 + Math.sin(a) * 66); g.quadraticCurveTo(270 + Math.cos(a) * 130 - 20, by - 340 + Math.sin(a) * 130, 270 + Math.cos(a - .25) * 170, by - 340 + Math.sin(a - .25) * 150) }, 12) }
  cut(() => { g.moveTo(230, by - 268); g.lineTo(320, by - 268); g.lineTo(300, by - 140); g.lineTo(240, by - 140); g.closePath(); g.moveTo(245, by - 140); g.lineTo(380, by - 110); g.lineTo(380, by - 10); g.lineTo(420, by - 10); g.moveTo(245, by - 140); g.lineTo(200, by - 14); g.lineTo(90, by - 14); g.moveTo(312, by - 250); g.lineTo(400, by - 200); g.lineTo(460, by - 230); g.moveTo(450, by - 420); g.lineTo(478, by); g.moveTo(436, by - 420); g.lineTo(450, by - 472); g.lineTo(466, by - 424); g.closePath() }, 18); g.restore();
  g.save(); g.globalAlpha = .35 + .65 * ks;   // the sleeping woman on a stone bed
  cut(() => { g.moveTo(520, by - 40); g.lineTo(1000, by - 40); g.lineTo(980, by); g.lineTo(540, by); g.closePath() }, 12); cut(() => { g.arc(920, by - 106, 40, 0, 7) }, 14); cut(() => { g.moveTo(945, by - 138); g.quadraticCurveTo(1010, by - 120, 990, by - 56); g.moveTo(882, by - 100); g.quadraticCurveTo(800, by - 160, 720, by - 96); g.quadraticCurveTo(650, by - 140, 560, by - 62); g.lineTo(882, by - 62); g.closePath(); g.moveTo(850, by - 92); g.lineTo(770, by - 84); g.lineTo(720, by - 116) }, 16); g.restore();
  g.strokeStyle = '#4a3018'; g.lineWidth = 16; g.strokeRect(48, y0 + 8, 984, h - 16); g.restore();
}
function twoMountains(t, y0, h, o = {}) {   // Popo (the warrior) and Iztaccihuatl (a reclining snow ridge) before dawn
  g.save(); g.beginPath(); g.rect(40, y0, 1000, h); g.clip(); g.fillStyle = lg(0, y0, 0, y0 + h, [[0, '#14143a'], [.7, '#7a3f6a'], [1, '#e08a5a']]); g.fillRect(40, y0, 1000, h); g.translate(0, y0); stars(t, h * .5, 60); g.translate(0, -y0);
  const by = y0 + h; volcano(t, 310, by - h * .66, by, 430, { hot: .6 }); plume(t, 310, by - h * .66, h * .3, 60, { n: 18, hot: .5 });
  const k = h / 640, P = (x, y) => [x, by - y * k], path = () => { g.beginPath(); g.moveTo(...P(470, 0)); const c = (a, b_, x, y) => g.quadraticCurveTo(...P(a, b_), ...P(x, y));
    c(520, 70, 560, 110); c(575, 230, 625, 215); c(650, 200, 655, 140); c(665, 125, 680, 140); c(720, 250, 765, 225); c(800, 180, 840, 165); c(870, 150, 895, 180); c(935, 330, 975, 250); c(990, 160, 1015, 120); c(1035, 190, 1050, 150); c(1070, 80, 1080, 60); g.lineTo(...P(1080, 0)) };
  path(); g.fillStyle = lg(0, by - 280 * k, 0, by, [[0, '#eef0ff'], [.4, '#8a86bc'], [1, '#2a2250']]); g.fill(); g.restore();
}
SCN.legend = (t, u) => {
  g.fillStyle = '#0a0710'; g.fillRect(-80, -80, W + 160, H + 160); const kw = ez(t, T.warrior - .2, T.warrior + .6), ks = ez(t, T.sleeping - .2, T.sleeping + .6), sw = ez(t, T.fused - .1, T.fused + .5), live = ez(t, T.sleeping + 1.0, T.sleeping + 2.4) * (1 - sw), push = seg(t, T.aztec, T.fused);
  g.save(); g.translate(540, 700); g.scale(1 + .04 * push, 1 + .04 * push); g.translate(-540, -700);
  carving(t, 130, 640, kw, ks);
  if (sw < 1) { g.save(); g.globalAlpha = 1 - sw; twoMountains(t, 800, 640); g.restore() }
  if (live > 0) { g.save(); g.globalAlpha = live; twoMountains(t, 130, 640); g.restore() }
  if (sw > 0) { g.save(); g.globalAlpha = sw; webcam(t, 54, 800, 972, 640, (w, h) => { orb(w * .78 + Math.sin(t * 2) * 8, h * .24, 9, ez(t, T.fused + 1, T.fused + 1.5), 0, 0, '210,255,235') }, { cam: 1 }); g.restore() }
  g.restore();
  label('AZTEC LEGEND', 540, 85, 56, inout(t, T.aztec + .2, T.fused), { col: '#ffd58a', ls: 6 });
  label('THE WARRIOR', 310, 1400, 44, kw * (1 - sw), { col: '#ffd58a' }); label('THE SLEEPING LOVE', 760, 1400, 44, ks * (1 - sw), { col: '#dfe4fb', max: 520 });
  label('LEGEND  →  SCI-FI', 540, 85, 60, sw, { col: '#5cf0a8' });
};
// =============================================================== 4  FEEDS — cameras that never blink
SCN.feeds = (t, u) => {
  const big = ez(t, T.orbs - 1.0, T.orbs - .2); g.fillStyle = '#05090c'; g.fillRect(-80, -80, W + 160, H + 160);
  if (big < 1) { g.save(); g.globalAlpha = 1 - big; nightSky(t); volcano(t, 540, 520, 900, 420, {}); plume(t, 540, 520, 330, 80, {}); cityRows(t, 1120); const R = rng(4); add_(() => { for (let i = 0; i < 260; i++) if (i / 260 < seg(t, T.million - .2, T.million + 1.6)) glow(R() * W, 1020 + R() * 420, 16, 'rgba(255,205,120,A)', .7); }); 
    const n = Math.round(25 * ez(t, T.million - .2, T.million + 1.4)); label(`${n},000,000`, 540, 1290, 118, inout(t, T.million - .3, T.orbs - .9), { col: '#ffd58a' }); label('PEOPLE LIVE NEARBY', 540, 1390, 46, inout(t, T.million, T.orbs - .9)); 
    label('CAMERAS NEVER BLINK', 540, 240, 66, inout(t, T.blink, T.orbs - .9), { col: '#5cf0a8' }); g.restore() }
  if (big > 0) { g.save(); g.globalAlpha = big;
    const phase = t < T.hover ? 0 : t < T.dive ? 1 : t < T.shoot ? 2 : 3;
    webcam(t, 40, 330, 1000, 1110, (w, h, px, py) => {
      const G = '210,255,235', a0 = ez(t, T.orbs - .1, T.orbs + .4);
      if (phase < 2) for (let i = 0; i < 3; i++) { const x = px - 260 + i * 260 + Math.sin(t * 1.3 + i * 2) * 40, y = py - 260 + Math.cos(t * 1.7 + i) * 30 + (phase ? 90 : 0); orb(x, y, 11, a0 * (phase || i < 3 ? 1 : 0), 0, 0, G) }
      if (t > T.cigar && phase < 2) { const k = ez(t, T.cigar, T.cigar + .5), x = px + lerp(420, 130, seg(t, T.cigar, T.dive)), y = py - 150 + Math.sin(t * 2) * 8; add_(() => { glow(x, y, 150, 'rgba(210,255,235,A)', .55 * k); g.fillStyle = `rgba(240,255,250,${k})`; g.beginPath(); g.ellipse(x, y, 82 * k, 17 * k, -.14, 0, 7); g.fill() }) }
      if (phase === 2) { const k = seg(t, T.dive, T.dive + 1.5), x = lerp(px - 400, px, k), y = lerp(py - 520, py, Math.pow(k, 1.5)); if (k < 1) orb(x, y, 14, 1, 300, Math.atan2(520, 400), G); else add_(() => glow(px, py, 260, 'rgba(210,255,235,A)', .9 * (1 - seg(t, T.dive + 1.5, T.shoot)))) }
      if (phase === 3) { const k = seg(t, T.shoot, T.shoot + 1.3), y = py - Math.pow(k, 2) * (py + 100); orb(px + k * 130, y, 14, 1, 360 * k, -Math.PI / 2 + .12, G) }
    }, { peak: .62, cam: 2 }); g.restore() }
  const names = [[T.orbs, T.cigar, 'LUMINOUS ORBS'], [T.cigar, T.hover + .9, 'CIGAR-SHAPED LIGHTS'], [T.hover + .9, T.dive, 'HOVERING AT THE RIM'], [T.dive, T.shoot, 'DIVING IN'], [T.shoot, 999, 'SHOOTING UP']];
  for (const [a, b, s] of names) label(s, 540, 220, 72, t >= a && t < b ? ez(t, a, a + .25) : 0, { col: '#5cf0a8' });
};
// =============================================================== 5  STORM — volcanic lightning in the ash
function bolt(x0, y0, x1, y1, seed, a, w = 7) { if (a <= .02) return; const R = rng(seed), pts = [[x0, y0]]; for (let i = 1; i < 14; i++) pts.push([lerp(x0, x1, i / 14) + (R() - .5) * 110, lerp(y0, y1, i / 14) + (R() - .5) * 60]); pts.push([x1, y1]); add_(() => { for (const [lw, c] of [[w * 4, `rgba(150,130,255,${.3 * a})`], [w, `rgba(240,240,255,${a})`]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke() } const [bx_, by_] = pts[5]; g.lineWidth = w * .5; g.strokeStyle = `rgba(220,215,255,${a})`; g.beginPath(); g.moveTo(bx_, by_); g.lineTo(bx_ + 120, by_ + 90); g.lineTo(bx_ + 150, by_ + 210); g.stroke(); glow(pts[7][0], pts[7][1], 520, 'rgba(160,140,255,A)', .5 * a) }) }
SCN.storm = (t, u) => {
  nightSky(t, '#07040f', '#1c1230', '#33203a', .5); const z = 1 + .1 * u / 3.5; g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  plume(t * 2.2, 500, 1720, 1800, 420, { n: 60, lean: .25, sp: .03 });
  const fl = (t0, l) => flashAt(t, t0, l, 1); bolt(380, 380, 640, 1150, 11, Math.max(fl(T.bolt1 + .35, .5), fl(T.bolt1 + .55, .3))); bolt(780, 520, 480, 1300, 29, fl(T.bolt1 + 1.1, .6), 9); bolt(250, 800, 620, 1000, 47, fl(T.bolt1 + 2.0, .5), 6); bolt(620, 250, 830, 900, 5, fl(T.bolt1 + 2.8, .5), 6);
  volcano(t, 500, 1700, 2300, 700, {}); g.restore();
  label('VOLCANIC LIGHTNING', 540, 240, 64, inout(t, T.bolt1 + .6, T.bolt1 + 3.3), { col: '#cfc4ff' });
};
// =============================================================== 6  TOWN — Atlixco looks up
SCN.town = (t, u) => {
  lite('town'); nightSky(t, '#060820', '#1a1c4a', '#4a3468'); const z = 1.08 - .07 * seg(u, 0, 5); g.save(); g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100);
  plume(t, 760, 560, 380, 70, {}); volcano(t, 760, 560, 980, 430, { sparks: 1 });
  const k = seg(u, 2.2, 3.6); if (k > 0 && k < 1) orb(lerp(120, 750, k), lerp(230, 556, k * k), 8, 1, 180, .5);
  g.fillStyle = lg(0, 900, 0, 1200, [[0, '#1c1a3c'], [1, '#100f28']]); g.beginPath(); g.moveTo(-80, H); for (let x = -80; x <= 1160; x += 40) g.lineTo(x, 960 + Math.sin(x * .006) * 45 + nz(x * .02) * 14); g.lineTo(1160, H); g.fill();
  church(250, 1080, .9); for (let i = 0; i < 7; i++) adobe([60, 420, 560, 700, 850, 990, 1110][i], 1080 + (i % 3) * 36, 130 + (i % 2) * 30, 100 + (i % 3) * 24, { lit: i % 2 ? .8 : .35, wall: ['#5a3a4a', '#3a466a', '#6a4a36'][i % 3], tile: '#5a2420', win: [.28] });
  g.fillStyle = lg(0, 1260, 0, 1900, [[0, '#17132c'], [1, '#07060f']]); g.beginPath(); g.moveTo(-80, H + 80); g.lineTo(-80, 1360); g.quadraticCurveTo(540, 1250, 1160, 1380); g.lineTo(1160, H + 80); g.fill();
  papel(t, 1010, -20, 1100, 11);
  WARM = { x: 540, y: 1200, r: 800, a: .16, c: '255,180,100' };
  const look = { tilt: -.32, eyes: 2, mouth: 2, look: .4 }, point = ez(u, 2.4, 2.9);
  man(150, 1420, { outfit: 'vilW', s: 1.5, ...look, la: [.2, .9], ra: [.3, 1.0], seed: 3 });
  man(370, 1455, { outfit: 'dad', s: 1.7, ...look, ra: [lerp(.2, 2.3, point), lerp(.3, 2.6, point)], la: [-.1, 0], seed: 4 });
  man(640, 1440, { outfit: 'daniel', s: 1.25, ...look, mouth: 3, mo: .8, la: [1.0 * point, 2.2 * point], ra: [1.2 * point, 2.3 * point], seed: 6 });
  man(900, 1465, { outfit: 'grandma', s: 1.55, flip: -1, ...look, la: [.3, 1.4], ra: [.3, 1.4], seed: 8 });
  g.restore(); const a = ez(t, T.atlixco, T.atlixco + .5); label('ATLIXCO, PUEBLA', 540, 210, 80, a, { col: '#ffd58a' }); label('a town of skywatchers', 540, 300, 44, ez(t, T.atlixco + .8, T.atlixco + 1.4), { col: '#c8d4ff' });
};
// =============================================================== 7  THEORY — what some believe is below (clearly marked unproven)
SCN.theory = (t, u) => {
  nightSky(t, '#060716', '#121438', '#201c46'); const down = ez(t, T.base - 1.4, T.base + .4); g.save(); g.translate(0, -470 * down);
  plume(t, 540, 560, 330, 70, {}); volcano(t, 540, 560, 1040, 470, {});
  g.fillStyle = lg(0, 1040, 0, 2400, [[0, '#2a1a22'], [1, '#0c0710']]); g.fillRect(-80, 1036, W + 160, 1500); for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(255,210,180,${.1})`; g.lineWidth = 5; g.beginPath(); for (let x = -80; x <= 1160; x += 40) { const y = 1100 + i * 190 + nz(x * .006 + i * 5) * 30; x === -80 ? g.moveTo(x, y) : g.lineTo(x, y) } g.stroke() }
  g.strokeStyle = '#ff7a2a'; g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(540, 575); g.quadraticCurveTo(515, 900, 545, 1190); g.stroke(); add_(() => glow(540, 1240, 420, 'rgba(255,100,30,A)', .5)); g.fillStyle = lg(0, 1150, 0, 1330, [[0, '#ffb13a'], [1, '#c2320e']]); g.beginPath(); g.ellipse(540, 1240, 300 + Math.sin(t * 2) * 6, 92, 0, 0, 7); g.fill(); label('MAGMA CHAMBER', 540, 1240, 44, ez(t, T.maussan, T.maussan + .5), { col: '#fff3d6' });
  const b = ez(t, T.base, T.base + .7), p = ez(t, T.portal, T.portal + .7);
  if (b > 0) { g.save(); g.globalAlpha = b; g.strokeStyle = '#6ae8ff'; g.lineWidth = 6; g.setLineDash([20, 14]); g.beginPath(); g.arc(300, 1660, 170, Math.PI, 0); g.lineTo(470, 1700); g.lineTo(130, 1700); g.closePath(); g.stroke(); g.beginPath(); g.ellipse(300, 1600, 80, 30, 0, 0, 7); g.stroke(); g.setLineDash([]); g.restore(); label('BASE?', 300, 1760, 56, b, { col: '#6ae8ff' }) }
  if (p > 0) { add_(() => { glow(790, 1610, 280, 'rgba(150,90,255,A)', .7 * p); for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(190,150,255,${p * (1 - i * .13)})`; g.lineWidth = 7; g.beginPath(); g.ellipse(790, 1610, (30 + i * 28) * p, (15 + i * 14) * p, t * (i % 2 ? 1.2 : -1.2) + i, 0, 5.2); g.stroke() } }); label('PORTAL?', 790, 1760, 56, p, { col: '#c9a8ff' }) }
  g.restore();
  label('THE THEORY', 540, 200, 76, inout(t, T.maussan, T.base - 1.0), { col: '#c9a8ff' }); label('popular with ufologists', 540, 290, 42, inout(t, T.maussan + .4, T.base - 1.0));
  const s = ez(t, T.portal + .9, T.portal + 1.05); if (s > 0) { g.save(); g.translate(540, 250); g.rotate(-.06); const sc = lerp(1.7, 1, s); g.scale(sc, sc); g.globalAlpha = s; g.strokeStyle = '#ff5a3a'; g.lineWidth = 11; g.strokeRect(-400, -76, 800, 152); g.restore(); g.save(); g.translate(540, 250); g.rotate(-.06); label('UNPROVEN THEORY', 0, 4, 70, s, { col: '#ff5a3a' }); g.restore() }
};
// =============================================================== 8  SKEPTIC — the grounded answers
function card(t, x, y, k, title, icon) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = Math.min(1, k); g.fillStyle = 'rgba(14,20,44,.95)'; g.beginPath(); g.roundRect(-225, -160, 450, 320, 30); g.fill(); g.strokeStyle = '#8fb4ff'; g.lineWidth = 6; g.stroke(); g.save(); g.beginPath(); g.roundRect(-219, -154, 438, 308, 26); g.clip(); icon(); g.restore(); g.restore(); label(title, x, y + 118 * k, 38, k, { col: '#fff', max: 420 }) }
SCN.skeptic = (t, u) => {
  lite('moon'); nightSky(t, '#05081a', '#102046', '#2a3a6a'); g.fillStyle = '#0a0f22'; g.beginPath(); g.moveTo(-80, H); g.lineTo(-80, 1440); g.quadraticCurveTo(500, 1360, 1160, 1460); g.lineTo(1160, H); g.fill();
  const pop = t0 => { const q = seg(t, t0, t0 + .7); return q <= 0 ? 0 : 1 - Math.exp(-6 * q) * Math.cos(9 * q) };
  card(t, 290, 420, pop(T.sat), 'SATELLITES', () => { const x = -160 + fr((t - T.sat) * .22) * 320; g.save(); g.translate(x, -40); g.rotate(-.25); g.fillStyle = '#c9ced8'; g.fillRect(-26, -20, 52, 40); g.fillStyle = '#4a8ae8'; g.fillRect(-100, -16, 66, 32); g.fillRect(34, -16, 66, 32); g.restore(); orb(x, -40, 4, .8) });
  card(t, 790, 420, pop(T.plane), 'HIGH-ALTITUDE PLANES', () => { const x = -150 + fr((t - T.plane) * .2) * 300; g.fillStyle = '#c9ced8'; g.beginPath(); g.ellipse(x, -40, 66, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 4, -46); g.lineTo(x - 46, -96); g.lineTo(x - 20, -96); g.lineTo(x + 30, -44); g.lineTo(x - 20, 18); g.lineTo(x - 46, 18); g.lineTo(x - 4, -34); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 70, -40); g.lineTo(x - 200, -40); g.stroke(); if (fr(t * 1.8) < .5) orb(x + 62, -40, 6, 1, 0, 0, '255,90,80') });
  card(t, 290, 770, pop(T.lightn), 'VOLCANIC LIGHTNING', () => { for (let i = 0; i < 6; i++) puff(-80 + i * 34, -60 + Math.sin(i) * 24, 62, 'rgba(110,100,130,A)', .9); bolt(-20, -70, 30, 90, 9 + Math.floor(t * 6), fr(t * 1.6) < .55 ? 1 : .15, 5) });
  card(t, 790, 770, pop(T.bug), 'INSECTS NEAR THE LENS', () => { g.strokeStyle = '#46565e'; g.lineWidth = 16; g.beginPath(); g.arc(60, -30, 92, 0, 7); g.stroke(); const x = -110 + Math.sin(t * 3) * 40 + 40, y = -30 + Math.cos(t * 4.3) * 34; g.fillStyle = '#1a140c'; g.beginPath(); g.ellipse(x, y, 30, 17, .3, 0, 7); g.fill(); g.fillStyle = 'rgba(210,235,255,.75)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x - 4 + d * 14, y - 24, 13, 26 + Math.sin(t * 40) * 7, d * .5, 0, 7); g.fill() } add_(() => glow(x, y, 90, 'rgba(220,240,255,A)', .55)) });
  card(t, 650, 1120, pop(T.ember), 'EMBERS ON REVERSED FOOTAGE', () => { g.fillStyle = '#2b2f55'; g.beginPath(); g.moveTo(-150, 160); g.lineTo(-40, 20); g.lineTo(20, 20); g.lineTo(130, 160); g.fill(); for (let i = 0; i < 5; i++) { const k = 1 - fr(t * .55 + i / 5); orb(-10 + (i - 2) * 46 * k, 20 - 130 * k + 70 * k * k, 5, 1, 0, 0, '255,170,60') } g.fillStyle = '#ffd21a'; g.font = '900 54px "Arial Black", Arial'; g.textAlign = 'left'; g.fillText('◀◀', -200, -90) });
  const sk = ez(t, T.sat - 1, T.sat); man(110, 1500, { outfit: 'skep', s: 1.15, eyes: 1, mouth: 1, lean: .16, tilt: .05, la: [.6, 1.7], ra: [.9, 2.0], seed: 3 });
  g.save(); g.translate(225, 1270); g.rotate(-.55); g.fillStyle = '#c9ced8'; g.beginPath(); g.roundRect(-70, -20, 170, 40, 10); g.fill(); g.fillStyle = '#4a5260'; g.fillRect(100, -26, 30, 52); g.restore(); g.strokeStyle = '#4a5260'; g.lineWidth = 9; g.beginPath(); g.moveTo(225, 1275); g.lineTo(185, 1490); g.moveTo(225, 1275); g.lineTo(280, 1490); g.moveTo(225, 1275); g.lineTo(236, 1494); g.stroke();
  label('SKEPTICS SAY…', 540, 170, 72, ez(t, T.sat - 2.4, T.sat - 1.8), { col: '#8fb4ff' });
};
// =============================================================== 9  DEBATE — a new clip surfaces
function bubble(x, y, str, k, col) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = '900 46px "Arial Black", Arial'; const w = g.measureText(str).width + 56; g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -44, w, 88, 40); g.fill(); g.beginPath(); g.moveTo(-20, 38); g.lineTo(-34, 74); g.lineTo(14, 40); g.fill(); g.fillStyle = '#0a0a12'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 3); g.restore() }
SCN.debate = (t, u) => {
  lite('screen'); g.fillStyle = lg(0, 0, 0, H, [[0, '#100c22'], [1, '#1c1430']]); g.fillRect(-80, -80, W + 160, H + 160);
  const up = spring(t, T.upload - .5, 6, 6); g.save(); g.translate(0, (1 - up) * 900); g.fillStyle = '#04050a'; g.beginPath(); g.roundRect(190, 150, 700, 1020, 70); g.fill(); g.strokeStyle = '#5a5a78'; g.lineWidth = 7; g.stroke();
  webcam(t, 220, 270, 640, 760, (w, h, px, py) => { const k = seg(t, T.flash - .2, T.flash + 1.1); if (k > 0 && k < 1) orb(lerp(w * .9, px, k), lerp(h * .08, py, k * k), 12, 1, 220, Math.atan2(py - h * .08, px - w * .9), '210,255,235'); if (k >= 1) add_(() => glow(px, py, 330, 'rgba(230,255,245,A)', 1 - seg(t, T.flash + 1.1, T.flash + 2.4))) }, { peak: .6, cam: 4 });
  label('NEW CLIP', 540, 215, 40, 1, { col: '#ff5a3a' }); label('▶  SHARE', 540, 1100, 40, 1, { col: '#c8d4ff' }); g.restore();
  const pop = i => spring(t, T.debate - .7 + i * .42, 9, 8); bubble(230, 560, 'UFO!', pop(0), '#5cf0a8'); bubble(820, 700, 'IT’S A BUG', pop(1), '#ffd58a'); bubble(250, 960, 'WOW…', pop(2), '#cfd8ff'); bubble(800, 1030, 'FAKE?', pop(3), '#ff8a7a');
  WARM = { x: 540, y: 1000, r: 700, a: .18, c: '150,230,220' };
  man(170, 1500, { outfit: 'daniel', s: 1.3, eyes: 2, mouth: 3, mo: .5, la: [.5, 1.9], ra: [.6, 2.0], tilt: .12, seed: 2 }); man(910, 1500, { outfit: 'skep', s: 1.3, flip: -1, mouth: 4, brow: -1, la: [.5, 1.9], ra: [.6, 2.0], tilt: .12, seed: 7 });
};
// =============================================================== 10  FINAL — the slow pull-back
SCN.final = (t, u) => {
  const k = seg(t, T.opt - .4, T.fade + .6), p = sm(k), z = lerp(2.5, .98, p), dawn = seg(t, T.opt, T.end);
  nightSky(t, '#050718', '#1a1a4a', `rgb(${44 + 150 * dawn | 0},${42 + 60 * dawn | 0},${90})`, 1 - .4 * dawn);
  g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -lerp(850, 900, p));
  plume(t, 540, 850, 720, 140, { lean: .6 }); volcano(t, 540, 850, 1480, 640, { sparks: 1 }); cloudSea(t, 1340, .9);
  const q = seg(t, T.secrets + .6, T.secrets + 2.3); if (q > 0 && q < 1) orb(lerp(150, 540, q), lerp(330, 848, q * q), 7, 1, 170, .9); if (q >= 1) add_(() => glow(540, 850, 200, 'rgba(170,215,255,A)', .8 * (1 - seg(t, T.secrets + 2.3, T.secrets + 3.4))));
  g.restore();
  for (const [a, b, s, c] of [[T.opt, T.atm, 'OPTICAL ILLUSION?', '#c8d4ff'], [T.atm, T.beyond, 'ATMOSPHERIC ENERGY?', '#c9a8ff'], [T.beyond, T.secrets - .2, 'SOMETHING ELSE?', '#5cf0a8']]) label(s, 540, 280, 66, t >= a && t < b ? ez(t, a, a + .3) : 0, { col: c });
  label('EL POPO KEEPS', 540, 250, 76, ez(t, T.secrets, T.secrets + .5)); label('ITS SECRETS', 540, 350, 90, ez(t, T.secrets + .5, T.secrets + 1.0), { col: '#ffb45a' });
};
