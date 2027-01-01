// WRESTLING APOCALYPSE: every shot, move and expression. Scene windows follow the script exactly.
import fs from 'fs';
import { HUM, hash } from './cast.mjs'; import { clamp } from './toon.mjs';
const V = JSON.parse(fs.readFileSync(new URL('./build/voice.json', import.meta.url)));
const { sin, cos, PI, max, min, abs, floor } = Math;
export const FPS = 24, MEN = ['announcer', 'titan', 'fantasma', 'raven'], ET = ['overlord', 'mantid', 'phaser', 'referee'], IDS = [...MEN, ...ET];
const tracks = {}; export const cams = [], sfx = [], says = [], scenes = [], fx = []; let T = 0;
const key = (w, k, v, dt = 0, d = .16) => ((tracks[w] ??= {})[k] ??= []).push({ t: T + dt, v, d }), EASE = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
export function val(w, k, t, def) { const a = tracks[w]?.[k]; if (!a) return def; let i = -1; for (let j = 0; j < a.length; j++) if (a[j].t <= t + 1e-6 && (i < 0 || a[j].t >= a[i].t)) i = j; if (i < 0) return def; const q = a[i]; if (typeof q.v !== 'number' || !q.d || t >= q.t + q.d) return q.v; const f = i ? val(w, k, q.t - 1e-4, def) : def; return typeof f === 'number' ? f + (q.v - f) * EASE((t - q.t) / q.d) : q.v; }
const E = { neutral: { smile: .2, brow: 0, raise: 0, skew: 0, lid: .12, low: 0, eye: 1, pupil: 1, gape: 0, tilt: 0, sweat: 0 }, happy: { smile: .9, raise: .5, lid: .04 }, eager: { smile: 1, raise: .7, lid: .05, brow: .3 }, shock: { eye: 1.28, pupil: .5, raise: 1.3, lid: 0, gape: .8 }, scream: { eye: 1.38, pupil: .38, raise: 1.5, brow: -.4, lid: 0, gape: 1.25, sweat: 1 }, worry: { smile: -.7, brow: -.8, raise: .6, lid: .03, eye: 1.08, pupil: .8, sweat: 1 }, sus: { smile: -.3, brow: .6, lid: .35, skew: 1 }, brave: { smile: -.1, brow: .9, raise: -.1, lid: .15 }, sly: { smile: .8, brow: .6, lid: .25, skew: .8 }, strain: { smile: -.6, brow: .8, lid: .4, gape: .5, sweat: 1 }, deadpan: { smile: -.4, brow: .2, lid: .45 } };
const face = (w, n, dt = 0) => { for (const q of [w].flat()) for (const [k, v] of Object.entries({ ...E.neutral, ...E[n] })) key(q, k, v, dt, .12); };
const HANDS = { rest: [[-.3, 1.6, 'relax'], [.3, 1.6, 'relax']], guard: [[-.1, .3, 'fist', 1], [.2, .2, 'fist', 1]], flex: [[-1.1, -.5, 'fist'], [1.1, -.5, 'fist']], up: [[-.8, -1.4, 'fist'], [.8, -1.4, 'fist']], open: [[-1.05, .2, 'open'], [1.05, .2, 'open']], reach: [[-.3, 1.58, 'relax'], [1.45, .25, 'open', 1]], grab: [[.9, .15, 'open', 1], [1.4, .05, 'open', 1]], lift: [[-.5, -1.7, 'open'], [.5, -1.7, 'open']], cheeks: [[-.12, -.72, 'flat', 1], [.12, -.72, 'flat', 1]], point: [[-.3, 1.58, 'relax'], [1.35, -.2, 'point']], mic: [[-.3, 1.6, 'relax'], [.05, -.02, 'fist', 1, 1]], belt: [[-.55, .9, 'fist'], [1.35, -1.25, 'fist', 1, 2]], shades: [[-.3, 1.6, 'relax'], [.2, -.95, 'fist', 1]], press: [[-.3, 1.6, 'relax'], [1.25, .7, 'flat', 1]], hips: [[-.55, .9, 'fist'], [.55, .9, 'fist']] };
const hands = (ws, n, dt = 0, d = .3) => { for (const w of [ws].flat()) { const h = HANDS[n], L = HUM[w].arm; for (const [s, i] of [['L', 0], ['R', 1]]) { const p = w + s; key(p, 'x', h[i][0] * L, dt, d); key(p, 'y', h[i][1] * L, dt, d); key(p, 'h', h[i][2], dt + d * .4); key(p, 'over', h[i][3] || 0, dt); key(p, 'pr', h[i][4] || 0, dt, 0); } } };
const ARMS = { idle: [[-330, -430], [330, -430], [-260, -300], [260, -300]], spread: [[-470, -780], [470, -780], [-430, -430], [430, -430]], fight: [[-260, -560], [260, -560], [-220, -420], [220, -420]], grabL: [[-440, -640], [60, -620], [-420, -430], [40, -400]], point: [[-330, -430], [470, -620], [-260, -300], [260, -300]] };
const arms = (n, dt = 0, d = .35) => ARMS[n].forEach(([x, y], i) => { key('overlord', 'a' + i + 'x', x, dt, d); key('overlord', 'a' + i + 'y', y, dt, d); });
const place = (w, x, y = 1450, s = .85, o = {}) => { for (const [k, v] of Object.entries({ on: 1, x, y, s, rot: 0, jump: 0, crouch: 0, lean: 0, a: 1, ly: 0, look: null, bend: 0, grab: 0, slap: 0, glow: 1, turn: 0, tilt: 0, z: 0, shades: w === 'fantasma' ? 0 : 9, ...o })) key(w, k, v, 0, 0); if (MEN.includes(w)) { hands(w, 'rest', 0, 0); face(w, 'neutral'); } if (w === 'overlord') arms('idle', 0, 0); };
const clear = () => IDS.forEach(w => key(w, 'on', 0, 0, 0)), look = (ws, x, dt = 0) => [ws].flat().forEach(w => key(w, 'look', x, dt, .14)), S = (k, dt = 0, g = 1) => sfx.push({ k, t: T + dt, g }), set = (k, v, dt = 0, d = 0) => key('set', k, v, dt, d), mv = (w, k, v, dt = 0, d = .4) => key(w, k, v, dt, d);
const cut = (x, y, z, o = {}) => cams.push({ t: T, x, y, z, drift: .02, ...o }), shot = (k, o = {}) => cams.push({ t: T, shot: k, o }), wide = (o = {}) => cut(540, 960, 1.0, o);
const HEAD = { announcer: -540, titan: -640, fantasma: -606, raven: -606, overlord: -820, mantid: -640, phaser: -560, referee: -620 };
const hy = w => val(w, 'y', T, 1450) + HEAD[w] * val(w, 's', T, 1);
const cu = (w, z = 1.9, o = {}) => cut(val(w, 'x', T, 540) + (o.dx || 0), hy(w) + (o.dy ?? 90), z, o);
const scene = (k, o = {}) => scenes.push({ t: T, k, ...o }), F = (k, d, o = {}, dt = 0) => fx.push({ k, t: T + dt, d, ...o });
const wait = s => { T += s; }, to = t => { if (T > t + 1e-3) throw new Error(`overrun: at ${T.toFixed(2)}, wanted ${t}`); T = t; };
function say(id, o = {}) { const v = V[id], w = v.who; says.push({ id, who: w, t: T, end: T + v.dur, v }); if (o.face) face(w, o.face); if (o.hands) hands(w, o.hands); if (!o.over) T += v.dur + (o.gap ?? .25); return v.dur; }

