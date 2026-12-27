// The scenes. fn(T, k, t): T = film time, k = progress 0..1, t = seconds into the shot.
const up = (t, a, d) => ease(clamp((t - a) / d)), bump = (t, a, i, b, o) => up(t, a, i) * (1 - up(t, b, o));
const shade = (fn, alpha, col, blur = 0) => group(alpha, () => { fn(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; fill(col); x.restore(); }, blur);
const night = (a = '#050816', b = '#141f3e', c = '#3a4668', y = 1200) => fill(grad(0, y, [[0, a], [.6, b], [1, c]]));
const rect = (a, b, w, h, col) => fill(col, a, b, w, h);
function rr(a, b, w, h, r, col){ x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }
function fog(y, T, a, sp, seed){ mist(y, T, a, sp, seed, '150,165,205'); }
function bareTree(px, base, h, T, seed, col = '#070a14'){ const br = (a, b, ang, len, w, d) => { const s = Math.sin(T * .8 + seed + d) * .02, c = a + Math.cos(ang + s) * len, e = b + Math.sin(ang + s) * len; line([[a, b], [c, e]], col, w); if (d < 4){ br(c, e, ang - .5 - hs(seed + d) * .3, len * .72, w * .66, d + 1); br(c, e, ang + .45 + hs(seed + d * 3) * .3, len * .68, w * .62, d + 1); } }; br(px, base, -Math.PI / 2, h * .38, h * .045, 0); }
function lamp(px, base, h, T, on = 1){ line([[px, base], [px, base - h]], '#0b0d16', 14); line([[px, base - h], [px + 60, base - h - 14]], '#0b0d16', 9); rr(px + 40, base - h - 22, 52, 22, 8, '#1a1c28'); const f = on * (.92 + .08 * Math.sin(T * 17) * (fr(T * .4) < .15 ? 3 : .4)); oval(px + 66, base - h + 2, 16, 7, `rgba(255,220,150,${f})`); glow(px + 66, base - h + 10, 260, '255,200,120', .35 * f); const g = x.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, `rgba(255,210,140,${.18 * f})`); g.addColorStop(1, 'rgba(255,210,140,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(px + 46, base - h); x.lineTo(px + 86, base - h); x.lineTo(px + 260, base); x.lineTo(px - 130, base); x.fill(); }
function label(t, main, sub, len = 3.6){ const a = ease(clamp((t - .4) / .5)) * ease(clamp((len - t) / .5)); if (a <= 0) return; x.save(); x.globalAlpha = a; fill(grad(0, 500, [[0, 'rgba(3,3,8,.96)'], [.74, 'rgba(3,3,8,.9)'], [1, 'rgba(3,3,8,0)']]), 0, 0, W, 500); x.textAlign = 'center'; x.lineJoin = 'round'; let f = 84; x.font = `bold ${f}px Georgia, serif`; const w = x.measureText(main).width; if (w > 960) x.font = `bold ${f * 960 / w}px Georgia, serif`; x.strokeStyle = '#08030a'; x.lineWidth = 14; const y = 230 - (1 - ease(clamp((t - .4) / .6))) * 24; x.strokeText(main, 540, y); x.fillStyle = '#eef0f8'; x.fillText(main, 540, y); line([[540 - 150 * a, y + 34], [540 + 150 * a, y + 34]], '#a81c22', 6); if (sub){ x.font = 'italic 42px Georgia, serif'; x.lineWidth = 8; x.strokeStyle = '#08030a'; x.strokeText(sub, 540, y + 100); x.fillStyle = '#c9cfe4'; x.fillText(sub, 540, y + 100); } x.restore(); }
function clock(px, py, s, txt){ x.save(); x.translate(px, py); x.scale(s, s); rr(-92, -42, 184, 84, 14, '#0c0a10'); glow(0, 0, 170, '255,40,30', .22); x.font = 'bold 58px "DejaVu Sans Mono", monospace'; x.textAlign = 'center'; x.fillStyle = '#ff4a3a'; x.fillText(txt, 0, 21); x.restore(); }
function rings(t, hits, px, py){ hits.forEach(h => { const p = (t - h) / .7; if (p <= 0 || p >= 1) return; for (let i = 0; i < 3; i++){ const q = clamp(p * 1.4 - i * .18); if (q <= 0 || q >= 1) continue; x.strokeStyle = `rgba(220,225,255,${(1 - q) * .55})`; x.lineWidth = 7 * (1 - q) + 1; x.beginPath(); x.arc(px, py, 30 + q * 250, 0, TAU); x.stroke(); } }); }
const jolt = (t, hits) => hits.reduce((s, h) => s + (t > h ? Math.sin((t - h) * 55) * Math.exp(-(t - h) * 14) : 0), 0);
function hood(who, o = {}){ return { who, hood: 1, ...o }; }
const BK = {};
// small things that keep a still scene moving
function leaves(T, n, seed = 0){ falling(T, n, 'rgba(120,82,52,.85)', 30, seed, 1.6); }
function moths(px, py, T, n = 5){ for (let i = 0; i < n; i++){ const a = T * (2.2 + hs(i) * 2) * (i % 2 ? 1 : -1) + i * 2, mx = px + Math.cos(a) * (26 + hs(i + 2) * 60), my = py + Math.sin(a * 1.3) * (18 + hs(i + 3) * 44), f = Math.abs(Math.sin(T * 23 + i)) * 8 + 2; oval(mx - 5, my, 7, f * .6, 'rgba(235,225,200,.8)', .5); oval(mx + 5, my, 7, f * .6, 'rgba(235,225,200,.8)', -.5); } }
function breath(px, py, T, a, seed = 0){ for (let i = 0; i < 3; i++){ const p = fr(T * .55 + i / 3 + seed); glow(px + (i - 1) * 16 * p, py + p * 36, 22 + p * 80, '210,224,255', a * Math.sin(p * Math.PI)); } }
const pulse = p => p < .14 ? ease(p / .14) : 1 - ease(clamp((p - .14) / .34));   // a heartbeat that swells instead of snapping

// ---------- the hook ----------
function houseFront(T, lit = 1){
  night('#04061a', '#121c3c', '#38446a', 1300); stars(T, 110, 800, 4); moon(925, 590, 66, .32); hills(1250, 70, 3, '#0e1426'); bareTree(110, 1440, 900, T, 3); bareTree(1010, 1430, 760, T, 9);
  poly([[190, 700], [540, 440], [890, 700]], '#151a2c'); rect(220, 690, 640, 570, '#222a42'); line([[186, 704], [540, 440], [894, 704]], '#3b4464', 18); rect(700, 480, 60, 150, '#1a2034'); smoke(730, 470, T, 6, .08, 60, 7, '170,180,210');
  [[280, 790], [680, 790]].forEach(([a, b], i) => pane(a + 60, b + 70, 130, 150, i ? (.35 + .1 * Math.sin(T * 9) * Math.sin(T * 2.3)) * lit : 0, T, i + 3)); pane(540, 610, 80, 80, 0, T, 7);
  poly([[370, 960], [540, 880], [710, 960]], '#2e3654'); rect(390, 960, 20, 300, '#3a4262'); rect(670, 960, 20, 300, '#3a4262'); rect(470, 990, 140, 270, '#120d10'); rr(490, 1010, 100, 90, 45, '#f4d9a0'); glow(540, 1040, 190, '255,205,130', .5 * lit); oval(590, 1140, 7, 7, '#c8a050'); rect(400, 1258, 280, 24, '#4a4e68'); rect(370, 1282, 340, 26, '#3a3e56'); glow(540, 970, 260, '255,200,120', .28 * lit);
  fill('#0c1122', -60, 1308, W + 120, H); poly([[455, 1308], [625, 1308], [800, H], [280, H]], '#1d2338'); for (let i = 0; i < 7; i++) line([[300 + i * 4, 1370 + i * 90], [780 - i * 4, 1370 + i * 90]], 'rgba(0,0,0,.35)', 4);
}
BK.house = (T, k, t) => {
  cam(1.02 + k * .1, 540, 1150); houseFront(T);
  [[460, 0], [620, 1]].forEach(([a, who]) => { const q = clamp(t / 3.4); group(1, () => { child(lerp(a + (who ? 70 : -70), lerp(a, 540 + (who ? 62 : -62), .7), q), lerp(1700, 1500, q), lerp(.62, .5, q), T, hood(who, { walk: true, pace: 4.2, bow: 1 })); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; fill('rgba(8,12,34,.55)'); x.restore(); }); });
  moths(540, 940, T, 4); leaves(T, 14, 5); fog(1330, T, .16, 60, 2); vig(.6);
};
const KNOCKS = [2.95, 3.55, 4.15];
BK.knock = (T, k, t) => {
  const j = jolt(T, KNOCKS); cam(1.04 + k * .12, 540, 900, j * 9, j * 3); fill(grad(0, H, [[0, '#14121e'], [1, '#090810']])); for (let i = 0; i < 9; i++) rect(i * 130 - 20, 0, 58, 1420, 'rgba(80,70,110,.09)');
  fill(grad(1400, H, [[0, '#1c1418'], [1, '#08060a']]), -60, 1400, 1200, 600); for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 120, 1400], [540 + (i - 4) * 360, H]], 'rgba(0,0,0,.45)', 4);
  rect(268, 330, 544, 1080, '#2a1d1c'); rect(300 + j * 5, 362, 480, 1042, '#46302b'); [[340, 800, 180, 240], [560, 800, 180, 240], [340, 1090, 180, 250], [560, 1090, 180, 250]].forEach(([a, b, w, h]) => { rect(a + j * 5, b, w, h, '#38251f'); line([[a, b + h], [a, b], [a + w, b]], '#20130f', 7); });
  x.save(); x.beginPath(); x.roundRect(370 + j * 5, 420, 340, 320, [170, 170, 20, 20]); x.clip(); fill(grad(420, 740, [[0, '#7c8bb8'], [1, '#2b3558']])); [[462, 0], [620, 1]].forEach(([a, i]) => shade(() => { const sw = Math.sin(T * 1.9 + i * 2) * 9; oval(a + sw, 650 + i * 14 + Math.sin(T * 1.3 + i) * 5, 62, 76, '#000'); oval(a + sw * .5, 780, 120, 80, '#000'); }, .85, '#0a0d1c', 7)); fill('rgba(190,200,235,.12)'); for (let i = 0; i < 90; i++) oval(370 + hs(i) * 340, 420 + hs(i + 1) * 320, 3, 9, 'rgba(230,236,255,.14)'); x.restore();
  const hp = up(T, 4.35, .5); if (hp > 0){ x.save(); x.globalAlpha = hp * .8; smallHand(668, 700 - hp * 30, 2.0, -1.65, '#c9d0e6'); x.restore(); } line([[540 + j * 5, 420], [540 + j * 5, 740]], '#2a1c18', 12); oval(730 + j * 5, 920, 24, 24, '#c59c4c'); oval(723 + j * 5, 913, 8, 7, '#f6dc96'); rr(704 + j * 5, 990 + j * 4, 52, 24, 8, '#8a6b35'); const tw = bump(T, 4.4, .25, 4.75, .2); x.save(); x.translate(730 + j * 5, 920); x.rotate(tw * 1.1 + Math.sin(T * 30) * .12 * tw); rr(-8, -9, 74, 18, 9, '#d8b466'); x.restore();
  rect(60, 1180, 200, 26, '#2c1c18'); rect(78, 1206, 18, 220, '#1f1310'); rect(222, 1206, 18, 220, '#1f1310'); clock(160, 1137, .9, '3:07');
  rings(T, KNOCKS, 540, 790); glow(540, 560, 500, '130,150,220', .14 + Math.abs(j) * .2); vig(.75);
};
function doorFrame(open = 1){
  rect(-60, -60, 250, 2040, '#100d16'); rect(890, -60, 250, 2040, '#100d16'); rect(-60, -60, 1200, 330, '#100d16'); rect(180, 250, 30, 1200, '#3b2b2a'); rect(870, 250, 30, 1200, '#3b2b2a'); rect(180, 250, 720, 30, '#3b2b2a');
  poly([[210, 280], [210, 1450], [lerp(520, 95, open), lerp(1450, 1610, open)], [lerp(520, 95, open), lerp(280, 150, open)]], '#2d1f1d'); [0, 1].forEach(i => line([[lerp(490, 112, open), 330 + i * 560], [188, 420 + i * 500]], 'rgba(0,0,0,.45)', 6)); oval(lerp(480, 130, open), 910, 17, 20, '#a9843f');
}
function yard(T){ night('#050920', '#18244a', '#3f4c74', 1150); stars(T, 60, 600, 8); hills(1130, 80, 5, '#0d1328'); bareTree(330, 1180, 520, T, 5); lamp(700, 1190, 500, T, .9); rect(-60, 1170, 1200, 200, '#10172b'); fog(1140, T, .2, 50, 4); }
function porchFloor(){ fill(grad(1280, 1520, [[0, '#2b2e44'], [1, '#141523']]), 0, 1280, W, 640); for (let i = 0; i < 11; i++) line([[540 + (i - 5) * 70, 1280], [540 + (i - 5) * 230, H]], 'rgba(0,0,0,.45)', 4); }
BK.porch = (T, k, t) => {
  cam(1.0 + ease(k) * .2, 540, 930); yard(T); porchFloor(); glow(540, 330, 820, '255,205,140', .24);
  const tl = ease(clamp((t - 2.2) / 1.2)) * .11; moths(766, 696, T); child(408, 1440, 1.12, T, hood(0, { bow: 1, tilt: tl })); child(678, 1428, 1.04, T, hood(1, { bow: 1, tilt: tl })); breath(408, 900, T, .12); breath(678, 920, T, .12, .5); leaves(T, 12, 21); fog(1420, T, .16, 60, 9); doorFrame(1); snowish(T); vig(.7);
};
function snowish(T){ for (let i = 0; i < 40; i++){ const p = fr(hs(i) + T * .02); oval(230 + hs(i + 2) * 620 + Math.sin(T + i) * 20, 300 + p * 1100, 1.8, 1.8, `rgba(200,212,255,${Math.sin(p * Math.PI) * .5})`); } }
const OPEN = 16.75;                                            // "completely black"
BK.reveal = (T, k, t) => {
  const bow = 1 - up(T, 12.0, 2.6), b = up(T, OPEN, .16), j = T > OPEN ? Math.exp(-(T - OPEN) * 5) : 0, shut = bump(T, 14.85, .5, OPEN - .12, .12);
  cam(1.0 + up(T, 11.4, 5.3) * .1 + (T > OPEN ? .16 * up(T, OPEN, .25) + (T - OPEN) * .025 : 0), 540, 920, Math.sin(T * 60) * j * 14, Math.cos(T * 47) * j * 10);
  night('#03040e', '#0c1228', '#222c4c', 1500); glow(540, 700, 700, '120,140,210', .2); bareTree(80, 1700, 900, T, 3); bareTree(1040, 1600, 700, T, 12);
  const kidHead = (px, py, s, who) => { x.save(); x.translate(px, py); x.scale(s, s); blob([[-330, 560], [-260, 320], [-110, 236], [110, 236], [260, 320], [330, 560]], LOOK[who].hood); glow(0, 330, 200, '0,0,0', .5); childFace(T, hood(who, { bow, lid: 1 - shut * .97, black: T < OPEN - .1 ? 0 : b })); x.restore(); };
  shade(() => kidHead(840, 760, .66, 1), 1, 'rgba(6,8,20,.45)'); kidHead(470, 940, 1.5 + up(T, 11.4, 9) * .1, 0); if (T > OPEN){ glow(356, 960, 200, '150,160,255', .18 * j); glow(586, 960, 200, '150,160,255', .18 * j); } fog(1550, T, .12, 30, 3); fill(`rgba(0,0,0,${j * .25})`); vig(.8);
};

