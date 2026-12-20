// The Guardians of the Woods — a red paper-cut folklore film. Everything is cut paper.
import { PAL, canvas, piece, fill, cut, cutTaper, inset, trace, fillPaper, Pl, P, curve, rnd, paperShadow, noShadow } from './paper.js';
import { put, mul, T as Tm, S, R, ap } from './rig.js';
import { tuanhua } from './tuanhua.js';
import { mountainPiece, drawSnow } from './village.js';
import { beginLight, pool, lightRect, applyLight, glowWindow, bloom, E } from './light.js';
import { drawSubs, textPiece } from './hud.js';
import * as X from './pieces.js';
import { makeCast, drawFigure } from './cast.js';
import { poseWalk, poseIdle } from './puppet.js';
import { coalPiece } from './krampus.js';
import { sawEdge, sawRow, taper, swirl, crescentRows, cloudCut, rosette } from './motifs.js';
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
function chunks(text, max = 32) {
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
let VQ = null; const setVQ = q => { VQ = q; };
function word(gg, s, size, col, cx, y, t, t0, o = {}) {
  if (VQ) { VQ.push({ k: 'w', a: [s, size, col, cx, y, t, t0, o] }); return 0; }        // cut letters that pop in one by one at 12 fps; returns total width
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
  if (VQ) { VQ.push({ k: 't', a: [text, t, t0, o] }); return; }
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
  K.pMan = makeCast('man'); K.pWom = makeCast('woman'); K.pBish = makeCast('bishop'); K.pKid = makeCast('woman', { col: '#c8281f', seed: 77 }); K.crone = makeCast('crone'); K.coal = coalPiece();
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
function stampPiece(a, b) {
  return piece([-300, -120, 300, 120], q => {
    const o = Pl([[-280, -100], [280, -100], [280, 100], [-280, 100]], true, .8, 9); fill(q, qq => trace(qq, o), PAL.red);
    cutTaper(q, [[-262, -82], [262, -82], [262, 82], [-262, 82], [-262, -82]], 4);
    q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 66px "Fraunces"'; q.fillText(a, 0, -8); q.font = '700 32px "Fraunces"'; q.fillText(b, 0, 58); q.restore();
  }, { ss: 1.4, col: PAL.red, seed: 21 });
}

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
  // a shadow of the visitor on the wall
  if (o.shadow) {
    const { x, s, a: al } = o.shadow; g.save(); g.beginPath(); g.rect(0, 0, W, ap(C, [0, 850])[1]); g.clip();
    const rr = drawFigure(g, K.crone, mul(C, mk(x, 880, -s, 0)), { ...poseIdle(st(t)), lean: .3, head: -.25, ...(o.shadow.pose || {}) }, { shadow: 0, alpha: al, filter: 'brightness(0) blur(3px)' });
    if (o.shadow.knife) put(g, K.knife, mul(Tm(rr.hand[0], rr.hand[1]), mul(R(o.shadow.kr ?? -1.1), S(s * .22))), { shadow: 0, alpha: al, filter: 'brightness(0) blur(3px)' }); g.restore();
  }
  // the bed and the child
  put(g, K.bed, mul(C, mul(Tm(1020, 800), S(1.2))), { shadow: 1.1 });
  const c = o.child || { ang: -1.52, expr: 'sleep' };
  put(g, K.pillow, mul(C, mul(Tm(704, 708), S(1.3))), { shadow: .9 });
  const ts = st(t), pose = { ...poseIdle(ts), sF: F(.1), eF: F(.15) };
  if (c.pose) Object.assign(pose, c.pose);
  const M = mul(C, mul(Tm(CH.x, CH.y), mul(R(c.ang), mul(Tm(0, 96 * CH.s), S(CH.s)))));
  g.save(); g.beginPath(); g.rect(0, 0, W, ap(C, [0, 758])[1]); g.clip(); drawFigure(g, K.pKid, M, pose, { shadow: 1, expr: c.expr }); g.restore();
  put(g, K.blanket, mul(C, mul(Tm(c.blanketX ?? 1285, 756 + 2 * Math.sin(st(t) * 2.1)), S(.84, 1.15 * (1 + .03 * Math.sin(st(t) * 2.1))))), { shadow: 1.1 });
  if (o.after) o.after(g, C);
  // vignette
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const vg = g.createRadialGradient(960, 540, 300, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,12,0)'); vg.addColorStop(1, `rgba(0,0,12,${o.vig ?? .55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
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
  if (o.smoke) CHX.forEach((x, i) => { if (i % 2 === 0 || o.smoke > 1) smokeCol(g, z * (x + 45) + C[4], z * (GROUND + 4 - 150) + C[5], t, i, { n: 5, rise: 190, s: z, a: .5, sp: .22, drift: 40 }); });
  drawSnow(g, t, W, H, 0, C); drawSnow(g, t, W, H, 1, C);
}


// ---------------- Perchta's kit ----------------
const CREAM = '#efe2c0', GOLD = '#d9a93f', RUSTC = '#8a4a2a', DEEP = '#8e1a2c', SLATE = '#6f7aa0';
function ribbon(pts, w0, w1 = w0) {
  const A = [], B = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = lerp(w0, w1, i / (pts.length - 1)); A.push([p[0] - dy * w, p[1] + dx * w]); B.push([p[0] + dy * w, p[1] - dx * w]); });
  return [...A, ...B.reverse()];
}
function poly(q, pts, col, seed = 3, j = .5) { const o = Pl(pts, true, j, seed); fill(q, qq => trace(qq, o), col); inset(q, o, 3.4, 1.4, col); return o; }
function kit2() {
  if (K.k2) return; K.k2 = 1;
  K.candle = piece([-70, -200, 70, 26], q => {
    poly(q, [[-20, -150], [20, -150], [22, 0], [-22, 0]], CREAM, 2);
    poly(q, [[-60, 0], [60, 0], [46, 20], [-46, 20]], GOLD, 5);
    taper(q, [[-9, -120], [-11, -70], [-7, -32]], 2.4); fill(q, qq => qq.rect(-2.5, -168, 5, 20), '#2a1218');
  }, { ss: 1.6, col: CREAM, seed: 4 });
  K.cflame = piece([-30, -130, 30, 12], q => { poly(q, [[0, 0], [-16, -26], [-12, -62], [0, -118], [12, -62], [17, -26]], '#f4b43a', 9, .4); cut(q, qq => qq.arc(0, -22, 3, 0, 7)); }, { ss: 1.8, col: '#f4b43a', seed: 9 });
  const bowl = full => piece([-130, -110, 130, 26], q => {
    if (full) poly(q, [[-92, -48], [-58, -72], [0, -84], [58, -72], [92, -48]], CREAM, 8);
    poly(q, [[-112, -50], [112, -50], [98, -4], [58, 20], [-58, 20], [-98, -4]], '#c9a36a', 6);
    poly(q, [[-106, -52], [106, -52], [102, -38], [-102, -38]], CREAM, 7);
    taper(q, [[-88, -14], [0, -10], [88, -14]], 2.4); crescentRows(q, -60, -26, 60, 10, 11, 2.6, 0, .7);
  }, { ss: 1.6, col: '#c9a36a', seed: 6 });
  K.bowlFull = bowl(true); K.bowlEmpty = bowl(false);
  K.steam = [0, 2.2, 4.1].map(ph => piece([-40, -150, 40, 10], q => { const pts = []; for (let y = 0; y >= -130; y -= 10) pts.push([14 * Math.sin(y * .075 + ph), y]); fill(q, qq => trace(qq, ribbon(pts, 8, 2)), CREAM); }, { ss: 1.4, col: CREAM, seed: 3 + ph }));
  K.wheel = piece([-150, -150, 150, 150], q => {
    fill(q, qq => qq.arc(0, 0, 138, 0, 7), DEEP); cut(q, qq => qq.arc(0, 0, 112, 0, 7));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), nx = -s * 5, ny = c * 5; fill(q, qq => { qq.moveTo(nx, ny); qq.lineTo(c * 120 + nx, s * 120 + ny); qq.lineTo(c * 120 - nx, s * 120 - ny); qq.lineTo(-nx, -ny); }, DEEP); }
    fill(q, qq => qq.arc(0, 0, 26, 0, 7), DEEP); cut(q, qq => qq.arc(0, 0, 9, 0, 7)); cut(q, qq => qq.arc(100, 0, 6, 0, 7)); cut(q, qq => qq.arc(-100, 0, 6, 0, 7));
  }, { ss: 1.4, col: DEEP, seed: 5 });
  K.wheelStand = piece([-230, -330, 230, 40], q => {
    poly(q, [[-210, -24], [210, -24], [210, 0], [-210, 0]], '#7a1426', 3);
    fill(q, qq => trace(qq, [[-190, -20], [-150, -20], [-60, -170], [-84, -176]]), '#7a1426'); fill(q, qq => trace(qq, [[190, -20], [150, -20], [60, -150], [84, -156]]), '#7a1426');
    poly(q, [[-30, -24], [10, -24], [8, -200], [-28, -200]], '#7a1426', 4);
    fill(q, qq => trace(qq, [[0, -178], [190, -150], [190, -136], [0, -160]]), '#7a1426'); fill(q, qq => trace(qq, [[160, -150], [210, -140], [196, -210], [172, -220]]), GOLD);
    taper(q, [[-170, -8], [-60, -10], [60, -8], [170, -8]], 2.2);
  }, { ss: 1.4, col: '#7a1426', seed: 7 });
  K.broom = piece([-70, -400, 70, 50], q => {
    fill(q, qq => qq.rect(-6, -390, 12, 300), '#8a5a30');
    fill(q, qq => trace(qq, [[-26, -110], [26, -110], [62, 36], ...sawEdge([[62, 36], [-62, 36]], 10, 15, -1, .5, 3)]), GOLD);
    cut(q, qq => qq.rect(-38, -86, 76, 7)); taper(q, [[-14, -70], [-24, 10]], 2); taper(q, [[14, -70], [24, 10]], 2); taper(q, [[0, -70], [0, 12]], 2);
  }, { ss: 1.5, col: GOLD, seed: 8 });
  K.table = piece([-330, -10, 330, 320], q => {
    poly(q, [[-320, 0], [320, 0], [320, 26], [-320, 26]], '#7a1426', 3);
    fill(q, qq => qq.rect(-286, 26, 28, 280), '#7a1426'); fill(q, qq => qq.rect(258, 26, 28, 280), '#7a1426'); fill(q, qq => qq.rect(-286, 120, 572, 18), '#7a1426');
    taper(q, [[-300, 12], [0, 14], [300, 12]], 2.4); crescentRows(q, -240, 60, 240, 96, 14, 3, 0, .7);
  }, { ss: 1.3, col: '#7a1426', seed: 9 });
  K.loaf = piece([-80, -60, 80, 30], q => { poly(q, [[-70, 8], [-60, -30], [-20, -50], [30, -50], [64, -28], [72, 8]], GOLD, 5); for (const x of [-30, 4, 36]) taper(q, [[x - 8, -40], [x + 4, -22]], 2.6); }, { ss: 1.6, col: GOLD, seed: 5 });
  K.plate = piece([-90, -22, 90, 22], q => { poly(q, [[-84, -10], [84, -10], [62, 14], [-62, 14]], CREAM, 9); taper(q, [[-62, -2], [0, 2], [62, -2]], 2); }, { ss: 1.6, col: CREAM, seed: 9 });
  K.wool = piece([-130, -110, 130, 70], q => {
    const o = ct => poly(q, ct, '#a81c2a', 11, .7);
    for (const [x, y, r] of [[-50, 0, 58], [30, -10, 66], [70, 22, 44], [-10, 20, 50]]) { fill(q, qq => qq.arc(x, y, r, 0, 7), '#a81c2a'); swirl(q, x, y, r * .8, 2.4, 3.4, x, 1); }
    fill(q, qq => trace(qq, ribbon([[100, 44], [150, 52], [130, 66], [60, 60]].map((p, i) => p), 5, 2)), '#a81c2a');
  }, { ss: 1.5, col: '#a81c2a', seed: 11 });
  K.coin = piece([-44, -44, 44, 44], q => { fill(q, qq => qq.arc(0, 0, 38, 0, 7), '#d4daec'); cut(q, qq => { qq.arc(0, 0, 27, 0, 7); qq.arc(0, 0, 22, 0, 7); }, 'evenodd'); taper(q, [[-8, 0], [8, 0]], 2.2); taper(q, [[0, -8], [0, 8]], 2.2); }, { ss: 1.8, col: '#d4daec', seed: 12 });
  K.star = piece([-50, -50, 50, 50], q => { fill(q, qq => trace(qq, [[0, -44], [7, -7], [44, 0], [7, 7], [0, 44], [-7, 7], [-44, 0], [-7, -7]]), '#fff4cc'); }, { ss: 1.6, col: '#fff4cc', seed: 2 });
  K.spindle = piece([-60, -300, 60, 40], q => { fill(q, qq => trace(qq, [[-4, -290], [4, -290], [8, 20], [-8, 20]]), '#8a5a30'); fill(q, qq => qq.ellipse(0, -80, 40, 9, 0, 0, 7), '#8a5a30'); cut(q, qq => qq.arc(0, -80, 3, 0, 7)); }, { ss: 1.6, col: '#8a5a30', seed: 3 });
  K.knife = piece([-240, -44, 240, 44], q => {
    fill(q, qq => trace(qq, [[-66, -22], [120, -30], [200, -16], [236, 6], [150, 26], [-66, 20]]), RUSTC); fill(q, qq => qq.rect(-232, -13, 170, 26), '#3a1c18'); fill(q, qq => qq.rect(-72, -28, 14, 54), '#5a2a1a');
    cut(q, qq => { qq.arc(-190, 0, 6, 0, 7); qq.arc(-120, 0, 6, 0, 7); }); taper(q, [[-60, -2], [60, 0], [180, 3]], 2.2);
    for (const [x, y] of [[-20, -6], [50, 7], [110, -4], [150, 6]]) cut(q, qq => qq.arc(x, y, 3.6, 0, 7));
    taper(q, [[20, -17], [26, -10]], 2); taper(q, [[96, 17], [102, 9]], 2);
  }, { ss: 1.5, col: RUSTC, seed: 13 });
  K.straw = piece([-130, -170, 130, 50], q => {
    for (let i = 0; i < 22; i++) { const a = (i - 10.5) * .068, x0 = (i - 10.5) * 6, h = 130 + 30 * Math.sin(i * 2.3); fill(q, qq => trace(qq, [[x0 - 4, 30], [x0 + 4, 30], [x0 + Math.sin(a) * h + 3, 30 - Math.cos(a) * h], [x0 + Math.sin(a) * h - 3, 30 - Math.cos(a) * h]]), i % 3 ? GOLD : '#e8c46a'); }
    fill(q, qq => trace(qq, [[-52, -20], [52, -26], [54, -4], [-52, 2]]), '#7a4a2a'); taper(q, [[-40, -14], [40, -17]], 2);
  }, { ss: 1.5, col: GOLD, seed: 14 });
  K.stones = [0, 1, 2].map(i => piece([-90, -70, 90, 50], q => {
    const pts = []; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; pts.push([Math.cos(a) * (62 + 12 * Math.sin(k * 2.1 + i)), Math.sin(a) * (38 + 7 * Math.cos(k * 1.7 + i)) - 4]); }
    poly(q, pts, SLATE, 20 + i, .8); taper(q, [[-30 + i * 8, -20], [-10, -4], [-24, 14]], 2.2); cut(q, qq => { qq.arc(22, -10, 3, 0, 7); qq.arc(34, 4, 2.6, 0, 7); qq.arc(10, 14, 3, 0, 7); });
  }, { ss: 1.6, col: SLATE, seed: 20 + i }));
  K.card = piece([-250, -340, 250, 340], q => { const o = Pl([[-236, -322], [236, -330], [240, 324], [-240, 326]], true, 1.2, 4); fill(q, qq => trace(qq, o), '#ddd0aa'); inset(q, o, 4, 1.6, '#ddd0aa'); cutTaper(q, [[-214, -300], [214, -306], [218, 302], [-218, 304], [-214, -300]], 3.2); }, { ss: 1.4, col: '#ddd0aa', seed: 30 });
  K.frost = piece([-10, -10, 450, 450], q => {
    fill(q, qq => trace(qq, [[0, 0], [440, 0], ...sawEdge([[440, 0], [0, 440]], 26, 24, 1, .6, 3)]), '#dce6ff');
    taper(q, [[12, 12], [150, 150], [310, 310]], 3.4);
    for (let d = 50; d < 300; d += 46) { const L = 54 - d * .12; taper(q, [[d, d], [d + L * .6, d - L], [d + L, d - L * 1.5]], 2.4); taper(q, [[d, d], [d - L, d + L * .6], [d - L * 1.5, d + L]], 2.4); }
    for (const [x, y] of [[100, 24], [190, 40], [26, 120], [48, 220]]) cut(q, qq => qq.arc(x, y, 4, 0, 7));
  }, { ss: 1.4, col: '#dce6ff', seed: 3 });
  K.moonG = piece([-90, -90, 90, 90], q => { fill(q, qq => qq.arc(0, 0, 70, 0, 7), GOLD); taper(q, [[-52, -18], [-44, -38], [-26, -54]], 2.6); taper(q, [[14, 52], [34, 42], [50, 22]], 2.6); }, { ss: 1.6, col: GOLD, seed: 5 });
  K.tally = piece([-14, -130, 14, 130], q => { fill(q, qq => trace(qq, [[-9, -120], [9, -124], [11, 118], [-10, 122]]), CREAM); }, { ss: 1.6, col: CREAM, seed: 3 });
  K.slash = piece([-160, -110, 160, 110], q => { fill(q, qq => trace(qq, [[-150, 80], [-140, 96], [150, -84], [138, -98]]), PAL.red); }, { ss: 1.6, col: PAL.red, seed: 3 });
  K.chimney = piece([-80, -240, 80, 20], q => { poly(q, [[-60, 0], [60, 0], [60, -200], [-60, -200]], '#7a1426', 2); poly(q, [[-76, -200], [76, -200], [76, -234], [-76, -234]], '#7a1426', 6); for (const y of [-160, -120, -80, -40]) taper(q, [[-56, y], [56, y + 2]], 2.2); for (const [x, y] of [[-30, -140], [20, -100], [-10, -60]]) taper(q, [[x, y], [x, y + 40]], 2.2); }, { ss: 1.5, col: '#7a1426', seed: 5 });
  K.counter = piece([-560, -30, 560, 300], q => {
    fill(q, qq => trace(qq, [[-540, 0], ...sawEdge([[-540, 0], [540, 0]], 4, 40, -1, .3, 2), [540, 280], [-540, 280]]), '#7e1424');
    for (const x of [-360, -120, 120, 360]) cutTaper(q, [[x - 100, 40], [x + 100, 40], [x + 100, 260], [x - 100, 260], [x - 100, 40]], 3.2);
  }, { ss: 1.3, col: '#7e1424', seed: 6 });
  K.basin = piece([-230, -30, 230, 60], q => { poly(q, [[-220, -14], [220, -14], [190, 44], [-190, 44]], '#aab6e0', 4); taper(q, [[-170, 12], [0, 18], [170, 12]], 2.2); }, { ss: 1.4, col: '#aab6e0', seed: 4 });
  K.tapP = piece([-60, -180, 80, 20], q => { fill(q, qq => trace(qq, [[-14, 10], [14, 10], [14, -120], [60, -150], [70, -128], [34, -104], [-14, -90]]), '#cfd6ea'); }, { ss: 1.5, col: '#cfd6ea', seed: 3 });
  K.drop = piece([-12, -30, 12, 20], q => { fill(q, qq => trace(qq, [[0, -26], [10, 0], [6, 12], [-6, 12], [-10, 0]]), '#aab6e0'); }, { ss: 1.6, col: '#aab6e0', seed: 3 });
  K.dishes = piece([-130, -230, 130, 30], q => { for (let i = 0; i < 6; i++) { const y = -i * 30 - 4, sx = Math.sin(i * 2.7) * 8; poly(q, [[-110 + sx, y - 12], [110 + sx, y - 12], [86 + sx, y + 8], [-86 + sx, y + 8]], i % 2 ? CREAM : '#e0d2a8', 20 + i); taper(q, [[-82 + sx, y - 2], [0 + sx, y + 2], [82 + sx, y - 2]], 1.8); }
    poly(q, [[-30, -196], [30, -196], [24, -172], [-24, -172]], CREAM, 31); }, { ss: 1.5, col: CREAM, seed: 20 });
}

