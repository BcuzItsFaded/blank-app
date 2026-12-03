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
function limb(c, x0, y0, x1, y1, w0, w1) {   // a tapered limb with a rounded end
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  poly(c, [[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]]);
  c.beginPath(); c.arc(x1, y1, w1, 0, TAU); c.fill();
}
function person(c, x, base, s, o = {}) {   // a Roman-British figure: tunic, belt, sandals, arms and hands, optional hooded cloak and beard
  const f = o.f ?? 1, kn = !!o.kneel; c.save(); c.translate(x, base); c.scale(f * s, s);
  if (kn) {
    limb(c, -10, -120, 74, -74, 28, 19); limb(c, 74, -74, 34, -6, 19, 13);      // front leg: thigh forward, shin down
    limb(c, -14, -112, -92, -30, 28, 18); limb(c, -92, -30, -146, -8, 18, 12);   // back leg: the knee on the ground
    poly(c, [[26, -12], [78, -12], [84, 0], [22, 0]]);
  } else {
    limb(c, -14, -172, -22, -88, 24, 17); limb(c, -22, -88, -20, -10, 17, 12);
    limb(c, 18, -172, 24, -88, 24, 17); limb(c, 24, -88, 22, -10, 17, 12);
    poly(c, [[-42, -12], [2, -12], [-4, 0], [-48, 0]]); poly(c, [[2, -12], [46, -12], [56, 0], [10, 0]]);   // sandals
    hole(c, c2 => { for (let k = 0; k < 3; k++) { c2.fillRect(-36, -8 - k * 24, 28, 3); c2.fillRect(8, -8 - k * 24, 28, 3); } });   // sandal straps
  }
  const ty = kn ? -270 : -340, hip = kn ? -120 : -170;
  poly(c, [[-54, ty], [54, ty], [66, hip + 30], [-66, hip + 30]]);   // tunic
  c.fillRect(-58, ty + 118, 116, 16); hole(c, c2 => { c2.fillRect(-9, ty + 121, 18, 10); for (const k of [-34, 0, 34]) c2.fillRect(k, ty + 20, 4, 90); c2.fillRect(-60, hip + 24, 120, 4); });   // belt, buckle, folds, hem line
  c.fillRect(-14, ty - 18, 28, 22);   // neck
  c.beginPath(); c.arc(0, ty - 52, 33, 0, TAU); c.fill();   // head
  poly(c, [[26, ty - 56], [46, ty - 44], [26, ty - 38]]);   // nose
  c.beginPath(); c.arc(-4, ty - 62, 36, Math.PI * 1.02, Math.PI * 1.95); c.lineTo(10, ty - 64); c.closePath(); c.fill();   // hair
  if (o.beard) poly(c, [[-22, ty - 40], [30, ty - 40], [24, ty - 14], [0, ty - 8], [-18, ty - 20]]);
  if (o.hat) { c.beginPath(); c.ellipse(0, ty - 80, 66, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.roundRect(-34, ty - 122, 68, 46, 12); c.fill(); }   // a wide-brimmed hat
  if (o.cloak) {   // a hooded cloak with folds and a clasp
    c.beginPath(); c.arc(0, ty - 56, 54, Math.PI * .96, Math.PI * 2.04); c.lineTo(46, ty - 16); c.lineTo(-46, ty - 16); c.closePath(); c.fill();
    poly(c, [[-64, ty - 8], [64, ty - 8], [118, hip + 60], [-118, hip + 60]]);
    hole(c, c2 => { for (const k of [-70, -34, 0, 34, 70]) c2.fillRect(k, ty + 30, 4, hip - ty + 20); c2.beginPath(); c2.arc(0, ty + 16, 9, 0, TAU); c2.fill(); });
  }
  const sh = ty + 18, arm = o.arm || 'down';
  if (arm === 'down') { limb(c, 56, sh, 72, sh + 96, 18, 14); limb(c, 72, sh + 96, 76, sh + 176, 14, 10); }
  if (arm === 'out') { limb(c, 56, sh, 150, sh + 50, 18, 13); limb(c, 150, sh + 50, 232, sh + 28, 13, 10); }
  if (arm === 'up') { limb(c, 56, sh, 122, sh - 60, 18, 13); limb(c, 122, sh - 60, 150, sh - 150, 13, 10); }
  if (arm === 'hold') { limb(c, 56, sh, 110, sh + 70, 18, 13); limb(c, 110, sh + 70, 168, sh + 20, 13, 10); }
  if (arm === 'hug') { limb(c, 56, sh, 70, sh + 84, 18, 14); limb(c, 70, sh + 84, -4, sh + 100, 14, 10); }
  if (o.arm2 !== false) { limb(c, -56, sh, -76, sh + 96, 18, 14); limb(c, -76, sh + 96, -80, sh + 176, 14, 10); }
  c.restore();
}
function sulis(c, x, y, s, part) {   // the goddess Sulis Minerva: seated, helmeted, with a gorgon shield, a spear and an owl
  c.save(); c.translate(x, y); c.scale(s, s);
  const TH = part !== 'body', BD = part !== 'throne';
  if (TH) { archPath(c, 0, -330, 400, 600); c.fill(); c.fillRect(-230, 120, 60, 150); c.fillRect(170, 120, 60, 150); c.fillRect(-190, 270, 380, 40); }   // the throne: an arched back, arms and a seat
  if (BD) {
  poly(c, [[-80, -90], [80, -90], [190, 260], [-190, 260]]);   // the robe
  hole(c, c2 => { for (const k of [-110, -60, -10, 40, 90, 140]) c2.fillRect(k, 10, 5, 240); });
  c.beginPath(); c.arc(0, -150, 54, 0, TAU); c.fill();   // head
  c.beginPath(); c.arc(0, -160, 66, Math.PI, 0); c.lineTo(58, -150); c.lineTo(-58, -150); c.closePath(); c.fill();   // helmet
  poly(c, [[-14, -224], [14, -224], [70, -300], [30, -330], [-30, -330], [-70, -300]]); // crest
  poly(c, [[-62, -140], [-54, -80], [-30, -96]]); poly(c, [[62, -140], [54, -80], [30, -96]]);   // cheek guards
  c.beginPath(); c.arc(-190, 60, 110, 0, TAU); c.fill(); hole(c, c2 => { c2.beginPath(); c2.arc(-190, 60, 92, 0, TAU); c2.lineWidth = 8; c2.stroke(); c2.beginPath(); c2.arc(-190, 60, 24, 0, TAU); c2.fill(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; c2.beginPath(); c2.arc(-190 + Math.cos(a) * 62, 60 + Math.sin(a) * 62, 6, 0, TAU); c2.fill(); } });   // the shield: a rim, a boss and a ring of studs
  c.fillRect(214, -300, 12, 580); poly(c, [[214, -300], [220, -360], [226, -300]]);   // the spear
  c.beginPath(); c.ellipse(110, -116, 28, 40, .1, 0, TAU); c.fill(); poly(c, [[90, -150], [96, -176], [106, -150]]); poly(c, [[118, -150], [126, -176], [132, -150]]); hole(c, c2 => { c2.beginPath(); c2.arc(102, -124, 7, 0, TAU); c2.fill(); c2.beginPath(); c2.arc(122, -124, 7, 0, TAU); c2.fill(); });   // the owl
  }
  c.restore();
}
function tablet(c, x, y, w, h, rot, n, seed) {   // a lead curse tablet: solid, with inscribed lines and nail holes cut through it
  const R = mulberry(seed);
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.fill();
  hole(c, c2 => { for (let i = 0; i < n; i++) { const ly = -h / 2 + 34 + i * (h - 68) / n; let lx = -w / 2 + 26; while (lx < w / 2 - 40) { const wl = 14 + R() * 46; c2.fillRect(lx, ly, wl, 6); lx += wl + 10; if (R() < .12) break; } }
    for (const [px, py] of [[-w / 2 + 14, -h / 2 + 14], [w / 2 - 14, -h / 2 + 14], [-w / 2 + 14, h / 2 - 14], [w / 2 - 14, h / 2 - 14]]) { c2.beginPath(); c2.arc(px, py, 4, 0, TAU); c2.fill(); } });
  c.restore();
}
function column(c, x, top, h, w) {   // a fluted column with a capital and a base
  c.fillRect(x - w / 2, top, w, h); c.fillRect(x - w * .7, top - 18, w * 1.4, 22); c.fillRect(x - w * .7, top + h - 8, w * 1.4, 20);
  hole(c, c2 => { for (let k = -2; k <= 2; k++) c2.fillRect(x + k * w / 6 - 1.5, top + 20, 3, h - 40); });
}
function glowRectRaw(c, x, y, w, h, col, a) { c.save(); c.fillStyle = rgba(col, a); c.fillRect(x, y, w, h); c.restore(); }
function glowDisc(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function torch(c, x, y, t, k = 1) { c.save(); c.fillStyle = '#2a1a10'; c.fillRect(x - 5 * k, y, 10 * k, 90 * k); c.restore(); const fl = 1 + .12 * Math.sin(t * 11 + x); glowDisc(c, x, y - 10 * k, 120 * k * fl, '#ffb060', .55); c.save(); c.fillStyle = rgba('#ffe2a0', .95); c.beginPath(); c.ellipse(x, y - 8 * k, 10 * k, 22 * k * fl, 0, 0, TAU); c.fill(); c.restore(); }

// ---------- scenes ----------
// 1 · the hook (0–7 s): a room in Roman Britain; a hooded cloak hangs on a peg; a hand reaches for it; a lead tablet glows on the floor
addScene(0, 7, () => {
  const bg = Ly(SK('#1b1426', '#06040a'), '#000', 0, { raw: true, noShadow: true });
  const moon = Ly(c => { glowDisc(c, 820, 560, 420, '#8fb0d8', .28); }, '#000', .05, { raw: true, noShadow: true });
  const wall = Ly(c => { c.fillRect(-100, -100, W + 200, H + 200); hole(c, c2 => { archPath(c2, 820, 420, 200, 330); c2.fill(); }); c.fillRect(710, 600, 220, 10);
    c.fillRect(80, 760, 320, 14); for (const [jx, jy, jr] of [[140, 740, 26], [220, 736, 32], [310, 742, 24]]) { c.beginPath(); c.ellipse(jx, jy, jr, jr * 1.3, 0, 0, TAU); c.fill(); c.fillRect(jx - jr * .5, jy - jr * 1.8, jr, jr * .7); }
    hole(c, c2 => { for (let r = 0; r < 14; r++) for (let k = 0; k < 8; k++) c2.fillRect(k * 160 + (r % 2) * 80, r * 130, 150, 3); }); c.fillRect(-100, 1500, W + 200, 500); }, '#120d1c', .12);
  const back1 = Ly(c => { glowDisc(c, 540, 1000, 420, '#c98a4a', 0.45); }, '#000', .3, { raw: true, noShadow: true });
  const cloak = Ly(c => { person(c, 540, 1300, 1.35, { cloak: true, arm2: false, arm: 'down' }); c.fillRect(528, 360, 24, 60); hole(c, c2 => { c2.fillRect(534, 372, 12, 30); }); }, '#3a2e44', .45);
  const hand = Ly(c => { poly(c, [[1080, 960], [920, 972], [840, 1006], [776, 1016], [760, 1040], [812, 1058], [890, 1040], [1080, 1072]]); for (let k = 0; k < 4; k++) limb(c, 780 - k * 6, 1004 + k * 14, 700 - k * 14, 1020 + k * 24, 9, 6); limb(c, 800, 1060, 730, 1100, 10, 7); }, '#2a2030', .9);
  const tab = Ly(c => { glowDisc(c, 540, 1440, 300, '#ffb060', .5); glowRectRaw(c, 470, 1420, 140, 92, '#ffc27a', .95); for (let k = 0; k < 5; k++) { c.fillStyle = rgba('#fff0c0', .9); c.beginPath(); c.arc(300 + k * 40, 1520 + (k % 2) * 14, 11, 0, TAU); c.fill(); } }, '#000', .05, { raw: true, noShadow: true });
  return { layers: [bg, moon, wall, back1, tab, cloak, hand], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.08, ss(seg(t, 0, 7))) }),
    over: (c, t) => strip(c, t, .4, 1.2, 'ROMAN BRITAIN · 2ND–4TH CENTURY', 540, 170, 40, { col: '#ffcf8a', t1: 6.9 }) };
});