// ---------- the origins ----------
function theatre(T, px, base, s){ x.save(); x.translate(px, base); x.scale(s, s); rect(-360, -520, 720, 520, '#1b1a2c'); rect(-390, -540, 780, 30, '#2a2942'); rect(-110, -720, 220, 190, '#23223a'); for (let i = 0; i < 6; i++) rect(-300 + i * 120, -480, 60, 90, 'rgba(255,200,120,.10)'); rr(-300, -340, 600, 130, 12, '#e9e2c8'); x.font = 'bold 60px Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#2a1a20'; x.fillText('NOW SHOWING', 0, -255); for (let i = 0; i < 27; i++){ const on = fr(i / 3 - T * 2) < .66; [-352, -200].forEach(y => { oval(-312 + i * 24, y, 7, 7, on ? '#ffe39a' : '#6a5430'); if (on) glow(-312 + i * 24, y, 28, '255,205,110', .45); }); } rect(-170, -200, 340, 200, '#3a2a30'); [-160, -52, 56].forEach(a => rect(a, -188, 100, 186, '#f0c878')); glow(0, -100, 420, '255,190,110', .3); x.restore(); }
function car(px, base, s, T, o = {}){ x.save(); x.translate(px, base); x.scale(s * (o.dir || 1), s); oval(0, 4, 360, 30, 'rgba(0,0,0,.5)'); const c = '#3a4c68'; blob([[-340, -60], [-330, -150], [-230, -170], [-140, -270], [110, -272], [200, -178], [320, -156], [346, -100], [336, -52], [0, -46]], c); poly([[-190, -172], [-124, -248], [-6, -250], [-6, -172]], o.glass || '#141c2c'); poly([[20, -172], [20, -250], [102, -250], [164, -172]], o.glass || '#141c2c'); if (o.man){ oval(70, -205, 28, 33, '#06070c'); blob([[34, -172], [44, -182], [96, -182], [110, -172]], '#06070c'); } line([[-300, -130], [300, -126]], 'rgba(190,210,255,.25)', 6); line([[6, -170], [6, -60]], 'rgba(0,0,0,.4)', 4); [-210, 214].forEach(a => { oval(a, -52, 68, 68, '#0a0b12'); oval(a, -52, 30, 30, '#7c8498'); const r = o.spin ? T * 20 : 0; for (let i = 0; i < 5; i++) line([[a, -52], [a + Math.cos(r + i * 1.256) * 30, -52 + Math.sin(r + i * 1.256) * 30]], '#343a4a', 6); }); rr(318, -140, 26, 36, 8, '#ffe9b0'); rr(-344, -144, 22, 40, 8, '#ff3428'); if (o.lights){ glow(340, -122, 150, '255,230,170', .6); const g = x.createLinearGradient(340, 0, 820, 0); g.addColorStop(0, 'rgba(255,232,180,.3)'); g.addColorStop(1, 'rgba(255,232,180,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(340, -135); x.lineTo(820, -220); x.lineTo(820, 10); x.lineTo(340, -106); x.fill(); } if (o.tail) glow(-336, -124, 180, '255,40,30', .7); x.restore(); }
function lotScene(T){ night('#070a22', '#1d2450', '#5a4a6e', 1150); stars(T, 130, 800, 14); moon(160, 640, 52, .3); hills(1100, 50, 11, '#141a34'); lamp(930, 1240, 560, T); fill(grad(1150, H, [[0, '#22253a'], [1, '#0b0c16']]), -60, 1150, 1200, 800); for (let i = 0; i < 6; i++) line([[540 + (i - 2.5) * 200, 1170], [540 + (i - 2.5) * 520, H]], 'rgba(235,235,210,.16)', 8); }
function passing(T, t, y, s, from, dur){ const p = (t - from) / dur; if (p <= 0 || p >= 1) return; const px = lerp(1500, -400, p); car(px, y, s, T, { dir: -1, spin: 1, lights: 1 }); }
BK.abilene = (T, k, t) => {
  cam(1.02 + k * .1, 540, 1150); lotScene(T); theatre(T, 390, 1160, .9); passing(T, t, 1215, .46, .6, 3.6);
  const w = clamp((t - 2.5) / 4.3); if (w > 0){ group(up(t, 2.5, .8), () => shade(() => { child(905 - w * 80, 1150 + w * 8, .24 + w * .03, T, hood(0, { walk: true, pace: 4 })); child(958 - w * 80, 1154 + w * 8, .22 + w * .03, T, hood(1, { walk: true, pace: 4 })); }, .95, 'rgba(6,8,24,.5)')); }
  for (let i = 0; i < 6; i++){ const p = fr(T * .5 + i / 6); glow(330 - p * 110, 1350 - p * 60, 16 + p * 55, '190,195,220', .2 * Math.sin(p * Math.PI)); } car(640, 1400, .9, T, { man: 1, glass: '#8a7448', tail: 1 }); glow(690, 1210, 120, '255,215,140', .28); leaves(T, 10, 33); fog(1330, T, .12, 60, 6); vig(.55);
  label(t, 'ABILENE, TEXAS', 'the account of journalist Brian Bethel', 6.6);
};
BK.monitor = (T, k, t) => {
  cam(1.04 + k * .12, 540, 830); fill('#0a0a12'); glow(540, 820, 720, '80,170,255', .22); rr(150, 420, 780, 720, 60, '#b9b09a'); rr(176, 446, 728, 668, 44, '#a39a84'); rr(216, 486, 648, 548, 30, '#0a1a2c'); rect(240, 512, 600, 58, '#2b5a96'); x.font = 'bold 34px "DejaVu Sans Mono", monospace'; x.textAlign = 'left'; x.fillStyle = '#e8f2ff'; x.fillText('ghost stories · 1998', 260, 552); [812, 782, 752].forEach((a, i) => rect(a, 530, 20, 20, ['#d84a3a', '#d8d8d8', '#d8d8d8'][i]));
  const rows = 11, typed = t * 4.4; for (let i = 0; i < rows; i++){ const f = clamp(typed - i); if (f <= 0) break; const w = (i % 4 === 3 ? .55 : .86 + hs(i) * .12) * 560 * f; rect(262, 600 + i * 38, w, 13, i ? 'rgba(170,215,255,.72)' : '#ffd86a'); if (f < 1 && fr(T * 3) < .6) rect(268 + w, 593 + i * 38, 14, 28, '#cfe6ff'); }
  const face = up(t, 2.1, .9); if (face > 0){ x.save(); x.beginPath(); x.roundRect(216, 486, 648, 548, 30); x.clip(); x.globalAlpha = face * .52; x.translate(540 + Math.sin(T * 40) * 3 * (1 - face), 800); childFace(T, { who: 0, hood: 1, black: 1 }); x.restore(); } for (let y = 486; y < 1030; y += 8) rect(216, y, 648, 2, 'rgba(0,0,0,.25)'); rect(216, 486 + fr(T * .5) * 520, 648, 30, 'rgba(140,200,255,.06)'); rect(440, 1140, 200, 70, '#8d8572'); rr(360, 1206, 360, 40, 16, '#9a927c'); rr(180, 1280, 720, 130, 20, '#8f8772'); for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++){ const on = Math.floor(T * 11) === null; rr(206 + i * 52 + r * 8, 1296 + r * 34, 42, 26, 5, hs(Math.floor(T * 10) + 3) * 39 < r * 13 + i + 1 && hs(Math.floor(T * 10) + 3) * 39 >= r * 13 + i && t < 2.7 ? '#e8e0c8' : '#cfc6ac'); } vig(.75);
};
BK.lot = (T, k, t) => {
  cam(1.05 + k * .14, 560, 1180); lotScene(T); theatre(T, 240, 1140, .7); car(700, 1400, .84, T, { man: 1, glass: '#8a7448', tail: 1 }); glow(745, 1230, 130, '255,215,140', .3); const q = clamp(t / 4.4);
  [[0, 70], [1, 190]].forEach(([who, dx]) => shade(() => child(dx + 120 + q * 130, 1500 + who * 14 - q * 30, .58, T, hood(who, { walk: true, pace: 5, bow: .9 })), 1, 'rgba(8,10,28,.6)')); leaves(T, 14, 41); fog(1440, T, .16, 60, 12); vig(.65);
};
// inside the car: the windows are holes in a dark cabin
function cabin(T, outside, o = {}){
  outside(); const wheel = o.wheel !== false; x.save(); x.beginPath(); x.rect(-100, -100, 1280, 2120); x.roundRect(70, 330, 940, 790, [180, 180, 40, 40]); x.fillStyle = '#0d0c14'; x.fill('evenodd'); x.restore();
  x.strokeStyle = '#23212f'; x.lineWidth = 30; x.beginPath(); x.roundRect(70, 330, 940, 790, [180, 180, 40, 40]); x.stroke(); x.strokeStyle = 'rgba(170,185,240,.14)'; x.lineWidth = 6; x.beginPath(); x.roundRect(88, 348, 904, 754, [165, 165, 30, 30]); x.stroke();
  for (let i = 0; i < 3; i++) line([[140 + i * 70, 1060], [430 + i * 80, 400]], 'rgba(200,215,255,.05)', 26 - i * 6);
  rect(-60, 1134, 1200, 70, '#1a1824'); rr(120, 1220, 200, 90, 18, '#060608'); x.font = 'bold 34px "DejaVu Sans Mono", monospace'; x.textAlign = 'center'; x.fillStyle = '#6ae0b0'; x.fillText(o.clock || '9:47', 220, 1277);
  if (wheel){ x.strokeStyle = '#33303f'; x.lineWidth = 70; x.beginPath(); x.arc(760, 1640, 330, Math.PI * .98, TAU * 1.01); x.stroke(); x.strokeStyle = 'rgba(180,195,250,.42)'; x.lineWidth = 7; x.beginPath(); x.arc(760, 1640, 362, Math.PI * 1.05, Math.PI * 1.9); x.stroke(); line([[760, 1640], [760, 1330]], '#33303f', 80); }
}
function parking(T){ night('#0a0e28', '#26305a', '#6a4e66', 1000); stars(T, 50, 600, 24); theatre(T, 620, 1080, .72); rect(0, 1070, W, 200, '#1c1e30'); lamp(130, 1100, 520, T); moths(196, 590, T); leaves(T, 16, 55); fog(1050, T, .12, 70, 17); }
function pair(T, y, s, gap, o0 = {}, o1 = {}, cx = 540){ child(cx - gap, y, s, T, hood(0, o0)); child(cx + gap, y + 14, s * .93, T, hood(1, o1)); }
BK.approach = (T, k, t) => {
  cam(1.0 + k * .05, 540, 760); const q = ease(clamp(t / 3)); cabin(T, () => { parking(T); pair(T, lerp(1130, 1450, q), lerp(.45, 1.2, q), lerp(70, 180, q), { walk: true, pace: 4.5, bow: .8 }, { walk: true, pace: 4.5, bow: .8 }); }); vig(.7);
};
const talking = (T, a, b) => T > a && T < b ? Math.abs(Math.sin(T * 13)) * .7 + Math.abs(Math.sin(T * 7.3)) * .3 : 0;
BK.window = (T, k, t) => {
  cam(1.0 + k * .1, 540, 700); const tp = talking(T, 37.6, 42.8), pt = bump(T, 38.2, .5, 40.4, .5);
  cabin(T, () => { parking(T); pair(T, 1520, 1.42, 205, { bow: .55 - .25 * up(T, 40.9, .6), talk: tp, tilt: .04 }, { bow: .7, hands: [[-126, -212], [lerp(126, 190, pt), lerp(-212, -380, pt)]] }); breath(335, 860, T, .2 * tp); }); vig(.72);
};
BK.wrong = (T, k, t) => {
  const beat = pulse(fr(t * 1.1)); cam(1.1 + k * .2 + beat * .012, 420, 700); const f = bump(t, 1.5, .3, 1.95, .5);
  cabin(T, () => { parking(T); pair(T, 1520, 1.42, 205, { bow: .45, tilt: .04 + up(t, .4, 2) * .2 }, { bow: .5, tilt: -up(t, .9, 2) * .14 }); fill(`rgba(3,4,16,${.18 + f * .3 + up(t, 0, 2.5) * .15})`); }, { clock: '9:47' }); fill(`rgba(120,0,10,${beat * .14})`); vig(.85);
};

// ---------- the encounter ----------
function grip(px, py, ang, side, T, t){                    // back of a hand on the rim, fingers curled over it
  const s = Math.sin(t * 31) * 2.6 * up(t, .8, 1.4), sq = up(t, 1.2, 1.6), skin = '#c99a80';
  taper([[px + side * 190, py + 380], [px + side * 70, py + 170], [px + side * 8 + s, py + 62]], 150, 82, '#35476b'); line([[px + side * 40 + s, py + 86], [px - side * 26 + s, py + 70]], '#24314d', 18);
  x.save(); x.translate(px + s, py); x.rotate(ang);
  blob([[-64, 58], [-74, -6], [-52, -30], [52, -30], [74, -6], [60, 58], [0, 72]], skin);
  for (let i = 0; i < 4; i++){ const a = -48 + i * 32; taper([[a * .9, 0], [a, -30], [a + 1, -44 + sq * 8]], 30, 27, skin); oval(a, -28, 11, 7, 'rgba(255,225,205,.35)'); line([[a + 16, -48 + sq * 8], [a + 15, -4]], 'rgba(90,45,35,.55)', 3.5); }
  taper([[-side * 58, 44], [-side * 92, 14], [-side * 84, -20]], 36, 26, '#bd8e76'); x.restore();
}
BK.fear = (T, k, t) => {
  const beat = pulse(fr(T * 1.45)) + pulse(fr(T * 1.45 - .34)) * .5; cam(1.03 + k * .09 + beat * .014, 540, 1200, Math.sin(T * 43) * 2.5);
  cabin(T, () => { parking(T); shade(() => pair(T, 1400, 1.05, 170, { bow: .8 }, { bow: .8 }, 420), 1, 'rgba(6,8,22,.55)', 3); }, {});
  grip(527, 1407, -.7, -1, T, t); grip(993, 1407, .7, 1, T, t + .3); for (let i = 0; i < 6; i++){ const p = fr(T * .42 + i / 6); glow(560 + Math.sin(i * 2 + T) * 60 * p, 1100 - p * 340, 40 + p * 150, '200,210,240', .16 * Math.sin(p * Math.PI)); }
  fill(`rgba(140,0,14,${beat * .15})`); vig(.9);
};
BK.insist = (T, k, t) => {
  const TAPS = [51.3, 52.2, 53.1], j = jolt(T, TAPS); cam(1.04 + k * .14, 520, 720, j * 7, j * 3); const tp = talking(T, 51, 55.9);
  const up1 = up(t, .15, .55), tap = TAPS.reduce((m, h) => Math.max(m, bump(T, h - .22, .22, h, .2)), 0), flat = up(t, 3.2, .7);
  cabin(T, () => { parking(T);
    child(330, 1540, 1.5, T, hood(0, { bow: .12, talk: tp, tilt: .06, noBlink: true, hands: [[lerp(-126, -112, flat), lerp(-212, -352, flat)], [126, -212]], palm: [1, 0], front: [1, 0] }));
    child(750, 1554, 1.4, T, hood(1, { bow: .45, tilt: -.05, hands: [[-126, -212], [lerp(126, 120, up1) - tap * 14, lerp(-212, -392, up1) - tap * 20]], fist: [0, 1], front: [0, 1] }));
    breath(335, 900, T, .22 * tp); fill('rgba(3,4,16,.14)'); rings(T, TAPS, 915, 995); }, {});
  vig(.8);
};
const EYES = 58.05;
BK.eyes = (T, k, t) => {
  const lid = 1 - bump(T, 56.9, .45, EYES, .14) * .97, b = up(T, EYES, .15), j = T > EYES ? Math.exp(-(T - EYES) * 4.5) : 0;
  const z1 = up(T, 59.35, .9), z2 = up(T, 60.9, .9), dive = up(T, 63.0, 1.6), s = 1.9 + up(T, 56.64, 2) * .15 + .22 * up(T, EYES, .2) + z1 * .8;
  const ex = lerp(lerp(540, 540 - 76, z1), 540 + 76, z2), S = s + dive * dive * 9, fx = lerp(540, ex, clamp(z1)), fy = 946;
  fill('#05060e'); x.save(); x.translate(540 + Math.sin(T * 60) * j * 16, lerp(900, 860, z1) + Math.cos(T * 47) * j * 10); x.scale(S, S); x.translate(-(fx - 540) / 1, -6); childFace(T, hood(0, { lid, black: T < EYES - .1 ? 0 : b })); x.restore();
  if (T > EYES){ fill(`rgba(0,0,0,${j * .3})`); } fill(`rgba(0,0,0,${up(T, 63.35, 1.1)})`); vig(.85);
};
BK.flee = (T, k, t) => {
  const go = up(t, .25, 1.9), sh = Math.exp(-t * 2) * 8; cam(1.08, 540, 1150, Math.sin(T * 40) * sh); lotScene(T); theatre(T, 200, 1140, .7);
  const px = 650 + go * go * 1100; for (let i = 0; i < 16; i++){ const p = fr(T * 1.6 + hs(i)); glow(px - 320 - p * 380, 1390 - p * 90 * hs(i + 2), 30 + p * 80, '170,175,200', .2 * (1 - p) * up(t, .2, .3)); }
  car(px, 1380, .86, T, { man: 1, spin: 1, lights: 1, tail: 1 }); for (let i = 0; i < 14; i++){ const a = hs(i) * 1080, b = 900 + hs(i + 4) * 560, l = 80 + hs(i + 9) * 220; line([[a, b], [a - l, b]], `rgba(220,230,255,${.22 * go})`, 4); }
  const fol = go * .14; shade(() => { child(150, 1500, .62, T, hood(0, { tilt: fol })); child(300, 1516, .58, T, hood(1, { tilt: fol })); }, 1, 'rgba(6,9,26,.42)'); leaves(T, 18, 77); vig(.7);
};
BK.mirror = (T, k, t) => {
  cam(1.02 + k * .06, 540, 760); fill('#08080f'); const sh = Math.sin(T * 33) * 3; x.save(); x.translate(sh, Math.sin(T * 41) * 2);
  rect(522, 0, 36, 430, '#15141e'); rr(90, 420, 900, 640, 190, '#1c1b27'); x.save(); x.beginPath(); x.roundRect(120, 450, 840, 580, 165); x.clip();
  night('#070a20', '#1a2248', '#4a4068', 860); stars(T, 40, 700, 33); fill('#14172a', 0, 850, W, 300); poly([[505, 850], [575, 850], [900, 1060], [180, 1060]], '#23263c'); for (let i = 0; i < 6; i++){ const p = fr(i / 6 - T * .8), q = p * p; rect(540 - 5 - q * 8, 850 + q * 200, 10 + q * 16, 14 + q * 46, 'rgba(230,225,190,.5)'); }
  const d = up(t, 0, 2.1), s = lerp(.62, .26, d); lamp(710 - d * 90, 950 - d * 70, 330 * (1 - d * .5), T); shade(() => { child(505, 975 - d * 90, s, T, hood(0)); child(505 + 180 * s, 978 - d * 90, s * .92, T, hood(1)); }, 1, 'rgba(5,7,20,.6)'); eyesAt(505, 975 - d * 90 - 520 * s, 34 * s, 10 * s + 2, '200,210,255', up(t, 1.2, .5)); x.restore();
  x.restore(); glow(540, 1350, 420, '255,40,30', .14); vig(.8);
};

// ---------- the legend spreads ----------
function post(px, py, w, i, T){ x.save(); x.translate(px, py); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26; rr(0, 0, w, 262, 10, '#cfd2da'); x.shadowBlur = 0; rect(6, 6, w - 12, 50, ['#24427c', '#51306a', '#1f5a50', '#6a2c30'][i % 4]); x.font = 'bold 28px "DejaVu Sans Mono", monospace'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(['re: knocking at night', 'two kids at my door', 'they asked to come in', 're: re: black eyes??', 'has anyone else seen this', 'DO NOT let them in'][i % 6], 20, 41); rr(w - 46, 14, 32, 32, 4, '#d0d0d8'); line([[w - 40, 20], [w - 20, 40]], '#222', 3); line([[w - 20, 20], [w - 40, 40]], '#222', 3); rect(20, 76, 110, 110, '#8b90a2'); oval(75, 118, 26, 30, '#3a3f52'); oval(75, 186, 46, 34, '#3a3f52'); const turned = ease(clamp((T - 71.4 - (i * .73 % 4.4)) / .5)); if (turned > 0){ x.save(); x.globalAlpha *= turned; oval(65, 116, 8, 6, '#000'); oval(85, 116, 8, 6, '#000'); glow(75, 118, 46, '255,40,40', .25); x.restore(); } for (let r = 0; r < 6; r++) rect(150, 82 + r * 28, (w - 180) * (r === 5 ? .4 : .7 + hs(i * 7 + r) * .3), 11, '#565b6e'); rect(20, 222, 150, 26, '#aab0c0'); x.restore(); }
BK.forums = (T, k, t) => {
  fill(grad(0, H, [[0, '#070b18'], [1, '#0d0a18']])); glow(540, 900, 800, '70,120,230', .16); const scroll = t * 150;
  x.save(); x.beginPath(); x.rect(-40, 440, W + 80, 1050); x.clip();
  for (let i = 0; i < 12; i++){ const born = i < 5 ? 0 : (i - 4) * .5, a = up(t, born, .35); if (a <= 0) continue; const py = 300 + i * 232 - scroll, px = 60 + hs(i + 2) * 300; if (py < -300 || py > H) continue; x.save(); x.globalAlpha = a; x.translate(px + 330, py + 130); x.scale(.85 + .15 * a, .85 + .15 * a); x.rotate((hs(i + 5) - .5) * .06); post(-330, -131, 660, i, T); x.restore(); }
  x.restore(); fill(grad(1290, 1490, [[0, 'rgba(12,10,24,0)'], [1, 'rgba(12,10,24,1)']]), 0, 1290, W, 200); fill(grad(440, 540, [[0, 'rgba(8,11,24,1)'], [1, 'rgba(8,11,24,0)']]), 0, 440, W, 100);
  const cur = [540 + Math.sin(T * 1.7) * 260, 900 + Math.sin(T * 2.3) * 240]; poly([[cur[0], cur[1]], [cur[0], cur[1] + 62], [cur[0] + 16, cur[1] + 48], [cur[0] + 28, cur[1] + 74], [cur[0] + 40, cur[1] + 68], [cur[0] + 28, cur[1] + 44], [cur[0] + 46, cur[1] + 42]], '#fff'); vig(.7); label(t, 'THE LEGEND SPREADS', 'stories on internet forums', 4.6);
};
function stoop(T, rain){ night('#060a1c', '#17213f', '#343f62', 1300); rect(0, 500, W, 900, '#1b2033'); for (let i = 0; i < 16; i++) line([[0, 540 + i * 54], [W, 540 + i * 54]], 'rgba(0,0,0,.3)', 4); rect(350, 680, 380, 720, '#2c1e1e'); rr(380, 720, 320, 260, 20, '#c99c5a'); line([[540, 720], [540, 980]], '#2c1e1e', 14); line([[380, 850], [700, 850]], '#2c1e1e', 14); glow(540, 850, 380, '255,190,100', .4); oval(668, 1070, 16, 16, '#b8934a'); lamp(90, 1500, 800, T, .8); porchFloor(); }
function rain(T, n, a){ for (let i = 0; i < n; i++){ const p = fr(hs(i) + T * (1.3 + hs(i + 1) * .5)), px = hs(i + 2) * 1300 - 100 - p * 140, py = p * 2000 - 60; line([[px, py], [px - 7, py + 46]], `rgba(190,210,255,${a})`, 2.4); } }
BK.phone = (T, k, t) => {
  cam(1.05 + k * .1, 540, 1100); stoop(T); const h = up(t, .1, .6); child(500, 1500, 1.25, T, hood(0, { bow: .5, talk: talking(T, 77.7, 79.2), hands: [[-126, -212], [lerp(126, 78, h), lerp(-212, -430, h)]] })); rain(T, 170, .3); vig(.65);
  const a = up(t, .25, .4); if (a > 0){ x.save(); x.globalAlpha = a; x.translate(830, 620); x.rotate(Math.sin(T * 24) * .06); oval(0, 0, 118, 118, 'rgba(10,12,24,.85)'); x.strokeStyle = '#e8ecff'; x.lineWidth = 30; x.lineCap = 'round'; x.beginPath(); x.arc(14, -14, 62, Math.PI * .38, Math.PI * 1.12); x.stroke(); oval(40, 46, 22, 16, '#e8ecff', .6); oval(-42, -34, 16, 22, '#e8ecff', .6); x.restore(); }
};
BK.cold = (T, k, t) => {
  cam(1.06 + k * .1, 540, 1100); stoop(T); const sh = Math.sin(T * 38) * 3.5;
  child(390 + sh, 1500, 1.18, T, hood(0, { bow: .6, hands: [[50, -300], [-10, -316]] })); child(700 - sh, 1520, 1.1, T, hood(1, { bow: .4, hands: [[20, -310], [-48, -294]] }));
  for (let i = 0; i < 190; i++){ const d = .4 + hs(i) * .6, p = fr(hs(i + 1) + T * .34 * d), px = fr(hs(i + 2) - T * .2 * d) * 1300 - 100; oval(px, p * 2000 - 50, 2 + d * 5, 2 + d * 5, `rgba(240,246,255,${.3 + d * .5})`); } vig(.65);
};
BK.parents = (T, k, t) => {
  cam(1.04 + k * .09, 540, 1150); stoop(T); rect(190, 1250, 700, 60, '#454a66'); rect(170, 1310, 740, 130, '#272b40'); line([[170, 1312], [910, 1312]], 'rgba(0,0,0,.45)', 8);
  const sit = (cx, who, s) => { const c = who ? '#3c414d' : '#2c3a5c', sw = Math.sin(T * 1.6 + who * 2) * 9;
    x.save(); x.beginPath(); x.rect(0, 0, W, 1282); x.clip(); child(cx, 1282 + 185 * s, s, T, hood(who, { bow: .2, tilt: who ? -.1 : .08, hands: [[-44, -236], [44, -236]] })); x.restore();
    x.save(); x.translate(cx, 1282); x.scale(s, s); [-1, 1].forEach(d => { const f = d > 0 ? sw * (who ? 0 : 1) : sw * (who ? 1 : 0); taper([[d * 52, 10], [d * 60 + f * .5, 90], [d * 62 + f, 160]], 62, 46, c); oval(d * 56, 8, 42, 34, c); oval(d * 52, -6, 20, 8, 'rgba(210,222,255,.2)'); oval(d * 64 + f, 168, 40, 20, '#101016'); line([[d * 40 + f, 180], [d * 92 + f, 180]], '#b9bccb', 7); smallHand(d * 34, -18, .9, Math.PI / 2 + d * .2); }); x.restore(); };
  sit(380, 0, 1.12); sit(700, 1, 1.05); const sweep = fr((t - .1) / 1.6); glow(lerp(-300, 1400, sweep), 1150, 420, '255,240,200', .26 * Math.sin(sweep * Math.PI)); leaves(T, 8, 88); vig(.65);
};
BK.detail = (T, k, t) => {
  fill('#04040a'); const cx = 540, cy = 860, R = 500, near = up(t, 1.0, 4);
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); night('#0a1030', '#222c56', '#4a5478', 1300); glow(540, 420, 600, '255,205,140', .28); hills(1060, 60, 9, '#0f152c'); const s = 1.2 + near * .55;
  x.translate(cx, cy); x.scale(1 + near * .03, 1 + near * .03); x.translate(-cx, -cy); pair(T, 940 + 415 * s, s, 120 + near * 36, { bow: .5 - .5 * up(t, 2.2, 1.2), lid: 1 - .0, black: up(t, 3.5, .2), tilt: .03 }, { bow: .6 - .6 * up(t, 2.8, 1.2), black: up(t, 4.1, .2), tilt: -.03 }); x.restore();
  const g = x.createRadialGradient(cx, cy, R * .55, cx, cy, R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.85, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,.95)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
  x.strokeStyle = '#8a6c34'; x.lineWidth = 30; x.beginPath(); x.arc(cx, cy, R + 12, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(255,230,170,.4)'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, R + 4, 3.6, 5.2); x.stroke(); vig(.5);
};
BK.threshold = (T, k, t) => {
  const HIT = 2.3, z = t > HIT ? Math.exp(-(t - HIT) * 3) : 0, j = t > HIT ? Math.sin((t - HIT) * 50) * Math.exp(-(t - HIT) * 9) : 0;
  cam(1.02 + k * .1, 540, 1000, j * 12, j * 6); fill(grad(0, 1100, [[0, '#090c1e'], [1, '#2a3356']])); stars(T, 40, 500, 63); lamp(120, 1130, 520, T, .8); fill(grad(1080, H, [[0, '#262a40'], [1, '#141524']]), -60, 1080, 1200, 900); for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 130, 1080], [540 + (i - 4) * 250, 1280]], 'rgba(0,0,0,.4)', 4);
  fill(grad(1280, H, [[0, '#5a3a24'], [1, '#1c100a']]), -60, 1282, 1200, 700); for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 250, 1290], [540 + (i - 4) * 420, H]], 'rgba(0,0,0,.45)', 5);
  const reach = bump(t, 1.1, .9, HIT, .16), back = bump(t, HIT, .12, HIT + .45, .7), eyes = up(t, HIT, .2);
  child(355, 1262 - back * 34, 1.2, T, hood(0, { reach, bow: .7 - .7 * eyes, black: eyes, tilt: -back * .1 })); child(735, 1250, 1.12, T, hood(1, { bow: .7 - .7 * up(t, HIT + .5, .5), black: up(t, HIT + .5, .2) }));
  const a = clamp(.75 + .25 * Math.sin(T * 5) + z); rect(-60, 1272, 1200, 14, `rgba(255,206,130,${a})`); for (let i = 0; i < 9; i++) glow(i * 135, 1279, 110 + z * 120, '255,190,110', .28 + z * .4);
  if (z > 0) for (let i = 0; i < 40; i++){ const q = .25 + .75 * clamp((t - HIT) * 2.2), an = Math.PI + hs(i) * Math.PI; oval(400 + Math.cos(an) * q * (100 + hs(i + 1) * 300), 1276 + Math.sin(an) * q * (60 + hs(i + 2) * 260) + q * q * 90, 6 * (1 - q) + 1, 6 * (1 - q) + 1, `rgba(255,225,160,${clamp((1 - q) * 1.4)})`); }
  rings(t, [HIT], 410, 1276); fog(1180, T, .14, 40, 14); vig(.7);
};