// ===== 1. THE MAIN EVENT 0:00 =====
scene('arena'); set('crowd', 'cheer'); set('exits', 1); set('lights', 1);
place('announcer', 540, 1400, .82); place('titan', -250, 1500, .9); place('fantasma', 1330, 1500, .9); face(['titan', 'fantasma'], 'eager');
S('cheer'); S('theme'); cut(540, 780, 1.06, { drift: .03 }); mv('titan', 'x', 215, .2, 1.8); mv('fantasma', 'x', 865, .2, 1.8); wait(2.2);
cu('announcer', 2.0); say('an1', { face: 'eager', hands: 'mic' }); S('cheer'); S('airhorn', .1);
cu('titan', 1.9); face('titan', 'brave'); hands('titan', 'flex', 0, .35); wait(1.4); cu('fantasma', 1.9); face('fantasma', 'sly'); hands('fantasma', 'point', .1); wait(1.4);
wide(); hands(['titan', 'fantasma'], 'guard'); hands('announcer', 'open'); wait(1.0);
S('stop'); S('powerdown'); set('lights', 0, 0, .25); set('crowd', 'still'); F('flicker', .6); wait(.4); face(['titan', 'fantasma', 'announcer'], 'puzzled' in E ? 'puzzled' : 'sus'); look(['titan', 'fantasma', 'announcer'], 540); MEN.forEach(w => key(w, 'ly', -1, .2, .3)); S('hum', .3); wait(1.3);
shot('ext', { arrive: 1 }); S('ship'); S('dread', .2); wait(4.4);
scene('arena'); place('fantasma', 720, 1500, .9, { ly: -1 }); place('titan', 260, 1520, .9, { ly: -1 }); place('announcer', -400); face('fantasma', 'worry'); face('titan', 'brave'); cu('fantasma', 2.0); wait(.25); say('fa1', { face: 'worry', gap: .15 });
to(17.6); set('beam', 1, 0, .5); S('beam'); wide({ shakeAt: 0, shakeD: 1.5, shakeA: 14 }); mv('titan', 'x', 150, .1, .6); mv('fantasma', 'x', 930, .1, .6); face(['titan', 'fantasma'], 'shock', .2); hands(['titan', 'fantasma'], 'cheeks', .2); to(20);

