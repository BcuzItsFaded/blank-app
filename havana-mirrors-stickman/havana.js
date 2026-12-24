// The House of Mirrors in Havana — cast, props and scenes. Loaded after scene.html's shell and kit.js.
Object.assign(OUT, {
  tourA: { skin: 3, top: 'tee', topc: '#d8634a', trim: '#fff', pants: '#e8dcc4', shoes: '#6a4a30', hat: 'straw', hatc: '#e0c890', hair: 'short', hairc: '#4a2a18' },
  tourB: { skin: 0, top: 'blouse', topc: '#f1e6c8', trim: '#2f7a8a', skirt: '#2f8a8a', hem: '#f1e6c8', shoes: '#5a3a24', hair: 'long', hairc: '#3a2010' },
  guard: { skin: 2, top: 'jacket', topc: '#2f3f5c', trim: '#e8c860', pants: '#232c42', shoes: '#16161c', hat: 'cap', hatc: '#232c42', hair: 'short', hairc: '#14100c', stache: 1, belt: '#141418' },
  neigh: { skin: 1, top: 'blouse', topc: '#d8d0b8', trim: '#8a3a2a', skirt: '#8a3a4a', hem: '#e8dcc4', shawl: '#3a4a6a', shawl2: '#c9a24b', fringe: '#e8dcc4', shoes: '#33211a', hair: 'bun', hairc: '#c8c8cc' },
  dama:  { skin: 3, top: 'blouse', topc: '#f6f4fb', trim: '#c9d2f2', skirt: '#eef0fa', hem: '#ffffff', skirtL: 30, skirtW: 14, shoes: '#dfe2f0', hair: 'long', hairc: '#1a1216', veil: 'rgba(245,247,255,.78)' },
  groom: { skin: 1, top: 'jacket', topc: '#26222e', trim: '#f2efe6', pants: '#1c1a24', shoes: '#0e0c10', hair: 'short', hairc: '#1c120c', stache: 1 },
  caba:  { skin: 0, top: 'jacket', topc: '#17151c', trim: '#57525e', pants: '#121016', shoes: '#0c0a0e', cape: '#0c0a12', hair: 'long', hairc: '#8d8a86', beard: '#a7a39c' },
  nobA:  { skin: 3, top: 'jacket', topc: '#2c4a7a', trim: '#e8c860', pants: '#e4d8bc', shoes: '#1a1210', hair: 'long', hairc: '#d8d4cc' },
  nobB:  { skin: 1, top: 'jacket', topc: '#7a2438', trim: '#e8c860', pants: '#24202c', shoes: '#14100c', hair: 'long', hairc: '#2a1a12', stache: 1 },
  pris:  { skin: 1, top: 'tee', topc: '#b7ae98', trim: '#8a8270', pants: '#8a8270', shoes: '#3a3028', hair: 'tuft', hairc: '#2a1c14', beard: '#3a2a20' },
  girl:  { skin: 1, top: 'blouse', topc: '#f2c23a', trim: '#a8321e', skirt: '#c8452a', hem: '#f2c23a', shoes: '#3a241a', hair: 'braid', hairc: '#171010' },
});
function lite(k) {
  WARM = null; RIMX = -1;
  if (k === 'dusk')  { AMB = 'rgba(30,20,70,.28)'; RIMC = 'rgba(255,190,120,.85)'; RIMX = 1 }
  if (k === 'day')   { AMB = 'rgba(120,60,10,.08)'; RIMC = 'rgba(255,240,200,.9)'; RIMX = 1 }
  if (k === 'night') { AMB = 'rgba(8,14,48,.36)'; RIMC = 'rgba(160,190,255,.85)' }
  if (k === 'candle'){ AMB = 'rgba(28,10,30,.34)'; RIMC = 'rgba(255,180,100,.85)' }
}
function label(str, x, y, size, k = 1, o = {}) {
  if (k <= 0) return; g.save(); g.globalAlpha = k * (o.a ?? 1); g.textAlign = 'center'; g.textBaseline = 'middle'; const fam = o.font || '"Arial Black", Arial, sans-serif', wt = o.wt || 900; let fs = size; do { g.font = `${wt} ${fs}px ${fam}`; if (o.ls) g.letterSpacing = o.ls + 'px'; fs -= 2 } while (g.measureText(str).width > (o.max || 1000) && fs > 20);
  const yy = y + (1 - k) * 34; g.lineJoin = 'round'; g.lineWidth = fs * .2; g.strokeStyle = o.stroke || 'rgba(0,0,0,.8)'; if (o.stroke !== 0) g.strokeText(str, x, yy); g.fillStyle = o.col || '#fff'; g.fillText(str, x, yy); g.letterSpacing = '0px'; g.restore();
}
const inout = (t, a, b, f = .45) => ez(t, a, a + f) * (1 - ez(t, b - f, b));
const add_ = fn => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore() };
const sceneStart = n => S.scenes.find(s => s[0] === n)[1];
const mix_ = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, '0')).join('') };
function sky2(t, a, b, c, h = 1300) { g.fillStyle = lg(0, 0, 0, h, [[0, a], [.6, b], [1, c]]); g.fillRect(-100, -100, W + 200, H + 200) }
function moonD(x, y, r) { add_(() => glow(x, y, r * 4, 'rgba(140,170,255,A)', .28)); g.fillStyle = '#e8eeff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(150,165,205,.45)'; for (const [dx, dy, rr] of [[-.3, -.2, .22], [.25, .2, .17], [0, .4, .1]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr * r, 0, 7); g.fill() } }
function rain(t, a = 1, n = 260) { if (a <= 0) return; g.save(); g.strokeStyle = 'rgba(190,210,255,.42)'; g.lineWidth = 2; const R = rng(33); g.beginPath(); for (let i = 0; i < n * a; i++) { const sp = 1400 + R() * 900, x = R() * (W + 300) - 100, y = (R() * H + t * sp) % (H + 100) - 50; g.moveTo(x - (y * .08) % 100, y); g.lineTo(x - (y * .08) % 100 - 4, y + 34) } g.stroke(); g.restore() }
function puff(x, y, r, col, a) { const q = g.createRadialGradient(x, y, r * .1, x, y, r); q.addColorStop(0, col.replace('A', a)); q.addColorStop(1, col.replace('A', 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) }
function mist(t, y, a, n = 9) { for (let i = 0; i < n; i++) puff((i * 210 + t * (26 + i * 3)) % (W + 600) - 300, y + Math.sin(i * 2.1 + t * .3) * 50, 260 + hh(i) * 120, 'rgba(190,200,230,A)', a) }
// wrought-iron balcony
function railing(x, y, w, h, col = '#141018', lw = 4) { g.strokeStyle = col; g.lineWidth = lw * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.moveTo(x, y + h); g.lineTo(x + w, y + h); g.stroke(); g.lineWidth = lw; const n = Math.max(3, Math.round(w / (h * .42))), st = w / n; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x + i * st, y); g.lineTo(x + i * st, y + h); g.stroke() } for (let i = 0; i < n; i++) { const cx = x + (i + .5) * st; g.beginPath(); g.arc(cx, y + h * .34, st * .26, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, y + h * .7, st * .26, 0, 7); g.stroke() } }
function archPath(x, y, w, h) { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.closePath() }
// peeling pastel townhouse: centre x, ground y, width, height
function house_(x, gy, w, h, col, seed, lit = .7) {
  g.fillStyle = lg(0, gy - h, 0, gy, [[0, col], [1, hs(col, .55)]]); g.fillRect(x - w / 2, gy - h, w, h);
  const R = rng(seed); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(255,235,205,.16)' : 'rgba(30,10,20,.18)'; const px = x - w * .4 + R() * w * .8, py = gy - R() * h * .9, r = w * (.04 + R() * .09); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28, rr = r * (.5 + R() * .8); g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * .7) } g.fill() }
  g.fillStyle = hs(col, .75); g.fillRect(x - w / 2 - w * .03, gy - h - h * .025, w * 1.06, h * .035); g.fillRect(x - w / 2, gy - h * .66, w, h * .018); g.fillRect(x - w / 2, gy - h * .36, w, h * .018);
  for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) { const cx = x + (c ? .23 : -.23) * w, by = gy - h * [.02, .375, .675][f], ww = w * .22, wh = h * (f ? .22 : .28), on = R() < lit;
    g.fillStyle = hs(col, 1.25); archPath(cx, by, ww * 1.24, wh * 1.08); g.fill(); g.fillStyle = on && f ? '#ffcf7a' : '#1a0e18'; archPath(cx, by, ww, wh); g.fill();
    g.fillStyle = hs(col, .5); g.fillRect(cx - ww / 2, by - wh * .66, ww * .26, wh * .66); g.fillRect(cx + ww / 2 - ww * .26, by - wh * .66, ww * .26, wh * .66);
    if (on && f) add_(() => glow(cx, by - wh * .4, ww * 1.4, 'rgba(255,170,70,A)', .26));
    if (f) railing(cx - ww * .8, by - wh * .3, ww * 1.6, wh * .3, '#150c14', Math.max(1.2, w * .008)) }
}
function lampPost(x, gy, s, t) { g.strokeStyle = '#140d14'; g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x, gy); g.lineTo(x, gy - 420 * s); g.stroke(); g.fillStyle = '#140d14'; g.fillRect(x - 24 * s, gy - 486 * s, 48 * s, 14 * s); g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(x - 18 * s, gy - 472 * s); g.lineTo(x + 18 * s, gy - 472 * s); g.lineTo(x + 12 * s, gy - 420 * s); g.lineTo(x - 12 * s, gy - 420 * s); g.fill(); add_(() => { glow(x, gy - 446 * s, 260 * s, 'rgba(255,170,70,A)', .55 * (1 + .05 * Math.sin(t * 13 + x))) }) }
// the colonial palace: two storeys of arches under a balustrade
function palace(x, gy, s, lit = .5, col = '#c9a878') {
  g.save(); g.translate(x, gy); g.scale(s, s); g.fillStyle = lg(0, -700, 0, 0, [[0, col], [1, hs(col, .58)]]); g.fillRect(-470, -640, 940, 640);
  g.fillStyle = hs(col, 1.14); g.fillRect(-496, -668, 992, 36); g.fillRect(-484, -350, 968, 26); for (let i = -11; i <= 11; i++) g.fillRect(i * 42 - 8, -716, 16, 48); g.fillRect(-484, -728, 968, 16);
  g.beginPath(); g.moveTo(-150, -728); g.quadraticCurveTo(0, -850, 150, -728); g.fill(); g.fillStyle = hs(col, .7); g.beginPath(); g.arc(0, -760, 26, 0, 7); g.fill();
  for (let i = -3; i <= 3; i++) { const cx = i * 128;
    g.fillStyle = hs(col, 1.2); archPath(cx, 0, 106, 300); g.fill(); g.fillStyle = i ? '#1c0e16' : '#2a1410'; archPath(cx, 0, 84, 284); g.fill(); if (lit) add_(() => glow(cx, -150, 110, 'rgba(255,165,70,A)', .5 * lit));
    g.fillStyle = hs(col, 1.2); archPath(cx, -352, 90, 240); g.fill(); const on = hh(i + 9) < lit + .2; g.fillStyle = on && lit ? '#f4bd66' : '#1c0e16'; archPath(cx, -352, 68, 222); g.fill(); g.strokeStyle = '#2a1410'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, -352); g.lineTo(cx, -540); g.moveTo(cx - 34, -450); g.lineTo(cx + 34, -450); g.stroke(); railing(cx - 54, -418, 108, 66, '#180d10', 3.4) }
  g.fillStyle = hs(col, 1.05); for (let i = -4; i <= 3; i++) { g.fillRect(i * 128 + 52, -324, 24, 324); g.fillRect(i * 128 + 46, -324, 36, 18); g.fillRect(i * 128 + 46, -18, 36, 18) }
  g.restore();
}
function palm(x, gy, s, t, col = '#0a1418') { g.save(); g.translate(x, gy); g.scale(s, s); g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 26; const sw = Math.sin(t * .9 + x) * 12; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-26, -260, 10 + sw * .5, -520); g.stroke(); g.fillStyle = col;
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8 + Math.sin(t * 1.4 + i) * .06, ex = 10 + sw + Math.cos(a) * 250, ey = -520 + Math.sin(a) * 130 + 90, mx = 10 + sw + Math.cos(a) * 140, my = -520 + Math.sin(a) * 210; g.beginPath(); g.moveTo(10 + sw * .5, -520); g.quadraticCurveTo(mx, my - 34, ex, ey); g.quadraticCurveTo(mx, my + 34, 10 + sw * .5, -508); g.fill() } g.restore() }
function chain(x0, x1, y, t) { g.strokeStyle = '#a8adb8'; g.lineWidth = 7; const n = Math.floor((x1 - x0) / 34); for (let i = 0; i < n; i++) { const x = x0 + i * 34, yy = y + Math.sin(i * .7 + t * 6) * 5; g.beginPath(); g.ellipse(x, yy, 24, i % 2 ? 7 : 13, Math.sin(i + t * 6) * .12, 0, 7); g.stroke() } }
function ghost(x, gy, s, a, o = {}) { if (a <= .01) return; add_(() => glow(x, gy - 150 * s, 190 * s, 'rgba(150,200,255,A)', .3 * a)); man(x, gy, { outfit: 'neigh', s, alpha: a * .55, amb: 'rgba(150,200,255,.82)', rimc: 'rgba(200,230,255,.9)', shadow: 0, eyes: 1, ...o }) }
function water_(t, y, a = 1, moonx = 700) { g.fillStyle = lg(0, y, 0, y + 500, [[0, '#1d3560'], [1, '#050a1c']]); g.fillRect(-100, y, W + 200, H - y + 100); for (let i = 0; i < 70; i++) { const yy = y + 8 + Math.pow(i / 70, 1.6) * 460, x = hh(i) * W + Math.sin(t * 1.2 + i) * 30, near = Math.abs(x - moonx) < 90 + (yy - y) * .4; g.strokeStyle = near ? `rgba(220,232,255,${.75 * a})` : `rgba(140,170,230,${.22 * a})`; g.lineWidth = 2 + i / 30; g.beginPath(); g.moveTo(x - 30 - hh(i + 2) * 50, yy); g.lineTo(x + 30, yy + Math.sin(t * 2 + i) * 3); g.stroke() } }
function capitolio(x, gy, s, col = '#c8c4d8', lit = .6) { g.save(); g.translate(x, gy); g.scale(s, s); const sh = hs(col, .7);
  g.fillStyle = col; g.fillRect(-520, -170, 1040, 170); g.fillStyle = sh; g.fillRect(-520, -186, 1040, 18);
  for (let i = -12; i <= 12; i++) { g.fillStyle = '#20182e'; g.fillRect(i * 40 - 8, -140, 16, 116); if (lit) { g.fillStyle = `rgba(255,190,100,${.35 * lit})`; g.fillRect(i * 40 - 8, -140, 16, 116) } }
  g.fillStyle = col; g.beginPath(); g.moveTo(-170, -186); g.lineTo(0, -262); g.lineTo(170, -186); g.fill(); g.fillRect(-140, -330, 280, 90); g.fillRect(-116, -440, 232, 120);
  g.fillStyle = '#2a2040'; for (let i = -4; i <= 4; i++) g.fillRect(i * 24 - 5, -426, 10, 92); g.fillStyle = sh; g.fillRect(-126, -452, 252, 16);
  g.fillStyle = col; g.beginPath(); g.moveTo(-112, -450); g.bezierCurveTo(-112, -590, -46, -640, 0, -644); g.bezierCurveTo(46, -640, 112, -590, 112, -450); g.fill(); g.strokeStyle = sh; g.lineWidth = 5; for (const k of [-.7, -.35, 0, .35, .7]) { g.beginPath(); g.moveTo(k * 110, -452); g.quadraticCurveTo(k * 100, -600, 0, -642); g.stroke() }
  g.fillStyle = col; g.fillRect(-22, -700, 44, 60); g.fillRect(-4, -760, 8, 62); g.beginPath(); g.arc(0, -764, 9, 0, 7); g.fill(); add_(() => glow(0, -520, 260, 'rgba(255,200,130,A)', .22 * lit)); g.restore() }