// ---------- what are they ----------
function lone(T, y, s, o = {}){ child(540, y, s, T, hood(0, o)); }
BK.demons = (T, k, t) => {
  cam(1.03 + k * .1, 540, 900); fill(grad(0, H, [[0, '#1c0608'], [.6, '#4a1010'], [1, '#0c0304']])); const g = up(t, .15, 1.2); glow(540, 800, 760, '255,70,30', .25 + .05 * Math.sin(T * 9)); glow(540, 430, 520, '255,90,40', .42 * g);
  x.save(); x.translate(540, 1500); x.scale(1 + g * .12, 1 + g * .12); x.translate(-540, -1500); shade(() => { lone(T, 1500, 1.7, { bow: .2 }); [-1, 1].forEach(d => taper([[540 + d * 80, 560], [540 + d * 190, 520 - g * 40], [540 + d * 210, 520 - g * 210]], 80 * g + 1, 2, '#000')); }, .96, '#120204', 5); x.restore();
  lone(T, 1530, 1.25, { bow: .3, black: 1 }); for (let i = 0; i < 46; i++){ const p = fr(hs(i) + T * .3); oval(hs(i + 2) * W + Math.sin(T * 2 + i) * 30, H - p * 1800, 4, 4, `rgba(255,${120 + hs(i) * 90},60,${Math.sin(p * Math.PI)})`); } vig(.75);
};
BK.ghosts = (T, k, t) => {
  cam(1.04 + k * .09, 540, 900); night('#04101a', '#0e2a3a', '#2a5a66', 1400); moon(820, 420, 80, .3); bareTree(130, 1500, 800, T, 6, '#061018'); for (let i = 0; i < 4; i++) rr(120 + i * 250 + (i % 2) * 40, 1270 + (i % 2) * 50, 110, 170, [55, 55, 6, 6], '#122630');
  [[360, 0, 0], [720, 1, .5]].forEach(([a, who, ph]) => { const y = 1400 + Math.sin(T * 2.2 + ph * 6) * 26; glow(a, y - 420, 340, '150,240,235', .16); group(.5 + .2 * Math.sin(T * 4 + who * 2), () => child(a, y, 1.15, T, hood(who, { black: 1, hands: [[-150, -270], [150, -270]] }))); }); fog(1380, T, .34, 70, 21); vig(.7);
};
BK.aliens = (T, k, t) => {
  cam(1.04 + k * .08, 540, 900); night('#050414', '#141034', '#33285a', 1500); stars(T, 130, 1300, 44); hills(1420, 70, 13, '#0a0818'); const ux = 540 + Math.sin(T * 1.6) * 30;
  const g = x.createLinearGradient(0, 380, 0, 1480); g.addColorStop(0, 'rgba(160,255,210,.55)'); g.addColorStop(1, 'rgba(160,255,210,.04)'); x.fillStyle = g; x.beginPath(); x.moveTo(ux - 110, 390); x.lineTo(ux + 110, 390); x.lineTo(ux + 360, 1480); x.lineTo(ux - 360, 1480); x.fill();
  shade(() => { child(ux - 120, 1430 - up(t, 0, 1.4) * 70, .9, T, hood(0)); child(ux + 130, 1450 - up(t, 0, 1.4) * 50, .84, T, hood(1)); }, .96, '#04140f'); eyesAt(ux - 120, 962 - up(t, 0, 1.4) * 70, 30, 14, '190,255,220', 1); eyesAt(ux + 130, 1014 - up(t, 0, 1.4) * 50, 28, 13, '190,255,220', 1);
  oval(ux, 360, 250, 62, '#4a4e68'); oval(ux, 322, 110, 66, '#7de8c8'); oval(ux, 372, 250, 34, '#262a40'); for (let i = 0; i < 7; i++){ const on = fr(i / 7 + T * 1.4) < .5; oval(ux - 200 + i * 66, 372, 13, 10, on ? '#ffe9a0' : '#6a5a30'); if (on) glow(ux - 200 + i * 66, 372, 44, '255,220,140', .6); } vig(.65);
};
BK.mask = (T, k, t) => {
  const sp = up(t, .25, 1.6); cam(1.02 + k * .1, 540, 900); fill('#06060c'); glow(540, 880, 700, '130,120,190', .18);
  x.save(); x.translate(540, 900); x.scale(1.75, 1.75);
  const half = (d) => { x.save(); x.translate(d * sp * 62, d * sp * 12); x.rotate(d * sp * .07); x.beginPath(); x.moveTo(0, -400); [[0, -400], [-14, -190], [22, -100], [-20, -10], [18, 90], [-14, 190], [8, 400]].forEach(p => x.lineTo(...p)); x.lineTo(d * 400, 400); x.lineTo(d * 400, -400); x.closePath(); x.clip(); childFace(T, hood(0)); x.restore(); };
  blob([[-70, -200], [70, -200], [90, 0], [60, 220], [-60, 220], [-90, 0]], '#010102'); eyesAt(0, -4, 26, 7, '255,60,40', up(t, 1.0, .5)); half(-1); half(1); x.restore(); vig(.8);
};
BK.skeptic = (T, k, t) => {
  cam(1.02 + k * .1, 540, 1000); fill(grad(0, H, [[0, '#14100c'], [1, '#2a1c10']])); glow(430, 760, 820, '255,200,120', .28);
  rect(-60, 1180, 1200, 800, '#3a2414'); for (let i = 0; i < 12; i++) line([[-60, 1210 + i * 60], [1140, 1200 + i * 66]], 'rgba(0,0,0,.25)', 5);
  [['#6a2226', 0], ['#23404a', 1], ['#4a3a20', 2], ['#3a2448', 3]].forEach(([c, i]) => { rr(80 + (i % 2) * 24, 1110 - i * 62, 300, 62, 8, c); rect(100 + (i % 2) * 24, 1122 - i * 62, 260, 8, '#c9a85a'); rect(360 + (i % 2) * 24, 1118 - i * 62, 14, 46, '#e8dcc0'); });
  const sheet = (px, py, r, i) => { x.save(); x.translate(px, py); x.rotate(r); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 20; rect(-210, -270, 420, 540, i ? '#d8cfb6' : '#e8dfc4'); x.shadowBlur = 0; x.font = 'bold 38px Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#2a1c14'; x.fillText(['OLD GHOST TALES', 'Visitors at the Door', 'Vampire Folklore'][i], 0, -200); for (let r2 = 0; r2 < 14; r2++) rect(-170, -160 + r2 * 28, 340 * (r2 % 5 === 4 ? .6 : 1), 9, 'rgba(60,40,26,.55)'); x.restore(); };
  sheet(600, 920, .14, 2); sheet(640, 940, -.09, 1); sheet(590, 960, .02, 0);
  const mx = 590 + Math.sin(t * 1.3) * 140, my = 940 + Math.sin(t * 2.1) * 110; x.save(); x.beginPath(); x.arc(mx, my, 150, 0, TAU); x.clip(); x.translate(mx, my); x.scale(1.5, 1.5); x.translate(-mx, -my); sheet(590, 960, .02, 0); x.restore(); x.strokeStyle = '#b9933f'; x.lineWidth = 22; x.beginPath(); x.arc(mx, my, 156, 0, TAU); x.stroke(); line([[mx + 115, my + 115], [mx + 260, my + 270]], '#4a2a16', 48); glow(mx - 60, my - 60, 90, '255,255,255', .25);
  candle(930, 1180, 220, 50, false, T, 4); moths(930, 900, T, 2); for (let i = 0; i < 3; i++){ const p = fr(t * .42 + i / 3); if (t < .3) break; x.save(); x.globalAlpha = Math.sin(p * Math.PI) * .9; x.translate(520 - p * 560, 860 - Math.sin(p * Math.PI) * 420 - i * 30); x.rotate(-p * 2.4 + i); x.scale(.5 + .5 * Math.abs(Math.cos(p * 7)), 1); rect(-70, -90, 140, 180, '#e2d8bc'); for (let r2 = 0; r2 < 6; r2++) rect(-52, -64 + r2 * 24, 104, 6, 'rgba(60,40,26,.55)'); x.restore(); } motes(T, 60, 6); vig(.75); label(t, 'THE SKEPTICS', 'stories shaped by older supernatural legends', 5.2);
};
BK.evidence = (T, k, t) => {
  const HIT = 1.6, j = t > HIT ? Math.exp(-(t - HIT) * 7) : 0; cam(1.02 + k * .08, 540, 900, Math.sin(T * 60) * j * 16, Math.cos(T * 50) * j * 12); fill('#4a3424'); for (let i = 0; i < 700; i++) oval(hs(i) * 1080, hs(i + 1) * 1920, 3, 3, hs(i + 2) > .5 ? 'rgba(0,0,0,.22)' : 'rgba(255,220,170,.14)');
  const photo = (px, py, r, i) => { x.save(); x.translate(px, py); x.rotate(r); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 24; rect(-170, -200, 340, 420, '#e8e4d8'); x.shadowBlur = 0; rect(-148, -178, 296, 310, '#1a2038'); x.save(); x.beginPath(); x.rect(-148, -178, 296, 310); x.clip(); if (i === 0){ rect(-60, -80, 120, 212, '#2e2430'); rect(-40, -60, 80, 60, '#8a7450'); } else if (i === 1){ moon(70, -100, 28, .3); hills(100, 40, 4, '#0a0e1e'); } else if (i === 2){ for (let q = 0; q < 2; q++) glow(-50 + q * 100, 0, 110, '90,100,140', .7); } else { lamp(-30, 130, 220, T, .8); } x.restore(); x.font = 'bold 54px Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#5a2a20'; x.fillText('?', 0, 190); x.restore(); oval(px, py - 196, 17, 17, '#c8302a'); oval(px - 5, py - 201, 5, 5, '#ffb0a0'); };
  const P = [[300, 560, -.09], [780, 610, .08], [330, 1100, .06], [760, 1130, -.07]]; for (let i = 0; i < 4; i++){ const q = up(t, .55 + i * .2, .28); if (q > 0) line([[P[i][0], P[i][1] - 196], [lerp(P[i][0], P[(i + 1) % 4][0], q), lerp(P[i][1], P[(i + 1) % 4][1], q) - 196]], 'rgba(200,40,36,.8)', 5); } P.forEach(([a, b, r], i) => { const q = up(t, i * .17, .3); if (q <= 0) return; x.save(); x.globalAlpha = q; x.translate(a, b); x.scale(1 + (1 - q) * .5, 1 + (1 - q) * .5); photo(0, 0, r + (1 - q) * .4 + Math.sin(T * 2 + i) * .008, i); x.restore(); });
  const sweep = fr(t / 3.2); glow(lerp(-200, 1280, sweep), 760 + Math.sin(sweep * 6) * 240, 300, '255,235,190', .16 * Math.sin(sweep * Math.PI));
  const s = up(t, HIT - .25, .25); if (s > 0){ x.save(); x.translate(540, 870); x.rotate(-.17); x.scale(lerp(2.6, 1, s), lerp(2.6, 1, s)); x.globalAlpha = s; x.strokeStyle = '#c01c20'; x.lineWidth = 16; x.strokeRect(-420, -100, 840, 200); x.lineWidth = 5; x.strokeRect(-398, -80, 796, 160); rect(-420, -100, 840, 200, 'rgba(232,228,216,.82)'); x.font = 'bold 110px Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#b5161c'; x.fillText('NO EVIDENCE', 0, 40); x.restore(); } vig(.7);
};

