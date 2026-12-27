// The scenes. fn(T, k, t): T = film time, k = progress 0..1, t = seconds into the shot.
const up = (t, a, d) => ease(clamp((t - a) / d)), bump = (t, a, i, b, o) => up(t, a, i) * (1 - up(t, b, o));
const rect = (a, b, w, h, col) => fill(col, a, b, w, h);
function rr(a, b, w, h, r, col){ x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }
const shade = (fn, col) => group(1, () => { fn(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; fill(col); x.restore(); });   // light a figure to match the room
const ghost = (alpha, fn, col) => group(alpha, () => { fn(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; fill(col); x.restore(); });
const jolt = (t, hits) => hits.reduce((s, h) => s + (t > h ? Math.sin((t - h) * 55) * Math.exp(-(t - h) * 12) : 0), 0);
const sky = (a, b, c, y = 1300) => fill(grad(0, y, [[0, a], [.6, b], [1, c]]));
const BK = {};

// ---------- the house, inside and out ----------
function walls(T, col, floorY = 1400, lit = 1){
  fill(col); for (let i = -1; i < 11; i++){ rect(i * 116, 0, 6, floorY, 'rgba(0,0,0,.28)'); rect(i * 116 + 6, 0, 3, floorY, 'rgba(255,255,255,.07)'); for (let j = 0; j < 3; j++) curve([[i * 116 + 30 + hs(i + j) * 60, 100 + j * 430], [i * 116 + 50 + hs(i + j + 2) * 40, 250 + j * 430], [i * 116 + 36 + hs(i + j) * 60, 420 + j * 430]], 'rgba(0,0,0,.08)', 3); }
  rect(-60, floorY - 46, 1200, 46, 'rgba(0,0,0,.3)');
  fill(grad(floorY, H, [[0, '#4a2c1c'], [1, '#160c08']]), -60, floorY, 1200, H - floorY + 60);
  for (let i = 0; i < 11; i++) line([[540 + (i - 5) * 130, floorY], [540 + (i - 5) * 340, H + 40]], 'rgba(0,0,0,.45)', 4);
}
function shutterWindow(px, py, w, h, T, night = 1, broken = 0){
  rect(px - 16, py - 16, w + 32, h + 32, '#3a2418');
  x.save(); x.beginPath(); x.rect(px, py, w, h); x.clip();
  if (night){ fill(grad(py, py + h, [[0, '#101a40'], [1, '#35406a']]), px, py, w, h); moon(px + w * .7, py + h * .26, w * .1, .4); palm(px + w * .25, py + h + 40, h * .72, T, '#070b18', 2); }
  else { fill(grad(py, py + h, [[0, '#7fc4ee'], [1, '#ffe3b0']]), px, py, w, h); palm(px + w * .28, py + h + 40, h * .72, T, '#2f6b3c', 2); palm(px + w * .82, py + h + 60, h * .5, T, '#3d7a40', 5); }
  x.restore();
  if (broken){ for (let i = 0; i < 9; i++){ const a = i * TAU / 9 + .3, r0 = w * (.2 + hs(i) * .14), r1 = w * (.2 + hs(i + 1) * .14), cx = px + w / 2, cy = py + h / 2; poly([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.2], [cx + Math.cos(a) * w, cy + Math.sin(a) * h], [cx + Math.cos(a + TAU / 9) * w * .9, cy + Math.sin(a + TAU / 9) * h * .9]].map(([a2, b2]) => [clamp(a2, px, px + w), clamp(b2, py, py + h)]), 'rgba(190,220,240,.4)'); line([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.2], [clamp(cx + Math.cos(a) * w, px, px + w), clamp(cy + Math.sin(a) * h, py, py + h)]], 'rgba(235,248,255,.85)', 4); } }
  else { line([[px + w / 2, py], [px + w / 2, py + h]], '#3a2418', 14); line([[px, py + h / 2], [px + w, py + h / 2]], '#3a2418', 14); }
  [-1, 1].forEach(d => { const sx = d < 0 ? px - 16 - w * .34 : px + w + 16; rect(sx, py - 16, w * .34, h + 32, '#2f6a68'); for (let i = 0; i < 9; i++) rect(sx + 10, py + i * (h / 9), w * .34 - 20, 12, 'rgba(0,0,0,.3)'); });
}
function portrait(px, py, s, T, o = {}){ x.save(); x.translate(px, py); x.scale(s, s); rr(-190, -240, 380, 480, 24, '#8a6a30'); rr(-164, -214, 328, 428, 12, '#d8c49a');
  x.save(); x.beginPath(); x.rect(-164, -214, 328, 428); x.clip(); oval(0, 250, 180, 150, '#4f3f60'); x.translate(0, -10); x.scale(.72, .72); head(o.still ? 0.9 : T, 'gran', { look: o.look || [0, 0], brow: o.brow || 0, mouth: o.mouth || 0, lid: o.lid }); x.restore(); fill('rgba(120,90,40,.16)', -164, -214, 328, 428); x.restore(); }
