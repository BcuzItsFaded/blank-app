// Pencil + offset colour on one paper page. Look and brush recipe after the "Tablet Sketch Explainer" style of Lemo-Opuscar; this engine keeps
// one finished page and only recomputes the rectangle a mark touches, so render(t) moves forward cheaply and rebuilds from zero when t goes back.
export const PW = 1440, PH = 2800, S = 2.5, BW = PW * S, BH = PH * S;
export const C = { paper: '#f3eadb', graph: '#43362e', light: '#a8998a', coral: '#dc6a4c', mustard: '#f1c04f', navy: '#6b87a8', navyD: '#4f6885', sage: '#a9c08c', leaf: '#8db27a', leafD: '#5f8f5a', sky: '#b4d0d6', water: '#8fbcc4', brick: '#cf8063', brickD: '#a95f48', wood: '#bf9666', woodL: '#e0c594', skin: '#f2cda9', grey: '#c3beb2', greyD: '#96918a', rose: '#e0a092', plum: '#a77c93', hair: '#6a564b', white: '#ffffff', cream: '#fbf3e2' };
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = mul(7); export const seed = s => { R = mul(s); }; export const rnd = (a = 0, b = 1) => a + (b - a) * R();
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function vn(x, y, wrap = 0) { const xi = Math.floor(x), yi = Math.floor(y), f = x - xi, g = y - yi, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = i => wrap ? ((i % wrap) + wrap) % wrap : i; const a = h2(m(xi), m(yi)), b = h2(m(xi + 1), m(yi)), c = h2(m(xi), m(yi + 1)), d = h2(m(xi + 1), m(yi + 1)); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---- paper grain: a wrapping tile at page resolution (fixed to the page) and a slow mottle
const GT = 1024, GR = new Float32Array(GT * GT), MO = new Float32Array(GT * GT);
{ let m = 0, v = 0; const wn = new Float32Array(GT * GT); for (let i = 0; i < wn.length; i++) wn[i] = h2(((i % GT) >> 1) * 3 + 11, ((i / GT | 0) >> 1) * 7 + 5);
  for (let y = 0; y < GT; y++) for (let x = 0; x < GT; x++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += wn[((y + a) & 1023) * GT + ((x + b) & 1023)]; const g = .08 * s + .36 * vn(x / 4, y / 4, 256) + .2 * vn(x / 16, y / 16, 64); GR[y * GT + x] = g; m += g; MO[y * GT + x] = vn(x / 256, y / 256, 4) * .6 + vn(x / 64, y / 64, 16) * .4; }
  m /= GR.length; for (const g of GR) v += (g - m) ** 2; v = Math.sqrt(v / GR.length); for (let i = 0; i < GR.length; i++) GR[i] = clamp(.5 + (GR[i] - m) / v * .2); }

// ---- the page
const cov = { light: new Uint8Array(BW * BH), graph: new Uint8Array(BW * BH), coral: new Uint8Array(BW * BH) }, col = new Uint8ClampedArray(BW * BH * 3).fill(255);
export const page = cvs(BW, BH), px = page.getContext('2d', { willReadFrequently: true });
const LUT = { light: [hex(C.light), .55], graph: [hex(C.graph), .95], coral: [hex(C.coral), .95] }, PAP = hex(C.paper);
function composite(x0, y0, x1, y1) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(BW, Math.ceil(x1)); y1 = Math.min(BH, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
  const id = new ImageData(w, h), D = id.data; let q = 0;
  for (let y = y0; y < y1; y++) { const gy = (y & 1023) * GT; let i = y * BW + x0; for (let x = x0; x < x1; x++, i++, q += 4) {
    const g = GR[gy + (x & 1023)], mo = MO[gy + (x & 1023)], k = .972 + mo * .035 + (g - .5) * .035, c = i * 3; let r = PAP[0] * k, gg = PAP[1] * k, b = PAP[2] * k;
    if (col[c] < 254 || col[c + 1] < 254 || col[c + 2] < 254) { const t = .9 + mo * .12 - Math.max(0, g - .62) * .5; r *= 1 - (1 - col[c] / 255) * t; gg *= 1 - (1 - col[c + 1] / 255) * t; b *= 1 - (1 - col[c + 2] / 255) * t; }
    for (const L of ['light', 'graph', 'coral']) { const v = cov[L][i]; if (v) { const o = clamp((v / 255 * .9 - g * .85 + .32) * 2.1) * LUT[L][1] * Math.min(1, v / 60), u = LUT[L][0]; r += (u[0] - r) * o; gg += (u[1] - gg) * o; b += (u[2] - b) * o; } }
    D[q] = r; D[q + 1] = gg; D[q + 2] = b; D[q + 3] = 255; } }
  px.putImageData(id, x0, y0);
}

export const paperTile = () => { const c = cvs(GT, GT), x = c.getContext('2d'), id = x.createImageData(GT, GT); for (let i = 0; i < GT * GT; i++) { const k = .972 + MO[i] * .035 + (GR[i] - .5) * .035; for (let j = 0; j < 3; j++) id.data[i * 4 + j] = PAP[j] * k; id.data[i * 4 + 3] = 255; } x.putImageData(id, 0, 0); return c; };

// ---- geometry
export function spline(P, step = 2) { if (P.length < 3) return P.slice(); const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(P.at(-1)); return o; }
export function closedSpline(P, step = 2) { const n = P.length, Q = spline([P[n - 1], ...P, P[0], P[1]], step); let a = 0, b = Q.length - 1; const near = (p, from, dir) => { for (let i = from; i >= 0 && i < Q.length; i += dir) if (Q[i][0] === p[0] && Q[i][1] === p[1]) return i; return from; }; a = near(P[0], 1, 1); b = near(P[0], Q.length - 2, -1); return Q.slice(a, b + 1); }
export function resample(P, st) { const o = [P[0].slice()]; let acc = 0; for (let i = 1; i < P.length; i++) { let [x, y] = P[i - 1]; const [X, Y] = P[i]; let d = Math.hypot(X - x, Y - y); while (acc + d >= st) { const t = (st - acc) / d; x += (X - x) * t; y += (Y - y) * t; o.push([x, y]); d = Math.hypot(X - x, Y - y); acc = 0; } acc += d; } return o; }
export const plen = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
export function along(P, d) { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) { const u = l ? d / l : 0; return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; } d -= l; } return P.at(-1); }
export const ell = (x, y, a, b = a, r = 0, a0 = 0, a1 = Math.PI * 2, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n, u = a * Math.cos(t), v = b * Math.sin(t); return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]; });
const bbox = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
function roughen(P, amp) { const s = rnd(0, 999), D = resample([...P, P[0]], 3), N = D.length; return D.map((p, i) => { const a = D[(i - 1 + N) % N], b = D[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = amp * ((vn(i / 10, s) - .5) * 1.6 + (vn(i / 1.4, s + 5) - .5) * .9); return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o]; }); }
const path = (c, P) => { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); };
function rect(P, m = 4) { const [a, b, c, d] = bbox(P); const x0 = clamp(Math.floor(a * S - m), 0, BW - 1), y0 = clamp(Math.floor(b * S - m), 0, BH - 1), x1 = clamp(Math.ceil(c * S + m), x0 + 1, BW), y1 = clamp(Math.ceil(d * S + m), y0 + 1, BH); return { x0, y0, w: x1 - x0, h: y1 - y0 }; }
function mask(polys, holes, r) { const c = cvs(r.w, r.h), x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(S, 0, 0, S, -r.x0, -r.y0); for (const P of polys) { x.beginPath(); path(x, P); x.fill(); } x.globalCompositeOperation = 'destination-out'; for (const H of holes) { x.beginPath(); path(x, H); x.fill(); } const d = x.getImageData(0, 0, r.w, r.h).data, M = new Uint8Array(r.w * r.h); for (let i = 0; i < M.length; i++) M[i] = d[i * 4 + 3]; return M; }

