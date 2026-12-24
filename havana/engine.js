// Canvas helpers and small animated props shared by every shot.
const W = 1080, H = 1920, DUR = 120, TAU = Math.PI * 2;
const cv = document.getElementById('c'), main = cv.getContext('2d');
let x = main;                       // drawing target; group() swaps it to draw a figure off screen
const fr = v => v - Math.floor(v), hs = n => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);

// ---------- helpers ----------
function grad(y0, y1, stops){ const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
function fill(style, a = 0, b = 0, w = W, h = H){ x.fillStyle = style; x.fillRect(a, b, w, h); }
function glow(cx, cy, r, rgb, a){ const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
function oval(cx, cy, rx, ry, col, rot = 0){ x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.fill(); }
function poly(pts, col){ x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); }
function ridge(base, amp, seed, col, drift = 0, rough = 1){
  x.fillStyle = col; x.beginPath(); x.moveTo(-200, base + 70);
  for (let n = Math.floor((drift - 200) / 14); n * 14 - drift <= W + 214; n++){
    const u = n * 14 * .0041;
    const h = amp * (.55 + .3 * Math.sin(u * 1.3 + seed) + .15 * Math.sin(u * 3.1 + seed * 2)) + hs(n + seed * 99) * 16 * rough;
    x.lineTo(n * 14 - drift, base - h);
  }
  x.lineTo(W + 200, base + 70); x.lineTo(-200, base + 70); x.fill();   // overlap the layer below, so no sky slivers
}
function mist(y, T, a, speed, seed, rgb = '200,214,220'){
  for (let i = 0; i < 6; i++){
    const px = fr(hs(seed + i) + T * speed / 1800) * 1900 - 400, py = y + (hs(seed + i + 9) - .5) * 90;
    x.save(); x.translate(px, py); x.scale(1, .2); glow(0, 0, 420, rgb, a); x.restore();
  }
}
function leaf(cx, cy, len, ang, col){
  x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0);
  x.quadraticCurveTo(len * .5, -len * .28, len, 0); x.quadraticCurveTo(len * .5, len * .28, 0, 0); x.fill(); x.restore();
}
function jungleFrame(T, col, s = 1){
  for (let i = 0; i < 70; i++){
    const side = i % 2 ? 1 : -1, bx = side > 0 ? W + 40 : -40, by = hs(i) * 1920, sway = Math.sin(T * .7 + i) * .05;
    if (by > 500 && by < 1100 && hs(i + 2) > .35) continue;
    leaf(bx, by, (130 + hs(i + 5) * 220) * s, (side > 0 ? Math.PI : 0) + (hs(i + 7) - .5) * 1.5 + sway, col);
  }
}
function flame(cx, cy, s, T, seed, core = true){
  const f = Math.sin(T * 11 + seed) * .12 + Math.sin(T * 23 + seed * 3) * .08;
  glow(cx, cy - 20 * s, 130 * s, '255,150,50', .32 + f * .25);
  x.fillStyle = '#ff8a1f'; x.beginPath(); x.moveTo(cx - 13 * s, cy);
  x.quadraticCurveTo(cx - 16 * s, cy - 26 * s, cx + f * 40 * s, cy - (58 + f * 60) * s); x.quadraticCurveTo(cx + 16 * s, cy - 26 * s, cx + 13 * s, cy); x.quadraticCurveTo(cx, cy + 10 * s, cx - 13 * s, cy); x.fill();
  if (core) oval(cx, cy - 9 * s, 6 * s, 14 * s, '#fff1b8');
}
function candle(cx, base, h, w, red, T, seed){
  const g = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  (red ? ['#4a0c0c', '#b3281e', '#3a0808'] : ['#8c8270', '#eee4c9', '#6e6654']).forEach((c, i) => g.addColorStop(i / 2, c));
  fill(g, cx - w / 2, base - h, w, h); oval(cx, base - h, w / 2, w * .16, red ? '#c9443a' : '#fff6dd');
  oval(cx - w * .25, base - h + 24, w * .1, 26, red ? '#b3281e' : '#eee4c9');
  flame(cx, base - h - 6, w / 46, T, seed);
}
function smoke(cx, cy, T, n, a, spread, seed, rgb = '205,205,200'){
  for (let i = 0; i < n; i++){
    const p = fr(hs(seed + i) + T * (.045 + hs(seed + i + 3) * .03));
    glow(cx + Math.sin(p * 6 + i + T * .3) * spread * p + (hs(i + seed) - .5) * 60, cy - p * 900, 40 + p * 230, rgb, a * Math.sin(p * Math.PI));
  }
}
function water(y0, T, top, bot, shine, shineX){
  fill(grad(y0, H, [[0, top], [1, bot]]), 0, y0, W, H - y0);
  for (let i = 0; i < 150; i++){
    const p = hs(i), py = y0 + p * p * (H - y0), w = 14 + p * 120, px = fr(hs(i + 4) + T * (.004 + p * .008)) * (W + 320) - 200;
    x.fillStyle = `rgba(${shine},${.07 + .09 * Math.sin(T * 1.6 + i)})`; x.fillRect(px, py + Math.sin(T + i) * 3, w, 2 + p * 3);
  }
  if (shineX !== undefined) for (let i = 0; i < 46; i++){
    const p = i / 46, py = y0 + 8 + p * 760, w = (30 + p * 200) * (.4 + .6 * hs(i)) * (1 + .2 * Math.sin(T * 2 + i));
    x.fillStyle = `rgba(${shine},${.42 * (1 - p) * clamp((i - 2) / 6)})`; x.fillRect(shineX - w / 2 + Math.sin(T * 1.4 + i * 2) * 14, py, w, 5);
  }
}


