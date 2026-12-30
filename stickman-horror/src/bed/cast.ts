import {P, TAU, clamp, hash, lerp, mix, noise, rgb, smooth} from '../lib/math';
import {Ink, chain, hand, limb} from '../lib/ik';
import {Face, face0} from '../lib/head';
import {visage} from './face';
export {womanHead} from './face';
export type {WF} from './face';
import type {WF} from './face';
import type {DrawOpt} from '../lib/human';
import type {Ctx} from '../lib/stage';

// ---------- fixed character designs ----------
export const DAN = {skin: [196, 174, 158], shirt: [128, 22, 30], pants: [50, 54, 68]}, GONE = {skin: [160, 174, 188], shirt: [80, 20, 28], pants: [40, 44, 56]}, TEN = {skin: [190, 168, 152], shirt: [66, 88, 106], pants: [58, 60, 72]};
export const PALE = [172, 184, 194];
type Cast = 'dan' | 'gone' | 'ten';
const kit = (who: Cast) => (who === 'dan' ? DAN : who === 'gone' ? GONE : TEN);
export const head = (c: Ctx, who: Cast, x: number, y: number, r: number, rot: number, f: Partial<Face>, seed: number) => visage(c, x, y, r, rot, {...face0, ...f, black: who === 'gone' ? 1 : f.black}, seed, who, kit(who).skin);
export const as = (who: Cast, o: DrawOpt): DrawOpt => ({scarf: false, ...kit(who), headFn: (c, x, y, r, rot, look, seed) => head(c, who, x, y, r * 0.95, rot, look, seed), ...o});
const pInk = (seed: number, col = PALE, lw = 2.6): Ink => ({fill: rgb(col), line: '#07080b', lw, hi: 'rgba(240,246,252,.5)', seed});
/** a long dead arm */
export const paleArm = (c: Ctx, a: P, b: P, lens: number[], poles: number[], s: number, seed: number, f: {ang: number; len: number; spread?: number; curl?: number | number[]; fade?: boolean}, col = PALE) => { const p = chain(a, b, lens, poles); if (f.fade) { const g = c.createRadialGradient(p[0].x, p[0].y, 0, p[0].x, p[0].y, lens[0] * 1.25); g.addColorStop(0.22, '#040408'); g.addColorStop(1, rgb(col)); limb(c, p, 13 * s, 8.5 * s, {...pInk(seed, col), fill: g as any, hi: undefined}, 0.2, 0.4); } else limb(c, p, 13 * s, 8.5 * s, pInk(seed, col), 0.2, 0.4); hand(c, p[p.length - 1], f.ang, f.len, f.spread ?? 0.26, f.curl ?? 0.1, pInk(seed + 3, col, 2), 6 * s); return p; };
/** a bare foot in profile: shin, heel, arch, five toes with dead nails */
export const paleFoot = (c: Ctx, x: number, y: number, top: number, dir: number, s: number, seed: number) => {
  const col = [186, 196, 204]; limb(c, [{x: x - dir * 24 * s, y: top}, {x: x - dir * 11 * s, y: lerp(top, y, 0.45)}, {x, y: y - 30 * s}], 38 * s, 25 * s, pInk(seed, col, 3.4), 0.3, 0.3); c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineJoin = 'round'; c.strokeStyle = '#07080b'; c.fillStyle = rgb(col); c.lineWidth = 3;
  for (let i = 4; i >= 0; i--) { const tx = 64 - i * 6.5, ty = -7 - i * 3.6, r = i ? 6.2 - i * 0.5 : 8.5; c.beginPath(); c.ellipse(tx + 5, ty, r * 1.45, r, 0.1, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4c4a52'; c.beginPath(); c.ellipse(tx + 5 + r * 0.95, ty - r * 0.3, r * 0.42, r * 0.34, 0.4, 0, TAU); c.fill(); c.fillStyle = rgb(col); }
  c.beginPath(); c.moveTo(-12, -44); c.bezierCurveTo(-17, -28, -25, -14, -18, -3); c.bezierCurveTo(-10, 3, 4, 0, 18, -3); c.bezierCurveTo(34, -5, 46, 2, 60, 0); c.bezierCurveTo(70, -3, 68, -14, 58, -18); c.bezierCurveTo(42, -26, 22, -32, 12, -46); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(40,46,62,.55)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(8 + i * 2, -36 + i * 4); c.quadraticCurveTo(28, -24 + i * 4, 52 - i * 2, -15 + i * 3); c.stroke(); } c.beginPath(); c.arc(-3, -27, 6, -0.5, 2.4); c.stroke(); c.restore();
};

export const w0: WF = {black: 0, smile: 0, jaw: 0, lx: 0, ly: 0, blink: 0};
/** gown and shoulders; at = head centre */
export const womanBody = (c: Ctx, x: number, y: number, R: number, len: number, t: number, seed: number) => {
  limb(c, [{x, y: y + R * 0.8}, {x, y: y + R * 1.9}], R * 0.46, R * 0.5, pInk(seed)); c.beginPath(); c.moveTo(x - R * 0.42, y + R * 1.62); c.quadraticCurveTo(x - R * 1.35, y + R * 1.8, x - R * 1.35, y + R * 2.6); c.lineTo(x - R * 1.5, y + R * len); const n = 12; for (let i = 0; i <= n; i++) c.lineTo(x + lerp(-1.5, 1.5, i / n) * R, y + R * (len + (i % 2 ? 0.5 : 0) + hash(i, 3) * 0.3) + noise(t + i, 4) * 3); c.lineTo(x + R * 1.35, y + R * 2.6); c.quadraticCurveTo(x + R * 1.35, y + R * 1.8, x + R * 0.42, y + R * 1.62); c.quadraticCurveTo(x, y + R * 2.1, x - R * 0.42, y + R * 1.62); c.closePath(); const g = c.createLinearGradient(0, y + R, 0, y + R * len); g.addColorStop(0, '#8b949d'); g.addColorStop(0.6, '#4a515e'); g.addColorStop(1, '#14161e'); c.fillStyle = g; c.fill(); c.strokeStyle = '#07080b'; c.lineWidth = Math.max(2.4, R * 0.06); c.stroke();
  c.strokeStyle = 'rgba(20,24,34,.5)'; c.lineWidth = Math.max(1, R * 0.025); for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1; c.beginPath(); c.moveTo(x + k * R * 0.9, y + R * 2.2); c.quadraticCurveTo(x + k * R * 1.1, y + R * 3, x + k * R * 1.25, y + R * len); c.stroke(); }
};
export const phone = (c: Ctx, x: number, y: number, a: number, s: number, on: number, face = false) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-11 * s, -20 * s, 22 * s, 40 * s, 4 * s); c.fillStyle = '#15171c'; c.fill(); c.strokeStyle = '#050507'; c.lineWidth = 2.4 * s; c.stroke(); if (face) { c.fillStyle = on > 0.05 ? rgb(mix([30, 34, 42], [214, 230, 244], on)) : '#0a0c11'; c.fillRect(-9 * s, -17 * s, 18 * s, 34 * s); } else { c.fillStyle = '#2b2e36'; c.beginPath(); c.arc(-5 * s, -13 * s, 3 * s, 0, TAU); c.fill(); } c.restore(); };
