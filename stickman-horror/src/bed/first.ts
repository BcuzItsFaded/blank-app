import {clamp, flicker, hash, kf, lerp, noise, rgb, seg} from '../lib/math';
import {Ctx, G, Lights, black, makeCanvas, once, shake, withCam} from '../lib/stage';
import {blinkAt, drawHuman, lerpPose, pose} from '../lib/human';
import {drawCrawler, jerk, snap, twitch} from '../lib/creature';
import {drawHead, face0} from '../lib/head';
import {hand, limb} from '../lib/ik';
import {box} from '../lib/paint';
import {PALE, as, head, paleArm, phone, w0, womanBody, womanHead} from './cast';
import {BED, drawBedroom, drawUnder, inBed, seedOf} from './set';

const GLOW = [178, 206, 232];
/** sitting up, listening: the last pose of scene 1 and the first of scene 2 */
const wary = (t: number, fear: number) => inBed(t, 0.95, {look: {turn: 0.5, lx: 0.3, ly: 0.8, fear, mouth: 0}, tilt: 0.12, hl: {x: 62, y: 40}, hr: {x: 56, y: 46}}, fear * 0.6);
/** SCENE 1: something beneath */
export const s1 = (g: G) => {
  const {t, f} = g, sd = seedOf(f), jt = jerk(t, 9);
  const cam = shake({x: kf(t, [[0, -60], [2.6, -90], [4.6, -92], [7.4, -92], [8, -170], [10, -180]]), y: kf(t, [[0, -430], [2.6, -330], [4.6, -90], [7.3, -90], [7.9, -220], [10, -225]]), z: kf(t, [[0, 1.12], [2.6, 1.45], [4.6, 2.05], [7.3, 2.15], [7.9, 2.0], [10, 2.35]])}, t, 2.4);
  const out = kf(jt, [[1.0, 0], [2.2, 0.35], [4, 0.45], [5.4, 0.8], [6.6, 1], [7.45, 1], [7.55, 0]]), see = seg(t, 7.2, 7.4), sit = 0.35 * seg(t, 7.9, 8.8);
  const th = Math.sin(t * 5) > 0.5 ? 1 : 0, on = 0.85 + 0.15 * noise(t * 1.6, 4), p = lerpPose(inBed(t, sit, {look: {turn: lerp(0.45, 0.35, see), lx: lerp(0.5, 0.3, see), ly: lerp(0.5, 1, see), fear: see * 0.9, blink: blinkAt(t, 4, 2.1) * (1 - see), mouth: see * 0.5 * seg(t, 7.8, 8.2)}, hl: {x: 74, y: lerp(6, 34, see) - th * 1.5}, hr: {x: 70, y: lerp(14, 40, see)}}, see * 0.8), wary(t, 0.6), seg(t, 8.5, 9.7));
  drawBedroom(g, cam, {prop: 1 - seg(t, 8.5, 9.7), blanket: lerp(1.12, 0.92, seg(t, 7.9, 9.7)), sleeper: (c) => { drawHuman(c, p, as('dan', {seed: sd, t, onHand: (k, w) => phone(k, w.x - 2, w.y - 14, -0.35, 1.15, on, false)})); },
    front: (c) => { if (out <= 0) return; const k = out, w = {x: lerp(40, k > 0.5 ? -8 : 20, k), y: k < 0.5 ? lerp(-20, 78, k * 2) : lerp(78, -102, (k - 0.5) * 2)}, root = {x: lerp(66, 78, k), y: 2}; c.save(); const up = seg(k, 0.5, 1); paleArm(c, root, w, [lerp(40, 58, up), lerp(36, 54, up), lerp(30, 42, up)], [lerp(-0.7, 0.5, up), lerp(-0.3, 0.4, up)], 1.15, sd, {fade: true, ang: lerp(2.6, -1.8, up), len: 58, spread: 0.3, curl: [0.12, 0.2 + 0.2 * Math.sin(jt * 6), 0.1, 0.25 * Math.sin(jt * 5)].map((v) => v * (up > 0.5 ? -1 : 1))}); c.restore(); },
    light: (l) => { const e = seg(t, 8.5, 9.8); l.point(p.hx + lerp(10, 20, e), lerp(-235, -240, e), lerp(300, 260, e), GLOW, lerp(0.75 * on, 0.4, e)).halo(-140, -250, 90, GLOW, 0.2 * on * (1 - e)).point(20, 20, 260, [150, 172, 204], 0.5 * seg(t, 2.6, 4.4) * (1 - see)); }}); black(g, 1 - seg(t, 0, 0.35));
};