// ---- marks. Each: cost (natural seconds), kind (for the sound), step(p0, p1) draws the part between the two progresses, nib(p) = where the stylus is
export function pen(pts, o = {}) {
  const lay = o.layer || 'graph', w = (o.w ?? 2.4) * 1.18, wob = o.wob ?? .7, pr = o.p ?? 1, ta = o.ta ?? .1, tb = o.tb ?? .14, s = rnd(0, 999); const P = resample(o.straight ? pts : spline(pts), .55), N = P.length, tot = Math.max(.5, (N - 1) * .55), st = new Float32Array(N * 4), nib = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 2)], b = P[Math.min(N - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = i * .55, off = wob * ((vn(d / 38, s) - .5) * 2 + (vn(d / 9, s + 3) - .5) * .5), qx = P[i][0] - (b[1] - a[1]) / l * off, qy = P[i][1] + (b[0] - a[0]) / l * off;
    let p = clamp(d / (tot * ta + 1e-3)) ** .55 * clamp((tot - d) / (tot * tb + 1e-3)) ** .55; p = pr * (.12 + .88 * p) * (.82 + .18 * vn(d / 22, s + 7)); st.set([qx * S, qy * S, w * .5 * (.5 + .5 * p) * S, .3 + .7 * p], i * 4); if (i % 6 === 0 || i === N - 1) nib.push([qx, qy]); }
  return { kind: lay === 'light' ? 'light' : 'pencil', cost: o.cost ?? .035 + tot / (lay === 'light' ? 2200 : 900), nib: p => nib[Math.round(clamp(p) * (nib.length - 1))], len: tot,
    step(p0, p1) { const n0 = p0 <= 0 ? 0 : Math.max(0, Math.floor(p0 * N) - 1), n1 = p1 >= 1 ? N : Math.floor(p1 * N); if (n1 <= n0) return; const B = cov[lay]; let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
      for (let i = n0; i < n1; i++) { const cx = st[i * 4], cy = st[i * 4 + 1], r = st[i * 4 + 2], v = st[i * 4 + 3] * 255, a = Math.max(0, Math.floor(cx - r - 1)), b = Math.min(BW - 1, Math.ceil(cx + r + 1)), c = Math.max(0, Math.floor(cy - r - 1)), d = Math.min(BH - 1, Math.ceil(cy + r + 1)); X0 = Math.min(X0, a); Y0 = Math.min(Y0, c); X1 = Math.max(X1, b); Y1 = Math.max(Y1, d);
        for (let y = c; y <= d; y++) { const dy = y + .5 - cy; for (let x = a, k = y * BW + a; x <= b; x++, k++) { const dx = x + .5 - cx, q = r - Math.sqrt(dx * dx + dy * dy) + .5; if (q > 0) { const z = (q > 1 ? 1 : q) * v; if (z > B[k]) B[k] = z; } } } }
      return [X0, Y0, X1 + 1, Y1 + 1]; } };
}
export function occ(poly) { let M, r; return { kind: 'none', cost: 0, step(p0, p1) { if (p1 < 1) return; r = rect(poly); M = mask([poly], [], r); for (let y = 0, j = 0; y < r.h; y++) for (let x = 0, k = (y + r.y0) * BW + r.x0; x < r.w; x++, j++, k++) { const m = M[j]; if (m) { const f = 1 - m / 255; cov.light[k] *= f; cov.graph[k] *= f; cov.coral[k] *= f; for (let c = k * 3; c < k * 3 + 3; c++) col[c] = 255 - (255 - col[c]) * f; } } M = null; return [r.x0, r.y0, r.x0 + r.w, r.y0 + r.h]; } }; }
export function blob(poly, color, o = {}) {
  const dx = o.dx ?? 4.5, dy = o.dy ?? 3.5, Q = roughen(poly.map(([x, y]) => [x + dx, y + dy]), o.amp ?? 1.1), H = (o.holes || []).map(h => h.map(([x, y]) => [x + dx, y + dy])), cl = hex(color), al = o.a ?? 1, stop = o.stop ?? 1, ang = o.ang ?? -.5, ca = Math.cos(ang), sa = Math.sin(ang), RQ = Q.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]), [u0, v0, u1, v1] = bbox(RQ), sp = o.sp ?? 8, rows = Math.max(1, Math.ceil((v1 - v0) / sp)), sd = rnd(0, 999), area = (u1 - u0) * (v1 - v0); let r, M, done;
  return { kind: 'color', rows, cost: o.cost ?? .05 + Math.sqrt(area) / 420, nib: p => { const q = clamp(p) * stop * rows, i = Math.min(rows - 1, Math.floor(q)), f = q - i, u = lerp(u0, u1, i % 2 ? 1 - f : f), v = v0 + (i + .5) * sp; return [u * ca - v * sa, u * sa + v * ca]; },
    step(p0, p1) { if (p1 <= 0) return; if (!M || p0 <= 0) { r = rect(Q); M = mask([Q], H, r); done = new Uint8Array(M.length); } const lim = p1 * stop;
      for (let y = 0, j = 0; y < r.h; y++) for (let x = 0, k = (y + r.y0) * BW + r.x0; x < r.w; x++, j++, k++) { if (!M[j] || done[j]) continue; if (lim < 1) { const X = (x + r.x0) / S, Y = (y + r.y0) / S, v = (-X * sa + Y * ca - v0) / sp + (vn(X / 5, Y / 5 + sd) - .5) * .7, i = clamp(Math.floor(v), 0, rows - 1), u = clamp((X * ca + Y * sa - u0) / (u1 - u0)); if ((i + (i % 2 ? 1 - u : u)) / rows > lim) continue; }
        done[j] = 1; const m = M[j] / 255 * al; for (let c = 0; c < 3; c++) { const q = k * 3 + c; col[q] = o.mult ? col[q] * (1 - m + m * cl[c] / 255) : col[q] + (cl[c] - col[q]) * m; } }
      const out = [r.x0, r.y0, r.x0 + r.w, r.y0 + r.h]; if (p1 >= 1) M = done = null; return out; } };
}
// the colour leaves: from the middle outwards, down to a fainter pencil line; `keep` outlines are untouched
export function drain(box, cx, cy, keep, o = {}) {
  const Q = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]], far = Math.max(...Q.map(([x, y]) => Math.hypot(x - cx, (y - cy) * 1.25))); let r, K, done;
  return { kind: 'drain', cost: 1, step(p0, p1) { if (p1 <= 0) return; if (!done || p0 <= 0) { r = rect(Q, 0); K = keep.length ? mask(keep, [], r) : new Uint8Array(r.w * r.h); done = new Uint8Array(r.w * r.h); } const g = o.line ?? .42;
      for (let y = 0, j = 0; y < r.h; y++) for (let x = 0, k = (y + r.y0) * BW + r.x0; x < r.w; x++, j++, k++) { if (done[j] || K[j] > 127) continue; const X = (x + r.x0) / S, Y = (y + r.y0) / S, d = Math.hypot(X - cx, (Y - cy) * 1.25) / far + (vn(X / 16, Y / 16) - .5) * .16 + (vn(X / 3, Y / 3) - .5) * .05; if (d > p1 * 1.12) continue; done[j] = 1; cov.graph[k] *= g; cov.light[k] *= g; cov.coral[k] *= g; col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = 255; }
      const out = [r.x0, r.y0, r.x0 + r.w, r.y0 + r.h]; if (p1 >= 1) done = K = null; return out; } };
}
let GLY; export const loadGlyphs = async () => { GLY = await (await fetch('glyphs.json')).json(); };
const mc = cvs(4, 4).getContext('2d');
export function text(s, x, y, size, o = {}) {
  const f = o.f || 'CM', font = `${f === 'CB' ? 700 : 500} ${size}px Caveat`, G = GLY[f], ch = []; mc.font = font; let cx = 0, L = 0; if (o.center) x -= mc.measureText(s).width / 2;
  for (const c of s) { const adv = mc.measureText(c).width, dy = rnd(-1, 1) * size * .014, sk = (G.g[c] || []).map(a => { const P = []; for (let j = 0; j < a.length; j += 2) P.push([x + cx + a[j] * size, y + dy + a[j + 1] * size]); return P; }), len = c === ' ' ? size * .2 : sk.reduce((p, q) => p + plen(q) + size * .1, 0) || size * .3; ch.push({ c, x: x + cx, y: y + dy, sk, len, L0: L }); L += len; cx += adv; }
  const box = [[x - size * .3, y - size * 1.1], [x + cx + size * .4, y + size * .5]], lay = o.layer || 'graph', k = o.k ?? .84;
  return { kind: 'write', w: cx, cost: o.cost ?? s.length * .045, nib: p => { let q = clamp(p) * L; for (const c of ch) { if (q <= c.len) { for (const P of c.sk) { const l = plen(P); if (q <= l) return along(P, q); q -= l + size * .1; } return c.sk.length ? c.sk.at(-1).at(-1) : [c.x, c.y - size * .2]; } q -= c.len; } return [x + cx, y]; },
    step(p0, p1) { if (p1 <= 0) return; const r = rect(box, 0), a = cvs(r.w, r.h), A = a.getContext('2d', { willReadFrequently: true }); A.setTransform(S, 0, 0, S, -r.x0, -r.y0); let q = clamp(p1) * L; A.lineWidth = G.hw * size * 2.9 + .8; A.lineCap = A.lineJoin = 'round'; A.beginPath();
      for (const c of ch) { if (q <= 0) break; let z = q; for (const P of c.sk) { if (z <= 0) break; A.moveTo(...P[0]); A.lineTo(P[0][0] + .1, P[0][1]); for (let j = 1; j < P.length && z > 0; j++) { const d = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]), u = Math.min(1, z / (d || 1)); A.lineTo(lerp(P[j - 1][0], P[j][0], u), lerp(P[j - 1][1], P[j][1], u)); z -= d; } z -= size * .1; } q -= c.len; } A.stroke();
      const b = cvs(r.w, r.h), B = b.getContext('2d', { willReadFrequently: true }); B.setTransform(S, 0, 0, S, -r.x0, -r.y0); B.font = font; for (const c of ch) B.fillText(c.c, c.x, c.y); if (p1 < 1) { B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'destination-in'; B.drawImage(a, 0, 0); }
      const d = B.getImageData(0, 0, r.w, r.h).data, V = cov[lay]; for (let yy = 0, j = 3; yy < r.h; yy++) for (let xx = 0, i = (yy + r.y0) * BW + r.x0; xx < r.w; xx++, j += 4, i++) { const v = d[j] * k; if (v > V[i]) V[i] = v; } return [r.x0, r.y0, r.x0 + r.w, r.y0 + r.h]; } };
}

