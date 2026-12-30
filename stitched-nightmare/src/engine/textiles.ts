import * as THREE from 'three';
import { clamp, fbm, h1, lerp, rng, vnoise } from './noise';

/** Procedural cloth. Every textile is computed as (height, albedo) and turned into colour + normal maps. */
type Tex = { map: THREE.CanvasTexture; normal: THREE.CanvasTexture; canvas: HTMLCanvasElement };
const cache = new Map<string, any>();
export const memo = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

const weave = (x: number, y: number, n: number, seed: number, loose: number) => {
  const u = (x + (vnoise(x, y, 8, seed) - 0.5) * 0.02 * loose) * n, v = (y + (vnoise(y, x, 8, seed + 5) - 0.5) * 0.02 * loose) * n;
  const iu = Math.floor(u), iv = Math.floor(v), fu = u - iu - 0.5, fv = v - iv - 0.5, N = (k: number) => ((k % n) + n) % n;
  const over = ((iu + iv) & 1) === 0 ? 1 : -1;
  const wu = 0.82 + (h1(N(iu), seed) - 0.5) * 0.36 * loose, wv = 0.82 + (h1(N(iv), seed + 3) - 0.5) * 0.36 * loose;
  const a = Math.sqrt(Math.max(0, 1 - (2 * fu / wu) ** 2)), b = Math.sqrt(Math.max(0, 1 - (2 * fv / wv) ** 2));
  const ha = a ? a * (0.62 + 0.38 * over * Math.cos(Math.PI * fv)) : 0, hb = b ? b * (0.62 - 0.38 * over * Math.cos(Math.PI * fu)) : 0;
  const top = ha > hb; const id = top ? h1(N(iu), seed + 9) : h1(N(iv), seed + 11);
  const ply = 0.5 + 0.5 * Math.sin((top ? fv * 9 + fu * 7 : fu * 9 + fv * 7) * 2);
  const h = Math.max(ha, hb);
  return [h * 0.9 + ply * 0.1 * h, (0.28 + 0.72 * h) * (0.82 + 0.3 * id) * (0.92 + 0.14 * ply)];
};

const finish = (S: number, H: Float32Array, A: Float32Array, strength: number): Tex => {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const c1 = mk(), c2 = mk(), g1 = c1.getContext('2d')!, g2 = c2.getContext('2d')!, d1 = g1.createImageData(S, S), d2 = g2.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, k = i * 4;
    const dx = H[y * S + ((x + 1) % S)] - H[y * S + ((x + S - 1) % S)], dy = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x];
    let nx = -dx * strength, ny = dy * strength; const l = 1 / Math.hypot(nx, ny, 1);
    d2.data[k] = (nx * l * 0.5 + 0.5) * 255; d2.data[k + 1] = (ny * l * 0.5 + 0.5) * 255; d2.data[k + 2] = (l * 0.5 + 0.5) * 255; d2.data[k + 3] = 255;
    for (let c = 0; c < 3; c++) d1.data[k + c] = clamp(A[i * 3 + c]) * 255; d1.data[k + 3] = 255;
  }
  g1.putImageData(d1, 0, 0); g2.putImageData(d2, 0, 0);
  const t = (c: HTMLCanvasElement, srgb: boolean) => { const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; };
  return { map: t(c1, true), normal: t(c2, false), canvas: c1 };
};

const fill = (S: number, f: (x: number, y: number) => number[], strength: number) => {
  const H = new Float32Array(S * S), A = new Float32Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = f(x / S, y / S), i = y * S + x; H[i] = r[0];
    A[i * 3] = r[1]; A[i * 3 + 1] = r[2] ?? r[1]; A[i * 3 + 2] = r[3] ?? r[1];
  }
  return finish(S, H, A, strength);
};
const stain = (x: number, y: number, s: number) => 1 - 0.38 * clamp((fbm(x, y, 4, s) - 0.5) * 3);