function puffPiece(col, seed) { return piece([-70, -60, 70, 50], q => { for (const [x, y, r] of [[-28, 8, 30], [8, -6, 38], [34, 10, 28], [0, 18, 26]]) fill(q, qq => qq.arc(x, y, r, 0, 7), col); taper(q, [[-30, 0], [-10, -18], [14, -20]], 2.2); taper(q, [[10, 24], [30, 18], [46, 6]], 2.2); }, { ss: 1.6, col, seed }); }
function kit3() {
  if (K.k3) return; K.k3 = 1;
  K.puff = puffPiece('#e6e9f6', 7); K.puffW = puffPiece('#e7d9b4', 8);
  const printP = col => piece([-28, -18, 28, 18], q => { fill(q, qq => qq.ellipse(0, 0, 24, 12, 0, 0, 7), col); for (const x of [-14, -5, 4, 13]) fill(q, qq => qq.ellipse(x, -13, 3.6, 4.6, 0, 0, 7), col); }, { ss: 1.6, col, seed: 3 });
  const gprintP = col => piece([-30, -22, 30, 22], q => { fill(q, qq => trace(qq, [[-22, 0], [14, -4], [14, 4]]), col); fill(q, qq => trace(qq, [[-18, -14], [10, -2], [8, 2], [-22, -10]]), col); fill(q, qq => trace(qq, [[-18, 14], [10, 2], [8, -2], [-22, 10]]), col); fill(q, qq => trace(qq, [[-24, -12], [24, -16], [18, -10], [-20, -6]]), col); }, { ss: 1.6, col, seed: 4 });
  K.printSnow = printP('#9099c8'); K.gprintSnow = gprintP('#9099c8'); K.printRice = printP('#a08652'); K.gprintRice = gprintP('#a08652');
  K.icicles = piece([-176, -8, 176, 130], q => { for (let i = 0; i < 10; i++) { const x = -158 + i * 35, len = 40 + 70 * rnd(i, 21); fill(q, qq => trace(qq, [[x - 13, 0], [x + 13, 0], [x + 3 * (rnd(i, 22) - .5), len]]), '#dce6ff'); taper(q, [[x, 6], [x, len * .6]], 1.6); } fill(q, qq => qq.rect(-172, -6, 344, 10), '#dce6ff'); }, { ss: 1.5, col: '#dce6ff', seed: 5 });
  K.ripple = piece([-80, -24, 80, 24], q => { fill(q, qq => qq.ellipse(0, 0, 70, 16, 0, 0, 7), '#c9d2f2'); cut(q, qq => qq.ellipse(0, 0, 58, 11, 0, 0, 7)); }, { ss: 1.5, col: '#c9d2f2', seed: 6 });
  K.cloud = puffPiece('#efe4c4', 9);
}
kit(); kit2(); kit3();

function groundBand(g, col = '#b79e6c', y = 905) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, y, W, H - y); g.restore(); }
function dropIn(t, t0, h = 700, d = .22) { const u = t - t0; if (u < 0) return null; const e = u < d ? ei(u / d) : 1; return { dy: -h * (1 - e) - (u > d ? Math.max(0, 20 * Math.exp(-(u - d) * 6) * Math.sin((u - d) * 22)) : 0), u }; }
function windowAt(g, wm, t, inner) {      // cold pane, falling snow, whatever is outside, then the frame (the panes are holes)
  g.save(); g.setTransform(...wm); g.fillStyle = '#5e72b8'; g.fillRect(-160, -210, 320, 420); g.restore();
  g.save(); g.setTransform(...wm); g.beginPath(); g.rect(-160, -210, 320, 420); g.clip(); if (inner) inner(g, wm); g.fillStyle = '#f3ead4';
  for (let k = 0; k < 26; k++) { const x = -170 + ((rnd(k, 3) * 340 + Math.sin(st(t) * .9 + k) * 12) % 340), y = -220 + ((rnd(k, 4) * 440 + st(t) * 40) % 440); g.beginPath(); g.arc(x, y, 2.4 + rnd(k, 5) * 2, 0, 7); g.fill(); }
  g.restore(); put(g, K.winF, wm, { shadow: 1 });
}
function frostOn(g, wm, u, stag = 0) {       // crystals creep in from the four corners of the glass
  [[1, 1, -158, -208], [-1, 1, 158, -208], [1, -1, -158, 208], [-1, -1, 158, 208]].forEach(([sx, sy, cx, cy], i) => { const ui = eo(Math.max(0, Math.min(1, (u - i * .13 * stag) / (1 - .39 * stag)))); put(g, K.frost, mul(wm, mul(Tm(cx, cy), S(sx * .5 * ui, sy * .5 * ui))), { shadow: .5 }); });
  if (u > .5) put(g, K.frost, mul(wm, mul(Tm(-60, 216), mul(S(.32 * (u - .5) * 2, -.24 * (u - .5) * 2), R(-.25)))), { shadow: .4 });
}
const flick = (t, k = 0) => 1 + .09 * Math.sin(st(t) * 17 + k) + .05 * Math.sin(st(t) * 29 + k * 2);
function candleAt(g, x, y, s, t, o = {}) {
  put(g, K.candle, mk(x, y, s), { shadow: 1.1 }); const f = (o.f ?? 1) * flick(t, x);
  if (f > .02) { const lean = o.lean || 0; put(g, K.cflame, mul(Tm(x, y - 150 * s), mul(R(lean + Math.sin(st(t) * 13) * .05), S(s * .95 * f, s * 1.05 * f))), { shadow: 0, alpha: Math.min(1, f * 2) }); }
}


function puffBurst(gg, x, y, t, t0, o = {}) {      // a little ring of paper puffs thrown up where something lands or vanishes
  const u = st(t) - t0; if (u < 0 || u > 1.0) return; const n = o.n || 6;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * (o.spread || .75) + (rnd(i, 9) - .5) * .35, r = eo(Math.min(1, u / .6)) * (o.r || 90), s = (.35 + .65 * u) * (o.s || 1) * (.65 + .35 * rnd(i, 3)); put(gg, o.warm ? K.puffW : K.puff, mk(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * .55, s, u * (i % 2 ? 1 : -1) * 1.5), { shadow: 0, alpha: (1 - u) * (o.a || .9) }); }
}
function motes(gg, t, x0, y0, w, h, n = 18, col = '255,236,200', a = .5) {      // dust drifting in a beam of light
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const px = x0 + ((rnd(k, 11) * w + Math.sin(st(t) * .7 + k) * 20 + st(t) * (8 + rnd(k, 12) * 10)) % w), py = y0 + (((rnd(k, 13) * h - st(t) * (6 + rnd(k, 14) * 8)) % h + h) % h); gg.fillStyle = `rgba(${col},${a * (.4 + .6 * rnd(k, 15))})`; gg.beginPath(); gg.arc(px, py, 1.6 + rnd(k, 16) * 2.2, 0, 7); gg.fill(); }
  gg.restore();
}
function smokeCol(gg, x, y, t, k, o = {}) {        // a column of paper puffs that rise, grow and thin out
  const n = o.n || 6, sc = o.s || 1;
  for (let j = 0; j < n; j++) { const ph = ((st(t) * (o.sp || .3) + j / n + k * .37) % 1); put(gg, o.warm ? K.puffW : K.puff, mk(x + Math.sin(ph * 7 + k + j) * 22 * sc + ph * (o.drift || 30) * sc, y - ph * (o.rise || 240) * sc, (.22 + ph * .8) * sc, ph * 2 + j), { shadow: 0, alpha: (o.a || .55) * Math.sin(Math.PI * Math.min(1, ph * 1.12)) }); }
}

