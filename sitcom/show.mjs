// The episode: shot list, blocking, acting and timing, all built from the recorded line lengths.
import fs from 'fs';
import { CAST, clamp } from './rig.mjs';
const V = JSON.parse(fs.readFileSync(new URL('./build/voice.json', import.meta.url)));
const { sin, cos, PI, max, min, abs, floor } = Math;
export const FPS = 24;

// ---------- keyed tracks ----------
const tracks = {}; // who -> prop -> [{t, v, d}]
export const cams = [], sfx = [], says = [], scenes = [], fx = [];
let T = 0;
const key = (who, prop, v, t = T, d = .18) => { const k = ((tracks[who] ??= {})[prop] ??= []); k.push({ t, v, d }); };
const EASE = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
const BACK = x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
function val(who, prop, t, def) {
  const k = tracks[who]?.[prop]; if (!k) return def; let i = -1; for (let j = 0; j < k.length; j++) if (k[j].t <= t) i = j; else break;
  if (i < 0) return typeof k[0].v === 'number' && def === undefined ? k[0].v : def;
  const a = k[i]; if (typeof a.v !== 'number' || !a.d || t >= a.t + a.d) return a.v;
  const from = i ? val(who, prop, a.t - 1e-4, def) : def; if (typeof from !== 'number') return a.v;
  return from + (a.v - from) * (a.back ? BACK : EASE)((t - a.t) / a.d);
}
// ---------- acting vocabulary ----------
const E = { // expression presets
  neutral: { smile: .25, brow: 0, raise: 0, skew: 0, lid: .1, low: 0, eye: 1, pupil: 1, gape: 0, tilt: 0, sweat: 0, shake: 0, squeeze: 0, grit: 0 },
  happy: { smile: .9, raise: .5, low: .18, lid: .05 }, proud: { smile: .8, raise: .6, lid: .5, tilt: -.06 }, deadpan: { smile: -.15, lid: .48, raise: -.1 }, dry: { smile: -.1, lid: .45, skew: 1.1, raise: .3 },
  smug: { smile: .8, lid: .42, low: .2, skew: 1, tilt: .07 }, worried: { smile: -.6, brow: -.8, raise: .5, pupil: .75, sweat: 1 }, shock: { eye: 1.28, pupil: .45, raise: 1.4, lid: 0, gape: .8, smile: -.1 },
  terror: { eye: 1.35, pupil: .35, raise: 1.2, brow: -1, lid: 0, gape: .25, smile: -.8, sweat: 1, shake: 1 }, angry: { brow: 1.1, raise: -.7, smile: -.9, lid: .16, low: .15 }, fury: { brow: 1.4, raise: -.8, smile: -1, lid: .1, low: .1, eye: 1.15, pupil: .5, shake: 2 },
  sad: { brow: -1, raise: .3, smile: -.7, lid: .25 }, tender: { brow: -.7, raise: .4, smile: .5, lid: .2, pupil: 1.35, tilt: .1 }, asleep: { lid: 1, smile: .1, tilt: .12 }, think: { skew: 1.2, raise: .4, smile: -.3, lid: .2, tilt: .1 },
  presneeze: { lid: .62, brow: -1, raise: .9, gape: .45, smile: -.2, tilt: -.16 }, sneeze: { lid: 1, squeeze: 1, brow: 1, raise: -.5, tilt: .3 }, grin: { smile: 1, gape: .3, grit: 1, brow: -.5, raise: .8, sweat: 1 }, suspicious: { brow: .6, lid: .45, low: .3, skew: .8, smile: -.3 },
};
const at = (dt, fn) => { const o = T; T += dt; fn(); T = o; };
function face(who, name, dt = 0, take = 1) { // mood change goes through a take: dip, new face, settle
  at(dt, () => { const e = { ...E.neutral, ...E[name] }; for (const k in e) key(who, k, e[k], T + (take ? .06 : 0), .13); if (take) { const k = E[name].eye > 1.2 || take > 1 ? 2 : 1; key(who, 'sq', 1 - .035 * k, T, .08); key(who, 'sq', 1 + .04 * k, T + .1, .1); key(who, 'sq', 1, T + .24, .16); } });
}
const HANDS = { // left/right hand targets relative to the shoulder, in arm lengths
  rest: [[-.32, 1.62, 'relax'], [.32, 1.62, 'relax']], hips: [[-.55, 1.02, 'fist'], [.55, 1.02, 'fist']], shrug: [[-1.05, -.12, 'open'], [1.05, -.12, 'open']], up: [[-.75, -1.25, 'open'], [.75, -1.25, 'open']],
  point: [[-.32, 1.6, 'relax'], [1.35, -.55, 'point']], pointL: [[-1.35, -.55, 'point'], [.32, 1.6, 'relax']], present: [[-.32, 1.6, 'relax'], [1.3, .1, 'open']], presentL: [[-1.3, .1, 'open'], [.32, 1.6, 'relax']],
  clasp: [[.45, 1.0, 'fist', 1], [-.45, 1.0, 'fist', 1]], cheeks: [[.0, -1.0, 'open'], [.0, -1.0, 'open']], crossed: [[.95, .85, 'flat', 1], [-.95, .75, 'flat', 1]], thumb: [[-.32, 1.6, 'relax'], [1.0, -.1, 'thumb']], wave: [[-.32, 1.6, 'relax'], [.9, -1.2, 'open']],
  chat1: [[-.7, .75, 'open'], [.32, 1.55, 'relax']], chat2: [[-.32, 1.55, 'relax'], [.85, .45, 'open']], chat3: [[-.8, .5, 'open'], [.8, .5, 'open']], heart: [[-.3, 1.55, 'relax'], [-.75, .5, 'flat', 1]], chin: [[.3, 1.05, 'fist', 1], [-.35, -.35, 'point', 1]],
  trim: [[-.32, 1.55, 'relax'], [1.35, -.62, 'fist']],
  mouthcover: [[.5, -.75, 'flat', 1], [-.5, -.75, 'flat', 1]], shout: [[-.9, .55, 'fist'], [.9, .55, 'fist']], hush: [[-1.1, -.15, 'flat'], [1.1, -.15, 'flat']],
};
function hands(who, name, dt = 0, d = .2) { at(dt, () => { const h = HANDS[name], L = CAST[who].arm; for (const [s, i] of [['L', 0], ['R', 1]]) { const p = who + s; key(p, 'x', h[i][0] * L, T, d); key(p, 'y', h[i][1] * L, T, d); key(p, 'h', h[i][2], T + d * .5); key(p, 'over', h[i][3] || 0, T + d * .3, 0); } key(who, 'pose', name, T); }); }
const prop = (who, side, k, dt = 0) => key(who + side, 'prop', k, T + dt);
const look = (who, x, dt = 0, d = .16) => { key(who, 'look', x, T + dt, d); key(who, 'blinkAt', 1, T + dt); };
const free = who => key(who, 'look', null, T);
const walk = (who, x, d, dt = 0) => { key(who, 'moveTo', x, T + dt); key(who, 'x', x, T + dt, d); };
const place = (who, x, on = 1) => { key(who, 'x', x, T, 0); key(who, 'on', on, T, 0); };
const jump = (who, h = 40, dt = 0) => { key(who, 'jump', h, T + dt, .1); key(who, 'jump', 0, T + dt + .12, .14); };
const wait = s => { T += s; };
const S = (k, dt = 0, g = 1) => sfx.push({ k, t: T + dt, g });
const cut = (x, y, z, o = {}) => cams.push({ t: T, x, y, z, zd: .012, ...o });
const headY = (who, seated) => 930 + CAST[who].head + (seated ? -8 : 0);
const cu = (who, z = 1.9, o = {}) => cut((val(who, 'x', T, 0)) + (o.dx || 0), headY(who) + (o.dy ?? 26) * (z >= 1.9 ? .8 : 1), z * (z >= 1.9 ? 1.3 : 1.1), o); // close-up
const mid = (a, b, z = 1.3, dy = 60, o = {}) => cut((val(a, 'x', T, 0) + val(b, 'x', T, 0)) / 2, (headY(a) + headY(b)) / 2 + dy, z, o);
const scene = (k, o = {}) => scenes.push({ t: T, k, ...o });
const CHATS = ['chat1', 'chat2', 'chat3']; let chatN = 0;
function say(id, o = {}) { // speak: mouth, head bob and default gestures follow the recording
  const v = V[id]; says.push({ id, who: v.who, t: T, end: T + v.dur, v });
  if (o.face) face(v.who, o.face); if (o.hands) hands(v.who, o.hands);
  else if (!o.still && val(v.who, 'pose', T, 'rest') === 'rest' && v.dur > .9) { hands(v.who, CHATS[chatN++ % 3], .05); if (v.dur > 2.2) hands(v.who, CHATS[chatN++ % 3], v.dur * .5); hands(v.who, 'rest', v.dur + .1, .3); }
  if (!o.over) T += v.dur + (o.gap ?? .22);
}

