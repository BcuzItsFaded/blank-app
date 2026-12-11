// ===== Disney's Hexed recap — ORIGINAL character designs (no studio art, no actor likenesses) =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const SUN = '#f6d9a0', WALL = '#e8b98a', INK = '#2a1a2a', SH = '#3a2440', CREAM = '#fbf1de', NIGHT = '#1e1a34';
const CH = {
  dalia: { hair: 'curly', hairC: '#2a1812', top: '#d89a2a', pants: '#3a3046', shoes: '#2a1a14', h: 760, seed: 41, skin: '#c8906a' },
  dad: { hair: 'short', hairC: '#bcb4ac', top: '#7a4a3a', pants: '#3a3a40', shoes: '#1e1a18', h: 800, seed: 42, skin: '#d8a888' },
  mom: { hair: 'bob', hairC: '#3a2418', top: '#5a8a7a', pants: '#3a4a48', shoes: '#2a2018', h: 720, seed: 43, skin: '#c89070' },
};
CH.dalia.detail = (x, y, w, h2, h) => { rect(x + w * 0.46, y, w * 0.08, h2, '#b87a1a'); for (let i = 0; i < 3; i++) circ(x + w * 0.5, y + h2 * (0.2 + i * 0.2), h * 0.008, '#5a3a14'); };
CH.dad.detail = (x, y, w, h2, h) => { line(x + w * 0.3, y, x + w * 0.42, y + h2, h * 0.01, '#5a3428'); line(x + w * 0.7, y, x + w * 0.58, y + h2, h * 0.01, '#5a3428'); rect(x + w * 0.12, y + h2 * 0.55, w * 0.2, h2 * 0.16, '#6a3e30'); };
const beard = (hx, hy, hr) => { ctx.save(); ctx.beginPath(); ctx.arc(hx, hy + hr * 0.05, hr * 1.0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.quadraticCurveTo(hx, hy + hr * 0.5, hx + hr * 0.85, hy + hr * 0.5); ctx.closePath(); ctx.fillStyle = '#c8c0b8'; ctx.globalAlpha = 0.95; ctx.fill(); ctx.restore(); };
let SHOT_LT = 0, HITS = [];

// ---------- keyframed animated face ----------
// FK(base, keys, opt) keys: [[time, {brow, browUp, lid, lookX, lookY, eyeH, lower, mouth, tear, blush, sweat}], ...]
const NUMF = ['brow', 'browUp', 'lid', 'lidTilt', 'lookX', 'lookY', 'eyeH', 'eyeW', 'lower'];
function FK(base, keys = [], opt = {}) {
  return (hx, hy, hr, v, f) => {
    let cur = { ...base }, prev = { ...base };
    for (const [t, k] of keys) { if (T < t) break; const q = eIO(clamp((T - t) / (k.dur || 0.35))); prev = { ...cur }; const nx = { ...cur, ...k };
      for (const n of NUMF) nx[n] = (prev[n] || 0) + ((k[n] ?? prev[n] ?? 0) - (prev[n] || 0)) * q; if (q < 0.5) nx.mouth = prev.mouth; cur = nx; }
    // micro-saccades + idle drift
    const sc = Math.floor(T * 1.4 + hash(Math.floor(hx)) * 5); cur.lookX = (cur.lookX || 0) + (hash(sc) - 0.5) * 0.9; cur.lookY = (cur.lookY || 0) + (hash(sc + 7) - 0.5) * 0.5;
    // blinks (double blink sometimes)
    const bp = (T * 0.33 + hash(Math.floor(hy)) * 3) % 1; if (bp < 0.03 || (hash(Math.floor(T * 0.33)) > 0.6 && bp > 0.06 && bp < 0.085)) cur.closed = true;
    // talking
    if (opt.talk) for (const [a, b] of opt.talk) if (T > a && T < b) { const s = Math.sin(T * 26) + Math.sin(T * 17); cur.mouth = s > 0.8 ? 'gasp' : s > -0.3 ? 'soft' : 'flat'; }
    face(cur)(hx, hy, hr, v, f); if (opt.extra) opt.extra(hx, hy, hr, v, f);
  };
}
const DF = { hairC: '#2a1812', iris: '#5a3418', skin: '#c8906a' }, PF = { hairC: '#9a928a', iris: '#4a5a6a', skin: '#d8a888' }, MF = { hairC: '#3a2418', iris: '#5a3418', skin: '#c89070' };

const P1 = (o, x, y, extra = {}) => { const e = { ...extra }, sd = (o.seed || 1) * 1.7, h = e.h || o.h || 700, k = eOut(clamp(SHOT_LT / 0.55)), dy = (1 - k) * 60;
  const sway = (a, p) => a ? { ...a, x: a.x + Math.cos(T * 1.6 + p) * 6, y: a.y + Math.sin(T * 2 + p) * 8 + dy } : a; e.armA = sway(e.armA, sd); e.armB = sway(e.armB, sd + 2);
  ctx.globalAlpha = 0.22 * k; ell(x, y + 4, h * 0.2, h * 0.03, 0, '#2a1410'); ctx.globalAlpha = 1;
  if (e.view === 'side' || e.view === 'back') delete e.faceExtra; person({ ...o, x, y: y + dy, ...e }); };

// ---------- independent shadow: person rendered offscreen, flattened to one colour, skewed, composited ----------
const OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; const octx = OFF.getContext('2d');
function shadowOf(o, x, y, extra = {}, opt = {}) { const main = ctx; ctx = octx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  const sk = opt.skew || 0, sc = opt.s || 1; ctx.setTransform(sc, 0, sk * sc, sc, x - sc * x - sk * sc * y, y - sc * y);
  person({ ...o, x, y, ...extra, faceExtra: null, detail: null }); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-in'; rect(0, 0, W, H, opt.c || SH); ctx.globalCompositeOperation = 'source-over'; ctx = main;
  ctx.save(); ctx.globalAlpha = opt.a ?? 0.5; ctx.filter = 'blur(2px)'; ctx.drawImage(OFF, 0, 0); ctx.filter = 'none'; ctx.restore(); }
function step(t0) { ev('step', t0); }

// ---------- props & sets ----------
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function sunWall(fy = 1500, c = WALL) { bg(shade(c, 0.06), shade(c, -0.05)); for (let i = 0; i < 12; i++) rect(0, i * 130 + 40, W, 4, shade(c, -0.04)); ctx.globalAlpha = 0.35; const g = ctx.createRadialGradient(300, 500, 50, 300, 500, 1100); g.addColorStop(0, '#fff3c8'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1; rect(-200, fy, W + 400, H - fy + 300, '#8a6a5a'); rect(-200, fy, W + 400, 16, '#6a4a3e'); for (let i = 0; i < 9; i++) rect(i * 140 - 20, fy + 60, 4, 400, '#7a5c4e'); }
function motes(n = 18, c = '#fff6d8') { for (let i = 0; i < n; i++) { const q = (T * 0.05 + hash(i + 3)) % 1; ctx.globalAlpha = 0.5 * Math.sin(Math.PI * q); circ(hash(i) * W + Math.sin(T * 0.7 + i) * 30, 1500 - q * 1300, 3 + hash(i + 9) * 3, c); } ctx.globalAlpha = 1; }
function street(fy = 1500) { bg('#f6c88a', '#f2e0b8'); circ(820, 330, 120, '#fff4d0'); for (let i = 0; i < 5; i++) { const x = i * 250 - 60, hh = 600 + hash(i) * 300; rect(x, fy - hh, 230, hh, shade('#d8946a', (hash(i + 4) - 0.5) * 0.2)); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) rect(x + 40 + c * 90, fy - hh + 60 + r * 140, 60, 80, '#f8e6b8'); }
  rect(-200, fy, W + 400, H, '#6a6470'); for (let i = 0; i < 8; i++) rect(i * 160 - 40 + 0, fy + 220, 90, 26, CREAM); rect(-200, fy, W + 400, 30, '#a89a90'); }
function bakery(x, y, s) { push(x, y, 0, s); rect(-260, -560, 520, 560, '#c86a4a'); for (let i = 0; i < 7; i++) poly([-280 + i * 80, -560, -200 + i * 80, -560, -200 + i * 80, -470, -280 + i * 80, -470], i % 2 ? CREAM : '#d84a3a'); rrect(-200, -420, 220, 220, 10, '#f8e6b8'); for (let i = 0; i < 3; i++) ell(-150 + i * 60, -260, 26, 16, 0, '#c88a3a'); rect(60, -400, 140, 400, '#6a3a2a'); circ(170, -200, 10, GOLDC); ctx.fillStyle = CREAM; ctx.font = '800 58px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('BAKERY', 0, -590); pop(); }
const GOLDC = '#f2c24a';
function phone(x, y, s, r = 0, o = {}) { push(x, y, r, s); rrect(-60, -110, 120, 220, 18, '#2a2a34'); if (!o.down) { rrect(-50, -95, 100, 180, 10, o.on ? '#e8f4ff' : '#1a1a24'); if (o.on) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 5); circ(0, 0, 180, '#cfe8ff'); ctx.globalAlpha = 1; rrect(-40, -60, 80, 40, 8, '#5aa0e8'); rrect(-40, -10, 60, 26, 8, '#c8d8e8'); } } else { rrect(-30, -80, 30, 30, 8, '#4a4a54'); } pop(); }
function book(x, y, s, r = 0, open = 0) { push(x, y, r, s); rrect(-110, -150, 220, 300, 14, '#8a3a2e'); rrect(-96, -136, 192, 272, 10, '#a84a3a'); rect(-110, -150, 26, 300, '#6a2a22'); ctx.strokeStyle = GOLDC; ctx.lineWidth = 6; ctx.strokeRect(-70, -90, 150, 70); ctx.fillStyle = GOLDC; ctx.font = '800 26px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('RECIPES', 5, -46); circ(5, 40, 30, GOLDC); circ(5, 40, 18, '#a84a3a'); pop(); }
function windowF(x, y, w, h, night = 0, curtain = 0) { rect(x - 20, y - 20, w + 40, h + 40, '#f4e8d4'); bg2(x, y, w, h, night); line(x + w / 2, y, x + w / 2, y + h, 14, '#f4e8d4'); line(x, y + h / 2, x + w, y + h / 2, 14, '#f4e8d4'); const cw = (w / 2 + 40) * (1 - curtain * 0.8); for (const s of [0, 1]) { const cx = s ? x + w + 30 - cw : x - 30; rect(cx, y - 40, cw, h + 80, '#b84a5a'); for (let i = 1; i < 4; i++) rect(cx + cw * i / 4, y - 40, 6, h + 80, '#9a3a4a'); } rect(x - 50, y - 60, w + 100, 24, '#6a4a3a'); }
function bg2(x, y, w, h, night) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, night ? '#1a1838' : '#bfe4f8'); g.addColorStop(1, night ? '#3a2a5a' : '#fff2c8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); if (night) { circ(x + w * 0.7, y + h * 0.25, 36, '#f8f0d0'); } else circ(x + w * 0.3, y + h * 0.3, 50, '#fff8d8'); }
function table(x, y, s) { push(x, y, 0, s); rrect(-240, -30, 480, 40, 10, '#8a5a3a'); rect(-210, 10, 24, 300, '#6a4428'); rect(186, 10, 24, 300, '#6a4428'); pop(); }
function lamp(x, y, s, on = 1) { push(x, y, 0, s); if (on) { ctx.globalAlpha = 0.35; const g = ctx.createRadialGradient(0, -260, 10, 0, -260, 600); g.addColorStop(0, '#ffe4a0'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -900, 1400, 1300); ctx.globalAlpha = 1; } rect(-8, -260, 16, 260, '#3a3030'); poly([-90, -250, 90, -250, 60, -370, -60, -370], on ? '#f8d890' : '#a89870'); ell(0, 0, 70, 16, 0, '#3a3030'); pop(); }
function chair(x, y, s, f = 1) { push(x, y, 0, s * f, s); rect(-80, -200, 160, 24, '#9a6a3a'); rect(60, -460, 24, 280, '#8a5a32'); rect(-80, -460, 164, 24, '#8a5a32'); rect(-80, -180, 18, 180, '#7a4a28'); rect(62, -180, 18, 180, '#7a4a28'); pop(); }
function door(x, y, w, h, open = 0) { rect(x - 24, y - h - 24, w + 48, h + 24, '#f4e8d4'); rect(x, y - h, w, h, '#2a2030'); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#fff3c0'); g.addColorStop(1, '#f6d090'); ctx.globalAlpha = open; ctx.fillStyle = g; ctx.fillRect(x, y - h, w, h); ctx.globalAlpha = 1; const dw = w * (1 - open * 0.85); rect(x, y - h, dw, h, '#7a4a3a'); rrect(x + 20, y - h + 40, dw - 40, h * 0.35, 8, '#8a5a48'); rrect(x + 20, y - h * 0.5, dw - 40, h * 0.35, 8, '#8a5a48'); circ(x + dw - 30, y - h * 0.48, 12, GOLDC); }
function cal(x, y, s, n) { push(x, y, 0, s); rrect(-150, -170, 300, 340, 20, CREAM); rect(-150, -170, 300, 90, '#d84a3a'); for (const dx of [-80, 80]) rrect(dx - 10, -200, 20, 60, 8, '#5a4a4a'); ctx.fillStyle = INK; ctx.font = '800 150px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(String(n), 0, 110); ctx.fillStyle = CREAM; ctx.font = '800 40px Montserrat'; ctx.fillText('DAY', 0, -110); pop(); }
function crack(x1, y1, x2, y2, k, t0) { if (T < t0) return; if (!HITS.includes(t0)) HITS.push(t0); ev('hit', t0); const n = 8; let pts = []; for (let i = 0; i <= n * k; i++) { const q = i / n; pts.push(x1 + (x2 - x1) * q + (i % 2 ? 30 : -30) * (i && i < n ? 1 : 0), y1 + (y2 - y1) * q); } if (pts.length > 1) { tube(pts.flatMap(p => p), 16, '#fff2c8'); tube(pts.flatMap(p => p), 6, '#f2a83a'); } }
function frameP(x, y, s, who, fo) { push(x, y, 0, s); rect(-170, -220, 340, 440, '#6a4a30'); rect(-145, -195, 290, 390, '#e8dcc0'); ctx.save(); ctx.beginPath(); ctx.rect(-145, -195, 290, 390); ctx.clip(); person({ ...who, x: 0, y: 470, h: 600, noArms: true, faceExtra: fo }); ctx.restore(); pop(); }
function glowAura(x, y, r, c = '#fff0c0', a = 0.4) { ctx.globalAlpha = a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
function cap(text, t0, y = 260, size = 64, c = CREAM) { sign(90, y - 80, 900, 160, text, t0, { size, color: c, board: 'rgba(42,26,42,0.82)' }); }
function cam(lt, d, z = 0.06) { const k = clamp(lt / Math.max(d, 0.5)); let sx = 0, sy = 0; for (const h of HITS) { const a = T - h; if (a > 0 && a < 0.3) { const m = (1 - a / 0.3) * 14; sx += Math.sin(T * 90) * m; sy += Math.cos(T * 77) * m; } }
  camera(lt, d, { z0: 1.02, z1: 1.04 + z * eIO(k), x0: 540 + Math.sin(T * 0.35) * 10 + sx, x1: 552 + Math.sin(T * 0.35) * 10 + sx, y0: 960 + sy, y1: 950 + sy }); }

// ===== Hexed cast (original designs) =====
CH.billie = { hair: 'bob', hairC: '#2a1a3a', top: '#3a8a8a', pants: '#2a2a3a', shoes: '#1a1a24', h: 700, seed: 61, skin: '#e8c0a0' };
CH.alice = { hair: 'bob', hairC: '#5a3424', top: '#8a3a4a', pants: '#3a2e38', shoes: '#2a1a1a', h: 780, seed: 62, skin: '#c89878' };
CH.ruler = { hair: 'slick', hairC: '#c8c0d8', top: '#d8b04a', pants: '#6a3a8a', shoes: '#2a1a2a', h: 900, seed: 63, skin: '#e8d0c0' };
CH.kid = { hair: 'short', hairC: '#4a3a2a', top: '#7a7a8a', pants: '#3a3a44', h: 640, seed: 64, skin: '#d8b090' };
CH.billie.detail = (x, y, w, h2, h) => { rrect(x + w * 0.3, y + h2 * 0.5, w * 0.4, h2 * 0.18, 8, '#2a6a6a'); line(x + w * 0.4, y, x + w * 0.42, y + h2 * 0.35, h * 0.008, '#e8e8e8'); line(x + w * 0.6, y, x + w * 0.58, y + h2 * 0.35, h * 0.008, '#e8e8e8'); };
CH.ruler.detail = (x, y, w, h2, h) => { rect(x + w * 0.44, y, w * 0.12, h2, '#8a4ab8'); circ(x + w / 2, y + h2 * 0.18, h * 0.02, '#e84a8a'); };
const BF = { hairC: '#2a1a3a', iris: '#3aa878', skin: '#e8c0a0' }, AF = { hairC: '#5a3424', iris: '#3aa878', skin: '#c89878' }, RF = { hairC: '#c8c0d8', iris: '#8a4ab8', skin: '#e8d0c0' };
const crown = (hx, hy, hr) => poly([hx - hr * 0.6, hy - hr * 0.8, hx - hr * 0.6, hy - hr * 1.3, hx - hr * 0.3, hy - hr * 1.0, hx, hy - hr * 1.45, hx + hr * 0.3, hy - hr * 1.0, hx + hr * 0.6, hy - hr * 1.3, hx + hr * 0.6, hy - hr * 0.8], GOLDC);
const PURP = '#2a1640', VIO = '#8a4ae8', MINT = '#5af2c8', RED = '#e83a4a';
function cat(x, y, s, f = 1, ph = 0) { push(x, y, 0, s * f, s); const b = Math.sin(T * 8 + ph) * 6; ell(0, -60, 80, 46, 0, '#141018'); circ(70, -110 + b * 0.3, 40, '#141018'); poly([42, -140, 52, -185, 72, -146], '#141018'); poly([80, -146, 102, -182, 106, -134], '#141018');
  ell(58, -112, 8, 11, 0, MINT); ell(86, -112, 8, 11, 0, MINT); circ(58, -112, 3, '#000'); circ(86, -112, 3, '#000'); tube([-76, -70, -120, -110 + b, -110, -170 + b], 14, '#141018'); for (const lx of [-50, -20, 30, 55]) rect(lx, -30, 14, 30 + (lx % 2 ? b * 0.4 : -b * 0.4), '#141018'); pop(); }
function bracelet(x, y, s, r = 0) { push(x, y, r, s); ctx.strokeStyle = '#c8c8d8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(0, 0, 90, 40, 0, 0, 7); ctx.stroke(); glowAura(0, 40, 120, MINT, 0.5 + 0.2 * Math.sin(T * 6)); poly([0, 10, 26, 40, 0, 74, -26, 40], MINT); poly([0, 10, 10, 40, 0, 74], '#aaf8e0'); pop(); }
function hexe(k = 1) { bg('#1a0e30', '#5a2a6a'); starsH(); circ(800, 330, 130, '#f8e8ff'); circ(760, 300, 130, '#1a0e30');
  for (let i = 0; i < 4; i++) { const x = 140 + i * 270, y = 1100 + Math.sin(T * 0.8 + i) * 20 + hash(i) * 200; push(x, y); poly([-130, 0, 130, 0, 40, 160, -40, 160], '#3a2a4a'); rect(-130, -20, 260, 24, '#4a7a4a'); rect(-30, -280 - hash(i + 3) * 120, 60, 260 + hash(i + 3) * 120, '#4a3a6a'); poly([-55, -280 - hash(i + 3) * 120, 55, -280 - hash(i + 3) * 120, 0, -420 - hash(i + 3) * 120], VIO); circ(0, -200, 12, Math.sin(T * 3 + i) > 0 ? GOLDC : '#6a5a3a'); pop(); }
  for (let i = 0; i < 20; i++) { const q = (T * 0.08 + hash(i + 50)) % 1; ctx.globalAlpha = Math.sin(Math.PI * q) * 0.8; circ(hash(i) * W, 1700 - q * 1500, 4 + hash(i + 2) * 4, i % 2 ? MINT : '#f2a8ff'); } ctx.globalAlpha = 1; }
function starsH() { for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.4 + 0.5 * Math.sin(T * 2 + i); circ(hash(i) * W, hash(i + 9) * H * 0.6, 2 + hash(i + 4) * 2, '#fff'); } ctx.globalAlpha = 1; }
function school(fy = 1560) { bg('#d8e4e8', '#c8d4d8'); for (let i = 0; i < 7; i++) { rrect(i * 160 - 20, 560, 140, fy - 560, 6, i % 2 ? '#4a8ac8' : '#3a7ab8'); for (let k = 0; k < 4; k++) rect(i * 160 + 20, 600 + k * 16, 60, 6, '#2a5a88'); circ(i * 160 + 100, 1000, 8, '#c8d8e8'); } rect(-200, fy, W + 400, H, '#a8a090'); rect(-200, fy, W + 400, 14, '#8a8270'); }
function bathroom(fy = 1600) { bg('#cfe8e4', '#b8d8d4'); for (let y = 0; y < fy; y += 90) for (let x = (y / 90 % 2) * 45 - 45; x < W; x += 90) { ctx.strokeStyle = '#a8c8c4'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 90, 90); } rect(-200, fy, W + 400, H, '#8aaaa8'); rrect(560, 700, 360, 460, 20, '#e8f4f8'); rrect(580, 720, 320, 420, 14, '#bcd8e8'); rect(560, 1200, 380, 60, '#f0f0f0'); }
function stamp(x, y, txt, t0, c = RED, w = 760, fs = 80) { if (T < t0) return; if (!HITS.includes(t0)) HITS.push(t0); const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.12, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -90, w, 180); ctx.fillStyle = c; ctx.font = `800 ${fs}px Montserrat`; ctx.textAlign = 'center'; ctx.fillText(txt, 0, fs * 0.36); ctx.globalAlpha = 1; pop(); }
function flash(t0, c = '#fff') { if (!HITS.includes(t0)) HITS.push(t0); if (T > t0 && T < t0 + 0.2) { ctx.globalAlpha = 0.7 * (1 - (T - t0) / 0.2); rect(-300, -300, W + 600, H + 600, c); ctx.globalAlpha = 1; } if (T > t0) ev('hit', t0); }
function starRow(x, y, n, of, t0, sz = 70) { for (let i = 0; i < of; i++) { const on = i < n && T > t0 + i * 0.25, k = on ? spring(T - t0 - i * 0.25) : 1; if (on) ev('pop', t0 + i * 0.25); push(x + i * sz * 2.3, y, 0, Math.max(0.01, k)); const p = []; for (let j = 0; j < 10; j++) { const r = j % 2 ? sz * 0.45 : sz, a = -Math.PI / 2 + j * Math.PI / 5; p.push(Math.cos(a) * r, Math.sin(a) * r); } poly(p, on ? GOLDC : 'rgba(255,255,255,0.25)'); pop(); } }
function swirl(x, y, r, k) { for (let j = 0; j < 7; j++) { ctx.globalAlpha = (0.6 - j * 0.07) * k; ctx.strokeStyle = j % 2 ? MINT : VIO; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(x, y, r * (0.3 + j * 0.12), T * (j % 2 ? 2 : -2), T * (j % 2 ? 2 : -2) + 4.5); ctx.stroke(); } ctx.globalAlpha = 1; }
function xCard(x, y, txt, t0, t1) { if (T < t0) return; const k = spring(T - t0); ev('pop', t0); push(x, y, -0.05, k); rrect(-140, -180, 280, 360, 20, CREAM); ctx.fillStyle = INK; ctx.font = '800 48px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 16); pop(); redX(x, y, 240, t1); }
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0; const B = CH.billie, A = CH.alice, R = CH.ruler;
  shot(0, (lt, d) => { cam(lt, d, 0.1); hexe(); swirl(540, 760, 420, 0.6); push(540, 760, 0, 0.9 + 0.05 * Math.sin(T * 3)); ctx.fillStyle = MINT; ctx.shadowColor = MINT; ctx.shadowBlur = 40; ctx.font = '900 230px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('HEXED', 0, 80); ctx.shadowBlur = 0; pop();
    P1(B, 540, 1720, { faceExtra: FK(BF, [[0, { mouth: 'gasp', browUp: 0.06, lookY: -3 }], [1.6, { mouth: 'grin', lookX: 3 }]]) }); cat(260, 1720, 0.9, 1, 0); cat(820, 1720, 0.9, -1, 2); sign(140, 200, 800, 140, "DISNEY'S", 0.2, { size: 72, color: CREAM, board: PURP }); });
  shot(S(1), (lt, d) => { cam(lt, d, 0.06); bg('#2a1a40', '#4a2a5a'); starsH(); sign(90, 230, 900, 180, '100% ORIGINAL', S(1) + 0.1, { size: 96, color: MINT, board: PURP }); xCard(220, 1000, 'BOOK', at(1, 'book'), at(1, 'book') + 0.4); xCard(540, 1000, 'REMAKE', at(1, 'remake'), at(1, 'remake') + 0.4); xCard(860, 1000, 'SEQUEL', at(1, 'sequel'), at(1, 'sequel') + 0.4);
    P1(B, 540, 1850, { h: 520, faceExtra: FK(BF, [[S(1), { mouth: 'grin', lookY: -3 }]]) }); });
  shot(S(2), (lt, d) => { cam(lt, d, 0.07); hexe(); glowAura(540, 1300, 600, MINT, 0.3); const h1 = at(2, 'Hailee'), h2 = at(2, 'Rashida');
    P1(B, 340, 1640, { faceExtra: FK(BF, [[S(2), { mouth: 'soft', lookX: 3 }], [h1, { mouth: 'grin', lookX: 0, browUp: 0.05 }]]) }); P1(A, 740, 1640, { armA: { x: 560, y: 1200, hand: 'open' }, faceExtra: FK(AF, [[S(2), { mouth: 'soft', lookX: -3, lid: 0.2 }]]) });
    sign(90, 200, 900, 160, 'COMING OF AGE + MAGIC', S(2) + 0.1, { size: 62, color: CREAM, board: PURP }); sign(50, 1640, 480, 230, 'BILLIE\nHailee Steinfeld', h1, { size: 40, color: INK, board: CREAM }); sign(550, 1640, 480, 230, 'ALICE (MOM)\nRashida Jones', h2, { size: 40, color: INK, board: CREAM }); });
  shot(S(3), (lt, d) => { cam(lt, d, 0.08); school(); for (let i = 0; i < 4; i++) { const x = [150, 330, 760, 930][i]; P1(CH.kid, x, 1620, { h: 600, seed: 70 + i, faceExtra: FK({ hairC: '#4a3a2a', skin: '#d8b090' }, [[S(3), { lookX: x < 540 ? 4 : -4, mouth: 'smirk' }]]) }); }
    P1(B, 540, 1720, { h: 640, armA: { x: 500, y: 1300, hand: 'fist' }, armB: { x: 580, y: 1300, hand: 'fist' }, faceExtra: FK(BF, [[S(3), { brow: 0.6, lookY: 4, lid: 0.3, mouth: 'worry', sweat: 1, blush: 1 }], [S(3) + 2, { lookX: -4, lookY: 2 }]]) }); sign(140, 220, 800, 150, 'ALWAYS A BIT DIFFERENT', at(3, 'always'), { size: 54, color: CREAM, board: PURP }); });
  shot(S(4), (lt, d) => { cam(lt, d, 0.08); bg('#f2c88a', '#e8a8a8'); rect(-200, 1560, W + 400, H, '#8a7a7a'); const x = 620 + Math.sin(lt * 0.5) * 20;
    P1(B, x, 1660, { view: 'side', walk: T * 6 }); for (let i = 0; i < 4; i++) cat(x - 230 - i * 170, 1660 + (i % 2) * 40, 0.7, 1, i * 1.3); sign(140, 240, 800, 150, 'BLACK CATS. EVERYWHERE.', S(4) + 0.2, { size: 54, color: CREAM, board: INK }); });
  shot(S(5), (lt, d) => { cam(lt, d, 0.06); sunWall(1560, '#d8a8a8'); P1(A, 400, 1720, { armB: { x: 600, y: 1240, hand: 'open' }, faceExtra: FK(AF, [[S(5), { mouth: 'soft', lid: 0.25, lookX: 4 }]]) }); P1(B, 700, 1720, { h: 640, faceExtra: FK(BF, [[S(5), { mouth: 'soft', lookX: -4, lookY: -2 }]]) });
    push(820, 600, 0.06, 0.9); rect(-130, -160, 260, 320, '#6a4a30'); rect(-110, -140, 220, 280, '#d8ccb8'); if (T > at(5, 'never')) { ctx.fillStyle = INK; ctx.font = '900 180px Montserrat'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((T - at(5, 'never')) / 0.4); ctx.fillText('?', 0, 64); ctx.globalAlpha = 1; } pop(); sign(80, 220, 560, 150, 'RAISED BY MOM', S(5) + 0.2, { size: 54, color: CREAM, board: PURP }); });
  shot(S(6), (lt, d) => { cam(lt, d, 0.1); school(); for (let i = 0; i < 6; i++) cat(140 + i * 160 + Math.sin(T * 3 + i) * 30, 1640 - (i % 2) * 60, 0.6, i % 2 ? 1 : -1, i); for (let i = 0; i < 5; i++) { const a = T * 2 + i * 1.3; poly([540 + Math.cos(a) * 340, 700 + Math.sin(a) * 160, 540 + Math.cos(a) * 340 - 40, 680 + Math.sin(a) * 160 + Math.sin(T * 14 + i) * 20, 540 + Math.cos(a) * 340 + 40, 680 + Math.sin(a) * 160 + Math.sin(T * 14 + i) * 20], '#3a3a4a'); }
    P1(B, 540, 1720, { h: 660, armA: { x: 330, y: 1000, hand: 'open' }, armB: { x: 750, y: 1000, hand: 'open' }, faceExtra: FK(BF, [[S(6), { mouth: 'shout', browUp: 0.1, eyeH: 0.23, brow: 0.5, sweat: 1 }]]) }); stamp(540, 380, 'DETENTION', at(6, 'trouble'), RED, 760, 96); });
  shot(S(7), (lt, d) => { cam(lt, d, 0.06); bathroom(); const sl = at(7, 'slips'), k = eIO(ph(sl, sl + 1.2)); ev('whoosh', sl);
    push(540, 1000); rrect(-700, -120, 640, 240, 120, '#e8c0a0'); rrect(-120, -110, 230, 220, 90, '#e8c0a0'); pop(); bracelet(560 + k * 200, 1000 + k * k * 620, 1.2, k * 3); if (k >= 1) { ev('hit', sl + 1.2); swirl(760, 1620, 160, clamp((T - sl - 1.2) / 0.4)); }
    sign(90, 220, 900, 160, "MOM'S GEMSTONE BRACELET", S(7) + 0.2, { size: 56, color: CREAM, board: PURP }); });
  shot(S(8), (lt, d) => { cam(lt, d, 0.2); bg('#1a0e30', '#3a1a50'); swirl(540, 960, 700 * (0.5 + lt * 0.3), 1); flash(S(8) + 0.1, '#c8fff0'); P1(B, 540, 2500, { h: 1500, faceExtra: FK({ ...BF, glow: [0, 0.2, MINT] }, [[S(8), { eyeH: 0.24, browUp: 0.1, mouth: 'gasp', reflect: [MINT, VIO] }]]) }); });
  shot(S(9), (lt, d) => { cam(lt, d, 0.08); hexe(); const k = eOut(ph(S(9), S(9) + 1.4)); push(0, (1 - k) * -600); P1(B, 380, 1600, { lean: Math.sin(T) * 0.05, armB: { x: 520, y: 1050, hand: 'open' }, faceExtra: FK(BF, [[S(9), { mouth: 'gasp', lookX: 3, lookY: -3, browUp: 0.08 }], [at(9, 'uncover'), { mouth: 'worry', brow: 0.4, lookX: 4 }]]) }); P1(A, 680, 1620, { armA: { x: 520, y: 1060, hand: 'open' }, faceExtra: FK(AF, [[S(9), { mouth: 'worry', brow: 0.5, lookX: -3 }], [at(9, 'secrets'), { lookY: 4, lid: 0.4, mouth: 'flat', brow: 0.6 }]]) }); pop();
    sign(240, 200, 600, 200, 'HEXE', at(9, 'Hexe'), { size: 130, color: MINT, board: PURP }); if (T > at(9, 'secrets')) sign(90, 1720, 900, 150, 'FAMILY SECRETS', at(9, 'secrets'), { size: 70, color: CREAM, board: INK }); });
  shot(S(10), (lt, d) => { cam(lt, d, 0.12); bg('#2a0a14', '#4a1424'); for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.25; rect(-200, i * 260 + ((T * 200) % 260), W + 400, 60, '#f2c832'); } ctx.globalAlpha = 1; stamp(540, 960, 'SPOILERS', S(10) + 0.1, GOLDC, 800, 120); });
  shot(S(11), (lt, d) => { cam(lt, d, 0.08); hexe(); const v = at(11, 'villain'), wsh = at(11, 'Wish');
    shadowOf(R, 600, 1620, { armA: { x: 420, y: 900, hand: 'fist' }, armB: { x: 820, y: 900, hand: 'fist' } }, { s: 1.5, a: T > v ? 0.8 : 0.4, c: '#0a0410', skew: -0.2 });
    P1(R, 540, 1700, { armA: { x: 330, y: 1150, hand: 'open' }, armB: { x: 750, y: 1150, hand: 'open' }, faceExtra: FK(RF, [[S(11), { mouth: 'grin', lid: 0.2, browUp: 0.05 }], [v, { mouth: 'snarl', brow: -0.7, lid: 0.25, lidTilt: 0.6 }]], { extra: crown }) });
    if (T > wsh) sign(140, 200, 800, 150, "BORROWED FROM 'WISH'?", wsh, { size: 54, color: CREAM, board: PURP }); if (T > at(11, 'promises')) sign(140, 380, 800, 140, 'PROMISES HAPPINESS', at(11, 'promises'), { size: 56, color: INK, board: GOLDC }); stamp(540, 1800, 'SECRETLY THE VILLAIN', v, RED, 900, 70); });
  shot(S(12), (lt, d) => { cam(lt, d, 0.06); bg('#1a1430', '#2a2040'); const g = at(12, 'guess');
    push(300, 980, 0, 1); rrect(-200, -300, 400, 600, 30, '#3a3050'); circ(0, -90, 120, '#e8d8c8'); pop(); P1(CH.kid, 300, 1500, { h: 700, faceExtra: FK({ hairC: '#4a3a2a', skin: '#d8b090' }, [[S(12), { mouth: 'smirk', lid: 0.35, lookX: 4 }]]) }); if (T > g) { glowAura(300, 620, 160, GOLDC, 0.7); circ(300, 620, 60, GOLDC); rect(280, 680, 40, 40, '#aaa'); ev('pop', g); }
    P1(B, 760, 1500, { h: 620, faceExtra: FK(BF, [[S(12), { mouth: 'worry', brow: 0.5, lookX: -3, lookY: -3, sweat: 1 }]]) }); if (T > g + 0.4) { ctx.fillStyle = MINT; ctx.font = '900 140px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 760 + Math.sin(T * 4) * 10, 640); }
    sign(140, 200, 800, 150, 'PREDICTABLE TWIST', S(12) + 0.2, { size: 62, color: CREAM, board: PURP }); });
  shot(S(13), (lt, d) => { cam(lt, d, 0.06); bg('#14102a', '#2a1a3a'); sign(90, 240, 900, 150, 'REVIEWS: MIXED', S(13) + 0.1, { size: 72, color: CREAM, board: PURP }); sign(140, 560, 800, 130, 'THE BOSTON GLOBE', at(13, 'Boston'), { size: 56, color: INK, board: CREAM }); starRow(310, 860, 3, 4, at(13, 'three')); if (T > at(13, 'praising')) sign(90, 1080, 900, 220, 'PRAISED:\nWalton Goggins + Jodie Foster', at(13, 'praising'), { size: 52, color: CREAM, board: INK }); P1(B, 540, 1900, { h: 420, faceExtra: FK(BF, [[S(13), { mouth: 'soft', lookY: -4 }]]) }); });
  shot(S(14), (lt, d) => { cam(lt, d, 0.06); bg('#14102a', '#2a1a3a'); const fw = at(14, 'Fandomwire'); sign(140, 220, 800, 130, 'FILM THREAT', S(14) + 0.1, { size: 60, color: INK, board: CREAM });
    if (T > at(14, 'four')) { const k = spring(T - at(14, 'four')); ev('hit', at(14, 'four')); push(540, 560, 0, k); ctx.fillStyle = RED; ctx.font = '900 200px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('4/10', 0, 70); pop(); }
    if (T > fw) { sign(140, 900, 800, 130, 'FANDOMWIRE', fw, { size: 60, color: INK, board: CREAM }); sign(90, 1080, 900, 150, 'FORMULAIC...', at(14, 'formulaic'), { size: 66, color: CREAM, board: INK }); if (T > at(14, 'lands')) sign(90, 1260, 900, 150, '...BUT IT LANDS ✓', at(14, 'lands'), { size: 66, color: INK, board: MINT }); }
    P1(B, 540, 1950, { h: 420, faceExtra: FK(BF, [[S(14), { mouth: 'worry', brow: 0.4 }], [at(14, 'lands'), { mouth: 'grin' }]]) }); });
  shot(S(15), (lt, d) => { cam(lt, d, 0.08); hexe(); glowAura(540, 1300, 600, '#ffd8f0', 0.4); P1(A, 640, 1700, { armA: { x: 520, y: 1220, hand: 'open' }, faceExtra: FK(AF, [[S(15), { mouth: 'grin', lid: 0.3, lookX: -3, blush: 1 }]]) }); P1(B, 450, 1700, { h: 660, armB: { x: 590, y: 1240, hand: 'open' }, faceExtra: FK(BF, [[S(15), { mouth: 'grin', lid: 0.3, lookX: 3, blush: 1 }]]) }); cat(190, 1720, 0.7, 1, 0); cat(900, 1720, 0.7, -1, 3);
    sign(90, 200, 900, 150, 'BOTTOM LINE', S(15) + 0.1, { size: 72, color: GOLDC, board: PURP }); if (T > at(15, 'mother')) sign(90, 380, 900, 150, 'MOM + DAUGHTER STORY', at(15, 'mother'), { size: 58, color: CREAM, board: INK }); if (T > at(15, 'predictable')) sign(90, 1760, 900, 140, 'FUN WORLD · FEW SURPRISES', at(15, 'predictable') - 0.8, { size: 52, color: INK, board: MINT }); });
  shot(S(16), (lt, d) => { cam(lt, d, 0.05); hexe(); P1(B, 540, 2500, { h: 1500, faceExtra: FK(BF, [[S(16), { mouth: 'grin', browUp: 0.06, lookX: 0, lookY: -1 }]], { talk: [[S(16), S(16) + 0.9]] }) }); cat(200, 1900, 0.9, 1); cat(880, 1900, 0.9, -1, 2); sign(140, 260, 800, 220, 'WOULD YOU\nWATCH IT?', S(16) + 0.05, { size: 92, color: MINT, board: PURP }); });
}
const END = 87.0;
function post() { screenSpace(); const g = ctx.createRadialGradient(540, 900, 420, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,10,0)'); g.addColorStop(1, 'rgba(40,20,10,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const fr = Math.floor(T * 24); for (let i = 0; i < 220; i++) { ctx.globalAlpha = 0.06; rect(hash(i + fr * 7) * W, hash(i * 3 + fr * 11) * H, 3, 3, hash(i * 13 + fr * 101) > 0.5 ? '#ffffff' : '#000000'); } ctx.globalAlpha = 1; }
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END; SHOT_LT = t - s.start;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  post(); screenSpace();
  const fi = clamp((t - s.start) / 0.22); if (fi < 1 && i > 0) { ctx.globalAlpha = 1 - fi; rect(0, 0, W, H, '#140a10'); ctx.globalAlpha = 1; }
}
function sign(x, y, w, h, text, t0, o = {}) { if (T < t0) return; const s = spring(T - t0); ev('pop', t0);
  push(x + w / 2, y + h / 2, (1 - s) * 0.08, Math.max(0, s)); board(-w / 2, -h / 2, w, h, o.kind || 'wall', { ...o, color: o.board }); if (text && T > t0 + 0.22) typeIn(-w / 2, -h / 2, w, h, text, t0 + 0.22, { ...o, rate: o.rate || 45 }); pop(); }
