// Krampus: The Dark Side of Christmas — a red paper-cut film. Everything is cut paper; the child is never harmed on screen.
import { PAL, canvas, piece, fill, cut, cutTaper, inset, trace, fillPaper, Pl, P, curve, rnd, paperShadow, noShadow } from './paper.js';
import { put, mul, T as Tm, S, R, ap } from './rig.js';
import { tuanhua } from './tuanhua.js';
import { mountainPiece, drawSnow } from './village.js';
import { beginLight, pool, lightRect, applyLight, glowWindow, bloom, E } from './light.js';
import { drawSubs, textPiece } from './hud.js';
import * as X from './pieces.js';
import { makeCast, drawFigure } from './cast.js';
import { poseWalk, poseIdle } from './puppet.js';
import { makeKrampus, drawKrampus, kWalk, kIdle, kStandTall, sackPiece, birchPiece, chainLink, maskPiece, coalPiece, stockingPiece } from './krampus.js';
import { sawEdge, sawRow, taper, swirl, crescentRows } from './motifs.js';
import { clamp, lerp, seg, ss, eio, eo, ei, track } from '/core/lib.js';
import { DUR, VO, T, SC } from './story.js';

const cv = document.getElementById('cv'), g = cv.getContext('2d');
for (const f of ['600 40px "Fraunces"', '700 40px "Fraunces"', '800 40px "Fraunces"']) await document.fonts.load(f);
const W = 1920, H = 1080, GROUND = 905;
const qs = new URLSearchParams(location.search);
let DURS = {}; try { const r = await fetch('voices/dur.json'); if (r.ok) DURS = await r.json(); } catch (e) { }
const st = t => Math.floor(t * 12) / 12;
const cam = (x, y, z) => [z, 0, 0, z, 960 - x * z, 540 - y * z];
const C0 = [1, 0, 0, 1, 0, 0];
const ssd = (t, a, b) => ss(seg(t, a, b));
const mk = (x, y, s = 1, r = 0) => mul(Tm(x, y), mul(R(r), S(s < 0 ? -s : s, Math.abs(s)) .map((v, i) => i === 0 && s < 0 ? -v : v)));
const F = a => -a;
const [OCc, OC] = canvas(W, H);

// ---------------- subtitle cues ----------------
const LINES = await (await fetch('lines.json')).json();
function chunks(text, max = 58) {
  const parts = text.match(/[^,.;:]+[,.;:]?\s*/g) || [text], out = []; let cur = '';
  for (const p of parts) { if ((cur + p).trim().length > max && cur) { out.push(cur.trim()); cur = p; } else cur += p; }
  if (cur.trim()) out.push(cur.trim());
  for (let i = 0; i < out.length; i++) while (out[i].length > max) { const cut = out[i].lastIndexOf(' ', Math.ceil(out[i].length / Math.ceil(out[i].length / max))); const k = cut > 10 ? cut : out[i].indexOf(' ', 20); out.splice(i + 1, 0, out[i].slice(k + 1)); out[i] = out[i].slice(0, k); }
  for (let i = 0; i < out.length - 1; i++) if (out[i].length < 16) { out[i + 1] = out[i] + ' ' + out[i + 1]; out.splice(i, 1); i--; }
  return out;
}
export const CUES = [];
VO.forEach((v, i) => {
  const L = LINES.find(l => l.id === v.id), d = DURS[v.id] || 3, ch = chunks(L.sub || L.text), tot = ch.reduce((s, c) => s + c.length + 6, 0);
  let a = v.t; const end = Math.min(v.t + Math.max(1.8, d + .6), (VO[i + 1] ? VO[i + 1].t - .1 : DUR));
  ch.forEach((c, k) => { const dur = (c.length + 6) / tot * d, last = k === ch.length - 1; CUES.push({ t0: a - .05, t1: last ? end : a + dur, text: c }); a += dur; });
});
window.SUBS = CUES;

// ---------------- small helpers ----------------
function glow(x, y, r, col, a = 1, gg = g) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalCompositeOperation = 'lighter'; gg.globalAlpha = a; const gr = gg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = gr; gg.fillRect(x - r, y - r, 2 * r, 2 * r); gg.restore(); }
function wash(gg, a, col = '0,0,10') { if (a <= 0) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(${col},${a})`; gg.fillRect(0, 0, W, H); gg.restore(); }
const bg = (gg, kind, C = [1.6, 0, 0, 1.6, 0, 0]) => { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); fillPaper(gg, kind, 0, 0, W, H, C); gg.restore(); };
function shakeOf(t, t0, amp = 10, len = .5) { const u = t - t0; return u < 0 || u > len ? 0 : amp * Math.exp(-u * 9) * Math.sin(u * 70); }
const tm = (s, size, wt, col, seed) => textPiece(s, size, wt, col, 'Fraunces', seed);
function word(gg, s, size, col, cx, y, t, t0, o = {}) {        // cut letters that pop in one by one at 12 fps; returns total width
  const key = s + size + col, ps = (word.c = word.c || {})[key] || (word.c[key] = [...s].map((ch, i) => ch === ' ' ? null : tm(ch, size, o.wt || 800, col, 40 + i)));
  const adv = ps.map(p => p ? p.w - 20 + 4 : size * .3), tot = adv.reduce((a, b) => a + b, 0); let x = cx - tot / 2;
  ps.forEach((p, i) => { if (p) { const q = st(t - t0 - i * (o.gap ?? .07)); if (q >= 0) { const sc = q < .09 ? 1.16 : 1; put(gg, p, [sc, 0, 0, sc, x + (1 - sc) * p.w / 2, y - (sc - 1) * p.h / 2 + (o.dy || 0)], { shadow: o.shadow ?? 1.2, alpha: o.alpha }); } } x += adv[i]; });
  return tot;
}
function tagPiece(text, col = PAL.red, size = 46) {
  const key = text + col + size; if (tagPiece.c?.[key]) return tagPiece.c[key]; tagPiece.c = tagPiece.c || {};
  const [m, mg] = canvas(10, 10); mg.font = `800 ${size}px "Fraunces"`; const w = Math.ceil(mg.measureText(text).width) + 74, h = size + 38;
  return tagPiece.c[key] = piece([-w / 2 - 8, -h / 2 - 8, w / 2 + 8, h / 2 + 8], g => {
    const o = Pl([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - 18, 0], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 + 18, 0]], true, .35, 7); fill(g, q => trace(q, o), col); inset(g, o, 3.4, 1.4, col);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.font = `800 ${size}px "Fraunces"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore();
  }, { seed: 7, col, ss: 1.4 });
}
function tag(gg, text, x, y, t, t0, o = {}) {      // tag + leader line to an anchor
  const q = st(t - t0); if (q < 0) return; const sc = q < .09 ? 1.22 : q < .18 ? 1.07 : 1;
  if (o.to) { const [ax, ay] = o.to, u = eo(seg(q, 0, .25)); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.line || PAL.red; gg.lineWidth = 4; gg.shadowColor = 'rgba(40,6,10,.35)'; gg.shadowBlur = 4; gg.shadowOffsetY = 3; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(lerp(x, ax, u), lerp(y, ay, u)); gg.stroke(); gg.fillStyle = o.line || PAL.red; if (u > .95) { gg.beginPath(); gg.arc(ax, ay, 9, 0, 7); gg.fill(); } gg.restore(); }
  put(gg, tagPiece(text, o.col || PAL.red, o.size || 46), mk(x, y, sc, o.rot || 0), { shadow: 1.2 });
}
function chainDraw(gg, pts, s = 1, t = 0, alpha) {           // links along a polyline (alternating flat and edge-on)
  let acc = 0, i = 0; const step = 21 * s;
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    for (; acc < L; acc += step, i++) { const u = acc / L, x = lerp(x0, x1, u), y = lerp(y0, y1, u); put(gg, K.link, mul(Tm(x, y), mul(R(a), S(s, i % 2 ? s * .55 : s))), { shadow: .9, alpha }); }
    acc -= L;
  }
}