// ---- the timeline: marks in drawing order, advanced to time t
export const MARKS = []; let cur = -1e9, live = [], next = 0, sorted;
export function sync(t) {
  if (!sorted) sorted = MARKS.map((m, i) => (m.i = i, m)).sort((a, b) => a.t0 - b.t0 || a.i - b.i);
  if (t < cur - 1e-6 || cur === -1e9) { for (const k in cov) cov[k].fill(0); col.fill(255); live = []; next = 0; composite(0, 0, BW, BH); for (const m of sorted) m.p = 0; }
  cur = t; let U = null; const add = b => { if (!b) return; if (U && Math.max(U[2], b[2]) - Math.min(U[0], b[0]) < 1100 && Math.max(U[3], b[3]) - Math.min(U[1], b[1]) < 1100) U = [Math.min(U[0], b[0]), Math.min(U[1], b[1]), Math.max(U[2], b[2]), Math.max(U[3], b[3])]; else { if (U) composite(...U); U = b.slice(); } };
  while (next < sorted.length && sorted[next].t0 <= t) live.push(sorted[next++]);
  for (const m of live) { const p = clamp((t - m.t0) / Math.max(1e-3, m.d)); if (p > m.p || (p >= 1 && m.p === 0)) { add(m.step(m.p, p)); m.p = p; } } live = live.filter(m => m.p < 1); if (U) composite(...U);
}
export function stylusAt(t) { if (!sorted) sync(t); let a = null, b = null; for (const m of sorted) { if (!m.nib) continue; if (m.t0 <= t) { if (!a || m.t0 + m.d >= a.t0 + a.d) a = m; } else { b = m; break; } } return { a, b }; }
