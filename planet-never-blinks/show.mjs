// THE PLANET THAT NEVER BLINKS: every shot, move and expression. Scene windows follow the script exactly.
import fs from 'fs';
import { HUM, hash } from './cast.mjs'; import { clamp } from './toon.mjs';
const V = JSON.parse(fs.readFileSync(new URL('./build/voice.json', import.meta.url)));
const { sin, cos, PI, max, min, abs, floor } = Math;
export const FPS = 24, VILL = Array.from({ length: 10 }, (_, i) => 'v' + i), ET = ['elder', 'young', ...VILL], MEN = ['daniel'], IDS = [...MEN, ...ET];
const tracks = {}; export const cams = [], sfx = [], says = [], scenes = [], fx = []; let T = 0;
const key = (w, k, v, dt = 0, d = .16) => ((tracks[w] ??= {})[k] ??= []).push({ t: T + dt, v, d }), EASE = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
export function val(w, k, t, def) { const a = tracks[w]?.[k]; if (!a) return def; let i = -1; for (let j = 0; j < a.length; j++) if (a[j].t <= t + 1e-6 && (i < 0 || a[j].t >= a[i].t)) i = j; if (i < 0) return def; const q = a[i]; if (typeof q.v !== 'number' || !q.d || t >= q.t + q.d) return q.v; const f = i ? val(w, k, q.t - 1e-4, def) : def; return typeof f === 'number' ? f + (q.v - f) * EASE((t - q.t) / q.d) : q.v; }
const E = { neutral: { smile: .2, brow: 0, raise: 0, skew: 0, lid: .12, low: 0, eye: 1, pupil: 1, gape: 0, tilt: 0, sweat: 0 }, happy: { smile: .9, raise: .5, lid: .04 }, eager: { smile: 1, raise: .7, lid: .05, brow: .3 }, shock: { eye: 1.28, pupil: .5, raise: 1.3, lid: 0, gape: .8 }, scream: { eye: 1.38, pupil: .38, raise: 1.5, brow: -.4, lid: 0, gape: 1.25, sweat: 1 }, worry: { smile: -.7, brow: -.8, raise: .6, lid: .03, eye: 1.08, pupil: .8, sweat: 1 }, sus: { smile: -.3, brow: .6, lid: .35, skew: 1 }, brave: { smile: -.1, brow: .9, raise: -.1, lid: .15 }, sly: { smile: .8, brow: .6, lid: .25, skew: .8 }, strain: { smile: -.6, brow: .8, lid: .4, gape: .5, sweat: 1 }, deadpan: { smile: -.4, brow: .2, lid: .45 } };
const face = (w, n, dt = 0) => { for (const q of [w].flat()) for (const [k, v] of Object.entries({ ...E.neutral, ...E[n] })) key(q, k, v, dt, .12); };
const HANDS = { rest: [[-.3, 1.6, 'relax'], [.3, 1.6, 'relax']], guard: [[-.1, .3, 'fist', 1], [.2, .2, 'fist', 1]], flex: [[-1.1, -.5, 'fist'], [1.1, -.5, 'fist']], up: [[-.8, -1.4, 'fist'], [.8, -1.4, 'fist']], open: [[-1.05, .2, 'open'], [1.05, .2, 'open']], reach: [[-.3, 1.58, 'relax'], [1.45, .25, 'open', 1]], grab: [[.9, .15, 'open', 1], [1.4, .05, 'open', 1]], lift: [[-.5, -1.7, 'open'], [.5, -1.7, 'open']], cheeks: [[-.12, -.72, 'flat', 1], [.12, -.72, 'flat', 1]], point: [[-.3, 1.58, 'relax'], [1.35, -.2, 'point']], mic: [[-.3, 1.6, 'relax'], [.05, -.02, 'fist', 1, 1]], belt: [[-.55, .9, 'fist'], [1.35, -1.25, 'fist', 1, 2]], shades: [[-.3, 1.6, 'relax'], [.2, -.95, 'fist', 1]], press: [[-.3, 1.6, 'relax'], [1.25, .7, 'flat', 1]], hips: [[-.55, .9, 'fist'], [.55, .9, 'fist']] };
const hands = (ws, n, dt = 0, d = .3) => { for (const w of [ws].flat()) { const h = HANDS[n], L = HUM[w].arm; for (const [s, i] of [['L', 0], ['R', 1]]) { const p = w + s; key(p, 'x', h[i][0] * L, dt, d); key(p, 'y', h[i][1] * L, dt, d); key(p, 'h', h[i][2], dt + d * .4); key(p, 'over', h[i][3] || 0, dt); key(p, 'pr', h[i][4] || 0, dt, 0); } } };
E.scream.smile = -.5; E.shock.smile = -.4;
const AK = ['hLx', 'hLy', 'hRx', 'hRy'];
const place = (w, x, y = 1450, s = .85, o = {}) => { for (const [k, v] of Object.entries({ on: 1, x, y, s, rot: 0, jump: 0, crouch: 0, lean: 0, a: 1, ly: 0, look: null, turn: 0, tilt: 0, z: 0, eye: 1, black: 0, ...o })) key(w, k, v, 0, 0); if (MEN.includes(w)) { hands(w, 'rest', 0, 0); face(w, 'neutral'); key(w, 'eye', o.eye ?? 1, .001, 0); } else AK.forEach((k, j) => key(w, k, [-112, -158, 112, -158][j], 0, 0)); };
const limbs = (w, q, dt = 0, d = .4) => AK.forEach((k, j) => key(w, k, q[j], dt, d));
const clear = () => IDS.forEach(w => key(w, 'on', 0, 0, 0)), look = (ws, x, dt = 0) => [ws].flat().forEach(w => key(w, 'look', x, dt, .14)), S = (k, dt = 0, g = 1) => sfx.push({ k, t: T + dt, g }), set = (k, v, dt = 0, d = 0) => key('set', k, v, dt, d), mv = (w, k, v, dt = 0, d = .4) => key(w, k, v, dt, d);
const cut = (x, y, z, o = {}) => cams.push({ t: T, x, y, z, drift: .02, ...o }), shot = (k, o = {}) => cams.push({ t: T, shot: k, o }), wide = (o = {}) => cut(540, 960, 1.0, o);
const HEAD = { daniel: -606, elder: -628, young: -540 };
const hy = w => val(w, 'y', T, 1450) + (HEAD[w] ?? -628) * val(w, 's', T, 1);
const cu = (w, z = 1.9, o = {}) => cut(val(w, 'x', T, 540) + (o.dx || 0), hy(w) + (o.dy ?? 90), z, o);
const scene = (k, o = {}) => scenes.push({ t: T, k, ...o }), F = (k, d, o = {}, dt = 0) => fx.push({ k, t: T + dt, d, ...o });
const wait = s => { T += s; }, to = t => { if (T > t + 1e-3) throw new Error(`overrun: at ${T.toFixed(2)}, wanted ${t}`); T = t; };
function say(id, o = {}) { const v = V[id], w = v.who; says.push({ id, who: w, t: T, end: T + v.dur, v }); if (o.face) face(w, o.face); if (o.hands) hands(w, o.hands); if (!o.over) T += v.dur + (o.gap ?? .25); return v.dur; }