// ===== 2. THE INVADERS 0:20 =====
place('titan', 140, 1620, .74); place('fantasma', 950, 1620, .74); face(['titan', 'fantasma'], 'shock'); look(['titan', 'fantasma'], 540);
place('overlord', 540, 1420, .92, { a: 0, jump: 420 }); place('mantid', 260, 1460, .72, { a: 0, jump: 300 }); place('phaser', 830, 1460, .72, { a: 0, jump: 300 });
S('sting'); for (const [i, w] of ['mantid', 'phaser', 'overlord'].entries()) { mv(w, 'a', 1, .3 + i * .7, .6); mv(w, 'jump', 0, .3 + i * .7, 1.4); S('whoosh', .3 + i * .7); } cut(540, 1050, 1.08, { drift: .02 }); wait(3.6);
S('stomp'); set('beam', 0, 0, .6); cut(540, 1300, 2.0, { pan: [540, 680, 1.75], pd: 2.4 }); S('roar', 2.0); arms('spread', 2.0, .4); wait(3.4);
set('crowd', 'hypno'); shot('crowd', { hypno: 1 }); S('hypno'); wait(2.2);
arms('idle'); cu('overlord', 1.55, { dy: 60, drift: .04 }); say('ov1', { gap: .3 });
face('titan', 'brave'); look('titan', 540); hands('titan', 'guard'); cu('titan', 2.1); say('ti1', { gap: .2 });
cu('overlord', 1.9, { dy: 30, drift: .05 }); arms('point'); say('ov2', { gap: .35 });
to(36.6); wide(); arms('spread'); set('exits', 0, .5, 1.2); S('vanish', .5); S('slam', 1.6); look(['titan', 'fantasma'], 60, .4); look(['titan', 'fantasma'], 1060, 1.4); face('fantasma', 'worry'); to(40);

