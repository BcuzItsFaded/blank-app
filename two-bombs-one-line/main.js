import { buildPath, headAt, posAt } from './geom.js';
import { buildSegs, POS, BOTTOM } from './tree.js';
import { prepare, drawLine, drawBlots } from './ink.js';
import { makePaper, drawPaper, vignette, makeTooth, drawTooth } from './paper.js';
import { camAt, worldToScreen } from './cam.js';
import { penShadow } from './hands.js';
import { loadStory } from './story.js';
import { clamp, lerp, ss, vnoise } from '/core/lib.js';

const q = new URLSearchParams(location.search), cv = document.getElementById('c'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
for (const f of ['500 40px Caveat', '700 40px Caveat', '80px Sacramento']) await document.fonts.load(f);
const story = await loadStory(), { VO, CAP } = story, { segs, stops } = buildSegs(story);
const P = prepare(buildPath(segs), stops), paper = makePaper(), tooth = makeTooth(), DUR = +(story.END + 2.0).toFixed(2);
window.PATH = P;

// ---------- camera: one composed key pair per scene; the pull-back is the signature shot ----------
const Z = { hook: 4.3, home: 4.5, three: 4.5, portrait: 4.15, years: 4.4, shipyard: 4.5, hiroshima: 4.6, circle: 4.5, train: 5.2, illness: 4.9, clock: 5, poem: 5.4, dove: 4.6, listen: 4.6, others: 4.6, chair: 4.5, bandage: 4.8 };
const F = { train: .28, hook: .1, others: .1 }, ROLL = { dove: -2.5, train: 1.5, stair: -1.5, three: 1.2 };
const CAM = [];
for (const s of segs) {
  const n = s.id, p = POS[n]; if (!p) continue;
  const z = Z[n] || 4.7, y = p.g - 215 / z, lead = CAM.length ? .8 : 0, T0 = s.t[0] + lead, T1 = Math.max(s.t[1] + .1, T0 + .3), hold = stops.find(k => Math.abs(k.t - s.t[1]) < .02);
  CAM.push({ t: T0, x: p.cx, y, z, r: ROLL[n] || 0, f: F[n] ?? .05 });
  if (hold) CAM.push({ t: hold.t - .2, x: p.cx, y: p.g - 60, z: z * 1.03, r: 0, f: .05 }, { t: hold.t1 - .1, x: p.cx, y: p.g - 66, z: z * 1.13, r: 0, f: 0 });
  else CAM.push({ t: T1, x: p.cx, y, z: z * 1.035, r: ROLL[n] || 0, f: F[n] ?? .05 });
}
const g2 = VO.g2.t, last = CAM.at(-1), foot = (z, x = 0) => ({ x, y: BOTTOM - 470 / z, z, r: 0, f: 0 });   // the roots stand just above the captions
last.t = g2 - .3;
CAM.push({ t: g2 + 1.8, x: 60, y: BOTTOM - 330, z: 2.0, r: 0, f: .4 }, { t: VO.g3.t + VO.g3.d * .45, ...foot(.585) }, { t: VO.g6.t - .3, ...foot(.575) }, { t: VO.g6.t + 1.3, ...foot(1.45, 60) }, { t: VO.g6.t + VO.g6.d - .2, ...foot(1.5, 60) }, { t: VO.g7.t + 1.9, ...foot(.575) }, { t: DUR, ...foot(.585) });

function camFor(t) {
  const fixed = v => ({ cx: v[0], cy: v[1], k: v[2], r: 0, z: v[2] });
  if (q.get('cams')) { const L = q.get('cams').split(';'); return fixed(L[Math.min(L.length - 1, Math.floor(t))].split(',').map(Number)); }
  const c = camAt(P, CAM, t, W, H), u = ss((t - g2 - .8) / 1.6); c.cy = lerp(c.cy, BOTTOM - 470 / c.k, u); return c;   // in the pull-back the roots stay above the captions
}
// ---------- type ----------
const INK = 'rgba(29,26,23,';
function wrap(words, maxW) { const L = [[]]; let w = 0; const sp = ctx.measureText(' ').width; for (const x of words) { const m = ctx.measureText(x[0]).width; if (w + m > maxW && L.at(-1).length) { L.push([]); w = 0; } L.at(-1).push([x[0], x[1], w, m]); w += m + sp; } return L; }
function capLayout(c) {
  const wide = c.id[0] === 'g' && c.id !== 'g1', size = c.id === 'g7' ? 60 : 64, lh = size * 1.06, y0 = wide ? 1510 : 1392; ctx.font = `600 ${size}px Caveat`;
  // balanced lines: the narrowest width that keeps the same number of lines
  let mw = 900; const n = wrap(c.words, mw).length; while (mw > 380 && wrap(c.words, mw - 20).length === n) mw -= 20;
  return { L: wrap(c.words, mw), size, lh, y0 };
}
function endCard(c, t) {
  if (t < c.t0) return; const w = c.words, rows = [[w.slice(0, 1), 60, 600, 1505], [w.slice(1, 5), 96, 700, 1604], [w.slice(5), 56, 600, 1684]];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'left';
  for (const [ws, size, wt, y] of rows) { ctx.font = `${wt} ${size}px Caveat`; const s = ws.map(x => x[0]).join(' '), W1 = ctx.measureText(s).width, x0 = W / 2 - W1 / 2; let pre = '';
    for (const x of ws) { const u = ss(clamp((t - x[1] + .1) / .22)), a = x0 + ctx.measureText(pre).width, b = ctx.measureText(x[0]).width; if (u > 0) { ctx.save(); ctx.beginPath(); ctx.rect(a - 14, y - size, (b + 28) * u, size * 1.5); ctx.clip(); ctx.fillStyle = INK + '.92)'; ctx.fillText(x[0], a, y); ctx.restore(); } pre += x[0] + ' '; } }
  ctx.restore();
}
function caption(c, t) {
  if (c.id === 'g7') return endCard(c, t);
  if (t < c.t0 || t > c.t1 + .3) return;
  const { L, size, lh, y0 } = capLayout(c); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `600 ${size}px Caveat`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const out = 1 - clamp((t - c.t1) / .3);
  for (const pass of [0, 1]) L.forEach((ln, i) => {
    const lw = ln.at(-1)[2] + ln.at(-1)[3], x0 = W / 2 - lw / 2, y = y0 + i * lh;
    for (const [s, tw, x, w] of ln) { const u = clamp((t - tw + .1) / .22); if (u <= 0) continue; ctx.save(); ctx.globalAlpha = out; ctx.beginPath(); ctx.rect(x0 + x - 16, y - size, (w + 32) * ss(u), size * 1.5); ctx.clip();
      if (!pass) { ctx.strokeStyle = 'rgba(244,239,228,.92)'; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.strokeText(s, x0 + x, y); } else { ctx.fillStyle = INK + '.9)'; ctx.fillText(s, x0 + x, y); } ctx.restore(); }
  });
  ctx.restore();
}
function written(text, font, y, t0, t1, t, a = .9, dur = 1.1) {
  if (t < t0 || t > t1 + .5) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = font; ctx.textAlign = 'center'; const w = ctx.measureText(text).width;
  ctx.globalAlpha = 1 - clamp((t - t1) / .5); ctx.beginPath(); ctx.rect(W / 2 - w / 2 - 40, y - 150, (w + 80) * ss(clamp((t - t0) / dur)), 240); ctx.clip();
  ctx.strokeStyle = 'rgba(244,239,228,.9)'; ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.strokeText(text, W / 2, y); ctx.fillStyle = INK + a + ')'; ctx.fillText(text, W / 2, y); ctx.restore();
}
const TITLES = [
  ['WAIT RG… WHAT?! FACTS', '700 50px Caveat', 210, -.6, 3.0, .75, .5],
  ['Tsutomu Yamaguchi', '122px Sacramento', 300, VO.a4.t + VO.a4.d * .55, VO.a5.t + .9, .92, 1.3],
];

function render(t) {
  const cam = camFor(t), M = worldToScreen(cam, W, H), all = q.has('all'), head = all ? P.N - 1 : headAt(P, t);
  drawPaper(ctx, paper, cam, W, H);
  // the empty circles: the paper itself goes white
  for (const s of stops) { const u = all ? 1 : clamp((t - s.t) / .35); if (u <= 0) continue; const [x, y] = M(s.cx, s.cy), r = s.r * cam.k * 1.02, g = ctx.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, `rgba(255,255,255,${.95 * u})`); g.addColorStop(1, `rgba(255,255,255,${.55 * u})`); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
  drawLine(ctx, P, head, M, cam.k);
  drawBlots(ctx, P, all ? 1e9 : t, M, cam.k);
  drawTooth(ctx, tooth, cam, W, H); vignette(ctx, W, H);
  for (const s of stops) { const d = t - s.t; if (d >= 0 && d < 1.6 && !all) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${.62 * Math.min(1, d / .08) * (1 - ss(d / 1.6))})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (!all && t < P.T[P.N - 1] + .8) { const tip = M(...posAt(P, head)), lift = ss((t - P.T[P.N - 1]) / .8); penShadow(ctx, tip, [.56, .83], cam.k * .42, { lift, alpha: .8 * (1 - lift) }); }
  if (!q.has('nosub')) { CAP.forEach(c => caption(c, t)); TITLES.forEach(a => written(a[0], a[1], a[2], a[3], a[4], t, a[5], a[6])); }
}

// ---------- for the mixer ----------
function events() {
  const track = []; for (let t = 0; t <= DUR; t += .01) { const h = headAt(P, t), i = Math.floor(h), p = worldToScreen(camFor(t), W, H)(...posAt(P, h)), a = posAt(P, headAt(P, t - .01)), b = posAt(P, headAt(P, t + .01)); track.push([+t.toFixed(2), Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .02), +(p[0] / W).toFixed(3), +(P.DRY[i] || 0).toFixed(2)]); }
  return [{ t: 0, type: 'track', data: track }, ...stops.map(s => ({ t: s.t, type: 'stop', t1: s.t1 })), ...segs.map(s => ({ t: s.t[0], type: 'seg', id: s.id, t1: s.t[1] })), ...Object.entries(VO).map(([id, v]) => ({ t: v.t, type: 'vo', id, dur: v.d })), ...CAP.map(c => ({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }))];
}
window.DUR = DUR; window.EV = q.has('fast') ? [] : events(); window.render = render;
window.TEXTS = t => CAP.filter(c => t >= c.t0 && t <= c.t1).map(c => { const { L, lh, y0, size } = capLayout(c); return { id: 'cap ' + c.id, text: c.text, x0: 90, x1: 990, y0: y0 - size, y1: y0 + L.length * lh }; });
window.SC = segs.map(s => [s.id, +s.t[0].toFixed(2), +s.t[1].toFixed(2)]); if (q.has('log')) console.log(JSON.stringify(window.SC), DUR);
window.READY = true;
