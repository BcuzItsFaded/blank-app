// THE RAIN WHALE — a wordless watercolour film. render(t) is a pure function of time.
const DUR = 58;
const P = new Painter(document.getElementById('film'));
const cache = {}, S = (k, f) => cache[k] || (cache[k] = f());
const FIG = { opaque: .97, wob: 3, bleed: .1, edge: .6, pool: .26, gran: .2, dry: .35, run: .05 };

/* ---------- landscape painting ---------- */
const DRY = { sky: ['#efd3b4', '#f5e0c3', '#fbeedb'], tint: ['#e2ab86', '#cfa0a0', '#f0c890'], m: ['#cfadb2', '#e3c6b8'], h1: ['#c4a08e', '#dcbd9c'], h2: ['#b98f6c', '#d6b083'], g: ['#c49a68', '#dcb988'], gd: ['#a87c50', '#c08a5a', '#d9a866', '#9c7466'], leaf: null, trunk: '#7c5a50', fg: ['#8f6a4e', '#a67f58', '#7a5a52'] };
const LUSH = { sky: ['#8fb9cf', '#bcd6da', '#e9e6cf'], tint: ['#6f9fc4', '#9a9fcc', '#f2d6b0'], m: ['#6f97b8', '#a9c6cf'], h1: ['#5f9f98', '#a5c99c'], h2: ['#4c8f66', '#9cc47a'], g: ['#69a552', '#a8cc74'], gd: ['#3f8450', '#7db04a', '#c0cf5a', '#357a6c'], leaf: ['#3f8a5a', '#6fae4e', '#2f7a72', '#a6c24e'], trunk: '#5c4a4c', fg: ['#2f6b4c', '#4b8a48', '#27605c'] };
const groundY = x => 868 + 20 * Math.sin(x / 410) + 8 * Math.sin(x / 151 + 1);

function hill(c, r, w, h, fn, [top, low], { soft = 3, a = .5 } = {}) {
  for (let i = 0; i < soft; i++) { const j = (i - 1) * 3, o = r() * 99; const g = c.createLinearGradient(0, fn(w / 2) - 40, 0, h); g.addColorStop(0, rgba(top, a)); g.addColorStop(1, rgba(low, a)); c.fillStyle = g; c.beginPath(); c.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += 12) c.lineTo(x, fn(x) + j + Math.sin(x / 37 + o) * 2.5 + (r() - .5) * 3); c.lineTo(w + 20, h + 20); c.fill(); }
}
function tree(c, r, x, y, s, pal) {
  const br = (x, y, a, l, w, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; brush(c, [[x, y], [(x + X) / 2 + gauss(r) * l * .06, (y + Y) / 2], [X, Y]], [w, w * .6], rgba(pal.trunk, .85)); if (d) for (let i = 0; i < 2 + (r() > .6); i++) br(X, Y, a + (r() - .5) * 1.5, l * (.62 + r() * .2), w * .6, d - 1); };
  br(x, y, -Math.PI / 2 + (r() - .5) * .2, 46 * s, 9 * s, 3);
  if (pal.leaf) for (let i = 0; i < 9; i++) wash(c, r, x + gauss(r) * 34 * s, y - 92 * s + gauss(r) * 24 * s, (20 + r() * 22) * s, (15 + r() * 16) * s, pal.leaf[i % 4], { n: 5, a: .17, v: .4, sides: 7 });
}
function blades(c, r, x, y, n, h, cols, spread = 40) { for (let i = 0; i < n; i++) { const X = x + (r() - .5) * spread * 2, q = h * (.5 + r() * .7), b = (r() - .35) * q * .7; brush(c, [[X, y + r() * 6], [X + b * .3, y - q * .55], [X + b, y - q]], [3.5 + h * .05, .6], rgba(cols[Math.floor(r() * cols.length)], .55 + r() * .4)); } }