// 2 · the ritual (7–15 s): the sacred spring at night; worshippers on the steps; tablets sink into the lit water
addScene(7, 15, () => {
  const bg = Ly(SK('#0f1a2e', '#050812'), '#000', 0, { raw: true, noShadow: true });
  const temple = Ly(c => { c.fillRect(250, 740, 580, 44); c.fillRect(230, 784, 620, 28); poly(c, [[230, 740], [540, 580], [850, 740]]); for (let i = 0; i < 6; i++) column(c, 300 + i * 96, 812, 440, 40); c.fillRect(210, 1252, 660, 24); c.fillRect(190, 1276, 700, 24);
    hole(c, c2 => { c2.beginPath(); c2.arc(540, 700, 28, 0, TAU); c2.fill(); }); }, '#15243a', .15);
  const steam = Ly(c => cloudBand(c, 1080, 11, 80), '#2a3f5c', .42, { noShadow: true }); steam.alpha = .55; steam.drift = 30;
  const crowd = Ly(c => { for (const [px, ps, pf] of [[130, .6, 1], [250, .66, 1], [880, .62, -1], [980, .58, -1]]) person(c, px, 1352, ps, { f: pf, hood: true, cloak: pf > 0, arm: 'hold' }); }, '#2c4260', .6);
  const water = Ly(c => { const g = c.createLinearGradient(0, 1380, 0, 1920); g.addColorStop(0, '#ffd590'); g.addColorStop(1, '#8a4a20'); c.fillStyle = g; c.fillRect(-100, 1380, W + 200, 600); c.fillStyle = '#4a2410'; for (let i = 0; i < 18; i++) c.fillRect(-100 + (i * 83) % (W + 200), 1420 + (i * 37) % 420, 90 + (i % 3) * 30, 4); }, '#000', .8, { raw: true, noShadow: true });
  const rim = Ly(c => { c.fillRect(-100, 1352, W + 200, 46); c.fillRect(-100, 1398, 120, 520); c.fillRect(W - 20, 1398, 140, 520); }, '#050404', .9);
  return { layers: [bg, temple, steam, crowd, water, rim], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 7, 15))) }),
    over: (c, t) => {
      strip(c, t, 7.3, 1.1, 'THE SACRED SPRING · AQUAE SULIS', 540, 300, 40, { col: '#ffcf8a', t1: 14.8 });
      torch(c, 190, 1180, t, 1); torch(c, 890, 1180, t, 1);
      for (let k = 0; k < 4; k++) { const t0 = 8.4 + k * 1.5, p = seg(t, t0, t0 + 1.3), y = lerp(520, 1400, ss(p)), x = 400 + k * 110;
        if (p > 0 && p < 1) glowRectRaw(c, x - 26, y - 18, 52, 36, '#ffd08a', .95);
        if (p >= 1 && t < t0 + 2.6) { const r = 20 + 60 * seg(t, t0 + 1.3, t0 + 2.6); c.save(); c.strokeStyle = rgba('#ffe2b0', .6 * (1 - seg(t, t0 + 1.3, t0 + 2.6))); c.lineWidth = 3; c.beginPath(); c.ellipse(x, 1400, r * 1.2, r * .35, 0, 0, TAU); c.stroke(); c.restore(); } }
    } };
});