// ================= THE EPISODE =================
// SCENE 1: cold open
scene('ext', { tod: 'day' }); S('birds'); S('sting_open'); cut(960, 540, 1.0, { zd: .03 }); wait(3.3);
scene('shop', { tod: 'day', clock: [8, 58] });
place('gus', 1300); key('gus', 'seated', 1, T, 0); key('gus', 'stache', 'full', T); place('wendell', 1010); place('dot', 1690); face('gus', 'proud', 0, 0); face('wendell', 'happy', 0, 0); face('dot', 'deadpan', 0, 0); hands('wendell', 'clasp', 0, 0); hands('dot', 'hips', 0, 0);
cut(1340, 560, 1.12); wait(.6); at(V.g1.dur * .45, () => { cu('gus', 1.95, { zd: .03 }); look('gus', 1560); }); say('g1', { gap: .15 }); free('gus');
mid('wendell', 'gus', 1.75, 45); say('w1', { gap: .35 });
cu('gus', 1.95); face('gus', 'sad'); look('gus', 1500); say('g2', { gap: .35 });
cu('wendell', 2.1, { dx: 20 }); face('wendell', 'worried'); say('w2', { gap: .3 });
cu('gus', 2.1); look('gus', 1300); face('gus', 'think', .1); wait(.75); face('gus', 'proud'); free('gus'); say('g3', { gap: .25 });
S('ding_joke'); cut(1340, 560, 1.12); face('wendell', 'grin'); face('dot', 'dry', .2); look('dot', 1300); wait(1.1);
mid('gus', 'dot', 1.55, 40); face('dot', 'deadpan'); free('dot'); say('d1', { hands: 'point', gap: .2 }); hands('dot', 'hips');
prop('wendell', 'R', 'clippers'); hands('wendell', 'trim'); key('wendellR', 'rot', -.25, T, 0); cut(1160, 600, 1.55); face('gus', 'happy'); say('g4', { gap: .1 });
face('gus', 'asleep', 0, 2); key('gus', 'hy', 14, T, .2); S('snore', .25, .8); wait(1.25);
cu('wendell', 1.75, { dx: 70 }); face('wendell', 'grin'); S('buzz', 0, .5); say('w3', { still: 1, gap: .1 });
face('wendell', 'presneeze', .1); key('wendell', 'nose', 1, T, .6); key('wendell', 'lean', -.12, T, .9); say('w4', { still: 1, gap: .05 });
cu('dot', 2.2); face('dot', 'suspicious'); look('dot', 1010); say('d2', { still: 1, gap: .3 });
cu('wendell', 2.1); face('wendell', 'happy'); key('wendell', 'lean', 0, T, .2); key('wendell', 'nose', .4, T, .2); say('w5', { still: 1, gap: .55 });
cut(1160, 560, 1.75, { shakeAt: .18 }); face('wendell', 'presneeze', 0, 0); key('wendell', 'lean', -.2, T, .12); key('wendell', 'lean', .42, T + .2, .09); face('wendell', 'sneeze', .2, 2); key('wendellR', 'x', 165, T + .2, .08); key('wendellR', 'y', -40, T + .2, .08); jump('wendell', 50, .2);
S('buzz_hit', .28); fx.push({ k: 'flash', t: T + .42, d: .5 }); say('w6', { still: 1, gap: .08 });