/** felt = thousands of matted fibres */
const feltTex = (S: number, seed: number): Tex => {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#888'; g.fillRect(0, 0, S, S); const r = rng(seed);
  for (let i = 0; i < S * 12; i++) {
    const x = r() * S, y = r() * S, a = r() * 6.28, l = S * (0.015 + r() * 0.05), b = a + (r() - 0.5) * 2.4, v = Math.floor(70 + r() * 140);
    g.strokeStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.35})`; g.lineWidth = S / 512 * (0.7 + r() * 1.3);
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x + ox < -l * 2 || x + ox > S + l * 2 || y + oy < -l * 2 || y + oy > S + l * 2) continue;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l, x + ox + Math.cos(a) * l + Math.cos(b) * l, y + oy + Math.sin(a) * l + Math.sin(b) * l); g.stroke(); }
  }
  const d = g.getImageData(0, 0, S, S).data;
  return fill(S, (x, y) => { const h = d[(Math.floor(y * S) * S + Math.floor(x * S)) * 4] / 255; return [h, (0.5 + 0.62 * h) * lerp(0.85, 1.06, fbm(x, y, 5, seed))]; }, 1.8 * S / 512);
};

const patchTex = (S: number, seed: number, tints: number[][], cells: number): Tex => {
  const cut = (k: number, s: number) => (k + (h1(((k % cells) + cells) % cells, s) - 0.5) * 0.45) / cells;
  return fill(S, (x, y) => {
    let row = 0; while (row < cells - 1 && y >= cut(row + 1, seed)) row++; if (y < cut(0, seed)) row = cells - 1; if (y >= cut(cells, seed)) row = 0;
    const X = (x + h1(row, seed + 7)) % 1; let col = 0; while (col < cells - 1 && X >= cut(col + 1, seed + 20 + row)) col++; if (X < cut(0, seed + 20 + row)) col = cells - 1; if (X >= cut(cells, seed + 20 + row)) col = 0;
    const per = (d: number) => { d = Math.abs(d) % 1; return Math.min(d, 1 - d); };
    const dy = Math.min(per(y - cut(row, seed)), per(y - cut(row + 1, seed))), dx = Math.min(per(X - cut(col, seed + 20 + row)), per(X - cut(col + 1, seed + 20 + row)));
    const d = Math.min(dx, dy), id = row * 13 + col, T = tints[Math.floor(h1(id, seed + 40) * tints.length)], kind = Math.floor(h1(id, seed + 41) * 4);
    let [h, a] = weave(x, y, kind === 0 ? 48 : 96, seed + kind, kind === 0 ? 1 : 0.5); let tone = 1;
    if (kind === 1) tone = Math.sin(X * 6.283 * 24) > 0.3 ? 0.62 : 1;
    if (kind === 2) tone = (Math.hypot(((X * 24) % 1) - 0.5, ((y * 24) % 1) - 0.5) < 0.24) ? 1.7 : 1;
    if (kind === 3) tone = (Math.sin(X * 6.283 * 14) > 0.2 ? 0.8 : 1) * (Math.sin(y * 6.283 * 14) > 0.2 ? 0.8 : 1);
    const puff = Math.min(1, d * cells * 5); h = h * 0.22 + Math.sqrt(puff) * 1.4;
    // running stitch beside each seam
    const along = dx < dy ? y : X, sd = Math.abs(d - 0.011), dash = (along * cells * 11) % 1;
    if (sd < 0.0034 && dash < 0.62) { const q = Math.sqrt(1 - (sd / 0.0034) ** 2); return [h + q * 0.7, 0.62 * (0.6 + 0.4 * q), 0.55 * (0.6 + 0.4 * q), 0.42 * (0.6 + 0.4 * q)]; }
    const m = a * tone * stain(x, y, seed) * (0.45 + 0.55 * Math.min(1, d * cells * 9)) * 1.15;
    return [h, T[0] * m, T[1] * m, T[2] * m];
  }, 2.6 * S / 1024);
};

const hex = (h: number) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
export const tex = {
  burlap: (S = 512) => memo('burlap' + S, () => fill(S, (x, y) => { const [h, a] = weave(x, y, 40, 3, 1); return [h, a * stain(x, y, 8)]; }, 2.2 * S / 512)),
  cotton: () => memo('cotton', () => fill(512, (x, y) => { const [h, a] = weave(x, y, 100, 13, 0.6); const cr = fbm(x, y, 6, 31); return [h * 0.35 + cr * 2.2, (0.45 + 0.55 * a) * stain(x, y, 18) * 1.05]; }, 1.6)),
  stripe: () => memo('stripe', () => fill(512, (x, y) => { const [h, a] = weave(x, y, 80, 23, 0.6); const s = ((y * 8) % 1) < 0.5; const m = (0.4 + 0.6 * a) * stain(x, y, 28); return s ? [h, 0.17 * m, 0.14 * m, 0.14 * m] : [h, 0.72 * m, 0.62 * m, 0.48 * m]; }, 1.4)),
  wall: () => memo('wall', () => fill(1024, (x, y) => {
    const [h, a] = weave(x, y, 150, 43, 0.5); let m = (0.5 + 0.5 * a) * stain(x, y, 48) * lerp(0.8, 1.1, fbm(x, y, 3, 50)); let hh = h * 0.3 + fbm(x, y, 5, 51) * 2;
    const st = Math.sin(x * 6.283 * 8); const cx = ((x * 8 + 0.25) % 1) - 0.5, cy = ((y * 8 + (Math.floor(x * 8 + 0.25) & 1) * 0.5) % 1) - 0.5, r = Math.hypot(cx, cy), an = Math.atan2(cy, cx);
    if (r < 0.2 + 0.1 * Math.cos(an * 5) && Math.sin(r * 120) > -0.2) { m *= 0.55; hh += 0.5; }
    return [hh, m * (st > 0.55 ? 0.72 : 1)]; }, 1.8)),
  card: () => memo('card', () => fill(512, (x, y) => { const f = fbm(x * 1, y, 32, 60), c = Math.sin(x * 6.283 * 32) * 0.5 + 0.5; return [f * 1.2 + c * 0.4, (0.72 + 0.28 * f) * (0.93 + 0.07 * c) * stain(x, y, 61) * (h1(Math.floor(y * 220) * 999 + Math.floor(x * 60), 62) > 0.96 ? 0.8 : 1)]; }, 1.1)),
  felt: (seed = 1) => memo('felt' + seed, () => feltTex(512, seed)),
  thread: () => memo('thread', () => fill(128, (x, y) => { const s = Math.abs(Math.sin((x * 2 + y * 3) * Math.PI)); return [s * 1.5, 0.4 + 0.6 * s]; }, 2)),
  patchDress: () => memo('pd', () => patchTex(1024, 5, [0x7a2222, 0x8c2f2a, 0x5a1a1c, 0x7a5a44, 0x3a2a28].map(hex), 4)),
  patchQuilt: () => memo('pq', () => patchTex(1024, 15, [0x8f7f63, 0x6e4a3a, 0x5d2023, 0x39332f, 0xa8977a, 0x574a3c].map(hex), 5)),
  patchSkin: () => memo('ps', () => patchTex(1024, 25, [0xa8926a, 0x94805e, 0xb29d78, 0x836a4a].map(hex), 3)),
};

/** cloth material: fully matte, with a grazing-angle fibre halo in place of any gloss */
export const cloth = (t: Tex, color = 0xffffff, o: { fuzz?: number; bump?: number; side?: THREE.Side; rough?: number; hole?: { value: THREE.Vector4 } } = {}) => {
  const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, color, roughness: o.rough ?? 1, metalness: 0, side: o.side ?? THREE.FrontSide });
  m.normalScale.setScalar(o.bump ?? 1);
  const fz = (o.fuzz ?? 0.9).toFixed(2);
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fz=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.5);
      outgoingLight+=reflectedLight.directDiffuse*fz*${fz}+reflectedLight.indirectDiffuse*fz*${fz}*.6;\n#include <opaque_fragment>`);
    if (o.hole) {
      s.uniforms.uHole = o.hole;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;uniform vec4 uHole;')
        .replace('#include <map_fragment>', `float hy=(vLoc.y-uHole.y)/uHole.w; float hw=uHole.z*(1.-hy*hy)*(1.+.05*sin(vLoc.y*190.));
          if(vLoc.z>0.&&abs(hy)<1.&&abs(vLoc.x-uHole.x)<hw) discard;\n#include <map_fragment>`);
    }
  };
  m.customProgramCacheKey = () => fz + (o.hole ? 'h' : '');
  return m;
};
export const flat = (c: number) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
