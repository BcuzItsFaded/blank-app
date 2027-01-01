/** THE LAST MEAL cast. Michael is the beanie man in his original design; the others are faces from the same original code */
import {TAU, clamp, hash, lerp, mix, noise, rgb} from '../lib/math';
import type {Ctx, G} from '../lib/stage';
import {hand, limb} from '../lib/ik';
import {blinkAt, drawHuman, idle, pose, run, walk} from '../floor/original/lib/human';
import {as} from '../floor/original/swing/cast';
import {Who, visage} from '../floor/original/bed/face';
import {face0} from '../floor/original/lib/head';
import {box, ln, seed} from '../floor/scenes';

export const LINE = '#08080b';
export type Look = {turn?: number; lx?: number; ly?: number; fear?: number; mouth?: number; blink?: number; black?: number};
export type Kind = {who: Who; skin: number[]; shirt: number[]};
export const MIKE: Kind = {who: 'man', skin: [190, 164, 144], shirt: [138, 98, 40]};
export const WAITRESS: Kind = {who: 'ten', skin: [178, 186, 180], shirt: [86, 132, 128]};
export const DINERS: Kind[] = [{who: 'dan', skin: [168, 176, 180], shirt: [84, 70, 66]}, {who: 'lass', skin: [186, 188, 190], shirt: [110, 60, 70]}, {who: 'gone', skin: [150, 160, 170], shirt: [58, 72, 96]}, {who: 'ten', skin: [176, 178, 176], shirt: [92, 88, 60]}];
export const TRAVELLER: Kind = {who: 'lass', skin: [196, 168, 150], shirt: [52, 112, 116]};

/** age: grey hair over the young face, and lines in the skin */
const elder = (c: Ctx, x: number, y: number, r: number, rot: number) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.ellipse(0, -r * 1.27, r * 0.38, r * 0.33, 0, 0, TAU); c.fillStyle = '#9a9aa2'; c.fill(); c.strokeStyle = LINE; c.lineWidth = r * 0.05; c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 1.12); c.bezierCurveTo(s * r * 0.75, -r * 1.16, s * r * 1.08, -r * 0.62, s * r * 0.95, -r * 0.05); c.bezierCurveTo(s * r * 0.72, -r * 0.58, s * r * 0.4, -r * 0.72, 0, -r * 0.76); c.closePath(); c.fillStyle = '#a6a6ae'; c.fill(); c.stroke(); for (let i = 1; i < 5; i++) ln(c, [[s * r * i * 0.1, -r * (1.08 - i * 0.02)], [s * r * (0.35 + i * 0.13), -r * (0.86 - i * 0.07)]], r * 0.025, 'rgba(40,40,52,.6)');
    ln(c, [[s * r * 0.2, r * 0.25], [s * r * 0.42, r * 0.52], [s * r * 0.5, r * 0.82]], r * 0.032, 'rgba(20,18,24,.65)'); ln(c, [[s * r * 0.18, r * 0.2], [s * r * 0.36, r * 0.27], [s * r * 0.54, r * 0.2]], r * 0.022, 'rgba(20,18,24,.55)'); for (const d of [0, 0.09]) ln(c, [[s * r * 0.62, r * (0.04 + d)], [s * r * 0.76, r * (0.02 + d * 1.6)]], r * 0.022, 'rgba(20,18,24,.6)'); }
  for (const [i, d] of [0.58, 0.46].entries()) ln(c, [[-r * (0.36 - i * 0.08), -r * d], [0, -r * (d + 0.04)], [r * (0.36 - i * 0.08), -r * d]], r * 0.025, 'rgba(20,18,24,.5)'); c.restore(); };