// ---------------- the kit ----------------
const K = {};
function firPiece(h = 300, col = '#1b2748', seed = 3) {
  const w = h * .62;
  return piece([-w / 2 - 10, -h - 10, w / 2 + 10, 14], g => {
    const tiers = 5; for (let i = 0; i < tiers; i++) { const y0 = -h * (i / tiers), y1 = -h * ((i + 1.5) / tiers), ww = w / 2 * (1 - i / (tiers + .6)); fill(g, q => trace(q, sawEdge([[-ww, y0], [0, y1]], 8, 16, 1, .5, seed + i).concat(sawEdge([[0, y1], [ww, y0]], 8, 16, 1, .5, seed + i + 9)).concat([[ww, y0]])), col); }
    fill(g, q => q.rect(-7, -12, 14, 26), col);
  }, { seed, col });
}
function kit() {
  if (K.done) return K; K.done = 1;
  K.k = makeKrampus({ col: '#6b0d22' }); K.kd = makeKrampus({ col: '#4a0a1a', seed: 92 }); K.kb = makeKrampus({ col: '#5a2418', seed: 93 }); K.kg = makeKrampus({ col: '#2a1220', seed: 94 });
  K.pMan = makeCast('man'); K.pWom = makeCast('woman'); K.pBish = makeCast('bishop'); K.pKid = makeCast('woman', { col: '#c8281f', seed: 77 });
  K.sack = sackPiece(); K.sackF = sackPiece({ full: 1.5 }); K.birch = birchPiece(); K.link = chainLink('#8d94b8'); K.coal = coalPiece(); K.stock = stockingPiece();
  K.masks = [maskPiece({ col: '#a07a4c', seed: 12 }), maskPiece({ col: '#6e4a2c', seed: 14 }), maskPiece({ col: '#b89258', seed: 17 })];
  K.far = mountainPiece({ w: 6400, col: '#1f2a55', seed: 81, hs: 1.25 }); K.mid = mountainPiece({ w: 6400, col: '#29356e', seed: 84, hs: .85 });
  K.farR = mountainPiece({ w: 6400, col: '#dccb9f', seed: 81, hs: 1.25 }); K.midR = mountainPiece({ w: 6400, col: '#c9b486', seed: 84, hs: .85 });
  K.chalets = [0, 1, 2, 3, 4, 5, 6].map(i => X.suburbHouse({ w: 330 + (i % 3) * 40, h: 176 + (i % 2) * 14, rh: 200, col: '#35457f', seed: 40 + i, wins: [{ x: -80, y: -100, w: 70, h: 66 }, { x: 80, y: -100, w: 70, h: 66 }] }));
  K.firs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => firPiece(260 + (i % 3) * 70, '#16213f', 5 + i));
  K.snowGround = piece([-3400, -40, 3400, 1300], q => {
    const top = []; for (let x = -3400; x <= 3400; x += 22) top.push([x, -10 + 7 * Math.sin(x * .011) + 4 * Math.sin(x * .031)]);
    fill(q, qq => trace(qq, [...sawEdge(top, 9, 30, -1, .5, 4), [3400, 1300], [-3400, 1300]]), '#cfd6ee');
    for (let x = -3400; x < 3400; x += 140) crescentRows(q, x, 40, x + 90, 100, 16, 3, 0, .7);
  }, { ss: 1, col: '#cfd6ee', seed: 5 });
  K.floor = piece([-1500, -10, 1500, 330], q => {
    const top = []; for (let x = -1500; x <= 1500; x += 30) top.push([x, 0]);
    fill(q, qq => trace(qq, [...sawEdge(top, 5, 40, -1, .4, 6), [1500, 330], [-1500, 330]]), '#0f1430');
    for (let y = 40; y < 320; y += 62) cutTaper(q, [[-1500, y], [0, y + 3], [1500, y]], 2.6);
    for (let x = -1480; x < 1500; x += 230) cutTaper(q, [[x, 0], [x + 40, 330]], 2.2);
  }, { ss: 1, col: '#0f1430', seed: 6 });
  K.moon = piece([-90, -90, 90, 90], q => { fill(q, qq => qq.arc(0, 0, 70, 0, 7), '#f2e8d0'); taper(q, [[-52, -18], [-44, -38], [-26, -54]], 2.6); taper(q, [[14, 52], [34, 42], [50, 22]], 2.6); }, { ss: 1.6, col: '#f2e8d0' });
  K.winF = piece([-180, -230, 180, 230], q => {          // a window frame: the panes are holes
    fill(q, qq => qq.rect(-160, -210, 320, 420), '#2f3a72'); inset(q, [[-160, -210], [160, -210], [160, 210], [-160, 210]], 5, 2, '#2f3a72');
    cut(q, qq => { for (const [x, y] of [[-76, -100], [76, -100], [-76, 100], [76, 100]]) qq.rect(x - 64, y - 90, 128, 180); });
    fill(q, qq => qq.rect(-186, 200, 372, 22), '#2f3a72');
  }, { ss: 1.2, col: '#2f3a72', seed: 9 });
  K.doorP = piece([-130, -560, 130, 20], q => {
    const o = Pl([[-120, -540], [120, -540], [120, 0], [-120, 0]], true, .5, 3); fill(q, qq => trace(qq, o), '#7e1424'); inset(q, o, 5, 2, '#7e1424');
    for (const [x, y, w, h] of [[-62, -460, 100, 160], [62, -460, 100, 160], [-62, -250, 100, 200], [62, -250, 100, 200]]) cutTaper(q, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]], 3.4);
    cut(q, qq => qq.arc(90, -230, 9, 0, 7)); swirl(q, 0, -500, 10, 1.4, 2.6, 0, 1);
  }, { ss: 1.4, col: '#7e1424', seed: 3 });
  K.bed = piece([-420, -190, 420, 130], q => {
    fill(q, qq => qq.rect(-400, -60, 800, 70), '#2f3a72'); fill(q, qq => qq.rect(-400, -190, 36, 250), '#2f3a72'); fill(q, qq => qq.rect(364, -110, 36, 170), '#2f3a72');
    fill(q, qq => qq.rect(-380, 10, 26, 100), '#2f3a72'); fill(q, qq => qq.rect(354, 10, 26, 100), '#2f3a72');
    for (let x = -330; x < 340; x += 60) cut(q, qq => { qq.moveTo(x, -34); qq.arc(x, -34, 9, 0, 7); });
    fill(q, qq => qq.rect(-398, -90, 70, 20), '#efe2c0');
  }, { ss: 1.2, col: '#2f3a72', seed: 11 });
  K.blanket = piece([-300, -90, 300, 120], q => {
    const top = [[-290, -20], [-200, -52], [-60, -58], [120, -50], [270, -30], [290, 40], [290, 60], [-290, 60]];
    const o = P(top, true, .5, 5); fill(q, qq => trace(qq, o), PAL.red); inset(q, o, 4, 1.6, PAL.red);
    sawRow(q, curve([[-280, 40], [0, 44], [280, 40]], false, 2), 14, 8, 1, .8); crescentRows(q, -260, -30, 240, 10, 16, 3, 0, .7);
    taper(q, [[-100, -50], [-110, -10], [-100, 20]], 2.6);
  }, { ss: 1.2, col: PAL.red, seed: 13 });
  K.pillow = piece([-80, -40, 80, 40], q => { const o = P([[-70, 10], [-60, -26], [60, -26], [72, 10], [40, 24], [-40, 24]], true, .6, 3); fill(q, qq => trace(qq, o), '#efe2c0'); inset(q, o, 4, 1.6, '#efe2c0'); taper(q, [[-40, -6], [0, -2], [38, -6]], 2.2); }, { ss: 1.6, col: '#efe2c0' });
  K.flames = [X.flame(90, 240, 1, '#e8662a'), X.flame(70, 170, 2, '#d2201f'), X.flame(110, 320, 3, '#f09a30'), X.flame(80, 200, 4, '#d2201f')];
  K.fire = [X.flame(90, 240, 6, '#ee8a2c'), X.flame(70, 170, 7, '#d2401f'), X.flame(110, 320, 8, '#f6b23a')];
  K.cal = X.calendar(); K.bell = X.bellCut(); K.stamp = X.stampRing();
  K.flower = tuanhua(1.2);
  K.shoe = piece([-40, -50, 50, 30], q => { const o = P([[-30, -42], [-8, -44], [-4, -20], [28, -8], [40, 8], [36, 22], [-32, 22]], true, .5, 5); fill(q, qq => trace(qq, o), '#8a3a2a'); inset(q, o, 3.4, 1.4, '#8a3a2a'); taper(q, [[-26, 10], [30, 10]], 2.2); cut(q, qq => { qq.ellipse(-20, -32, 6, 3, 0, 0, 7); }); }, { ss: 2, col: '#8a3a2a', seed: 5 });
  K.parcel = X.parcel(); K.foot = X.foot();
  return K;
}
kit();
K.staff = piece([-60, -380, 60, 130], q => {
  fill(q, qq => qq.rect(-4, -330, 8, 450), '#d9a93f'); fill(q, qq => trace(qq, curve([[0, -330], [30, -372], [60, -340], [44, -300], [20, -318], [34, -340], [14, -352], [-2, -330]], true, 2)), '#d9a93f');
  cut(q, qq => qq.arc(28, -332, 6, 0, 7)); taper(q, [[0, -120], [0, 40]], 1.6);
}, { ss: 1.6, col: '#d9a93f', seed: 2 });
function stampPiece(a, b) {
  return piece([-300, -120, 300, 120], q => {
    const o = Pl([[-280, -100], [280, -100], [280, 100], [-280, 100]], true, .8, 9); fill(q, qq => trace(qq, o), PAL.red);
    cutTaper(q, [[-262, -82], [262, -82], [262, 82], [-262, 82], [-262, -82]], 4);
    q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 92px "Fraunces"'; q.fillText(a, 0, -8); q.font = '700 32px "Fraunces"'; q.fillText(b, 0, 58); q.restore();
  }, { ss: 1.4, col: PAL.red, seed: 21 });
}
K.folk = stampPiece('FOLKLORE', 'NO EVIDENCE IT IS REAL');

