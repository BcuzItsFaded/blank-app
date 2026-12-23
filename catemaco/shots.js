// Every shot of the film. Each is shotName(T, k, t): T = film time, k = 0..1 through the shot, t = seconds into it.
// Shared helpers (fill, glow, oval, poly, ridge, mist, leaf, flame, candle, smoke, water) live in scene.html.
// Keep important picture above y = 1480: captions sit below that.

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

// articulated silhouette; feet at (px, base), about 330*s tall
function person(px, base, s, T, seed, o = {}){
  const col = o.col || '#0a0708', step = o.walk ? Math.sin(T * 6 + seed) : 0;
  x.save(); x.translate(px, base); x.scale(s * (o.dir || 1), s); x.rotate((o.lean || 0) + (o.walk ? 0 : Math.sin(T * 1.1 + seed) * (o.sway === undefined ? .025 : o.sway)));
  if (o.sit){ x.translate(0, 70); oval(0, -90, 92, 32, col); }
  else if (!o.robe) [-1, 1].forEach(d => line([[d * 16, -150], [d * 16 + d * step * 26, -76], [d * 16 + d * step * 46, -6 - Math.max(0, d * step) * 10]], col, 24));
  const hem = o.robe ? 0 : o.sit ? -92 : -140, bob = o.walk ? -Math.abs(Math.cos(T * 6 + seed)) * 7 : 0;
  x.translate(0, bob);
  x.fillStyle = col; x.beginPath(); x.moveTo(-(o.robe ? 72 : 42), hem); x.quadraticCurveTo(-48, -215, -36, -258); x.quadraticCurveTo(0, -280, 36, -258); x.quadraticCurveTo(48, -215, o.robe ? 72 : 42, hem); x.closePath(); x.fill();
  if (o.rim){ x.save(); x.clip(); x.strokeStyle = o.rim; x.lineWidth = 5; x.stroke(); x.restore(); }
  const hands = o.hands || [[-44 - step * 20, -142], [44 + step * 20, -142]];
  hands.forEach(([hx, hy], n) => { const d = n ? 1 : -1; line([[d * 32, -250], [(d * 32 + hx) / 2 + d * 16, (-250 + hy) / 2 + 14], [hx, hy]], col, 20); oval(hx, hy, 11, 11, col); });
  oval(0, -300, 31, 38, col); if (o.rim && !o.hat){ x.strokeStyle = o.rim; x.lineWidth = 2; x.beginPath(); x.ellipse(0, -300, 30, 37, 0, -.9, .7); x.stroke(); }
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

// layered, readable flames
function tongue(px, base, w, h, sway, col){
  x.fillStyle = col; x.beginPath(); x.moveTo(px - w / 2, base);
  x.bezierCurveTo(px - w * .7, base - h * .35, px + sway * .2 - w * .1, base - h * .58, px + sway, base - h);
  x.bezierCurveTo(px + sway * .3 + w * .22, base - h * .55, px + w * .72, base - h * .32, px + w / 2, base); x.quadraticCurveTo(px, base + w * .2, px - w / 2, base); x.fill();
}
function bigFire(px, base, s, T, seed){
  x.save(); x.translate(px, base); x.scale(s, s);
  glow(0, -130, 520, '255,110,25', .34 + .05 * Math.sin(T * 9 + seed));
  [[-.42, 0], [.42, 0], [0, 12]].forEach(([a, dy]) => { x.save(); x.translate(0, dy); x.rotate(a); fill('#24120a', -150, -18, 300, 36); oval(150, 0, 12, 18, '#c8520f'); oval(-150, 0, 12, 18, '#c8520f'); x.restore(); });
  [['#a51f08', 1, 7, 0], ['#f05a0a', .76, 5, 1], ['#ffa61a', .52, 4, 2], ['#ffe58a', .28, 3, 3]].forEach(([col, size, n, l]) => {
    for (let i = 0; i < n; i++){ const off = (i - (n - 1) / 2) * 36 * size + Math.sin(T * 3 + i + l) * 7, mid = 1 - Math.abs(i - (n - 1) / 2) / n;
      const h = 330 * size * (.45 + mid) * (.78 + .22 * Math.sin(T * (7 + l) + i * 2.3 + seed)); tongue(off, -2, 100 * size + 14, h, Math.sin(T * (4.5 + l * .7) + i * 1.7 + seed) * 44 * size, col); }
  });
  for (let i = 0; i < 6; i++){ const p = fr(T * (.8 + hs(i) * .4) + hs(i + seed)); tongue((hs(i + 4) - .5) * 130, -190 - p * 260, 26 * (1 - p), 62 * (1 - p), Math.sin(T * 6 + i) * 18, `rgba(255,130,20,${1 - p})`); }
  for (let i = 0; i < 40; i++){ const p = fr(hs(seed + i) + T * (.22 + hs(i) * .25)); oval((hs(i + seed) - .5) * 190 + Math.sin(p * 9 + i) * 60, -80 - p * 720, 3.6, 5, `rgba(255,${170 + 60 * hs(i) | 0},90,${1 - p})`); }
  x.restore();
}

// ---------- 1. gliding over the lake ----------
function shotLake(T, k, t){
  fill(grad(0, 1000, [[0, '#0d1a2b'], [.55, '#415a6e'], [1, '#d39270']]));
  stars(T, 50, 420);
  mist(360, T, .3, 26, 71, '232,180,160'); mist(560, T, .22, 40, 81, '245,200,170');
  glow(700, 900, 520, '255,180,120', .5); oval(742, 872 + k * 40, 54, 54, '#ffd9a6');
  x.save(); cam(1.04 + k * .2, 540, 1000, 0, k * 80);
  ridge(1010, 330, 2, '#4a6070', k * 120, .3);
  poly([[60, 1030], [400, 575], [432, 558], [478, 590], [520, 566], [566, 560], [950, 1030]], '#2c4451');
  poly([[432, 558], [478, 590], [520, 566], [566, 560], [760, 800], [590, 700], [540, 640], [500, 720], [470, 640]], '#385563');
  mist(830, T, .36, 22, 3);
  ridge(1030, 200, 5, '#1f3a37', k * 210);
  ridge(1055, 100, 8, '#10251f', k * 300);
  // lakeside town with its church and twinkling windows
  for (let i = 0; i < 17; i++){ const hx = 90 + i * 25 - k * 80, h = 22 + hs(i) * 26; fill('#0c1d19', hx, 1046 - h, 22, h + 8); poly([[hx - 3, 1047 - h], [hx + 11, 1032 - h], [hx + 25, 1047 - h]], '#0c1d19');
    if (Math.sin(T * 1.7 + i * 2.6) > -.6){ fill('#ffc978', hx + 7, 1052 - h, 7, 8); glow(hx + 10, 1056 - h, 22, '255,190,110', .5); } }
  fill('#0c1d19', 296 - k * 80, 962, 30, 90); poly([[292 - k * 80, 964], [311 - k * 80, 932], [330 - k * 80, 964]], '#0c1d19'); line([[311 - k * 80, 934], [311 - k * 80, 912]], '#0c1d19', 4); line([[303 - k * 80, 920], [319 - k * 80, 920]], '#0c1d19', 4);
  water(1052, T, '#5c7488', '#071019', '255,200,160', 742);
  // wooded island with palms and its reflection
  const ix = 640 - k * 170;
  oval(ix, 1228, 250, 26, '#07180f'); canopy(ix, 1195, 70, '#0a2016', 3); canopy(ix - 130, 1210, 45, '#0a2016', 9); canopy(ix + 140, 1212, 50, '#0a2016', 15);
  palm(ix - 60, 1190, 130, T, '#07180f', 1); palm(ix + 50, 1185, 165, T, '#07180f', 4);
  for (let j = 0; j < 7; j++) fill(`rgba(5,18,14,${.5 - j * .06})`, ix - 230 + j * 18 + Math.sin(T * 2 + j) * 12, 1246 + j * 13, 460 - j * 36, 7);
  // fisherman paddling across
  const bx = 960 - t * 46, by = 1340; x.save(); x.translate(bx, by);
  x.fillStyle = '#05100f'; x.beginPath(); x.moveTo(-90, -12); x.quadraticCurveTo(0, 30, 96, -16); x.quadraticCurveTo(0, 2, -90, -12); x.fill();
  const row = Math.sin(T * 2.6); person(8, 24, .28, T, 2, { sit: true, hat: 'sombrero', col: '#05100f', hands: [[-60 - row * 40, -190], [-30 - row * 40, -160]] });
  line([[-8 - row * 11, -40], [-44 - row * 26, 22]], '#05100f', 6); x.restore();
  for (let i = 0; i < 4; i++){ x.strokeStyle = `rgba(230,220,210,${.28 - i * .06})`; x.lineWidth = 3; x.beginPath(); x.moveTo(bx + 80 + i * 44, by + 4 - i * 5); x.quadraticCurveTo(bx + 130 + i * 52, by + 10, bx + 80 + i * 44, by + 22 + i * 7); x.stroke(); }
  mist(1070, T, .42, 34, 11); mist(1400, T, .18, 52, 21);
  x.restore();
  for (let i = 0; i < 9; i++) bird(-60 + t * 105 - Math.abs(i - 4) * 52 + i * 8, 640 + (i - 4) * 34 - t * 10, 1.05 - Math.abs(i - 4) * .08, T, i);
  // rainforest canopy sliding past underneath the camera
  for (let i = 0; i < 40; i++){ const p = fr(hs(i + 30) + t * .085), side = i % 2 ? 1 : -1;
    canopy(540 + side * (270 + p * 520 + hs(i) * 150), 1450 + p * p * 620, 34 + p * p * 170, ['#04110c', '#06170f', '#092015'][i % 3], i * 5); }
}

// ---------- 2. politicians, farmers, celebrities, desperate strangers ----------
function shotRoad(T, k, t){
  fill(grad(0, 1250, [[0, '#1b1c3c'], [.55, '#83506a'], [1, '#f0a066']]));
  stars(T, 30, 350); glow(860, 900, 500, '255,170,90', .5); oval(860, 960 + k * 40, 66, 66, '#ffd08a');
  ridge(1040, 320, 4, '#4a3552', t * 14, .4); ridge(1110, 210, 7, '#2e2539', t * 30);
  for (let i = 0; i < 22; i++){ const hx = fr(i / 22 - t * .025) * 1300 - 100, h = 34 + hs(i) * 50; fill('#1c1524', hx, 1110 - h, 42, h + 20); poly([[hx - 5, 1111 - h], [hx + 21, 1086 - h], [hx + 47, 1111 - h]], '#1c1524'); if (hs(i + 3) > .35){ fill('#ffca7a', hx + 13, 1122 - h, 12, 14); glow(hx + 19, 1128 - h, 34, '255,190,110', .45); } }
  fill(grad(1125, H, [[0, '#4a2e30'], [.2, '#2a1b1d'], [1, '#090607']]), 0, 1125, W, H - 1125);
  for (let i = 0; i < 4; i++){ const px = fr(i / 4 - t * .09) * 1500 - 200; line([[px, 1300], [px, 620]], '#140d12', 16); line([[px - 70, 660], [px + 70, 660]], '#140d12', 10); line([[px - 66, 660], [px + 320, 700], [px + 700, 660]], 'rgba(20,13,18,.7)', 3); }
  for (let i = 0; i < 30; i++){ const px = fr(hs(i) - t * .16) * 1200 - 60; oval(px, 1400 + hs(i + 1) * 360, 8 + hs(i + 2) * 22, 5 + hs(i + 3) * 8, 'rgba(0,0,0,.35)'); }
  const march = -55 + t * 18, rim = 'rgba(255,170,110,.75)';
  person(870 + march, 1425, 1.7, T, 0, { walk: true, hat: 'shawl', cloth: '#1a0f12', lean: .12, hold: 'candle', hands: [[30, -185], [62, -196]], rim });
  person(645 + march, 1440, 1.78, T, 1.6, { walk: true, rim, hands: [[-46, -140], [48, -150]] });
  x.save(); x.translate(645 + march, 1440); x.scale(1.78, 1.78); fill('#05040a', -22, -310, 19, 10); fill('#05040a', 3, -310, 19, 10); line([[-3, -306], [3, -306]], '#05040a', 3); line([[-12, -312], [-2, -311]], '#fff', 1.5); x.restore();
  [[0, -20, 880], [1.1, 210, 760], [2.3, -60, 640]].forEach(([at, ox, fy]) => { const p = fr((t + at) / 1.9) * 1.9; if (p < .16){ glow(645 + march + ox * 1.6, fy + 120, 190 * (1 - p / .16) + 20, '255,255,255', 1 - p / .16); } });
  person(415 + march, 1450, 1.7, T, 3.1, { walk: true, hat: 'sombrero', hold: 'staff', rim, hands: [[-42, -140], [52, -190]] });
  person(175 + march, 1455, 1.82, T, 4.4, { walk: true, hold: 'case', rim });
  x.save(); x.translate(175 + march, 1455); x.scale(1.82, 1.82); poly([[-6, -266], [8, -266], [4, -196], [1, -188], [-3, -196]], '#8a1f1f'); x.restore();
  falling(T, 14, '#2a1a20', 26, 5, 1.4); fireflies(T, 14, 0, 1150, W, 300, 3);
}

// ---------- 3. roadside altar, candles lighting one by one ----------
function shotAltar(T, k, t){
  fill(grad(0, H, [[0, '#101a30'], [.4, '#3f2a44'], [.6, '#1c1412'], [1, '#080605']]));
  stars(T, 50, 600, 9); ridge(900, 260, 6, '#141621', k * 60);
  x.save(); cam(1 + k * .14, 540, 1000);
  x.fillStyle = '#4a382c'; x.beginPath(); x.moveTo(230, 1250); x.lineTo(230, 590); x.arc(540, 590, 310, Math.PI, 0); x.lineTo(850, 1250); x.fill();
  x.fillStyle = '#160e0b'; x.beginPath(); x.moveTo(300, 1160); x.lineTo(300, 610); x.arc(540, 610, 240, Math.PI, 0); x.lineTo(780, 1160); x.fill();
  glow(540, 960, 520, '255,140,50', .12 + .22 * clamp(t / 2));
  fill('#7a5532', 522, 470, 36, 400); fill('#7a5532', 420, 580, 240, 34);
  fill('#543826', 180, 1160, 720, 56); fill('#2a1b14', 210, 1216, 660, 150); fill('#3a261a', 130, 1366, 820, 50); fill('#1b110c', 160, 1416, 760, 300);
  [[350, 190, 62, 0], [440, 120, 54, 1], [640, 150, 58, 1], [735, 220, 64, 0], [540, 90, 70, 0]].forEach(([cx, h, w, red], i) => {
    const lit = t > .25 + i * .32;
    if (lit) candle(cx, 1165, h, w, red, T, i * 2.3);
    else { fill(red ? '#6a1a16' : '#9a9280', cx - w / 2, 1165 - h, w, h); line([[cx, 1165 - h], [cx + 3, 1150 - h]], '#111', 4); }
  });
  for (let i = 0; i < 56; i++){ const cx = 200 + hs(i) * 680, cy = 1196 + hs(i + 8) * 44; for (let j = 0; j < 8; j++) oval(cx + Math.cos(j) * 12, cy + Math.sin(j) * 9, 10, 10, i % 3 ? '#d9820f' : '#f0a818'); oval(cx, cy, 8, 8, '#a85408'); }
  // copal burner
  smoke(540, 1300, T, 26, .24, 140, 5);
  poly([[440, 1300], [640, 1300], [600, 1372], [480, 1372]], '#96492a'); oval(540, 1300, 102, 24, '#4a2312');
  for (let i = 0; i < 16; i++) oval(470 + i * 9.4, 1297 + hs(i) * 10, 8, 6, hs(i + Math.floor(T * 7)) > .45 ? '#ff8a24' : '#a83808');
  glow(540, 1296, 130, '255,130,40', .5);
  for (let i = 0; i < 7; i++) moth(350 + i * 65, 900 + hs(i) * 150, T, i * 3.1);
  x.restore();
  falling(T, 22, '#e8920f', 24, 40, 1.2);
  jungleFrame(T, '#06090a', .8); fireflies(T, 16, 0, 300, W, 900, 20);
}

// ---------- 4. the brujo ----------
function shotBrujo(T, k, t){
  fill('#06040a'); glow(540, 1200, 900, '140,60,30', .42 + .05 * Math.sin(T * 8));
  x.save(); cam(1 + k * .24, 540, 860);
  [[110, 300], [970, 330], [200, 210], [880, 230]].forEach(([cx, h], i) => candle(cx, 1420, h, 52, i > 1, T, i * 4));
  x.fillStyle = '#100a10'; x.beginPath(); x.moveTo(20, H); x.quadraticCurveTo(160, 1080, 320, 990); x.quadraticCurveTo(540, 900, 760, 990); x.quadraticCurveTo(920, 1080, 1060, H); x.fill();
  x.fillStyle = '#17101a'; x.beginPath(); x.moveTo(250, 1140); x.quadraticCurveTo(210, 430, 540, 380); x.quadraticCurveTo(870, 430, 830, 1140); x.quadraticCurveTo(540, 980, 250, 1140); x.fill();
  oval(540, 760, 176, 250, '#060305');
  const face = x.createLinearGradient(0, 1010, 0, 620); face.addColorStop(0, '#c47a48'); face.addColorStop(.5, '#6a3c2a'); face.addColorStop(1, '#0c0608');
  oval(540, 800, 140, 200, face);
  poly([[524, 760], [500, 862], [540, 884], [580, 862], [556, 760]], '#8c5236'); oval(522, 868, 12, 7, '#1a0c08'); oval(558, 868, 12, 7, '#1a0c08');
  line([[490, 926], [540, 918 + Math.sin(T * 3) * 3], [590, 926]], '#2a120c', 9);
  for (let i = 0; i < 26; i++){ const a = i / 25 * Math.PI, sx = 540 - Math.cos(a) * 122, sy = 900 + Math.sin(a) * 92; line([[sx, sy], [sx + Math.sin(T * 1.5 + i) * 5 + (sx - 540) * .25, sy + 60 + hs(i) * 60]], 'rgba(190,180,170,.6)', 4); }
  const open = ease(clamp((t - .7) / .25));
  [-1, 1].forEach(d => { const ex = 540 + d * 58; line([[ex - 46, 712 + d * 6], [ex + 46, 712 - d * 6]], '#150a0a', 17);
    oval(ex, 752, 34, 2 + 15 * open, '#e8dcc4'); if (open > .3){ oval(ex, 752, 12, 12 * open, '#c4700f'); oval(ex, 752, 5, 5 * open, '#050202'); glow(ex, 752, 60, '255,160,40', .35 * open); } else line([[ex - 34, 752], [ex + 34, 752]], '#2a120c', 6); });
  poly([[360, 1330], [720, 1330], [660, 1440], [420, 1440]], '#5a2a18'); oval(540, 1330, 182, 40, '#2c1409');
  for (let i = 0; i < 20; i++) oval(420 + i * 13, 1326 + hs(i) * 14, 11, 8, hs(i + Math.floor(T * 7)) > .45 ? '#ff8a24' : '#a83808');
  glow(540, 1300, 330, '255,130,40', .4);
  [-1, 1].forEach(d => { const hx = 540 + d * 210; line([[540 + d * 400, 1600], [hx + d * 40, 1430], [hx, 1380]], '#100a10', 92); oval(hx - d * 8, 1372, 52, 40, '#7a4630', -d * .4); for (let f = 0; f < 4; f++) line([[hx - d * 20, 1352 + f * 17], [hx - d * 66, 1350 + f * 19]], '#7a4630', 15); });
  smoke(540, 1320, T, 24, .2, 260, 14, '215,190,175');
  x.restore();
  motes(T, 60, 4, '255,170,90');
}

// ---------- 5. Olmec heartland ----------
function olmec(cx, cy, s){
  x.save(); x.translate(cx, cy); x.scale(s, s);
  const stone = x.createRadialGradient(-110, -160, 40, 0, 0, 520); stone.addColorStop(0, '#b4a88c'); stone.addColorStop(1, '#3b362c');
  const dk = '#2c2820';
  oval(0, 30, 335, 390, stone);
  x.fillStyle = stone; x.beginPath(); x.moveTo(-345, -110); x.quadraticCurveTo(-340, -450, 0, -460); x.quadraticCurveTo(340, -450, 345, -110); x.quadraticCurveTo(0, -200, -345, -110); x.fill();
  x.strokeStyle = dk; x.lineWidth = 14; x.beginPath(); x.moveTo(-340, -130); x.quadraticCurveTo(0, -220, 340, -130); x.moveTo(-320, -215); x.quadraticCurveTo(0, -310, 320, -215); x.stroke();
  for (let i = -3; i <= 3; i++){ x.lineWidth = 10; x.beginPath(); x.arc(i * 80, -250 - (9 - i * i) * 6, 24, 0, TAU); x.stroke(); }
  [-1, 1].forEach(d => { oval(d * 345, 30, 46, 96, stone); oval(d * 348, 90, 30, 30, dk);
    x.strokeStyle = dk; x.lineWidth = 26; x.beginPath(); x.moveTo(d * 45, -80); x.quadraticCurveTo(d * 130, -125, d * 235, -82); x.stroke();
    oval(d * 135, -35, 72, 28, dk); oval(d * 135, -35, 58, 17, '#8d826b'); oval(d * 128, -35, 17, 17, dk); });
  x.fillStyle = '#857a64'; x.beginPath(); x.moveTo(-36, -60); x.lineTo(-92, 110); x.quadraticCurveTo(0, 160, 92, 110); x.lineTo(36, -60); x.fill();
  oval(-48, 112, 22, 13, dk); oval(48, 112, 22, 13, dk);
  x.fillStyle = '#8d826b'; x.beginPath(); x.moveTo(-160, 220); x.quadraticCurveTo(-60, 160, 0, 195); x.quadraticCurveTo(60, 160, 160, 220); x.quadraticCurveTo(0, 340, -160, 220); x.fill();
  x.strokeStyle = dk; x.lineWidth = 15; x.beginPath(); x.moveTo(-160, 220); x.quadraticCurveTo(0, 255, 160, 220); x.stroke();
  for (let i = 0; i < 700; i++){ const a = hs(i) * TAU, r = Math.sqrt(hs(i + 1)) * 330; oval(Math.cos(a) * r, 20 + Math.sin(a) * r * 1.15, 2 + hs(i + 2) * 5, 2 + hs(i + 2) * 4, hs(i + 3) > .5 ? 'rgba(25,22,16,.3)' : 'rgba(215,205,175,.18)'); }
  for (let i = 0; i < 90; i++) oval(-240 + hs(i + 40) * 250, -420 + hs(i + 41) * 120, 14 + hs(i) * 24, 8 + hs(i + 2) * 12, 'rgba(78,102,48,.45)');
  x.restore();
}
function toucan(px, py, s, T){
  const f = Math.sin(T * 9); x.save(); x.translate(px, py); x.scale(s, s);
  poly([[-20, -10], [-90, -70 * f - 20], [-60, 6]], '#0b0b0d'); oval(0, 0, 66, 34, '#0e0e12', -.08); poly([[-55, 0], [-128, 18], [-58, 18]], '#0e0e12');
  oval(56, -16, 30, 27, '#0e0e12'); oval(58, -4, 24, 18, '#f4cf3a');
  x.fillStyle = '#e88a12'; x.beginPath(); x.moveTo(78, -32); x.quadraticCurveTo(160, -40, 172, 4); x.quadraticCurveTo(130, -4, 78, -6); x.fill(); line([[84, -30], [150, -26]], '#4f8f3a', 7); oval(168, 2, 9, 7, '#b5261a');
  oval(64, -24, 7, 7, '#7fd0c0'); oval(65, -24, 3.5, 3.5, '#000'); poly([[0, -12], [-52, 58 * f - 26], [-36, 4]], '#17171d'); x.restore();
}
function shotOlmec(T, k, t){
  fill(grad(0, H, [[0, '#9a9572'], [.5, '#56553c'], [1, '#161a10']]));
  x.save(); x.globalAlpha = .5; for (let i = 0; i < 11; i++){ const tx = i * 120 - 100 + k * 60; fill('#3a3d28', tx, 0, 24 + hs(i) * 36, 1500); } x.restore();
  glow(380, 200, 900, '255,240,190', .32);
  for (let i = 0; i < 5; i++){ const sw = Math.sin(T * .5 + i) * 40; poly([[200 + i * 130, 0], [258 + i * 130, 0], [-60 + i * 220 + sw, 1600], [-210 + i * 220 + sw, 1600]], 'rgba(255,240,190,.06)'); }
  x.save(); x.globalAlpha = .92; olmec(150 - k * 60, 940, .3); olmec(940 + k * 60, 990, .36); x.restore();
  fill('rgba(120,115,85,.28)'); mist(1120, T, .3, 18, 91, '215,210,180');
  ridge(1330, 100, 11, '#2a3019', k * 40);
  olmec(540, 1020 - k * 20, .72 + k * .2);
  ridge(1560, 130, 3, '#1b2212', k * 120);
  for (let i = 0; i < 100; i++) leaf(hs(i) * W, 1430 + hs(i + 1) * 420, 90 + hs(i + 2) * 130, -Math.PI / 2 + (hs(i + 3) - .5) * 2 + Math.sin(T * 1.3 + i) * .08, ['#242d17', '#2e391d', '#182010'][i % 3]);
  toucan(-200 + t * 240, 430 + Math.sin(t * 2.2) * 50, 1.25, T);
  butterfly(230, 1180, T, 1, '#e8862a'); butterfly(860, 760, T, 4, '#4a9ad0'); butterfly(700, 1330, T, 7, '#e8c43a');
  falling(T, 16, '#3c4a1e', 30, 60);
  jungleFrame(T, '#11170c', 1.05); motes(T, 70, 12);
  fill('rgba(120,90,40,.18)');
}

// ---------- 6. herbal medicine ----------
function shotHerbs(T, k, t){
  fill(grad(0, H, [[0, '#24170f'], [1, '#0a0604']])); for (let i = 0; i < 9; i++) fill('rgba(0,0,0,.25)', i * 130, 0, 6, H);
  glow(150, 1100, 900, '255,160,70', .34);
  x.save(); cam(1.04 + k * .1, 540, 1000, -k * 40);
  fill('#4a2f1c', -100, 260, 1400, 46);
  for (let b = 0; b < 6; b++){
    const bx = 60 + b * 200, sway = Math.sin(T * 1.4 + b * 1.7) * .06, len = 420 + hs(b) * 190, hue = ['#5d7a3a', '#7c8a44', '#4a6b48', '#86804a', '#566f30', '#6d8a50'][b];
    x.save(); x.translate(bx, 290); x.rotate(sway);
    for (let s = -4; s <= 4; s++){ x.strokeStyle = '#8a7a50'; x.lineWidth = 5; x.beginPath(); x.moveTo(s * 3, 0); x.quadraticCurveTo(s * 9, len * .5, s * 21, len); x.stroke(); }
    for (let i = 0; i < 70; i++){ const p = .28 + .72 * hs(b * 100 + i), s = (i % 9) - 4; leaf(s * 3 + s * 18 * p * p, len * p, 50 + hs(i + b) * 40, Math.PI / 2 + (hs(i * 3 + b) - .5) * 2.4, i % 4 ? hue : '#394a22'); }
    if (b % 2) for (let i = 0; i < 24; i++) oval((hs(i + b) - .5) * 160, len - hs(i + b + 4) * 90, 9, 9, b === 1 ? '#d9b83a' : b === 3 ? '#b9608a' : '#d8d8d0');
    fill('#b9965a', -22, 58, 44, 30); x.restore();
  }
  fill('#3a2416', -100, 1360, 1300, 70); fill('#20130b', -100, 1430, 1300, 700);
  falling(T * 3, 8, '#6f8a38', 34, 80, 1.3);
  poly([[370, 1140], [710, 1140], [650, 1366], [430, 1366]], '#55524c'); oval(540, 1140, 170, 34, '#2a2926');
  for (let i = 0; i < 22; i++) leaf(420 + hs(i) * 210, 1140 + hs(i + 1) * 14, 46, hs(i + 2) * 6, i % 2 ? '#56702f' : '#7a8a40');
  const a = T * 7, px = 540 + Math.cos(a) * 62, py = 1130 + Math.sin(a) * 16;
  line([[px, py], [px + 120 + Math.cos(a) * 20, py - 250]], '#8a867c', 54); oval(px + 124 + Math.cos(a) * 20, py - 262, 34, 34, '#8a867c');
  const hand = (hx, hy, d) => { line([[hx + d * 330, hy + 40], [hx + d * 60, hy]], '#3a1f1a', 112); oval(hx, hy, 62, 48, '#8a5436', d * .3); for (let f = 0; f < 4; f++) line([[hx - d * 20, hy - 30 + f * 21], [hx - d * 78, hy - 34 + f * 24]], '#8a5436', 18); };
  hand(px + 130 + Math.cos(a) * 14, py - 130, 1); hand(350, 1230, -1);
  for (let i = 0; i < 18; i++){ const p = fr(hs(i) + T * 1.2); oval(540 + (hs(i + 3) - .5) * 330 * p, 1120 - p * 150, 5 * (1 - p) + 1, 5 * (1 - p) + 1, `rgba(170,200,110,${1 - p})`); }
  x.restore();
  motes(T, 90, 33);
}

// ---------- 7. star-gazing ----------
function shotStars(T, k, t){
  fill(grad(0, 1400, [[0, '#02030b'], [.7, '#14244a'], [1, '#33406a']]));
  x.save(); x.translate(540, 700); x.rotate(-.7); x.scale(1, .22); glow(0, 0, 900, '150,160,255', .34); x.restore();
  x.save(); x.translate(540, 620); x.rotate(t * .07);
  for (let i = 0; i < 420; i++){ const a = hs(i) * TAU, r = Math.sqrt(hs(i + 1)) * 1250, s = 1 + hs(i + 2) * 2.4; x.strokeStyle = `rgba(230,236,255,${.3 + .6 * hs(i + 3)})`; x.lineWidth = s; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, r, a, a + .006 + t * .004); x.stroke(); }
  x.restore();
  const con = [[170, 420], [300, 330], [430, 380], [520, 270], [660, 320], [760, 450], [900, 410], [830, 600], [650, 560], [520, 270]];
  const n = clamp(t / 1.3) * (con.length - 1);
  for (let i = 0; i < n; i++){ const f = Math.min(1, n - i), [a, b] = con[i], [c, d] = con[i + 1]; line([[a, b], [lerp(a, c, f), lerp(b, d, f)]], 'rgba(255,220,150,.75)', 3); }
  con.forEach(([a, b], i) => { if (i <= n){ glow(a, b, 40, '255,220,150', .8); oval(a, b, 6, 6, '#fff4d0'); } });
  const p = (t - .5) / .7; if (p > 0 && p < 1) line([[1000 - p * 800, 80 + p * 400], [1120 - p * 800, 20 + p * 400]], `rgba(255,255,255,${Math.sin(p * Math.PI)})`, 5);
  ridge(1330, 220, 6, '#0b1228', 0, .4);
  for (let i = 0; i < 4; i++) fill('#060a14', 180 + i * 90, 1340 - i * 80, 720 - i * 180, 82 + (i ? 0 : 600));
  person(540, 1102, 1.05, T, 2, { robe: true, col: '#020308', rim: 'rgba(160,185,255,.7)', hands: [[-70, -170], [92, -420 + Math.sin(T * 1.5) * 8]], sway: .01 });
  [[300, 1262], [780, 1262]].forEach(([a, b], i) => bigFire(a, b, .2, T, i * 9));
  fill('#060a14', 0, 1400, W, 520);
}