export const head = (c: Ctx, k: Kind, x: number, y: number, r: number, look: Look, sd: number, rot = 0) => { visage(c, x, y, r, rot, {...face0, ...look}, sd, k.who, k.skin); if (k === WAITRESS) elder(c, x, y, r, rot); };
/** the waitress's smile: far too wide, and it never changes */
export const smile = (c: Ctx, x: number, y: number, r: number, k = 1) => { if (k <= 0) return; const w = r * lerp(0.35, 0.86, k); c.beginPath(); c.moveTo(x - w, y + r * 0.36); c.quadraticCurveTo(x, y + r * 0.62, x + w, y + r * 0.36); c.quadraticCurveTo(x, y + r * lerp(0.9, 1.55, k), x - w, y + r * 0.36); c.fillStyle = '#0a0408'; c.fill(); c.strokeStyle = LINE; c.lineWidth = r * 0.045; c.stroke(); c.save(); c.clip(); for (let i = -9; i <= 9; i++) { const X = x + i * w * 0.105, Y = y + r * (0.49 - (i * i) * 0.0016); box(c, X - w * 0.045, Y - r * 0.11, w * 0.09, r * 0.15, '#d8d2b4', r * 0.012); box(c, X - w * 0.045, Y + r * (0.36 - i * i * 0.0028), w * 0.09, r * 0.15, '#c6c0a0', r * 0.012); } c.restore(); };
/** a customer gone bare: the skull with black sockets */
export const skull = (c: Ctx, x: number, y: number, r: number, rot: number, open = 0) => { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.5); g.addColorStop(0, '#d6d0bc'); g.addColorStop(1, '#4d4a42');
  c.beginPath(); c.moveTo(-r * 0.62, r * 0.55); c.bezierCurveTo(-r * 1.3, -r * 0.2, -r * 0.85, -r * 1.25, 0, -r * 1.22); c.bezierCurveTo(r * 0.85, -r * 1.25, r * 1.3, -r * 0.2, r * 0.62, r * 0.55); c.lineTo(r * 0.44, r * (1.02 + open * 0.4)); c.quadraticCurveTo(0, r * (1.22 + open * 0.5), -r * 0.44, r * (1.02 + open * 0.4)); c.closePath(); c.fillStyle = g; c.strokeStyle = LINE; c.lineWidth = Math.max(2.5, r * 0.08); c.stroke(); c.fill();
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.38, -r * 0.08, r * 0.27, r * 0.31, s * 0.3, 0, TAU); c.fillStyle = '#010102'; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(0, r * 0.2); c.lineTo(-r * 0.11, r * 0.45); c.lineTo(r * 0.11, r * 0.45); c.closePath(); c.fillStyle = '#0a0808'; c.fill();
  box(c, -r * 0.4, r * 0.62, r * 0.8, r * (0.22 + open * 0.35), '#0a0808', r * 0.03, r * 0.05); for (let i = -3; i <= 3; i++) ln(c, [[i * r * 0.11, r * 0.63], [i * r * 0.11, r * (0.72 + open * 0.05)]], r * 0.05, '#d6d0bc'); ln(c, [[r * 0.2, -r * 1.15], [r * 0.34, -r * 0.8], [r * 0.24, -r * 0.62], [r * 0.4, -r * 0.4]], r * 0.025, 'rgba(20,18,16,.6)'); c.restore(); };