// draw a figure off screen first, so a see-through ghost has no overlapping seams
const layer = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
function group(alpha, fn, blur = 0){
  if (alpha <= .004) return; const back = x;
  layer.setTransform(1, 0, 0, 1, 0, 0); layer.clearRect(0, 0, W, H); layer.setTransform(back.getTransform());
  x = layer; layer.save(); fn(); layer.restore(); x = back;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = alpha; if (blur) x.filter = `blur(${blur}px)`; x.drawImage(layer.canvas, 0, 0); x.restore();
}
function mixc(a, b, k){ const n = c => parseInt(c.slice(1), 16), A = n(a), B = n(b); k = clamp(k); return '#' + [16, 8, 0].map(s => Math.round(lerp(A >> s & 255, B >> s & 255, k)).toString(16).padStart(2, '0')).join(''); }

// ---------- props and creatures ----------
function cam(z, cx = 540, cy = 960, dx = 0, dy = 0){ x.translate(cx + dx, cy + dy); x.scale(z, z); x.translate(-cx, -cy); }
function line(pts, col, w){ x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
function words(text, px, py, font, col, a = 1, blur = 18){ x.save(); x.globalAlpha = a; x.font = font; x.textAlign = 'center'; x.shadowColor = '#000'; x.shadowBlur = blur; x.fillStyle = col; x.fillText(text, px, py); x.restore(); }
function stars(T, n, ymax, seed = 0){ for (let i = 0; i < n; i++) oval(hs(i + seed) * W, hs(i + seed + 1) * ymax, 1.9, 1.9, `rgba(235,240,255,${.2 + .6 * hs(i + 2) * (.65 + .35 * Math.sin(T * 2.4 + i))})`); }
function bird(px, py, s, T, seed, col = '#0b141c'){
  const f = Math.sin(T * 7.5 + seed * 2) * 18 * s;
  x.strokeStyle = col; x.lineWidth = 5 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - 30 * s, py - f); x.quadraticCurveTo(px - 12 * s, py - f * .3 - 8 * s, px, py); x.quadraticCurveTo(px + 12 * s, py - f * .3 - 8 * s, px + 30 * s, py - f); x.stroke();
  oval(px, py + 2 * s, 7 * s, 4 * s, col);
}
function butterfly(px, py, T, seed, col){
  const f = Math.abs(Math.sin(T * 11 + seed)); x.save(); x.translate(px + Math.sin(T * 1.3 + seed) * 60, py + Math.sin(T * 2.1 + seed * 3) * 40); x.rotate(Math.sin(T + seed) * .5);
  [-1, 1].forEach(d => { oval(d * 13 * f, -6, 14 * f + 1, 12, col, d * .5); oval(d * 9 * f, 9, 9 * f + 1, 9, col, -d * .4); }); oval(0, 0, 3, 13, '#150c05'); x.restore();
}
function moth(cx, cy, T, seed){ const a = T * (2 + hs(seed)) + seed, r = 40 + hs(seed + 1) * 70; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a * 1.7) * r * .6; oval(px, py, 8 * Math.abs(Math.sin(T * 23 + seed)) + 2, 4, 'rgba(225,205,160,.85)', a); }
function fireflies(T, n, x0, y0, w, h, seed = 0){
  for (let i = 0; i < n; i++){ const px = x0 + hs(i + seed) * w + Math.sin(T * .7 + i) * 40, py = y0 + hs(i + seed + 7) * h + Math.cos(T * .9 + i * 2) * 30, a = Math.max(0, Math.sin(T * 2 + i * 1.9));
    glow(px, py, 18, '215,255,130', a * .8); oval(px, py, 2.6, 2.6, `rgba(240,255,190,${a})`); }
}
function falling(T, n, col, size, seed = 0, speed = 1){
  for (let i = 0; i < n; i++){ const p = fr(hs(i + seed) + T * (.05 + hs(i + 3) * .05) * speed); leaf(hs(i + seed + 1) * W + Math.sin(T * 1.4 + i) * 50, -80 + p * 2000, size * (.6 + hs(i + 2)), T * (1 + hs(i)) + i, col); }
}
function motes(T, n, seed, rgb = '255,225,170'){ for (let i = 0; i < n; i++){ const px = fr(hs(i + seed) + T * .008 * (1 + hs(i))) * W, py = fr(hs(i + seed + 5) - T * .012 * (1 + hs(i + 2))) * 1500; oval(px, py, 2.4, 2.4, `rgba(${rgb},${.25 + .25 * Math.sin(T * 2 + i)})`); } }
function bats(T, n, cx, cy, spread, col = '#050308'){
  for (let i = 0; i < n; i++){ const p = fr(hs(i + 70) + T * (.11 + hs(i) * .08)), px = cx - spread + p * spread * 2, py = cy + Math.sin(p * 9 + i) * 90 + (hs(i + 9) - .5) * 260, f = Math.sin(T * 14 + i) * 16, s = .7 + hs(i + 4) * .8;
    x.save(); x.translate(px, py); x.scale(s, s); poly([[0, -4], [-14, -14 - f], [-44, -6 - f], [-30, 0 - f * .4], [-22, 8], [-10, 2], [0, 12], [10, 2], [22, 8], [30, 0 - f * .4], [44, -6 - f], [14, -14 - f]], col); x.restore(); }
}
function palm(px, base, h, T, col, seed = 0){
  const sw = Math.sin(T * .8 + seed) * h * .025, tx = px + sw + h * .08 * (hs(seed) - .5) * 4;
  x.strokeStyle = col; x.lineWidth = Math.max(3, h * .045); x.lineCap = 'round'; x.beginPath(); x.moveTo(px, base); x.quadraticCurveTo(px, base - h * .6, tx, base - h); x.stroke();
  for (let i = 0; i < 7; i++){ const a = -Math.PI + i * Math.PI / 6 + Math.sin(T * 1.1 + i + seed) * .07; leaf(tx, base - h, h * .48, a + (a < -Math.PI / 2 ? -.25 : .25), col); }
}
function canopy(px, py, r, col, seed){ for (let i = 0; i < 9; i++) oval(px + (hs(seed + i) - .5) * r * 2, py + (hs(seed + i + 1) - .5) * r * .9, r * (.45 + hs(seed + i + 2) * .4), r * (.4 + hs(seed + i + 3) * .35), col); }

