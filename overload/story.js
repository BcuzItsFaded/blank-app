// OVERLOAD: timeline and shots. Everything is drawn on twos (12 drawings a second); the tape layer in index.html runs at 24.
'use strict';
const DUR = 185;
const VO = [
  ['m1', 50.0, 1.066, 'MA', 'Sensor’s busted...'],
  ['d1', 70.9, 1.906, 'DI', 'Service Desk. What’s your car?'],
  ['m2', 73.2, 2.283, 'MA', 'Freight B! It just froze—it’s reading overload!'],
  ['d2', 75.9, 5.343, 'DI', 'Yeah, I see the alert. Ask the other passengers to step off so the brake can clear.'],
  ['m3', 81.8, 1.304, 'MA', 'There’s nobody in here with me!'],
  ['d3a', 97.4, 1.076, 'DI', 'Marcus...'],
  ['d3b', 99.2, 1.048, 'DI', '...stop yelling.'],
  ['d3c', 101.0, 1.686, 'DI', 'Don’t drop anything else.'],
  ['d3d', 104.2, 1.689, 'DI', 'Don’t look up at the hatch.'],
  ['m4', 123.1, 1.347, 'MA', 'It’s on top of the car...'],
  ['g1', 151.0, 2.016, 'GU', 'Whoa, hey—easy, kid! You alright?'],
  ['m5a', 153.9, 1.73, 'MA', 'Call someone... the elevator... it stopped—'],
  ['m5b', 156.0, 1.288, 'MA', '—something dropped—it’s gone—'],
].map(([id, t, d, who, text]) => ({ id, t, d, who, text }));
const FLOORS = [[0, '22'], [12.6, '21'], [13.6, '20'], [14.6, '19'], [15.4, '18'], [16.2, '17'], [17.2, '16'], [18.3, '15'], [19.6, '14'], [20.6, '13'], [21.6, '12'], [22.4, '11'], [22.8, '10'], [23.2, '9'], [23.8, '8'], [24.6, '7'], [142.4, '6'], [143.1, '5'], [143.8, '4'], [144.5, '3'], [145.2, '2'], [145.9, '1'], [147.0, 'L']];
const WEIGHTS = [[0, 0], [1.3, 185], [38.4, 310], [55.2, 495], [65.0, 710], [91.5, 705], [93.2, 890], [131.8, 640], [133.1, 410], [134.4, 185]];
const last = (a, t) => { let v = a[0][1]; for (const [s, x] of a) if (t >= s) v = x; return v; };
const ledAt = t => ({ floor: last(FLOORS, t), weight: last(WEIGHTS, t) });
const EV = [{ t: .15, type: 'power' }, { t: 1.3, type: 'beep' }, { t: 2.0, type: 'title' }, { t: 8.0, type: 'button' }, { t: 9.5, type: 'doorclose' }, { t: 11.2, type: 'doorthud' }, { t: 17.3, type: 'yawn' }, { t: 24.6, type: 'ding' }, { t: 26.2, type: 'dooropen', g: 1.3 },
  { t: 29.6, type: 'pass' }, { t: 34.3, type: 'button' }, { t: 35.2, type: 'doorclose' }, { t: 36.9, type: 'doorthud' }, { t: 38.4, type: 'beep' }, { t: 41.8, type: 'groan' }, { t: 45.2, type: 'tick' }, { t: 46.3, type: 'cloth', g: .5 }, { t: 55.2, type: 'beep' }, { t: 55.9, type: 'dip' }, { t: 56.75, type: 'phone' }, { t: 58.6, type: 'shudder' }, { t: 61.2, type: 'groan' },
  { t: 65.0, type: 'beep' }, { t: 65.6, type: 'overload' }, { t: 66.5, type: 'gasp' }, { t: 69.6, type: 'slam' }, { t: 70.4, type: 'radio' }, { t: 83.4, type: 'radio' }, { t: 87.1, type: 'boxdrop' }, { t: 88.2, type: 'cloth' }, { t: 90.0, type: 'jacket' }, { t: 91.5, type: 'beep' }, { t: 93.2, type: 'beep' }, { t: 94.2, type: 'groan', g: 1.7 },
  { t: 97.1, type: 'radio' }, { t: 106.0, type: 'breathstop' }, { t: 108.4, type: 'scrape', g: 1 }, { t: 110.6, type: 'dust' }, { t: 117.2, type: 'thump' }, { t: 119.1, type: 'whimper' }, { t: 125.6, type: 'radiodie' }, { t: 127.8, type: 'scrapeback' }, { t: 131.8, type: 'beep' }, { t: 133.1, type: 'beep' }, { t: 134.4, type: 'beep' }, { t: 135.0, type: 'strobeoff' }, { t: 136.3, type: 'tubeon' }, { t: 137.0, type: 'slidedown' }, { t: 138.6, type: 'pant' }, { t: 147.0, type: 'ding' }, { t: 147.3, type: 'dooropen' }, { t: 149.2, type: 'run' }, { t: 150.3, type: 'fall' },
  { t: 157.35, type: 'laugh' }, { t: 158.3, type: 'cloth' }, ...[161.9, 162.5, 163.1].map(t => ({ t, type: 'step' })), { t: 168.0, type: 'drain' }, { t: 173.4, type: 'hatchdrop' }, { t: 176.2, type: 'eyes' }, { t: 179.0, type: 'doorclose' }, { t: 181.4, type: 'cut' }, { t: 182.7, type: 'ding', g: 1.4 }];
EV.push(...VO.map(v => ({ t: v.t, type: 'vo', id: v.id, d: v.d, who: v.who })));

