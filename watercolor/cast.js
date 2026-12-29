// The cast: Girl, Fox and Whale, drawn as jointed line-and-wash figures.
const INK = 'rgba(62,38,44,.62)';
const C = { coat: '#e4482f', coatD: '#b52f28', scarf: '#f2b632', scarfD: '#d38f1e', hair: '#4a3034', skin: '#f8d6bb', blush: '#ee8f80', boot: '#2a7480', leg: '#6d5a72', can: '#6f9aa3', canD: '#4c7480',
  fox: '#e8812f', foxD: '#c25f22', cream: '#fdf1de', sock: '#54363a', whale: '#33608a', whaleD: '#22406b', whaleL: '#5f93ac', belly: '#d9e8ea' };

// two-bone limb; returns joint
function ik(a, b, l1, l2, dir) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - .5), k = Math.atan2(dy, dx), q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * dir; return [a[0] + Math.cos(k + q) * l1, a[1] + Math.sin(k + q) * l1]; }

/* ---------- poses for the girl (feet at y=0, ~185 units tall) ---------- */
function stride(ph, A, lift) { ph = ((ph % 1) + 1) % 1; if (ph < .5) return [A - ph * 4 * A, 0]; const k = (ph - .5) * 2; return [-A + 2 * A * ss(0, 1, k), -Math.sin(k * Math.PI) * lift]; }
function walkPose(ph, A = 21, lift = 13, o = {}) {
  const sw = Math.cos(ph * TAU);
  return { hip: [0, -58 - Math.abs(Math.sin(ph * TAU)) * 4 + 2], feet: [stride(ph, A, lift), stride(ph + .5, A, lift)], hands: [[-sw * 24 + 4, -74], [sw * 24 + 4, -74]], lean: 4, tilt: Math.sin(ph * TAU * 2) * .03, sway: sw * 4, ...o };
}
const standPose = (t, o = {}) => ({ hip: [0, -58 + Math.sin(t * 2.2) * 1], feet: [[-9, 0], [10, 0]], hands: [[-25, -72], [27, -72]], lean: 0, tilt: 0, sway: Math.sin(t * 1.4) * 1.5, ...o });