// ---------- 8. Spanish Catholicism arrives ----------
function bell(px, py, a){ x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = '#c89a3a'; x.beginPath(); x.moveTo(-10, 0); x.quadraticCurveTo(-26, 4, -28, 44); x.lineTo(-40, 58); x.lineTo(40, 58); x.lineTo(28, 44); x.quadraticCurveTo(26, 4, 10, 0); x.fill(); oval(Math.sin(a * 2) * 16, 64, 9, 9, '#8a661f'); x.restore(); }
function shotChurch(T, k, t){
  fill(grad(0, 1300, [[0, '#33406b'], [.55, '#c4766a'], [1, '#f8c87a']]));
  glow(540, 620, 760, '255,220,150', .45); mist(330, T, .25, 40, 100, '255,210,180');
  ridge(1180, 260, 3, '#5a3f52', k * 40, .4);
  x.save(); cam(1 + k * .15, 540, 900);
  const wall = '#d9b27a', trim = '#8a5a3a', dark = '#2a150f';
  [150, 750].forEach((tx, n) => { fill(wall, tx, 470, 180, 830); fill(trim, tx - 14, 470, 208, 22); fill(trim, tx - 14, 690, 208, 22);
    x.fillStyle = dark; x.beginPath(); x.moveTo(tx + 40, 660); x.lineTo(tx + 40, 560); x.arc(tx + 90, 560, 50, Math.PI, 0); x.lineTo(tx + 140, 660); x.fill(); bell(tx + 90, 530, Math.sin(T * 3.6 + n * 2) * .55);
    x.fillStyle = trim; x.beginPath(); x.arc(tx + 90, 470, 92, Math.PI, 0); x.fill(); line([[tx + 90, 380], [tx + 90, 300]], dark, 12); line([[tx + 62, 330], [tx + 118, 330]], dark, 12); });
  fill(wall, 330, 700, 420, 600); x.fillStyle = wall; x.beginPath(); x.moveTo(330, 702); x.quadraticCurveTo(400, 690, 420, 620); x.quadraticCurveTo(540, 500, 660, 620); x.quadraticCurveTo(680, 690, 750, 702); x.fill();
  line([[540, 560], [540, 440]], dark, 16); line([[500, 478], [580, 478]], dark, 16); fill(trim, 316, 700, 448, 22);
  oval(540, 800, 66, 66, dark); for (let i = 0; i < 8; i++) line([[540, 800], [540 + Math.cos(i * TAU / 8) * 60, 800 + Math.sin(i * TAU / 8) * 60]], '#f0a840', 6);
  x.fillStyle = dark; x.beginPath(); x.moveTo(440, 1300); x.lineTo(440, 1060); x.arc(540, 1060, 100, Math.PI, 0); x.lineTo(640, 1300); x.fill();
  glow(540, 1180, 190, '255,170,60', .75); candle(505, 1300, 70, 20, false, T, 1); candle(575, 1300, 92, 20, false, T, 5);
  fill(grad(1300, H, [[0, '#6a4636'], [1, '#140b08']]), -200, 1300, 1480, 800);
  for (let i = 0; i < 6; i++){ const side = i < 3 ? -1 : 1, j = i % 3, p = clamp((t * .09 + j * .2)); person(540 + side * lerp(430, 130, p), 1420 - j * 30, .72, T, i, { walk: true, dir: -side, robe: false, hat: j === 1 ? 'shawl' : 'hood', col: '#180c0a', hold: 'candle', hands: [[24, -180], [52, -190]] }); }
  x.restore();
  for (let i = 0; i < 16; i++){ const go = Math.max(0, t - .4 - hs(i) * .5); bird(330 + hs(i) * 420 + (i % 2 ? 1 : -1) * go * (90 + hs(i + 1) * 150), 640 - go * (130 + hs(i + 2) * 190), .7, T, i, '#241018'); }
  smoke(110, 1520, T, 14, .18, 130, 110); poly([[50, 1500], [170, 1500], [146, 1550], [74, 1550]], '#7a3a20');
}