// 3 · the victim (15–23 s): Docilianus shivers on a night path, his cloak gone; the empty peg on the hut wall; the thief slips away with it
addScene(15, 23, () => {
  const bg = Ly(SK('#18221f', '#060a08'), '#000', 0, { raw: true, noShadow: true });
  const trees = Ly(c => { treeSil(c, 120, 1480, 900, 31); treeSil(c, 980, 1480, 820, 37); treeSil(c, 760, 1480, 600, 41); }, '#0c140f', .25);
  const hut = Ly(c => { poly(c, [[560, 760], [1000, 760], [1080, 860], [540, 860]]); c.fillRect(580, 860, 440, 640); hole(c, c2 => { archPath(c2, 720, 1120, 130, 380); c2.fill(); c2.fillRect(900, 960, 70, 80); }); c.fillRect(780, 1000, 14, 90); c.fillRect(764, 996, 46, 12); }, '#0d1712', .45);   // a hut with a door, a window and the empty peg
  const thief = Ly(c => person(c, 330, 1480, .62, { cloak: true, f: -1, arm: 'out' }), '#33463a', .3);
  const path = Ly(c => ground(c, 1470, 6), '#0a100c', .5);
  const back3 = Ly(c => { glowDisc(c, 440, 1180, 440, '#d9a060', 0.42); }, '#000', .3, { raw: true, noShadow: true });
  const man1 = Ly(c => person(c, 440, 1500, 1.5, { beard: true, arm: 'hug' }), '#4a6656', .8);
  return { layers: [bg, trees, thief, hut, path, back3, man1], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.08, ss(seg(t, 15, 23))) }),
    over: (c, t) => {
      strip(c, t, 15.4, 1.1, 'DOCILIANUS', 540, 260, 46, { col: '#cfe8c8', t1: 22.8 });
      const lx = 440 + 170 * 1.5, ly = 1500 - 190 * 1.5;
      glowDisc(c, lx, ly, 140, '#ffcf8a', .42 + .05 * Math.sin(t * 9)); glowRectRaw(c, lx - 9, ly - 16, 18, 30, '#ffe6b8', .95);
    } };
});