// ---------------- Chaneque forest kit (1 m = 100 px in piece space; y up is negative) ----------------
const BARK = ['#4a3624', '#3d2c1f', '#574230'], MOSS = '#3f6a3c', LEAF1 = '#2f5a38', LEAF2 = '#3f7a46', LEAF3 = '#244a30', REDC = '#c8281f';
function kit7() {
  if (K.k7) return; K.k7 = 1;
  K.trk = BARK.map((c, i) => piece([-120, -1250, 120, 30], q => {
    const w0 = 78 + i * 6, w1 = 46 + i * 5;
    poly(q, [[-w0 - 30, 0], [-w0, -60], [-w0 + 6, -200], [-w1 - 4, -600], [-w1, -1000], [-w1 + 8, -1220], [w1 - 8, -1220], [w1 + 2, -1000], [w1 + 6, -600], [w0 - 6, -200], [w0, -60], [w0 + 34, 0]], c, 120 + i * 7, 1.1);
    for (let k = 0; k < 11; k++) { const x = -w1 + 10 + rnd(k, 5 + i) * (w1 * 2 - 20), y0 = -20 - rnd(k, 6 + i) * 1000; taper(q, [[x, y0], [x + (rnd(k, 7) - .5) * 8, y0 - 70 - rnd(k, 8) * 120]], 2.4); }
    cut(q, qq => { qq.ellipse(-8 + i * 10, -380 - i * 80, 11, 22, 0, 0, 7); });
    poly(q, [[-w0 + 4, -90], [-w0 + 22, -150], [-w0 + 60, -140], [-w0 + 70, -80], [-w0 + 30, -50]], MOSS, 130 + i, .8);
    poly(q, [[w1 - 36, -520], [w1 - 8, -560], [w1 - 4, -460], [w1 - 28, -440]], '#527a44', 140 + i, .7);
  }, { ss: 1.1, col: c, seed: 120 + i }));
  const leafP = (seed, c1, c2) => piece([-230, -140, 230, 120], q => {
    for (let k = 0; k < 42; k++) { const x = (rnd(k, seed) - .5) * 420, y = (rnd(k, seed + 1) - .5) * 190, a = rnd(k, seed + 2) * 6.28, l = 54 + rnd(k, seed + 3) * 34; fill(q, qq => { qq.ellipse(x, y, l, l * .38, a, 0, 7); }, k % 3 ? c1 : c2); }
  }, { ss: 1.3, col: c1, seed });
  K.lfA = leafP(13, LEAF1, LEAF2); K.lfB = leafP(19, LEAF3, '#35683f'); K.lfC = leafP(23, '#1a3a2a', '#2c5a3a');
  K.fern = piece([-130, -150, 130, 14], q => {
    for (let k = -4; k <= 4; k++) { const a = k * .36, L = 90 + rnd(k + 5, 3) * 40; fill(q, qq => { qq.ellipse(Math.sin(a) * L * .55, -Math.cos(a) * L * .55 + 2, L * .55, 10 + rnd(k + 5, 4) * 4, a - 1.57, 0, 7); }, Math.abs(k) % 2 ? LEAF2 : LEAF1); }
    for (let k = -4; k <= 4; k++) { const a = k * .36, L = 90 + rnd(k + 5, 3) * 40; cut(q, qq => { qq.ellipse(Math.sin(a) * L * .55, -Math.cos(a) * L * .55 + 2, L * .3, 2.2, a - 1.57, 0, 7); }); }
  }, { ss: 1.5, col: LEAF1, seed: 150 });
  K.reed = piece([-50, -330, 50, 12], q => {
    for (const [x, h, bend, c] of [[-22, 250, -26, '#4f7a3a'], [0, 320, 14, '#3f6a34'], [22, 210, 30, '#5b8442']]) poly(q, [[x - 5, 0], [x + bend * .4 - 3, -h * .5], [x + bend, -h], [x + bend * .4 + 4, -h * .5], [x + 6, 0]], c, 160 + x, .5);
    fill(q, qq => qq.ellipse(14, -328, 7, 22, .1, 0, 7), '#6b4a2a');
  }, { ss: 1.5, col: '#4f7a3a', seed: 160 });
  K.rock = piece([-110, -90, 110, 14], q => {
    poly(q, [[-98, 0], [-86, -48], [-40, -82], [20, -86], [72, -60], [100, -16], [92, 0]], '#6c7468', 170, 1);
    poly(q, [[-60, -64], [-20, -80], [20, -82], [8, -52], [-34, -44]], '#8a9486', 171, .6);
    poly(q, [[-70, -50], [-52, -64], [-36, -54], [-56, -40]], MOSS, 172, .5); taper(q, [[30, -70], [48, -40]], 2);
  }, { ss: 1.4, col: '#6c7468', seed: 170 });
  K.flower = (col, seed) => piece([-34, -100, 34, 6], q => {
    poly(q, [[-2, 0], [-3, -50], [-1, -74], [3, -74], [4, -50], [3, 0]], '#3f6a34', seed, .4);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; fill(q, qq => qq.ellipse(Math.cos(a) * 15, -78 + Math.sin(a) * 15, 13, 7, a, 0, 7), col); }
    fill(q, qq => qq.arc(0, -78, 7, 0, 7), '#f5c842');
  }, { ss: 1.6, col, seed });
  K.fl = [K.flower('#e0392b', 180), K.flower('#f08a24', 181), K.flower('#f2e8d0', 182), K.flower('#d6468a', 183)];
  K.cHat = piece([-80, -190, 80, 24], q => {
    poly(q, [[-62, 6], [-50, -18], [-20, -64], [10, -128], [34, -176], [52, -150], [30, -112], [40, -70], [58, -22], [70, 6], [0, 18]], '#d9a441', 190, .9);
    poly(q, [[-56, -6], [58, -6], [64, 8], [-60, 8]], '#2f7d4a', 191, .5);
    taper(q, [[-30, -24], [14, -100]], 2.2); taper(q, [[22, -30], [32, -90]], 2.2); fill(q, qq => qq.arc(40, -168, 5, 0, 7), '#c8281f');
  }, { ss: 1.5, col: '#d9a441', seed: 190 });
  K.cLeafSkirt = piece([-70, -10, 70, 80], q => { for (let k = 0; k < 7; k++) { const x = -54 + k * 18; poly(q, [[x - 14, 0], [x + 14, 0], [x + 10, 56 + rnd(k, 4) * 14], [x, 70 + rnd(k, 5) * 10], [x - 10, 56 + rnd(k, 6) * 14]], k % 2 ? '#2f7d4a' : '#4a9a5a', 200 + k, .5); } }, { ss: 1.6, col: '#2f7d4a', seed: 200 });
  K.pack = piece([-44, -90, 44, 24], q => { poly(q, [[-34, 0], [-38, -60], [-20, -84], [20, -84], [38, -60], [34, 0]], '#8e3b2e', 210, .6); poly(q, [[-24, -22], [24, -22], [24, -50], [-24, -50]], '#b0562f', 211, .4); fill(q, qq => qq.rect(-22, -76, 44, 8), '#5a2a22'); }, { ss: 1.6, col: '#8e3b2e', seed: 210 });
  K.canteen = piece([-24, -52, 24, 10], q => { poly(q, [[-16, 0], [-18, -30], [-8, -42], [8, -42], [18, -30], [16, 0]], '#7aa9b0', 220, .4); fill(q, qq => qq.rect(-6, -52, 12, 12), '#5a4630'); }, { ss: 2, col: '#7aa9b0', seed: 220 });
  K.hatT = piece([-60, -50, 60, 14], q => { poly(q, [[-54, 0], [-40, -10], [-22, -30], [0, -38], [22, -30], [40, -10], [54, 0], [30, 8], [-30, 8]], '#b99a68', 230, .6); fill(q, qq => qq.rect(-24, -16, 48, 8), '#8e3b2e'); }, { ss: 1.8, col: '#b99a68', seed: 230 });
  K.sign = piece([-100, -280, 100, 16], q => {
    poly(q, [[-8, 0], [-8, -270], [8, -270], [8, 0]], '#5a4228', 240, .5);
    poly(q, [[-90, -240], [40, -240], [64, -218], [40, -196], [-90, -196]], '#b0884a', 241, .5); poly(q, [[90, -170], [-40, -170], [-64, -148], [-40, -126], [90, -126]], '#9a7440', 242, .5);
    taper(q, [[-70, -218], [20, -218]], 2.2); taper(q, [[70, -148], [-20, -148]], 2.2);
  }, { ss: 1.4, col: '#b0884a', seed: 240 });
  K.twigA = piece([-60, -14, 6, 14], q => { poly(q, [[-56, 0], [-30, -8], [0, -8], [0, 6], [-30, 6]], '#6a4a2a', 250, .5); taper(q, [[-40, -2], [-50, -12]], 2); }, { ss: 2, col: '#6a4a2a', seed: 250 });
  K.twigB = piece([-6, -14, 60, 14], q => { poly(q, [[0, -8], [30, -8], [56, 0], [30, 6], [0, 6]], '#6a4a2a', 251, .5); taper(q, [[30, -2], [44, -14]], 2); }, { ss: 2, col: '#6a4a2a', seed: 251 });
  const jacket = (out, lin, seed, lining) => piece([-120, -140, 120, 130], q => {
    poly(q, [[-60, -110], [-30, -124], [30, -124], [60, -110], [92, -20], [118, 90], [86, 100], [64, 20], [60, 120], [-60, 120], [-64, 20], [-86, 100], [-118, 90], [-92, -20]], lining ? lin : out, seed, .7);
    if (!lining) { cut(q, qq => qq.rect(-46, 40, 34, 28)); cut(q, qq => qq.rect(12, 40, 34, 28)); taper(q, [[0, -120], [0, 118]], 2.4); for (const y of [-60, -10, 40, 90]) fill(q, qq => qq.arc(8, y, 3.5, 0, 7), '#b08a3e'); }
    else { for (const [a, b] of [[[-60, -100], [-60, 110]], [[60, -100], [60, 110]], [[-100, 70], [-70, 20]], [[100, 70], [70, 20]]]) taper(q, [a, b], 2); poly(q, [[-30, -122], [30, -122], [0, -86]], '#f2e8d0', seed + 1, .4); }
  }, { ss: 1.5, col: out, seed });
  K.jOut = jacket('#9a7a42', '#d63a2a', 260, false); K.jIn = jacket('#9a7a42', '#d63a2a', 261, true);
  K.deer = piece([-130, -190, 130, 14], q => {
    poly(q, [[-84, -84], [-40, -100], [30, -98], [64, -88], [78, -120], [96, -156], [116, -150], [112, -126], [92, -96], [66, -70], [60, 0], [48, 0], [46, -66], [20, -64], [16, 0], [4, 0], [6, -66], [-40, -64], [-46, 0], [-58, 0], [-66, -66], [-84, -62]], '#b0703a', 270, .6);
    for (const [x, y] of [[-24, -84], [10, -88], [-50, -78], [30, -72]]) fill(q, qq => qq.arc(x, y, 4, 0, 7), '#f2e8d0');
    taper(q, [[104, -152], [100, -186], [88, -196]], 3); taper(q, [[100, -172], [118, -186]], 3); taper(q, [[110, -150], [124, -176], [132, -190]], 3);
  }, { ss: 1.4, col: '#b0703a', seed: 270 });
  K.bird = piece([-50, -40, 50, 30], q => { poly(q, [[-14, 0], [-6, -12], [12, -10], [26, -2], [12, 6], [-6, 8]], '#d6468a', 280, .4); poly(q, [[-4, -10], [-30, -34], [-12, -38], [14, -12]], '#a02a60', 281, .4); fill(q, qq => qq.arc(20, -6, 2.2, 0, 7), '#fff'); }, { ss: 1.8, col: '#d6468a', seed: 280 });
  K.corn = piece([-70, -330, 70, 14], q => {
    poly(q, [[-4, 0], [-3, -260], [4, -260], [5, 0]], '#4a7a3a', 290, .4);
    for (const [s, y] of [[-1, -60], [1, -110], [-1, -160], [1, -210]]) poly(q, [[0, y], [s * 30, y - 24], [s * 62, y - 14], [s * 66, y - 4], [s * 30, y - 8]], '#5b9a44', 291 + y, .5);
    poly(q, [[4, -150], [18, -170], [26, -120], [14, -112]], '#f2c848', 295, .4); poly(q, [[14, -168], [24, -172], [30, -126], [22, -120]], '#d8a82a', 296, .4);
    for (let k = 0; k < 4; k++) taper(q, [[28 + k * 4, -250 - k * 6], [48 + k * 6, -300 - k * 8]], 2);
  }, { ss: 1.5, col: '#4a7a3a', seed: 290 });
  K.sap = piece([-70, -170, 70, 14], q => { poly(q, [[-3, 0], [-2, -90], [3, -90], [4, 0]], '#5a3d22', 300, .3); for (const [x, y, s] of [[-26, -96, 1], [24, -110, -1], [0, -150, 1]]) poly(q, [[0, y + 14], [x, y], [x * 1.6, y - 20], [x * .5, y - 24]], LEAF2, 301 + y, .4); }, { ss: 1.6, col: LEAF2, seed: 300 });
  K.drop = piece([-12, -26, 12, 14], q => { poly(q, [[0, -22], [9, -2], [0, 10], [-9, -2]], '#7ab8e0', 310, .3); }, { ss: 2, col: '#7ab8e0', seed: 310 });
  K.cloud = piece([-190, -110, 190, 90], q => {
    poly(q, [[-170, 40], [-176, 0], [-130, -36], [-110, -70], [-60, -84], [-20, -60], [20, -90], [76, -70], [96, -30], [150, -24], [176, 12], [160, 44]], '#cfd8dc', 320, .9); cloudCut(q, -70, -10, 40, 3, 0, 1); cloudCut(q, 60, -10, 40, 3, 0, -1);
  }, { ss: 1.3, col: '#cfd8dc', seed: 320 });
  const slab = (seed, f) => piece([-170, -230, 170, 230], q => { poly(q, [[-150, -210], [150, -214], [156, 210], [-146, 216]], '#566456', seed, .9); f(q); }, { ss: 1.2, col: '#566456', seed });
  K.slabRain = slab(330, q => { cloudCut(q, 0, -90, 80, 4, 0, 1); for (const x of [-70, -30, 10, 50, 90]) { taper(q, [[x, -20], [x - 8, 30]], 3); taper(q, [[x + 14, 40], [x + 6, 90]], 3); } swirl(q, 0, 150, 44, 2.2, 4, 0, 1); });
  K.slabEarth = slab(331, q => { rosette(q, 0, -100, 62, 8, 0, .2); cut(q, qq => { qq.moveTo(-100, 70); qq.lineTo(-50, 10); qq.lineTo(0, 70); qq.lineTo(50, 0); qq.lineTo(100, 70); qq.lineTo(90, 76); qq.lineTo(0, 78); qq.lineTo(-90, 76); qq.closePath(); }); swirl(q, 0, 150, 44, 2.2, 4, 0, -1); });
  K.log = piece([-130, -50, 130, 14], q => { poly(q, [[-120, 0], [-124, -36], [-110, -44], [110, -44], [124, -36], [120, 0]], '#5a3d22', 340, .6); fill(q, qq => qq.ellipse(116, -22, 12, 22, 0, 0, 7), '#c9a26a'); taper(q, [[-90, -30], [-30, -30]], 2); taper(q, [[0, -16], [80, -16]], 2); }, { ss: 1.4, col: '#5a3d22', seed: 340 });
  K.fireP = X.flame(110, 200, 5, '#f08a24'); K.fireP2 = X.flame(70, 140, 9, '#ffd45a');
  K.logsF = piece([-70, -40, 70, 12], q => { poly(q, [[-62, 0], [-66, -16], [56, -34], [64, -20], [60, 0]], '#4a2f1c', 350, .5); poly(q, [[62, 0], [66, -16], [-56, -34], [-64, -20], [-60, 0]], '#5a3d22', 351, .5); }, { ss: 1.6, col: '#4a2f1c', seed: 350 });
}
function kit8() {
  K.leaf1 = ['#3f7a46', '#6a9a3a', '#c9a23a', '#a8552a'].map((c, i) => piece([-30, -20, 30, 20], q => { poly(q, [[-26, 0], [-10, -14], [10, -14], [28, 0], [10, 12], [-10, 12]], c, 400 + i, .5); taper(q, [[-22, 0], [22, 0]], 1.8); }, { ss: 2, col: c, seed: 400 + i }));
  K.fly = ['#f08a24', '#5aa0d6', '#e0392b'].map((c, i) => piece([-26, -30, 26, 30], q => { poly(q, [[0, -4], [-22, -24], [-26, -4], [-6, 4]], c, 410 + i, .4); poly(q, [[0, 4], [-18, 20], [-6, 24], [0, 8]], c, 420 + i, .4); }, { ss: 2, col: c, seed: 410 + i }));
}
kit7(); kit8();
// ---------------- the forest engine: parallax layers, path, river, rays, fireflies ----------------
const gl = (gg, x, y, r, col, a) => glow(x, y, r, col, a, gg);
const mixc = (a, b, u) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * u)).join(',')})`; };
function arcs(gg, x, y, t, t0, o = {}) { for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.col || '#f0e3c4'; gg.globalAlpha = (1 - ph) * .8; gg.lineWidth = 7 * (1 - ph) + 2; gg.beginPath(); gg.arc(x, y, r, o.a0 ?? -2.4, o.a1 ?? -.7); gg.stroke(); gg.restore(); } }
const SKY = {
  morn: ['#0f2d2c', '#3a6e58', '#b9c88a'], dusk: ['#0b1d2c', '#2a5a58', '#e0a45c'], night: ['#040a1c', '#0d2a38', '#1e4442'], moon: ['#050c22', '#123246', '#2a5a56']
};
const FOG = { morn: '168,200,150', dusk: '210,160,100', night: '30,70,80', moon: '40,90,110' };
const GRD = { morn: ['#6f9a58', '#4a7a44', '#2e5a36'], dusk: ['#5a7a4a', '#3a5a3c', '#22402c'], night: ['#1a3a34', '#12302c', '#0a2220'], moon: ['#22463e', '#183a34', '#0e2a26'] };
function trunkRow(gg, t, layer, n, base, sc, a, par, cam, mode, seed, o = {}) {
  for (let k = 0; k < n; k++) {
    const x0 = (k + .5) / n * (W + 400) - 200 + (rnd(k, seed) - .5) * (W / n) * .8, x = x0 - cam * par + (o.shift || 0), v = Math.floor(rnd(k, seed + 3) * 3), s = sc * (.85 + rnd(k, seed + 4) * .35);
    if (x < -300 || x > W + 300) continue; put(gg, K.trk[v], mul(Tm(x, base + (rnd(k, seed + 5) - .5) * 14), mul(R((rnd(k, seed + 6) - .5) * .03), S(rnd(k, seed + 7) > .5 ? s : -s, s))), { shadow: layer > 1 ? .6 : 0, alpha: a });
  }
}
function pathPts(o, t) {      // the trail: centre line and width from the horizon (y=640) to the foreground
  const n = 18, L = [], Rr = [], tw = o.twist || 0;
  for (let i = 0; i <= n; i++) { const u = i / n, y = 640 + (1090 - 640) * u, w = 30 + 820 * u ** 1.5, cx = (o.px ?? 900) + (o.bend ?? 0) * (1 - u) ** 1.4 * 300 + Math.sin(u * 6 + st(t) * 1.3) * 240 * tw * u + Math.sin(u * 11 - st(t) * 2.1) * 90 * tw; L.push([cx - w / 2, y]); Rr.push([cx + w / 2, y]); }
  return { L, R: Rr, cx: u => { const uu = Math.max(0, Math.min(1, u)); const i = Math.round(uu * n); return (L[i][0] + Rr[i][0]) / 2; } };
}
function riverPts(o, t) {
  const n = 24, A = [], B = [];
  for (let i = 0; i <= n; i++) { const s = i / n, y = 650 + 440 * s, w = 80 + 1900 * s ** 1.4, cx = (o.rx ?? 1200) - 520 * s + 160 * Math.sin(s * 4.2 + .6) * (1 - s * .3); A.push([cx - w / 2, y]); B.push([cx + w / 2, y]); }
  return { A, B, s2y: s => 650 + 440 * s, cxAt: s => (o.rx ?? 1200) - 520 * s + 160 * Math.sin(s * 4.2 + .6) * (1 - s * .3), wAt: s => 80 + 1900 * s ** 1.4 };
}
function forest(gg, t, o = {}) {
  const mode = o.mode || 'morn', [c0, c1, c2] = SKY[mode], cam = o.cam || 0, gcol = GRD[mode], fog = FOG[mode], ts = st(t);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); const sg = gg.createLinearGradient(0, 0, 0, 700); sg.addColorStop(0, c0); sg.addColorStop(.6, c1); sg.addColorStop(1, c2); gg.fillStyle = sg; gg.fillRect(0, 0, W, H); gg.restore();
  if (mode === 'moon' || mode === 'night') { put(gg, K.moon, mk(1480 - cam * .05, 170, 1.5), { shadow: 0, alpha: .9 }); gl(gg, 1480 - cam * .05, 170, 520, 'rgba(160,210,255,1)', .35); }
  gl(gg, 960 - cam * .1, 640, 1100, `rgba(${fog},1)`, mode === 'morn' ? .55 : .4);
  // far layer
  trunkRow(gg, t, 0, 12, 650, .5, .6, .12, cam, mode, 11); wash(gg, .25, fog);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = gcol[0]; gg.fillRect(0, 650, W, 460); gg.restore();
  wash(gg, 0, fog);
  trunkRow(gg, t, 1, 7, 770, .82, .86, .38, cam, mode, 21);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); { const gr = gg.createLinearGradient(0, 770, 0, 1080); gr.addColorStop(0, gcol[1]); gr.addColorStop(1, gcol[2]); gg.fillStyle = gr; gg.fillRect(0, 770, W, 320); } gg.restore();
  // river
  if (o.river) {
    const r = riverPts(o.river, t), wt = o.river.col || ['#2c8088', '#16444f']; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
    gg.fillStyle = 'rgba(30,50,36,.9)'; gg.beginPath(); r.A.forEach(([x, y], i) => i ? gg.lineTo(x - 36 * (y - 640) / 440, y) : gg.moveTo(x - 4, y)); for (let i = r.B.length - 1; i >= 0; i--) gg.lineTo(r.B[i][0] + 36 * (r.B[i][1] - 640) / 440, r.B[i][1]); gg.closePath(); gg.fill();
    const wg = gg.createLinearGradient(0, 650, 0, 1090); wg.addColorStop(0, wt[0]); wg.addColorStop(1, wt[1]); gg.fillStyle = wg; gg.beginPath(); r.A.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); for (let i = r.B.length - 1; i >= 0; i--) gg.lineTo(...r.B[i]); gg.closePath(); gg.fill();
    gg.clip();
    for (let j = 0; j < 11; j++) { const u = (j + .5) / 11 * 1.8 - .9, sp = .06 + (j % 3) * .02, s0 = (ts * sp + j * .213) % 1, s1 = Math.min(1, s0 + .18 + (j % 2) * .06); gg.fillStyle = `rgba(190,240,230,${.16 + .08 * (j % 3)})`; gg.beginPath();
      for (let i = 0; i <= 8; i++) { const s = s0 + (s1 - s0) * i / 8, w = r.wAt(s), x = r.cxAt(s) + u * w * .46 + Math.sin(s * 30 + j + ts * 1.6) * 6 * s, y = r.s2y(s); i ? gg.lineTo(x, y - 2 - 8 * s) : gg.moveTo(x, y - 2 - 8 * s); }
      for (let i = 8; i >= 0; i--) { const s = s0 + (s1 - s0) * i / 8, w = r.wAt(s), x = r.cxAt(s) + u * w * .46 + Math.sin(s * 30 + j + ts * 1.6) * 6 * s, y = r.s2y(s); gg.lineTo(x, y + 2 + 8 * s); } gg.closePath(); gg.fill(); }
    for (let k = 0; k < 16; k++) { const s = .1 + .85 * ((rnd(k, 3) + ts * .05) % 1), u = rnd(k, 4) * 1.6 - .8, x = r.cxAt(s) + u * r.wAt(s) * .46, y = r.s2y(s), a = Math.max(0, Math.sin(ts * 5 + k * 2)); gg.fillStyle = `rgba(255,255,240,${.7 * a})`; gg.fillRect(x - 2 - 6 * s, y, 4 + 12 * s, 2 + 2 * s); }
    gg.restore();
  }
  if (o.path) { const p = pathPts(o.path, t); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); const pg = gg.createLinearGradient(0, 640, 0, 1090); pg.addColorStop(0, '#9a8a5a'); pg.addColorStop(1, '#c9a96a'); gg.fillStyle = pg; gg.beginPath(); p.L.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); for (let i = p.R.length - 1; i >= 0; i--) gg.lineTo(...p.R[i]); gg.closePath(); gg.fill();
    gg.fillStyle = 'rgba(80,56,30,.35)'; for (let i = 2; i < p.L.length; i += 2) { const u = i / 18, w = (p.R[i][0] - p.L[i][0]); for (const k of [-.3, .1, .32]) { gg.beginPath(); gg.ellipse((p.L[i][0] + p.R[i][0]) / 2 + k * w, p.L[i][1] + 6, w * .06 + 2, w * .018 + 1, 0, 0, 7); gg.fill(); } }
    gg.restore(); if (o.pathTufts !== false) for (let i = 1; i < p.L.length; i += 1) { const u = i / 18, s = .35 + u * 1.1; for (const [pt, d] of [[p.L[i], -1], [p.R[i], 1]]) put(gg, K.fern, mul(Tm(pt[0] + d * 6 * s, pt[1] + 4), S(d * s * .55, s * .5)), { shadow: 0, alpha: .95 }); } }
  // near ground + flanking trunks
  for (const [nx, nv] of [[40, 0], [330, 1], [1620, 2], [1900, 0]]) put(gg, K.trk[nv], mul(Tm(nx - cam * .85, 1030), S(nx > 900 ? -1.3 : 1.3, 1.3)), { shadow: .6 });
  if (o.river) { for (const [s, side, sc] of [[.6, -1, .9], [.8, 1, 1.1], [.93, -1, 1.5], [.45, 1, .6]]) { const r = riverPts(o.river, t), x = r.cxAt(s) + side * (r.wAt(s) * .5 + 50 * sc) - cam * .5, y = r.s2y(s) + 10; put(gg, K.rock, mul(Tm(x, y), S(sc * (1 + s), sc * (1 + s) * .9)), { shadow: .6 }); put(gg, K.reed, mul(Tm(x + side * 60 * sc, y), mul(R(Math.sin(ts * 1.2 + s * 9) * .05), S(sc * (1.2 + s)))), { shadow: .3 }); } }
  // ferns & flowers in front
  for (let k = 0; k < (o.ferns ?? 9); k++) { const x = ((k + .5) / (o.ferns ?? 9) * (W + 300) - 150 - cam * 1.1 + (rnd(k, 9) - .5) * 120), y = 1040 + rnd(k, 10) * 60, s = 1.1 + rnd(k, 11) * .9; put(gg, K.fern, mul(Tm(x, y), mul(R(Math.sin(ts * 1.3 + k) * .03), S(k % 2 ? s : -s, s))), { shadow: .6 }); }
  if (o.flowers) for (let k = 0; k < o.flowers; k++) { const x = rnd(k, 41) * W, y = 960 + rnd(k, 42) * 90, bl = o.bloom == null ? 1 : Math.max(0, Math.min(1, (o.bloom - (rnd(k, 43) * .3)) / .5)); if (bl > 0) put(gg, K.fl[k % 4], mul(Tm(x, y), S(.9 * bl, .9 * bl)), { shadow: .5, alpha: bl }); }
  // canopy overhang
  if (o.canopy !== false) for (let k = 0; k < 9; k++) { const x = (k / 8) * (W + 200) - 100 - cam * .9 + Math.sin(ts * .8 + k) * 12, y = -40 + (k % 3) * 30 + Math.sin(ts * 1.1 + k * 2) * 6, s = 1.5 + (k % 4) * .3; put(gg, k % 3 ? K.lfA : K.lfB, mul(Tm(x, y), mul(R(Math.sin(ts * .9 + k) * .02), S(k % 2 ? s : -s, s))), { shadow: .5, alpha: 1 }); }
  // light
  if (o.rays !== false) { const ra = o.rays ?? (mode === 'morn' ? .17 : mode === 'dusk' ? .13 : .1); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 5; k++) { const x0 = 300 + k * 330 - cam * .3 + Math.sin(ts * .5 + k) * 30, w = 70 + (k % 2) * 40, gr = gg.createLinearGradient(x0, 0, x0 + 380, 1000); gr.addColorStop(0, `rgba(${mode === 'moon' || mode === 'night' ? '150,200,255' : '255,235,170'},${ra * (.7 + .3 * Math.sin(ts * 1.2 + k * 2))})`); gr.addColorStop(1, 'rgba(255,235,170,0)'); gg.fillStyle = gr; gg.beginPath(); gg.moveTo(x0, 0); gg.lineTo(x0 + w, 0); gg.lineTo(x0 + w + 380, 1000); gg.lineTo(x0 + 380 - w * .3, 1000); gg.closePath(); gg.fill(); } gg.restore(); }
  if (mode === 'dusk' || mode === 'night' || mode === 'moon' || o.flies) for (let k = 0; k < (o.flies ?? 26); k++) { const x = (rnd(k, 51) * W + Math.sin(ts * .6 + k * 3) * 60 - cam * .5 + W * 2) % W, y = 400 + rnd(k, 52) * 520 + Math.sin(ts * .9 + k) * 30, a = Math.max(0, Math.sin(ts * 1.6 + k * 1.7)); gl(gg, x, y, 18 + 14 * a, 'rgba(230,255,140,1)', .8 * a); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(250,255,200,${a})`; gg.beginPath(); gg.arc(x, y, 2.4, 0, 7); gg.fill(); gg.restore(); }
  if (o.river && !o.noRings) riverRings(gg, t, o.river, [[.55, -.3], [.75, .35], [.4, .2]]);
  if (o.life !== false) lifeLayer(gg, t, mode, cam, o);
  if (o.mist !== 0) { for (let k = 0; k < 5; k++) gl(gg, (k * 520 + ts * 14 - cam * .4) % (W + 400) - 100, 700 + (k % 2) * 140, 560, `rgba(${fog},1)`, (o.mist ?? .22) * (mode === 'morn' ? 1 : .6)); }
  if (mode === 'dusk') wash(gg, .08, '40,10,30'); if (mode === 'night') wash(gg, .12, '0,6,20');
}