function can(c, x, y, rot, s = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  line(c, [[-12, 2], [-10, -8], [2, -10], [12, 2]], C.canD, 3);
  shape(c, [[-13, 6], [13, 6], [16, 30], [-16, 30]], C.can, INK); shape(c, [[-13, 20], [14, 20], [16, 30], [-16, 30]], rgba(C.canD, .6));
  brush(c, [[13, 24], [24, 14], [33, 2]], [8, 4], C.can, INK); shape(c, [[29, 0], [38, -4], [40, 3], [34, 8]], C.canD, INK);
  c.restore();
}
function face(c, r, e) { // drawn around the head centre, looking right
  const { open = 1, lx = 0, ly = 0, smile = .4, blush = .6, brow = 0, happy = 0 } = e;
  for (const [ex, k] of [[3, 1], [20, .85]]) {
    const x = ex + lx * 4, y = 3 + ly * 4;
    if (happy > .5) line(c, [[x - 4 * k, y + 1], [x, y - 3.4], [x + 4 * k, y + 1]], '#33222a', 2.3);
    else if (open < .2) line(c, [[x - 4 * k, y], [x, y + 2.4], [x + 4 * k, y]], '#33222a', 2);
    else oval(c, x, y, 2.9 * k, 4.1 * open, '#33222a');
    line(c, [[x - 5 * k, y - 10 - brow * 3 + (ex < 10 ? 0 : -brow * 0)], [x + 4 * k, y - 11 - brow * 3]], 'rgba(74,48,52,.7)', 1.6);
  }
  oval(c, -3, 13, 6.5, 4.6, rgba(C.blush, blush)); oval(c, 24, 12, 4.5, 4.2, rgba(C.blush, blush));
  const mx = 13 + lx * 3, my = 14 + ly * 2;
  if (smile > .75) shape(c, [[mx - 6, my], [mx, my + 1.5], [mx + 6, my], [mx, my + 8]], '#a8353a', INK, 1);
  else line(c, [[mx - 5, my + 2 - smile * 3], [mx, my + 1 + smile * 3], [mx + 5, my + 2 - smile * 3]], '#7a3a3c', 1.8);
}
function girl(c, { x, y, s = 1, f = 1, rot = 0, t = 0, wind = .3, pose, e = {}, canA = null, canS = .8, scarfLift = 0 }) {
  const { hip, feet, hands, lean, tilt, sway } = pose, sh = [hip[0] + lean, hip[1] - 54], hd = [sh[0] + lean * .5 + 2, sh[1] - 35];
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * f, s);
  // scarf tails stream behind
  for (const [k, w, col] of [[1, 9, C.scarfD], [0, 11, C.scarf]]) { const P = []; for (let i = 0; i < 7; i++) { const q = i / 6; P.push([sh[0] - 6 - q * (18 + 62 * wind) + k * 4, sh[1] + 2 + q * (44 * (1 - wind) + k * 10) + Math.sin(t * 7 - q * 5 + k) * q * (4 + 11 * wind) - scarfLift * q * 30]); } brush(c, P, u => w * (.7 + u * .5), col, INK, 1.2); }
  const limbLeg = (i, col) => { const h = [hip[0] + (i ? 7 : -5), hip[1] + 6], ft = [feet[i][0], feet[i][1] - 9], kn = ik(h, ft, 27, 27, -1); brush(c, [h, kn, ft], [13, 9], col, INK); const a = Math.atan2(ft[1] - kn[1], ft[0] - kn[0]) - Math.PI / 2; c.save(); c.translate(ft[0], ft[1]); c.rotate(a * .8); shape(c, [[-7, -14], [7, -14], [8, -1], [17, 3], [17, 9], [-7, 9]], C.boot, INK); c.restore(); };
  const arm = (i, col) => { const a = [sh[0] + (i ? 9 : -9), sh[1] + 9], el = ik(a, hands[i], 22, 22, i ? 1 : 1); if (i === 1 && canA !== null) can(c, hands[1][0], hands[1][1], canA, canS); brush(c, [a, el, hands[i]], [16, 13], col, INK); oval(c, hands[i][0], hands[i][1], 5.6, 5.6, C.skin, 0, INK, 1.3); };
  arm(0, C.coatD); limbLeg(0, mixc(C.leg, '#40304a', .35)); limbLeg(1, C.leg);
  // raincoat
  const hx = hip[0] + sway;
  shape(c, [[sh[0] - 10, sh[1] - 4], [sh[0] - 17, sh[1] + 10], [hx - 27 - wind * 5, hip[1] + 6], [hx - 31 - wind * 7, hip[1] + 17], [hx, hip[1] + 21], [hx + 29, hip[1] + 16], [hx + 25, hip[1] + 4], [sh[0] + 16, sh[1] + 10], [sh[0] + 10, sh[1] - 4]], C.coat, INK);
  shape(c, [[sh[0] - 13, sh[1] + 8], [hx - 25 - wind * 5, hip[1] + 6], [hx - 28 - wind * 7, hip[1] + 16], [hx - 8, hip[1] + 18], [hx - 12, hip[1] - 10]], rgba(C.coatD, .55));
  for (const k of [.25, .5, .75]) oval(c, lerp(sh[0], hx, k) + 9, lerp(sh[1] + 4, hip[1] + 14, k), 2.2, 2.2, C.cream);
  arm(1, C.coat);
  // hood resting on the shoulders, scarf wrap
  shape(c, [[sh[0] - 22, sh[1] - 2], [sh[0] - 12, sh[1] - 13], [sh[0] + 10, sh[1] - 9], [sh[0] + 6, sh[1] + 5], [sh[0] - 14, sh[1] + 8]], C.coatD, INK);
  shape(c, [[sh[0] - 13, sh[1] - 8], [sh[0] + 14, sh[1] - 9], [sh[0] + 16, sh[1] + 2], [sh[0], sh[1] + 6], [sh[0] - 14, sh[1] + 2]], C.scarf, INK);
  // head
  c.translate(hd[0], hd[1]); c.rotate(tilt); const bl = Math.sin(t * 6) * 2 * wind;
  shape(c, [[4, -37], [-22, -31], [-37, -8], [-41 - wind * 15, 12 + bl], [-38 - wind * 20, 25 - wind * 13 + bl], [-20, 25], [0, 18], [24, 10], [30, -14]], C.hair, INK);
  shape(c, [[-20, -12], [-19, 10], [-4, 27], [14, 29], [29, 18], [33, 0], [27, -18], [4, -26]], C.skin, INK);
  face(c, 31, e);
  shape(c, [[4, -38], [-24, -30], [-36, -6], [-31, 18], [-22, 19 + bl], [-17, 2], [-11, -9], [0, -14], [9, -8], [16, -14], [25, -9], [35, -4], [33, -20], [22, -34]], C.hair, INK);
  line(c, [[-20, -25], [-4, -32], [14, -30]], 'rgba(255,235,220,.32)', 4);
  c.restore();
}

