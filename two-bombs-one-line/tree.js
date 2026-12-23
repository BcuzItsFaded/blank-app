// Where every scene hangs in the crown, when it is drawn, and the last stroke that turns them into a tree.
import { Pen, S } from './scenes.js';
import { hash } from '/core/lib.js';
export const BOX = 206, ROW = 226;
const ROWS = [['hook', 'home', 'three', 'portrait', 'years'], ['shipyard', 'hiroshima', 'circle', 'bandaged', 'train'], ['arrival', 'bandage', 'works', 'clock', 'circle2'],
  ['stand', 'hands', 'illness', 'stair', 'rebuild'], ['interpret', 'teacher', 'ship', 'poem', 'dove'], ['listen', 'certificate', 'others', 'testimony'], ['un', 'chair']];
export const POS = {};
export const droop = x => 34 * (x / 500) ** 2;
ROWS.forEach((row, r) => row.forEach((n, i) => { const left = -row.length * BOX / 2, rev = r % 2, c = left + (i + .5) * BOX, cx = rev ? -c : c; POS[n] = { x: cx + (rev ? 100 : -100), y: r * ROW, fx: rev ? -1 : 1, cx, r }; }));
for (const p of Object.values(POS)) p.g = p.y + droop(p.cx);   // ground height at the middle of the box
export const Y7 = POS.chair.y + droop(200), BOTTOM = Y7 + 545;
const CY = 590, RX = 640, RY = 860;

function crown() {   // the last stroke, in world units: trunk, roots, trunk, the crown's edge
  const p = new Pen(POS.chair.x + 200, Y7), y = Y7;
  p.s(236, y + 24, 214, y + 62, 150, y + 92, 104, y + 150, 86, y + 260, 92, y + 380, 130, y + 455, 210, y + 500, 340, y + 526).s(230, y + 524, 150, y + 506, 90, y + 512, 40, y + 540, 0, y + 508, -50, y + 536, -100, y + 510, -170, y + 508, -250, y + 528, -350, y + 524);
  p.s(-220, y + 498, -134, y + 452, -94, y + 378, -88, y + 262, -106, y + 150, -150, y + 96);
  const E = a => { const c = Math.cos(a), s = Math.sin(a), n = 2 / 2.7; return [RX * Math.sign(c) * Math.abs(c) ** n, CY + RY * Math.sign(s) * Math.abs(s) ** n]; };
  const a0 = Math.PI * .6, a1 = Math.PI * 2.4, N = 25, A = []; let acc = 0; for (let i = 0; i < N; i++) { const w = .75 + .5 * hash(i + 3); A.push(w); acc += w; }
  let u = 0, prev = [p.x, p.y];
  for (let i = 0; i <= N; i++) { const q = E(a0 + (a1 - a0) * u / acc), D = Math.hypot(q[0] - prev[0], q[1] - prev[1]); if (D > 1) { const R = D * .58; p.arc(R, q[0], q[1]); } prev = q; u += A[i] || 0; }
  return p.s(150, y + 96, 104, y + 150);
}
function shoot() {   // the one green stretch: a new shoot from the old trunk
  const y = Y7, p = new Pen(104, y + 150), leaf = (x, yy, L, a, w = .3) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + (u * c - v * s) * L, yy + (u * s + v * c) * L]; p.l(x, yy).s(...q(.3, -w), ...q(.7, -w * .8), ...q(1, 0)).s(...q(.7, w * .8), ...q(.3, w), ...q(0, 0)); };
  p.s(92, y + 200, 89, y + 250).s(112, y + 252, 140, y + 236); leaf(140, y + 236, 62, .5); p.s(158, y + 222, 172, y + 204); leaf(172, y + 204, 66, -.05); p.s(182, y + 184, 188, y + 160); leaf(188, y + 160, 74, -1.15);
  return p;
}

export function buildSegs(story) {
  const V = story.VO, a = (id, u = 0) => V[id].t + V[id].d * u, end = id => V[id].t + V[id].d;
  // [name, scene, start time, style tremble, dryness]
  const K = [['hook', -.5], ['home', a('a2', -.05)], ['three', a('a3')], ['portrait', a('a4', -.02)], ['years', a('a5', .25)], ['shipyard', a('b1')], ['hiroshima', a('b2')], ['circle', a('b3')],
    ['bandaged', a('b4') - .45, 1, .5], ['train', a('c1'), .6, .25], ['arrival', a('c1', .5), .5, .15], ['bandage', a('c2'), .35, .1], ['works', a('c2', .52), .15], ['clock', a('c3')], ['circle2', a('d1')],
    ['stand', a('d2') - .55, 1.1, .6], ['hands', a('d3', -.1), .5, .25], ['illness', a('d4'), 1.1, .7], ['stair', a('d5'), .7, .4], ['rebuild', a('e1'), .4, .15],
    ['interpret', a('e2')], ['teacher', a('e2', .34)], ['ship', a('e2', .67)], ['poem', a('e3')], ['dove', a('e3', .5)], ['listen', a('e4')], ['certificate', a('f1')], ['others', a('f2')], ['testimony', a('f3')], ['un', a('f4')],
    ['chair', a('g1'), .35, .35], ['crown', a('g2')], ['shoot', a('g6')]];
  const segs = [], stops = [];
  K.forEach(([id, t0, tr = 0, dry = 0], i) => {
    let t1 = i + 1 < K.length ? K[i + 1][1] : a('g7') + .3;
    const P = POS[id], tf = P && { x: P.x, y: P.y, fx: P.fx, bend: droop }, st = { tr, dry };
    if (id === 'circle' || id === 'circle2') {
      const tc = end(id === 'circle' ? 'b3' : 'd1') + .05; stops.push({ t: tc, t1, cx: P.cx, cy: P.g - 82, r: 96 });
      segs.push({ id, style: st, t: [t0, tc], parts: [{ d: S.circle(new Pen()).pts, tf }], slowK: .4 });
      // the pen waits; the next scene's window begins only when it moves again
      segs.push({ id: id + 'b', style: { tr: 1, dry: .5 }, t: [t1, t1 + .45], parts: [{ d: S.after(new Pen()).pts, tf }] }); K[i + 1][1] = t1 + .45;
      return;
    }
    if (id === 'hook') { const p = new Pen(-46, 0); p.l(0, 0); segs.push({ id, style: st, t: [t0, t1 - .1], parts: [{ d: p.pts, tf }, { d: S.hook(new Pen()).pts, tf }], slowK: 1 }); return; }
    if (id === 'crown') { segs.push({ id, style: st, t: [t0, t1 - .35], parts: [{ d: crown().pts }], slowK: .5 }); return; }
    if (id === 'shoot') { segs.push({ id, style: { ...st, green: 1 }, t: [t0 - .35, t1], parts: [{ d: shoot().pts }], slowK: .8 }); return; }
    if (id === 'chair') t1 = end('g1') + .5;      // the pen rests by the chair
    segs.push({ id, style: st, t: [t0, t1 - (id === 'chair' ? 0 : Math.min(.4, (t1 - t0) * .14))], parts: [{ d: S[id](new Pen()).pts, tf }], slowK: 1.3 });
  });
  return { segs, stops, K };
}
