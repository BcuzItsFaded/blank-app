// The cast. Every pose is plain parameters, so the film can key them over time.
const blink = (s) => { const c = (T * .9 + s * 1.7) % 2.9; return c < .13 ? .08 : 1; };
const env = (id) => { const l = LINES[id]; if (!l) return 0; const f = (T - l.t) * 30; const i = Math.floor(f); return i < 0 || i >= l.env.length ? 0 : lerp(l.env[i], l.env[i + 1] || 0, f - i); };
const talk = (...ids) => Math.max(...ids.map(env));

function eye(x, y, r, o = {}) {
  const op = o.open ?? 1; at(x, y, o.rot || 0, 1, 1, () => {
    if (op < .15) { line([[-r, 0], [0, r * .3], [r, 0]], 12); return; }
    const w = ring(r, r * (o.tall || 1.15) * op, 12); const P = smooth(jit(w, 4 + x, 1.2)); C.fillStyle = '#fff'; C.fill(P); C.save(); C.clip(P); dab(r * .5, r * .9, r, '#9fb4ff', .5);
    const pr = r * (o.pr || .48); C.fillStyle = o.iris || INK; C.beginPath(); C.arc((o.dx || 0) * r * .5, (o.dy || 0) * r * .5, pr, 0, TAU); C.fill(); if (o.iris) { C.lineWidth = 7; C.strokeStyle = INK; C.stroke(); C.fillStyle = INK; C.beginPath(); C.arc((o.dx || 0) * r * .55, (o.dy || 0) * r * .55, pr * .52, 0, TAU); C.fill(); }
    C.fillStyle = '#fff'; C.beginPath(); C.arc((o.dx || 0) * r * .5 - pr * .35, (o.dy || 0) * r * .5 - pr * .4, pr * .3, 0, TAU); C.fill();
    if (o.lid) { C.fillStyle = o.lidCol; C.fillRect(-r * 1.2, -r * 1.3 * (o.tall || 1.15), r * 2.4, r * 2.4 * o.lid); C.fillStyle = INK; C.fillRect(-r * 1.2, -r * 1.3 * (o.tall || 1.15) + r * 2.4 * o.lid, r * 2.4, 9); }
    C.restore(); ink(P, o.ow || 11);
  });
}
// smile -1..1, open 0..1
function mouth(x, y, w, open, smile, o = {}) {
  at(x, y, o.rot || 0, 1, 1, () => {
    const s = smile * w * .35;
    if (open < .07) { line([[-w, -s], [-w * .4, s * .5], [w * .4, s * .5], [w, -s]], o.ow || 12); if (o.dimple !== 0) line([[w * .92, -s - 14], [w * 1.08, -s + 6]], 9); return; }
    const h = open * w * (o.tall || 1.25), p = [[-w, -s], [-w * .5, -h * .18 + s * .2], [w * .5, -h * .18 + s * .2], [w, -s], [w * .82, h * .55], [w * .3, h], [-w * .3, h], [-w * .82, h * .55]];
    shape(p, '#5c0a2e', { ow: o.ow || 12, tex: 0, seed: 21 }); C.save(); C.clip(smooth(p)); C.fillStyle = '#ff6b8f'; C.beginPath(); C.ellipse(w * .1, h * 1.02, w * .6, h * .42, 0, 0, TAU); C.fill();
    if (o.fangs) { for (let i = -3; i <= 3; i++) { poly([[i * w * .27 - w * .13, -h * .3 + Math.abs(i) * -s * .3], [i * w * .27 + w * .13, -h * .3 + Math.abs(i) * -s * .3], [i * w * .27 + nz(i, 2) * 5, h * .16 + 18 - Math.abs(i) * s * .28]], '#fffbe0', 7, 0, i + 9); } }
    else { C.fillStyle = '#fff'; C.fillRect(-w, -h * .4, w * 2, h * .4 + Math.min(20, h * .25)); C.fillStyle = INK; C.fillRect(-w, Math.min(20, h * .25), w * 2, 6); }
    C.restore(); ink(smooth(p), (o.ow || 12) * .8);
  });
}
function hand(x, y, s, rot, kind, col = '#fff', flip = 1) {
  at(x, y, rot, s * flip, s, () => {
    const f = (a, L, w = 24) => { const P = new Path2D(); P.moveTo(0, 0); P.lineTo(Math.cos(a) * L, Math.sin(a) * L); ink(P, w + 22); return P; };
    if (kind === 'open') { const F = [-2.15, -1.7, -1.25, -.35].map((a, i) => f(a + Math.sin(T * 14 + i) * .06, i === 3 ? 48 : 64)); shape(ring(32, 32, 9), col, { ow: 11, seed: 31, tex: 0 }); F.forEach((P) => ink(P, 24, col)); C.fillStyle = col; C.beginPath(); C.arc(0, 0, 28, 0, TAU); C.fill(); }
    else if (kind === 'point') { const P = f(-1.57, 74); shape(ring(34, 30, 9), col, { ow: 11, seed: 32, tex: 0 }); ink(P, 24, col); }
    else { shape(ring(38, 34, 9), col, { ow: 11, seed: 33, tex: 0 }); for (let i = -1; i < 2; i++) line([[i * 15, -26], [i * 16, -8]], 7); }
  });
}
function can(x, y, s, rot, col) {
  at(x, y, rot, s, s, () => {
    shape(shift(box(30, 26, .3), 0, -92), '#fff', { ow: 9, seed: 41, tex: 0 }); shape(shift(box(66, 34, .5), 0, -68), '#c9d0dd', { ow: 10, seed: 42, tex: 0 });
    shape(shift(box(84, 138, .12), 0, 12), col, { ow: 12, seed: 43, splat: 0 }); C.fillStyle = '#fff'; C.fillRect(-36, -8, 72, 42); poly(shift(star(20), 0, 13), INK, 1);
  });
}
// a tapered jet of paint
function jet(x0, y0, x1, y1, col, w = 90) {
  const n = 16; C.save(); for (let i = 0; i < n; i++) { const k = (i + rnd(B + i)) / n; dab(lerp(x0, x1, k) + nz(i, B) * 14 * k, lerp(y0, y1, k) + nz(i + 9, B) * 14 * k, 10 + w * k, col, .75 - k * .25); }
  C.fillStyle = col; for (let i = 0; i < 26; i++) { const k = rnd(i + B * 3); C.globalAlpha = .9; C.beginPath(); C.arc(lerp(x0, x1, k) + nz(i, B + 2) * w * 1.1 * k, lerp(y0, y1, k) + nz(i, B + 5) * w * 1.1 * k, 2 + rnd(i) * 6, 0, TAU); C.fill(); } C.restore();
}