function lifeLayer(gg, t, mode, cam, o = {}) {      // falling leaves, butterflies, pollen, river rings, embers: things that are always moving
  const ts = st(t);
  if (o.leaves !== false) for (let k = 0; k < 16; k++) { const per = 9 + rnd(k, 61) * 6, q = ((ts + rnd(k, 62) * per) % per) / per, x = (rnd(k, 63) * (W + 300) - 150 + Math.sin(q * 11 + k) * 90 + q * 120 - cam * .7 + W * 2) % (W + 300) - 100, y = -40 + q * 1150; put(gg, K.leaf1[k % 4], mul(Tm(x, y), mul(R(q * 14 * (k % 2 ? 1 : -1) + Math.sin(ts * 2 + k) * .6), S(.9 + rnd(k, 64) * .8, (.9 + rnd(k, 64) * .8) * (.5 + .5 * Math.abs(Math.cos(q * 18 + k)))))), { shadow: 0, alpha: .95 * Math.min(1, q * 8) * Math.min(1, (1 - q) * 8) }); }
  if (mode === 'morn' || mode === 'dusk') for (let k = 0; k < 3; k++) { const px = 300 + k * 600 + Math.sin(ts * .5 + k * 2) * 260 + Math.sin(ts * 1.7 + k) * 40 - cam * .5, py = 600 + k * 70 + Math.sin(ts * .7 + k * 3) * 120 + Math.sin(ts * 2.3 + k) * 25, fl = Math.abs(Math.cos(ts * 11 + k * 2)); for (const d of [-1, 1]) put(gg, K.fly[k % 3], mul(Tm(px, py), mul(R(Math.sin(ts * .7 + k) * .3), S(d * (.5 + .55 * fl), .7))), { shadow: .3, alpha: .95 }); }
  if (o.pollen !== false) motes(gg, t, 0, 100, W, 800, 26, mode === 'morn' ? '255,246,200' : '230,255,190', .5);
}
function riverRings(gg, t, o, spots) { const r = riverPts(o, t), ts = st(t); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = 'rgba(210,245,240,.7)'; gg.lineWidth = 2.5; for (const [s, u] of spots) for (let j = 0; j < 3; j++) { const q = (ts * .5 + j / 3 + s) % 1, x = r.cxAt(s) + u * r.wAt(s) * .46, y = r.s2y(s) + 6; gg.globalAlpha = (1 - q) * .8; gg.beginPath(); gg.ellipse(x, y, 10 + q * 60 * (1 + s), 3 + q * 16 * (1 + s), 0, 0, 7); gg.stroke(); } gg.restore(); }
function embers(gg, t, x, y, n = 14) { const ts = st(t); for (let k = 0; k < n; k++) { const q = ((ts * .45 + k / n) % 1), ex = x + Math.sin(q * 6 + k * 2) * 60 + (rnd(k, 71) - .5) * 80 * q, ey = y - q * 520; gl(gg, ex, ey, 22, 'rgba(255,170,60,1)', .8 * (1 - q)); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(255,220,140,${1 - q})`; gg.beginPath(); gg.arc(ex, ey, 2.6 * (1 - q) + 1, 0, 7); gg.fill(); gg.restore(); } }
function eyesAt(gg, t, x, y, s, t0, o = {}) {      // a pair of glowing eyes in the dark
  const u = t - t0; if (u < 0) return; const bl = o.blink === false ? 1 : (st(t) * 10 + x) % 5 < .5 ? .1 : 1, a = Math.min(1, u / .4) * (o.a ?? 1) * (o.until && t > o.until ? Math.max(0, 1 - (t - o.until) / .3) : 1); if (a <= 0) return;
  gl(gg, x, y, 70 * s, 'rgba(255,220,90,1)', .55 * a); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.fillStyle = '#ffe36a'; for (const d of [-1, 1]) { gg.beginPath(); gg.ellipse(x + d * 15 * s, y, 7 * s, 11 * s * bl, d * .15, 0, 7); gg.fill(); } gg.fillStyle = '#2a1a05'; for (const d of [-1, 1]) { gg.beginPath(); gg.ellipse(x + d * 15 * s, y, 2.4 * s, 8 * s * bl, 0, 0, 7); gg.fill(); } gg.restore();
}
// ---------------- characters ----------------
K.cqA = makeCast('man', { col: '#2f7d6b', seed: 101 }); K.cqB = makeCast('man', { col: '#b5532e', seed: 102 }); K.cqC = makeCast('man', { col: '#7a5aa0', seed: 103 });
K.tvOut = makeCast('man', { col: '#9a7a42', seed: 91 }); K.tvIn = makeCast('man', { col: '#d63a2a', seed: 92 }); K.tvB = makeCast('man', { col: '#3a4a7a', seed: 93 }); K.tvW = makeCast('woman', { col: '#b0562f', seed: 94 });
const tg = (gg, text, x, y, t, t0, dur, o) => { if (t < t0 + dur) tag(gg, text, x, y, t, t0, { ...o, dur }); };
const [SCc, SCx] = canvas(W, H);
const SIT = { hipF: F(1.5), kneeF: 1.5, hipB: F(1.5), kneeB: 1.5, lean: 0, sF: F(.3), eF: F(.7), sB: F(.2), eB: F(.7) };
const RAISE = { sF: F(3.0), eF: F(.1), sB: F(2.7), eB: F(.1), head: -.12 };
const blinkOf = (t, k = 0) => ((t * 12 + k * 17) % 41) < 2.2;       // a quick blink every few seconds
const hopOf = (t, k = 0, h = 34) => { const q = ((t + k * .37) * 1.15) % 1; return q < .45 ? Math.sin(q / .45 * Math.PI) * h : 0; };
const elastic = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u);
function chan(gg, t, x, y, s, dir, o = {}) {      // a Chaneque: child-sized, leaf-hatted, glowing-eyed
  const C = o.cast || K.cqA, ts = st(t), sil = o.sil, kk = o.k || 0, hop = o.hop ? hopOf(ts, kk, o.hop) : 0, sq = o.sq || [1, 1];
  const air = hop > 1 ? 1 : 0, pose = { ...(o.pose || poseIdle(ts, { k: kk })), ...(air ? { kneeF: .5, kneeB: .7, hipF: F(.35), hipB: F(-.2), sF: F(1.0), sB: F(.8) } : {}) };
  const r = drawFigure(gg, C, mul(Tm(x, y - 60 - hop), S(dir * s * sq[0], s * sq[1])), pose, { shadow: o.shadow ?? .8, expr: o.expr === 'smile' || !o.expr ? (blinkOf(ts, kk) ? 'sleep' : 'smile') : o.expr, alpha: o.alpha, filter: sil ? 'brightness(0)' : o.filter });
  if (hop > 1) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = 'rgba(10,24,16,.28)'; gg.beginPath(); gg.ellipse(x, y - 52, 46 * s * (1 - hop / 90), 10 * s, 0, 0, 7); gg.fill(); gg.restore(); }
  const Ms = r.Ms, a = o.alpha ?? 1, sway = Math.sin(ts * 5 + kk) * .07 + (o.vx ? -Math.min(.35, Math.abs(o.vx) / 3000) : 0);
  if (!sil) put(gg, K.cLeafSkirt, mul(Ms.torso, mul(Tm(0, -6), R(sway))), { shadow: .4, alpha: a });
  put(gg, K.cHat, mul(Ms.head, mul(Tm(6, -112), R((o.hatTilt ?? .1) + Math.sin(ts * 4.2 + kk) * .07 + (hop > 1 ? -.18 : 0)))), { shadow: .6, alpha: a, filter: sil ? 'brightness(0)' : undefined });
  if (o.glow !== false && (sil || o.glowEyes)) { const e = ap(Ms.head, [26, -78]); gl(gg, e[0], e[1], 70 * s + 20, 'rgba(255,225,100,1)', .6 * a); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = '#ffe36a'; gg.globalAlpha = a; for (const d of [-9, 9]) { gg.beginPath(); gg.ellipse(e[0] + d * s * dir, e[1], 5 * s + 1, 8 * s + 1, 0, 0, 7); gg.fill(); } gg.restore(); }
  return r;
}
function trav(gg, t, x, y, s, dir, o = {}) {      // the traveller: olive jacket (red lining when turned inside out), a pack
  const C = o.cast || K.tvOut, ts = st(t), pose = o.pose || poseIdle(ts, { k: o.k || 0 });
  const r = drawFigure(gg, C, mul(Tm(x, y - 60), S(dir * s, s)), pose, { shadow: o.shadow ?? .9, expr: (o.expr === 'smile' || !o.expr) ? (blinkOf(ts, o.k || 3) ? 'sleep' : 'smile') : o.expr, alpha: o.alpha, filter: o.filter });
  if (o.pack !== false) put(gg, K.pack, mul(r.Ms.torso, Tm(-30, -62)), { shadow: .4, alpha: o.alpha });
  if (o.hat !== false) put(gg, K.hatT, mul(r.Ms.head, mul(Tm(4, -118), R(-.05))), { shadow: .5, alpha: o.alpha });
  return r;
}
// ---------------- scenes ----------------
const walk = (ts, hz = .55, amp = .8) => poseWalk(ts, { hz, amp });
const T_ = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
function titleCard(g, t) { const a = 1 - ssd(t, 3.0, 3.8); if (a <= .01) return; word(g, 'THE GUARDIANS', 96, '#efe2c0', 960, 170, t, T.title, { gap: .05, shadow: 1.6, alpha: a }); word(g, 'OF THE WOODS', 96, '#efe2c0', 960, 290, t, T.title + .5, { gap: .05, shadow: 1.6, alpha: a }); }
function sceneTrail(g, t) {
  const cam = t * 9; forest(g, t, { mode: 'morn', path: { px: 930, bend: .4 }, cam, ferns: 10, flowers: 9 });
  const u = T_(t, 1.2, 5.6), x = lerp(1500, 620, eio(u)), mv = u > 0 && u < 1, ts = st(t);
  trav(g, t, x, 960, 1.3, -1, { pose: mv ? walk(ts, .42, .8) : u >= 1 ? { ...poseIdle(ts), head: .28 * Math.sin(ts * 1.9) * (t < T.eyes ? 1 : 0) - (t > T.eyes ? .1 : 0), sF: F(.1) } : poseIdle(ts), expr: t > T.eyes + .4 ? 'surprise' : 'smile' });
  wash(g, .3 * ssd(t, T.notAlone, T.notAlone + 1), '0,12,12'); eyesAt(g, t, 1560, 840, 1.5, T.eyes); eyesAt(g, t, 300, 790, 1.3, T.eyes + .5); eyesAt(g, t, 1180, 720, 1, T.eyes + 1.0);
  titleCard(g, t); tg(g, 'OFF THE MAIN TRAIL', 470, 420, t, T.offTrail, 2.6, { size: 48, to: [x - 40, 700] }); tg(g, 'A QUIET RIVERBEND', 1470, 420, t, T.riverbend, 2.4, { size: 48, rot: .02 }); tg(g, "YOU AREN'T ALONE", 960, 160, t, T.notAlone, 2.6, { size: 54 });
}
function sceneRiver(g, t) {
  const u = t - 9.6; forest(g, t, { mode: 'dusk', river: { rx: 1260 }, cam: u * 8, flies: 16, ferns: 7 });
  trav(g, t, 420, 960, 1.25, 1, { pose: poseIdle(st(t)), expr: 'smile' });
  eyesAt(g, t, 1560, 790, 1.4, 11.2, { until: 13.6 }); eyesAt(g, t, 290, 720, 1.2, 14.6);
  if (t > 13.8) { const pq = T_(t, 13.8, 14.5), wave = t > 14.6 ? { ...poseIdle(st(t)), sF: F(2.0 + .4 * Math.sin(st(t) * 9)), eF: F(.6) } : poseIdle(st(t)); chan(g, t, 1440, 980, .75, -1, { pose: wave, alpha: Math.min(1, pq * 4), expr: 'smile', glowEyes: false, sq: [Math.max(.05, elastic(pq)) * (1 - .15 * Math.sin(pq * 9) * (1 - pq)), Math.max(.05, elastic(pq)) * (1 + .18 * Math.sin(pq * 9) * (1 - pq))] }); puffBurst(g, 1440, 960, t, 13.8, { n: 6, r: 90, s: .8 }); }
  tg(g, 'MEXICAN & MESOAMERICAN FOLKLORE', 960, 150, t, T.folk, 3.4, { size: 44 });
  const a = (1 - ssd(t, 16.2, 17.0)) * 1; if (a > .01) word(g, 'CHANEQUES', 132, '#efe2c0', 960, 220, t, T.chan, { gap: .06, shadow: 1.8, alpha: a });
  tg(g, 'THE EARTH', 330, 320, t, T.earth, 2.6, { size: 46, to: [330, 900] }); tg(g, 'FORESTS', 960, 330, t, T.forests, 2.4, { size: 46, to: [1050, 620] }); tg(g, 'FLOWING WATER', 1560, 360, t, T.flowing, 2.2, { size: 46, rot: .02, to: [1200, 900] });
}
function sceneSpirits(g, t) {
  const u = t - 19, ts = st(t); forest(g, t, { mode: 'morn', path: { px: 980, bend: -.35 }, cam: u * 7, ferns: 11, flowers: 12 });
  trav(g, t, 520, 960, 1.1, 1, { pose: poseIdle(ts), expr: 'surprise' });
  chan(g, t, 840, 960, .75, -1, { pose: poseIdle(ts, { k: 1 }), cast: K.cqA, hop: 26, k: 1 });
  const dash = (k, t0, y, cast, s) => { const q = (t - t0) / 2.6; if (q < 0 || q > 1) return; const x = lerp(2150, -250, q), p = poseWalk(ts, { hz: 2.8, amp: 1.5 }); for (let j = 1; j <= 4; j++) { gg_streak(g, x + 90 * j * .6, y - 100 - j * 4, 120 - j * 14, .35 - j * .06); } chan(g, t, x, y, s, -1, { pose: { ...p, lean: .22 }, cast, expr: 'surprise', vx: 920 }); const p0 = Math.floor(t * 5) / 5, x0 = lerp(2150, -250, (p0 - t0) / 2.6); if (p0 > t0) puffBurst(g, x0 + 60, y - 6, t, p0, { n: 3, r: 40, s: .5, a: .6 }); };
  dash(0, 22.2, 1000, K.cqB, .75); dash(1, 22.9, 940, K.cqC, .62); dash(2, 23.6, 1020, K.cqA, .8);
  if (t > 25.0) { const k = ssd(t, 25.0, 25.4); chan(g, t, 1560, 940, .75, -1, { pose: { ...poseIdle(ts), sF: F(1.2 + .5 * Math.sin(ts * 7)), eF: F(.2) }, cast: K.cqB, alpha: k, glowEyes: false, hop: 24, k: 2 }); chan(g, t, 1740, 950, .6, -1, { pose: poseIdle(ts, { k: 2 }), cast: K.cqC, alpha: k, hop: 30, k: 4 }); }
  tg(g, 'CHILD-SIZED', 380, 250, t, T.child, 2.4, { size: 52, to: [840, 700] }); tg(g, 'QUICK ON THEIR FEET', 1400, 250, t, T.quick, 2.6, { size: 52, rot: .02 }); tg(g, 'WHERE HUMAN PATHS MEET NATURE', 960, 180, t, T.meet, 3.4, { size: 46 });
}
function gg_streak(gg, x, y, l, a) { if (a <= 0) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.strokeStyle = '#efe2c0'; gg.lineWidth = 5; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + l, y); gg.stroke(); gg.restore(); }
function sceneGuardians(g, t) {
  const u = t - 29, ts = st(t); forest(g, t, { mode: 'morn', river: { rx: 1500 }, cam: u * 5, ferns: 8 });
  const k = ssd(t, 29.2, 29.9), pulse = 1 + .1 * Math.sin(ts * 2.2); gl(g, 900, 700, 620 * pulse, 'rgba(130,255,170,1)', .5 * k);
  { const ra = eio(T_(t, 29.7, 30.5)), lerpP = (a, b) => a + (b - a) * ra, ip = poseIdle(ts); chan(g, t, 900, 990, 1.3, 1, { pose: { ...ip, sF: lerpP(ip.sF, F(3.0 + .1 * Math.sin(ts * 2))), eF: lerpP(ip.eF, F(.1)), sB: lerpP(ip.sB, F(2.7)), eB: lerpP(ip.eB, F(.1)), head: lerpP(ip.head, -.12), bob: ip.bob - 8 * ra * (.5 + .5 * Math.sin(ts * 2.4)) }, expr: ra > .6 ? 'determined' : 'smile', alpha: Math.max(.01, k) }); }
  if (t > T.crops - .2) { for (let j = 0; j < 4; j++) { const gr = ssd(t, T.crops + j * .22, T.crops + j * .22 + 1.2); put(g, K.corn, mul(Tm(210 + j * 110, 950 + (j % 2) * 20), S(1.1 * (.1 + .9 * gr), 1.2 * gr + .05)), { shadow: .6 }); } }
  if (t > T.wild - .3) { const q = ssd(t, T.wild - .3, T.wild + 1.4), bob = Math.abs(Math.sin(ts * 3)) * 4; put(g, K.deer, mul(Tm(lerp(2100, 1560, q), 925 - bob), mul(R(Math.sin(ts * 3) * .03 * (q < 1 ? 1 : 0)), S(-1.0, 1.0))), { shadow: .8 });
    const bx = lerp(1700, -100, T_(t, T.wild, T.wild + 3.4)), by = 260 + Math.sin(ts * .9) * 40; if (t > T.wild && bx > -100) put(g, K.bird, mul(Tm(bx, by), S(-1.1, 1.1 * (.5 + .5 * Math.cos(ts * 9)) + .3)), { shadow: .4 }); }
  if (t > T.water) for (let j = 0; j < 5; j++) { const q = ((ts * .9 + j * .21) % 1), x = 1320 + j * 70, y = 300 + q * 600; put(g, K.drop, mk(x, y, 1.5), { shadow: 0, alpha: Math.sin(Math.PI * q) }); }
  const w = 1 - ssd(t, 33.0, 33.8); if (w > .01) word(g, 'GUARDIANS', 140, '#efe2c0', 960, 160, t, T.guard, { gap: .06, shadow: 1.8, alpha: w });
  tg(g, 'TREES', 1560, 260, t, T.trees, 2.6, { size: 50, to: [1560, 520] }); tg(g, 'WILDLIFE', 1500, 420, t, T.wild, 2.6, { size: 50, rot: .02, to: [1560, 760] }); tg(g, 'CROPS', 400, 360, t, T.crops, 2.6, { size: 50, to: [400, 830] }); tg(g, 'CLEAN WATER', 1020, 440, t, T.water, 2.6, { size: 50, rot: -.02, to: [1100, 800] });
}
function sceneDeities(g, t) {
  const ts = st(t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#08201f'); sg.addColorStop(1, '#173a2c'); g.fillStyle = sg; g.fillRect(0, 0, W, H); g.restore();
  for (const [x, y, c] of [[560, 480, 'rgba(120,200,255,1)'], [1360, 480, 'rgba(255,190,90,1)']]) gl(g, x, y, 520, c, .22 * ssd(t, T.rain, T.rain + 1));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1d3a2a'; g.fillRect(0, 900, W, 200); g.restore();
    const d1 = dropIn(t, T.rain - .7, 800, .5), d2 = dropIn(t, T.earthG - .7, 800, .5); if (d1) { put(g, K.slabRain, mul(Tm(560, 470 + d1.dy), S(1.25)), { shadow: 1.2 }); puffBurst(g, 560, 780, t, T.rain - .2, { n: 7, r: 140, s: 1.1 }); } if (d2) { put(g, K.slabEarth, mul(Tm(1360, 470 + d2.dy), S(1.25)), { shadow: 1.2 }); puffBurst(g, 1360, 780, t, T.earthG - .2, { n: 7, r: 140, s: 1.1 }); }
  if (t > T.rain + 1) for (let j = 0; j < 14; j++) { const q = (ts * .55 + j * .0713 * 3) % 1, x = 330 + (j % 7) * 70 + 30 * Math.sin(j), y = 700 + q * 280; put(g, K.drop, mk(x, y, 1.6), { shadow: 0, alpha: Math.min(1, q * 6) * (1 - q * .5) * ssd(t, T.rain + 1, T.rain + 2) }); }
  if (t > T.earthG) for (let j = 0; j < 12; j++) { const q = (ts * .3 + j / 12) % 1; gl(g, 1160 + (j * 53) % 400, 900 - q * 260, 24, 'rgba(255,200,100,1)', .6 * Math.sin(Math.PI * q)); }
  const grow = ssd(t, T.tend, T.tend + 2.6); put(g, K.sap, mul(Tm(1130, 985), S(.35 + 1.25 * grow, .15 + 1.4 * grow)), { shadow: .6 }); if (grow > 0 && grow < 1) gl(g, 1130, 860, 160, 'rgba(180,255,170,1)', .4);
  chan(g, t, 900, 985, .95, 1, { pose: { ...poseIdle(ts), sF: F(t > T.tend - .6 ? 1.6 + .2 * Math.sin(ts * 3) : .1), eF: F(.3) }, expr: 'smile' });
  tg(g, 'RAIN DEITIES', 560, 800, t, T.rain, 2.8, { size: 46 }); tg(g, 'EARTH DEITIES', 1360, 800, t, T.earthG, 2.8, { size: 46, rot: .02 }); tg(g, 'TENDING THE NATURAL WORLD', 960, 130, t, T.tend, 2.8, { size: 48 });
}
function sceneCare(g, t) {
  const u = t - 47.2, ts = st(t), bl = T_(t, T.bloom, T.bloom + 2.4); forest(g, t, { mode: 'dusk', river: { rx: 1100 }, cam: u * 4, ferns: 8, flowers: 16, bloom: bl, flies: 14 });
  const kn = ssd(t, 47.8, 48.8); trav(g, t, 520, 975, 1.05, 1, { pose: { ...poseIdle(ts), lean: .3 * kn, kneeF: 1.45 * kn, kneeB: 1.5 * kn, hipF: F(1.0 * kn), hipB: F(.85 * kn), sF: F(1.1 * kn), eF: F(.5) }, expr: 'smile' });
  if (kn > .9) put(g, K.canteen, mk(710, 900, 1.2, -.4), { shadow: .4 }); if (t > 48.6 && t < 51) gl(g, 700, 900, 120, 'rgba(160,240,255,1)', .4);
  chan(g, t, 1400, 950, .75, -1, { pose: t > T.gust - .4 ? { ...poseIdle(ts), ...RAISE } : { ...poseIdle(ts), head: .1 * Math.sin(ts * 3) }, cast: K.cqB, glowEyes: false });
  // the careless one: walks in, tosses a can, gets blown back by a gust of leaves
  const wx = t < T.gust ? lerp(2100, 1100, eio(T_(t, 50.2, 52.6))) : lerp(1100, 1800, eio(T_(t, T.gust, T.gust + 1.4)));
  if (t > 50.2 && t < 54.6) trav(g, t, wx, 990, 1.05, t < T.gust ? -1 : -1, { cast: K.tvB, pose: t < T.gust + 1.4 ? { ...walk(ts, .5, .9), lean: t > T.gust ? -.25 : .07 } : poseIdle(ts), expr: t > T.gust ? 'surprise' : 'smile', alpha: 1 - ssd(t, 54.0, 54.6) });
  if (t > 51.8 && t < 54) { const q = T_(t, 51.8, 52.7), cx = lerp(1090, 720, q), cy = 760 - Math.sin(q * Math.PI) * 140 + q * 130; if (q < 1) put(g, K.canteen, mul(Tm(cx, cy), R(q * 9)), { shadow: .4 }); else { const r = T_(t, T.gust, T.gust + 1.4); put(g, K.canteen, mul(Tm(lerp(720, 1500, r), 900 - Math.sin(r * Math.PI) * 220), R(r * -9)), { shadow: .4 }); } }
  if (t > T.gust && t < T.gust + 2.4) { const q = T_(t, T.gust, T.gust + 1.6); for (let j = 0; j < 22; j++) { const x = lerp(1250, 2000, ((q * 1.2 + j * .047) % 1)), y = 700 + j * 14 + Math.sin(ts * 5 + j) * 50; put(g, j % 2 ? K.lfA : K.lfB, mul(Tm(x, y), mul(R(ts * 4 + j), S(.22))), { shadow: 0, alpha: Math.sin(Math.PI * Math.min(1, q * 1.4)) }); } }
  if (t > T.twig) { const q = T_(t, T.twig, T.twig + .7); put(g, K.twigA, mul(Tm(1000 - 30 * q, 1040 + 10 * q), R(-.4 * q)), { shadow: .4 }); put(g, K.twigB, mul(Tm(1000 + 30 * q, 1040 + 10 * q), R(.4 * q)), { shadow: .4 }); eyesAt(g, t, 1560, 760, 1, T.twig + .2); eyesAt(g, t, 340, 740, .9, T.twig + .5); }
  tg(g, 'REWARDING CARE', 520, 330, t, T.reward, 2.6, { size: 50, to: [520, 700] }); tg(g, 'PUSHING BACK', 1500, 280, t, T.gust - .6, 3.0, { size: 50, rot: .02 }); tg(g, 'CARELESSNESS', 1240, 170, t, T.careless, 2.4, { size: 46 });
}
// the trickster world: shared by "trick" and "upside"
function trickWorld(g, t, o = {}) {
  const ts = st(t), tw = o.tw ?? 0; forest(g, t, { mode: 'dusk', path: { px: 930, bend: .2, twist: tw }, cam: (t - 57) * 6, ferns: 9, flies: 22, pathTufts: tw < .3 });
  const lost = t >= T.lost, spin = lost ? (Math.floor(ts * 1.4) % 2 ? 1 : -1) : 1;
  // the traveller
  const wx = t < 66.4 ? lerp(300, 980, T_(t, 61.0, 66.4)) : 980, walking = t > 61.0 && t < 66.4;
  if (t > 60.8) {
    const hatGone = t > T.hide, hatQ = T_(t, T.hide, T.hide + 1.2), canQ = T_(t, T.hide + 1.0, T.hide + 2.2);
    const r = trav(g, t, wx, 975, 1.1, lost ? spin : 1, { hat: !hatGone, pack: true, pose: walking ? walk(ts, .45, .9) : lost ? { ...poseIdle(ts), head: .25 * Math.sin(ts * 6), sF: F(.9), eF: F(1.2) } : hatGone ? { ...poseIdle(ts), sF: F(2.6), eF: F(1.8) } : poseIdle(ts), expr: hatGone ? 'surprise' : 'smile' });
    if (hatGone && hatQ < 1) { const h0 = ap(r.Ms.head, [4, -118]), x = lerp(h0[0], 1500, eio(hatQ)), y = lerp(h0[1], 780, hatQ) - Math.sin(hatQ * Math.PI) * 240; put(g, K.hatT, mul(Tm(x, y), R(hatQ * 12)), { shadow: .5 }); if (hatQ > .9) puffBurst(g, 1500, 800, t, T.hide + 1.1, { n: 5, r: 70, s: .8 }); }
    if (t > T.hide + 1.0 && canQ < 1) { const c0 = ap(r.Ms.torso, [30, -30]), x = lerp(c0[0], 300, eio(canQ)), y = lerp(c0[1], 800, canQ) - Math.sin(canQ * Math.PI) * 180; put(g, K.canteen, mul(Tm(x, y), R(-canQ * 10)), { shadow: .5 }); if (canQ > .9) puffBurst(g, 300, 820, t, T.hide + 2.1, { n: 5, r: 70, s: .8 }); }
  }
  if (t > 63.2) { eyesAt(g, t, 1560, 800, 1, 63.2); eyesAt(g, t, 300, 760, .9, 64.0); eyesAt(g, t, 1250, 700, .6, 65.0); }
  if (t > T.echo) for (const [x, y, w, d] of [[1500, 420, 'hoo-hoo!', 0], [380, 480, 'ha-ha-ha', .5], [1180, 330, 'heyyy…', 1.0]]) { const q = (t - T.echo - d) / 1.8; if (q > 0 && q < 1 && t < T.twist + .5) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.sin(Math.PI * q); g.font = '800 54px Fraunces'; g.fillStyle = '#efe2c0'; g.textAlign = 'center'; g.fillText(w, x, y - q * 40); g.restore(); arcs(g, x, y + 50, t, T.echo + d, { n: 2, r: 130, a0: -2.5, a1: -.6, sp: .8 }); } }
  if (t > T.twist - .4) { const q = T_(t, T.twist - .4, T.twist + 1); put(g, K.sign, mul(Tm(1560, 905), mul(R(Math.sin(ts * 6) * .6 * (1 - .4 * q) + (lost ? ts * 3 : 0)), S(1.3))), { shadow: .6 }); }
  if (lost) { const q = ssd(t, T.lost, T.lost + .3); put(g, tmP('?'), mk(wx + 20, 450 + Math.sin(ts * 5) * 8, 1.6 * q), { shadow: 1 }); }
}
const tmP = s => (tmP.c = tmP.c || {})[s] || (tmP.c[s] = tm(s, 120, 800, '#efe2c0', 55));
function sceneTrick(g, t) {
  const tw = ssd(t, T.twist, T.lost + 1.2) * 1; trickWorld(g, t, { tw });
  // 57-60.8: a big grin looms from the dark
  const k = ssd(t, 56.9, 57.8) * (1 - ssd(t, 60.0, 61.0)); if (k > .01) { wash(g, .55 * k, '2,6,14'); const ts = st(t); chan(g, t, 1290, 1330, 2.5, -1, { pose: poseIdle(ts), expr: 'smile', alpha: k, cast: K.cqB, glowEyes: true, hatTilt: .2 }); gl(g, 1230, 520, 520, 'rgba(255,215,90,1)', .25 * k); }
  tg(g, 'A TRICKSTER STREAK', 520, 170, t, T.trick, 3.2, { size: 52 }); tg(g, 'WANDERING CARELESSLY', 1450, 170, t, T.wander, 3.6, { size: 48, rot: .02 }); tg(g, 'HIDING SMALL ITEMS', 520, 330, t, T.hide - .4, 3.0, { size: 48 }); tg(g, 'STRANGE ECHOES', 700, 170, t, T.echo, 2.4, { size: 48 }); tg(g, 'TWISTED TRAILS', 1500, 170, t, T.twist, 2.4, { size: 48, rot: -.02 });
}
function sceneUpside(g, t) {
  const a = Math.PI * eio(T_(t, T.flip, T.flip + 2.2)) * (1 - eio(T_(t, T.flipBack, 84.2)));
  SCx.setTransform(1, 0, 0, 1, 0, 0); SCx.clearRect(0, 0, W, H); trickWorld(SCx, t, { tw: 1 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b1d2c'; g.fillRect(0, 0, W, H); g.translate(960, 540); g.rotate(a); const zz = Math.abs(Math.cos(a)) + 1.8 * Math.abs(Math.sin(a)); g.scale(zz, zz); g.translate(-960, -540); g.drawImage(SCc, 0, 0); g.restore();
  tg(g, 'TURNED UPSIDE DOWN', 960, 160, t, T.flip + .4, 3.8, { size: 56 });
}
function sceneCharm(g, t) {
  const ts = st(t), tw = 1 - ssd(t, 93.4, 96.2); forest(g, t, { mode: 'morn', path: { px: 930, bend: .3, twist: tw }, cam: (t - 84.2) * 5, ferns: 9, flowers: 10, pathTufts: tw < .3 });
  const turned = t > 93.0, spin = t < 90.4 ? (Math.floor(ts * 1.4) % 2 ? 1 : -1) : 1;
  trav(g, t, 760, 975, 1.15, spin, { cast: turned ? K.tvIn : K.tvOut, pose: t < 90.4 ? { ...poseIdle(ts), head: .2 * Math.sin(ts * 5), sF: F(.8), eF: F(1.1) } : poseIdle(ts), expr: t < 90.4 ? 'surprise' : turned ? 'smile' : 'determined' });
  if (t > 93.0 && t < 93.6) puffBurst(g, 760, 760, t, 93.0, { n: 8, r: 120, s: 1, warm: true });
  const fq = T_(t, T.inside, T.inside + 2.0); if (fq > 0 && fq < 1.0 || (t > T.inside && t < 93.2)) { const q = T_(t, T.inside, 93.0), ang = q * Math.PI * 2, sx = Math.cos(ang); gl(g, 1300, 470, 340, 'rgba(255,230,160,1)', .3 * Math.sin(Math.PI * Math.min(1, q))); put(g, Math.cos(ang) >= 0 ? K.jOut : K.jIn, mul(Tm(1300, 470 + Math.sin(ts * 3) * 8), S(2.1 * (Math.abs(sx) < .08 ? .08 : Math.abs(sx)), 2.1)), { shadow: 1, alpha: 1 - ssd(t, 92.7, 93.1) }); }
  const cx = t < 94.6 ? 1560 : lerp(1560, 2100, T_(t, 94.6, 97.2)), pz = t > 93.0 ? (t < 94.6 ? { ...poseIdle(ts), head: .2 * Math.sin(ts * 4), sF: F(1.5), eF: F(2.3) } : walk(ts, .9, .8)) : poseIdle(ts, { k: 1 });
  chan(g, t, cx, 960, .75, -1, { pose: pz, cast: K.cqA, expr: t > 93 && t < 94.6 ? 'surprise' : 'smile' });
  tg(g, 'SIMPLE CHARMS', 520, 170, t, T.charm, 3.0, { size: 52 }); tg(g, 'TURN IT INSIDE OUT', 560, 230, t, T.inside - .4, 3.4, { size: 50, rot: .02 }); tg(g, "CAN'T LEAD YOU ASTRAY", 640, 360, t, T.astray, 3.0, { size: 48, rot: -.02 });
}
function sceneClose(g, t) {
  const ts = st(t), z = lerp(1.14, 1.0, eio(T_(t, 99.5, 110)));
  SCx.setTransform(1, 0, 0, 1, 0, 0); SCx.clearRect(0, 0, W, H); const gg = SCx;
  forest(gg, t, { mode: 'moon', cam: (t - 97.6) * 3, ferns: 8, flies: 30, rays: .08 });
  const fa = 1 + .08 * Math.sin(ts * 14), fl = flick(t, 3);
  gl(gg, 960, 800, 800 * fl, 'rgba(255,150,60,1)', .5); gl(gg, 960, 880, 300, 'rgba(255,220,120,1)', .5);
  put(gg, K.logsF, mk(960, 940, 1.8), { shadow: .6 }); put(gg, K.fireP, mul(Tm(960, 925), S(1.5 * fa, 1.5 * fl)), { shadow: 0 }); put(gg, K.fireP2, mul(Tm(960, 925), S(1.3 * fa, 1.3 * fl)), { shadow: 0 });
  put(gg, K.log, mk(600, 905, 1.2), { shadow: .6 }); put(gg, K.log, mk(1320, 905, 1.2), { shadow: .6 });
  trav(gg, t, 620, 940, 1.0, 1, { cast: K.tvIn, pose: { ...poseIdle(ts), ...SIT }, expr: 'smile' }); trav(gg, t, 1300, 940, 1.0, -1, { cast: K.tvW, pose: { ...poseIdle(ts, { k: 2 }), ...SIT }, expr: 'smile', pack: false, hat: false });
  embers(gg, t, 960, 880); smokeCol(gg, 960, 860, t, 3, { n: 5, rise: 380, s: 1.3, a: .25, sp: .12, drift: 70 });
  const eyes = [[220, 640], [420, 560], [1500, 600], [1720, 700], [1120, 540], [780, 520], [90, 760], [1860, 580], [1350, 470], [560, 690], [1620, 520], [300, 480], [980, 470], [1790, 840]];
  eyes.forEach(([x, y], i) => eyesAt(gg, t, x, y, 1.0 + (i % 3) * .2, 101.4 + i * .65, { a: .95 }));
  wash(gg, .14, '2,6,20');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#03060f'; g.fillRect(0, 0, W, H); g.translate(960, 760); g.scale(z, z); g.translate(-960, -760); g.drawImage(SCc, 0, 0); g.restore();
  tg(g, 'PAY ATTENTION', 480, 190, t, T.attention, 2.4, { size: 52 }); tg(g, 'STAY HUMBLE', 1450, 190, t, T.humble, 2.4, { size: 52, rot: .02 }); tg(g, 'RESPECT THE PLACES THAT SUSTAIN US', 960, 300, t, T.respect, 3.8, { size: 48 });
  const e = ssd(t, T.end, T.end + 1.4); if (e > .01) { word(g, 'THE GUARDIANS', 92, '#efe2c0', 960, 380, t, T.end, { gap: .05, shadow: 1.6, alpha: e * (1 - ssd(t, 114.4, 116)) }); word(g, 'OF THE WOODS', 92, '#efe2c0', 960, 490, t, T.end + .4, { gap: .05, shadow: 1.6, alpha: e * (1 - ssd(t, 114.4, 116)) }); }
}
// ---------------- scene dispatch and transitions ----------------
const FN = { trail: sceneTrail, river: sceneRiver, spirits: sceneSpirits, guardians: sceneGuardians, deities: sceneDeities, care: sceneCare, trick: sceneTrick, upside: sceneUpside, charm: sceneCharm, close: sceneClose };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
// ---------------- the vertical frame: the 16:9 stage is a movable window; canopy above and foreground below fill 9:16 ----------------
const VW = cv.width, VH = cv.height, GY = 1430;           // frame size; where the stage ground line (y=960) sits on screen
const [ZCc, ZC] = canvas(W, H), [FBc, FB] = canvas(VW, VH), [AVc, AV] = canvas(1, 1);
const CAMK = [      // per scene: [t, stage x at the frame centre, zoom] keyframes (eased); window is 1080/zoom stage-px wide
  [[0, 1400, 1.25], [1.2, 1400, 1.25], [5.6, 720, 1.25], [7.4, 760, 1.25], [8.2, 930, .85], [9.6, 930, .85]],
  [[9.6, 640, 1.2], [12.6, 640, 1.2], [13.6, 1000, 1.0], [14.6, 950, .9], [19, 950, .9]],
  [[19, 700, 1.2], [21.8, 700, 1.2], [22.6, 960, .9], [24.8, 960, .9], [25.6, 1250, 1.0], [29, 1250, 1.0]],
  [[29, 900, 1.3], [33.8, 900, 1.3], [34.6, 1250, 1.05], [35.3, 1250, 1.05], [35.9, 520, 1.1], [36.6, 1250, 1.05], [38.6, 1250, 1.05]],
  [[38.6, 960, .95], [47.2, 960, .95]],
  [[47.2, 700, 1.15], [49.8, 700, 1.15], [50.6, 980, .9], [57, 980, .9]],
  [[57, 1150, .9], [60.5, 1150, .9], [61.5, 900, .9], [66, 940, .9], [67, 940, .9], [71.8, 980, 1.2], [75.4, 980, 1.2]],
  [[75.4, 980, 1.0], [84.2, 980, 1.0]],
  [[84.2, 760, 1.2], [90.5, 760, 1.2], [91.6, 1000, 1.0], [93.4, 1160, .9], [97.6, 1160, .9]],
  [[97.6, 960, .85], [118, 960, .85]]];
function camOf(i, t) { const kf = CAMK[i]; for (let n = 1; n < kf.length; n++) if (t < kf[n][0]) { const a = kf[n - 1], b = kf[n], u = eio(seg(t, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; } const l = kf[kf.length - 1]; return [l[1], l[2]]; }
function avgOf(y0, h) { AV.clearRect(0, 0, 1, 1); AV.drawImage(ZCc, 0, y0, W, h, 0, 0, 1, 1); const d = AV.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }
function placeScene(dst, i, ts, t) {       // draw scene i at scene time ts into the stage, then frame it on dst with the camera float
  drawScene(ZC, i, ts);
  const [cx0, k0] = camOf(i, ts), shake = shakeOf(t, T.twig, 9, .5) + shakeOf(t, T.flip, 8, .7) + shakeOf(t, 66.4, 5, .4) + shakeOf(t, 93.0, 5, .4) + shakeOf(t, T.rain - .2, 7, .4) + shakeOf(t, T.earthG - .2, 7, .4);
  const k = k0 * (1.02 + .02 * Math.sin(t * .27) + .006 * Math.sin(t * .9)), px = Math.sin(t * .21) * 10 + shake * .8, py = Math.sin(t * .17 + 1) * 8 + shake * .5;
  const cx = Math.max(VW / 2 / k, Math.min(W - VW / 2 / k, cx0)), x0 = VW / 2 + px - cx * k, y0 = GY + py - 960 * k, y1 = y0 + H * k;
  dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; noShadow(dst);
  const [tr, tg_, tb] = avgOf(0, 30), [br, bg_, bb] = avgOf(H - 30, 30), flat = i === 7;
  dst.fillStyle = `rgb(${flat ? '11,29,44' : [tr, tg_, tb]})`; dst.fillRect(0, 0, VW, VH);
  dst.imageSmoothingEnabled = true; dst.imageSmoothingQuality = 'high';
  dst.drawImage(ZCc, 0, 0, W, 6, x0, 0, W * k, y0 + 2);       // the top rows pulled upward, then canopy on top of it
  dst.drawImage(ZCc, 0, H - 6, W, 6, x0, y1 - 2, W * k, VH - y1 + 2);
  dst.drawImage(ZCc, x0, y0, W * k, H * k);
  { const gr = dst.createLinearGradient(0, y0, 0, 0); gr.addColorStop(0, `rgba(${tr * .45 | 0},${tg_ * .5 | 0},${tb * .45 | 0},.3)`); gr.addColorStop(1, `rgba(${tr * .2 | 0},${tg_ * .25 | 0},${tb * .22 | 0},.92)`); dst.fillStyle = gr; dst.fillRect(0, 0, VW, y0 + 2); }
  const ts12 = st(t);
  for (let r = Math.ceil(y0 / 140); r >= 0; r--) for (let n = 0; n < 7; n++) { const x = (n + .5 * (r % 2)) / 6 * (VW + 260) - 130 + Math.sin(ts12 * .8 + n + r) * 14, y = y0 + 20 - r * 150 + Math.sin(ts12 * 1.1 + n * 2 + r) * 7, sc = 1.9 + (n + r) % 3 * .3 + r * .15; put(dst, (n + r) % 3 ? K.lfA : K.lfB, mul(Tm(x, y), mul(R(Math.sin(ts12 * .9 + n * 3 + r) * .03), S((n + r) % 2 ? sc : -sc, sc))), { shadow: .6, alpha: 1 }); }
  { const gr = dst.createLinearGradient(0, y0 + 30, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(${tr * .15 | 0},${tg_ * .2 | 0},${tb * .15 | 0},.75)`); dst.fillStyle = gr; dst.fillRect(0, 0, VW, y0 + 30); }
  { const gr = dst.createLinearGradient(0, y1 - 40, 0, VH); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.35, `rgba(${br * .35 | 0},${bg_ * .4 | 0},${bb * .35 | 0},.85)`); gr.addColorStop(1, `rgba(${br * .15 | 0},${bg_ * .2 | 0},${bb * .15 | 0},.97)`); dst.fillStyle = gr; dst.fillRect(0, y1 - 40, VW, VH - y1 + 40); }
  if (!flat) for (let n = 0; n < 9; n++) { const x = n / 8 * (VW + 200) - 100 + Math.sin(ts12 * 1.2 + n) * 8, s2 = 1.5 + (n % 3) * .35; put(dst, K.fern, mul(Tm(x, y1 + 8 + (n % 2) * 20), mul(R(Math.sin(ts12 * 1.3 + n) * .03), S(n % 2 ? s2 : -s2, s2))), { shadow: .6 }); }
}
function leafWipe(gg, i, t, u, D) {      // the new scene is revealed behind a ragged edge of sweeping leaves
  const p = eio(u / D), dir = i % 2 ? 1 : -1, edge = dir > 0 ? -220 + (VW + 440) * p : VW + 220 - (VW + 440) * p, wob = y => 60 * Math.sin(y * .008 + p * 9) + 34 * Math.sin(y * .02 - p * 5);
  placeScene(FB, i, t, t);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.beginPath(); gg.moveTo(dir > 0 ? -50 : VW + 50, -50); for (let y = -50; y <= VH + 50; y += 30) gg.lineTo(edge + wob(y), y); gg.lineTo(dir > 0 ? -50 : VW + 50, VH + 50); gg.closePath(); gg.clip(); gg.drawImage(FBc, 0, 0); gg.restore();
  for (let k = 0; k < 30; k++) { const y = k / 29 * (VH + 120) - 60, lag = (rnd(k, 81) - .5) * 200, x = edge + wob(y) + lag * dir, sc = .55 + rnd(k, 82) * .7; put(gg, K.lfA, mul(Tm(x, y), mul(R(p * 7 * (k % 2 ? 1 : -1) + k), S(dir * sc, sc))), { shadow: .8, alpha: Math.min(1, p * 6) * Math.min(1, (1 - p) * 6 + .35) }); }
  for (let k = 0; k < 18; k++) { const y = rnd(k, 83) * VH, x = edge + wob(y) + (rnd(k, 84) - .5) * 460 * dir; put(gg, K.leaf1[k % 4], mul(Tm(x, y), mul(R(p * 10 + k), S(1.4 + rnd(k, 85)))), { shadow: .4, alpha: Math.sin(Math.PI * p) }); }
}
function drawLabels(gg, t, Q) {       // titles and tags, laid out in the top band instead of on the stage
  for (const e of Q) if (e.k === 'w') { const [s, size, col, , y, tt, t0, o] = e.a; word(gg, s, Math.round(size * .86), col, VW / 2, y * .86 + 120, tt, t0, o); }
  const tags = Q.filter(e => e.k === 't').sort((a, b) => a.a[2] - b.a[2]);
  tags.forEach((e, n) => {
    const [text, tt, t0, o] = e.a, end = t0 + (o.dur || 3), occ = tags.slice(0, n).reduce((s, f) => s + (1 - ssd(t, f.a[2] + (f.a[3].dur || 3) - .25, f.a[2] + (f.a[3].dur || 3))), 0);
    const q = st(tt - t0); if (q < 0) return; const sc0 = q < .09 ? 1.22 : q < .18 ? 1.07 : 1, p = tagPiece(text, o.col || PAL.red, Math.min(o.size || 46, 52)), fit = Math.min(1, 1000 / p.w);
    put(gg, p, mk(VW / 2, 520 + occ * 118, sc0 * fit, (n % 2 ? .012 : -.012)), { shadow: 1.2, alpha: 1 - ssd(t, end - .2, end) });
  });
}
function render(t) {
  const i = sceneAt(t), [t0, , name, tr] = SC[i], D = tr === 'fade' ? .9 : .75, u = t - t0, wipe = i > 0 && tr !== 'cut' && u < D, Q = [];
  setVQ(Q);
  if (wipe) { placeScene(g, i - 1, t0 - .001, t); leafWipe(g, i, t, u, D); } else placeScene(g, i, t, t);
  setVQ(null);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  if (!qs.get('nolabels')) drawLabels(g, t, Q);
  const fo = ssd(t, T.fade, DUR - .3); if (fo > 0) { g.fillStyle = `rgba(0,0,0,${fo})`; g.fillRect(0, 0, VW, VH); }
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
const drawSceneTo = (gg, i, t) => drawScene(gg, i, t);
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));

