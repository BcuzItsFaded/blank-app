import {clamp, flicker, hash, kf, lerp, noise, rgb, seg} from '../lib/math';
import {G, Lights, V, fog, layer, motes, put, shake, withCam} from '../lib/stage';
import {bricks, cobbles, grime, skyLayer, tree} from '../lib/paint';
import {blinkAt, drawHuman, drawScarf, idle, pose} from '../lib/human';
import {drawHead, face0} from '../lib/head';
import {limb} from '../lib/ik';
import {LAMP} from './street';

const Z = [9, 6.4, 4.6, 3.3, 2.35, 1.7], at = (x: number, y: number, z: number) => ({x: x / z, y: y / z}); // vanishing point = origin
const bg = () => layer('persp', -1500, -1300, 3000, 2400, 0.8, (c) => {
  skyLayer(c, -1500, -1300, 3000, 1400, 6); c.save(); c.beginPath(); c.moveTo(-1500, 1100); c.lineTo(-1500, 330); c.lineTo(-60, 26); c.lineTo(60, 26); c.lineTo(1500, 330); c.lineTo(1500, 1100); c.clip(); c.translate(0, 26); cobbles(c, -1500, 1500, 0, 1100, 14); c.restore();
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z0 = 9 / Math.pow(1.36, i), z1 = z0 / 1.36, x0 = (s * 760) / z0, x1 = (s * 760) / z1, h = 900 + hash(i, 8 + s) * 700, b = 300; // row of houses receding to fog
    c.save(); c.beginPath(); c.moveTo(x0, b / z0); c.lineTo(x0, -h / z0); c.lineTo(x1, -h / z1); c.lineTo(x1, b / z1); c.closePath(); c.fillStyle = rgb([78 + i * 3, 82 + i * 2, 90].map((v) => v * (0.8 + hash(i, s + 5) * 0.4))); c.fill(); c.clip(); c.strokeStyle = '#0b0c12'; c.lineWidth = 2.4; for (let q = 0; q < 26; q++) { c.beginPath(); c.moveTo(x0, (b - q * 62) / z0); c.lineTo(x1, (b - q * 62) / z1); c.globalAlpha = 0.35; c.stroke(); } c.globalAlpha = 1;
    for (let fl = 0; fl < 5; fl++) for (const k of [0.2, 0.6]) { const zz = (v: number) => lerp(1 / z0, 1 / z1, v), a = zz(k), e = zz(k + 0.24), y = b - 260 - fl * 260; c.beginPath(); c.moveTo(s * 760 * a, y * a); c.lineTo(s * 760 * a, (y - 150) * a); c.lineTo(s * 760 * e, (y - 150) * e); c.lineTo(s * 760 * e, y * e); c.closePath(); c.fillStyle = '#0c0e14'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#8a8e96'; c.stroke(); } c.restore(); c.strokeStyle = '#0a0b10'; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, b / z1); c.lineTo(x1, -h / z1); c.stroke(); }
  grime(c, -1500, -1300, 3000, 2400, 0.55, 3); tree(c, -640, 230, 220, 34, 41, '#14161b'); tree(c, 700, 250, 240, 38, 44, '#14161b');
}, 2.2);
/** SCENE 2: lamps die one by one behind him; each time, it is closer */
export const scene2 = (g: G) => {
  const {t, f, ctx} = g, cam = shake({x: 0, y: V(g, -40, -60), z: V(g, kf(t, [[0, 1], [5.5, 1.1]]), kf(t, [[0, 1.02], [5.5, 1.12]]))}, t, 4, seg(t, 4.5, 4.9) * 3);
  withCam(g, cam, 1, (c) => put(c, bg()));
  const outAt = [0.9, 1.4, 1.9, 2.5, 3.1, 3.7], lit = (i: number) => (t < outAt[i] ? flicker(f, 20 + i, t > outAt[i] - 0.45 ? 0.6 : 0.05) : 0.0);
  const st = t < 1.35 ? -1 : t < 2.35 ? 0 : t < 3.05 ? 1 : t < 3.75 ? 2 : 3, fz = [7.6, 4.4, 2.7, 1.72][Math.max(0, st)], fx = [40, 190, 330, V(g, 430, 300)][Math.max(0, st)];
  fog(g, cam, 0, 460, 1, 0.6, 12, 2);
  const lamp = (i: number, s: number) => { const z = Z[i], a = at(s * 560, 300, z); return {...a, z}; };
  const fig = (c: CanvasRenderingContext2D) => { if (st < 0) return; const q = at(fx, 300, fz), S = 1.35 / fz; c.save(); c.translate(q.x, q.y); c.scale(S, S); drawHuman(c, pose(0, 0, -1, 214, {mut: 1, lean: 0.12, curve: 0.2, tilt: st > 1 ? 0.75 : 0.1, hl: {x: 14, y: 218}, hr: {x: -26, y: 214}, fl: {x: 16, y: 0}, fr: {x: -18, y: 0}, fingers: 0.24, look: {turn: 0, glint: st > 0 ? 0.9 : 0}}), {seed: 5, t}); c.restore(); };
  withCam(g, cam, 1, (c) => { for (let i = 0; i < Z.length; i++) { for (const s of [-1, 1]) { const a = lamp(i, s), S = 1 / a.z; c.save(); c.translate(a.x, a.y); c.scale(S, S); c.fillStyle = '#14161c'; c.fillRect(-7, -620, 14, 620); c.fillRect(-16, -40, 32, 40); c.beginPath(); c.moveTo(-34, -690); c.lineTo(0, -730); c.lineTo(34, -690); c.lineTo(18, -620); c.lineTo(-18, -620); c.fill(); c.fillStyle = lit(i) > 0.5 ? '#efecd8' : '#33363c'; c.beginPath(); c.moveTo(-24, -684); c.lineTo(24, -684); c.lineTo(14, -626); c.lineTo(-14, -626); c.fill(); c.restore(); } if (st >= 0 && fz < Z[i] && (i === Z.length - 1 || fz >= Z[i + 1])) fig(c); } if (fz >= Z[0]) fig(c); });
  fog(g, cam, 170, 460, 1.05, 0.5, 26, 1);
  const L = new Lights(g, cam, [44, 53, 70]); L.point(0, 0, 520, [132, 150, 178], 1.1); for (let i = 0; i < Z.length; i++) for (const s of [-1, 1]) { const a = lamp(i, s), S = 1 / a.z, q = lit(i); L.point(a.x, a.y - 640 * S, 900 * S, LAMP, 0.85 * q).halo(a.x, a.y - 655 * S, 330 * S, LAMP, 0.75 * q).point(a.x, a.y, 620 * S, LAMP, 0.6 * q, 0.4); }
  L.multiply().add(); motes(g, cam, 40, 0.28);
  // him, close
  const turn = kf(t, [[0, 0.1], [1.5, 0.05], [2.1, -0.28], [3, -0.18], [4.1, 0.05], [4.75, 0.8]]), fear = kf(t, [[0, 0.35], [1.2, 0.5], [3.2, 0.75], [4.2, 1]]), br = Math.sin(t * lerp(2.6, 7.5, fear)), R = V(g, 214, 214), X = V(g, -250, -105) + noise(t * 21, 4) * 2.4 * fear, Y = V(g, 12, 70) + br * 3 + noise(t * 23, 5) * 2 * fear;
  const lk = kf(t, [[0, 0.2], [0.5, 0.2], [0.65, -0.5], [1.4, -0.4], [1.55, 0.9], [2.8, 0.7], [2.95, -0.7], [3.7, -0.4], [3.85, 1], [5.5, 1]]), seed = 1 + (Math.floor(f / 4) % 4);
  withCam(g, cam, 1, (c) => {
    const ik = (s: number) => ({fill: '#8f9399', line: '#08080b', lw: 6, hi: 'rgba(230,236,242,.3)', seed: s});
    limb(c, [{x: X - 14, y: Y + R + 1500}, {x: X - 4, y: Y + R + 260}, {x: X, y: Y + R + 95 - br * 6}], 150, 190, ik(3), 0.4); for (const s of [1, -1]) limb(c, [{x: X + s * 190, y: Y + R + 1500}, {x: X + s * 158, y: Y + R + 330}, {x: X + s * 120, y: Y + R + 176 - br * 7}, {x: X + s * 20, y: Y + R + 142 - br * 7}], 60, 74, ik(4 + s), 0.45);
    limb(c, [{x: X, y: Y + R + 110}, {x: X + turn * 10, y: Y + R * 0.7}], 70, 62, ik(6)); drawScarf(c, {x: X, y: Y + R + 62 - br * 4}, 1, 0.12, t, 4, 0, undefined, 7.2);
    drawHead(c, X, Y, R, noise(t * 0.8, 7) * 0.05 + turn * 0.06, {...face0, turn, lx: lk, ly: kf(t, [[0, 0.8], [0.6, 0.7], [0.8, -0.1]]), fear, blink: Math.max(blinkAt(t, 9, 1.1), 0) * (t > 3.8 ? 0 : 1), mouth: kf(t, [[0, 0.1], [2.8, 0.25], [4.3, 1]]) * (0.8 + 0.2 * br)}, seed);
    for (let i = 0; i < 5; i++) { const k = (t * 0.22 + hash(i, 5)) % 1, sx = X + (i % 2 ? 1 : -1) * R * (0.62 + hash(i, 7) * 0.14), sy = Y - R * 0.55 + k * R * 1.1; c.globalAlpha = Math.sin(k * 3.14) * 0.8; c.fillStyle = '#e8eef4'; c.strokeStyle = '#15161c'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(sx, sy, 4.2, 7.5, 0, 0, 7); c.fill(); c.stroke(); } c.globalAlpha = 1;
    // breath in the cold
    const bp = (t * lerp(0.42, 1.1, fear)) % 1; for (let i = 0; i < 6; i++) { const r = 24 + bp * 90 + i * 9, q = c.createRadialGradient(X + 50 + bp * (90 + i * 22), Y + R * 0.66 - bp * 30 + (i % 3) * 14, 0, X + 50 + bp * (90 + i * 22), Y + R * 0.66 - bp * 30 + (i % 3) * 14, r); q.addColorStop(0, `rgba(190,202,216,${0.1 * (1 - bp)})`); q.addColorStop(1, 'rgba(190,202,216,0)'); c.fillStyle = q; c.fillRect(X - 200, Y - 300, 700, 800); }
  });
  // face light: weakens as each lamp dies
  const on = Z.reduce((a, _, i) => a + lit(i), 0) / Z.length, k = ctx.createLinearGradient(0, 0, g.W, 0), d = 0.2 + 0.5 * (1 - on); k.addColorStop(0, `rgba(4,6,12,${d * 0.55})`); k.addColorStop(0.45, `rgba(4,6,12,${clamp(d * 0.8)})`); k.addColorStop(1, 'rgba(4,6,12,0)'); ctx.fillStyle = k; ctx.fillRect(0, 0, g.W, g.H);
};