// TITLES
scene('title'); S('theme'); wait(9.2);

// SCENE 2: the cover-up
scene('shop', { tod: 'day', clock: [9, 0] }); key('gus', 'stache', 'half', T); prop('wendell', 'R', null); key('wendellR', 'rot', null, T); key('wendell', 'lean', 0, T, 0); key('wendell', 'nose', 0, T, 0);
face('gus', 'asleep', 0, 0); face('wendell', 'terror', 0, 0); face('dot', 'shock', 0, 0); hands('wendell', 'cheeks', 0, 0); hands('dot', 'rest', 0, 0); look('dot', 1300); look('wendell', 1300); const fallen = { k: 'fall', t: T + .5, x: 1360, y: 560 }; fx.push(fallen);
cut(1340, 560, 1.12); S('snore', .5, .8); S('flutter', .5); wait(2.1);
cu('gus', 2.15, { zd: .05 }); S('sad_trombone'); wait(1.9);
cu('dot', 2.0); face('dot', 'deadpan'); look('dot', 1010); hands('dot', 'crossed'); wait(.35); say('d3', { gap: .25 });
cu('wendell', 2.1); face('wendell', 'grin'); hands('wendell', 'clasp'); look('wendell', 900); say('w7', { gap: .35 });
cu('dot', 2.3); wait(.25); say('d4', { gap: .35 });
cu('wendell', 1.75, { dx: 30, dy: 70 }); free('wendell'); face('wendell', 'sad'); hands('wendell', 'chat2'); prop('wendell', 'R', 'halfstache', .1); fallen.until = T; S('pop', .1, .6); wait(.6); say('w8', { still: 1, gap: .65 });
cut(1340, 560, 1.12); free('dot'); say('d5', { face: 'deadpan', hands: 'hush', gap: .1 });
cu('wendell', 1.7, { zd: .1, dy: 50, shakeAt: 0, shakeD: 1.5 }); face('wendell', 'terror'); key('wendell', 'gape', 0, T); hands('wendell', 'up'); say('w9', { still: 1, gap: .1 });
cu('dot', 2.0); face('dot', 'dry'); hands('dot', 'hips'); say('d6', { still: 1, gap: .2 });
cu('wendell', 1.9); face('wendell', 'worried'); hands('wendell', 'rest'); prop('wendell', 'R', null); say('w10', { gap: .35 });
// Mrs. Plunk
place('plunk', 330); face('plunk', 'happy', 0, 0); S('doorbell', .1); S('doorcreak', 0, .5); key('set', 'door', 1, T, .4); key('set', 'bell', 1, T, 0); key('set', 'bell', 0, T + .7, .7); look('dot', 330, .2); look('wendell', 330, .15);
cut(560, 620, 1.35, { pan: [700, 620, 1.35], pd: 2.4 }); hands('plunk', 'wave', .3); walk('plunk', 680, 1.9, .5); wait(.5); say('p1', { still: 1, gap: .15 }); key('set', 'door', 0, T, .5); S('doorclose', .4, .6); hands('plunk', 'rest');
cut(1230, 560, 1.05); free('dot'); free('wendell'); face('dot', 'deadpan'); say('d7', { hands: 'point', gap: .15 }); hands('dot', 'rest');
cu('plunk', 2.1, { dy: -10 }); face('plunk', 'smug'); T += 0; { const v = V.p2; at(v.dur * .42, () => { face('plunk', 'shock'); look('plunk', 1300); hands('plunk', 'present'); }); } say('p2', { still: 1, gap: .12 });
cut(1340, 560, 1.12); free('plunk'); face('dot', 'grin'); face('wendell', 'terror'); say('d8', { hands: 'hush', over: 1 }); at(.32, () => say('w11', { hands: 'up', over: 1 })); wait(1.35);
cu('gus', 1.95); S('sting_dread'); look('gus', 1300); face('gus', 'asleep', 0, 1); at(.6, () => { key('gus', 'lid', .7, T, .3); }); say('g5', { still: 1, gap: .1 });
mid('wendell', 'dot', 1.3, 60); face('dot', 'terror'); face('wendell', 'terror'); say('d9', { hands: 'up', gap: .05 }); hands('dot', 'rest'); hands('wendell', 'rest');
// gag run: three substitute mustaches
S('hurry'); const gag = (k, f, s = 1) => { cu('gus', 1.95, { zd: 0 }); key('gus', 'stache', 'none', T); key('gus', 'stache', k, T + .22); face('gus', 'asleep', .2, 2); S('whoosh', .08, .5); S('pop', .22); wait(.95); cut(1340, 520, 1.5, { zd: 0 }); face('dot', f); face('wendell', f === 'dry' ? 'think' : 'worried'); hands('wendell', f === 'dry' ? 'chin' : 'clasp'); hands('dot', f === 'dry' ? 'crossed' : 'thumb'); wait(s); };
gag('banana', 'dry', .85); gag('duster', 'dry', .85); gag('brush', 'smug', .8);
prop('gus', 'R', 'mirror'); key('gusR', 'show', 1, T); key('gusR', 'x', 48, T, 0); key('gusR', 'y', 60, T, 0); key('gusR', 'h', 'fist', T); key('gusR', 'rot', -.1, T, 0);
cu('gus', 1.75, { dx: 60, dy: 60 }); face('gus', 'suspicious'); look('gus', 1560); wait(.5); say('g6', { still: 1, gap: .75 }); say('g7', { still: 1, gap: .3 });
cut(1330, 540, 1.5); face('dot', 'terror'); face('wendell', 'terror'); hands('dot', 'clasp'); hands('wendell', 'clasp'); wait(1.0);
cu('gus', 1.95, { dx: 40 }); say('g8', { face: 'proud', still: 1, gap: .3 }); S('ding_joke', -.1);
cut(1200, 560, 1.1); free('gus'); face('dot', 'neutral'); face('wendell', 'happy'); look('plunk', 1300); say('p3', { face: 'suspicious', gap: .2 });
cu('dot', 2.05); look('dot', 680); say('d10', { face: 'smug', still: 1, gap: .55 });