// 4 · the curse (23–32 s): the goddess Sulis in lamplight, with a flame on her altar; Docilianus kneels and offers the tablet
addScene(23, 32, () => {
  const bg = Ly(SK('#1c1224', '#07050c'), '#000', 0, { raw: true, noShadow: true });
  const throne = Ly(c => sulis(c, 540, 760, 1.28, 'throne'), '#0a0710', .15, { glow: [{ x: 540, y: 760, r: 620, col: '#ffb060', a: .45 }] });
  const goddess = Ly(c => sulis(c, 540, 760, 1.28, 'body'), '#34283a', .3, { glow: [{ x: 540, y: 800, r: 420, col: '#ffcf8a', a: .35 }] });
  const altar = Ly(c => { c.fillRect(300, 1300, 480, 40); c.fillRect(330, 1340, 420, 150); c.fillRect(300, 1490, 480, 30); hole(c, c2 => { for (let k = 0; k < 5; k++) c2.fillRect(360 + k * 70, 1360, 8, 110); }); }, '#0d0a14', .55);
  const knee = Ly(c => person(c, 380, 1620, 1.45, { kneel: true, beard: true, arm: 'hold', f: 1 }), '#54405a', .85, { glow: [{ x: 540, y: 1300, r: 460, col: '#ffb060', a: .4 }] });
  return { layers: [bg, throne, goddess, altar, knee], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 23, 32))) }),
    over: (c, t) => {
      strip(c, t, 23.4, 1.1, 'THE GODDESS SULIS', 540, 260, 44, { col: '#ffcf8a', t1: 31.8 });
      torch(c, 540, 1290, t, 1.4);
      const tx = 590, ty = 1280, p = seg(t, 26, 30.5);
      glowRectRaw(c, tx - 40, ty - 24, 80, 56, '#ffd08a', .95 * (.4 + .6 * p));
      if (p > 0) { c.save(); c.strokeStyle = rgba('#ffd08a', .5 * p); c.lineWidth = 3; c.setLineDash([12, 14]); c.beginPath(); c.moveTo(tx, ty); c.lineTo(540, 640); c.stroke(); c.restore(); }
    } };
});