// ===== 3. THE NIGHTMARE MATCH 0:40 =====
scene('arena'); set('crowd', 'hypno'); set('lights', .65); shot('bell', {}); S('bell', .2); S('bell', .55); S('bell', .9); wait(1.7);
clear(); S('battle'); place('titan', 260, 1460, .84); place('mantid', 800, 1460, .8); face('titan', 'brave'); look('titan', 800); hands('titan', 'guard', 0, 0); cut(540, 1090, 1.18, { drift: .02 }); wait(1.1);
mv('titan', 'x', 520, 0, .45); hands('titan', 'grab', 0, .2); S('whoosh'); mv('mantid', 'x', 700, 0, .4); wait(.55); S('slam', 0, .6); face('titan', 'strain'); cut(620, 1060, 1.5); wait(.7);
mv('mantid', 'bend', 1, 0, .7); S('creak'); S('bones', .1); wait(1.0); face('titan', 'shock'); cut(600, 1080, 1.42); wait(1.1); cut(640, 1150, 1.6, { drift: .05 }); mv('mantid', 'grab', 1, .2, .3); S('screech', .2); wait(1.0);
clear(); place('fantasma', 240, 1460, .82); place('phaser', 800, 1460, .82); face('fantasma', 'eager'); look('fantasma', 800); set('post', 1); mv('fantasma', 'y', 1000, 0, 0); mv('fantasma', 'x', 150, 0, 0); hands('fantasma', 'flex', 0, 0); cut(420, 900, 1.25, { drift: .02 }); wait(.9);
S('whoosh'); mv('fantasma', 'x', 760, .05, .9); mv('fantasma', 'y', 700, .05, .45); mv('fantasma', 'y', 1460, .5, .45); mv('fantasma', 'rot', 1.0, .05, .6); hands('fantasma', 'open', 0, .2); cut(540, 980, 1.05); mv('phaser', 'a', 0, .6, .12); S('teleport', .6); wait(1.0);
set('post', 0); mv('fantasma', 'rot', 1.45, 0, .1); S('slam'); face('fantasma', 'strain'); cut(720, 1260, 1.5, { shakeAt: 0, shakeA: 16 }); wait(.7);
mv('fantasma', 'rot', 0, 0, .25); mv('fantasma', 'x', 700, 0, .25); hands('fantasma', 'guard'); face('fantasma', 'puzzled' in E ? 'puzzled' : 'sus'); look('fantasma', 1000); cut(540, 1090, 1.18); mv('phaser', 'x', 300, .2, 0); mv('phaser', 'a', 1, .5, .12); S('teleport', .5); mv('phaser', 'grab', 1, .8, .2); wait(1.4);
face('fantasma', 'shock'); look('fantasma', 300); cu('fantasma', 1.9, { dx: -60 }); wait(.4); say('fa2', { face: 'scream', hands: 'open', gap: .2 });
to(55.6); set('crowd', 'laugh'); shot('crowd', { hypno: 1, laugh: 1 }); S('laughs'); S('laughs', 1.5); say('lf1', { over: 1 }); wait(2.6); wide(); place('titan', 240, 1480, .8); face('titan', 'worry'); look('titan', 300); look('titan', 900, .8); to(60);

// ===== 4. THE SECRET 1:00 =====
scene('back'); clear(); S('stop'); S('drone'); S('machine'); place('raven', -150, 1520, 1.0); face('raven', 'sus'); mv('raven', 'x', 400, 0, 2.2); S('steps', .1); cut(540, 1000, 1.05, { drift: .03 }); wait(2.6);
look('raven', 900); key('raven', 'ly', -.6); cut(720, 760, 1.75, { drift: .05 }); S('pulse'); S('pulse', 1); wait(2.0); cu('raven', 2.2); face('raven', 'shock', .4); wait(1.3);
shot('planets', {}); S('glitch'); S('riser', .3, .6); wait(3.2);
cu('raven', 2.0); say('ra1', { face: 'worry', gap: .3 });
shot('rule', {}); S('beep'); S('beep', .5); S('beep', 1.0); wait(3.0);
to(75.4); cut(540, 900, 1.3, { drift: .02 }); mv('raven', 'x', 330, 0, .2); face('raven', 'eager'); look('raven', 900); S('stop'); wait(.9);
place('referee', 700, 1420, .95, { a: 0 }); mv('referee', 'a', 1, 0, .05); S('jumpscare'); F('flash', .35); cut(620, 900, 1.75, { shakeAt: 0, shakeD: .8, shakeA: 30 }); face('raven', 'scream'); hands('raven', 'cheeks', 0, .1); look('raven', 700, .1); wait(1.3);
cut(540, 1050, 1.05); hands('raven', 'open'); mv('raven', 'x', -260, .1, 1.4); S('steps'); S('chase'); wait(1.8); to(80);