function table(cx, top, w, col = '#6b4026'){ rect(cx - w / 2 + 30, top + 30, 30, 1620 - top, '#3a2014'); rect(cx + w / 2 - 60, top + 30, 30, 1620 - top, '#3a2014'); rr(cx - w / 2, top, w, 46, 10, col); rect(cx - w / 2, top + 4, w, 7, 'rgba(255,220,170,.28)'); }
function oilLamp(px, base, T, on = 1){ oval(px, base - 8, 62, 14, '#7c6030'); blob([[px - 40, base - 12], [px - 52, base - 60], [px - 18, base - 92], [px + 18, base - 92], [px + 52, base - 60], [px + 40, base - 12]], '#b08a40'); rr(px - 22, base - 112, 44, 24, 6, '#7c6030'); x.save(); x.globalAlpha = .35; blob([[px - 30, base - 110], [px - 40, base - 180], [px - 14, base - 240], [px + 14, base - 240], [px + 40, base - 180], [px + 30, base - 110]], '#cfe2f0'); x.restore(); if (on > 0){ glow(px, base - 160, 520, '255,170,70', .34 * on * (.92 + .08 * Math.sin(T * 13))); flame(px, base - 118, .8 * on, T, 3); } }
function cabinet(cx, base, s, T, open, inside, locked){
  x.save(); x.translate(cx, base); x.scale(s, s); const w = 620, h = 900;
  rect(-w / 2 - 20, -h - 36, w + 40, 46, '#5a3018'); rect(-w / 2, -h, w, h, '#47240f'); rect(-w / 2 + 34, -h + 40, w - 68, h - 130, '#1b0d06'); rect(-w / 2 + 34, -270, w - 68, 26, '#5a3018'); rect(-w / 2 - 10, -60, w + 20, 60, '#3a1c0c');
  if (inside) inside();
  [-1, 1].forEach(d => { const hinge = d * (w / 2 - 34), mid = hinge - d * (w / 2 - 34) * (1 - open * 1.72), top = -h + 40, bot = -90;
    const dy = open * 36; poly([[hinge, top], [mid, top - dy], [mid, bot + dy], [hinge, bot]], '#6a371c'); const a = lerp(hinge, mid, .16), b = lerp(hinge, mid, .84); poly([[a, top + 50], [b, top + 50 - dy * .7], [b, bot - 50 + dy * .7], [a, bot - 50]], '#582c14'); line([[a, top + 50], [b, top + 50 - dy * .7], [b, bot - 50 + dy * .7], [a, bot - 50], [a, top + 50]], '#341708', 8); oval(lerp(hinge, mid, .9), -460, 15, 18, '#c8a050'); });
  if (locked !== undefined){ const f = locked; x.save(); x.translate(0, -400 + f * f * 900); x.rotate(f * 2.4); x.strokeStyle = '#8a909a'; x.lineWidth = 18; x.beginPath(); x.arc(0, -30, 34, Math.PI, f > .02 ? TAU - .9 : TAU); x.stroke(); rr(-50, -30, 100, 90, 16, '#b58a3a'); oval(0, 6, 12, 14, '#2a1a08'); rect(-4, 10, 8, 26, '#2a1a08'); x.restore(); }
  x.restore();
}
function paper(px, py, w, h, r){ x.save(); x.translate(px, py); x.rotate(r); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 14; blob([[-w / 2, -h / 2], [0, -h / 2 - 8], [w / 2, -h / 2 + 6], [w / 2 + 6, 0], [w / 2 - 4, h / 2], [0, h / 2 + 8], [-w / 2 + 6, h / 2 - 4], [-w / 2 - 6, 0]], '#e8d6a8'); x.shadowColor = 'transparent'; for (let i = 0; i < 12; i++) oval((hs(i) - .5) * w * .9, (hs(i + 7) - .5) * h * .9, 4 + hs(i + 3) * 14, 3 + hs(i + 4) * 8, 'rgba(120,80,30,.13)'); x.restore(); }
function exterior(T, o = {}){
  const day = o.day;
  if (day){ sky('#6fb0e4', '#bfe0ee', '#ffd9a8'); glow(860, 420, 420, '255,225,160', .6); oval(860, 420, 76, 76, '#fff1c4'); }
  else { sky('#05071a', '#1a1c46', '#55406a'); stars(T, 90, 700, 3); moon(880, 420, 62, .34); for (let i = 0; i < 5; i++) glow(fr(hs(i) + T * .008) * 1600 - 260, 220 + hs(i + 2) * 420, 300, '30,30,62', .8); }
  hills(1150, 90, 4, day ? '#5d8c62' : '#121a2e'); palm(90, 1330, 820, T, day ? '#2d6638' : '#070b16', 1); palm(1000, 1300, 700, T, day ? '#356f3c' : '#070b16', 6); palm(220, 1200, 420, T, day ? '#4a7c48' : '#0c1222', 9);
  const c = v => day ? v : mixc(v, '#141a3a', .58);
  poly([[150, 850], [540, 620], [930, 850]], c('#a04a2e')); for (let i = 0; i < 14; i++) line([[180 + i * 56, 848], [540 + (i - 6.5) * 6, 640]], 'rgba(0,0,0,.22)', 7); line([[150, 850], [540, 620], [930, 850]], c('#c4643c'), 16);
  rect(200, 840, 680, 480, c('#5fb0a6')); for (let i = 0; i < 12; i++) rect(200 + i * 58, 840, 4, 480, 'rgba(0,0,0,.14)');
  poly([[170, 930], [910, 930], [950, 990], [130, 990]], c('#8a3c24')); [190, 420, 660, 890].forEach(a => rect(a - 11, 985, 22, 340, c('#f0e6d0')));
  // door and windows
  const d = o.door || 0; rect(470, 1040, 140, 280, '#140b08'); if (d > 0){ glow(540, 1180, 180, '255,200,110', .3 * (o.lit || 0)); } rect(470, 1040, 140 * (1 - d * .75), 280, c('#7a3f22')); oval(470 + 118 * (1 - d * .75), 1190, 8, 8, '#d8b060');
  [260, 716].forEach((a, i) => { const lit = i ? (o.lit || 0) : (o.lit2 || 0); rect(a - 10, 1056, 124, 154, c('#f0e6d0')); rect(a, 1066, 104, 134, '#0c1020'); if (lit > 0){ rect(a, 1066, 104, 134, `rgba(255,190,90,${lit})`); glow(a + 52, 1132, 230, '255,180,80', .4 * lit); } if (i && o.broken){ for (let j = 0; j < 7; j++){ const an = j * .9; line([[a + 52, 1132], [a + 52 + Math.cos(an) * 60, 1132 + Math.sin(an) * 72]], '#e4f0ff', 4); } } else { rect(a + 49, 1066, 6, 134, c('#f0e6d0')); rect(a, 1130, 104, 6, c('#f0e6d0')); } });
  rect(120, 1318, 840, 30, c('#c9b896')); fill(grad(1346, H, [[0, day ? '#8a6a44' : '#1c1a2a'], [1, day ? '#4a3420' : '#08080f']]), -60, 1346, 1200, 640); poly([[470, 1346], [610, 1346], [780, H], [300, H]], day ? '#b08a5c' : '#2a2436');
  for (let i = 0; i < 60; i++){ const px = hs(i + 4) * 1180 - 50, py = 1340 + hs(i + 8) * 560; if (Math.abs(px - 540) > 90 + (py - 1346) * .4) [-.5, 0, .5].forEach(a => line([[px, py], [px + a * 30 + Math.sin(T * 1.7 + i) * 5, py - 30 - hs(i) * 20]], day ? '#47703a' : '#141f26', 5)); }
}
function clockFace(px, py, r, hr, min, T){ oval(px, py, r + 16, r + 16, '#5a3018'); oval(px, py, r, r, '#e8ddc0'); for (let i = 0; i < 12; i++){ const a = i * TAU / 12; line([[px + Math.sin(a) * r * .8, py - Math.cos(a) * r * .8], [px + Math.sin(a) * r * .92, py - Math.cos(a) * r * .92]], '#3a2418', i % 3 ? 4 : 9); } const am = min / 60 * TAU, ah = (hr + min / 60) / 12 * TAU; line([[px, py], [px + Math.sin(ah) * r * .5, py - Math.cos(ah) * r * .5]], '#1a0f0a', 13); line([[px, py], [px + Math.sin(am) * r * .76, py - Math.cos(am) * r * .76]], '#1a0f0a', 8); const s = Math.floor(T) / 60 * TAU; line([[px, py], [px + Math.sin(s) * r * .82, py - Math.cos(s) * r * .82]], '#a81c22', 3); oval(px, py, 10, 10, '#a81c22'); }
function crumbs(px, base, T, n, fall){ for (let i = 0; i < n; i++){ const p = fr(hs(i) + T * (1.1 + hs(i + 1))); oval(px + (hs(i + 2) - .5) * 190 + (fall ? Math.sin(p * 4 + i) * 8 : 0), fall ? base - 190 + p * p * 190 : base - hs(i + 3) * 14, 5 + hs(i + 4) * 5, 4 + hs(i + 5) * 3, '#d9a85c'); } }
function bread(px, py, s){ x.save(); x.translate(px, py); x.scale(s, s); oval(0, 30, 130, 20, 'rgba(0,0,0,.35)'); blob([[-120, 26], [-112, -30], [-50, -62], [50, -62], [112, -30], [120, 26], [0, 36]], '#c58a3e'); [-55, 5, 62].forEach(a => curve([[a - 24, -44], [a, -24], [a + 16, -10]], '#f0cf8c', 13)); oval(-30, -40, 60, 12, 'rgba(255,230,170,.3)'); x.restore(); }

// ---------- scene 1: the warning ----------
BK.village = (T, k, t) => {
  cam(1.02 + k * .12, 540, 1080); exterior(T, { lit: .0 });
  const eyes = up(t, 2.6, .5) * (1 - .9 * bump(t, 4.3, .08, 4.45, .1)); rect(716, 1066, 104, 134, '#05060c'); if (eyes > 0){ [-1, 1].forEach(d => { glow(768 + d * 17, 1130, 40, '255,160,40', .8 * eyes); oval(768 + d * 17, 1130, 7, 5 * eyes, '#ffc24a'); }); } rect(765, 1066, 6, 134, '#3a4a5c'); rect(716, 1130, 104, 6, '#3a4a5c');
  const fl = bump(t, 1.5, .03, 1.56, .25) + .6 * bump(t, 1.82, .02, 1.86, .3); if (fl > 0){ bolt(260, 60, 800, 4, fl); fill(`rgba(200,215,255,${fl * .3})`); }
  fireflies(T, 16, 60, 1100, 960, 600, 3); mist(1360, T, .18, 50, 2, '150,160,200'); vig(.6);
};
BK.serve = (T, k, t) => {
  cam(1.08 + k * .1, 540, 1000); walls(T, '#3f3424', 1500); glow(540, 900, 700, '255,170,80', .18);
  table(540, 1300, 900); chichi(470, 1300, 1.4, T, { glow: .25 + .2 * up(t, .9, .8), tilt: -.08 + up(t, 1.0, .9) * .13 });
  candle(880, 1300, 230, 56, false, T, 4); candle(150, 1300, 160, 48, true, T, 9); motes(T, 30, 5); vig(.75);
};
BK.refuse = (T, k, t) => {
  const on = up(t, 2.2, .5), shakeA = up(t, 3.4, .1) * Math.exp(-Math.max(0, t - 3.4) * 3);
  cam(1.0 + k * .34, 540, 930, Math.sin(T * 61) * shakeA * 14, Math.cos(T * 53) * shakeA * 9);
  fill(grad(0, H, [[0, '#07050c'], [.6, '#1a0e10'], [1, '#050305']])); glow(540, 900, 640, '255,120,40', .1 + .14 * on);
  chichi(540, 1650, 2.5, T, { glow: on, tilt: .16 * Math.sin(up(t, 3.1, 1.4) * Math.PI), mouth: up(t, 3.6, .9) * .5, noShadow: true });
  group(.62 * (1 - .75 * on), () => fill('#04030a'));
  const fl = bump(t, 1.1, .02, 1.15, .3) + bump(t, 3.4, .02, 3.45, .4); if (fl > 0) fill(`rgba(190,205,255,${fl * .3})`); motes(T, 24, 8, '255,150,90'); vig(.85);
};

