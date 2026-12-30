import {clamp, flicker, hash, kf, lerp, noise, seg} from '../lib/math';
import {Cam, Ctx, G, Lights, V, black, fog, layer, motes, put, shake, soft, withCam} from '../lib/stage';
import {cobbles, facade, fence, HOUSE, house, lampPost, pavement, skyLayer, skyline, tree} from '../lib/paint';
import {Pose, castShadow, drawHuman, idle, lerpPose, pose, walk, blinkAt} from '../lib/human';

export const LAMP = [205, 204, 184], CRIM = [150, 26, 30], COLD = [120, 142, 168];
export const px = (cam: Cam, x: number, p: number) => x + cam.x * (1 - p);
export const HS = 0.62, HX = 345, HY = -66, HP = 0.92;

export const skyL = () => layer('sky', -2600, -1900, 5200, 2000, 0.5, (c) => skyLayer(c, -2600, -1900, 5200, 2000, 3));
export const houseL = () => layer('house', -540, -1430, 1080, 1440, 1.35, house);
const farL = () => layer('far', -1800, -1100, 3600, 1160, 0.6, (c) => { skyline(c, -1800, 1800, 0, 4, '#4b545f'); skyline(c, -1800, 1800, 0, 9, '#343b45', 0.72); }, 1.6);
const rowL = () => layer('row', -1900, -1150, 3800, 1160, 1, (c) => {
  const w = [...facade(c, -1840, 420, 900, -60, 3), ...facade(c, -1420, 360, 1040, -60, 7), ...facade(c, -1060, 400, 860, -60, 11), ...facade(c, -660, 380, 980, -60, 4), ...facade(c, 850, 400, 940, -60, 5), ...facade(c, 1250, 420, 1040, -60, 9)];
  return w;
});
const groundL = () => layer('ground', -1900, -70, 3800, 900, 1, (c) => { pavement(c, -1900, 1900, -66, 44, 3); cobbles(c, -1900, 1900, -22, 830, 5); });
const treesL = () => layer('trees', -1300, -1150, 2900, 1160, 0.9, (c) => { tree(c, -235, -60, 210, 34, 5, '#1a1d23'); tree(c, 745, -60, 235, 40, 12, '#1a1d23'); fence(c, 560, 850, -60, 120, '#171a20'); fence(c, -280, 60, -60, 110, '#171a20'); });
const foreL = () => layer('fore', -1500, -1200, 3000, 2100, 0.5, (c) => { tree(c, -900, 700, 520, 90, 21, '#050609', 'rgba(60,70,84,.25)'); tree(c, 1020, 700, 480, 80, 33, '#050609', 'rgba(60,70,84,.25)'); }, 5);

export const inHouse = (c: Ctx, fn: () => void) => { c.save(); c.translate(HX, HY); c.scale(HS, HS); fn(); c.restore(); };
/** glow + whoever stands behind a window */
export const windowInside = (c: Ctx, q: {x: number; y: number; w: number; h: number}, col: number[], a: number, who?: (c: Ctx) => void) => {
  c.save(); c.beginPath(); c.rect(q.x - 2, q.y - 2, q.w + 4, q.h + 4); c.clip(); c.fillStyle = '#07080c'; c.fillRect(q.x - 4, q.y - 4, q.w + 8, q.h + 8);
  const g = c.createRadialGradient(q.x + q.w * 0.55, q.y + q.h * 0.4, 5, q.x + q.w / 2, q.y + q.h / 2, q.h * 0.85); g.addColorStop(0, `rgba(${col.map((v) => Math.min(255, v * 1.7) | 0)},${a})`); g.addColorStop(1, `rgba(${col.map((v) => (v * 0.45) | 0)},${a})`); c.fillStyle = g; c.fillRect(q.x, q.y, q.w, q.h);
  c.fillStyle = 'rgba(10,8,12,.55)'; for (const s of [0, 1]) { c.beginPath(); const x0 = s ? q.x + q.w : q.x, d = s ? -1 : 1; c.moveTo(x0, q.y); c.lineTo(x0 + d * q.w * 0.3, q.y); c.quadraticCurveTo(x0 + d * q.w * 0.12, q.y + q.h * 0.6, x0 + d * q.w * 0.2, q.y + q.h); c.lineTo(x0, q.y + q.h); c.fill(); }
  who?.(c); c.restore();
};
/** the watcher: mutated body, palm raised to the glass */
export const watcher = (c: Ctx, x: number, floor: number, t: number, o: {hand: number; tilt: number; sil?: string; glint?: number; face?: number; seed?: number; s?: number; mut?: number}) => {
  const i = idle(t * 0.4, 0), F = o.face ?? -1, s = o.s ?? 0.82; c.save(); c.translate(x, floor); c.scale(s, s);
  drawHuman(c, pose(0, 0, F, 214, {...i.l, mut: o.mut ?? 1, lean: 0.22, curve: 0.22, tilt: o.tilt, hl: {x: lerp(20, 104, o.hand), y: lerp(190, -92, o.hand)}, hr: {x: -10, y: 205}, elbow: 1, ha: lerp(9, F < 0 ? -1.95 : -1.2, o.hand), fingers: 0.36, look: {turn: 0.1 * F, glint: o.glint ?? 0}}), {seed: o.seed ?? 2, sil: o.sil, t}); c.restore();
};

