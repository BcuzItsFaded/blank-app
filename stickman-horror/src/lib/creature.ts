import {P, clamp, hash, lerp, mix, noise, rgb} from './math';
import {Face, HIDE, drawHead, face0} from './head';
import {Ink, chain, hand, limb} from './ik';
import {drawScarf} from './human';
import type {Ctx} from './stage';

/** the creature moves "on threes": it holds, then is suddenly somewhere else. Humans move on ones. */
export const jerk = (t: number, hz = 10) => { const k = Math.floor(t * hz); return (k + (hash(k, 3) > 0.72 ? 0.9 : 0)) / hz; };
export const snap = (t: number, seed: number, hz = 2.6) => { const k = Math.floor(t * hz); return (hash(k, seed) - 0.5) * 2; };

export type Crawl = {x: number; y: number; face: number; up: number; d: number; t: number; s?: number; seed: number; sil?: string; headRot?: number; look?: Partial<Face>; low?: number; hands?: (P | null)[]; bare?: boolean; hide?: number[]; headFn?: (c: Ctx, x: number, y: number, r: number, rot: number, sil?: string) => void};
/** four-limbed crawler. up=+1 floor, -1 ceiling. Hands plant in world space, elbows ride above the spine */
export const drawCrawler = (c: Ctx, o: Crawl) => {
  const s = o.s ?? 1, F = o.face, sil = o.sil, low = o.low ?? 1, ink = (k: number, i: number): Ink => ({fill: rgb(mix(o.hide ?? HIDE, [8, 8, 12], k)), line: '#050507', lw: 2.6, hi: rgb([150, 162, 176], 0.5 - k * 0.4), seed: o.seed * 13 + i, sil});
  const W = (x: number, y: number): P => ({x: o.x + x * F * s, y: o.y - y * o.up * s}), St = 250, bob = Math.sin((o.d / St) * 12.5) * 9;
  const chest = W(72, 128 * low + bob), hip = W(-84, 146 * low - bob), mid = W(-6, 176 * low + bob * 0.4);
  const legs = [{r: chest, h: 150, o: 0}, {r: chest, h: 78, o: 0.52}, {r: hip, h: -70, o: 0.74}, {r: hip, h: -160, o: 0.27}];
  const draw = (i: number, k: number) => {
    const L = legs[i], ph = (((o.d / St + L.o) % 1) + 1) % 1, du = 0.74, A = (St * du) / 2, sw = ph < du ? 0 : (ph - du) / (1 - du);
    const e = o.hands?.[i] ?? W(L.h + (sw ? lerp(-A, A, sw) : lerp(A, -A, ph / du)), sw ? Math.sin(sw * Math.PI) * 74 : 6);
    const front = i < 2 ? 1 : -1, pts = chain(L.r, e, [104 * s, 96 * s, 74 * s], (i < 2 ? [-1, -0.25] : [1, 0.5]).map((v) => v * F * o.up * 1));
    limb(c, pts, 15 * s, 8 * s, ink(k, i), 0.18, 0.55); const w = pts[3]; hand(c, w, o.up > 0 ? (F > 0 ? 0.25 : Math.PI - 0.25) : F > 0 ? -0.25 : Math.PI + 0.25, 62 * s * (front > 0 ? 1 : 0.75), 0.27, 0.1 * F * o.up, {...ink(k, i + 20), lw: 1.7}, 6 * s);
  };
  draw(1, 0.45); draw(3, 0.45);
  limb(c, [hip, mid, chest], 26 * s, 38 * s, ink(0, 9), 0.42);
  if (!sil) { c.strokeStyle = 'rgba(150,160,172,.4)'; c.lineWidth = 2 * s; for (let i = 0; i < 7; i++) { const a = W(-52 + i * 18, 170 * low - Math.abs(i - 2.5) * 5 + bob * 0.4), b = W(-46 + i * 18, 136 * low); c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(a.x + 9 * F * s, (a.y + b.y) / 2, b.x, b.y); c.stroke(); } for (let i = 0; i < 9; i++) { const a = W(-70 + i * 16, 176 * low - Math.abs(i - 4) * 5 + bob * 0.4 + 8); c.beginPath(); c.arc(a.x, a.y, 4 * s, 0, 7); c.fillStyle = rgb(HIDE); c.fill(); c.stroke(); } }
  const nk = W(118, 122 * low + bob * 1.4), hd = W(150, 112 * low + bob * 1.6); limb(c, [chest, nk, hd], 17 * s, 13 * s, ink(0, 11), 0.35, 0.3);
  draw(0, 0); draw(2, 0);
  if (!o.bare) drawScarf(c, W(100, 128 * low + bob), F, 0.55, o.t, o.seed, 1, sil, 0.95 * s);
  if (o.headFn) o.headFn(c, hd.x, hd.y, 35 * s, (o.headRot ?? 0) + (o.up < 0 ? Math.PI : 0), sil); else drawHead(c, hd.x, hd.y, 35 * s, (o.headRot ?? 0) + (o.up < 0 ? Math.PI : 0), {...face0, mut: 1, turn: F * 0.5, ...o.look}, o.seed, sil);
  return {hd, chest, hip};
};
/** free limb with n joints, for things that reach out of the dark */
export const reach = (c: Ctx, root: P, end: P, lens: number[], poles: number[], s: number, seed: number, fing: {ang: number; len: number; spread: number; curl: number | number[]}, sil?: string) => {
  const ink: Ink = {fill: rgb(HIDE), line: '#050507', lw: 2.6, hi: 'rgba(150,162,176,.5)', seed, sil}, p = chain(root, end, lens, poles); limb(c, p, 17 * s, 10 * s, ink, 0.18, 0.5); hand(c, p[p.length - 1], fing.ang, fing.len, fing.spread, fing.curl, {...ink, lw: 2}, 8 * s); return p;
};
export const twitch = (t: number, seed: number) => (hash(Math.floor(t * 9), seed) > 0.8 ? snap(t, seed, 18) : 0) + noise(t * 3, seed) * 0.12 * clamp(1);