// ---------- scene 2: the discovery ----------
function grandmaRoom(T){
  walls(T, '#6f9c8c', 1400); shutterWindow(120, 430, 250, 420, T, 0); portrait(760, 640, .72, T, { look: [-.9 + 1.8 * up(fr(T / 8) * 8, 3, .8), .2] });
  x.save(); x.globalCompositeOperation = 'screen'; poly([[120, 440], [370, 440], [900, 1700], [430, 1700]], 'rgba(255,214,140,.16)'); x.restore();
}
function cloth(cx, base, w, h){ blob([[cx - w / 2 - 20, base], [cx - w / 2, base - h * .6], [cx - w * .26, base - h], [cx + w * .24, base - h * .92], [cx + w / 2, base - h * .55], [cx + w / 2 + 24, base]], '#d9d4c6'); [-.3, -.08, .16, .34].forEach(a => curve([[cx + a * w, base - h * .86], [cx + a * w * 1.14, base - h * .42], [cx + a * w * 1.05, base - 6]], 'rgba(90,90,110,.28)', 9)); }
BK.cleaning = (T, k, t) => {
  cam(1.02 + k * .1, 500, 1150); grandmaRoom(T); cabinet(850, 1420, .52, T, 0, null, 0); cloth(150, 1470, 300, 260);
  const walkK = up(t, 0, 2.2), wipe = Math.sin(T * 7) * 30 * up(t, 2.2, .3);
  human(lerp(160, 440, walkK), 1640, .86, T, 'miguel', { walk: walkK < .98, look: [.9, t > 2.6 ? -.1 : .2], smile: .2, hands: [[-170, -390], [walkK > .9 ? 226 + wipe : 170, walkK > .9 ? -560 + Math.abs(wipe) * .4 : -380]] });
  if (walkK > .9){ x.save(); const px = lerp(160, 440, walkK) + (226 + wipe) * .86, py = 1640 + (-560 + Math.abs(wipe) * .4) * .86; taper([[px, py], [px + 56, py - 92]], 12, 10, '#5a3418'); for (let i = 0; i < 16; i++) leaf(px + 56, py - 92, 76, -2.4 + i * .13 + Math.sin(T * 8 + i) * .08, '#d8b060'); x.restore(); for (let i = 0; i < 8; i++){ const p = fr(T * .9 + i / 8); glow(px + 60 + p * 150, py - 90 - p * 90 + hs(i) * 60, 26 + p * 50, '235,215,170', .3 * (1 - p)); } }
  motes(T, 60, 11); vig(.5);
};
BK.cabinet = (T, k, t) => {
  cam(1.0 + ease(k) * .34, 540, 930); walls(T, '#55806f', 1500); glow(160, 500, 600, '255,210,140', .22);
  const fall = up(t, .35, .5), open = up(t, .8, 1.0);
  cabinet(540, 1500, 1.0, T, open, () => { glow(0, -500, 300, '255,200,120', .14 * open); chichi(-20, -270, .92, T, { still: 1, glow: 0, noShadow: true }); paper(170, -325, 140, 100, -.14); for (let i = 0; i < 4; i++) line([[125, -346 + i * 20], [205 - i * 8, -354 + i * 20]], '#5a3a1a', 5); }, fall < 1 ? fall : undefined);
  for (let i = 0; i < 40; i++){ const p = clamp((t - .9 - hs(i) * .5) / 1.6); if (p > 0 && p < 1) oval(540 + (hs(i + 2) - .5) * 700 * p, 800 + hs(i + 3) * 400 + p * p * 200, 3, 3, `rgba(230,210,180,${.6 * (1 - p)})`); }
  motes(T, 40, 13); vig(.65);
};
BK.note = (T, k, t) => {
  cam(1.03 + k * .07, 540, 900); walls(T, '#2c2018', 1600); group(1, () => { chichi(830, 1520, 1.5, T, { still: 1, glow: up(t, 4.2, .7), noShadow: true }); }, 9 - 6 * up(t, 4.2, .7)); glow(180, 500, 700, '255,170,80', .26);
  const bob = Math.sin(T * 1.4) * 7;
  paper(500, 860 + bob, 780, 800, -.025);
  x.save(); x.translate(500, 860 + bob); x.rotate(-.025); x.textAlign = 'center';
  [['Never feed it', -230, 0], ['after midnight.', -120, 1], ['Never let it', 100, 2], ['hear your name.', 210, 3]].forEach(([s, y, i]) => { const p = clamp((t - [2.75, 3.6, 4.55, 5.2][i]) / .7); x.save(); x.beginPath(); x.rect(-390, y - 90, 780 * (.12 + .88 * p), 130); x.clip(); x.globalAlpha = .22 + .78 * p; x.font = 'italic bold 80px Georgia, serif'; x.fillStyle = '#3a160c'; x.fillText(s, 0, y); x.restore(); });
  line([[-150, -30], [-40, -22], [40, -34], [150, -26]], 'rgba(90,30,16,.55)', 5); x.restore();
  mitt(150, 1220 + bob, 4.0, -1.0, '#b97f58'); mitt(850, 1215 + bob, 4.0, -2.14, '#b97f58'); taper([[-60, 1560 + bob], [130, 1270 + bob]], 190, 120, '#4c7a86'); taper([[1100, 1560 + bob], [880, 1265 + bob]], 190, 120, '#4c7a86');
  motes(T, 24, 17); vig(.7);
};
function kitchen(T, night){
  walls(T, night ? '#1f2c40' : '#b9925e', 1420); shutterWindow(130, 420, 250, 360, T, night);
  rect(600, 520, 420, 22, '#4a2a16'); [650, 760, 870, 960].forEach((a, i) => { rr(a - 40, 520 - 90 - (i % 2) * 24, 80, 90 + (i % 2) * 24, 14, mixc(['#8fb0b8', '#c8a060', '#a86048', '#7c9868'][i], '#10142a', night * .55)); rect(a - 34, 520 - 104 - (i % 2) * 24, 68, 16, '#3a2a1c'); });
  [700, 830, 940].forEach((a, i) => { const s = Math.sin(T * 1.1 + i) * .03; line([[a, 545], [a + s * 200, 640]], '#2a1a10', 6); oval(a + s * 260, 690 + (i % 2) * 14, 46 - i * 4, 46 - i * 4, mixc('#3a3a40', '#0c0f1c', night * .5)); });
  rect(-60, 1220, 1200, 46, night ? '#232c3e' : '#d8c8a8'); rect(-60, 1262, 1200, 320, night ? '#141b2a' : '#6a8a80'); [60, 420, 780].forEach(a => { line([[a, 1300], [a + 290, 1300], [a + 290, 1540], [a, 1540], [a, 1300]], 'rgba(0,0,0,.35)', 7); oval(a + 260, 1400, 10, 10, '#c8a050'); });
}
BK.laugh = (T, k, t) => {
  cam(1.03 + k * .1, 560, 1000); kitchen(T, 0); glow(200, 500, 800, '255,210,140', .2);
  const set = up(t, .9, 1.0), leave = up(t, 2.45, 1.0), fx = lerp(690, 790, set), fy = lerp(1000, 1224, set);
  const mx = lerp(400, -260, leave);
  if (leave < 1) human(mx, 1790, 1.1, T, 'miguel', { walk: leave > .02, smile: 1, mouth: t < 1.9 ? Math.abs(Math.sin(T * 13)) * .55 : .1, lid: t < 1.9 ? .35 : 1, look: [.6, .2], tilt: t < 1.9 ? -.08 + Math.sin(T * 13) * .03 : 0, hands: [[-170, -390], set < 1 ? [(fx - 40 - mx) / 1.1, (fy - 120 - 1790) / 1.1] : [190, -470 + leave * 90]] });
  chichi(fx, fy, .62, T, { still: t < 3.0, glow: up(t, 3.2, .3) * .9, tilt: 0, turn: -up(t, 2.9, .45) * 1.3 });
  motes(T, 30, 19); vig(.55);
};