/** his face, dropping into the gap the wrong way up */
const peer = (g: G, t: number) => {
  const {f} = g, sd = seedOf(f), k = seg(t, 1.35, 2.3) * (1 - seg(t, 4.55, 4.95)), lk = kf(t, [[2.4, 0], [2.75, -1], [3.3, -1], [3.6, 1], [4.2, 1], [4.4, 0]]);
  drawUnder(g, shake({x: 0, y: -10 + t * 6, z: 1.2 + t * 0.03}, t, 3), {out: (c) => { const y = lerp(-420, -104, k), x = -40 + lk * 10; for (const s of [-1, 1]) { const w = {x: x + s * 150, y: lerp(-420, -190, k)}; limb(c, [{x: x + s * 120, y: -520}, {x: x + s * 170, y: lerp(-520, -330, k)}, w], 40, 30, {fill: rgb([214, 196, 180]), line: '#08080b', lw: 4, seed: sd}); hand(c, w, 1.57, 60 * k, 0.24, 0.05, {fill: rgb([214, 196, 180]), line: '#08080b', lw: 3, seed: sd}, 14); } limb(c, [{x, y: y - 330}, {x, y: y - 160}], 150, 120, {fill: rgb([142, 34, 40]), line: '#08080b', lw: 5, seed: sd}); head(c, 'dan', x, y, 92, Math.PI + lk * -0.07, {turn: -lk * 0.4, lx: -lk, ly: -0.2, fear: 0.55, mouth: 0.15, blink: blinkAt(t, 7, 1.3)}, sd); }, light: (l) => l.point(-40, -110, 330, GLOW, 0.45 * k)});
};
/** SCENE 2: the ceiling */
export const s2 = (g: G) => {
  const {t, f} = g, sd = seedOf(f); if (t > 1.45 && t < 5) return peer(g, t);
  const T = t < 2 ? t + 10 : t; // the opening continues scene 1's shot, so fog, sway and breathing carry on
  const lean = t < 2 ? seg(t, 0.2, 1.4) : 1 - seg(t, 5, 5.9), jt = jerk(t, 11), cx = kf(jt, [[5.5, 640], [7.6, 40], [8, 40], [9.8, -640]], (k) => clamp(k)), hold = seg(t, 7.6, 7.7) * (1 - seg(t, 8.1, 8.2));
  const cam = shake({x: kf(t, [[0, -180], [1.4, -90], [5, -90], [10, -60]]), y: kf(t, [[0, -225], [1.4, -130], [4.9, -300], [7, -560], [10, -580]]), z: kf(t, [[0, 2.35], [1.4, 2.3], [4.9, 1.45], [7, 1.1], [10, 1.14]])}, T, t < 2 ? 2.4 : 2.6);
  const sit = wary(T, t < 2 ? 0.6 : 0.2); if (t > 5) { sit.look.lx = kf(t, [[6, 0], [7, 0.4], [8.4, -0.3]]); sit.look.blink = blinkAt(t, 5, 1.2); } const over = inBed(t, 0.95, {lean: 1.72, curve: 0.3, tilt: 0.75, look: {turn: 0.5, ly: 1, fear: 0.5}, hl: {x: 46, y: 62}, hr: {x: 4, y: 40}}, 0.3), p = lerpPose(sit, over, lean);
  drawBedroom({...g, t: T}, cam, {blanket: 0.92, behind: (c) => { if (t > 5.4) drawCrawler(c, {x: cx, y: -978, face: -1, up: -1, d: -cx * 1.3, t, s: 1.25, seed: sd, bare: true, headRot: hold ? 0.5 + twitch(t, 4) * 0.3 : twitch(t, 5), look: {glint: hold, throat: 'rgba(30,34,46,.8)', turn: hold ? 0 : -0.4, jaw: 0.1}}); },
    [lean > 0.3 ? 'front' : 'sleeper']: (c: Ctx) => drawHuman(c, p, as('dan', {seed: sd, t, legs: lean <= 0.3, onHand: (k, w) => phone(k, w.x, w.y - 12 + lean * 16, -0.3 + lean, 1.1, 0.5)})),
    light: (l) => { l.point(p.hx + 20, -240, 260, GLOW, 0.4); if (t > 5.4) l.point(cx, -880, 520, [160, 182, 216], 1.35); }, shadow: t > 5.4 ? (s) => { s.save(); s.translate(40, 70); drawCrawler(s, {x: cx, y: -978, face: -1, up: -1, d: -cx * 1.3, t, s: 1.3, seed: 2, sil: '#010103', bare: true}); s.restore(); } : undefined});
};