// ---------- 9. the port of Veracruz ----------
function ship(px, py, s, T){
  x.save(); x.translate(px, py); x.scale(s, s); x.rotate(Math.sin(T * 1.1) * .02);
  x.fillStyle = '#160e14'; x.beginPath(); x.moveTo(-250, -60); x.lineTo(-210, 50); x.quadraticCurveTo(0, 90, 190, 46); x.lineTo(270, -40); x.lineTo(150, -20); x.lineTo(-150, -30); x.lineTo(-170, -95); x.lineTo(-250, -100); x.fill();
  [[-90, 340], [50, 400], [180, 270]].forEach(([mx, h], i) => { line([[mx, -20], [mx, -h]], '#160e14', 10);
    [[-h + 24, 96, 105], [-h + 150, 130, 115]].forEach(([y, w, sh], j) => { if (y + sh > -40) return; const b = 26 + Math.sin(T * 2 + i + j) * 9; x.fillStyle = '#cfc2a8'; x.beginPath(); x.moveTo(mx - w / 2, y); x.lineTo(mx + w / 2, y); x.quadraticCurveTo(mx + w / 2 - b, y + sh / 2, mx + w / 2, y + sh); x.quadraticCurveTo(mx, y + sh - 22, mx - w / 2, y + sh); x.quadraticCurveTo(mx - w / 2 - b, y + sh / 2, mx - w / 2, y); x.fill(); });
    const f = Math.sin(T * 5 + i) * 10; poly([[mx, -h], [mx - 56, -h + 12 + f], [mx, -h + 26]], '#a5352a'); });
  for (let i = 0; i < 6; i++) oval(-140 + i * 56, 4, 7, 7, '#ffc46a');
  x.restore();
}
function drum(px, py, s, hit){ x.save(); x.translate(px, py); x.scale(s, s); poly([[-52, -100], [52, -100], [32, 30], [-32, 30]], '#8a4a24'); for (let i = -2; i <= 2; i++) line([[i * 22, -96], [(i + .5) * 13, -20]], '#e0c890', 3); oval(0, -100, 52, 16, '#d9c29a'); if (hit > .6){ x.strokeStyle = `rgba(255,215,150,${hit - .4})`; x.lineWidth = 5; x.beginPath(); x.ellipse(0, -100, 52 + (1 - hit) * 130, 16 + (1 - hit) * 40, 0, 0, TAU); x.stroke(); } x.restore(); }
function shotPort(T, k, t){
  fill(grad(0, 1000, [[0, '#070a1c'], [1, '#2c3a5e']])); stars(T, 90, 700, 40);
  glow(240, 330, 320, '210,225,255', .3); oval(240, 330, 72, 72, '#eef0f4'); mist(520, T, .2, 30, 120);
  water(960, T, '#27385a', '#060a14', '225,235,255', 240);
  x.fillStyle = '#10121e'; poly([[1080, 960], [1080, 700], [1030, 700], [1030, 730], [990, 730], [990, 700], [950, 700], [950, 730], [910, 730], [910, 700], [870, 700], [870, 962]], '#141627');
  oval(960, 800, 12, 18, '#ffbe66'); glow(960, 800, 80, '255,180,90', .6);
  const sx = 820 - t * 62; ship(sx, 1020 + Math.sin(T * 1.6) * 7, 1.02, T);
  for (let j = 0; j < 3; j++){ x.fillStyle = `rgba(${28 - j * 6},${42 - j * 9},${70 - j * 14},.85)`; x.beginPath(); x.moveTo(-40, H); for (let px = -40; px <= W + 40; px += 24) x.lineTo(px, 1075 + j * 55 + Math.sin(px * .018 + T * (2 + j * .5) + j * 2) * (12 + j * 4)); x.lineTo(W + 40, H); x.fill(); }
  fill('#2a1a12', 0, 1360, W, 560); for (let i = 0; i < 9; i++){ fill('#150c08', i * 128, 1360, 6, 560); } fill('#3c261a', 0, 1350, W, 22);
  line([[90, 1360], [90, 1000]], '#140c08', 16); oval(90, 990, 26, 32, '#ffc46a'); glow(90, 990, 300, '255,180,90', .5);
  const beat = f => Math.pow(Math.max(0, Math.sin(T * 9 + f)), 3);
  [[300, 0], [760, 2.2]].forEach(([px, ph], i) => { const a = beat(ph), b = beat(ph + Math.PI);
    person(px, 1420, 1.15, T, i * 2, { sit: true, col: '#0c0709', rim: 'rgba(255,190,110,.75)', hands: [[-34, -96 - (1 - a) * 90], [34, -96 - (1 - b) * 90]] });
    drum(px, 1466, 1.05, Math.max(a, b)); });
  const d = Math.sin(T * 4.5);
  person(530 + d * 30, 1440, 1.3, T, 7, { robe: true, hat: 'shawl', cloth: '#7a2a20', col: '#140a0c', rim: 'rgba(255,190,110,.75)', lean: d * .1, hands: [[-110, -300 - d * 40], [110, -300 + d * 40]] });
  for (let i = 0; i < 5; i++) bird(fr(hs(i) + t * .05) * 1200 - 60, 480 + hs(i + 1) * 220, .8, T, i, '#c8ccd8');
}

