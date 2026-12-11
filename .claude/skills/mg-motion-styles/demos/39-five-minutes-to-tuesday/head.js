<!doctype html>
<html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:1080px;height:1920px}</style>
</head><body>
<canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
// "Gough's Cave" — collage / cut-out short. Kraft ground, scissor-cut paper with white rims and drop shadows, halftone dots,
// 1854 newsprint, a CC0 vintage portrait as a puppet narrator (jaw on a hinge), ransom-note captions, 12 fps stop-motion
// with +/-2 px hand-placement jitter, scene changes slapped on as new torn sheets. Every frame is a pure function of t.
const W = 1080, H = 1920, FPS = 24;
const C = await (await fetch('/demos/39-five-minutes-to-tuesday/cues.json')).json();
window.DEMO = { width: W, height: H, fps: FPS, duration: C.duration };
const cv = document.getElementById('c'), X = cv.getContext('2d');
const FONTS = ['bold 80px "DejaVu Serif"', '900 80px Inter', 'bold 80px "Liberation Sans"', 'bold 80px "Courier 10 Pitch"', 'italic bold 80px "Liberation Serif"', 'bold 80px "Bitstream Charter"'];
for (const f of FONTS) await document.fonts.load(f, 'ABCabc?');
await document.fonts.ready;

const A = {}; for (const n of ['p_face', 'p_jaw', 'p_lid', 'news_a', 'news_b', 'manicule', 'flame0', 'flame1', 'page_kraft', 'page_red']) { const im = new Image(); im.src = `/demos/39-five-minutes-to-tuesday/assets/${n}.${n.startsWith('page') ? 'jpg' : 'png'}`; A[n] = im; }
const grain = new Image(); grain.src = '/assets/textures/grain/grain_film35_2048.png';
const paperTex = new Image(); paperTex.src = '/assets/textures/paper/Paper001_4K_color.jpg';
await Promise.all([...Object.values(A), grain, paperTex].map(i => i.decode()));

const INK = '#16130f', RIM = '#f4eee0', CREAM = '#efe4cb', RED = '#c8362b', YEL = '#e9b434', NAVY = '#1b2340', PINE = '#3f5a33', GREY = '#8d8a80', TEAL = '#2f6f73', PALE = '#efe6d2';
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rr = (s, i, a = -1, b = 1) => a + (b - a) * hash(s * 131 + 7, i);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = u => 1 - Math.pow(1 - u, 3), eIn = u => u * u * u, eIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const eBack = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };

// ---------------------------------------------------------------- stop-motion timing: 12 fps, hits on 24, end hold on 8
let HOLD = 0;
const ONES = [[3.6, 3.9], [13.66, 13.96], [32.03, 32.33], [53.02, 53.32], [72.27, 72.57]];
function timing(t) {
  const f = Math.min(Math.round(C.duration * FPS) - 1, Math.round(t * FPS)), tt = f / FPS;
  const step = tt >= C.hold ? 3 : ONES.some(([a, b]) => tt >= a && tt < b) ? 1 : 2;
  return { f, tq: (f - (f % step)) / FPS, hold: Math.floor(f / Math.max(2, step)) };
}
const jit = (id, a = 2) => [rr(id * 7 + 1, HOLD, -a, a), rr(id * 7 + 2, HOLD, -a, a)];   // hand-placement jitter per held frame

// ---------------------------------------------------------------- textures and patterns
const mkPat = (draw, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return X.createPattern(c, 'repeat'); };
const DOTS = mkPat((p, w) => { p.fillStyle = 'rgba(0,0,0,0.55)'; for (const [x, y] of [[3, 3], [9, 9]]) { p.beginPath(); p.arc(x, y, 2.1, 0, 7); p.fill(); } }, 12, 12);
const DOTSL = mkPat((p) => { p.fillStyle = 'rgba(255,255,255,0.5)'; for (const [x, y] of [[3, 3], [9, 9]]) { p.beginPath(); p.arc(x, y, 1.8, 0, 7); p.fill(); } }, 12, 12);
const NEWS = X.createPattern(A.news_a, 'repeat'), KRAFT = X.createPattern(A.page_kraft, 'repeat'), REDP = X.createPattern(A.page_red, 'repeat');
const LINES = mkPat((p, w, h) => { p.fillStyle = CREAM; p.fillRect(0, 0, w, h); p.strokeStyle = 'rgba(60,90,160,0.35)'; p.lineWidth = 2; p.beginPath(); p.moveTo(0, h - 1); p.lineTo(w, h - 1); p.stroke(); }, 40, 70);

// ---------------------------------------------------------------- cut-paper primitive
function tornRect(x0, y0, x1, y1, seed, tooth = 7) {
  const pts = [], step = 22;
  const edge = (ax, ay, bx, by, k) => { const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / step)); for (let i = 0; i < n; i++) { const u = i / n; pts.push([lerp(ax, bx, u) + (ay === by ? 0 : rr(seed + k, i, -tooth, tooth)), lerp(ay, by, u) + (ay === by ? rr(seed + k, i, -tooth, tooth) : 0)]); } };
  edge(x0, y0, x1, y0, 1); edge(x1, y0, x1, y1, 2); edge(x1, y1, x0, y1, 3); edge(x0, y1, x0, y0, 4); return pts;
}
function path(pts) { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); }
// fill: colour string | CanvasPattern ; o: {rim, dots, shadow, id}
function cut(pts, fill, o = {}) {
  const { rim = 6, dots = 0.0, shadow = 1, id = 0, light = false } = o;
  const [jx, jy] = jit(id, o.jitter ?? 2);
  X.save(); X.translate(jx, jy);
  path(pts); X.lineJoin = 'round';
  if (shadow) { X.shadowColor = 'rgba(20,12,5,0.38)'; X.shadowBlur = 9; X.shadowOffsetX = 4; X.shadowOffsetY = 7; }
  if (rim) { X.lineWidth = rim * 2; X.strokeStyle = RIM; X.stroke(); }
  X.fillStyle = rim ? RIM : fill; X.fill(); X.shadowColor = 'transparent';
  X.fillStyle = fill; X.fill();
  if (dots > 0) { X.globalAlpha = dots; X.fillStyle = light ? DOTSL : DOTS; X.fill(); X.globalAlpha = 1; }
  X.restore();
}
function img(im, x, y, w, h, o = {}) {
  const [jx, jy] = jit(o.id || 0, o.jitter ?? 2);
  X.save(); X.translate(x + jx + w / 2, y + jy + h / 2); X.rotate(o.rot || 0); if (o.flip) X.scale(-1, 1);
  if (o.shadow !== 0) { X.shadowColor = 'rgba(20,12,5,0.38)'; X.shadowBlur = 9; X.shadowOffsetX = 4; X.shadowOffsetY = 7; }
  X.drawImage(im, -w / 2, -h / 2, w, h); X.restore();
}
function typed(text, x, y, size, col = INK, align = 'center', font = '"Courier 10 Pitch"', weight = 'bold') {
  X.save(); X.font = `${weight} ${size}px ${font}`; X.textAlign = align; X.fillStyle = col; X.fillText(text, x, y); X.restore();
}
function tape(x, y, w, rot, id) { X.save(); X.translate(x, y); X.rotate(rot); const [jx, jy] = jit(id, 1); X.translate(jx, jy); X.globalAlpha = 0.72; X.fillStyle = '#e8dcae'; path(tornRect(-w / 2, -16, w / 2, 16, id, 3)); X.fill(); X.globalAlpha = 1; X.restore(); }