function valley(id, pal) {
  return S('v' + id, () => ({
    sky: P.still(2100, 1080, (c, w, h) => {
      const r = rng(3), g = c.createLinearGradient(0, 0, 0, h * .8); pal.sky.forEach((k, i) => g.addColorStop(i / 2, k)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) wash(c, r, r() * w, r() * 520, 160 + r() * 300, 40 + r() * 100, pal.tint[i % 3], { n: 7, a: .05, v: .45 });
      if (pal === DRY) { oval(c, 1460, 235, 150, 150, 'rgba(255,240,205,.55)'); oval(c, 1460, 235, 88, 88, '#fff6dc'); }
      else for (let i = 0; i < 9; i++) wash(c, r, r() * w, 60 + r() * 210, 190 + r() * 190, 55 + r() * 50, ['#7f93b8', '#a3b3cc', '#8d8fbb'][i % 3], { n: 9, a: .075, v: .5 });
    }, { bleed: 1, wob: 16, edge: .5, pool: .55, run: .16, gran: .34 }, 1),
    m: P.still(2500, 1080, (c, w, h) => { const r = rng(5); hill(c, r, w, h, x => 520 - 120 * Math.abs(Math.sin(x / 330 + .6)) ** .8 - 46 * Math.sin(x / 121) - 14 * Math.sin(x / 43), pal.m); for (let i = 0; i < 16; i++) wash(c, r, r() * w, 520 + r() * 60, 60 + r() * 80, 26 + r() * 40, pal.m[0], { n: 6, a: .07 }); }, { bleed: .9, wob: 8, pool: .6 }, 2),
    h1: P.still(2900, 1080, (c, w, h) => { const r = rng(8), f = x => 645 - 50 * Math.sin(x / 390 + 2) - 20 * Math.sin(x / 140); hill(c, r, w, h, f, pal.h1); for (let i = 0; i < 26; i++) { const x = r() * w; if (pal.leaf) wash(c, r, x, f(x) - 4, 22 + r() * 38, 16 + r() * 18, pal.leaf[i % 4], { n: 6, a: .13, v: .4 }); else blades(c, r, x, f(x) + 4, 6, 20, pal.gd, 24); } }, { bleed: .7, wob: 6, opaque: .55 }, 3),
    h2: P.still(3400, 1080, (c, w, h) => { const r = rng(21), f = x => 760 - 44 * Math.sin(x / 470 + 4) - 14 * Math.sin(x / 170 + 1); hill(c, r, w, h, f, pal.h2); for (let i = 0; i < 40; i++) wash(c, r, r() * w, 790 + r() * 120, 60 + r() * 110, 12 + r() * 22, pal.gd[i % 4], { n: 5, a: .07 }); for (const x of [190, 520, 1010, 1700, 1980, 2430, 2950, 3200]) tree(c, r, x, f(x) + 10, 1.1 + r() * .75, pal); }, { bleed: .4, wob: 4.5, opaque: .7 }, 4),
    g: P.still(3900, 1080, (c, w, h) => { const r = rng(13); hill(c, r, w, h, x => groundY(x) - 22, pal.g); for (let i = 0; i < 120; i++) { const x = r() * w; wash(c, r, x, groundY(x) + 10 + r() * 170, 40 + r() * 130, 6 + r() * 18, pal.gd[i % 4], { n: 5, a: .08, v: .5 }); } for (let i = 0; i < 230; i++) { const x = r() * w, d = r(); blades(c, r, x, groundY(x) - 18 + d * 200, 3 + r() * 5, 20 + d * 34, pal.gd, 18); } if (pal === DRY) for (let i = 0; i < 26; i++) { let x = r() * w, y = groundY(x) + 40 + r() * 130; const L = [[x, y]]; for (let k = 0; k < 6; k++) L.push([x += 14 + r() * 26, y += (r() - .5) * 26]); line(c, L, 'rgba(110,76,66,.5)', 2.4); } spatter(c, r, w / 2, 960, 1300, 160, pal.gd, 7, .5); }, { bleed: .3, wob: 4.5, opaque: .85 }, 5),
    fg: P.still(4600, 1080, (c, w) => { const r = rng(17); for (let i = 0; i < 74; i++) blades(c, r, r() * w, 1100, 12, 120 + r() * 120, pal.fg, 80); }, { bleed: 1, wob: 7, opaque: .5, edge: .7 }, 6),
  }));
}
function at(L, cam, par, z = 1, fy = 700, o = {}) { P.lay(L, { x: (-cam * par - 960) * z + 960, y: -fy * z + fy, scale: z, ...o }); }
const world = (c, cam, z = 1, fy = 700) => { c.translate(960, fy); c.scale(z, z); c.translate(-960 - cam, -fy); };
function land(V, cam, z = 1, o = {}, mid) { at(V.sky, cam, .04, 1, 700, o); if (mid) mid(); at(V.m, cam, .1, lerp(1, z, .3), 700, o); at(V.h1, cam, .28, lerp(1, z, .5), 700, o); at(V.h2, cam, .55, lerp(1, z, .75), 700, o); at(V.g, cam, 1, z, 700, o); }

/* ---------- small things ---------- */
function flower(c, x, y, h, open, col, t, k = 0) { // open 0 = wilted, 1 = full
  const dr = 1 - open, sw = Math.sin(t * 1.8 + k) * 5 * open, tip = [x + sw + dr * h * .42, y - h * lerp(.62, 1, open)], stem = open > .4 ? '#4c8f4f' : mixc('#8a6a4c', '#4c8f4f', open);
  brush(c, [[x, y], [x + sw * .3 - dr * 4, y - h * .6], [x + sw * .7 + dr * h * .16, y - h * lerp(.86, .9, open)], tip], [5, 3], stem, INK, 1); brush(c, [[x, y - h * .25], [x + h * .16, y - h * lerp(.3, .48, open)], [x + h * .3, y - h * lerp(.18, .5, open)]], u => 9 * Math.sin(u * 2.9 + .15) + 1, stem);
  const R = h * lerp(.1, .2, open), a0 = dr * 1.9; for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * TAU + Math.sin(t + k) * .1, l = R * lerp(.6, 1, open); oval(c, tip[0] + Math.cos(a) * l * .8, tip[1] + Math.sin(a) * l * .62 * lerp(1.3, 1, open), l * .74, l * .46, mixc('#a98a6e', col, clamp(open * 1.4)), a, INK, 1); } oval(c, tip[0], tip[1], R * .4, R * .34, '#f4c542', 0, INK, 1);
}
function motes(c, t, n, cols, { vx = 90, vy = -14, size = 7, seed = 0, a = .8 } = {}) { for (let i = 0; i < n; i++) { const k = i + seed * 100, sp = .5 + hash(k) * 1; const x = ((hash(k + .3) * 2200 + t * vx * sp) % 2200 + 2200) % 2200 - 140, y = ((hash(k + .6) * 1200 + t * vy * sp) % 1200 + 1200) % 1200 - 60 + Math.sin(t * (1 + hash(k + 2)) + k) * 26; const q = size * (.35 + hash(k + 5) ** 2 * 1.3); oval(c, x, y, q, q * (.35 + .4 * Math.abs(Math.sin(t * 2 + k))), rgba(cols[i % cols.length], a), t * sp + k); } }
function rain(c, t, d) { for (let i = 0; i < 300 * d; i++) { const sp = 1050 + hash(i + 9) * 500, y = (hash(i + .2) * 1300 + t * sp) % 1300 - 120, x = hash(i + .7) * 2100 - y * .1 + Math.floor((hash(i + .2) * 1300 + t * sp) / 1300) * 137 % 200, l = 30 + hash(i + 4) * 46; brush(c, [[x, y], [x - l * .05, y + l * .5], [x - l * .1, y + l]], [1.5, 5.5], i % 3 ? 'rgba(92,140,182,.72)' : 'rgba(250,253,255,.85)'); } }
function splashes(c, t, d, cam) { for (let i = 0; i < 26 * d; i++) { const T = t * 1.9 + hash(i), n = Math.floor(T), k = T - n, x = cam + hash(i * 3.1 + n) * 1920, y = groundY(x) + hash(i * 7.7 + n) * 170; c.globalAlpha = 1 - k; c.strokeStyle = '#6f9fc0'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, y, 6 + k * 28, 2 + k * 9, 0, 0, TAU); c.stroke(); for (const s of [-1, 1]) oval(c, x + s * k * 18, y - Math.sin(k * 3.14) * 24, 2.6, 3.4, '#8fb8d2'); } c.globalAlpha = 1; }
function gull(c, x, y, s, ph) { const w = Math.sin(ph) * 15; c.save(); c.translate(x, y); c.scale(s, s); brush(c, [[0, 0], [-16, -9 - w * .6], [-42, -3 - w * 1.5]], u => 9 * (1 - u) + 1, '#fbf6ee', INK, 1); brush(c, [[2, 0], [17, -10 - w * .6], [40, -6 - w * 1.5]], u => 9 * (1 - u) + 1, '#fbf6ee', INK, 1); shape(c, [[-17, 3], [0, -4], [17, 0], [24, 2], [15, 5], [0, 7]], '#fbf6ee', INK, 1); c.restore(); }