// ===== 5. THE CHALLENGE 1:20 =====
scene('arena'); clear(); set('crowd', 'hypno'); set('lights', .7); place('titan', 420, 1480, .86); face('titan', 'worry'); place('raven', -180, 1500, .84); mv('raven', 'x', 800, 0, 1.4); S('steps'); cut(540, 1080, 1.12); look('titan', 900); wait(1.5);
face('raven', 'brave'); look('raven', 420); cu('raven', 1.9, { dx: -50 }); say('ra0', { face: 'brave', hands: 'open', gap: .15 });
face('titan', 'brave'); hands('titan', 'mic', 0, .3); S('micfeedback', .1, .5); cu('titan', 1.9); mv('raven', 'x', 960, 0, .6); wait(.6); look('titan', 1200); say('ti2', { face: 'brave', gap: .2 });
clear(); set('throne', 1); place('overlord', 540, 1300, .82, { crouch: 150 }); place('mantid', 180, 1420, .62); place('phaser', 900, 1420, .62); cut(540, 900, 1.2, { drift: .02 }); S('dread'); mv('overlord', 'crouch', 0, .4, 1.4); mv('overlord', 'y', 1420, .4, 1.4); S('rumble', .4); wait(2.1);
cu('overlord', 1.55, { dy: 60 }); say('ov3', { gap: .2 });
wide(); mv('mantid', 'a', 0, .2, .5); mv('phaser', 'a', 0, .4, .5); S('teleport', .2); S('teleport', .4); wait(1.2);
set('throne', 0); place('titan', 220, 1480, .86); face('titan', 'brave'); hands('titan', 'guard', 0, 0); look('titan', 800); mv('overlord', 'y', 1520, 0, 1.2); mv('overlord', 'x', 760, 0, 1.2); arms('fight'); S('stomp', .3); S('stomp', .9); cut(540, 1050, 1.08); to(98.2); S('bell', 0); S('bell', .3); S('theme', .3); to(100);

// ===== 6. CHAMPION OF EARTH 1:40 =====
scene('arena'); clear(); set('lights', .8); set('crowd', 'hypno'); place('titan', 300, 1500, .84); place('overlord', 780, 1500, .86); face('titan', 'brave'); hands('titan', 'guard', 0, 0); arms('fight', 0, 0); look('titan', 800); S('battle'); cut(540, 1080, 1.1); wait(.7);
mv('titan', 'x', 480, 0, .3); hands('titan', 'grab', 0, .2); S('whoosh'); wait(.4); arms('grabL', 0, .2); S('slam'); face('titan', 'shock'); mv('titan', 'z', 5, 0, 0); mv('titan', 'x', 180, .1, .35); mv('titan', 'rot', -.5, .1, .3); cut(460, 1050, 1.3, { shakeAt: .1, shakeA: 22 }); wait(1.0);
mv('titan', 'rot', 0, 0, .3); mv('titan', 'x', 420, 0, .6); face('titan', 'strain'); mv('overlord', 'x', 640, 0, .5); wait(.6);
mv('titan', 'y', 1240, 0, .6); hands('titan', 'open', 0, .2); arms('grabL', 0, .3); S('roar'); cut(540, 850, 1.35, { drift: .05 }); wait(1.4); cu('titan', 2.0); face('titan', 'strain'); S('creak'); key('titan', 'jump', 0); wait(1.3);
arms('spread', 0, .15); mv('titan', 'x', 200, 0, .3); mv('titan', 'y', 1540, 0, .3); mv('titan', 'rot', -1.45, 0, .3); S('slam', .3); cut(420, 1150, 1.1, { shakeAt: .3, shakeA: 30 }); wait(1.5);
scene('back'); clear(); place('raven', 300, 1520, 1.0); face('raven', 'brave'); look('raven', 900); cut(560, 1000, 1.35); S('steps'); wait(.5); hands('raven', 'press', 0, .25); S('beep', .3); S('powerdown', .45); set('lever', 1, .35, .2); wait(1.4); shot('rule', { active: 1 }); S('chime'); wait(1.4);
scene('arena'); clear(); set('crowd', 'hypno'); set('lights', .9); place('overlord', 690, 1500, .86); arms('spread', 0, 0); place('titan', 270, 1540, .84, { rot: -1.45 }); face('titan', 'strain'); mv('overlord', 'glow', .08, .1, 1.3); S('fizzle'); cut(690, 950, 1.4, { drift: .03 }); arms('idle', .8, .6); wait(1.8);
place('raven', 880, 1650, .7); cu('raven', 2.1); face('raven', 'eager'); look('raven', 300); say('ra2', { face: 'scream', hands: 'point', gap: .1 });
set('crowd', 'cheer'); set('lights', 1); S('cheer'); shot('crowd', {}); wait(1.2); clear(); place('titan', 420, 1500, .86); place('overlord', 720, 1500, .86, { glow: .08 }); face('titan', 'brave'); hands('titan', 'flex', 0, .2); arms('fight'); cut(540, 1050, 1.15); S('theme'); S('whoosh'); wait(1.0);
to(115.6); hands('titan', 'grab', 0, .2); mv('titan', 'x', 560, 0, .3); wait(.35); hands('titan', 'lift', 0, .3); S('stomp');
mv('titan', 'x', 500, 0, .6); mv('overlord', 'rot', -PI / 2, 0, .7); mv('overlord', 'x', 880, 0, .7); mv('overlord', 'y', 660, 0, .7); mv('overlord', 'z', -10, 0, 0); arms('spread'); cut(520, 850, 1.02, { drift: .04 }); S('riser', 0); S('roar', .5, .6); wait(1.8);
mv('overlord', 'y', 1560, 0, .22); hands('titan', 'guard', 0, .15); mv('titan', 'x', 300, 0, .3); S('bigslam', .2); S('cheer', .3); F('flash', .3, {}, .2); cut(540, 1200, 1.15, { shakeAt: .2, shakeD: 1.0, shakeA: 38 }); to(120);