// ---------- 10. three traditions fuse ----------
function jar(cx, base, w, h, liquid, T, seed){
  x.save(); x.beginPath(); x.roundRect(cx - w / 2, base - h, w, h, 36); x.clip();
  fill('rgba(190,220,210,.12)', cx - w / 2, base - h, w, h); fill(liquid, cx - w / 2, base - h * .72, w, h * .72);
  for (let i = 0; i < 16; i++){ const a = hs(seed + i), b = hs(seed + i + 30); leaf(cx - w * .4 + a * w * .7 + Math.sin(T + i) * 8, base - h * .65 * b + Math.cos(T * .8 + i) * 6, 40 + a * 50, hs(i + seed) * 6 + Math.sin(T * .6 + i) * .2, 'rgba(25,35,12,.65)'); }
  for (let i = 0; i < 12; i++){ const p = fr(hs(seed + i + 9) + T * (.2 + hs(i) * .2)); x.strokeStyle = 'rgba(255,245,210,.55)'; x.lineWidth = 2; x.beginPath(); x.arc(cx + (hs(i + seed) - .5) * w * .8 + Math.sin(T * 3 + i) * 5, base - p * h * .7, 3 + hs(i + 2) * 7, 0, TAU); x.stroke(); }
  glow(cx - w * .2, base - h * .5, w * .8, '255,200,110', .22 + .08 * Math.sin(T * 3 + seed)); x.restore();
  x.strokeStyle = 'rgba(225,240,235,.35)'; x.lineWidth = 5; x.beginPath(); x.roundRect(cx - w / 2, base - h, w, h, 36); x.stroke();
  fill('rgba(255,255,255,.28)', cx - w * .34, base - h + 40, 12, h - 90);
  fill('#6e4a28', cx - w * .3, base - h - 46, w * .6, 50);
}
function shotJars(T, k, t){
  fill(grad(0, H, [[0, '#140d12'], [1, '#080506']])); glow(540, 700, 800, '255,170,80', .18 + .22 * k);
  x.save(); cam(1.02 + k * .14, 540, 900);
  fill('#4a2f1c', -100, 1320, 1300, 44); fill('#1c110b', -100, 1364, 1300, 700);
  [[190, 220, 380, '#3f5a22'], [890, 220, 380, '#6a1d18'], [540, 270, 460, '#7a5a10']].forEach(([cx, w, h, c], i) => jar(cx, 1320, w, h, c, T, i * 9));
  candle(40, 1320, 200, 60, false, T, 4); candle(1040, 1320, 140, 54, true, T, 9); candle(365, 1320, 90, 40, false, T, 2); candle(715, 1320, 110, 40, true, T, 7);
  [['130,230,140', 190, 0], ['255,200,90', 540, 2.1], ['190,130,255', 890, 4.2]].forEach(([rgb, sx, ph]) => {
    for (let i = 0; i < 90; i++){ const p = fr(i / 90 + T * .14), px = lerp(sx, 540, ease(p)) + Math.sin(p * 10 - T * 2 + ph) * 150 * Math.sin(p * Math.PI), py = 850 - p * 540;
      if (p < clamp(t / 2.4 + .25)) glow(px, py, 22 + Math.sin(p * Math.PI) * 50, rgb, .2 * (1 - p * .4)); } });
  const merge = clamp((t - 1.4) / 1.2); glow(540, 320, 300 + 30 * Math.sin(T * 4), '255,240,200', merge * .85);
  for (let i = 0; i < 40; i++){ const a = i / 40 * TAU + T * .6, r = (60 + fr(hs(i) + T * .3) * 300) * merge; oval(540 + Math.cos(a) * r, 320 + Math.sin(a) * r, 3.5, 3.5, `rgba(255,235,180,${merge * (1 - r / 380)})`); }
  x.restore();
  motes(T, 60, 50);
}