// ---------- scene 3: something moving ----------
function bedroom(T, lamp){
  walls(T, '#2a3454', 1380); shutterWindow(640, 380, 250, 360, T, 1);
  rect(80, 800, 46, 620, '#3a2014'); rect(90, 870, 30, 30, '#5a3420'); rect(860, 960, 40, 460, '#3a2014');
  rect(100, 1340, 780, 70, '#1c0f08'); [130, 840].forEach(a => rect(a, 1400, 36, 190, '#2c180c'));
  // night stand and lamp
  rect(925, 1170, 190, 30, '#4a2a16'); rect(945, 1200, 26, 390, '#2c180c'); oilLamp(1010, 1170, T, lamp);
}
const bedding = (T, lift = 0) => { rr(100, 1160 - lift, 780, 190, 40, '#d8d6cc'); rr(290, 1110 - lift, 610, 230, 70, '#8a3c46'); for (let i = 0; i < 6; i++) curve([[330 + i * 95, 1130 - lift], [350 + i * 95, 1230 - lift], [320 + i * 95, 1335 - lift]], 'rgba(0,0,0,.2)', 8); };
BK.bed = (T, k, t) => {
  const hits = [1.3, 1.9, 2.5, 3.0], j = jolt(t, hits); cam(1.04 + k * .12, 480, 1150, j * 6, j * 4); bedroom(T, 0);
  rr(130, 1110, 250, 110, 50, '#e8e6dc');
  const wake = up(t, 1.6, .25); blob([[190, 1190], [230, 1090], [330, 1100], [380, 1190]], '#3f5c66'); shade(() => { x.save(); x.translate(255, 1100 - wake * 20); x.rotate(-.34 + wake * .2); x.scale(.56, .56); head(T, 'miguel', { lid: .03 + wake, wide: up(t, 2.3, .3), mouth: up(t, 2.5, .4) * .4, brow: wake, look: [wake, wake] }); x.restore(); }, 'rgba(14,22,60,.3)');
  bedding(T, Math.abs(j) * 8);
  // claw marks appear under the bed
  for (let i = 0; i < 3; i++){ const p = clamp((t - 1.3 - i * .1) / .5); if (p > 0) line([[400 + i * 50, 1450], [lerp(400, 640, p) + i * 50, lerp(1450, 1600, p)]], '#c89a6a', 9); }
  hits.forEach((h, n) => { const p = (t - h) / .5; if (p > 0 && p < 1) for (let i = 0; i < 9; i++) oval(330 + n * 130 + (hs(i + n) - .5) * 180 * p, 1490 - hs(i + 2) * 90 * p, 6, 5, `rgba(210,170,130,${1 - p})`); });
  clockFace(400, 560, 110, 11, 48, T); moths(930, 930, T, 2); glow(700, 520, 500, '130,160,255', .14); vig(.72);
};
function moths(px, py, T, n){ for (let i = 0; i < n; i++){ const a = T * (2.2 + hs(i) * 2) * (i % 2 ? 1 : -1) + i * 2, mx = px + Math.cos(a) * (26 + hs(i + 2) * 60), my = py + Math.sin(a * 1.3) * (18 + hs(i + 3) * 44), f = Math.abs(Math.sin(T * 23 + i)) * 8 + 2; oval(mx - 5, my, 7, f * .6, 'rgba(235,225,200,.8)', .5); oval(mx + 5, my, 7, f * .6, 'rgba(235,225,200,.8)', -.5); } }
BK.light = (T, k, t) => {
  const on = up(t, .45, .08); cam(1.02 + k * .14, 540, 1250);
  fill(grad(0, H, [[0, '#1a1420'], [1, '#0a0608']])); rect(-60, 250, 1200, 480, '#4a2c3c'); rr(-60, 520, 1200, 260, 60, '#8a3c46'); rect(-60, 760, 1200, 70, '#2c180c'); for (let i = 0; i < 9; i++) curve([[i * 140, 540], [i * 140 + 30, 650], [i * 140, 760]], 'rgba(0,0,0,.2)', 8);
  fill(grad(1320, H, [[0, '#2a1810'], [1, '#5a3822']]), -60, 1320, 1200, 660); for (let i = 0; i < 11; i++) line([[540 + (i - 5) * 80, 1320], [540 + (i - 5) * 300, H]], 'rgba(0,0,0,.45)', 4);
  fill('#08050a', -60, 830, 1200, 500); [40, 990].forEach(a => rect(a, 830, 56, 600, '#2c180c'));
  glow(540 + Math.sin(t * 1.7) * 160, 1260, 560, '255,190,100', .42 * on); for (let i = 0; i < 26; i++) oval(120 + hs(i) * 840, 1220 + hs(i + 1) * 130, 4 + hs(i + 2) * 12, 3, 'rgba(160,130,100,.5)');
  poly([[520, 1270], [590, 1258], [606, 1272], [540, 1284]], '#b97f4a'); leaf(440, 1290, 60, .3 + Math.sin(T * 1.2) * .03, '#5c7a3a');   // all it left behind
  // he hangs his head over the edge to look
  const lean = up(t, .6, .9), look = Math.sin(Math.max(0, t - 1.4) * 2.6);
  const sy = lerp(330, 790, lean); [[210, 100], [450, 560]].forEach(([a, b]) => { taper([[a, sy - 20], [(a + b) / 2 + (b < 300 ? -50 : 50), sy + 70], [b, lerp(520, 838, lean)]], 96, 46, '#4c7a86'); }); blob([[150, sy - 300], [510, sy - 300], [540, sy - 40], [440, sy + 80], [220, sy + 80], [120, sy - 40]], '#4c7a86'); taper([[330, sy + 40], [330, sy + 130]], 96, 90, '#b97f58');
  x.save(); x.translate(330, lerp(300, 1010, lean)); x.rotate(Math.PI + .1); x.scale(.95, .95); head(T, 'miguel', { wide: .6, brow: .6, look: [-look, -.4], mouth: .15 }); x.restore();
  mitt(560, lerp(520, 838, lean), 1.9, 1.62, '#b97f58'); mitt(100, lerp(520, 838, lean), 1.9, 1.52, '#b97f58');
  if (on < 1) fill(`rgba(3,4,14,${.88 * (1 - on)})`); vig(.7);
};
BK.counter = (T, k, t) => {
  const pan = up(t, .5, 2.0); cam(1.12 + k * .08, 540, 1150, lerp(120, -110, pan), 0); kitchen(T, 1); glow(250, 600, 700, '110,140,230', .2);
  glow(700, 1180, 200, '170,200,255', .3); oval(700, 1222, 110, 20, 'rgba(0,0,0,.55)'); for (let i = 0; i < 9; i++) oval(640 + hs(i) * 130, 1214 + hs(i + 2) * 16, 10, 4, '#b97f4a', hs(i + 3) * 3);   // where it stood
  for (let i = 0; i < 9; i++){ const a = up(t, .6 + i * .22, .15); if (a <= 0) continue; x.save(); x.globalAlpha = a; const px = 720 - i * 82, py = 1335 + i * 16 + (i % 2) * 56; glow(px - 8, py, 62, '190,215,255', .2); oval(px, py, 30, 20, '#e2b47c'); [-1, 0, 1].forEach(d => oval(px - 37, py + d * 16, 11, 8, '#e2b47c')); x.restore(); }
  moths(250, 560, T, 3); vig(.75);
};
BK.doorway = (T, k, t) => {
  cam(1.0 + ease(k) * .5, 540, 1180); fill('#05060e');
  fill(grad(300, 1330, [[0, '#0d1226'], [1, '#27345a']]), 190, 300, 700, 1040); for (let i = 0; i < 6; i++) rect(230 + i * 118, 300, 5, 900, 'rgba(0,0,0,.3)');
  poly([[190, 1180], [890, 1180], [890, 1360], [190, 1360]], '#1c1c34'); for (let i = 0; i < 7; i++) line([[540 + (i - 3) * 90, 1180], [540 + (i - 3) * 170, 1360]], 'rgba(0,0,0,.5)', 4); glow(540, 1150, 420, '120,150,240', .22);
  shade(() => chichi(540, 1330, .95, T, { sit: 1, still: t < 2.2, tilt: up(t, 1.9, .5) * .22 }), 'rgba(12,20,56,.45)');
  const eye = up(t, .9, .3) * (1 - bump(t, 2.9, .06, 3.0, .12)); if (eye > 0){ x.save(); x.translate(540, 1330); x.scale(.95, .95); x.translate(0, -264); x.rotate(up(t, 1.9, .5) * .22); [-60, 60].forEach(a => { glow(a, -22, 70, '255,160,40', .7 * eye); oval(a, -22, 15, 13 * eye, '#ffc24a'); oval(a, -22, 4, 10 * eye, '#2a0c00'); }); x.restore(); }
  // the frame of the bedroom door
  rect(-60, -60, 250, 2040, '#141020'); rect(890, -60, 250, 2040, '#141020'); rect(-60, -60, 1200, 360, '#141020'); rect(172, 282, 18, 1078, '#3b2b2a'); rect(890, 282, 18, 1078, '#3b2b2a'); rect(172, 282, 736, 18, '#3b2b2a');
  poly([[890, 300], [890, 1360], [1010, 1520], [1010, 210]], '#3a2420'); oval(985, 900, 16, 20, '#a9843f');
  fill(grad(1360, H, [[0, '#24161a'], [1, '#08060a']]), -60, 1360, 1200, 640); poly([[190, 1360], [890, 1360], [1040, H], [40, H]], 'rgba(90,120,210,.1)'); vig(.75);
};

