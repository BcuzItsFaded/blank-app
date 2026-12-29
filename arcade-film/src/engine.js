// Software pixel renderer. Everything draws into Surf objects (ABGR Uint32 pixels);
// alpha 0 means empty. No DOM, so the same code runs in Node and the browser.
export const W = 384, H = 216, TAU = Math.PI * 2;
export const C = h => (255 << 24 | (h & 255) << 16 | (h >> 8 & 255) << 8 | h >> 16) >>> 0;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const outC = t => 1 - (1 - clamp(t)) ** 3;
export const inC = t => clamp(t) ** 3;
export const outB = t => { t = clamp(t) - 1; return 1 + 2.7 * t ** 3 + 1.7 * t * t; };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const mix = (a, b, t) => {
  const f = s => Math.round(lerp(a >> s & 255, b >> s & 255, t));
  return f(16) << 16 | f(8) << 8 | f(0);
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export class Surf {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint32Array(w * h); this.b = new Uint8ClampedArray(this.px.buffer); }
  clear(h) { this.px.fill(h === undefined ? 0 : C(h)); return this; }
}

export function dot(g, x, y, h) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.px[y * g.w + x] = C(h); }
export function mixAt(g, i, h, a) {
  const b = g.b, j = i * 4;
  b[j] += ((h >> 16 & 255) - b[j]) * a; b[j + 1] += ((h >> 8 & 255) - b[j + 1]) * a; b[j + 2] += ((h & 255) - b[j + 2]) * a; b[j + 3] = 255;
}
export function addAt(g, i, h, a) { const b = g.b, j = i * 4; b[j] += (h >> 16 & 255) * a; b[j + 1] += (h >> 8 & 255) * a; b[j + 2] += (h & 255) * a; b[j + 3] = 255; }
export function rect(g, x, y, w, h, c, a = 1) {
  x = Math.round(x); y = Math.round(y); const x1 = Math.min(g.w, x + Math.round(w)), y1 = Math.min(g.h, y + Math.round(h)), v = C(c);
  for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) a >= 1 ? g.px[j * g.w + i] = v : mixAt(g, j * g.w + i, c, a);
}
export function line(g, x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (w - 1) / 2;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n) - o, y = lerp(y0, y1, i / n) - o; w === 1 ? dot(g, Math.round(x), Math.round(y), c) : rect(g, x, y, w, w, c); }
}
export function disc(g, cx, cy, r, c, a = 1, ry = r) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(g.h - 1, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(g.w - 1, cx + r); x++)
    if (((x - cx) / r) ** 2 + ((y - cy) / ry) ** 2 <= 1) { const i = y * g.w + x; a >= 1 ? g.px[i] = C(c) : mixAt(g, i, c, a); }
}
export function ring(g, cx, cy, r, w, c, a = 1, sq = 1) {
  for (let y = Math.max(0, Math.floor(cy - r * sq)); y <= Math.min(g.h - 1, cy + r * sq); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(g.w - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) / sq); if (d <= r && d >= r - w) { const i = y * g.w + x; a >= 1 ? g.px[i] = C(c) : mixAt(g, i, c, a); }
  }
}
// Stepped, dithered light pool: reads as pixel-art glow instead of a smooth gradient.
export function glow(g, cx, cy, r, c, a = .5, sq = 1) {
  for (let y = Math.max(0, Math.floor(cy - r * sq)); y < Math.min(g.h, cy + r * sq); y++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(g.w, cx + r); x++) {
    const u = x - cx, v = (y - cy) / sq, q = u * u + v * v; if (q < r * r) { const d = 1 - Math.sqrt(q) / r; const l = Math.floor(d * 5 + bayer(x, y)) / 5; if (l > 0) addAt(g, y * g.w + x, c, l * a); }
  }
}
export function poly(g, p, c, a = 1) {
  let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(g.h - 1, y1); y++) {
    const xs = [], Y = y + .5;
    for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length]; if ((A[1] <= Y) !== (B[1] <= Y)) xs.push(A[0] + (Y - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(g.w, Math.round(xs[k + 1])); x++) a >= 1 ? g.px[y * g.w + x] = C(c) : mixAt(g, y * g.w + x, c, a);
  }
}
export function sky(g, stops, y0 = 0, y1 = g.h) {
  const n = stops.length - 1;
  for (let y = y0; y < y1; y++) { const v = (y - y0) / (y1 - y0) * n; for (let x = 0; x < g.w; x++) g.px[y * g.w + x] = C(stops[Math.min(n, Math.floor(v + bayer(x, y)))]); }
}
// o: flip, sx, sy, ox, oy (anchor), a (alpha), flash (hex), fa, tint, ta, glitch (seed), dis (0..1 dissolve)
export function blit(g, s, x, y, o = {}) {
  const sx = o.sx || 1, sy = o.sy || 1, ox = o.ox || 0, oy = o.oy || 0, a = o.a ?? 1, f = o.flash, fa = o.fa ?? 1, L = f === undefined ? 0 : C(f);
  const X0 = Math.round(x - (o.flip ? s.w - ox : ox) * sx), Y0 = Math.round(y - oy * sy), w = Math.round(s.w * sx), h = Math.round(s.h * sy);
  for (let j = Math.max(0, -Y0); j < h && Y0 + j < g.h; j++) {
    const v = Math.floor(j / sy); if (v >= s.h) break;
    let sh = 0; if (o.glitch) { const r = hash(v >> 2, o.glitch); if (r > .72) sh = Math.round((hash(v >> 2, o.glitch + 9) - .5) * (o.gl || 14)); }
    for (let i = 0; i < w; i++) {
      const X = X0 + i + sh; if (X < 0 || X >= g.w) continue;
      let u = Math.floor(i / sx); if (u >= s.w) break; if (o.flip) u = s.w - 1 - u;
      const p = s.px[v * s.w + u]; if (!p) continue;
      if (o.dis && hash(u >> 1, v >> 1) < o.dis) continue;
      const k = (Y0 + j) * g.w + X;
      if (f !== undefined && fa >= 1 && a >= 1) g.px[k] = L;
      else if (a >= 1) { g.px[k] = p; if (f !== undefined) mixAt(g, k, f, fa); if (o.tint !== undefined) mixAt(g, k, o.tint, o.ta); }
      else mixAt(g, k, f !== undefined ? f : (p & 255) << 16 | p & 0xff00 | p >> 16 & 255, a);
    }
  }
}
export function wrap(g, s, off, y = 0) {
  off = Math.floor(((off % s.w) + s.w) % s.w); y = Math.round(y);
  for (let j = Math.max(0, -y); j < s.h && y + j < g.h; j++) for (let i = 0, u = off, r = j * s.w, k = (y + j) * g.w; i < g.w; i++) { const p = s.px[r + u]; if (p) g.px[k + i] = p; if (++u === s.w) u = 0; }
}