// ===== 1. CRASH LANDING 0:00 =====
scene('cockpit'); S('drone'); S('ship'); shot('fall'); S('rumble', .4); S('riser', 1.5); S('bigslam', 3.1); wait(4.6);
S('alarm'); set('alarm', 1); place('daniel', 540, 1810, 1.16, { tilt: .4 }); face('daniel', 'deadpan'); key('daniel', 'lid', 1); key('daniel', 'tilt', .42); cut(540, 1090, 1.15, { drift: .03 }); say('co1', { gap: .2 });
key('daniel', 'tilt', 0, 0, .7); key('daniel', 'lid', .1, .4, .3); S('step1', .3, .5); wait(.9); face('daniel', 'worry'); look('daniel', 900); wait(.5); look('daniel', 150, 0); wait(.5); look('daniel', 540);
cu('daniel', 1.9); say('da1', { face: 'worry', hands: 'cheeks', gap: .5 }); S('stop'); S('dread');
shot('pov', { push: .05 }); wait(2.6); shot('pov', { push: .09, near: .6 }); S('pulse', .2); wait(1.7); shot('pov', { push: .05, near: 1.25 }); S('sting'); wait(1.6);
clear(); place('daniel', 540, 1810, 1.16); face('daniel', 'scream'); cu('daniel', 2.2, { dy: 70, drift: .04 }); S('pulse'); wait(1.4); shot('pov', { push: .12, near: 1.5 }); S('pulse'); S('pulse', .9); to(20);