// ambience: a river, leaves, birds by day, crickets at night
ev(0, 'river', { dur: 56 }); ev(57, 'river', { dur: 30, v: .5 }); ev(84, 'river', { dur: 16, v: .6 });
ev(0, 'rustle', { dur: 9 }); ev(10, 'rustle', { dur: 12 }); ev(0, 'crick', { dur: 0 });
for (const t of [1.6, 3.4, 6.0, 9.0, 11.0, 15.4, 20.6, 24.0, 28.0, 31.0, 34.0, 87.0, 90.0, 94.0]) ev(t, 'bird', { v: .7 + (t % 3) * .15 });
ev(57, 'crick', { dur: 27 }); ev(97.6, 'crick', { dur: 18 });
// scene changes
for (const [a, , name] of SC) if (a > 0) ev(a - .2, 'swish', { v: .7 });
// tags
for (const t of [T.offTrail, T.riverbend, T.notAlone, T.folk, T.earth, T.forests, T.flowing, T.child, T.quick, T.meet, T.trees, T.wild, T.crops, T.water, T.rain, T.earthG, T.tend, T.reward, T.careless, T.trick, T.wander, T.hide - .4, T.echo, T.twist, T.flip + .4, T.charm, T.inside - .4, T.astray, T.attention, T.humble, T.respect]) ev(t, 'tag');
// 1: off the trail
for (let t = 1.4; t < 5.6; t += .62) ev(t, 'leafstep', { v: .6 }); ev(T.eyes, 'glint'); ev(T.eyes + .5, 'glint'); ev(T.eyes + 1.0, 'glint');
// 2: the river, the first Chaneque
ev(T.chan, 'chime'); ev(11.2, 'glint'); ev(13.8, 'poof'); ev(14.0, 'giggle'); ev(14.6, 'glint');
// 3: child-sized, quick
for (const t0 of [22.2, 22.9, 23.6]) { ev(t0, 'swish', { v: .8 }); for (let k = 0; k < 9; k++) ev(t0 + .2 + k * .27, 'patter', { v: .6 }); } ev(25.2, 'giggle');
// 4: guardians
ev(T.guard, 'chime'); ev(T.guard + .1, 'sparkle'); ev(T.wild - .2, 'leafstep'); ev(T.wild, 'bird'); ev(T.wild + .5, 'leafstep', { v: .5 }); ev(T.crops, 'grow'); ev(T.water, 'dripsnd'); ev(T.water + .6, 'dripsnd'); ev(T.water + 1.2, 'dripsnd');
// 5: the old deities
ev(T.rain - .6, 'stone'); ev(T.earthG - .6, 'stone'); ev(40.8, 'rain', { dur: 6.5 }); ev(T.tend, 'grow'); ev(T.tend + .4, 'sparkle'); ev(T.tend + 1.4, 'chime');
// 6: care and carelessness
ev(48.2, 'splash'); ev(T.bloom, 'sparkle'); ev(T.bloom + .2, 'chime'); ev(51.9, 'clank'); ev(T.gust - .2, 'wind', { dur: 3.4 }); ev(T.gust, 'rustle', { dur: 3 }); ev(T.twig, 'twsnap'); ev(T.twig + .3, 'glint'); ev(T.twig + .5, 'glint');
// 7: trickster
ev(57.1, 'giggle', { v: 1 }); ev(57.0, 'drone', { dur: 26 }); for (let t = 61.4; t < 66.2; t += .6) ev(t, 'leafstep', { v: .55 });
for (const t of [63.2, 64.0, 65.0]) ev(t, 'glint'); ev(66.4, 'swish', { v: 1.1 }); ev(67.6, 'poof'); ev(67.4, 'swish'); ev(68.6, 'poof');
ev(T.echo, 'hoo'); ev(T.echo + .5, 'laugh'); ev(T.echo + 1.0, 'hoo', { v: .7 }); ev(T.echo + 1.5, 'laugh'); ev(T.twist, 'twirl', { dur: 3 }); ev(T.twist + .2, 'creak', { dur: 1.8, v: .5 }); ev(T.lost, 'thud', { v: .3 }); ev(T.lost + .4, 'giggle', { v: .7 });
// 8: upside down
ev(T.flip, 'flip'); ev(T.flip + 1.6, 'drone', { dur: 8 }); ev(T.flipBack, 'flip');
// 9: the charm
ev(T.charm, 'chime'); for (let t = 91.4; t < 93.0; t += .3) ev(t, 'cloth', { v: .6 }); ev(93.0, 'sparkle'); ev(93.0, 'poof'); ev(94.4, 'puzzle'); for (let t = 95.0; t < 97.2; t += .6) ev(t, 'leafstep', { v: .4 });
// 10: the campfire
ev(97.6, 'fire', { dur: 18 }); ev(100, 'wind', { dur: 14 });
for (let i = 0; i < 14; i++) ev(101.4 + i * .65, 'glint', { v: .5 });
ev(T.end, 'chime'); ev(111.4, 'wind', { dur: 6 }); ev(T.fade, 'breath');
window.EV = EV;
window.READY = true;