// ---------- 11. first Friday of March ----------
function shotProcession(T, k, t){
  fill(grad(0, 1000, [[0, '#04030c'], [1, '#2a1730']])); stars(T, 120, 800, 60);
  glow(540, 700, 560, '255,190,150', .3); oval(540, 700, 190, 190, '#f2d8b8'); [[-60, -40, 34], [50, 30, 26], [-20, 80, 20]].forEach(([a, b, r]) => oval(540 + a, 700 + b, r, r, 'rgba(150,110,100,.3)'));
  mist(730, T, .16, 44, 130, '190,130,150');
  x.save(); cam(1 + k * .14, 540, 1100);
  ridge(960, 250, 9, '#0c0814', k * 60, .5);
  water(965, T, '#2a1c34', '#06040a', '255,170,120', 540);
  x.fillStyle = '#0d080a'; x.beginPath(); x.moveTo(-100, H); x.lineTo(-100, 1330); x.bezierCurveTo(300, 1300, 420, 1100, 700, 1040); x.lineTo(760, 1045); x.bezierCurveTo(600, 1150, 900, 1300, 1180, 1260); x.lineTo(1180, H); x.fill();
  for (let i = 9; i >= 0; i--){ const p = fr(i / 10 + t * .045), s = lerp(1.35, .2, Math.pow(p, .6)), px = lerp(190, 728, p) + Math.sin(p * 6) * 80, py = lerp(1520, 1046, Math.pow(p, .6));
    glow(px + 40 * s, py - 260 * s, 200 * s, '255,140,50', .4); person(px, py, s, T, i, { walk: true, robe: false, hat: 'hood', col: '#050305', rim: 'rgba(255,150,70,.6)', hold: 'torch', hands: [[-30, -150], [46, -225]] }); }
  x.restore();
  bats(T, 16, 540, 640, 760);
  const a = clamp((t - .4) / .7);
  words('THE FIRST FRIDAY OF MARCH', 540, 270 + (1 - a) * 30, 'italic 46px Georgia, serif', '#e8c48a', a);
  x.fillStyle = `rgba(232,196,138,${a})`; x.fillRect(540 - 260 * a, 300, 520 * a, 3);
  words('LA MISA NEGRA', 540, 400, 'bold 96px Georgia, serif', '#f2e2c4', clamp((t - 1.2) / .8), 30);
}