// ===== 2. THE WELCOME 0:20 =====
const ROW = [[120, 1440, .68], [330, 1330, .56], [770, 1340, .58], [960, 1450, .7], [220, 1700, .86], [860, 1720, .88], [545, 1290, .48]];
const village = () => ROW.forEach(([x, y, s], i) => place('v' + i, x, y, s));
scene('village'); clear(); S('stop'); S('drone'); S('hum'); village(); ROW.forEach((_, i) => { key('v' + i, 'turn', i % 2 ? .7 : -.7, 0, 0); for (let k = 0; k < 4; k++) { limbs('v' + i, i % 2 ? [-60, -300, 70, -260 - (k % 2) * 90] : [-70, -260 - (k % 2) * 90, 60, -300], .2 + k * .5 + i * .07, .4); } });
place('daniel', 540, 2250, .95); mv('daniel', 'y', 1860, 0, 2.2); S('steps', .1); wide({ drift: .03 }); wait(2.6);
S('stop'); ROW.forEach((_, i) => { mv('v' + i, 'turn', 0, 0, .12); limbs('v' + i, [-112, -158, 112, -158], 0, .12); }); S('beep', 0, .5); S('sting', .15, .5); cut(540, 1120, 1.12, { drift: .05 }); wait(1.6);
cu('daniel', 1.9); face('daniel', 'worry'); look('daniel', 100); look('daniel', 1000, .6); wait(1.2);
S('drone'); S('dread', 0, .6); mv('v5', 'x', 1040, 0, 1.2); mv('v4', 'x', 40, 0, 1.2); mv('daniel', 'x', 360, 0, .01); mv('daniel', 'y', 1760, 0, .01); face('daniel', 'worry'); place('elder', 700, 1300, .55); mv('elder', 'y', 1700, 0, 2.6); mv('elder', 's', .9, 0, 2.6); look('daniel', 700); S('step1', .3, .6); S('step1', 1.1, .6); S('step1', 1.9, .6); cut(540, 1180, 1.15); wait(2.7);
cu('elder', 1.6, { dy: 60 }); limbs('elder', [-220, -330, 112, -158], .2, .6); say('el1', { gap: .25 });
cu('daniel', 2.0, { dx: 40 }); say('da2', { face: 'worry', hands: 'open', gap: .2 });
limbs('elder', [-112, -158, 112, -158]); cu('elder', 2.05, { dy: 20, drift: .05 }); say('el2', { gap: .45 });
cut(540, 1150, 1.08, { drift: .03 }); ROW.forEach((_, i) => mv('v' + i, 'tilt', .36, .5, .18)); mv('elder', 'tilt', .36, .5, .18); S('creak', .5); S('bones', .5); hands('daniel', 'guard', .8); face('daniel', 'shock', .6); to(40);