// 5 · the other tablets (32–41.5 s): many lead tablets, inscribed; one bears an eye, one a spiral of madness, one a drop of blood
addScene(32, 41.5, () => {
  const bg = Ly(SK('#0e1622', '#04060a'), '#000', 0, { raw: true, noShadow: true });
  const glow = Ly(c => { glowDisc(c, 540, 960, 640, '#ffb060', .28); }, '#000', .1, { raw: true, noShadow: true });
  const back = Ly(c => { tablet(c, 120, 1030, 210, 290, .12, 6, 61); tablet(c, 960, 1020, 210, 290, -.12, 6, 62); }, '#090812', .3);
  const row = Ly(c => { tablet(c, 220, 760, 260, 340, -.08, 7, 51); tablet(c, 520, 700, 260, 340, .04, 6, 52); tablet(c, 820, 770, 260, 340, .1, 8, 53); tablet(c, 360, 1180, 260, 340, .05, 5, 54); tablet(c, 720, 1210, 260, 340, -.06, 7, 55); }, '#0c0a10', .55);
  const eye = Ly(c => { c.beginPath(); c.ellipse(540, 960, 120, 60, 0, 0, TAU); c.fill(); }, '#0c0a10', .85);
  return { layers: [bg, glow, back, row, eye], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 32, 41.5))) }),
    over: (c, t) => {
      strip(c, t, 32.4, 1.1, 'OTHER TABLETS · OTHER REQUESTS', 540, 260, 40, { col: '#cfe4ee', t1: 41.2 });
      const k = seg(t, 33.5, 36.5);
      c.save(); c.globalAlpha = k * .9; c.strokeStyle = rgba('#ffd08a', .9); c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(540, 960, 52 + i * 14, 24 + i * 8, 0, 0, TAU); c.stroke(); } c.restore();
      if (t > 35.6) { const q = ss(seg(t, 35.6, 38)); c.save(); c.globalAlpha = .9 * q; c.strokeStyle = rgba('#ffd08a', .9); c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 18 * q; a += .2) { const r = 6 + a * 5; const px = 220 + Math.cos(a) * r, py = 1140 + Math.sin(a) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); }
      if (t > 37.5) { const q = ss(seg(t, 37.5, 39.5)); c.save(); c.globalAlpha = .9 * q; c.fillStyle = '#c0392b'; c.beginPath(); c.arc(920, 1110, 26 * q, 0, TAU); c.fill(); poly(c, [[920 - 18 * q, 1104], [920 + 18 * q, 1104], [920, 1070 - 20 * q]]); c.restore(); }
    } };
});