// ---------- 12. rituals by the water ----------
function shotShore(T, k, t){
  fill(grad(0, 1000, [[0, '#03050d'], [1, '#1b2338']])); stars(T, 130, 800);
  glow(830, 300, 260, '200,215,255', .25); oval(830, 300, 62, 62, '#e6e9f0');
  x.save(); cam(1.02 + k * .16, 420, 1200);
  ridge(990, 250, 9, '#0a0f1a', k * 70, .4); ridge(1005, 80, 1, '#05080c', k * 120);
  water(1000, T, '#18223a', '#05070d', '255,150,70', 540);
  bigFire(900, 1008, .15, T, 30); bigFire(160, 1014, .2, T, 50); bigFire(760, 1004, .1, T, 70);
  x.fillStyle = '#1a0f0a'; x.beginPath(); x.moveTo(-100, H); x.lineTo(-100, 1360); x.quadraticCurveTo(500, 1270, 1180, 1390); x.lineTo(1180, H); x.fill();
  glow(540, 1400, 520, '255,110,30', .3);
  const rim = 'rgba(255,150,60,.85)', up = Math.sin(T * 1.8) * 40;
  person(390, 1330, .95, T, 9, { robe: true, hat: 'hood', col: '#070405', rim, hands: [[-60, -330 - up], [60, -330 - up]] });
  person(700, 1335, .95, T, 11, { robe: true, hat: 'shawl', col: '#070405', rim, hands: [[-60, -200], [60, -200]] });
  bigFire(540, 1400, .95, T, 3);
  person(190, 1470, 1.25, T, 2, { robe: true, hat: 'sombrero', col: '#040304', rim, hands: [[-44, -150], [120, -250 + up]] , hold: 'branch', aim: -.6 });
  person(890, 1470, 1.3, T, 4, { robe: true, hat: 'hood', dir: -1, col: '#040304', rim, hands: [[-44, -150], [118, -250 - up]], hold: 'branch', aim: -.6 });
  x.restore();
}

// ---------- 13. cleansing and protection in the cave ----------
function ringCandles(T, t, front){
  for (let i = 0; i < 24; i++){ const a = i / 24 * TAU, cy = 1350 + Math.sin(a) * 120; if ((Math.sin(a) > 0) !== front) continue;
    const cx = 540 + Math.cos(a) * 420, s = .8 + (cy - 1230) / 500; candle(cx, cy - 5, (34 + hs(i) * 48) * s, 28 * s, i % 3 === 0, T, i * 1.7); }
}
function shotCave(T, k, t){
  fill('#2a1b14'); glow(540, 1150, 960, '255,135,45', .46 + .04 * Math.sin(T * 7));
  x.save(); cam(1.02 + k * .14, 540, 1000);
  const fl = 1 + .03 * Math.sin(T * 9) + .02 * Math.sin(T * 17), sweep = Math.sin(T * 2.6);
  x.save(); x.globalAlpha = .36; person(540 + sweep * 20, 1330, 2.5 * fl, T, 3, { robe: true, hat: 'hood', col: '#0c0504', hands: [[-110, -190], [100 + sweep * 70, -330]], hold: 'branch', aim: 2.6, leaf: '#0c0504' }); x.restore();
  for (let i = 0; i < 9; i++) line([[220 + i * 80, 520 + hs(i) * 120], [200 + i * 82 + (hs(i + 1) - .5) * 100, 900 + hs(i + 2) * 200]], 'rgba(20,8,4,.35)', 6);
  x.fillStyle = '#0c0706'; x.beginPath(); x.moveTo(-200, -200); x.lineTo(W + 200, -200); x.lineTo(W + 200, H); x.lineTo(970, 1400); x.quadraticCurveTo(1020, 860, 860, 620); x.quadraticCurveTo(700, 320, 520, 410); x.quadraticCurveTo(260, 350, 190, 690); x.quadraticCurveTo(60, 960, 115, 1400); x.lineTo(-200, H); x.fill();
  for (let i = 0; i < 16; i++){ const sx = 180 + i * 48, h = 60 + hs(i) * 190, y = 292 + Math.abs(i - 7) * 26; poly([[sx - 34, y], [sx + 34, y], [sx, y + h]], '#0c0706'); }
  const drip = fr(T * .8); oval(372, 560 + drip * drip * 700, 4, 9, 'rgba(255,200,150,.7)');
  fill(grad(1220, H, [[0, '#2b1a11'], [1, '#080504']]), -200, 1225, W + 400, 800);
  glow(540, 1350, 470, '255,150,55', .34);
  ringCandles(T, t, false);
  const rim = 'rgba(255,160,75,.85)';
  person(270, 1345, .95, T, 5, { robe: true, hat: 'shawl', col: '#0b0605', rim, sway: .07, hands: [[-8, -215], [8, -215]] });
  person(820, 1345, .95, T, 7, { robe: true, hat: 'hood', col: '#0b0605', rim, sway: .07, hands: [[-8, -215], [8, -215]] });
  person(520, 1380, 1.1, T, 1, { sit: true, col: '#0d0706', rim, sway: .012, hands: [[-30, -115], [30, -115]] });
  person(660, 1350, 1.3, T, 3, { robe: true, hat: 'hood', dir: -1, col: '#100807', rim, hands: [[-50, -160], [105 + sweep * 45, -285 - sweep * 65]], hold: 'branch', aim: -.25 - sweep * .5 });
  ringCandles(T, t, true);
  for (let i = 0; i < 16; i++){ const p = fr(hs(i) + T * .45); leaf(530 + (hs(i + 1) - .5) * 240 + Math.sin(p * 8 + i) * 30, 950 + p * 380, 26, T * 3 + i, `rgba(62,88,34,${1 - p})`); }
  x.restore();
  smoke(540, 1500, T, 18, .11, 180, 12, '215,185,160'); bats(T, 6, 540, 460, 700);
}

// ---------- 14. divination ----------
function shotDivine(T, k, t){
  fill('#1a0f0a'); for (let i = 0; i < 8; i++){ fill(i % 2 ? '#22140c' : '#2a190f', 0, i * 250, W, 248); fill('#0e0805', 0, i * 250 + 246, W, 5); }
  glow(540, 850, 850, '255,150,60', .34 + .04 * Math.sin(T * 8));
  x.save(); cam(1.02 + k * .16, 540, 880); x.translate(540, 880); x.rotate(Math.sin(t * .7) * .02); x.translate(-540, -880);
  oval(540, 900, 372, 372, '#7a3f22'); oval(540, 900, 336, 336, '#4a2212'); oval(540, 900, 310, 310, '#16323a');
  glow(440, 780, 260, '150,200,210', .28);
  const drop = clamp((t - .35) / .35);
  for (let i = 0; i < 7; i++){ const p = fr(t * .7 - i / 7 + 1); if (t > .7){ x.strokeStyle = `rgba(215,235,235,${.55 * (1 - p)})`; x.lineWidth = 4; x.beginPath(); x.arc(540, 900, 30 + p * 275, 0, TAU); x.stroke(); } }
  if (drop >= 1){ const sp = clamp((t - .7) / 1.6);
    x.save(); x.translate(540, 900); x.rotate(t * .8);
    for (let arm = 0; arm < 5; arm++){ x.strokeStyle = 'rgba(240,240,225,.55)'; x.lineWidth = 16 - arm; x.lineCap = 'round'; x.beginPath(); for (let j = 0; j < 30; j++){ const a = arm * TAU / 5 + j * .12, r = j * 6.5 * sp; j ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(0, 0); } x.stroke(); }
    oval(0, 0, 66, 60, '#f3b32a'); oval(-16, -16, 20, 16, '#ffdb78'); x.restore();
  } else oval(540, lerp(320, 900, drop * drop), 46, 58, '#efe2c8');
  line([[1200, 100], [760, 300], [640, 380]], '#3a1f1a', 130); oval(618, 394, 70, 54, '#8a5436', -.6); for (let f = 0; f < 3; f++) line([[600 + f * 30, 420 + f * 8], [556 + f * 26, 468 - f * 4]], '#8a5436', 22);
  [[130, 560, 0], [950, 1240, 1], [120, 1220, 2], [960, 540, 3]].forEach(([a, b, i]) => { oval(a, b + 4, 74, 74, '#2a120a'); oval(a, b, 54, 54, i % 2 ? '#8a1f18' : '#e8dcc0'); flame(a, b, 1.5, T, i * 3, true); });
  for (let i = 0; i < 4; i++){ x.save(); x.translate(270 + i * 180, 1305 - Math.sin((i + 1) * .7) * 30); x.rotate((i - 1.5) * .12); x.scale(.82, .82); const flip = clamp((t - .9 - i * .28) / .3), sx = Math.abs(Math.cos(flip * Math.PI)); x.scale(Math.max(.04, sx), 1);
    fill('#e4d4ae', -70, -108, 140, 216); fill(flip > .5 ? '#3a1f2a' : '#6a2018', -58, -96, 116, 192);
    if (flip > .5){ x.strokeStyle = '#e8c070'; x.lineWidth = 5; x.beginPath(); if (i === 0) x.arc(0, 0, 34, 0, TAU); else if (i === 1) x.arc(0, 0, 34, .9, 5.4); else if (i === 2) for (let j = 0; j <= 5; j++){ const a = j * TAU * 2 / 5 - Math.PI / 2; j ? x.lineTo(Math.cos(a) * 40, Math.sin(a) * 40) : x.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); } else { x.moveTo(0, -46); x.lineTo(0, 46); x.moveTo(-28, -18); x.lineTo(28, -18); } x.stroke(); }
    x.restore(); }
  for (let i = 0; i < 14; i++) leaf(80 + hs(i) * 140, 800 + hs(i + 1) * 260, 80, hs(i + 2) * 6, i % 2 ? '#3c5224' : '#566b30');
  x.restore();
  smoke(900, 1400, T, 12, .12, 140, 140); motes(T, 50, 70);
}