// ===== 3. SOMETHING ISN'T RIGHT 0:40 =====
scene('bighut'); clear(); S('stop'); S('drone'); place('elder', 300, 1640, .74); place('daniel', 800, 1700, .8); face('daniel', 'worry'); look('daniel', 300); limbs('elder', [-150, -300, 190, -420], .2, .7); place('v0', 110, 1500, .6); place('v3', 980, 1520, .6); wide({ drift: .04 }); wait(1.4); mv('daniel', 'x', 560, 0, 1.2); mv('daniel', 'y', 1380, 0, 1.2); mv('daniel', 's', .45, 0, 1.2); mv('daniel', 'a', 0, 1.0, .3); S('steps'); wait(1.5);
scene('hut'); clear(); S('stop'); S('drone'); place('daniel', 500, 1660, 1.0); face('daniel', 'worry'); look('daniel', 850); S('static', 0, .7); hands('daniel', 'reach', .1); cut(620, 1230, 1.3); wait(.5);
cu('daniel', 1.8, { dx: 60 }); say('da3', { face: 'scream', gap: .35 }); S('static'); hands('daniel', 'rest'); cut(850, 1200, 2.4, { drift: .05 }); wait(.9); say('ra1', { gap: .35 });
S('stop'); S('dread'); face('daniel', 'shock'); cu('daniel', 2.1); wait(1.0); look('daniel', 540); key('daniel', 'ly', -.5); wait(.5);
shot('window', { arrive: 1 }); S('sting', 0, .7); S('hum'); wait(2.8);
shot('window', { close: 1 }); S('whoosh', .15); S('slam', 1.05, .35); wait(1.6);
clear(); place('daniel', 540, 1660, 1.05); face('daniel', 'strain'); cu('daniel', 2.0); key('daniel', 'lid', .9); key('daniel', 'lid', .05, .7, .15); wait(1.1);
shot('window', { curtain: 1, eyes: 1 }); S('pulse', .3); S('pulse', 1.2); S('whisper', .4, .5); S('riser', 2.0, .6); to(60);

// ===== 4. THE OBSERVATORY 1:00 =====
scene('obs'); clear(); S('stop'); S('drone'); S('machine'); shot('tower'); S('steps', .2); wait(2.2);
shot('screens', { kind: 'planets' }); S('glitch', 0, .6); wait(1.9);
shot('screens', { kind: 'bedroom' }); S('beep'); wait(2.3);
shot('screens', { kind: 'ship' }); S('beep'); S('ship', 0, .35); wait(1.8);
shot('screens', { kind: 'morph' }); S('dread', 0, .7); for (let i = 0; i < 4; i++) S('vanish', i * .85, .45); wait(3.9);
place('daniel', 420, 1780, 1.0); face('daniel', 'shock'); cu('daniel', 1.8); say('da4', { face: 'shock', hands: 'cheeks', gap: .4 });
to(76.2); place('young', 830, 1770, .9, { a: 0 }); mv('young', 'a', 1, 0, .1); S('jumpscare', 0, .55); cut(610, 1200, 1.3, { shakeAt: 0, shakeD: .6, shakeA: 20 }); face('daniel', 'scream'); look('daniel', 900, .25); wait(.9);
cu('young', 2.0, { dy: 50 }); say('yo1', { gap: .3 }); to(80);

// ===== 5. THE PLANET IS ALIVE 1:20 =====
clear(); S('stop'); S('drone'); S('hum'); place('daniel', 300, 1780, .98); place('young', 760, 1770, .95); face('daniel', 'worry'); look('daniel', 760); mv('young', 'turn', -.6, 0, .01);
shot('hive'); S('chime', 0, .5); say('yo2', { gap: .35 });
cu('young', 1.75, { dy: 80 }); limbs('young', [-200, -330, 200, -330], .2, .7); say('yo3', { gap: .3 });
cu('daniel', 2.0); say('da5', { face: 'worry', gap: .25 });
limbs('young', [-112, -158, 112, -158]); shot('screens', { kind: 'dark' }); S('whoosh', 0, .5); wait(.9); say('yo4', { gap: .6 });
S('stop'); S('riser', 0); S('glitch', .2); shot('screens', { kind: 'faces', black: 1 }); S('sting', .7); wait(1.1); say('cv1', { gap: .3 }); wait(1.0);
clear(); place('daniel', 540, 1780, 1.05); face('daniel', 'scream'); hands('daniel', 'cheeks', 0, .15); cu('daniel', 2.1, { drift: .06 }); S('pulse'); to(99.3); mv('daniel', 'x', -400, 0, .7); S('whoosh'); to(100);