/* ---------- scenes: each paints onto the current sheet at local time t ---------- */
function sTitle(t, b) {
  const wet = S('t0', () => P.still(1920, 1080, c => { const r = rng(4); for (let i = 0; i < 12; i++) wash(c, r, 960 + gauss(r) * 330, 440 + gauss(r) * 90, 330 + r() * 230, 120 + r() * 120, ['#8fc0d4', '#a9b4dc', '#c3dcd9', '#f0c4b8'][i % 4], { n: 7, a: .06, v: .55 }); spatter(c, r, 960, 440, 420, 90, ['#4a7fa8', '#7a8fc0', '#e4482f'], 11, .55); }, { wob: 22, bleed: 1.1, edge: 1.1, run: .4, pool: .7 }, 2));
  const word = S('t1', () => P.still(1920, 1080, c => { c.textAlign = 'center'; c.font = '148px Mansalva'; const g = c.createLinearGradient(500, 0, 1420, 0); g.addColorStop(0, '#27517f'); g.addColorStop(.5, '#4a5f9c'); g.addColorStop(1, '#2f7a88'); c.fillStyle = g; c.fillText('The Rain Whale', 960, 940); }, { wob: 3, bleed: .35, edge: 1.1, pool: .9, dry: 1.2, run: .3 }, 9));
  const d = clamp((t - .45) / .68) ** 1.7;
  if (t < 1.2) P.live(c => { const y = lerp(-80, 440, d), k = 1 + (1 - d) * .4; shape(c, [[960, y - 46 * k], [976, y - 6], [972, y + 16], [960, y + 22], [948, y + 16], [944, y - 6]], '#27517f'); }, { wob: 2 });
  const g = t < 1.12 ? 0 : Math.pow(clamp((t - 1.12) / 3.6), .85);
  P.lay(wet, { reveal: g * .8, cx: 960, cy: 440 });
  P.live(c => whale(c, { x: 970 + (t - 3) * 14, y: 415, s: 1.02, ph: t * 1.7, rot: -.05 }), { wob: 5, bleed: .5, edge: .9, pool: .55, run: .2, reveal: g * .95, cx: 960, cy: 440, opaque: .5, ax: -t * 14, boil: b });
  P.lay(word, { reveal: .15 * ss(2.6, 2.7, t) + ss(2.6, 4.9, t) * 1.3, dir: 0 });
}