// 6 · the evidence (41.5–50.5 s): archaeologists in a trench beneath the Roman baths; one brushes the earth; a lantern lights the recovered tablets
addScene(41.5, 50.5, () => {
  const bg = Ly(SK('#1a140e', '#070504'), '#000', 0, { raw: true, noShadow: true });
  const arches = Ly(c => { for (let i = 0; i < 5; i++) { const x = 120 + i * 200; archPath(c, x, 620, 160, 620); c.fill(); } c.fillRect(-100, 1180, W + 200, 60); hole(c, c2 => { for (let r = 0; r < 6; r++) for (let k = 0; k < 12; k++) c2.fillRect(k * 100 + (r % 2) * 50, 700 + r * 90, 94, 3); }); }, '#110c08', .2);
  const trench = Ly(c => { c.fillRect(-100, 1300, W + 200, 620); hole(c, c2 => { for (let r = 0; r < 6; r++) c2.fillRect(-100, 1360 + r * 80, W + 200, 3); }); c.fillRect(920, 1160, 12, 140); for (let k = 0; k < 5; k++) c.fillRect(920, 1170 + k * 28, 12, 10); }, '#080605', .55);
  const back6 = Ly(c => { glowDisc(c, 500, 1280, 480, '#d9a060', 0.4); }, '#000', .3, { raw: true, noShadow: true });
  const diggers = Ly(c => { person(c, 330, 1500, 1.5, { hat: true, arm: 'hold' }); person(c, 640, 1560, 1.35, { kneel: true, hat: true, arm: 'out', f: 1 }); c.beginPath(); c.ellipse(830, 1530, 52, 18, 0, 0, TAU); c.fill(); c.fillRect(780, 1440, 100, 90); }, '#3a2c20', .8);
  const tray = Ly(c => { c.fillRect(0, 0, 0, 0); }, '#000', .9, { raw: true, noShadow: true });
  return { layers: [bg, arches, trench, back6, diggers, tray], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.07, ss(seg(t, 41.5, 50.5))) }),
    over: (c, t) => {
      strip(c, t, 41.9, 1.1, 'BENEATH THE ROMAN BATHS · EXCAVATED', 540, 260, 40, { col: '#ffcf8a', t1: 50.2 });
      const k = ss(seg(t, 43, 45.5));
      glowDisc(c, 450, 1330, 300, '#ffd08a', .38 * k); glowRectRaw(c, 430, 1318, 20, 34, '#ffe6b8', .95 * k);
      for (let i = 0; i < 4; i++) { const x = 650 + i * 100, a = ss(seg(t, 44 + i * .4, 45.2 + i * .4)); glowRectRaw(c, x - 36, 1400, 72, 46, '#ffd9a0', .95 * a); }
    } };
});