// ---------- 15. sensational headlines ----------
function shotHeadlines(T, k, t){
  fill(grad(0, H, [[0, '#1a0508'], [.5, '#42100f'], [1, '#0a0304']]));
  x.save(); x.translate(540, 820); x.rotate(t * .25); for (let i = 0; i < 16; i++){ x.rotate(TAU / 16); poly([[0, 0], [1400, -110], [1400, 110]], 'rgba(255,70,30,.06)'); } x.restore();
  [['¡BRUJERÍA!', 'Rituals at midnight', 0, -110, 470, -.13], ['DARK MAGIC?', 'What happens in the caves', .7, 110, 800, .1], ['¡MAGIA NEGRA!', 'The town of sorcerers', 1.4, -20, 1130, -.05]].forEach(([head, sub, at, dx, y, rot], i) => {
    const p = clamp((t - at) / .45); if (p <= 0) return; const e = 1 - Math.pow(1 - p, 3);
    x.save(); x.translate(540 + dx + Math.sin(T * 1.2 + i) * 8, y); x.rotate(rot + (1 - e) * 5); x.scale(lerp(2.6, 1, e), lerp(2.6, 1, e));
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 30; fill('#e4d8bc', -410, -170, 820, 340); x.shadowBlur = 0;
    x.fillStyle = '#17110d'; x.textAlign = 'center'; x.font = 'bold 96px Georgia, serif'; x.fillText(head, 0, -46, 770); x.font = 'italic 40px Georgia, serif'; x.fillText(sub, 0, 16);
    x.fillRect(-370, -140, 740, 6); x.fillRect(-370, 40, 740, 4);
    for (let c = 0; c < 3; c++) for (let r = 0; r < 6; r++) fill('rgba(30,22,16,.45)', -370 + c * 254, 62 + r * 16, 232 - hs(i * 40 + c * 7 + r) * 60, 7);
    x.restore(); });
  falling(T * 2, 16, 'rgba(228,216,188,.5)', 40, 120, 1.6);
}

// ---------- 16. those who curse, and those who heal ----------
function shotSplit(T, k, t){
  const slide = ease(clamp(t / .7));
  fill('#000');
  x.save(); x.beginPath(); x.moveTo(-10, -10); x.lineTo(650, -10); x.lineTo(430, H + 10); x.lineTo(-10, H + 10); x.clip();
  x.translate((slide - 1) * 500, 0);
  fill(grad(0, H, [[0, '#0d0204'], [.6, '#3c0808'], [1, '#0a0203']])); glow(270, 1100, 700, '255,30,20', .34);
  for (let i = 0; i < 12; i++){ const p = fr(hs(i) + T * .09); glow(270 + Math.sin(p * 8 + i) * 190, 1300 - p * 1000, 60 + p * 170, '130,10,20', .3 * Math.sin(p * Math.PI)); }
  person(270, 1400, 2.0, T, 3, { robe: true, hat: 'hood', col: '#050102', rim: 'rgba(255,50,40,.85)', lean: .05, hands: [[-78, -190 + Math.sin(T * 2) * 14], [78, -190 - Math.sin(T * 2) * 14]] });
  [-1, 1].forEach(d => oval(270 + d * 22, 792, 9, 5, '#ff3a22')); glow(270, 792, 70, '255,40,20', .5);
  [[60, 200], [160, 120], [390, 150], [470, 210]].forEach(([cx, h], i) => { fill('#120709', cx - 20, 1440 - h, 40, h); flame(cx, 1434 - h, 1.1, T, i * 5, false); });
  x.restore();
  x.save(); x.beginPath(); x.moveTo(650, -10); x.lineTo(W + 10, -10); x.lineTo(W + 10, H + 10); x.lineTo(430, H + 10); x.clip();
  x.translate((1 - slide) * 500, 0);
  fill(grad(0, H, [[0, '#1c2c1c'], [.6, '#7a7a30'], [1, '#141c0c']])); glow(810, 700, 660, '255,235,160', .55);
  for (let i = 0; i < 14; i++){ x.save(); x.translate(810, 800); x.rotate(T * .15 + i * TAU / 14); poly([[0, 0], [700, -40], [700, 40]], 'rgba(255,240,180,.06)'); x.restore(); }
  person(810, 1400, 2.0, T, 6, { robe: true, hat: 'shawl', cloth: '#e8dcc0', col: '#2a3a20', rim: 'rgba(255,238,170,.95)', hands: [[-82, -215], [82, -215]] });
  for (let i = 0; i < 18; i++) leaf(810 + Math.sin(i) * 20, 970, 120, i / 17 * Math.PI + Math.PI + Math.sin(T * 2 + i) * .08, i % 2 ? '#4f7a2a' : '#74a040');
  glow(810, 950, 170, '220,255,150', .5);
  for (let i = 0; i < 26; i++){ const p = fr(hs(i + 3) + T * .18); leaf(810 + Math.sin(p * 7 + i) * 210, 1400 - p * 1100, 30, T * 2 + i, `rgba(150,200,80,${Math.sin(p * Math.PI)})`); }
  fireflies(T, 18, 560, 500, 480, 800, 90);
  [[640, 90], [990, 120]].forEach(([cx, h], i) => candle(cx, 1440, h, 40, false, T, i * 7));
  x.restore();
  line([[650, -10], [430, H + 10]], '#f2e2c4', 9);
  const a = clamp((t - .8) / .6);
  words('THOSE WHO', 270, 280, 'bold 48px Georgia, serif', '#ffb4a0', a); words('CURSE', 270, 370, 'bold 92px Georgia, serif', '#ff6a50', a);
  words('THOSE WHO', 810, 280, 'bold 48px Georgia, serif', '#fff0c0', a); words('HEAL', 810, 370, 'bold 92px Georgia, serif', '#d8f090', a);
}

