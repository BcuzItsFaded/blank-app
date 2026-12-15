// The Family Who Lived With a Killer (Hinterkaifeck, 1922) — a vertical red paper-cut film. Everything is cut paper; nothing violent is shown: exteriors, silhouettes, candles and darkness only.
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
import { sawEdge, sawRow, taper, swirl, crescentRows } from './motifs.js';
import { clamp, lerp, seg, ss, eio, eo, ei, track } from '/core/lib.js';
import { DUR, VO, T, SC } from './story.js';

const cv = document.getElementById('cv'), g = cv.getContext('2d');
for (const f of ['600 40px "Fraunces"', '700 40px "Fraunces"', '800 40px "Fraunces"']) await document.fonts.load(f);
const W = 1080, H = 1920, GROUND = 1300;
const qs = new URLSearchParams(location.search);
let DURS = {}; try { const r = await fetch('voices/dur.json'); if (r.ok) DURS = await r.json(); } catch (e) { }
const st = t => Math.floor(t * 12) / 12;
const cam = (x, y, z) => [z, 0, 0, z, W / 2 - x * z, H / 2 - y * z];
const C0 = [1, 0, 0, 1, 0, 0];
const ssd = (t, a, b) => ss(seg(t, a, b));
const mk = (x, y, s = 1, r = 0) => mul(Tm(x, y), mul(R(r), S(s < 0 ? -s : s, Math.abs(s)) .map((v, i) => i === 0 && s < 0 ? -v : v)));
const F = a => -a;
const [OCc, OC] = canvas(W, H);