/* ---------- fox (faces right, feet at y=0) ---------- */
function foxHead(c, x, y, rot, { perk = 1, open = 1, happy = 0, t = 0 }, k = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  const er = (1 - perk) * .9;
  for (const [ex, col, d] of [[4, C.foxD, .1], [-9, C.fox, 0]]) { c.save(); c.translate(ex, -13); c.rotate(-er - .12 + d); shape(c, [[-8, 4], [-5, -14], [-1, -26], [6, -12], [9, 3]], col, INK, 1.3); shape(c, [[-3, 0], [-1, -18], [4, 0]], C.sock); c.restore(); }
  shape(c, [[-20, -4], [-12, -16], [4, -18], [17, -9], [34, 3], [36, 8], [20, 14], [2, 16], [-14, 12]], C.fox, INK);
  shape(c, [[-14, 11], [-6, 4], [10, 5], [22, 3], [35, 7], [20, 13], [2, 16]], C.cream);
  oval(c, 35, 4, 4, 3.4, '#33222a');
  if (happy > .5) line(c, [[6, -2], [10, -6], [14, -2]], '#33222a', 2.2); else oval(c, 11, -3, 2.5, 3.2 * open, '#33222a');
  line(c, [[32, 9], [24, 11], [17, 9]], INK, 1.4); c.restore();
}
function tail(c, x, y, t, lift, len = 1) { const P = []; for (let i = 0; i < 8; i++) { const q = i / 7; P.push([x - q * 66 * len, y - Math.sin(q * 2.4) * 34 * lift + Math.sin(t * 5 - q * 3) * q * 9 + q * 8]); } const w = u => 8 + 27 * Math.sin(Math.pow(u, .8) * 2.75); brush(c, P, w, C.fox, INK); const T = P.slice(5); brush(c, T, u => w(.71 + u * .29) * .92, C.cream); }
function fox(c, { x, y, s = 1, f = 1, rot = 0, t = 0, ph = 0, A = 15, lift = 9, headY = 0, headR = 0, perk = 1, tl = .8, sit = 0, gallop = 0, e = {} }) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * f, s);
  if (sit) {
    tail(c, -22, -8, t * .6, tl * .7, .95);
    brush(c, [[14, -44], [17, -22], [18, -3]], [13, 9], C.foxD, INK); shape(c, [[-26, 0], [-30, -22], [-14, -46], [6, -62], [22, -58], [22, -34], [12, -8], [10, 0]], C.fox, INK);
    shape(c, [[10, -56], [23, -54], [22, -34], [13, -20], [8, -36]], C.cream); shape(c, [[-24, -2], [-22, -22], [-4, -26], [8, -8], [6, 0]], rgba(C.foxD, .5));
    brush(c, [[9, -40], [10, -20], [11, -3]], [14, 9], C.fox, INK); brush(c, [[11, -16], [12, -3]], [10, 9], C.sock); oval(c, 14, -2, 8, 4, C.sock); oval(c, -4, -2, 12, 4.4, C.sock);
    foxHead(c, 14, -78 + headY, headR, { perk, t, ...e }, 1); c.restore(); return;
  }
  const b = Math.sin(ph * TAU * (gallop ? 1 : 2)) * (gallop ? 7 : 2), pitch = gallop ? Math.cos(ph * TAU) * .16 : 0; c.translate(0, b - (gallop ? 6 : 0)); c.rotate(pitch);
  const o = gallop ? [0, .1, .5, .6] : [0, .5, .5, 0];
  const leg = (i, hx, hy, dir, col) => { const p = stride(ph + o[i], A, lift), ft = [hx + p[0] + (dir < 0 ? 2 : -4), p[1] - 3 - b], kn = ik([hx, hy], ft, 21, 21, dir); brush(c, [[hx, hy], kn, ft], [15, 7.5], col, INK); brush(c, [[lerp(kn[0], ft[0], .35), lerp(kn[1], ft[1], .35)], ft], [9, 7], C.sock); oval(c, ft[0] + 3, ft[1], 6.5, 3.6, C.sock); };
  tail(c, -36, -44, t, tl);
  leg(1, -26, -36, 1, C.foxD); leg(3, 26, -36, -1, C.foxD);
  shape(c, [[-40, -46], [-24, -56], [4, -54], [26, -60], [40, -66 + headY * .4], [46, -52], [36, -32], [10, -28], [-14, -31], [-36, -30]], C.fox, INK);
  shape(c, [[36, -60 + headY * .3], [47, -50], [36, -31], [14, -28], [26, -42]], C.cream);
  leg(0, -28, -38, 1, C.fox); leg(2, 28, -38, -1, C.fox);
  foxHead(c, 50, -72 + headY, headR - pitch * .6, { perk, t, ...e }); c.restore();
}