// ---------- 17. dawn: the solitary boat ----------
function boat(px, py, s, T){
  x.save(); x.translate(px, py); x.scale(s, s);
  for (let j = 0; j < 9; j++) fill(`rgba(46,28,20,${.42 - j * .042})`, -180 + j * 15 + Math.sin(T * 2.2 + j) * (5 + j * 2), 48 + j * 14, 360 - j * 30, 8);
  x.rotate(Math.sin(T * .9) * .018);
  x.fillStyle = '#3a2415'; x.beginPath(); x.moveTo(-200, -44); x.quadraticCurveTo(-130, 46, 0, 46); x.quadraticCurveTo(135, 46, 214, -56); x.quadraticCurveTo(0, -6, -200, -44); x.fill();
  [8, 27].forEach(y => { x.strokeStyle = 'rgba(15,8,4,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-178 + y, -30 + y * .7); x.quadraticCurveTo(0, y + 6, 190 - y, -40 + y * .8); x.stroke(); });
  x.strokeStyle = '#a87a4c'; x.lineWidth = 9; x.beginPath(); x.moveTo(-200, -44); x.quadraticCurveTo(0, -6, 214, -56); x.stroke();
  fill('#5a3a20', -52, -30, 104, 10);
  line([[-70, -36], [95, -12], [150, 30]], '#6a4628', 9); oval(154, 34, 12, 24, '#6a4628', -.8);
  line([[150, -40], [156, -128], [186, -138]], '#3a2415', 8); const sw = Math.sin(T * 1.8) * .25;
  x.translate(186, -138); x.rotate(sw); line([[0, 0], [0, 20]], '#222', 3); glow(0, 36, 90, '255,190,90', .65); fill('#ffd27a', -12, 22, 24, 30); fill('#2a1a0e', -15, 18, 30, 7); fill('#2a1a0e', -15, 50, 30, 7);
  x.restore();
}
function heron(px, py, s, T, seed){
  const f = Math.sin(T * 4.2 + seed); x.save(); x.translate(px, py); x.scale(s, s);
  const wing = (d, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(-10, -4); x.quadraticCurveTo(-40, -90 * f * d, -110, -100 * f * d - 6); x.quadraticCurveTo(-50, -20 * f * d + 14, 24, 4); x.fill(); };
  wing(.75, '#cfd4d8'); oval(0, 0, 52, 17, '#f2f4f4', -.1); line([[40, -6], [66, -18], [80, -34], [100, -36]], '#f2f4f4', 9); line([[100, -36], [134, -32]], '#d89a30', 6); line([[-48, 6], [-112, 22]], '#4a4030', 4); wing(1, '#ffffff'); x.restore();
}
function dawnSky(e){
  fill(grad(0, 1080, [[0, '#41607e'], [.55, '#b7a5a8'], [1, '#f4cf9f']]));
  glow(560, 960, 640, '255,224,170', .55);
  x.save(); x.translate(560, 990 - e * 110); for (let i = 0; i < 11; i++){ const a = Math.PI + (i + .5) * Math.PI / 11; poly([[0, 0], [Math.cos(a - .045) * 1100, Math.sin(a - .045) * 1100], [Math.cos(a + .045) * 1100, Math.sin(a + .045) * 1100]], `rgba(255,236,190,${.05 + .05 * e})`); } x.restore();
  oval(560, 990 - e * 110, 76, 76, '#ffedc4');
}
function shotDawn(T, k, t){
  dawnSky(k * .5); mist(360, T, .25, 34, 150, '255,225,205');
  x.save(); cam(1.3 - .14 * ease(k), 540, 1250);
  ridge(1070, 340, 2, '#8495a6', 0, .3); mist(900, T, .5, 20, 31, '235,228,225');
  ridge(1085, 230, 5, '#57706f'); ridge(1100, 110, 8, '#2f4a45');
  palm(70, 1098, 210, T, '#263f3a', 2); palm(140, 1098, 160, T, '#263f3a', 6); palm(1010, 1098, 190, T, '#263f3a', 9);
  water(1095, T, '#d8bda2', '#213746', '255,236,205', 560);
  const bx = 380 + t * 26, by = 1340 + Math.sin(T * 1.3) * 5;
  for (let i = 0; i < 5; i++){ const p = fr(T * .25 + i / 5); x.strokeStyle = `rgba(255,240,215,${.45 * (1 - p)})`; x.lineWidth = 3; x.beginPath(); x.ellipse(bx, by + 42, 180 + p * 260, 18 + p * 38, 0, 0, TAU); x.stroke(); }
  boat(bx, by, 1.15, T);
  // fish jumping
  const j = (t - 2.6) / .8;
  if (j > 0 && j < 1){ const fx = 790 + j * 120, fy = 1420 - Math.sin(j * Math.PI) * 190; x.save(); x.translate(fx, fy); x.rotate((j - .5) * 2.4); oval(0, 0, 40, 15, '#35505a'); poly([[-34, 0], [-62, -18], [-62, 18]], '#35505a'); x.restore(); }
  [[790, .0], [910, .8]].forEach(([sx, at]) => { const p = (t - 2.6 - at) / .9; if (p > 0 && p < 1){ x.strokeStyle = `rgba(255,245,225,${1 - p})`; x.lineWidth = 4; x.beginPath(); x.ellipse(sx, 1424, 12 + p * 110, 3 + p * 24, 0, 0, TAU); x.stroke(); for (let i = 0; i < 8; i++) oval(sx + Math.cos(i) * p * 60, 1424 - Math.sin(p * Math.PI) * (30 + hs(i) * 60), 3, 4, `rgba(255,245,225,${1 - p})`); } });
  mist(1120, T, .5, 30, 41, '240,232,228'); mist(1650, T, .16, 56, 61, '240,232,228');
  x.restore();
  for (let i = 0; i < 4; i++){ const go = t - .9 - i * .35; if (go > 0) heron(-160 + go * 260 - i * 30, 800 - go * 70 + i * 90, .9 - i * .09, T, i * 1.7); }
}

// ---------- 18. roadside signs ----------
function shotSign(T, k, t){
  fill(grad(0, 1150, [[0, '#56708a'], [1, '#e6c7a4']])); glow(820, 800, 500, '255,224,170', .5);
  ridge(1080, 340, 2, '#8495a6', 0, .3); mist(880, T, .5, 26, 160, '235,228,225'); ridge(1130, 240, 5, '#48635e'); ridge(1180, 130, 8, '#233a32');
  for (let i = 0; i < 9; i++){ palm(i * 135 + (i % 2) * 30, 1190, 150 + hs(i) * 130, T, '#1b302a', i); canopy(i * 140, 1170, 66, '#1b302a', i * 4); }
  fill(grad(1180, H, [[0, '#4a5a30'], [1, '#101608']]), 0, 1180, W, H - 1180);
  fill('#38363a', 0, 1330, W, 210); for (let i = 0; i < 7; i++) fill('#d8c47a', fr(i / 7) * 1200 - 60, 1430, 90, 10);
  // passing car with headlights
  const cx = -320 + (t - .25) * 600;
  if (cx > -320 && cx < 1500){ x.save(); x.translate(cx, 1440 + Math.sin(T * 30) * 2); poly([[180, -40], [620, -110], [620, 60]], 'rgba(255,240,180,.2)');
    x.fillStyle = '#7a2420'; x.beginPath(); x.roundRect(-190, -80, 380, 90, 34); x.fill(); x.beginPath(); x.moveTo(-110, -76); x.quadraticCurveTo(-80, -156, 10, -154); x.quadraticCurveTo(80, -150, 116, -76); x.fill(); poly([[-84, -86], [-62, -136], [-6, -138], [-6, -86]], '#b8d0d8'); poly([[10, -138], [56, -132], [86, -86], [10, -86]], '#b8d0d8');
    [-118, 112].forEach(w => { oval(w, 12, 46, 46, '#0c0c0e'); oval(w, 12, 20, 20, '#8a8a90'); line([[w - Math.cos(T * 14) * 18, 12 - Math.sin(T * 14) * 18], [w + Math.cos(T * 14) * 18, 12 + Math.sin(T * 14) * 18]], '#333', 4); }); oval(184, -42, 12, 18, '#fff2b0'); x.restore(); }
  // the hand-painted sign
  x.save(); cam(1 + k * .16, 540, 760);
  line([[340, 1320], [340, 560]], '#3a2415', 30); line([[740, 1320], [740, 560]], '#3a2415', 30);
  x.save(); x.translate(540, 590); x.rotate(Math.sin(T * 1.5) * .008); x.translate(-540, -590);
  x.fillStyle = '#7a4a26'; x.beginPath(); x.roundRect(210, 570, 660, 390, 20); x.fill(); x.fillStyle = '#e8d6a8'; x.beginPath(); x.roundRect(234, 594, 612, 342, 12); x.fill();
  x.textAlign = 'center'; x.fillStyle = '#8a1c14'; x.font = 'bold 116px Georgia, serif'; x.fillText('BRUJOS', 540, 722);
  x.fillStyle = '#25331c'; x.font = 'bold 52px Georgia, serif'; x.fillText('LIMPIAS · LECTURAS', 540, 812, 570);
  poly([[340, 868], [660, 868], [660, 842], [750, 886], [660, 930], [660, 904], [340, 904]], '#8a1c14');
  x.restore();
  for (let i = 0; i < 12; i++){ const lx = 260 + i * 51, ly = 540 + Math.sin(i / 11 * Math.PI) * 26, on = (Math.floor(T * 3) + i) % 3 !== 0, c = ['255,90,60', '255,200,70', '90,220,140'][i % 3]; oval(lx, ly, 10, 13, on ? `rgb(${c})` : '#55483a'); if (on) glow(lx, ly, 42, c, .7); }
  line([[250, 528], [540, 556], [830, 528]], '#22180e', 3);
  x.restore();
  butterfly(180, 1050, T, 11, '#e8c43a'); bird(180 + t * 90, 420, 1, T, 3, '#26323a'); bird(100 + t * 90, 470, .8, T, 5, '#26323a');
  mist(1250, T, .3, 40, 170, '240,232,228'); jungleFrame(T, '#0d1a14', .9);
}

// ---------- 19. the veil ----------
function shotVeil(T, k, t){
  const e = ease(k);
  dawnSky(.4 + .6 * e); stars(T, 40, 300, 200);
  x.save(); cam(1.75 - .75 * e, 540, 1300);
  ridge(1070, 340, 2, '#8495a6', 0, .3); mist(900, T, .5, 20, 31, '235,228,225');
  ridge(1085, 230, 5, '#57706f'); ridge(1100, 110, 8, '#2f4a45');
  water(1095, T, '#d8bda2', '#213746', '255,236,205', 560);
  boat(470 + t * 10, 1340 + Math.sin(T * 1.3) * 5, .95, T);
  // faint figures standing in the mist
  const seen = clamp((t - 1.2) / 1.6);
  [[150, 1215, .62], [330, 1170, .45], [760, 1165, .42], [930, 1225, .66], [620, 1150, .34]].forEach(([px, py, s], i) => {
    x.save(); x.globalAlpha = seen * (.36 + .14 * Math.sin(T * 1.3 + i * 2)); x.shadowColor = '#fff6e0'; x.shadowBlur = 34;
    person(px + Math.sin(T * .5 + i) * 14, py - clamp(t / 6) * 30, s, T, i, { robe: true, hat: 'hood', col: '#fff4e2', hands: [[-40, -140], [40, -140]] }); x.restore(); });
  // the veil itself: a slow curtain of light over the water
  x.save(); x.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 46; j++){ const bx = j * 26 - 60, a = clamp(t / 2) * (.025 + .04 * Math.pow(Math.max(0, Math.sin(j * .45 - T * 1.1)), 2));
    const g = x.createLinearGradient(0, 560, 0, 1240); g.addColorStop(0, 'rgba(190,220,255,0)'); g.addColorStop(.6, `rgba(215,235,255,${a})`); g.addColorStop(1, 'rgba(255,230,200,0)');
    x.strokeStyle = g; x.lineWidth = 20; x.beginPath(); x.moveTo(bx + Math.sin(T * .8 + j * .3) * 40, 560); x.bezierCurveTo(bx + Math.sin(T + j * .25) * 70, 800, bx - Math.sin(T * .9 + j * .35) * 70, 1000, bx + Math.sin(T * .7 + j * .2) * 30, 1240); x.stroke(); }
  x.restore();
  mist(1120, T, .5, 30, 41, '240,232,228'); mist(1300, T, .22, 44, 51, '240,232,228'); mist(1650, T, .18, 56, 61, '240,232,228');
  x.restore();
  fireflies(T, 20, 0, 900, W, 500, 130);
  for (let i = 0; i < 7; i++) bird(fr(hs(i) + t * .03) * 1200 - 60, 420 + hs(i + 1) * 200, .6, T, i, '#2c3a48');
}