// SCENE 3: the judge
scene('card', { text: 'NOON' }); S('noon'); wait(1.9);
scene('shop', { tod: 'noon', clock: [12, 0] }); key('gus', 'seated', 0, T, 0); key('gusR', 'show', 0, T); prop('gus', 'R', null); key('gusR', 'rot', null, T); free('dot'); free('plunk'); free('wendell'); free('gus'); key('gus', 'hy', 0, T, 0);
place('gus', 1230); place('wendell', 1590); place('dot', 1850); place('plunk', 2130); place('judge', 320); for (const w of ['gus', 'wendell', 'dot', 'plunk']) hands(w, 'rest', 0, 0); face('gus', 'proud', 0, 0); face('dot', 'neutral', 0, 0); face('wendell', 'worried', 0, 0); face('plunk', 'happy', 0, 0); face('judge', 'proud', 0, 0); key('judge', 'stache', 'curl', T); key('judge', 'lid', .45, T, 0);
S('doorbell', .1); key('set', 'door', 1, T, .4); key('set', 'bell', 1, T, 0); key('set', 'bell', 0, T + .7, .7); for (const w of ['gus', 'wendell', 'dot', 'plunk']) look(w, 330);
cut(520, 560, 1.05, { pan: [800, 540, 1.05], pd: 2.4 }); S('judge_march'); walk('judge', 800, 2.0, .5); wait(2.7); key('set', 'door', 0, T - .8, .5);
cu('judge', 1.7, { dy: 40, dx: 20 }); hands('judge', 'heart'); say('j1', { still: 1, gap: .15 }); hands('judge', 'rest');
mid('judge', 'gus', 1.3, 60); for (const w of ['gus', 'wendell', 'dot', 'plunk']) free(w); say('g9', { face: 'proud', hands: 'hips', gap: .2 });
mid('judge', 'gus', 1.6, 40); prop('judge', 'R', 'magnifier'); hands('judge', 'point'); key('judgeR', 'h', 'fist', T); key('judgeR', 'rot', .1, T, 0); key('judgeR', 'x', 262, T, .4); key('judgeR', 'y', 186, T, .4); walk('judge', 890, .5); key('judge', 'lean', .2, T, .5); face('judge', 'suspicious', .3); S('sting_inspect', .1, .7); wait(1.3); say('j2', { still: 1, gap: .3 });
cu('gus', 1.95); face('gus', 'smug'); look('gus', 1100); wait(.25); say('g10', { still: 1, gap: .35 });
cu('gus', 2.15, { zd: .03 }); S('creak', .1); key('gus', 'brushRot', .28, T + .15, .5); look('gus', 1230); face('gus', 'think', .5); wait(1.15); key('gus', 'stache', 'half', T); fx.push({ k: 'brushfall', t: T, x: 1230, y: 545 }); S('slide', 0, .6);
cut(1480, 580, .98, { zd: 0 }); face('judge', 'neutral', 0, 0); S('clunk', .52); hands('judge', 'rest'); prop('judge', 'R', null); key('judgeR', 'rot', null, T); key('judge', 'lean', 0, T, .1); wait(1.35);
cu('wendell', 2.2, { zd: 0 }); face('wendell', 'terror', 0, 0); S('tick', 0); wait(.62); cu('dot', 2.2, { zd: 0 }); face('dot', 'shock', 0, 0); S('tick', 0); wait(.62); cu('plunk', 2.2, { zd: 0, dy: -30 }); face('plunk', 'shock', 0, 0); S('tick', 0); wait(.62); cu('judge', 2.0, { zd: 0 }); face('judge', 'shock', 0, 0); key('judge', 'hat', 1, T + .1, .12); key('judge', 'hat', 0, T + .4, .12); S('tick', 0); S('pop', .1, .5); wait(.95);
cu('gus', 2.05); free('gus'); face('judge', 'suspicious', 0, 0); say('g11', { face: 'think', still: 1, gap: .3 });
mid('wendell', 'dot', 1.5, 30); face('dot', 'grin'); say('d11', { hands: 'hush', gap: .15 }); hands('dot', 'rest');
prop('gus', 'R', 'mirror'); hands('gus', 'rest'); key('gusR', 'x', 60, T, .2); key('gusR', 'y', 66, T, .2); key('gusR', 'h', 'fist', T); key('gusR', 'rot', -.1, T, 0); cu('gus', 1.75, { dx: 80, dy: 50, zd: .05 }); look('gus', 1420); face('gus', 'neutral'); wait(.7); S('heartbeat'); face('gus', 'shock'); wait(.95); face('gus', 'fury'); key('gus', 'red', 1, T, 1.0); S('kettle', 0, .8); wait(1.15);
prop('gus', 'R', null); key('gusR', 'rot', null, T); free('gus'); look('gus', 1590); cut(1230, 545, 1.9, { zd: .14, shakeAt: 0, shakeD: 1.2 }); hands('gus', 'shout', 0, .1); jump('gus', 46); S('boom'); for (const w of ['wendell', 'dot', 'plunk', 'judge']) jump(w, 60, .1); say('g12', { still: 1, gap: .15 });
cu('wendell', 1.6, { dy: 60 }); hands('wendell', 'up'); prop('wendell', 'R', 'halfstache'); face('judge', 'suspicious'); say('w12', { still: 1, face: 'terror', gap: .4 });
cu('gus', 1.95); key('gus', 'red', 0, T, 1.1); face('gus', 'think'); S('music_box', .1); hands('gus', 'rest'); wait(.35); say('g13', { still: 1, gap: .4 });
mid('gus', 'wendell', 1.45, 50); face('gus', 'tender'); face('wendell', 'tender'); hands('wendell', 'chat1'); key('wendellL', 'prop', 'halfstache', T); prop('wendell', 'R', null); key('wendellL', 'x', -72, T, .25); key('wendellL', 'y', 20, T, .25); wait(.6); say('g14', { still: 1, gap: .6 });
prop('wendell', 'L', null); hands('wendell', 'rest'); cut(1000, 470, 1.35, { zd: .02 }); S('scratch', 0, .8); face('gus', 'sad'); { const d = V.j3.dur; for (const [q, h] of [[0, 'shrug'], [.3, 'point'], [.52, 'shout'], [.68, 'heart'], [.85, 'point']]) hands('judge', h, d * q); } say('j3', { still: 1, face: 'angry', gap: -.35 });
cu('wendell', 2.0); face('wendell', 'presneeze', .05); key('wendell', 'nose', 1, T, .6); key('wendell', 'lean', .12, T, .9); look('wendell', 1100); say('w13', { still: 1, gap: 0 });
cut(1760, 580, 1.2); hands('gus', 'hush'); for (const w of ['gus', 'dot', 'plunk']) { face(w, 'terror'); look(w, 1590); } hands('dot', 'hush'); hands('plunk', 'up'); say('g15', { still: 1, over: 1 }); at(.05, () => say('d12', { still: 1, over: 1 })); at(.02, () => say('p4', { still: 1, over: 1 })); wait(1.05);
cut(1330, 540, .98, { shakeAt: .2 }); key('wendell', 'lean', .25, T, .12); key('wendell', 'lean', -.45, T + .2, .09); face('wendell', 'sneeze', .2, 2); jump('wendell', 50, .2); S('gust', .25); fx.push({ k: 'gust', t: T + .3, d: 1.0, x0: 1540, x1: 500 }); key('judge', 'stache', 'none', T + .55); key('judge', 'lean', -.4, T + .5, .12); key('judge', 'lean', 0, T + 1.3, .25); key('judge', 'hat', 1.3, T + .5, .15); key('judge', 'hat', 0, T + 1.2, .15); face('judge', 'shock', .5); for (const w of ['gus']) { key(w, 'lean', -.18, T + .4, .12); key(w, 'lean', 0, T + 1.1, .25); }
const FLY = T + .55; fx.push({ k: 'fly', t: FLY, d: 2.2, x0: 860, y0: 360, x1: 2130, y1: 724 }); for (const w of ['gus', 'wendell', 'dot', 'judge', 'plunk']) key(w, 'track', FLY, FLY, 0); S('slidewhistle', .75); say('w14', { still: 1, over: 1 });
wait(1.25); face('wendell', 'neutral'); key('wendell', 'lean', 0, T, .2); key('wendell', 'nose', 0, T, .4); for (const w of ['gus', 'wendell', 'dot']) face(w, 'think'); hands('gus', 'rest'); hands('dot', 'rest'); hands('plunk', 'rest'); cut(1500, 500, .92, { zd: 0 }); wait(1.0);
T = FLY + 2.02; cut(2060, 640, 1.7); T = FLY + 2.2; key('plunk', 'stache', 'curl', T); S('splat'); face('plunk', 'shock'); face('judge', 'shock', 0, 0); hands('judge', 'rest'); for (const w of ['gus', 'wendell', 'dot', 'judge', 'plunk']) key(w, 'track', 0, T, 0); key('plunk', 'stacheWob', 14, T, .8); wait(1.1);
cut(1030, 470, 1.35); look('gus', 860); hands('judge', 'mouthcover', 0, .1); face('judge', 'terror', 0, 0); wait(.35); say('g16', { face: 'shock', hands: 'pointL', gap: .12 });
cu('judge', 1.8); hands('judge', 'shout'); say('j4', { still: 1, face: 'terror', gap: .35 }); S('ding_joke', -.3);
cu('plunk', 2.1, { dy: -10 }); for (const w of ['gus', 'plunk']) free(w); say('p5', { face: 'happy', hands: 'cheeks', gap: .3 }); hands('plunk', 'rest');
cut(1030, 500, 1.3); face('gus', 'suspicious'); hands('gus', 'crossed'); say('j5', { face: 'worried', hands: 'clasp', gap: .3 });
cu('dot', 2.05, { zd: .05 }); face('dot', 'neutral', 0, 0); wait(.3); say('d13', { face: 'smug', hands: 'chin', gap: .7 }); S('sting_scheme', -1.0, .8);