type S = {lamp: number; win: number; who?: (c: Ctx) => void; shadow?: (c: Ctx) => void; act?: (c: Ctx) => void; fog?: number};
export const drawStreet = (g: G, cam: Cam, o: S) => {
  const {ctx} = g;
  withCam(g, cam, 0.08, (c) => { put(c, skyL()); const m = c.createRadialGradient(-330, -760, 20, -330, -760, 330); m.addColorStop(0, 'rgba(226,232,238,.95)'); m.addColorStop(0.13, 'rgba(210,218,226,.85)'); m.addColorStop(0.17, 'rgba(170,182,196,.35)'); m.addColorStop(1, 'rgba(150,165,180,0)'); c.fillStyle = m; c.fillRect(-700, -1100, 740, 700); });
  withCam(g, cam, 0.4, (c) => put(c, farL())); fog(g, cam, -230, 620, 0.5, 0.75, 14, 2);
  withCam(g, cam, HP, (c) => {
    const row = rowL(); (row.data as any[]).forEach((q, i) => { const lit = hash(i, 5) > 0.82; windowInside(c, q, lit ? [92, 98, 104] : [22, 27, 36], lit ? 0.6 : 0.9); });
    put(c, row); fog(g, cam, -130, 420, 0.7, 0.5, 20, 5);
    inHouse(c, () => { windowInside(c, HOUSE.win, CRIM, o.win, o.who); for (const q of houseL().data) windowInside(c, q, [24, 29, 38], 0.9); c.fillStyle = '#34353c'; c.fillRect(HOUSE.door.x, HOUSE.door.y, HOUSE.door.w, HOUSE.door.h); c.strokeStyle = '#0b0c11'; c.lineWidth = 4; for (const [a, b] of [[16, 20], [82, 20], [16, 170], [82, 170]]) c.strokeRect(HOUSE.door.x + a, HOUSE.door.y + b, 52, 126); put(c, houseL()); });
  });
  withCam(g, cam, 0.96, (c) => put(c, treesL())); fog(g, cam, -90, 330, 0.95, 0.42 * (o.fog ?? 1), 26, 1);
  withCam(g, cam, 1, (c) => { put(c, groundL()); });
  if (o.shadow) soft(g, 0.86, 3, (s) => withCam(g, cam, 1, () => { s.save(); s.beginPath(); s.rect(-4000, -52, 9000, 1400); s.clip(); o.shadow!(s); s.restore(); }, s, 1));
  withCam(g, cam, 1, (c) => { lampPost(c, 0, -40); o.act?.(c); });
  fog(g, cam, 60, 330, 1.15, 0.28 * (o.fog ?? 1), 38, 3);
  const w = {x: px(cam, HX + (HOUSE.win.x + 120) * HS, HP), y: HY + (HOUSE.win.y + 145) * HS}, L = o.lamp;
  new Lights(g, cam, [34, 41, 56]).point(0, -610, 780, LAMP, 0.95 * L).point(20, 60, 860, LAMP, 1.05 * L, 0.62).beam([[-22, -570], [22, -570], [420, 150], [-420, 150]], LAMP, 0.62 * L).halo(0, -600, 210, LAMP, 0.85 * L).halo(0, -600, 60, [255, 250, 230], 0.8 * L)
    .halo(0, 130, 190, LAMP, 0.13 * L, 1.9).point(w.x, w.y, 330, [235, 80, 74], 0.95 * o.win).halo(w.x, w.y, 230, [150, 18, 24], 0.42 * o.win).halo(w.x - 30, 60, 170, [120, 14, 20], 0.16 * o.win, 1.6).multiply().add();
  withCam(g, cam, 1.45, (c) => { c.globalAlpha = 0.96; put(c, foreL()); }); motes(g, cam, 60, 0.3);
};

