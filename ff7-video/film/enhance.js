// ===== Enhancement layer: richer detail + livelier animation (overrides helpers in scenes.js) =====
let SHOT_LT = 0, HITS = [];
// --- costume details (original designs)
CH.hero.detail = (x, y, w, h2, h, v, f) => { rect(x, y + h2 * 0.62, w, h2 * 0.1, '#5a3a24'); circ(x + w / 2, y + h2 * 0.67, h * 0.012, GOLD); ell(x + (v === 'side' ? w * (f > 0 ? 0.2 : 0.8) : w * 0.12), y + h2 * 0.06, w * 0.28, h2 * 0.1, 0, '#8a96a8'); line(x + w * 0.15, y, x + w * 0.85, y + h2 * 0.6, h * 0.012, '#3a2a20'); };
CH.tifa.detail = (x, y, w, h2, h) => { line(x + w * 0.3, y, x + w * 0.3, y + h2 * 0.7, h * 0.012, '#2a2a2a'); line(x + w * 0.7, y, x + w * 0.7, y + h2 * 0.7, h * 0.012, '#2a2a2a'); rect(x, y + h2 * 0.68, w, h2 * 0.32, '#2a2a2a'); };
CH.barret.detail = (x, y, w, h2, h) => { rect(x + w * 0.1, y, w * 0.8, h2 * 0.12, '#3a3a30'); for (let i = 0; i < 3; i++) circ(x + w * (0.25 + i * 0.25), y + h2 * 0.06, h * 0.01, '#c8c8c8'); rect(x, y + h2 * 0.7, w, h2 * 0.08, '#5a3a24'); };
CH.aerith.detail = (x, y, w, h2, h) => { rect(x, y, w * 0.22, h2 * 0.8, '#c84a5a'); rect(x + w * 0.78, y, w * 0.22, h2 * 0.8, '#c84a5a'); circ(x + w / 2, y + h2 * 0.05, h * 0.018, '#e8e0f0'); };
CH.zack.detail = (x, y, w, h2, h) => { rect(x, y + h2 * 0.62, w, h2 * 0.1, '#3a2a20'); ell(x + w * 0.1, y + h2 * 0.06, w * 0.26, h2 * 0.1, 0, '#8a96a8'); ell(x + w * 0.9, y + h2 * 0.06, w * 0.26, h2 * 0.1, 0, '#8a96a8'); };
CH.troop.detail = (x, y, w, h2, h) => { rect(x + w * 0.15, y + h2 * 0.08, w * 0.7, h2 * 0.4, '#2a3440'); rect(x, y + h2 * 0.65, w, h2 * 0.08, '#1a1a22'); };
CH.seph.detail = (x, y, w, h2, h) => { line(x + w * 0.1, y, x + w * 0.5, y + h2 * 0.5, h * 0.014, '#5a5a66'); line(x + w * 0.9, y, x + w * 0.5, y + h2 * 0.5, h * 0.014, '#5a5a66'); };
// --- faces blink
f1 = (o = {}) => (hx, hy, hr, v, f) => { const b = ((T * 0.31 + hash(Math.floor(hx)) * 7) % 1) < 0.035; face({ ...o, closed: o.closed || b })(hx, hy, hr, v, f); };
// --- people: entrance spring, breathing gesture, ground shadow, rim light
P1 = (o, x, y, extra = {}) => {
  const e = { ...extra }, sd = (o.seed || 1) * 1.7, h = e.h || o.h || 700, k = eOut(clamp(SHOT_LT / 0.55));
  const dy = (1 - k) * 90;
  const sway = (a, ph) => a ? { ...a, x: a.x + Math.cos(T * 1.8 + ph) * 10, y: a.y + Math.sin(T * 2.2 + ph) * 16 + dy } : a;
  e.armA = sway(e.armA, sd); e.armB = sway(e.armB, sd + 2);
  ctx.globalAlpha = 0.28 * k; ell(x, y + 4, h * 0.2, h * 0.035, 0, '#000000'); ctx.globalAlpha = k; const rg = ctx.createRadialGradient(x, y - h * 0.55, 0, x, y - h * 0.55, h * 0.6); rg.addColorStop(0, 'rgba(191,232,255,0.16)'); rg.addColorStop(1, 'rgba(191,232,255,0)'); ctx.fillStyle = rg; ctx.fillRect(x - h, y - h * 1.3, h * 2, h * 1.4); ctx.globalAlpha = 1;
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (0.3 + 0.7 * k); person({ ...o, x, y: y + dy, ...e }); ctx.globalAlpha = ga;
};
// --- camera: push + drift + hit shake
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)), z2 = z * 1.6 + 0.03; let sx = 0, sy = 0; for (const h of HITS) { const a = T - h; if (a > 0 && a < 0.35) { const m = (1 - a / 0.35) * 22; sx += Math.sin(T * 90) * m; sy += Math.cos(T * 77) * m; } }
  camera(lt, d, { z0: 1.02, z1: 1.02 + z2 * eIO(k), x0: 540 + Math.sin(T * 0.4) * 14 + sx, x1: 540 + Math.sin(T * 0.4) * 14 + sx + 20, y0: 960 + sy, y1: 950 + sy }); }