const STOP = 1010; // camera position where the girl halts; the finale returns here
function sWalk(t, b) {
  const V = valley('dry', DRY), cam = STOP * (t < 5 ? t / 5.5 : 1 - Math.pow(Math.max(0, 6 - t), 2) / 11), go = 1 - ss(5.7, 6.05, t), wx = cam + 840, ph = cam / (4 * 21 * 1.75);
  const sad = ss(6, 7, t);
  const z = 1.24; land(V, cam, z);
  P.live(c => { motes(c, t, 34, ['#fff7e4', '#d9a866', '#e9c79a'], { vx: 120, vy: -9, size: 6 }); }, { bleed: 1, wob: 6, opaque: .5 });
  P.live(c => {
    world(c, cam, z);
    flower(c, STOP + 985, groundY(STOP + 985) + 8, 92, .06, '#e4482f', t);
    // fox trots just behind, then sits
    const fx = wx - 210 + ss(4.8, 6.6, t) * 6; if (t < 6.35) fox(c, { x: fx, y: groundY(fx) + 14, s: 1.4, t, ph: cam / (4 * 15 * 1.4), lift: 9 * go, A: 15 * lerp(.25, 1, go), tl: .8, headY: Math.sin(ph * TAU * 2) * 2 }); else fox(c, { x: fx, y: groundY(fx) + 14, s: 1.4, t, sit: 1, tl: .25, perk: 1 - sad * .85, headR: .3 * sad, headY: 6 * sad });
    const w = walkPose(ph), st = standPose(t), p = {}; for (const k of ['hip', 'lean', 'tilt', 'sway']) p[k] = Array.isArray(w[k]) ? w[k].map((v, i) => lerp(st[k][i], v, go)) : lerp(st[k], w[k], go); for (const k of ['feet', 'hands']) p[k] = w[k].map((q, i) => q.map((v, j) => lerp(st[k][i][j], v, go)));
    const tip = ss(6.4, 7.1, t); p.hands[1] = [lerp(p.hands[1][0], 41, tip), lerp(p.hands[1][1], -84, tip)]; p.lean += tip * 7; p.tilt += tip * .16;
    girl(c, { x: wx, y: groundY(wx) + 14, s: 1.75, t, wind: .25 + .15 * Math.sin(t), pose: p, canA: tip * .75 + Math.sin(ph * TAU) * .1 * go + Math.sin(t * 16) * .06 * ss(7.2, 7.5, t) * (1 - ss(8.1, 8.4, t)), e: { ly: tip, smile: lerp(.45, .02, sad), brow: -sad * .8, open: 1 - sad * .25, lx: .4 } });
    const dk = clamp((t - 8.0) / .5); if (t > 7.6 && dk < 1) oval(c, wx + 116, groundY(wx) - 92 + dk * dk * 98, 4.5, 6.5 , '#3f7fae', 0, INK, 1);
  }, { ...FIG, ax: -cam, boil: b });
  at(V.fg, cam, 1.45, z, 700);
}

