// Bad Santa: The Covina Christmas Eve Massacre — a red paper-cut film. Everything is a cut piece of paper; nothing violent is drawn.
import { PAL, canvas, piece, fill, cut, trace, fillPaper, Pl, rnd, finishPaper, paperShadow, noShadow } from './paper.js';
import { put, mul, T as Tm, S, R } from './rig.js';
import { tuanhua } from './tuanhua.js';
import { mountainPiece } from './village.js';
import { beginLight, pool, lightRect, applyLight, glowWindow, bloom, E } from './light.js';
import { drawSubs, textPiece } from './hud.js';
import * as X from './pieces.js';
import { makeCast, drawFigure } from './cast.js';
import { poseWalk, poseIdle, poseSlump, poseLook, poseReach, poseKnock, poseCandle, guest, phoneFigure } from './puppet.js';
import { sawEdge, along } from './motifs.js';
import { clamp, lerp, seg, ss, eio, eo, ei, track } from '/core/lib.js';
import { DUR, VO, T, SC } from './story.js';

const cv = document.getElementById('cv'), g = cv.getContext('2d');
for (const f of ['600 40px "Fraunces"', '700 40px "Fraunces"', '800 40px "Fraunces"']) await document.fonts.load(f);
const W = 1920, H = 1080, GROUND = 905;
const qs = new URLSearchParams(location.search);
let DURS = {}; try { const r = await fetch('voices/dur.json'); if (r.ok) DURS = await r.json(); } catch (e) { }
const st = t => Math.floor(t * 12) / 12;                    // characters step at 12 fps
const cam = (x, y, z) => [z, 0, 0, z, 960 - x * z, 540 - y * z];
const [OCc, OC] = canvas(W, H), [FCc, FC] = canvas(W, H);