// FIZZ, tagger. Origin at the feet, about 560 tall.
function fizz(x, y, s, p = {}) {
  const q = p.squash || 0, SK = '#a4592f', HO = '#ffcf0a', st = p.step || 0, hd = p.head || [0, 0, 0];
  at(x, y, 0, s * (p.flip || 1), s, () => {
    dab(0, 6, 210, INK, .5); C.scale(1 + q * .7, 1 - q); C.rotate(p.lean || 0);
    const bob = p.bob || 0, hip = -150 + bob * .4, sw = Math.sin(st) * 55, l1 = Math.max(0, Math.cos(st)) * (st ? 46 : 0), l2 = Math.max(0, -Math.cos(st)) * (st ? 46 : 0), air = p.air || 0;
    const shoe = (X, Y, r, f) => at(X, Y, r, f, 1, () => { shape([[-52, -52], [-20, -76], [16, -62], [58, -44], [98, -32], [104, 0], [40, 6], [-56, 6]], '#ff2e4d', { seed: 51 }); shape([[-60, -12], [20, -10], [106, -14], [108, 12], [20, 16], [-60, 12]], '#fff', { seed: 52, tex: 0, ow: 10 }); line([[2, -62], [24, -44]], 9, '#fff'); line([[22, -54], [42, -36]], 9, '#fff'); });
    limb([-34, hip], [-62 - sw, -56 - l1 - air * .4], -.1, 62, '#2563ff', { seed: 53 }); limb([34, hip], [58 + sw, -56 - l2 - air * .1], .1, 62, '#2563ff', { seed: 54 });
    shoe(-74 - sw, -l1 - air * .4, l1 * .006 - air * .003, -1); shoe(66 + sw, -l2 - air * .1, -l2 * .006, 1);
    C.translate(0, bob); const aL = p.armL || [-150, -190], aR = p.armR || [150, -190];
    const arm = (a, sg, k, c, f) => { limb([sg * 82, -322], a, sg * (f ?? -.28), 58, HO, { seed: 55 + sg }); if (c) can(a[0] + (c.ox || 0), a[1] - 14, .86, c.rot || 0, c.col); hand(a[0], a[1], 1, c ? c.rot || 0 : p.handRot || 0, k || 'fist', SK, sg); };
    if (p.backArm !== 0) arm(aL, -1, p.handL, p.canL, p.bendL);
    shape([[-92, -350], [-60, -376], [60, -376], [92, -350], [122, -240], [130, -134], [70, -118], [-70, -118], [-130, -134], [-122, -240]], HO, { seed: 57, shade: '#ff6a13' });
    line([[-70, -196], [-52, -166], [52, -166], [70, -196]], 10); poly(shift(star(36, .45), 0, -262), '#ff2e88', 9);
    const up = aR[1] < -380; if (up && p.frontArm !== 0) arm(aR, 1, p.handR, p.canR, p.bendR);
    // head
    at(hd[0], -372 + hd[1], hd[2], 1, 1, () => {
      const hw = Math.sin(T * 7) * 3; shape(shift(ring(204, 184, 26, (i) => (i % 2 ? .92 : 1.1)), 0, -168 + hw), '#3a1470', { seed: 58, light: '#ff2e88' });
      shape([[-116, -186], [-60, -226], [60, -226], [116, -186], [124, -110], [98, -36], [40, -2], [-40, -2], [-98, -36], [-124, -110]], SK, { seed: 59, light: '#ffb27a', shade: '#5a1f2e' });
      const ph = new Path2D(); ph.arc(0, -138, 150, Math.PI * 1.1, Math.PI * 1.9); ink(ph, 44); ink(ph, 20, '#19d3ff'); for (const g of [-1, 1]) shape(shift(box(56, 96, .5), g * 138, -112), '#19d3ff', { seed: 60 + g });
      const o = p.eyes ?? blink(1), d = p.look || [0, 0], sc = p.shock || 0;
      eye(-46, -128, 46 + sc * 12, { open: o, dx: d[0], dy: d[1], pr: .46 - sc * .22, lid: p.lid, lidCol: SK }); eye(48, -128, 50 + sc * 12, { open: o, dx: d[0], dy: d[1], pr: .46 - sc * .22, lid: p.lid, lidCol: SK });
      const bw = p.brow || 0, br = -204 - (p.browUp || 0) * 26 - sc * 34; line([[-92, br + bw * -16], [-52, br - 14], [-14, br + bw * 22]], 19); line([[16, br + bw * 22], [54, br - 14], [98, br - bw * 16]], 19);
      shape(shift(ring(19, 14, 8), 4, -72), '#c9713d', { seed: 63, ow: 9, tex: 0 }); mouth(4, -44, 46 + sc * 6, p.mouth || 0, p.smile ?? .6, { tall: .9 + sc * .7 });
    });
    if (!up && p.frontArm !== 0) arm(aR, 1, p.handR, p.canR, p.bendR);
  });
}

