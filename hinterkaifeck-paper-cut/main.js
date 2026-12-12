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

// ---------------- Hinterkaifeck kit ----------------
const INK = '#0e1230', INDIGO = '#1d2552', WALL = '#35457f';
function kit4() {
  if (K.k4) return; K.k4 = 1;
  K.farm = X.suburbHouse({ w: 520, h: 230, rh: 170, col: WALL, seed: 51, wins: [{ x: -150, y: -135, w: 90, h: 84 }, { x: 150, y: -135, w: 90, h: 84 }, { x: 0, y: -(230 + 170 * .58), w: 64, h: 64 }] });
  K.barn = piece([-220, -300, 220, 24], q => {
    poly(q, [[-180, -150], [-180, 0], [180, 0], [180, -150], [0, -262]], WALL, 31);
    cutTaper(q, [[-60, 0], [-60, -120], [60, -120], [60, 0]], 3.4); cutTaper(q, [[0, -120], [0, 0]], 2.4);
    cut(q, qq => qq.rect(-26, -200, 52, 34)); for (const x of [-140, -110, 110, 140]) taper(q, [[x, -10], [x, -130]], 2);
    sawRow(q, curve([[-170, -140], [0, -250], [170, -140]], false, 2), 8, 10, 1, .7);
  }, { ss: 1.4, col: WALL, seed: 31 });
  K.cow = piece([-150, -160, 160, 24], q => {
    poly(q, [[-104, -96], [80, -102], [104, -66], [100, -30], [-100, -26], [-114, -64]], CREAM, 41);
    poly(q, [[92, -100], [138, -90], [152, -52], [134, -38], [100, -52]], CREAM, 42);
    for (const x of [-84, -54, 56, 86]) fill(q, qq => qq.rect(x - 7, -34, 14, 56), CREAM);
    fill(q, qq => trace(qq, [[100, -104], [112, -130], [120, -102]]), '#b79e6c'); fill(q, qq => trace(qq, [[-110, -80], [-142, -50], [-136, -30], [-108, -56]]), CREAM);
    cut(q, qq => { qq.arc(126, -76, 4, 0, 7); }); for (const [x, y, r] of [[-50, -70, 16], [10, -60, 20], [-80, -44, 11]]) cut(q, qq => { qq.moveTo(x + r, y); qq.arc(x, y, r, 0, 7); });
    taper(q, [[130, -64], [146, -60]], 2);
  }, { ss: 1.6, col: CREAM, seed: 41 });
  K.lantern = piece([-34, -80, 34, 46], q => {
    fill(q, qq => qq.rect(-24, -36, 48, 64), GOLD); cut(q, qq => qq.rect(-16, -28, 32, 48));
    fill(q, qq => trace(qq, [[-28, -36], [0, -50], [28, -36]]), GOLD); fill(q, qq => qq.rect(-28, 26, 56, 8), GOLD);
    cut(q, qq => { qq.arc(0, -68, 14, 0, 7); qq.arc(0, -68, 9, 0, 7); }, 'evenodd'); fill(q, qq => qq.rect(-3, -54, 6, 16), GOLD);
  }, { ss: 1.8, col: GOLD, seed: 12 });
  K.news = piece([-180, -210, 180, 210], q => {
    const o = Pl([[-166, -196], [166, -202], [170, 196], [-170, 200]], true, 1.4, 6); fill(q, qq => trace(qq, o), '#f6f0de'); inset(q, o, 4, 1.6, '#f6f0de');
    cut(q, qq => qq.rect(-140, -170, 280, 46)); cut(q, qq => qq.rect(-140, -100, 130, 110));
    for (let y = -96; y < 170; y += 24) { cutTaper(q, [[0, y], [140, y + 1]], 2.6); if (y > 10) cutTaper(q, [[-140, y], [-10, y + 1]], 2.6); }
    for (let y = -60; y < 0; y += 24) cutTaper(q, [[-140, y], [-10, y]], 2.2);
  }, { ss: 1.4, col: '#e6dcc0', seed: 6 });
  K.key = piece([-130, -50, 130, 50], q => {
    fill(q, qq => qq.arc(-84, 0, 34, 0, 7), GOLD); cut(q, qq => qq.arc(-84, 0, 17, 0, 7));
    fill(q, qq => qq.rect(-52, -9, 170, 18), GOLD); fill(q, qq => qq.rect(84, 8, 18, 30), GOLD); fill(q, qq => qq.rect(110, 8, 14, 22), GOLD); cut(q, qq => qq.arc(-84, -22, 3, 0, 7));
  }, { ss: 1.6, col: GOLD, seed: 7 });
  K.case = piece([-90, -80, 90, 60], q => {
    poly(q, [[-78, -50], [78, -50], [82, 40], [-82, 40]], '#7a4a2a', 61); fill(q, qq => qq.rect(-24, -66, 48, 20), '#7a4a2a'); cut(q, qq => qq.rect(-14, -60, 28, 10));
    taper(q, [[-50, -50], [-50, 40]], 3); taper(q, [[50, -50], [50, 40]], 3); cut(q, qq => qq.rect(-8, -22, 16, 14));
  }, { ss: 1.6, col: '#7a4a2a', seed: 61 });
  K.clock = piece([-116, -116, 116, 116], q => {
    fill(q, qq => qq.arc(0, 0, 104, 0, 7), CREAM); cut(q, qq => { qq.arc(0, 0, 92, 0, 7); qq.arc(0, 0, 88, 0, 7); }, 'evenodd');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; taper(q, [[Math.sin(a) * 70, -Math.cos(a) * 70], [Math.sin(a) * 82, -Math.cos(a) * 82]], 3); }
    fill(q, qq => qq.arc(0, 0, 8, 0, 7), '#7a1426');
  }, { ss: 1.5, col: CREAM, seed: 8 });
  K.hand = piece([-10, -96, 10, 12], q => { fill(q, qq => trace(qq, [[0, -90], [6, 0], [0, 8], [-6, 0]]), '#7a1426'); }, { ss: 1.6, col: '#7a1426', seed: 9 });
  K.hatch = piece([-190, -190, 190, 190], q => {
    fill(q, qq => qq.rect(-176, -176, 352, 352), '#3a4585'); cut(q, qq => qq.rect(-150, -150, 300, 300));
    fill(q, qq => qq.rect(-146, -146, 292, 292), '#222b5c'); taper(q, [[-110, -110], [110, -110]], 2.4); taper(q, [[-110, 110], [110, 110]], 2.4);
    fill(q, qq => qq.arc(0, 112, 20, 0, 7), GOLD); cut(q, qq => qq.arc(0, 112, 11, 0, 7));
  }, { ss: 1.4, col: '#3a4585', seed: 10 });
  K.plank = piece([-560, -100, 560, 100], q => { poly(q, [[-548, -90], [548, -90], [548, 90], [-548, 90]], '#171d47', 71); for (let k = 0; k < 4; k++) taper(q, [[-520 + k * 40, -30 + k * 14], [0, -26 + k * 14], [520 - k * 20, -32 + k * 14]], 2.2); for (const x of [-500, 500]) cut(q, qq => { qq.arc(x, -66, 4, 0, 7); qq.arc(x, 66, 4, 0, 7); }); }, { ss: 1.2, col: '#171d47', seed: 71 });
  K.cardL = piece([-450, -200, 450, 200], q => { const o = Pl([[-436, -186], [436, -190], [440, 184], [-440, 188]], true, 1.2, 4); fill(q, qq => trace(qq, o), '#b09a68'); inset(q, o, 4, 1.6, '#b09a68'); cutTaper(q, [[-414, -166], [414, -170], [418, 164], [-418, 166], [-414, -166]], 3.2); }, { ss: 1.3, col: '#b09a68', seed: 30 });
  K.post = piece([-16, -330, 16, 26], q => { fill(q, qq => qq.rect(-10, -320, 20, 340), '#7a4a2a'); taper(q, [[0, -300], [2, -100]], 2); }, { ss: 1.5, col: '#7a4a2a', seed: 11 });
  // the cutaway: a farmhouse in section. Roof and walls are one frame; the attic and the room are holes.
  K.cut = piece([-450, -670, 450, 560], q => {
    poly(q, [[-440, -280], [0, -660], [440, -280], [392, -280], [392, 540], [-392, 540], [-392, -280]], '#5a1226', 81, .8);
    cut(q, qq => trace(qq, [[-350, -300], [0, -590], [350, -300], [350, -30], [-350, -30]]));
    cut(q, qq => qq.rect(-350, 20, 700, 470));
    for (let k = 1; k < 4; k++) cutTaper(q, [[-400 + k * 10, -280 - 30 * k], [0, -640 + 8 * k], [400 - k * 10, -280 - 30 * k]], 2.2);
    cut(q, qq => { qq.arc(-370, 270, 5, 0, 7); qq.arc(370, 270, 5, 0, 7); });
  }, { ss: 1.3, col: '#5a1226', seed: 81 });
}
kit4();
// ---------------- helpers for these scenes ----------------
const FX = 540, FY = 1330;       // the farmhouse base
function winGlow(gg, M, win, I, col = '255,190,96') {   // light behind a window of the farmhouse (the panes are holes in the paper)
  gg.save(); gg.setTransform(...M); gg.fillStyle = I > .01 ? `rgba(${col},${Math.min(1, I)})` : INK; gg.fillRect(win.x - win.w / 2 - 6, win.y - win.h / 2 - 6, win.w + 12, win.h + 12); gg.restore();
  if (I > .05) { const p = ap(M, [win.x, win.y]); glow(p[0], p[1], 200 * M[0], `rgba(${col},1)`, .35 * I, gg); }
}
function farmBG(g, C, t, o = {}) {
  bg(g, 'ink'); const z = C[0], Cf = [z, 0, 0, z, C[4] * .35, C[5]], Cm = [z, 0, 0, z, C[4] * .6, C[5]];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, 1100); sg.addColorStop(0, 'rgba(10,12,40,0)'); sg.addColorStop(1, 'rgba(60,40,90,.35)'); g.fillStyle = sg; g.fillRect(0, 0, W, 1300); g.restore();
  if (o.moon !== false) put(g, K.moon, mul(C, mk(900, 600, 1.3)), { shadow: .5 });
  put(g, K.far, mul(Cf, Tm(2800, 1060)), { shadow: .9 }); put(g, K.mid, mul(Cm, Tm(3000, 1190)), { shadow: .9 });
  [[60, 1300, 0], [990, 1290, 1], [230, 1320, 2], [850, 1330, 3]].forEach(([x, y, k]) => put(g, K.firs[k], mul(C, Tm(x, y)), { shadow: .8 }));
  put(g, K.snowGround, mul(C, Tm(540, 1320)), { shadow: .8 }); put(g, K.snowGround, mul(C, Tm(540, 2600)), { shadow: .8 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sh = g.createLinearGradient(0, 1250, 0, H); sh.addColorStop(0, 'rgba(14,18,60,0)'); sh.addColorStop(1, 'rgba(14,18,60,.6)'); g.fillStyle = sh; g.fillRect(0, 1250, W, H - 1250); g.restore();
  if (o.fore !== false) { put(g, K.firs[1], mul(C, mk(-70, 2050, 1.6)), { shadow: .9 }); put(g, K.firs[2], mul(C, mk(1150, 2000, 1.5)), { shadow: .9 }); }
}
function farmAt(g, C, t, o = {}) {    // the farmhouse; o.lit(i) gives each window's light (0..1)
  const s = o.s || 1.5, M = mul(C, mk(o.x ?? FX, o.y ?? FY, s)), wins = K.farm.wins;
  wins.forEach((w, i) => winGlow(g, M, w, o.lit ? o.lit(i) : (i === 2 ? 0 : 1), i === 2 && o.atticCol ? o.atticCol : undefined));
  { const d = K.farm.door; g.save(); g.setTransform(...M); g.fillStyle = o.doorCol || INK; g.fillRect(d.x - d.w / 2 - 4, -d.h - 2, d.w + 8, d.h + 4); g.restore(); }
  put(g, K.farm, M, { shadow: 1 }); return M;
}
const atticPos = (s = 1.5) => [FX, FY - (230 + 170 * .58) * s];
// the section of the house: M maps its local coordinates to the screen
const CUT = { attic: [[-350, -300], [0, -590], [350, -300], [350, -30], [-350, -30]] };
function cutaway(g, M, t, o = {}) {
  if (o.ground !== false) put(g, K.moon, mk(880, 330, 1.2), { shadow: .5 });
  g.save(); g.setTransform(...M); g.beginPath(); g.moveTo(...CUT.attic[0]); for (const p of CUT.attic) g.lineTo(...p); g.closePath(); g.rect(-350, 20, 700, 470); g.clip();
  g.fillStyle = '#0b0f2c'; g.fillRect(-360, -600, 720, 640); g.fillStyle = INDIGO; g.fillRect(-360, 20, 720, 480); g.fillStyle = '#10152e'; g.fillRect(-360, 450, 720, 60);
  g.fillStyle = '#1b2250'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 90 - 6, -30); g.lineTo(0, -590); g.lineTo(k * 90 + 6, -30); g.fill(); }      // the rafters
  g.restore();
  g.save(); g.setTransform(...M); g.beginPath(); g.moveTo(...CUT.attic[0]); for (const p of CUT.attic) g.lineTo(...p); g.closePath(); g.rect(-350, 20, 700, 470); g.clip();
  if (o.lamp !== 0) { const pl = ap(M, [0, 240]); glow(pl[0], pl[1], 360 * M[0], 'rgba(255,170,80,1)', .6 * (o.lamp ?? 1) * flick(t, 2), g); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.inside) o.inside(g, M);
  g.restore();
  put(g, K.cut, M, { shadow: 1.2 });
  if (o.ground !== false) { put(g, K.snowGround, mul(M, Tm(0, 552)), { shadow: .8 }); put(g, K.snowGround, mul(M, Tm(0, 1830)), { shadow: .8 }); put(g, K.firs[1], mul(M, mk(-470, 560, 1.5)), { shadow: .9 }); put(g, K.firs[2], mul(M, mk(480, 560, 1.4)), { shadow: .9 }); }
}
function family(g, M, t, o = {}) {      // the household around the table, in the room of the section
  const ts = st(t), kinds = [['pMan', -230, 1.18, 1], ['pWom', -110, 1.15, 1], ['pWom', 110, 1.1, -1], ['pKid', 235, .82, -1]];
  kinds.forEach(([k, x, s, f], i) => { if (o.n != null && i >= o.n) return; drawFigure(g, K[k], mul(M, mk(x, 458, s * f)), { ...poseIdle(ts, { k: i }), sF: F(.12 * Math.sin(ts + i)), eF: F(.3) }, { shadow: .8, expr: 'smile', alpha: o.alpha }); });
  put(g, K.table, mul(M, mk(0, 352, .72)), { shadow: .9 });
  put(g, K.candle, mul(M, mk(0, 352, .5)), { shadow: .6 });
  put(g, K.cflame, mul(M, mul(Tm(0, 352 - 150 * .5), mul(R(Math.sin(st(t) * 13) * .05), S(.5 * flick(t), .5 * flick(t))))), { shadow: 0 });
}
function creeper(g, M, t, o = {}) {      // the hidden one: a black crouched figure in the attic, two amber eyes
  const ts = st(t), a = o.a ?? 1, x = o.x ?? 150;
  drawFigure(g, K.pMan, mul(M, mk(x, -34, -1.05)), { ...poseIdle(ts), lean: .75, head: -.5, sF: F(.9), eF: F(.8), sB: F(.7), eB: F(.9), kneeF: .9, kneeB: .8, bob: 0 }, { shadow: 0, alpha: a, filter: 'brightness(0)' });
  const e = ap(mul(M, mk(x, -34, -1.05)), [-58, -250 * .6]);       // approximate eye height of the crouched head
  const bl = (t % 3.1) > 2.95 ? .1 : 1; glow(e[0], e[1], 34 * M[0], 'rgba(255,170,60,1)', .95 * a * bl * (o.eyes ?? 1)); glow(e[0] - 22 * M[0], e[1] + 3, 34 * M[0], 'rgba(255,170,60,1)', .8 * a * bl * (o.eyes ?? 1));
}
function arcs(g, x, y, t, t0, o = {}) {     // sound waves: cut-paper arcs that expand and fade
  for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = o.col || '#f0e3c4'; g.globalAlpha = (1 - ph) * .8; g.lineWidth = 7 * (1 - ph) + 2; g.beginPath(); g.arc(x, y, r, (o.a0 ?? -.9), (o.a1 ?? .9)); g.stroke(); g.restore(); }
}
function stepPath(i, n, a, b, curve = 0) {    // the i-th of n points on a gently bent path from a to b
  const u = i / (n - 1), x = lerp(a[0], b[0], u) + Math.sin(u * 3.1) * curve * (1 - u * .3), y = lerp(a[1], b[1], u); return [x, y, u];
}
// ---------------- the scenes ----------------
function sceneField(g, t) {
  const C = cam(540, 1480, .7 + .06 * ssd(t, 0, 7));
  farmBG(g, C, t, { moon: false }); farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? .45 * ssd(t, 4.2, 6) : i === 1 ? .35 : 0 });
  const N = 15; for (let i = 0; i < N; i++) { if (st(t) < T.prints + i * .36) continue; const [x, y, u] = stepPath(i, N, [400, 2080], [540, 1370], 90), sc = lerp(1.9, .8, u), side = i % 2 ? 1 : -1; put(g, K.printSnow, mul(C, mk(x + side * 28 * sc, y, sc, .12 * side)), { shadow: .4, alpha: .95 }); }
  drawSnow(g, t, W, H, 1, C0);
  const al = 1 - ssd(t, 6.0, 6.8);
  word(g, 'THE FAMILY WHO', 72, PAL.red, 540, 130, t, .3, { gap: .06, shadow: 1.6, alpha: al }); word(g, 'LIVED WITH A KILLER', 72, PAL.red, 540, 230, t, 1.0, { gap: .05, shadow: 1.6, alpha: al });
  tag(g, 'NONE LEADING AWAY', 740, 1040, t, T.none, { size: 44, rot: -.05 });
}
function sceneAttic(g, t) {
  bg(g, 'ink'); const k = eio(seg(t, 10.9, 12.6)), zz = lerp(1.4, .9, k), cy = lerp(-300, 30, k), M = mul(Tm(540, 960 - cy * zz), S(zz));
  const sw = ssd(t, 8.4, 9.4) * (1 - ssd(t, 12.5, 14)) + .5 * ssd(t, 16.4, 19);
  cutaway(g, M, t, { lamp: .25 + .75 * ssd(t, 11, 12.4), inside: (gg, MM) => {
    creeper(gg, MM, t, { a: .55 * sw, x: lerp(250, 150, ssd(t, 8.4, 10.6)), eyes: ssd(t, 16.6, 18.5) });
    if (t > 11.2) family(gg, MM, t, { alpha: ssd(t, 11.2, 12.4) });
    T.creak.forEach(c => { const u = st(t) - c; if (u > 0 && u < 1.2) motes(gg, t, MM[4] - 200 * zz, MM[5] - 560 * zz, 400 * zz, 300 * zz, 10, '220,210,190', .7 * (1 - u / 1.2)); });
  } });
  [['CREAK', T.creak[0], 330, 500, -.08], ['THUMP', T.creak[1], 760, 600, .07], ['SCRAPE', T.creak[2], 400, 760, -.05]].forEach(([w, t0, x, y, r]) => { const u = t - t0; if (u > 0 && u < 1.5) word(g, w, 74, '#efe2c0', x, y, t, t0, { gap: .05, shadow: 1.2, alpha: 1 - ssd(t, t0 + 1.0, t0 + 1.5) }); });
  tag(g, 'GERMANY, 1922', 540, 200, t, T.ger, { size: 54 }); tag(g, 'JUST DAYS BEFORE', 540, 300, t, T.days, { size: 44, rot: .02 });
}
function sceneGruber(g, t) {
  const C = cam(540, 1050 + 40 * ssd(t, 20.7, 28), 1.0); farmBG(g, C, t);
  farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? .5 * ssd(t, T.q + .4, T.q + 1.2) : 1, atticCol: '255,170,80' });
  const ts = st(t), look = ssd(t, 22.0, 23.2);
  drawFigure(g, K.pMan, mul(C, mk(230, 1990, 1.9)), { ...poseIdle(ts), head: -.5 * look, lean: -.05 * look, sF: F(.1), eF: F(.3) }, { shadow: 1.2, expr: 'smile' });
  const sg = dropIn(t, T.sign, 600); if (sg) { put(g, K.post, mul(C, mk(840, 2060, 1.7)), { shadow: 1 }); put(g, stampPiece('HINTERKAIFECK', 'ISOLATED FARM', 50), mul(C, mul(Tm(840, 1750 + sg.dy), mul(R(.03 * Math.sin(sg.u * 3) * Math.exp(-sg.u * .5)), S(.78)))), { shadow: 1.2 }); puffBurst(g, 840, 2060, t, T.sign + .22, { r: 100, n: 6, s: .8, warm: 1 }); }
  tag(g, 'ANDREAS GRUBER', 540, 230, t, T.andreas, { size: 60 });
  [[170, 760, 0], [400, 600, .3]].forEach(([x, y, d], i) => { const q = st(t - T.q - d); if (q >= 0) { const s = q < .09 ? 1.25 : 1, p = tm('?', 190 - i * 40, 800, '#efe2c0', 5 + i); put(g, p, [s, 0, 0, s, x - p.w / 2, y], { shadow: 1.4 }); } });
  drawSnow(g, t, W, H, 1, C);
}
function sceneClues(g, t) {
  bg(g, 'ink'); glow(540, 900, 1100, 'rgba(90,40,70,1)', .3);
  [[440, T.news], [860, T.key], [1280, T.noise]].forEach(([y, t0], i) => {
    const d = dropIn(t, t0 - .4, 800); if (!d) return; const lu = Math.max(0, d.u - .22), rot = (i - 1) * .02 + .05 * Math.exp(-lu * 4) * Math.sin(lu * 16);
    put(g, K.cardL, mul(Tm(540, y + d.dy), mul(R(rot), S(.88))), { shadow: 1.4 }); puffBurst(g, 540, y + 175, t, t0 - .4 + .22, { r: 160, n: 7, s: .9, warm: 1, spread: .5 });
    const M = mul(Tm(540, y + d.dy), R(rot));
    if (i === 0) put(g, K.news, mul(M, mul(Tm(-250, 0), mul(R(-.06), S(.72)))), { shadow: 1 });
    if (i === 1) { const a = 1 - ssd(t, T.keyGone, T.keyGone + .35); if (a > .01) put(g, K.key, mul(M, mul(Tm(-250, 0), mul(R(-.5), S(1.0)))), { shadow: 1, alpha: a }); puffBurst(g, 540 - 250, y, t, T.keyGone + .05, { r: 80, n: 6, s: .7 }); if (a < .99) put(g, K.slash, mul(M, mul(Tm(-250, 0), S(.8))), { shadow: 0, alpha: ssd(t, T.keyGone + .2, T.keyGone + .5) }); }
    if (i === 2) { put(g, K.cut, mul(M, mul(Tm(-250, 40), S(.17))), { shadow: .8 }); const ap3 = ap(M, [-250, -70]); arcs(g, ap3[0], ap3[1], t, T.noise, { n: 3, r: 120, a0: -2.6, a1: -.5 }); }
  });
  tag(g, 'NOBODY BOUGHT IT', 730, 460, t, T.news + .3, { size: 34 });
  if (t < T.keyGone) tag(g, 'HOUSE KEY', 730, 880, t, T.key + .3, { size: 38 }); else tag(g, 'KEY GONE', 730, 880, t, T.keyGone + .2, { size: 44 });
  tag(g, 'SOUNDS ABOVE', 730, 1300, t, T.noise + .3, { size: 38 });
}
function sceneMaid(g, t) {
  const C = cam(540, 1000, 1); farmBG(g, C, t);
  const pul = .5 + .5 * Math.sin(st(t) * 2.5);
  farmAt(g, C, t, { s: 1.0, x: 830, y: 1330, lit: i => i === 2 ? .8 * ssd(t, T.haunted - .5, T.haunted + .6) : 1, atticCol: '200,215,255' });
  const ap2 = atticPos(1.0); put(g, K.puff, mul(C, mk(830, ap2[1], .7 + .25 * pul)), { shadow: 0, alpha: .75 * ssd(t, T.haunted - .5, T.haunted + .6) * (.6 + .4 * pul) });
  const ts = st(t), x = lerp(640, -200, eio(seg(t, 37.6, 44.2))), r = drawFigure(g, K.pWom, mul(C, mk(x, 1480, -2.1)), { ...poseWalk(ts, { hz: .9, amp: .7 }), sF: F(.3), eF: F(.4), lean: .1 }, { shadow: 1.2, expr: 'smile', handF: 'fist' });
  put(g, K.case, mk(r.hand[0], r.hand[1] + 36, 1.0), { shadow: 1 });
  drawSnow(g, t, W, H, 1, C);
  tag(g, 'FORMER MAID', 300, 300, t, T.maid, { size: 54 }); tag(g, '"HAUNTED"', 760, 470, t, T.haunted, { size: 58, rot: .03 });
}
function sceneInside(g, t) {
  bg(g, 'indigo'); const wm = mul(Tm(540, 800), S(2.5)), rise = ssd(t, T.ghostGone + .4, T.eyes + 1.2), pul = .5 + .5 * Math.sin(st(t) * 2.5);
  windowAt(g, wm, t, () => {
    put(g, K.puff, mul(wm, mk(0, 0, 2.2 + .3 * pul)), { shadow: 0, alpha: .7 * (1 - ssd(t, T.ghostGone - .6, T.ghostGone + .3)) * (.6 + .4 * pul) });
    const M2 = mul(wm, mul(Tm(30 + (1 - rise) * 60, 90 + (1 - rise) * 200), mul(R(Math.sin(st(t) * .8) * .03), S(1.05)))), al = ssd(t, T.ghostGone + .4, T.ghostGone + 1.2);
    put(g, K.pMan.head('smile'), M2, { shadow: 0, filter: 'brightness(0)', alpha: al });
    const e1 = ap(M2, [26, -68]), e2 = ap(M2, [52, -68]), eo2 = ssd(t, T.eyes, T.eyes + .6) * ((t % 2.6) > 2.45 ? .15 : 1); glow(e1[0], e1[1], 56, 'rgba(255,170,60,1)', .95 * eo2); glow(e2[0], e2[1], 56, 'rgba(255,170,60,1)', .95 * eo2);
  });
  frostOn(g, wm, .3, 1); tag(g, 'SOMEONE WAS INSIDE', 540, 200, t, T.inside, { size: 58 });
  wash(g, .2, '0,0,14');
}
function shadowIn(g, M, win, u) {      // a dark shape crossing a lit window, seen from outside
  g.save(); g.setTransform(...M); g.beginPath(); g.rect(win.x - win.w / 2, win.y - win.h / 2, win.w, win.h); g.clip();
  const x = win.x + lerp(-win.w * .7, win.w * .7, u); g.fillStyle = '#0b0e24'; g.beginPath(); g.arc(x, win.y - 6, 14, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 30, win.y + win.h); g.quadraticCurveTo(x - 28, win.y + 12, x, win.y + 8); g.quadraticCurveTo(x + 28, win.y + 12, x + 30, win.y + win.h); g.fill(); g.restore();
}
const chimneyPos = (x, s) => [x + 130 * s, FY - 422 * s];
function sceneMarch(g, t) {
  const C = cam(540, 1090, 1 + .06 * ssd(t, 49.4, 58)); farmBG(g, C, t, { moon: false });
  const M = farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? 0 : .9 + .1 * Math.sin(st(t) * 5 + i) });
  const cp = ap(M, [130, -422]); smokeCol(g, cp[0], cp[1], t, 2, { n: 5, rise: 200, s: 1.2, a: .45, sp: .2, drift: 40 });
  word(g, 'MARCH 31', 150, PAL.red, 540, 110, t, T.mar, { gap: .07, shadow: 1.6 }); word(g, '1922', 240, '#efe2c0', 540, 270, t, T.mar + .9, { gap: .1, shadow: 1.6 });
  tag(g, 'NO ONE NOTICED', 540, 1060, t, T.noone, { size: 52 });
  drawSnow(g, t, W, H, 1, C);
}
function sceneNormal(g, t) {
  const C = cam(560, 1080, 1.0); farmBG(g, C, t);
  const up = ssd(t, T.smoke - .4, T.smoke + 1.2), M = farmAt(g, C, t, { s: 1.4, x: 400, y: 1340, lit: i => i === 2 ? 0 : .9 + .1 * Math.sin(st(t) * 5 + i) });
  put(g, K.barn, mul(C, mk(880, 1350, 1.15)), { shadow: 1 });
  const bob = Math.sin(st(t) * 5) * 3; put(g, K.cow, mul(C, mk(900, 1480 + bob, -1.25)), { shadow: 1.1 });
  [[1000, 1470], [770, 1500]].forEach(([x, y], i) => put(g, K.straw, mul(C, mk(x, y, .8 + .1 * i)), { shadow: .8 }));
  const cp = ap(M, [130, -422]); smokeCol(g, cp[0] - 0, cp[1], t, 1, { n: 6, rise: 260, s: 1.2, a: .25 + .45 * up, sp: .18 + .2 * up, drift: 50 });
  const w0 = K.farm.wins[0], wu = seg(t, T.still + .4, T.still + 2.4); if (wu > 0 && wu < 1) { const MM = mul(C, mk(400, 1340, 1.4)); shadowIn(g, MM, w0, wu); }
  tag(g, 'LOOKED NORMAL', 300, 330, t, T.normal, { size: 50 }); tag(g, 'SMOKE', 820, 560, t, T.smoke, { size: 46, to: cp });
  tag(g, 'ANIMALS FED', 780, 1010, t, T.fed, { size: 46, to: ap(mul(C, mk(900, 1480, -1.25)), [0, -90]) });
  tag(g, 'STILL LIVING THERE?', 440, 640, t, T.still, { size: 40, to: ap(mul(C, mk(400, 1340, 1.4)), [w0.x, w0.y]) });
  drawSnow(g, t, W, H, 1, C);
}
function sceneDead(g, t) {
  const C = cam(540, 1060 - 60 * ssd(t, 70.4, 73.6), 1.0 + .12 * ssd(t, 70.4, 73.6)); farmBG(g, C, t);
  const out = i => 1 - ssd(t, T.dark + i * .25, T.dark + .9 + i * .25);
  const M = farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? 0 : .9 * out(i) });
  const cp = ap(M, [130, -422]); smokeCol(g, cp[0], cp[1], t, 1, { n: 5, rise: 220, s: 1.2, a: .45 * (1 - ssd(t, T.dark, T.dark + 1.2)), sp: .2 });
  drawSnow(g, t, W, H, 1, C); wash(g, .25 + .5 * ssd(t, T.dark, 73.4), '0,0,10');
}
function sceneNeigh(g, t) {
  const C = cam(540, 1180, .95); farmBG(g, C, t);
  const door = ssd(t, T.door, T.door + .8), M = farmAt(g, C, t, { s: 1.2, y: 1330, lit: () => 0, doorCol: door > .01 ? '#2a1620' : INK });
  const ts = st(t), P = [[200, 2060], [470, 1520]], who = [['pMan', 0], ['pWom', .5], ['pMan', 1.0]];
  who.forEach(([k, d], i) => {
    const p = eo(seg(t, T.neigh - .8 + d * .5, T.door - .4)), x = lerp(P[0][0], P[1][0], p) + (i - 1) * 110 * (1 - p * .4), y = lerp(P[0][1], P[1][1], p) - i * 24, sc = lerp(1.9, 1.15, p) * (1 - i * .04), mv = p < .98;
    const pose = mv ? { ...poseWalk(ts + d, { hz: .75, amp: .7 }), head: -.05 } : (i === 0 && t > T.door ? { ...poseIdle(ts), sF: F(2.1), eF: F(1.9), head: .1, lean: -.08 } : poseIdle(ts, { k: i }));
    const r = drawFigure(g, K[k], mul(C, mk(x, y, -sc)), { ...pose, sB: F(1.3), eB: F(.6) }, { shadow: 1.1, expr: 'smile' });
    const lp = [r.hand[0] + 6, r.hand[1] + 6]; glow(lp[0], lp[1], 260 * sc / 1.5, 'rgba(255,190,90,1)', .55, g); put(g, K.lantern, mk(lp[0], lp[1] + 14, 1.1 * sc / 1.6), { shadow: .6 });
  });
  tag(g, 'DAYS LATER', 540, 230, t, T.days2, { size: 64 }); tag(g, 'NEIGHBORS', 300, 380, t, T.neigh, { size: 48 });
  drawSnow(g, t, W, H, 1, C); wash(g, .12, '0,0,14');
}
function sceneSix(g, t) {
  bg(g, 'ink'); const xs = [250, 540, 830], ys = [760, 1200];
  const cand = [0, 1, 2, 3, 4, 5].map(i => ({ x: xs[i % 3], y: ys[i < 3 ? 0 : 1], s: i === 5 ? 1.25 : 1.5 }));
  cand.forEach((c, i) => {
    let on = 1, d = null; if (i === 5) { d = dropIn(t, T.maidC, 700); if (!d) return; on = ssd(t, T.maidC + .4, T.maidC + .7); } else on = ssd(t, T.candles[i], T.candles[i] + .25);
    const sn = 1 - ssd(t, T.snuff[i], T.snuff[i] + .25), f = on * sn, y = c.y + (d ? d.dy : 0);
    glow(c.x, y - 150 * c.s, 280, 'rgba(255,170,70,1)', .5 * f * flick(t, i));
    put(g, K.candle, mk(c.x, y, c.s), { shadow: 1.2 });
    if (f > .02) put(g, K.cflame, mul(Tm(c.x, y - 150 * c.s), mul(R(Math.sin(st(t) * 13 + i) * .05), S(c.s * .95 * f * flick(t, i), c.s * 1.05 * f * flick(t, i)))), { shadow: 0 });
    if (t > T.snuff[i]) smokeCol(g, c.x, y - 150 * c.s - 10, t - T.snuff[i] + 1, i, { n: 4, rise: 200, s: .8, a: .4 * (1 - ssd(t, T.snuff[i] + 1.2, T.snuff[i] + 2.4)), sp: .5 });
    if (d) puffBurst(g, c.x, y + 20, t, T.maidC + .22, { r: 90, n: 5, s: .7, warm: 1 });
  });
  tag(g, 'SIX RESIDENTS', 540, 250, t, T.six, { size: 62 }); tag(g, 'NEWLY ARRIVED MAID', 540, 1380, t, T.maidC + .5, { size: 40 });
  wash(g, .6 * ssd(t, 86.9, 87.5), '0,0,6');
}
function sceneUnsolved(g, t) {
  bg(g, 'ink'); glow(540, 900, 1100, 'rgba(90,40,70,1)', .3); const ts = st(t);
  [[520, T.susp, 'SUSPECTS'], [1010, T.mot, 'POSSIBLE MOTIVES']].forEach(([y, t0, lab], i) => {
    const d = dropIn(t, t0 - .3, 700); if (!d) return; put(g, K.cardL, mul(Tm(540, y + d.dy), S(.88)), { shadow: 1.4 }); puffBurst(g, 540, y + 170, t, t0 - .3 + .22, { r: 150, n: 7, s: .9, warm: 1, spread: .5 });
    for (let k = 0; k < 3; k++) { const x = 300 + k * 240, q = st(t - t0 - .5 - k * .35); if (i === 0) drawFigure(g, [K.pMan, K.pWom, K.pMan][k], mul(Tm(x, y + 150 + d.dy), S(-(k === 1 ? -1 : 1) * .95, .95)), { ...poseIdle(ts, { k }) }, { shadow: 0, filter: 'brightness(0)', alpha: Math.min(1, Math.max(0, q * 4)) });
      else { const kk = [K.coin, K.key, K.news][k]; put(g, kk, mul(Tm(x, y + 10 + d.dy), mul(R(-.1 + k * .1), S([2.4, .8, .42][k]))), { shadow: 1, alpha: Math.min(1, Math.max(0, q * 4)) }); }
      if (q >= 0) { const s = q < .09 ? 1.25 : 1, p = tm('?', 120, 800, '#efe2c0', 5 + k); put(g, p, [s, 0, 0, s, x - p.w / 2 + 50, y - 110 + d.dy], { shadow: 1.2 }); } }
    tag(g, lab, 540, y - 245, t, t0, { size: 46 });
  });
  const mg = ssd(t, 90.0, 93.6), mx = 540 + 260 * Math.sin(mg * 7), my = lerp(560, 1010, mg) + 30 * Math.cos(mg * 9); if (t > T.mot && t < T.stamp) put(g, X.magnifier(), mk(mx, my, 1.6, .3), { shadow: 1.2 });
  const su = t - T.stamp; if (su > 0) { const k = su < .15 ? lerp(2.2, 1.25, su / .15) : 1.25, sh = shakeOf(t, T.stamp + .12, 16, .5); put(g, stampPiece('UNSOLVED', 'NO ONE CONVICTED'), mul(Tm(540 + sh, 1330 + sh * .6), mul(R(-.07), S(k))), { shadow: 1.4 }); if (su < .3) wash(g, .5 * (1 - su / .3), '255,240,220'); }
}
function sceneCentury(g, t) {
  const C = cam(540, 1060, .95 - .05 * ssd(t, 96.3, 102)); farmBG(g, C, t, { moon: false });
  farmAt(g, C, t, { s: 1.5, lit: () => 0 });
  drawSnow(g, t, W, H, 0, C); drawSnow(g, t, W, H, 1, C); drawSnow(g, t, W, H, 2, C);
  word(g, '100+', 270, '#efe2c0', 540, 80, t, T.hundred, { gap: .1, shadow: 1.6 }); word(g, 'YEARS', 150, PAL.red, 540, 370, t, T.hundred + .5, { gap: .09, shadow: 1.6 });
  tag(g, 'STILL UNSOLVED', 540, 1050, t, T.unsolved, { size: 64, rot: -.04 }); wash(g, .15, '0,0,14');
}
function sceneStranger(g, t) {
  const C = cam(540, 1150, .95); farmBG(g, C, t); farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? 0 : 1 });
  const ts = st(t), p = eo(seg(t, 102.8, 105.9)), x = lerp(1180, 640, p), a = 1 - ssd(t, T.cross + .6, T.cross + 1.2);
  drawFigure(g, K.pMan, mul(C, mk(x, 1480, -1.75)), p < .99 ? { ...poseWalk(ts, { hz: .85, amp: .7 }), lean: .06 } : poseIdle(ts), { shadow: 0, filter: 'brightness(0)', alpha: a });
  if (t > T.cross) { const sh = shakeOf(t, T.cross, 10, .4); put(g, K.slash, mul(C, mk(x + sh, 1330, 2.8)), { shadow: 1.2, alpha: ssd(t, T.cross, T.cross + .15) }); }
  tag(g, 'A STRANGER?', 540, 230, t, T.stranger, { size: 62 }); drawSnow(g, t, W, H, 1, C);
}
function sceneHiding(g, t) {
  bg(g, 'ink'); const zz = .9 + .03 * ssd(t, 107.4, 117), M = mul(Tm(540, 960 - 30 * zz), S(zz)), rv = ssd(t, T.reveal, T.reveal + 1.0), ls = st(t) - T.listen;
  cutaway(g, M, t, { lamp: 1, inside: (gg, MM) => {
    family(gg, MM, t, {}); creeper(gg, MM, t, { a: rv, eyes: ssd(t, T.already - .4, T.already + .4) });
    put(gg, K.clock, mul(MM, mk(-262, 120, .58)), { shadow: .6 }); { const sp = t > T.learn ? (t - T.learn) * 7 : 0; put(gg, K.hand, mul(MM, mul(Tm(-262, 120), mul(R(sp), S(.5)))), { shadow: 0 }); put(gg, K.hand, mul(MM, mul(Tm(-262, 120), mul(R(sp * 12), S(.36)))), { shadow: 0 }); }
  } });
  if (ls > 0) { const a = ap(M, [0, 290]), b = ap(M, [150, -150]); arcs(g, a[0], a[1], t, T.listen, { n: 3, r: 200, a0: -2.3, a1: -.8, sp: .9 }); arcs(g, b[0], b[1], t, T.listen + .3, { n: 2, r: 90, a0: 1.9, a1: 3.6, sp: .9 }); }
  tag(g, 'ALREADY INSIDE', 540, 220, t, T.already, { size: 56 }); tag(g, 'LISTENING', 280, 640, t, T.listen, { size: 46 }); tag(g, 'LEARNING ROUTINES', 330, 370, t, T.learn, { size: 40, rot: -.03 });
  const wd = ssd(t, T.wait, T.wait + .7); word(g, 'WAITING', 150, '#efe2c0', 540, 700, t, T.wait, { gap: .09, shadow: 1.6 });
  wash(g, .5 * ssd(t, T.wait, 117.1), '0,0,8');
}
function sceneCeiling(g, t) {
  bg(g, 'ink'); for (let i = 0; i < 11; i++) put(g, K.plank, mul(Tm(540, 90 + i * 188), S(1, .95)), { shadow: .7, alpha: .8 + .2 * (i % 2) });
  const op = ssd(t, T.hatch, T.hatch + 5.5), hM = mul(Tm(540, 800), mul(R(.012 * Math.sin(st(t) * .9) + .03 * op), S(1.8)));
  put(g, K.hatch, hM, { shadow: 1.3 });
  g.save(); g.setTransform(...mul(Tm(540, 800), S(1.8))); g.fillStyle = '#04050f'; g.fillRect(-140, 134 - 4, 280, 4 + 26 * op); g.restore();
  const ey = ssd(t, T.eyes2, T.eyes2 + .5) * ((t % 2.8) > 2.65 ? .1 : 1); glow(480, 1000, 52, 'rgba(255,170,60,1)', .95 * ey); glow(600, 1000, 52, 'rgba(255,170,60,1)', .95 * ey);
  motes(g, t, 300, 900, 480, 500, 14, '200,200,225', .45 * op);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const vg = g.createRadialGradient(540, 960, 200, 540, 960, 1100); vg.addColorStop(0, 'rgba(0,0,10,0)'); vg.addColorStop(1, 'rgba(0,0,10,.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  wash(g, ssd(t, T.black, T.black + .4), '0,0,0');
}

// ---------------- scene dispatch and transitions ----------------
const FN = { field: sceneField, attic: sceneAttic, gruber: sceneGruber, clues: sceneClues, maid: sceneMaid, inside: sceneInside, march: sceneMarch, normal: sceneNormal, dead: sceneDead, neigh: sceneNeigh, six: sceneSix, unsolved: sceneUnsolved, century: sceneCentury, stranger: sceneStranger, hiding: sceneHiding, ceiling: sceneCeiling };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), [t0, , name, tr0] = SC[i], D = .75, u = t - t0;
  if (i > 0 && tr0 === 'slide' && u < D) {      // the new sheet slides up over the old one
    const p = eio(u / D); drawScene(g, i - 1, t0 - .001);
    OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = -14; g.drawImage(OCc, 0, H * (1 - p)); g.restore();
  } else drawScene(g, i, t);
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
ev(.1, 'wind', { dur: 12 }); for (let i = 0; i < 15; i++) ev(T.prints + i * .36, 'snowstep', { v: .5 }); ev(T.none, 'tag'); ev(.4, 'drone', { dur: 8 });
ev(7.0, 'slide'); T.creak.forEach((c, i) => { ev(c, 'creak', { dur: 1.2 }); ev(c + .5, 'woodthud'); }); ev(11.0, 'room', { dur: 12 }); ev(T.ger, 'tag'); ev(T.days, 'tag'); ev(15.5, 'drone', { dur: 6 });
ev(20.7, 'slide'); ev(T.andreas, 'tag'); ev(T.sign, 'thud', { v: .4 }); ev(T.q, 'tick'); ev(T.q + .3, 'tick'); ev(21.0, 'wind', { dur: 7 });
ev(28.5, 'slide'); [T.news, T.key, T.noise].forEach(x => { ev(x - .2, 'thud', { v: .4 }); ev(x + .3, 'tag'); }); ev(T.keyGone, 'sparkle'); ev(T.noise + .2, 'woodthud'); ev(T.noise + 1.0, 'woodthud'); ev(T.noise + 1.8, 'creak', { dur: 1.2 });
ev(37.2, 'slide'); for (let i = 0; i < 9; i++) ev(38.0 + i * .7, 'snowstep', { v: .4 }); ev(T.maid, 'tag'); ev(T.haunted, 'tag'); ev(T.haunted, 'breath');
ev(44.5, 'slide'); ev(T.ghostGone, 'swish', { v: .6 }); ev(T.eyes, 'drone', { dur: 5 }); ev(T.inside, 'tag'); ev(T.eyes + .3, 'breath');
ev(T.mar, 'stamp'); ev(T.mar + .9, 'thud', { v: .4 }); ev(T.noone, 'tag'); for (let i = 0; i < 8; i++) ev(50.5 + i * 1.0, 'heart');
ev(T.normal, 'tag'); ev(T.smoke, 'tag'); ev(T.fed, 'tag'); ev(T.still, 'tag'); ev(T.still + .6, 'step', { v: .35 }); ev(59, 'wind', { dur: 11 }); ev(T.fed - .5, 'woodthud');
ev(T.dark, 'lightout'); ev(T.dark + .5, 'lightout'); ev(T.dark + 1.0, 'lightout'); ev(70.4, 'drone', { dur: 4 }); for (let i = 0; i < 3; i++) ev(70.9 + i * .9, 'heart');
ev(73.6, 'slide'); for (let i = 0; i < 12; i++) ev(74.3 + i * .55, 'snowstep', { v: .35 }); ev(T.days2, 'tag'); ev(T.neigh, 'tag'); ev(T.door, 'creak', { dur: 2.2 }); ev(T.door + .5, 'drone', { dur: 4 });
T.candles.forEach(c => ev(c, 'candle')); ev(T.six, 'tag'); ev(T.maidC, 'thud', { v: .4 }); ev(T.maidC + .5, 'tag'); T.snuff.forEach((c, i) => ev(c, 'snuff')); ev(85.0, 'drone', { dur: 3 });
ev(87.6, 'slide'); ev(T.susp, 'thud', { v: .4 }); ev(T.mot, 'thud', { v: .4 }); ev(T.susp + .3, 'tag'); ev(T.mot + .3, 'tag'); ev(90.2, 'sweep'); ev(T.stamp, 'stamp'); ev(T.stamp + .05, 'thud', { v: .6 });
ev(96.3, 'slide'); ev(96.5, 'wind', { dur: 8 }); ev(T.hundred, 'stamp'); ev(T.unsolved, 'tag'); ev(T.unsolved + .1, 'drone', { dur: 4 });
ev(102.2, 'slide'); for (let i = 0; i < 6; i++) ev(103.0 + i * .5, 'snowstep', { v: .4 }); ev(T.stranger, 'tag'); ev(T.cross, 'swish', { v: .9 }); ev(T.cross + .05, 'thud', { v: .5 });
ev(T.reveal, 'drone', { dur: 9 }); ev(T.reveal, 'breath'); ev(T.already, 'tag'); ev(T.listen, 'tag'); ev(T.learn, 'tag'); for (let i = 0; i < 24; i++) ev(T.learn + i * .14, 'tick'); ev(T.wait, 'stamp'); for (let i = 0; i < 8; i++) ev(109 + i * 1.0, 'heart');
ev(117.0, 'cut'); ev(T.hatch, 'creak', { dur: 4.5 }); for (let i = 0; i < 5; i++) ev(118.6 + i * .8, 'heart'); ev(124.2, 'drone', { dur: 3.6 }); ev(T.eyes2, 'breath'); ev(T.eyes2 + .6, 'heart'); ev(T.black, 'lightout');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