// a simple face for people seen in daylight
function face(o, T, seed){
  if (o.robe){ x.fillStyle = o.hair; x.beginPath(); x.moveTo(-30, -312); x.quadraticCurveTo(-46, -262, -34, -232); x.lineTo(30, -236); x.quadraticCurveTo(40, -270, 30, -312); x.fill(); }
  fill(o.skin, -9, -272, 18, 20); oval(4, -295, 25, 30, o.skin); const e = fr(T * .31 + seed * .37) < .035 ? .6 : 3.6;
  [-5, 15].forEach(a => { oval(a, -299, 3, e, '#1c1214'); line([[a - 5, -308], [a + 4, -309]], o.hair, 2.5); }); line([[6, -297], [9, -288], [5, -287]], 'rgba(60,20,10,.45)', 2);
  x.strokeStyle = 'rgba(110,30,30,.85)'; x.lineWidth = 2.6; x.beginPath(); x.arc(5, -284, 8, .35, 2.8); x.stroke();
}
// articulated silhouette; feet at (px, base), about 330*s tall
function person(px, base, s, T, seed, o = {}){
  const col = o.col || '#0a0708', pace = o.pace || 6, step = o.walk ? Math.sin(T * pace + seed) * (o.stride || 1) : 0;
  x.save(); x.translate(px, base); x.scale(s * (o.dir || 1), s); x.rotate((o.lean || 0) + (o.walk ? 0 : Math.sin(T * 1.1 + seed) * (o.sway === undefined ? .025 : o.sway)));
  if (o.sit){ x.translate(0, 70); oval(0, -90, 92, 32, col); }
  else if (!o.robe) [-1, 1].forEach(d => line([[d * 16, -150], [d * 16 + d * step * 26, -76], [d * 16 + d * step * 46, -6 - Math.max(0, d * step) * 10]], col, 24));
  const hem = o.robe ? 0 : o.sit ? -92 : -140, bob = o.walk ? -Math.abs(Math.cos(T * pace + seed)) * 7 * (o.stride || 1) : 0;
  x.translate(0, bob);
  x.fillStyle = col; x.beginPath(); x.moveTo(-(o.robe ? 72 : 42), hem); x.quadraticCurveTo(-48, -215, -36, -258); x.quadraticCurveTo(0, -280, 36, -258); x.quadraticCurveTo(48, -215, o.robe ? 72 : 42, hem); x.closePath(); x.fill();
  if (o.rim){ x.save(); x.clip(); x.strokeStyle = o.rim; x.lineWidth = 5; x.stroke(); x.restore(); }
  const hands = o.hands || [[-44 - step * 20, -142], [44 + step * 20, -142]];
  hands.forEach(([hx, hy], n) => { const d = n ? 1 : -1; line([[d * 32, -250], [(d * 32 + hx) / 2 + d * 16, (-250 + hy) / 2 + 14], [hx, hy]], col, 20); oval(hx, hy, 11, 11, o.skin || col); });
  oval(0, -300, 31, 38, o.hair || col); if (o.skin) face(o, T, seed); if (o.rim && !o.hat){ x.strokeStyle = o.rim; x.lineWidth = 2; x.beginPath(); x.ellipse(0, -300, 30, 37, 0, -.9, .7); x.stroke(); }
  const hat = o.hat;
  if (hat === 'sombrero'){ oval(0, -326, 78, 15, col); oval(0, -346, 30, 26, col); }
  if (hat === 'hood'){ x.fillStyle = col; x.beginPath(); x.moveTo(-50, -246); x.quadraticCurveTo(-58, -356, 0, -364); x.quadraticCurveTo(58, -356, 50, -246); x.fill(); }
  if (hat === 'shawl'){ x.fillStyle = o.cloth || col; x.beginPath(); x.moveTo(-70, -205); x.quadraticCurveTo(-42, -352, 0, -346); x.quadraticCurveTo(42, -352, 70, -205); x.quadraticCurveTo(0, -250, -70, -205); x.fill(); oval(4, -297, 23, 28, '#1a1210'); }
  if (hat === 'cap'){ oval(0, -328, 34, 16, col); line([[10, -322], [52, -318]], col, 9); }
  const [rx, ry] = hands[1];
  if (o.hold === 'case'){ fill('#3a2314', rx - 34, ry + 6, 78, 56); line([[rx - 12, ry + 8], [rx, ry - 4], [rx + 12, ry + 8]], '#3a2314', 7); }
  if (o.hold === 'staff') line([[rx + 6, ry - 120], [rx + 14, 0 - bob]], '#4a3020', 11);
  if (o.hold === 'candle'){ fill('#e8dcc0', rx - 7, ry - 40, 14, 40); flame(rx, ry - 44, .75, T, seed, true); }
  if (o.hold === 'torch'){ line([[rx, ry + 30], [rx + 10, ry - 70]], '#4a2c18', 12); flame(rx + 11, ry - 76, 1.3, T, seed, false); }
  if (o.hold === 'branch') for (let i = 0; i < 11; i++) leaf(rx, ry, 92, (o.aim === undefined ? -1.6 : o.aim) - .55 + i * .11 + Math.sin(T * 5 + i) * .07, o.leaf || (i % 2 ? '#31451f' : '#1f2e14'));
  x.restore();
}