// TAG
scene('ext', { tod: 'dusk' }); S('sting_evening'); cut(960, 540, 1.0, { zd: .03 }); wait(2.4);
scene('shop', { tod: 'dusk', clock: [6, 40], trophy: 1 }); key('judge', 'on', 0, T, 0); place('gus', 1900); place('dot', 1620); place('wendell', 1380); place('plunk', 2310); face('gus', 'proud', 0, 0); face('dot', 'deadpan', 0, 0); face('wendell', 'happy', 0, 0); face('plunk', 'happy', 0, 0); hands('gus', 'hips', 0, 0); hands('dot', 'crossed', 0, 0); hands('wendell', 'rest', 0, 0); hands('plunk', 'clasp', 0, 0); for (const w of ['gus', 'dot', 'wendell', 'plunk']) look(w, 2115);
cut(2115, 420, 2.3, { pan: [1900, 560, 1.2], pd: 2.6, pdelay: .7 }); wait(1.2); say('g17', { still: 1, gap: .3 });
mid('dot', 'gus', 1.65, 40); free('dot'); say('d14', { still: 1, face: 'dry', gap: .4 }); free('gus'); look('gus', 1620); say('g18', { face: 'smug', hands: 'thumb', gap: .35 }); hands('gus', 'rest');
cu('plunk', 2.05, { dy: -20 }); free('plunk'); hands('plunk', 'hips'); say('p6', { still: 1, face: 'smug', gap: .35 });
S('romance'); mid('gus', 'plunk', 1.4, 60, { zd: .02 }); free('gus'); face('gus', 'tender'); hands('gus', 'heart'); say('g19', { still: 1, gap: .3 });
cu('plunk', 2.15, { dy: -10 }); say('p7', { still: 1, face: 'smug', hands: 'point', gap: .3 });
S('romance_stop'); cu('gus', 2.1, { zd: .03 }); look('gus', 1900); face('gus', 'think'); wait(.8); look('gus', 2310); wait(.7); look('gus', 1900); wait(.6); free('gus'); say('g20', { face: 'deadpan', still: 1, gap: .3 });
mid('gus', 'plunk', 1.4, 60); S('button'); hands('plunk', 'shrug'); face('plunk', 'dry'); wait(1.1);
// CREDITS
scene('credits'); S('theme_end'); wait(7.6); place('wendell', 960); scene('black'); wait(.35); say('w15', { still: 1, gap: .1 }); S('gust', .1, .8); say('w16', { still: 1, gap: .5 });
export const DUR = T;

