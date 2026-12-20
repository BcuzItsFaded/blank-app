// Frau Perchta: The Belly-Slitter of the Twelve Nights — a red paper-cut film. Everything is cut paper; nothing violent is shown: shadows, objects and darkness only.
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

// ---------------- Avocado Alley kit (1 m = 100 px in piece space) ----------------
const INK = '#0e1230', INDIGO = '#1d2552', WALLC = '#b4795a', WALLD = '#7d4f43', DOORC = '#4b2e24', STONE = '#cdb48a', TILEC = '#8e3b2e', LEAFC = '#2d4a30';
function kit6() {
  if (K.k6) return; K.k6 = 1;
  K.dArch = piece([-100, -300, 100, 14], q => {
    poly(q, [[-84, 0], [-84, -190], [-70, -234], [-36, -262], [0, -270], [36, -262], [70, -234], [84, -190], [84, 0]], STONE, 31, .8);
    poly(q, [[-62, 0], [-62, -188], [-50, -220], [-22, -244], [0, -248], [22, -244], [50, -220], [62, -188], [62, 0]], DOORC, 32, .7);
    for (const x of [-30, 0, 30]) taper(q, [[x, -4], [x, -240]], 2.2);
    for (const y of [-200, -160, -120, -80, -40]) for (const x of [-46, 46]) fill(q, qq => qq.arc(x, y, 2.6, 0, 7), '#b08a3e');
    fill(q, qq => qq.arc(18, -110, 4.5, 0, 7), '#b08a3e');
  }, { ss: 1.5, col: DOORC, seed: 31 });
  K.winG = piece([-80, -190, 80, 16], q => {
    poly(q, [[-70, 0], [-70, -170], [70, -170], [70, 0]], STONE, 33, .7);
    cut(q, qq => qq.rect(-50, -150, 100, 124));
    for (const x of [-30, -10, 10, 30]) fill(q, qq => qq.rect(x - 2.5, -152, 5, 128), '#1b1620');
    fill(q, qq => qq.rect(-50, -90, 100, 4), '#1b1620'); poly(q, [[-80, 2], [-80, 14], [80, 14], [80, 2]], '#a58f68', 34, .5);
  }, { ss: 1.5, col: STONE, seed: 33 });
  K.farol = piece([-60, -150, 60, 24], q => {
    taper(q, [[-56, -60], [-8, -60]], 4); taper(q, [[-8, -60], [-8, -86]], 3);
    fill(q, qq => trace(qq, [[-22, -88], [0, -116], [22, -88]]), '#2a2430'); fill(q, qq => qq.rect(-22, -88, 44, 56), '#2a2430'); cut(q, qq => qq.rect(-15, -82, 30, 44));
    fill(q, qq => trace(qq, [[-18, -32], [0, -22], [18, -32]]), '#2a2430'); cut(q, qq => qq.arc(0, -138, 0, 0, 7));
  }, { ss: 1.8, col: '#2a2430', seed: 35 });
  K.eave = piece([-170, -70, 170, 14], q => {
    poly(q, [[-160, 0], [-160, -44], [160, -44], [160, 0]], TILEC, 36, .6);
    for (let x = -150; x < 160; x += 22) { cut(q, qq => { qq.arc(x, -14, 9, 0, Math.PI); }); taper(q, [[x - 11, -42], [x - 11, -4]], 2); }
  }, { ss: 1.3, col: TILEC, seed: 36 });
  const leaf = (seed, c1, c2) => piece([-230, -140, 230, 120], q => {
    for (let k = 0; k < 40; k++) { const x = (rnd(k, seed) - .5) * 420, y = (rnd(k, seed + 1) - .5) * 190, a = rnd(k, seed + 2) * 6.28, l = 54 + rnd(k, seed + 3) * 34;
      fill(q, qq => { qq.ellipse(x, y, l, l * .38, a, 0, 7); }, k % 3 ? c1 : c2); }
  }, { ss: 1.3, col: c1, seed });
  K.leafA = leaf(3, LEAFC, '#3c6240'); K.leafB = leaf(9, '#27402b', '#35563a');
  K.cobbleA = piece([-40, -26, 40, 26], q => { poly(q, [[-34, 8], [-28, -18], [10, -22], [34, -10], [32, 14], [-6, 20]], '#8d7f6a', 37, .9); }, { ss: 1.6, col: '#8d7f6a', seed: 37 });
  K.cobbleB = piece([-40, -26, 40, 26], q => { poly(q, [[-32, 4], [-20, -20], [24, -18], [34, 6], [10, 20], [-24, 16]], '#6f6455', 38, .9); }, { ss: 1.6, col: '#6f6455', seed: 38 });
  K.niche = piece([-200, -440, 200, 34], q => {       // a stone frame with an arched hole for the shrine
    poly(q, [[-190, 0], [-190, -300], [-150, -392], [-70, -432], [0, -440], [70, -432], [150, -392], [190, -300], [190, 0]], '#a99572', 39, .8);
    cut(q, qq => trace(qq, [[-120, -60], [-120, -290], [-86, -352], [-30, -384], [0, -390], [30, -384], [86, -352], [120, -290], [120, -60]]));
    poly(q, [[-150, 0], [-150, -50], [150, -50], [150, 0]], '#8a7858', 40, .6); taper(q, [[-130, -50], [130, -50]], 3);
    for (let k = 0; k < 6; k++) taper(q, [[-170 + k * 8, -330 + k * 40], [-140 + k * 8, -330 + k * 40]], 2);
  }, { ss: 1.5, col: '#a99572', seed: 39 });
  K.virgin = piece([-90, -330, 90, 26], q => {
    poly(q, [[-70, 0], [-56, -140], [-30, -226], [30, -226], [56, -140], [70, 0]], '#3b62ad', 41, .7);
    poly(q, [[-24, -226], [-30, -282], [0, -312], [30, -282], [24, -226]], '#f1e9d6', 42, .6);
    fill(q, qq => qq.arc(0, -262, 15, 0, 7), '#e8c9a4'); cut(q, qq => { qq.arc(-5, -264, 1.8, 0, 7); qq.arc(5, -264, 1.8, 0, 7); });
    fill(q, qq => qq.ellipse(0, -186, 11, 24, 0, 0, 7), '#e8c9a4');
    fill(q, qq => qq.arc(0, -276, 44, 0, 7), '#e3c05a'); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; fill(q, qq => qq.arc(Math.cos(a) * 52, -276 + Math.sin(a) * 52, 3.6, 0, 7), '#fff1b0'); }
    taper(q, [[-50, -120], [50, -120]], 2.4);
  }, { ss: 1.6, col: '#3b62ad', seed: 41 });
  K.votive = piece([-30, -100, 30, 12], q => { poly(q, [[-24, 0], [-28, -64], [28, -64], [24, 0]], '#b3202e', 43, .5); cut(q, qq => qq.rect(-14, -50, 28, 20)); fill(q, qq => qq.rect(-3, -76, 6, 14), '#f1e9d6'); }, { ss: 2, col: '#b3202e', seed: 43 });
  K.marigold = piece([-60, -60, 60, 24], q => { for (let k = 0; k < 9; k++) { const x = (k - 4) * 12, y = -20 - 22 * Math.sin(k * 1.3 + 1); fill(q, qq => qq.arc(x, y, 13, 0, 7), k % 2 ? '#f09a2a' : '#e8741c'); cut(q, qq => qq.arc(x, y, 2.4, 0, 7)); } }, { ss: 1.8, col: '#f09a2a', seed: 44 });
  K.tunic = piece([-300, -300, 300, 300], q => {
    poly(q, [[-280, -280], [-120, -300], [0, -250], [120, -300], [280, -280], [296, 296], [-296, 296]], '#4a5a3a', 45, .8);
    poly(q, [[-60, -270], [-40, -290], [0, -250], [-30, -190]], '#364529', 46, .5); poly(q, [[60, -270], [40, -290], [0, -250], [30, -190]], '#364529', 47, .5);
    taper(q, [[0, -250], [0, 290]], 4);
    for (let y = -150; y < 290; y += 90) { fill(q, qq => qq.arc(-30, y, 11, 0, 7), '#b08a3e'); fill(q, qq => qq.arc(30, y, 11, 0, 7), '#b08a3e'); cut(q, qq => { qq.arc(-30, y, 3, 0, 7); qq.arc(30, y, 3, 0, 7); }); }
    poly(q, [[-250, 50], [-110, 46], [-106, 150], [-250, 154]], '#3f4e31', 48, .5); poly(q, [[110, 46], [250, 50], [250, 154], [106, 150]], '#3f4e31', 49, .5);
    for (let k = 0; k < 18; k++) taper(q, [[-280 + rnd(k, 5) * 560, -260 + rnd(k, 6) * 540], [-260 + rnd(k, 5) * 560 + 40, -260 + rnd(k, 6) * 540 + 6]], 2);
  }, { ss: 1.2, col: '#4a5a3a', seed: 45 });
  const medal = (seed, rib) => piece([-34, -10, 34, 150], q => {
    poly(q, [[-14, 0], [14, 0], [18, 76], [0, 90], [-18, 76]], rib, seed, .4);
    const pts = []; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28 - 1.57, r = k % 2 ? 22 : 34; pts.push([Math.cos(a) * r, 114 + Math.sin(a) * r]); }
    poly(q, pts, '#a98e4c', seed + 1, .3); fill(q, qq => qq.arc(0, 114, 14, 0, 7), '#7e6a35'); cut(q, qq => qq.arc(0, 114, 5, 0, 7));
  }, { ss: 2.0, col: '#a98e4c', seed });
  K.medals = [medal(51, '#a3202e'), medal(53, '#2f4d94'), medal(55, '#d4ad3b'), medal(57, '#a3202e')];
  K.ball = piece([-30, -30, 30, 30], q => { fill(q, qq => qq.arc(0, 0, 26, 0, 7), '#f1e9d6'); fill(q, qq => { qq.rect(-26, -6, 52, 12); }, '#b3202e'); cut(q, qq => qq.arc(0, 0, 26.5, 0, 7), 'evenodd'); fill(q, qq => qq.arc(0, 0, 0.1, 0, 7), '#fff'); }, { ss: 2.2, col: '#f1e9d6', seed: 58 });
  K.rifle = piece([-140, -16, 140, 16], q => { fill(q, qq => qq.rect(-20, -6, 150, 7), '#2d2f3d'); poly(q, [[-130, 0], [-20, -8], [-20, 6], [-90, 14], [-126, 12]], '#6b3f26', 59, .5); }, { ss: 1.8, col: '#6b3f26', seed: 59 });
  K.skyline = piece([-960, -430, 960, 12], q => {
    const bld = [[-940, 90, 170], [-840, 70, 230], [-760, 110, 190], [-640, 80, 260], [-540, 140, 200], [-380, 130, 240], [330, 120, 220], [470, 90, 180], [570, 140, 250], [720, 100, 190], [830, 110, 230]];
    bld.forEach(([x, w, h], i) => { poly(q, [[x, 0], [x, -h], [x + w, -h], [x + w, 0]], '#6d6d6d', 60 + i, .5); for (let j = 0; j < 3; j++) cut(q, qq => qq.rect(x + 14 + j * (w / 3.4), -h + 30, w / 6, 26)); });
    poly(q, [[-220, 0], [-220, -250], [-190, -250], [-190, -360], [-150, -420], [-110, -360], [-110, -250], [-80, -250], [-80, 0]], '#5c5c5c', 70, .5);
    poly(q, [[80, 0], [80, -250], [110, -250], [110, -360], [150, -420], [190, -360], [190, -250], [220, -250], [220, 0]], '#5c5c5c', 71, .5);
    poly(q, [[-80, 0], [-80, -200], [-40, -230], [0, -280], [40, -230], [80, -200], [80, 0]], '#707070', 72, .5); fill(q, qq => qq.rect(-3, -330, 6, 54), '#5c5c5c'); fill(q, qq => qq.rect(-14, -312, 28, 6), '#5c5c5c');
    for (const x of [-150, 150]) { fill(q, qq => qq.rect(x - 2, -460, 4, 40), '#5c5c5c'); }
    cut(q, qq => { qq.arc(-150, -330, 12, 0, 7); qq.arc(150, -330, 12, 0, 7); qq.arc(0, -150, 22, 0, 7); });
  }, { ss: 1.1, col: '#6d6d6d', seed: 60 });
  K.postc = piece([-540, -350, 540, 350], q => {
    const o = Pl([[-526, -334], [526, -338], [530, 332], [-530, 336]], true, 1.4, 6); fill(q, qq => trace(qq, o), '#f4ecd6'); inset(q, o, 5, 1.8, '#f4ecd6');
    cut(q, qq => qq.rect(-470, -290, 940, 530));
    taper(q, [[-470, 262], [-120, 262]], 2.6); taper(q, [[-470, 296], [-200, 296]], 2.2);
  }, { ss: 1.2, col: '#f4ecd6', seed: 6 });
  K.stampP = piece([-60, -70, 60, 70], q => { fill(q, qq => qq.rect(-52, -62, 104, 124), '#e9dcba'); cut(q, qq => qq.rect(-42, -52, 84, 104)); for (let x = -48; x <= 48; x += 12) { cut(q, qq => qq.arc(x, -64, 4, 0, 7)); cut(q, qq => qq.arc(x, 64, 4, 0, 7)); } fill(q, qq => qq.arc(0, 0, 22, 0, 7), '#b3202e'); }, { ss: 1.6, col: '#e9dcba', seed: 61 });
  K.cap = piece([-60, -50, 60, 20], q => { poly(q, [[-50, 0], [-48, -22], [-20, -34], [20, -34], [48, -22], [50, 0]], '#4a5a3a', 62, .5); poly(q, [[-54, 0], [54, 0], [60, 10], [-60, 10]], '#2b2a22', 63, .4); fill(q, qq => qq.arc(0, -16, 7, 0, 7), '#b08a3e'); }, { ss: 1.8, col: '#4a5a3a', seed: 62 });
  K.trunk = piece([-330, -820, 330, 20], q => {
    poly(q, [[-70, 0], [-90, -160], [-60, -320], [-110, -470], [-210, -600], [-300, -720], [-250, -740], [-150, -640], [-60, -560], [-20, -700], [-40, -810], [10, -800], [40, -690], [30, -560], [130, -640], [250, -730], [300, -700], [180, -580], [80, -440], [90, -300], [100, -150], [80, 0]], '#4a3322', 64, 1.2);
    for (let k = 0; k < 14; k++) taper(q, [[-60 + rnd(k, 9) * 120, -20 - rnd(k, 10) * 360], [-56 + rnd(k, 9) * 120, -80 - rnd(k, 10) * 360]], 2.4);
    cut(q, qq => { qq.ellipse(-10, -220, 12, 24, 0, 0, 7); });
  }, { ss: 1.3, col: '#4a3322', seed: 64 });
  K.pOff = makeCast('man', { col: '#4a5a3a', seed: 91 });
  K.fruit = piece([-24, -30, 24, 30], q => { poly(q, [[0, -26], [18, -8], [20, 12], [0, 26], [-20, 12], [-18, -8]], '#2f4a2c', 65, .4); }, { ss: 2, col: '#2f4a2c', seed: 65 });
  K.stucco = piece([-960, -540, 960, 540], q => {
    poly(q, [[-950, -530], [950, -532], [952, 530], [-952, 532]], WALLC, 66, 1.2);
    for (let k = 0; k < 26; k++) { const x = -900 + rnd(k, 11) * 1800, y = -480 + rnd(k, 12) * 960; poly(q, [[x, y], [x + 60 + rnd(k, 13) * 90, y - 14], [x + 80 + rnd(k, 13) * 90, y + 40 + rnd(k, 14) * 60], [x + 10, y + 50]], '#a56a4d', 80 + k, 1.4); }
    for (let k = 0; k < 14; k++) taper(q, [[-900 + rnd(k, 15) * 1800, -500 + rnd(k, 16) * 1000], [-820 + rnd(k, 15) * 1800, -496 + rnd(k, 16) * 1000]], 2.4);
  }, { ss: 1.0, col: WALLC, seed: 66 });
}
kit6();
const gl = (gg, x, y, r, col, a) => glow(x, y, r, col, a, gg);
// ---------------- the alley in perspective ----------------
const AL = { f: 640, vx: 960, vy: 450, hw: 2.0, camH: 1.55, wh: 4.4, ZE: 17 };
const prj = (X, Y, Z, cz) => { const d = Z - cz; return [AL.vx + X / d * AL.f, AL.vy + (AL.camH - Y) / d * AL.f]; };
const PALM = {
  dusk: { sky: ['#232a5c', '#8a4a66', '#f0a15a'], fog: '255,176,120', wash: 0, ww: '#b4795a' },
  night: { sky: ['#04061a', '#0d1233', '#1c2250'], fog: '150,160,205', wash: .55, ww: '#b4795a' },
  day: { sky: ['#6fa0d8', '#a9c8e6', '#f6e3b8'], fog: '255,236,200', wash: 0, ww: '#e0a070' },
};
function wallM(side, cz, Z, Y0, k = 1) {      // a flat piece (1 m = 100 px) standing on a wall: x runs along the alley, y up
  const P0 = prj(side * AL.hw, Y0, Z, cz), Pz = prj(side * AL.hw, Y0, Z + .5, cz), Pm = prj(side * AL.hw, Y0, Z - .5, cz), Py = prj(side * AL.hw, Y0 + 1, Z, cz);
  const ax = [(Pz[0] - Pm[0]) / 100 * k, (Pz[1] - Pm[1]) / 100 * k], b = [-(Py[0] - P0[0]) / 100 * k, -(Py[1] - P0[1]) / 100 * k];
  return [ax[0], ax[1], b[0], b[1], P0[0], P0[1]];
}
const mixc = (a, b, u) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * u)).join(',')})`; };
const DOORZ = [[2.6, 6.8, 11.0, 15.0], [4.4, 8.6, 12.8]], WINZ = [[4.7, 9.0, 13.1], [6.55, 10.8, 14.9]], LAMPZ = [[3.6, 7.9, 12.1], [5.5, 9.75, 13.9]];   // laid out so no door, window or lamp overlaps another or crosses the end wall
function alley(g, t, o = {}) {
  const cz = o.cz ?? .5, mode = o.mode || 'dusk', M = PALM[mode], Z0 = cz + 1.0, ZE = AL.ZE, lampK = o.lamp ?? 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const sg = g.createLinearGradient(0, 0, 0, AL.vy + 40); sg.addColorStop(0, M.sky[0]); sg.addColorStop(.6, M.sky[1]); sg.addColorStop(1, M.sky[2]); g.fillStyle = sg; g.fillRect(0, 0, W, H);
  if (mode === 'night') { g.fillStyle = 'rgba(240,240,255,.8)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(rnd(k, 3) * W, rnd(k, 4) * 360, .8 + rnd(k, 5) * 1.3, 0, 7); g.fill(); } }
  const quad = (a, b, c, d, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill(); };
  // the end wall, with the shrine niche
  const e0 = prj(-AL.hw, 0, ZE, cz), e1 = prj(AL.hw, AL.wh, ZE, cz); quad([e0[0], e0[1]], [e1[0], e0[1]], [e1[0], e1[1]], [e0[0], e1[1]], mixc('#8b5a48', '#6a3f38', 0));
  g.restore();
  const Me = mul(Tm(prj(0, 0, ZE, cz)[0], prj(0, 0, ZE, cz)[1]), S(AL.f / (ZE - cz) / 100 * .9));
  const nA = o.niche ?? 1; if (nA > 0) { const np = prj(0, 1.0, ZE, cz), ns = AL.f / (ZE - cz) / 100 * .85; gl(g, np[0], np[1] - 130 * ns, 300 * ns + 40, 'rgba(255,170,70,1)', .75 * nA * lampK); put(g, K.virgin, mul(Tm(np[0], np[1] - 30 * ns), S(ns * .95)), { shadow: 0 }); put(g, K.niche, mul(Tm(np[0], np[1]), S(ns)), { shadow: .6 }); for (let k = -2; k <= 2; k++) { const fx = np[0] + k * 34 * ns, fy = np[1] - 52 * ns; gl(g, fx, fy - 8 * ns, 38 * ns + 6, 'rgba(255,190,90,1)', .95 * nA * flick(t, k) * lampK); } }
  // the walls, in slices that fade into the mist
  const nseg = 17;
  for (const side of [-1, 1]) for (let i = 0; i < nseg; i++) {
    const za = Math.max(Z0, cz + i * 1.0 + ((cz % 1 + 1) % 1) * 0 - 0), z1 = Z0 + (i) * ((ZE - Z0) / nseg), z2 = Z0 + (i + 1) * ((ZE - Z0) / nseg) + .05, u = Math.min(1, (z1 - cz) / 16);
    const a = prj(side * AL.hw, 0, z1, cz), b = prj(side * AL.hw, AL.wh, z1, cz), c = prj(side * AL.hw, AL.wh, z2, cz), d = prj(side * AL.hw, 0, z2, cz);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = mixc(side < 0 ? M.ww : '#a76a4e', '#7c5a58', u * .7); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
    const a2 = prj(side * AL.hw, .45, z1, cz), d2 = prj(side * AL.hw, .45, z2, cz); g.fillStyle = 'rgba(70,40,40,.35)'; g.beginPath(); g.moveTo(...a); g.lineTo(...a2); g.lineTo(...d2); g.lineTo(...d); g.closePath(); g.fill();
    const e1 = prj(side * AL.hw, AL.wh + .32, z1, cz), e2 = prj(side * AL.hw, AL.wh + .32, z2, cz), f1 = prj(side * AL.hw, AL.wh - .12, z1, cz), f2 = prj(side * AL.hw, AL.wh - .12, z2, cz); g.fillStyle = mixc('#8e3b2e', '#6a4a52', u * .6); g.beginPath(); g.moveTo(...f1); g.lineTo(...e1); g.lineTo(...e2); g.lineTo(...f2); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,12,16,.45)'; g.beginPath(); g.moveTo(...f1); g.lineTo(...b); g.lineTo(...c); g.lineTo(...f2); g.closePath(); g.fill();
    g.restore();
  }
  // doors, windows, lamps, eaves on both walls (far to near)
  const items = []; for (const side of [-1, 1]) { for (const z of (side < 0 ? DOORZ[0] : DOORZ[1])) items.push([z, side, 'door']); for (const z of (side < 0 ? WINZ[0] : WINZ[1])) items.push([z, side, 'win']); for (const z of (side < 0 ? LAMPZ[0] : LAMPZ[1])) items.push([z, side, 'lamp']); }
  items.sort((p, q) => q[0] - p[0]);
  for (const [z, side, kind] of items) {
    const dN = kind === 'door' ? 1.1 : 2.4, near = Math.min(1, (z - cz - dN) / .8); if (near <= 0) continue; const fog = Math.min(.8, (z - cz) / 20);
    
    if (kind === 'door') put(g, K.dArch, wallM(side, cz, z, 0), { shadow: .5, alpha: (1 - fog * .4) * near });
    if (kind === 'win') { const Mw = wallM(side, cz, z, 1.35), p = prj(side * AL.hw, 2.2, z, cz), lit = o.lit?.(z, side) ?? .9; gl(g, p[0], p[1], 150 / ((z - cz) / 6) + 20, 'rgba(255,190,100,1)', (.0 + .5 * lit * (mode === 'night' ? 1 : .5)) * near); put(g, K.winG, Mw, { shadow: .5, alpha: (1 - fog * .4) * near }); }
    if (kind === 'lamp') { const Mw = wallM(side, cz, z, 2.4), p = prj(side * AL.hw, 2.55, z, cz), r = AL.f / (z - cz); put(g, K.farol, Mw, { shadow: .4, alpha: near }); gl(g, p[0], p[1] - 40 * r / 100, r * .9 + 20, 'rgba(255,190,100,1)', .85 * lampK * flick(t, z) * near); gl(g, p[0] + side * -r * .4, p[1] + r * .5, r * 1.6, 'rgba(255,170,90,1)', .3 * lampK * near); }
  }
  // the cobbles
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); { const a = prj(-AL.hw, 0, Z0, cz), b = prj(AL.hw, 0, Z0, cz), c = prj(AL.hw, 0, ZE, cz), d = prj(-AL.hw, 0, ZE, cz); const gg = g.createLinearGradient(0, d[1], 0, H); gg.addColorStop(0, '#7e6f5c'); gg.addColorStop(1, '#3a3228'); g.fillStyle = gg; g.beginPath(); g.moveTo(-200, a[1]); g.lineTo(a[0], a[1]); g.lineTo(d[0], d[1]); g.lineTo(c[0], c[1]); g.lineTo(b[0], b[1]); g.lineTo(W + 200, a[1]); g.lineTo(W + 200, H + 50); g.lineTo(-200, H + 50); g.closePath(); g.fill(); } g.restore();
  for (let k = Math.ceil(Z0 / .62); k * .62 < ZE; k++) { const Z = k * .62, d = Z - cz; if (d < .45) continue; const sc = AL.f / d / 100 * .62, nx = 8;
    for (let j = 0; j < nx; j++) { const X = (-AL.hw + (j + .5 + (k % 2 ? .5 : 0)) * (AL.hw * 2 / nx)) * (1 + (rnd(k, j) - .5) * .04); if (Math.abs(X) > AL.hw - .05) continue; const p = prj(X, 0, Z, cz); put(g, (j + k) % 3 ? K.cobbleA : K.cobbleB, mul(Tm(p[0], p[1]), S(sc * (.8 + rnd(k, j + 7) * .4), sc * .34)), { shadow: 0, alpha: 1 - Math.min(.7, d / 24) }); } }
  // old trees leaning over the lane
  for (const [z, side, v] of [[9.5, -1, 0], [6.0, 1, 1], [2.9, -1, 1], [12.5, 1, 0], [1.6, 1, 0], [4.5, -1, 0]]) { const d = z - cz; if (d < .3) continue; const p = prj(side * 1.2, 4.3, z, cz), s = AL.f / d / 100 * .72; put(g, v ? K.leafA : K.leafB, mul(Tm(p[0], p[1]), S(side * s, s)), { shadow: .5, alpha: Math.min(1, d * 1.2) * (1 - Math.min(.4, d / 30)) }); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (M.wash) { g.fillStyle = `rgba(4,6,24,${M.wash})`; g.fillRect(0, 0, W, H); }
  g.restore();
  // lights and mist (after the night wash so lamps still glow)
  gl(g, AL.vx, AL.vy + 40, 700, `rgba(${M.fog},1)`, (o.mist ?? .5) * (mode === 'night' ? .28 : .45));
  if (o.figs) for (const f of o.figs) { const d = f.Z - cz; if (d < .6) continue; const p = prj(f.X, 0, f.Z, cz), s = AL.f / d / 170 * (f.k ?? 1); f.draw(g, p[0], p[1], s, d); }
  if (mode === 'night' && o.lampPost !== false) for (const side of [-1, 1]) for (const zz of LAMPZ[side < 0 ? 0 : 1]) { const d = zz - cz; if (d < 2.4) continue; const p = prj(side * AL.hw, 2.55, zz, cz), r = AL.f / d; gl(g, p[0], p[1], r * .5 + 10, 'rgba(255,200,120,1)', .5 * lampK * flick(t, zz)); }
  if (o.dark) wash(g, o.dark, '2,3,12');
}
function arcs(gg, x, y, t, t0, o = {}) { for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.col || '#f0e3c4'; gg.globalAlpha = (1 - ph) * .8; gg.lineWidth = 7 * (1 - ph) + 2; gg.beginPath(); gg.arc(x, y, r, o.a0 ?? -2.4, o.a1 ?? -.7); gg.stroke(); gg.restore(); } }
// ---------------- scenes ----------------
const tg = (gg, text, x, y, t, t0, dur, o) => { if (t < t0 + dur) tag(gg, text, x, y, t, t0, o); };
const [SCc, SCx] = canvas(W, H);
const walker = (kind, dir, t, o = {}) => (gg, x, y, s, d) => {       // a black figure striding along the lane (silhouette)
  const ts = st(t), C = kind === 'woman' ? K.pWom : kind === 'kid' ? K.pKid : K.pMan;
  drawFigure(gg, C, mul(Tm(x, y), S(dir * s * (o.k ?? 1), s * (o.k ?? 1))), { ...poseWalk(ts, { hz: o.hz ?? .9, amp: .8 }) }, { shadow: 0, filter: 'brightness(0)', alpha: Math.min(1, d / 2) * (o.a ?? 1) });
};
function glint(gg, x, y, s, a) { if (a <= .01) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.fillStyle = '#fff6d0'; gg.beginPath(); [[0, -1], [.16, -.16], [1, 0], [.16, .16], [0, 1], [-.16, .16], [-1, 0], [-.16, -.16]].forEach(([px, py], i) => i ? gg.lineTo(x + px * s, y + py * s) : gg.moveTo(x + px * s, y + py * s)); gg.closePath(); gg.fill(); gg.restore(); gl(gg, x, y, s * 1.4, 'rgba(255,230,150,1)', .5 * a); }
function nightWall(gg, t, o = {}) {      // a stucco wall at night, a cobbled strip under it, lit by lamps
  bg(gg, 'ink'); put(gg, K.stucco, mul(Tm(960, 460), S(1.1)), { shadow: 0 });
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); const gr = gg.createLinearGradient(0, 860, 0, H); gr.addColorStop(0, '#6c5d4c'); gr.addColorStop(1, '#2b251f'); gg.fillStyle = gr; gg.fillRect(0, 880, W, H - 880); gg.fillStyle = 'rgba(60,34,34,.45)'; gg.fillRect(0, 840, W, 40); gg.restore();
  for (let k = 0; k < 26; k++) { const x = rnd(k, 1) * W, row = k % 3, y = 920 + row * 62, sc = .9 + row * .35; put(gg, k % 2 ? K.cobbleA : K.cobbleB, mul(Tm(x, y), S(sc, sc * .4)), { shadow: 0, alpha: .9 }); }
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(4,6,24,${o.wash ?? .6})`; gg.fillRect(0, 0, W, H); gg.restore();
}
function lampAt(gg, t, x, y, s = 1.6, on = 1) { put(gg, K.farol, mul(Tm(x, y), S(s)), { shadow: .6 }); gl(gg, x, y - 40 * s, 260 * s, 'rgba(255,190,100,1)', .8 * on * flick(t, x)); gl(gg, x, y + 120 * s, 520 * s, 'rgba(255,170,90,1)', .3 * on); }
function sceneAlley(g, t) {
  alley(g, t, { cz: .6 + t * .36, mode: 'dusk', mist: .55 });
  tg(g, 'COYOACÁN, MEXICO CITY', 360, 150, t, T.coy, 4.6, { size: 52 }); tg(g, '4 METRES WIDE', 1560, 150, t, T.wide, 4, { size: 52, rot: -.02 });
}
function scenePostcard(g, t) {
  bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1a14'; g.fillRect(0, 0, W, H); const vg = g.createRadialGradient(960, 540, 200, 960, 540, 1100); vg.addColorStop(0, 'rgba(120,70,40,.5)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  const d = dropIn(t, T.card, 900, .5) ?? { dy: 900 }, M = mul(Tm(960, 520 + d.dy), mul(R(-.03 + .004 * Math.sin(t * .8)), S(.9)));
  alley(SCx, t, { cz: 3.3 + (t - 12.3) * .2, mode: 'day', mist: .25, niche: 1 }); const dk = ssd(t, T.dark, T.dark + .9);
  if (dk > 0) { alley(OC, t, { cz: 3.3 + (t - 12.3) * .2, mode: 'night', mist: .3 }); }
  g.save(); g.setTransform(...M); g.beginPath(); g.rect(-470, -290, 940, 530); g.clip(); g.drawImage(SCc, -470, -290, 940, 530); if (dk > 0) { g.globalAlpha = dk; g.drawImage(OCc, -470, -290, 940, 530); } g.restore();
  put(g, K.postc, M, { shadow: 1.6 }); put(g, K.stampP, mul(M, mk(420, 292, .6)), { shadow: .6 });
  tg(g, 'AVOCADO ALLEY', 1540, 220, t, T.tagAve, 3.6, { size: 52 }); tg(g, 'A COLONIAL-ERA POSTCARD', 1500, 840, t, T.tagCol, 2.4, { size: 46, rot: .02 });
}
function sceneMidnight(g, t) {
  const u = t - 20.3; alley(g, t, { cz: 4.9 + u * .12, mode: 'night', mist: .6, lamp: .85 + .15 * Math.sin(t * 9) * (t < 21 ? 1 : 0), figs: [{ Z: 7 + ssd(t, T.local, 24.4) * 6.5, X: .5, k: 1, draw: walker('woman', 1, t, { hz: 1.3, k: 1 }) }] });
  word(g, 'AFTER MIDNIGHT', 120, '#efe2c0', 960, 220, t, T.midnight, { gap: .06, shadow: 1.6, alpha: 1 - ssd(t, 23.6, 24.3) }); tg(g, 'LOCALS AVOID IT ALONE', 960, 960, t, T.alone, 1.8, { size: 52 });
}
function shrineView(g, t, o = {}) {
  nightWall(g, t, { wash: .6 }); const z = o.z ?? 1, C = [z, 0, 0, z, 960 - 960 * z, 540 - 540 * z];
  lampAt(g, t, 320, 360, 1.5); lampAt(g, t, 1600, 360, 1.5);
  const nA = o.glow ?? 1; gl(g, 960, 520, 700, 'rgba(255,160,60,1)', .55 * nA); const bx = 960, by = 930;
  put(g, K.virgin, mul(C, mk(bx, by - 62, 1.62)), { shadow: 0 }); gl(g, 960, 500, 280, 'rgba(255,230,160,1)', .35 * nA);
  put(g, K.niche, mul(C, mk(bx, by, 1.75)), { shadow: 1.2 });
  const cs = o.candles ?? 5; for (let k = 0; k < 5; k++) { const x = bx + (k - 2) * 105, y = by - 92, on = k < cs ? (o.on ? o.on(k) : 1) : 0; put(g, K.votive, mul(C, mk(x, y, 1.3)), { shadow: .6 }); if (on > .02) { put(g, K.cflame, mul(C, mul(Tm(x, y - 100 * 1.3), mul(R(Math.sin(st(t) * 13 + k) * .05), S(.5 * flick(t, k) * on, .55 * flick(t, k) * on)))), { shadow: 0 }); gl(g, x, y - 110, 160, 'rgba(255,180,80,1)', .6 * on * flick(t, k)); } }
  put(g, K.marigold, mul(C, mk(bx - 270, by - 40, 1.6)), { shadow: .5 }); put(g, K.marigold, mul(C, mk(bx + 270, by - 40, -1.6)), { shadow: .5 });
}
function sceneShrine(g, t) {
  shrineView(g, t, { z: 1 + .08 * ssd(t, 24.5, 35) }); tg(g, 'A STONE SHRINE', 430, 230, t, T.niche, 4, { size: 50 }); tg(g, 'ACCORDING TO LEGEND', 1540, 250, t, T.legend, 3.6, { size: 50, rot: .02 });
  tg(g, 'AN UNFORGIVABLE CRIME', 1480, 700, t, T.crime, 2.6, { size: 52, rot: -.02 });
}
function sceneArchive(g, t) {
  bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, 760); sg.addColorStop(0, '#8f8f8b'); sg.addColorStop(1, '#d9d7cf'); g.fillStyle = sg; g.fillRect(0, 0, W, 800); g.fillStyle = '#66665f'; g.fillRect(0, 760, W, 330); g.fillStyle = '#4e4e49'; g.fillRect(0, 770, W, 16); g.restore();
  const pan = (t - 35.2) * 6; put(g, K.skyline, mul(Tm(960 - pan, 770), S(1.0)), { shadow: .5 }); put(g, K.skyline, mul(Tm(960 + 1880 - pan, 770), S(-1.0, 1)), { shadow: .5 });
  for (let k = 0; k < 6; k++) { const x = ((t - 35.2) * 150 + k * 330) % 2300 - 200, ts = st(t) + k * .07; drawFigure(g, K.pMan, mul(Tm(x, 1010), S(1.05)), { ...poseWalk(ts, { hz: 1.1, amp: .9 }), sF: F(1.1), eF: F(.6) }, { shadow: 0, filter: 'brightness(.12)' }); put(g, K.rifle, mul(Tm(x + 40, 840), R(-.3)), { shadow: 0, alpha: .9 }); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(120,96,60,.2)'; g.fillRect(0, 0, W, H); g.restore(); grain(g, t, .09);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const x = (rnd(k, Math.floor(t * 12)) * W); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, H); g.stroke(); } const vg = g.createRadialGradient(960, 540, 400, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  word(g, '1930s', 200, '#efe9d4', 520, 360, t, T.thirties, { gap: .08, shadow: 1.6 }); tg(g, 'AFTER THE REVOLUTION', 1400, 300, t, T.revol, 3.2, { size: 50 });
}
function grain(gg, t, a) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.imageSmoothingEnabled = false; gg.drawImage(GN[Math.floor(t * 12) % GN.length], 0, 0, W, H); gg.restore(); }
const GN = []; { let s = 11; for (let k = 0; k < 4; k++) { const [c, x] = canvas(240, 135), im = x.createImageData(240, 135); for (let i = 0; i < im.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = 50 + (s >>> 24) * .8; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); GN.push(c); } }
function sceneMedals(g, t) {
  if (t < 47.2) {
    bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1c1612'; g.fillRect(0, 0, W, H); g.restore();
    const z = 1 + .06 * ssd(t, 42, 47), br = Math.sin(t * 1.7) * 6; put(g, K.tunic, mul(Tm(960, 620 + br), S(2.6 * z)), { shadow: 1.3 });
    [[-300, -60, 0], [-140, -40, 1], [20, -60, 2], [180, -40, 3]].forEach(([x, y, k], i) => { const sw = .06 * Math.sin(st(t) * 2.4 + i * 1.3) + .02 * Math.sin(st(t) * 9 + i) * ssd(t, T.officer, T.officer + 1.5), M = mul(Tm(960 + x * 1.9, 620 + y * 1.9 + br), mul(R(sw), S(2.1))); put(g, K.medals[k], M, { shadow: .9 }); const p = ap(M, [0, 114]); glint(g, p[0] - 8, p[1] - 10, 38 * ssd(t, 44 + i * .5, 44.4 + i * .5) * (1 - ssd(t, 45 + i * .5, 45.6 + i * .5)), .9); });
    gl(g, 700, 300, 700, 'rgba(255,190,110,1)', .22); tg(g, 'A STERN, SOLITARY OFFICER', 1500, 200, t, T.officer, 3.6, { size: 50 });
  } else {
    nightWall(g, t, { wash: .5 }); lampAt(g, t, 1500, 330, 1.6); const x = lerp(-200, 2100, eio(seg(t, 47.2, 51.0)) * .98 + .01), ts = st(t);
    const lx = 1500, ox = x; const sh = mul(Tm(ox + 30, 1000), [1.45, 0, 1.5, .75, 0, 0]); drawFigure(g, K.pOff, sh, { ...poseWalk(ts, { hz: .7, amp: .55 }) }, { shadow: 0, filter: 'brightness(0)', alpha: .55 * Math.max(0, 1 - Math.abs(ox - lx) / 1500) });
    drawFigure(g, K.pOff, mul(Tm(ox, 1000), S(1.45)), { ...poseWalk(ts, { hz: .7, amp: .55 }) }, { shadow: 1, expr: 'determined' }); tg(g, 'SILENT EVENING WALKS', 560, 180, t, T.walks, 3.4, { size: 50 });
  }
}
function sceneBoy(g, t) {
  nightWall(g, t, { wash: .5 }); lampAt(g, t, 960, 330, 1.7); const ts = st(t), bx = lerp(380, 900, eio(seg(t, 51.4, 54.6))), ox = 1300;
  drawFigure(g, K.pOff, mul(Tm(ox, 1010), S(-1.45)), { ...poseIdle(ts, { k: 1 }) }, { shadow: 1, expr: 'determined' });
  const up = ssd(t, 54.8, 55.6), pointing = { sF: F(lerp(.1, 2.5, up)), eF: F(.15) };
  const walk = t < 54.6 ? poseWalk(ts, { hz: 1.2, amp: .8 }) : poseIdle(ts); drawFigure(g, K.pKid, mul(Tm(bx, 1010), S(1.35)), { ...walk, ...(t > 54.6 ? pointing : {}) }, { shadow: 1, expr: 'smile' });
  put(g, K.ball, mul(Tm(bx + 52, 1010 - 140 + (t > 57 ? -50 : 0)), S(1.2)), { shadow: .6 });
  [[ox - 60, 760], [ox - 100, 790], [ox - 20, 800]].forEach(([x, y], i) => glint(g, x, y, 30 * (.4 + .6 * Math.max(0, Math.sin(t * 3.1 + i * 2))) * ssd(t, T.medalsGleam, T.medalsGleam + .5), .95));
  tg(g, 'A LOCAL BOY', 520, 200, t, T.boy, 3.4, { size: 50 }); tg(g, 'GLEAMING MEDALS', 1500, 260, t, T.medalsGleam, 3.2, { size: 50, rot: .02 }); tg(g, 'AND ASKED THE OFFICER TO PLAY', 760, 200, t, T.play, 2, { size: 44 });
}
function sceneShadow(g, t) {
  nightWall(g, t, { wash: .62 }); const lampOn = t < T.snap ? 1 : 1 - ssd(t, T.snap, T.snap + .6) + (Math.random() < 0 ? 1 : 0), ts = st(t);
  put(g, K.trunk, mul(Tm(1400, 1020), S(1.35)), { shadow: .8 }); put(g, K.leafA, mul(Tm(1250, 220), S(2.4, 2.0)), { shadow: .5 }); put(g, K.leafB, mul(Tm(1650, 260), S(-2.0, 1.8)), { shadow: .5 });
  lampAt(g, t, 500, 330, 1.6, lampOn);
  const figA = 1 - ssd(t, T.snap, T.snap + .5); if (figA > .02) { drawFigure(g, K.pOff, mul(Tm(1020, 1010), S(-1.45)), { ...poseIdle(ts) }, { shadow: 1, expr: 'determined', alpha: figA }); drawFigure(g, K.pKid, mul(Tm(780, 1010), S(1.3)), { ...poseIdle(ts, { k: 2 }) }, { shadow: 1, alpha: figA }); }
  const sw = ssd(t, T.snap, T.snap + 1.4) * (1 - ssd(t, 62.4, 63.8)); if (sw > .01) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const rg = g.createRadialGradient(1450, 560, 20, 1450, 560, 300 + 1500 * sw); rg.addColorStop(0, `rgba(0,0,4,${.95 * sw})`); rg.addColorStop(.7, `rgba(0,0,4,${.8 * sw})`); rg.addColorStop(1, 'rgba(0,0,4,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore(); }
  const dk = ssd(t, 62.0, 63.2); wash(g, .78 * dk * (1 - ssd(t, 65.4, 66.2)), '0,0,6');
  const bp = eio(seg(t, T.ball, 68.4)); if (t > T.ball - .1) { const bxp = lerp(1800, 760, bp); gl(g, bxp, 980, 260, 'rgba(255,190,100,1)', .55 * ssd(t, T.ball, T.ball + .6)); put(g, K.ball, mul(Tm(bxp, 996), R(-bp * 9)), { shadow: .8, alpha: ssd(t, T.ball, T.ball + .5) }); }
  tg(g, 'BENEATH AN AVOCADO TREE', 960, 160, t, T.tree, 3.6, { size: 50 });
}
function sceneAltar(g, t) {
  shrineView(g, t, { z: 1.0 + .03 * ssd(t, 69, 79), candles: 5, on: k => ssd(t, T.candles[k], T.candles[k] + .5) });
  const ts = st(t), kn = ssd(t, 69.4, 70.6); drawFigure(g, K.pOff, mul(Tm(520, 1020), S(1.6)), { ...poseIdle(ts), lean: lerp(.02, .3, kn), head: -.2 * kn, kneeF: .7 * kn, kneeB: .7 * kn, sF: F(.7 * kn), eF: F(.5 * kn) }, { shadow: 1, filter: 'brightness(.25)' });
  if (t > 76) { const a = ssd(t, 76, 77.2); for (const [x, k] of [[1460, 0], [1600, 1]]) drawFigure(g, k ? K.pWom : K.pMan, mul(Tm(lerp(2100, x, a), 1030), S(-1.35)), { ...(a < .98 ? poseWalk(ts, { hz: .9, amp: .7 }) : poseIdle(ts)) }, { shadow: 0, filter: 'brightness(.18)' }); }
  tg(g, 'IN ONE VERSION', 480, 180, t, T.oneV, 4, { size: 54 }); tg(g, "PRAY FOR THE BOY'S SOUL", 1480, 240, t, 76.4, 2.6, { size: 48, rot: .02 });
}
function sceneTree(g, t) {
  bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#04061a'); sg.addColorStop(1, '#1a2048'); g.fillStyle = sg; g.fillRect(0, 0, W, H); g.fillStyle = '#2c2520'; g.fillRect(0, 900, W, 200); g.restore();
  put(g, K.moon, mk(1500, 220, 1.6), { shadow: .5 }); gl(g, 1500, 220, 620, 'rgba(190,200,255,1)', .35);
  const sway = Math.sin(st(t) * 1.6) * .015 + Math.sin(st(t) * 4.1) * .006; put(g, K.trunk, mul(Tm(900, 1010), mul(R(sway * .4), S(1.45))), { shadow: .9 });
  for (const [x, y, s, v, ph] of [[620, 220, 2.3, 0, 0], [1100, 160, 2.6, 1, 1.3], [840, 100, 2.4, 0, 2.2], [1360, 330, 1.9, 1, 3]]) put(g, v ? K.leafA : K.leafB, mul(Tm(x + Math.sin(st(t) * 1.4 + ph) * 14, y + Math.sin(st(t) * 2.1 + ph) * 6), mul(R(sway * 3 + .03 * Math.sin(st(t) * 1.4 + ph)), S(s))), { shadow: .6 });
  put(g, K.cap, mul(Tm(1130, 1030), S(1.3)), { shadow: .8 });
  const fy = lerp(300, 990, ei(seg(t, 82.6, 83.4))); if (t > 82.6 && t < 83.6) put(g, K.fruit, mul(Tm(1010, fy), R(t * 3)), { shadow: .6 });
  smokeCol(g, 900, 1000, t, 5, { n: 5, rise: 140, s: 2.2, a: .22, sp: .12, drift: 90 }); gl(g, 900, 700, 800, 'rgba(120,130,190,1)', .12); wash(g, .22, '0,0,8');
  tg(g, 'IN ANOTHER VERSION', 480, 190, t, T.anotherV, 4, { size: 54 });
}
function sceneWhisper(g, t) {
  alley(g, t, { cz: 6 + (t - 85.2) * .1, mode: 'night', mist: 1.0, lamp: .7 });
  for (const [i, tl] of T.laugh.entries()) if (t > tl && t < tl + 1.4) { const u = (t - tl) / 1.4, x = 960 + (i - 1) * 90, y = 470 - u * 80; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.sin(Math.PI * u); g.font = '800 54px Fraunces'; g.fillStyle = '#efe2c0'; g.textAlign = 'center'; g.fillText('ha-ha', x, y); g.restore(); }
  for (const k of [0, 1, 2]) arcs(g, 960 + (k - 1) * 220, 520, t, T.never + k * .5, { n: 2, r: 160, a0: -2.5, a1: -.6, sp: .7 });
  word(g, 'NEVER QUIETED DOWN', 96, '#efe2c0', 960, 180, t, T.never, { gap: .05, shadow: 1.6 });
}
function sceneToday(g, t) {
  const u = t - 89.4, f = ssd(t, T.linger, 104), fig = (Z0, X) => ({ Z: Z0 + (t - 94) * .75, X, draw: walker(X < 0 ? 'woman' : 'man', 1, t, { hz: 1.0 }) });
  const figs = t > T.linger ? [fig(4.4, -.35), fig(4.6, .35)] : [];
  if (t > T.pace) figs.push({ Z: 4.1 + (t - 94) * .75, X: .0, draw: walker('man', 1, t, { hz: 1.0, a: .45 * ssd(t, T.pace, T.pace + 1.2) }) });
  alley(g, t, { cz: 2.4 + u * .02, mode: 'night', mist: .7 + .5 * f, lamp: 1, figs });
  if (t < 94) { const ts = st(t); drawFigure(g, K.pWom, mul(Tm(1120, 900), S(-.62)), { ...poseIdle(ts), sF: F(.9), eF: F(.5) }, { shadow: 0, filter: 'brightness(.12)' }); }
  for (const k of [0, 1, 2]) if (t > T.whispers) arcs(g, 520 + k * 440, 420 + (k % 2) * 90, t, T.whispers + k * .4, { n: 2, r: 130, a0: -2.5, a1: -.6, sp: .7 });
  wash(g, .45 * ssd(t, 95, 103), '3,4,16'); tg(g, 'TODAY', 280, 170, t, T.today, 3, { size: 54 }); tg(g, 'CANDLES STILL LIT', 1500, 300, t, T.still, 3.6, { size: 50 }); tg(g, 'A SUFFOCATING HEAVINESS', 480, 260, t, 95.0, 3.2, { size: 48, rot: -.02 }); tg(g, 'FOOTSTEPS MATCHING THEIR PACE', 1380, 720, t, T.pace, 3.4, { size: 48 }); tg(g, 'WHISPERS', 1500, 200, t, T.whispers, 3.2, { size: 52, rot: .02 });
}
function scenePullback(g, t) {
  const u = t - 104.2; alley(g, t, { cz: 9 - u * .6, mode: 'night', mist: .9, lamp: .75 - .5 * ssd(t, 109, 111.6), niche: 1 - .75 * ssd(t, 108.5, 111.6) });
  tg(g, 'COYOACÁN', 360, 150, t, 105, 3, { size: 48 });
}
// ---------------- scene dispatch and transitions ----------------
const FN = { alley: sceneAlley, postcard: scenePostcard, midnight: sceneMidnight, shrine: sceneShrine, archive: sceneArchive, medals: sceneMedals, boy: sceneBoy, shadow: sceneShadow, altar: sceneAltar, tree: sceneTree, whisper: sceneWhisper, today: sceneToday, pullback: scenePullback };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), [t0, , name, tr] = SC[i], D = tr === 'fade' ? .9 : .75, u = t - t0;
  if (i > 0 && tr !== 'cut' && u < D) {
    const p = eio(u / D);
    if (tr === 'fade') { drawScene(g, i - 1, t0 - .001); OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = p; g.drawImage(OCc, 0, 0); g.restore(); }
    else { drawScene(g, i - 1, t0 - .001); OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetX = -14; g.drawImage(OCc, W * (1 - p), 0); g.restore(); }
  } else drawScene(g, i, t);
  const fo = ssd(t, T.fade, DUR - .3); if (fo > 0) wash(g, fo, '0,0,0');
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));

