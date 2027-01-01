/** FLOOR 13. The man from THE EMPTY SWING (round white head, grey beanie, ochre jacket) takes a lift that stops where there is no button */
import {TAU, clamp, hash, kf, lerp, mix, noise, rgb, seg} from '../lib/math';
import {Ctx, G, black, grimeTex, motes} from '../lib/stage';
// the man is drawn with his original first-film code
import {blinkAt, drawHuman, idle, lerpPose, pose, walk} from './original/lib/human';
import {hand, limb} from '../lib/ik';
import {as, face} from './original/swing/cast';
import {hat} from './original/bed/face';

const W = 1080, H = 1920, FLOOR = 1560, LINE = '#08080b', RED = '#c0202a';
export const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string | CanvasGradient, lw = 7, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = LINE; c.lineWidth = lw; c.stroke(); } };
export const ln = (c: Ctx, ps: number[][], w: number, col: string) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
export const grad = (c: Ctx, x0: number, y0: number, x1: number, y1: number, ...cols: string[]) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
export const rad = (c: Ctx, x: number, y: number, r: number, col: string, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
export const vig = (c: Ctx, x: number, y: number, r0: number, r1: number, a: number) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, 'rgba(2,3,8,0)'); g.addColorStop(1, `rgba(2,3,8,${a})`); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400); };
export const grime = (c: Ctx, x: number, y: number, w: number, h: number, a: number, seed = 2) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = a; for (let i = x; i < x + w; i += 512) for (let j = y; j < y + h; j += 512) c.drawImage(grimeTex(seed), i, j); c.restore(); };
export const shk = (c: Ctx, t: number, a: number) => c.translate(noise(t * 23, 1) * a, noise(t * 27, 2) * a);
export const seed = (f: number) => 1 + (Math.floor(f / 5) % 4);

/** the man, drawn at x on the floor line, s times life size */
type L = {turn?: number; lx?: number; ly?: number; fear?: number; mouth?: number; blink?: number};
export const man = (c: Ctx, g: G, x: number, s: number, F: number, look: L, limbs: any = {}, d = -1, y = FLOOR) => {
  const fear = look.fear ?? 0.2, i = d < 0 ? idle(g.t, fear) : walk(d, g.t);
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,6,.55)'; c.beginPath(); c.ellipse(4, 2, 46, 8, 0, 0, TAU); c.fill();
  drawHuman(c, pose(0, 0, F, i.hip + 6, {...i.l, ...limbs, look: {turn: 0.6, blink: blinkAt(g.t, 4, 2) * (fear > 0.8 ? 0 : 1), ...look}}), as('man', {seed: seed(g.f), t: g.t}));
  c.restore();
};
/** his face, close */
export const close = (g: G, y: number, R: number, look: L) => {
  const c = g.ctx, X = 540 + noise(g.t * 9, 4) * 5 * (look.fear ?? 0), ochre = grad(c, 240, 0, 840, 0, '#5a3a16', '#9c6c2c', '#b88a48');
  c.beginPath(); c.moveTo(X - 90, y + R * 1.2); c.quadraticCurveTo(X - R * 1.7, y + R * 1.35, X - R * 1.7, y + R * 2.4); c.lineTo(X - R * 1.8, H + 40); c.lineTo(X + R * 1.8, H + 40); c.lineTo(X + R * 1.7, y + R * 2.4); c.quadraticCurveTo(X + R * 1.7, y + R * 1.35, X + 90, y + R * 1.2); c.closePath(); c.fillStyle = ochre; c.strokeStyle = LINE; c.lineWidth = 16; c.stroke(); c.fill();
  box(c, X - 42, y + R * 0.8, 84, R * 0.6, '#d4d0ca', 10, 40); for (const s of [-1, 1]) { ln(c, [[X + s * 60, y + R * 1.18], [X + s * R * 0.75, y + R * 1.45], [X + s * 24, y + R * 1.9]], 34, LINE); ln(c, [[X + s * 60, y + R * 1.18], [X + s * R * 0.75, y + R * 1.45], [X + s * 24, y + R * 1.9]], 18, '#a87a38'); ln(c, [[X + s * R * 1.25, y + R * 2], [X + s * R * 1.3, H]], 5, 'rgba(20,10,4,.6)'); }
  ln(c, [[X, y + R * 1.9], [X, H]], 10, LINE); c.setLineDash([10, 9]); ln(c, [[X, y + R * 1.92], [X, H]], 5, 'rgba(220,224,230,.8)'); c.setLineDash([]); box(c, X + R * 0.4, y + R * 2.5, R * 0.75, R * 0.8, 'rgba(0,0,0,.12)', 6, 14);
  face(c, 'man', X, y, R, noise(g.t * 3, 8) * 0.03, {turn: 0.08, blink: blinkAt(g.t, 5, 1.4), ...look}, seed(g.f));
};