function sClose(t, b) {
  const bg = S('c0', () => P.still(2200, 1080, (c, w, h) => { const r = rng(31), g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f3dcba'); g.addColorStop(.6, '#f4d2ac'); g.addColorStop(1, '#e3b394'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) wash(c, r, r() * w, r() * h, 130 + r() * 260, 60 + r() * 150, ['#e2a884', '#d8a6a4', '#f6e3b8', '#c99a78'][i % 4], { n: 7, a: .06, v: .5 }); }, { wob: 24, bleed: 1.2, run: .2, pool: .55, edge: .7 }, 7));
  const sh = S('c1', () => P.still(1920, 1080, (c, w, h) => { const r = rng(33); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5f8fb4'); g.addColorStop(1, '#a9b6d2'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) wash(c, r, r() * w, r() * h, 260, 130, ['#4f7fae', '#8a86bd', '#79b3bd'][i % 3], { n: 7, a: .08, v: .5 }); }, { wob: 20, bleed: 1.2, run: .22, pool: .5, edge: 1.2, opaque: .9 }, 8));
  P.lay(bg, { x: -t * 12 });
  const w = ss(1.3, 2.4, t), up = ss(1.9, 2.7, t), joy = ss(3.3, 4.3, t), blink = Math.max(1 - Math.abs(t - 1.2) / .11, 1 - Math.abs(t - 3.35) / .1, 0);
  P.lay(sh, { reveal: ss(1.1, 3.6, t) * .98, dir: .3, alpha: .8 });
  P.live(c => motes(c, t, 40 * (.3 + w), ['#fff9ec', '#f2b632', '#e88f7c', '#7fb3cc'], { vx: -120 - 900 * w, vy: -60, size: 13, seed: 2 }), { bleed: 1, wob: 9, opaque: .6 });
  P.live(c => portrait(c, { t, wind: .05 + w * (.72 + .12 * Math.sin(t * 3)), look: lerp(-.8, .95, up), open: clamp(lerp(.55, 1.13, up) - joy * .08) * (1 - clamp(blink)) + (up > .5 ? .06 : 0) * (1 - clamp(blink)), smile: lerp(.12, .3, up) + joy * .65, brow: lerp(-.7, 1, up), lx: lerp(.5, -.25, up), foxUp: ss(2.5, 3.2, t) }), { ...FIG, wob: 7, pool: .38, edge: .7, run: .1, bleed: .35, boil: b });
  P.live(c => motes(c, t + 9, 12 * w, ['#f2b632', '#e88f7c', '#fff9ec'], { vx: -1300, vy: -90, size: 26, seed: 4 }), { bleed: 1.2, wob: 10, opaque: .4 });
}

function sReveal(t, b) {
  const V = valley('dry', DRY);
  const sky = S('r0', () => P.still(2100, 1080, (c, w, h) => { const r = rng(41), g = c.createLinearGradient(0, 0, 0, h * .85); g.addColorStop(0, '#93b7cb'); g.addColorStop(.45, '#d3d9d2'); g.addColorStop(1, '#f7dfc0'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) wash(c, r, r() * w, r() * 640, 200 + r() * 260, 50 + r() * 90, ['#7fa6c4', '#b1a9cc', '#f3d3b2', '#a9c9cf'][i % 4], { n: 7, a: .06, v: .5 }); }, { wob: 20, bleed: 1.1, run: .16, pool: .5 }, 10));
  const crest = x => 850 - 150 * Math.exp(-(((x - 1300) / 430) ** 2)) + 10 * Math.sin(x / 90);
  const top = S('r1', () => P.still(1960, 1080, (c, w, h) => { const r = rng(43); hill(c, r, w, h, crest, DRY.g); for (let i = 0; i < 60; i++) { const x = r() * w; wash(c, r, x, crest(x) + 40 + r() * 230, 50 + r() * 120, 10 + r() * 20, DRY.gd[i % 4], { n: 5, a: .08, v: .5 }); } for (let i = 0; i < 150; i++) { const x = r() * w, d = r(); blades(c, r, x, crest(x) + 4 + d * 260, 5, 16 + d * 34, DRY.gd, 18); } }, { bleed: .3, wob: 4.5, opaque: 1 }, 11));
  const cl = clouds(), pan = t * 10;
  P.lay(sky, { x: -pan * .6 }); at(V.m, 200 + pan, .3, 1, 700, { y: 140 }); at(V.h1, 300 + pan, .6, 1, 700, { y: 120 });
  P.lay(cl.far, { x: -900 - t * 34, y: 120, alpha: .75 });
  const jump = clamp((t - 5.5) / 1.05), O = { x: kf(t, [[0, -1050], [3.4, 640], [5.5, 1080], [6.4, 1130], [8.6, 1900]]), y: kf(t, [[0, 330], [3.2, 360], [5.3, 800], [6.4, 810], [8.6, 330]]), s: 1.42, ph: t * 1.9, rot: kf(t, [[0, -.03], [3.2, .03], [4.5, .16], [5.6, .04], [6.6, -.02], [8.2, -.3]]), eye: 1, amp: .9 };
  const gx = 1330, on = whaleAt(O, .32), on2 = whaleAt(O, .46), riders = (c, up) => {
    const hop = (px, py, on, k, h) => [lerp(px, on.x, k), lerp(py, on.y + 6, k) - Math.sin(k * Math.PI) * h];
    const [X, Y] = hop(gx, crest(gx) + 10, on, jump, 190), j2 = clamp((t - 5.75) / 1.0), [FX, FY] = hop(gx - 150, crest(gx - 150) + 12, on2, j2, 170);
    const wave = Math.sin(t * 9), air = Math.sin(clamp(jump) * Math.PI), ready = ss(4.9, 5.4, t) * (1 - ss(5.45, 5.6, t)), ex = ss(1.2, 2.2, t);
    const pose = standPose(t, { hip: [0, -58 + ready * 15 - ex * (1 - ss(3.2, 3.5, t)) * Math.abs(Math.sin(t * 7)) * 5], hands: [[lerp(-25, -30 - air * 8, ex), lerp(-72, -118 - air * 26, Math.max(air, ex * .2))], [lerp(27, 52 + wave * 6, ex), lerp(-72, -132 - Math.abs(wave) * 5, ex * (1 - ready))]], feet: air > .01 && jump < 1 ? [[-26, -4 - air * 14], [22, -10 - air * 18]] : [[-9, 0], [10, 0]], lean: ready * 9 + air * 5 });
    const done = jump >= 1, fd = j2 >= 1;
    if (up === fd) fox(c, { x: FX, y: FY, s: .92, f: fd ? 1 : -1, t, rot: fd ? on2.a : -Math.cos(j2 * Math.PI) * .35 * (j2 > 0), sit: j2 <= 0 || fd, gallop: 1, ph: .3, tl: 1, perk: 1, e: { happy: fd ? 1 : 0 } });
    if (up === done) girl(c, { x: X, y: Y, s: 1.1, f: done ? 1 : -1, t, rot: done ? on.a : 0, wind: .55 + .3 * done, pose, e: { smile: ex > .5 ? 1 : .3, ly: -1, brow: 1, lx: .3 }, canA: .1 });
  };
  P.live(c => whale(c, O), { ...FIG, wob: 5, pool: .42, edge: .75, run: .12, bleed: .15, ax: -O.x, ay: -O.y, boil: b });
  P.live(c => riders(c, true), { ...FIG, ax: -O.x, ay: -O.y, boil: b });
  P.lay(top); P.live(c => { flower(c, 1560, crest(1560) + 12, 50, .05, '#e4482f', t); riders(c, false); }, { ...FIG, boil: b });
  P.live(c => motes(c, t, 46, ['#fff9ec', '#f2b632', '#7fb3cc', '#d99a7c'], { vx: 330, vy: -50, size: 8, seed: 6 }), { bleed: 1, wob: 7, opaque: .55 });
}

// cumulus: heaped rounds, sunlit on top, shadow pooling underneath
function clouds() { return S('cl', () => {
  const heap = (c, r, x, y, w, h, [lit, mid, shade]) => { const n = Math.round(w / 46), B = []; for (let i = 0; i < n; i++) { const q = i / (n - 1) * 2 - 1, d = Math.sqrt(1 - q * q * .96); B.push([x + q * w * .5, y - d * h * (.35 + r() * .45), h * (.24 + r() * .2) * (.45 + d * .7)]); }
    const pass = (col, dx, dy, k) => { for (const [X, Y, R] of B) { const g = c.createLinearGradient(0, Y - R, 0, Y + R * 1.3); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; poly(c, deform(Array.from({ length: 12 }, (_, i) => [X + dx + Math.cos(i / 12 * TAU) * R * k, Y + dy * R + Math.sin(i / 12 * TAU) * R * k]), r, 2, .13)); c.fill(); } };
    c.fillStyle = mid; poly(c, deform([[x - w * .56, y + h * .1], [x - w * .4, y - h * .3], [x + w * .4, y - h * .3], [x + w * .56, y + h * .1], [x + w * .2, y + h * .2], [x - w * .25, y + h * .18]], r, 3, .1)); c.fill();
    pass([lit, mid], 0, 0, 1.15); B.sort((a, b) => a[1] - b[1]); pass([lit, rgba(mid, .85)], 0, .55, .82); for (let i = 0; i < 6; i++) wash(c, r, x + (r() - .5) * w * .8, y + h * .02, w * .16, h * .12, shade, { n: 5, a: .1, v: .4 }); };
  const mk = (seed, w, y0, n, W0, H0, pal, base) => P.still(w, 1080, c => { const r = rng(seed); if (base) { const g = c.createLinearGradient(0, y0 - 30, 0, 1080); g.addColorStop(0, pal[1]); g.addColorStop(1, pal[2]); c.fillStyle = g; c.fillRect(0, y0 - 10, w, 1080); } for (let i = 0; i < n; i++) heap(c, r, (i + .5) / n * w + gauss(r) * 50, y0 + gauss(r) * 26, W0 * (.75 + r() * .5), H0 * (.7 + r() * .6), pal); }, { wob: 9, bleed: .55, opaque: 1, edge: .85, pool: .42, run: .14 }, seed);
  return { far: mk(51, 4200, 330, 7, 420, 150, ['#fffaf2', '#e6e2ec', '#a9b2d2']), floor: mk(55, 6200, 850, 15, 640, 250, ['#fbd9c4', '#d3a5c4', '#8f83bf'], 1), floor2: mk(57, 7000, 1010, 16, 720, 230, ['#eab6c4', '#9d86c0', '#5f63a6'], 1) };
}); }

function sFlight(t, b) {
  const sky = S('n0', () => P.still(2200, 1080, (c, w, h) => { const r = rng(61), g = c.createLinearGradient(0, 0, 0, h); [['#2c3f78', 0], ['#5a5a9e', .32], ['#b87fa6', .58], ['#f3ae95', .78], ['#fbdcae', 1]].forEach(([k, p]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { const y = r() * 760; wash(c, r, r() * w, y, 190 + r() * 300, 40 + r() * 90, y < 330 ? ['#1f2f66', '#4a4f9a', '#33688f'][i % 3] : ['#9a6fae', '#e79a93', '#f6c39a'][i % 3], { n: 7, a: .07, v: .5 }); } }, { wob: 26, bleed: 1.2, run: .14, pool: .42, gran: .36 }, 12));
  const stars = S('n1', () => P.still(2200, 1080, (c, w) => { const r = rng(63); for (let i = 0; i < 190; i++) { const y = r() ** 1.6 * 560, q = 1 + r() ** 5 * 7; oval(c, r() * w, y, q, q, `rgba(255,252,238,${.5 + r() * .5})`); } oval(c, 1530, 210, 94, 94, '#fff4d2'); }, { opaque: 1, wob: 2, bleed: .4, edge: .1, pool: .1, gran: .1, run: 0 }, 13));
  const glow = S('n2', () => P.still(1920, 1080, c => { const g = c.createRadialGradient(1530, 210, 60, 1530, 210, 330); g.addColorStop(0, 'rgba(255,244,214,.62)'); g.addColorStop(1, 'rgba(255,240,214,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }, { opaque: 1, edge: 0, run: 0, pool: .1, wob: 20 }, 14));
  const cl = clouds(), zoom = 1 + ss(5.5, 9, t) * .2;
  P.lay(sky, { x: -40 - t * 5 }); P.lay(glow); P.lay(stars, { x: -t * 3, reveal: .15 + ss(0, 5, t) * .85, dir: 1.2 });
  P.lay(cl.floor, { x: -300 - t * 60, y: 20 });
  P.live(c => { for (let i = 0; i < 6; i++) gull(c, 1950 - t * 40 - i * 82 + Math.sin(t + i) * 12 - 300, 330 + Math.abs(i - 2) * 46 + Math.sin(t * 1.3 + i) * 14, .85 + (i % 3) * .12, t * 7 + i); }, { ...FIG, boil: b });
  const O = { x: 900 + Math.sin(t * .5) * 40, y: 590 + Math.sin(t * .8) * 24, s: 1.4 * zoom, ph: t * 1.75, rot: -.07 + Math.sin(t * .8 + 1) * .035, eye: t > 7.6 && t < 10 ? 1 - ss(7.6, 8, t) + ss(9.6, 10, t) : 1, amp: .85, sing: ss(8, 8.6, t) };
  const pat = ss(6.4, 7.2, t), arms = ss(1.4, 2.6, t) * (1 - ss(5.4, 6.3, t)), fl = Math.sin(t * 2.2) * 8;
  P.live(c => whale(c, O), { ...FIG, wob: 5, pool: .42, edge: .75, run: .12, bleed: .15, ax: -O.x, ay: -O.y, boil: b });
  P.live(c => {
    const F = whaleAt(O, .45), G = whaleAt(O, .33);
    fox(c, { x: F.x, y: F.y + 8, rot: F.a, s: 1.15 * zoom, t, sit: 1, tl: 1.1, headR: -.18 + Math.sin(t * .9) * .1, e: { happy: ss(2, 2.4, t) } });
    const K = whaleAt(O, .392); c.save(); can(c, K.x, K.y - 36 * zoom, K.a, 1.25 * zoom); c.restore();
    const pose = arms > .02 || pat < .02 ? { hip: [0, -58 + (1 - arms) * 6], feet: [[-13, 0], [14, 0]], hands: [[lerp(-25, -46, arms), lerp(-72, -122 + fl, arms)], [lerp(27, 47, arms), lerp(-72, -126 - fl, arms)]], lean: 3 * arms, tilt: -.1 * arms, sway: -4 } : null;
    const sit = { hip: [0, -20], feet: [[27, 2], [35, 6]], hands: [[-14, -32], [34 + Math.sin(t * 5) * 7 * pat, -10 + Math.sin(t * 5) * -3]], lean: 11 * pat, tilt: .2 * pat, sway: -3 };
    const k = ss(5.4, 6.4, t), base = pose || { hip: [0, -52], feet: [[-13, 0], [14, 0]], hands: [[-25, -72], [27, -72]], lean: 0, tilt: 0, sway: -4 }, mix = (a, z) => Array.isArray(a) ? a.map((v, i) => mix(v, z[i])) : lerp(a, z, k), p = {}; for (const q in sit) p[q] = mix(base[q], sit[q]);
    girl(c, { x: G.x, y: G.y + 7, rot: G.a, s: 1.42 * zoom, t, wind: .85, pose: p, e: { happy: arms > .4 || pat > .6 ? 1 : 0, smile: arms > .4 ? 1 : .6, brow: .6, ly: pat } });
  }, { ...FIG, ax: -O.x, ay: -O.y, boil: b });
  P.lay(cl.floor2, { x: -500 - t * 190, y: 60 });
  P.live(c => { motes(c, t, 60, ['#fff4d2', '#ffd9a0', '#ffffff'], { vx: -240, vy: -16, size: 6, seed: 8 }); const q = ss(8.2, 9.4, t); if (q > 0) for (let i = 0; i < 90 * q; i++) { const T = (hash(i) + t * .75) % 1, s = .12 + hash(i + 3) * .62, p = whaleAt(O, s, 1), l = 16 + 22 * T; brush(c, [[p.x - T * 90, p.y - 26 + T * T * 560], [p.x - T * 90 - 5, p.y - 26 + T * T * 560 + l]], [1.5, 6.5], i % 3 ? 'rgba(120,176,214,.95)' : 'rgba(255,255,255,.95)'); } }, { opaque: .9, wob: 4, bleed: .5, edge: .3 });
}

const SEEDS = [[1996 - STOP, 850, .02], [420, 930, .2], [1480, 900, .28], [250, 560, .5], [1000, 480, .55], [1660, 420, .62], [700, 200, .7], [1350, 130, .78], [60, 120, .8], [1880, 760, .5], [960, 1050, .3], [1880, 90, .85]];
const COLS = ['#e4482f', '#f2b632', '#e87fa0', '#8a6fc4', '#fdf1de', '#f08a4c'];
function bloomAt(x, y, mix) { let m = 0; for (const s of SEEDS) m = Math.max(m, (mix - s[2]) * 1.15 - Math.hypot(x - s[0], y - s[1]) / W); return m; }
function finaleFigures(c, t, cam, z, mix, end = 0) {
  world(c, cam, z); const big = STOP + 985, fo = [];
  for (let i = 0; i < 46; i++) { const x = STOP - 40 + hash(i + 20) * 2000, d = hash(i + 50) ** 1.3 * 165, y = groundY(x) + d - 6; fo.push([x, y, 34 + d * .28 + hash(i) * 16, i]); } fo.sort((a, b) => a[1] - b[1]);
  const flowers = (lo, hi) => { for (const [x, y, h, i] of fo) if (y >= lo && y < hi && (Math.abs(x - big) > 50)) { const g = ss(.1 + hash(i + 7) * .1, .38, bloomAt(x - STOP, y, mix)); if (g > .02) { c.save(); c.translate(x, y); c.scale(g, g); flower(c, 0, 0, h * 1.25, .35 + .65 * g, COLS[i % 6], t, i); c.restore(); } } };
  flowers(0, 885); flower(c, big, groundY(big) + 8, 92 + 22 * ss(.05, .3, bloomAt(985, 850, mix)), Math.max(.06, ss(.03, .24, bloomAt(985, 850, mix))), '#e4482f', t);
  return () => flowers(885, 2000);
}
function finaleCast(c, t, cam, z) {
  const base = STOP + 780, up = ss(.3, 1, t), dance = ss(3.6, 4.2, t) * (1 - ss(8.6, 9.2, t)), a = clamp(t - 3.6, 0, 5.5) * 3.43, turn = Math.cos(a), f = dance > .02 ? (Math.sign(turn) || 1) * Math.max(.6, Math.abs(turn)) : 1;
  // fox races circles round her, then sits by her side
  const k = clamp((t - 2.6) / 6.2), go = t > 2.6 && t < 8.8; let fx, ff = 1, fy = 0; if (go) { const q = k * TAU * 2; fx = base - 165 * Math.cos(q) + 30 * (1 - Math.cos(q)); ff = Math.sin(q) >= 0 ? 1 : -1; fy = Math.sin(q) * -24 + 6; } else fx = base - 165;
  const FX = () => fox(c, { x: fx, y: groundY(fx) + 14 + fy, s: 1.4, f: ff, t, sit: !go, gallop: 1, ph: t * 2.2, A: 24, lift: 16, tl: go ? .7 : 1, perk: go ? .6 : ss(0, .6, t), headR: go ? 0 : -.22, e: { happy: t > 1.5 ? 1 : 0 } });
  const hop = dance * Math.abs(Math.sin(a)) * 24, G = () => {
    const palm = ss(.8, 1.6, t) * (1 - dance), sw = Math.sin(a * 2) * 10, wv = ss(9.6, 10.1, t), H = [[lerp(-25, -46, dance), lerp(-72, -128 + sw, dance)], [lerp(lerp(27, 40, palm), 47, dance), lerp(lerp(-72, -102, palm), -132 - sw, dance)]]; if (wv > 0) { H[1] = [lerp(H[1][0], 53 + Math.sin(t * 7) * 6, wv), lerp(H[1][1], -132 + Math.cos(t * 7) * 5, wv)]; H[0] = [lerp(H[0][0], -24, wv), lerp(H[0][1], -74, wv)]; }
    girl(c, { x: base + 60, y: groundY(base + 60) + 14 - hop, s: 1.75, f, t, wind: .2 + dance * .35, pose: standPose(t, { hip: [0, -58 - dance * 2], feet: [[-9 - dance * 6, 0], [lerp(10, 20, dance), -dance * (12 + 9 * Math.sin(a))]], hands: H, lean: dance * 3, tilt: -.12 * up, sway: dance * Math.sin(a) * 9 }), e: { happy: dance > .4 || t > 9.4 ? 1 : 0, smile: t > 1.3 ? 1 : .35, ly: -1, brow: 1, lx: .3 } });
  };
  if (go && fy < 6) { FX(); G(); } else { G(); FX(); }
}
const CAN = c => { const x = STOP + 700; c.save(); can(c, x, groundY(x) - 30, 0, 1.4); c.restore(); };
function sBloom(t, b, slot2) {
  const mix = Math.max(0, t - 1.7) * .2, z = 1.14 + ss(0, 11, t) * .08, wet = ss(0, 1.4, t) * (1 - ss(8.4, 10.6, t));
  const O = { x: lerp(300, 1500, t / 11), y: 215 - Math.sin(t * .6) * 14, s: .52, ph: t * 1.6, rot: -.04, eye: 1, amp: .8 };
  const sheet = V => land(V, STOP, z, {}, () => P.live(c => whale(c, O), { ...FIG, opaque: .8, bleed: .25, pool: .4, ax: -O.x, boil: b }));
  const dry = valley('dry', DRY), lush = valley('lush', LUSH), k = ss(.1, .9, mix);
  if (mix <= 0) sheet(dry); else if (mix > 1.62) sheet(lush); else { sheet(dry); const A = P.cur; P.begin(slot2); sheet(lush); P.blend(A, P.cur, mix, SEEDS); }
  P.live(c => { const post = finaleFigures(c, t, STOP, z, mix); CAN(c); finaleCast(c, t, STOP, z); post(); }, { ...FIG, boil: b });
  P.live(c => { rain(c, t, wet); world(c, STOP, z); splashes(c, t, wet, STOP); }, { opaque: .75, wob: 2.5, bleed: .4, edge: .3, alpha: .85 });
  if (t > 5) P.live(c => motes(c, t, 44 * ss(5, 8, t), ['#e87fa0', '#f2b632', '#fff9ec', '#8a6fc4'], { vx: 90, vy: -30, size: 9, seed: 11 }), { bleed: .8, wob: 5, opaque: .7 });
  at(dry.fg, STOP, 1.45, z, 700, { alpha: 1 - k }); at(lush.fg, STOP, 1.45, z, 700, { alpha: k });
}
function sEnd(t, b) { // the painting dries back to paper, leaving the two friends
  const V = valley('lush', LUSH), T = t + 11, z = 1.22, rv = lerp(1, .235, ss(.2, 4.4, t)), o = { reveal: rv, cx: 840, cy: 800, rag: .5 };
  const O = { x: lerp(1500, 1560, ss(0, 5, t)) , y: 215 - Math.sin(T * .6) * 14 - t * 5, s: .52 - t * .012, ph: T * 1.6, rot: -.04 - t * .012, amp: .8 };
  land(V, STOP, z, o, () => P.live(c => whale(c, O), { ...FIG, opaque: .8, bleed: .25, pool: .4, ax: -O.x, boil: b }));
  P.live(c => { const post = finaleFigures(c, T, STOP, z, 3); post(); }, { ...FIG, boil: b, reveal: rv < .999 ? rv + .05 : 1, cx: 840, cy: 800, rag: .5 });
  P.live(c => { world(c, STOP, z); CAN(c); finaleCast(c, T, STOP, z); }, { ...FIG, boil: b });
  P.live(c => motes(c, T, 44, ['#e87fa0', '#f2b632', '#fff9ec', '#8a6fc4'], { vx: 90, vy: -30, size: 9, seed: 11 }), { bleed: .8, wob: 5, opaque: .7, alpha: 1 - ss(3, 6, t) * .5 });
  at(V.fg, STOP, 1.45, z, 700, { ...o, alpha: 1 - ss(.6, 2.8, t) });
}

/* ---------- edit ---------- */
const CUTS = [[0, sTitle], [6.2, sWalk], [15.2, sClose], [20.8, sReveal], [29, sFlight], [40, sBloom], [51, sEnd]], X = 1.5; // X = length of a wet wipe
function render(t) {
  t = clamp(t, 0, DUR - .001); const b = Math.floor(t * 8) % 4 * .06; let i = CUTS.length - 1; while (t < CUTS[i][0]) i--;
  const [t0, fn] = CUTS[i], next = CUTS[i + 1], hard = i === 5; P.begin(0); fn(t - t0, b, 1); const a = P.cur;
  if (i > 0 && i < 6 && t - t0 < X / 2 + .25) { // incoming half: previous picture is still drying underneath
    P.begin(1); CUTS[i - 1][1](t - CUTS[i - 1][0], b, 1); return P.end(P.cur, a, clamp((t - t0 + X / 2) / (X + .25)), 1, null, 1);
  }
  if (next && !hard && t > next[0] - X / 2) { P.begin(1); next[1](t - next[0], b, 1); return P.end(a, P.cur, clamp((t - next[0] + X / 2) / (X + .25)), 1, null, 1); }
  P.end(a, a, 0, 0, null, i === 0 ? 0 : 1);
}

document.fonts.load('40px Mansalva').then(() => { window.ready = true; if (new URLSearchParams(location.search).has('live')) { const s = performance.now(); (function f() { render((performance.now() - s) / 1000 % DUR); requestAnimationFrame(f); })(); } });
