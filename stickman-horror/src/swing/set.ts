import {P, TAU, clamp, hash, lerp, noise, rgb, rng} from '../lib/math';
import {Cam, Ctx, G, Lights, fog, layer, makeCanvas, motes, once, put, soft, withCam} from '../lib/stage';
import {INK, box, crack, grime, ink, lampPost, skyLayer, tree, vgrad} from '../lib/paint';
import {limb} from '../lib/ik';

/** one playground, ground at y 0. Swing set in the middle; the only lamp is beside it; a gate at each end */
export const LAMP = {x: 318, y: -600}, BAR = -430, LEN = 350, A = -95, B = 95, GATE = 1230, WARM = [206, 200, 172], COLD = [120, 148, 188];
const RUST = '#6b5148', STEEL = '#59606b';
const pipe = (c: Ctx, p: number[][], w: number, col: string, s = 1) => { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [k, ww] of [[INK, w + 5], [col, w], ['rgba(210,222,236,.35)', w * 0.22]] as [string, number][]) { c.strokeStyle = k; c.lineWidth = ww; c.beginPath(); p.forEach(([x, y], i) => { const o = k === INK || k === col ? 0 : -w * 0.24; i ? c.lineTo(x + o, y + o) : c.moveTo(x + o, y + o); }); c.stroke(); } void s; };
const skyL = () => layer('pg-sky', -2600, -1900, 5200, 2000, 0.5, (c) => skyLayer(c, -2600, -1900, 5200, 2900, 5));
const farL = () => layer('pg-far', -1900, -1000, 3800, 1040, 0.6, (c) => { for (let i = 0; i < 24; i++) tree(c, -1850 + i * 160 + hash(i, 2) * 70, 10, 120 + hash(i, 3) * 80, 20, 40 + i, '#3a424d', 'rgba(0,0,0,0)'); c.fillStyle = '#343b45'; c.beginPath(); c.moveTo(-1900, 40); for (let i = 0; i <= 60; i++) c.lineTo(-1900 + i * 64, -70 - hash(i, 5) * 60); c.lineTo(1900, 40); c.fill(); }, 2);
const nearL = () => layer('pg-near', -1700, -1100, 3400, 1130, 0.9, (c) => {
  [[-1040, 200, 38, 5], [-560, 170, 26, 12], [-20, 150, 20, 31], [520, 180, 30, 9], [1010, 215, 40, 17], [-1500, 210, 40, 22], [1480, 200, 36, 27]].forEach(([x, l, w, s]) => tree(c, x, -46, l, w, s, '#22262e', 'rgba(130,144,164,.2)'));
  // chain-link fence
  c.strokeStyle = 'rgba(150,160,174,.3)'; c.lineWidth = 1.1; for (let x = -1700; x < 1700; x += 15) { c.beginPath(); c.moveTo(x, -46); c.lineTo(x + 75, -196); c.moveTo(x + 75, -46); c.lineTo(x, -196); c.stroke(); } for (let x = -1680; x < 1700; x += 170) pipe(c, [[x, -40], [x, -204]], 6, STEEL); pipe(c, [[-1700, -198], [1700, -198]], 4, STEEL);
});
const groundL = () => layer('pg-ground', -1900, -60, 3800, 1000, 1, (c) => {
  const g = c.createLinearGradient(0, -60, 0, 940); g.addColorStop(0, '#474a4a'); g.addColorStop(1, '#6d6c6a'); c.fillStyle = g; c.fillRect(-1900, -60, 3800, 1000); const r = rng(4);
  for (let i = 0; i < 90; i++) { const y = -40 + r(900), s = 40 + y * 0.2 + r(60); c.fillStyle = `rgba(${r() > 0.5 ? '30,32,34' : '128,126,122'},.16)`; c.beginPath(); c.ellipse(-1900 + r(3800), y, s * 2, s * 0.36, 0, 0, TAU); c.fill(); }
  for (const x of [A, B]) { const q = c.createRadialGradient(x, 8, 4, x, 8, 74); q.addColorStop(0, 'rgba(12,12,16,.75)'); q.addColorStop(1, 'rgba(12,12,16,0)'); c.save(); c.translate(0, 6); c.scale(1, 0.24); c.translate(0, 20); c.fillStyle = q; c.fillRect(x - 90, -90, 180, 190); c.restore(); }
  for (let i = 0; i < 1500; i++) { const y = -52 + Math.pow(r(), 1.5) * 940, k = 0.5 + (y + 60) / 420, x = -1900 + r(3800); if (Math.abs(x) < 250 && y < 60 && r() < 0.8) continue; c.strokeStyle = r() > 0.5 ? '#2b2f2e' : '#575c55'; c.lineWidth = 1 + k * 0.7; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + j * 3 * k, y); c.quadraticCurveTo(x + (j - 1) * 5 * k, y - 9 * k, x + (j - 1) * 9 * k + r(-3, 3), y - r(12, 22) * k); c.stroke(); } }
  for (let i = 0; i < 260; i++) { const y = -30 + r(900), s = 2 + (y / 900) * 8; c.save(); c.translate(-1900 + r(3800), y); c.rotate(r(6)); c.fillStyle = r() < 0.2 ? '#5b2a28' : '#3a332d'; c.beginPath(); c.ellipse(0, 0, s * 1.8, s * 0.7, 0, 0, TAU); c.fill(); c.restore(); }
  for (let i = 0; i < 16; i++) crack(c, -1800 + r(3600), 40 + r(500), r(60, 200), r(-0.3, 0.3), i + 50, 2); grime(c, -1900, -60, 3800, 1000, 0.75, 2); vgrad(c, -1900, -60, 3800, 1000, [[0, 'rgba(6,8,14,.4)'], [0.2, 'rgba(0,0,0,0)'], [1, 'rgba(2,3,8,.5)']]);
});
/** slide, seesaw, climbing dome, gates: everything that never moves */
export const SPOT = {slide: -640, saw: -960, round: 600, dome: 930};
const kitL = () => layer('pg-kit', -1500, -720, 3000, 780, 1.1, (c) => {
  const s = SPOT.slide; for (const q of [-1, 1]) pipe(c, [[s - 62 + q * 14, 4 + q * 6], [s - 40 + q * 14, -250], [s - 40 + q * 14, -300]], 7, RUST); for (let i = 0; i < 8; i++) pipe(c, [[s - 74 + i * 3, -26 - i * 28], [s - 44 + i * 3, -26 - i * 28]], 4, STEEL); pipe(c, [[s + 26, 0], [s + 26, -240]], 7, RUST); box(c, s - 56, -246, 92, 12, '#7d6a4e', 3, 4);
  c.beginPath(); c.moveTo(s + 30, -246); c.bezierCurveTo(s + 80, -240, s + 150, -40, s + 240, -20); c.lineTo(s + 240, -8); c.bezierCurveTo(s + 140, -26, s + 70, -220, s + 24, -232); c.closePath(); c.fillStyle = '#8b939c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); pipe(c, [[s + 30, -262], [s + 92, -196], [s + 150, -92], [s + 236, -36]], 5, RUST); for (const [x, y] of [[96, -170], [180, -52]]) pipe(c, [[s + x, y], [s + x - 4, 4]], 6, RUST);
  const d = SPOT.dome; for (let j = 0; j < 4; j++) { const y = -j * 62, w = 150 * Math.sqrt(1 - (j / 4.1) ** 2); pipe(c, [[d - w, y], [d + w, y]], 5, STEEL); } for (let i = -3; i <= 3; i++) { const pts = []; for (let j = 0; j <= 8; j++) { const a = (j / 8) * Math.PI / 2; pts.push([d + (i / 3) * 150 * Math.cos(a), -235 * Math.sin(a)]); } pipe(c, pts, 5, i % 2 ? RUST : STEEL); }
  const w = SPOT.saw; pipe(c, [[w - 24, 0], [w, -52], [w + 24, 0]], 9, RUST); c.save(); c.translate(w, -54); c.rotate(-0.24); box(c, -150, -7, 300, 13, '#7a5f45', 3, 2); for (const q of [-1, 1]) pipe(c, [[q * 118, -8], [q * 118, -40]], 5, STEEL); c.restore();
  for (const q of [-1, 1]) { const x = q * GATE; for (const z of [-46, 46]) { box(c, x + z - 11, -330, 22, 336, '#666a72', 3.4, 5 + z); box(c, x + z - 16, -344, 32, 14, '#7b8089', 3, 6 + z); } c.strokeStyle = INK; for (const [r, l] of [[46, 13], [28, 8]]) { c.lineWidth = l; c.beginPath(); c.arc(x, -344, r, Math.PI, TAU); c.stroke(); } c.strokeStyle = STEEL; c.lineWidth = 7; c.beginPath(); c.arc(x, -344, 46, Math.PI, TAU); c.stroke(); for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 5; pipe(c, [[x + Math.cos(a) * 28, -344 + Math.sin(a) * 28], [x + Math.cos(a) * 64, -344 + Math.sin(a) * 64]], 4, STEEL); } }
  grime(c, -1500, -720, 3000, 780, 0.8, 1); lampPost(c, LAMP.x, 0);
});
/** swing seat for angle a, seen from the front: towards us it drops, grows and slides a little to one side */
export const seatAt = (px: number, a: number, D = 1150) => { const z = LEN * Math.sin(a), yy = BAR + LEN * Math.cos(a), s = 1 / (1 - z / D); return {x: px + z * 0.2, y: -230 + (yy + 230) * s, s, z}; };
export const chainLine = (c: Ctx, a: P, b: P, w: number, slack = 0) => { const n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / (w * 2.1))), at = (k: number) => ({x: lerp(a.x, b.x, k) + Math.sin(k * Math.PI) * slack, y: lerp(a.y, b.y, k)}); for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), q = at(Math.min(1, (i + 1) / n)), an = Math.atan2(q.y - p.y, q.x - p.x); c.beginPath(); c.ellipse(p.x, p.y, w * 1.35, i % 2 ? w * 0.32 : w * 0.72, an, 0, TAU); c.strokeStyle = INK; c.lineWidth = w * 0.95; c.stroke(); c.strokeStyle = i % 2 ? '#7c838d' : '#a9b0b9'; c.lineWidth = w * 0.42; c.stroke(); } };
export type Sw = {a: number; rider?: (c: Ctx, lag: number) => void; hide?: boolean};
export const swing = (c: Ctx, px: number, o: Sw, D?: number) => {
  const q = seatAt(px, o.a, D), flat = 0.78 + 0.22 * Math.abs(Math.cos(o.a)); c.save(); c.globalAlpha *= clamp(0.55 - q.z / 900, 0.1, 0.6); c.fillStyle = '#000004'; c.beginPath(); c.ellipse(q.x, 8 + q.z * 0.12, 46 * q.s, 8 * q.s, 0, 0, TAU); c.fill(); c.restore();
  for (const s of [-1, 1]) { const hang = noise(o.a * 3 + s, 4) * 5; chainLine(c, {x: px + s * 34, y: BAR + 4}, {x: q.x + s * 36 * q.s, y: q.y}, 3.1 * (0.8 + q.s * 0.25), hang); }
  c.save(); c.translate(q.x, q.y); c.scale(q.s, q.s * flat); c.beginPath(); c.roundRect(-44, -3 - Math.sin(o.a) * 7, 88, 12 + Math.abs(Math.sin(o.a)) * 12, 4); c.fillStyle = '#4c3a2f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); ink(c, -36, 2, 36, 3, 1.4, 3, 'rgba(210,196,180,.35)'); o.rider?.(c, -Math.sin(o.a)); c.restore(); return q;
};
export const frame = (c: Ctx, near: boolean) => { for (const s of [-1, 1]) if (near) pipe(c, [[s * 216, BAR], [s * 250, 30]], 12, RUST); else pipe(c, [[s * 216, BAR], [s * 236, -22]], 11, '#4d3f3b'); if (!near) { pipe(c, [[-232, BAR], [232, BAR]], 14, RUST); for (const x of [A, B]) for (const s of [-1, 1]) { c.fillStyle = '#8a8f98'; c.beginPath(); c.arc(x + s * 34, BAR + 3, 7, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); } } };
export const round = (c: Ctx, t: number, spin: number) => { const x = SPOT.round; c.fillStyle = 'rgba(0,0,4,.5)'; c.beginPath(); c.ellipse(x, 6, 150, 26, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, -20, 138, 25, 0, 0, TAU); c.fillStyle = '#6b4a42'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 6; i++) { const a = spin + (i / 6) * TAU; pipe(c, [[x, -22], [x + Math.cos(a) * 128, -20 + Math.sin(a) * 22]], 3, '#4a3835'); } for (const f of [false, true]) for (let i = 0; i < 6; i++) { const a = spin + (i / 6) * TAU; if (Math.sin(a) > 0 !== f) continue; const ex = x + Math.cos(a) * 124, ey = -20 + Math.sin(a) * 21; pipe(c, [[ex, ey], [ex, ey - 78], [x, -96]], 6, f ? RUST : '#4d3f3b'); } void t; };
/** out-of-focus branches across the lens */
const foreL = () => layer('pg-fore', -900, -1300, 1800, 1500, 0.35, (c) => { c.save(); c.translate(-700, -1250); c.rotate(2.2); tree(c, 0, 0, 330, 46, 21, '#020306', 'rgba(0,0,0,0)'); c.restore(); c.save(); c.translate(760, -1200); c.rotate(-2.4); tree(c, 0, 0, 300, 40, 33, '#020306', 'rgba(0,0,0,0)'); c.restore(); }, 4);