/** THE PORTER. Much too tall, a red bellhop cap, no nose, a mouth to the ears */
const porterHead = (c: Ctx, x: number, y: number, R: number, rot: number, t: number, open = 0) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = 'round';
  const skin = c.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R * 1.7); skin.addColorStop(0, '#c9c6bb'); skin.addColorStop(0.6, '#8f8d86'); skin.addColorStop(1, '#3b3a3e');
  c.beginPath(); c.moveTo(0, -R * 1.15); c.bezierCurveTo(R * 1.05, -R * 1.15, R * 0.95, R * 0.2, R * 0.55, R * (1.05 + open)); c.quadraticCurveTo(0, R * (1.6 + open * 1.3), -R * 0.55, R * (1.05 + open)); c.bezierCurveTo(-R * 0.95, R * 0.2, -R * 1.05, -R * 1.15, 0, -R * 1.15); c.fillStyle = skin; c.strokeStyle = LINE; c.lineWidth = Math.max(3, R * 0.07); c.stroke(); c.fill();
  for (let i = 0; i < 14; i++) { let px = (hash(i, 3) - 0.5) * R * 1.4, py = -R + hash(i, 4) * R * 1.8; const ps = [[px, py]]; for (let j = 0; j < 4; j++) ps.push([(px += (hash(i * 7 + j, 5) - 0.5) * R * 0.2), (py += R * 0.07)]); ln(c, ps, R * 0.012, 'rgba(30,28,36,.55)'); }
  for (const s of [-1, 1]) { const ex = s * R * 0.38, ey = -R * 0.2; c.beginPath(); c.ellipse(ex, ey, R * 0.27, R * 0.33, s * 0.25, 0, TAU); c.fillStyle = '#020204'; c.fill(); rad(c, ex, ey, R * 0.42, '2,2,4', 0.6); c.beginPath(); c.arc(ex + noise(t * 5, 9) * R * 0.04, ey, R * 0.045, 0, TAU); c.fillStyle = '#f4f1e6'; c.fill(); rad(c, ex, ey, R * 0.2, '255,250,225', 0.45);
    for (let i = 0; i < 3; i++) ln(c, [[ex + (i - 1) * R * 0.09, ey + R * 0.28], [ex + (i - 1) * R * 0.11 + R * 0.02, ey + R * (0.5 + hash(i, s + 5) * 0.25)]], R * 0.022, 'rgba(8,6,10,.8)'); }
  const my = R * 0.42, mh = R * (0.12 + open * 0.95), mw = R * 0.72;
  c.beginPath(); c.moveTo(-mw, my - R * 0.18); c.quadraticCurveTo(0, my + R * 0.12, mw, my - R * 0.18); c.quadraticCurveTo(mw * 0.6, my + mh * 1.5, 0, my + mh * 1.6); c.quadraticCurveTo(-mw * 0.6, my + mh * 1.5, -mw, my - R * 0.18); c.closePath(); c.fillStyle = '#05030a'; c.fill(); c.strokeStyle = LINE; c.lineWidth = R * 0.05; c.stroke();
  c.save(); c.clip(); rad(c, 0, my + mh, mh, '110,10,20', 0.75); for (let i = 0; i < 17; i++) { const k = (i + 0.5) / 17 * 2 - 1, X = k * mw, top = my + R * 0.12 * (1 - k * k) - R * 0.16 * k * k, bot = my + mh * 1.6 * (1 - k * k * 0.75); for (const [Y, d] of [[top - R * 0.03, 1], [bot + R * 0.03, -1]]) { c.beginPath(); c.moveTo(X - R * 0.035, Y); c.lineTo(X + R * 0.035, Y); c.lineTo(X + (hash(i, 8) - 0.5) * R * 0.05, Y + d * R * (0.09 + hash(i, 11 + d) * 0.13 + open * 0.08)); c.closePath(); c.fillStyle = '#d6d1b8'; c.fill(); } } c.restore();
  c.save(); c.translate(R * 0.08, -R * 1.08); c.rotate(0.22); box(c, -R * 0.52, -R * 0.5, R * 1.04, R * 0.52, grad(c, -R / 2, 0, R / 2, 0, '#5c0d14', RED, '#6e1018'), R * 0.06, R * 0.12); ln(c, [[-R * 0.5, -R * 0.12], [R * 0.5, -R * 0.12]], R * 0.08, '#c9a24a'); c.beginPath(); c.arc(0, -R * 0.31, R * 0.09, 0, TAU); c.fillStyle = '#d9b65c'; c.fill(); c.strokeStyle = LINE; c.lineWidth = R * 0.03; c.stroke(); ln(c, [[-R * 0.52, 0], [-R * 0.6, R * 0.7], [-R * 0.3, R * 1.2]], R * 0.025, '#c9a24a'); c.restore();
  c.restore();
};
export const coat = (seed: number) => ({fill: '#15121c', line: LINE, lw: 5, hi: 'rgba(120,130,160,.35)', seed});
export const bone = (seed: number) => ({fill: '#8f8d86', line: LINE, lw: 3, hi: 'rgba(230,230,215,.4)', seed});
/** standing, feet at (x,y), s = size; bow 0..1 drops its head to its chest */
const porter = (c: Ctx, x: number, y: number, s: number, t: number, bow = 0, dim = 0) => {
  c.save(); c.translate(x, y); c.scale(s, s); const sway = noise(t * 0.8, 6) * 8;
  for (const q of [-1, 1]) { limb(c, [{x: q * 22, y: -250}, {x: q * 34, y: -128}, {x: q * 26, y: -6}], 26, 14, coat(3 + q), 0.2); limb(c, [{x: q * 26, y: -6}, {x: q * 58, y: 2}], 16, 8, coat(9)); }
  limb(c, [{x: 0, y: -240}, {x: sway * 0.5, y: -340}, {x: sway, y: -440}], 56, 104, coat(5), 0.4);
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 15 + sway * (0.5 + i * 0.1), -410 + i * 36, 5, 0, TAU); c.fillStyle = '#c9a24a'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 2; c.stroke(); }
  for (const q of [-1, 1]) { const sh = {x: q * 50 + sway, y: -430}, el = {x: q * 98 + sway * 0.5, y: -260}, w = {x: q * 86 + noise(t * 2, q) * 6, y: -96}; limb(c, [sh, el, w], 26, 13, coat(11 + q), 0.18, 0.5); ln(c, [[w.x - 10, w.y - 8], [w.x + 10, w.y - 8]], 5, '#c9a24a'); hand(c, w, Math.PI / 2 - q * 0.08, 104, 0.2, -q * 0.12, bone(20 + q), 9, 4); ln(c, [[q * 30 + sway, -444], [q * 66 + sway, -438]], 13, '#c9a24a'); }
  porterHead(c, sway * 1.4 + bow * 16, -522 + bow * 76, 48, bow * 0.5 + noise(t * 1.4, 7) * 0.08 * (1 - bow), t);
  c.restore(); if (dim > 0) { c.fillStyle = `rgba(2,3,8,${dim})`; c.fillRect(-100, -100, W + 200, H + 200); }
};