// 7 · the ending (50.5–60.4 s): the spring at night; a hooded figure fades into the mist; one tablet still glows
addScene(50.5, 60.4, () => {
  const bg = Ly(SK('#0a1424', '#03050a'), '#000', 0, { raw: true, noShadow: true });
  const temple = Ly(c => { c.fillRect(300, 880, 480, 30); for (let i = 0; i < 5; i++) column(c, 340 + i * 100, 910, 300, 30); poly(c, [[280, 880], [540, 790], [800, 880]]); }, '#0f1a2c', .15);
  const mist = Ly(c => cloudBand(c, 1200, 17, 110), '#3a4c66', .6, { noShadow: true }); mist.alpha = .42; mist.drift = 46;
  const back7 = Ly(c => { glowDisc(c, 540, 1000, 380, '#8fb0d8', 0.35); }, '#000', .3, { raw: true, noShadow: true });
  const figure = Ly(c => person(c, 540, 1250, 1.2, { cloak: true, f: -1, arm: 'down' }), '#34486a', .35); figure.alpha = .95;
  const rim = Ly(c => { c.fillRect(-100, 1400, W + 200, 40); c.fillRect(-100, 1440, W + 200, 500); }, '#040609', .9);
  const tab = Ly(c => { glowDisc(c, 540, 1440, 240, '#ffb060', .4); }, '#000', .1, { raw: true, noShadow: true });
  return { layers: [bg, temple, back7, figure, mist, tab, rim], cam: t => ({ x: 0, y: 0, z: lerp(1, 1.06, ss(seg(t, 50.5, 60.4))) }),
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