const _flash = flash; flash = function (t0, c) { if (!HITS.includes(t0)) HITS.push(t0); return _flash(t0, c); };
const _stamp = stamp; stamp = function (x, y, txt, t0, ...r) { if (!HITS.includes(t0)) HITS.push(t0); return _stamp(x, y, txt, t0, ...r); };
// --- Midgar: 3 parallax layers, pipes, searchlights, train
function city(y = 1350, glow = 1) { bg('#0a0e18', '#2a2236'); stars(30, 3); ctx.globalAlpha = 0.5; for (let i = 0; i < 2; i++) { const a = -1.9 + Math.sin(T * 0.6 + i * 2) * 0.35; poly([200 + i * 680, y - 300, 200 + i * 680 + Math.cos(a - 0.05) * 1600, y - 300 + Math.sin(a - 0.05) * 1600, 200 + i * 680 + Math.cos(a + 0.05) * 1600, y - 300 + Math.sin(a + 0.05) * 1600], 'rgba(220,240,255,0.18)'); } ctx.globalAlpha = 1;
  const layer = (n, hb, hv, c, win, px, sd) => { for (let i = 0; i < n; i++) { const w2 = W / n + 10, x = i * (W / n) - 10 + Math.sin(T * 0.2) * px, h2 = hb + hash(i + sd) * hv; rect(x, y - h2, w2 - 14, h2, c); if (win) for (let r = 0; r < Math.floor(h2 / 70); r++) for (let q = 0; q < 2; q++) { const on = hash(i * 31 + r * 7 + q + sd) > 0.35 && Math.sin(T * 0.7 + i + r) > -0.9; rect(x + 14 + q * (w2 * 0.45), y - h2 + 26 + r * 70, w2 * 0.22, 28, on ? '#f2d878' : '#20202c'); } } };
  layer(10, 380, 380, '#151a28', 0, 6, 70); layer(8, 220, 400, '#1c2232', 1, 14, 40);
  ctx.globalAlpha = 0.22 * glow; circ(540, y - 200, 650, MAKO); ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { const x = 60 + i * 290; rect(x, y - 520, 34, 520, '#2a3044'); for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.35; circ(x + 17 + Math.sin(T + k + i) * 20, y - 560 - k * 70 - (T * 40 + i * 30) % 70, 30 + k * 12, '#6a7a7a'); } ctx.globalAlpha = 1; circ(x + 17, y - 520, 10, Math.sin(T * 4 + i) > 0 ? '#f23a3a' : '#5a1a1a'); }
  line(0, y - 90, W, y - 140, 14, '#3a4058'); const tx = ((T * 260) % (W + 700)) - 500; push(tx, y - 125, -0.046, 1); for (let c = 0; c < 3; c++) { rrect(c * 150, -40, 140, 60, 10, '#5a6478'); for (let q = 0; q < 3; q++) rect(c * 150 + 16 + q * 42, -28, 28, 18, '#f2e08a'); } pop();
  rect(0, y, W, H - y, '#12141c'); for (let i = 0; i < 12; i++) line(i * 100, y + 20, i * 100 + 60, y + 20, 6, '#2a2e40'); }