// ---------------- subtitle cues ----------------
const LINES = await (await fetch('lines.json')).json();
function chunks(text, max = 58) {
  const parts = text.match(/[^,.;:]+[,.;:]?\s*/g) || [text], out = []; let cur = '';
  for (const p of parts) { if ((cur + p).trim().length > max && cur) { out.push(cur.trim()); cur = p; } else cur += p; }
  if (cur.trim()) out.push(cur.trim());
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

// ---------------- the kit ----------------
const K = {};
const HX = 2500;
const NB = [[600, .95], [1200, 1.02], [1780, .98], [3220, 1.0], [3820, .96], [4400, 1.0]];
const PALMS = [[900, .9], [1480, 1.0], [2095, .85], [2905, 1.0], [3520, .92], [4100, 1.05], [4750, 1.0], [250, 1.0]];
function kit() {
  if (K.done) return K; K.done = 1;
  K.far = mountainPiece({ w: 6400, col: '#1f2a55', seed: 81, hs: 1.25 }); K.mid = mountainPiece({ w: 6400, col: '#29356e', seed: 84, hs: .85 });
  K.hero = X.suburbHouse({ col: PAL.red, seed: 7 });
  K.nb = NB.map(([x], i) => X.suburbHouse({ w: 420 + (i % 3) * 40, h: 184 + (i % 2) * 16, rh: 130, col: '#35457f', seed: 20 + i }));
  K.palm = PALMS.map(([x], i) => X.palm({ col: '#2d3a74', seed: 30 + i, h: 380 + (i % 3) * 40, lean: (i % 2 ? -14 : 16) }));
  K.ground = piece([-3400, -50, 3400, 330], q => {
    const top = []; for (let x = -3400; x <= 3400; x += 22) top.push([x, -8 + 6 * Math.sin(x * .01)]);
    const edge = sawEdge(top, 9, 30, -1, .5, 4);
    fill(q, qq => trace(qq, [...edge, [3400, 330], [-3400, 330]]), '#151c3f');
    fill(q, qq => trace(qq, Pl([[-3400, 96], [3400, 96], [3400, 150], [-3400, 150]], true, .6, 4)), '#27305f');   // the road
    for (let x = -3400; x < 3400; x += 90) cut(q, qq => qq.rect(x, 118, 46, 6));
  }, { ss: 1, col: '#151c3f', seed: 5 });
  K.pHat = makeCast('hat'); K.pMan = makeCast('man'); K.pWom = makeCast('woman');
  K.hat = X.hatMan({ s: 1 }); K.foot = X.foot(); K.blossom = X.blossomDisc(64); K.blossomS = X.blossomDisc(30);
  K.flames = [X.flame(90, 240, 1), X.flame(70, 170, 2), X.flame(110, 320, 3), X.flame(80, 200, 4)];
  K.cal = X.calendar(); K.stamp = X.stampRing(); K.env = X.envelope(); K.signL = X.signHalf(-1); K.signR = X.signHalf(1);
  K.parcel = X.parcel(); K.suit = X.suitFolded(); K.folder = X.folder(); K.tooth = X.toothStrip(8); K.mag = X.magnifier(); K.plane = X.planeCut(); K.bell = X.bellCut();
  K.flower = tuanhua(1.2);
  K.storm = piece([-190, -120, 190, 120], q => {
    for (const [x, y, r] of [[-110, 20, 60], [-40, -30, 80], [50, -10, 76], [120, 28, 56], [0, 38, 70]]) fill(q, qq => qq.arc(x, y, r, 0, 7), PAL.nian);
  }, { ss: 1.4, col: PAL.nian });
  K.person = piece([-90, -150, 90, 120], q => {
    fill(q, qq => qq.arc(0, -78, 38, 0, 7), '#7e1424');
    fill(q, qq => trace(qq, Pl([[-86, 110], [-76, 20], [-40, -20], [40, -20], [76, 20], [86, 110]], true, .5, 9)), '#7e1424');
  }, { ss: 1.6, col: '#7e1424' });
  K.scrap = piece([-14, -14, 14, 14], q => fill(q, qq => trace(qq, Pl([[-12, -6], [10, -12], [6, 11]], true, .3, 3)), PAL.red), { ss: 2 });
  K.lamp = piece([-70, -70, 70, 70], q => {
    fill(q, qq => qq.arc(0, 0, 60, 0, 7), '#d9a93f');
  }, { ss: 2, col: '#d9a93f' });
  return K;
}
kit();
// rosette lamp hole pattern (cut after build so imports are sync)
import { rosette as rosetteCut, plum as plumCut, swirl } from './motifs.js';
K.lamp = piece([-80, -80, 80, 80], q => { fill(q, qq => qq.arc(0, 0, 66, 0, 7), '#d9a93f'); rosetteCut(q, 0, 0, 52, 8, 0, .22); plumCut(q, 0, 0, 14); }, { ss: 2, col: '#d9a93f', seed: 3 });
K.storm = piece([-190, -130, 190, 130], q => {
  for (const [x, y, r] of [[-110, 20, 60], [-40, -30, 80], [50, -10, 76], [120, 28, 56], [0, 38, 70]]) fill(q, qq => qq.arc(x, y, r, 0, 7), PAL.nian);
  swirl(q, -70, 10, 40, 1.6, 5, 0, 1); swirl(q, 60, -4, 44, 1.6, 5, 2, -1); swirl(q, 0, 50, 26, 1.4, 4, 1, 1);
}, { ss: 1.4, col: PAL.nian, seed: 8 });

// ---------------- the lights ----------------
const ssd = (t, a, b) => ss(seg(t, a, b));
function heroLit(t) {   // → {l, r, door, porch, xmas}
  const flick = (a, b) => (t >= a && t < b) ? (.35 + .65 * (Math.sin(t * 61) > 0 ? 1 : .2)) : 1;
  const l = t < 22 ? .0 : t < T.dimL ? 1 : t < T.dimL + .35 ? flick(T.dimL, T.dimL + .35) * (1 - ssd(t, T.dimL, T.dimL + .35)) : 0;
  const r = t < 22 ? 0 : t < T.dimR ? 1 : t < T.dimR + .35 ? flick(T.dimR, T.dimR + .35) * (1 - ssd(t, T.dimR, T.dimR + .35)) : 0;
  const lit0 = t < 20 ? ssd(t, 18.5, 20.2) : 1;      // the house lights come on as the party is introduced
  const porchOn = t >= 20 ? 1 : lit0;
  const flickP = (t > T.knock[0] - .1 && t < T.knock[0] + 1.8) ? (.8 + .2 * Math.sin(t * 47)) : 1;
  return { l: Math.min(l, 1) * (t < 22 ? lit0 : 1), r: Math.min(r, 1) * (t < 22 ? lit0 : 1), porch: porchOn * flickP, xmas: t < T.fire + 4 ? 1 : (t < 124 ? 1 - ssd(t, T.fire + 4, 124) : 0) };
}
function nbLit(i, t) {   // neighbours: a few lights always, more come on after the knock
  const base = [1, 0, 1, 0, 1, 0][i], extra = [0, 1, 0, 1, 0, 1][i];
  const on = T.neighbors.map((tt, k) => k === (i % 3) ? ssd(t, tt, tt + .25) : 0).reduce((a, b) => Math.max(a, b), 0);
  return Math.min(1, base * (t < 156 || t > 170 ? 1 : 1) * .75 + (extra ? on : 0));
}

// ---------------- the town ----------------
function drawTown(g, C, t, o = {}) {
  const k = kit(), z = C[0], dawn = o.dawn || 0;
  beginLight(o.amb || (dawn ? 'rgb(150,152,200)' : 'rgb(112,116,170)'));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fillPaper(g, 'ink', 0, 0, W, H, C); g.restore();
  if (dawn) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createLinearGradient(0, 100, 0, 700 * Math.min(1, z)); gr.addColorStop(0, 'rgba(230,200,160,0)'); gr.addColorStop(1, `rgba(236,196,150,${.5 * dawn})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
  put(g, k.far, mul(C, Tm(3200, 690)), { shadow: .9 }); put(g, k.mid, mul(C, Tm(3200, 812)), { shadow: .9 });
  put(g, k.ground, mul(C, Tm(3200, GROUND)), { shadow: .8 });
  const hl = heroLit(t);
  const draw = (hp, x, s, lit, isHero, idx = 0) => {
    const M = mul(C, mul(Tm(x, GROUND), S(s)));
    const Ls = isHero ? [hl.l, hl.r] : [lit, lit];
    hp.wins.forEach((win, wi) => {
      const I = Ls[wi];
      if (I > .01) {
        glowWindow(g, M, win, Math.min(1, I), null, {}); glowWindow(E, M, win, Math.min(1, I) * .7, null, {});
        lightRect(q => { q.setTransform(...M); q.rect(win.x - win.w / 2, win.y - win.h / 2, win.w, win.h); });
        const c = [M[0] * win.x + M[4], M[3] * win.y + M[5]]; pool(c[0], c[1] + 60 * z, 260 * z * s, 'rgba(255,176,100,1)', .5 * Math.min(1.2, I));
        if (isHero && t >= 20 && t < T.dimR + .5) {   // the party: paper silhouettes sway behind the panes
          g.save(); g.setTransform(...M); g.beginPath(); g.rect(win.x - win.w / 2, win.y - win.h / 2, win.w, win.h); g.clip();
          const tt = st(t); for (let f = 0; f < 3; f++) guest(g, win.x - 27 + f * 27, win.y + 26, f === 1 ? 1.3 : 1.15, 'rgba(100,14,12,.92)', tt, f + wi * 3);
          g.restore();
        }
        if (!isHero && o.phone && wi === (idx <= 2 ? 1 : 0) && lit > .3 && t >= T.neighbors[idx % 3] + .3) {   // a neighbour at the window, on the phone
          g.save(); g.setTransform(...M); g.beginPath(); g.rect(win.x - win.w / 2, win.y - win.h / 2, win.w, win.h); g.clip(); phoneFigure(g, win.x, win.y + 28, 1.5, 'rgba(70,40,40,.92)', st(t), idx); g.restore();
        }
      } else { g.save(); g.setTransform(...M); g.fillStyle = '#0c1024'; for (const dx of [-1, 1]) for (const dy of [-1, 1]) g.fillRect(win.x - win.w / 2 + (dx > 0 ? win.w / 2 + 2 : 4), win.y - win.h / 2 + (dy > 0 ? win.h / 2 + 2 : 4), win.w / 2 - 6, win.h / 2 - 6); g.restore(); }
    });
    // porch light (a gold disc behind the porch hole) + string lights (coloured dots behind the eave holes)
    const pI = isHero ? hl.porch : (lit > .1 ? 1 : .25 * (o.porchAll ?? 1));
    g.save(); g.setTransform(...M); g.fillStyle = `rgba(255,214,120,${Math.min(1, pI)})`; g.beginPath(); g.arc(hp.porch.x, hp.porch.y, 12, 0, 7); g.fill(); g.restore();
    if (pI > .05) pool(M[0] * hp.porch.x + M[4], M[3] * hp.porch.y + M[5], 170 * z * s, 'rgba(255,200,110,1)', .45 * pI);
    const xm = isHero ? hl.xmas : (lit > .1 ? 1 : 0);
    if (xm > .05) {
      const w = 420 + 40, ov = 48, hh = hp.wallH; g.save(); g.setTransform(...M);
      const cols = ['#ff3b4d', '#ffd24a', '#3bb3ff', '#34e08a'], hw = (hp.box ? 0 : 0);
      const half = (isHero ? 520 : 440) / 2 + ov - 22; const pts = along([[-half, -hh + 27], [half, -hh + 27]], 24);
      pts.forEach((p, i) => { g.fillStyle = cols[i % 4]; g.globalAlpha = xm * (.75 + .25 * Math.sin(t * 6 + i)); g.beginPath(); g.arc(p.x, p.y, 5.5, 0, 7); g.fill(); }); g.restore();
    }
    put(g, hp, M, { shadow: .9 });
  };
  NB.forEach(([x, s], i) => draw(k.nb[i], x, s, o.nb ? o.nb(i, t) : nbLit(i, t), false, i));
  PALMS.forEach(([x, s], i) => put(g, k.palm[i], mul(C, mul(Tm(x, GROUND + 30), S(s))), { shadow: .8 }));
  draw(k.hero, HX, 1, 1, true);
  if (o.front) o.front(g, C, hl);
  applyLight(g);
  if (o.after) o.after(g, C);
  bloom(g, o.bloom ?? .55);
}
function laSkyline(g, C) {   // far left: Los Angeles as a small cut skyline
  // drawn as plain cut rectangles with window dots (kept inside world so the pan carries it)
  g.save(); g.setTransform(...C); g.fillStyle = '#26316a'; const bx = [[-260, 140], [-200, 210], [-130, 120], [-70, 260], [-10, 170], [50, 230], [110, 130], [160, 190]];
  bx.forEach(([x, h]) => { g.fillRect(x, 690 - h, 48, h + 40); g.fillStyle = 'rgba(255,214,120,.7)'; for (let y = 700 - h; y < 680; y += 18) g.fillRect(x + 8, y, 5, 7), g.fillRect(x + 28, y, 5, 7); g.fillStyle = '#26316a'; }); g.restore();
}
const townCam = track([[5.8, [400, 600, .8]], [13, [1050, 600, .8]], [21.5, [1800, 610, .86]], [26, [2480, 560, 1.18]], [32, [2480, 560, 1.22]], [33.4, [1900, 620, .9]], [38, [1850, 630, .9]]]);
const actor = (g, P, x, y, sc, face, pose, o = {}) => drawFigure(g, P, mul(Tm(x, y), S(face * sc, sc)), pose, o);
const hatX = t => lerp(520, 1180, eo(seg(t, 33.0, 37.2)));   // scene D: the deep-red piece enters from outside the frame and stays at the edge, small

function sceneTown(g, t) {
  const C = cam(...townCam(Math.min(t, 38)));
  drawTown(g, C, t, { front: (g, C) => {
    if (t >= 33.0 && t < 38) { const x = hatX(t), mv = t < 37.2, ts = st(t); drawFigure(g, K.pHat, mul(C, mul(Tm(x, GROUND + 48), S(.52))), mv ? poseWalk(ts, { hz: 1.45 }) : poseIdle(ts), { shadow: .9, expr: 'determined' }); }
    laSkyline(g, C);
  } });
  // the town's fold-crease: a faint "23 miles" cut arrow on the road (a long tapered arrow shape pointing west)
  const a = ssd(t, 8, 10) * (1 - ssd(t, 13, 14.5));
  if (a > .01) { g.save(); g.setTransform(...C); g.globalAlpha = a * .8; g.fillStyle = '#6e7cc2'; g.beginPath(); g.moveTo(1500, GROUND + 100); g.lineTo(800, GROUND + 100); g.lineTo(800, GROUND + 86); g.lineTo(660, GROUND + 108); g.lineTo(800, GROUND + 130); g.lineTo(800, GROUND + 116); g.lineTo(1500, GROUND + 116); g.closePath(); g.fill(); g.restore(); }
}

// ---------------- table-top scenes (flat ink sheet) ----------------
function table(g, t, kind = 'ink') { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fillPaper(g, kind, 0, 0, W, H, [1.6, 0, 0, 1.6, 0, 0]); g.restore(); }
const mk = (x, y, s = 1, r = 0) => mul(Tm(x, y), mul(R(r), S(s)));
function sceneObjects(g, t) {
  table(g, t);
  // E1 calendar + stamp (L06)
  if (t < 47.4) {
    const u = t - 38, ent = eo(seg(u, .25, 1.0)), x = lerp(-300, 760, ent), exit = ei(seg(t, 46.6, 47.4));
    put(g, K.cal, mk(x - exit * 1400, 540, 2.4, -.04 * (1 - ent)), { shadow: 1.5 });
    // one week: the last row's seven cells light up
    const wk = ssd(t, 41.2, 42.2) * (1 - exit);
    g.save(); g.setTransform(...mk(x - exit * 1400, 540, 2.4)); g.fillStyle = `rgba(255,205,90,${.85 * wk})`; for (let c = 0; c < 7; c++) g.fillRect(-112 + c * 34 - 11, -90 + 4 * 46 - 14, 22, 28); g.restore();
    const sp = seg(t, 44.0, 44.25), sx = x + 120 - exit * 1400;
    if (t > 44.0) put(g, K.stamp, mk(sx, 560, lerp(3.6, 2.6, eo(sp)), .1), { shadow: lerp(3, .8, eo(sp)), alpha: Math.min(1, sp * 4) * (1 - exit) });
    // a paper figure walks in, stands by the calendar looking down at it, then walks away
    const fx = lerp(2300, 1500, ent), ts = st(t), walking = ent < .985 || exit > 0;
    actor(g, K.pMan, fx + exit * 1000, 930, 1.75, exit > 0 ? 1 : -1, walking ? poseWalk(ts, { hz: 1.25 }) : poseLook(ts), { shadow: 1.2, expr: walking ? 'determined' : 'sleep' });
  } else if (t < 54.6) {   // E2 envelope + coins + job sign (L07)
    const u = t - 47.5, ent = eo(seg(u, .2, .9)), ex = ei(seg(t, 53.8, 54.6));
    put(g, K.env, mk(lerp(-300, 640, ent) - ex * 1200, 560, 2.5, -.05), { shadow: 1.5 });
    for (let i = 0; i < 6; i++) { const s = seg(u, 1.4 + i * .35, 3.0 + i * .35); if (s > 0 && s < 1) { const cx = 780 + 700 * eo(s), cy = 520 - Math.sin(s * Math.PI) * 180 + 180 * s * s; g.save(); g.setTransform(...mk(cx, cy, 1, s * 9)); paperShadow(g, 1, 1.4); g.fillStyle = '#d9a93f'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); noShadow(g); g.globalCompositeOperation = 'destination-out'; g.fillRect(-9, -9, 18, 18); g.restore(); } }
    const sg = ssd(t, 51.0, 51.7), fall = ei(seg(t, 52.6, 54.2));
    put(g, K.signL, mk(1330 - sg * 40 - ex * 900, 560 + fall * 700, 2.0, -sg * .08 - fall * .5), { shadow: 1.3 }); put(g, K.signR, mk(1510 + sg * 40 - ex * 900, 560 + fall * 760, 2.0, sg * .08 + fall * .6), { shadow: 1.3 });
    { const px = lerp(2500, 1850, ent), ts = st(t), walk = ent < .985 || ex > 0, hand = ssd(t, 51.2, 52.4);
      actor(g, K.pMan, px + ex * 1000, 930, 1.6, ex > 0 ? 1 : -1, walk ? poseWalk(ts, { hz: 1.25 }) : poseSlump(ts, { hand, tremble: hand > .5 }), { shadow: 1.2, expr: walk ? 'determined' : 'scared', handF: hand > .5 ? 'flat' : 'open' }); }
  } else if (t < 64.2) {   // E3 the lone figure and the storm (L08)
    const u = t - 54.8, ent = eo(seg(u, .2, 1.2)), ex = ei(seg(t, 63.4, 64.2));
    const gr = ssd(t, 56.5, 62.5), ts = st(t), walk = ent < .985 || ex > 0;
    actor(g, K.pMan, lerp(2300, 960, ent) + ex * 1400, 930, 1.85, ex > 0 ? 1 : -1, walk ? poseWalk(ts, { hz: 1.2, amp: .85 }) : poseSlump(ts, { hand: gr, tremble: gr > .4 }), { shadow: 1.5, expr: walk ? 'determined' : 'scared', handF: gr > .5 ? 'flat' : 'open' });
    for (let i = 0; i < 3; i++) { const a = st(t) * .8 + i * 2.1, rx = 360 + 80 * i, ry = 130 + 30 * i, cx = 960 + Math.cos(a) * rx * .5 + ex * 1400, cy = 330 + Math.sin(a) * ry * .35 - 20 * i; put(g, K.storm, mk(cx, cy, (.8 + .5 * gr) * (1 + i * .12), Math.sin(a) * .25), { shadow: 1.2, alpha: .9 * ssd(t, 55.4 + i * .5, 56.6 + i * .5) }); }
  } else {   // E4 the parcel (L09)
    const u = t - 64.7, ent = eo(seg(u, .2, 1.1)), ex = ei(seg(t, 75.2, 76.0)), open = ssd(t, 69.5, 70.5);
    const ts = st(t), px = lerp(-250, 400, eo(seg(u, 0, 1.6))), arrived = u > 1.6, hat = t >= 73.2;
    put(g, K.parcel, mk(960 - ex * 0, lerp(1500, 520, ent) + ex * 900, 2.3), { shadow: 1.5 });
    const rise = eo(seg(t, 70.2, 72.4)); if (rise > 0) put(g, K.suit, mk(960, 520 - 220 * rise + ex * 900, 1.8 + .25 * rise, -.04 * rise), { shadow: 1.6 });
    if (t > 70.0) put(g, K.parcel, mk(960, 520 + ex * 900, 2.3), { shadow: 1.5, alpha: 0 });
    { const P = hat ? K.pHat : K.pMan, pose = !arrived ? poseWalk(ts, { hz: 1.25 }) : (t < 72.8 ? poseReach(ts, seg(t, 69.0, 71.6)) : poseLook(ts)); actor(g, P, px, 930 + ex * 900, 1.7, 1, pose, { shadow: 1.3, expr: !arrived || hat ? 'determined' : (t < 72.8 ? 'surprise' : 'determined'), handF: arrived && t < 72.8 ? 'flat' : 'open', handB: arrived && t < 72.8 ? 'flat' : 'open' }); }
  }
}

// ---------------- the street and the door ----------------
const streetCam = track([[76, [1500, 650, .95]], [82.0, [2150, 660, 1.0]], [82.7, [2250, 700, 1.45]], [83.7, [2500, 790, 3.0]], [90.4, [2500, 790, 3.0]], [93.0, [2500, 640, 1.35]], [99.5, [2500, 640, 1.35]]]);
function sceneStreet(g, t) {
  const C = cam(...streetCam(t));
  drawTown(g, C, t, { phone: true, front: (g, C) => {
    if (t < 88) {   // the faceless red piece walks up the path, knocks (the forearm taps on each knock), waits, then steps away to the left
      const ts = st(t), kn = T.knock;
      let x, face = 1, pose;
      if (t < 82.6) { x = lerp(1250, 2430, eio(seg(t, 76.6, 82.6))); pose = poseWalk(ts, { hz: 1.5 }); }
      else if (t < 84.9) { x = 2430; pose = poseKnock(ts, kn); }
      else { const q = eio(seg(t, 84.9, 87.6)); x = lerp(2430, 2010, q); face = -1; pose = q > 0 && q < 1 ? poseWalk(ts, { hz: 1.3, amp: .8 }) : poseIdle(ts); }
      drawFigure(g, K.pHat, mul(C, mul(Tm(x, GROUND + 45), S(face * .55, .55))), pose, { shadow: .9, expr: 'determined', handF: t >= 82.6 && t < 84.9 ? 'fist' : 'open' });
    }
  } });
}
// ---------------- nine blossoms on a black sheet ----------------
function sceneNine(g, t) {
  table(g, t, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(2,3,10,.55)'; g.fillRect(0, 0, W, H); g.restore();
  beginLight('rgb(40,42,66)');
  const zoom = 1 + .06 * seg(t, 100, 113);
  for (let i = 0; i < 9; i++) {
    const x = 960 + (i - 4) * 190, y = 540, on = ssd(t, T.nine + i * .22, T.nine + i * .22 + .3), M = mul(Tm(960, 540), mul(S(zoom), Tm(x - 960, y - 540)));
    g.save(); g.setTransform(...M); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 70); gr.addColorStop(0, `rgba(255,236,170,${on})`); gr.addColorStop(1, `rgba(236,140,50,${on})`); g.fillStyle = '#0a0d1e'; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.restore();
    if (on > .02) { glowWindow(E, M, { x: 0, y: 0, r: 56 }, on * .8, null, {}); pool(M[4], M[5], 220 * zoom, 'rgba(255,190,110,1)', .45 * on); }
    put(g, K.blossom, M, { shadow: 1 });
  }
  applyLight(g); bloom(g, .6);
}
// ---------------- the burning house ----------------
const fireCam = track([[113, [2500, 640, 1.3]], [122.4, [2500, 650, 1.18]]]);
function sceneFire(g, t) {
  const C = cam(...fireCam(t));
  const grow = ssd(t, T.fire, T.fire + 3.5) * (1 - ssd(t, 120.6, 122.4)), tt = st(t);
  drawTown(g, C, t, { phone: true, amb: 'rgb(122,106,150)', front: (g, C) => {
    // flames at the windows and along the roof
    if (grow < .02) return; const H0 = K.hero;
    const spots = [[-156, -118, 0], [156, -118, 1], [-60, -300, 2], [30, -330, 3], [140, -280, 0], [-170, -250, 1], [90, -230, 2]];
    spots.forEach(([x, y, f], i) => { const fl = K.flames[(f + (Math.floor(tt * 6) + i) % 2) % 4], sc = grow * (.85 + .3 * rnd(i, Math.floor(tt * 6))) * (y < -200 ? 1.1 : .9), M = mul(C, mul(Tm(HX + x, GROUND + y + 120), S(sc)));
      put(g, fl, M, { shadow: 0 }); put(E, fl, M, { img: import_t(fl), shadow: 0 }); });
  }, after: (g, C) => {
    const pulse = grow * (.7 + .3 * Math.sin(t * 17));
    // the house is lit by its own fire; sirens sweep the street (gold and red light only, no cars drawn)
    pool(C[0] * HX + C[4], C[3] * (GROUND - 160) + C[5], 900 * C[0], 'rgba(255,110,40,1)', .55 * pulse);
    const sir = t > T.sirens[0] ? Math.min(1, (t - T.sirens[0]) / 1.2) * (1 - ssd(t, 120.5, 122.4)) : 0;
    if (sir > 0) { const p = Math.sin(t * 3.2); pool(260 + 300 * p, 760, 520, p > 0 ? 'rgba(255,70,60,1)' : 'rgba(255,210,100,1)', .5 * sir); pool(1700 - 300 * p, 780, 520, p > 0 ? 'rgba(255,210,100,1)' : 'rgba(255,70,60,1)', .5 * sir); }
  }, bloom: .75 });
}
const TRC = new Map();
import { transmitOf } from './paper.js';
function import_t(p) { return transmitOf(p, '#ff7a22', 3); }
// ---------------- a distant window goes dark ----------------
const winCam = track([[122.4, [3600, 650, .85]], [127, [4400, 690, 1.4]], [133, [4400, 700, 1.9]]]);
function sceneWindow(g, t) {
  const C = cam(...winCam(t));
  const lit = i => i === 5 ? 1 - ssd(t, 129.6, 131.4) : 0;
  drawTown(g, C, t, { nb: (i) => lit(i), amb: 'rgb(96,100,150)', porchAll: 0 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(2,3,10,${.35 * ssd(t, 128, 133)})`; g.fillRect(0, 0, W, H); g.restore();
}
// ---------------- a ticket, a plane ----------------
function sceneTicket(g, t) {
  table(g, t); const u = t - 133, ent = eo(seg(u, .2, 1.0));
  put(g, K.env, mk(lerp(-300, 620, ent), 600, 2.2, -.05), { shadow: 1.4 });
  // dotted route
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#6e7cc2'; for (let i = 0; i < 26; i++) { const s = i / 26; if (s > seg(u, .8, 3.8)) break; const x = 700 + s * 1100, y = 700 - Math.sin(s * 1.9) * 420 * s - 40 * s; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } g.restore();
  const fl = eo(seg(u, 1.2, 4.4)), x = lerp(760, 1900, fl), y = lerp(660, 140, fl) - Math.sin(fl * Math.PI) * 90;
  put(g, K.plane, mk(x, y, lerp(1.6, 2.4, fl), -.35 * fl), { shadow: lerp(1.2, 4, fl) });
}
// ---------------- the slow count ----------------
function sceneCount(g, t) {
  table(g, t); const u = t - 138.8;
  // nine small lights, soft, at the top
  beginLight('rgb(70,72,100)');
  for (let i = 0; i < 9; i++) { const x = 960 + (i - 4) * 150, y = 150, M = mk(x, y, .8); g.save(); g.setTransform(...M); g.fillStyle = '#e8a050'; g.globalAlpha = .55 * ssd(t, 139.6, 141); g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.restore(); put(g, K.blossom, M, { shadow: .8 }); pool(M[4], M[5], 170, 'rgba(255,190,110,1)', .35 * ssd(t, 139.6, 141)); }
  // strips of teeth slide in, a magnifier moves along them
  for (let r = 0; r < 3; r++) { const e = eo(seg(u, .6 + r * .5, 1.6 + r * .5)); put(g, K.tooth, mk(lerp(-500, 780, e), 380 + r * 170, 1.5), { shadow: 1.1 }); }
  const mx = lerp(300, 1250, ssd(t, 143.5, 150.5)), my = 380 + 170 * Math.floor(seg(t, 143, 151) * 2.99) + Math.sin(t * 1.3) * 6;
  put(g, K.mag, mk(mx, my + 20, 1.4, -.1), { shadow: 2.2 });
  // folders pile up
  for (let i = 0; i < 4; i++) { const e = eo(seg(t, 145.5 + i * .9, 147 + i * .9)); put(g, K.folder, mk(lerp(2300, 1560 + (i % 2) * 20, e), 380 + i * 66, 1.5, (i - 1.5) * .04), { shadow: 1.1 }); }
  applyLight(g); bloom(g, .35);
}
// ---------------- dawn, the door, the bell ----------------
const dawnCam = track([[156, [4000, 640, .8]], [166, [2500, 640, 1.05]], [176.5, [2500, 650, 1.3]], [178.0, [2500, 790, 3.0]], [186, [2500, 790, 3.0]]]);
function sceneDawn(g, t) {
  const C = cam(...dawnCam(Math.min(t, 186)));
  const dawn = ssd(t, 156, 166);
  drawTown(g, C, t, { dawn, nb: (i) => (i === 0 || i === 4) ? .85 : 0, front: (g, C) => {
    // dawn: three neighbours walk up with candles, stand with their heads bowed, and fade out as the camera goes to the door
    { const out = 1 - ssd(t, 176.0, 177.4), ts = st(t), z = C[0];
      [[K.pWom, 1960, 167.6, 1], [K.pMan, 2040, 168.6, 2], [K.pMan, 2110, 169.4, 3]].forEach(([P, tx, t0, k]) => {
        if (t < t0 || out <= 0) return; const q = eio(seg(t, t0, t0 + 3.6)), x = lerp(1380, tx, q), moving = q < 1;
        const fig = drawFigure(g, P, mul(C, mul(Tm(x, GROUND + 56 + k * 4), S(.55 - k * .01, .55 - k * .01))), moving ? poseWalk(ts, { hz: 1.3, amp: .8 }) : poseCandle(ts, { k }), { shadow: .8, alpha: out, expr: 'sleep', handF: moving ? 'open' : 'fist', handB: moving ? 'open' : 'fist' });
        if (!moving) { const h = fig.hand, fl = 1 + .18 * Math.sin(ts * 21 + k * 3); g.save(); g.globalAlpha = out; g.fillStyle = '#f2e8d0'; g.fillRect(h[0] - 1.6 * z, h[1] - 8 * z, 3.2 * z, 8 * z);
          g.fillStyle = '#ffd36a'; g.beginPath(); g.ellipse(h[0], h[1] - 12 * z * fl, 2.8 * z, 5.6 * z * fl, 0, 0, 7); g.fill(); g.restore(); pool(h[0], h[1] - 10 * z, 90 * z, 'rgba(255,200,110,1)', .5 * out); }
      }); }
    // scraps of the very first cut come down like snow after the bell
    for (let i = 0; i < 26; i++) { const s0 = T.bell + .6 + rnd(i, 3) * 2.6, s = (t - s0); if (s < 0) continue; const x = 1900 + (rnd(i, 4) - .5) * 1700, y = GROUND - 700 + s * 130 + rnd(i, 5) * 30, M = mul(C, mul(Tm(x + Math.sin(s * 2 + i) * 30, Math.min(y, GROUND + 160)), mul(R(s * 2 + i), S(1.6)))); put(g, K.scrap, M, { shadow: .6, alpha: 1 - ssd(t, 185, 185.8) }); }
  } });
  // the bell: hangs from above, swings once, rings
  if (t > T.bell - .3 && t < 186) { const s = t - T.bell, drop = eo(seg(s, -.3, .3)), ang = Math.sin(s * 3.2) * .5 * Math.exp(-s * .9); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = '#8a6a30'; g.lineWidth = 3; g.beginPath(); g.moveTo(1500, 0); g.lineTo(1500, lerp(-200, 210, drop)); g.stroke(); g.restore(); put(g, K.bell, mul(Tm(1500, lerp(-200, 210, drop)), mul(R(ang), Tm(0, 70))), { shadow: 2 }); }
}
// ---------------- the sheet is refolded ----------------
function foldH(g, src, sw, sh, ox, oy, p) {   // fold the right half of src over the left half; p 0..1
  const hw = sw / 2, th = p * Math.PI, c = Math.cos(th);
  g.save(); g.drawImage(src, 0, 0, hw, sh, ox, oy, hw, sh);
  if (p > 0) {
    const w = Math.abs(c) * hw, shade = Math.sin(th);
    g.save(); g.beginPath(); g.rect(ox + (th < Math.PI / 2 ? hw : hw - w), oy, w, sh); g.clip();
    if (th < Math.PI / 2) g.drawImage(src, hw, 0, hw, sh, ox + hw, oy - 12 * shade, w, sh + 24 * shade);
    else { g.translate(ox + hw, 0); g.scale(-1, 1); g.drawImage(src, hw, 0, hw, sh, 0, oy, w, sh); g.fillStyle = 'rgba(244,224,200,.2)'; g.fillRect(0, oy, w, sh); }
    g.fillStyle = `rgba(20,0,6,${.45 * shade})`; g.fillRect(-1e4, oy - 20, 2e4, sh + 40); g.restore();
    g.strokeStyle = 'rgba(60,0,10,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox + hw, oy); g.lineTo(ox + hw, oy + sh); g.stroke();
  }
  g.restore();
}
let FOLDED = null;
function foldV(g, src, sw, sh, ox, oy, p) {   // fold the bottom half of src up over the top half
  const hh = sh / 2, th = p * Math.PI, c = Math.cos(th), h = Math.abs(c) * hh, shade = Math.sin(th);
  g.save(); g.drawImage(src, 0, 0, sw, hh, ox, oy, sw, hh);
  if (p > 0) {
    g.save(); g.beginPath(); g.rect(ox, th < Math.PI / 2 ? oy + hh : oy + hh - h, sw, h); g.clip();
    if (th < Math.PI / 2) g.drawImage(src, 0, hh, sw, hh, ox, oy + hh, sw, h);
    else { g.translate(0, oy + hh); g.scale(1, -1); g.drawImage(src, 0, hh, sw, hh, ox, 0, sw, h); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(244,224,200,.2)'; g.fillRect(ox, oy + hh - h, sw, h); }
    g.fillStyle = `rgba(20,0,6,${.45 * shade})`; g.fillRect(ox, oy, sw, sh); g.restore();
  }
  g.restore();
}
function sceneRefold(g, t) {
  if (!FOLDED) { sceneDawn(FC, 185.5); FOLDED = FCc; }
  const p1 = ssd(t, T.refold[0], T.refold[0] + 1.6), p2 = ssd(t, T.refold[1], T.refold[1] + 1.6);
  const [S1c, S1] = canvas(W, H); S1.setTransform(1, 0, 0, 1, 0, 0);
  foldH(S1, FOLDED, W, H, 0, 0, p1);            // right half over the left
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fillPaper(g, 'ink', 0, 0, W, H, [1.6, 0, 0, 1.6, 0, 0]); g.restore();
  const sc = lerp(1, .62, ssd(t, T.refold[0] - .3, T.refold[1] + 1.8));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960, 540); g.scale(sc, sc); g.translate(-960, -540); g.translate(480 * p1, 270 * p2);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetY = 10;
  if (p2 <= 0) g.drawImage(S1c, 0, 0);
  else foldV(g, S1c, W / 2, H, 0, 0, p2);       // then the bottom over the top
  g.restore();
  const lampIn = ssd(t, T.lamp - .6, T.lamp + 1.2);
  if (lampIn > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(6,8,20,${lampIn})`; g.fillRect(0, 0, W, H); g.restore(); }
  { const v = Math.round(lerp(255, 14, lampIn)); beginLight(`rgb(${v},${v},${Math.min(255, v + 10)})`); }
  const M = mk(960, 540, 1.7 + .02 * Math.sin(t * 5)), flick = .88 + .12 * Math.sin(t * 9) * Math.sin(t * 2.3);
  if (lampIn > 0) { glowWindow(E, M, { x: 0, y: 0, r: 60 }, lampIn * flick * .8, null, {}); g.save(); g.setTransform(...M); g.fillStyle = `rgba(255,222,140,${lampIn * flick})`; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.restore(); pool(960, 540, 520, 'rgba(255,196,110,1)', .55 * lampIn * flick); put(g, K.lamp, M, { shadow: 1.2, alpha: lampIn }); }
  applyLight(g); bloom(g, .8 * lampIn);
  if (t > 192.4) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(0,0,0,${ssd(t, 192.4, 193.9)})`; g.fillRect(0, 0, W, H); g.restore(); }
}
// ---------------- the title sheet ----------------
let TITLE;
function sceneTitle(g, t) {
  if (!TITLE) { TITLE = { a: 'COVINA'.split('').map((c, i) => textPiece(c, 190, 800, PAL.red, 'Fraunces', 40 + i)), b: '2008'.split('').map((c, i) => textPiece(c, 130, 700, '#d9a93f', 'Fraunces', 60 + i)) }; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fillPaper(g, 'ink', 0, 0, W, H, [1.6, 0, 0, 1.6, 0, 0]); g.restore();
  const u = t, rs = u < 1.6 ? 0 : eo(seg(u, 1.6, 2.1));
  if (rs > 0) { const s = 1.2 * rs * (u > 2.1 ? 1 + .02 * Math.sin((u - 2.1) * 3) : 1); put(g, K.flower, mul(Tm(960, 420), mul(R(.05 * (1 - rs)), S(s * .6))), { shadow: 1.5 }); }
  // scissors-snips are only sounds here: a few offcuts fall from the rosette
  for (let i = 0; i < 7; i++) { const s = u - (.4 + i * .22); if (s > 0) put(g, K.scrap, mul(Tm(780 + i * 54 + Math.sin(s * 3 + i) * 24, 380 + s * s * 380), mul(R(s * 3 + i), S(2.2))), { shadow: 1, alpha: 1 - seg(s, 1.6, 2.4) }); }
  const w1 = K.__w1 || (K.__w1 = TITLE.a.reduce((s, p) => s + p.w - 20 + 4, 0)), w2 = K.__w2 || (K.__w2 = TITLE.b.reduce((s, p) => s + p.w - 20 + 6, 0));
  let x = 960 - w1 / 2; TITLE.a.forEach((p, i) => { const q = st(u - 2.9 - i * .09); if (q >= 0) { const s = q < .09 ? 1.16 : 1; put(g, p, [s, 0, 0, s, x + (1 - s) * p.w / 2, 690], { shadow: 1.3 }); } x += p.w - 20 + 4; });
  x = 960 - w2 / 2; TITLE.b.forEach((p, i) => { const q = st(u - 3.7 - i * .09); if (q >= 0) { const s = q < .09 ? 1.16 : 1; put(g, p, [s, 0, 0, s, x + (1 - s) * p.w / 2, 905], { shadow: 1.1 }); } x += p.w - 20 + 6; });
}

// ---------------- scene dispatch and transitions ----------------
const FN = { title: sceneTitle, town: sceneTown, objects: sceneObjects, street: sceneStreet, nine: sceneNine, fire: sceneFire, window: sceneWindow, ticket: sceneTicket, count: sceneCount, dawn: sceneDawn, refold: sceneRefold };
const SCN = [[0, 5.8, 'title'], [5.8, 38, 'town'], [38, 76, 'objects'], [76, 99.6, 'street'], [99.6, 112.9, 'nine'], [112.9, 122.4, 'fire'], [122.4, 133, 'window'], [133, 138.8, 'ticket'], [138.8, 156, 'count'], [156, 185.6, 'dawn'], [185.6, DUR, 'refold']];
const TR = { town: 'peelUp', objects: 'slide', street: 'slide', nine: 'slide', fire: 'peelUp', window: 'slide', ticket: 'slide', count: 'slide', dawn: 'slide', refold: 'cut' };
const sceneAt = t => { for (let i = SCN.length - 1; i >= 0; i--) if (t >= SCN[i][0]) return i; return 0; };
function drawScene(gg, i, t) { FN[SCN[i][2]](gg, Math.min(t, SCN[i][1] - .001 + (SCN[i][2] === 'refold' ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), name = SCN[i][2], t0 = SCN[i][0], tr = TR[name], D = tr === 'peelUp' ? 1.2 : .75, u = t - t0;
  if (i > 0 && tr !== 'cut' && u < D) {
    const p = eio(u / D);
    if (tr === 'slide') {   // the new sheet slides over the old one
      drawScene(g, i - 1, t0 - .001);
      OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetX = -14; g.drawImage(OCc, W * (1 - p), 0); g.restore();
    } else {                // the old sheet is peeled upward, revealing the new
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
for (let i = 0; i < 6; i++) ev(.5 + i * .3, 'snip'); ev(1.7, 'snap'); ev(5.4, 'peel');
ev(6.5, 'car'); ev(5.8, 'night', { dur: 36 });
ev(21.2, 'chime'); ev(20.0, 'party', { dur: 17 });
ev(33.0, 'thud', { v: .35 }); ev(33.0, 'hum', { dur: 5 });
[38.2, 47.7, 54.9, 64.9].forEach(x => ev(x, 'swish')); ev(44.0, 'stamp'); ev(51.4, 'tear'); ev(52.8, 'thud', { v: .3 }); ev(70.0, 'pat'); ev(71.6, 'swish');
for (let i = 0; i < 6; i++) ev(48.9 + i * .38, 'coin');
ev(73.2, 'swish', { v: .7 }); ev(76.0, 'slide'); for (let i = 0; i < 8; i++) ev(76.8 + i * .75, 'step', { v: .5 });
T.knock.forEach(x => ev(x, 'knock')); ev(T.dimL, 'lightout'); ev(T.dimR, 'lightout'); T.neighbors.forEach(x => ev(x, 'lighton'));
for (let i = 0; i < 9; i++) ev(T.nine + i * .22, 'blossom', { k: i }); ev(T.peel, 'peel');
ev(T.fire, 'flame', { dur: 8.5 }); ev(T.sirens[0], 'siren', { dur: 8.5 });
ev(122.4, 'slide'); ev(130, 'lightout'); ev(133, 'slide'); ev(134.2, 'whoosh'); ev(138.8, 'slide');
for (let i = 0; i < 3; i++) ev(140 + i * .5, 'swish', { v: .5 }); [145.5, 146.4, 147.3, 148.2].forEach(x => ev(x, 'pat'));
for (let i = 0; i < 12; i++) ev(167.8 + i * .75, 'step', { v: .22 }); ev(156, 'slide'); ev(157, 'birds', { dur: 25 }); ev(157, 'wind', { dur: 28 });
T.knock2.forEach(x => ev(x, 'knock', { v: .9 })); ev(T.bell, 'bell');
ev(T.refold[0], 'fold'); ev(T.refold[1], 'fold'); ev(T.lamp, 'lamp');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