type R = {lamp: number; a?: number; b?: number; ra?: Sw['rider']; rb?: Sw['rider']; spin?: number; back?: (c: Ctx) => void; mid?: (c: Ctx) => void; act?: (c: Ctx) => void; front?: (c: Ctx) => void; light?: (l: Lights) => void; amb?: number[]; day?: number; shadow?: (c: Ctx) => void; fogK?: number; fore?: number; post?: (c: Ctx) => void; far?: (c: Ctx) => void; D?: number; broken?: boolean};
export const park = (g: G, cam: Cam, o: R) => {
  const {ctx} = g, L = o.lamp, day = o.day ?? 0, fk = o.fogK ?? 1;
  withCam(g, cam, 0.06, (c) => { put(c, skyL()); if (day) { c.fillStyle = `rgba(196,206,214,${0.62 * day})`; c.fillRect(-2600, -1900, 5200, 2000); } else { const m = c.createRadialGradient(-250, -820, 14, -250, -820, 260); m.addColorStop(0, 'rgba(226,234,242,.9)'); m.addColorStop(0.14, 'rgba(206,218,230,.8)'); m.addColorStop(0.18, 'rgba(160,178,200,.3)'); m.addColorStop(1, 'rgba(150,168,190,0)'); c.fillStyle = m; c.fillRect(-520, -1090, 540, 540); } });
  withCam(g, cam, 0.45, (c) => put(c, farL())); fog(g, cam, -150, 620, 0.5, (0.5 + day * 0.4) * fk, 12, 2);
  withCam(g, cam, 0.86, (c) => { put(c, nearL()); o.far?.(c); }); fog(g, cam, -110, 420, 0.8, (0.42 + day * 0.4) * fk, 18, 4);
  withCam(g, cam, 1, (c) => { put(c, groundL()); });
  if (o.shadow) soft(g, 0.7, 5, (s) => withCam(g, cam, 1, () => o.shadow!(s), s));
  withCam(g, cam, 1, (c) => {
    // the frame's long shadow, thrown by the lamp
    c.save(); c.globalAlpha = 0.4 * L; c.strokeStyle = '#000006'; c.lineWidth = 14; for (const x of [-250, 250]) { c.beginPath(); c.moveTo(x, 28); c.lineTo(x - 330 + x * 0.3, 330); c.stroke(); } c.restore();
    o.back?.(c); put(c, kitL()); if (o.broken) { c.fillStyle = '#08090d'; c.beginPath(); c.moveTo(LAMP.x - 24, -630); c.lineTo(LAMP.x + 24, -630); c.lineTo(LAMP.x + 15, -566); c.lineTo(LAMP.x - 15, -566); c.closePath(); c.fill(); }
    round(c, g.t, o.spin ?? 0); frame(c, false); o.mid?.(c); const first = (o.a ?? 0) < (o.b ?? 0); const one = () => swing(c, A, {a: o.a ?? 0, rider: o.ra}, o.D), two = () => swing(c, B, {a: o.b ?? 0, rider: o.rb}, o.D); first ? (one(), two()) : (two(), one()); frame(c, true); o.act?.(c);
  });
  fog(g, cam, 70, 330, 1.12, (0.2 + day * 0.2) * fk, 30, 3); withCam(g, cam, 1, (c) => o.front?.(c));
  const l = new Lights(g, cam, o.amb ?? (day ? [150, 158, 164].map((v) => v * day) : [36, 43, 58]));
  l.point(LAMP.x, -600, 640, WARM, 1.0 * L).point(LAMP.x - 90, 30, 820, WARM, 1.75 * L, 0.62).point(-60, -230, 560, WARM, 0.45 * L).beam([[LAMP.x - 20, -590], [LAMP.x + 20, -590], [LAMP.x + 330, 160], [LAMP.x - 560, 160]], WARM, 0.85 * L).halo(LAMP.x, -600, 210, WARM, 0.75 * L).halo(LAMP.x, -600, 56, [255, 248, 224], 0.9 * L);
  if (!day) l.point(-520, -300, 900, COLD, 0.3).point(0, 60, 700, COLD, 0.2, 0.5); o.light?.(l); l.multiply().add(); if (o.post) withCam(g, cam, 1, o.post);
  if (o.fore !== 0) withCam(g, {...cam, x: cam.x * 0.4}, 1, (c) => { c.save(); c.globalAlpha = 0.95; c.translate(cam.x * 0.4, cam.y); c.scale(1.25 / cam.z, 1.25 / cam.z); c.translate(0, 330); put(c, foreL()); c.restore(); }); motes(g, cam, day ? 20 : 60, 0.28);
};