// ---------------- the bedroom ----------------
const CH = { x: 1094, y: 702, s: 1.7 }, DX = 1580;        // the child's hip pivot
function room(g, C, t, o = {}) {
  bg(g, 'indigo', C);
  const z = C[0], P2 = (x, y) => ap(C, [x, y]);
  // window: cold pane, moon, snow dots, then the frame (the panes are holes)
  const wm = mul(C, Tm(300, 390));
  g.save(); g.setTransform(...wm); g.fillStyle = '#5e72b8'; g.fillRect(-160, -210, 320, 420); g.restore();
  put(g, K.moon, mul(wm, mk(40, -70, 1)), { shadow: 0 });
  g.save(); g.setTransform(...wm); g.beginPath(); g.rect(-160, -210, 320, 420); g.clip(); g.fillStyle = '#f3ead4';
  for (let k = 0; k < 26; k++) { const x = -170 + ((rnd(k, 3) * 340 + Math.sin(st(t) * .9 + k) * 12) % 340), y = -220 + ((rnd(k, 4) * 440 + st(t) * 40) % 440); g.beginPath(); g.arc(x, y, 2.4 + rnd(k, 5) * 2, 0, 7); g.fill(); }
  g.restore();
  put(g, K.winF, wm, { shadow: 1 });
  // the hallway light behind the door, the door itself
  const open = o.open || 0, dx = DX, dy = 860;
  g.save(); g.setTransform(...C);
  const gr = g.createLinearGradient(0, 320, 0, 870); gr.addColorStop(0, '#e6ecff'); gr.addColorStop(1, '#8a98d8'); g.fillStyle = gr; g.fillRect(dx, 320, 240, 548); g.restore();
  put(g, K.floor, mul(C, Tm(960, 860)), { shadow: .8 });
  if (open > .02) {                     // the cold wedge of light across the floor
    g.save(); g.setTransform(...C); const w = g.createLinearGradient(1700, 0, 700, 0); w.addColorStop(0, `rgba(190,205,255,${.5 * open})`); w.addColorStop(1, 'rgba(190,205,255,0)'); g.fillStyle = w;
    g.beginPath(); g.moveTo(dx, 868); g.lineTo(dx + 240, 868); g.lineTo(dx - 700, 1010); g.lineTo(dx - 900, 930); g.closePath(); g.fill(); g.restore();
  }
  if (o.slit != null && open <= .02) { g.save(); g.setTransform(...C); g.fillStyle = `rgba(190,205,255,${.35 * o.slit})`; g.beginPath(); g.moveTo(dx + 6, 862); g.lineTo(dx + 234, 862); g.lineTo(dx + 140, 940); g.lineTo(dx - 200, 940); g.closePath(); g.fill(); g.restore(); }
  const a = open * 1.35, sx = Math.cos(a), sk = Math.sin(a) * .06;
  put(g, K.doorP, mul(C, mul([sx, 0, 0, 1 + sk * 1.2, dx, dy - 6], Tm(120, 0))), { shadow: 1.1 });
  g.save(); g.setTransform(...C); g.fillStyle = '#d9a93f'; g.restore();
  if (o.slitBlobs) for (const [x, w] of o.slitBlobs) { g.save(); g.setTransform(...C); g.fillStyle = 'rgba(8,10,24,.92)'; g.fillRect(x, 856, w, 12); g.restore(); }
  if (o.links) for (const [x, y, ang, a2] of o.links) put(g, K.link, mul(C, mul(Tm(x, y), mul(R(ang), S(.9)))), { shadow: 0, alpha: a2, filter: 'brightness(0)' });
  // a shadow of the visitor on the wall
  if (o.shadow) {
    const { x, s, a: al } = o.shadow; g.save(); g.beginPath(); g.rect(0, 0, W, ap(C, [0, 850])[1]); g.clip();
    drawKrampus(g, K.k, mul(C, mk(x, 880, -s, 0)), kStandTall(st(t) * 1.3), { shadow: 0, alpha: al, filter: 'brightness(0) blur(3px)' }); g.restore();
  }
  // the bed and the child
  put(g, K.bed, mul(C, mul(Tm(1020, 800), S(1.2))), { shadow: 1.1 });
  const c = o.child || { ang: -1.52, expr: 'sleep' };
  put(g, K.pillow, mul(C, mul(Tm(704, 708), S(1.3))), { shadow: .9 });
  const ts = st(t), pose = { ...poseIdle(ts), sF: F(.1), eF: F(.15) };
  if (c.pose) Object.assign(pose, c.pose);
  const M = mul(C, mul(Tm(CH.x, CH.y), mul(R(c.ang), mul(Tm(0, 96 * CH.s), S(CH.s)))));
  g.save(); g.beginPath(); g.rect(0, 0, W, ap(C, [0, 758])[1]); g.clip(); drawFigure(g, K.pKid, M, pose, { shadow: 1, expr: c.expr }); g.restore();
  put(g, K.blanket, mul(C, mul(Tm(c.blanketX ?? 1285, 756), S(.84, 1.15))), { shadow: 1.1 });
  // vignette
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const vg = g.createRadialGradient(960, 540, 300, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,12,0)'); vg.addColorStop(1, `rgba(0,0,12,${o.vig ?? .55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
}
const bedCam = t => cam(1050, 560, 1 + .07 * ssd(t, 3.5, 16.6));
function sceneBedroom1(g, t) {
  const C = bedCam(t), wk = ssd(t, T.wake, T.wake + .5);
  const blobs = T.steps.map((s, i) => [s, i]).filter(([s]) => t > s && t < s + .55).map(([s, i]) => [DX + 20 + (i % 2) * 90 + (t - s) * 120, 70]);
  const slit = .5 + .5 * ssd(t, 4.6, 5.6);
  const shot = { x: lerp(1700, 1200, eio(seg(t, T.shadow, T.wake + 2.4))), s: lerp(.9, 3.0, eio(seg(t, T.shadow, T.wake + 2.4))), a: .6 * ssd(t, T.shadow, T.shadow + 1.2) };
  room(g, C, t, { slit, slitBlobs: blobs, shadow: t > T.shadow ? shot : null, child: { ang: lerp(-1.52, -1.0, wk), expr: wk > .5 ? 'scared' : 'sleep', pose: wk > .5 ? { sF: F(.9), eF: F(1.7), sB: F(.8), eB: F(1.6), head: -.1 } : null }, vig: .55 + .15 * ssd(t, T.shadow, T.wake) });
  wash(g, .1 * (1 - ssd(t, 3.5, 6)));
}
function sceneTitle(g, t) {
  bg(g, 'ink');
  const sway = Math.sin(st(t) * 1.4) * .02, M = mul(Tm(1450, 1040), mul(R(sway), S(4.4)));
  const eye = ap(M, [36, -54]), pop = ssd(t, .4, 1.1);
  glow(1500, 600, 1000, 'rgba(120,16,34,1)', .45 * pop);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = pop; g.fillStyle = '#f1a431'; g.beginPath(); g.ellipse(eye[0], eye[1], 118, 84, -.1, 0, 7); g.fill(); g.restore();
  glow(eye[0], eye[1], 440, 'rgba(255,170,60,1)', .5 * pop);
  put(g, K.k.head('wide'), M, { shadow: 1.4, alpha: pop });
  word(g, 'KRAMPUS', 200, PAL.red, 590, 310, t, 1.0, { gap: .1, shadow: 1.6 });
  const s2 = tm('THE DARK SIDE OF CHRISTMAS', 54, 700, '#e6dcc0', 77), q = st(t - 2.4);
  if (q >= 0) put(g, s2, [1, 0, 0, 1, 590 - s2.w / 2, 570], { shadow: 1.1, alpha: Math.min(1, q * 4) });
}

