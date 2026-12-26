import { PW, PH, S, C, clamp, lerp, vn, page, sync, stylusAt, MARKS, loadGlyphs, paperTile } from './engine.js'; import { loadStory } from './story.js'; import { build, CAMK, DYN, STILLS, SHAKE } from './scenes.js'; import { live, night, loadPhoto } from './live.js';
const Q = new URLSearchParams(location.search), W = 1080, H = 1920, cv = document.getElementById('c'), ctx = cv.getContext('2d', { willReadFrequently: true });
const ease = u => { u = clamp(u); return u < .22 ? .5 * (u / .22) ** 2 * .36 : 1 - (1 - .18) * (1 - (u - .22) / .78) ** 3; };   // two fingers: quick start, long settle
const CY = 770;   // screen height of a drawing's centre (captions sit below it)
function drift(k, t) { const u = Math.max(0, t - k[0]), z = 1 + .014 * (1 - Math.exp(-u / 7)); return [k[1] + 2.2 * Math.sin(u * .22 + k[1]), k[2] + 1.8 * Math.sin(u * .19 + k[2]), k[3] * z, k[4] + .35 * Math.sin(u * .17 + k[1])]; }
export function camAt(t) { let i = CAMK.length - 1; while (i > 0 && CAMK[i][0] > t) i--; const still = window.STILL.find(s => t >= s[0] && t < s[1]), tt = still ? still[0] : t; let b = drift(CAMK[i], tt); if (i > 0 && t < CAMK[i][0] + CAMK[i][5]) { const j = CAMK[i - 1], u = ease((tt - CAMK[i][0]) / CAMK[i][5]); let a = drift(j, tt); if (i > 1 && tt < j[0] + j[5]) { const a0 = drift(CAMK[i - 2], tt), z = ease((tt - j[0]) / j[5]); a = mixC(a0, a, z); } b = mixC(a, b, u); } return { x: b[0], y: b[1], k: b[2], a: b[3] * Math.PI / 180 }; }
const mixC = (a, b, u) => { const k = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), u)), dip = 1 - .1 * Math.sin(Math.PI * u) * clamp(Math.hypot(a[0] - b[0], a[1] - b[1]) / 500); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), k * dip, lerp(a[3], b[3], u)]; };
const toS = (c, p) => { const X = (p[0] - c.x) * c.k, Y = (p[1] - c.y) * c.k, q = Math.cos(c.a), s = Math.sin(c.a); return [W / 2 + X * q - Y * s, cyOf(c) + X * s + Y * q]; };
const cyOf = c => lerp(CY + 65, CY, clamp((c.k - .6) / .5));
// ---- the stylus: flat, in the page's own manner
function stylus(t) {
  const { a, b } = stylusAt(t); if (!a) return; const cam = camAt(t), end = a.t0 + a.d; let p, lift = 0, off = 0;
  if (t <= end) p = toS(cam, a.nib((t - a.t0) / a.d)); else { const A = toS(cam, a.nib(1)), gap = b ? b.t0 - end : 99; if (gap < 1) { const B = toS(cam, b.nib(0)), u = clamp((t - end) / gap), e = u * u * (3 - 2 * u); p = [lerp(A[0], B[0], e), lerp(A[1], B[1], e)]; lift = Math.sin(Math.PI * u) * Math.min(1, gap / .15) * 26; } else { const out = clamp((t - end) / .5), inn = b ? clamp((b.t0 - t) / .4) : 1, B = b ? toS(cam, b.nib(0)) : A; const useB = b && inn < 1; p = useB ? B : A; off = useB ? inn : out; off = off * off * (3 - 2 * off); lift = 30 * off; } }
  if (off >= 1) return; const x = p[0] + off * 760, y = p[1] - lift + off * 900, L = 620; if (x > W + 60 || y > H + 60 || x < -300 || y < -300) return;
  const ang = -.72 + (p[0] / W - .5) * .16;   // the barrel leans to the lower right, as in a right hand
  ctx.save(); ctx.translate(x + 14 + lift * .5, y + 16 + lift * .9); ctx.rotate(ang); body('rgba(67,54,46,.15)'); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); body(null); ctx.restore();
  function body(sh) { const w = 20, q = (col, P) => { ctx.fillStyle = sh || col; ctx.beginPath(); for (const [u, v] of P) ctx.lineTo(u, v); ctx.closePath(); ctx.fill(); }; q('#43362e', [[0, 0], [-4, 15], [4, 15]]); q('#d9cfc0', [[-4, 15], [4, 15], [w - 4, 74], [4 - w, 74]]); q('#fbf7ef', [[4 - w, 74], [w - 4, 74], [w, 90], [w, L], [-w, L], [-w, 90]]); if (sh) return; q('#e7ddcd', [[4 - w, 74], [-w * .4, 76], [-w * .4, L], [-w, L], [-w, 90]]); q('#dc6a4c', [[-w, 120], [w, 120], [w, 128], [-w, 128]]); ctx.strokeStyle = 'rgba(67,54,46,.75)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (const [u, v] of [[-w, L], [-w, 90], [4 - w, 74], [0, 2], [w - 4, 74], [w, 90], [w, L]]) ctx.lineTo(u, v); ctx.stroke(); }
}
// ---- what is alive on the page: smoke that rises, coal that glows (page units, over the finished drawing)
const h1 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function living(t, c) {
  ctx.save(); ctx.translate(W / 2, cyOf(c)); ctx.rotate(c.a); ctx.scale(c.k, c.k); ctx.translate(-c.x, -c.y);
  for (const d of DYN) { if (t < d.t0 || t > (d.t1 ?? 1e9) + 1.5) continue; const on = clamp((t - d.t0) / 1.2) * clamp(((d.t1 ?? 1e9) + 1.5 - t) / 1.5);
    if (d.type === 'smoke') { ctx.globalCompositeOperation = 'multiply'; const n = d.n || 7, T = d.T || 3.4; for (let i = 0; i < n; i++) { const u = ((t - d.t0) / T + i / n) % 1, born = t - u * T; if (born < d.t0 - .01) continue; const s = h1(i + d.x), x = d.x + (d.lean ?? 14) * u + Math.sin(u * 5 + s * 6 + t * .25) * d.w * .35 * u, y = d.y - d.h * u, r = d.w * (.16 + .5 * u) * (.8 + .4 * s); ctx.globalAlpha = on * .5 * Math.min(1, u * 6) * (1 - u) ** .8; ctx.fillStyle = d.col || '#c9bfb0'; ctx.beginPath(); for (let a = 0; a <= 20; a++) { const q = a / 20 * 6.283, R = r * (1 + .09 * Math.abs(Math.sin(q * 2.5 + s * 9)) * 2); ctx.lineTo(x + R * Math.cos(q), y + R * .86 * Math.sin(q)); } ctx.fill(); ctx.globalAlpha *= 1.1; ctx.strokeStyle = '#8f857a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(x, y, r * .8, s * 6, s * 6 + 1.9); ctx.stroke(); } }
    else { ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < d.n; i++) { const s = h1(i * 3.7 + d.n), [x, y] = d.at((i + .5) / d.n), app = clamp((t - d.t0 - (d.grow || 0) * (i + .5) / d.n) / .5); if (!app) continue; const f = .5 + .5 * Math.sin(t * (2.1 + s * 2) + s * 20) * Math.cos(t * 1.3 + i); const R = d.r * (1.1 + .5 * f), g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,214,96,${(.2 + .3 * f) * on * app})`); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
        const u = (t * (.35 + .2 * s) + s) % 1, ex = x + (s - .5) * d.r * 1.6 + 4 * Math.sin(u * 7 + i), ey = y - d.r * (.2 + 1.5 * u); ctx.globalAlpha = on * app * (1 - u) * .95; ctx.fillStyle = i % 2 ? '#dc6a4c' : '#e9a23a'; ctx.beginPath(); ctx.arc(ex, ey, (1.7 - u) * (d.e || 1), 0, 7); ctx.fill(); } } }
  ctx.restore();
}
// ---- captions: a paper chip that wipes in, words after it
function chip(c, t, ST) {
  const u = clamp((t - c.t) / .16), o = clamp((c.t1 - t) / .1); ctx.font = '700 66px Caveat'; const w = ctx.measureText(c.text).width + 72, h = 102, wide = camAt(t).k < .8, x = (W - w) / 2, y = wide ? 1560 : 1392, first = c.first ? 1 - (1 - u) ** 3 : 1; ctx.save(); ctx.globalAlpha = c.last ? o : 1;
  const strip = (X, Y, col, s) => { ctx.fillStyle = col; ctx.beginPath(); const n = 26, R = i => (vn(i * .9, s) - .5) * 5; for (let i = 0; i <= n; i++) ctx.lineTo(X + w * first * i / n, Y + R(i)); for (let i = n; i >= 0; i--) ctx.lineTo(X + w * first * i / n, Y + h + R(i + 40)); ctx.closePath(); ctx.fill(); };
  strip(x + 9, y + 10, '#d8c7a8', c.i + 3); strip(x, y, '#fdf8ee', c.i + 9); ctx.globalAlpha *= clamp((t - c.t - (c.first ? .1 : 0)) / .1); ctx.fillStyle = '#3a2f28'; ctx.textAlign = 'center'; ctx.fillText(c.text, W / 2, y + 71); ctx.restore();
}
let ST, VG, PT; window.STILL = [];
async function init() {
  await Promise.all([document.fonts.load('700 60px Caveat', 'A?!…’'), document.fonts.load('500 60px Caveat', 'A'), loadGlyphs(), loadPhoto()]); ST = await loadStory(); const T = ST.T; ST.CAP.forEach((c, i) => { const p = ST.CAP[i - 1], n = ST.CAP[i + 1]; c.i = i; c.first = !p || c.t - p.t1 > .1; c.last = !n || n.t - c.t1 > .1; });
  window.STILL = STILLS(T); build(T, (id, i) => ST.CAP.filter(c => c.id === id)[i].t);
  PT = ctx.createPattern(paperTile(), 'repeat'); VG = document.createElement('canvas'); VG.width = W; VG.height = H; const g = VG.getContext('2d'), r = g.createRadialGradient(W / 2, H * .45, 700, W / 2, H * .5, 1250); r.addColorStop(0, 'rgba(110,80,50,0)'); r.addColorStop(1, 'rgba(110,80,50,.17)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
  window.DUR = ST.END; const off = Q.get('at');
  window.EV = [...Object.entries(T).map(([id, [t, d]]) => ({ type: 'vo', id, t, dur: d })), ...ST.CAP.map(c => ({ type: 'cap', t: c.t, t1: c.t1, text: c.text, id: c.id })), ...CAMK.filter(k => k[0] > 0).map(k => ({ type: 'cam', t: k[0], dur: k[5] })), ...MARKS.filter(m => m.t0 > -.5 && m.kind !== 'none').map(m => { const c = camAt(m.t0 + m.d / 2), p = m.nib ? toS(c, m.nib(.5)) : [540, 0]; return { type: 'mark', t: m.t0, dur: m.d, kind: m.kind, x: p[0] / W, len: m.len || 0, rows: m.rows || 0 }; })];
  window.EV.forEach(e => { for (const k in e) if (typeof e[k] === 'number') e[k] = +e[k].toFixed(3); }); window.READY = true;
}
window.TEXTS = t => (ST ? ST.CAP.filter(c => t >= c.t && t < c.t1).map(c => c.text) : []);
window.render = t => {
  if (Q.has('page')) { sync(t); cv.width = PW * 1.0; cv.height = PH; ctx.drawImage(page, 0, 0, PW, PH); return; }
  sync(t); const c = camAt(t); for (const [s0, d, a] of SHAKE) if (t > s0 && t < s0 + d) { const q = (1 - (t - s0) / d) ** 2 * a; c.x += q * Math.sin(t * 71); c.y += q * Math.cos(t * 83); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#eee4d3'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, cyOf(c)); ctx.rotate(c.a); ctx.scale(c.k / S, c.k / S); ctx.translate(-c.x * S, -c.y * S); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = c.k < 1.3 ? 'high' : 'medium'; ctx.fillStyle = PT; ctx.fillRect(c.x * S - 1800 * S / c.k, c.y * S - 2200 * S / c.k, 3600 * S / c.k, 4400 * S / c.k); ctx.drawImage(page, 0, 0); ctx.restore();
  living(t, c); ctx.save(); ctx.translate(W / 2, cyOf(c)); ctx.rotate(c.a); ctx.scale(c.k, c.k); ctx.translate(-c.x, -c.y); night(ctx, t, c, stylusAt(t)); live(ctx, t, c); ctx.restore();
  ctx.drawImage(VG, 0, 0); if (!Q.has('clean')) { stylus(t); const z = ST.CAP.find(q => t >= q.t && t < q.t1); if (z && z.id !== 'f5') chip(z, t, ST); }
};
init().catch(e => { console.error(e.stack); throw e; });