// ===== 6. ESCAPE THROUGH DARKNESS 1:40 =====
scene('run'); clear(); S('stop'); S('chase'); place('daniel', -140, 1760, 1.0); face('daniel', 'strain'); mv('daniel', 'x', 1240, 0, 2.5); S('steps'); S('steps', 1.2); wide(); wait(2.5);
scene('cockpit'); clear(); set('alarm', 0); set('cabdark', 0); place('daniel', 540, 1810, 1.16); face('daniel', 'brave'); hands('daniel', 'press', .1); S('beep', .3); S('beep', .55); S('surge', .6, .5); cut(560, 1200, 1.2); wait(1.7);
scene('ext'); clear(); S('stop'); S('dread'); set('lamps', 1); const RING = [[90, 1500, .6], [990, 1500, .62], [200, 1360, .5], [880, 1350, .5], [40, 1760, .78], [1040, 1770, .8], [290, 1880, .74], [800, 1900, .74], [330, 1270, .4], [750, 1270, .4]];
RING.forEach(([x, y, s], i) => { const from = x < 540 ? -200 : 1280; place('v' + i, from, y, s, { a: 0 }); mv('v' + i, 'x', x, .1 + i * .18, 2.4); mv('v' + i, 'a', 1, .1 + i * .18, .5); }); wide({ drift: .03 }); S('steps', .3, .5); wait(4.4);
cut(330, 1450, 2.0, { drift: .06 }); S('hum'); wait(1.4);
scene('cockpit'); set('cabdark', 0); clear(); place('daniel', 540, 1810, 1.16); face('daniel', 'strain'); hands('daniel', 'press', .1); cut(700, 1300, 1.5); S('beep', .35); wait(.9);
scene('ext'); clear(); RING.forEach(([x, y, s], i) => place('v' + i, x, y, s)); wide(); S('stop'); set('lamps', 0, .25, .05); S('powerdown', .25); wait(2.2);
scene('cockpit'); set('cabdark', 1); clear(); place('daniel', 540, 1810, 1.16); face('daniel', 'brave'); cut(540, 1120, 1.25); say('co2', { gap: .2 }); hands('daniel', 'press', 0, .2); S('beep'); S('rumble', .2); wait(.5);
scene('ext'); clear(); RING.forEach(([x, y, s], i) => place('v' + i, x, y, s)); S('drone'); S('whisper', 0, .8); S('whisper', 1.4, .6); say('wh1', { over: 1 }); cut(540, 1300, 1.25, { drift: .04 }); wait(1.2); cut(250, 1420, 2.3, { drift: .05 }); say('al1', { gap: .3 }); wide({ drift: .03 }); RING.forEach((_, i) => { limbs('v' + i, [-150, -420, 150, -420], 0, 1.4); mv('v' + i, 'tilt', (i % 2 ? -1 : 1) * .2, .2, 1.0); }); S('riser', .2); to(120);

// ===== 7. THE GIANT EYE 2:00 =====
clear(); S('stop'); S('ship'); S('surge', .3); shot('launch'); S('rumble', .5); wait(3.8);
S('drone'); shot('orbit', { from: 0, ship: 1 }); wait(4.4);
scene('cockpit'); set('cabdark', 0); set('space', 4.4); clear(); place('daniel', 540, 1810, 1.16); face('daniel', 'neutral'); key('daniel', 'smile', .6); cu('daniel', 1.8); wait(1.3); S('dread'); key('daniel', 'smile', -.4); face('daniel', 'sus', .3); wait(.7);
shot('orbit', { from: 4.6, ship: 1, zoom: .02 }); S('rumble'); S('creak', .6); S('riser', 1.0); wait(2.6);
shot('orbit', { from: 7.2, zoom: .03 }); S('rumble'); S('roar', .6, .5); wait(2.6);
S('stop'); shot('orbit', { from: 9.8, zoom: .02 }); S('sting'); S('roar'); S('dread', 0, .9); wait(3.5);
set('space', 12.4); clear(); place('daniel', 540, 1810, 1.16); face('daniel', 'shock'); key('daniel', 'smile', -.7); key('daniel', 'ly', -.5); cu('daniel', 2.1, { drift: .04 }); say('da6', { face: 'scream', gap: .3 });
face('daniel', 'strain'); hands('daniel', 'press', 0, .15); cut(700, 1320, 1.5); S('beep', .25); S('surge', .3); wait(.9);
shot('warp'); S('whoosh', .5); S('bigslam', 1.05, .6); to(145);