// ---------- the ending ----------
const SLOW = [110.35, 111.15, 111.95];
BK.bed = (T, k, t) => {
  const j = jolt(T, SLOW), sit = up(T, 111.2, 1.0); cam(1.03 + k * .1, 540, 1000, j * 7, j * 3); fill(grad(0, H, [[0, '#0b0d1e'], [1, '#141222']]));
  rect(600, 420, 360, 520, '#232640'); x.save(); x.beginPath(); x.rect(625, 445, 310, 470); x.clip(); night('#0a1236', '#27386a', '#566a9a', 900); moon(860, 540, 46, .35); x.restore(); rect(772, 445, 16, 470, '#232640'); rect(625, 670, 310, 16, '#232640'); [[580, 1], [906, -1]].forEach(([a, d]) => blob([[a, 400], [a + 74, 400], [a + 60, 700], [a + 74 + Math.sin(T + d) * 5, 960], [a, 960]], '#3a2438')); poly([[625, 915], [935, 915], [640, 1600], [120, 1600]], 'rgba(140,170,240,.09)');
  rect(60, 960, 80, 520, '#2c1c1c'); rr(120, 1080, 280, 150, 60, '#d6d9e6');
  x.save(); x.translate(500, 1230); x.rotate(lerp(-1.05, -.08, sit)); blob([[-90, 60], [-84, -160], [-30, -190], [30, -190], [84, -160], [90, 60]], '#6a7a9c'); x.translate(0, -290); x.scale(.52, .52); childFace(T, { who: 1, lid: up(T, 110.7, .25), look: [.9 * up(T, 111.5, .5), 0] }); x.restore();
  blob([[120, 1190 + sit * 30], [300, 1140 + sit * 60], [620, 1200], [950, 1250], [1010, 1420], [110, 1420]], '#4a3660'); line([[140, 1270], [1000, 1330]], 'rgba(0,0,0,.25)', 10); rect(60, 1400, 980, 80, '#2c1c1c');
  rect(880, 1150, 160, 260, '#22161a'); clock(960, 1110, .85, '3:00'); rings(T, SLOW, 560, 660); vig(.75);
};
BK.curtains = (T, k, t) => {
  const open = up(t, .35, 1.7); cam(1.02 + up(t, 1.6, 2.4) * .16, 540, 820); fill('#0d0c18');
  x.save(); x.beginPath(); x.rect(170, 330, 740, 960); x.clip(); night('#070d28', '#1b2a58', '#44568a', 1290); stars(T, 50, 800, 51); moon(790, 470, 52, .35); bareTree(230, 1290, 600, T, 8, '#0a1024'); pair(T, 1500, 1.3, 175, { bow: .25 - .25 * up(t, 1.8, .9), black: 1 }, { bow: .25 - .25 * up(t, 2.2, .9), black: 1 }); breath(365, 1030, T, .2); breath(715, 1040, T, .2, .4); leaves(T, 12, 99); fill('rgba(120,150,230,.07)'); fog(1260, T, .14, 30, 31); x.restore();
  const F = '#2c2234'; [150, 910].forEach(a => rect(a - 10, 310, 40, 1000, F)); rect(140, 306, 810, 40, F); rect(520, 330, 40, 960, F); rect(170, 660, 740, 22, F); rect(120, 1280, 850, 44, '#3a2c3e');
  [-1, 1].forEach(d => { const edge = 540 + d * lerp(-24, 330, open), far = 540 + d * 560; blob([[edge, 270], [far, 270], [far, 1400], [edge + d * Math.sin(T * 2) * 6, 1400], [edge + d * (30 + open * 40), 900], [edge, 560]], '#4a1c2a'); for (let i = 1; i < 5; i++){ const q = lerp(edge, far, i / 5); curve([[q, 290], [q + d * 20 * open, 800], [q, 1380]], 'rgba(0,0,0,.32)', 14); } smallHand(edge + d * 24, 1190, 2.5, d > 0 ? Math.PI + .2 : -.2, '#b98a72'); taper([[edge + d * 62, 1202], [540 + d * 500, 1450], [540 + d * 620, 1850]], 76, 150, '#2a3048'); });
  rect(100, 250, 880, 18, '#6a5434'); vig(.75);
};
BK.whisper = (T, k, t) => {
  const tp = talking(T, 117.95, 120.4); cam(1.0 + ease(k) * .2, 540, 900); night('#03050f', '#0d1430', '#28325a', 1500); glow(540, 700, 700, '120,140,210', .18);
  shade(() => { x.save(); x.translate(880, 800); x.scale(.6, .6); childFace(T, hood(1, { black: 1 })); x.restore(); }, 1, 'rgba(5,7,18,.55)', 5);
  x.save(); x.translate(490 + Math.sin(T * .8) * 6, 920); x.rotate(-.02 + up(T, 117.6, 1.8) * .1); x.scale(1.62, 1.62); blob([[-330, 620], [-250, 320], [-100, 236], [100, 236], [250, 320], [330, 620]], LOOK[0].hood); childFace(T, hood(0, { black: 1, talk: tp })); x.restore();
  for (let i = 0; i < 5; i++){ const p = fr(T * .8 + i / 5); glow(490 + (i - 2) * 30 * p, 1150 + p * 60, 50 + p * 170, '210,225,255', .2 * Math.sin(p * Math.PI) * up(T, 117.8, .3) * (1 - up(T, 120.4, .3))); }
  for (let i = 0; i < 130; i++){ const e = hs(i + 3) < .5 ? 40 + hs(i) * 180 : 860 + hs(i) * 180; oval(e, hs(i + 1) * 1500 + 100, 2 + hs(i + 2) * 6, 2 + hs(i + 2) * 6, 'rgba(225,238,255,.2)'); } for (let i = 0; i < 3; i++) line([[120 + i * 30, 300], [60 + i * 40, 1500]], 'rgba(200,220,255,.07)', 16); vig(.85);
};
const FLASH = 123.85;
BK.door = (T, k, t) => {
  cam(1.02 + up(T, 120.6, 3.2) * .2, 640, 800); fill(grad(0, H, [[0, '#0c0a14'], [1, '#070509']]), -100, -100, W + 200, H + 300); x.translate(0, -150); rect(210, 280, 660, 1180, '#2a1c1e'); rect(244, 314, 592, 1146, '#3e2a28'); [[290, 370, 220, 380], [570, 370, 220, 380], [290, 830, 220, 540], [570, 830, 220, 540]].forEach(([a, b, w, h]) => { rect(a, b, w, h, '#33211f'); line([[a, b + h], [a, b], [a + w, b]], '#170e0e', 9); });
  rect(244, 1452, 592, 10, 'rgba(150,180,255,.8)'); [-1, 1].forEach(d => shade(() => oval(540 + d * 110, 1466, 70, 14, '#000'), .9, '#000', 8)); glow(540, 1460, 420, '130,160,255', .25);
  const turn = up(T, 122.95, .7); oval(760, 930, 34, 34, '#b8904a'); x.save(); x.translate(760, 930); x.rotate(turn * 1.2); rr(-12, -12, 96, 24, 12, '#d8b466'); x.restore(); glow(750, 920, 80, '255,230,170', .3);
  const reach = up(T, 121.6, 1.2); x.save(); x.translate(lerp(1190, 850, reach), lerp(1330, 965, reach) + Math.sin(T * 27) * 2 * reach); taper([[330, 380], [120, 120], [20, 20]], 180, 90, '#20283a'); smallHand(20, 20, 3.1, -2.45, '#b98a72'); x.restore(); vig(.85);
  if (T > FLASH - .15){ fill('#000'); const a = up(T, FLASH, .08) * (1 - up(T, FLASH + .72, .3)), s = 1 + (T - FLASH) * .25; if (a > 0){ x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; x.translate(540 + Math.sin(T * 70) * 9, 900 + Math.cos(T * 53) * 7); x.scale(2.6 * s, 2.6 * s); childFace(T, hood(0, { black: 1 })); x.restore(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); vig(.95); x.restore(); } }
};