/* ---------- full-frame effects ---------- */
const tmp = new Surf(W, H);
export function zoom(g, cx, cy, z, sx = 0, sy = 0) {
  if (z === 1 && !sx && !sy) return; tmp.px.set(g.px); if (z > 1) { cx = clamp(cx, W / 2 / z, W - W / 2 / z); cy = clamp(cy, H / 2 / z, H - H / 2 / z); }
  for (let y = 0; y < H; y++) { const v = clamp(Math.floor((y - H / 2) / z + cy + sy), 0, H - 1) * W; for (let x = 0; x < W; x++) g.px[y * W + x] = tmp.px[v + clamp(Math.floor((x - W / 2) / z + cx + sx), 0, W - 1)]; }
}
export const shake = (g, t, amp) => { if (amp > .3) zoom(g, W / 2, H / 2, 1, Math.round((hash(Math.floor(t * 30)) - .5) * 2 * amp), Math.round((hash(Math.floor(t * 30), 5) - .5) * 2 * amp)); };
export function fade(g, c, a) { if (a <= 0) return; for (let i = 0; i < g.px.length; i++) mixAt(g, i, c, Math.min(1, a)); }
export function grey(g, amt, test) {
  const b = g.b; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const a = test ? amt * test(x, y) : amt; if (a <= 0) continue; const j = i * 4, l = (b[j] * .3 + b[j + 1] * .55 + b[j + 2] * .15) * .8;
    b[j] += (l - b[j]) * a; b[j + 1] += (l - b[j + 1]) * a; b[j + 2] += (l * 1.12 - b[j + 2]) * a;
  }
}
export function impact(g, dark, light, th = 105) { const b = g.b, d = C(dark), l = C(light); for (let i = 0; i < g.px.length; i++) { const j = i * 4; g.px[i] = b[j] * .35 + b[j + 1] * .5 + b[j + 2] * .15 > th ? l : d; } }
export function mosaic(g, n) { n |= 0; if (n < 2) return; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.px[y * W + x] = g.px[(y - y % n) * W + x - x % n]; }
export function iris(g, cx, cy, r, c = 0x05030f) { const v = C(c); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.abs(x - cx) + Math.abs(y - cy) > r) g.px[y * W + x] = v; }
export function bars(g, a) { const h = Math.round(18 * a); rect(g, 0, 0, W, h, 0x05030f); rect(g, 0, H - h, W, h, 0x05030f); }