// ---------- pose solver ----------
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const blinkT = {}; Object.keys(CAST).forEach((w, i) => { const b = []; let t = hash(i) * 2; while (t < T) { b.push(t); if (hash(t + i) > .82) b.push(t + .26); t += 1.7 + hash(t * 3 + i * 7) * 3.2; } for (const k of tracks[w]?.blinkAt || []) b.push(k.t); blinkT[w] = b; });
export const spk = t => says.filter(s => s.t <= t && t < s.end + .12);
export const flyPos = (f, t) => { // blown back, then a long looping arc across the shop
  const q = clamp((t - f.t) / f.d), e = clamp((q - .12) / .88);
  return [f.x0 - 260 * sin(min(1, q / .2) * PI) * (q < .2) + (f.x1 - f.x0) * e * e * (3 - 2 * e), f.y0 + (f.y1 - f.y0) * q - sin(q * PI) * 330 + sin(q * PI * 6) * 26, q * PI * 8];
};
export function pose(who, t, speakers = spk(t)) {
  if (!val(who, 'on', t, 0)) return null;
  const g = (k, d = 0) => val(who, k, t, d), x = g('x'), p = { t, x, y: 930, seated: g('seated', 0) };
  for (const k of ['smile', 'brow', 'raise', 'skew', 'lid', 'low', 'gape', 'tilt', 'sweat', 'red', 'nose', 'brushRot', 'lean', 'hat', 'jump', 'squeeze', 'grit']) p[k] = g(k); for (const k of ['eye', 'pupil', 'sq']) p[k] = g(k, 1);
  p.sweat = p.sweat > .5; p.hy = g('hy'); p.stache = g('stache', null); p.stacheWob = g('stacheWob'); if (who === 'judge') p.hat = g('hat');
  const seed = Object.keys(CAST).indexOf(who); p.breath = sin(t * 2 + seed) * 3; p.hy += sin(t * 2 + seed) * 1.6; p.shake = g('shake') * sin(t * 75) * 2.6; p.wob = t * 2.2 + seed;
  // walk
  const v = (val(who, 'x', t + .04, 0) - val(who, 'x', t - .04, 0)) / .08; p.moving = abs(v) > 30 && abs(v) < 5e3 ? min(1, abs(v) / 160) : 0; const step = who === 'plunk' ? 100 : 190; p.walk = x / step; if (p.moving) p.hy += -abs(sin(p.walk * PI * 2)) * 9;
  // eyes and head follow the speaker unless told otherwise
  const me = speakers.find(s => s.who === who), other = [...speakers].reverse().find(s => s.who !== who); let target = val(who, 'look', t, undefined);
  const tr = val(who, 'track', t, 0), f = tr && fx.find(f => f.k === 'fly'); let ly = 0;
  const auto = tt => { const o = says.filter(s => s.t <= tt && s.who !== who && !(s.who === 'gus' && val('gus', 'lid', tt, 0) > .9)); const l = o[o.length - 1]; return l && tt - l.end < 6 ? val(l.who, 'x', tt, x) : x; };
  const turnFor = tt => { const L = val(who, 'look', tt, undefined), X = val(who, 'x', tt, 0), q = L ?? auto(tt - .12); return clamp((q - X) / 330, -1, 1); };
  let turn = 0, n = 0; for (const d of [0, .06, .12, .18]) { turn += turnFor(t - d); n++; } turn /= n; if (p.moving > .3) turn = Math.sign(v) * .8;
  if (f) { const [fx_, fy] = flyPos(f, t); turn = clamp((fx_ - x) / 400, -1, 1); ly = clamp((fy - (930 + CAST[who].head)) / 300, -1, .6); p.tilt += -turn * .05; }
  p.turn = turn * .85; p.lx = clamp(turnFor(t) * .8 + (f ? turn * .4 : 0) + (p.lid < .9 ? (hash(floor(t * .9) + seed * 9) - .5) * .16 : 0), -1, 1); if (f) p.lx = turn * .8; p.ly = ly || (who === 'plunk' ? -.25 : who === 'judge' ? .3 : 0);
  if (target != null && target === x) p.lx *= .3;
  p.blink = 0; for (const b of blinkT[who]) if (t >= b && t < b + .17) p.blink = max(p.blink, t - b < .042 ? .6 : t - b < .125 ? 1 : .5);
  // speech: mouth shapes from the recording, head bob from its loudness
  p.mouth = 'X'; const s = me; if (s && t < s.end) { const q = t - s.t; let m = 'X'; for (const [a, k] of s.v.cues) if (a <= q + .02) m = k; p.mouth = m; const e = s.v.env, i = floor(q * FPS); p.loud = e[i] ?? 0; const sm = ((e[i - 2] || 0) + (e[i - 1] || 0) + (e[i] || 0) + (e[i + 1] || 0)) / 4; p.hy += (.45 - sm) * 13; p.tilt += sin(q * 3.1 + seed) * .035 * (.4 + sm); p.hs = 1 - (sm - .4) * .045; p.raise += (sm - .3) * .45; if (s.v.fx === 'scream' || s.v.fx === 'yell') { p.loud = 1.35; p.shake += sin(t * 90) * 4; } }
  for (const [n, d] of [['L', -1], ['R', 1]]) { const w = who + n, G = (k, z) => val(w, k, t, z), L = CAST[who].arm; const a = { x: G('x', .32 * d * L), y: G('y', 1.62 * L), h: G('h', 'relax'), over: G('over', 0), prop: G('prop', null), rot: G('rot', null) ?? undefined, show: G('show', 0), front: 0 }; if (me && t < me.end) { const e = me.v.env[floor((t - me.t) * FPS)] || 0; a.y -= e * 13 * (a.y < L * 1.4) * (d > 0 ? 1 : .6); a.x += sin((t - me.t) * 5 + d) * 5; } if (p.moving) a.x += sin(p.walk * PI * 2 + (d > 0 ? 0 : PI)) * 26; if (g('pose', '') === 'wave' && d > 0) a.x += sin(t * 15) * 22; if (who === 'plunk' && d > 0) a.y = min(a.y, 78); p['arm' + n] = a; }
  return p;
}
export const setState = t => { const s = [...scenes].reverse().find(s => s.t <= t) || scenes[0]; return { ...s, local: t - s.t, end: scenes[scenes.indexOf(s) + 1]?.t ?? DUR, door: val('set', 'door', t, 0), bell: val('set', 'bell', t, 0) }; };
export function camera(t) {
  const c = [...cams].reverse().find(c => c.t <= t) || cams[0], q = t - c.t; let { x, y, z } = c;
  if (c.pan) { const e = EASE(clamp((q - (c.pdelay || 0)) / c.pd)); x += (c.pan[0] - x) * e; y += (c.pan[1] - y) * e; z += (c.pan[2] - z) * e; } else z *= 1 + c.zd * q;
  if (c.shakeAt != null && q > c.shakeAt) { const d = c.shakeD || .55, a = max(0, 1 - (q - c.shakeAt) / d) * 20; x += sin(q * 71) * a; y += cos(q * 87) * a; } return { x, y, z };
}
if (process.argv[2] === '--cues') { fs.writeFileSync(new URL('./build/cues.json', import.meta.url), JSON.stringify({ dur: DUR, says: says.map(({ id, who, t, end, v }) => ({ id, who, t, end, text: v.text })), sfx, scenes, cuts: cams.map(c => c.t) })); console.log('duration', DUR.toFixed(1), 'cuts', cams.length); }
