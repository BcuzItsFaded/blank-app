import {clamp, hash, lerp, noise, rgb, smooth} from './math';

export type Ctx = CanvasRenderingContext2D;
export type Cam = {x: number; y: number; z: number; r?: number};
export type G = {ctx: Ctx; W: number; H: number; f: number; t: number; vert: boolean};
export const V = <T,>(g: G, h: T, v: T) => (g.vert ? v : h);

export const makeCanvas = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
  return [c, c.getContext('2d') as Ctx];
};

/** handheld drift + purposeful impact shake */
export const shake = (c: Cam, t: number, drift = 3, hit = 0): Cam => ({
  x: c.x + noise(t * 0.7, 1) * drift + noise(t * 14, 2) * hit,
  y: c.y + noise(t * 0.6, 3) * drift + noise(t * 15, 4) * hit,
  z: c.z, r: (c.r ?? 0) + noise(t * 0.5, 5) * 0.0012 * drift + noise(t * 13, 6) * hit * 0.0009,
});

/** p = parallax: 1 is the acting plane, <1 is behind, >1 is in front */
export const withCam = (g: G, cam: Cam, p: number, fn: (c: Ctx) => void, ctx = g.ctx, k = 1) => {
  ctx.save();
  ctx.scale(k, k);
  ctx.translate(g.W / 2, g.H / 2); ctx.rotate(cam.r ?? 0);
  const z = cam.z * (p === 1 ? 1 : lerp(1, cam.z, p - 1 > 0 ? 0.2 : 0) / 1);
  ctx.scale(z, z); ctx.translate(-cam.x * p, -cam.y);
  fn(ctx); ctx.restore();
};
export const toScreen = (g: G, cam: Cam, x: number, y: number) => {
  const r = cam.r ?? 0, dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z;
  return {x: g.W / 2 + dx * Math.cos(r) - dy * Math.sin(r), y: g.H / 2 + dx * Math.sin(r) + dy * Math.cos(r)};
};

// ---------- painted, cached set pieces ----------
export type Layer = {c: HTMLCanvasElement; x: number; y: number; w: number; h: number; data?: any};
const cache = new Map<string, any>();
export const once = <T,>(key: string, make: () => T): T => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const layer = (key: string, x: number, y: number, w: number, h: number, res: number, paint: (c: Ctx) => any, blur = 0): Layer =>
  once(key, () => {
    const [c, k] = makeCanvas(w * res, h * res);
    k.scale(res, res); k.translate(-x, -y); k.lineCap = 'round'; k.lineJoin = 'round';
    const data = paint(k);
    if (!blur) return {c, x, y, w, h, data};
    const [b, bk] = makeCanvas(w * res, h * res); bk.filter = `blur(${blur}px)`; bk.drawImage(c, 0, 0);
    return {c: b, x, y, w, h, data};
  });
export const put = (ctx: Ctx, l: Layer) => ctx.drawImage(l.c, l.x, l.y, l.w, l.h);

// ---------- noise textures ----------
const tile = (n: number, seed: number, oct: number, base: number, fn: (v: number) => [number, number, number, number]) => {
  const [c, k] = makeCanvas(n, n); const im = k.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0, a = 0.5, fr = base, tot = 0;
    for (let o = 0; o < oct; o++) {
      const fx = (x / n) * fr, fy = (y / n) * fr, ix = Math.floor(fx), iy = Math.floor(fy), ux = smooth(fx - ix), uy = smooth(fy - iy);
      const q = (i: number, j: number) => hash((i % fr) + (j % fr) * 4099, seed + o * 31);
      v += a * lerp(lerp(q(ix, iy), q(ix + 1, iy), ux), lerp(q(ix, iy + 1), q(ix + 1, iy + 1), ux), uy); tot += a; a *= 0.55; fr *= 2;
    }
    const p = fn(v / tot), i = (y * n + x) * 4; im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = p[3];
  }
  k.putImageData(im, 0, 0); return c;
};
export const grimeTex = (seed: number) => once('grime' + seed, () => tile(512, seed, 6, 4, (v) => [8, 9, 14, clamp((v - 0.4) * 1.9) * 235]));
const fogTex = (seed: number) => once('fog' + seed, () => {
  const src = tile(512, seed, 5, 3, (v) => [176, 190, 205, clamp((v - 0.36) * 2.3) * 255]);
  const [c, k] = makeCanvas(512, 512); k.drawImage(src, 0, 0);
  k.globalCompositeOperation = 'destination-in'; const g = k.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 512, 512); return c;
});
/** drifting fog bank in screen space; follows the camera at parallax p */
export const fog = (g: G, cam: Cam, yWorld: number, hWorld: number, p: number, alpha: number, speed: number, seed = 1) => {
  const {ctx} = g, tex = fogTex(1 + (seed % 3)), h = hWorld * cam.z, w = Math.max(h * 2.2, 1100 * cam.z);
  const y = g.H / 2 + (yWorld - cam.y) * cam.z - h / 2;
  let x = (-cam.x * p * cam.z + g.t * speed * cam.z + seed * 377) % w; if (x > 0) x -= w;
  ctx.save(); ctx.globalAlpha = alpha;
  for (; x < g.W; x += w) ctx.drawImage(tex, x, y, w + 1, h);
  ctx.restore();
};