// =============================================================== 1  STREET — the glide to the palace
SCN.street = (t, u) => {
  const cam = 4.4 * sm(seg(t, 0, T.day - .2)), vx = 540 + Math.sin(t * .35) * 14, vy = 930, f = d => 2.6 / (d - cam);
  sky2(t, '#1a1440', '#5a3a78', '#e08a6a', 1100);
  const s9 = f(8); palace(vx, vy + 340 * s9, s9 * 1.45, .45, '#b4946c');
  g.fillStyle = lg(0, vy + 100, 0, H, [[0, '#4a3450'], [1, '#120c1c']]); g.beginPath(); const gy9 = vy + 340 * s9; g.moveTo(-100, gy9); g.lineTo(W + 100, gy9); g.lineTo(W + 100, H + 80); g.lineTo(-100, H + 80); g.fill();
  const cols = ['#d98a6a', '#6fa8a0', '#e0b864', '#8a7ac0', '#c8647a', '#7aa0c8'];
  for (let d = 7; d >= 1; d--) { const q = d - cam; if (q < .75) continue; const s = f(d), gy = vy + 420 * s; for (const sd of [-1, 1]) { house_(vx + sd * 620 * s, gy, 430 * s, (900 + hh(d * 2 + sd) * 260) * s, hs(cols[(d * 2 + (sd > 0 ? 1 : 0)) % 6], .84), d * 17 + sd + 3, .5) } if (d % 2 === 0) for (const sd of [-1, 1]) lampPost(vx + sd * 360 * s, gy + 14 * s, s * 1.15, t) }
  // wet cobbles with lamplight smeared down them
  g.strokeStyle = 'rgba(200,170,230,.2)'; g.lineWidth = 2; for (let r = 0; r < 14; r++) { const q = fr((r + cam * 2.4) / 14), y = gy9 + Math.pow(q, 1.9) * (H - gy9), step = 34 + q * 190; g.beginPath(); for (let x = vx % step - step; x < W + step; x += step) { g.moveTo(x + (r % 2) * step * .5, y); g.quadraticCurveTo(x + step * .5, y + 12 * q, x + step + (r % 2) * step * .5, y) } g.stroke() }
  add_(() => { for (let i = 0; i < 26; i++) { const x = vx + (i % 2 ? 1 : -1) * (80 + hh(i) * 420), y = gy9 + 30 + hh(i + 4) * 620, k = .1 + .09 * Math.sin(t * 3 + i); g.strokeStyle = `rgba(255,${170 + 40 * hh(i + 1) | 0},90,${k})`; g.lineWidth = 6 + hh(i + 2) * 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(t * 2 + i) * 6, y + 70 + hh(i + 3) * 120); g.stroke() } });
  rain(t, 1 + 1.2 * inout(t, T.storm, T.storm + 2.5));
  g.fillStyle = lg(0, 0, 0, 560, [[0, 'rgba(8,4,24,.72)'], [.7, 'rgba(8,4,24,.45)'], [1, 'rgba(8,4,24,0)']]); g.fillRect(0, 0, W, 560);
  const a = inout(t, T.title, T.palace + .1); label('THE HOUSE OF MIRRORS', 540, 270, 84, a, { max: 980 }); label('IN HAVANA', 540, 376, 76, inout(t, T.title + .35, T.palace + .1), { col: '#ffd58a', ls: 10 });
  const b = ez(t, T.palace + .6, T.palace + 1.1); label('OLD HAVANA', 540, 250, 90, b, { ls: 8 }); label('PALACIO DEL SEGUNDO CABO', 540, 350, 50, ez(t, T.palace + 2.0, T.palace + 2.5), { col: '#ffd58a' });
};
// =============================================================== 2  COURTYARD — sunlit by day, something else by night
function cloister(t, k) {   // k = 0 day, 1 night
  sky2(t, mix_('#5aa8e8', '#070b24', k), mix_('#9fd0f4', '#141c48', k), mix_('#fbe6c0', '#2c2c60', k), 700); if (k > .5) { stars(t, 300, 60, k); moonD(880, 210, 40) }
  const wall = mix_('#e2bc84', '#34344e', k), dark = mix_('#6a3a2a', '#0b0a1a', k);
  g.fillStyle = wall; g.fillRect(-60, 340, W + 120, 1000); g.fillStyle = hs(wall, 1.15); g.fillRect(-60, 326, W + 120, 30); g.fillRect(-60, 790, W + 120, 34);
  for (let i = -1; i <= 4; i++) { const x = 140 + i * 268; for (const [by, h] of [[790, 390], [1300, 440]]) { g.fillStyle = hs(wall, 1.2); archPath(x, by, 218, h); g.fill(); g.fillStyle = dark; archPath(x, by, 184, h - 18); g.fill() } railing(x - 110, 726, 220, 64, mix_('#3a2a24', '#0a0810', k), 4); g.fillStyle = hs(wall, 1.05); g.fillRect(x + 112, 420, 44, 370); g.fillRect(x + 112, 880, 44, 420); if (k > .3) add_(() => glow(x, 1010, 150, 'rgba(255,160,60,A)', .18 * k * (i % 2 ? 1 : .3))) }
  g.fillStyle = lg(0, 1300, 0, H, [[0, mix_('#d8a878', '#22203c', k)], [1, mix_('#8a5a3c', '#08081a', k)]]); g.fillRect(-60, 1300, W + 120, H); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(540 + i * 70, 1300); g.lineTo(540 + i * 210, H); g.stroke() } for (let r = 0; r < 7; r++) { const y = 1300 + r * r * 12; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
  if (k < 1) { g.save(); g.globalAlpha = 1 - k; add_(() => { g.fillStyle = 'rgba(255,230,160,.14)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(760 + i * 90, -40); g.lineTo(880 + i * 90, -40); g.lineTo(200 + i * 260, 1600); g.lineTo(60 + i * 260, 1600); g.fill() } }); g.restore() }
  palm(70, 1340, 1.0, t, mix_('#2f6a3a', '#070c14', k)); palm(1030, 1320, .86, t, mix_('#2a5c34', '#060a12', k));
}
SCN.court = (t, u) => {
  const k = ez(t, T.night - .3, T.night + .9); cloister(t, k);
  if (k < 1) { lite('day'); const G = gait(t * 4, .35); man(300 + u * 26, 1450, { outfit: 'tourA', s: 1.55, ...G, eyes: 1, mouth: 1, alpha: 1 - k, tilt: -.15, seed: 2 }); man(770, 1470, { outfit: 'tourB', s: 1.6, flip: -1, mouth: 1, la: [.6, 2.0], ra: [.8, 2.2], tilt: -.14, alpha: 1 - k, seed: 4 }); g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#23202a'; g.fillRect(618, 1056, 66, 46); g.fillStyle = '#9fd0f4'; g.beginPath(); g.arc(651, 1079, 13, 0, 7); g.fill(); g.restore(); if (fr(t * .7) < .08) add_(() => glow(651, 1079, 220, 'rgba(255,255,255,A)', .9 * (1 - k))) }
  if (k > 0) { lite('night');
    const sp = ez(t, T.spirits, T.spirits + .9); ghost(408, 1296, 1.15, sp * (.75 + .25 * Math.sin(t * 2)), { seed: 3 }); ghost(676, 1296, 1.1, ez(t, T.spirits + .5, T.spirits + 1.4), { outfit: 'groom', flip: -1, seed: 7 }); ghost(540, 786, .9, ez(t, T.spirits + 1.0, T.spirits + 1.9), { outfit: 'dama', seed: 9 });
    const sh = seg(t, T.shadows, T.shadows + 1.7); if (sh > 0 && sh < 1) man(lerp(1020, 260, sh), 1310, { outfit: 'groom', s: 1.4, flip: -1, ...gait(t * 9, .5), sil: 1, alpha: Math.sin(sh * Math.PI) * .9, shadow: 0 });
    const ch = seg(t, T.chains - .3, T.chains + 3.4); if (ch > 0) { const x = lerp(-700, 420, ch); g.save(); g.globalAlpha = k; chain(x, x + 620, 1488, t); g.restore() }
    const look = Math.sin((t - T.night) * 1.7); WARM = { x: 800, y: 1250, r: 560, a: .3, c: '255,170,80' };
    const h = man(820, 1480, { outfit: 'guard', s: 1.75, flip: -1, alpha: k, eyes: t > T.chains ? 2 : 1, brow: t > T.chains ? 1 : 0, mouth: t > T.chains ? 2 : 4, look: look * .6, ra: [.9, 1.55], seed: 5 });
    const lx = 820 - h[1][0] * 1.75, ly = 1480 + h[1][1] * 1.75; g.save(); g.globalAlpha = k; g.strokeStyle = '#16120e'; g.lineWidth = 5; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, ly + 26); g.stroke(); g.fillStyle = '#ffd27a'; g.fillRect(lx - 22, ly + 28, 44, 58); g.strokeRect(lx - 22, ly + 28, 44, 58); g.restore(); add_(() => glow(lx, ly + 56, 330, 'rgba(255,165,70,A)', .5 * k)) }
  label('BY DAY', 540, 220, 96, inout(t, T.day, T.night - .2), { col: '#fff2cc', ls: 10 }); label('BY NIGHT', 540, 220, 96, inout(t, T.night + .4, T.chains - .1), { col: '#bcd0ff', ls: 10 });
  label('DRAGGING CHAINS', 540, 220, 68, inout(t, T.chains, T.shadows - .05, .3)); label('VANISHING SHADOWS', 540, 220, 68, inout(t, T.shadows, T.spirits - .05, .3)); label('RESTLESS SPIRITS', 540, 220, 68, inout(t, T.spirits, T.plaza - .05, .3), { col: '#bfe4ff' }); label('PLAZA DE ARMAS', 540, 220, 72, ez(t, T.plaza, T.plaza + .4), { col: '#ffd58a' });
};
// =============================================================== 3  SKETCHES — eighteenth-century Havana in ink
function parchment(t) { g.fillStyle = '#d9c193'; g.fillRect(-80, -80, W + 160, H + 160); const R = rng(12); for (let i = 0; i < 90; i++) puff(R() * W, R() * H, 60 + R() * 220, 'rgba(120,80,30,A)', .05 + R() * .06); g.fillStyle = 'rgba(80,50,20,.3)'; for (let i = 0; i < 1400; i++) g.fillRect(R() * W, R() * H, 2, 2); g.strokeStyle = '#5a3a1c'; g.lineWidth = 5; g.strokeRect(46, 130, 988, 1300); g.lineWidth = 2; g.strokeRect(62, 146, 956, 1268) }
const INKC = '#3c240f';
function reveal(k, x, y, w, h, fn) { if (k <= 0) return; g.save(); g.beginPath(); g.rect(x, y, w * k, h); g.clip(); g.strokeStyle = INKC; g.fillStyle = INKC; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; fn(); g.restore() }
function galleon(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-150, -30); g.lineTo(150, -46); g.quadraticCurveTo(120, 30, 70, 36); g.lineTo(-90, 36); g.quadraticCurveTo(-130, 20, -150, -30); g.stroke(); for (let i = 0; i < 8; i++) g.strokeRect(-100 + i * 28, -12, 10, 10); for (const [mx, mh] of [[-70, 190], [10, 240], [86, 170]]) { g.beginPath(); g.moveTo(mx, -38); g.lineTo(mx, -38 - mh); g.stroke(); for (let j = 0; j < 2; j++) { const yy = -38 - mh + 24 + j * mh * .36; g.beginPath(); g.moveTo(mx - 42, yy); g.lineTo(mx + 42, yy); g.quadraticCurveTo(mx + 66, yy + mh * .16, mx + 40, yy + mh * .28); g.lineTo(mx - 40, yy + mh * .28); g.quadraticCurveTo(mx - 20, yy + mh * .16, mx - 42, yy); g.stroke() } } g.beginPath(); g.moveTo(150, -46); g.lineTo(212, -86); g.stroke(); g.restore() }
SCN.sketch = (t, u) => {
  parchment(t); const z = 1 + .05 * seg(u, 0, 8); g.save(); g.translate(540, 780); g.scale(z, z); g.translate(-540, -780);
  reveal(ez(t, T.late, T.late + 1.6), 60, 380, 960, 440, () => {   // the harbour: fort on its rock, a galleon
    g.beginPath(); g.moveTo(90, 700); g.lineTo(130, 590); g.lineTo(200, 570); g.lineTo(200, 500); g.lineTo(390, 500); g.lineTo(390, 560); g.lineTo(440, 590); g.lineTo(470, 700); g.stroke(); for (let x = 204; x < 386; x += 30) g.strokeRect(x, 480, 16, 20); for (let x = 220; x < 380; x += 44) g.strokeRect(x, 530, 12, 24); g.strokeRect(330, 420, 46, 80); g.beginPath(); g.moveTo(322, 420); g.lineTo(353, 388); g.lineTo(384, 420); g.stroke(); for (let i = 0; i < 40; i++) { const x = 100 + hh(i) * 350, y = 600 + hh(i + 3) * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y - 16); g.lineWidth = 2; g.stroke() } g.lineWidth = 4;
    galleon(760, 690, 1.15); for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 90 + r * 20; x < 1000; x += 60) { g.moveTo(x, 730 + r * 24); g.quadraticCurveTo(x + 15, 720 + r * 24, x + 30, 730 + r * 24) } g.stroke() } });
  reveal(ez(t, T.late + 1.4, T.post + .6), 80, 860, 920, 480, () => {   // the palace in elevation
    g.strokeRect(150, 940, 780, 340); g.strokeRect(134, 912, 812, 28); g.strokeRect(150, 1096, 780, 16); for (let i = 0; i < 7; i++) { const x = 207 + i * 111; archPath(x, 1280, 76, 150); g.stroke(); archPath(x, 1090, 56, 124); g.stroke(); g.beginPath(); g.moveTo(x, 966); g.lineTo(x, 1090); g.moveTo(x - 28, 1030); g.lineTo(x + 28, 1030); g.stroke() } for (let x = 160; x < 930; x += 30) g.strokeRect(x, 880, 10, 32); g.strokeRect(150, 868, 780, 12); g.beginPath(); g.moveTo(100, 1282); g.lineTo(980, 1282); g.stroke(); for (let i = 0; i < 40; i++) { const x = 160 + hh(i + 8) * 760; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 1296); g.lineTo(x - 26, 1326); g.stroke() } });
  const pw = ez(t, T.power, T.power + .5); if (pw > 0) { g.save(); g.globalAlpha = pw; const fx = 540, fy = 866; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 120); g.stroke(); const wv = x => Math.sin(t * 4 + x * .04) * 6; g.fillStyle = '#eee2c2'; g.beginPath(); g.moveTo(fx, fy - 120); g.lineTo(fx + 130, fy - 120 + wv(130)); g.lineTo(fx + 130, fy - 44 + wv(130)); g.lineTo(fx, fy - 44); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#9a2a1c'; g.lineWidth = 13; g.beginPath(); g.moveTo(fx + 10, fy - 112); g.lineTo(fx + 120, fy - 52 + wv(120)); g.moveTo(fx + 120, fy - 112 + wv(120)); g.lineTo(fx + 10, fy - 52); g.stroke(); g.restore() }
  g.restore();
  label('LA HABANA', 540, 232, 92, ez(t, T.late, T.late + .5), { col: INKC, stroke: 0, font: 'Georgia, serif', wt: 700, ls: 12 }); label('the late 1700s', 540, 318, 50, ez(t, T.late + .4, T.late + .9), { col: INKC, stroke: 0, font: 'italic Georgia, serif', wt: '' });
  const st = ez(t, T.post, T.post + .15), sk = st * (1 - ez(t, T.power + .9, T.power + 1.2)); if (sk > 0) { g.save(); g.translate(540, 820); g.rotate(-.08); const sc = lerp(1.7, 1, st); g.scale(sc, sc); g.globalAlpha = sk; g.fillStyle = 'rgba(217,193,147,.92)'; g.fillRect(-350, -70, 700, 140); g.strokeStyle = '#9a2a1c'; g.lineWidth = 9; g.strokeRect(-350, -70, 700, 140); g.strokeRect(-334, -54, 668, 108); g.restore(); g.save(); g.translate(540, 820); g.rotate(-.08); label('ROYAL POST OFFICE', 0, 4, 58, sk, { col: '#9a2a1c', stroke: 0 }); g.restore() }
  label('SEAT OF SPANISH POWER', 540, 1384, 46, ez(t, T.power + .2, T.power + .6), { col: INKC, stroke: 0, font: 'Georgia, serif', wt: 700 });
};
// =============================================================== 4  MIRRORS — the corridor that remembers
function chandelier(x, y, s, t) { g.save(); g.translate(x, -60); g.rotate(Math.sin(t * 1.1) * .03); g.translate(0, y + 60); g.scale(s, s); g.strokeStyle = '#8a6a30'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -500); g.lineTo(0, 0); g.stroke(); for (const [w, yy] of [[190, 0], [120, -70]]) { g.strokeStyle = '#c9a24b'; g.lineWidth = 9; g.beginPath(); g.moveTo(-w, yy - 14); g.quadraticCurveTo(0, yy + 74, w, yy - 14); g.stroke(); for (let i = -3; i <= 3; i++) { const cx = i * w / 3, cy = yy - 14 + (1 - (i / 3) ** 2) * 44; g.fillStyle = '#e8e2d0'; g.fillRect(cx - 5, cy - 34, 10, 34); const fl = 1 + .2 * Math.sin(t * 11 + i * 2 + yy); add_(() => { glow(cx, cy - 46, 60, 'rgba(255,170,60,A)', .7); g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(cx, cy - 46, 5, 11 * fl, 0, 0, 7); g.fill() }); g.strokeStyle = 'rgba(220,235,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx, cy + 34); g.stroke(); g.fillStyle = 'rgba(220,235,255,.85)'; g.beginPath(); g.moveTo(cx, cy + 34); g.lineTo(cx + 7, cy + 46); g.lineTo(cx, cy + 58); g.lineTo(cx - 7, cy + 46); g.fill() } } g.restore() }
function crack(x, y, seed) { const R = rng(seed); g.strokeStyle = 'rgba(235,244,255,.34)'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { let a = i / 7 * 6.28 + R(), px = x, py = y; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 4; k++) { a += (R() - .5) * .9; px += Math.cos(a) * (26 + R() * 40); py += Math.sin(a) * (26 + R() * 40); g.lineTo(px, py) } g.stroke() } }
function mirror(t, x, y, w, h, lit, seed, inside) {
  g.fillStyle = '#4a3418'; g.beginPath(); g.roundRect(x - w / 2 - 22, y - 22, w + 44, h + 44, [w / 2 + 22, w / 2 + 22, 18, 18]); g.fill(); g.strokeStyle = '#d8b45c'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#d8b45c'; g.beginPath(); g.arc(x, y - 30, 18, 0, 7); g.fill(); for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * 34, y - 16, 11, 0, 7); g.fill() }
  g.save(); g.beginPath(); g.roundRect(x - w / 2, y, w, h, [w / 2, w / 2, 8, 8]); g.clip(); g.fillStyle = lg(x - w / 2, y, x + w / 2, y + h, [[0, '#4a5a78'], [.5, '#1c2440'], [1, '#2c3656']]); g.fillRect(x - w / 2, y, w, h);
  if (lit > 0) { add_(() => glow(x, y + h * .5, w, 'rgba(120,190,255,A)', .4 * lit)); inside(lit) }
  g.fillStyle = 'rgba(220,235,255,.10)'; g.beginPath(); g.moveTo(x - w / 2, y + h * .5); g.lineTo(x + w * .1, y); g.lineTo(x + w * .3, y); g.lineTo(x - w / 2, y + h * .72); g.fill(); crack(x - w * .2 + hh(seed) * w * .4, y + h * (.2 + hh(seed + 1) * .25), seed); g.restore();
}
const GH = a => ({ alpha: a * .92, amb: 'rgba(120,180,255,.42)', rimc: 'rgba(210,235,255,.9)', shadow: 0 });
SCN.mirrors = (t, u) => {
  lite('candle'); g.fillStyle = lg(0, 0, 0, H, [[0, '#1a0e1e'], [.6, '#3a1e30'], [1, '#10080e']]); g.fillRect(-80, -80, W + 160, H + 160);
  g.fillStyle = 'rgba(255,200,150,.05)'; for (let x = -40; x < W; x += 90) g.fillRect(x, -80, 40, 1400); g.fillStyle = '#2a1420'; g.fillRect(-80, 1180, W + 160, 40);
  // marble floor
  for (let r = 0; r < 8; r++) { const y0 = 1220 + r * r * 9 + r * 26, y1 = 1220 + (r + 1) * (r + 1) * 9 + (r + 1) * 26, k0 = (y0 - 800) / 420, k1 = (y1 - 800) / 420; for (let c = -9; c < 9; c++) { g.fillStyle = (r + c) & 1 ? '#c9c0b4' : '#2c2430'; g.beginPath(); g.moveTo(540 + c * 100 * k0, y0); g.lineTo(540 + (c + 1) * 100 * k0, y0); g.lineTo(540 + (c + 1) * 100 * k1, y1); g.lineTo(540 + c * 100 * k1, y1); g.fill() } } g.fillStyle = 'rgba(12,4,16,.45)'; g.fillRect(-80, 1220, W + 160, 800);
  const late = ez(t, T.famous - .3, T.famous + .5);
  const L = [ez(t, T.intrigue, T.intrigue + .5), ez(t, T.prison, T.prison + .5), ez(t, T.betray, T.betray + .5)];
  mirror(t, 190, 520, 290, 620, L[0], 5, a => { man(140, 1110, { outfit: 'nobA', s: 1.15, lean: .14, mouth: 2, mo: .5 + .4 * Math.sin(t * 9), ra: [.6, 2.2], ...GH(a), seed: 1 }); man(252, 1110, { outfit: 'nobB', s: 1.15, flip: -1, lean: .14, eyes: 2, mouth: 4, look: -.6, ...GH(a), seed: 2 }) });
  mirror(t, 540, 520, 290, 620, L[1], 11, a => { man(540, 1125, { outfit: 'pris', s: 1.35, eyes: 1, mouth: 5, brow: 1, tilt: .2, la: [1.2, 2.5], ra: [1.1, 2.4], ...GH(a), seed: 3 }); g.save(); g.globalAlpha = a; g.fillStyle = '#10121c'; for (let i = -3; i <= 3; i++) g.fillRect(540 + i * 46 - 7, 520, 14, 640); g.fillRect(390, 760, 300, 14); g.fillRect(390, 1040, 300, 14); g.restore() });
  mirror(t, 890, 520, 290, 620, L[2], 23, a => { const k = ez(t, T.betray + .2, T.betray + 1.0); man(940, 1110, { outfit: 'nobA', s: 1.15, mouth: 1, ...GH(a), seed: 4 }); man(820, 1112, { outfit: 'nobB', s: 1.2, mouth: 1, brow: -1, look: .6, ra: [lerp(.2, -.9, k), lerp(.3, -1.6, k)], ...GH(a), seed: 5 }); g.save(); g.globalAlpha = a * k; g.fillStyle = '#f1e4c4'; g.fillRect(756, 968, 48, 34); g.fillStyle = '#b8321e'; g.beginPath(); g.arc(780, 985, 8, 0, 7); g.fill(); g.restore() });
  for (const [x, s, i] of [[190, 'INTRIGUE', 0], [540, 'PRISON', 1], [890, 'BETRAYAL', 2]]) label(s, x, 1212, 46, L[i] * (1 - late), { col: '#cfe4ff', max: 300 });
  chandelier(540, 300, .95, t); add_(() => glow(540, 320, 620, 'rgba(255,150,60,A)', .2));
  // a night watchman crosses with his candle; in the glass something else keeps pace
  WARM = { x: 540, y: 1100, r: 900, a: .2, c: '255,170,90' };
  const wx = lerp(-120, 1180, seg(t, T.famous - .2, T.vedado + .4));
  if (late > 0) { for (const mx of [190, 540, 890]) { const near = clamp(1 - Math.abs(wx - mx + 120) / 260); if (near > 0) { g.save(); g.beginPath(); g.roundRect(mx - 145, 520, 290, 620, [145, 145, 8, 8]); g.clip(); man(wx - 120, 1130, { outfit: 'dama', s: 1.35, ...GH(near * late), mouth: 4, seed: 9 }); g.restore() } } }
  if (t > T.famous - .2) { const h = man(wx, 1500, { outfit: 'guard', s: 1.75, ...gait(t * 5.5, .36), ra: [.9, 1.6], eyes: 1, mouth: 4, look: .3, seed: 6 }); candle(wx + h[1][0] * 1.75, 1500 + h[1][1] * 1.75, t, 1.4) }
  const open_ = ez(u, .7, 2.3); if (open_ < 1) for (const d of [-1, 1]) {   // the heavy colonial doors swing open
    g.save(); g.translate(540 + d * 600, 0); g.scale(1 - open_, 1); g.translate(-d * 600, 0); const x0 = d < 0 ? -600 : 0; g.fillStyle = lg(x0, 0, x0 + 600, 0, [[0, '#2a150c'], [.5, '#5a3218'], [1, '#2a150c']]); g.fillRect(x0, -80, 600, H + 160); g.strokeStyle = '#180a05'; g.lineWidth = 10; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x0 + k * 150, -80); g.lineTo(x0 + k * 150, H + 80); g.stroke() } for (const yy of [220, 660, 1100, 1540]) { g.fillStyle = '#1c1612'; g.fillRect(x0, yy, 600, 46); g.fillStyle = '#8a7648'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x0 + 40 + i * 87, yy + 23, 13, 0, 7); g.fill() } } g.strokeStyle = '#b89a55'; g.lineWidth = 14; g.beginPath(); g.arc(-d * 70, 900, 46, 0, 7); g.stroke(); g.restore() }
  label('FAMOUS HAUNTINGS', 540, 175, 66, ez(t, T.famous + .3, T.famous + .8), { col: '#ffd58a' });
};
// =============================================================== 5  VEDADO — the empty mansion on Calle G
SCN.vedado = (t, u) => {
  lite('night'); sky2(t, '#060a22', '#1c2452', '#3c3a6a'); stars(t, 600, 90); moonD(190, 290, 56); const z = 1.02 + .12 * seg(u, 0, 5); g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
  g.fillStyle = '#3a3654'; g.fillRect(200, 560, 680, 780); g.fillStyle = '#4a4466'; g.fillRect(180, 530, 720, 40); g.fillRect(180, 912, 720, 30); g.beginPath(); g.moveTo(300, 532); g.lineTo(540, 410); g.lineTo(780, 532); g.fill(); g.fillStyle = '#14101e'; g.beginPath(); g.arc(540, 482, 30, 0, 7); g.fill();
  const gl = .5 + .5 * Math.sin(u * 2.3), wx = [280, 420, 660, 800], lit = Math.min(3, Math.floor(u * 1.1));
  for (let i = 0; i < 4; i++) { g.fillStyle = '#0c0914'; archPath(wx[i], 866, 96, 230); g.fill(); if (i === lit) { add_(() => glow(wx[i], 760, 150, 'rgba(180,230,210,A)', .55 * (.6 + .4 * gl))); g.save(); archPath(wx[i], 866, 96, 230); g.clip(); man(wx[i], 896, { outfit: 'dama', s: .82, sil: .75, shadow: 0, seed: 2 }); g.restore() } g.strokeStyle = '#5a5272'; g.lineWidth = 6; g.beginPath(); g.moveTo(wx[i], 640); g.lineTo(wx[i], 866); g.stroke(); g.save(); g.translate(wx[i] + 50, 650); g.rotate(i % 2 ? .22 : 0); g.fillStyle = '#26203a'; g.fillRect(0, 0, 40, 200); g.restore() }
  g.fillStyle = '#0c0914'; archPath(540, 1330, 150, 340); g.fill(); g.fillStyle = '#6a6488'; for (const x of [230, 350, 450, 630, 730, 850]) { g.fillRect(x - 18, 942, 36, 390); g.fillRect(x - 28, 942, 56, 22); g.fillRect(x - 28, 1310, 56, 22) } railing(200, 850, 680, 66, '#14101c', 4);
  g.strokeStyle = 'rgba(30,70,50,.95)'; g.lineWidth = 9; for (let i = 0; i < 7; i++) { let x = 210 + hh(i) * 660, y = 1330; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hh(i * 9 + k) - .5) * 60; y -= 34 + hh(i + k) * 30; g.lineTo(x, y); g.fillStyle = 'rgba(40,86,58,.9)'; g.fillRect(x - 12, y - 7, 24, 13) } g.stroke() }
  palm(80, 1340, 1.15, t); palm(1010, 1340, 1.3, t);
  g.fillStyle = '#0d0a16'; g.fillRect(-80, 1330, W + 160, 700); railing(-40, 1190, W + 80, 190, '#07050c', 9); g.restore(); mist(t, 1380, .14);
  label('AN ABANDONED MANSION', 540, 220, 62, ez(t, T.vedado + .1, T.vedado + .6)); label('CALLE G  ·  VEDADO', 540, 312, 50, ez(t, T.vedado + .7, T.vedado + 1.2), { col: '#ffd58a' });
};
// =============================================================== 6 + 7  COLÓN CEMETERY — marble, and a head that turns
// angel statue; turn 0 = looking away, 1 = looking at you
function angel(x, gy, s, turn, o = {}) {
  g.save(); g.translate(x, gy); g.scale(s, s); const m = o.col || '#d9dcea', sh = hs(m, .72), dk = hs(m, .5);
  g.fillStyle = sh; g.fillRect(-120, -60, 240, 60); g.fillStyle = m; g.fillRect(-96, -200, 192, 140); g.fillStyle = sh; g.fillRect(-108, -224, 216, 28); g.fillStyle = dk; g.fillRect(-6, -178, 12, 96); g.fillRect(-34, -154, 68, 12);
  for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.fillStyle = sh; g.beginPath(); g.moveTo(30, -510); g.bezierCurveTo(90, -640, 190, -710, 240, -690); g.bezierCurveTo(260, -560, 226, -430, 150, -300); g.lineTo(130, -350); g.lineTo(112, -310); g.lineTo(92, -370); g.lineTo(70, -340); g.lineTo(46, -430); g.closePath(); g.fill(); g.strokeStyle = m; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(60 + i * 14, -520 - i * 12); g.quadraticCurveTo(120 + i * 16, -520 - i * 8, 96 + i * 22, -360 + i * 4); g.stroke() } g.restore() }
  g.fillStyle = m; g.beginPath(); g.moveTo(-34, -540); g.quadraticCurveTo(-60, -400, -96, -224); g.lineTo(96, -224); g.quadraticCurveTo(60, -400, 34, -540); g.closePath(); g.fill(); g.strokeStyle = dk; g.lineWidth = 4; for (const k of [-52, -20, 16, 50]) { g.beginPath(); g.moveTo(k * .3, -440); g.quadraticCurveTo(k * .8, -340, k * 1.4, -228); g.stroke() }
  g.strokeStyle = sh; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, -520); g.lineTo(-54, -446); g.lineTo(-6, -458); g.moveTo(34, -520); g.lineTo(54, -446); g.lineTo(6, -458); g.stroke(); g.fillStyle = m; g.beginPath(); g.arc(0, -462, 17, 0, 7); g.fill();
  // head
  const o_ = (1 - turn); g.save(); g.translate(0, -590); g.rotate(-.1 * o_); g.fillStyle = sh; g.beginPath(); g.ellipse(-o_ * 8, 2, 50, 58, 0, 0, 7); g.fill(); g.fillStyle = m; g.beginPath(); g.ellipse(o_ * 8, 4, 38, 46, 0, 0, 7); g.fill(); g.fillStyle = sh; g.beginPath(); g.moveTo(-40, -8); g.quadraticCurveTo(-30, -56, 4, -48); g.quadraticCurveTo(44, -52, 42, -4); g.quadraticCurveTo(20, -30, -4 + o_ * 12, -24); g.quadraticCurveTo(-30, -18, -40, -8); g.fill();
  const fx = o_ * 24; g.strokeStyle = dk; g.lineWidth = 4; for (const d of [-1, 1]) { const ex = fx + d * 14 * (1 - .4 * o_); if (turn > .85) { g.fillStyle = '#2a2c40'; g.beginPath(); g.ellipse(ex, 2, 7, 5, 0, 0, 7); g.fill() } else { g.beginPath(); g.arc(ex, 0, 8, .2, 2.9); g.stroke() } } g.beginPath(); g.moveTo(fx, 6); g.lineTo(fx + 5 * o_, 20); g.moveTo(fx - 9, 30); g.quadraticCurveTo(fx, 33, fx + 9, 30); g.stroke(); g.restore();
  g.restore();
}
function tombs(t, y, s, n, seed) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (R() - .5) * 60, h = (120 + R() * 150) * s, w = (80 + R() * 60) * s, c = R() < .5 ? '#989db6' : '#80859f', k = Math.floor(R() * 3); g.fillStyle = c; if (k === 0) { archPath(x, y, w, h); g.fill(); g.fillRect(x - 6 * s, y - h - 46 * s, 12 * s, 50 * s); g.fillRect(x - 20 * s, y - h - 32 * s, 40 * s, 10 * s) } else if (k === 1) { g.fillRect(x - w * .6, y - h * .5, w * 1.2, h * .5); g.fillStyle = hs(c, 1.1); g.beginPath(); g.moveTo(x - w * .7, y - h * .5); g.lineTo(x, y - h * .85); g.lineTo(x + w * .7, y - h * .5); g.fill(); g.fillStyle = '#2a2c44'; archPath(x, y, w * .35, h * .36); g.fill() } else { g.fillRect(x - 12 * s, y - h * 1.2, 24 * s, h * 1.2); g.fillRect(x - w * .45, y - h * .95, w * .9, 20 * s); g.fillRect(x - w * .5, y - 24 * s, w, 24 * s) } g.fillStyle = 'rgba(10,12,40,.22)'; g.fillRect(x, y - h * .5, w * .6, h * .5) } }
SCN.colon = (t, u) => {
  lite('night'); sky2(t, '#050920', '#162050', '#3a4478'); stars(t, 700, 110); moonD(880, 300, 60);
  const k = ez(t, T.turn + .4, T.turn + 1.7), z = 1 + .2 * ez(t, T.turn - .3, T.turn + 2.4); g.save(); g.translate(540, 880); g.scale(z, z); g.translate(-540, -880);
  palm(120, 1000, .8, t, '#0a1226'); palm(900, 1010, .72, t, '#0a1226'); tombs(t, 1030, .7, 9, 4); g.fillStyle = 'rgba(30,40,90,.45)'; g.fillRect(-80, 700, W + 160, 340); mist(t, 1030, .16);
  g.fillStyle = '#161c36'; g.fillRect(-80, 1028, W + 160, 900); tombs(t, 1240, 1.05, 6, 9);
  add_(() => glow(540, 900, 520, 'rgba(150,180,255,A)', .2 + .15 * k)); angel(540, 1420, 1.18, k, { col: '#a9aec8' });
  tombs(t, 1520, .8, 4, 21); angel(130, 1400, .5, 0, { col: '#7e84a0' }); angel(950, 1410, .52, k * .9, { col: '#7e84a0' }); g.restore(); mist(t + 20, 1500, .12);
  label('COLÓN CEMETERY', 540, 220, 82, ez(t, T.colon - .2, T.colon + .3), { max: 960 }); label('statues that turn their heads', 540, 312, 46, ez(t, T.turn + .2, T.turn + .7), { col: '#bcd0ff' });
};
SCN.angel = (t, u) => {
  lite('candle'); sky2(t, '#04061a', '#10163a', '#242a54'); stars(t, 800, 80); const gate = ez(t, sceneStart('angel') + 3.1, sceneStart('angel') + 3.6);
  if (gate < 1) { const z = 1.04 + .12 * seg(u, 0, 3.6); g.save(); g.translate(540, 800); g.scale(z, z); g.translate(-540, -800); tombs(t, 1280, .9, 6, 31); g.fillStyle = 'rgba(8,10,30,.55)'; g.fillRect(-80, 800, W + 160, 900);
    const fl = .85 + .15 * Math.sin(t * 9) * Math.sin(t * 23); add_(() => glow(540, 1300, 900, 'rgba(255,150,50,A)', .34 * fl)); angel(540, 1560, 1.55, ez(t, T.monster, T.monster + 1.2), { col: '#bfb4bc' });
    for (let i = 0; i < 9; i++) { const x = 130 + i * 102 + (i % 2) * 14, y = 1500 + (i % 3) * 26; if (Math.abs(x - 540) < 90) continue; candle(x, y - 20, t + i, 1.1 + (i % 2) * .4) } add_(() => glow(540, 640, 340, 'rgba(255,180,90,A)', .22 * fl)); g.restore() }
  if (gate > 0) { g.save(); g.globalAlpha = gate; const q = seg(t, sceneStart('angel') + 3.1, T.dama); sky2(t, '#060a22', '#1a2450', '#3c4670'); moonD(800, 330, 52); water_(t, 900, .8, 800); g.fillStyle = '#0e1024'; g.fillRect(-80, 1010, W + 160, 900);
    const x = lerp(900, 610, ez(t, sceneStart('angel') + 3.2, T.dama - .6)); man(x, 1440, { outfit: 'groom', s: 1.6, flip: -1, sil: .97, ...(x > 612 ? gait(t * 4.5, .3) : {}), rimc: 'rgba(170,200,255,.9)', alpha: gate, seed: 8 });
    g.strokeStyle = '#06060e'; g.lineWidth = 16; for (let i = 0; i <= 14; i++) { const xx = 60 + i * 70; if (xx > 430 && xx < 700) continue; g.beginPath(); g.moveTo(xx, 1480); g.lineTo(xx, 820 - (i % 2) * 30); g.stroke(); g.fillStyle = '#06060e'; g.beginPath(); g.moveTo(xx - 16, 822 - (i % 2) * 30); g.lineTo(xx, 776 - (i % 2) * 30); g.lineTo(xx + 16, 822 - (i % 2) * 30); g.fill() }
    for (const yy of [900, 1400]) { g.beginPath(); g.moveTo(40, yy); g.lineTo(430, yy); g.moveTo(700, yy); g.lineTo(1040, yy); g.stroke() } g.fillStyle = '#141428'; g.fillRect(392, 700, 56, 800); g.fillRect(682, 700, 56, 800);
    mist(t * 3, 1180, .2 + .12 * q); mist(t * 2 + 9, 1440, .18 + .1 * q); g.restore() }
  label('CUBAN FOLKLORE', 540, 210, 66, inout(t, T.legend, T.monster - .1), { col: '#ffd58a', ls: 4 }); label('NOT A MONSTER…', 540, 260, 74, inout(t, T.monster, sceneStart('angel') + 3.4, .3));
};
// =============================================================== 8  LA DAMA DE BLANCO
function oldStreet(t, x0 = 0) { sky2(t, '#070a24', '#1a2250', '#3a3466'); stars(t, 500, 60); const cols = ['#4a3a5a', '#2f4a5a', '#5a4a3a', '#3a3a62', '#5a3444']; for (let i = -1; i < 6; i++) { const x = i * 300 + 110 - ((x0 % 300) + 300) % 300, id = i + Math.floor(x0 / 300); house_(x + 150, 1300, 292, 760 + hh(id) * 220, cols[((id % 5) + 5) % 5], id * 13 + 41, .28) }
  g.fillStyle = lg(0, 1300, 0, H, [[0, '#241c38'], [1, '#0a0814']]); g.fillRect(-80, 1300, W + 160, 700); g.strokeStyle = 'rgba(160,170,220,.16)'; g.lineWidth = 3; for (let r = 0; r < 8; r++) { const y = 1310 + r * r * 10, st = 60 + r * 20; g.beginPath(); for (let x = -((x0 * (1 + r * .2)) % st) - st; x < W + st; x += st) { g.moveTo(x, y); g.quadraticCurveTo(x + st / 2, y + 10 + r, x + st, y) } g.stroke() }
  for (let i = 0; i < 3; i++) { const x = ((i * 520 + 180 - x0 * 1.1) % 1560 + 1560) % 1560 - 240; lampPost(x, 1330, 1.15, t) } }