/* ---------- 5x7 font ---------- */
const F = {}; `! 00005F0000|" 0007000700|' 0005030000|( 001C224100|) 0041221C00|+ 08083E0808|, 0050300000|- 0808080808|. 0060600000|/ 2010080402|0 3E5149453E|1 00427F4000|2 4261514946|3 2141454B31|4 1814127F10|5 2745454539|6 3C4A494930|7 0171090503|8 3649494936|9 064949291E|: 0036360000|= 1414141414|? 0201510906|A 7E1111117E|B 7F49494936|C 3E41414122|D 7F4141221C|E 7F49494941|F 7F09090901|G 3E4149497A|H 7F0808087F|I 00417F4100|J 2040413F01|K 7F08142241|L 7F40404040|M 7F020C027F|N 7F0408107F|O 3E4141413E|P 7F09090906|Q 3E4151215E|R 7F09192946|S 4649494931|T 01017F0101|U 3F4040403F|V 1F2040201F|W 3F4038403F|X 6314081463|Y 0708700807|Z 6151494543|> 0041221408|* 0E1F3E1F0E|% 2313086462`.split('|').forEach(e => { F[e[0]] = e.slice(2).match(/../g).map(v => parseInt(v, 16)); });
export const tw = (s, z = 1, adv = 7) => s.length * adv * z - z;
// o: z (scale), c (hex or [top..bottom] ramp), out (outline hex), sh (shadow hex), mid, right, wave, a
export function text(g, s, x, y, o = {}) {
  const z = o.z || 1, adv = o.adv || 7, col = o.c ?? 0xffffff, arr = Array.isArray(col); s = String(s);
  if (o.mid) x -= tw(s, z, adv) / 2; if (o.right) x -= tw(s, z, adv);
  x = Math.round(x); y = Math.round(y);
  const pass = (dx, dy, c) => {
    for (let k = 0; k < s.length; k++) {
      const G = F[s[k]]; if (!G) continue; const wy = o.wave ? Math.round(o.wave(k)) : 0;
      for (let u = 0; u < 6; u++) for (let v = 0; v < 7; v++) if ((G[u] >> v | G[u - 1] >> v) & 1)
        rect(g, x + (k * adv + u) * z + dx, y + v * z + dy + wy, z, z, c ?? (arr ? col[Math.floor(v / 7 * col.length)] : col), o.a ?? 1);
    }
  };
  if (o.out !== undefined) for (let r = 1; r <= (o.ow || 1); r++) for (const [i, j] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -r], [r, r], [-r, r], [r, -r]]) pass(i, j, o.out);
  if (o.sh !== undefined) for (let d = 1; d <= (o.sd || z); d++) pass(d, d, o.sh);
  pass(0, 0, null);
}

/* ---------- shaded sprite rig ----------
   Parts are capsules, ellipses and polygons lit from the upper left and snapped to a
   5-tone ramp [line, shadow, base, light, highlight], with ink lines where parts overlap. */
