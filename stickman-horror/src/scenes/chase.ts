import {clamp, flicker, hash, kf, lerp, noise, seg} from '../lib/math';
import {Ctx, G, Lights, V, black, fog, layer, motes, put, shake, soft, withCam} from '../lib/stage';
import {HOUSE, cobbles, facade, fence, lampPost, pavement, skyline, tree} from '../lib/paint';
import {drawHuman, idle, lerpPose, pose, run, walk, castShadow} from '../lib/human';
import {drawCrawler, jerk, snap, twitch} from '../lib/creature';
import {drawBackHead, drawHead, face0} from '../lib/head';
import {hand} from '../lib/ik';
import {CRIM, LAMP, houseL, px, skyL, watcher, windowInside} from './street';

const row = (n: number) => layer('run' + n, n * 2400 - 1000, -1180, 2404, 1190, 1, (c) => { let x = n * 2400 - 1000, i = 0; const w: any[] = []; while (x < n * 2400 + 1399) { const ww = i === 5 ? n * 2400 + 1400 - x : 360 + hash(i, n + 3) * 90; w.push(...facade(c, x, ww, 860 + hash(i, n + 9) * 260, -60, 13 + n * 6 + i)); x += ww; i++; if (i > 5) break; } return w; });
const gnd = (n: number) => layer('rgnd' + n, n * 2400 - 1000, -70, 2404, 900, 0.9, (c) => { pavement(c, n * 2400 - 1000, n * 2400 + 1410, -66, 44, 3 + n); cobbles(c, n * 2400 - 1000, n * 2400 + 1410, -22, 830, 5 + n); });
const far = () => layer('rfar', -900, -1200, 4200, 1260, 0.5, (c) => skyline(c, -900, 3300, 0, 14, '#3a424d', 1.15), 1.6);
const fore = (n: number) => layer('rfore' + n, n * 2000 - 1000, -900, 2000, 1500, 0.5, (c) => { const x = n * 2000 - 1000; tree(c, x + 420, 660, 175, 46, 50 + n, '#040508', 'rgba(50,60,72,.2)'); fence(c, x + 760, x + 1650, 600, 230, '#040508', 62); }, 4);

