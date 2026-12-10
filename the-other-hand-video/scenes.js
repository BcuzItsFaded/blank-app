// ===== Episode 4: The Other Hand — original characters, storybook palette, independent shadows, keyframed faces =====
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

const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
const wv = (x, y, h, ph = 0) => ({ x: x + h * 0.4, y: y - h * 0.9 + Math.sin(T * 9 + ph) * h * 0.05, hand: 'open' });
const up = (x, y, h) => ({ x, y, hand: 'open' });
function build() {
  SHOTS.length = 0;
  const D = CH.dalia, F = CH.dad;
  // 0 — title + shadow waves first
  shot(0, (lt, d) => { cam(lt, d, 0.08); street(1520); bakery(830, 1520, 0.62); const w = T > 1.6; if (w) step(1.45);
    shadowOf(D, 520, 1500, { h: 760, armB: w ? wv(520, 1500, 900, 0) : undefined }, { skew: -0.35, s: 1.18, a: 0.45 });
    P1(D, 330, 1640, { view: 'front', faceExtra: FK(DF, [[0, { lookX: 2 }], [1.8, { lookX: 4, brow: 0.4, mouth: 'gasp', browUp: 0.04 }]]) });
    P1(F, 860, 1560, { h: 520, faceExtra: FK(PF, [], { extra: beard }) });
    sign(90, 140, 900, 120, 'EPISODE 4', 0.2, { size: 60, color: GOLDC, board: INK }); sign(90, 280, 900, 170, 'THE OTHER HAND', 0.5, { size: 96, color: CREAM, board: INK }); motes(); });
  // 1 — crossing the street, first time in two years
  shot(S(1), (lt, d) => { cam(lt, d, 0.07); street(1520); bakery(780, 1520, 0.7); const x = 120 + lt * 40;
    shadowOf(D, x + 140, 1500, { view: 'side', walk: T * 5 }, { skew: -0.4, s: 1.1, a: 0.4 });
    P1(D, x, 1660, { view: 'side', walk: T * 5, faceExtra: FK(DF, [[S(1), { lookX: 3 }], [at(1, 'saw'), { lookX: 5, browUp: 0.06, lid: 0, mouth: 'gasp', eyeH: 0.2 }]]) });
    P1(F, 820, 1560, { h: 600, faceExtra: FK(PF, [[S(1), { lookX: -2, lookY: 2, mouth: 'flat' }]], { extra: beard }), armA: { x: 760, y: 1250, hand: 'fist' } });
    if (T > at(1, 'first')) sign(140, 220, 800, 190, 'FIRST TIME IN\n2 YEARS', at(1, 'first'), { size: 70, color: CREAM, board: INK }); motes(); });
  // 2 — the argument (split close-ups, crack between)
  shot(S(2), (lt, d) => { cam(lt, d, 0.05); bg('#3a2030', '#1a1020'); glowAura(540, 900, 600, '#a85a5a', 0.4);
    push(0, 0); ctx.beginPath(); ctx.rect(-200, -200, 740, 2400); ctx.clip(); P1(D, 290, 2300, { h: 1400, faceExtra: FK(DF, [[S(2), { brow: -0.6, lookX: 4, mouth: 'shout', lid: 0.15, lidTilt: 0.5 }], [at(2, 'neither'), { brow: 0.5, lookX: -3, lookY: 3, mouth: 'worry', lid: 0.35 }]], { }) }); pop();
    push(0, 0); ctx.beginPath(); ctx.rect(540, -200, 900, 2400); ctx.clip(); P1(F, 800, 2330, { h: 1400, faceExtra: FK(PF, [[S(2), { brow: -0.6, lookX: -4, mouth: 'snarl', lid: 0.2, lidTilt: 0.5 }], [at(2, 'neither'), { brow: 0.5, lookX: 3, lookY: 3, mouth: 'flat', lid: 0.4 }]], { extra: beard }) }); pop();
    crack(540, -50, 540, 1980, ph(S(2) + 0.2, S(2) + 0.7), S(2) + 0.2); frameP(540, 380, 0.55, CH.mom, FK(MF, [[0, { mouth: 'soft' }]]));
    if (T > at(2, 'neither')) { cap('NO CALLS SINCE', at(2, 'neither'), 1650, 66); } });
  // 3 — Dalia kept walking
  shot(S(3), (lt, d) => { cam(lt, d, 0.08); sunWall(1560); const x = 260 + lt * 70;
    shadowOf(D, x + 180, 1540, { view: 'side', walk: T * 6 }, { skew: -0.3, s: 1.2, a: 0.48 });
    P1(D, x, 1700, { view: 'side', walk: T * 6, faceExtra: FK(DF, [[S(3), { brow: -0.3, lookX: 4, lid: 0.3, mouth: 'flat' }]]) }); motes(); });
  // 4 — shadow stops and waves
  shot(S(4), (lt, d) => { cam(lt, d, 0.1); sunWall(1560); const stopT = at(4, 'stopped'), wT = at(4, 'lifted'); step(stopT - 0.15); step(wT - 0.15);
    const dx = 220 + Math.min(lt, stopT - S(4)) * 70; const ddx = 220 + lt * 80;
    shadowOf(D, dx + 200, 1540, T < stopT ? { view: 'side', walk: T * 6 } : { view: 'front', armB: T > wT ? wv(dx + 200, 1540, 900, 1) : undefined }, { skew: -0.3, s: 1.2, a: 0.5 });
    P1(D, ddx, 1700, { view: T > stopT + 0.6 ? 'front' : 'side', walk: T > stopT + 0.6 ? undefined : T * 6, faceExtra: FK(DF, [[S(4), { lookX: 4 }], [stopT + 0.4, { lookX: 5, lookY: -2, browUp: 0.08, eyeH: 0.22, mouth: 'gasp', brow: 0.3 }]]) });
    if (T > wT) { ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { ctx.strokeStyle = SH; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(dx + 470, 880, 60 + i * 30, -0.9, -0.1); ctx.stroke(); } ctx.globalAlpha = 1; } motes(); });
  // 5 — father looks up; Dalia hurries away
  shot(S(5), (lt, d) => { cam(lt, d, 0.06); const t2 = at(5, 'Dalia');
    if (T < t2) { street(1520); bakery(540, 1520, 0.8); P1(F, 540, 2500, { h: 1500, faceExtra: FK(PF, [[S(5), { lookY: 3, lid: 0.3 }], [S(5) + 0.5, { lookY: -3, lookX: -2, browUp: 0.1, eyeH: 0.21, brow: 0.3, mouth: 'soft' }]], { extra: beard }) }); }
    else { street(1520); const x = 600 - (T - t2) * 260; shadowOf(D, x + 160, 1500, { view: 'side', face: -1, walk: T * 10 }, { skew: -0.4, s: 1.1, a: 0.4 });
      P1(D, x, 1660, { view: 'side', face: -1, walk: T * 10, faceExtra: FK(DF, [[t2, { brow: 0.6, lookX: -5, lookY: 3, lid: 0.35, mouth: 'worry', sweat: 1 }]]) }); P1(F, 900, 1560, { h: 560, armB: wv(900, 1560, 560, 2), faceExtra: FK(PF, [[0, { mouth: 'soft', browUp: 0.06 }]], { extra: beard }) }); } });
  // 6 — night, shadow reaching for phone
  shot(S(6), (lt, d) => { cam(lt, d, 0.09); sunWall(1500, '#4a3a5a'); windowF(640, 260, 340, 420, 1); lamp(180, 1500, 1.1); table(620, 1300, 1); phone(640, 1255, 0.5, Math.PI / 2, { on: 0 }); const rT = S(6) + 1.0; step(rT - 0.15);
    const rk = eIO(ph(rT, rT + 1.2)); shadowOf(D, 420, 1480, { view: 'side', armB: { x: 420 + 120 + rk * 260, y: 1480 - 470 + rk * 120, hand: 'open' } }, { skew: 0.25, s: 1.35, a: 0.6, c: '#140e1e' });
    P1(D, 300, 1760, { sit: true, seatH: 160, faceExtra: FK({ ...DF, glow: [0.4, -0.2, '#ffe4a0'] }, [[S(6), { lid: 0.4, lookX: 2, mouth: 'flat' }], [rT + 0.6, { lid: 0, lookX: 5, lookY: -3, eyeH: 0.23, browUp: 0.1, brow: 0.4, mouth: 'gasp' }]]) }); });
  // 7 — message
  shot(S(7), (lt, d) => { cam(lt, d, 0.05); bg(NIGHT, '#0e0a1a'); glowAura(540, 900, 700, '#bcd8ff', 0.3); push(540, 960, 0, 3.6); rrect(-120, -220, 240, 440, 34, '#2a2a34'); rrect(-104, -196, 208, 392, 20, '#eef4fb'); pop();
    if (T > at(7, 'message')) { const k = spring(T - at(7, 'message')); push(540, 900, 0, k); rrect(-310, -170, 620, 340, 40, '#5aa0e8'); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '700 46px Montserrat'; const txt = 'I found your mother\'s recipe book. Want it?'; const words = txt.split(' '); const shown = Math.floor(clamp((T - at(7, 'message') - 0.3) / 2.2) * words.length + 0.99); let lnArr = [], cur = ''; for (const w of words.slice(0, shown)) { if ((cur + ' ' + w).length > 18) { lnArr.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } lnArr.push(cur); lnArr.forEach((l, i) => ctx.fillText(l, -270, -90 + i * 62)); pop(); ev('pop', at(7, 'message')); }
    ctx.fillStyle = '#5a6a7a'; ctx.font = '800 50px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('DAD', 540, 420); book(540, 1560, 0.9 * clamp(ph(at(7, 'recipe'), at(7, 'recipe') + 0.5)), 0.1); });
  // 8 — facedown
  shot(S(8), (lt, d) => { cam(lt, d, 0.07); sunWall(1500, '#4a3a5a'); lamp(180, 1500, 1.1); table(800, 1300, 1); const k = eIO(ph(S(8) + 0.5, S(8) + 1.1)); if (k > 0.5) ev('hit', S(8) + 0.8);
    phone(840, 1255 - Math.sin(Math.PI * k) * 120, 0.55, Math.PI / 2, { on: k < 0.5, down: k >= 0.5 });
    P1(D, 330, 2400, { h: 1400, armB: { x: 800, y: 1290 - Math.sin(Math.PI * k) * 120, hand: 'open' }, faceExtra: FK({ ...DF, glow: [0.4, -0.2, '#ffe4a0'] }, [[S(8), { brow: 0.5, lookX: 4, lookY: 4, lid: 0.45, mouth: 'worry' }], [S(8) + 1.2, { lid: 0.6, lookY: 5, mouth: 'flat', brow: 0.6 }]]) }); });
  // 9 — next morning, shadow picks it up
  shot(S(9), (lt, d) => { cam(lt, d, 0.09); sunWall(1500); windowF(620, 240, 360, 440, 0, 0.6); table(600, 1300, 1); const pT = at(9, 'picked'); step(pT - 0.2); const k = eIO(ph(pT, pT + 0.9));
    shadowOf(D, 400, 1480, { view: 'side', armB: { x: 520 + k * 120, y: 1100 - k * 180, hand: 'open' } }, { skew: 0.2, s: 1.3, a: 0.5 });
    phone(640, 1255 - k * 260, 0.55, Math.PI / 2 * (1 - k), { down: k < 0.4, on: k >= 0.4 }); if (k > 0.2) { ctx.globalAlpha = 0.5; for (let i = 0; i < 3; i++) line(600 + i * 40, 1290, 600 + i * 40, 1320 - k * 60, 4, SH); ctx.globalAlpha = 1; } motes(); });
  // 10 — snatched back
  shot(S(10), (lt, d) => { cam(lt, d, 0.06); sunWall(1500); const k = eOut(ph(S(10) + 0.15, S(10) + 0.45)); if (T > S(10) + 0.3) { if (!HITS.includes(S(10) + 0.3)) HITS.push(S(10) + 0.3); ev('whoosh', S(10) + 0.15); }
    shadowOf(D, 760, 1480, { view: 'front', armA: { x: 640, y: 980, hand: 'open' } }, { skew: 0.15, s: 1.2, a: 0.45 });
    const hx = 900 - k * 160, hy = 1000 + k * 520; P1(D, 380, 2400, { h: 1400, armB: { x: hx, y: hy, hand: 'fist' }, faceExtra: FK(DF, [[S(10), { brow: -0.7, lookX: 5, lid: 0.2, lidTilt: 0.6, mouth: 'snarl' }], [S(10) + 1.0, { brow: -0.4, lookX: 3, mouth: 'flat' }]]) });
    phone(hx, hy - 80, 0.55, -0.3, { on: 1 }); });
  // 11 — three days, a moment before
  shot(S(11), (lt, d) => { cam(lt, d, 0.07); sunWall(1560); const n = 1 + Math.min(2, Math.floor(lt / 1.4)); cal(830, 420, 0.9, n); if (lt > 1.4) ev('pop', S(11) + 1.4); if (lt > 2.8) ev('pop', S(11) + 2.8);
    const lag = 0.45, pose = t => ({ x: 380 + Math.sin(t * 1.6) * 40, y: 1540, armB: { x: 380 + 200 + Math.sin(t * 2.2) * 120, y: 1000 + Math.cos(t * 2.2) * 160, hand: 'open' } });
    const ps = pose(T), pd = pose(T - lag); shadowOf(D, ps.x + 140, 1540, { armB: { ...ps.armB, x: ps.armB.x + 140 } }, { skew: -0.25, s: 1.2, a: 0.5 });
    P1(D, pd.x, 1700, { armB: { ...pd.armB, y: pd.armB.y + 160 }, faceExtra: FK(DF, [[S(11), { brow: 0.4, lookX: 4, lookY: -2, lid: 0.2, mouth: 'worry' }]]) });
    cap('A MOMENT BEFORE SHE DID', S(11) + 0.4, 1800, 54); motes(); });
  // 12 — curtains, chair, door
  shot(S(12), (lt, d) => { cam(lt, d, 0.06); const c = at(12, 'pulled'), dr = at(12, 'held');
    if (T < c) { sunWall(1500, '#c89a7a'); const k = eIO(ph(S(12) + 0.4, S(12) + 1.6)); step(S(12) + 0.25); windowF(300, 300, 480, 600, 0, k); ctx.globalAlpha = k * 0.5; poly([300, 900, 780, 900, 1000, 1500, 100, 1500], '#fff2c0'); ctx.globalAlpha = 1;
      shadowOf(D, 860, 1480, { view: 'front', armA: { x: 700 - k * 60, y: 900, hand: 'open' } }, { a: 0.5, s: 1.1 }); P1(D, 200, 1750, { h: 560, faceExtra: FK(DF, [[S(12), { lookX: 4, lookY: -2, browUp: 0.06, mouth: 'gasp' }]]) }); }
    else if (T < dr) { sunWall(1500); windowF(560, 300, 420, 520, 0, 1); const k = eIO(ph(c + 0.2, c + 1.3)); step(c + 0.05); chair(250 + k * 450, 1500, 1); shadowOf(D, 150 + k * 450, 1480, { view: 'side', armB: { x: 260 + k * 450, y: 1060, hand: 'fist' } }, { a: 0.5, s: 1.15 });
      P1(D, 160, 1760, { h: 520, faceExtra: FK(DF, [[c, { lookX: 5, brow: 0.3, mouth: 'worry' }]]) }); }
    else { sunWall(1560, '#d8a88a'); const k = eIO(ph(dr + 0.1, dr + 0.8)); step(dr - 0.05); door(560, 1560, 300, 760, k); shadowOf(D, 980, 1540, { view: 'side', face: -1, armB: { x: 860, y: 1100, hand: 'open' } }, { a: 0.5, s: 1.15 });
      P1(D, 360, 1720, { view: 'side', walk: T * 4, faceExtra: FK(DF, [[dr, { lookX: 5, browUp: 0.08, eyeH: 0.22, brow: 0.5, mouth: 'gasp', sweat: 1 }]]) }); } motes(); });
  // 13 — father waiting with the book
  shot(S(13), (lt, d) => { cam(lt, d, 0.06); sunWall(1560, '#e0b090'); door(120, 1560, 300, 760, 0.0); ctx.fillStyle = '#6a4a3a'; ctx.font = '800 44px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('4B', 270, 760);
    cal(860, 330, 0.6, 4); const h = 820; P1(F, 600, 1740, { h, armA: { x: 570, y: 1740 - h * 0.6, hand: 'open' }, armB: { x: 640, y: 1740 - h * 0.62, hand: 'open' }, faceExtra: FK(PF, [[S(13), { lookX: -3, lookY: 2, brow: 0.5, lid: 0.3, mouth: 'worry' }], [at(13, 'held'), { lookY: 4, mouth: 'flat', brow: 0.6 }]], { extra: beard }) });
    if (T > at(13, 'held')) book(605, 1740 - h * 0.6, 0.55, 0.05); motes(); });
  // 14 — Dalia froze in the doorway
  shot(S(14), (lt, d) => { cam(lt, d, 0.12); bg('#2a2030', '#5a3a3a'); door(240, 1900, 600, 1600, 1); P1(D, 540, 2550, { h: 1600, faceExtra: FK(DF, [[S(14), { lookX: 0, lid: 0, eyeH: 0.24, browUp: 0.1, brow: 0.2, mouth: 'gasp', lower: 0 }], [S(14) + 1.2, { eyeH: 0.2, brow: 0.6, mouth: 'worry' }]]) }); });
  // 15 — shadow steps forward, reaches out
  shot(S(15), (lt, d) => { cam(lt, d, 0.08); sunWall(1560, '#e0b090'); door(80, 1560, 300, 760, 1); const sT = S(15) + 0.5, rT = at(15, 'reached'); step(sT - 0.15); step(rT - 0.15);
    const sx = 230 + eIO(ph(sT, sT + 0.8)) * 200, rk = eIO(ph(rT, rT + 0.9)); shadowOf(D, sx + 100, 1560, { view: 'side', walk: T < sT + 0.8 && T > sT ? T * 6 : undefined, armB: { x: sx + 100 + 120 + rk * 230, y: 1560 - 440 - rk * 40, hand: 'open' } }, { a: 0.55, s: 1.15, skew: 0.1 });
    P1(D, 230, 1720, { view: 'side', faceExtra: FK(DF, [[S(15), { lookX: 5, brow: 0.5, lid: 0.1, mouth: 'gasp', eyeH: 0.22 }]]) }); P1(F, 860, 1740, { view: 'side', face: -1, h: 820, faceExtra: FK(PF, [[S(15), { lookY: 3, brow: 0.5, mouth: 'flat' }]], { extra: beard }) }); book(800, 1250, 0.45, 0); motes(); });
  // 16 — his own shadow reaches back
  shot(S(16), (lt, d) => { cam(lt, d, 0.1); sunWall(1560, '#e0b090'); const lT = S(16) + 0.2, rT = at(16, 'reached'); step(rT - 0.15); const rk = eIO(ph(rT, rT + 1.0));
    shadowOf(D, 330, 1560, { view: 'side', armB: { x: 680, y: 1080, hand: 'open' } }, { a: 0.55, s: 1.15, skew: 0.1 });
    shadowOf(F, 940, 1560, { view: 'side', face: -1, h: 820, armB: { x: 940 - 120 - rk * 160, y: 1080 + (1 - rk) * 200, hand: 'open' } }, { a: 0.55, s: 1.15, skew: 0.1 });
    if (rk > 0.9) glowAura(740, 1080, 200, '#fff6c8', 0.6 * (rk - 0.9) * 10);
    P1(F, 700, 2420, { h: 1300, faceExtra: FK(PF, [[lT, { lookY: 5, lookX: -1, lid: 0.45, brow: 0.6, mouth: 'worry' }], [rT + 0.6, { lookY: -2, lookX: -3, lid: 0.1, browUp: 0.08, mouth: 'gasp', tear: 1 }]], { extra: beard }) }); });
  // 17 — memory: the mother's wish
  shot(S(17), (lt, d) => { cam(lt, d, 0.05); bg('#f6d8a8', '#e8a888'); glowAura(540, 800, 900, '#fff6d0', 0.7); const k2 = at(17, 'hadn'), k3 = at(17, 'asked');
    if (T < k2) { bg('#4a2a3a', '#2a1a24'); crack(540, -50, 540, 1980, 1, S(17)); P1(D, 280, 1600, { h: 640, face: 1, view: 'side', faceExtra: FK(DF, [[S(17), { brow: -0.6, mouth: 'shout' }]]) }); P1(F, 800, 1600, { h: 680, view: 'side', face: -1, faceExtra: FK(PF, [[S(17), { brow: -0.6, mouth: 'snarl' }]], { extra: beard }) }); P1(CH.mom, 540, 1450, { sit: true, seatH: 200, h: 560, faceExtra: FK(MF, [[S(17), { brow: 0.5, mouth: 'worry' }]]) }); }
    else { P1(CH.mom, 540, 1500, { h: 720, armA: { x: 300, y: 1150, hand: 'open' }, armB: { x: 780, y: 1150, hand: 'open' }, faceExtra: FK(MF, [[k2, { mouth: 'soft', lid: 0.3, brow: 0.3 }], [k3, { mouth: 'soft', lid: 0.15, lookX: 0, browUp: 0.05, blush: 1 }]], { talk: [[k3, k3 + 1.6]] }) }); P1(D, 200, 1700, { h: 500, faceExtra: FK(DF, [[k2, { mouth: 'flat', brow: 0.4, lookX: 3, lookY: -2 }]]) }); P1(F, 880, 1700, { h: 540, faceExtra: FK(PF, [[k2, { mouth: 'flat', brow: 0.4, lookX: -3, lookY: -2 }]], { extra: beard }) }); book(540, 1680, 0.6, 0);
      if (T > k3) cap('KEEP SHOWING UP\nFOR EACH OTHER', k3 + 0.3, 330, 64, '#fff3c8'); }
    if (T > k2 && T < k2 + 0.18) { ctx.globalAlpha = 1 - (T - k2) / 0.18; rect(-300, -300, W + 600, H + 600, '#fff'); ctx.globalAlpha = 1; } });
  // 18 — she steps beside her shadow, takes the book
  shot(S(18), (lt, d) => { cam(lt, d, 0.07); sunWall(1560, '#e8b88a'); const sT = S(18) + 0.4, tT = at(18, 'took'); const sx = 200 + eIO(ph(sT, sT + 1.0)) * 210, tk = eIO(ph(tT, tT + 0.6));
    shadowOf(D, 480, 1560, { view: 'side', armB: { x: 760, y: 1100, hand: 'open' } }, { a: 0.5, s: 1.15, skew: 0.1 }); shadowOf(F, 960, 1560, { view: 'side', face: -1, h: 820, armB: { x: 800, y: 1100, hand: 'open' } }, { a: 0.5, s: 1.15, skew: 0.1 });
    P1(D, sx, 1740, { view: 'side', walk: T > sT && T < sT + 1 ? T * 6 : undefined, armB: { x: sx + 150 + tk * 120, y: 1290, hand: 'open' }, faceExtra: FK(DF, [[S(18), { brow: 0.5, lookX: 5, mouth: 'worry' }], [tT, { brow: 0.2, lid: 0.2, mouth: 'soft', lookX: 5, lookY: -1 }]]) });
    P1(F, 860, 1760, { view: 'side', face: -1, h: 820, armB: { x: 720 - tk * 40, y: 1290, hand: 'open' }, faceExtra: FK(PF, [[S(18), { lookY: 2, brow: 0.5, mouth: 'flat' }], [tT + 0.3, { browUp: 0.06, brow: 0.3, mouth: 'soft' }]], { extra: beard }) }); book(700 - tk * 20, 1260, 0.4, 0); motes(); });
  // 19 — "Come in"
  shot(S(19), (lt, d) => { cam(lt, d, 0.08); bg('#f6d0a0', '#e0a080'); glowAura(540, 900, 700, '#fff3c8', 0.6); P1(D, 540, 2550, { h: 1600, faceExtra: FK(DF, [[S(19), { lid: 0.2, brow: 0.3, lookX: 3, lookY: -1, mouth: 'soft', blush: 1 }]], { talk: [[S(19) + 0.05, S(19) + 0.6]] }) });
    book(540, 1820, 1.1, -0.06); sign(240, 220, 600, 150, '"COME IN."', S(19) + 0.1, { size: 84, color: INK, board: CREAM }); });
  // 20 — father smiles, nobody knows what to say
  shot(S(20), (lt, d) => { cam(lt, d, 0.06); sunWall(1560, '#e8b88a'); const n = at(20, 'neither');
    P1(F, 760, 1760, { h: 840, view: 'front', faceExtra: FK(PF, [[S(20), { mouth: 'grin', lid: 0.35, browUp: 0.04, blush: 1, tear: 1 }], [n, { mouth: 'soft', lookX: -3, lookY: 2, sweat: 1, lid: 0.2 }]], { extra: beard }) });
    P1(D, 320, 1740, { h: 760, armA: { x: 260, y: 1290, hand: 'open' }, armB: { x: 380, y: 1300, hand: 'open' }, faceExtra: FK(DF, [[S(20), { mouth: 'soft', lid: 0.2, lookX: 4 }], [n, { mouth: 'worry', lookX: 2, lookY: 3, brow: 0.4, blush: 1 }]]) }); book(320, 1300, 0.42, 0);
    if (T > n) { ctx.fillStyle = INK; ctx.font = '800 90px Montserrat'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { if (T > n + 0.4 * i) ctx.fillText('.', 470 + i * 70, 700 + Math.sin(T * 4 + i) * 8); } ev('pop', n); } motes(); });
  // 21 — two shadows close together on the sunlit wall
  shot(S(21), (lt, d) => { cam(lt, d, 0.1); sunWall(1640, '#f0c48e'); ctx.globalAlpha = 0.45; poly([0, 120, 700, 120, 1080, 900, 1080, 1640, 0, 1640], '#fff2c8'); ctx.globalAlpha = 1;
    shadowOf(D, 300, 1620, { h: 900, armB: { x: 520, y: 1150, hand: 'open' } }, { a: 0.55, s: 1.25, skew: -0.15 }); shadowOf(F, 800, 1620, { h: 960, armA: { x: 560, y: 1150, hand: 'open' } }, { a: 0.55, s: 1.25, skew: -0.15 });
    P1(D, 400, 1800, { view: 'back', h: 600 }); P1(F, 600, 1800, { view: 'back', h: 640 }); motes(26); });
  // 22 — neither moved first
  shot(S(22), (lt, d) => { cam(lt, d, 0.04); sunWall(1640, '#f0c48e'); shadowOf(D, 300, 1620, { h: 900, armB: { x: 520, y: 1150, hand: 'open' } }, { a: 0.55, s: 1.25, skew: -0.15 }); shadowOf(F, 800, 1620, { h: 960, armA: { x: 560, y: 1150, hand: 'open' } }, { a: 0.55, s: 1.25, skew: -0.15 });
    P1(D, 400, 1800, { view: 'back', h: 600 }); P1(F, 600, 1800, { view: 'back', h: 640 }); motes(26); const k = ph(S(22) + 2.2, END - 0.4);
    if (T > S(22) + 2.2) { ctx.globalAlpha = k * 0.75; rect(-300, -300, W + 600, H + 600, '#1a1020'); ctx.globalAlpha = 1; } if (T > S(22) + 2.6) { sign(140, 760, 800, 200, 'THE OTHER HAND', S(22) + 2.6, { size: 90, color: CREAM, board: INK }); } });
}
const END = 100.5;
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