// GLOB, a throw-up that wakes up. Origin at the middle.
function glob(x, y, s, p = {}) {
  const R = 190, q = p.squash || 0, pf = p.puff || 0, col = '#ff2e88', m = p.mouth || 0, sm = p.smile ?? .7;
  at(x, y, p.rot || 0, s * (1 + q * .8), s * (1 - q), () => {
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; dab(Math.cos(a) * 185, Math.sin(a) * 170, 135, i % 2 ? '#ffd400' : '#19d3ff', .75); }
    const b = []; const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), g = Math.sin(a); const side = Math.max(0, 1 - Math.abs(g - .25) * 1.6); const r = R * (1 + .05 * Math.sin(a * 3 + T * 4) + pf * side * .55); let Y = g * r * .95; if (g > .35) Y += [0, 46, 6, 74, 0, 58, 10, 30, 0][i % 9] * (.8 + .2 * Math.sin(T * 3 + i)); b.push([c * r * 1.05, Y + (m > .5 && g > 0 ? (m - .5) * 90 : 0)]); }
    if (p.arms) for (const sg of [-1, 1]) { const A = (sg < 0 ? p.armL : p.armR) || [sg * 300, -60], k = E.el(clamp(p.arms)); const a0 = [sg * 160, 20], h = [lerp(a0[0], A[0], k), lerp(a0[1], A[1], k)]; limb(a0, h, sg * (p.bend ?? .25), 40, '#7bea1f', { seed: 70 + sg, halo: 9 }); hand(h[0], h[1], 1.15 * k, sg * (p.hr ?? .3), p.hand || 'open', '#fff', sg); }
    for (const [dx, L, w] of [[-104, 70, 30], [-48, 118, 38], [30, 74, 28], [84, 132, 36], [128, 50, 24]]) { const y1 = 120 + L + Math.sin(T * 2.2 + dx) * 12, D = new Path2D(); D.moveTo(dx, 60); D.lineTo(dx, y1); ink(D, w + 60, '#fff'); }
    for (const [dx, L, w] of [[-104, 70, 30], [-48, 118, 38], [30, 74, 28], [84, 132, 36], [128, 50, 24]]) { const y1 = 120 + L + Math.sin(T * 2.2 + dx) * 12, D = new Path2D(); D.moveTo(dx, 60); D.lineTo(dx, y1); ink(D, w + 34); ink(D, w, col); C.save(); C.translate(-w * .2, 0); C.globalAlpha = .7; ink(D, w * .16, '#ffc0dc'); C.restore(); }
    shape(b, col, { seed: 71, halo: 13, ow: 17, shade: '#7a00c2', light: '#ffc0dc', inside: () => { C.fillStyle = '#ffd400'; for (let i = 0; i < 6; i++) { C.beginPath(); C.arc([-130, -160, -100, 120, 158, 142][i] * (1 + pf * .3), [60, 14, 108, 90, 40, -30][i], [16, 9, 10, 18, 11, 8][i], 0, TAU); C.fill(); } } });
    if (p.crown !== 0) at(-20, -186 - (p.hop || 0), -.14 + Math.sin(T * 4) * .05, 1, 1, () => { poly([[-84, 8], [-98, -78], [-46, -36], [0, -100], [46, -36], [98, -78], [84, 8]], '#ffd400', 14, 9, 73); for (const [a, c] of [[-46, '#19d3ff'], [0, '#ff2e4d'], [46, '#7bea1f']]) { C.fillStyle = c; C.beginPath(); C.arc(a, -12, 10, 0, TAU); C.fill(); } });
    const o = p.eyes ?? blink(3), d = p.look || [0, 0];
    eye(-66, -70, 62, { open: o, dx: d[0], dy: d[1], iris: '#19d3ff', pr: .56, ow: 14, lid: p.lid, lidCol: '#c4146a' }); eye(68, -84, 44, { open: o, dx: d[0], dy: d[1], iris: '#7bea1f', pr: .56, ow: 14, lid: p.lid, lidCol: '#c4146a' });
    const bw = p.brow || 0; line([[-134, -152 - bw * 10], [-70, -160], [-20, -136 + bw * 24]], 21); line([[36, -134 + bw * 24], [72, -148], [120, -130 - bw * 12]], 21);
    if (pf > .1) mouth(0, 50, 30, 0, -.5, { ow: 15, dimple: 0 }); else mouth(p.mx || 0, 34, 104 + m * 26, m, sm, { fangs: 1, ow: 16, tall: p.tall || 1 });
    if (pf > .1) for (const sg of [-1, 1]) { C.save(); C.globalAlpha = .6 * pf; dab(sg * 200, 50, 100, '#7bea1f'); C.restore(); }
  });
}