// ---------- light ----------
function lightAt(t) {                              // tube 0..1 (white), red 0..1 (the overload lamp; a slow pulse, about 1.3 a second)
  const strobe = u => { const p = ((u - 65.6) * 1.3) % 1; return Math.max(.1, Math.round(Math.sin(Math.PI * cl(p / .62)) * 4) / 4); };
  if (t < 4.4) return { tube: .3, red: t > 2 ? .55 : 0 };
  if (t < 65.6) return { tube: t > 41.7 && t < 42.1 ? .72 : t > 55.85 && t < 56.3 ? .5 : 1, red: 0 };
  if (t < 135.0) { const st = t < 66.0 ? .35 : t < 66.4 ? .8 : t < 66.9 ? .2 : .1; return { tube: st, red: strobe(t) }; }
  if (t < 136.3) return { tube: t < 135.6 ? .06 : t < 135.85 ? .55 : t < 136.1 ? .12 : .7, red: 0 };
  return { tube: 1, red: 0 };
}
function grade(g, L, warm = 0) {
  let c = mix('#352f52', '#ffffff', L.tube); c = mix(c, '#ff6048', L.red * .92); if (warm) c = mix(c, '#ffe9c4', warm);
  if (c !== '#ffffff') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(-900, -900, 3000, 3800); g.restore(); }
  if (L.red > .1) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,36,20,${.2 * L.red})`; g.fill(poly([[380, -100], [700, -100], [1060, 1990], [20, 1990]])); g.restore(); }
}
// ---------- small drivers ----------
const flaps = (t, ids) => { const v = VO.find(x => ids.includes(x.id) && t >= x.t && t < x.t + x.d - .08); return v ? [0, .55, 1, .35, .8, .2][Math.floor(hash(Math.floor(t * 8) * 1.37) * 6)] : 0; };
const blink = (t, times) => times.some(b => t >= b && t < b + .16) ? 0 : 1;
const jolt = (t, at, a, f = 34, dec = 5) => t < at ? 0 : a * Math.exp(-(t - at) * dec) * Math.cos((t - at) * f);
function zoom(g, e, z, cx, cy, fn, dx = 0, dy = 0, rot = 0) { for (const c of [g, e]) { c.save(); c.translate(540 + dx, 960 + dy); c.rotate(rot); c.scale(z, z); c.translate(-cx, -cy); } fn(); g.restore(); e.restore(); }
const between = (t, a, b) => t >= a && t < b;
const vignetteDoor = (g, k) => { for (const d of [0, 1]) { const w = 22 + 120 * k, x = d ? W - w : 0; g.fillStyle = '#0d151b'; g.fillRect(x, 0, w, H); stroke(g, [[d ? x : w, 0], [d ? x : w, H]], '#3c5258', 6); } };

// ---------- the master: the locked tall steel box ----------
const FX = 520, FY = 1652;
function master(g, e, t, o = {}) {
  const L = o.light || lightAt(t), q = o.q || 0, s = o.led || ledAt(t);
  g.drawImage(paintCar(q), 0, 0);
  if (o.moving) { const p = (t * o.moving) % 1, y = lerp(1700, 300, p); g.save(); g.beginPath(); g.rect(0, 450, W, 1050); g.clip(); g.fillStyle = 'rgba(236,255,228,.13)'; g.fill(poly([[0, y - 120], [540, y], [W, y - 120], [W, y + 20], [540, y + 110], [0, y + 20]])); g.restore(); }
  hatch(g, e, { q, dent: o.dent || 0, drop: o.drop || 0, eyes: o.eyes || 0 });
  if (o.spill) { g.fillStyle = `rgba(255,226,160,${.34 * o.spill})`; g.fill(poly([[90, H], [990, H], [730, 1500], [350, 1500]])); }
  if (o.heap) jacketHeap(g, 352, 1592, .95);
  if (o.boxF) box(g, 742, 1612 + (o.boxDy || 0), .98, o.boxRot || 0);
  if (o.fig) o.fig(g);
  vignetteDoor(g, q);
  if (o.dark) { g.fillStyle = `rgba(4,6,16,${o.dark})`; g.fillRect(0, 0, W, H); }
  grade(g, L);
  tubeLight(g, e, L.tube, q);
  const over = t >= 65.6 && t < 135 || (t > 2 && t < 4.4); overLamp(g, e, 540, 421, 236, 46, over ? .25 + .75 * L.red : 0);
  ledSmall(g, e, s); if (o.after) o.after(g);
}
const M = (pose, o = {}) => g => figure(g, typeof pose === 'string' ? POSE[pose] : pose, { x: FX, y: FY, s: 1.02, ...o });
const tw = (a, b, k) => lerpPose(POSE[a], POSE[b], sm(k));
const breathe = (P0, t, a = 4) => ({ ...P0, chest: [P0.chest[0], P0.chest[1] + Math.sin(t * 2.2) * a], head: [P0.head[0], P0.head[1] + Math.sin(t * 2.2) * a * 1.2] });
const trembling = (P0, t, a) => ({ ...P0, head: [P0.head[0] + (hash(t * 12) - .5) * a, P0.head[1]], hA: [P0.hA[0] + (hash(t * 12 + 5) - .5) * a, P0.hA[1]], hB: [P0.hB[0] + (hash(t * 12 + 9) - .5) * a, P0.hB[1]] });

// ---------- close shots of Marcus ----------
function mcu(g, e, t, o = {}) {
  const L = o.light || lightAt(t), s = o.s || 1.95, x = (o.x ?? 540) + (o.jit ? (hash(t * 12) - .5) * o.jit : 0), y = o.y ?? 830;
  g.save(); g.translate(540, 960); g.scale(2.3, 2.3); g.translate(-(o.bx ?? 540), -(o.by ?? 1180)); g.drawImage(paintCar(o.q || 0), 0, 0); g.restore(); g.fillStyle = 'rgba(10,22,34,.36)'; g.fillRect(-600, -600, W + 1200, H + 1200);
  bust(g, { x, y, s, coat: o.coat, br: Math.sin(t * 2.4) * 3, head: { lwk: 1, ...o.head } });
  if (o.cover) coverHands(g, MAR, x, y + 8 * s, s, o.cover, (hash(t * 12 + 3) - .5) * 5);
  grade(g, L); if (o.dust) dust(g, t, ...o.dust);
}
// ---------- looking at the doors from inside ----------
function doorsIn(g, e, t, k, o = {}) {
  const L = lightAt(t); g.fillStyle = '#04050a'; g.fillRect(0, 0, W, H);
  if (o.lobby) { lobbyWall(g, true); }
  else {                                            // the dead hallway: barely-there perspective and one exit sign
    const gr = g.createLinearGradient(0, 700, 0, 1600); gr.addColorStop(0, '#05060c'); gr.addColorStop(1, '#0c0e18'); g.fillStyle = gr; g.fillRect(110, 200, 860, 1500);
    for (const [a, b] of [[[110, 300], [470, 830]], [[970, 300], [610, 830]], [[110, 1640], [470, 1050]], [[970, 1640], [610, 1050]]]) stroke(g, [a, b], '#141a28', 5); g.strokeStyle = '#141a28'; g.lineWidth = 4; g.strokeRect(470, 830, 140, 220);
    for (const d of [-1, 1]) for (const p of [.25, .55, .78]) { const x = 540 + d * lerp(430, 70, p), y0 = lerp(560, 890, p), y1 = lerp(1640, 1050, p); stroke(g, [[x, y1], [x, y0], [x - d * 44 * (1 - p), y0 + 24 * (1 - p)], [x - d * 44 * (1 - p), y1 - 60 * (1 - p)]], '#10141f', 4); }
    const hid = t > 29.7 && t < 30.25; if (!hid) { g.fillStyle = '#c92b2a'; g.fillRect(492, 770, 96, 42); g.fillStyle = '#ffd9cc'; g.font = '700 32px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXIT', 540, 793); e.fillStyle = 'rgba(255,40,34,.95)'; e.fillRect(488, 766, 104, 50); g.fillStyle = 'rgba(200,30,34,.16)'; g.fill(poly([[470, 1050], [610, 1050], [800, 1640], [280, 1640]])); g.fillStyle = 'rgba(200,30,34,.1)'; g.fill(ell(540, 800, 190, 120)); }
  }
  // car light spilling out on the hall floor, then the leaves
  if (!o.lobby) { g.fillStyle = `rgba(206,236,210,${.15 * k})`; g.fill(poly([[540 - 430 * k, 1700], [540 + 430 * k, 1700], [540 + 250 * k, 1400], [540 - 250 * k, 1400]])); }
  if (o.guard) o.guard(g);
  const w = 430, off = w * k; g.save(); g.beginPath(); g.rect(110, 200, 860, 1500); g.clip(); leaf(g, 110 - off, 200, w, 1500, 1); leaf(g, 540 + off, 200, w, 1500, -1); g.restore();
  // door wall from inside: header and jambs
  const fr = (x, y, w2, h) => { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#73898a'); gr.addColorStop(1, '#4e6467'); g.fillStyle = gr; g.fillRect(x, y, w2, h); };
  fr(0, 0, W, 200); fr(0, 200, 110, 1720); fr(970, 200, 110, 1720); g.fillStyle = '#35302d'; g.fill(poly([[110, 1700], [970, 1700], [1080, H], [0, H]])); g.fillStyle = '#8c9c94'; g.fillRect(110, 1692, 860, 22); g.strokeStyle = '#17252c'; g.lineWidth = 7; g.strokeRect(110, 200, 860, 1500);
  g.fillStyle = '#120306'; g.beginPath(); g.roundRect(440, 60, 200, 100, 10); g.fill(); const fl = ledAt(t).floor.trim(); dots(null || g, e, fl, 540 - fl.length * 30, 74, 10.4, RED, '#33090c');
  if (o.back) { figureBack(g, o.back); } grade(g, L);
}
function figureBack(g, o) {                         // Marcus from behind, cropped at the bottom of frame
  const m = MAR, lw = 5; g.save(); g.translate(o.x, o.y); g.scale(o.s, o.s);
  cel(g, blob([[-80, 176, 1], [-160, 210], [-278, 256], [-326, 400], [-350, 900, 1], [350, 900, 1], [326, 400], [278, 256], [160, 210], [80, 176, 1]]), { fill: m.coat, shade: m.coatS, hi: m.coatH, line: m.coatL, lw, sx: -50, sy: -20 }); stroke(g, [[-326, 470], [0, 486], [326, 470]], m.trim, 40); stroke(g, [[0, 230], [0, 900]], m.coatS, 6);
  cel(g, blob([[-74, 80, 1], [74, 80, 1], [84, 230], [-84, 230]]), { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -18, sy: -40 }); cel(g, blob([[-116, 184, 1], [0, 236], [116, 184, 1], [104, 250], [0, 292], [-104, 250]]), { fill: m.coatH, shade: m.coat, line: m.coatL, lw });
  for (const d of [-1, 1]) cel(g, ell(d * 130, 14, 20, 36), { fill: m.skin, shade: m.skinS, line: m.line, lw }); const f = blob([[0, -196], [104, -172], [130, -70], [124, 40], [84, 128], [0, 148], [-84, 128], [-124, 40], [-130, -70], [-104, -172]]); cel(g, f, { fill: m.skin, shade: m.skinS, line: m.line, lw });
  g.save(); g.clip(f); [[74, .3], [34, .55], [-10, .8]].forEach(([y, k]) => { g.fillStyle = mix(m.skin, m.hair, k); g.fill(P(p => { p.rect(-150, -260, 300, 260 + y); p.ellipse(0, y, 118, 18, 0, 0, 7); })); }); g.restore();
  const top = []; for (let i = 0; i <= 44; i++) { const a = Math.PI + Math.PI * i / 44, b = 9 * Math.abs(Math.sin(i * .72)); top.push([Math.cos(a) * (124 + b), -96 + Math.sin(a) * (128 + b)]); } cel(g, poly([...top, [118, -58], [0, -34], [-118, -58]]), { fill: m.hair, shade: m.hairS, line: m.hairL, lw, sx: -18, sy: -16 }); g.restore();
}
// ---------- the elevator from outside ----------
let lobbyC = null;
function lobbyWall(g, bright) {                      // warm marble, painted once
  if (!lobbyC) { lobbyC = document.createElement('canvas'); lobbyC.width = W; lobbyC.height = H; const c = lobbyC.getContext('2d'), R = rnd(61);
    const gr = c.createLinearGradient(0, 0, 0, 1300); gr.addColorStop(0, '#ffe2a6'); gr.addColorStop(.5, '#f6cf94'); gr.addColorStop(1, '#d99f6a'); c.fillStyle = gr; c.fillRect(0, 0, W, 1240);
    for (let i = 0; i < 46; i++) { let x = R() * W, y = R() * 1240; const p = [[x, y]]; for (let k = 0; k < 4; k++) { x += (R() - .4) * 130; y += (R() - .5) * 120; p.push([x, y]); } stroke(c, p, R() > .5 ? 'rgba(255,248,224,.5)' : 'rgba(170,104,66,.22)', 2 + R() * 4); }
    for (const x of [0, 270, 540, 810]) { stroke(c, [[x, 0], [x, 1240]], 'rgba(130,76,50,.5)', 4); } for (const y of [300, 620, 940]) stroke(c, [[0, y], [W, y]], 'rgba(130,76,50,.5)', 4);
    const fg = c.createLinearGradient(0, 1240, 0, H); fg.addColorStop(0, '#f4d6a4'); fg.addColorStop(1, '#a56c4a'); c.fillStyle = fg; c.fillRect(0, 1240, W, H - 1240); for (let r = 0; r < 5; r++) for (let k = -6; k < 12; k++) if ((r + k) % 2 === 0) { const y0 = 1240 + 680 * Math.pow(r / 5, 1.5), y1 = 1240 + 680 * Math.pow((r + 1) / 5, 1.5), X = (k2, y) => 540 + (k2 - 3) * 150 * (1 + (y - 1240) / 420); c.fillStyle = 'rgba(122,66,46,.34)'; c.fill(poly([[X(k, y0), y0], [X(k + 1, y0), y0], [X(k + 1, y1), y1], [X(k, y1), y1]])); }
    c.fillStyle = '#8a5238'; c.fillRect(0, 1216, W, 28); c.fillStyle = 'rgba(255,250,226,.3)'; c.fill(poly([[120, 0], [420, 0], [60, 1216], [-240, 1216]])); c.fill(poly([[620, 0], [760, 0], [400, 1216], [260, 1216]])); }
  g.drawImage(lobbyC, 0, 0); if (bright) { g.fillStyle = 'rgba(255,248,220,.2)'; g.fillRect(0, 0, W, H); }
}
const OUT = { x: 75, y: 96, k: .861 };
function outside(g, e, t, o) {                      // door 0 shut..1 open; o.inside draws the car
  const lob = o.place === 'lobby', X0 = 75, X1 = 1005, Y0 = 96, Y1 = 1749;
  if (!o.noWall) { if (lob) { lobbyWall(g); g.fillStyle = '#b9824f'; g.fillRect(0, 1749, W, 171); g.fillStyle = 'rgba(255,240,196,.4)'; g.fill(poly([[0, 1800], [W, 1764], [W, 1790], [0, 1840]])); } else { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6b7280'); gr.addColorStop(1, '#3a4152'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#2c2a34'; g.fillRect(0, 1749, W, 171); g.fillStyle = 'rgba(190,225,200,.16)'; g.fill(poly([[X0 + 465 - 465 * o.door, 1749], [X0 + 465 + 465 * o.door, 1749], [540 + 540 * o.door, H], [540 - 540 * o.door, H]])); } }
  const fr = lob ? { fill: '#d9a441', shade: '#94612c', hi: '#ffe9a6', line: '#4a2618' } : { fill: '#7d8f96', shade: '#4c5a66', hi: '#b8c8cc', line: '#1a2230' };
  cel(g, P(p => { p.rect(X0 - 46, Y0 - 78, X1 - X0 + 92, Y1 - Y0 + 78); }), { ...fr, lw: 7, sx: -12, sy: -12, hx: 6, hy: 6 });
  for (const c of [g, e]) { c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip(); c.translate(OUT.x, OUT.y); c.scale(OUT.k, OUT.k); }
  if (o.door > 0) o.inside(g, e); g.restore(); e.restore();
  g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip(); const w = (X1 - X0) / 2, off = w * o.door; if (o.door < 1) { e.save(); e.beginPath(); e.rect(X0, Y0, X1 - X0, Y1 - Y0); e.clip(); e.fillStyle = '#000'; e.fillRect(X0 - off, Y0, w, Y1 - Y0); e.fillRect(540 + off, Y0, w, Y1 - Y0); e.restore(); leaf(g, X0 - off, Y0, w, Y1 - Y0, 1); leaf(g, 540 + off, Y0, w, Y1 - Y0, -1); if (lob) { g.fillStyle = 'rgba(255,190,96,.2)'; g.fillRect(X0 - off, Y0, w, Y1 - Y0); g.fillRect(540 + off, Y0, w, Y1 - Y0); } } g.restore();
  g.strokeStyle = fr.line; g.lineWidth = 7; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); g.fillStyle = lob ? '#f0d089' : '#93a3a6'; g.fillRect(X0, Y1, X1 - X0, 20); g.strokeRect(X0, Y1, X1 - X0, 20);
  g.fillStyle = '#160408'; g.beginPath(); g.roundRect(482, 26, 116, 62, 8); g.fill(); const f = ledAt(t).floor; dots(g, e, f, 540 - f.length * 19, 33, 6.6, RED, '#33090c');
}

// ---------- inserts ----------
function steelBg(g) { g.save(); g.translate(540, 960); g.scale(3, 3); g.translate(-540, -1180); g.drawImage(paintCar(0), 0, 0); g.restore(); g.fillStyle = 'rgba(12,26,34,.25)'; g.fillRect(0, 0, W, H); }
function buttonCU(g, e, t, o) {
  steelBg(g); cel(g, P(p => p.roundRect(120, -60, 840, 2040, 30)), { fill: '#a9beb4', shade: '#71877f', hi: '#e0f0e2', line: '#17252c', lw: 8, sx: -20, sy: -14 });
  const R = rnd(5); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '20,44,50'},.08)`; g.fillRect(130 + R() * 820, R() * H, 2, 60 + R() * 260); }
  const btn = (x, y, r, k, col, fn) => { cel(g, ell(x, y, r + 22, r + 22), { fill: '#5b706c', shade: '#3a4b4b', line: '#17252c', lw: 7 }); cel(g, ell(x, y + k * 10, r - k * 6, r - k * 6), { fill: col, shade: mix(col, '#3a2030', .4), hi: mix(col, '#ffffff', .6), line: '#17252c', lw: 7, sx: -14, sy: -16 }); if (k > .5 && o.kind === 'close') { e.fillStyle = 'rgba(255,220,140,.7)'; e.fill(ell(x, y, r, r)); } g.save(); g.translate(x, y + k * 10); fn(); g.restore(); };
  const num = n => () => { g.fillStyle = '#2a2430'; g.font = '700 96px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 6); };
  const arrows = dir => () => { g.fillStyle = '#2a2430'; for (const d of [-1, 1]) g.fill(poly(dir > 0 ? [[d * 62, -34], [d * 62, 34], [d * 12, 0]] : [[d * 14, -34], [d * 14, 34], [d * 64, 0]])); stroke(g, [[0, -44], [0, 44]], '#2a2430', 7); };
  const cr = '#efe8cb';
  if (o.kind === 'close') { btn(330, 420, 104, 0, cr, num('2')); btn(750, 420, 104, 0, cr, num('3')); btn(330, 760, 104, 0, cr, num('L')); btn(750, 760, 104, 0, cr, num('1')); btn(330, 1120, 118, 0, cr, arrows(-1)); btn(750, 1120, 118, o.k, o.k > .5 ? '#ffd98a' : cr, arrows(1)); const p = o.k; hand(g, MAR, lerp(1080, 905, o.near), lerp(1560, 1392, o.near) + p * 8, -2.1, 'point', 3.5); cel(g, tube([[lerp(1125, 950, o.near), lerp(1640, 1472, o.near) + p * 8, 92], [lerp(1390, 1215, o.near), 2060, 130]]), { fill: MAR.coat, shade: MAR.coatS, line: MAR.coatL, lw: 8, sx: -20, sy: -14 }); }
  else { btn(330, 380, 104, 0, cr, num('L')); btn(750, 380, 104, 0, cr, num('1')); btn(540, 940, 190, o.k, '#e2493c', () => { g.fillStyle = '#fff0d8'; g.font = '700 118px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CALL', 0, 8); });
    const n = o.near, hx = lerp(1240, 690, n), hy = lerp(1500, 1090, n); hand(g, MAR, hx, hy, -2.35, 'open', 4.2); cel(g, tube([[hx + 62, hy + 64, 112], [hx + 480, hy + 560, 160]]), { fill: MAR.coat, shade: MAR.coatS, line: MAR.coatL, lw: 8, sx: -22, sy: -14 }); }
  grade(g, lightAt(t));
}
function speakerCU(g, e, t, o = {}) {
  steelBg(g); const live = o.live, v = o.talk || 0, j = v * 3 * (Math.floor(t * 12) % 2 ? 1 : -1);
  cel(g, P(p => p.roundRect(170, 380, 740, 1000, 40)), { fill: '#c99a45', shade: '#83562a', hi: '#f8dc92', line: '#38200f', lw: 8, sx: -22, sy: -18, hx: 10, hy: 10 });
  for (const [x, y] of [[214, 424], [866, 424], [214, 1336], [866, 1336]]) { cel(g, ell(x, y, 18, 18), { fill: '#e7c678', shade: '#94662f', line: '#38200f', lw: 5, sx: -5, sy: -5 }); stroke(g, [[x - 10, y + 8], [x + 10, y - 8]], '#38200f', 5); }
  g.fillStyle = '#7d5128'; g.fill(ell(540 + j, 800, 292, 292)); g.fillStyle = '#241208'; for (let r = 0; r < 8; r++) { const n = r ? r * 6 : 1; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, x = 540 + j + Math.cos(a) * r * 37, y = 800 + Math.sin(a) * r * 37; g.fill(ell(x, y, 12.5, 12.5)); } }
  if (v > 0) { g.strokeStyle = `rgba(255,236,170,${.25 + .5 * v})`; g.lineWidth = 8; for (const k of [0, 1]) { g.beginPath(); g.arc(540, 800, 312 + 26 * k + v * 14, 0, 7); g.stroke(); } }
  g.fillStyle = '#4a2a12'; g.font = '700 74px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SERVICE DESK', 540, 1186); stroke(g, [[320, 1236], [760, 1236]], '#83562a', 5);
  grade(g, lightAt(t)); const lamp = ell(540, 1292, 25, 25); cel(g, lamp, { fill: live ? '#7dff9a' : '#24402c', shade: live ? '#2fb75c' : '#13241a', line: '#1a0f08', lw: 6, sx: -6, sy: -6 }); if (live) { e.fillStyle = 'rgba(100,255,140,.95)'; e.fill(ell(540, 1292, 34, 34)); }
}
function phoneCU(g, e, t) {
  const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#6b6458'); f.addColorStop(1, '#38322d'); g.fillStyle = f; g.fillRect(0, 0, W, H);
  for (let r = -1; r < 5; r++) for (let k = -1; k < 4; k++) if ((r + k) % 2 === 0) { g.fillStyle = 'rgba(178,166,130,.22)'; g.fillRect(k * 360 - 60, r * 420 + 90, 360, 420); } const R = rnd(8); for (let i = 0; i < 60; i++) { const x = R() * W, y = R() * H; stroke(g, [[x, y], [x + (R() - .5) * 180, y + (R() - .5) * 60]], R() > .6 ? 'rgba(240,232,200,.2)' : 'rgba(14,10,14,.36)', 2 + R() * 4); }
  const boot = (x, r) => { g.save(); g.translate(x, 210); g.rotate(r); cel(g, blob([[-120, -320, 1], [120, -320, 1], [138, -20], [150, 190], [70, 300], [-70, 300], [-150, 190], [-138, -20]]), { fill: MAR.boot, shade: MAR.bootS, hi: '#96705a', line: MAR.jeanL, lw: 8, sx: -26, sy: -26 }); for (let i = 0; i < 4; i++) stroke(g, [[-60, -170 + i * 74], [60, -140 + i * 74]], '#dcc89c', 13); cel(g, blob([[-150, 170, 1], [0, 214], [150, 170, 1], [120, 268], [0, 322], [-120, 268]]), { fill: '#2c2028', line: MAR.jeanL, lw: 6 }); g.restore(); };
  boot(250, .1); boot(800, -.12);
  const a = t - 56.75, y = a < 0 ? lerp(1240, -700, Math.min(1, -a / .35)) : 1240 - Math.abs(Math.sin(a * 9)) * 90 * Math.exp(-a * 4), r = a < 0 ? .5 + a * 5 : .5 + Math.sin(a * 16) * .12 * Math.exp(-a * 4.5);
  g.fillStyle = 'rgba(8,6,14,.45)'; if (a > -.1) { g.save(); g.translate(560, 1290); g.rotate(r); g.beginPath(); g.roundRect(-176, -330, 360, 680, 44); g.fill(); g.restore(); }
  for (const c of [g, e]) { c.save(); c.translate(540, y); c.rotate(r); } cel(g, P(p => p.roundRect(-170, -335, 340, 670, 42)), { fill: '#2a3142', shade: '#151a26', hi: '#8c9cba', line: '#0a0d16', lw: 8 }); g.fillStyle = '#d6f1ff'; const sc = P(p => p.roundRect(-148, -300, 296, 600, 18)); g.fill(sc); e.fillStyle = 'rgba(150,215,255,.5)'; e.fill(sc);
  g.save(); g.clip(sc); for (let i = 0; i < 6; i++) { const l = i % 2; g.fillStyle = l ? '#6fc3f0' : '#b6cfde'; g.beginPath(); g.roundRect(l ? -20 : -132, -276 + i * 96, 150, 66, 20); g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(poly([[-148, -40], [148, -300], [148, -200], [-148, 80]]));
  if (a >= 0) { const pts = [[60, 120], [-40, 40], [-150, 60]], q = [[60, 120], [150, 20]], q3 = [[60, 120], [90, 300]], q4 = [[60, 120], [-30, 210], [-60, 300]], q5 = [[-40, 40], [-10, -90], [-80, -200]]; for (const p of [pts, q, q3, q4, q5]) stroke(g, p, '#0d1420', 6); } g.restore(); g.restore(); e.restore(); grade(g, lightAt(t));
}
function floorPOV(g, e, t) {                        // what the guard sees: the soggy jacket, one box, nobody
  g.save(); g.translate(540, 960); g.scale(1.75, 1.75); g.translate(-545, -1368); g.drawImage(paintCar(0), 0, 0); g.fillStyle = 'rgba(255,226,160,.3)'; g.fill(poly([[90, H], [990, H], [730, 1500], [350, 1500]])); jacketHeap(g, 352, 1592, .95); box(g, 742, 1612, .98); g.restore();
}
// ---------- title ----------
function title(g, e, t) {
  master(g, e, t, { dark: .42 }); if (t < 2.0) return; const f = t - 2.0; if (!(f > .5 || [0, .1666, .3333].some(a => Math.abs(f - a) < .05))) return;
  g.fillStyle = 'rgba(6,0,8,.42)'; g.fillRect(0, 690, W, 780);
  const word = (txt, y, px = 300) => { g.font = `italic 900 ${px}px Kanit`; g.textAlign = 'center'; g.textBaseline = 'middle'; const gr = g.createLinearGradient(0, y - 130, 0, y + 130); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(.46, '#ffffff'); gr.addColorStop(.5, '#3d0610'); gr.addColorStop(.72, '#ff4a2e'); gr.addColorStop(1, '#ffd36a');
    g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#140206'; g.strokeText(txt, 540, y); g.lineWidth = 14; g.strokeStyle = '#ff3426'; g.strokeText(txt, 540, y); g.fillStyle = gr; g.fillText(txt, 540, y); e.font = g.font; e.textAlign = 'center'; e.textBaseline = 'middle'; e.lineWidth = 16; e.strokeStyle = 'rgba(255,50,30,.75)'; e.strokeText(txt, 540, y); };
  word('OVER', 850); word('LOAD', 1105);
  if (f > .8) { g.font = '400 66px "Dela Gothic One"'; g.fillStyle = '#ffd36a'; g.lineWidth = 14; g.strokeStyle = '#140206'; g.strokeText('オーバーロード', 540, 1310); g.fillText('オーバーロード', 540, 1310); }
}

// ---------- the cut ----------
function shot(g, e, t) {
  const fx = { flash: 0, invert: 0, black: 0 }, H1 = o => ({ m: MAR, ...o }), look = { open: blink(t, [6.1, 13.2, 25.3, 39.4, 54.6, 141.4]) };
  const B0 = [-112, -462, 1, .02], held = { box: B0, tA: 'relax', rA: 0 };
  const shake = jolt(t, 55.9, 30) + jolt(t, 93.2, 12) + jolt(t, 117.2, 26) + (between(t, 58.6, 65) ? (hash(t * 12) - .5) * 9 : 0) + (between(t, 94.2, 97) ? (hash(t * 12) - .5) * 12 : 0);
  const Z = (fn, z = 1.035) => zoom(g, e, z, 540, 960, fn, 0, shake * .8);
  if (t < 4.4) title(g, e, t);
  // ---- scene 1
  else if (t < 9.0) { const k = eo(seg(t, 7.3, 8.0)) * (1 - sm(seg(t, 8.4, 9.0))); master(g, e, t, { spill: .5, fig: M(breathe(tw('slump', 'press', k), t), { ...held, x: FX + 70 * k, tB: k > .5 ? 'point' : 'relax', head: { ...look, open: look.open * .75, turn: k * .8, mouth: 'flat' } }) }); }
  else if (t < 11.8) outside(g, e, t, { place: 'hall', door: 1 - sm(seg(t, 9.5, 11.2)), inside: (a, b) => master(a, b, t, { fig: M(breathe(POSE.slump, t), { ...held, head: { open: .7, mouth: 'flat', py: .3 } }) }) });
  else if (t < 16.0) { const k = sm(seg(t, 14.6, 15.4)); master(g, e, t, { moving: 1, fig: M(breathe(tw('slump', 'phone', k), t), { ...held, phone: k > .4, head: { ...look, open: look.open * .72, py: k, up: 0, turn: k * .3, mouth: 'flat' } }) }); }
  else if (t < 19.4) { const y = seg(t, 17.1, 17.6) * (1 - seg(t, 18.6, 19.0)); mcu(g, e, t, { s: 1.9, head: { under: 'rgba(150,215,255,.2)', open: y > .3 ? .05 : .7, py: 1, px: .2, mouth: y > .3 ? 'yawn' : 'flat', raise: y, rot: -.05 * y } }); }
  else if (t < 22.7) ledBig(g, e, ledAt(t), t);
  else if (t < 26.0) { const st = t > 24.6; master(g, e, t, { moving: st ? 0 : 1.2 - .7 * seg(t, 22.7, 24.6), fig: M(breathe(POSE.phone, t), { ...held, phone: true, head: { ...look, py: st ? 0 : 1, turn: st ? 0 : .3, mouth: 'flat', raise: st ? .6 : 0 } }) }); }
  else if (t < 31.0) doorsIn(g, e, t, sm(seg(t, 26.3, 28.4)), { back: { x: 300, y: 1510, s: 1.05 } });
  else if (t < 33.4) zoom(g, e, 1 + .05 * seg(t, 31, 33.4), 540, 900, () => mcu(g, e, t, { s: 2.05, head: { knit: .9, open: blink(t, [32.4]), px: t > 32.0 ? .5 : -.4, mouth: 'frown' } }));
  else if (t < 35.0) buttonCU(g, e, t, { kind: 'close', near: eo(seg(t, 33.5, 34.2)), k: t > 34.25 && t < 34.75 ? 1 : 0 });
  else if (t < 37.6) doorsIn(g, e, t, 1 - sm(seg(t, 35.2, 36.9)), { back: { x: 300, y: 1510, s: 1.05 } });
  else if (t < 41.6) master(g, e, t, { fig: M(breathe(POSE.phone, t), { ...held, phone: true, head: { ...look, open: look.open * .75, py: 1, turn: .3, mouth: 'flat' } }) });
  else if (t < 44.4) { zoom(g, e, 1.02, 540, 960, () => { ceilingCU(g, e, { tube: lightAt(t).tube, jit: between(t, 41.8, 43) ? (hash(t * 12) - .5) * 8 : 0, shadow: null }); const a = seg(t, 43.0, 44.5); if (a > 0) { g.save(); g.translate(470 + Math.sin(a * 9) * 40, lerp(1160, 1960, a)); g.rotate(a * 7); g.fillStyle = '#fffdf0'; g.strokeStyle = '#38424a'; g.lineWidth = 4; const q = poly([[-20, -14], [6, -22], [24, -4], [10, 18], [-16, 14]]); g.fill(q); g.stroke(q); g.restore(); } }); }
  else if (t < 47.6) { const wipe = between(t, 46.3, 47.0), land = t >= 45.2 && t < 46.7, a = seg(t, 44.4, 45.2); mcu(g, e, t, { s: 2.35, y: 900, head: { flake: land, open: between(t, 45.2, 45.45) || wipe ? 0 : t < 45.2 ? .7 : 1.1, py: land ? .8 : t > 47.0 ? -.9 : 1, iris: land ? .9 : 1, knit: land || wipe ? .8 : 0, mouth: land ? 'frown' : 'flat', up: t > 47.1 ? .45 : 0 } });
    if (a > 0 && a < 1) { g.save(); g.translate(540 + Math.sin(a * 9) * 30, lerp(-30, 860, a)); g.rotate(a * 6); g.fillStyle = '#fffdf0'; g.strokeStyle = MAR.line; g.lineWidth = 6; const q = poly([[-28, -18], [6, -30], [30, -6], [16, 20], [-18, 18]]); g.fill(q); g.stroke(q); g.restore(); }
    if (wipe) { const k = seg(t, 46.3, 47.0); hand(g, MAR, 650 - k * 90, 1010, -1.95, 'relax', 3.1); cel(g, tube([[1010, 1990, 130], [820, 1500, 106], [674 - k * 90, 1078, 80]]), { fill: MAR.coat, shade: MAR.coatS, hi: MAR.coatH, line: MAR.coatL, lw: 9, sx: -26, sy: -16 }); } }
  else if (t < 49.6) zoom(g, e, 1.7, 540, 640, () => master(g, e, t));
  else if (t < 54.0) { const tn = t < 51.8 ? 0 : t < 52.7 ? -.95 : t < 53.5 ? .95 : 0; mcu(g, e, t, { s: 2.0, head: { up: t < 51.4 ? .25 : 0, py: t < 51.4 ? -.7 : 0, turn: tn, px: tn, open: blink(t, [51.7, 52.6]), talk: flaps(t, ['m1']), mouth: 'flat', knit: .5, raise: t < 51.2 ? .4 : 0 } }); }
  else if (t < 56.4) { const k = seg(t, 55.9, 56.15), P0 = lerpPose(breathe(POSE.stand, t), POSE.brace, eo(k)); Z(() => { master(g, e, t, { fig: M(P0, { ...held, box: k > .3 ? [-70, -430, 1, -.1] : B0, head: { ...look, py: t < 55.2 ? 0 : t < 55.9 ? -.9 : .6, open: t < 55.2 ? 1 : 1.35, iris: t < 55.2 ? 1 : .75, mouth: k > 0 ? 'gasp' : 'flat', worry: k } }) }); if (t > 55.95) { g.save(); g.translate(690, lerp(1240, 1660, seg(t, 55.95, 56.35))); g.rotate(t * 9); cel(g, P(p => p.roundRect(-24, -44, 48, 88, 8)), { fill: '#1d2432', hi: '#6a7894', line: '#0a0d16', lw: 4 }); g.restore(); } }); }
  else if (t < 58.6) phoneCU(g, e, t);
  else if (t < 65.7) { const q = sm(seg(t, 61.6, 65.6)); Z(() => master(g, e, t, { q, fig: M(trembling(breathe(POSE.brace, t), t, 5), { ...held, box: [-70, -430, 1, -.06], head: { px: Math.sin(t * 2.1) * .9, turn: Math.sin(t * 2.1) * .5, py: t > 65 ? -.9 : 0, open: 1.25, iris: .85, worry: 1, mouth: 'gasp' } }) }), 1.035 + .08 * q); }
  // ---- scene 2
  else if (t < 67.0) ledBig(g, e, { ...ledAt(t), lampK: Math.max(.35, lightAt(t).red) }, t);
  else if (t < 69.0) zoom(g, e, 1 + .06 * seg(t, 67, 69), 540, 860, () => mcu(g, e, t, { q: 1, s: 2.1, jit: 7, head: { open: 1.35, iris: .75, px: t < 68 ? -.6 : .7, py: -.4, worry: 1, sweat: 1 + t - 67, mouth: 'gasp' } }));
  else if (t < 70.6) { const k = eo(seg(t, 69.3, 69.65)); buttonCU(g, e, t, { kind: 'call', near: k, k: t > 69.6 && t < 70.2 ? 1 : 0 }); }
  else if (t < 73.0) speakerCU(g, e, t, { live: true, talk: flaps(t, ['d1']) });
  else if (t < 75.8) mcu(g, e, t, { q: 1, s: 2.0, x: 520, jit: 5, head: { turn: .55, px: .5, open: 1.25, iris: .85, worry: .8, knit: .3, sweat: t - 72, talk: flaps(t, ['m2']), mouth: 'gasp' } });
  else if (t < 81.6) { const k = sm(seg(t, 76, 81.4)); zoom(g, e, 1.03 + .3 * k, 540, 960 + 30 * k, () => master(g, e, t, { q: 1, fig: M(trembling(breathe(POSE.call, t, 7), t, 4), { x: FX - 24, ...held, tB: 'open', head: { turn: .7, px: t > 78.4 && t < 80 ? -.9 : .6, open: 1.2, worry: 1, sweat: .5, mouth: t > 79.6 ? 'gasp' : 'grit' } }) })); }
  else if (t < 83.7) mcu(g, e, t, { q: 1, s: 2.3, y: 860, jit: 8, head: { open: 1.4, iris: .75, worry: 1, sweat: t - 81, tear: .12, talk: flaps(t, ['m3']) ? Math.max(.6, flaps(t, ['m3'])) : 0, mouth: 'gasp' } });
  else if (t < 86.4) speakerCU(g, e, t, { live: true });
  else if (t < 91.0) {                               // box down, jacket off, jacket into the corner
    const drop = seg(t, 86.8, 87.1), off = t > 88.7, thr = seg(t, 89.4, 89.7), fly = seg(t, 89.6, 90.0), P0 = t < 87.4 ? tw('brace', 'strip', seg(t, 86.6, 87.2)) : t < 88.7 ? trembling(tw('strip', 'freeze', .5 + .5 * Math.sin(t * 11)), t, 16) : t < 89.4 ? tw('strip', 'freeze', .3) : tw('freeze', 'throw', eo(thr));
    Z(() => master(g, e, t, { q: 1, boxF: drop >= 1, heap: fly >= 1, fig: g2 => { if (drop < 1) M(P0, { coat: true, box: [lerp(-70, 220, drop), lerp(-430, -50, drop * drop), 1, drop * .4], head: { py: 1, open: 1, worry: 1, mouth: 'grit' } })(g2); else M(P0, { coat: !off, head: { py: .6, turn: t > 89.4 ? -.8 : 0, open: 1, worry: .8, knit: .5, sweat: .4, mouth: 'grit' } })(g2);
      if (off && fly < 1) jacketHeap(g2, lerp(FX + 40, 352, fly), lerp(1190, 1592, fly * fly) - Math.sin(fly * 3.14) * 140, .8); } })); }
  else if (t < 94.2) ledBig(g, e, { ...ledAt(t), lampK: Math.max(.25, lightAt(t).red) }, t);
  else if (t < 97.2) { const q = .85 + .15 * Math.sin(t * 5); Z(() => master(g, e, t, { q, boxF: true, heap: true, fig: M(trembling(breathe(POSE.brace, t), t, 7), { coat: false, tA: 'open', tB: 'open', head: { py: -.6, open: 1.35, iris: .75, worry: 1, sweat: .7, mouth: 'gasp' } }) }), 1.05); }
  else if (t < 99.0) speakerCU(g, e, t, { live: true, talk: flaps(t, ['d3a']) });
  else if (t < 104.0) zoom(g, e, 1 + .1 * sm(seg(t, 99, 104)), 540, 860, () => mcu(g, e, t, { q: 1, coat: false, s: 2.05, head: { open: 1.3, iris: .8, px: t < 101 ? .5 : 0, py: t > 103 ? -.9 : 0, up: .3 * sm(seg(t, 102.8, 103.6)), worry: 1, sweat: t - 98, mouth: t > 100.4 ? 'flat' : 'gasp' } }));
  else if (t < 108.0) zoom(g, e, 1 + .06 * seg(t, 104, 108), 540, 800, () => mcu(g, e, t, { q: 1, coat: false, s: 3.3, y: 1030, jit: 4, head: { open: 1.45, iris: .62, py: -1.05, up: .55, worry: 1, tear: .1, sweat: 1.2, mouth: 'gasp' } }));
  else if (t < 113.6) zoom(g, e, 1 + .05 * seg(t, 108, 113.6), 540, 960 - 40 * seg(t, 108, 113.6), () => { ceilingCU(g, e, { tube: .1, shadow: seg(t, 108.6, 112.6), jit: between(t, 108.4, 112.4) ? (hash(t * 12) - .5) * 7 : 0 }); grade(g, lightAt(t)); dust(g, t, 109.4, 114, 170, { x: 540, w: 640, y: 1130, h: 900, r: 11, life: 2 }); });
  else if (t < 116.0) Z(() => master(g, e, t, { q: 1, boxF: true, heap: true, fig: M(trembling(POSE.freeze, t, 3), { coat: false, head: { up: .8, py: -1, open: 1.3, iris: .75, worry: 1, mouth: 'flat' } }), after: g2 => dust(g2, t, 110, 117, 420, { w: 420, y: 330, h: 1500, r: 6 }) }));
  else if (t < 119.0) { const k = t >= 117.2 ? 1 + jolt(t, 117.2, .16, 30, 8) : 0; zoom(g, e, 1.06 + (k ? .05 : 0), 540, 945, () => { ceilingCU(g, e, { tube: .1, dent: k }); grade(g, lightAt(t)); dust(g, t, 115, 117.2, 60, { w: 640, y: 1130, h: 900, r: 11, life: 2 }); if (k) dust(g, t, 117.2, 117.7, 220, { w: 760, y: 700, h: 1400, r: 16, life: 1.5 }); }, 0, shake); if (t >= 117.2 && t < 117.28) fx.invert = 1; else if (t < 117.4 && t >= 117.28) fx.flash = .45; }
  else if (t < 122.6) mcu(g, e, t, { q: 1, coat: false, s: 2.15, y: 830, jit: 9, cover: eo(seg(t, 119.0, 119.4)), dust: [116, 122, 90, { w: 900, y: -20, h: 1900, r: 9 }], head: { open: t > 121.4 && t < 121.6 ? 0 : 1.35, iris: .7, py: -.8, worry: 1, tear: sm(seg(t, 119.8, 122.2)), mouth: 'flat' } });
  else if (t < 125.6) mcu(g, e, t, { q: 1, coat: false, s: 2.6, y: 900, jit: 6, dust: [119, 126, 70, { w: 900, y: -20, h: 1900, r: 9 }], cover: 1 - .62 * sm(seg(t, 122.6, 123.0)), head: { open: 1.3, iris: .7, py: -1, up: .2, worry: 1, tear: 1, talk: flaps(t, ['m4']) * .5, mouth: 'gasp' } });
  else if (t < 127.6) speakerCU(g, e, t, { live: t < 126.9 && !between(t, 126.3, 126.5), talk: t < 126.8 ? hash(t * 12) : 0 });
  else if (t < 131.0) zoom(g, e, 1.06, 540, 930, () => { ceilingCU(g, e, { tube: .1, dent: 1, shadow: 1 - seg(t, 127.8, 130.6), jit: t < 130.6 ? (hash(t * 12) - .5) * 5 : 0 }); grade(g, lightAt(t)); dust(g, t, 127, 130.4, 80, { w: 700, y: 1130, h: 900, r: 10, life: 2 }); });
  else if (t < 135.4) { ledBig(g, e, { ...ledAt(t), lampK: t < 135 ? Math.max(.25, lightAt(t).red) : 0 }, t); }
  else if (t < 147.0) { const k = sm(seg(t, 137.0, 138.3)), up = sm(seg(t, 145.0, 146.4)), P0 = up > 0 ? tw('sit', 'stand', up) : tw('freeze', 'sit', k), pant = 9 * k * (1 - .5 * seg(t, 139, 145)); const cam = 1 + .0 * k;
    zoom(g, e, cam, 540, 960, () => master(g, e, t, { q: 1 - sm(seg(t, 136.2, 138.5)), dent: 1, boxF: true, heap: true, moving: t > 138.6 && t < 146.6 ? 1.4 : 0, fig: M(breathe({ ...P0 }, t * 2.6, pant), { coat: false, y: FY - 34 * k * (1 - up), tA: 'open', tB: 'open', head: { up: k > .8 && t < 141 ? .7 : 0, py: t > 142 ? -.8 : 0, open: t < 136.4 ? 1.3 : t < 141 && k > .8 ? .05 : look.open, worry: .7, mouth: t < 142 && k > .3 ? 'gasp' : 'flat' } }) })); }
  // ---- scene 3
  else if (t < 150.6) { const d = sm(seg(t, 147.3, 148.8)), r = seg(t, 149.0, 150.2), fall = seg(t, 150.1, 150.5), inn = r <= 0;
    outside(g, e, t, { place: 'lobby', door: d, inside: (a, b) => master(a, b, t, { dent: 1, boxF: true, heap: true, spill: d, fig: inn ? M(breathe(POSE.stand, t * 2, 5), { coat: false, head: { open: 1.2, worry: .9, mouth: 'gasp' } }) : null }) });
    if (!inn) { const st = Math.floor((t - 149) * 5) % 2 ? 'run' : 'run2', P0 = fall > 0 ? lerpPose(POSE[st], POSE.kneel, fall) : POSE[st], s = lerp(.88, 1.42, r); figure(g, P0, { x: lerp(75 + FX * .861, 560, r), y: lerp(1521, 1860, r), s, coat: false, tA: 'open', tB: 'open', head: { open: 1.2, worry: 1, mouth: 'gasp' } }); } }
  else if (t < 153.7) lobbyTwo(g, e, t, { pose: breathe(POSE.kneel, t * 3, 8), mh: { open: 1, worry: 1, turn: .5, mouth: 'gasp' }, gp: tw('guard', 'reach', seg(t, 150.7, 151.3)), gh: { turn: -.6, py: .7, raise: 1, worry: .5, open: 1.2, talk: flaps(t, ['g1']), mouth: 'flat' } });
  else if (t < 158.0) { lobbyWall(g); const la = t > 157.3; bust(g, { x: 540 + (hash(t * 12) - .5) * 6, y: 860, s: 2.0, coat: false, br: Math.sin(t * 9) * 6, head: { turn: t < 155.6 ? .4 : -.4, open: la ? .05 : 1.15, happy: la, worry: 1, tear: .9, sweat: t - 153, talk: flaps(t, ['m5a', 'm5b']), mouth: la ? 'laugh' : 'smile' } }); }
  else if (t < 161.7) { const k = sm(seg(t, 158.4, 159.8)); lobbyTwo(g, e, t, { pose: breathe(tw('kneel', 'stand', k), t * 2, 5), mh: { open: blink(t, [160.6]), worry: .8, turn: .4, mouth: 'flat' }, gp: t < 159.8 ? tw('guard', 'reach', 1) : tw('reach', 'guard', seg(t, 159.9, 160.6)), gh: { turn: t > 160.7 ? 0 : -.6, px: t > 160.7 ? -.6 : 0, knit: 1, mouth: 'frown', open: blink(t, [159.3]) }, help: k < 1 }); }
  else if (t < 164.2) { const k = sm(seg(t, 161.7, 163.6)); doorsIn(g, e, t, 1, { lobby: true, guard: g2 => figure(g2, breathe(Math.floor(t * 3.4) % 2 && k < 1 ? { ...POSE.guard, fA: [-68, -26], kA: [-54, -226] } : k < 1 ? { ...POSE.guard, fB: [76, -28], kB: [58, -228] } : POSE.guard, t), { kind: 'guard', m: GRD, x: lerp(640, 550, k), y: lerp(1400, 1700, k), s: lerp(.72, 1.42, k), head: { knit: .9, py: .5, px: k > .9 ? Math.sin(t * 5) * .8 : 0, mouth: 'flat' } }) }); }
  else if (t < 166.4) floorPOV(g, e, t);
  else if (t < 170.0) { const up = sm(seg(t, 166.8, 167.5)), c = Math.round(seg(t, 168.0, 169.3) * 6) / 6, m = mixM(GRD, PALE, c); lobbyWall(g); g.fillStyle = `rgba(20,24,60,${.62 * c})`; g.fillRect(0, 0, W, H); zoom(g, e, 1 + .12 * sm(seg(t, 167.6, 170)), 540, 860, () => bust(g, { kind: 'guard', m, x: 540, y: 900, s: 2.0, head: { up: .75 * up, py: -1 * up, open: c > .4 ? 1.4 : t < 167.9 ? .55 : 1, iris: c > .4 ? .7 : 1, knit: c > .3 ? 0 : 1, worry: c, raise: c, mouth: c > .5 ? 'gasp' : 'flat' } })); }
  // ---- scene 4: dead still
  else if (t < 181.4) { const drop = Math.round(sm(seg(t, 173.4, 175.6)) * 12) / 12, ey = seg(t, 176.2, 176.5) * (between(t, 178.2, 178.3) ? 1 : 1); outside(g, e, t, { place: 'lobby', door: 1 - sm(seg(t, 179.0, 181.3)), inside: (a, b) => master(a, b, t, { dent: 1, drop, eyes: ey, boxF: true, heap: true, spill: 1 }) }); }
  else { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (t < 182.2) { const k = 1 - seg(t, 181.4, 182.2), y = 96 + (YT + .53 * 680 + 56) * .861; for (const d of [-1, 1]) { g.fillStyle = `rgba(190,215,255,${.5 * k})`; g.fill(ell(540 + d * 40, y, 20, 8)); } } }
  return fx;
}
function lobbyTwo(g, e, t, o) {
  lobbyWall(g); for (const c of [g, e]) { c.save(); c.translate(540, 0); c.scale(.6, .6); c.translate(-540, 190); }
  outside(g, e, t, { place: 'lobby', noWall: true, door: 1, inside: (a, b) => master(a, b, t, { dent: 1, boxF: true, heap: true, spill: 1 }) }); g.restore(); e.restore();
  figure(g, o.gp, { kind: 'guard', m: GRD, x: 790, y: 1560, s: 1.16, tA: 'open', head: o.gh }); figure(g, o.pose, { x: 390, y: 1650, s: 1.12, coat: false, tA: 'open', tB: 'open', head: o.mh });
}

// ---------- subtitles ----------
function subtitles(g, t) {
  let cur = null; for (const v of VO) if (t >= v.t && t < v.t + Math.max(v.d + .6, 1.6)) cur = v; if (!cur) return;
  g.font = '600 60px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = ['']; for (const w of cur.text.split(' ')) { const i = lines.length - 1, n = lines[i] ? lines[i] + ' ' + w : w; if (g.measureText(n).width > 880 && lines[i]) lines.push(w); else lines[i] = n; }
  const col = { DI: '#ffc98a', MA: '#fff0a0', GU: '#bfe2ff' }[cur.who], y0 = 1770 - (lines.length - 1) * 70;
  g.fillStyle = 'rgba(14,8,16,.66)'; lines.forEach((ln, i) => { const w = g.measureText(ln).width + 44; g.beginPath(); g.roundRect(540 - w / 2, y0 + i * 70 - 36, w, 70, 10); g.fill(); });
  g.lineJoin = 'round'; lines.forEach((ln, i) => { g.lineWidth = 11; g.strokeStyle = '#12060c'; g.strokeText(ln, 540, y0 + i * 70); g.fillStyle = col; g.fillText(ln, 540, y0 + i * 70); });
  if (cur.who === 'DI') { g.font = '700 32px "Barlow SC"'; const tag = '● DISPATCH', w = g.measureText(tag).width + 34; g.fillStyle = 'rgba(20,8,8,.88)'; g.fillRect(540 - w / 2, y0 - 86, w, 42); g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(540 - w / 2, y0 - 86, w, 42); g.fillStyle = col; g.fillText(tag, 540, y0 - 64); }
}