/* ---------- the rain whale (~1000 units long, faces right) ---------- */
const WS = [0, .035, .11, .24, .4, .55, .7, .82, .92, 1], WT = [6, 44, 84, 110, 114, 98, 66, 40, 22, 15], WB = [8, 52, 104, 138, 134, 100, 60, 34, 20, 15];
const interp = (X, Y, s) => { let i = 1; while (i < X.length - 1 && s > X[i]) i++; const k = clamp((s - X[i - 1]) / (X[i] - X[i - 1])); return lerp(Y[i - 1], Y[i], k); };
function whaleSpine(s, ph, amp = 1) { return [480 - s * 950, amp * (Math.sin(ph - s * 2.7) * (10 + 92 * Math.pow(s, 1.7)) - Math.sin(s * Math.PI) * 10)]; }
function whaleAt(o, s, side = -1) { const p = whaleSpine(s, o.ph, o.amp ?? 1), q = whaleSpine(s + .02, o.ph, o.amp ?? 1), a = Math.atan2(p[1] - q[1], p[0] - q[0]), r = side < 0 ? interp(WS, WT, s) : interp(WS, WB, s); const lx = p[0] + Math.sin(a) * r * -side * 1, ly = p[1] + side * Math.cos(a) * r, k = o.s * (o.f || 1), R = o.rot || 0, X = lx * k, Y = ly * o.s; return { x: o.x + X * Math.cos(R) - Y * Math.sin(R), y: o.y + X * Math.sin(R) + Y * Math.cos(R), a: a * (o.f || 1) + R }; }
function whale(c, o) {
  const { x, y, s, f = 1, rot = 0, ph, amp = 1, eye = 1, col = C.whale, dark = C.whaleD, light = C.whaleL, belly = C.belly, ink = 'rgba(28,34,66,.55)', sing = 0 } = o;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * f, s);
  const N = 26, at = (q, k) => { const p = whaleSpine(q, ph, amp), z = whaleSpine(q + .01, ph, amp), l = Math.hypot(p[0] - z[0], p[1] - z[1]), nx = -(p[1] - z[1]) / l, ny = (p[0] - z[0]) / l, r = k < 0 ? interp(WS, WT, q) : interp(WS, WB, q); return [p[0] + nx * r * k, p[1] + ny * r * k]; };
  // far flipper and flukes
  const fl = Math.sin(ph - 1.2), fb = at(.3, .8);
  brush(c, [fb, [fb[0] - 20, fb[1] + 70 + fl * 20], [fb[0] - 90, fb[1] + 130 + fl * 60]], u => 60 * (1 - u * .75), dark, ink, 2.5);
  const te = whaleSpine(1, ph, amp), tq = whaleSpine(.93, ph, amp), ta = Math.atan2(te[1] - tq[1], te[0] - tq[0]) + Math.PI, fk = Math.sin(ph - 3.5);
  c.save(); c.translate(te[0], te[1]); c.rotate(ta);
  shape(c, [[22, -4], [-10, -26], [-60, -78 - fk * 26], [-128, -104 - fk * 48], [-108, -58 - fk * 24], [-64, -14], [-44, 4], [-20, 10]], dark, ink, 2.5);
  shape(c, [[24, -10], [-14, 12], [-66, 44 - fk * 34], [-140, 50 - fk * 62], [-108, 16 - fk * 26], [-58, -8], [-20, -14]], col, ink, 2.5); c.restore();
  // body
  const top = [], bot = []; for (let i = 0; i <= N; i++) { top.push(at(i / N, -1)); bot.unshift(at(i / N, 1)); }
  const body = top.concat(bot); const g = c.createLinearGradient(0, -120, 0, 150); g.addColorStop(0, dark); g.addColorStop(.45, col); g.addColorStop(1, light);
  shape(c, body, g); c.save(); path(c, body); c.clip();
  // blooms of colour inside the skin
  const r = rng(12); for (let i = 0; i < 34; i++) { const q = r() * .95, k = r() * 1.5 - .95, p = at(q, k), z = 18 + r() * 60; oval(c, p[0], p[1], z * 1.5, z, rgba([light, dark, '#7a6aa8', '#3f8f9f'][i % 4], .16), r() * 3); }
  const B = []; for (let i = 0; i <= 14; i++) B.push(at(.0 + i / 14 * .66, lerp(.18, 1, Math.pow(i / 14, 1.5)) + (i > 2 && i < 8 ? .1 : 0))); for (let i = 14; i >= 0; i--) B.push(at(i / 14 * .66, 1.15));
  shape(c, B, belly);
  for (let j = 1; j < 8; j++) { const P = []; for (let i = 0; i <= 10; i++) { const q = .03 + i / 10 * (.5 - j * .012); P.push(at(q, lerp(.18 + j * .115, 1, Math.pow(q / .66, 1.5)))); } line(c, P, 'rgba(70,110,140,.42)', 2.2); }
  // pale freckles, like stars
  for (let i = 0; i < 90; i++) { const q = .05 + r() * .85, k = -.92 + r() * .95, p = at(q, k); if (k < .15 + q * .5) oval(c, p[0], p[1], 1.2 + r() ** 3 * 7, 1.2 + r() ** 3 * 6, `rgba(236,246,246,${.35 + r() * .5})`); }
  c.restore(); shape(c, body, null, ink, 3);
  // mouth, eye, cheek
  const M = []; for (let i = 0; i <= 8; i++) M.push(at(.004 + i / 8 * .2, .13 + Math.sin(i / 8 * 2.9) * .13 - (i > 6 ? (i - 6) * .055 : 0) + sing * .05)); line(c, M, 'rgba(28,34,66,.75)', 3.4);
  const E = at(.205, -.04); oval(c, E[0], E[1], 17, 13, rgba(light, .8)); if (eye > .25) { oval(c, E[0], E[1], 8.5, 9 * eye, '#1c2038'); oval(c, E[0] + 3, E[1] - 3, 2.6, 2.6, '#ffffff'); } else line(c, [[E[0] - 12, E[1] - 1], [E[0], E[1] + 6], [E[0] + 12, E[1] - 1]], '#1c2038', 4);
  line(c, [[E[0] - 16, E[1] - 14], [E[0], E[1] - 20], [E[0] + 15, E[1] - 13]], 'rgba(28,34,66,.5)', 2.6);
  const K = at(.225, .24); oval(c, K[0], K[1], 24, 13, 'rgba(236,140,150,.42)');
  // near flipper
  const nb = at(.33, .5); const A = [nb, [nb[0] - 34, nb[1] + 60 + fl * 22], [nb[0] - 92, nb[1] + 122 + fl * 62], [nb[0] - 172, nb[1] + 158 + fl * 112]];
  brush(c, A, u => 82 * Math.pow(1 - u, .7) + 10, col, ink, 2.5); brush(c, A.map(p => [p[0] + 9, p[1] + 9]), u => 34 * (1 - u) + 3, rgba(belly, .55));
  c.restore();
}