// ---------------------------------------------------------------- the portrait puppet (CC0): lid + face + hinged jaw
const PH = { jaw: [372.75, 470.5], head: [371.6, 344] };
function portrait(cx, cy, s, jaw = 0, o = {}) {   // (cx, cy) = head centre on screen
  const ox = cx - PH.head[0] * s, oy = cy - PH.head[1] * s, [jx, jy] = jit(o.id || 900, o.jitter ?? 2);
  X.save(); X.translate(ox + jx, oy + jy);
  if (o.cameo) { X.beginPath(); X.ellipse(PH.head[0] * s, PH.head[1] * s + 40 * s, 250 * s, 330 * s, 0, 0, 7); X.save(); X.shadowColor = 'rgba(20,12,5,0.4)'; X.shadowBlur = 10; X.shadowOffsetY = 6; X.fillStyle = RIM; X.lineWidth = 12; X.strokeStyle = RIM; X.stroke(); X.fill(); X.restore(); X.clip(); }
  else { X.shadowColor = 'rgba(20,12,5,0.4)'; X.shadowBlur = 10; X.shadowOffsetX = 5; X.shadowOffsetY = 8; }
  // mouth cavity behind the jaw
  X.fillStyle = '#0e0b08'; X.beginPath(); X.ellipse(PH.jaw[0] * s, (PH.jaw[1] + 30) * s, 120 * s, 70 * s, 0, 0, 7); X.fill();
  X.drawImage(A.p_lid, 0, 0, 802 * s, 1009 * s); X.drawImage(A.p_face, 0, 0, 802 * s, 1009 * s);
  X.save(); X.translate(PH.jaw[0] * s, PH.jaw[1] * s); X.rotate(-0.06 * jaw); X.translate(0, 62 * s * jaw); X.translate(-PH.jaw[0] * s, -PH.jaw[1] * s); X.drawImage(A.p_jaw, 0, 0, 802 * s, 1009 * s); X.restore();
  if (o.grin) {   // pasted-on paper grin: disproportionate, surreal
    X.shadowColor = 'transparent'; const gy = (PH.jaw[1] + 10) * s, gw = 210 * s * o.grin;
    const g = [...ell(PH.jaw[0] * s, gy, gw, 70 * s, 0, Math.PI, 18)]; path(g); X.fillStyle = RIM; X.lineWidth = 10; X.strokeStyle = RIM; X.stroke(); X.fillStyle = INK; X.fill();
    for (let k = -4; k <= 4; k++) { X.fillStyle = RIM; X.fillRect(PH.jaw[0] * s + k * gw / 5 - 7 * s, gy, 14 * s, (26 - Math.abs(k) * 3) * s); }
  }
  X.restore();
}
const talking = (t) => { for (const p of C.pages) for (const [t0, text] of p.lines) { const n = text.split(' ').length; for (let i = 0; i < n; i++) { const d = t - (t0 + i * 0.07); if (d >= 0 && d < 0.14) return d < 0.07 ? 1 : 0.5; } } return 0; };

// ---------------------------------------------------------------- props as cut paper
function pine(x, base, h, id, col = PINE) {
  const w = h * 0.45, pts = [[x, base - h]];
  for (let k = 1; k <= 3; k++) { const y = base - h + h * k / 3.3; pts.push([x + w * k / 3, y], [x + w * k / 3 * 0.5, y - h * 0.05]); }
  pts.push([x + w * 0.15, base - h * 0.04], [x + w * 0.15, base]); const all = [...pts, ...pts.map(([a, b]) => [2 * x - a, b]).reverse()];
  cut(all, col, { rim: 4, dots: 0.3, id, jitter: 1 });
}
function forest(base, id, n = 11, col = PINE) { for (let i = 0; i < n; i++) pine(60 + i * (960 / (n - 1)) + rr(id, i, -20, 20), base + rr(id, i + 30, -8, 14), 200 + 120 * hash(id, i), id + i, col); }
function house(x, base, w, h, id, lit = 0, col = CREAM) {
  cut([[x, base], [x, base - h], [x + w, base - h], [x + w, base]], col === 'news' ? NEWS : col, { rim: 5, dots: 0.15, id });
  cut([[x - 16, base - h + 4], [x + w / 2, base - h - w * 0.55], [x + w + 16, base - h + 4]], RED, { rim: 5, dots: 0.35, id: id + 1 });
  cut([[x + w * 0.18, base - h * 0.75], [x + w * 0.48, base - h * 0.75], [x + w * 0.48, base - h * 0.42], [x + w * 0.18, base - h * 0.42]], lit ? YEL : INK, { rim: 3, id: id + 2, shadow: 0 });
  cut([[x + w * 0.6, base], [x + w * 0.6, base - h * 0.52], [x + w * 0.84, base - h * 0.52], [x + w * 0.84, base]], '#6b3a22', { rim: 3, id: id + 3, shadow: 0, dots: 0.3 });
}
function car(x, gy, o = {}) {
  const { lights = 0, jaw = 0, id = 300 } = o;
  if (lights) { X.save(); X.globalAlpha = 0.45; cut([[x + 110, gy - 55], [x + 600, gy - 140], [x + 600, gy + 40]], YEL, { rim: 0, shadow: 0, id: id + 9 }); X.restore(); }
  cut([[x - 120, gy - 22], [x - 116, gy - 80], [x - 60, gy - 88], [x - 32, gy - 140], [x + 52, gy - 140], [x + 84, gy - 88], [x + 118, gy - 76], [x + 120, gy - 22]], REDP, { rim: 6, dots: 0.35, id });
  X.save(); path([[x - 24, gy - 128], [x + 46, gy - 128], [x + 70, gy - 90], [x - 48, gy - 90]]); X.fillStyle = lights ? '#2a2c38' : '#cfd8d0'; X.fill(); X.clip();
  portrait(x + 6, gy - 100, 0.075, jaw, { id: id + 5, jitter: 0, cameo: false }); X.restore();
  for (const wx of [x - 64, x + 68]) { cut(ell(wx, gy - 16, 27, 27, 0, 6.29, 16), INK, { rim: 4, id: id + 2 + (wx > x ? 1 : 0), jitter: 1 }); cut(ell(wx, gy - 16, 10, 10, 0, 6.29, 10), GREY, { rim: 0, shadow: 0, id: id + 4 }); }
}
function creature(x, gy, h, id, step = 0, reach = 0) {
  const bob = (Math.floor(step * 2) % 2) * 6;
  for (const sd of [-1, 1]) cut([[x + sd * 10 - 7, gy - h * 0.45 - bob], [x + sd * 10 + 7, gy - h * 0.45 - bob], [x + sd * 16 + 7 + (sd * ((Math.floor(step * 2) % 2) ? 8 : -8)), gy], [x + sd * 16 - 7 + (sd * ((Math.floor(step * 2) % 2) ? 8 : -8)), gy]], INK, { rim: 3, id: id + (sd > 0 ? 1 : 2) });
  cut([[x - 34, gy - h * 0.82 - bob], [x + 34, gy - h * 0.82 - bob], [x + 26, gy - h * 0.42 - bob], [x - 26, gy - h * 0.42 - bob]], '#24202c', { rim: 4, dots: 0.25, light: true, id: id + 3 });
  for (const sd of [-1, 1]) { const hx = x + sd * (46 + reach * 60), hy = gy - h * 0.4 - bob - reach * h * 0.25; cut([[x + sd * 30, gy - h * 0.8 - bob], [x + sd * 40, gy - h * 0.78 - bob], [hx + 6, hy], [hx - 6, hy]], INK, { rim: 3, id: id + 4 + sd }); }
  portrait(x, gy - h * 0.9 - bob, 0.17, 0, { cameo: true, grin: 1, id: id + 7 });
}