// ---------------- the specimen sheet ----------------
function sheet(g, t, C, kind = 'rice') { bg(g, kind, C); }
function sceneSpecimen(g, t) {
  bg(g, 'rice'); const u = t - 16.6;
  put(g, K.farR, mul(C0, Tm(3200 - 1100 + u * 6, 690)), { shadow: .6 }); put(g, K.midR, mul(C0, Tm(3200 - 1500 + u * 10, 790)), { shadow: .6 });
  const kx = lerp(-260, 780, eo(seg(t, 16.8, 20.2))), walking = t < 20.2, ts = st(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b79e6c'; g.fillRect(0, 905, W, 175); g.restore();
  const M = mk(kx, 935, 2.15), pose = walking ? kWalk(ts, { hz: .95 }) : kIdle(ts);
  const r = drawKrampus(g, K.k, M, pose, { shadow: 1.3 });
  const Ms = r.Ms;
  const popT = st(t - T.pop); if (popT >= 0 && popT < .9) { const k = popT < .09 ? 1.25 : 1; }
  tag(g, 'KRAMPUS', 1500, 190, t, T.pop, { size: 72 });
  tag(g, 'HORNS', 330, 230, t, T.tagHorns, { to: ap(Ms.head, [14, -214]) });
  tag(g, 'FUR', 300, 520, t, T.tagFur, { to: ap(Ms.torso, [-50, -80]) });
  tag(g, 'HOOVES', 1400, 800, t, T.tagHoof, { to: ap(Ms.hfF, [20, 14]) });
  tag(g, 'LONG TONGUE', 1470, 520, t, T.tagTongue, { to: ap(Ms.tongue, [12, 140]) });
}

// ---------------- Saint Nicholas and Krampus ----------------
function sceneVersus(g, t) {
  const u = t - 35.2, ts = st(t);
  bg(g, 'rice');
  const slide = eo(seg(u, 0, .6));
  // the right half: a darker sheet cut with a sawtooth edge
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); const ex = lerp(W, 980, slide), edge = sawEdge([[ex, -20], [ex, H + 20]], 22, 40, -1, .6, 3);
  g.moveTo(W + 40, -20); g.lineTo(ex, -20); for (const p of edge) g.lineTo(p[0], p[1]); g.lineTo(ex, H + 20); g.lineTo(W + 40, H + 20); g.closePath(); g.clip();
  fillPaper(g, 'ink', 0, 0, W, H, [1.6, 0, 0, 1.6, 0, 0]); glow(1450, 600, 700, 'rgba(60,70,150,1)', .5); g.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b79e6c'; g.fillRect(0, 905, 980, 175); g.fillStyle = '#10152e'; g.fillRect(990, 905, W - 990, 175); g.restore();
  // left: Nicholas gives a gift
  const give = ssd(t, 36.2, 37.6);
  const nr = drawFigure(g, K.pBish, mk(380, 950, 2.2, 0), { ...poseIdle(ts), sF: F(.5 + .6 * give), eF: F(.4), head: .04 }, { shadow: 1.2, expr: 'smile' });
  put(g, K.parcel, mk(lerp(nr.hand[0] + 10, 760, give), lerp(nr.hand[1] + 20, 880, give), .8, 0), { shadow: .9 });
  drawFigure(g, K.pKid, mk(770, 950, -1.7, 0), { ...poseIdle(ts), sF: F(.9 * give), eF: F(.3) }, { shadow: 1, expr: 'smile' });
  tag(g, 'REWARD', 600, 110, t, 36.0, { size: 56 });
  // right: Krampus raises the rod over a cowering child
  const strike = ssd(t, T.strike - .12, T.strike + .08), back = ssd(t, 37.4, 38.2);
  const raise = ssd(t, 36.8, 38.2) * (1 - strike) + strike * .0;
  const kp = { ...kStandTall(ts), sF: lerp(-.2, -2.5, ssd(t, 36.6, 38.2)) + strike * 1.5, eF: -.35 + strike * -.3, handF: 'grab', expr: 'wide', lean: .12 + .1 * strike };
  const kr = drawKrampus(g, K.k, mk(1770, 945, -1.85, 0), kp, { shadow: 1.2 });
  const ang = -(.1 + 1.2 * strike) * -1;
  put(g, K.birch, mul(Tm(kr.handF[0], kr.handF[1] + 30), mul(R(-.55 - .6 * strike), S(-1.6, 1.6))), { shadow: 1 });
  const cow = ssd(t, 37.4, 38.4);
  drawFigure(g, K.pKid, mk(1040, 950, 1.7, 0), { ...poseIdle(ts), lean: -.22 * cow, head: .5 * cow, sF: F(.3 + 1.0 * cow), eF: F(1.9 * cow), sB: F(.9 * cow), eB: F(1.8 * cow), kneeF: .6 * cow, kneeB: .5 * cow }, { shadow: 1, expr: 'scared' });
  tag(g, 'PUNISHMENT', 1270, 110, t, 36.9, { size: 56 });
}
// ---------------- birch, chains, sack ----------------
function sceneProps(g, t) {
  bg(g, 'rice');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b79e6c'; g.fillRect(0, 905, W, 175); g.restore();
  const xs = [460, 960, 1460], ts = T.props, sc = 1.0;
  const drop = (t0, f) => { const u = t - t0; if (u < 0) return null; const e = u < .22 ? ei(u / .22) : 1; return { dy: -700 * (1 - e) + (u > .22 ? -Math.max(0, 22 * Math.exp(-(u - .22) * 6) * Math.sin((u - .22) * 22)) : 0), u }; };
  let d = drop(ts[0]); if (d) { put(g, K.birch, mk(xs[0], 905 + d.dy, 2.9, .04), { shadow: 1.4 }); tag(g, 'BIRCH RODS', xs[0], 330, t, ts[0] + .35, { size: 40 }); }
  d = drop(ts[1]);
  if (d) {      // a hanging chain that swings and rattles
    const sw = Math.sin(d.u * 9) * Math.exp(-d.u * 1.6) * .22, pts = []; for (let i = 0; i <= 16; i++) { const a = sw * (i / 16); pts.push([xs[1] + Math.sin(a) * i * 26 + (i > 12 ? (i - 12) * 6 : 0), 120 + d.dy * 0 + (d.u < .22 ? -700 * (1 - ei(d.u / .22)) : 0) + Math.cos(a) * i * 40]); }
    chainDraw(g, pts, 1.9, t); tag(g, 'CHAINS', xs[1], 830, t, ts[1] + .35, { size: 40 });
  }
  d = drop(ts[2]); if (d) { const wob = Math.sin(d.u * 11) * .06 * Math.exp(-d.u * 2); put(g, K.sack, mul(Tm(xs[2], 905 + d.dy - 118 * 1.7 * .0 + 0), mul(Tm(0, -90 * 1.7), mul(R(wob), S(1.7)))), { shadow: 1.4 }); tag(g, 'A LARGE SACK', xs[2], 330, t, ts[2] + .35, { size: 40 }); }
}
// ---------------- the sack ----------------
function sceneSack(g, t) {
  bg(g, 'ink'); const u = t - 46.6;
  const hell = ssd(t, T.hellOn, T.hellOn + 1.4);
  glow(1300, 1000, 900, 'rgba(210,60,20,1)', .55 * hell);
  const ts = st(t);
  // flames rising along the bottom edge
  const rise = hell;
  for (let i = 0; i < 9; i++) { const f = K.flames[i % 4], k = rise * (.7 + .3 * Math.sin(ts * 9 + i * 2)); put(g, f, mk(760 + i * 140, 1120 - 330 * k * (.7 + (i % 3) * .2), 1.6, Math.sin(ts * 7 + i) * .05), { shadow: 0, alpha: Math.min(1, rise * 1.5) }); }
  const dropT = ssd(t, T.sackDrop - .4, T.sackDrop + .5);
  const kx = lerp(-200, 560, eo(seg(t, 46.6, 49.0)));
  const sw = ssd(t, 47.6, 48.6);
  const pose = { ...kStandTall(ts), sF: lerp(-.3, -.6, sw) - .3 * dropT, eF: -.25, handF: 'grab' };
  const kr = drawKrampus(g, K.k, mk(kx, 925, 1.85, 0), t < 49 ? { ...kWalk(ts, { hz: .9 }), ...(t > 47.8 ? pose : {}) } : pose, { shadow: 1.4 });
  const w = Math.sin(ts * 14) * .05 * (1 - dropT);
  const hx = kr.handF[0], hy = kr.handF[1];
  const fall = ei(seg(t, T.sackDrop, T.sackDrop + .7));
  put(g, K.sackF, mul(Tm(hx + 30 + fall * 520, hy + 215 + fall * 700), mul(R(w + fall * 1.2), S(1.7))), { shadow: 1.3 });
  if (t > 49.4) { const su = t - 49.4; put(g, K.shoe, mk(hx + 70 + su * 70, hy + 150 + Math.min(1, su) * 260 * su, 1.3, su * 3), { shadow: 1, alpha: 1 - ssd(t, 50.6, 51.1) }); }
  glow(1300, 1020, 600, 'rgba(255,140,40,1)', .5 * hell);
}
// ---------------- the calendar ----------------
function sceneCalendar(g, t) {
  bg(g, 'ink'); const u = t - 53.4, ent = eo(seg(u, 0, .7));
  glow(620, 540, 700, 'rgba(90,70,120,1)', .35);
  const cm = mk(lerp(-260, 560, ent), 500, 2.5, -.03 * (1 - ent));
  g.save(); g.setTransform(...cm); g.fillStyle = PAL.red; const hl = ssd(t, 54.0, 54.6); g.globalAlpha = hl; g.fillRect(-112 + 4 * 34 - 15, -90 + 46 - 18, 30, 36); g.restore();
  put(g, K.cal, cm, { shadow: 1.5 });
  const sw = Math.sin(st(t) * 9) * .35 * Math.exp(-(t - T.bell) * 1.1) * (t > T.bell ? 1 : 0);
  put(g, K.bell, mul(Tm(1500, 120), mul(R(sw), mul(Tm(0, 90), S(1.8)))), { shadow: 1.2 });
  const st2 = ['KRAM', 'PUS', 'NACHT']; let y = 780; const sz = 180, xs = [1210, 1470, 1620];
  word(g, 'KRAMPUS', 150, PAL.red, 1380, 330, t, T.nacht[0], { gap: .1, shadow: 1.4 }); word(g, 'NACHT', 150, '#e6dcc0', 1480, 520, t, T.nacht[2], { gap: .1, shadow: 1.4 });
  tag(g, 'DECEMBER 5', 1400, 790, t, 54.0, { size: 52, col: '#d9a93f' });
}
// ---------------- the masks ----------------
function sceneMasks(g, t) {
  bg(g, 'ink'); const u = t - 59, ts = st(t);
  glow(900, 400, 800, 'rgba(120,70,60,1)', .25);
  [[330, 0, .9], [700, 1, 1.05], [1070, 2, .95]].forEach(([x, k, s], i) => {
    const t0 = T.masks[i], q = t - t0; if (q < 0) return;
    const drop = q < .25 ? 1 - ei(q / .25) : 0, sw = Math.sin(q * 3 + i) * .05 * Math.exp(-q * .4) + (q < 1 ? Math.sin(q * 22) * .06 * (1 - q) : 0), y = 420 - 700 * drop;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = '#c9b88a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, -20); g.lineTo(x, y - 200 * s); g.stroke(); g.restore();
    put(g, K.masks[k], mul(Tm(x, y), mul(R(sw), mul(Tm(0, 40), S(1.6 * s)))), { shadow: 1.3 });
  });
  tag(g, 'AUSTRIA', 330, 760, t, 60.5, { size: 38 }); tag(g, 'GERMANY', 700, 790, t, 61.4, { size: 38 });
  tag(g, 'ANIMAL FUR', 1070, 760, t, 62.4, { size: 38 });
  // a villager lifts a mask to his face
  const lift = ssd(t, T.maskOn, T.maskOn + 1.1);
  const fr = drawFigure(g, K.pMan, mk(1560, 940, -2.0, 0), { ...poseIdle(ts), sF: F(.3 + 1.9 * lift), eF: F(.6 + .5 * lift), head: .03 }, { shadow: 1.2, expr: lift > .7 ? 'determined' : 'smile' });
  if (t > 63.4) { const fc = ap(fr.Ms.head, [20, -62]); const px = lerp(fr.hand[0] - 20, fc[0] - 18, lift), py = lerp(fr.hand[1] + 60, fc[1] + 40, lift); put(g, K.masks[1], mul(Tm(px, py), mul(R(-.05), mul(Tm(0, 20), S(-.95 * (.6 + .4 * lift), .95 * (.6 + .4 * lift))))), { shadow: 1 }); }
}