// ---------- behind the playground: the memorial ----------
export const STONE = {x: 90, y: -112};
const graveL = () => layer('grave', -900, -900, 1800, 1500, 1.1, (c) => {
  for (const [x, l, w, s] of [[-420, 220, 54, 8], [-190, 170, 30, 14], [330, 235, 60, 19], [560, 180, 34, 25], [70, 140, 18, 37]]) tree(c, x, -20, l, w, s, '#232830', 'rgba(130,144,164,.22)');
  const r = rng(12); const g = c.createLinearGradient(0, -40, 0, 560); g.addColorStop(0, '#3e4344'); g.addColorStop(1, '#666764'); c.fillStyle = g; c.beginPath(); c.moveTo(-900, 600); c.lineTo(-900, -30); for (let i = 0; i <= 40; i++) c.lineTo(-900 + i * 45, -30 - hash(i, 4) * 16); c.lineTo(900, 600); c.fill();
  for (let i = 0; i < 900; i++) { const y = -30 + Math.pow(r(), 1.3) * 560, k = 0.7 + y / 300, x = -900 + r(1800); c.strokeStyle = r() > 0.5 ? '#292e2d' : '#5a605a'; c.lineWidth = 1 + k * 0.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r(-4, 4), y - 10 * k, x + r(-10, 10) * k, y - r(14, 26) * k); c.stroke(); }
  const {x} = STONE; c.fillStyle = 'rgba(0,0,4,.55)'; c.beginPath(); c.ellipse(x, 6, 120, 18, 0, 0, TAU); c.fill(); box(c, x - 84, -18, 168, 24, '#6e727a', 3.6, 3); c.beginPath(); c.moveTo(x - 66, -18); c.lineTo(x - 64, -150); c.quadraticCurveTo(x - 58, -214, x, -218); c.quadraticCurveTo(x + 58, -214, x + 64, -150); c.lineTo(x + 66, -18); c.closePath(); c.fillStyle = '#868b93'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.save(); c.clip(); for (let i = 0; i < 8; i++) crack(c, x - 60 + r(120), -210 + r(150), r(40, 120), r(0.6, 2.4), i + 3, 2); for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(58,74,58,.35)'; c.beginPath(); c.arc(x - 70 + r(140), -18 - Math.pow(r(), 2) * 120, r(3, 12), 0, TAU); c.fill(); } c.restore();
  c.beginPath(); c.ellipse(x, STONE.y, 38, 48, 0, 0, TAU); c.fillStyle = '#b7a988'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#9a8a62'; c.stroke(); grime(c, -900, -900, 1800, 1500, 0.8, 3);
});
export const flower = (c: Ctx, x: number, y: number, s: number, a: number, id: number) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.strokeStyle = '#3a3b2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -24, 0, -48); c.stroke(); for (let i = 0; i < 7; i++) { c.save(); c.translate(0, -50); c.rotate(i * 0.9 + id); c.fillStyle = i % 2 ? '#4a2f2a' : '#6b463b'; c.beginPath(); c.ellipse(0, -8, 4.6, 10 + hash(i, id) * 4, 0.3, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.restore(); } c.fillStyle = '#211a18'; c.beginPath(); c.arc(0, -50, 5, 0, TAU); c.fill(); c.restore(); };
export const grave = (g: G, cam: Cam, o: {act?: (c: Ctx) => void; back?: (c: Ctx) => void; light?: (l: Lights) => void; photo?: (c: Ctx) => void; k?: number}) => {
  withCam(g, cam, 0.06, (c) => put(c, skyL())); withCam(g, cam, 0.45, (c) => put(c, farL())); fog(g, cam, -120, 620, 0.6, 0.6, 12, 2); withCam(g, cam, 1, (c) => { put(c, graveL()); o.photo?.(c); for (let i = 0; i < 9; i++) flower(c, STONE.x - 78 + i * 19, 6 + hash(i, 2) * 10, 0.8, (i < 4 ? -1 : 1) * (0.5 + hash(i, 3) * 0.9), i); o.back?.(c); o.act?.(c); }); fog(g, cam, 50, 260, 1.1, 0.42, 24, 3);
  const l = new Lights(g, cam, [24, 30, 44]); l.point(-60, -260, 520, [140, 166, 204], 0.75 * (o.k ?? 1)).point(STONE.x - 20, -70, 330, [150, 172, 206], 0.6).halo(-160, -420, 420, [60, 78, 106], 0.25); o.light?.(l); l.multiply().add(); motes(g, cam, 60, 0.3);
};
export {limb, makeCanvas, once, rgb};