// ---------------------------------------------------------------- recognisable roles (archetypes, original designs)
const SUIT = '#2a2a33', TAN = '#b8955a', BROWN = '#5a3a24', DRESS = '#7a2f3a', CARDI = '#6e5a7e';
function paperFace(cx, cy, r, id, o = {}) {   // pale cut-paper face: dead eyes, frozen wide smile
  const { hair = '#2a1d15', bun = false, smile = 1, glasses = false, skin = PALE } = o;
  if (bun) cut(ell(cx, cy - r * 1.05, r * 0.5, r * 0.4, 0, 6.29, 14), hair, { rim: 3, id: id + 1 });
  cut(ell(cx, cy, r * 0.82, r, 0, 6.29, 28), skin, { rim: 5, id });
  X.save(); const [jx, jy] = jit(id); X.translate(jx, jy);
  path([...ell(cx, cy - r * 0.15, r * 0.84, r * 0.9, Math.PI * 1.08, Math.PI * 1.92, 16)]); X.fillStyle = hair; X.fill();
  for (const sd of [-1, 1]) { X.fillStyle = INK; X.beginPath(); X.ellipse(cx + sd * r * 0.32, cy - r * 0.05, r * 0.1, r * 0.13, 0, 0, 7); X.fill(); }
  if (glasses) { X.strokeStyle = INK; X.lineWidth = 3; for (const sd of [-1, 1]) { X.beginPath(); X.arc(cx + sd * r * 0.32, cy - r * 0.05, r * 0.22, 0, 7); X.stroke(); } }
  if (smile > 0) { const w = r * 0.62 * smile, y = cy + r * 0.38; X.beginPath(); X.moveTo(cx - w, y); X.quadraticCurveTo(cx, y + r * 0.42, cx + w, y); X.quadraticCurveTo(cx, y + r * 0.2, cx - w, y); X.fillStyle = INK; X.fill();
    X.strokeStyle = RIM; X.lineWidth = 2.5; X.beginPath(); X.moveTo(cx - w * 0.8, y + r * 0.1); X.quadraticCurveTo(cx, y + r * 0.27, cx + w * 0.8, y + r * 0.1); X.stroke(); }
  else { X.strokeStyle = INK; X.lineWidth = 3; X.beginPath(); X.moveTo(cx - r * 0.2, cy + r * 0.45); X.quadraticCurveTo(cx, cy + r * 0.52, cx + r * 0.2, cy + r * 0.45); X.stroke(); }
  X.restore();
}
function legs(x, top, gy, id, step, col = SUIT, gap = 14) {
  const sw = (Math.floor(step * 2) % 2) ? 8 : -8;
  for (const sd of [-1, 1]) cut([[x + sd * gap - 8, top], [x + sd * gap + 8, top], [x + sd * (gap + 2) + 8 + sd * sw, gy - 10], [x + sd * (gap + 2) - 8 + sd * sw, gy - 10]], col, { rim: 3, id: id + (sd > 0 ? 1 : 2) });
  for (const sd of [-1, 1]) cut(ell(x + sd * (gap + 6) + sd * sw, gy - 6, 16, 7, 0, 6.29, 10), INK, { rim: 2, id: id + 3 + (sd > 0 ? 1 : 0) });
}
// the polite man in the old suit and fedora; tip: 0..1 hat raised
function smileMan(x, gy, h, id, step = 0, tip = 0) {
  const bob = (Math.floor(step * 2) % 2) * 5, hip = gy - h * 0.46 - bob;
  legs(x, hip, gy, id, step);
  cut([[x - 46, gy - h * 0.8 - bob], [x + 46, gy - h * 0.8 - bob], [x + 40, hip + 6], [x - 40, hip + 6]], SUIT, { rim: 4, dots: 0.2, light: true, id: id + 6 });
  cut([[x - 12, gy - h * 0.8 - bob], [x + 12, gy - h * 0.8 - bob], [x, gy - h * 0.62 - bob]], RIM, { rim: 0, shadow: 0, id: id + 7 });
  cut([[x - 5, gy - h * 0.78 - bob], [x + 5, gy - h * 0.78 - bob], [x + 7, gy - h * 0.6 - bob], [x, gy - h * 0.56 - bob], [x - 7, gy - h * 0.6 - bob]], RED, { rim: 0, shadow: 0, id: id + 8 });
  for (const sd of [-1, 1]) { const up = sd > 0 && tip > 0; const hx = up ? x + 40 : x + sd * 52, hy = up ? gy - h * 1.02 - bob : hip + 10;
    cut([[x + sd * 40, gy - h * 0.78 - bob], [x + sd * 52, gy - h * 0.76 - bob], [hx + 7, hy], [hx - 7, hy]], SUIT, { rim: 3, id: id + 9 + sd }); cut(ell(hx, hy, 9, 9, 0, 6.29, 10), PALE, { rim: 2, id: id + 12 + sd }); }
  const hy = gy - h * 0.9 - bob; paperFace(x, hy, 40, id + 20, { hair: '#1c1712' });
  X.save(); X.translate(x, hy - 40 - tip * 34); X.rotate(-tip * 0.25);
  cut(ell(0, 0, 66, 13, 0, 6.29, 20), BROWN, { rim: 3, id: id + 30 }); cut([[-36, 2], [-30, -42], [30, -42], [36, 2]], BROWN, { rim: 3, dots: 0.25, id: id + 31 });
  cut([[-35, -6], [35, -6], [35, 2], [-35, 2]], INK, { rim: 0, shadow: 0, id: id + 32 }); X.restore();
}
// the 1950s woman in the pillbox hat; knock: 0..1 hand raised to tap
function smileWoman(x, gy, h, id, step = 0, knock = 0, dir = 1) {
  const bob = (Math.floor(step * 2) % 2) * 5, waist = gy - h * 0.55 - bob;
  legs(x, gy - h * 0.25, gy, id, step, PALE, 10);
  cut([[x - 26, waist], [x + 26, waist], [x + 70, gy - h * 0.24], [x - 70, gy - h * 0.24]], DRESS, { rim: 4, dots: 0.3, id: id + 6 });
  cut([[x - 30, gy - h * 0.8 - bob], [x + 30, gy - h * 0.8 - bob], [x + 26, waist], [x - 26, waist]], DRESS, { rim: 4, dots: 0.3, id: id + 7 });
  cut([[x - 22, gy - h * 0.8 - bob], [x + 22, gy - h * 0.8 - bob], [x, gy - h * 0.72 - bob]], RIM, { rim: 0, shadow: 0, id: id + 8 });
  for (const sd of [-1, 1]) { const raise = sd === dir && knock > 0; const tap = raise ? Math.sin(knock * Math.PI * 6) * 10 : 0;
    const hx = raise ? x + sd * 92 + tap : x + sd * 40, hy = raise ? gy - h * 0.82 - bob : waist + 30;
    cut([[x + sd * 24, gy - h * 0.78 - bob], [x + sd * 34, gy - h * 0.76 - bob], [hx + 6, hy], [hx - 6, hy]], DRESS, { rim: 3, id: id + 9 + sd }); cut(ell(hx, hy, 10, 10, 0, 6.29, 10), RIM, { rim: 2, id: id + 12 + sd }); }
  const hy = gy - h * 0.9 - bob; paperFace(x, hy, 38, id + 20, { hair: '#4a2a1a', bun: true });
  cut([[x - 22, hy - 42], [x + 22, hy - 42], [x + 20, hy - 64], [x - 20, hy - 64]], RED, { rim: 3, id: id + 30 });
}
function sheriff(x, gy, s, id, swing = 0) {
  const h = 420 * s, hip = gy - h * 0.46;
  legs(x, hip, gy, id, 0, '#3b3a30', 16 * s);
  cut([[x - 50 * s, gy - h * 0.8], [x + 50 * s, gy - h * 0.8], [x + 44 * s, hip + 6], [x - 44 * s, hip + 6]], TAN, { rim: 4, dots: 0.25, id: id + 6 });
  cut([[x - 46 * s, hip - 4], [x + 46 * s, hip - 4], [x + 46 * s, hip + 12], [x - 46 * s, hip + 12]], BROWN, { rim: 0, shadow: 0, id: id + 7 });
  const star = [...Array(10)].map((_, k) => { const a = k / 10 * 6.28 - 1.57, r = (k % 2 ? 7 : 16) * s; return [x - 22 * s + Math.cos(a) * r, gy - h * 0.68 + Math.sin(a) * r]; });
  cut(star, YEL, { rim: 2, id: id + 8 });
  // lantern arm
  const lx = x + 70 * s + Math.sin(swing) * 6, ly = hip - 10 * s;
  cut([[x + 44 * s, gy - h * 0.78], [x + 56 * s, gy - h * 0.76], [lx + 6, ly - 30 * s], [lx - 6, ly - 30 * s]], TAN, { rim: 3, id: id + 9 });
  X.save(); X.globalAlpha = 0.32; X.fillStyle = YEL; X.beginPath(); X.arc(lx, ly, 110 * s, 0, 7); X.fill(); X.restore();
  cut([[lx - 18 * s, ly - 26 * s], [lx + 18 * s, ly - 26 * s], [lx + 18 * s, ly + 26 * s], [lx - 18 * s, ly + 26 * s]], YEL, { rim: 4, id: id + 10 });
  cut([[x - 44 * s, gy - h * 0.78], [x - 56 * s, gy - h * 0.76], [x - 60 * s, hip + 6], [x - 48 * s, hip + 6]], TAN, { rim: 3, id: id + 11 });
  const hy = gy - h * 0.9; portrait(x, hy + 6 * s, 0.16 * s, 0, { cameo: true, id: id + 12 });
  X.save(); X.translate(x, hy - 46 * s);
  cut(ell(0, 0, 80 * s, 15 * s, 0, 6.29, 20), BROWN, { rim: 3, id: id + 20 }); cut([[-40 * s, 2], [-34 * s, -46 * s], [0, -36 * s], [34 * s, -46 * s], [40 * s, 2]], BROWN, { rim: 3, dots: 0.25, id: id + 21 }); X.restore();
}
function rv(x, gy, o = {}) {
  const { lights = 0, id = 300, jaw = 0 } = o;
  if (lights) { X.save(); X.globalAlpha = 0.45; cut([[x + 170, gy - 55], [x + 640, gy - 140], [x + 640, gy + 40]], YEL, { rim: 0, shadow: 0, id: id + 9 }); X.restore(); }
  cut([[x - 175, gy - 22], [x - 175, gy - 200], [x + 110, gy - 200], [x + 130, gy - 160], [x + 170, gy - 120], [x + 175, gy - 22]], CREAM, { rim: 6, dots: 0.12, id });
  cut([[x - 175, gy - 110], [x + 172, gy - 110], [x + 174, gy - 86], [x - 175, gy - 86]], TEAL, { rim: 0, shadow: 0, id: id + 1 });
  cut([[x - 175, gy - 74], [x + 174, gy - 74], [x + 175, gy - 62], [x - 175, gy - 62]], RED, { rim: 0, shadow: 0, id: id + 2 });
  [[-140, 0], [-70, 1], [0, 0]].forEach(([wx, f], i) => { X.save(); path([[x + wx, gy - 180], [x + wx + 56, gy - 180], [x + wx + 56, gy - 124], [x + wx, gy - 124]]); X.fillStyle = lights ? '#2a2c38' : '#cfd8d0'; X.fill(); X.clip();
    if (f) { X.translate(2 * (x + wx + 28), 0); X.scale(-1, 1); } portrait(x + wx + 28, gy - 140, 0.07, i === 2 ? jaw : 0, { id: id + 20 + i, jitter: 0 }); X.restore(); });
  X.save(); path([[x + 90, gy - 186], [x + 118, gy - 186], [x + 150, gy - 126], [x + 90, gy - 126]]); X.fillStyle = lights ? '#2a2c38' : '#cfd8d0'; X.fill(); X.restore();
  cut([[x + 50, gy - 22], [x + 50, gy - 120], [x + 82, gy - 120], [x + 82, gy - 22]], '#d9cfb8', { rim: 2, shadow: 0, id: id + 3 });
  for (const wx of [x - 110, x + 110]) { cut(ell(wx, gy - 16, 29, 29, 0, 6.29, 16), INK, { rim: 4, id: id + 4 + (wx > x ? 1 : 0), jitter: 1 }); cut(ell(wx, gy - 16, 11, 11, 0, 6.29, 10), GREY, { rim: 0, shadow: 0, id: id + 6 }); }
}
function diner(x, base, w, h, id) {
  cut([[x, base], [x, base - h], [x + w, base - h], [x + w, base]], '#9fb9b0', { rim: 6, dots: 0.2, id });
  cut([[x - 10, base - h - 4], [x + w + 10, base - h - 4], [x + w + 10, base - h + 18], [x - 10, base - h + 18]], RED, { rim: 4, id: id + 1 });
  for (let i = 0; i < 3; i++) cut([[x + 14 + i * (w - 28) / 3, base - h * 0.7], [x + 6 + (i + 1) * (w - 28) / 3, base - h * 0.7], [x + 6 + (i + 1) * (w - 28) / 3, base - h * 0.35], [x + 14 + i * (w - 28) / 3, base - h * 0.35]], YEL, { rim: 3, shadow: 0, id: id + 2 + i });
  X.save(); X.translate(x + w / 2, base - h - 50); X.rotate(-0.03); cut(tornRect(-w * 0.42, -34, w * 0.42, 34, id + 8, 3), INK, { rim: 5, id: id + 8 }); typed('DINER', 0, 16, 46, RED, 'center', 'Inter', '900'); X.restore();
}
function charmTree(x, base, h, id, sw = 0) {
  cut([[x - 14, base], [x - 8, base - h], [x + 8, base - h], [x + 14, base]], BROWN, { rim: 4, dots: 0.3, id });
  const br = [[-1, 0.55, 0.42], [1, 0.7, 0.38], [-1, 0.85, 0.3], [1, 0.95, 0.28]];
  br.forEach(([d, yy, L], i) => { const y0 = base - h * yy; cut([[x, y0 - 6], [x + d * h * L, y0 - h * 0.12], [x + d * h * L, y0 - h * 0.12 + 10], [x, y0 + 6]], BROWN, { rim: 3, id: id + 1 + i });
    for (let k = 1; k <= 2; k++) { const cx = x + d * h * L * k / 2.2, cy = y0 - h * 0.12 * k / 2.2, sway = Math.sin(sw + i + k) * 6, len = 40 + 20 * k;
      X.save(); X.strokeStyle = '#3a2a1a'; X.lineWidth = 2; X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + sway, cy + len); X.stroke(); X.restore();
      cut(ell(cx + sway, cy + len + 14, 13, 16, 0, 6.29, 14), '#a7a39a', { rim: 3, dots: 0.2, id: id + 10 + i * 3 + k });
      X.save(); X.strokeStyle = INK; X.lineWidth = 2; X.beginPath(); X.arc(cx + sway, cy + len + 14, 6, 0, 4.5); X.stroke(); X.restore(); } });
}
function busInWoods(x, gy, s, id) {
  cut([[x - 120 * s, gy], [x - 120 * s, gy - 90 * s], [x + 110 * s, gy - 90 * s], [x + 130 * s, gy - 50 * s], [x + 130 * s, gy]], YEL, { rim: 5, dots: 0.35, id });
  for (let i = 0; i < 5; i++) cut([[x - 105 * s + i * 42 * s, gy - 78 * s], [x - 75 * s + i * 42 * s, gy - 78 * s], [x - 75 * s + i * 42 * s, gy - 50 * s], [x - 105 * s + i * 42 * s, gy - 50 * s]], '#3a3a40', { rim: 0, shadow: 0, id: id + 1 + i });
  for (const wx of [x - 80 * s, x + 90 * s]) cut(ell(wx, gy, 18 * s, 18 * s, 0, 6.29, 12), INK, { rim: 3, id: id + 8 });
}