const X = (t: number) => 585 * t - 150 * seg(t, 3.55, 4.6);
/** SCENE 3: the run */
export const scene3 = (g: G) => {
  const {t, f} = g, x = X(t), jt = jerk(t, 14), gap = kf(jt, [[0, 1350], [1.6, 980], [3.5, V(g, 760, 640)], [4.6, V(g, 430, 400)], [7, V(g, 395, 345)]]), hit = seg(t, 3.55, 3.7) * (1 - seg(t, 3.8, 4.4)) * 9;
  const cam = shake({x: x + V(g, kf(t, [[0, 120], [2.5, -210], [7, -190]]), kf(t, [[0, 60], [2.5, -120], [7, -170]])), y: V(g, -215, -220), z: V(g, kf(t, [[0, 1.02], [3.4, 1.05], [4.2, 1.2], [7, 1.12]]), kf(t, [[0, 1.12], [4.2, 1.28], [7, 1.2]])), r: Math.sin(t * 10.6) * 0.004}, t, 7, hit + 1.5);
  withCam(g, cam, 0.06, (c) => put(c, skyL())); withCam(g, cam, 0.32, (c) => put(c, far())); fog(g, cam, -260, 640, 0.45, 0.75, 10, 2);
  const lamps: number[] = []; for (let i = -1; i < 8; i++) lamps.push(i * 860 + 260); const lit = (i: number) => (lamps[i] < x - 330 ? 0.08 + 0.75 * clamp(1 - (x - 330 - lamps[i]) / 200) * flicker(f, i, 0.7) : flicker(f, 40 + i, 0.1));
  withCam(g, cam, 0.9, (c) => {
    const view = g.W / cam.z / 2 + 200, cx = cam.x * 0.9;
    for (const n of [0, 1, 2]) { if (Math.abs(n * 2400 + 200 - cx) > 1200 + view) continue; const l = row(n); (l.data as any[]).forEach((q, i) => { if (Math.abs(q.x - cx) > view) return; const live = hash(i, n + 77) > 0.42, red = hash(i, n + 78) > 0.72, rel = clamp((x * 0.9 + cam.x * 0 - q.x) / 260, -1, 1), wake = seg(x - (q.x - 0) / 0.9 + 420, 0, 90);
      windowInside(c, q, red ? CRIM : [86, 96, 108], live ? 0.12 + 0.68 * wake * flicker(f, i + 60, 0.15) : 0.1, live ? (k) => { const hx = q.x + 46 + noise(t + i, 4) * 3, hy = q.y + 70 + (1 - wake) * 60; k.fillStyle = '#040408'; k.beginPath(); k.ellipse(hx, hy + 92, 30, 56, 0, 0, 7); k.fill(); drawHead(k, hx + rel * 12, hy, 24, rel * -0.35 + (hash(i, 9) > 0.6 ? snap(t, i, 3) * 0.5 : 0), {...face0, mut: 1, turn: rel}, 3, '#040408'); if (hash(i, 12) > 0.5) hand(k, {x: hx - rel * 26, y: hy + 40}, -1.57, 38, 0.32, 0.05, {fill: '', line: '', lw: 0, seed: 1, sil: '#040408'}, 5); } : undefined); }); put(c, l); }
  });
  fog(g, cam, -120, 400, 0.95, 0.4, -30, 1); withCam(g, cam, 1, (c) => { for (const n of [0, 1, 2]) if (Math.abs(n * 2400 + 200 - cam.x) < 1200 + g.W / cam.z / 2 + 60) put(c, gnd(n)); });
  const stum = seg(t, 3.55, 3.78) * (1 - seg(t, 4.0, 4.5)), rn = run(x, t, {panic: 0.4 + 0.6 * seg(t, 2, 4)}), back = seg(t, 2.3, 2.6) * (1 - seg(t, 3.3, 3.5)) + seg(t, 5.4, 5.65) * (1 - seg(t, 6.3, 6.5));
  let p = pose(x, 0, 1, rn.hip, {...rn.l, tilt: (rn.l.tilt ?? 0) - back * 0.12, look: {turn: lerp(0.62, -0.72, back), lx: -back, fear: 0.95, mouth: 0.75 + 0.25 * Math.sin(t * 13)}});
  const down = pose(x, 0, 1, 74, {lean: 1.05, curve: 0.15, tilt: -0.5, fl: {x: 38, y: 0}, fr: {x: -84, y: -6}, fra: 1.1, hl: {x: 34, y: 88}, hr: {x: -30, y: 40}, look: {turn: 0.6, fear: 1, mouth: 1, ly: 1}}); p = lerpPose(p, down, stum);
  const cr = X(jt) - gap, seed = 1 + (Math.floor(f / 4) % 5), beast = (c: Ctx, sil?: string) => drawCrawler(c, {x: cr, y: -14, face: 1, up: 1, d: cr * 1.0, t, s: 1.18, seed, sil, headRot: twitch(t, 4) * 1.5 + (t > 5.2 && t < 5.75 ? Math.PI : 0), look: {jaw: 0.25 + 0.6 * seg(t, 4.4, 6.5) + 0.12 * snap(t, 7, 9), glint: 0.9, turn: 0.35}});
  soft(g, 0.6, 4, (s) => withCam(g, cam, 1, () => { s.save(); s.translate(0, 4); s.transform(1, 0, 0.5, -0.3, 0, 0); beast(s, '#020204'); s.restore(); }, s));
  withCam(g, cam, 1, (c) => { lamps.forEach((l) => lampPost(c, l, -40)); beast(c); drawHuman(c, p, {seed, t, wind: 1 - stum * 0.4, floor: 0});
    if (stum > 0.2) for (let i = 0; i < 12; i++) { const k = clamp((t - 3.62) / 0.6), a = -hash(i, 3) * 3.1; c.fillStyle = `rgba(190,204,218,${0.7 * (1 - k)})`; c.beginPath(); c.arc(X(3.65) + 60 + Math.cos(a) * 120 * k * (0.4 + hash(i, 4)), Math.sin(a) * 90 * k + 90 * k * k, 3.4, 0, 7); c.fill(); } });
  fog(g, cam, 50, 330, 1.2, 0.34, -50, 3);
  const L = new Lights(g, cam, [50, 60, 80]); lamps.forEach((l, i) => { const q = lit(i); if (Math.abs(l - cam.x) < 1900) L.point(l, -610, 720, LAMP, 0.85 * q).point(l, 10, 600, LAMP, 0.8 * q, 0.5).beam([[l - 22, -570], [l + 22, -570], [l + 380, 130], [l - 380, 130]], LAMP, 0.5 * q).halo(l, -600, 200, LAMP, 0.8 * q).halo(l, 120, 150, LAMP, 0.1 * q, 2); });
  L.point(x + 20, -170, 430, [150, 162, 182], 0.55).point(cr + 60, -160, 460, [176, 84, 84], 1.15 * seg(t, 1, 3)); L.multiply().add();
  withCam(g, cam, 1.6, (c) => { for (const n of [0, 1, 2, 3]) put(c, fore(n)); }); motes(g, cam, 70, 0.32);
};