// ===== 8. SOMETHING CAME HOME 2:25 =====
clear(); S('stop'); shot('earth'); S('morning'); wait(2.6);
scene('bath'); set('water', 1); place('daniel', 390, 1640, 1.1); look('daniel', 100); face('daniel', 'neutral'); key('daniel', 'lean', .5); hands('daniel', 'cheeks', .2, .3); mv('daniel', 'crouch', 20, 0, .3); S('water', .1); S('water', 1.1, .7); set('splash', 1, .5, 0); cut(400, 1100, 1.35, { drift: .03 }); wait(2.2); set('water', 0); set('splash', 0); mv('daniel', 'crouch', 0, 0, .4); key('daniel', 'lean', 0); hands('daniel', 'rest', 0, .4); wait(.5);
shot('mirror', { stage: 'over' }); wait(.7); say('da7', { gap: .6 });
shot('mirror', { stage: 'notice' }); S('stop'); S('drone', .1); S('pulse', .9); S('dread', 1.4, .6); wait(2.6);
S('glitch'); shot('mirror', { stage: 'flicker' }); S('fizzle'); S('fizzle', .8, .6); wait(1.5);
shot('street', { people: 7 }); S('hum'); S('sting', 0, .6); wait(3.1);
scene('bath'); clear(); place('daniel', 540, 1700, 1.1); face('daniel', 'shock'); hands('daniel', 'cheeks', 0, .2); cu('daniel', 2.0, { drift: .06 }); S('whisper', 0, .7); wait(.5); say('cv2', { gap: .4 });
to(162.4); S('stop'); shot('mirror', { stage: 'smile' }); S('creak', 1.2, .6); S('riser', 2.4); wait(4.0);
shot('mirror', { stage: 'lunge' }); S('jumpscare'); S('roar', 0, .7); wait(1.4); shot('black'); S('stop'); S('slam'); wait(.5); shot('end'); S('end'); to(170);
export const DUR = T;
const blinks = {}; IDS.forEach((w, i) => { const b = []; let t = hash(i) * 2; while (t < T) { b.push(t); t += 1.6 + hash(t * 3 + i * 7) * 2.6; } blinks[w] = b; });
export const state = t => { let s = scenes[0]; for (const q of scenes) if (q.t <= t + 1e-6) s = q; return { ...s, local: t - s.t, g: (k, d = 0) => val('set', k, t, d) }; };
export function mouthAt(w, t) { const s = says.find(s => s.who === w && t >= s.t && t < s.end); if (!s) return null; const q = t - s.t; let m = 'X'; for (const [a, k] of s.v.cues) if (a <= q + .02) m = k; return { m, loud: s.v.env[floor(q * FPS)] || 0, q, s }; }