function eyes(x, y, id, s = 1) { if ((HOLD + id) % 13 === 0) return; for (const sd of [-1, 1]) cut(ell(x + sd * 16 * s, y, 9 * s, 7 * s, 0, 6.29, 10), YEL, { rim: 2, shadow: 0, id: id + sd, jitter: 1 }); }
function bigEye(x, y, w, open, look, id = 700) {
  if (open <= 0.02) return; const up = [], dn = [];
  for (let i = 0; i <= 18; i++) { const u = i / 18; up.push([x - w + 2 * w * u, y - Math.sin(u * Math.PI) * w * 0.45 * open]); dn.push([x - w + 2 * w * u, y + Math.sin(u * Math.PI) * w * 0.45 * open]); }
  const shape = [...up, ...dn.reverse()]; cut(shape, PALE, { rim: 7, id });
  X.save(); path(shape); X.clip(); cut(ell(x + look * w * 0.35, y, w * 0.34, w * 0.34, 0, 6.29, 24), RED, { rim: 0, dots: 0.45, shadow: 0, id: id + 1 }); cut(ell(x + look * w * 0.35, y, w * 0.14, w * 0.17, 0, 6.29, 14), INK, { rim: 0, shadow: 0, id: id + 2 }); X.restore();
}
function sign(x, y, text, rot, flip, id) {
  cut([[x - 6, y + 220], [x + 6, y + 220], [x + 6, y - 10], [x - 6, y - 10]], '#6b3a22', { rim: 3, id: id + 1 });
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(flip, 1);
  cut([[-10, -34], [130, -34], [162, 0], [130, 34], [-10, 34]], NEWS, { rim: 5, id }); typed(text, 66, 14, 40, RED); X.restore();
}
function townSign(x, gy, tally, u, id = 400) {
  if (u <= 0) return; X.save(); X.translate(x, gy); X.scale(1, eBack(u)); X.translate(-x, -gy);
  for (const dx of [-70, 70]) cut([[x + dx - 6, gy], [x + dx + 6, gy], [x + dx + 6, gy - 130], [x + dx - 6, gy - 130]], '#6b3a22', { rim: 3, id: id + dx });
  cut(tornRect(x - 112, gy - 214, x + 112, gy - 118, id, 5), CREAM, { rim: 5, dots: 0.12, id: id + 2 }); typed('WELCOME', x, gy - 152, 40, INK);
  for (let i = 0; i < tally; i++) cut([[x - 64 + i * 22, gy - 140], [x - 58 + i * 22, gy - 140], [x - 52 + i * 22, gy - 122], [x - 58 + i * 22, gy - 122]], RED, { rim: 2, shadow: 0, id: id + 10 + i });
  X.restore();
}
function door(x, base, open, dark, id = 800) {
  const w = 170, h = 320;
  cut([[x - w / 2 - 20, base], [x - w / 2 - 20, base - h - 20], [x + w / 2 + 20, base - h - 20], [x + w / 2 + 20, base]], NEWS, { rim: 6, id });
  cut([[x - w / 2, base], [x - w / 2, base - h], [x + w / 2, base - h], [x + w / 2, base]], dark ? INK : '#fff3c4', { rim: 0, shadow: 0, id: id + 1 });
  if (!dark && open > 0) { X.save(); X.globalAlpha = 0.5 * open; cut([[x - w / 2, base], [x - w * 1.7, base + 150], [x + w * 1.7, base + 150], [x + w / 2, base]], YEL, { rim: 0, shadow: 0, id: id + 2 }); X.restore(); }
  if (dark) { eyes(x - 30, base - h * 0.62, id + 5, 1.2); eyes(x + 36, base - h * 0.35, id + 9, 0.9); }
  const dw = w * (1 - 0.85 * open); cut([[x - w / 2, base], [x - w / 2, base - h], [x - w / 2 + dw, base - h + 18 * open], [x - w / 2 + dw, base - 14 * open]], '#6b3a22', { rim: 4, dots: 0.35, id: id + 3 });
}
function qm(x, y, size, id, col = RED) {
  X.save(); const [jx, jy] = jit(id); X.translate(x + jx, y + jy); X.rotate(rr(id, 0, -0.15, 0.15));
  X.font = `900 ${size}px Inter`; X.textAlign = 'center'; X.lineJoin = 'round'; X.shadowColor = 'rgba(20,12,5,0.4)'; X.shadowBlur = 8; X.shadowOffsetY = 6;
  X.lineWidth = size * 0.12; X.strokeStyle = RIM; X.strokeText('?', 0, 0); X.shadowColor = 'transparent'; X.fillStyle = col; X.fillText('?', 0, 0); X.restore();
}
function hand(x, y, dir, id = 950, k = 0.55) { img(A.manicule, dir > 0 ? x - 654 * k : x - (678 - 654) * k, y - 71 * k, 678 * k, 372 * k, { flip: dir < 0, id }); }