// ===== 7. THE FINAL COUNT 2:00 =====
clear(); set('crowd', 'cheer'); place('overlord', 900, 1600, .86, { rot: -PI / 2, glow: .08, z: -10 }); arms('idle', 0, 0); place('titan', 760, 1500, .8, { rot: -1.35 }); face('titan', 'strain'); place('referee', 260, 1390, .85, { crouch: 130, z: -20 }); cut(540, 1250, 1.15, { drift: .02 }); wait(.6);
cu('referee', 1.7, { dy: 190 }); mv('referee', 'slap', 1, 0, .12); S('count'); say('re1', { over: 1 }); mv('referee', 'slap', 0, .4, .2); wait(1.5);
cut(540, 1250, 1.15); mv('referee', 'slap', 1, 0, .12); S('count'); say('re2', { over: 1 }); mv('referee', 'slap', 0, .4, .2); wait(1.5);
S('stop'); S('dread'); S('riser', 0, .7); set('shadow', 1, 0, 1.8); set('lights', .35, 0, 1); set('crowd', 'still'); cut(540, 950, 1.05, { drift: .04 }); wait(2.2); cut(540, 700, 1.35, { shakeAt: 0, shakeD: 1.6, shakeA: 12 }); S('roar'); wait(1.6);
place('fantasma', 930, 1700, .84); face('fantasma', 'scream'); look('fantasma', 300); key('fantasma', 'ly', -1); cu('fantasma', 2.1); say('fa3', { face: 'scream', gap: .3 });
scene('back'); clear(); place('raven', 300, 1520, 1.0); face('raven', 'brave'); look('raven', 900); set('lever', 1); hands('raven', 'up', 0, .15); cut(560, 950, 1.35); wait(.45); hands('raven', 'press', 0, .2); S('beep', .2); S('chime', .25); wait(1.0); shot('rule', { active: 1, final: 1 }); S('surge'); wait(1.3);
scene('arena'); clear(); set('shadow', 1); set('shadow', 0, 0, .8); set('lights', .35); set('lights', 1, .4, .5); place('overlord', 900, 1600, .86, { rot: -PI / 2, glow: .08, z: -10 }); arms('idle', 0, 0); place('titan', 760, 1500, .8, { rot: -1.35 }); place('referee', 260, 1390, .85, { crouch: 130, z: -20 }); face('titan', 'strain'); S('vanish'); cut(540, 950, 1.05); wait(1.4);
cut(540, 1250, 1.2); mv('referee', 'slap', 1, 0, .12); S('count'); S('bell', .25); say('re3', { over: 1 }); wait(.2); set('crowd', 'cheer'); S('cheer'); S('win'); wait(1.0);
shot('screen', { victory: 1 }); say('cp1', { gap: .35 });
to(137.4); wide(); set('exits', 1, .3, 1.0); S('vanish', .3); mv('referee', 'crouch', 0, .2, .5); S('cheer', 1); to(140);