// ---------- the lift ----------
const LX = 130, LR = 950, LT = 420; // the opening
/** floor indicator above the doors */
const dial = (c: Ctx, n: number, y = 300, s = 1) => { c.save(); c.translate(540, y); c.scale(s, s); box(c, -150, -80, 300, 160, grad(c, 0, -80, 0, 80, '#9a7a3c', '#4d3a1a'), 9, 24); box(c, -112, -58, 224, 116, '#070508', 6, 10); c.font = 'bold 104px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = n === 13 ? '#ff3038' : '#ffb44a'; c.fillText(String(n), 0, 6); rad(c, 0, 0, 150, n === 13 ? '255,40,50' : '255,170,70', 0.28); for (const [a, b] of [[-132, -62], [132, -62], [-132, 62], [132, 62]]) { c.beginPath(); c.arc(a, b, 7, 0, TAU); c.fillStyle = '#caa65c'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 3; c.stroke(); } c.restore(); };
/** two brass doors; o 0 shut .. 1 open */
const doors = (c: Ctx, o: number) => { const w = (LR - LX) / 2, dx = o * w; c.save(); c.beginPath(); c.rect(LX, LT, LR - LX, FLOOR - LT); c.clip();
  for (const s of [-1, 1]) { const x = s < 0 ? LX - dx : 540 + dx; box(c, x, LT, w, FLOOR - LT, grad(c, x, 0, x + w, 0, '#3f321c', '#8a7040', '#564426', '#75603a'), 8); for (const [a, b] of [[90, 430], [600, 440]]) { box(c, x + 50, LT + a, w - 100, b, 'rgba(0,0,0,.14)', 5, 12); box(c, x + 70, LT + a + 20, w - 140, b - 40, 'rgba(255,230,170,.05)', 3, 8); } for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(x + (i % 2 ? w - 22 : 22), LT + 60 + Math.floor(i / 2) * 200, 6, 0, TAU); c.fillStyle = '#c2a060'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 3; c.stroke(); } grime(c, x, LT, w, FLOOR - LT, 0.5, s < 0 ? 3 : 4); }
  c.restore(); };