// ---------------------------------------------------------------- ransom-note captions
const HOT = new Set(C.hot);
const BOXES = ['news', CREAM, INK, YEL, 'kraft', CREAM, 'news', '#d9d2c0'];
function ransomLetter(ch, x, y, size, seed, hot, k) {
  if (ch === ' ') return;
  const font = FONTS[Math.floor(hash(seed, 1) * FONTS.length)].replace('80px', `${Math.round(size * rr(seed, 2, 0.88, 1.12))}px`);
  X.save(); X.font = font; const cw = X.measureText(ch).width; X.restore();
  const bg = hot ? RED : BOXES[Math.floor(hash(seed, 3) * BOXES.length)], fg = hot || bg === INK ? RIM : INK;
  const sc = 1 + 0.25 * (1 - k), rot = rr(seed, 4, -0.09, 0.09), bx = cw / 2 + 6, by = size * 0.62;
  X.save(); X.translate(x, y + rr(seed, 5, -5, 5)); X.rotate(rot); X.scale(sc, sc);
  const box = tornRect(-bx, -by, bx, by * 0.62, seed, 2);
  path(box); X.shadowColor = 'rgba(20,12,5,0.35)'; X.shadowBlur = 5; X.shadowOffsetY = 4; X.fillStyle = bg === 'news' ? NEWS : bg === 'kraft' ? KRAFT : bg; X.fill(); X.shadowColor = 'transparent';
  if (bg === 'news') { X.fillStyle = 'rgba(245,238,220,0.55)'; X.fill(); }
  X.font = font; X.textAlign = 'center'; X.fillStyle = fg; X.fillText(ch, 0, by * 0.45); X.restore();
  return cw + 20;
}
function captions(t) {
  let page = null; for (const p of C.pages) if (t >= p.t) page = p; if (!page) return;
  const size = 70, gap = 30, maxW = 1010, rowH = 100, rows = [];
  const fontOf = s => FONTS[Math.floor(hash(s, 1) * FONTS.length)].replace('80px', `${Math.round(size * rr(s, 2, 0.88, 1.12))}px`);
  page.lines.forEach(([t0, text], li) => {
    let row = { items: [], w: 0 };
    text.split(' ').forEach((w, wi) => {
      const chars = [...w].map((ch, ci) => { const sd = Math.round(page.t * 100 + li * 1000 + wi * 37 + ci); X.font = fontOf(sd); return { ch, sd, cw: X.measureText(ch).width + 12 }; });
      const ww = chars.reduce((a, c) => a + c.cw, 0);
      if (row.items.length && row.w + gap + ww > maxW) { rows.push(row); row = { items: [], w: 0 }; }
      row.w += (row.items.length ? gap : 0) + ww; row.items.push({ w, chars, ww, t0: t0 + wi * 0.08, hot: HOT.has(w) });
    });
    rows.push(row);
  });
  const fit = Math.min(1, 4 / rows.length), y0 = 385 - (rows.length - 1) * rowH * fit / 2;
  rows.forEach((row, ri) => {
    const y = y0 + ri * rowH * fit; let x = (W - row.w * fit) / 2;
    X.save(); X.translate(x, y); X.scale(fit, fit); let cx = 0;
    row.items.forEach(it => { const k = seg(t, it.t0, it.t0 + 0.09);
      if (k > 0) { let lx = cx; it.chars.forEach(c => { ransomLetter(c.ch, lx + c.cw / 2, 0, size, c.sd, it.hot, k); lx += c.cw; }); }
      cx += it.ww + gap; });
    X.restore();
  });
}