// --- reactor: pipes, steam, pulsing core, warning lights
function reactor(x, y, s, boom = 0) { push(x, y, 0, s); for (let i = -1; i <= 1; i += 2) { rect(i * 220 - 25, -380, 50, 380, '#2a3044'); line(i * 245, -380, i * 170, -380, 40, '#2a3044'); }
  rrect(-170, -520, 340, 520, 40, '#3a4058'); rrect(-150, -500, 300, 40, 10, '#4a5068'); rect(-120, -440, 240, 300, '#141824'); const pul = 0.5 + 0.2 * Math.sin(T * 4); ctx.globalAlpha = pul * 0.5; circ(0, -290, 150, MAKO); ctx.globalAlpha = 1; circ(0, -290, 80, MAKO); circ(0, -290, 40, '#d8ffe8');
  for (let i = 0; i < 6; i++) line(-110, -430 + i * 50, 110, -430 + i * 50, 4, 'rgba(90,242,168,0.25)'); for (let i = 0; i < 4; i++) rect(-200 + i * 120, -120, 20, 120, '#4a5068'); rect(-60, -640, 120, 130, '#4a5068');
  for (let k = 0; k < 4; k++) { const q = (T * 0.5 + k / 4) % 1; ctx.globalAlpha = (1 - q) * 0.5; circ(Math.sin(T + k) * 30, -660 - q * 300, 40 + q * 60, '#8a9a9a'); } ctx.globalAlpha = 1; circ(-140, -490, 12, Math.sin(T * 5) > 0 ? '#f2c832' : '#5a4a1a'); circ(140, -490, 12, Math.sin(T * 5) < 0 ? '#f2c832' : '#5a4a1a');
  if (boom) { ctx.globalAlpha = 1 - boom; circ(0, -300, 100 + 800 * eOut(boom), FIRE); circ(0, -300, 60 + 450 * eOut(boom), '#f2e08a'); for (let i = 0; i < 14; i++) { push(Math.cos(i) * 700 * eOut(boom), -300 + Math.sin(i * 1.3) * 600 * eOut(boom), i * boom * 4); rect(-30, -14, 60, 28, '#4a5068'); pop(); } ctx.globalAlpha = 1; } pop(); }
// --- Sephiroth silhouette: flowing coat, drifting hair, long blade, glowing eyes
function silh(x, y, s, c = '#0a0a0c', eyes = 0) { push(x, y, 0, s); const w = Math.sin(T * 2.4) * 30; ctx.globalAlpha *= 1; poly([-110, -500, 110, -500, 190 + w, 0, 60, -30, 0, 0, -60, -30, -190 + w * 0.6, 0], c); circ(0, -600, 90, c);
  for (let i = 0; i < 7; i++) { const sx = -40 + i * 14; ctx.strokeStyle = '#cfd4dc'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sx, -660); ctx.quadraticCurveTo(sx - 30 + Math.sin(T * 2 + i) * 20, -480, sx - 60 + i * 18 + Math.sin(T * 1.6 + i) * 40, -260); ctx.stroke(); }
  line(110, -380, 150, -320, 30, c); push(150, -320, 2.6 + Math.sin(T) * 0.04, 1); poly([-4, 0, 4, 0, 8, -820, 0, -860], '#e8eef4'); rect(-20, 0, 40, 10, '#2a2a30'); pop();
  if (eyes) { ctx.globalAlpha = 0.45 + 0.25 * Math.sin(T * 3); circ(-30, -604, 30, MAKO); circ(30, -604, 30, MAKO); ctx.globalAlpha = 1; circ(-30, -604, 9, '#d8ffe8'); circ(30, -604, 9, '#d8ffe8'); } pop(); }