// ---------- dynamic lighting: low-res light map (multiply) + glow map (add) ----------
const Q = 5;
export class Lights {
  l: Ctx; b: Ctx;
  constructor(private g: G, private cam: Cam, amb: number[]) {
    const mk = (n: string) => once(`${n}${g.W}x${g.H}`, () => makeCanvas(g.W / Q, g.H / Q)[1]) as Ctx;
    this.l = mk('light'); this.b = mk('glow');
    for (const c of [this.l, this.b]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none'; }
    this.l.fillStyle = rgb(amb.map((v) => v * 1.55)); this.l.fillRect(0, 0, 9999, 9999);
    this.b.fillStyle = '#000'; this.b.fillRect(0, 0, 9999, 9999);
    this.l.globalCompositeOperation = this.b.globalCompositeOperation = 'lighter';
  }
  private radial(c: Ctx, x: number, y: number, r: number, col: number[], i: number, sy = 1) {
    if (i <= 0.002) return; const s = toScreen(this.g, this.cam, x, y), R = (r * this.cam.z) / Q;
    c.save(); c.translate(s.x / Q, s.y / Q); c.scale(1, sy);
    const gr = c.createRadialGradient(0, 0, 0, 0, 0, R);
    for (let k = 0; k <= 8; k++) { const q = k / 8; gr.addColorStop(q, rgb(col.map((v) => v * i * Math.pow(1 - q, 2) * (1 + q)))); }
    c.fillStyle = gr; c.fillRect(-R, -R, R * 2, R * 2); c.restore();
  }
  point(x: number, y: number, r: number, col: number[], i = 1, sy = 1) { this.radial(this.l, x, y, r, col, i, sy); return this; }
  halo(x: number, y: number, r: number, col: number[], i = 1, sy = 1) { this.radial(this.b, x, y, r, col, i, sy); return this; }
  /** soft polygon beam from the first edge to the far edge */
  beam(pts: number[][], col: number[], i: number, target: 'light' | 'glow' | 'both' = 'both', blur = 5) {
    if (i <= 0.002) return this;
    const s = pts.map((p) => toScreen(this.g, this.cam, p[0], p[1])).map((p) => ({x: p.x / Q, y: p.y / Q}));
    const a = {x: (s[0].x + s[1].x) / 2, y: (s[0].y + s[1].y) / 2}, b = {x: (s[2].x + s[3].x) / 2, y: (s[2].y + s[3].y) / 2};
    for (const [c, k] of [[this.l, target === 'glow' ? 0 : 1], [this.b, target === 'light' ? 0 : target === 'glow' ? 1 : 0.3]] as [Ctx, number][]) {
      if (!k) continue; const gr = c.createLinearGradient(a.x, a.y, b.x, b.y);
      gr.addColorStop(0, rgb(col.map((v) => v * i * k))); gr.addColorStop(0.6, rgb(col.map((v) => v * i * k * 0.5))); gr.addColorStop(1, 'rgba(0,0,0,1)');
      c.save(); c.filter = `blur(${blur}px)`; c.fillStyle = gr; c.beginPath(); s.forEach((p, j) => (j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.fill(); c.restore();
    }
    return this;
  }
  /** paint into the light map: shadows that fall inside a beam */
  mask(fn: (c: Ctx) => void) { const c = this.l; c.save(); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round'; c.filter = 'blur(1.4px)'; withCam(this.g, this.cam, 1, fn, c, 1 / Q); c.restore(); return this; }
  multiply() { const c = this.g.ctx; c.save(); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'multiply'; c.drawImage(this.l.canvas, 0, 0, this.g.W, this.g.H); c.restore(); return this; }
  add() { const c = this.g.ctx; c.save(); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'lighter'; c.drawImage(this.b.canvas, 0, 0, this.g.W, this.g.H); c.restore(); return this; }
}

/** draw into a low-res buffer, then composite: gives soft-edged shadows cheaply */
export const soft = (g: G, alpha: number, q: number, fn: (c: Ctx) => void, op: GlobalCompositeOperation = 'source-over') => {
  const c = once(`soft${g.W}x${g.H}q${q}`, () => makeCanvas(g.W / q, g.H / q)[1]) as Ctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 9999, 9999); c.save(); c.scale(1 / q, 1 / q); fn(c); c.restore();
  g.ctx.save(); g.ctx.globalAlpha = alpha; g.ctx.globalCompositeOperation = op; g.ctx.drawImage(c.canvas, 0, 0, g.W, g.H); g.ctx.restore();
};

/** floating dust / ash, lit by where it is */
export const motes = (g: G, cam: Cam, n: number, alpha: number, col = [200, 208, 215], seed = 3) => {
  const {ctx} = g; ctx.save(); ctx.fillStyle = rgb(col);
  for (let i = 0; i < n; i++) {
    const d = 0.6 + hash(i, seed) * 1.6, mod = (v: number, m: number) => ((v % m) + m) % m;
    const x = mod(hash(i, seed + 1) * g.W + g.t * (12 + 20 * hash(i, seed + 2)) * d - cam.x * d * cam.z + noise(g.t * 0.6 + i, seed) * 26, g.W);
    const y = mod(hash(i, seed + 3) * g.H + g.t * (6 + 14 * hash(i, seed + 4)) + noise(g.t * 0.5 + i, seed + 9) * 20, g.H);
    ctx.globalAlpha = alpha * (0.3 + 0.7 * hash(i, seed + 5)) * (0.6 + 0.4 * noise(g.t + i, seed)); ctx.beginPath(); ctx.arc(x, y, d * 1.25, 0, 7); ctx.fill();
  }
  ctx.restore();
};
export const black = (g: G, a: number) => { if (a <= 0) return; g.ctx.save(); g.ctx.fillStyle = `rgba(2,2,4,${clamp(a)})`; g.ctx.fillRect(0, 0, g.W, g.H); g.ctx.restore(); };