// ---------- scene 4: the offering ----------
function cornerRoom(T){ walls(T, '#242c4a', 1300); shutterWindow(690, 420, 230, 340, T, 1); glow(806, 590, 520, '120,150,240', .2); oilLamp(150, 1300, T, .75); }
BK.bread = (T, k, t) => {
  cam(1.02 + k * .14, 540, 1150); cornerRoom(T);
  chichi(640, 1470, 1.15, T, { still: 1, sit: 1 });
  const put = up(t, .5, 1.6), away = up(t, 2.5, 1.2), bx = lerp(100, 360, put), by = lerp(1100, 1480, put);
  bread(bx, by, 1.05); if (away < 1){ const hx = bx - 110 - away * 600, hy = by - 30 - away * 380; taper([[hx - 520, hy - 250], [hx - 40, hy - 30]], 150, 76, '#4c7a86'); mitt(hx, hy, 2.6, .5, '#b97f58'); }
  const see = up(t, 4.4, .5) * (1 - up(t, 5.4, .4)); if (see > 0){ x.save(); x.translate(640, 1470); x.scale(1.15, 1.15); x.translate(0, -264); [-86, 34].forEach(a => { glow(a, -22, 62, '255,160,40', .75 * see); oval(a, -20, 13, 11, `rgba(255,194,74,${see})`); oval(a - 4, -20, 4, 9, `rgba(42,12,0,${see})`); }); x.restore(); }
  motes(T, 26, 23); vig(.72);
};
BK.midnight = (T, k, t) => {
  cam(1.05 + k * .2, 540, 800); walls(T, '#1a2038', 1500); glow(540, 700, 620, '110,140,230', .22);
  const strike = t > .4; clockFace(540, 700, 330, strike ? 0 : 11, strike ? 0 : 59, T);
  if (strike){ const p = clamp((t - .4) / 1.2); if (p < 1){ x.strokeStyle = `rgba(255,220,160,${(1 - p) * .7})`; x.lineWidth = 8; x.beginPath(); x.arc(540, 700, 350 + p * 260, 0, TAU); x.stroke(); } }
  const lit = up(t, 1.3, .8); for (let i = 0; i < 34; i++){ const p = fr(hs(i) + t * (.5 + hs(i + 1) * .5)); if (t > 1.2) oval(250 + hs(i + 2) * 580 + Math.sin(p * 5 + i) * 18, 1100 + p * 700, 7 + hs(i + 4) * 8, 6, `rgba(217,168,92,${lit * Math.sin(p * Math.PI)})`); }
  const come = up(t, 1.2, 1.4); if (come > 0){ ghost(.9 * come, () => chichi(540, 1640, 1.2, T, { mouth: Math.abs(Math.sin(T * 9)) * .4, noShadow: true }), 'rgba(6,8,24,.8)'); x.save(); x.translate(540, 1640); x.scale(1.2, 1.2); x.translate(0, -298); [-60, 60].forEach(a => { glow(a, -22, 60, '255,160,40', .6 * come); oval(a, -22, 13, 10 * come * (1 - soft(T, 1.9)), '#ffc24a'); }); x.restore(); }
  vig(.8);
};
const MORE = 57.73;
BK.chew = (T, k, t) => {
  const more = up(T, MORE - .1, .14), j = T > MORE ? Math.exp(-(T - MORE) * 5) : 0, lift = up(T, 56.4, .6);
  cam(1.0 + k * .1 + .14 * up(T, MORE, .3), 540, 930, Math.sin(T * 60) * j * 14, Math.cos(T * 47) * j * 9);
  fill(grad(0, H, [[0, '#04050c'], [.6, '#10162c'], [1, '#05060b']])); glow(880, 500, 600, '110,140,240', .22); glow(120, 1300, 600, '255,150,60', .14);
  const chewing = T < 56.6 ? Math.abs(Math.sin(T * 9)) : 0;
  chichi(540, 1610, 2.2, T, { glow: .25 + .75 * lift, lid: .6 + .4 * lift, mouth: more > 0 ? more * .95 : chewing * .42, crumbs: 1, turn: (1 - lift) * -.9, tilt: (1 - lift) * -.14, noShadow: true });
  if (T < 56.6){ const bite = Math.floor((T - 54.3) / .7); bread(720 - bite * 18, 1260 + chewing * 14, 1.1 - bite * .2); taper([[960, 1500], [800, 1300]], 92, 66, '#5d3a1f'); }
  crumbs(470, 1700, T, 16, T < 56.6);
  group(.45 * (1 - lift), () => fill('#030510')); vig(.82);
};

// ---------- scene 5: the grandmother ----------
function well(cx, base, T, front){
  const stones = (y0, rows, a0, a1) => { for (let r = 0; r < rows; r++) for (let i = 0; i < 9; i++){ const a = lerp(a0, a1, (i + (r % 2) * .5) / 9), px = cx - Math.cos(a) * 250, py = y0 + r * 56 + Math.sin(a) * 62; rr(px - 44, py - 28, 88, 54, 16, mixc('#4a4e66', '#20243a', hs(r * 9 + i))); } };
  if (!front){ oval(cx, base - 240, 280, 76, '#585c74'); oval(cx, base - 240, 224, 52, '#030308'); rect(cx - 250, base - 690, 34, 460, '#3a2416'); rect(cx + 216, base - 690, 34, 460, '#3a2416'); rect(cx - 270, base - 700, 540, 34, '#4a2e1a'); poly([[cx - 330, base - 690], [cx, base - 850], [cx + 330, base - 690]], '#4c2a22'); line([[cx, base - 670], [cx + Math.sin(T * 1.3) * 16, base - 440]], '#8a7450', 8); return; }
  x.save(); x.beginPath(); x.moveTo(cx - 290, base - 240); x.ellipse(cx, base - 240, 224, 52, 0, Math.PI, 0, true); x.lineTo(cx + 290, base - 240); x.lineTo(cx + 290, base + 100); x.lineTo(cx - 290, base + 100); x.clip(); rect(cx - 280, base - 240, 560, 240, '#2c3046'); stones(base - 180, 4, .08, Math.PI - .08); x.restore();
  for (let i = 0; i < 7; i++) leaf(cx - 250 + i * 14, base - 10 - hs(i) * 40, 80, -1.9 + i * .2, '#1c3a2a');
}
BK.well = (T, k, t) => {
  cam(1.02 + k * .1, 540, 1150); sky('#040619', '#141a40', '#3a3460'); stars(T, 90, 700, 9); moon(190, 460, 66, .36); hills(1150, 70, 12, '#0e1428'); palm(960, 1400, 800, T, '#060a15', 4); palm(80, 1350, 560, T, '#060a15', 8);
  fill(grad(1300, H, [[0, '#171b2c'], [1, '#07080f']]), -60, 1300, 1200, 700); well(640, 1500, T);
  const run = up(t, 0, 1.3), throwAt = 2.1, p = clamp((t - throwAt) / .8), mx = lerp(-120, 250, run);
  const raise = up(t, 1.35, .5);
  if (t < throwAt) chichi(mx + lerp(160, 90, raise), lerp(1330, 940, raise), .5, T, { glow: 1, mouth: .4, arm: [fr(t * 3) > .5 ? 1 : .3, .8], noShadow: true, tilt: Math.sin(T * 14) * .2 });
  else if (p < 1){ x.save(); const px = lerp(mx + 170, 640, p), py = lerp(880, 1330, p) - Math.sin(p * Math.PI) * 250; x.translate(px, py); x.rotate(p * 6); chichi(0, 90 * (1 - p * .5), .5 * (1 - p * .3), T, { glow: 1, mouth: .8, arm: [1, 1], noShadow: true }); x.restore(); }
  well(640, 1500, T, true);
  shade(() => human(mx, 1720, .8, T, 'miguel', { walk: run < .98, run: run < .98, wide: 1, brow: 1, mouth: .5, look: [1, .2], lean: t > throwAt ? .14 * up(t, throwAt, .2) : -.05 * raise, hands: t < throwAt ? [[lerp(-170, 40, raise), lerp(-390, -900, raise)], [lerp(170, 210, raise), lerp(-380, -940, raise)]] : [[120, -520], [260, -600 + up(t, throwAt, .4) * 180]] }), 'rgba(10,16,50,.34)');
  const splash = (t - 3.25) / .8; if (splash > 0 && splash < 1) for (let i = 0; i < 24; i++){ const a = -Math.PI * (.15 + .7 * hs(i)); oval(640 + Math.cos(a) * 260 * splash * hs(i + 2), 1262 + Math.sin(a) * 330 * splash + 200 * splash * splash, 7, 10, `rgba(170,205,255,${1 - splash})`); }
  mist(1400, T, .2, 46, 6, '140,160,210'); vig(.62);
};
const RING = [[.2, 1.0], [1.45, 2.25]];
function telephone(px, base, s, T, ring, off){
  const j = ring ? Math.sin(T * 46) * 9 : 0; x.save(); x.translate(px + j, base); x.scale(s, s);
  oval(0, 0, 300, 34, 'rgba(0,0,0,.45)'); blob([[-270, -8], [-250, -130], [-150, -250], [150, -250], [250, -130], [270, -8], [0, 4]], '#17131a'); curve([[-230, -100], [-140, -232], [20, -244]], 'rgba(210,200,230,.3)', 14);
  oval(0, -130, 120, 120, '#c8b070'); oval(0, -130, 100, 100, '#2a242e'); for (let i = 0; i < 10; i++){ const a = i * .56 + .5; oval(Math.cos(a) * 70, -130 + Math.sin(a) * 70, 19, 19, '#e8ddc0'); x.fillStyle = '#2a1a10'; x.font = 'bold 22px Georgia, serif'; x.textAlign = 'center'; x.fillText(String((i + 1) % 10), Math.cos(a) * 70, -122 + Math.sin(a) * 70); } oval(0, -130, 34, 34, '#c8b070');
  [-170, 170].forEach(a => { rect(a - 24, -300, 48, 60, '#c8b070'); });
  if (!off){ x.save(); x.translate(0, -316 - (ring ? Math.abs(Math.sin(T * 46)) * 16 : 0)); x.rotate(ring ? Math.sin(T * 40) * .03 : 0); handset(0, 0, 1); x.restore(); }
  x.restore();
  if (ring) [-1, 1].forEach(d => { for (let i = 0; i < 3; i++){ const q = fr(T * 2.6 + i / 3); x.strokeStyle = `rgba(255,220,160,${(1 - q) * .75})`; x.lineWidth = 8; x.beginPath(); x.arc(px, base - 190 * s, (320 + q * 190) * s, d < 0 ? Math.PI - .5 : -.5, d < 0 ? Math.PI + .5 : .5); x.stroke(); } });
}
function handset(px, py, s, r = 0){ x.save(); x.translate(px, py); x.rotate(r); x.scale(s, s); curve([[-210, 34], [-120, -46], [120, -46], [210, 34]], '#17131a', 56); [-214, 214].forEach(a => { oval(a, 40, 74, 56, '#17131a'); oval(a, 62, 58, 22, '#3a323e'); }); curve([[-140, -48], [0, -66], [140, -48]], 'rgba(210,200,230,.3)', 10); x.restore(); }
function cord(a, b, T){ const pts = []; for (let i = 0; i <= 60; i++){ const u = i / 60, px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 190; pts.push([px + Math.cos(u * 120) * 18, py + Math.sin(u * 120) * 18 + Math.sin(T * 3 + u * 5) * 4]); } line(pts, '#241c28', 9); }
BK.phone = (T, k, t) => {
  const ring = RING.some(([a, b]) => t > a && t < b), grab = up(t, 3.3, .7), lift = up(t, 4.1, .8);
  cam(1.02 + k * .1, 540, 1050); walls(T, '#3a5058', 1420); portrait(540, 620, .9, T, { look: [0, up(t, 2.4, .5)], brow: -up(t, 3.0, .6) }); table(540, 1320, 800); oilLamp(160, 1320, T, .7);
  telephone(580, 1320, .92, T, ring, lift > 0);
  const hx = lerp(580, 360, lift), hy = lerp(1030, 760, lift), hr = lerp(0, -1.0, lift);
  if (lift > 0){ cord([hx + 80, hy + 180 * lift], [380, 1270], T); handset(hx, hy, .92, hr); }
  if (grab > 0){ const gx = lerp(1250, hx + 10, grab), gy = lerp(1300, hy - 30, grab); taper([[1350, 1500], [lerp(gx, 1200, .45), lerp(gy, 1420, .5)], [gx + 40, gy + 20]], 160, 70, '#4c7a86'); mitt(gx + 30, gy + 14, 2.8, -2.75, '#b97f58'); }
  glow(540, 1000, 500, '255,190,100', ring ? .14 : .05); vig(.68);
};
function spectre(px, py, s, T, a, mouth){ x.save(); x.translate(px, py); x.scale(s, s); glow(0, 0, 340, '130,190,255', .55 * a); ghost(a, () => head(T, 'gran', { wide: 1, brow: 1, mouth, look: [0, 0], lid: 1 }), 'rgba(110,160,235,.56)'); x.restore(); }
BK.granny = (T, k, t) => {
  const talk = Math.abs(Math.sin(T * 12)) * (T < 71.2 ? 1 : .1), j = Math.exp(-t * 4); cam(1.02 + k * .1, 540, 800, Math.sin(T * 57) * j * 16, 0);
  fill(grad(0, H, [[0, '#050a1c'], [1, '#0a1226']]));
  spectre(560 + Math.sin(T * 2) * 10, 700, 1.7 + up(t, 0, 2) * .2, T, .9, .25 + talk * .75);
  for (let i = 0; i < 26; i++){ const y = 250 + i * 40 + fr(T * 3) * 40; rect(-60, y, 1200, 5, 'rgba(130,180,255,.07)'); }
  handset(230, 1400, 1.2, -.5 + Math.sin(T * 30) * .03 * talk); mitt(240, 1420, 3.2, -1.3, '#b97f58'); taper([[80, 2000], [225, 1500]], 210, 110, '#4c7a86');
  for (let i = 0; i < 4; i++){ const q = fr(T * 2.2 + i / 4); x.strokeStyle = `rgba(160,205,255,${(1 - q) * .6 * talk})`; x.lineWidth = 7; x.beginPath(); x.arc(380, 1290, 60 + q * 330, -1.9, -.3); x.stroke(); }
  vig(.75);
};
BK.behind = (T, k, t) => {
  const laugh = T > 71.6, near = up(T, 72.6, 2.2), turn = up(T, 75.0, .35); cam(1.02 + k * .12, 560, 1000);
  walls(T, '#1c2438', 1420); shutterWindow(720, 420, 220, 320, T, 1); rect(70, 480, 360, 960, '#04040a'); rect(56, 466, 14, 974, '#3b2b2a'); rect(430, 466, 14, 974, '#3b2b2a'); rect(56, 466, 388, 14, '#3b2b2a');
  const cy = lerp(1340, 1420, near), s = lerp(.62, 1.0, near), cx = lerp(250, 290, near);
  if (laugh){ ghost(up(T, 71.7, 1.4), () => chichi(cx, cy + 10, s, T, { wet: 1, walk: T < 74.6, mouth: .35 + Math.abs(Math.sin(T * 11)) * .5, arm: [up(T, 74.2, .6), up(T, 74.2, .6) * .4] }), 'rgba(8,12,36,.62)'); x.save(); x.translate(cx, cy + 10); x.scale(s, s); x.translate(0, -298); [-60, 60].forEach(a => { glow(a, -22, 74, '255,150,40', .8); oval(a, -22, 16, 14, '#ffc24a'); oval(a, -22, 4, 11, '#2a0c00'); }); x.restore(); for (let i = 0; i < 6; i++) oval(cx - 80 + i * 34, 1420 + 20 + hs(i) * 26, 34 * near, 8 * near, 'rgba(120,170,230,.35)'); }
  shade(() => human(760, 1760, 1.02, T, 'miguel', { wide: .5 + up(T, 72, 1) * .5, brow: 1, mouth: .2 + turn * .5, look: [turn * -1, .1], tilt: -turn * .14, hands: [[-230, -760], [170, -400]] }), 'rgba(10,18,52,.3)');
  handset(560, 970, .46, -1.15); mitt(548, 988, 1.3, -1.9, '#b97f58'); cord([572, 1060], [960, 1500], T);
  const red = bump(T, 74.5, .08, 75.0, .5); if (red > 0) fill(`rgba(150,20,10,${.22 * red})`); vig(.75);
};