// --- cinematic post: light leak, vignette, grain, letterbox breathing
function post() { screenSpace(); const g = ctx.createRadialGradient(540, 900, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.08 + 0.04 * Math.sin(T * 0.7); const lg = ctx.createLinearGradient(0, 0, W, H * 0.4); lg.addColorStop(0, '#9af2c8'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  const fr = Math.floor(T * 30); for (let i = 0; i < 260; i++) { const a = hash(i * 13 + fr * 101); ctx.globalAlpha = 0.07; rect(hash(i + fr * 7) * W, hash(i * 3 + fr * 11) * H, 3, 3, a > 0.5 ? '#ffffff' : '#000000'); } ctx.globalAlpha = 1;
  for (let i = 0; i < 14; i++) { const q = (T * 0.08 + hash(i + 90)) % 1; ctx.globalAlpha = Math.sin(Math.PI * q) * 0.35; circ(hash(i + 40) * W + Math.sin(T + i) * 40, H - q * H, 3 + hash(i) * 4, '#d8ffe8'); } ctx.globalAlpha = 1; }
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END; SHOT_LT = t - s.start;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  post(); screenSpace();
  const fi = clamp((t - s.start) / 0.18); if (fi < 1 && i > 0) { ctx.globalAlpha = 1 - fi; rect(0, 0, W, H, '#000000'); ctx.globalAlpha = 1; }
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}

function beast(x, y, s) { push(x, y, 0, s); const st = Math.sin(T * 3) * 6; const c = '#c84a2a', d = '#a0381e';
  ctx.strokeStyle = c; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-150, -110); ctx.quadraticCurveTo(-260, -200 + st, -300, -120); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.8; poly([-300, -120, -330 + Math.sin(T * 9 + i) * 10, -190 - i * 20, -280, -130], i % 2 ? '#f2e08a' : '#f28a32'); } ctx.globalAlpha = 1;
  for (const [lx, o] of [[-110, 0], [-60, 3], [80, 1.5], [130, 4.5]]) { line(lx, -60, lx + Math.sin(T * 2 + o) * 6, 30, 26, o > 2 ? d : c); ell(lx + 6, 34, 20, 10, 0, '#3a2018'); }
  ell(0, -110, 170, 75, 0, c); for (let i = 0; i < 4; i++) poly([-60 + i * 40, -170, -40 + i * 40, -120, -80 + i * 40, -120], '#e8d8a8');
  for (let i = 0; i < 7; i++) poly([110, -200, 120 + Math.cos(i * 0.6 + 2) * 110, -180 + Math.sin(i * 0.6 + 2) * 90 + st, 170, -150], '#e8e0c8');
  ell(170, -175, 70, 58, 0.1, c); ell(225, -155, 42, 28, 0.15, d); circ(255, -160, 9, '#1a1010'); poly([140, -225, 160, -290, 180, -222], c); circ(185, -190, 9, '#f2e08a'); circ(187, -190, 4, '#1a1010');
  rect(120, -215, 90, 12, '#e8d8a8'); for (let i = 0; i < 3; i++) poly([135 + i * 25, -215, 147 + i * 25, -255, 159 + i * 25, -215], ['#d83a3a', '#3a8af2', '#f2c832'][i]); pop(); }
// --- Cloud's oversized greatsword (original design)
function sword(x, y, a, s = 1) { push(x, y, a, s); poly([-46, -40, 46, -40, 46, -600, 10, -660, -46, -640], '#aab4c4'); poly([20, -40, 46, -40, 46, -600, 10, -660, 20, -630], '#dfe6ef'); line(-30, -60, -30, -600, 6, '#8a94a4');
  rrect(-70, -44, 140, 34, 8, '#3a3a46'); circ(0, -27, 10, GOLD); rect(-14, -10, 28, 150, '#2a1e1a'); for (let i = 0; i < 5; i++) line(-14, 10 + i * 26, 14, 22 + i * 26, 5, '#5a4030'); circ(0, 148, 16, '#3a3a46'); pop(); }
// --- Cloud: blonde spiky hair
CH.hero.hairC = '#e8c860'; CH.hero.spiky = true;
function spikes(hx, hy, hr, v, f) { const c = '#e8c860', d = '#c8a040'; const n = 9, off = v === 'side' ? -f * 0.3 : 0;
  for (let i = 0; i < n; i++) { const a = Math.PI * (1.05 + i / (n - 1) * 0.95) + off, len = hr * (0.55 + 0.25 * ((i * 7) % 3) / 2) + Math.sin(T * 2 + i) * hr * 0.03; const bx = hx + Math.cos(a) * hr * 0.85, by = hy + Math.sin(a) * hr * 0.85;
    const tx = hx + Math.cos(a - 0.12) * (hr + len), ty = hy + Math.sin(a - 0.12) * (hr + len) - hr * 0.1;
    poly([bx + Math.cos(a + 1.57) * hr * 0.22, by + Math.sin(a + 1.57) * hr * 0.22, tx, ty, bx - Math.cos(a + 1.57) * hr * 0.22, by - Math.sin(a + 1.57) * hr * 0.22], i % 2 ? d : c); }
  ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, hr * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  for (let i = 0; i < 4; i++) poly([hx - hr * 0.6 + i * hr * 0.35, hy - hr * 0.45, hx - hr * 0.5 + i * hr * 0.35, hy - hr * 0.05, hx - hr * 0.35 + i * hr * 0.35, hy - hr * 0.45], c); }
const _person = person; person = function (o) { if (o.spiky) { const fe = o.faceExtra; o = { ...o, faceExtra: (hx, hy, hr, v, f) => { if (fe) fe(hx, hy, hr, v, f); spikes(hx, hy, hr, v, f); } }; } return _person(o); };