// ===== 8. THE REAL MAIN EVENT 2:20 =====
scene('arena'); clear(); set('lights', 1); set('crowd', 'cheer'); set('beam', 1, 0, .4); S('beam'); S('morning'); place('overlord', 540, 1440, .8, { glow: .08 }); place('mantid', 250, 1480, .66); place('phaser', 840, 1480, .66); cut(540, 950, 1.05, { drift: .02 }); for (const [i, w] of ['mantid', 'phaser', 'overlord'].entries()) { mv(w, 'y', -500, .8 + i * .6, 2.4); mv(w, 'a', 0, 2.2 + i * .6, 1.0); S('whoosh', .8 + i * .6); } wait(4.6);
shot('ext', { leave: 1 }); S('ship', 0, .6); wait(1.8);
scene('arena'); clear(); set('beam', 0); set('belt', 1); place('titan', 540, 1500, .94); place('raven', 190, 1520, .8); place('fantasma', 930, 1520, .8); face(['titan', 'raven', 'fantasma'], 'eager'); hands('titan', 'belt', .2, .5); hands(['raven', 'fantasma'], 'up', .5); F('confetti', 6); S('cheer'); S('win2'); cut(540, 900, 1.05, { drift: .04 }); wait(1.9);
cut(610, hy('titan') + 130, 1.45); say('ti3', { face: 'eager', gap: .6 });
to(150.6); S('stop'); S('powerdown'); set('lights', .3, 0, .3); set('screen', 1, .6, .05); S('glitch', .5); S('dread', .6); set('crowd', 'still'); hands(['titan', 'raven', 'fantasma'], 'rest', .8); face(['titan', 'raven', 'fantasma'], 'shock', .8); ['titan', 'raven', 'fantasma'].forEach(w => key(w, 'ly', -1, .7, .3)); cut(540, 960, 1.0); wait(1.6); cut(540, 430, 1.55, { drift: .05 }); S('static', 0); wait(1.2);
shot('screen', {}); S('roar', .0, .5); say('al1', { gap: .3 });
to(159.6); shot('ext', { swarm: 1 }); S('ship'); S('riser', .2); S('swarm', .3); wait(3.0);
scene('arena'); clear(); set('screen', 1); place('fantasma', 540, 1500, .9); face('fantasma', 'deadpan'); look('fantasma', null); cu('fantasma', 2.3, { dy: 80, drift: .03 }); S('drone'); wait(.4); hands('fantasma', 'shades', 0, .4); mv('fantasma', 'shades', 1, .6, .6); mv('fantasma', 'shades', 2, 1.25, 0); hands('fantasma', 'rest', 1.25, .4); S('step1', 1.25, .4); wait(1.7); key('fantasma', 'ly', -.8); face('fantasma', 'shock'); wait(.5); say('fa4', { face: 'deadpan', gap: .4 });
to(166.9); S('stop'); shot('screen', { lunge: 1 }); S('riser', 0); S('jumpscare', .9); S('roar', .9); wait(1.5); shot('black', {}); S('slam', 0); wait(.4); shot('end', {}); S('end', 0); to(170);
export const DUR = T;