// ---------- scene 6: the escape ----------
const SLAMS = [.35, .85, 1.3], OUT = 2.0;                    // seconds into the shot: doors slam, then the lights go
BK.slam = (T, k, t) => {
  const j = jolt(t, SLAMS), dark = up(t, OUT, .08); cam(1.04 + k * .1, 540, 900, j * 14, j * 7);
  fill('#2c3a52'); poly([[250, 560], [830, 560], [830, 1220], [250, 1220]], '#31405a');
  poly([[-60, -60], [250, 560], [250, 1220], [-60, 1900]], '#283650'); poly([[1140, -60], [830, 560], [830, 1220], [1140, 1900]], '#232f48'); poly([[-60, -60], [1140, -60], [830, 560], [250, 560]], '#181e30');
  fill(grad(1220, H, [[0, '#3a2416'], [1, '#140b06']]), -60, 1220, 1200, 0); poly([[250, 1220], [830, 1220], [1140, 1900], [-60, 1900]], '#3a2416'); for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 72, 1220], [540 + (i - 4) * 210, 1900]], 'rgba(0,0,0,.4)', 4);
  const door = (quadPts, shut) => { const [tl, tr, br, bl] = quadPts; poly(quadPts, '#05040a'); const l = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; const free = 1 - shut; poly([tl, [lerp(tl[0], tr[0], 1) - (tr[0] - tl[0]) * free * .8, tr[1] - free * 30], [br[0] - (br[0] - bl[0]) * free * .8, br[1] + free * 40], bl], '#5a3420'); line(quadPts.concat([tl]), '#2a160c', 12); if (shut > .9) oval(...l(l(tl, tr, .8), l(bl, br, .8), .55), 12, 14, '#c8a050'); };
  door([[380, 680], [700, 680], [700, 1220], [380, 1220]], up(t, SLAMS[2] - .12, .12));
  door([[20, 560], [190, 700], [190, 1350], [20, 1650]], up(t, SLAMS[0] - .12, .12));
  door([[890, 700], [1060, 560], [1060, 1650], [890, 1350]], up(t, SLAMS[1] - .12, .12));
  const flick = dark ? 0 : (t > 1.45 ? (fr(t * 13) < .5 ? .25 : 1) : 1);
  line([[540, -60], [540 + j * 60, 420]], '#101018', 7); oval(540 + j * 60, 448, 30, 38, mixc('#22222a', '#ffe7b0', flick)); glow(540 + j * 60, 450, 660, '255,200,120', .42 * flick);
  SLAMS.forEach((h, n) => { const p = (t - h) / .6; if (p > 0 && p < 1) for (let i = 0; i < 14; i++) glow([190, 890, 540][n] + (hs(i) - .5) * 260 * (p + .3), [1340, 1340, 1220][n] - hs(i + 2) * 90 * p, 24 + p * 50, '190,170,140', .25 * (1 - p)); });
  shade(() => human(540 - j * 20, 1700, .56, T, 'miguel', { wide: 1, brow: 1, mouth: .55, look: [Math.sin(T * 9), 0], tilt: Math.sin(T * 7) * .07, hands: [[-220, -560], [220, -560]] }), 'rgba(12,20,56,.34)');
  if (dark){ fill(`rgba(2,3,10,${.72 * dark})`); [-1, 1].forEach(d => oval(540 + d * 13 - j * 20, 1700 - .56 * 852, 6, 7 * (1 - soft(T, 2.3)), '#dfe8ff')); }
  const pop = bump(t, OUT, .02, OUT + .04, .2); if (pop > 0){ glow(540, 450, 400, '255,240,200', pop); for (let i = 0; i < 16; i++){ const a = hs(i) * TAU; line([[540 + Math.cos(a) * 40, 450 + Math.sin(a) * 40], [540 + Math.cos(a) * (90 + hs(i + 2) * 150), 450 + Math.sin(a) * (90 + hs(i + 2) * 150)]], `rgba(255,230,170,${pop})`, 5); } }
  vig(.72);
};
BK.ceiling = (T, k, t) => {
  cam(1.04 + k * .12, 540, 800, Math.sin(T * 1.1) * 10, 0); fill('#0c1020');
  for (let i = 0; i < 9; i++){ const a = 540 + (i - 4) * 300, b = 540 + (i - 4) * 120; poly([[a - 26, -60], [a + 26, -60], [b + 10, 1100], [b - 10, 1100]], '#1c1a2a'); }
  [180, 620].forEach((y, i) => rect(-60, y, 1200, 54 - i * 16, '#262034')); glow(540, 380, 640, '90,120,220', .2); fill(grad(760, H, [[0, 'rgba(12,16,34,0)'], [.3, '#101428'], [1, '#05060d']]), -60, 760, 1200, 1200);
  // it walks the ceiling upside down
  const p = clamp(t / 5.4), px = lerp(-120, 900, ease(p) * .85 + p * .15), py = 330 + Math.sin(t * 2.2) * 50, stop = up(t, 5.0, .4);
  shade(() => { x.save(); x.translate(px, py); x.scale(1, -1); chichi(0, 0, 1.05, T, { walk: stop < 1, noShadow: true, mouth: .2 + Math.abs(Math.sin(T * 10)) * .55, arm: [Math.abs(Math.sin(T * 9)) * .7, Math.abs(Math.cos(T * 9)) * .7], tilt: Math.PI * up(t, 4.9, .8) }); x.restore(); }, 'rgba(12,20,58,.34)');
  for (let i = 0; i < 9; i++){ const q = clamp((t - .4 - i * .62) / .3); if (q > 0){ x.save(); x.globalAlpha = q * (1 - clamp((t - .4 - i * .62 - 1.8) / .9)); x.font = `italic bold ${58 + (i % 3) * 16}px Georgia, serif`; x.textAlign = 'center'; x.fillStyle = '#9fb8ff'; x.fillText('Miguel…', [320, 760, 540, 330, 780][i % 5], [640, 720, 830, 930, 990][i % 5] - (t - i * .55) * 14); x.restore(); } }
  const look = clamp(px / W, 0, 1) * 2 - 1;
  shade(() => { x.save(); x.translate(540, 1320 + Math.sin(T * 24) * 2.5); x.scale(.92, .92); blob([[-360, 620], [-300, 330], [-110, 230], [110, 230], [300, 330], [360, 620]], '#4c7a86'); rect(-70, 150, 140, 120, '#b97f58'); head(T, 'miguel', { wide: 1, brow: 1, mouth: .35 + up(t, 5, .4) * .4, look: [look, -1] }); x.restore(); }, 'rgba(14,24,62,.36)');
  oval(690, 1190 + fr(T * .6) * 90, 8, 14, `rgba(200,225,255,${1 - fr(T * .6)})`); vig(.75);
};
const SMASH = 1.25;
BK.window = (T, k, t) => {
  const hit = t > SMASH, p = clamp((t - SMASH) / 1.1), j = jolt(t, [SMASH]); cam(1.03 + k * .1, 540, 900, j * 18, j * 10);
  walls(T, '#232b46', 1420); shutterWindow(300, 420, 480, 760, T, 1, hit ? 1 : 0); glow(540, 800, 620, '130,160,255', .22);
  [[180, 1], [900, -1]].forEach(([a, d]) => { const s = Math.sin(T * 4) * (hit ? 40 : 6) * d; poly([[a - 100, 360], [a + 100, 360], [a + 108 + s, 800], [a + 120 + s * 1.7, 1340], [a - 120 + s * 1.7, 1340], [a - 108 + s, 800]], '#5a2434'); [-60, -10, 45].forEach(q => curve([[a + q, 372], [a + q * 1.1 + s, 820], [a + q * 1.2 + s * 1.7, 1332]], 'rgba(0,0,0,.28)', 20)); line([[a - 120, 356], [a + 120, 356]], '#2a160c', 16); });
  const go = up(t, .2, 1.0), leap = clamp((t - SMASH - .15) / 1.3);
  if (leap < .55) shade(() => human(lerp(60, 470, go) + leap * 140, lerp(1740, 1600, go) - leap * 700, lerp(.86, .7, go) * (1 - leap * .35), T, 'miguel', { walk: t < SMASH, run: t < SMASH, wide: 1, brow: 1, mouth: .6, look: [.8, 0], lean: .24 * go, hands: [[lerp(-170, 130, up(t, .8, .4)), lerp(-380, -760, up(t, .8, .4))], [lerp(170, 260, up(t, .8, .4)), lerp(-380, -700, up(t, .8, .4))]] }), 'rgba(12,20,56,.34)');
  else shade(() => human(560 + leap * 60, 1110, .27, T, 'miguel', { run: 1, noShadow: true }), 'rgba(6,10,30,.66)');
  if (hit){ for (let i = 0; i < 46; i++){ const a = hs(i) * TAU, v = 260 + hs(i + 2) * 640, q = p * (1 + hs(i + 3) * .4), px = 540 + Math.cos(a) * v * q, py = 800 + Math.sin(a) * v * q * .8 + 900 * q * q, r = a * 3 + q * 9, s = 16 + hs(i + 4) * 46; if (p < 1) poly([[px + Math.cos(r) * s, py + Math.sin(r) * s], [px + Math.cos(r + 2.3) * s * .6, py + Math.sin(r + 2.3) * s * .6], [px + Math.cos(r + 4) * s * .8, py + Math.sin(r + 4) * s * .8]], `rgba(200,228,255,${.85 * (1 - p * .6)})`); } const fl = bump(t, SMASH, .02, SMASH + .04, .25); if (fl > 0) fill(`rgba(215,230,255,${fl * .55})`); for (let i = 0; i < 16; i++) oval(330 + hs(i + 7) * 420, 1455 + hs(i + 8) * 70, 12 + hs(i) * 18, 5, 'rgba(200,228,255,.75)', hs(i + 1) * 3); }
  const e = up(t, 3.0, .6); if (e > 0){ x.save(); x.translate(160, 1500); chichi(0, 0, .5, T, { glow: e, noShadow: true }); x.restore(); group(.45, () => oval(160, 1400, 130, 150, '#05060e'), 30); [-1, 1].forEach(d => { glow(160 + d * 30, 1340, 46, '255,160,40', .8 * e); oval(160 + d * 30, 1340, 8, 7 * e, '#ffc24a'); }); }
  vig(.68);
};

