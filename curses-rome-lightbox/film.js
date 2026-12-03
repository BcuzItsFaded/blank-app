// Roman curses: a paper-cut lightbox film, 1080x1920. Layered cut paper, backlit, cast shadows. Pure function of t.
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const W = 1080, H = 1920, OFF = 70, TAU = Math.PI * 2;
window.DUR = 60.4;

// ---------- narration (id, start, duration, text); mix.py reads these rows ----------
const VO = [
  ['v01', 0.35, 6.067, "Imagine stealing someone's clothing, only to discover that its owner had cursed you to suffer until the day you died."],
  ['v02', 6.82, 7.018, "In ancient Roman Britain, people wrote terrifying curses on small metal tablets and deposited them into a sacred spring."],
  ['v03', 14.23, 9.634, "One man, named Docilianus, discovered that someone had stolen his hooded cloak. But instead of simply seeking justice, he demanded supernatural revenge."],
  ['v04', 24.27, 8.543, "He begged the goddess Sulis to deprive the thief of sleep, prevent them from having children, and inflict death unless his clothing was returned."],
  ['v05', 33.21, 8.207, "Other tablets contained equally disturbing requests. Some demanded blindness, madness, or punishment paid for in the thief's own blood."],
  ['v06', 41.82, 6.531, "Centuries later, archaeologists recovered these ancient inscriptions from beneath the Roman baths in England."],
  ['v07', 48.75, 8.164, "Nobody knows whether Docilianus ever recovered his cloak. But nearly two thousand years later, his curse still exists, waiting to be read."],
];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const vnoise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let RNG = mulberry(5); const rnd = (a = 0, b = 1) => a + (b - a) * RNG();
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (h, a) => { const c = hx(h); return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a).toFixed(3)})`; };

let GRAIN;
function bake(drawFn, color, o = {}) {
  const w = W + 2 * OFF, h = H + 2 * OFF, cvv = mkc(w, h), c = cvv.getContext('2d');
  c.translate(OFF, OFF); c.fillStyle = '#000'; c.strokeStyle = '#000'; drawFn(c); c.setTransform(1, 0, 0, 1, 0, 0);
  if (!o.raw) { c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, w, h); }
  c.globalCompositeOperation = 'source-atop';
  if (o.glow) for (const g of [].concat(o.glow)) { const gr = c.createRadialGradient(g.x + OFF, g.y + OFF, 0, g.x + OFF, g.y + OFF, g.r); gr.addColorStop(0, rgba(g.col, g.a)); gr.addColorStop(1, rgba(g.col, 0)); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
  c.globalAlpha = .55; c.fillStyle = GRAIN; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  if (!o.raw) {
    const rim = mkc(w, h), r = rim.getContext('2d'); r.drawImage(cvv, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(cvv, 0, 3); r.globalCompositeOperation = 'source-in'; r.fillStyle = rgba(o.rim || '#ffd49a', o.rimA ?? .55); r.fillRect(0, 0, w, h);
    const sh = mkc(w, h), s = sh.getContext('2d'); s.drawImage(cvv, 0, 0); s.globalCompositeOperation = 'destination-out'; s.drawImage(cvv, 0, -4); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgba(0,0,0,.55)'; s.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over'; c.drawImage(rim, 0, 0); c.drawImage(sh, 0, 0);
  }
  c.globalCompositeOperation = 'source-over';
  return cvv;
}
// layer descriptor: d = depth (0 far .. 1 near)
const Ly = (drawFn, color, d, o = {}) => ({ cv: bake(drawFn, color, o), d, back: o.back, front: o.front, raw: !!o.raw, noShadow: o.noShadow });

// ---------- shapes (all draw black silhouettes, y down) ----------
function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
function archPath(c, x, y, w, h) { c.beginPath(); c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + w / 2); c.arc(x, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y + h); c.closePath(); }
function hole(c, fn) { c.save(); c.globalCompositeOperation = 'destination-out'; fn(c); c.restore(); }

function rowHouses(c, x0, x1, base, seed, hmin, hmax, gaps = []) {
  const r = mulberry(seed); let x = x0;
  while (x < x1) {
    const w = 130 + r() * 150, h = hmin + r() * (hmax - hmin); if (gaps.some(g => x + w > g[0] && x < g[1])) { x += w; continue; }
    c.fillRect(x, base - h, w, h + 30); c.fillRect(x - 6, base - h - 14, w + 12, 16);
    if (r() < .5) c.fillRect(x + w * .3, base - h - 50, w * .4, 40);
    const nx = Math.max(1, Math.floor(w / 64));
    hole(c, c2 => { for (let i = 0; i < nx; i++) { const wx = x + (i + .5) * w / nx; c2.fillRect(wx - 12, base - h + 36, 24, 44); if (h > 260) c2.fillRect(wx - 12, base - h + 130, 24, 44); } });
    x += w + 6 + r() * 20;
  }
}
function cloudBand(c, y, seed, amp, n = 9) {
  const r = mulberry(seed); c.beginPath(); c.moveTo(-100, y + 500);
  for (let i = 0; i <= n; i++) { const x = -100 + i * (W + 200) / n; c.quadraticCurveTo(x - 60, y - amp * r(), x + 40, y + amp * .3 * r() - 20); }
  c.lineTo(W + 100, y + 500); c.closePath(); c.fill();
}
function skylineFar(c, base, seed, hmin, hmax, tower = true) {
  const r = mulberry(seed); let x = -20;
  while (x < W + 20) { const w = 50 + r() * 90, h = hmin + r() * (hmax - hmin); c.fillRect(x, base - h, w, h + 40); x += w + r() * 10; }
  if (tower) { c.fillRect(700, base - hmax - 150, 46, 190); poly(c, [[690, base - hmax - 150], [723, base - hmax - 230], [756, base - hmax - 150]]); }
}
function treeSil(c, x, base, h, seed) {
  const r = mulberry(seed); c.fillRect(x - 12, base - h * .55, 24, h * .55 + 20);
  function br(x0, y0, a, len, wd, dep) { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); if (dep > 0) { br(x1, y1, a - .5 - r() * .3, len * .72, wd * .7, dep - 1); br(x1, y1, a + .5 + r() * .3, len * .72, wd * .7, dep - 1); } }
  br(x, base - h * .5, -Math.PI / 2 + (r() - .5) * .3, h * .28, 16, 5);
}
function fence(c, y, x0, x1, hgt = 90) { for (let x = x0; x < x1; x += 34) { poly(c, [[x, y], [x + 8, y - hgt], [x + 16, y]]); } c.fillRect(x0, y - hgt * .6, x1 - x0, 7); }
function ground(c, y, seed) { c.beginPath(); c.moveTo(-100, H + 200); c.lineTo(-100, y); for (let x = -100; x <= W + 100; x += 60) c.lineTo(x, y + (vnoise(x * .01 + seed) - .5) * 40); c.lineTo(W + 100, H + 200); c.closePath(); c.fill(); }

function strip(c, t, t0, d, text, cx, cy, size, o = {}) {
  const t1 = o.t1 ?? 1e9, p = eo(seg(t, t0, t0 + d)) * (1 - ss(seg(t, t1 - .4, t1))); if (p <= 0) return;
  c.save(); c.font = `${size}px "${o.font || 'IM Fell English SC'}"`; const tw = c.measureText(text).width, sw = tw + 90, sh = size * 1.55;
  c.translate(cx, cy); if (o.rot) c.rotate(o.rot); if (o.scale) { const k = lerp(o.scale, 1, eo(seg(t, t0, t0 + .25))); c.scale(k, k); }
  c.beginPath(); c.rect(-sw / 2 - 20, -sh / 2 - 30, (sw + 40) * clamp(p * 1.15), sh + 60); c.clip();
  c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 24; c.shadowOffsetY = 12; c.fillStyle = o.bg || '#15100f'; c.fillRect(-sw / 2, -sh / 2, sw, sh); c.shadowColor = 'transparent';
  c.strokeStyle = rgba(o.col || '#ffcf8a', .35); c.lineWidth = 2; c.strokeRect(-sw / 2 + 8, -sh / 2 + 8, sw - 16, sh - 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; const fl = 1 + .05 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
  c.shadowColor = rgba(o.col || '#ffb862', .9); c.shadowBlur = 26; c.fillStyle = rgba(o.col || '#ffcf8a', .95 * fl); c.fillText(text, 0, 3); c.fillText(text, 0, 3);
  c.restore();
}
function glowRect(c, fn, col, a, blur = 22) {   // crisp light shape + soft bloom
  c.save(); c.fillStyle = col; c.globalAlpha = a; fn(c); c.restore();
}
function bloom(c, fn, col, a, blur = 28) {
  c.save(); c.filter = `blur(${blur}px)`; c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.globalAlpha = a; fn(c); c.restore();
}
const flick = t => 1 + .06 * Math.sin(7.3 * t) * Math.sin(3.1 * t);

const SCENES = [];
function addScene(t0, t1, build) { SCENES.push({ t0, t1, build, S: null }); }
const SK = (top, bot, glow) => (c) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(-OFF, -OFF, W + 2 * OFF, H + 2 * OFF); if (glow) for (const q of [].concat(glow)) { const r = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r); r.addColorStop(0, q.col); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(-OFF, -OFF, W + 2 * OFF, H + 2 * OFF); } };
const frontBand = (col, seed) => Ly(c => ground(c, 1470, seed), col, 1, { rimA: .25 });

// ---------- helpers ----------
const poly0 = (c, pts) => { pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
function cutOn(c, fn, col, a) { c.save(); c.fillStyle = col; c.globalAlpha = a; fn(c); c.restore(); }
function blob(c, pts) { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); const s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const p = pts[i], q = m(p, pts[(i + 1) % n]); c.quadraticCurveTo(p[0], p[1], q[0], q[1]); } c.closePath(); c.fill(); }
// ---------- drawing helpers for this film (black shapes; the baker colours them) ----------
function man(c, x, base, s, o = {}) {   // a standing or kneeling figure; its feet at (x, base)
  c.save(); c.translate(x, base); c.scale(s, s);
  if (o.kneel) {
    poly(c, [[-66, -40], [62, -40], [70, 0], [-72, 0]]);
    poly(c, [[-40, -150], [40, -150], [56, -60], [-56, -60]]);
    poly(c, [[-40, -262], [40, -262], [50, -150], [-50, -150]]);
    c.beginPath(); c.arc(0, -300, 30, 0, TAU); c.fill();
  } else {
    c.fillRect(-26, -150, 22, 150); c.fillRect(4, -150, 22, 150);
    poly(c, [[-46, -312], [46, -312], [54, -150], [-54, -150]]);
    c.beginPath(); c.arc(0, -342, 30, 0, TAU); c.fill();
  }
  if (o.hood) { c.beginPath(); c.arc(0, -346, 44, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(34, -302); c.lineTo(-34, -302); c.closePath(); c.fill(); }
  if (o.cloak) poly(c, [[-64, -300], [-10, -300], [-22, -10], [-74, 0]]);
  if (o.arm) poly(c, o.arm);
  c.restore();
}
function tablet(c, x, y, w, h, rot, n, seed) {   // a lead curse tablet: solid, with inscribed lines cut through it
  const R = mulberry(seed);
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.fill();
  hole(c, c2 => { for (let i = 0; i < n; i++) { const ly = -h / 2 + 34 + i * (h - 68) / n; c2.fillRect(-w / 2 + 26, ly, (w - 52) * (.45 + R() * .5), 6); } });
  c.restore();
}
function glowRectRaw(c, x, y, w, h, col, a) { c.save(); c.fillStyle = rgba(col, a); c.fillRect(x, y, w, h); c.restore(); }
function glowDisc(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }

// ---------- scenes ----------
// 1 · the hook (0–7 s): a hooded cloak hangs on a peg; a hand reaches for it; a lead tablet glows on the floor
addScene(0, 7, () => {
  const bg = Ly(SK('#1b1426', '#06040a'), '#000', 0, { raw: true, noShadow: true });
  const cloak = Ly(c => { c.beginPath(); c.arc(540, 520, 118, Math.PI, 0); c.lineTo(690, 1240); c.lineTo(390, 1240); c.closePath(); c.fill(); c.fillRect(530, 380, 20, 56); hole(c, c2 => { for (let k = 0; k < 5; k++) c2.fillRect(430 + k * 60, 640 + (k % 2) * 40, 6, 420); }); }, '#0b0810', .45);
  const hand = Ly(c => { poly(c, [[1080, 960], [900, 972], [820, 1010], [760, 1020], [748, 1046], [800, 1060], [880, 1040], [1080, 1070]]); for (let k = 0; k < 3; k++) c.fillRect(760 - k * 4, 1010 + k * 16, 90, 14); }, '#06040a', .9);
  const tab = Ly(c => { glowDisc(c, 540, 1440, 300, '#ffb060', .5); glowRectRaw(c, 470, 1420, 140, 92, '#ffc27a', .95); }, '#000', .05, { raw: true, noShadow: true });
  return { layers: [bg, tab, cloak, hand], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.08, ss(seg(t, 0, 7))) }),
    over: (c, t) => strip(c, t, .4, 1.2, 'ROMAN BRITAIN · 2ND–4TH CENTURY', 540, 170, 40, { col: '#ffcf8a', t1: 6.9 }) };
});

// 2 · the ritual (7–15 s): the sacred spring at night; tablets sink into the lit water and ripple
addScene(7, 15, () => {
  const bg = Ly(SK('#0f1a2e', '#050812'), '#000', 0, { raw: true, noShadow: true });
  const temple = Ly(c => { c.fillRect(300, 760, 480, 40); c.fillRect(280, 800, 520, 24); for (let i = 0; i < 6; i++) c.fillRect(320 + i * 84, 824, 34, 440); poly(c, [[280, 760], [540, 620], [800, 760]]); c.fillRect(260, 1264, 560, 26); }, '#15243a', .15);
  const steam = Ly(c => cloudBand(c, 1080, 11, 80), '#2a3f5c', .42, { noShadow: true }); steam.alpha = .55; steam.drift = 30;
  const water = Ly(c => { const g = c.createLinearGradient(0, 1380, 0, 1920); g.addColorStop(0, '#ffd590'); g.addColorStop(1, '#8a4a20'); c.fillStyle = g; c.fillRect(-100, 1380, W + 200, 600); c.fillStyle = '#4a2410'; for (let i = 0; i < 18; i++) c.fillRect(-100 + (i * 83) % (W + 200), 1420 + (i * 37) % 420, 90 + (i % 3) * 30, 4); }, '#000', .8, { raw: true, noShadow: true });
  const rim = Ly(c => { c.fillRect(-100, 1352, W + 200, 46); c.fillRect(-100, 1398, 120, 520); c.fillRect(W - 20, 1398, 140, 520); }, '#050404', .9);
  return { layers: [bg, temple, steam, water, rim], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 7, 15))) }),
    front: null,
    over: (c, t) => {
      strip(c, t, 7.3, 1.1, 'THE SACRED SPRING · AQUAE SULIS', 540, 300, 40, { col: '#ffcf8a', t1: 14.8 });
      for (let k = 0; k < 4; k++) { const t0 = 8.4 + k * 1.5, p = seg(t, t0, t0 + 1.3), y = lerp(520, 1400, ss(p)), x = 400 + k * 110;
        if (p > 0 && p < 1) glowRectRaw(c, x - 26, y - 18, 52, 36, '#ffd08a', .95);
        if (p >= 1 && t < t0 + 2.6) { const r = 20 + 60 * seg(t, t0 + 1.3, t0 + 2.6); c.save(); c.strokeStyle = rgba('#ffe2b0', .6 * (1 - seg(t, t0 + 1.3, t0 + 2.6))); c.lineWidth = 3; c.beginPath(); c.ellipse(x, 1400, r * 1.2, r * .35, 0, 0, TAU); c.stroke(); c.restore(); } }
    } };
});

// 3 · the victim (15–23 s): Docilianus on a forest path with a lamp; his hooded cloak is stolen, and the empty peg shows it
addScene(15, 23, () => {
  const bg = Ly(SK('#18221f', '#060a08'), '#000', 0, { raw: true, noShadow: true });
  const trees = Ly(c => { treeSil(c, 160, 1480, 900, 31); treeSil(c, 960, 1480, 820, 37); treeSil(c, 720, 1480, 640, 41); }, '#0c140f', .25);
  const path = Ly(c => ground(c, 1470, 6), '#0a100c', .5);
  const peg = Ly(c => { c.fillRect(846, 900, 26, 560); c.fillRect(816, 900, 86, 20); c.fillRect(856, 880, 6, 30); }, '#070b08', .62);
  const man1 = Ly(c => man(c, 500, 1500, 2.2, { hood: true, cloak: true }), '#1c2a22', .8);
  const lamp = Ly(c => { c.fillRect(0, 0, 0, 0); }, '#000', .8, { raw: true, noShadow: true });
  return { layers: [bg, trees, path, peg, man1, lamp], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.08, ss(seg(t, 15, 23))) }),
    front: null,
    over: (c, t) => {
      strip(c, t, 15.4, 1.1, 'DOCILIANUS', 540, 260, 46, { col: '#cfe8c8', t1: 22.8 });
      const lx = 500 + 28 * 2.2 + 0, ly = 1500 - 240 * 2.2;
      glowDisc(c, lx, ly, 120, '#ffcf8a', .4 + .05 * Math.sin(t * 9));
      glowRectRaw(c, lx - 10, ly - 16, 20, 30, '#ffe6b8', .95);
    } };
});

// 4 · the curse (23–32 s): the goddess Sulis in lamplight; Docilianus kneels and offers the tablet
addScene(23, 32, () => {
  const bg = Ly(SK('#1c1224', '#07050c'), '#000', 0, { raw: true, noShadow: true });
  const goddess = Ly(c => { c.beginPath(); c.arc(540, 620, 92, 0, TAU); c.fill(); for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; c.fillRect(540 + Math.cos(a) * 100 - 6, 620 + Math.sin(a) * 100 - 6, 12, 40); }
    poly(c, [[430, 720], [650, 720], [760, 1200], [320, 1200]]); c.fillRect(260, 1200, 560, 60); c.fillRect(470, 1140, 140, 40); }, '#0a0710', .2, { glow: [{ x: 540, y: 700, r: 520, col: '#ffb060', a: .5 }] });
  const knee = Ly(c => man(c, 520, 1600, 2.1, { kneel: true, hood: true }), '#2a1d2c', .85, { glow: [{ x: 520, y: 1250, r: 420, col: '#ffb060', a: .35 }] });
  return { layers: [bg, goddess, knee], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 23, 32))) }),
    over: (c, t) => {
      strip(c, t, 23.4, 1.1, 'THE GODDESS SULIS', 540, 260, 44, { col: '#ffcf8a', t1: 31.8 });
      const tx = 520, ty = 1260, p = seg(t, 26, 30.5);
      glowRectRaw(c, tx - 40, ty - 24, 80, 56, '#ffd08a', .95 * (.4 + .6 * p));
      if (p > 0) { c.save(); c.strokeStyle = rgba('#ffd08a', .5 * p); c.lineWidth = 3; c.setLineDash([12, 14]); c.beginPath(); c.moveTo(tx, ty); c.lineTo(540, 700); c.stroke(); c.restore(); }
    } };
});

// 5 · the other tablets (32–41.5 s): many lead tablets, inscribed; one bears an eye, one a spiral of madness, one a drop of blood
addScene(32, 41.5, () => {
  const bg = Ly(SK('#0e1622', '#04060a'), '#000', 0, { raw: true, noShadow: true });
  const glow = Ly(c => { glowDisc(c, 540, 960, 620, '#ffb060', .25); }, '#000', .1, { raw: true, noShadow: true });
  const row = Ly(c => { tablet(c, 220, 760, 260, 340, -.08, 7, 51); tablet(c, 520, 700, 260, 340, .04, 6, 52); tablet(c, 820, 770, 260, 340, .1, 8, 53); tablet(c, 360, 1160, 260, 340, .05, 5, 54); tablet(c, 720, 1190, 260, 340, -.06, 7, 55); }, '#0c0a10', .5);
  const eye = Ly(c => { c.beginPath(); c.ellipse(540, 930, 120, 60, 0, 0, TAU); c.fill(); }, '#0c0a10', .85);
  return { layers: [bg, glow, row, eye], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 32, 41.5))) }),
    over: (c, t) => {
      strip(c, t, 32.4, 1.1, 'OTHER TABLETS · OTHER REQUESTS', 540, 260, 40, { col: '#cfe4ee', t1: 41.2 });
      const k = seg(t, 33.5, 36.5);
      c.save(); c.globalAlpha = k * .9; c.strokeStyle = rgba('#ffd08a', .9); c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(540, 930, 52 + i * 14, 24 + i * 8, 0, 0, TAU); c.stroke(); } c.restore();
      if (t > 37.5) { const q = ss(seg(t, 37.5, 39.5)); c.save(); c.globalAlpha = .9 * q; c.fillStyle = '#c0392b'; c.beginPath(); c.arc(920, 1110, 26 * q, 0, TAU); c.fill(); c.restore(); }
    } };
});

// 6 · the evidence (41.5–50.5 s): archaeologists in a trench beneath the Roman baths, lamplight on recovered tablets
addScene(41.5, 50.5, () => {
  const bg = Ly(SK('#1a140e', '#070504'), '#000', 0, { raw: true, noShadow: true });
  const arches = Ly(c => { for (let i = 0; i < 5; i++) { const x = 120 + i * 200; archPath(c, x, 620, 160, 620); c.fill(); } c.fillRect(-100, 1180, W + 200, 60); }, '#110c08', .2);
  const trench = Ly(c => { c.fillRect(-100, 1300, W + 200, 620); }, '#080605', .55);
  const diggers = Ly(c => { man(c, 380, 1500, 1.9, { hood: false }); c.save(); c.translate(780, 1500); c.scale(1.9, 1.9); c.fillRect(-18, -160, 14, 160); c.fillRect(6, -160, 14, 160); poly(c, [[-40, -310], [40, -310], [46, -160], [-46, -160]]); c.beginPath(); c.arc(0, -340, 30, 0, TAU); c.fill(); c.restore(); }, '#070504', .8);
  const tray = Ly(c => { glowRectRaw(c, 0, 0, 0, 0, '#000', 0); }, '#000', .9, { raw: true, noShadow: true });
  return { layers: [bg, arches, trench, diggers, tray], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 41.5, 50.5))) }),
    over: (c, t) => {
      strip(c, t, 41.9, 1.1, 'BENEATH THE ROMAN BATHS · EXCAVATED', 540, 260, 40, { col: '#ffcf8a', t1: 50.2 });
      const k = ss(seg(t, 43, 45.5));
      glowDisc(c, 240, 1500, 260, '#ffd08a', .35 * k);
      for (let i = 0; i < 4; i++) { const x = 330 + i * 130, a = ss(seg(t, 44 + i * .4, 45.2 + i * .4)); glowRectRaw(c, x - 40, 1440, 80, 52, '#ffd9a0', .95 * a); }
    } };
});

// 7 · the ending (50.5–60.4 s): the spring at night; a hooded figure fades into the mist; one tablet still glows
addScene(50.5, 60.4, () => {
  const bg = Ly(SK('#0a1424', '#03050a'), '#000', 0, { raw: true, noShadow: true });
  const mist = Ly(c => cloudBand(c, 1200, 17, 110), '#3a4c66', .6, { noShadow: true }); mist.alpha = .42; mist.drift = 46;
  const figure = Ly(c => man(c, 540, 1250, 1.45, { hood: true, cloak: true }), '#080a12', .35); figure.alpha = .85;
  const rim = Ly(c => { c.fillRect(-100, 1400, W + 200, 40); c.fillRect(-100, 1440, W + 200, 500); }, '#040609', .9);
  const tab = Ly(c => { glowDisc(c, 540, 1440, 240, '#ffb060', .4); }, '#000', .1, { raw: true, noShadow: true });
  return { layers: [bg, figure, mist, tab, rim], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.06, ss(seg(t, 50.5, 60.4))) }),
    over: (c, t) => {
      strip(c, t, 51.0, 1.2, 'NEARLY TWO THOUSAND YEARS', 540, 260, 44, { col: '#cfe4ee', t1: 58.8 });
      glowRectRaw(c, 500, 1420, 80, 52, '#ffd08a', .85 + .1 * Math.sin(t * 6));
      if (t > 58.4) { c.save(); c.globalAlpha = ss(seg(t, 58.4, 60.2)); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }
    } };
});


// ---------- compositing ----------
const CACHE = new Map();
function getScene(i) {
  if (!CACHE.has(i)) { for (const k of [...CACHE.keys()]) if (Math.abs(k - i) > 1) CACHE.delete(k); RNG = mulberry(100 + i); CACHE.set(i, SCENES[i].build()); }
  return CACHE.get(i);
}
function drawScene(c, S, t) {
  const cam = S.cam(t), dt = (S.handX ? S.handX(t) : 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const mx = Math.sin(t * 1.7) * 2.4, my = Math.cos(t * 1.3) * 2.0;
  for (let k = 0; k < S.layers.length; k++) {
    const L = S.layers[k], z = cam.z, s = 1 + (z - 1) * (.35 + .65 * L.d), px = (cam.x + mx) * (.15 + .85 * L.d), py = (cam.y + my) * (.15 + .85 * L.d), fy = 1000;
    let ox = 0; if (L.cvOff) ox = 0;
    c.setTransform(s, 0, 0, s, 540 - s * (540 + px) + (L.drift ? Math.sin(t * .3) * L.drift : 0), fy - s * (fy + py));
    if (S.layers[k].back) S.layers[k].back(c, t);
    if (!L.raw && !L.noShadow) { c.shadowColor = 'rgba(0,0,0,.62)'; c.shadowBlur = 26 * s; c.shadowOffsetY = 18 * s; }
    let slide = 0; if (S.handX && L.d === .9) slide = dt;
    c.globalAlpha = L.alpha ?? 1;
    if (slide) { c.save(); c.translate(0, 0); const sx = (k % 2) * 0; c.drawImage(L.cv, -OFF - slide * 520, -OFF + slide * 80, L.cv.width, L.cv.height); c.restore(); } else c.drawImage(L.cv, -OFF, -OFF);
    c.globalAlpha = 1; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    if (L.front) L.front(c, t);
  }
  c.restore();
}
function drawHandsFix() { }
function lampRoom(c, t, inner) {
  // pull out of the box: the lit lamp on a dark table, then the lamp goes dark
  const p = ss(seg(t, 59.2, 61.4)), s = lerp(1, .56, p), lit = 1 - ss(seg(t, 61.7, 62.3));
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#050406'; c.fillRect(0, 0, W, H);
  const cx = 540, cy = lerp(960, 820, p), bw = W * s, bh = H * s;
  if (p > 0) {
    const ty = cy + bh / 2; const tb = c.createLinearGradient(0, ty, 0, H); tb.addColorStop(0, '#2a1a10'); tb.addColorStop(1, '#090504'); c.fillStyle = tb; c.fillRect(0, ty, W, H - ty);
    const sp = c.createRadialGradient(cx, ty + 40, 20, cx, ty + 40, 560); sp.addColorStop(0, rgba('#ffb060', .4 * p * lit)); sp.addColorStop(1, 'rgba(255,176,96,0)'); c.fillStyle = sp; c.fillRect(0, ty - 40, W, 640);
    const fw = 42 * p + 1; const wd = c.createLinearGradient(0, 0, W, 0); wd.addColorStop(0, '#6a4528'); wd.addColorStop(.5, '#8a5c34'); wd.addColorStop(1, '#58381f'); c.fillStyle = wd;
    c.fillRect(cx - bw / 2 - fw, cy - bh / 2 - fw, bw + 2 * fw, fw); c.fillRect(cx - bw / 2 - fw, cy + bh / 2, bw + 2 * fw, fw); c.fillRect(cx - bw / 2 - fw, cy - bh / 2, fw, bh); c.fillRect(cx + bw / 2, cy - bh / 2, fw, bh);
  }
  c.save(); c.beginPath(); c.rect(cx - bw / 2, cy - bh / 2, bw, bh); c.clip(); c.globalAlpha = .02 + .98 * lit; c.drawImage(inner, cx - bw / 2, cy - bh / 2, bw, bh); c.restore();
}
let INNER;
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = SCENES.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = SCENES.length - 1;
  const SA = getScene(i), tgt = ctx;
  const dis = .28;
  // dissolve in from the previous scene
  if (i > 0 && t < SCENES[i].t0 + dis) { const P = getScene(i - 1); drawScene(tgt, P, t); drawOver(tgt, P, t); const TM = TMPC.getContext('2d'); drawScene(TM, SA, t); drawOver(TM, SA, t); tgt.globalAlpha = ss(seg(t, SCENES[i].t0, SCENES[i].t0 + dis)); tgt.setTransform(1, 0, 0, 1, 0, 0); tgt.drawImage(TMPC, 0, 0); tgt.globalAlpha = 1; }
  else { drawScene(tgt, SA, t); drawOver(tgt, SA, t); }
  if (tgt !== ctx) lampRoom(ctx, t, INNER);
  // vignette + subtitles
  ctx.setTransform(1, 0, 0, 1, 0, 0); const vg = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawSubs(t);
}
function drawOver(c, S, t) { if (S.over) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); S.over(c, t); c.restore(); } }
function drawSubs(t) {
  for (const [id, t0, d, txt] of VO) {
    const a = t0 - .1, b = t0 + d + .5; if (t < a || t > b) continue;
    const al = Math.min(seg(t, a, a + .2), 1 - seg(t, b - .3, b));
    ctx.save(); ctx.font = 'italic 600 46px "Cormorant Garamond"'; ctx.textAlign = 'center';
    const words = txt.split(' '), lines = []; let cur = '';
    for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > 920 && cur) { lines.push(cur); cur = w; } else cur = test; }
    lines.push(cur);
    lines.forEach((ln, i) => { const y = 1545 + (lines.length === 3 ? 0 : 28) + i * 58; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(0,0,0,${.85 * al})`; ctx.strokeText(ln, 540, y); ctx.shadowColor = `rgba(255,190,120,${.35 * al})`; ctx.shadowBlur = 14; ctx.fillStyle = `rgba(247,234,208,${.97 * al})`; ctx.fillText(ln, 540, y); });
    ctx.restore();
  }
}
let TMPC;
window.render = render;
window.TEXTS = () => [];
(async () => {
  for (const f of ['600 40px "IM Fell English SC"', 'italic 600 46px "Cormorant Garamond"', '400 40px "IM Fell English SC"']) await document.fonts.load(f);
  GRAIN = (() => { const g = mkc(256, 256), c = g.getContext('2d'), id = c.createImageData(256, 256), r = mulberry(3); for (let i = 0; i < id.data.length; i += 4) { const v = r(); id.data[i] = id.data[i + 1] = id.data[i + 2] = v < .5 ? 0 : 255; id.data[i + 3] = 18 + r() * 22; } c.putImageData(id, 0, 0); return ctx.createPattern(g, 'repeat'); })();
  TMPC = mkc(W, H); INNER = mkc(W, H);
  window.READY = true;
})();