// MR. BUFF, wall painter. Origin at the feet, about 850 tall. col 0..1 = how much paint landed on him.
function buff(x, y, s, p = {}) {
  const G = '#8f96a3', D = '#69707e', SK = '#c3b9b4', q = p.squash || 0; SPLAT = p.col || 0;
  at(x, y, 0, s * (p.flip || 1), s, () => {
    dab(0, 8, 330, INK, .5); C.scale(1 + q * .6, 1 - q); C.rotate(p.lean || 0);
    const st = p.step || 0, sw = st ? Math.sin(st) * 40 : 0, u1 = st ? Math.max(0, Math.cos(st)) * 40 : 0, u2 = st ? Math.max(0, -Math.cos(st)) * 40 : 0;
    for (const [g, X, u] of [[-1, -78 - sw, u1], [1, 78 + sw, u2]]) { limb([g * 74, -170], [X, -46 - u], 0, 84, D, { seed: 80 + g }); shape(shift([[-66, -40], [-30, -66], [40, -66], [78, -34], [84, 4], [-70, 4]].map(([a, b]) => [a * g, b]), X, -u), '#33303f', { seed: 82 + g }); }
    C.translate(0, p.bob || 0);
    const aL = p.armL || [-330, -260], aR = p.armR || [330, -260];
    const arm = (a, g, b) => { limb([g * 205, -560], a, g * (b ?? -.22), 104, G, { seed: 84 + g }); hand(a[0], a[1], 1.75, p.handRot || 0, p.hand || 'fist', SK, g); };
    const rol = () => { if (!p.roller) return; const [rx, ry] = p.roller, h = aL; const P = new Path2D(); P.moveTo(h[0] + (h[0] - rx) * .35, h[1] + (h[1] - ry) * .35); P.lineTo(rx + 40, ry); ink(P, 40); ink(P, 18, '#e8b04a'); if (!p.noHead) rollerHead(rx, ry, 1, p.rollCol); };
    if (!p.front) arm(aR, 1, p.bendR);
    shape([[-190, -640], [-110, -690], [110, -690], [190, -640], [272, -520], [250, -330], [170, -150], [-170, -150], [-250, -330], [-272, -520]], G, { seed: 86, ow: 18 });
    shape([[-120, -470], [120, -470], [150, -300], [140, -150], [-140, -150], [-150, -300]], D, { seed: 87 }); line([[-118, -460], [-150, -660]], 34); line([[118, -460], [150, -660]], 34); line([[-118, -460], [-150, -660]], 14, D); line([[118, -460], [150, -660]], 14, D);
    shape(shift(box(120, 84, .3), 0, -350), G, { seed: 88, ow: 10 });
    at(0, -680 + (p.hy || 0), p.tilt || 0, 1, 1, () => {
      const m = p.mouth || 0, d = p.look || [0, 0], h = p.happy || 0;
      shape([[-84, -150], [84, -150], [96, -80], [124, 10 + m * 36], [90, 66 + m * 60], [-90, 66 + m * 60], [-124, 10 + m * 36], [-96, -80]], SK, { seed: 89, ow: 15, light: '#ffffff' });
      eye(-34, -76, 27 + h * 12, { open: p.eyes ?? blink(5), dx: d[0], dy: d[1], pr: .5 + h * .14, ow: 10, lid: p.lid ?? .3, lidCol: SK }); eye(36, -76, 27 + h * 12, { open: p.eyes ?? blink(5), dx: d[0], dy: d[1], pr: .5 + h * .14, ow: 10, lid: p.lid ?? .3, lidCol: SK });
      const bw = p.brow ?? 1; line([[-88, -114 - bw * 12 - h * 14], [-8, -106 + bw * 14 - h * 14]], 26); line([[8, -106 + bw * 14 - h * 14], [88, -114 - bw * 12 - h * 14]], 26);
      if (m > .06 || h) mouth(0, 34, 50, Math.max(m, h * .25), h ? .8 : -.2, { tall: 1.1, ow: 11 });
      const w = m * -12 - h * 6; shape([[0, -22 + w], [60, -36 + w], [122, 6 + w - h * 22], [148, 44 + w - h * 60], [84, 36 + w], [0, 18 + w], [-84, 36 + w], [-148, 44 + w - h * 60], [-122, 6 + w - h * 22], [-60, -36 + w]], '#4b4756', { seed: 90, ow: 12 });
      shape(shift(ring(28, 24, 9), 0, -34), '#d99a8c', { seed: 91, ow: 10 });
      shape([[-104, -128], [-96, -206], [-40, -232], [40, -232], [96, -206], [104, -128]], D, { seed: 92 }); shape([[-128, -138], [128, -138], [140, -112], [-140, -112]], '#33303f', { seed: 93, ow: 11 });
      C.font = '58px Bangers'; C.textAlign = 'center'; C.textBaseline = 'middle'; C.lineWidth = 12; C.strokeStyle = INK; C.strokeText('BUFF', 0, -178); C.fillStyle = '#fff'; C.fillText('BUFF', 0, -178);
    });
    rol(); arm(aL, -1, p.bendL); if (p.front) arm(aR, 1, p.bendR);
  }); SPLAT = 0;
}
function rollerHead(x, y, s, col = '#9aa0ab', L = 230) { const o = SPLAT; SPLAT = 0; at(x, y, 0, s, s, () => { line([[44, 0], [44, -L * .62], [0, -L * .62]], 20); shape(box(76, L, .35), col, { seed: 95, ow: 15 }); for (let i = 0; i < 3; i++) line([[-20 + i * 18, -L * .36 + rnd(i) * 30], [-20 + i * 18, L * .3 - rnd(i + 4) * 40]], 6, INK, i + 2); }); SPLAT = o; }