// ---------------- the alpine village at night ----------------
const CHX = [300, 900, 1500, 2100, 2700, 3300, 3900];
function night(g, C, t, o = {}) {
  const z = C[0];
  beginLight(o.amb || 'rgb(122,126,184)');
  bg(g, 'ink', C);
  put(g, K.moon, mk(1560, 190, 1.3), { shadow: .5 });
  const Cf = [z, 0, 0, z, C[4] * .35, C[5]], Cm = [z, 0, 0, z, C[4] * .6, C[5]];
  put(g, K.far, mul(Cf, Tm(2200, 690)), { shadow: .9 }); put(g, K.mid, mul(Cm, Tm(2600, 812)), { shadow: .9 });
  K.firs.forEach((f, i) => put(g, f, mul(C, Tm(120 + i * 520, GROUND - 6)), { shadow: .8 }));
  put(g, K.snowGround, mul(C, Tm(3200, GROUND + 10)), { shadow: .8 });
  CHX.forEach((x, i) => {
    const hp = K.chalets[i], M = mul(C, Tm(x, GROUND + 4));
    hp.wins.forEach((win, wi) => {
      const I = o.lit ? o.lit(i, wi) : ((i + wi) % 3 === 1 ? 0 : 1); if (I < .01) return;
      glowWindow(g, M, win, I, null, {}); glowWindow(E, M, win, I * .7, null, {});
      lightRect(q => { q.setTransform(...M); q.rect(win.x - win.w / 2, win.y - win.h / 2, win.w, win.h); });
      pool(M[0] * win.x + M[4], M[3] * win.y + M[5] + 60 * z, 240 * z, 'rgba(255,176,100,1)', .5 * I);
    });
    put(g, hp, M, { shadow: .9 });
  });
  if (o.fire) pool(o.fire[0], o.fire[1], o.fire[2], 'rgba(255,150,60,1)', o.fire[3]);
  applyLight(g); bloom(g, o.bloom ?? .5);
  drawSnow(g, t, W, H, 0, C); drawSnow(g, t, W, H, 1, C);
}
function bellOn(g, x, y, s, t, k) { put(g, K.bell, mul(Tm(x, y), mul(R(Math.sin(t * 9 + k) * .5), mul(Tm(0, 16 * s), S(.34 * s)))), { shadow: .6 }); }
const PARADE = [[0, 'k', .92, 0], [1, 'kd', .86, .3], [2, 'kb', .95, .6], [3, 'kg', .9, .15], [4, 'k', .88, .8], [5, 'kd', .96, .45], [6, 'kb', .84, .7], [7, 'kg', .93, .2]];
function sceneParade(g, t) {
  const u = t - 69.0, ts = st(t), ring = ssd(t, T.ring - .6, T.ring + .4);
  const ringT = ssd(t, 76.8, 81.6);
  const cx = lerp(900 + u * 150, 1560, ring), z = lerp(1, 1.5, ssd(t, 76.4, 82.0));
  const C = cam(cx, 590, z);
  night(g, C, t, { lit: (i, wi) => (i + wi) % 3 === 1 ? 0 : 1 });
  // villagers watching, huddled
  [[1080, 'pWom', 1], [1240, 'pMan', -1], [1930, 'pWom', 1], [2330, 'pMan', -1]].forEach(([x, k, f], i) => { if (t < T.ring + 5 || i < 2) drawFigure(g, K[k], mul(C, mk(x, GROUND + 56, .9 * f, 0)), { ...poseIdle(ts, { k: i }), lean: -.06, sF: F(.7), eF: F(2.0), sB: F(.6), eB: F(1.9) }, { shadow: 1, expr: 'scared' }); });
  // the parade
  if (t < 76.2) PARADE.forEach(([i, kit, s, ph]) => {
    const x = -600 + (t - 69.0 + ph * 2) * 230 + i * 330 - 40 * i, y = GROUND + 62 + (i % 3) * 14 - (i % 2) * 8;
    if (x < cx - 1300 || x > cx + 1300) return;
    const r = drawKrampus(g, K[kit], mul(C, mk(x, y, s * (1 + (i % 3) * .06), 0)), kWalk(ts + ph, { hz: 1.0 }), { shadow: 1.1 });
    bellOn(g, r.handB[0], r.handB[1], s * z, t, i);
  });
  else {      // they close the ring around one woman
    const px = 1560, py = GROUND + 62, d = lerp(640, 250, ringT), sh = Math.sin(ts * 31) * 1.6 * ringT;
    const L = [[-1, 'k', 1, 0], [-1, 'kd', .86, -80], [-1, 'kb', .8, 60], [1, 'kg', 1, 0], [1, 'k', .9, 90], [1, 'kd', .84, -60]];
    L.forEach(([f, kit, s, dd], i) => {
      const x = px + f * (d + dd * ringT * .6 + (i % 3) * 70 * (1 - ringT)), y = py + (i % 3) * -22 + (i % 2) * 8, mv = ringT < .96;
      const r = drawKrampus(g, K[kit], mul(C, mk(x, y, (f < 0 ? 1 : -1) * 1.05 * s, 0)), mv ? kWalk(ts + i * .13, { hz: .75, amp: .8 }) : { ...kIdle(ts, { k: i }), sF: -1.1, eF: -.3, handF: 'grab' }, { shadow: 1.1 });
      bellOn(g, r.handB[0], r.handB[1], s * z, t, i);
    });
    drawFigure(g, K.pWom, mul(C, mk(px + sh, py + 10, 1.15, 0)), { ...poseIdle(ts), lean: -.1, sF: F(.8), eF: F(2.1), sB: F(.7), eB: F(2.0), kneeF: .3, kneeB: .25, head: -.1 }, { shadow: 1.2, expr: 'scared' });
  }
  drawSnow(g, t, W, H, 2, C);
  const dark = ssd(t, 80.2, 82.2) * .0; wash(g, dark);
}
function sceneToday(g, t) {
  const u = t - 109.6, ts = st(t), z = lerp(.78, .62, ssd(t, 109.6, 113)), C = cam(1500 + u * 90, 620, z);
  night(g, C, t, { amb: 'rgb(150,150,200)', lit: () => 1 });
  for (let i = 0; i < 16; i++) { const kit = ['k', 'kd', 'kb', 'kg'][i % 4], x = 700 + i * 150 + u * 150 - 1100 + 1100 * 0, y = GROUND + 52 + (i % 3) * 22; const r = drawKrampus(g, K[kit], mul(C, mk(x + 600, y, .9, 0)), kWalk(ts + i * .17, { hz: 1.0 }), { shadow: 1 }); bellOn(g, r.handB[0], r.handB[1], .9 * z, t, i); }
  for (let i = 0; i < 6; i++) { const x = 1100 + i * 260; drawFigure(g, K[i % 2 ? 'pWom' : 'pMan'], mul(C, mk(x, GROUND + 100, .85 * (i % 2 ? 1 : -1), 0)), { ...poseIdle(ts, { k: i }), sF: F(.6), eF: F(1.6) }, { shadow: 1, expr: 'smile' }); }
  drawSnow(g, t, W, H, 2, C);
}
// ---------------- where he came from ----------------
function sceneOrigins(g, t) {
  const u = t - 82.2, ts = st(t); bg(g, 'ink');
  const sol = ssd(t, T.solar - 1.2, T.solar + 1.2);
  glow(960, 360, 700, 'rgba(230,170,70,1)', .35 * sol);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = sol; g.fillStyle = '#f1c36a'; g.beginPath(); g.arc(960, 330, 190, 0, 7); g.fill(); g.restore();
  put(g, K.flower, mul(Tm(960, 330), mul(R(ts * .25), S(.62))), { shadow: 0, alpha: sol });
  put(g, K.mid, mul(C0, Tm(1500 - u * 8, 780)), { shadow: .9 }); put(g, K.far, mul(C0, Tm(1500 - u * 5, 620)), { shadow: .9, alpha: 0 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#10152e'; g.fillRect(0, 880, W, 200); g.restore();
  glow(960, 900, 800, 'rgba(255,140,50,1)', .55);
  for (let i = 0; i < 3; i++) put(g, K.fire[i], mk(890 + i * 70, 985, 1.5 + (i === 2 ? .5 : 0), Math.sin(ts * 8 + i) * .06), { shadow: 0 });
  // dancers around the bonfire
  import_dancers(g, ts);
  const q = st(t - T.qmark); if (q >= 0) { const s = q < .09 ? 1.2 : 1, p = tm('?', 460, 800, '#f2e8d0', 5); put(g, p, [s, 0, 0, s, 1500 - p.w / 2, 120], { shadow: 1.5 }); }
  wash(g, .12);
}
function import_dancers(g, ts) { for (let i = 0; i < 7; i++) { const x = i < 3 ? 470 + i * 120 : 1130 + (i - 3) * 120; dancer(g, x, 960 - (i % 2) * 12, 3.4, ts + i * .21, i); } }
function dancer(g, x, y, s, tt, k) {      // a hooded figure dancing: arms up and down
  const col = '#7a1426', b = Math.abs(Math.sin(tt * 5)) * 8 * s, sw = Math.sin(tt * 5 + k) ;
  g.save(); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 3;
  g.beginPath(); g.arc(x, y - 56 * s - b, 7 * s, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 9 * s, y - 48 * s - b); g.lineTo(x + 9 * s, y - 48 * s - b); g.lineTo(x + 13 * s, y - 8 * s); g.lineTo(x - 13 * s, y - 8 * s); g.closePath(); g.fill();
  g.lineWidth = 5 * s; g.lineCap = 'round'; g.strokeStyle = col;
  g.beginPath(); g.moveTo(x - 8 * s, y - 44 * s - b); g.lineTo(x - 22 * s, y - (60 + 14 * sw) * s - b); g.moveTo(x + 8 * s, y - 44 * s - b); g.lineTo(x + 22 * s, y - (60 - 14 * sw) * s - b);
  g.moveTo(x - 5 * s, y - 8 * s); g.lineTo(x - 8 * s - sw * 6 * s, y + 18 * s); g.moveTo(x + 5 * s, y - 8 * s); g.lineTo(x + 8 * s + sw * 6 * s, y + 18 * s); g.stroke(); g.restore();
}
// ---------------- the two of them ----------------
function sceneTogether(g, t) {
  const u = t - 91, ts = st(t); bg(g, 'indigo');
  glow(960, 400, 900, 'rgba(120,130,200,1)', .3);
  put(g, K.far, mul(C0, Tm(3000 - u * 22, 660)), { shadow: .6 }); put(g, K.mid, mul(C0, Tm(3000 - u * 55, 790)), { shadow: .6 });
  K.firs.forEach((f, i) => put(g, f, mul(C0, Tm(((i * 330 - u * 120) % 2900 + 2900) % 2900 - 300, 912)), { shadow: .7 }));
  put(g, K.snowGround, mul(C0, Tm(960 - u * 130 % 400, 900)), { shadow: .8 });
  const ent = eo(seg(u, 0, 1.2)), nx = lerp(-300, 640, ent), kx = lerp(2200, 1280, ent), walking = ent < .99 || true;
  const nr = drawFigure(g, K.pBish, mk(nx, 930, 1.9, 0), { ...poseWalk(ts, { hz: 1.15 }) }, { shadow: 1.3, expr: 'smile' });
  put(g, K.staff, mul(Tm(nr.hand[0], nr.hand[1] + 10), R(.04)), { shadow: 1.2 });
  const kr = drawKrampus(g, K.k, mk(kx, 945, 1.75, 0), kWalk(ts, { hz: 1.0 }), { shadow: 1.3 });
  // the chain dragging behind him
  const hb = kr.handB, pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push([hb[0] - k * 260 - Math.sin(ts * 9 + i) * 3, lerp(hb[1], 925, Math.min(1, k * 1.7)) + (k > .6 ? Math.sin(ts * 7 + i) * 3 : 0)]); }
  chainDraw(g, pts, 1.3, t);
  tag(g, 'REWARD', nx + 40, 190, t, T.together + .6, { size: 54, to: [nx + 60, 420] });
  tag(g, 'PUNISHMENT', kx - 40, 190, t, T.together + 1.8, { size: 54, to: [kx - 50, 450] });
}
// ---------------- the lump of coal ----------------
function sceneCoal(g, t) {
  bg(g, 'rice'); const u = t - 99, ts = st(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#7e1424'; g.fillRect(0, 150, W, 26); for (let x = 60; x < W; x += 120) { g.fillStyle = '#d9a93f'; g.beginPath(); g.arc(x, 163, 6, 0, 7); g.fill(); g.fillStyle = '#7e1424'; } g.restore();
  const grab = ssd(t, T.grab, T.grab + .8), cl = ssd(t, T.grab - 1.2, T.grab - .05);
  const sx = 900 + 1500 * grab, sy = 667 - 120 * grab, sway = Math.sin(ts * 2.2) * .02, cp = ssd(t, 99.6, 100.4);
  const sag = 1 + .1 * ssd(t, T.coal, T.coal + .3);
  const SM = mul(Tm(sx, sy), mul(R(sway + grab * .6 + (cl > 0 && grab < .05 ? -.06 * cl : 0)), mul(Tm(0, 0), S(3.6, 3.6 * sag))));
  // the lump falls from above, behind the stocking: it drops into the mouth of it
  const dr = seg(t, T.coal - .8, T.coal);
  if (t > T.coal - .8 && t < T.coal + .02) put(g, K.coal, mk(sx + 6, lerp(-120, 300, ei(dr)), 2.1, dr * 6), { shadow: 1.2 });
  put(g, K.stock, SM, { shadow: 1.4, alpha: cp });
  if (t >= T.coal + .1) put(g, K.coal, mul(SM, mul(Tm(26, 22), S(.42))), { shadow: .5 });
  tag(g, 'A LUMP OF COAL', 470, 760, t, T.coal + .5, { size: 54, col: '#2a2f4a' });
  // a huge claw reaches in from the right and takes the stocking
  if (cl > 0) {
    const tgt = [sx + 70, sy + 110], M0 = mul(R(Math.PI / 2 + .16), S(5.2)), tip0 = ap(M0, [8, 112]), reach = (1 - cl) * 1500 * (1 - cl * .2), M = mul(Tm(tgt[0] - tip0[0] + reach, tgt[1] - tip0[1] - reach * .12), M0);
    put(g, K.k.Af.foreGrab, M, { shadow: 1.8 }); put(g, K.k.Af.up, mul(M, mul(R(.28), Tm(0, -70))), { shadow: 1.8 });
  }
}
// ---------------- folklore stamp ----------------
function sceneFolklore(g, t) {
  bg(g, 'rice'); const u = t - 113;
  put(g, K.farR, mul(C0, Tm(3000 - u * 10, 800)), { shadow: .6 });
  const sway = Math.sin(st(t) * 1.2) * .015;
  put(g, K.k.head('smirk'), mul(Tm(760, 830), mul(R(sway), S(3.0))), { shadow: 1.6 });
  const s = st(t - T.stamp);
  if (s >= 0) { const k = s < .09 ? 1.7 : s < .18 ? 1.2 : 1, sh = shakeOf(t, T.stamp, 14); put(g, K.folk, mul(Tm(1450 + sh, 520 + sh * .6), mul(R(-.1), S(1.25 * k))), { shadow: 1.8 }); }
}

// ---------------- the hallway, the door ----------------
function sceneHallway(g, t) {
  const u = t - 118.6, z = lerp(1.0, 1.55, eio(seg(t, 118.6, 125.6))), C = cam(lerp(1100, 1620, eio(seg(t, 118.6, 125.6))), 580, z);
  const links = [];
  T.chains.forEach((c, i) => { const q = t - c; if (q > 0 && q < .9) for (let k = 0; k < 7; k++) { const x = DX + 230 - q * 330 - k * 30; if (x > DX - 170 && x < DX + 232) links.push([x, 902, 0, Math.min(1, q * 6)]); } });
  const flick = .55 + .45 * (Math.sin(t * 41) > -.2 ? 1 : .3), slit = flick * (.6 + .4 * ssd(t, 118.6, 124));
  room(g, C, t, { slit, links, child: { ang: -1.0, expr: 'scared', pose: { sF: F(.9), eF: F(1.8), sB: F(.8), eB: F(1.7), head: -.15 } }, vig: .6 });
  glow(...ap(C, [DX + 120, 900]), 380 * z, 'rgba(160,180,255,1)', .22 * flick);
}
function sceneDoor(g, t) {
  const open = ssd(t, T.doorOpen, T.doorFull), z = lerp(1.6, 1.85, seg(t, 125.6, 129.4)), C = cam(1650, 620, z);
  room(g, C, t, { open, slit: 1, child: { ang: -1.0, expr: 'scared', pose: { sF: F(.9), eF: F(1.8), sB: F(.8), eB: F(1.7), head: -.15 } }, vig: .5 + .15 * (1 - open) });
  wash(g, .25 * (1 - open));
}
function sceneSilhouette(g, t) {
  const u = t - 129.4, z = 1.7, C = cam(1730, 620, z);
  room(g, C, t, { open: 1, child: { ang: -1.0, expr: 'scared', pose: { sF: F(.9), eF: F(1.8), sB: F(.8), eB: F(1.7), head: -.15 } }, vig: .5 });
  const ts = st(t), adv = ssd(t, T.silhouette, 134.2), a = ssd(t, T.silhouette - .1, T.silhouette + .4);
  const x = 1730 - 20 * adv, s = 1.12 + .06 * adv;
  const M = mul(C, mk(x, 868, -s, 0));
  const pose = { ...kStandTall(ts), sF: -1.25, eF: -.12, sB: -.9, eB: -.15, handF: 'grab', handB: 'grab', head: -.25, lean: -.1, hipF: -.1, kneeF: .25, hipB: -.02, kneeB: .2, tongue: -.5 };
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const kr = drawKrampus(g, K.k, M, pose, { shadow: 0, filter: 'brightness(0)', alpha: a });
  put(g, K.sack, mul(Tm(kr.handB[0] - 10, kr.handB[1] + 110), mul(R(Math.sin(ts * 3) * .03), S(1.1 * z * .8, 1.1 * z * .8))), { shadow: 0, filter: 'brightness(0)', alpha: a });
  g.restore();
  glow(...ap(C, [DX + 120, 400]), 500 * z, 'rgba(170,190,255,1)', .22);
}
function sceneSitUp(g, t) {
  const u = t - 134.6, sit = ssd(t, T.sit, T.sit + .9), C = cam(930, 600, 1.32);
  room(g, C, t, { child: { ang: lerp(-1.0, -.1, sit), expr: 'scared', pose: { sF: F(.9), eF: F(1.9), sB: F(.8), eB: F(1.8), head: -.12, bob: 0 }, blanketX: 1180 }, shadow: { x: 1330, s: 4.2, a: .5 }, vig: .6 });
  wash(g, .08);
}
function sceneEnding(g, t) {
  const u = t - 137.6, C = cam(930, 600, 1.32), lights = ssd(t, 137.9, 138.4);
  room(g, C, t, { child: { ang: -.1, expr: 'scared', pose: { sF: F(.9), eF: F(1.9), sB: F(.8), eB: F(1.8), head: -.12 }, blanketX: 1180 }, shadow: { x: 1330, s: 4.2, a: .5 * (1 - lights) }, vig: .6 });
  wash(g, lerp(0, .94, lights), '0,0,6');
  const ey = ssd(t, T.eyes, T.eyes + .6) * (1 - ssd(t, 144.2, 144.8)), blink = (t > 142.6 && t < 142.8) ? 0 : 1;
  if (ey > 0) {
    const M = mul(Tm(1380, 880), S(3.6)), eye = ap(M, [36, -54]);
    glow(1380, 520, 720, 'rgba(110,14,30,1)', .35 * ey);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = ey * blink; g.fillStyle = '#f6b23a'; g.beginPath(); g.ellipse(eye[0], eye[1], 100, 70, -.1, 0, 7); g.fill(); g.restore();
    glow(eye[0], eye[1], 330, 'rgba(255,160,50,1)', .55 * ey * blink);
    put(g, K.k.head('smirk'), M, { shadow: 0, alpha: ey, filter: 'brightness(.75)' });
    // the second eye of the pair: he turns his face towards us
    glow(eye[0] + 190, eye[1] - 10, 220, 'rgba(255,160,50,1)', .0);
  }
  if (t > T.black) { wash(g, ssd(t, T.black, T.black + .5), '0,0,0'); }
}

// ---------------- scene dispatch and transitions ----------------
const FN = { title: sceneTitle, bedroom1: sceneBedroom1, specimen: sceneSpecimen, versus: sceneVersus, props: sceneProps, sack: sceneSack, calendar: sceneCalendar, masks: sceneMasks, parade: sceneParade, origins: sceneOrigins, together: sceneTogether, coal: sceneCoal, today: sceneToday, folklore: sceneFolklore, hallway: sceneHallway, door: sceneDoor, silhouette: sceneSilhouette, sitUp: sceneSitUp, ending: sceneEnding };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), [t0, , name, tr0] = SC[i], tr = tr0 === 'peel' ? 'peelUp' : tr0, D = tr === 'peelUp' ? 1.2 : .75, u = t - t0;
  if (i > 0 && tr !== 'cut' && u < D) {
    const p = eio(u / D);
    if (tr === 'slide') {
      drawScene(g, i - 1, t0 - .001);
      OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetX = -14; g.drawImage(OCc, W * (1 - p), 0); g.restore();
    } else {
      drawScene(g, i, t);
      OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i - 1, t0 - .001);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.translate(960, 540 - H * 1.15 * p); g.rotate(-.05 * p); g.translate(-960, -540); g.drawImage(OCc, 0, 0); g.restore();
    }
  } else drawScene(g, i, t);
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
for (let i = 0; i < 6; i++) ev(.3 + i * .25, 'snip'); ev(3.4, 'snap');
ev(4.2, 'wind', { dur: 14 }); ev(5.0, 'room', { dur: 12 });
T.steps.forEach((x, i) => ev(x, 'hoof', { v: .5 + i * .08 })); ev(T.shadow, 'drone', { dur: 6 }); ev(T.wake, 'gasp'); ev(3.5, 'peel');
ev(16.6, 'peel'); [17.4, 18.2, 19.0].forEach(x => ev(x, 'hoof', { v: .55 })); ev(T.pop, 'thud', { v: .4 }); [T.tagHorns, T.tagFur, T.tagHoof, T.tagTongue].forEach(x => ev(x, 'tag'));
ev(35.2, 'slide'); ev(36.1, 'tag'); ev(36.9, 'tag'); ev(T.strike, 'swish', { v: 1 }); ev(T.strike + .05, 'thud', { v: .3 });
T.props.forEach((x, i) => { ev(x, 'thud', { v: .45 }); ev(x + .05, ['swish', 'chain', 'sack'][i], { v: .8 }); });
ev(46.6, 'slide'); ev(47.6, 'sack', { v: .6 }); ev(T.hellOn, 'fire', { dur: 4 }); ev(49.5, 'tap', { v: .5 }); ev(T.sackDrop, 'sack', { v: .9 }); ev(T.sackDrop + .6, 'thud', { v: .4 });
ev(53.4, 'slide'); ev(54.1, 'stamp'); T.nacht.forEach(x => ev(x, 'tag')); ev(T.bell, 'bell', { v: 1 });
ev(59, 'slide'); T.masks.forEach(x => ev(x, 'woodthud')); ev(T.maskOn, 'swish', { v: .6 });
ev(69, 'peel'); for (let i = 0; i < 10; i++) ev(69.6 + i * .6, 'bellclank', { v: .5 }); for (let i = 0; i < 8; i++) ev(70 + i * .85, 'hoof', { v: .4 });
for (let i = 0; i < 9; i++) ev(77 + i * .5, 'bellclank', { v: .4 + i * .05 }); for (let i = 0; i < 6; i++) ev(77 + i * .7, 'hoof', { v: .5 }); ev(80.8, 'drone', { dur: 3 });
ev(82.2, 'slide'); ev(82.6, 'fire', { dur: 8 }); ev(T.solar, 'chime'); ev(T.qmark, 'tag');
ev(91, 'slide'); for (let i = 0; i < 6; i++) ev(91.4 + i * .9, 'step', { v: .35 }); ev(T.together + .6, 'tag'); ev(T.together + 1.8, 'tag'); for (let i = 0; i < 5; i++) ev(92 + i * 1.1, 'chain', { v: .4 });
ev(99, 'slide'); ev(T.coal, 'coal'); ev(T.grab - .6, 'swish', { v: .8 }); ev(T.grab, 'sack', { v: 1 });
ev(109.6, 'slide'); for (let i = 0; i < 4; i++) ev(110 + i * .8, 'bellclank', { v: .3 });
ev(113, 'slide'); ev(T.stamp, 'stamp');
ev(118.6, 'peel'); ev(119.0, 'wind', { dur: 7 }); T.chains.forEach(x => ev(x, 'chain', { v: .9 })); ev(124.2, 'creak');
ev(T.doorOpen, 'creak', { dur: 2.8 }); ev(T.silhouette, 'drone', { dur: 6 }); ev(T.silhouette, 'breath');
ev(T.sit, 'gasp'); ev(137.9, 'lightout'); ev(T.eyes, 'drone', { dur: 6 }); ev(T.black, 'cut');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