const lerpc = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A1 = p(a), B1 = p(b); return '#' + A1.map((v, i) => Math.round(v + (B1[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
function stroke(pts, w, col) { X.save(); X.lineWidth = w; X.strokeStyle = col; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.stroke(); X.restore(); }
function typedCard(text, x, y, w, rot, id, col = CREAM, size = 40, fg = INK) {
  X.save(); X.translate(x, y); X.rotate(rot); cut(tornRect(-w / 2, -34, w / 2, 34, id, 4), col, { rim: 6, dots: col === CREAM ? 0.1 : 0.25, id }); typed(text, 0, size * 0.34, size, fg); X.restore();
}
function arrow(x0, y0, x1, y1, id) { const a = Math.atan2(y1 - y0, x1 - x0); stroke([[x0, y0], [x1 - Math.cos(a) * 22, y1 - Math.sin(a) * 22]], 9, RIM); stroke([[x0, y0], [x1 - Math.cos(a) * 22, y1 - Math.sin(a) * 22]], 5, RED);
  cut([[x1, y1], [x1 - Math.cos(a - 0.45) * 36, y1 - Math.sin(a - 0.45) * 36], [x1 - Math.cos(a + 0.45) * 36, y1 - Math.sin(a + 0.45) * 36]], RED, { rim: 4, shadow: 0, id, jitter: 1 }); }
function stamp(text, x, y, rot, k, id, col = RED) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.rotate(rot); const sc = 1 + 0.5 * (1 - k); X.scale(sc, sc);
  X.font = '900 92px Inter'; const w = X.measureText(text).width + 70; cut(tornRect(-w / 2, -80, w / 2, 60, id, 4), RIM, { rim: 0, id, jitter: 1 });
  X.lineWidth = 9; X.strokeStyle = col; X.strokeRect(-w / 2 + 10, -70, w - 20, 120); typed(text, 0, 22, 92, col, 'center', 'Inter', '900'); X.restore();
}
function handUp(tx, ty, k = 0.8) { X.save(); X.translate(tx, ty); X.rotate(-Math.PI / 2); X.scale(k, k); X.shadowColor = 'rgba(20,12,5,0.4)'; X.shadowBlur = 10; X.shadowOffsetX = 5; X.shadowOffsetY = -7; X.drawImage(A.manicule, -654, -71); X.restore(); }
// ---------------------------------------------------------------- scene sheets
const SHEET = { x0: 40, y0: 650, x1: 1040, y1: 1600 };
function sheet(fill, id, rot = 0, drop = 1) {
  const s = SHEET, pts = tornRect(s.x0, s.y0, s.x1, s.y1, id, 9), cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2;
  X.translate(0, (1 - drop) * 1000); X.translate(cx, cy); X.rotate(rot); X.translate(-cx, -cy);
  cut(pts, fill, { rim: 0, id, jitter: 0, dots: 0 }); return pts;
}
let CURT = 0;
const WARM = '#f2d9b5', COLD = '#aeb9c4', SKINP = '#e8d3b9', BRAINP = '#e8a0a8', BRAIND = '#c97a86', FUS = '#f2c94c', AMY = '#d9473f', STEELC = '#c9ced4', DARKN = '#1f2330', PURPL = '#4a3d5c';
function hair(cx, cy, r, col, longH, id) { if (longH) cut([[cx - r * 0.95, cy - r * 0.2], [cx + r * 0.95, cy - r * 0.2], [cx + r * 1.1, cy + r * 1.7], [cx - r * 1.1, cy + r * 1.7]], col, { rim: 3, shadow: 0, id, jitter: 1 }); }
// a head with features that can fade: k = 1 warm detail, 0 blank
function face(cx, cy, r, k, id, o = {}) {
  const { skin = SKINP, hairC = '#2a1d15', longH = false, smile = 1, wrinkles = false } = o;
  hair(cx, cy, r, hairC, longH, id + 1);
  cut(ell(cx, cy, r * 0.82, r, 0, 6.29, 24), skin, { rim: 4, id, jitter: 1 });
  cut(ell(cx, cy - r * 0.38, r * 0.86, r * 0.62, Math.PI, Math.PI * 2, 14), hairC, { rim: 3, shadow: 0, id: id + 2, jitter: 1 });
  if (k > 0.02) {
    X.save(); X.globalAlpha = k;
    for (const sd of [-1, 1]) { cut(ell(cx + sd * r * 0.32, cy - r * 0.05, r * 0.11, r * 0.15, 0, 6.29, 10), INK, { rim: 0, shadow: 0, id: id + 3 + (sd > 0 ? 1 : 0), jitter: 0 }); stroke([[cx + sd * r * 0.5, cy - r * 0.3], [cx + sd * r * 0.18, cy - r * 0.26]], 3, INK); }
    for (let i = 0; i < 6; i++) cut(ell(cx + (i % 3 - 1) * r * 0.2, cy + r * 0.14 + Math.floor(i / 3) * r * 0.08, r * 0.025, r * 0.025, 0, 6.29, 5), '#a8734c', { rim: 0, shadow: 0, id: id + 10 + i, jitter: 0 });
    X.beginPath(); X.moveTo(cx - r * 0.34 * smile, cy + r * 0.4); X.quadraticCurveTo(cx, cy + r * (0.4 + 0.3 * smile), cx + r * 0.34 * smile, cy + r * 0.4); X.strokeStyle = INK; X.lineWidth = 4; X.lineCap = 'round'; X.stroke();
    if (wrinkles) for (let i = 0; i < 3; i++) stroke([[cx - r * 0.5, cy - r * 0.62 + i * 8], [cx + r * 0.5, cy - r * 0.62 + i * 8]], 2, 'rgba(90,60,40,0.5)');
    X.restore();
  }
}
function person(x, gy, s, id, o = {}) {
  const { cloth = '#4a6a8a', k = 1, longH = false, hairC = '#2a1d15', arms = 'down' } = o;
  X.save(); X.translate(x, gy); X.scale(s, s);
  if (!o.dress) for (const sd of [-1, 1]) cut([[sd * 16 - 10, -108], [sd * 16 + 10, -108], [sd * 18 + 10, -8], [sd * 18 - 10, -8]], '#2a2a33', { rim: 3, shadow: 0, id: id + 1 + (sd > 0 ? 1 : 0), jitter: 1 });
  cut(o.dress ? [[-38, -250], [38, -250], [70, -8], [-70, -8]] : [[-40, -252], [40, -252], [46, -104], [-46, -104]], cloth, { rim: 4, dots: 0.2, id: id + 5, jitter: 1 });
  for (const sd of [-1, 1]) cut(arms === 'up' ? [[sd * 38, -246], [sd * 54, -240], [sd * 62, -310], [sd * 46, -316]] : [[sd * 40, -246], [sd * 56, -244], [sd * 62, -150], [sd * 46, -146]], cloth, { rim: 3, dots: 0.2, id: id + 7 + (sd > 0 ? 1 : 0), jitter: 1 });
  face(0, -292, 34, k, id + 20, { longH, hairC, wrinkles: o.wrinkles, skin: o.skin });
  X.restore();
}
function dog(x, gy, s, id, k = 1) {
  const wag = Math.sin(CURT * 9) * 0.35; X.save(); X.translate(x, gy); X.scale(s, s);
  X.save(); X.translate(70, -70); X.rotate(-0.6 + wag); cut([[0, -6], [60, -4], [62, 6], [0, 8]], '#b98a5a', { rim: 3, shadow: 0, id: id + 1, jitter: 1 }); X.restore();
  for (const lx of [-50, -20, 36, 62]) cut([[lx - 8, -50], [lx + 8, -50], [lx + 8, 0], [lx - 8, 0]], '#a87a4a', { rim: 3, shadow: 0, id: id + 2 + lx, jitter: 1 });
  cut(ell(0, -72, 86, 40, 0, 6.29, 20), '#b98a5a', { rim: 5, dots: 0.25, id: id + 10, jitter: 1 });
  cut(ell(-76, -104, 36, 32, 0, 6.29, 16), '#b98a5a', { rim: 5, dots: 0.25, id: id + 11, jitter: 1 });
  cut([[-90, -128], [-72, -140], [-58, -110]], '#8a5a30', { rim: 3, shadow: 0, id: id + 12, jitter: 1 });
  cut(ell(-100, -96, 20, 14, 0, 6.29, 12), '#e8d0a8', { rim: 3, shadow: 0, id: id + 13, jitter: 1 }); cut(ell(-114, -100, 5, 4, 0, 6.29, 8), INK, { rim: 0, shadow: 0, id: id + 14, jitter: 0 });
  X.save(); X.globalAlpha = k; cut(ell(-84, -112, 4.5, 4.5, 0, 6.29, 8), INK, { rim: 0, shadow: 0, id: id + 15, jitter: 0 }); X.restore();
  X.restore();
}
function heart(x, y, r, col, id, glow = 0) {
  if (glow > 0) { X.save(); X.globalAlpha = 0.3 * glow; X.fillStyle = '#ffd27a'; X.beginPath(); X.arc(x, y, r * 2.2, 0, 7); X.fill(); X.restore(); }
  const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; pts.push([x + 16 * Math.pow(Math.sin(a), 3) * r / 16, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r / 16]); }
  cut(pts, col, { rim: 4, id, jitter: 1 });
}
// side-view brain with the two regions; wire state: 0 whole, 1 cut. t drives signal beads.
function brain(cx, cy, s, id, o = {}) {
  const { sig = 0, cutK = 0, fusK = 1, amyK = 1, auditory = 0 } = o;
  X.save(); X.translate(cx, cy); X.scale(s, s);
  cut([[-20, 120], [30, 120], [40, 220], [-10, 220]], BRAIND, { rim: 4, shadow: 0, id: id + 1, jitter: 1 });
  cut(ell(-140, 100, 80, 50, 0, 6.29, 20), BRAIND, { rim: 4, dots: 0.25, id: id + 2, jitter: 1 });
  const outline = []; for (let i = 0; i <= 56; i++) { const a = i / 56 * 6.2832, bump = 1 + 0.045 * Math.sin(a * 7) + 0.03 * Math.sin(a * 11); outline.push([Math.cos(a) * 240 * bump, Math.sin(a) * 160 * bump]); }
  cut(outline, BRAINP, { rim: 6, dots: 0.22, id: id + 3, jitter: 1 });
  for (let i = 0; i < 9; i++) { const ang = i / 9 * 6.28, r0 = 70 + (i % 3) * 25; X.beginPath(); X.arc(Math.cos(ang) * 60, Math.sin(ang) * 40, r0 * 0.7, ang, ang + 1.4); X.strokeStyle = 'rgba(150,70,86,0.55)'; X.lineWidth = 3; X.stroke(); }
  // regions
  X.save(); X.globalAlpha = fusK; cut(ell(-110, 60, 56, 30, 0, 6.29, 16), FUS, { rim: 4, dots: 0.15, shadow: 0, id: id + 4, jitter: 1 }); X.restore();
  X.save(); X.globalAlpha = amyK; cut(ell(40, 38, 32, 24, 0, 6.29, 14), AMY, { rim: 4, dots: 0.15, shadow: 0, id: id + 5, jitter: 1 }); X.restore();
  // wire between them (a yarn), cut in the middle if cutK > 0
  const a = [-70, 58], b = [14, 40];
  const pt = u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 26];
  const segs = cutK > 0.5 ? [[0, 0.44], [0.56, 1]] : [[0, 1]];
  for (const [u0, u1] of segs) { const pts = []; for (let i = 0; i <= 14; i++) pts.push(pt(lerp(u0, u1, i / 14))); stroke(pts, 9, RIM); stroke(pts, 5, cutK > 0.5 ? '#8a8a8a' : RED); }
  if (cutK <= 0.5) for (let i = 0; i < 4; i++) { const u = ((sig * 0.6 + i / 4) % 1); const [px, py] = pt(u); cut(ell(px, py, 7, 7, 0, 6.29, 8), '#fff3b0', { rim: 2, shadow: 0, id: id + 10 + i, jitter: 0 }); }
  if (auditory > 0) { stroke([[-200, 10], [-120, -30], [-40, 8], [20, 34]], 8, RIM); stroke([[-200, 10], [-120, -30], [-40, 8], [20, 34]], 4, '#5ac8fa'); for (let i = 0; i < 4; i++) { const u = ((auditory * 0.8 + i / 4) % 1), px = lerp(-200, 20, u), py = lerp(10, 34, u) - Math.sin(u * 3.14) * 40; cut(ell(px, py, 6, 6, 0, 6.29, 8), '#bff0ff', { rim: 2, shadow: 0, id: id + 20 + i, jitter: 0 }); } }
  X.restore();
}
function scissorsP(x, y, s, ang, open, id) {
  for (const sd of [-1, 1]) { X.save(); X.translate(x, y); X.rotate(ang + sd * open); X.scale(s, s);
    cut([[0, -6], [150, -2], [166, 0], [150, 3], [0, 6]], STEELC, { rim: 3, dots: 0.1, id: id + (sd > 0 ? 1 : 2), jitter: 0 });
    cut(ell(-34, sd * 6, 24, 16, 0, 6.29, 14), RED, { rim: 3, dots: 0.15, shadow: 0, id: id + 3 + (sd > 0 ? 1 : 0), jitter: 0 }); X.restore(); }
  cut(ell(x, y, 8 * s, 8 * s, 0, 6.29, 8), '#4a4a52', { rim: 2, shadow: 0, id: id + 5, jitter: 0 });
}
function phone(x, y, s, id, ring = 0) {
  X.save(); X.translate(x, y); X.rotate(-0.5 + Math.sin(CURT * 30) * 0.05 * ring); X.scale(s, s);
  cut([[-90, -26], [90, -26], [100, 10], [60, 22], [50, 0], [-50, 0], [-60, 22], [-100, 10]], DARKN, { rim: 5, dots: 0.2, id, jitter: 1 });
  cut(ell(-86, 12, 20, 16, 0, 6.29, 10), '#3a3f55', { rim: 3, shadow: 0, id: id + 1, jitter: 1 }); cut(ell(86, 12, 20, 16, 0, 6.29, 10), '#3a3f55', { rim: 3, shadow: 0, id: id + 2, jitter: 1 });
  X.restore();
}
function bubbleT(x, y, w, h, text, id, tail = 0, col = RIM) {
  cut(ell(x, y, w, h, 0, 6.29, 24), col, { rim: 6, id, jitter: 1 }); cut([[x - 40 + tail, y + h - 10], [x - 10 + tail, y + h - 10], [x - 60 + tail * 1.4, y + h + 50]], col, { rim: 4, shadow: 0, id: id + 1, jitter: 1 });
  typed(text, x, y + 12, 34, INK, 'center', 'Inter', '900');
}
function houseC(x, base, w, h, id, col = '#d9c9a0') { cut([[x, base], [x, base - h], [x + w, base - h], [x + w, base]], col, { rim: 5, dots: 0.15, id, jitter: 1 }); cut([[x - 16, base - h + 4], [x + w / 2, base - h - w * 0.5], [x + w + 16, base - h + 4]], '#a8473a', { rim: 5, dots: 0.3, id: id + 1, jitter: 1 }); cut([[x + w * 0.4, base], [x + w * 0.4, base - h * 0.5], [x + w * 0.64, base - h * 0.5], [x + w * 0.64, base]], '#6b3a22', { rim: 3, shadow: 0, id: id + 2, jitter: 1 }); }