// bed: city hum that thins out, birds by day
ev(0, 'city', { dur: 20.5 }); for (const t of [2.0, 4.6, 8.8, 14.0]) ev(t, 'bird');
ev(7.2, 'sparkle'); ev(T.coy, 'tag'); ev(T.wide, 'tag');
// scene changes: paper swishes
for (const [a, , name] of SC) if (a > 0 && name !== 'whisper') ev(a - .2, 'swish', { v: .8 });
ev(12.6, 'thud', { v: .6 }); ev(T.stampC, 'stamp'); ev(T.tagAve, 'tag'); ev(T.tagCol, 'tag');
// night falls: the hum drops away
ev(T.dark - .2, 'lightout'); ev(19.8, 'wind', { dur: 5 }); ev(20, 'drone', { dur: 18 }); ev(T.midnight, 'tag'); ev(T.local, 'tag'); ev(T.alone, 'tag');
for (let t = 21.8; t < 24.3; t += .62) ev(t, 'step', { v: .55 });
// the shrine
ev(24.6, 'fire', { dur: 11 }); ev(T.niche, 'tag'); ev(T.legend, 'tag'); ev(T.crime, 'stamp'); ev(T.crime + .1, 'thud', { v: .5 });
for (const k of [26.2, 27.0, 27.8, 30.1, 31.0]) ev(k, 'match');
// archive: marching boots, 1930s
ev(T.thirties, 'tag'); for (let t = 37.0; t < 41.8; t += .5) ev(t, 'step', { v: .35 }); ev(T.revol, 'tag');
// the officer
ev(T.officer, 'tag'); ev(43.8, 'clink'); ev(45.0, 'clink'); ev(46.2, 'clink', { v: .7 });
for (let t = T.walks; t < 51.0; t += .6) ev(t, 'step', { v: .5 });
// the boy
ev(T.boy, 'tag'); for (let t = 52.6; t < 58.6; t += .55) ev(t, 'step', { v: .28 }); ev(T.medalsGleam, 'sparkle'); ev(55.2, 'clink', { v: .8 }); ev(56.4, 'clink', { v: .6 }); ev(T.play, 'tag');
// the snap: lamps go out, the shadow swells
ev(T.snap - .1, 'thud', { v: .8 }); ev(T.snap, 'lightout'); ev(T.snap + .2, 'drone', { dur: 12 }); ev(61.0, 'wind', { dur: 4 }); ev(T.tree - .3, 'rustle', { dur: 3.5 }); ev(T.tree, 'tag');
for (const [dt, v] of [[0, 1], [.62, .7], [1.1, .5], [1.45, .35], [1.7, .22]]) ev(T.ball + dt, 'ball', { v });
// the shrine, remorse
ev(T.oneV, 'tag'); ev(69.4, 'sack'); ev(69.0, 'fire', { dur: 10.5 }); for (const t of T.candles) ev(t, 'match'); ev(76.4, 'tag'); for (const t of [76.4, 77.0, 77.6]) ev(t, 'step', { v: .3 });
// the other version
ev(T.anotherV - .2, 'wind', { dur: 6.5 }); ev(T.anotherV, 'tag'); ev(T.sway - .4, 'rustle', { dur: 4 }); ev(82.2, 'creak', { dur: 2.6, v: .5 }); ev(83.4, 'thud', { v: .3 });
// the alley never quiets
ev(T.never, 'tag'); for (const t of T.laugh) ev(t, 'laugh'); ev(87.0, 'whisper', { dur: 2.2, v: .5 });
// today
ev(T.today, 'tag'); for (const t of [T.still, 95.0, T.pace, T.whispers]) ev(t, 'tag');
ev(T.today, 'drone', { dur: 22 });
for (let t = T.linger; t < 104; t += .62) ev(t, 'step', { v: .35 });
for (let t = T.pace; t < 104; t += .62) ev(t + .31, 'step', { v: .45 });
for (const [t, d] of [[T.whispers, 2.8], [T.whispers + 1.8, 2.4], [102.6, 2.0]]) ev(t, 'whisper', { dur: d });
// pull back: a cold gust, then silence
ev(105.8, 'wind', { dur: 4.4 }); ev(108.4, 'candledim'); ev(109.6, 'snuff'); ev(110.4, 'lightout'); ev(T.fade, 'breath');
window.EV = EV;
window.READY = true;