export function pose(w, t) {
  if (!val(w, 'on', t, 0)) return null; const g = (k, d = 0) => val(w, k, t, d), i = IDS.indexOf(w), p = { t, x: g('x'), y: g('y'), s: g('s', 1), rot: g('rot'), jump: g('jump'), crouch: g('crouch'), a: g('a', 1), turn: g('turn'), tilt: g('tilt'), z: g('z'), black: g('black') };
  const m = mouthAt(VILL.includes(w) ? 'collective' : w, t); p.mouth = m ? m.m : 'X'; p.loud = m ? m.loud : 0;
  const v = (val(w, 'x', t + .04, 0) - val(w, 'x', t - .04, 0)) / .08; const turnAt = tt => { if (abs(v) > 60 && abs(v) < 2500) return clamp(v / 200, -1, 1); const L = val(w, 'look', tt, null); return L != null ? clamp((L - p.x) / 300, -1, 1) : val(w, 'turn', tt, 0); };
  let tn = 0; for (const d of [0, .06, .12, .18, .24]) tn += turnAt(t - d) / 5;
  if (ET.includes(w)) { p.kind = w === 'elder' ? 'elder' : w === 'young' ? 'young' : null; p.i = max(0, VILL.indexOf(w)); p.turn = tn; p.lx = clamp(tn); p.ly = g('ly'); for (const k of ['hLx', 'hLy', 'hRx', 'hRy']) p[k] = g(k); p.y += sin(t * 2.2 + i) * 3; if (m) p.tilt += sin(m.q * 3) * .03; return p; }
  for (const k of ['smile', 'brow', 'raise', 'skew', 'lid', 'low', 'gape', 'sweat', 'lean']) p[k] = g(k); p.pupil = g('pupil', 1); p.eye = g('eye', 1); p.blink = 0; for (const b of blinks[w]) if (t >= b && t < b + .14) p.blink = 1;
  p.hy = sin(t * 2 + i) * 2; p.breath = sin(t * (p.sweat ? 5 : 2) + i) * 3; if (p.sweat) p.shake = sin(t * 47 + i) * 1.5;
  p.moving = clamp(abs(v) / 130) * (abs(v) < 2500 && !p.rot ? 1 : 0); p.walk = p.x / 250 / p.s; if (p.moving === 0 && abs(val(w, 'y', t + .04, 0) - val(w, 'y', t - .04, 0)) > 6) { p.moving = 1; p.walk = t * 1.7; }
  p.turn = tn * .85; p.lx = clamp(tn * .85 + (hash(floor(t * .8) + i * 9) - .5) * .16, -1, 1); p.ly = g('ly'); p.hair = sin(t * 3 + i) * 2;
  if (m) { const e = m.s.v.env, j = floor(m.q * FPS), sm = ((e[j - 2] || 0) + (e[j - 1] || 0) + (e[j] || 0) + (e[j + 1] || 0)) / 4; p.hy += (.45 - sm) * 9; p.tilt += sin(m.q * 2.6 + i) * .035; p.raise += (sm - .3) * .4; }
  for (const n of ['L', 'R']) { const q = w + n, L = HUM[w].arm, d = n === 'L' ? -1 : 1; p['arm' + n] = { x: val(q, 'x', t, .3 * d * L) + (m ? sin(m.q * 3 + d) * 5 : 0), y: val(q, 'y', t, 1.6 * L) - (m ? p.loud * 7 : 0), h: val(q, 'h', t, 'relax'), over: val(q, 'over', t, 0), pr: val(q, 'pr', t, 0) }; if (p.moving && p['arm' + n].y > L) p['arm' + n].x += sin(p.walk * PI * 2 + (d > 0 ? 0 : PI)) * 60 * p.moving; }
  return p;
}
export function camera(t) { let c = cams[0]; for (const q of cams) if (q.t <= t + 1e-6) c = q; const q = t - c.t; if (!c.z) return { ...c, q }; let { x, y, z } = c; if (c.pan) { const e = EASE(clamp(q / c.pd)); x += (c.pan[0] - x) * e; y += (c.pan[1] - y) * e; z += (c.pan[2] - z) * e; } else z *= 1 + c.drift * q; if (c.shakeAt != null && q > c.shakeAt) { const a = max(0, 1 - (q - c.shakeAt) / (c.shakeD || .6)) * (c.shakeA || 18); x += sin(q * 71) * a; y += cos(q * 87) * a; }
  x = clamp(x, 540 / z - 30, 1080 - 540 / z + 30); y = clamp(y, 960 / z - 30, 1920 - 960 / z + 30); return { x, y, z, q }; }
if (process.argv[2] === '--cues') { fs.writeFileSync(new URL('./build/cues.json', import.meta.url), JSON.stringify({ dur: DUR, says: says.map(({ id, who, t, end, v }) => ({ id, who, t, end, text: v.text })), sfx, scenes, cuts: cams.map(c => c.t) })); console.log('duration', DUR.toFixed(1), 'shots', cams.length); }