SCN.dama = (t, u) => {
  lite('night'); const walk = seg(t, T.dama, T.wed), x0 = 0; oldStreet(t, u * 36); mist(t, 1330, .16);
  const mem = inout(t, T.wed, T.lost + 3.3, .6), x = lerp(120, 560, sm(seg(t, T.dama - .3, T.search + 1.0))), moving = t < T.search + 1.0, look = t > T.search + .6 ? Math.sin((t - T.search) * 1.9) : .5;
  add_(() => glow(x, 1180, 380, 'rgba(190,210,255,A)', .4));
  const h = man(x, 1490, { outfit: 'dama', s: 2.05, flip: look < -.15 && !moving ? -1 : 1, ...(moving ? { lift: Math.sin(t * 3) * 3 } : {}), la: [.15, .5], ra: [.8, 1.75], look: look * .6, eyes: 1, mouth: 5, brow: 1, tilt: Math.abs(look) * .06, amb: 'rgba(170,190,255,.12)', rimc: 'rgba(220,235,255,.95)', shadow: 0, idle: 1.4, seed: 2 });
  const fl = look < -.15 && !moving ? -1 : 1; candle(x + fl * h[1][0] * 2.05, 1490 + h[1][1] * 2.05, t, 1.5);
  mist(t * 2 + 4, 1500, .2);
  if (mem > 0) { g.save(); g.globalAlpha = mem; g.translate(540, 575); g.scale(.83, .83); g.translate(-540, -690); const cx = 540, cy = 690, r = 345; add_(() => glow(cx, cy, r * 1.4, 'rgba(255,200,150,A)', .3)); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = lg(0, cy - r, 0, cy + r, [[0, '#7a4a3a'], [1, '#2e1420']]); g.fill(); g.save(); g.clip();
    const gone = ez(t, T.lost, T.lost + 1.4); g.strokeStyle = '#e8c89a'; g.lineWidth = 12; archPath(cx, 940, 420, 520); g.stroke(); for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI; g.fillStyle = i % 2 ? '#e8e0d0' : '#c9445a'; g.beginPath(); g.arc(cx + Math.cos(a) * 210, 630 + Math.sin(a) * 210, 16, 0, 7); g.fill() } g.fillStyle = '#3a2028'; g.fillRect(cx - r, 940, r * 2, 120);
    lite('candle'); man(cx - 72, 965, { outfit: 'dama', s: 1.45, mouth: gone > .3 ? 5 : 1, brow: gone > .3 ? 1 : 0, eyes: gone > .6 ? 2 : 1, ra: [.6, 1.4], alpha: mem, shadow: 0, seed: 3 }); if (gone < 1) man(cx + 76, 965, { outfit: 'groom', s: 1.5, flip: -1, mouth: 1, ra: [.6, 1.4], alpha: mem * (1 - gone), shadow: 0, seed: 4 });
    g.fillStyle = `rgba(14,8,30,${.55 * gone})`; g.fillRect(cx - r, cy - r, r * 2, r * 2); for (let i = 0; i < 34; i++) { const q = seg(t, T.lost + hh(i) * .8, T.lost + 2.2 + hh(i + 5)); if (q <= 0) continue; const px = cx - 240 + hh(i + 9) * 480 + Math.sin(t * 2 + i) * 14, py = lerp(cy - 320, 950 + hh(i + 2) * 40, q); g.save(); g.translate(px, py); g.rotate(t * 2 + i); g.fillStyle = '#c4243a'; g.beginPath(); g.ellipse(0, 0, 13, 7, 0, 0, 7); g.fill(); g.restore() } g.restore(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.strokeStyle = '#d8b45c'; g.lineWidth = 12; g.stroke(); g.restore(); lite('night') }
  const a = ez(t, T.dama + .3, T.dama + .9) * (1 - mem); label('LA DAMA DE BLANCO', 540, 230, 76, a, { col: '#eef2ff', max: 980 }); label('the Lady in White', 540, 322, 46, a, { col: '#bcd0ff' });
  label('LOST ON THEIR WEDDING NIGHT', 540, 214, 50, mem, { col: '#ffd58a' });
};
// =============================================================== 9  EL CABALLERO DE PARÍS
SCN.caballero = (t, u) => {
  lite('dusk'); const stop = T.cape + 1.0, walk = seg(t, sceneStart('caballero'), stop); oldStreet(t, Math.min(u, stop - sceneStart('caballero')) * 70); mist(t, 1350, .1);
  WARM = { x: 540, y: 900, r: 900, a: .2, c: '255,170,80' }; const moving = t < stop, x = lerp(250, 410, walk), bow = ez(t, stop + .4, stop + 1.0) * (1 - ez(t, T.death + 1.6, T.death + 2.2));
  man(840, 1480, { outfit: 'girl', s: 1.3, flip: -1, eyes: 1, mouth: 1, tilt: -.2, ra: [lerp(.2, 1.0, bow), lerp(.3, 1.7, bow)], alpha: ez(t, stop - 1.0, stop - .4), seed: 5 });
  const h = man(x, 1500, { outfit: 'caba', s: 2.15, ...(moving ? gait(t * 4.6, .34) : {}), lean: .22 * bow, tilt: .1 * bow, eyes: 1, mouth: 0, look: .3, la: [-.1, .7], ra: moving ? [.3, 1.0] : [lerp(.3, 1.0, bow), lerp(.9, 1.6, bow)], seed: 1 });
  // a bundle of papers under his arm, and a flower offered with a bow
  const px = x + h[0][0] * 2.15, py = 1500 + h[0][1] * 2.15; g.save(); g.translate(px, py); g.rotate(-.2); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#d9cfae' : '#efe6c8'; g.fillRect(-52, -40 + i * 11, 88, 34) } g.restore();
  if (bow > 0) { const fx = x + h[1][0] * 2.15, fy = 1500 + h[1][1] * 2.15; g.save(); g.globalAlpha = bow; g.strokeStyle = '#2f6a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(fx, fy + 10); g.lineTo(fx + 18, fy - 56); g.stroke(); g.fillStyle = '#e8324a'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.beginPath(); g.arc(fx + 18 + Math.cos(a) * 13, fy - 62 + Math.sin(a) * 13, 12, 0, 7); g.fill() } g.fillStyle = '#ffd34a'; g.beginPath(); g.arc(fx + 18, fy - 62, 9, 0, 7); g.fill(); g.restore() }
  const a = ez(t, T.cab, T.cab + .5); label('EL CABALLERO DE PARÍS', 540, 220, 70, a, { col: '#ffd58a', max: 980 }); label('“The Gentleman of Paris”', 540, 308, 44, a); label('a real man of Havana’s streets  ·  d. 1985', 540, 384, 36, ez(t, T.death, T.death + .5), { col: '#bcd0ff', max: 960 });
};
// =============================================================== 10  CAPITOLIO — after midnight
SCN.capitolio = (t, u) => {
  lite('night'); sky2(t, '#040718', '#121c48', '#343466'); stars(t, 700, 130); moonD(180, 420, 48); const z = 1.0 + .1 * seg(u, 0, 9); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  capitolio(540, 1140, 1.0, '#8e8aa8', .8); g.fillStyle = '#6a6684'; for (let i = 0; i < 9; i++) g.fillRect(300 - i * 16, 1140 + i * 14, 480 + i * 32, 8); palm(90, 1290, .9, t); palm(1000, 1290, .95, t); g.fillStyle = lg(0, 1265, 0, H, [[0, '#1c1a36'], [1, '#08071a']]); g.fillRect(-80, 1265, W + 160, 800); for (const x of [190, 890]) lampPost(x, 1340, 1.0, t); mist(t, 1330, .2);
  const q = seg(t, T.capitol - .6, T.capitol + 4.8), x = lerp(1140, -60, q), a = Math.min(1, Math.sin(Math.PI * q) * 1.6); if (q > 0 && q < 1) { for (let i = 3; i >= 1; i--) man(x + i * 62, 1450, { outfit: 'caba', s: 1.6, flip: -1, sil: 1, alpha: a * .12 * (4 - i), shadow: 0, wind: 24, seed: 1 }); add_(() => glow(x, 1200, 240, 'rgba(160,200,255,A)', .3 * a)); man(x, 1450 + Math.sin(t * 2.4) * 8, { outfit: 'caba', s: 1.6, flip: -1, sil: .93, rimc: 'rgba(190,220,255,1)', alpha: a, shadow: 0, wind: 24, seed: 1 }) }
  const w = ez(t, T.still, T.still + .6); man(130, 1520, { outfit: 'neigh', s: 1.5, eyes: 2, mouth: 3, mo: .6, look: .6, alpha: w, ra: [1.2, lerp(1.4, 1.9, ez(t, T.capitol, T.capitol + .5))], seed: 7 }); g.restore(); mist(t * 1.6, 1480, .15);
  const mm = lerp(46, 77, seg(t, sceneStart('capitolio'), T.midnight + 2)), after = mm >= 60; g.save(); g.globalAlpha = ez(u, .3, .9); g.fillStyle = 'rgba(8,8,22,.8)'; g.beginPath(); g.arc(880, 270, 108, 0, 7); g.fill(); g.strokeStyle = '#d8b45c'; g.lineWidth = 8; g.stroke(); g.lineCap = 'round'; const hand = (a_, l, w_) => { g.strokeStyle = '#f4efe2'; g.lineWidth = w_; g.beginPath(); g.moveTo(880, 270); g.lineTo(880 + Math.sin(a_) * l, 270 - Math.cos(a_) * l); g.stroke() }; hand((mm - 60) / 720 * 6.283, 52, 11); hand(mm / 60 * 6.283, 80, 7); g.restore();
  label('THE CAPITOLIO', 420, 232, 66, ez(t, T.still + .4, T.still + 1), { max: 640 }); label(after ? 'after midnight' : 'near midnight', 420, 312, 46, ez(t, T.still + .8, T.still + 1.3), { col: '#bcd0ff' });
};
// =============================================================== 11  FINAL — the balcony, the sea, the shared streets
SCN.final = (t, u) => {
  lite('night'); const p = sm(seg(t, sceneStart('final'), T.fade + 1)), z = lerp(1.9, 1.0, p);
  g.save(); g.translate(540, 920); g.scale(z, z); g.translate(-540, -920);
  sky2(t, '#040820', '#14245a', '#47508c'); stars(t, 700, 150); moonD(760, 360, 70); water_(t, 900, 1, 760);
  // skyline across the bay
  const R = rng(61); for (let x = -40; x < 620; ) { const w = 50 + R() * 90, h = 50 + R() * 140; g.fillStyle = '#1b1c3e'; g.fillRect(x, 912 - h, w, h); for (let yy = 912 - h + 14; yy < 900; yy += 28) for (let xx = x + 10; xx < x + w - 12; xx += 24) if (R() < .28) { g.fillStyle = '#ffca74'; g.fillRect(xx, yy, 8, 11) } x += w + 3 } capitolio(250, 912, .42, '#6c688e', .9);
  // the Malecón: seawall, breaking waves, promenade
  g.fillStyle = '#3c3a5c'; g.beginPath(); g.moveTo(-80, 1100); g.lineTo(1160, 1030); g.lineTo(1160, 1130); g.lineTo(-80, 1220); g.fill();
  for (let i = 0; i < 7; i++) { const k = fr(t * .34 + hh(i)), x = 70 + i * 165, y = 1096 - i * 10; if (k < .6) { const s = Math.sin(k / .6 * Math.PI); for (let j = 0; j < 14; j++) puff(x + (hh(i * 20 + j) - .5) * 130 * (.5 + k), y - hh(i + j * 7) * 190 * s, 18 + hh(j) * 30, 'rgba(225,238,255,A)', .5 * s) } }
  g.fillStyle = '#6a6890'; g.beginPath(); g.moveTo(-80, 1096); g.lineTo(1160, 1026); g.lineTo(1160, 1046); g.lineTo(-80, 1118); g.fill(); g.fillStyle = '#1a1834'; g.beginPath(); g.moveTo(-80, 1218); g.lineTo(1160, 1128); g.lineTo(1160, H + 80); g.lineTo(-80, H + 80); g.fill();
  for (const x of [170, 520, 930]) lampPost(x, 1290 - x * .05, .62, t);
  // the living and the dead on the same street
  const sh = ez(t, T.share - .6, T.share + .6);
  man(300 + u * 16, 1320, { outfit: 'tourA', s: .7, ...gait(t * 4.6, .32), mouth: 1, seed: 2 }); man(360 + u * 16, 1322, { outfit: 'tourB', s: .7, ...gait(t * 4.6 + 1.6, .32), mouth: 1, seed: 3 }); man(880 - u * 14, 1304, { outfit: 'guard', s: .68, flip: -1, ...gait(t * 4.4, .3), seed: 4 });
  ghost(640 - u * 7, 1318, .74, sh, { outfit: 'dama', flip: -1 }); ghost(140 + u * 8, 1330, .74, sh, { outfit: 'caba' });
  mist(t, 1010, .12 + .14 * ez(t, T.sea, T.sea + 1.5));
  g.restore();
  // the colonial balcony we are standing on
  const by = lerp(1760, 1390, ez(t, sceneStart('final') + .8, T.memory)), ba = ez(t, sceneStart('final') + .8, sceneStart('final') + 2.2);
  if (ba > 0) { g.save(); g.globalAlpha = ba; for (const x of [-30, 1010]) { g.fillStyle = '#120c1a'; g.fillRect(x, by - 1150, 100, 1800) } g.fillStyle = '#120c1a'; g.beginPath(); g.moveTo(-60, -60); g.lineTo(1140, -60); g.lineTo(1140, 90); g.quadraticCurveTo(540, -40, -60, 90); g.fill(); g.fillStyle = '#0c0812'; g.fillRect(-60, by + 270, W + 120, 500); railing(-20, by, W + 40, 270, '#0c0812', 11); g.fillStyle = '#1c1426'; g.fillRect(-40, by - 24, W + 80, 30); g.restore() }
  label('HISTORY NEVER STAYS QUIET', 540, 250, 56, inout(t, T.never + .2, T.sea - .2), { col: '#ffd58a' });
  label('HAVANA', 540, 260, 130, ez(t, T.share, T.share + .7), { ls: 16 }); label('where the living and the dead share the streets', 540, 372, 38, ez(t, T.share + .6, T.share + 1.3), { col: '#bcd0ff' });
};