/** the wall the doors are set in, and the floor in front */
const front = (c: Ctx, wall: number[], floor: number[]) => { const path = () => { c.beginPath(); c.rect(-100, -100, W + 200, FLOOR + 100); c.rect(LX, LT, LR - LX, FLOOR - LT); };
  c.save(); path(); c.fillStyle = rgb(wall); c.fill('evenodd'); c.clip('evenodd'); for (let x = -60; x < W + 60; x += 96) ln(c, [[x, -50], [x, 1180]], 30, rgb(mix(wall, [0, 0, 0], 0.18))); box(c, -100, 1180, W + 200, 400, rgb(mix(wall, [30, 16, 8], 0.55)), 8); for (let x = -40; x < W; x += 230) box(c, x, 1220, 190, 300, 'rgba(0,0,0,.18)', 4, 8); grime(c, 0, 0, W, FLOOR, 0.75, 5); c.restore();
  box(c, LX - 34, LT - 34, 34, FLOOR - LT + 34, '#7a6236', 7); box(c, LR, LT - 34, 34, FLOOR - LT + 34, '#7a6236', 7); box(c, LX - 34, LT - 60, LR - LX + 68, 60, '#8a7040', 8, 6);
  box(c, -100, FLOOR, W + 200, H - FLOOR + 100, rgb(floor), 9); for (let i = -8; i <= 8; i++) ln(c, [[540 + i * 130, FLOOR], [540 + i * 330, H + 60]], 4, 'rgba(0,0,0,.45)'); for (const y of [1630, 1740, 1900]) ln(c, [[-50, y], [W + 50, y]], 4, 'rgba(0,0,0,.45)'); };
const panel = (c: Ctx, x: number, y: number, s: number, lit: number[], red = 0) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -70, -230, 140, 460, grad(c, -70, 0, 70, 0, '#5a4826', '#a8894c', '#5a4826'), 7, 18); const ns = [14, 15, 11, 12, 9, 10, 7, 8, 5, 6, 3, 4, 1, 2]; ns.forEach((n, i) => { const X = i % 2 ? 30 : -30, Y = -190 + Math.floor(i / 2) * 60, on = lit.includes(n); c.beginPath(); c.arc(X, Y, 23, 0, TAU); c.fillStyle = on ? '#ffd27a' : '#1b1712'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 5; c.stroke(); c.font = 'bold 23px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = on ? '#3a2404' : '#d9c894'; c.fillText(String(n), X, Y + 1); if (on) rad(c, X, Y, 48, '255,200,100', 0.5); });
  if (red) { c.beginPath(); c.arc(0, 270, 30, 0, TAU); c.fillStyle = RED; c.fill(); c.strokeStyle = LINE; c.lineWidth = 6; c.stroke(); c.font = 'bold 30px monospace'; c.fillStyle = '#fff'; c.fillText('13', 0, 271); rad(c, 0, 270, 110, '255,30,40', 0.65 * red); } c.restore(); };
/** inside the car, seen from the front */
const car = (c: Ctx, light: number) => {
  c.fillStyle = '#17110c'; c.fillRect(-100, -100, W + 200, H + 200);
  box(c, 120, 260, 840, 1300, grad(c, 0, 260, 0, 1560, '#5a3c24', '#3a2616'), 9); for (let x = 150; x < 920; x += 200) { box(c, x, 330, 170, 700, 'rgba(0,0,0,.18)', 5, 10); box(c, x, 1150, 170, 340, 'rgba(0,0,0,.22)', 5, 10); for (let i = 0; i < 7; i++) ln(c, [[x + 14 + i * 23, 345], [x + 20 + i * 23 + noise(i + x, 2) * 14, 1015]], 2.5, 'rgba(20,10,4,.4)'); }
  ln(c, [[120, 1090], [960, 1090]], 24, LINE); ln(c, [[120, 1090], [960, 1090]], 13, '#b08e4e');
  for (const s of [-1, 1]) { const x = 540 + s * 420, X = 540 + s * 640; c.beginPath(); c.moveTo(x, 260); c.lineTo(X, -60); c.lineTo(X, H); c.lineTo(x, 1560); c.closePath(); c.fillStyle = '#2a1c11'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 9; c.stroke(); }
  c.beginPath(); c.moveTo(120, 1560); c.lineTo(960, 1560); c.lineTo(1200, H + 60); c.lineTo(-120, H + 60); c.closePath(); c.fillStyle = '#241418'; c.fill(); c.stroke(); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(190,150,90,.16)'; c.beginPath(); c.arc(140 + (i % 8) * 115 + (Math.floor(i / 8) % 2) * 55, 1600 + Math.floor(i / 8) * 68, 9, 0, TAU); c.fill(); }
  box(c, 300, 180, 480, 60, '#e8dcb4', 8, 14); grime(c, 120, 260, 840, 1300, 0.55, 6); rad(c, 540, 210, 900, '255,214,150', 0.3 * light);
};
const dark = (c: Ctx, k: number) => { c.fillStyle = `rgba(3,4,12,${clamp(k)})`; c.fillRect(-100, -100, W + 200, H + 200); };

/** the corridor of the thirteenth floor. near 0..1 = how far it has come; lamps = which are lit */
const corridor = (g: G, near: number, lamps: number, bow: number, show = true) => {
  const c = g.ctx, vx = 540, vy = 900, P3 = (x: number, y: number, z: number) => [vx + (x - vx) / z, vy + (y - vy) / z] as const, quad = (pts: (readonly [number, number])[], fill: string, lw = 6) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = LINE; c.lineWidth = lw; c.stroke(); };
  c.fillStyle = '#04040a'; c.fillRect(0, 0, W, H);
  quad([P3(0, 1700, 1), P3(1080, 1700, 1), P3(1080, 1700, 7), P3(0, 1700, 7)], '#2a0e13'); quad([P3(330, 1700, 1), P3(750, 1700, 1), P3(750, 1700, 7), P3(330, 1700, 7)], '#48121a', 4);
  quad([P3(0, 100, 1), P3(1080, 100, 1), P3(1080, 100, 7), P3(0, 100, 7)], '#16151c'); for (const X of [0, 1080]) { quad([P3(X, 100, 1), P3(X, 100, 7), P3(X, 1700, 7), P3(X, 1700, 1)], '#272532'); quad([P3(X, 1200, 1), P3(X, 1200, 7), P3(X, 1700, 7), P3(X, 1700, 1)], '#1c1216');
    for (let i = 0; i < 6; i++) { const a = 1.25 + i * 0.95, b = a + 0.5; quad([P3(X, 520, a), P3(X, 520, b), P3(X, 1700, b), P3(X, 1700, a)], '#33221a', 5 / a + 2); const [kx, ky] = P3(X, 1100, a + 0.42); c.beginPath(); c.arc(kx + (X ? -14 : 14) / a, ky, 13 / a, 0, TAU); c.fillStyle = '#c9a24a'; c.fill(); const [tx, ty] = P3(X, 640, (a + b) / 2); c.fillStyle = 'rgba(210,190,130,.8)'; c.font = `bold ${54 / a}px monospace`; c.textAlign = 'center'; c.fillText('13', tx, ty); } }
  for (let i = 5; i >= 0; i--) { const z = 1.2 + i * 1.05, [x, y] = P3(540, 150, z), on = (lamps >> i) & 1; box(c, x - 70 / z, y, 140 / z, 44 / z, on ? '#fff0cc' : '#2a2830', 5 / z + 1, 10 / z); if (on) { rad(c, x, y + 40 / z, 520 / z, '255,214,150', 0.34); rad(c, x, P3(540, 1700, z)[1], 380 / z, '255,200,140', 0.16); } }
  if (show) { const z = lerp(5.6, 1.08, near), [x, y] = P3(540, 1700, z); porter(c, x, y, 2.35 / z, g.t, bow); rad(c, x, y - 1225 / z, 260 / z, '255,240,210', 0.12); }
  grime(c, 0, 0, W, H, 0.4, 7); motes(g, {x: 0, y: 0, z: 1}, 50, 0.22); vig(c, vx, vy, 300, 1150, 0.9);
};