// ---------- scene 7: the empty house ----------
BK.morning = (T, k, t) => {
  cam(1.02 + k * .1, 540, 1120); exterior(T, { day: 1, door: up(t, 1.4, .9), broken: 1 });
  for (let i = 0; i < 12; i++) poly([[720 + hs(i) * 130, 1350 + hs(i + 2) * 30], [736 + hs(i) * 130, 1338 + hs(i + 3) * 24], [748 + hs(i) * 130, 1356 + hs(i + 2) * 30]], 'rgba(220,240,255,.9)');
  const w = up(t, 0, 2.4);
  human(lerp(-80, 290, w), 1600, .5, T, 'neighbor', { walk: w < .98, look: [1, -.2], wide: up(t, 2.8, .3) * .6, brow: up(t, 2.8, .3) * .5, mouth: up(t, 3.0, .3) * .35 });
  human(lerp(1180, 800, w), 1630, .5, T, 'vecina', { walk: w < .98, look: [-1, -.2], brow: .6, hands: t > 2.6 ? [[-60, -700], [170, -380]] : undefined });
  for (let i = 0; i < 5; i++) bird(fr(hs(i) + T * .03) * 1300 - 110, 300 + hs(i + 2) * 260, .8, T, i, '#2a3a50'); butterfly(150, 1500, T, 3, '#e8a030');
  motes(T, 26, 29); vig(.36);
};
function morningRoom(T){ walls(T, '#8ab0a0', 1500); glow(120, 420, 800, '255,225,160', .34); x.save(); x.globalCompositeOperation = 'screen'; poly([[-60, 200], [200, 200], [1140, 1500], [640, 1700]], 'rgba(255,218,150,.15)'); x.restore(); }
BK.found = (T, k, t) => {
  cam(1.0 + ease(k) * .26, 540, 960); morningRoom(T); const open = up(t, .2, .9);
  cabinet(540, 1500, 1.0, T, open, () => { chichi(-70, -270, .92, T, { still: 1, noShadow: true, tilt: up(t, 2.1, .6) * .12, turn: up(t, 2.1, .6) * .8 }); });
  taper([[1180, 1400], [890, 1050]], 170, 80, '#c9a15c'); mitt(lerp(890, 850, open), 1040, 2.6, -2.3, '#8f5e3e'); motes(T, 36, 31); vig(.55);
};
BK.second = (T, k, t) => {
  const pan = up(t, .1, 1.6), z = up(t, 1.8, 2.8), eyes = up(t, 2.7, .5);
  cam(1.0 + z * .38, lerp(540, 640, z), lerp(960, 850, z), lerp(110, -50, pan), 0); morningRoom(T);
  rect(-200, 250, 1480, 1300, '#241008'); rect(-200, 250, 1480, 46, '#5a3018'); rect(-200, 1300, 1480, 60, '#5a3018'); rect(-200, 1360, 1480, 240, '#47240f'); glow(540, 800, 700, '255,200,130', .14);
  chichi(330, 1300, 1.05, T, { still: t < 3.2, glow: up(t, 3.4, .4) * .8, turn: up(t, 3.2, .5), mouth: up(t, 3.6, .4) * .25 });
  twin(770, 1300, 1.25, T, { look: -eyes * 1.2 + up(t, 3.6, .4) * 1.2, tear: clamp((t - 3.5) / 1.6) });
  const red = up(t, 4.0, .6); if (red > 0) glow(770, 750, 520, '150,30,20', .16 * red); motes(T, 30, 37); vig(.62);
};