/** what the phone sees. No words on it: only a frame, a shutter and a face */
const screen = (g: G, c: Ctx, X: number, Y: number, W: number, H: number, t: number) => {
  const {f} = g, sd = seedOf(f), flip = t > 3.3, gl = t > 3.05 && t < 3.5 ? 1 : hash(Math.floor(t * 12), 5) > 0.9 ? 0.5 : 0, w = seg(t, 4.3, 5.1), near = seg(jerk(t, 7), 5.3, 6.9), fear = seg(t, 5.2, 6.4);
  c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 26); c.clip(); c.fillStyle = '#0c1119'; c.fillRect(X, Y, W, H);
  c.save(); if (!flip) { const pan = kf(t, [[2, -190], [3.2, 150]]); c.translate(X + W / 2 - pan, Y + H * 0.62); c.scale(1.05, 1.05); c.fillStyle = '#1b2431'; c.fillRect(-900, -900, 1800, 900); c.fillStyle = '#141a24'; c.fillRect(-900, 0, 1800, 900); c.strokeStyle = 'rgba(130,152,180,.3)'; for (let i = -9; i < 10; i++) { c.lineWidth = 2; c.beginPath(); c.moveTo(i * 60, 0); c.lineTo(i * 190, 600); c.stroke(); } box(c, 60, -480, 190, 270, '#43566e', 5, 3); box(c, 150, -480, 6, 270, '#1a212c', 2, 4); box(c, 360, -360, 160, 360, '#28313f', 5, 6); box(c, -430, -170, 150, 170, '#232b37', 5, 8); c.fillStyle = '#04060a'; c.fillRect(-1000, -900, 420, 1800); }
  else { c.translate(X + W / 2, Y + H * 0.6); c.fillStyle = '#1d2734'; c.fillRect(-600, -900, 1200, 1800); for (let i = -8; i < 9; i++) { c.fillStyle = 'rgba(8,12,20,.3)'; c.fillRect(i * 74, -900, 36, 1500); } box(c, -330, -560, 180, 260, '#4a5f7a', 5, 3); box(c, -243, -560, 6, 260, '#1a212c', 2, 4); const vg = c.createLinearGradient(0, -100, 0, 500); vg.addColorStop(0, 'rgba(4,6,10,0)'); vg.addColorStop(1, 'rgba(4,6,10,.95)'); c.fillStyle = vg; c.fillRect(-600, -200, 1200, 900);
    if (w > 0) { c.save(); c.globalAlpha = w * (hash(f, 8) > 0.1 ? 1 : 0.45); const wx = lerp(118, 96, near), wy = lerp(-250, -236, near), R = lerp(74, 118, near); womanBody(c, wx, wy, R, 10, t, sd); womanHead(c, wx, wy, R, lerp(0.05, 0.3, near), {...w0, lx: -0.7, ly: 0.5, black: 0, fringe: 0.7}, t, sd); c.restore(); }
    const br = Math.sin(t * lerp(3, 9, fear)) * 4; limb(c, [{x: -40, y: 800}, {x: -38, y: 350}], 300, 260, {fill: rgb([142, 34, 40]), line: '#08080b', lw: 7, seed: sd}, 0.3); limb(c, [{x: -38, y: 320}, {x: -40, y: 170}], 84, 76, {fill: rgb([196, 178, 164]), line: '#08080b', lw: 6, seed: sd}); head(c, 'dan', -40 + noise(t * 22, 3) * 4 * fear, 70 + br, 140, noise(t, 4) * 0.05, {turn: 0.08, lx: kf(t, [[3.4, 0], [5.2, 0.2], [5.7, 1]]), ly: 0, fear: lerp(0.35, 1, fear), mouth: fear * 0.8, blink: blinkAt(t, 3, 1.1) * (1 - fear)}, sd); const hk = seg(jerk(t, 9), 5.9, 6.9); if (hk > 0) { const ik = {fill: rgb(PALE), line: '#07080b', lw: 4, hi: 'rgba(240,246,252,.45)', seed: sd}, w = {x: lerp(190, 116, hk), y: lerp(330, 248, hk)}; limb(c, [{x: 214, y: 470}, {x: lerp(226, 200, hk), y: lerp(400, 300, hk)}, w], 34, 24, ik, 0.3, 0.3); hand(c, w, lerp(-1.9, 2.75, hk), 104, 0.24, -0.14, ik, 15, 4); } }
  c.restore();
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(200,214,230,${0.05 + hash(i + f * 71, 3) * 0.1})`; c.fillRect(X + hash(i + f * 70, 1) * W, Y + hash(i + f * 70, 2) * H, 3 + hash(i, 4) * 26, 2); }
  if (gl) for (let i = 0; i < 16 * gl; i++) { const y = Y + hash(i + f * 9, 6) * H, h = 6 + hash(i, f) * 46; c.fillStyle = hash(i, f + 3) > 0.6 ? `rgba(150,30,38,${0.45 * gl})` : `rgba(190,206,224,${0.34 * gl})`; c.fillRect(X, y, W, h); }
  c.strokeStyle = 'rgba(235,240,246,.7)'; c.lineWidth = 4; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = X + 46 + a * (W - 92), y = Y + 56 + b * (H - 260), sx = a ? -1 : 1, sy = b ? -1 : 1; c.beginPath(); c.moveTo(x + sx * 44, y); c.lineTo(x, y); c.lineTo(x, y + sy * 44); c.stroke(); } c.beginPath(); c.arc(X + W / 2, Y + H - 82, 40, 0, 7); c.stroke(); c.fillStyle = 'rgba(235,240,246,.85)'; c.beginPath(); c.arc(X + W / 2, Y + H - 82, 30, 0, 7); c.fill(); c.restore();
};
/** SCENE 3: the photograph */
export const s3 = (g: G) => {
  const {t, f} = g, sd = seedOf(f);
  if (t > 2 && t < 7.15) { const cam = shake({x: -60, y: -300, z: 1.7 + (t - 2) * 0.03}, t, 3); drawBedroom(g, cam, {blanket: 0.92, amb: [16, 20, 30], moon: 0.45}); const c = g.ctx, k = 0.97 + (t - 2) * 0.014, sx = noise(t * 0.9, 2) * 12, sy = noise(t * 0.8, 3) * 12 + noise(t * 20, 5) * 4 * seg(t, 5.6, 6.6), W = 660 * k, H = 1240 * k, X = g.W / 2 - W / 2 + sx, Y = 250 + sy; c.fillStyle = 'rgba(2,3,7,.5)'; c.fillRect(0, 0, g.W, g.H);
    c.beginPath(); c.roundRect(X - 26, Y - 30, W + 52, H + 60, 56); c.fillStyle = '#101218'; c.fill(); c.strokeStyle = '#030305'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(150,170,196,.35)'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(X - 20, Y - 24, W + 40, H + 48, 50); c.stroke(); screen(g, c, X, Y, W, H, t);
    const ik = {fill: rgb([150, 136, 128]), line: '#08080b', lw: 6, hi: 'rgba(230,220,214,.35)', seed: sd}; limb(c, [{x: X - 130, y: g.H + 80}, {x: X - 60, y: Y + H - 70}, {x: X - 8, y: Y + H - 290}, {x: X + 26, y: Y + H - 380}], 120, 46, ik, 0.4); for (let i = 0; i < 4; i++) limb(c, [{x: X + W + 110, y: Y + H - 60 - i * 92}, {x: X + W + 40, y: Y + H - 96 - i * 92}, {x: X + W + 4, y: Y + H - 92 - i * 92}], 58, 42, ik, 0.4); limb(c, [{x: X + W + 210, y: g.H + 100}, {x: X + W + 130, y: Y + H - 160}], 170, 120, ik); return; }
  const spin = seg(t, 7.15, 7.42), rise = seg(t, 0.3, 1.5), back = t > 8.6 ? seg(t, 8.6, 9) : 0; const far = spin * (1 - back), face = far > 0.5 ? -1 : 1, open = Math.abs(far * 2 - 1), turn = lerp(0.6, -0.7, far);
  const cam = shake(t < 2 ? {x: -90 + t * 10, y: -270, z: 1.75 + t * 0.12} : {x: kf(t, [[7.1, -130], [10, -110]]), y: kf(t, [[7.1, -300], [10, -420]]), z: kf(t, [[7.1, 1.75], [10, 1.2]])}, t, 2.4, t > 7 ? Math.exp(-(t - 7.15) * 4) * 10 : 0), p = inBed(t, 0.95, {look: {turn, lx: turn, ly: 0, fear: t < 3 ? 0.4 : 1, mouth: t > 7 ? 0.8 : 0.1, blink: t > 7 ? 0 : blinkAt(t, 2, 1.1)}, lean: -0.06 - spin * 0.12 * (1 - back), hl: t < 2 ? {x: 66, y: lerp(40, -2, rise)} : {x: 50, y: 62}, hr: t < 2 ? {x: 60, y: lerp(46, 6, rise)} : {x: -34, y: 74}}, t > 7 ? 1 : 0.3); if (t > 7) { p.face = face; p.lean = face < 0 ? -0.02 : -0.1; p.hl = {x: 54 * open, y: 60}; p.hr = {x: 40 * open, y: 78}; p.ha = p.hb = 9; }
  drawBedroom(g, cam, {blanket: 0.92, sleeper: (c) => drawHuman(c, p, as('dan', {seed: sd, t, legs: t < 7, onHand: (k, w) => phone(k, w.x, w.y - 12, t < 2 ? -0.1 : 0.4, 1.15, 0.9)})), light: (l) => l.point(p.hx + 24, -250, 300, GLOW, t < 2 ? 0.5 + 0.4 * rise : 0.4 * flicker(f, 3, 0.3)).point(-160, -300, 330, [150, 172, 204], 0.35)});
};

/** the thing on the ceiling, coming down head first */
export const descend = (c: Ctx, t: number, k: number, x: number, sd: number, sil?: string) => {
  const y = lerp(-1060, -640, k), sw = Math.sin(t * 1.1) * 8, r = (i: number) => twitch(t, i) * 14; c.save(); c.translate(x, 0); const D = [70, 76, 90], L = [132, 128, 104];
  for (const [i, s] of [[0, -1], [1, 1]] as const) paleArm(c, {x: sw, y: y - 30}, {x: s * lerp(120, 250, k), y: -992}, L, [s * 1.1, s * -0.7], 1.6, sd + i, {ang: -1.57, len: 90, spread: 0.4}, D);
  limb(c, [{x: 0, y: -1010}, {x: sw * 0.4 + 14, y: (y - 1010) / 2}, {x: sw, y}], 34, 46, {fill: rgb(D), line: '#050507', lw: 3, hi: 'rgba(150,166,190,.4)', seed: sd, sil}, 0.4); if (!sil) { c.strokeStyle = 'rgba(160,176,198,.45)'; c.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const q = y - 20 - i * 26; if (q < -1000) break; c.beginPath(); c.moveTo(sw - 18, q - 6); c.quadraticCurveTo(sw, q + 7, sw + 18, q - 6); c.stroke(); } }
  for (const [i, s] of [[0, -1], [1, 1]] as const) { const e = {x: sw + s * lerp(60, 118, k) + r(i), y: lerp(-1000, -330, k) + r(i + 3) + i * 34}; paleArm(c, {x: sw + s * 16, y: y - 10}, e, L, [s * 0.9, s * -0.8], 1.5, sd + i + 4, {ang: 1.57 + s * 0.1, len: 108, spread: 0.28, curl: 0.08 * s + 0.06 * Math.sin(t * 5 + i)}, D); }
  drawHead(c, sw + 4, y + 62, 42, Math.PI + (Math.abs(snap(t, 9, 2.2)) > 0.75 ? 0.7 : 0.06), {...face0, mut: 1, throat: 'rgba(30,34,46,.8)', glint: 0.95, jaw: 0.1 + 0.35 * k}, sd, sil); c.restore();
};
/** SCENE 4: the warning */
export const s4 = (g: G) => {
  const {t, f} = g, sd = seedOf(f), jt = jerk(t, 10);
  if (t > 3.3 && t < 5.7) { // close on her
    const c = g.ctx, cam = shake({x: 60, y: -40, z: 2.6}, t, 1.6), k = seg(t, 4.55, 4.95), q = seg(t, 3.3, 3.75), look = {...w0, lx: kf(t, [[4.5, -0.5], [4.8, 0.1]]), ly: kf(t, [[4.5, 0], [4.8, -1]]), blink: blinkAt(t, 5, 1.6), fringe: 0.45}; drawBedroom(g, cam, {blanket: 0.85, amb: [20, 25, 38], moon: 0.55}); const X = 560 + Math.sin(t * 1.1) * 7, Y = 830 + Math.sin(t * 2) * 5; c.fillStyle = 'rgba(2,3,8,.42)'; c.fillRect(0, 0, g.W, g.H);
    womanBody(c, X, Y, 235, 7, t, sd); womanHead(c, X, Y, 235, 0.05 - k * 0.09, look, t, sd); const w = {x: lerp(X - 20, X - 300, 1 - (1 - k) ** 2.4), y: lerp(lerp(1500, Y + 330, q), Y - 60, k ** 1.8)}, ik = {fill: rgb(PALE), line: '#07080b', lw: 6, hi: 'rgba(240,246,252,.4)', seed: sd}; limb(c, [{x: X - 330, y: 2050}, {x: lerp(X - 250, X - 420, k), y: lerp(1560, 1300, k)}, w], 70, 50, ik, 0.25, 0.3); hand(c, {x: w.x + 2, y: w.y - 4}, -1.57, 205, 0.0, 0, {...ik, lw: 5}, 34, 1); for (let i = 0; i < 3; i++) hand(c, {x: w.x + 14 + i * 17, y: w.y + 4 + i * 7}, -0.95 + i * 0.12, 116, 0, 1.15, {...ik, lw: 5}, 30, 1);
    const v = c.createLinearGradient(0, 0, g.W, 0); v.addColorStop(0, 'rgba(6,9,18,.62)'); v.addColorStop(0.6, 'rgba(6,9,18,.16)'); v.addColorStop(1, 'rgba(6,9,18,.5)'); c.fillStyle = v; c.fillRect(0, 0, g.W, g.H); return; }
  const em = seg(jt, 0.4, 2.8) * (1 - seg(jt, 8.7, 9.7)), up = seg(t, 5.9, 6.4), k = kf(jt, [[6.3, 0], [9.9, 0.85]], (v) => clamp(v)), late = t > 5.7;
  const cam = shake(late ? {x: kf(t, [[5.7, -60], [10, -40]]), y: kf(t, [[5.7, -300], [6.5, -340], [8, -520], [10, -500]]), z: kf(t, [[5.7, 1.65], [6.5, 1.5], [8, 1.12], [10, 1.18]])} : {x: 10, y: -120, z: 1.65 + t * 0.06}, t, 2.6, late ? k * 2.5 : 0);
  const p = inBed(t, 0.95, {look: {turn: lerp(0.62, 0.4, up), lx: 0.4, ly: lerp(1, -1, up), fear: 0.6 + 0.4 * up, mouth: 0.4 + 0.6 * up}, tilt: lerp(0.4, -0.45, up), lean: lerp(0.1, -0.24, up), hl: {x: 36, y: lerp(76, 66, up)}, hr: {x: -26, y: 84}}, 1);
  drawBedroom(g, cam, {blanket: 0.88, moon: late ? 1 - k * 0.35 : 1, behind: (c) => { if (late) descend(c, t, k, -60, sd); }, sleeper: (c) => drawHuman(c, p, as('dan', {seed: sd, t, onHand: (c2, w) => phone(c2, w.x, w.y - 10, 0.5, 1.1, 0.5)})),
    [em < 0.4 ? 'gap' : 'front']: (c: Ctx) => { const R = 33, x = lerp(196, 116, em), y = lerp(-14, late ? -118 : -112, em); c.save(); if (em > 0.02) { c.globalAlpha = clamp(em * 5); womanBody(c, x, y, R, Math.max(2.7, (74 - y) / R), t, sd); for (const s of [-1, 1]) paleArm(c, {x: x + s * 36, y: y + 74}, late && s < 0 ? {x: x - 78, y: lerp(90, y - 92 - Math.max(0, Math.sin(t * 5)) * 13, seg(em, 0.5, 1))} : {x: x + s * 72, y: Math.min(96, y + 170)}, [64, 58, 44], [s * -0.8, 0.3], 1, sd + s, late && s < 0 ? {ang: -1.6, len: 52, spread: 0.1, curl: [0, 1, 1, 1]} : {ang: 1.57 - s * 0.6, len: 46}); womanHead(c, x, y, R, lerp(0.7, late ? -0.1 : -0.14, em) + twitch(t, 3) * 0.15 * (1 - em), {...w0, lx: -0.8, ly: late ? -1 : -0.5, fringe: 0.5}, t, sd); } c.restore(); },
    shadow: late ? (s) => { s.save(); s.translate(70, 60); descend(s, t, k, -60, 3, '#010103'); s.restore(); } : undefined, light: (l: Lights) => { l.point(120, -110, 330, [160, 180, 208], 0.65 * em).point(p.hx, -250, 280, [160, 180, 208], 0.45); if (late) l.point(-60, lerp(-960, -560, k), 460, [150, 168, 200], 0.9); }});
};
void withCam; void makeCanvas; void once;