// ---------- the scenes ----------
/** 0: something is already opening the doors */
export const hook = (g: G) => {
  const {t} = g, c = g.ctx, o = kf(t, [[0, 0.03], [0.5, 0.05], [0.7, 0.34], [1.15, 0.4]]); c.save(); shk(c, t, t > 0.7 ? 7 : 2);
  c.fillStyle = '#020206'; c.fillRect(0, 0, W, H); if (o > 0.1) porterHead(c, 540, 820, 150, 0.12, t, seg(t, 1.0, 1.3)); doors(c, o); front(c, [58, 44, 52], [34, 22, 24]); dial(c, 13);
  const k = seg(t, 0.15, 0.6); for (const s of [-1, 1]) for (const [y, n] of [[640, 0], [1200, 1]]) { const x = 540 + s * (o * 410 + 12); limb(c, [{x: 540, y: y + 60}, {x: x - s * 30, y: y + 20}], 40, 30, coat(4)); hand(c, {x: x - s * 26, y}, s > 0 ? 0.1 : Math.PI - 0.1, 170 * k, 0.2, s * 0.2, bone(30 + n + s), 24, 4); }
  vig(c, 540, 850, 300, 1150, 0.9); c.restore(); if (t > 1.45) black(g, 1);
};
/** 1: late, in the lobby */
export const lobby = (g: G) => {
  const {t} = g, c = g.ctx, press = seg(t, 2.2, 2.7) - seg(t, 3.1, 3.5), open = seg(t, 3.6, 4.4), inn = seg(t, 4.6, 6.0, (k) => clamp(k));
  const z = kf(t, [[0, 1], [6, 1.14]]); c.save(); c.translate(540, 1100); c.scale(z, z); c.translate(-540, -1100);
  c.fillStyle = '#3a2616'; c.fillRect(LX, LT, LR - LX, FLOOR - LT); box(c, LX, LT, LR - LX, FLOOR - LT, grad(c, 0, LT, 0, FLOOR, '#8a6238', '#3a2414'), 0); ln(c, [[LX, 1200], [LR, 1200]], 18, '#b08e4e'); rad(c, 540, 500, 700, '255,214,150', 0.35);
  if (t < 6.4 && inn > 0.55) man(c, g, lerp(880, 540, inn), 2.5, -1, {turn: 0.5, fear: 0.1}, {}, inn < 1 ? inn * 420 : -1, FLOOR - 20);
  doors(c, t < 6.4 ? open : 1 - seg(t, 6.4, 7.0)); front(c, [70, 66, 62], [44, 36, 34]); dial(c, t > 3.4 ? 1 : 2);
  box(c, 975, 960, 74, 150, '#8a7040', 6, 10); c.beginPath(); c.arc(1012, 1035, 22, 0, TAU); c.fillStyle = press > 0.5 ? '#ffd27a' : '#241c12'; c.fill(); c.stroke(); if (press > 0.5) rad(c, 1012, 1035, 90, '255,200,100', 0.6);
  if (inn <= 0.55) { const d = Math.min(t, 2.2) / 2.2 * 520; man(c, g, t < 4.6 ? 260 + d : lerp(780, 540, inn), 2.5, t < 4.6 ? 1 : -1, {fear: 0.1, ly: press * 0.2}, press > 0.01 && t < 4.6 ? {hl: {x: lerp(14, 62, press), y: lerp(70, 10, press)}} : {}, t < 2.2 ? d / 2.5 : inn > 0 ? inn * 420 : -1); }
  c.restore(); dark(c, 0.18); vig(c, 540, 1000, 420, 1300, 0.85); black(g, 1 - seg(t, 0, 0.5));
};
/** 2: nine, ten, eleven, twelve, and then */
export const ride = (g: G) => {
  const {t, f} = g, c = g.ctx, n = t < 1 ? 9 : t < 2 ? 10 : t < 3 ? 11 : t < 4 ? 12 : 13, stuck = t > 4.4, lamp = t < 4.4 ? 1 : f % 7 < 3 ? 0.15 : 0.6; c.save(); shk(c, t, t < 4.4 ? 2.5 : 14 * Math.exp(-(t - 4.4) * 3));
  const z = kf(t, [[0, 1], [3.9, 1.04], [4.4, 1.18], [6, 1.22]]); c.translate(540, 900); c.scale(z, z); c.translate(-540, -900);
  car(c, lamp); panel(c, 850, 870, 1.15, [14], t > 4 ? 1 : 0); man(c, g, 420, 2.9, 1, {turn: 0.55, fear: t < 4 ? 0.15 : 1, ly: t < 4 ? -0.6 : t < 5 ? -0.5 : 0.1, lx: t > 5 ? 0.6 : 0.1, mouth: stuck ? 0.5 : 0}); dial(c, n, 300); if (stuck) dark(c, 1 - lamp); c.restore(); vig(c, 540, 950, 380, 1250, 0.85);
};
/** 3: the doors open. There is no thirteenth floor */
export const open13 = (g: G) => {
  const {t, f} = g, c = g.ctx, o = seg(t, 0.3, 1.6); c.save(); const z = kf(t, [[0, 1], [7, 1.35]]); c.translate(540, 900); c.scale(z, z); c.translate(-540, -900);
  corridor(g, 0, t < 2 ? 0b111111 : t < 2.6 ? 0b101111 : f % 11 < 2 ? 0b001111 : 0b101111, 1 - seg(t, 5.2, 5.35)); c.restore(); if (o < 1) { doors(c, o); front(c, [52, 34, 28], [36, 20, 22]); }
};
/** 4: him */
export const face1 = (g: G) => { const {t} = g, c = g.ctx; car(c, 0.5); dark(c, 0.62); rad(c, 540, 900, 700, '180,190,220', 0.14); const k = seg(t, 0.8, 1.4); close(g, lerp(820, 860, t / 3), lerp(260, 300, t / 3), {fear: lerp(0.5, 1, k), mouth: 0.4 * k, lx: t < 2 ? 0 : noise(t * 8, 2) * 0.5, blink: t < 0.7 ? blinkAt(t, 3, 0.7) : 0}); vig(c, 540, 900, 300, 1100, 0.9); };
/** 5: every time the light goes, it is nearer */
export const closer = (g: G) => {
  const {t, f} = g, c = g.ctx, i = Math.floor(t / 1.15), u = t - i * 1.15, near = [0, 0.3, 0.58, 0.8, 0.92][Math.min(i, 4)]; if (u > 0.85) { black(g, 1); return; }
  c.save(); shk(c, t, 2 + i * 2); corridor(g, near, u < 0.1 && f % 2 ? 0 : [0b101111, 0b001111, 0b000111, 0b000011, 0b000001][Math.min(i, 4)], 0); c.restore();
};
/** 6: the button, again, again */
export const mash = (g: G) => {
  const {t} = g, c = g.ctx, p = Math.abs(Math.sin(t * 13)); car(c, 0.45); c.save(); shk(c, t, 9); panel(c, 620, 900, 3, p > 0.6 ? [1] : [], 1);
  limb(c, [{x: -60, y: 1750}, {x: 240, y: 1500}, {x: lerp(380, 520, p), y: lerp(1420, 1270, p)}], 190, 110, {fill: '#9c6c2c', line: LINE, lw: 10, hi: 'rgba(240,200,130,.4)', seed: 4}, 0.2); hand(c, {x: lerp(380, 520, p), y: lerp(1420, 1270, p)}, -0.75, 170, 0.14, [0.02, 0.5, 0.55, 0.6], {fill: '#d4d0ca', line: LINE, lw: 7, seed: 8}, 54, 4); c.restore(); dark(c, 0.28); vig(c, 540, 950, 350, 1200, 0.9);
};
/** 7: shut. shut. shut. */
export const shut = (g: G) => {
  const {t} = g, c = g.ctx, o = kf(t, [[0, 1], [1.5, 0.09], [1.75, 0.09], [2.0, 0.26], [2.6, 0.24], [2.9, 0]]), near = kf(t, [[0, 0.15], [0.9, 0.5], [1.5, 1]]); c.save(); shk(c, t, t > 1.45 && t < 2.9 ? 12 : t > 2.9 ? 30 * Math.exp(-(t - 2.9) * 6) : 3);
  corridor(g, near, 0b101101, 0, t < 1.5); if (t >= 1.5) porterHead(c, 540, 760, 170, -0.16, t, seg(t, 1.7, 2.1)); doors(c, o); front(c, [52, 34, 28], [36, 20, 22]); dial(c, 13);
  if (t > 1.45 && t < 2.95) { const k = seg(t, 1.45, 1.65) * (1 - seg(t, 2.7, 2.95)); for (const [y, n] of [[900, 0], [1180, 1]]) hand(c, {x: 540 + o * 410 + 10, y}, Math.PI - 0.15, 210 * k, 0.19, -0.22, bone(40 + n), 28, 4); }
  c.restore(); vig(c, 540, 900, 350, 1200, 0.85);
};
/** 8: going down. He turns to the mirror. The mirror does not keep up */
export const mirror = (g: G) => {
  const {t, f} = g, c = g.ctx, n = 13, grin = seg(t, 3.6, 4.6), tall = seg(t, 5.0, 6.2); car(c, t > 6.8 && f % 6 < 3 ? 0.2 : 0.8);
  box(c, 250, 380, 580, 1060, '#8a7040', 10, 20); box(c, 282, 412, 516, 996, grad(c, 282, 412, 798, 1408, '#3c4654', '#1c222c', '#2a323e'), 6, 10);
  c.save(); c.beginPath(); c.rect(285, 415, 510, 990); c.clip(); if (tall > 0) { c.globalAlpha = tall; porter(c, 690, 1560, 1.75, t); c.globalAlpha = 1; }
  const turnR = t < 2.2 ? lerp(0.5, -0.4, seg(t, 1.2, 1.9)) : -0.4; man(c, g, 500, 2.2, 1, {turn: t < 3 ? turnR : lerp(-0.4, 0, grin), fear: t < 3 ? 0.35 : 0, lx: 0, mouth: 0}, {}, -1, 1350);
  if (grin > 0) { c.globalAlpha = grin; const hx = 500, hy = 1350 - 262 * 2.2; c.beginPath(); c.moveTo(hx - 44, hy + 26); c.quadraticCurveTo(hx, hy + 78, hx + 44, hy + 26); c.quadraticCurveTo(hx, hy + 50, hx - 44, hy + 26); c.fillStyle = '#05030a'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 5; c.stroke(); for (let i = -3; i <= 3; i++) ln(c, [[hx + i * 11, hy + 38 - i * i * 1.3], [hx + i * 11, hy + 56 - i * i * 2.6]], 3, '#d6d1b8'); c.globalAlpha = 1; }
  for (const [a, w] of [[0, 46], [110, 16]]) ln(c, [[320 + a, 1390], [560 + a, 440]], w, 'rgba(210,226,255,.07)'); c.restore(); grime(c, 285, 415, 510, 990, 0.35, 8);
  man(c, g, 190, 2.9, 1, {turn: lerp(0.2, 0.75, seg(t, 0.8, 1.6)), fear: t < 3.6 ? 0.35 : 1, lx: 0.5, mouth: t > 4.2 ? 0.6 : 0}); dial(c, n, 260, 0.9); vig(c, 540, 950, 380, 1250, 0.88);
};
/** 9: the hatch */
export const hatch = (g: G) => {
  const {t, f} = g, c = g.ctx; if (t > 4.3) { c.fillStyle = '#030206'; c.fillRect(0, 0, W, H); const u = t - 4.3, R = 240 + seg(u, 0, 0.18) * 150 + u * 90; c.save(); shk(c, t, 34); rad(c, 540, 900, 1100, '170,30,30', 0.4); porterHead(c, 540, 760, R, noise(t * 25, 3) * 0.2, t, seg(u, 0.02, 0.25)); for (const s of [-1, 1]) hand(c, {x: 540 + s * 520, y: 1700}, s < 0 ? -0.9 : Math.PI + 0.9, 560, 0.24, s * 0.16, bone(50 + s), 72, 4); vig(c, 540, 900, 380, 1200, 0.9); c.restore(); if (f % 8 === 3) black(g, 0.6); if (u > 0.85) black(g, 1); return; }
  const o = seg(t, 0.5, 1.2), down = kf(t, [[1.0, 0], [2.6, 1], [4.3, 1.08]]), up = seg(t, 2.9, 3.7); car(c, t > 3.9 && f % 4 < 2 ? 0.15 : 0.6);
  box(c, 560, 150, 320, 150, '#010102', 8); if (down > 0) { const y = lerp(40, 640, down); limb(c, [{x: 720, y: 180}, {x: 760, y: y * 0.55}, {x: 720, y: y - 60}], 90, 60, coat(6), 0.4); for (const s of [-1, 1]) { limb(c, [{x: 720 + s * 90, y: 200}, {x: 720 + s * 210, y: y * 0.7}, {x: 720 + s * 150, y: y + 60}], 44, 22, coat(8 + s), 0.2, 0.5); hand(c, {x: 720 + s * 150, y: y + 60}, Math.PI / 2 + s * 0.2, 150, 0.24, s * 0.12, bone(60 + s), 16, 4); } porterHead(c, 720, y, 98, Math.PI + noise(t * 2, 5) * 0.18, t); }
  box(c, 560 + o * 300, 150, 320, 150, '#6a5632', 8, 8); man(c, g, 360, 3.0, 1, {turn: 0.35, fear: 1, lx: 0.4 * up, ly: -0.9 * up, mouth: 0.6 * up}); dark(c, 0.12); vig(c, 540, 950, 360, 1200, 0.9);
};
/** 10: morning. An empty lift, a grey beanie, and someone hitting the mirror from the wrong side */
export const morning = (g: G) => {
  const {t, f} = g, c = g.ctx, o = seg(t, 0.5, 1.4) * (1 - seg(t, 5.4, 6.0)), hit = t > 3.2 && t < 5.4, z = kf(t, [[0, 1], [2.4, 1.05], [3.4, 1.45], [5.2, 1.5], [6, 1]]); c.save(); c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000);
  box(c, LX, LT, LR - LX, FLOOR - LT, grad(c, 0, LT, 0, FLOOR, '#a87c4a', '#52361e'), 0); ln(c, [[LX, 1200], [LR, 1200]], 18, '#caa65c'); box(c, 330, 600, 420, 760, '#8a7040', 9, 18); box(c, 352, 622, 376, 716, grad(c, 352, 622, 728, 1338, '#6a788a', '#2c3440', '#485666'), 5, 10);
  if (t > 2.9) { const u = Math.abs(Math.sin(t * 9)); c.save(); c.beginPath(); c.rect(355, 625, 370, 710); c.clip(); c.globalAlpha = seg(t, 2.9, 3.4); hat.off = true; man(c, g, 520, 1.9, 1, {turn: 0, fear: 1, mouth: 0.7, ly: 0}, hit ? {hl: {x: lerp(24, 58, u), y: -8}, hr: {x: -lerp(58, 24, u), y: -4}} : {}, -1, 1300); hat.off = false; c.restore(); if (hit && u > 0.85) for (let i = 0; i < 7; i++) { const a = i * 0.9; ln(c, [[610, 870], [610 + Math.cos(a) * 60, 870 + Math.sin(a) * 60]], 3, 'rgba(230,240,255,.8)'); } }
  c.save(); c.translate(620, 1548); c.rotate(-0.12); box(c, -80, -62, 160, 62, '#6a6e76', 8, 34); box(c, -88, -22, 176, 30, '#4a4e56', 7, 10); for (let i = -6; i <= 6; i++) ln(c, [[i * 13, -18], [i * 13, 4]], 3, 'rgba(10,10,14,.6)'); c.restore();
  doors(c, o); front(c, [92, 88, 80], [60, 50, 44]); dial(c, t < 5.9 ? 1 : f % 10 < 5 || t > 6.4 ? 13 : 1); c.restore(); rad(c, 100, 300, 900, '255,236,200', 0.16); vig(c, 540, 1000, 450, 1350, 0.75); black(g, seg(t, 6.8, 7.4));
};
export const thumb = (g: G) => {
  const c = g.ctx; c.fillStyle = '#050309'; c.fillRect(0, 0, W, H); rad(c, 540, 700, 1100, '170,24,30', 0.6); porterHead(c, 540, 600, 300, -0.07, 1.2, 0.85); vig(c, 540, 850, 450, 1300, 0.8);
  for (const s of [-1, 1]) hand(c, {x: 540 + s * 560, y: 1330}, s < 0 ? -0.75 : Math.PI + 0.75, 520, 0.24, s * 0.17, bone(70 + s), 62, 4); close(g, 1190, 175, {fear: 1, mouth: 0.9, lx: 0, ly: -0.8, turn: 0}); c.fillStyle = grad(c, 0, 1300, 0, H, 'rgba(3,2,8,0)', 'rgba(3,2,8,.92)'); c.fillRect(0, 1300, W, H - 1300);
};