/** the walk that starts, and restarts, everything */
export const arrival = (t: number): Pose => {
  const v = 165, T = 1.75, d = t < T ? v * t : v * T + 24 * seg(t, T, T + 0.32, (k) => 1 - (1 - clamp(k)) ** 2), x = -285 + d, w = walk(d, t), st = idle(t, seg(t, 2.6, 3.6) * 0.9);
  const a = pose(x, 0, 1, w.hip, {...w.l, look: {turn: 0.62, blink: blinkAt(t, 4, 1.4)}});
  const see = seg(t, 2.35, 2.75), up = seg(t, 5, 5.4), b = pose(x, 0, 1, st.hip, {...st.l, tilt: 0.42 * see * (1 - up * 0.7), lean: (st.l.lean ?? 0) - 0.1 * seg(t, 3, 3.3), fl: {x: 13, y: 0}, fr: {x: lerp(-14, -40, seg(t, 3, 3.25)), y: -Math.sin(seg(t, 3, 3.25) * 3.14) * 9}, look: {turn: 0.62, ly: see * (1 - up), lx: 0.5 * see, fear: see * 0.9, blink: blinkAt(t, 4, 1.4), mouth: seg(t, 3, 3.3) * 0.7}});
  return lerpPose(a, b, seg(t, T, T + 0.35));
};
/** his shadow, which does not stop when he does */
export const deserter = (t: number, goal = 205): {p: Pose; skew: number; len: number} => {
  const T = 1.75; if (t < T) { const p = arrival(t); return {p, skew: -(p.hx) * 0.0032, len: 0.98}; }
  const v = 165, d = v * Math.min(t, T + goal / v), stop = T + goal / v, m = seg(t, stop + 0.35, stop + 2.1), x = -285 + d, w = walk(d, t), a = pose(x, 0, 1, w.hip, w.l);
  const b = pose(x, 0, t > stop + 0.3 ? -1 : 1, lerp(120, 214, m), {mut: m, lean: 0.1 + 0.16 * m, curve: 0.2 * m, tilt: 0.25 * m, fl: {x: 14, y: 0}, fr: {x: -16, y: 0}, hl: {x: lerp(8, 130, m), y: lerp(92, -20 + 130 * (1 - m), m)}, hr: {x: 0, y: lerp(92, 200, m)}, ha: 9, fingers: 0.4});
  return {p: lerpPose(a, b, seg(t, stop, stop + 0.3)), skew: -x * lerp(0.0032, 0.0022, m), len: lerp(0.98, 0.6, m)};
};

/** SCENE 1: the shadow keeps walking */
export const scene1 = (g: G) => {
  const {t, f} = g, cam = shake({x: V(g, kf(t, [[0, -150], [2, -40], [5, 150], [7, 170]]), kf(t, [[0, -170], [2, 0], [3.6, 120], [7, 165]])), y: V(g, kf(t, [[0, -178], [3, -178], [5, -140]]), -170), z: V(g, kf(t, [[0, 1.08], [7, 1.2]]), kf(t, [[0, 1.16], [7, 1.24]]))}, t, 3.2);
  const L = (t < 2 ? 1 : flicker(f, 3, 0.07)) * (t > 5.6 ? flicker(f, 9, 0.3) : 1), p = arrival(t), s = deserter(t), wind = t < 1.75 ? 0.6 : 0.6 - 0.42 * seg(t, 1.75, 2.5);
  drawStreet(g, cam, {lamp: L, win: 0.62 + 0.1 * noise(t * 5, 3), who: (c) => watcher(c, -190, -40, t, {hand: 1, tilt: 0.1, sil: '#050305'}), shadow: (c) => castShadow(c, s.p, 2, s.skew, s.len, 4, t, wind), act: (c) => { drawHuman(c, p, {seed: 1 + (Math.floor(f / 4) % 5), t, wind, floor: 0}); }});
  black(g, 1 - seg(t, -0.2, 0.15));
};
/** SCENE 7D: same lamp, new man, and we know who is at the window */
export const scene8 = (g: G) => {
  const {t, f} = g, k = seg(t, 1.6, 5.2, (q) => { q = clamp(q); return q * q * (3 - 2 * q); }), wx = HX + (HOUSE.win.x + 122) * HS + 10, wy = HY + (HOUSE.win.y + 105) * HS;
  const cam = shake({x: lerp(V(g, -20, 40), wx, k), y: lerp(V(g, -178, -190), wy, k), z: lerp(V(g, 1.12, 1.2), V(g, 4.6, 4.4), k * k)}, t, 3.2 * (1 - k * 0.8)), tt = t + 0.75, p = arrival(tt), s = deserter(tt);
  const look = t > 4.9 ? 1 : 0, off = t > 6.05 ? 0 : 1, til = t > 5.35 ? 0.95 : 0.1; if (t > 1.4) p.look.turn = lerp(p.look.turn, 0.9, 0.5);
  drawStreet(g, cam, {lamp: Math.max(0.45, flicker(f, 5, 0.1)), win: (0.66 + 0.14 * k + 0.08 * noise(t * 5, 3)) * off, fog: 1 - k * 0.8, who: (c) => { if (off) watcher(c, -190, -40, t, {hand: 1, tilt: til, glint: look, mut: 1, sil: k < 0.35 ? '#050305' : undefined}); }, shadow: (c) => castShadow(c, s.p, 2, s.skew, s.len, 4, tt), act: (c) => { drawHuman(c, p, {seed: 1 + (Math.floor(f / 4) % 5), t: tt, wind: 0.2, floor: 0}); }});
  black(g, t > 6.35 ? 1 : 0);
};