// ---------------- subtitle cues ----------------
const LINES = await (await fetch('lines.json')).json();
function chunks(text, max = 30) {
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
function stampPiece(a, b, fs = 66) {
  return piece([-300, -120, 300, 120], q => {
    const o = Pl([[-280, -100], [280, -100], [280, 100], [-280, 100]], true, .8, 9); fill(q, qq => trace(qq, o), PAL.red);
    cutTaper(q, [[-262, -82], [262, -82], [262, 82], [-262, 82], [-262, -82]], 4);
    q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 ${fs}px "Fraunces"`; q.fillText(a, 0, -8); q.font = '700 32px "Fraunces"'; q.fillText(b, 0, 58); q.restore();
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
  const printP = col => piece([-28, -26, 28, 26], q => { fill(q, qq => trace(qq, [[-11, -22], [11, -22], [14, -2], [8, 6], [-8, 6], [-14, -2]]), col); fill(q, qq => qq.ellipse(0, 17, 9, 7, 0, 0, 7), col); }, { ss: 1.6, col, seed: 3 });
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

// ---------------- Goat Sucker kit ----------------
const INK = '#0e1230', INDIGO = '#1d2552', WALL = '#35457f', EARTH = '#3a3426', BONE = '#e8dcc0', CRIM = '#6b1a2a';
function kit5() {
  if (K.k5) return; K.k5 = 1;
  const clump = (seed, c1, c2, n, h) => piece([-100, -h - 24, 100, 12], q => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 17 + (rnd(i, seed) - .5) * 12, hh = h * (.5 + .5 * rnd(i, seed + 1)), dx = (rnd(i, seed + 2) - .5) * 80;
      fill(q, qq => trace(qq, [[x - 7, 0], [x + dx * .4 - 3, -hh * .55], [x + dx, -hh], [x + dx * .4 + 5, -hh * .55], [x + 7, 0]]), i % 3 === 0 ? c2 : c1);
    }
  }, { ss: 1.5, col: c1, seed });
  K.grassA = clump(3, '#6c7438', '#a39a56', 11, 230); K.grassB = clump(9, '#5a6a34', '#8f8c4c', 9, 190); K.grassC = clump(15, '#7a7a3e', '#b2a862', 13, 260);
  K.earth = piece([-1500, -40, 1500, 1500], q => {
    const top = []; for (let x = -1480; x <= 1480; x += 60) top.push([x, -20 + 14 * Math.sin(x * .021) + (rnd(x, 7) - .5) * 14]);
    poly(q, [...top, [1480, 1480], [-1480, 1480]], EARTH, 21, 1.2);
    for (let k = 0; k < 40; k++) { const x = -1400 + rnd(k, 2) * 2800, y = 60 + rnd(k, 3) * 1300; taper(q, [[x, y], [x + 60 + rnd(k, 4) * 80, y + 6]], 2.2); }
  }, { ss: 1.0, col: EARTH, seed: 21 });
  K.fence = piece([-310, -215, 310, 18], q => {
    for (const x of [-270, -90, 90, 270]) poly(q, [[x - 15, 0], [x - 12, -190], [x + 10, -198], [x + 15, 0]], '#7a4a2a', x + 400);
    for (const y of [-150, -86]) { poly(q, [[-296, y - 13], [296, y - 17], [296, y + 11], [-296, y + 15]], '#8f5e36', y + 500); taper(q, [[-280, y - 2], [280, y - 4]], 2); }
  }, { ss: 1.4, col: '#7a4a2a', seed: 5 });
  K.goat = piece([-215, -165, 175, 12], q => {      // lying on its side, legs stiff
    poly(q, [[-112, -8], [-92, -64], [-20, -84], [70, -80], [132, -58], [142, -10], [60, 0], [-60, 0]], CREAM, 41);
    poly(q, [[-100, -62], [-150, -62], [-202, -38], [-198, -14], [-150, -6], [-100, -14]], CREAM, 42);
    fill(q, qq => trace(qq, [[-150, -62], [-164, -104], [-132, -66]]), '#b79e6c'); fill(q, qq => trace(qq, [[-120, -62], [-108, -92], [-96, -62]]), '#d8cba6');
    for (const [x, y, dx, dy] of [[-62, -76, -40, -46], [-22, -82, -6, -50], [70, -80, 30, -44], [116, -62, 52, -36]]) { fill(q, qq => trace(qq, [[x - 9, y], [x + dx - 6, y + dy], [x + dx + 6, y + dy], [x + 9, y]]), CREAM); fill(q, qq => trace(qq, [[x + dx - 8, y + dy], [x + dx, y + dy - 14], [x + dx + 8, y + dy]]), '#b79e6c'); }
    fill(q, qq => trace(qq, [[138, -44], [170, -60], [160, -34]]), CREAM);
    taper(q, [[-182, -42], [-166, -28]], 2.4); taper(q, [[-182, -28], [-166, -42]], 2.4); taper(q, [[-60, -40], [60, -38]], 2);
    cut(q, qq => { qq.arc(-114, -44, 5.5, 0, 7); qq.arc(-98, -36, 5.5, 0, 7); });     // two neat punctures
  }, { ss: 2.0, col: CREAM, seed: 41 });
  K.mesq = piece([-290, -420, 290, 18], q => {
    poly(q, [[-18, 0], [-34, -110], [-86, -210], [-40, -300], [8, -170], [46, -250], [100, -330], [30, -200], [26, -90], [20, 0]], '#4a3320', 61, .9);
    for (const [x, y, rx, ry, c] of [[-150, -260, 130, 70, '#27412f'], [0, -330, 160, 80, '#2f5238'], [150, -250, 130, 66, '#27412f'], [-40, -200, 150, 56, '#355a3e']])
      poly(q, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, r = 1 + (i % 2 ? .22 : -.1); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }), c, x + 77, 1.4);
    for (const [x, y, a] of [[-120, -230, .4], [90, -200, -.5], [-30, -150, .2], [140, -300, -.3]]) taper(q, [[x, y], [x + Math.sin(a) * 40, y + Math.cos(a) * 30]], 2.2);
    cut(q, qq => { qq.arc(-60, -250, 11, 0, 7); qq.arc(70, -290, 9, 0, 7); qq.arc(10, -190, 8, 0, 7); });
  }, { ss: 1.5, col: '#27412f', seed: 61 });
  K.chupa = piece([-230, -190, 230, 20], q => {     // the creature's hunched body (facing left); the head is a separate piece
    poly(q, [[-96, -78], [-50, -108], [30, -124], [110, -104], [166, -58], [220, -26], [170, -30], [110, -42], [30, -48], [-50, -40], [-100, -50]], CRIM, 71, .9);
    poly(q, [[-60, -70], [-34, -60], [-26, 4], [-52, 6], [-70, -2], [-66, -38]], CRIM, 72);
    poly(q, [[96, -96], [146, -62], [130, -8], [158, 8], [102, 8], [98, -34]], CRIM, 73);
    for (const x of [-52, -30, 130, 156]) fill(q, qq => trace(qq, [[x - 10, 4], [x - 4, 18], [x + 2, 4]]), BONE);
    const sp = [[-70, -104], [-30, -122], [10, -132], [50, -136], [90, -122], [126, -100], [158, -70]];
    sp.forEach(([x, y], i) => { const h = 38 + 22 * Math.sin(i * 1.4 + 1); fill(q, qq => trace(qq, [[x - 11, y + 6], [x - 2, y - h], [x + 11, y + 4]]), BONE); });
    for (const [x, y] of [[-20, -82], [30, -84], [80, -76], [-4, -62]]) cut(q, qq => { qq.arc(x, y, 5, 0, Math.PI); });
  }, { ss: 1.6, col: CRIM, seed: 71 });
  K.chupaHead = piece([-210, -260, 210, 180], q => {      // face on: wide-set eyes, a jagged mouth, a crest of spines
    poly(q, [[-150, -90], [-130, -170], [-60, -212], [60, -212], [130, -170], [150, -90], [128, 40], [60, 128], [0, 150], [-60, 128], [-128, 40]], CRIM, 75, .9);
    [-120, -80, -40, 0, 40, 80, 120].forEach((x, i) => { const h = 50 + 28 * (i % 2 ? .5 : 1) + 10 * (3 - Math.abs(i - 3)); fill(q, qq => trace(qq, [[x - 13, -196 + Math.abs(x) * .22], [x, -196 + Math.abs(x) * .22 - h], [x + 13, -196 + Math.abs(x) * .22]]), BONE); });
    cut(q, qq => { qq.ellipse(-70, -70, 30, 18, -.3, 0, 7); qq.ellipse(70, -70, 30, 18, .3, 0, 7); });
    cut(q, qq => { qq.ellipse(-16, -4, 5, 12, 0, 0, 7); qq.ellipse(16, -4, 5, 12, 0, 0, 7); });
    cut(q, qq => trace(qq, [[-92, 52], [-60, 34], [-30, 46], [0, 30], [30, 46], [60, 34], [92, 52], [70, 98], [30, 84], [0, 104], [-30, 84], [-70, 98]]));
    for (const x of [-72, -46, -22, 22, 46, 72]) fill(q, qq => trace(qq, [[x - 7, 48 - Math.abs(x) * .1], [x, 74], [x + 7, 48 - Math.abs(x) * .1]]), BONE);
    for (let k = 0; k < 10; k++) cut(q, qq => { qq.arc(-110 + rnd(k, 3) * 220, -30 + rnd(k, 4) * 120, 3.2, 0, Math.PI); });
  }, { ss: 1.5, col: CRIM, seed: 75 });
  K.tin = piece([-700, -70, 700, 70], q => {
    poly(q, [[-690, -56], [690, -64], [690, 50], [-690, 58]], '#8b94ad', 81, .8);
    for (let x = -660; x < 680; x += 36) taper(q, [[x, -54], [x + 2, 52]], 2.4);
    for (const x of [-560, -200, 200, 560]) cut(q, qq => { qq.arc(x, -30, 4, 0, 7); qq.arc(x, 30, 4, 0, 7); });
  }, { ss: 1.1, col: '#8b94ad', seed: 81 });
  K.barnWall = piece([-640, -760, 640, 20], q => {
    poly(q, [[-620, 0], [-620, -520], [0, -720], [620, -520], [620, 0]], WALL, 91, .8);
    for (let x = -600; x < 620; x += 56) taper(q, [[x, -10], [x + 1, -500 + Math.abs(x) * .32]], 2.4);
    cut(q, qq => qq.rect(-90, -430, 180, 130)); cut(q, qq => qq.rect(-200, -250, 400, 240));
    for (const x of [-200, 0, 200]) taper(q, [[x, -250], [x, -10]], 3);
  }, { ss: 1.1, col: WALL, seed: 91 });
  K.truck = piece([-350, -270, 350, 60], q => {       // a pickup, nose to the left
    poly(q, [[-340, -60], [-340, -112], [-170, -124], [-120, -214], [30, -214], [70, -124], [340, -124], [340, -58], [320, -40], [-320, -40]], '#8a1c2c', 95, .8);
    cut(q, qq => trace(qq, [[-112, -124], [-90, -196], [-12, -196], [-12, -124]])); cut(q, qq => trace(qq, [[2, -124], [2, -196], [22, -196], [48, -124]]));
    taper(q, [[-12, -124], [-12, -50]], 2.4); taper(q, [[-120, -50], [-120, -126]], 2.4); taper(q, [[70, -124], [70, -50]], 2.4);
    fill(q, qq => qq.rect(-346, -56, 30, 18), '#cfc7b0'); fill(q, qq => qq.rect(-350, -44, 22, 6), '#cfc7b0');
    for (const x of [-210, 210]) { fill(q, qq => qq.arc(x, -46, 58, 0, 7), '#15183a'); fill(q, qq => qq.arc(x, -46, 28, 0, 7), '#cfc7b0'); cut(q, qq => qq.arc(x, -46, 12, 0, 7)); }
    cut(q, qq => qq.arc(-332, -96, 12, 0, 7));
  }, { ss: 1.4, col: '#8a1c2c', seed: 95 });
  K.handle = piece([-34, -16, 34, 16], q => { fill(q, qq => qq.rect(-28, -8, 56, 16), '#cfc7b0'); cut(q, qq => qq.rect(-18, -3, 30, 6)); }, { ss: 2.4, col: '#cfc7b0', seed: 96 });
  K.gun = piece([-230, -34, 230, 34], q => {
    fill(q, qq => qq.rect(-30, -14, 250, 12), '#2d2f3d'); fill(q, qq => qq.rect(-30, -2, 200, 8), '#3b3d4e'); fill(q, qq => qq.rect(30, 2, 70, 14), '#7a4a2a');
    poly(q, [[-216, -8], [-30, -16], [-30, 6], [-150, 30], [-206, 28]], '#7a4a2a', 97, .6); taper(q, [[-190, 6], [-60, -2]], 2);
  }, { ss: 1.6, col: '#7a4a2a', seed: 97 });
  K.hand = piece([-60, -60, 60, 120], q => {
    poly(q, [[-34, 120], [-40, 10], [-30, -10], [30, -10], [40, 10], [34, 120]], '#d3a07c', 98, .8);
    for (const [x, a] of [[-30, -.3], [-10, -.1], [10, .1], [30, .3]]) fill(q, qq => trace(qq, [[x - 9, 4], [x + a * 60 - 9, -52], [x + a * 60 + 9, -52], [x + 9, 4]]), '#d3a07c');
  }, { ss: 1.5, col: '#d3a07c', seed: 98 });
  K.torch = piece([-34, -130, 34, 190], q => {
    fill(q, qq => qq.rect(-26, -10, 52, 190), '#262836'); fill(q, qq => trace(qq, [[-26, -10], [-48, -92], [48, -92], [26, -10]]), '#3b3e52'); fill(q, qq => qq.rect(-44, -110, 88, 22), '#cfc7b0');
    for (let k = 0; k < 6; k++) taper(q, [[-22, 20 + k * 26], [22, 20 + k * 26]], 2);
  }, { ss: 1.6, col: '#262836', seed: 99 });
}
kit5();
// ---------------- found-footage helpers ----------------
const hh = (t, a = 1) => [(Math.sin(t * 2.3) + .6 * Math.sin(t * 5.7 + 1) + .3 * Math.sin(t * 11.3)) * 6 * a, (Math.sin(t * 1.9 + 2) + .5 * Math.sin(t * 6.1) + .25 * Math.sin(t * 13)) * 7 * a, .006 * a * (Math.sin(t * 1.3) + .5 * Math.sin(t * 4.1))];
function hcam(x, y, z, t, a = 1, bob = 0) { const [dx, dy, r] = hh(t, a); return mul(Tm(W / 2 + dx, H / 2 + dy + bob), mul(R(r), mul(S(z), Tm(-x, -y)))); }
const NZ = []; { let s = 7; for (let k = 0; k < 5; k++) { const [c, x] = canvas(135, 240), im = x.createImageData(135, 240); for (let i = 0; i < im.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = 60 + (s >>> 24) * .75; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); NZ.push(c); } }
function grain(gg, t, a) { if (a <= 0) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.imageSmoothingEnabled = false; gg.globalAlpha = a; gg.drawImage(NZ[Math.floor(t * 24) % NZ.length], 0, 0, W, H); gg.restore(); }
function glitchAt(gg, t, t0, len = .22) {
  const u = t - t0; if (u < 0 || u > len) return; const f = Math.floor(t * 24);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < 7; k++) { const y = rnd(k, f) * H, h = 30 + rnd(k, f + 3) * 160, dx = (rnd(k, f + 5) - .5) * 220; gg.drawImage(gg.canvas, 0, y, W, h, dx, y, W, h); }
  gg.restore(); grain(gg, t, .55 * (1 - u / len));
}
function beam(gg, t, ax, ay, r, k = 1, hx = 860) {      // the flashlight: everything is dark except its cone and pool
  OC.setTransform(1, 0, 0, 1, 0, 0); OC.globalCompositeOperation = 'source-over'; OC.clearRect(0, 0, W, H);
  OC.fillStyle = `rgba(2,3,10,${beam.dk ?? .955})`; OC.fillRect(0, 0, W, H); OC.globalCompositeOperation = 'destination-out';
  const hy = H + 40, dx = ax - hx, dy = ay - hy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i < 5; i++) { const w1 = r * (.28 + .13 * i); OC.fillStyle = `rgba(0,0,0,${.15 * k})`; OC.beginPath(); OC.moveTo(hx + nx * 16, hy + ny * 16); OC.lineTo(ax + nx * w1, ay + ny * w1); OC.lineTo(ax - nx * w1, ay - ny * w1); OC.lineTo(hx - nx * 16, hy - ny * 16); OC.closePath(); OC.fill(); }
  const gr = OC.createRadialGradient(ax, ay, 0, ax, ay, r * 1.15); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(.55, `rgba(0,0,0,${.85 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); OC.fillStyle = gr; OC.fillRect(ax - r * 1.2, ay - r * 1.2, r * 2.4, r * 2.4);
  OC.globalCompositeOperation = 'source-over';
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(OCc, 0, 0); gg.restore();
  glow(ax, ay, r * 1.2, 'rgba(255,226,160,1)', .17 * k, gg); motes(gg, t, ax - r * .7, ay - r * .7, r * 1.4, r * 1.4, 14, '255,236,200', .45 * k);
  const a = Math.atan2(dx, -dy), M0 = mul(Tm(hx + 6, hy - 30 + 3 * Math.sin(t * 5)), R(a));
  put(gg, K.torch, M0, { shadow: .6 }); put(gg, K.hand, mul(M0, Tm(0, 110)), { shadow: .4 }); glow(hx + 6 + Math.sin(a) * 90, hy - 30 - Math.cos(a) * 90, 110, 'rgba(255,230,170,1)', .45 * k, gg);
}
const pad2 = n => String(Math.floor(n)).padStart(2, '0');
function camHud(gg, t, o = {}) {
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
  const vg = gg.createRadialGradient(540, 960, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); gg.fillStyle = vg; gg.fillRect(0, 0, W, H);
  gg.strokeStyle = 'rgba(255,255,255,.8)'; gg.lineWidth = 5; for (const [x, y, sx, sy] of [[50, 50, 1, 1], [W - 50, 50, -1, 1], [50, H - 50, 1, -1], [W - 50, H - 50, -1, -1]]) { gg.beginPath(); gg.moveTo(x, y + 46 * sy); gg.lineTo(x, y); gg.lineTo(x + 46 * sx, y); gg.stroke(); }
  const tc = Math.min(t, o.stop ?? 1e9);
  if (!o.noRec && (Math.floor(t * 1.4) % 2 === 0 || o.stop != null && t > o.stop)) { gg.fillStyle = '#e8222a'; gg.beginPath(); gg.arc(92, 128, 15, 0, 7); gg.fill(); }
  gg.font = 'bold 36px monospace'; gg.fillStyle = 'rgba(255,255,255,.92)'; gg.textBaseline = 'alphabetic';
  gg.fillText(o.stop != null && t > o.stop ? 'REC' : 'REC', 120, 140); gg.font = '32px monospace'; gg.fillText(`00:${pad2(tc / 60)}:${pad2(tc % 60)}`, 120, 184);
  gg.strokeStyle = 'rgba(255,255,255,.85)'; gg.lineWidth = 4; gg.strokeRect(W - 186, 104, 64, 30); gg.fillStyle = 'rgba(255,255,255,.85)'; gg.fillRect(W - 120, 114, 7, 10); gg.fillRect(W - 182, 108, 22, 22);
  gg.font = '28px monospace'; gg.textAlign = 'right'; gg.fillText('1 BAR', W - 60, 184); gg.textAlign = 'left';
  gg.restore();
}
function arcs(gg, x, y, t, t0, o = {}) { for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.col || '#f0e3c4'; gg.globalAlpha = (1 - ph) * .8; gg.lineWidth = 7 * (1 - ph) + 2; gg.beginPath(); gg.arc(x, y, r, o.a0 ?? -2.4, o.a1 ?? -.7); gg.stroke(); gg.restore(); } }
function earth(gg, C, y = 900) { put(gg, K.earth, mul(C, Tm(540, y)), { shadow: .8 }); }
function eyesGlow(gg, x, y, sep, r, a, t) { const bl = (t % 3.3) > 3.15 ? .08 : 1; for (const s of [-1, 1]) { glow(x + s * sep, y, r, 'rgba(255,176,50,1)', a * bl, gg); glow(x + s * sep, y, r * .35, 'rgba(255,240,170,1)', a * bl, gg); } }
function mateo(gg, C, t, x, y, s, face, pose, opt = {}) { return drawFigure(gg, K.pMan, mul(C, mk(x, y, face < 0 ? -s : s)), pose, { shadow: 1, expr: 'determined', ...opt }); }
function gunAt(gg, hand, ang, s = 1.2, flip = 1) { put(gg, K.gun, mul(Tm(hand[0], hand[1]), mul(R(ang), mk(0, 0, flip * s))), { shadow: .8 }); }
// ---------------- scenes ----------------
const tg = (gg, text, x, y, t, t0, dur, o) => { if (t < t0 + dur) tag(gg, text, x, y, t, t0, o); };
function barnAt(gg, C, x, y) { gg.save(); gg.setTransform(...mul(C, Tm(x, y))); gg.fillStyle = '#05060f'; gg.fillRect(-90, -430, 180, 130); gg.fillRect(-200, -250, 400, 240); gg.restore(); put(gg, K.barnWall, mul(C, mk(x, y, 1)), { shadow: 1 }); }
const lerpA = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2] ?? 0, b[2] ?? 0, u)];
function pathAim(t, ks) { if (t <= ks[0][0]) return ks[0].slice(1); for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) { const u = eio(seg(t, ks[i][0], ks[i + 1][0])); return lerpA(ks[i].slice(1), ks[i + 1].slice(1), u); } return ks[ks.length - 1].slice(1); }
const kneelPose = ts => ({ ...poseIdle(ts), lean: .55, head: -.3, sF: F(.85), eF: F(.6), sB: F(.55), eB: F(.7), kneeF: .9, kneeB: .85 });
const aimPose = (ts, u) => ({ ...poseIdle(ts), lean: .04, head: .02, sF: F(lerp(.2, 1.45, u)), eF: F(lerp(.3, .12, u)), sB: F(lerp(.1, 1.25, u)), eB: F(lerp(.3, .55, u)) });