const yard = () => layer('yard', -1700, -70, 3400, 1000, 0.9, (c) => { cobbles(c, -1700, 1700, -3, 900, 23); });
const yardT = () => layer('yardT', -1500, -1500, 3000, 1510, 0.8, (c) => { tree(c, -820, 0, 330, 62, 61, '#191c22'); tree(c, 790, 0, 300, 56, 67, '#191c22'); fence(c, -1500, -470, -4, 170, '#15181d'); fence(c, 480, 1500, -4, 170, '#15181d'); });
export const doorLeaf = (c: Ctx, x: number, y: number, w: number, h: number, open: number, dir = 1) => { const co = Math.cos(open * 1.35), s = Math.sin(open * 1.35), fx = dir > 0 ? x + w * co : x + w - w * co, hx = dir > 0 ? x : x + w, a = 26 * s, b = 44 * s; c.beginPath(); c.moveTo(hx, y); c.lineTo(fx, y - a); c.lineTo(fx, y + h + b); c.lineTo(hx, y + h); c.closePath(); c.fillStyle = '#5b5c63'; c.fill(); c.strokeStyle = '#0a0b10'; c.lineWidth = 4; c.stroke(); c.lineWidth = 2.4; for (const [u, v0, v1] of [[0, 0.06, 0.42], [1, 0.06, 0.42], [0, 0.52, 0.92], [1, 0.52, 0.92]]) { const P = (k: number, v: number) => [lerp(hx, fx, k), lerp(lerp(y, y - a, k), lerp(y + h, y + h + b, k), v)] as const; const k0 = 0.12 + u * 0.42, k1 = k0 + 0.34; c.beginPath(); c.moveTo(...P(k0, v0)); c.lineTo(...P(k1, v0)); c.lineTo(...P(k1, v1)); c.lineTo(...P(k0, v1)); c.closePath(); c.fillStyle = 'rgba(10,11,16,.28)'; c.fill(); c.stroke(); } const kx = lerp(hx, fx, 0.88), ky = lerp(y, y + h, 0.53); c.beginPath(); c.arc(kx, ky, 6, 0, 7); c.fillStyle = '#b9b7a8'; c.fill(); c.stroke(); };
/** SCENE 4: the house takes him in, and something watches it happen */
export const scene4 = (g: G) => {
  const {t, f} = g, T = 2.35, D = HOUSE.door, rx = Math.min(-1150 + 560 * t, 150), ground = (x: number) => (x < 40 ? 0 : x < 78 ? -20 : -40), slam = t > 3.75 ? Math.exp(-(t - 3.75) * 7) * 13 : 0;
  const cam = shake({x: V(g, kf(t, [[0, -260], [2.4, -60], [6.5, 30]]), kf(t, [[0, -560], [2.3, -20], [6.5, 20]])), y: V(g, kf(t, [[0, -430], [6.5, -520]]), -520), z: V(g, kf(t, [[0, 0.92], [6.5, 0.84]]), kf(t, [[0, 1.02], [6.5, 0.92]])), r: -0.012}, t, 5, slam);
  withCam(g, cam, 0.06, (c) => put(c, skyL())); withCam(g, cam, 0.4, (c) => { c.save(); c.translate(-900, 0); put(c, far()); c.restore(); }); fog(g, cam, -330, 820, 0.5, 0.8, 12, 2);
  const open = seg(t, T, T + 0.3) * (1 - seg(t, 3.55, 3.75, (k) => clamp(k) ** 2)), wy = kf(t, [[0, -150], [1.2, -150], [2.2, -230]]);
  withCam(g, cam, 1, (c) => {
    windowInside(c, HOUSE.win, CRIM, 0.62 * flicker(f, 4, 0.1), (k) => { if (t < 3.6) watcher(k, wy, -40, t, {hand: seg(t, 1.3, 2), tilt: kf(t, [[0, 0], [2, 0.3]]), face: t < 1.6 ? -1 : 1, sil: '#060305'}); });
    houseL().data.forEach((q: any, i: number) => windowInside(c, q, [40, 48, 60], 0.8, i && t > 4.3 ? (k) => watcher(k, q.x + 70, q.y + 330, t, {hand: 0, tilt: t > 5 ? 0.8 : 0, sil: '#020204', s: 0.75}) : undefined));
    c.fillStyle = '#030306'; c.fillRect(D.x - 2, D.y - 2, D.w + 4, D.h + 4);
    if (t > T + 0.55 && open > 0.01) { const k = seg(t, T + 0.55, T + 1.15); c.save(); c.beginPath(); c.rect(D.x, D.y, D.w, D.h); c.clip(); const w = walk(t * 150, t); c.translate(195, -40); c.scale(1 - k * 0.1, 1 - k * 0.1); drawHuman(c, pose(lerp(-40, 0, k), -k * 10, 1, w.hip, {...w.l, look: {back: true}}), {seed: 2, back: true, t}); c.fillStyle = `rgba(3,3,6,${k})`; c.fillRect(-100, -400, 200, 420); c.restore(); }
    put(c, houseL()); if (open < 0.99 || t > 3.5) { c.save(); c.beginPath(); c.rect(D.x, D.y, D.w, D.h); c.clip(); doorLeaf(c, D.x, D.y, D.w, D.h, open, -1); c.restore(); }
    put(c, yard()); put(c, yardT());
    if (t < T + 0.6) { const st = seg(t, T - 0.05, T + 0.15), r = run(rx, t, {panic: 1}), gy = ground(rx); let p = pose(rx, gy, 1, r.hip, {...r.l, look: {turn: 0.62, fear: 1, mouth: 0.8}}); p.fl.y += ground(p.fl.x) - gy; p.fr.y += ground(p.fr.x) - gy; const i = idle(t, 1), pull = seg(t, T, T + 0.3); p = lerpPose(p, pose(rx, gy, 1, 116, {...i.l, lean: 0.2 - pull * 0.3, hl: {x: 62 - pull * 14, y: 28}, hr: {x: 58 - pull * 14, y: 40}, fr: {x: -34, y: 0}, look: {turn: t > T + 0.32 ? -0.7 : 0.62, fear: 1, mouth: 0.8}}), st); drawHuman(c, p, {seed: 1 + (Math.floor(f / 4) % 5), t, wind: 1 - st * 0.7, floor: gy}); }
  });
  fog(g, cam, -30, 420, 1.1, 0.5, 34, 1); fog(g, cam, 120, 460, 1.3, 0.45, 50, 3);
  const w = 0.62 * flicker(f, 4, 0.1); new Lights(g, cam, [40, 49, 66]).point(-620, -900, 1500, [150, 168, 196], 0.85).point(700, -500, 1300, [130, 146, 172], 0.5).point(rx, -160, 360, [170, 180, 198], 0.5).point(-210, -310, 520, [240, 78, 72], 0.85 * w).halo(-210, -310, 360, [150, 18, 24], 0.45 * w).beam([[-320, -300], [-100, -300], [30, 130], [-520, 130]], [190, 40, 44], 0.5 * w).point(200, -470, 520, LAMP, 0.55 * flicker(f, 8, 0.2)).halo(200, -398, 90, LAMP, 0.5 * flicker(f, 8, 0.2)).multiply().add();
  // over its shoulder
  const e = seg(jerk(t, 11), 4.15, 5.5); if (e > 0) { const c = g.ctx, u = V(g, 1, 0.92), bx = V(g, g.W * 0.2, g.W * 0.26), by = g.H + V(g, 560, 560) * (1 - e) - V(g, 330, 470) * u, tilt = (t > 5.45 ? 0.85 : 0) + twitch(t, 2) * 0.2; c.save(); c.translate(bx, by); c.scale(u, u); const S = {fill: '#07080c', line: '#010103', lw: 5, seed: 3 + (Math.floor(f / 5) % 3), hi: 'rgba(120,138,160,.33)'};
    drawCrawlerBack(c, S, tilt, t); c.restore(); }
  motes(g, cam, 60, 0.3); black(g, seg(t, 6.3, 6.5));
};
import {limb} from '../lib/ik';
import {drawScarf} from '../lib/human';
const drawCrawlerBack = (c: Ctx, S: any, tilt: number, t: number) => {
  limb(c, [{x: 30, y: 900}, {x: 10, y: 560}, {x: 0, y: 300}], 250, 260, S, 0.4); limb(c, [{x: 330, y: 900}, {x: 372, y: 560}, {x: 30, y: 262}], 66, 100, S, 0.24, 0.4); limb(c, [{x: -330, y: 900}, {x: -352, y: 540}, {x: -30, y: 262}], 66, 100, S, 0.24, 0.4);
  limb(c, [{x: 0, y: 330}, {x: 24, y: 180}, {x: tilt * 40, y: 60}], 66, 54, S, 0.4, 0.3); drawScarf(c, {x: 8, y: 236}, 1, 0.35, t, 6, 0.4, undefined, 7); drawBackHead(c, tilt * 60, 0, 132, tilt, S.seed);
};