/* ---------- close-up portrait ---------- */
function portrait(c, { t, look = 0, open = 1, smile = 0, wind = 0, brow = 0, lx = 0, foxUp = 0 }) {
  const b = Math.sin(t * 1.8) * 4; c.save(); c.translate(880, 560 + b); c.rotate(-.02 - look * .05);
  const strand = (x, y, len, w, k) => { const P = []; for (let i = 0; i < 8; i++) { const q = i / 7; P.push([x - q * len * (.25 + wind * .95) + Math.sin(t * 5 + k * 2 - q * 3) * q * 26 * wind, y + q * len * (1 - wind * .92) - Math.sin(t * 4 + k - q * 2) * q * 24 * wind - q * q * 60 * wind]); } brush(c, P, u => w * (1 - u * .85), C.hair, INK, 3); };
  // body
  shape(c, [[-120, 230], [-300, 330], [-430, 640], [520, 640], [360, 340], [170, 235]], C.coat, INK, 5); shape(c, [[-130, 260], [-290, 350], [-400, 640], [-150, 640], [-170, 400]], rgba(C.coatD, .55));
  shape(c, [[-250, 250], [-190, 160], [60, 180], [70, 290], [-120, 330]], C.coatD, INK, 5);
  for (let k = 0; k < 7; k++) strand(-200 + k * 26, 60 + k * 14, 270 - k * 14, 84, k);
  shape(c, [[-60, -300], [-215, -215], [-272, -40], [-250, 130], [-140, 220], [60, 210], [220, 60], [235, -120], [130, -270]], C.hair, INK, 5);
  // scarf
  const S = []; for (let i = 0; i < 9; i++) { const q = i / 8; S.push([-120 - q * (140 + 420 * wind), 285 + q * 260 * (1 - wind) + Math.sin(t * 5 - q * 4) * q * 46 * (wind + .15)]); } brush(c, S, u => 78 + u * 34, C.scarfD, INK, 5);
  shape(c, [[-160, 205], [40, 250], [205, 190], [232, 262], [90, 340], [-90, 335], [-185, 275]], C.scarf, INK, 5); line(c, [[-140, 260], [20, 296], [200, 240]], rgba(C.scarfD, .8), 7);
  // face
  shape(c, [[-165, -70], [-160, 70], [-70, 200], [60, 236], [180, 180], [238, 50], [228, -90], [130, -200], [-60, -200]], C.skin, INK, 5);
  shape(c, [[-150, 40], [-70, 190], [60, 232], [150, 200], [40, 190], [-80, 90]], 'rgba(236,150,120,.3)');
  oval(c, -165, 30, 30, 42, C.skin, 0, INK, 4);
  const X = lx * 22, Y = -look * 30;
  for (const [ex, k] of [[-28, 1], [138, .86]]) {
    const x = ex + X * .7, y = 28 + Y * .8, h = 41 * open;
    if (open < .15) line(c, [[x - 34 * k, y], [x, y + 13], [x + 34 * k, y]], '#33222a', 8);
    else {
      c.save(); c.beginPath(); c.ellipse(x, y, 36 * k, h, 0, 0, TAU); c.fillStyle = '#fffdf8'; c.fill(); c.clip();
      oval(c, x + X * .5, y - look * 9 + (1 - open) * 10, 27 * k, 32, '#5b3a34'); oval(c, x + X * .5, y - look * 9 + (1 - open) * 10 + 10, 20 * k, 18, '#a8653f'); oval(c, x + X * .5, y - look * 9 + (1 - open) * 10, 13 * k, 16, '#24171c'); oval(c, x + X * .5 + 9, y - look * 9 - 12, 8, 9, '#ffffff'); oval(c, x + X * .5 - 8, y - look * 9 + 13, 4, 4, '#ffffff'); c.restore();
      line(c, [[x - 39 * k, y - h * .12 + 3], [x - 20 * k, y - h * .86], [x + 6 * k, y - h * 1.02], [x + 28 * k, y - h * .72], [x + 40 * k, y - h * .08]], '#33222a', 8.5); line(c, [[x - 39 * k, y - h * .1 + 3], [x - 50 * k, y - h * .35 - 4]], '#33222a', 5);
    }
    line(c, [[x - 36 * k, y - 66 - brow * 22 + (ex < 0 ? 5 : -9 + 14 * (brow > 0 ? 1 : 0)) * 1], [x, y - 76 - brow * 24], [x + 34 * k, y - 66 - brow * 22 + (ex < 0 ? -9 * (brow < 0 ? 1 : 0) : 5)]], rgba(C.hair, .85), 9);
  }
  oval(c, -72, 104, 50, 32, rgba(C.blush, .5)); oval(c, 180, 98, 34, 30, rgba(C.blush, .5));
  for (const [q, w] of [[-90, 98], [-74, 108], [-58, 97], [176, 92], [190, 101]]) oval(c, q, w, 3.6, 3.6, 'rgba(180,90,60,.55)');
  line(c, [[70 + X, 74 + Y * .6], [82 + X, 88 + Y * .6], [66 + X, 94 + Y * .6]], 'rgba(170,80,66,.8)', 5);
  const mx = 64 + X * .8, my = 142 + Y * .45;
  if (smile > .55) { const k = (smile - .55) / .45; shape(c, [[mx - 46, my - 6], [mx, my + 4], [mx + 44, my - 8], [mx + 26, my + 26 * k + 12], [mx - 2, my + 38 * k + 12], [mx - 28, my + 26 * k + 12]], '#a8353a', INK, 4); if (k > .4) shape(c, [[mx - 20, my + 26 * k + 6], [mx, my + 20 * k + 6], [mx + 20, my + 26 * k + 4], [mx, my + 36 * k + 10]], '#ee8f80'); }
  else line(c, [[mx - 32, my + 6 - smile * 24], [mx, my + 4 + smile * 10], [mx + 30, my + 5 - smile * 24]], '#7a3a3c', 7);
  // fringe, blown back as the wind arrives
  const fr = wind * 26, wv = Math.sin(t * 5) * 9 * wind;
  shape(c, [[-60, -305], [-215, -225], [-275, -50], [-262, 90], [-205, 130 + wv], [-168, 20], [-140, -70 - fr], [-80, -96 - fr + wv], [-20, -132 - fr], [30, -84 - fr + wv], [90, -130 - fr], [150, -86 - fr + wv], [230, -60 - fr * .6], [244, -130], [140, -275]], C.hair, INK, 5);
  for (const k of [0, 1, 2]) line(c, [[-190 + k * 34, -170 - k * 26], [-100 + k * 44, -245 - k * 8], [30 + k * 40, -262 + k * 9]], 'rgba(255,220,205,.17)', 11);
  strand(-110, -270, 170 * wind + 24, 34, 9); strand(-20, -288, 150 * wind + 16, 28, 4);
  c.restore();
  if (foxUp > 0) foxHead(c, 1330, lerp(1300, 850, foxUp) + b, -.1 - look * .32, { perk: foxUp, open: 1.1 }, 8.6 * .72);
}