/** head and shoulders plus arms on the table: s = size (1 gives a head radius of 44). hands are offsets from the chest */
export const sitter = (c: Ctx, k: Kind, x: number, table: number, s: number, o: {look?: Look; sd?: number; cut?: number; skel?: boolean; pale?: number; empty?: boolean; rot?: number; hx?: number; hy?: number; noArms?: boolean; breathe?: number; apron?: boolean; grin?: number} = {}) => {
  const b = o.breathe ?? 0, sd = o.sd ?? 1, dark = (v: number[], q: number) => rgb(mix(v, [8, 8, 14], q)); c.save(); c.translate(x, table); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-18, -152 + b); c.quadraticCurveTo(-78, -140, -80, -96); c.lineTo(-62, 40); c.lineTo(62, 40); c.lineTo(80, -96); c.quadraticCurveTo(78, -140, 18, -152 + b); c.closePath(); const g = c.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, dark(k.shirt, 0.55)); g.addColorStop(0.6, rgb(k.shirt)); g.addColorStop(1, dark(k.shirt, 0.2)); c.fillStyle = g; c.strokeStyle = LINE; c.lineWidth = 7; c.stroke(); c.fill();
  box(c, -11, -170 + b, 22, 30, dark(k.skin, 0.25), 5, 8); for (const q of [-1, 1]) ln(c, [[q * 14, -152 + b], [q * 30, -130], [q * 6, -108]], 7, LINE); ln(c, [[0, -108], [0, 30]], 3, 'rgba(6,4,8,.7)'); for (let i = 0; i < 4; i++) ln(c, [[-66 + i * 3, -70 + i * 22], [-46 + i * 3, -62 + i * 22]], 2.4, 'rgba(6,4,8,.5)');
  if (o.apron) { box(c, -46, -92, 92, 140, '#c9c4b4', 5, 8); for (const q of [-1, 1]) ln(c, [[q * 40, -90], [q * 22, -150]], 8, '#c9c4b4'); box(c, -26, -40, 52, 40, '#b8b2a0', 3, 6); }
  const hx = o.hx ?? 0, hy = -208 + b + (o.hy ?? 0); if (o.hx || o.hy) limb(c, [{x: 0, y: -150 + b}, {x: hx * 0.25 - 8, y: (hy - 150) / 2 - 20}, {x: hx, y: hy + 24}], 30, 24, {fill: dark(k.skin, 0.2), line: LINE, lw: 5, seed: sd}, 0.6);
  if (o.skel) skull(c, hx, hy, 44, o.rot ?? 0, o.look?.mouth ?? 0); else { head(c, k, hx, hy, 44, o.look ?? {}, sd, o.rot ?? 0); if (o.grin) { c.save(); c.translate(hx, hy); c.rotate(o.rot ?? 0); smile(c, 0, 0, 44, o.grin); c.restore(); } }
  if (!o.noArms) for (const q of [-1, 1]) { const lift = q > 0 ? (o.cut ?? 0) : (o.cut ?? 0) * 0.6, sh = {x: q * 66, y: -112}, el = {x: q * 98, y: -34}, w = {x: q * (48 - lift * 14), y: -14 - lift * 46}; limb(c, [sh, el, w], 30, 20, {fill: rgb(k.shirt), line: LINE, lw: 5, hi: 'rgba(240,220,200,.25)', seed: sd + q}, 0.25);
      if (!o.empty) { ln(c, [[w.x - q * 8, w.y - 30], [w.x - q * 20, w.y + 22]], 7, LINE); ln(c, [[w.x - q * 8, w.y - 30], [w.x - q * 20, w.y + 22]], 4, '#aeb4bd'); }
      hand(c, w, q > 0 ? Math.PI - 0.35 : 0.35, 24, 0.2, q * 0.35, {fill: o.skel ? '#cfc9b4' : rgb(k.skin), line: LINE, lw: 3, seed: sd}, 9, 4); }
  c.restore();
};
/** Michael on his feet */
export const mike = (c: Ctx, g: G, x: number, y: number, s: number, F: number, look: Look = {}, o: {d?: number; running?: boolean; limbs?: any; k?: Kind} = {}) => {
  const fear = look.fear ?? 0.2, i = o.d === undefined ? idle(g.t, fear) : o.running ? run(o.d, g.t, {panic: 1}) : walk(o.d, g.t), k = o.k ?? MIKE;
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,6,.5)'; c.beginPath(); c.ellipse(4, 2, 46, 8, 0, 0, TAU); c.fill();
  drawHuman(c, pose(0, 0, F, i.hip + 6, {...i.l, ...o.limbs, look: {turn: 0.6 * F, blink: blinkAt(g.t, 4, 2) * (fear > 0.8 ? 0 : 1), ...look}}), k === MIKE ? as('man', {seed: seed(g.f), t: g.t}) : {seed: seed(g.f), t: g.t, scarf: false, skin: k.skin, shirt: k.shirt, pants: [44, 46, 58], headFn: (cc, hx, hy, r, rot, lk, sd) => head(cc, k, hx, hy, r * 0.95, lk, sd, rot)});
  c.restore();
};
/** head and shoulders filling the frame */
export const closeUp = (g: G, k: Kind, y: number, R: number, look: Look, o: {grin?: number; sd?: number; apron?: boolean; rot?: number} = {}) => { const c = g.ctx; sitter(c, k, 540 + noise(g.t * 9, 4) * 4 * (look.fear ?? 0), y + 208 * (R / 44), R / 44, {look: {turn: 0.06, blink: blinkAt(g.t, 5, 1.4), ...look}, sd: o.sd ?? seed(g.f), noArms: true, grin: o.grin, apron: o.apron, rot: o.rot}); };
export const clampK = clamp; export const h01 = hash;