const LX = -.46, LY = -.68, LZ = .57;
const tone = (l, r) => l < .08 ? 1 : l < .66 ? 2 : l < .93 || r < 3 ? 3 : 4;
export class Rig {
  constructor(w, h, ox, oy) { this.s = new Surf(w, h); this.ox = ox; this.oy = oy; this.set(); }
  set(S = 1, rot = 0, sx = 1, sy = 1, px = 0, py = 0) { this.S = S; this.c = Math.cos(rot); this.n = Math.sin(rot); this.sx = sx; this.sy = sy; this.px = px; this.py = py; this.rot = rot; return this; }
  clear() { this.s.px.fill(0); return this; }
  T(x, y) { x -= this.px; y -= this.py; return [this.ox + ((x * this.c - y * this.n) + this.px) * this.S * this.sx, this.oy + ((x * this.n + y * this.c) + this.py) * this.S * this.sy]; }
  cap(x0, y0, r0, x1, y1, r1, R, o = {}) {
    const [ax, ay] = this.T(x0, y0), [bx, by] = this.T(x1, y1), S = this.S, s = this.s; r0 *= S; r1 *= S; const m = Math.max(r0, r1) + 1.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-6;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - m)); y <= Math.min(s.h - 1, Math.max(ay, by) + m); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - m)); x <= Math.min(s.w - 1, Math.max(ax, bx) + m); x++) {
      const px = x + .5, py = y + .5, t = clamp(((px - ax) * dx + (py - ay) * dy) / L), r = lerp(r0, r1, t), ex = px - ax - dx * t, ey = py - ay - dy * t, d = Math.hypot(ex, ey), i = y * s.w + x;
      if (d <= r) { const u = d / r; s.px[i] = C(R[o.flat ?? tone((ex * LX + ey * LY) / r + Math.sqrt(1 - u * u) * LZ, r)]); }
      else if (!o.nl && d <= r + 1 && s.px[i]) s.px[i] = C(R[0]);
    }
  }
  ell(cx, cy, rx, ry, R, o = {}) {
    const [X, Y] = this.T(cx, cy), S = this.S, s = this.s, a = this.rot + (o.rot || 0), c = Math.cos(a), n = Math.sin(a); rx *= S * this.sx; ry *= S * this.sy; const m = Math.max(rx, ry) + 1.5;
    for (let y = Math.max(0, Math.floor(Y - m)); y <= Math.min(s.h - 1, Y + m); y++) for (let x = Math.max(0, Math.floor(X - m)); x <= Math.min(s.w - 1, X + m); x++) {
      const px = x + .5 - X, py = y + .5 - Y, u = (px * c + py * n) / rx, v = (-px * n + py * c) / ry, d = Math.hypot(u, v), i = y * s.w + x;
      if (o.clip && !o.clip(u, v)) continue;
      if (d <= 1) { const nx = u * c - v * n, ny = u * n + v * c; s.px[i] = C(R[o.flat ?? tone(nx * LX + ny * LY + Math.sqrt(1 - d * d) * LZ, Math.min(rx, ry))]); }
      else if (!o.nl && d <= 1 + 1 / Math.min(rx, ry) && s.px[i]) s.px[i] = C(R[0]);
    }
  }
  poly(P, R, o = {}) {
    const p = P.map(q => this.T(q[0], q[1])), s = this.s, n = p.length; let A = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    p.forEach((q, i) => { const r = p[(i + 1) % n]; A += q[0] * r[1] - r[0] * q[1]; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    const sg = A > 0 ? 1 : -1, b = (o.bev || 1.4) * Math.max(1, this.S * .8), E = [];
    for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = p[j], [bx, by] = p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-6; E.push(ax, ay, by, dx, dy, L, sg * (dy * LX - dx * LY) / Math.sqrt(L)); }
    for (let y = Math.max(0, Math.floor(y0 - 1)); y <= Math.min(s.h - 1, y1 + 1); y++) for (let x = Math.max(0, Math.floor(x0 - 1)); x <= Math.min(s.w - 1, x1 + 1); x++) {
      const X = x + .5, Y = y + .5, i = y * s.w + x; let ins = false, best = 1e9, nl = 0;
      for (let e = 0; e < E.length; e += 7) if ((E[e + 1] > Y) !== (E[e + 2] > Y) && X < E[e + 3] * (Y - E[e + 1]) / E[e + 4] + E[e]) ins = !ins;
      if (ins ? o.flat !== undefined : o.nl || !s.px[i]) { if (ins) s.px[i] = C(R[o.flat]); continue; }
      for (let e = 0; e < E.length; e += 7) { const u = X - E[e], v = Y - E[e + 1], t = clamp((u * E[e + 3] + v * E[e + 4]) / E[e + 5]), q = u - E[e + 3] * t, w = v - E[e + 4] * t, d = q * q + w * w; if (d < best) { best = d; nl = E[e + 6]; } }
      best = Math.sqrt(best);
      if (ins) s.px[i] = C(R[best < b && nl > .3 ? 3 : best < b * 1.6 && nl < -.2 ? 1 : 2]);
      else if (best <= 1) s.px[i] = C(R[0]);
    }
  }
  fill(P, h) { this.poly(P, [h, h, h, h, h], { nl: 1, flat: 2 }); }
  spot(x, y, rx, ry, h, rot = 0) { this.ell(x, y, rx, ry, [h, h, h, h, h], { nl: 1, flat: 2, rot }); }
  stroke(P, w, h) { for (let i = 0; i + 1 < P.length; i++) this.cap(P[i][0], P[i][1], w, P[i + 1][0], P[i + 1][1], w, [h, h, h, h, h], { nl: 1, flat: 2 }); }
  // Outer ink line, plus an optional rim light on edges facing (dx).
  done(ink = 0x150c26, rim, rdx = 1, ra = .75) {
    const s = this.s, w = s.w, K = C(ink), src = s.px.slice();
    for (let y = 0; y < s.h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!src[i]) { if ((x && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y && src[i - w]) || (y < s.h - 1 && src[i + w])) s.px[i] = K; }
      else if (rim !== undefined && x + rdx >= 0 && x + rdx < w && (!src[i + rdx] || (y && !src[i - w] && hash(x, 1) < .6))) mixAt(s, i, rim, ra);
    }
    return s;
  }
}