const blinks = {}; IDS.forEach((w, i) => { const b = []; let t = hash(i) * 2; while (t < T) { b.push(t); t += 1.6 + hash(t * 3 + i * 7) * 2.6; } blinks[w] = b; });
export const state = t => { let s = scenes[0]; for (const q of scenes) if (q.t <= t + 1e-6) s = q; return { ...s, local: t - s.t, g: (k, d = 0) => val('set', k, t, d) }; };
export function mouthAt(w, t) { const s = says.find(s => s.who === w && t >= s.t && t < s.end); if (!s) return null; const q = t - s.t; let m = 'X'; for (const [a, k] of s.v.cues) if (a <= q + .02) m = k; return { m, loud: s.v.env[floor(q * FPS)] || 0, q, s }; }
export function pose(w, t) {
  if (!val(w, 'on', t, 0)) return null; const g = (k, d = 0) => val(w, k, t, d), i = IDS.indexOf(w), p = { t, x: g('x'), y: g('y'), s: g('s', 1), rot: g('rot'), jump: g('jump'), crouch: g('crouch'), a: g('a', 1), turn: g('turn'), tilt: g('tilt'), z: g('z'), bend: g('bend'), grab: g('grab'), slap: g('slap'), glow: g('glow', 1) };
  const m = mouthAt(w, t); p.mouth = m ? m.m : 'X'; p.loud = m ? m.loud : 0;
  if (w === 'overlord') for (let k = 0; k < 4; k++) for (const a of ['x', 'y']) p['a' + k + a] = val(w, 'a' + k + a, t, undefined);
  if (ET.includes(w)) { p.y += sin(t * 2.4 + i) * (p.rot ? 0 : 4); return p; }
  for (const k of ['smile', 'brow', 'raise', 'skew', 'lid', 'low', 'gape', 'sweat', 'lean']) p[k] = g(k); p.pupil = g('pupil', 1); p.eye = g('eye', 1); p.shades = g('shades', 9); p.blink = 0; for (const b of blinks[w]) if (t >= b && t < b + .14) p.blink = 1;
  p.hy = sin(t * 2 + i) * 2; p.breath = sin(t * (p.sweat ? 5 : 2) + i) * 3; if (p.sweat) p.shake = sin(t * 47 + i) * 1.5;
  const v = (val(w, 'x', t + .04, 0) - val(w, 'x', t - .04, 0)) / .08; p.moving = clamp(abs(v) / 130) * (abs(v) < 2500 && !p.rot && p.y > 1150 ? 1 : 0); p.walk = p.x / 250 / p.s;
  const turnAt = tt => { if (abs(v) > 60 && abs(v) < 2500) return clamp(v / 200, -1, 1); const L = val(w, 'look', tt, null); return L != null ? clamp((L - p.x) / 300, -1, 1) : 0; };
  let tn = 0; for (const d of [0, .06, .12, .18, .24]) tn += turnAt(t - d) / 5; p.turn = tn * .85; p.lx = clamp(tn * .85 + (hash(floor(t * .8) + i * 9) - .5) * .16, -1, 1); p.ly = g('ly'); p.hair = sin(t * 3 + i) * 2;
  if (m) { const e = m.s.v.env, j = floor(m.q * FPS), sm = ((e[j - 2] || 0) + (e[j - 1] || 0) + (e[j] || 0) + (e[j + 1] || 0)) / 4; p.hy += (.45 - sm) * 9; p.tilt += sin(m.q * 2.6 + i) * .035; p.raise += (sm - .3) * .4; }
  for (const n of ['L', 'R']) { const q = w + n, L = HUM[w].arm, d = n === 'L' ? -1 : 1; p['arm' + n] = { x: val(q, 'x', t, .3 * d * L) + (m ? sin(m.q * 3 + d) * 5 : 0), y: val(q, 'y', t, 1.6 * L) - (m ? p.loud * 7 : 0), h: val(q, 'h', t, 'relax'), over: val(q, 'over', t, 0), pr: val(q, 'pr', t, 0) }; if (p.moving && p['arm' + n].y > L) p['arm' + n].x += sin(p.walk * PI * 2 + (d > 0 ? 0 : PI)) * 60 * p.moving; }
  return p;
}
export function camera(t) { let c = cams[0]; for (const q of cams) if (q.t <= t + 1e-6) c = q; const q = t - c.t; if (!c.z) return { ...c, q }; let { x, y, z } = c; if (c.pan) { const e = EASE(clamp(q / c.pd)); x += (c.pan[0] - x) * e; y += (c.pan[1] - y) * e; z += (c.pan[2] - z) * e; } else z *= 1 + c.drift * q; if (c.shakeAt != null && q > c.shakeAt) { const a = max(0, 1 - (q - c.shakeAt) / (c.shakeD || .6)) * (c.shakeA || 18); x += sin(q * 71) * a; y += cos(q * 87) * a; }
  x = clamp(x, 540 / z - 30, 1080 - 540 / z + 30); y = clamp(y, 960 / z - 30, 1920 - 960 / z + 30); return { x, y, z, q }; }
if (process.argv[2] === '--cues') { fs.writeFileSync(new URL('./build/cues.json', import.meta.url), JSON.stringify({ dur: DUR, says: says.map(({ id, who, t, end, v }) => ({ id, who, t, end, text: v.text })), sfx, scenes, cuts: cams.map(c => c.t) })); console.log('duration', DUR.toFixed(1), 'shots', cams.length); }