// ---------- scene 8: the final warning ----------
BK.sold = (T, k, t) => {
  cam(1.02 + k * .1, 540, 1120); exterior(T, { day: 1, door: 1 });
  const w = up(t, 0, 2.8);
  human(lerp(-60, 330, w), 1590, .48, T, 'mother', { walk: w < .98, smile: .8, hands: [[-90, -470], [90, -470]] }); const mx = lerp(-60, 330, w); rr(mx - 70, 1590 - 290, 140, 100, 8, '#b98a54'); line([[mx, 1300], [mx, 1400]], '#8a6034', 8);
  human(lerp(-240, 170, w), 1680, .52, T, 'girl', { walk: w < .98, smile: 1, mouth: .2, look: [1, -.4] });
  rect(808, 1300, 16, 300, '#5a3418'); x.save(); x.translate(816, 1300); x.rotate(Math.sin(T * 1.6) * .025); rr(-140, -90, 280, 180, 14, '#f4ead0'); x.textAlign = 'center'; x.fillStyle = '#b01c1c'; x.font = 'bold 78px Georgia, serif'; x.fillText('SOLD', 0, -2); x.fillStyle = '#4a3420'; x.font = 'italic 36px Georgia, serif'; x.fillText('vendida', 0, 54); x.restore();
  butterfly(880, 1150, T, 7, '#d85a8a'); motes(T, 26, 41); vig(.36);
};
function girlRoom(T, night){
  walls(T, night ? '#2a2a50' : '#d89aa8', 1400); shutterWindow(120, 420, 250, 360, T, night);
  for (let i = 0; i < 9; i++){ const px = 520 + i * 62, py = 300 + Math.sin(i * .8) * 26 + Math.sin(T * 1.2 + i) * 4; line([[px, 250], [px, py]], 'rgba(0,0,0,.25)', 3); oval(px, py, 15, 15, night ? '#cfd8ff' : ['#ffe08a', '#8ad0c0', '#f08a9a'][i % 3]); if (night) glow(px, py, 46, '200,210,255', .28); }
  rect(690, 830, 420, 26, '#8a5a34'); rect(700, 856, 20, 60, '#6a4020');
}
BK.girl = (T, k, t) => {
  const walkK = up(t, 0, 1.9), set = up(t, 2.2, 1.1), turnK = up(t, 3.5, .5);
  cam(1.03 + k * .1, 600, 1000); girlRoom(T, 0); rr(-60, 1250, 500, 220, 40, '#f0e4d8'); rr(-60, 1200, 420, 130, 50, '#e8b0bc');
  const px = lerp(-100, 560, walkK), ax = lerp(px - 40, 770, set), ay = lerp(1290, 830, set), bx = lerp(px + 90, 930, set), by = ay;
  human(px, 1690, .92, T, 'girl', { walk: walkK < .98, smile: 1, mouth: t < 2 ? .25 : 0, look: [set > .5 ? 1 : .4, set > .5 ? -.8 : 0], hands: [[lerp(-90, 190, set), lerp(-520, -790, set)], [lerp(120, 330, set), lerp(-520, -880, set)]], front: [true, true] });
  chichi(ax, ay, .5, T, { still: t < 3.5, glow: turnK * .9, turn: -turnK, noShadow: true }); twin(bx + 16, by, .46, T, { look: -turnK });
  motes(T, 30, 43); vig(.48);
};
BK.mother = (T, k, t) => {
  cam(1.0 + ease(k) * .28, 660, 950); fill('#0b0d1a'); for (let i = 0; i < 10; i++) rect(i * 116, 0, 5, 1420, 'rgba(120,130,190,.08)'); fill(grad(1420, H, [[0, '#2a1a18'], [1, '#08060a']]), -60, 1420, 1200, 600);
  // the door stands ajar
  rect(540, 320, 460, 1120, '#3b2b2a'); rect(560, 340, 420, 1080, '#05060d'); poly([[560, 340], [660, 340], [660, 1420], [560, 1420]], '#2c2a52'); glow(610, 900, 340, '130,150,255', .3); poly([[660, 340], [980, 340], [980, 1420], [660, 1420]], '#4a2c22'); [[690, 420], [840, 420], [690, 900], [840, 900]].forEach(([a, b]) => line([[a, b], [a + 110, b], [a + 110, b + 420], [a, b + 420], [a, b]], 'rgba(0,0,0,.35)', 8)); oval(690, 900, 16, 20, '#c8a050');
  poly([[560, 1420], [660, 1420], [520, H], [200, H]], 'rgba(130,150,255,.14)');
  const hear = up(t, 1.7, .4); shade(() => human(lerp(200, 370, up(t, 0, 1.6)), 1720, .9, T, 'mother', { walk: t < 1.4, wide: hear, brow: hear, mouth: hear * .2, look: [1, 0], lean: .1 * hear, tilt: -.12 * hear, hands: [[-170, -400], [lerp(170, 150, hear), lerp(-380, -720, hear)]] }), 'rgba(10,14,44,.4)');
  vig(.78);
};
const ASK = 115.28;
BK.name = (T, k, t) => {
  const lean = up(t, 0, 1.2); cam(1.0 + k * .12, 620, 820); girlRoom(T, 1); glow(250, 600, 700, '120,150,240', .2);
  rr(-60, 1270, 1200, 400, 60, '#31305a'); rr(40, 1190, 460, 170, 80, '#c9c6e0');
  shade(() => { x.save(); x.translate(265, 1200); x.rotate(-.42); x.scale(.72, .72); head(T, 'girl', { lid: .02, mouth: 0 }); x.restore(); }, 'rgba(12,20,62,.46)');
  rr(-60, 1330, 700, 360, 90, '#6a3a5a');
  const talk = T > ASK && T < ASK + 1.3 ? Math.abs(Math.sin((T - ASK) * 11)) : 0;
  shade(() => chichi(lerp(1150, 780, lean), 1420, 1.55, T, { tilt: -.18 * lean, turn: -lean, mouth: .15 + talk * .7, arm: [.5 * lean, 0], noShadow: true }), 'rgba(10,16,52,.4)');
  x.save(); x.translate(lerp(1150, 780, lean), 1420); x.scale(1.55, 1.55); x.translate(0, -298); x.rotate(-.18 * lean); [-86, 34].forEach(a => { glow(a, -20, 78, '255,160,40', .75); oval(a, -20, 16, 13, '#ffc24a'); oval(a - 4, -20, 4, 10, '#2a0c00'); }); x.restore();
  vig(.75);
};
const STING = 116.75;
BK.sting = (T, k, t) => {
  const z = up(t, 0, .22), s = Math.sin(T * 90) * 18; cam(1 + t * .5, 540, 900, s, s * .5); fill('#12040a'); glow(540, 900, 900, '190,30,20', .45);
  x.save(); x.translate(540, 960); x.scale(lerp(2.2, 3.7, z), lerp(2.2, 3.7, z)); chichiHead(T * 3, { glow: 1, mouth: 1 }); x.restore();
  if (fr(T * 15) < .3) fill('rgba(255,60,40,.14)'); vig(.8);
};
BK.forgotten = (T, k, t) => {
  fill('#000'); const a = up(t, .6, 1.2) * (1 - up(t, 3.3, .6));
  group(a * .55, () => { cam(1.0 + k * .08, 540, 900); glow(540, 900, 460, '150,80,40', .35); chichi(380, 1100, .75, T, { still: 1 }); twin(720, 1100, .85, T, {}); });
  const e = bump(t, 2.3, .2, 3.2, .3); if (e > 0) [337, 423].forEach(a2 => { glow(a2, 860, 34, '255,160,40', .9 * e); oval(a2, 860, 7, 6 * e, '#ffc24a'); });
  motes(T, 30, 47, '255,170,100');
};
BK.disclaimer = (T, k, t) => {
  fill(grad(0, H, [[0, '#07040a'], [.5, '#160a0c'], [1, '#050306']])); glow(540, 900, 700, '150,70,30', .12); motes(T, 40, 53, '255,180,110');
  const a = up(t, .1, .6); x.save(); x.globalAlpha = a; x.textAlign = 'center';
  x.font = 'bold 70px Georgia, serif'; x.fillStyle = '#f0b45a'; x.fillText('FOLKLORE NOTE', 540, 520); line([[380, 562], [700, 562]], '#a81c22', 6);
  x.font = '50px Georgia, serif'; x.fillStyle = '#eee8dc';
  ['This is an original fictional', 'horror adaptation inspired', 'by Cuban folklore.', '', 'The feeding rules, curse and', 'supernatural events were', 'invented for entertainment', 'and do not represent', 'established Afro-Cuban', 'religious beliefs.'].forEach((l, i) => x.fillText(l, 540, 680 + i * 76));
  x.restore();
  group(a, () => chichi(540, 1760, .6, T, { glow: bump(t, 2.2, .2, 3.1, .3) }));
};
