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

// ---------------- the scenes ----------------
function sceneTitle(g, t) {
  bg(g, 'ink');
  const M = mul(Tm(1560, 1010), mul(R(Math.sin(st(t) * 1.4) * .02), S(3.7 * (1 + .008 * Math.sin(st(t) * 2.4))))), pop = ssd(t, .4, 1.1), blink = (t % 1.7) > 1.55 ? .15 : 1;
  glow(1520, 620, 1000, 'rgba(120,16,34,1)', .45 * pop);
  const eye = ap(M, [28, -73]);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = pop * blink * (1 - ssd(t, 3.2, 3.5)); g.fillStyle = '#f1a431'; g.beginPath(); g.ellipse(eye[0], eye[1], 40, 20, -.1, 0, 7); g.fill(); g.restore();
  glow(eye[0], eye[1], 260, 'rgba(255,170,60,1)', .5 * pop * blink);
  motes(g, t, 1100, 300, 800, 700, 26, '255,170,70', .7);
  put(g, K.crone.head('smile'), M, { shadow: 1.4, alpha: pop });
  drawSnow(g, t, W, H, 1, C0);
  word(g, 'FRAU PERCHTA', 128, PAL.red, 600, 330, t, 1.0, { gap: .09, shadow: 1.6 });
  const s2 = tm('THE BELLY-SLITTER OF THE TWELVE NIGHTS', 34, 700, '#e6dcc0', 77), q = st(t - 2.3);
  if (q >= 0) put(g, s2, [1, 0, 0, 1, 600 - s2.w / 2, 530], { shadow: 1.1, alpha: Math.min(1, q * 4) });
}
function sceneFrost(g, t) {
  const u = ssd(t, 3.8, 12.4), z = 1.9 + .25 * ssd(t, 3.5, 13), wm = mul(Tm(960, 520), S(z));
  bg(g, 'indigo');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0d1230'; g.fillRect(0, 930, W, 150); g.restore();
  const lit = o => { };
  windowAt(g, wm, t, null);
  frostOn(g, wm, u, 1);
  put(g, K.icicles, mul(wm, mul(Tm(0, -206), S(1, .15 + .85 * ssd(t, 7, 12.8)))), { shadow: .6 });
  motes(g, t, 100, 420, 520, 540, 16, '255,200,130', .55);
  const dr = ssd(t, T.creak, T.creak + .8) * (1 - ssd(t, T.creak + 1.6, T.creak + 2.4));
  candleAt(g, 330, 960, 1.9, t, { lean: .22 * dr + .04 });
  { const dp = ((st(t) * .12) % 1); put(g, K.drop, mk(311, 960 - 150 * 1.9 + 40 + dp * 200 * 1.9 * .6, .8 + .5 * (1 - dp)), { shadow: 0, alpha: .9 * Math.sin(Math.PI * Math.min(1, dp * 1.1)) }); smokeCol(g, 330, 960 - 150 * 1.9 - 120, t, 1, { n: 4, rise: 150, s: .5, a: .25, sp: .5 }); }
  glow(330, 700, 700, 'rgba(255,170,70,1)', .28 * flick(t));
  wash(g, .25 + .1 * ssd(t, 11, 13), '0,0,14');
}
function sceneVillage(g, t) {
  const u = t - 13, C = cam(1200 + u * 90, 600, 1);
  night(g, C, t, { smoke: 1, lit: (i, wi) => ((i + wi) % 3 === 1 ? 0 : 1) * (.88 + .12 * Math.sin(st(t) * 7 + i * 3 + wi * 2)) });
  { const wx = 1900 + (t - 13) * 70, ts = st(t), a = ssd(t, 16.5, 18) * (1 - ssd(t, 22, 22.8)); if (a > 0) drawFigure(g, K.crone, mul(C, mk(wx, GROUND + 170, .8, 0)), { ...poseWalk(ts, { hz: .9, amp: .6 }), lean: .45, head: -.35 }, { shadow: 0, alpha: .85 * a, filter: 'brightness(.05)' }); }
  tag(g, 'AUSTRIA', 520, 170, t, T.aus, { size: 52 }); tag(g, 'BAVARIA', 1150, 300, t, T.bav, { size: 52 });
  const cf = ssd(t, T.coal, T.coal + .3) * (1 - ssd(t, T.coal + 2.5, T.coal + 3));
  if (cf > 0) { put(g, K.moon, mk(1640, 440, 2.2), { shadow: 1, alpha: cf }); put(g, K.coal, mk(1640, 440, 2.2, .1), { shadow: 1.1, alpha: cf }); put(g, K.slash, mk(1640, 440, 1.3, 0), { shadow: 0, alpha: ssd(t, T.coal + 1, T.coal + 1.3) * cf }); }
  tag(g, 'FRAU PERCHTA', 960, 500, t, T.name, { size: 64 });
}
function sceneTrail(g, t) {
  bg(g, 'rice'); const u = t - 23, ts = st(t);
  put(g, K.farR, mul(C0, Tm(2100 - u * 6, 690)), { shadow: .6 }); put(g, K.midR, mul(C0, Tm(1700 - u * 10, 790)), { shadow: .6 });
  groundBand(g);
  [[300, 215, 2.6], [980, 270, 3.4], [1560, 200, 2.8]].forEach(([x, y, s], i) => put(g, K.cloud, mk(((x + u * (12 + i * 5)) % 2300) - 150, y + Math.sin(u * .6 + i) * 8, s), { shadow: .5, alpha: .85 }));
  const kx = lerp(-260, 800, eo(seg(t, 23.2, 29.4))), walking = t < 29.4;
  for (let k = 0; k < 12; k++) { const px = -200 + k * 95; if (px < kx - 50 && px > -100) put(g, k % 2 ? K.printRice : K.gprintRice, mk(px, 972 + (k % 2) * 12, k % 2 ? 1.4 : 1.5, 0), { shadow: .3, alpha: .9 * ssd(kx, px + 20, px + 90) }); }
  const pose = walking ? { ...poseWalk(ts, { hz: 1.0, amp: .7 }), lean: .5, head: -.4 } : { ...poseIdle(ts), lean: .5, head: -.4 };
  const r = drawFigure(g, K.crone, mk(kx, 935, 2.7), pose, { shadow: 1.3, expr: 'smile' }), Ms = r.Ms;
  if (walking && t > 23.6) for (let k = 0; k < 2; k++) { const ph = (t * 1.0 + k * .5) % 1; if (ph < .5) put(g, K.puffW, mk(kx - 60 - ph * 60, 960 - ph * 30, .22 + ph * .5, ph * 3), { shadow: 0, alpha: .55 * (1 - ph * 2) }); }
  const ca = ssd(t, T.chimney, T.chimney + .3) * (1 - ssd(t, 27.4, 28)); if (ca > 0) { put(g, K.chimney, mk(1520, 520, 1.8), { shadow: 1.1, alpha: ca }); put(g, K.slash, mk(1520, 440, 1.5), { shadow: 0, alpha: ca * ssd(t, T.chimney + .8, T.chimney + 1.1) }); }
  for (let i = 0; i < 12; i++) { const q = st(t - (T.moons + i * .1)); if (q >= 0) { const s = q < .09 ? 1.3 : 1; put(g, K.moonG, mk(360 + i * 110, 110, .5 * s), { shadow: .8 }); } }
  tag(g, 'HUNCHED', 300, 300, t, T.hunched, { to: ap(Ms.torso, [-50, -90]) });
  tag(g, 'RAGGED', 1500, 300, t, T.ragged, { to: ap(Ms.torso, [30, 60]) });
  tag(g, 'HUMAN FOOT', 330, 830, t, T.human, { to: ap(Ms.shF, [0, 64]) });
  tag(g, "SWAN'S FOOT", 1450, 830, t, T.swan, { to: ap(Ms.shB, [0, 64]) });
}
function scenePeer(g, t) {
  bg(g, 'indigo'); const wm = mul(Tm(960, 520), S(2.3));
  const rise = ssd(t, T.peerIn - .6, T.peerIn + 1.2);
  windowAt(g, wm, t, () => {
    glow(0, 0, 400, 'rgba(255,240,200,1)', 0);
    const M2 = mul(wm, mul(Tm(40 + (1 - rise) * 90, 70 + (1 - rise) * 160 + Math.sin(st(t) * 1.6) * 3), mul(R(Math.sin(st(t) * .8) * .05 - .04 * (1 - rise)), S(.95 * (1 + .01 * Math.sin(st(t) * 2.5))))));
    const al = ssd(t, T.peerIn - .6, T.peerIn + .2), eye = ap(M2, [28, -73]), bl = (t % 2.3) > 2.15 ? .1 : 1, mo = ap(M2, [96, -8]), fg = .5 + .5 * Math.sin(st(t) * 2.6);
    put(g, K.crone.head('smile'), M2, { shadow: 0, filter: 'brightness(0)', alpha: al });
    glow(eye[0], eye[1], 70, 'rgba(255,170,60,1)', .8 * al * bl * ssd(t, T.peerIn + .5, T.peerIn + 1.2)); 
    put(g, K.puff, mk(mo[0] + 40, mo[1] - 5, .75 + .35 * fg), { shadow: 0, alpha: .4 * fg * al * rise });
  });
  frostOn(g, wm, .55 + .15 * ssd(t, 36, 42), 1);
  tag(g, 'YOUR WORK', 1560, 250, t, T.work, { size: 64 });
  wash(g, .18, '0,0,14');
}
function sceneWinter(g, t) {
  bg(g, 'indigo'); const ts = st(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f1430'; g.fillRect(0, 860, W, 220); g.restore(); put(g, K.floor, Tm(960, 860), { shadow: .8 });
  const wm = mul(Tm(420, 440), S(1.5)); windowAt(g, wm, t, null); frostOn(g, wm, .5);
  const snow = ssd(t, 43, 52); put(g, piece([-200, -80, 200, 30], q => fill(q, qq => trace(qq, [[-190, 20], ...sawEdge([[-190, 20], [190, 20]], 14, 26, 1, .5, 5).map(p => [p[0], p[1] - 14]), [190, 20]]), '#dce6ff'), { ss: 1, col: '#dce6ff', seed: 3 }), mul(Tm(420, 650), S(1, .3 + 1.8 * snow)), { shadow: .8 });
  const fire = (1 - ssd(t, 46, 51) * .85) * flick(t, 3); glow(1580, 760, 800, 'rgba(255,140,50,1)', .55 * fire);
  motes(g, t, 1450, 520, 260, 380, 12, '255,170,70', .8 * fire);
  put(g, K.doorP, mk(1580, 900, 1.2, 0), { shadow: 0, alpha: 0 });
  for (let i = 0; i < 3; i++) put(g, K.fire[i], mk(1500 + i * 60, 900, (1.2 + (i === 2 ? .6 : 0)) * fire * (1 + .08 * Math.sin(ts * 11 + i * 2)), Math.sin(ts * 8 + i) * .09), { shadow: 0 });
  put(g, K.table, mk(1000, 760, 1.5), { shadow: 1.2 });
  T.loaves.forEach((tl, i) => { const q = 1 - ssd(t, tl, tl + .35); if (q > .01) put(g, K.loaf, mk(800 + i * 130, 748, 1.4 * q, 0), { shadow: 1, alpha: q }); puffBurst(g, 800 + i * 130, 740, t, tl + .1, { r: 70, n: 5, s: .8, warm: 1 }); });
  put(g, K.bowlEmpty, mk(1250, 750, .7), { shadow: 1 });
  const lm = ssd(t, T.loom, T.loom + 1.4);
  if (lm > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, 860); g.clip(); drawFigure(g, K.crone, mk(lerp(2300, 1250, lm), 880, -4.4, 0), { ...poseIdle(ts), lean: .3, head: -.25 }, { shadow: 0, alpha: .75 * lm, filter: 'brightness(0) blur(4px)' }); g.restore(); }
  wash(g, .15, '0,0,14');
}
function sceneRules(g, t) {
  bg(g, 'rice'); groundBand(g);
  const ts = st(t), st2 = stampPiece('NO IDLENESS', 'BEFORE THE FEAST'), q0 = dropIn(t, T.noIdle, 500);
  if (q0) put(g, st2, mul(Tm(960, 140 + q0.dy), S(.85)), { shadow: 1.2 });
  let d = dropIn(t, T.thread);
  for (const [x, t0] of [[370, T.thread], [850, T.chore], [1290, T.table], [1720, T.porridge]]) puffBurst(g, x, 905, t, t0 + .22, { r: 120, n: 7, s: .8, warm: 1, spread: .5 });
  if (d) { const ang = st(t - T.thread) * 5; put(g, K.wheelStand, mk(370, 905 + d.dy, 1.55), { shadow: 1.2 }); put(g, K.wheel, mul(mk(370 - 20 * 1.55, 905 - 190 * 1.55 + d.dy, 1.55), R(ang)), { shadow: 1.2 }); { const pr = ssd(t, T.thread + .5, T.chore + 5); put(g, K.wool, mk(560, 905 - 205 * 1.55 + d.dy + 20, .06 + .2 * pr, st(t) * 4), { shadow: .8, alpha: ssd(t, T.thread + .4, T.thread + .8) }); }
    tag(g, 'SPIN WOOL', 370, 290, t, T.thread + .35, { size: 34 }); }
  d = dropIn(t, T.chore); if (d) { put(g, K.broom, mk(850 + 55 * Math.sin(st(t) * 5) * ssd(t, T.chore + .5, T.chore + 1), 905 + d.dy, 1.4, Math.sin(st(t) * 5) * .16 * ssd(t, T.chore + .5, T.chore + 1)), { shadow: 1.2 }); if (t > T.chore + .6 && t < T.table + .3) smokeCol(g, 850 + 55 * Math.sin(st(t) * 5), 890, t, 5, { n: 4, rise: 70, s: .55, a: .55, sp: .9, warm: 1 });
    tag(g, 'FINISH CHORES', 850, 290, t, T.chore + .35, { size: 34 }); }
  d = dropIn(t, T.table);
  if (d) { put(g, K.table, mk(1290, 905 - 300 * 1.1 + d.dy, 1.1), { shadow: 1.2 }); for (let i = 0; i < 3; i++) { const a = 1 - ssd(t, T.table + 1.3 + i * .4, T.table + 1.6 + i * .4); puffBurst(g, 1170 + i * 120, 880 - 330 * 1.0, t, T.table + 1.3 + i * .4 + .15, { r: 50, n: 4, s: .6 }); if (a > .01) put(g, K.plate, mk(1170 + i * 120, 905 - 300 * 1.1 + d.dy - 18, 1.0 * a), { shadow: .9, alpha: a }); } tag(g, 'CLEAR THE TABLE', 1290, 290, t, T.table + .35, { size: 34 }); }
  d = dropIn(t, T.porridge); if (d) { put(g, K.bowlFull, mk(1720, 880 + d.dy, 1.5), { shadow: 1.2 }); [0, 1, 2].forEach(i => put(g, K.steam[i], mk(1690 + i * 30, 750 + d.dy - ((st(t) * 40 + i * 33) % 90), 1.3), { shadow: 0, alpha: .75 * (d.u > .3 ? 1 : 0) })); tag(g, 'HER PORRIDGE', 1720, 380, t, T.porridge + .35, { size: 34 }); }
}
function sceneShoe(g, t) {
  bg(g, 'ink'); const ts = st(t);
  glow(900, 760, 800, 'rgba(255,200,120,1)', .35);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f1430'; g.fillRect(0, 880, W, 200); g.restore(); put(g, K.floor, Tm(960, 880), { shadow: .8 });
  const sp = ssd(t, T.spotless, T.spotless + .5); put(g, K.spindle, mk(330, 880, 2.2), { shadow: 1.1, alpha: sp }); motes(g, t, 500, 200, 800, 600, 18, '255,236,200', .5);
  tag(g, 'SPOTLESS', 700, 200, t, T.spotless, { size: 52 }); tag(g, 'EMPTY SPINDLE', 640, 400, t, T.spindle, { size: 44, to: [335, 520] });
  { const bu = t - T.coin - .55; put(g, K.shoe, mk(900, 905, 3.0, bu > 0 ? .05 * Math.sin(bu * 22) * Math.exp(-bu * 4) : 0), { shadow: 1.2 }); }
  const give = ssd(t, 73.1, T.coin), r = drawFigure(g, K.crone, mk(1460, 950, -2.3, 0), { ...poseIdle(ts), lean: .3, head: -.25, sF: F(.6 + .9 * give), eF: F(.4 + .3 * give) }, { shadow: 1.2, expr: 'smile' });
  const fu = seg(t, T.coin, T.coin + .55);
  if (t < T.coin + .55) put(g, K.coin, mul(Tm(lerp(r.hand[0] - 10, 870, eo(fu)), lerp(r.hand[1] + 20, 800, ei(fu))), mul(R(fu * 2), S(Math.max(.12, Math.abs(Math.cos(fu * 17))) * 1.2, 1.2))), { shadow: 1 });
  else { const bu = t - T.coin - .55, by = -34 * Math.abs(Math.sin(bu * 9)) * Math.exp(-bu * 3.2); put(g, K.coin, mk(870, 800 + by, 1.2), { shadow: 1, alpha: 1 }); glow(870, 790, 220, 'rgba(255,250,220,1)', .45 * (.7 + .3 * Math.sin(st(t) * 6))); for (let i = 0; i < 3; i++) put(g, K.star, mk(870 + [-70, 60, 10][i], 760 + [10, -20, -70][i], .3 + .22 * Math.abs(Math.sin(st(t) * 5 + i * 2)), st(t) * .4 + i), { shadow: 0, alpha: .9 }); puffBurst(g, 900, 880, t, T.coin + .6, { r: 70, n: 5, s: .6, a: .6 }); }
  const sq = st(t - (T.coin + .55)); if (sq >= 0 && sq < 1.2) for (let i = 0; i < 4; i++) { const a = i * 1.7 + 1, k = eo(Math.min(1, sq / .8)); put(g, K.star, mk(900 + Math.cos(a) * 120 * k, 800 + Math.sin(a) * 90 * k - 20, (1 - sq / 1.2) * .9, a), { shadow: 0, alpha: 1 - sq / 1.2 }); }
  if (t > T.coin + .55) tag(g, 'A SILVER COIN', 1000, 330, t, T.coin + 1.0, { size: 56 });
}
function sceneLazy(g, t) {
  bg(g, 'ink'); groundBand(g, '#0f1430'); const dim = ssd(t, T.dim, 84.6);
  glow(1100, 700, 900, 'rgba(255,170,90,1)', .3 * (1 - dim));
  let d = dropIn(t, T.wool); if (d) { const un = ssd(t, T.wool + .6, 83); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#a81c2a'; const sp = []; for (let i = 0; i <= 18; i++) sp.push([640 + un * 360 * i / 18, 905 + Math.sin(i * .7 + st(t) * 1.5) * 8 * un - 6]); const rb = ribbon(sp, 5, 3); g.beginPath(); g.moveTo(...rb[0]); for (const p of rb) g.lineTo(...p); g.fill(); g.restore(); put(g, K.wool, mk(560, 880 + d.dy, 2.4, .03 * Math.sin(st(t) * 2.2)), { shadow: 1.3 }); puffBurst(g, 560, 900, t, T.wool + .22, { r: 100, n: 6, s: .8, warm: 1 }); tag(g, 'UNSPUN WOOL', 560, 520, t, T.wool + .35, { size: 44 }); }
  d = dropIn(t, T.bowl); if (d) { put(g, K.bowlEmpty, mk(1060, 880 + d.dy, 2.0, .04 * Math.sin(Math.max(0, d.u - .22) * 16) * Math.exp(-Math.max(0, d.u - .22) * 4)), { shadow: 1.3 }); puffBurst(g, 1060, 900, t, T.bowl + .22, { r: 100, n: 6, s: .8, warm: 1 }); tag(g, 'NO PORRIDGE', 1060, 560, t, T.bowl + .35, { size: 44 }); }
  candleAt(g, 1620, 930, 2.3, t, { f: 1 - ssd(t, T.dim, 84.4) * 1.0 });
  if (t > 83.9) smokeCol(g, 1620, 930 - 150 * 2.3 - 20, t, 3, { n: 5, rise: 220, s: .9, a: .5, sp: .45, drift: 20 });
  wash(g, .7 * dim, '0,0,10');
}
function sceneBed(g, t) {
  const C = cam(1050, 560, 1 + .05 * ssd(t, 84.7, 94)), open = ssd(t, 86.0, 87.4), ts = st(t);
  const walk = eo(seg(t, 87.4, 89.4)), cx = lerp(1700, 1590, walk), moving = walk > 0 && walk < 1;
  const crPose = moving ? { ...poseWalk(ts, { hz: .9, amp: .6 }) } : poseIdle(ts), ka = ssd(t, T.knife, T.knife + .4), ra = ssd(t, T.raise, T.raise + 1.5);
  room(g, C, t, {
    open, vig: .6 + .1 * ra,
    shadow: t > T.raise - .8 ? { x: 1000, s: lerp(1.6, 3.3, ra), a: .6 * ssd(t, T.raise - .8, T.raise + .4), knife: true, pose: { sF: F(1.2 + 1.3 * ra), eF: F(.3) } } : null,
    after: (gg, CC) => {
      if (open > .35) { const pose = { ...crPose, lean: .3, head: -.25 }; if (!moving) { pose.sF = F(.5 + .2 * ka); pose.eF = F(.2); }
        const r = drawFigure(gg, K.crone, mul(CC, mk(cx, 905, -2.3, 0)), pose, { shadow: 0, alpha: ssd(t, 86.4, 87.1), filter: 'brightness(.1)' });
        if (ka > 0) put(gg, K.knife, mul(Tm(r.hand[0] + 4, r.hand[1] + 6), mul(R(-.3 - .5 * ra), S(.5 * CC[0]))), { shadow: .9, alpha: ka });
      }
    }
  });
  if (open > .3) motes(g, t, 1250, 330, 330, 540, 14, '200,215,255', .55 * open);
  wash(g, .08 * (1 - open), '0,0,10');
}
function sceneStuff(g, t) {
  bg(g, 'ink'); glow(960, 540, 1100, 'rgba(120,30,40,1)', .3);
  const items = [[480, T.knifeTag, 'RUSTED IRON KNIFE'], [960, T.straw, 'A HANDFUL OF STRAW'], [1440, T.stones, 'RIVER STONES']];
  items.forEach(([x, t0, label], i) => {
    const d = dropIn(t, t0 - .4, 700); if (!d) return; const lu = Math.max(0, d.u - .22), rot = (i - 1) * .04 + .09 * Math.exp(-lu * 4) * Math.sin(lu * 16) * (i % 2 ? -1 : 1); puffBurst(g, x, 840, t, t0 - .4 + .22, { r: 120, n: 7, s: .9, warm: 1, spread: .5 });
    put(g, K.card, mul(Tm(x, 500 + d.dy), mul(R(rot), S(.9))), { shadow: 1.4 });
    const M = mul(Tm(x, 500 + d.dy), R(rot));
    if (i === 0) put(g, K.knife, mul(M, mul(Tm(0, 0), mul(R(-.5), S(.78)))), { shadow: 1 });
    if (i === 1) put(g, K.straw, mul(M, mul(Tm(0, 110), S(1.5))), { shadow: 1 });
    if (i === 2) { put(g, K.stones[0], mul(M, mul(Tm(-30, 70), S(1.7))), { shadow: 1 }); put(g, K.stones[1], mul(M, mul(Tm(50, -60), S(1.4, 1.3))), { shadow: 1 }); put(g, K.stones[2], mul(M, mul(Tm(-60, -110), S(1.1))), { shadow: 1 }); }
    tag(g, label, x, 880, t, t0 + .1, { size: 30 });
  });
  wash(g, .1, '0,0,10');
}
function sceneCandle(g, t) {
  bg(g, 'ink'); const snap = t > T.snap, since = t - T.snap;
  glow(960, 560, 700, 'rgba(255,170,70,1)', .45 * (snap ? 0 : flick(t)));
  put(g, K.candle, mk(960, 800, 3.2), { shadow: 1.2 });
  if (!snap) put(g, K.cflame, mul(Tm(960, 800 - 150 * 3.2), mul(R(Math.sin(st(t) * 13) * .06), S(3.1 * flick(t), 3.4 * flick(t)))), { shadow: 0 });
  else { const pts = []; for (let i = 0; i < 12; i++) pts.push([960 + 20 * Math.sin(i * .6 + since * 4), 322 - i * 20]); put(g, piece([0, 0, 2, 2], () => { }), C0, {}); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .5 * (1 - ssd(t, T.snap + .2, T.snap + 1.4)); g.fillStyle = '#c9c2d8'; g.beginPath(); const rb = ribbon(pts, 7, 2); g.moveTo(...rb[0]); for (const p of rb) g.lineTo(...p); g.fill(); g.restore(); }
  wash(g, snap ? .35 + .62 * ssd(t, T.snap + .15, T.snap + .6) : .1, '0,0,6');
  if (snap) smokeCol(g, 960, 322, since + 3, 2, { n: 7, rise: 330, s: 1.0, a: .32 * (1 - ssd(t, T.snap + 1.2, T.snap + 2.2)), sp: .35, drift: 50 });
}
function sceneSink(g, t) {
  bg(g, 'indigo'); const ts = st(t), z = 1 + .06 * ssd(t, 102, 109);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f1430'; g.fillRect(0, 700, W, 380); g.restore();
  const wm = mul(Tm(1350, 300), S(1.15 * z)); windowAt(g, wm, t, () => { put(g, K.crone.head('smile'), mul(wm, mul(Tm(-30, 90), S(.6))), { shadow: 0, filter: 'brightness(0)', alpha: .9 * ssd(t, T.figure, T.figure + 1.2) * (1 - ssd(t, T.figure + 2.6, T.figure + 3.2)) }); { const fa = ssd(t, T.figure + .8, T.figure + 1.4) * (1 - ssd(t, T.figure + 2.6, T.figure + 3.2)), e2 = ap(mul(wm, Tm(-30, 90)), [28 * .6, -73 * .6]); glow(e2[0], e2[1], 60, 'rgba(255,170,60,1)', .8 * fa * ((t % 2.1) > 1.95 ? .1 : 1)); } }); frostOn(g, wm, .55 + .2 * ssd(t, 102, 109), 1);
  put(g, K.counter, mk(960, 760, 1.5), { shadow: 1.2 }); put(g, K.basin, mk(960, 748, 1.5), { shadow: 1 });
  put(g, K.dishes, mk(700, 748, 1.9), { shadow: 1.2 }); put(g, K.dishes, mk(960, 748, 1.3), { shadow: 1.1 });
  put(g, K.tapP, mk(1170, 748, 1.5), { shadow: 1 });
  smokeCol(g, 840, 700, t, 4, { n: 4, rise: 140, s: .8, a: .22, sp: .3, drift: 16 });
  const dp = ((st(t) * 1.1) % 1), dy = 660 + ei(Math.min(1, dp / .75)) * 90; if (dp < .75) put(g, K.drop, mk(1262, dy, 1.2), { shadow: 0 }); else { const ru = (dp - .75) / .25; put(g, K.ripple, mk(1262, 758, .35 + ru * .7), { shadow: 0, alpha: .8 * (1 - ru) }); }
  tag(g, 'CHRISTMAS EVE', 500, 230, t, T.dec24, { size: 64 });
  wash(g, .15, '0,0,14');
}
function sceneCount(g, t) {
  const u = t - 109, ts = st(t), C = cam(1850, 660, 1.2), lit = 1 - ssd(t, T.windowOff, T.windowOff + .4);
  night(g, C, t, { amb: 'rgb(110,115,170)', smoke: 2, lit: (i, wi) => i === 3 ? lit * (.88 + .12 * Math.sin(st(t) * 6 + wi)) : 0 });
  const ap2 = ssd(t, 109, 110);
  const cr = drawFigure(g, K.crone, mul(C, mk(1560, GROUND + 120, 1.05, 0)), { ...poseIdle(ts), lean: .45 + .02 * Math.sin(ts * 2), head: -.35 + .08 * Math.sin(ts * .8) }, { shadow: 1, filter: 'brightness(.6)', alpha: ap2 });
  { const mo = ap(cr.Ms.head, [96, -8]), bu = ((t * .5) % 1); put(g, K.puff, mk(mo[0] + bu * 70, mo[1] - bu * 40, .14 + bu * .4), { shadow: 0, alpha: .6 * (1 - bu) * ap2 }); }
  T.tally.forEach((tt, i) => { const q = st(t - tt); if (q < 0) return; const s = q < .09 ? 1.25 : 1; if (i < 4) put(g, K.tally, mul(Tm(400 + i * 60, 220), S(s * .9, s * .9 * eo(Math.min(1, q / .25)))), { shadow: 1, alpha: 1 }); else put(g, K.slash, mk(490, 220, .8 * s, 0), { shadow: 1 }); });
  { const q = st(t - T.slash); if (q >= 0) put(g, K.tally, mk(640, 220, .9 * (q < .09 ? 1.25 : 1)), { shadow: 1 }); }
  wash(g, ssd(t, T.black, T.black + .5), '0,0,0');
}

// ---------------- scene dispatch and transitions ----------------
const FN = { title: sceneTitle, frost: sceneFrost, village: sceneVillage, trail: sceneTrail, peer: scenePeer, winter: sceneWinter, rules: sceneRules, shoe: sceneShoe, lazy: sceneLazy, bed: sceneBed, stuff: sceneStuff, candle: sceneCandle, sink: sceneSink, count: sceneCount };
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
ev(.2, 'wind', { dur: 22 }); ev(3.5, 'peel'); ev(4.0, 'room', { dur: 9 }); ev(T.creak, 'creak', { dur: 2.2 });
ev(13, 'slide'); ev(14, 'wind', { dur: 9 }); [T.aus, T.bav, T.name].forEach(x => ev(x, 'tag')); ev(T.coal, 'coal'); ev(T.coal + 1, 'swish', { v: .6 });
ev(23, 'slide'); for (let i = 0; i < 9; i++) ev(23.6 + i * .7, 'snowstep', { v: .5 }); ev(T.chimney, 'tag'); ev(T.chimney + .8, 'swish', { v: .6 });
for (let i = 0; i < 12; i++) ev(T.moons + i * .1, 'tick'); [T.hunched, T.ragged, T.human, T.swan].forEach(x => ev(x, 'tag'));
ev(36, 'slide'); ev(T.peerIn, 'scrape'); ev(T.work, 'tag');
ev(42, 'slide'); ev(43, 'wind', { dur: 8 }); T.loaves.forEach(x => ev(x, 'poof')); ev(T.loom, 'drone', { dur: 4 });
ev(53.4, 'slide'); ev(T.noIdle, 'stamp'); [T.thread, T.chore, T.table, T.porridge].forEach(x => { ev(x, 'thud', { v: .4 }); ev(x + .35, 'tag'); }); ev(T.thread, 'wheelspin', { dur: 4 }); ev(T.chore + .5, 'sweep'); ev(T.porridge, 'bowl');
ev(70, 'slide'); ev(T.spotless, 'tag'); ev(T.spindle, 'tag'); ev(T.coin, 'coin'); ev(T.coin + .6, 'sparkle');
ev(78, 'slide'); ev(T.wool, 'thud', { v: .35 }); ev(T.bowl, 'woodthud'); ev(T.dim, 'candledim');
ev(84.7, 'cut'); ev(T.open, 'creak', { dur: 2.8 }); for (let i = 0; i < 4; i++) ev(87.6 + i * .65, 'step', { v: .35 }); ev(T.knife, 'draw'); ev(T.raise, 'drone', { dur: 5 }); ev(T.raise - .2, 'breath');
ev(T.knifeTag - .4, 'thud', { v: .5 }); ev(T.straw - .4, 'sack', { v: .6 }); ev(T.stones - .4, 'woodthud');
ev(T.snap, 'snuff');
ev(102, 'slide'); ev(T.dec24, 'tag'); for (let i = 0; i < 6; i++) ev(102.6 + i * 1.1, 'dripsnd');
ev(109, 'cut'); ev(109.2, 'wind', { dur: 8 }); T.tally.forEach(x => ev(x, 'tallytap')); ev(T.slash, 'tallytap'); ev(T.windowOff, 'lightout'); ev(T.black, 'cut');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