function sceneGrass(g, t) {
  bg(g, 'ink'); const walk = ssd(t, 2.2, 3.2), C = hcam(540, 1000, 1 + .05 * ssd(t, 0, 8), t, 1.2, 10 * Math.abs(Math.sin(t * 6.3)) * walk);
  earth(g, C, 880); for (const x of [250, 860]) put(g, K.fence, mul(C, mk(x, 900, 1.0)), { shadow: .6 });
  const ps = []; for (let k = 0; k < 44; k++) ps.push([k, (rnd(k, 1) + t * .055) % 1]); ps.sort((a, b) => a[1] - b[1]);
  for (const [k, p] of ps) { const y = 905 + p * p * 1250, s = .22 + p * 1.9, x = 540 + (rnd(k, 2) - .5) * (400 + p * 2200); put(g, [K.grassA, K.grassB, K.grassC][k % 3], mul(C, mk(x, y, s)), { shadow: .6, alpha: Math.min(1, p * 7) }); }
  const on = ssd(t, 2.4, 3.4), ax = 540 + 34 * Math.sin(t * 1.7), ay = 1060 + 60 * Math.sin(t * 1.1) + 70 * ssd(t, 6.5, 8.4);
  beam.dk = lerp(.995, .935, on); beam(g, t, ax, ay, 380, on);
  const ta = 1 - ssd(t, 4.0, 5.0); if (ta > 0) { word(g, 'THE GOAT', 160, PAL.red, 540, 560, t, T.title, { gap: .09, shadow: 1.6, alpha: ta }); word(g, 'SUCKER', 210, '#efe2c0', 540, 790, t, T.title + .8, { gap: .1, shadow: 1.6, alpha: ta }); }
  tg(g, 'THIRD ONE THIS WEEK', 540, 400, t, T.third, 3.4, { size: 46 });
}
function sceneGoat(g, t) {
  bg(g, 'ink'); const zf = ssd(t, 10.4, 11.9) - ssd(t, 16.0, 17.6), zz = 1 + 1.4 * zf, cx = lerp(540, 300, zf), cy = lerp(1100, 1370, zf);
  const walkB = 8 * Math.abs(Math.sin(t * 5.5)) * (1 - ssd(t, 8.4, 9.6));
  let C = hcam(cx, cy, zz, t, 1.0, walkB); const sk = shakeOf(t, T.screech, 16, .5); C = mul(Tm(sk, sk * .6), C);
  earth(g, C, 880); put(g, K.mesq, mul(C, mk(1010, 1080, .95)), { shadow: .8 });
  put(g, K.fence, mul(C, mk(240, 1000, 1.5)), { shadow: .7 }); put(g, K.fence, mul(C, mk(1130, 1000, 1.5)), { shadow: .7 });
  put(g, K.goat, mul(C, mk(540, 1430, 2.2)), { shadow: 1 });
  const ts = st(Math.min(t, T.screech)), mx = lerp(-260, 190, eio(seg(t, T.mIn, T.kneel))), kn = ssd(t, T.kneel - .4, T.kneel + .4);
  if (t > T.mIn - .3 && zf < .5) { const pose = kn > .5 ? kneelPose(ts) : poseWalk(ts, { hz: .9, amp: .8 }); mateo(g, C, t, mx, 1700, 1.9, 1, { ...pose, head: pose.head - .5 * ssd(t, T.screech, T.screech + .4) }); }
  for (const [x, y, s, k] of [[110, 1560, .9, 0], [930, 1600, 1.1, 1], [640, 1000, .5, 2], [30, 1010, .6, 1]]) put(g, [K.grassA, K.grassB, K.grassC][k], mul(C, mk(x, y, s)), { shadow: .6 });
  const A = ap(C, [540, 1360]), B = ap(C, [300, 1385]);
  const [ax, ay, ar] = pathAim(t, [[8.4, 540, 1000, 360], [9.4, A[0], A[1], 400], [11.0, B[0], B[1], 330], [16.4, B[0], B[1], 380], [17.8, 480, 1360, 420], [T.screech + .6, 500, 1350, 420], [T.snap, 500, 1350, 420], [T.snap + .45, 880, 1010, 380], [25, 880, 1010, 390]]);
  beam.dk = .935; beam(g, t, ax + 6 * Math.sin(t * 9), ay + 6 * Math.sin(t * 7), ar, 1);
  arcs(g, 900, 1030, t, T.screech, { n: 3, r: 260, a0: Math.PI - 1.0, a1: Math.PI + 1.0, sp: .9 });
  tg(g, 'NO BLOOD', 700, 440, t, T.nob, 5.5, { size: 50 }); tg(g, '2 PUNCTURE WOUNDS', 680, 580, t, T.punct, 5, { size: 44, rot: .03 });
}
function sceneMesq(g, t) {
  bg(g, 'ink'); const C = hcam(540, 1050, 1.0 + .04 * ssd(t, 40, 58) - .05 * ssd(t, 62, 70), t, 1.0, 4 * Math.sin(t * 4.2) * ssd(t, 36, 38));
  earth(g, C, 900);
  for (const [x, y, s] of [[230, 1010, .8], [820, 1000, .95], [540, 1030, 1.25]]) put(g, K.mesq, mul(C, mk(x, y, s)), { shadow: .8 });
  const dart = eio(seg(t, T.dart, T.dart + 1.9)), cxp = 560 + 1250 * dart, alive = t < T.vanish ? 1 : 0, ca = ssd(t, 39.8, 41.4), br = Math.sin(t * 4.2), hissJ = shakeOf(t, T.hiss, 8, .6);
  const drawCreature = (x, a, y = 1160) => { const s = 1.05 * (1 + .012 * br), M = mul(C, mk(x, y, s, .01 * br)); put(g, K.chupa, M, { shadow: .9, alpha: a }); const H0 = ap(M, [-150, -74]); put(g, K.chupaHead, mul(Tm(H0[0], H0[1] + 4 * br), mul(R(-.06 + hissJ * .02), S(.6))), { shadow: .9, alpha: a }); return H0; };
  let head = [410, 1080];
  if (alive) { if (t > T.dart) for (let k = 3; k >= 1; k--) drawCreature(560 + 1250 * eio(seg(t - k * .05, T.dart, T.dart + 1.9)), ca * .22 / k); head = drawCreature(cxp, ca); }
  barnAt(g, C, 1560, 1210);
  for (const [x, y, s, k] of [[160, 1330, 1.1, 0], [450, 1400, 1.3, 2], [760, 1340, 1.0, 1], [1010, 1300, 1.2, 0]]) put(g, [K.grassA, K.grassB, K.grassC][k], mul(C, mk(x, y, s)), { shadow: .6 });
  const up = ssd(t, T.gunUp, T.gunUp + 1.0), r0 = mateo(g, C, t, 150, 1800, 2.3, 1, aimPose(st(t), up));
  gunAt(g, [r0.hand[0] + 80, r0.hand[1] - 10], -.08 - .05 * Math.sin(t * 1.3) + .012 * Math.sin(t * 40) * up, 1.35);
  const [ax, ay, ar] = pathAim(t, [[25, 880, 1010, 380], [27, 560, 1040, 380], [35, 560, 1040, 330], [39, 540, 1100, 330], [41.6, 560, 1150, 360], [57, 560, 1130, 360], [T.dart, 600, 1130, 360], [T.dart + 1.2, 1000, 1130, 340], [62.5, 820, 1000, 330], [66, 520, 1060, 380], [70, 300, 1130, 400]]);
  beam.dk = .935; beam(g, t, ax + 8 * Math.sin(t * 8), ay + 7 * Math.sin(t * 6), ar, 1);
  const ea = ssd(t, T.eyes, T.eyes + .5) * (t < T.vanish - .3 ? 1 : 1 - ssd(t, T.vanish - .3, T.vanish));
  if (ea > 0) eyesGlow(g, head[0] - 2, head[1] - 4, 24, 46, .95 * ea * (1 - .7 * ssd(t, T.hiss - .3, T.hiss)), t);
  if (t > T.eyes + 3 && t < T.vanish) smokeCol(g, head[0], head[1] + 30, t, 3, { n: 3, rise: 120, s: .45, a: .3, sp: .5 });
  if (t > T.hiss && t < T.hiss + 1.4) puffBurst(g, head[0], head[1] + 40, t, T.hiss, { r: 120, n: 6, s: .8 });
  tg(g, 'AMBER EYES', 760, 640, t, T.eyes + .4, 6, { size: 46 }); tg(g, 'SPINES', 790, 770, t, T.spines + .5, 6, { size: 46, rot: -.03 }); tg(g, 'TOO FAST', 700, 620, t, T.dart + .5, 2.6, { size: 52 });
}
function sceneBarn(g, t) {
  bg(g, 'ink'); const u = ssd(t, 70, 84.6), C = hcam(540, 1000, 1.35 - .3 * u, t, 1.5, 9 * Math.abs(Math.sin(t * 5.2)));
  earth(g, C, 1130); for (let k = 0; k < 70; k++) { const x = -300 + rnd(k, 5) * 1700, y = 1160 + rnd(k, 6) * 900; put(g, K.stone ??= piece([-14, -10, 14, 10], q => { poly(q, [[-10, 4], [-4, -8], [8, -6], [10, 4]], '#6b6650', 5); }, { ss: 2, col: '#6b6650', seed: 5 }), mul(C, mk(x, y, 1 + rnd(k, 7) * 1.4)), { shadow: .4 }); }
  barnAt(g, C, 540, 1300);
  const dent = t > T.thud ? 26 * Math.exp(-(t - T.thud) * 5) * Math.cos((t - T.thud) * 18) + 8 * ssd(t, T.thud, T.thud + .1) : 0;
  put(g, K.tin, mul(C, mk(230, 680 + dent, .5, -.31)), { shadow: .8 }); put(g, K.tin, mul(C, mk(850, 680 + dent * .8, .5, .31)), { shadow: .8 });
  if (t > T.thud) { const p = ap(C, [540, 650]); puffBurst(g, p[0], p[1], t, T.thud + .05, { r: 150, n: 7, s: 1.0 }); motes(g, t, p[0] - 260, p[1], 520, 600, 26, '210,200,170', .7 * (1 - ssd(t, T.thud + 3, T.thud + 6))); arcs(g, p[0], p[1], t, T.thud, { n: 3, r: 240, a0: -2.8, a1: -.3, sp: 1.2 }); }
  const mx = 250 - 60 * u, ts = st(t), ur = ssd(t, T.aimUp, T.aimUp + .8), pose = { ...aimPose(ts, 1), ...(t < T.back + 3 ? poseWalk(ts, { hz: .7, amp: .5 }) : {}) };
  const aimW = ssd(t, 70.2, 71), p2 = t < T.back + 3 ? { ...poseWalk(ts, { hz: .7, amp: .5 }), sF: F(1.3), eF: F(.2), sB: F(1.1), eB: F(.5) } : aimPose(ts, 1);
  const r0 = mateo(g, C, t, mx, 1860, 1.8, 1, p2, { expr: t > T.thud ? 'scared' : 'determined' });
  gunAt(g, [r0.hand[0] + 80, r0.hand[1] - 10], lerp(-.05, -.95, ur) + .014 * Math.sin(t * 38) * ur, 1.35);
  const [ax, ay, ar] = pathAim(t, [[70, 540, 1160, 380], [78.3, 560, 1040, 380], [78.6, 560, 860, 360], [79.4, 540, 700, 380], [82, 520, 720, 390], [84.6, 560, 760, 380]]);
  beam.dk = .935; beam(g, t, ax + 8 * Math.sin(t * 9), ay + 8 * Math.sin(t * 7), ar, 1);
  tg(g, 'ON THE ROOF', 700, 420, t, T.thud + .4, 4, { size: 52 });
}
function sceneTruck(g, t) {
  const u = t - T.swingToTruck;
  if (t >= T.bang + .0) { // the frame the camera died on, dissolving into static
    const fz = sceneTruckFrame(g, Math.min(t, T.bang - .05)); const a = ssd(t, T.bang + .2, T.bang + 2.4);
    grain(g, t, .25 + .75 * a); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let k = 0; k < 5; k++) { const y = ((t * 700 + k * 410) % (H + 200)) - 100; g.fillStyle = `rgba(255,255,255,${.1 + .12 * (k % 2)})`; g.fillRect(0, y, W, 20 + 40 * rnd(k, Math.floor(t * 24))); } g.restore();
    const fl = 1 - ssd(t, T.bang, T.bang + .55); wash(g, fl, '255,248,225'); glow(930, 1220, 800, 'rgba(255,236,170,1)', fl); return;
  }
  sceneTruckFrame(g, t);
}
function sceneTruckFrame(g, t) {
  bg(g, 'ink'); const ph1 = ssd(t, 99.6, 100.8), whip = t > T.whip && t < T.onHood;
  const cx = lerp(600, 420, ph1), cy = lerp(1240, 1180, ph1), zz = lerp(1.45 - .08 * ssd(t, 86, 95), 1.0, ph1);
  const lunge = eio(seg(t, T.lunge, T.lunge + 2.2)), shake = 1 + (whip ? 3 : 0) + 6 * lunge;
  let C = hcam(cx, cy, zz + .5 * lunge, t, shake, 0);
  earth(g, C, 1000); barnAt(g, C, 1250, 1250); put(g, K.tin, mul(C, mk(930, 640, .5, -.31)), { shadow: .8 });
  const Mt = mul(C, mk(600, 1500, 1.9)); put(g, K.truck, Mt, { shadow: 1.1 });
  const jig = t > T.fumble && t < T.whip ? .22 * Math.sin(st(t) * 17) * Math.abs(Math.sin(t * 1.3)) + .05 * Math.sin(t * 40) : 0; put(g, K.handle, mul(Mt, mul(Tm(14, -118), R(jig))), { shadow: .6 });
  const hood = [130, 1250], ca = ssd(t, T.onHood, T.onHood + .6) * (1 - ssd(t, T.lunge + .05, T.lunge + .2));
  if (ca > 0) {
    const br = Math.sin(t * 4), turn = ssd(t, 102.5, 104.4), Mc = mul(C, mk(hood[0] + 20, hood[1] + 20, 1.05, .01 * br));
    put(g, K.chupa, Mc, { shadow: .9, alpha: ca }); const H0 = ap(Mc, [-150, -74]);
    put(g, K.chupaHead, mul(Tm(H0[0], H0[1] + 4 * br), mul(R(-.1 * (1 - turn)), S(.6 * (1 + .5 * lunge)))), { shadow: .9, alpha: ca });
  }
  const hs = ap(C, [hood[0] + 20 - 157, hood[1] + 20 - 78]); if (lunge > 0) { const sc = lerp(.63, 3.2, ei(lunge)), x = lerp(hs[0], 540, lunge), y = lerp(hs[1] + 4, 930, lunge); put(g, K.chupaHead, mul(Tm(x, y), S(sc)), { shadow: 1.2 }); }
  if (t > T.whip - .6) { const mr = mateo(g, C, t, 1000, 1900, 2.1, -1, { ...aimPose(st(t), 1), head: 0 }, { expr: 'scared' }); gunAt(g, [mr.hand[0] - 80, mr.hand[1] - 10], .06 + .012 * Math.sin(t * 40), 1.35, -1); }
  const hp = ap(C, [hood[0] - 130, hood[1] - 60]);
  const [ax, ay, ar] = whip ? [540 + 420 * Math.sin((t - T.whip) * 8.6), 980 + 380 * Math.sin((t - T.whip) * 6.7 + 1), 400] : pathAim(t, [[T.swingToTruck, 619, 1262, 330], [95, 620, 1252, 360], [T.onHood + 1, hp[0] + 90, hp[1] + 20, 420], [T.lunge, hp[0] + 90, hp[1] + 20, 420], [T.lunge + 2, 540, 950, 520]]);
  beam.dk = .935; beam(g, t, ax + 8 * Math.sin(t * 9), ay + 8 * Math.sin(t * 7), ar, 1);
  const ev = ssd(t, T.onHood + .2, T.onHood + .8) * (1 - ssd(t, T.lunge + .8, T.lunge + 1.2)); if (ev > 0) eyesGlow(g, hp[0] + 6, hp[1] - 6, 26, 52, .95 * ev, t);
  if (lunge > 0) eyesGlow(g, lerp(hp[0] + 6, 540, lunge), lerp(hp[1] - 6, 880, lunge), lerp(26, 150, ei(lunge)), lerp(52, 260, ei(lunge)), .95, t);
  tg(g, 'ON THE HOOD', 700, 420, t, T.onHood + .5, 4, { size: 52 });
  return 1;
}
// ---------------- scene dispatch ----------------
const FN = { grass: sceneGrass, goat: sceneGoat, mesq: sceneMesq, barn: sceneBarn, truck: sceneTruck };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  if (t >= T.dead) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  const i = sceneAt(t), [t0, , name] = SC[i]; FN[name](g, t);
  if (t > T.bang) { /* static scene draws its own noise */ } else grain(g, t, .09);
  camHud(g, t, { stop: T.dead });
  if (i > 0) glitchAt(g, t, t0, name === 'truck' ? .5 : .22);
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
ev(.1, 'wind', { dur: 30 }); ev(.2, 'tinrattle', { dur: 14 }); ev(2.5, 'click'); for (let i = 0; i < 13; i++) ev(2.7 + i * .5, 'grassstep', { v: .5 }); ev(T.third, 'tag');
for (let i = 0; i < 6; i++) ev(8.4 + i * .5, 'grassstep', { v: .35 }); ev(T.nob, 'tag'); ev(T.punct, 'tag'); for (let i = 0; i < 5; i++) ev(T.mIn + i * .55, 'grassstep', { v: .4 }); ev(T.kneel, 'cloth'); ev(18, 'drone', { dur: 8 });
ev(T.screech, 'screech'); ev(T.snap, 'swish', { v: .7 }); ev(22.6, 'heart'); ev(23.6, 'heart'); ev(24.6, 'heart');
ev(T.gunUp, 'cloth'); ev(T.gunUp + .7, 'pump'); ev(27, 'drone', { dur: 12 }); ev(T.eyes, 'wetbreath'); for (let i = 0; i < 9; i++) ev(T.eyes + 1.2 + i * 2.2, 'wetbreath', { v: .8 }); ev(T.eyes + .4, 'tag'); ev(T.spines + .5, 'tag');
for (let i = 0; i < 14; i++) ev(33 + i * 1.7, 'heart', { v: .6 }); ev(T.hiss, 'hiss'); ev(T.dart, 'dart'); ev(T.dart + .5, 'tag'); ev(T.vanish, 'thud', { v: .35 }); for (let i = 0; i < 6; i++) ev(63 + i * 1.2, 'gravel', { v: .5 });
for (let i = 0; i < 14; i++) ev(70.4 + i * .55, 'gravel', { v: .6 }); ev(T.thud, 'tinthud'); ev(T.thud + .3, 'tinrattle', { dur: 3 }); ev(T.thud + .4, 'tag'); ev(79.5, 'drone', { dur: 6 }); for (let i = 0; i < 6; i++) ev(80 + i * .7, 'heart', { v: .8 });
ev(T.swingToTruck, 'static', { dur: .4 }); for (let i = 0; i < 9; i++) ev(T.fumble + i * 1.0, 'handle'); ev(88, 'drone', { dur: 8 }); for (let i = 0; i < 10; i++) ev(88 + i * .9, 'heart', { v: .7 });
ev(T.whip, 'swish', { v: 1 }); ev(T.whip + 1.3, 'swish', { v: .9 }); ev(T.whip + 2.4, 'swish', { v: .9 }); ev(T.onHood, 'drone', { dur: 6 }); ev(T.onHood + .5, 'tag'); ev(T.onHood + .6, 'wetbreath'); ev(103, 'hiss', { v: .6 });
ev(T.lunge, 'lunge'); ev(T.bang, 'shot'); ev(T.bang + .1, 'static', { dur: 6.2 }); ev(T.gurgle, 'gurgle'); ev(T.dead, 'dead');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
