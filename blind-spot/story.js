// BLIND SPOT: timeline and shots. render order inside a shot = back to front; `e` is the backlight (emissive) layer.
'use strict';
const DUR = 196;
const N = MODEL.night, L = MODEL.lit;

// ---------- lines (id, start, duration, who, subtitle) ----------
const VO = [
  ['v1', 8.0, 5.172, 'IC', 'Peripheral test, Elena. Eyes locked straight ahead on the orange dot.'],
  ['v2', 13.7, 3.581, 'IC', 'Every time you see a flash of light at the edges, click.'],
  ['v3', 34.6, 2.966, 'IC', 'Good. You’re doing great. Keep your chin down.'],
  ['v4', 38.2, 1.668, 'IC', 'Don’t look up or down.'],
  ['v5', 51.8, 3.073, 'IC', 'Center, Elena. Let me know when you see something.'],
  ['v6', 81.4, 2.482, 'IC', 'There wasn’t a light up there, Elena.'],
  ['v7', 87.6, 1.602, 'IC', 'Tell me. What did you see?'],
  ['v8', 108.8, 4.92, 'IC', 'Elena. If you stop responding, we have to repeat the test.'],
  ['v9', 139.2, 4.228, 'DR', 'All done. Sorry about the glare—that machine gets people jittery.'],
  ['e1', 145.0, 2.784, 'EL', 'God, I... I thought something was in here with me.'],
  ['v10', 148.4, 6.432, 'DR', 'Perfectly normal. You’d be surprised how badly the brain fills in dark spaces when you’re tired.'],
  ['v11', 156.0, 4.578, 'DR', 'No blind spots. You’re completely clear. Watch your step going out.'],
  ['v12', 182.4, 3.03, 'DR', 'She stopped clicking. She knows you’re there.'],
  ['v13', 187.3, 4.662, 'DR', 'Go ahead and follow her home. I’ll book her a six-month checkup.'],
].map(([id, t, d, who, text]) => ({ id, t, d, who, text }));
const BLIPS = [[23.0, 540, 367], [25.6, 540, 1233], [29.2, 966, 850], [31.2, 114, 850], [61.6, 540, 1233]];
const CLICKS = [23.65, 26.25, 29.8, 31.75, 62.2, 77.6];
const EV = [
  { t: 0.15, type: 'power' }, { t: 2.0, type: 'click' }, { t: 2.05, type: 'title' },
  ...BLIPS.map(b => ({ t: b[0], type: 'blip' })), ...CLICKS.map(t => ({ t, type: 'click' })),
  { t: 33.4, type: 'tape' }, { t: 42.0, type: 'slide' }, { t: 43.8, type: 'knuckle' }, { t: 44.5, type: 'knuckle' }, { t: 48.0, type: 'sting', g: .5 }, { t: 56.0, type: 'drip' },
  { t: 63.6, type: 'arms' }, { t: 72.4, type: 'creak' }, { t: 80.4, type: 'intercom' }, { t: 84.6, type: 'breathstop' },
  { t: 90.6, type: 'rise' }, { t: 96.5, type: 'sting', g: 1 }, { t: 100.7, type: 'whimper' }, { t: 103.4, type: 'creak' }, { t: 108.2, type: 'intercom' },
  { t: 115.0, type: 'descend' }, { t: 117.4, type: 'knuckle' }, { t: 118.6, type: 'knuckle' }, { t: 121.6, type: 'drip' }, { t: 122.8, type: 'drip' }, { t: 128.2, type: 'snap' },
  { t: 128.45, type: 'lights' }, { t: 129.5, type: 'gasp' }, { t: 129.7, type: 'cloth' }, { t: 135.9, type: 'door' }, { t: 137.0, type: 'printer' }, { t: 138.7, type: 'tear' },
  { t: 143.7, type: 'laugh' }, { t: 155.0, type: 'paper' }, { t: 160.9, type: 'door' }, ...[161.1, 161.55, 162.0, 162.45, 162.9, 163.3].map(t => ({ t, type: 'step' })), { t: 164.2, type: 'latch' },
  { t: 168.0, type: 'switch' }, { t: 169.2, type: 'paper' }, { t: 172.2, type: 'reveal' }, { t: 175.6, type: 'sting', g: .7 }, { t: 180.8, type: 'paper' }, { t: 186.0, type: 'exhale' },
  { t: 191.9, type: 'handle' }, { t: 192.6, type: 'cut' }, { t: 194.0, type: 'click', g: 1.6 },
];

EV.push(...VO.map(v => ({ t: v.t, type: 'vo', id: v.id, d: v.d, who: v.who })));

// ---------- small drivers ----------
const lineAt = (t, ids) => VO.find(v => ids.includes(v.id) && t >= v.t && t < v.t + v.d);
const flaps = (t, id) => { const v = VO.find(x => x.id === id); if (t < v.t || t > v.t + v.d - .1) return 0; const k = Math.floor(t * 8); return [0, .55, 1, .35, .8, .2][Math.floor(hash(k) * 6)]; };
const blink = (t, times) => times.some(b => t >= b && t < b + .14) ? 0 : 1;
const pressAt = t => CLICKS.some(c => t >= c - .04 && t < c + .2) ? 1 : 0;
function zoom(g, e, z, cx, cy, fn) { for (const c of [g, e]) { c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-cx, -cy); } fn(); g.restore(); e.restore(); }
function block(e, path) { e.fillStyle = '#000'; e.fill(path); }     // cels stop the backlight bleeding through them

// ---------- the master: the locked tall frame ----------
function master(g, e, t, o = {}) {
  const lit = !!o.lit, m = lit ? L : N, t2 = on(t, 12), t3 = on(t, 8);
  g.drawImage(paintRoom(lit), 0, 0);
  if (lit) ceilingLamps(g, e);
  else { const fl = hash(on(t, 8) * 3.1) > .93 ? .1 : 0; if (fl) { g.fillStyle = `rgba(160,150,255,${fl})`; g.fillRect(0, 0, W, 380); } }
  if (o.gap > 0) {                                                  // the slid tile
    const w = 40 + 100 * o.gap; const q = poly([[540 - w, 150], [540 + w, 150], [540 + w * .86, 232], [540 - w * .86, 232]]); g.fillStyle = '#000004'; g.fill(q); g.strokeStyle = '#4a3f96'; g.lineWidth = 5; g.stroke(q);
    knuckles(g, 540, 232, o.knuck || 0, .8);
  }
  if (o.empty !== 'all') underTable(g, m, { shake: o.shake, t });
  tableTop(g, !lit);
  if (o.chair > 0) { paleHand(g, 230, 1590, o.chair, -1); paleHand(g, 850, 1590, o.chair, 1); }
  if (!o.gone) {
    const br = Math.sin(t2 * 1.7) * (o.noBreath ? 0 : 3), hx = 540 + (o.hx || 0), hy = 872 + (o.hy || 0) - br * .5;
    elenaTorso(g, m, { breath: br, neckTop: o.pulled ? Math.min(1010, hy + 130) : 1010 });
    block(e, P(p => p.rect(300, 1140, 480, 240)));
    const h = { m, x: hx, y: hy, s: 1, dot: !lit, sway: Math.sin(t3 * 1.4) * 2, ...o.head };
    if (!o.pulled) { elenaHead(g, h); chinRest(g, m); } else { chinRest(g, m); elenaHead(g, h); }
    block(e, ell(hx, hy, 190, 240));
    const trem = o.trem ? (hash(t2 * 31) - .5) * o.trem : 0;
    clickerHand(g, { m, x: 250, y: 1270, s: .95, noArm: true, press: pressAt(t), pale: o.pale || 0, jit: trem });
    restHand(g, { m, x: 800, y: 1352, s: 1 });
  }
  bowl(g, e, { lit, glow: o.glow ?? 1 });
  for (const [bt, x, y] of BLIPS) if (t >= bt && t < bt + .6) flash(g, e, x, y, t - bt);
  if (!o.lit && t >= 63.6 && t < 121) { const k = eo(seg(t, 63.6, 71.0)) * (1 - sm(seg(t, 115.0, 117.0))); if (k > 0) { hangArm(g, 418, k, t, -1, 1); hangArm(g, 662, k * .96, t, 1, 3); } }
  if (!o.lit && t >= 90.6 && t < 121) underFace(g, eo(seg(t, 90.6, 96.0)), t, { s: .82, y: 1290, open: .25 + .75 * sm(seg(t, 95.6, 96.3)) });
}

// ---------- close-ups of her face ----------
function ecu(g, e, t, o = {}) {
  const s = o.s ?? 3, bg = g.createRadialGradient(540, 900, 100, 540, 900, 1200); bg.addColorStop(0, '#2a2260'); bg.addColorStop(1, '#030108'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const t3 = on(t, 8);
  elenaHead(g, { m: N, x: 540 + (o.dx || 0), y: 900 - 14 * s + (o.dy || 0), s, lwk: .55, dot: true, sway: Math.sin(t3) * 1.5, ...o.head });
  block(e, ell(540, 880, 170 * s, 220 * s));
}

// ---------- inserts ----------
function povBowl(g, e, t) {
  const gr = g.createRadialGradient(540, 860, 20, 540, 860, 1050); gr.addColorStop(0, '#d9e0ff'); gr.addColorStop(.3, '#9aa3da'); gr.addColorStop(.62, '#4a4a92'); gr.addColorStop(1, '#0b0724');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(40,36,100,.45)'; g.lineWidth = 3; for (const r of [130, 250, 370, 490]) { g.beginPath(); g.arc(540, 860, r, 0, 7); g.stroke(); }
  for (let a = 0; a < 8; a++) stroke(g, [[540 + Math.cos(a * Math.PI / 4) * 90, 860 + Math.sin(a * Math.PI / 4) * 90], [540 + Math.cos(a * Math.PI / 4) * 520, 860 + Math.sin(a * Math.PI / 4) * 520]], 'rgba(40,36,100,.3)', 3);
  const p = 1 + .08 * Math.sin(on(t, 8) * 4);
  for (const c of [g, e]) { c.fillStyle = '#ff8a1e'; c.beginPath(); c.arc(540, 860, 25 * p, 0, 7); c.fill(); }
  g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(532, 852, 8, 0, 7); g.fill();
  for (const [bt, x, y] of BLIPS) if (t >= bt && t < bt + .6) flash(g, e, x, y, t - bt);
}
function ceilingCU(g, e, t) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#171040'); gr.addColorStop(.6, '#2a2266'); gr.addColorStop(1, '#0a0620'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const R = rnd(31);
  for (let r = -1; r < 6; r++) for (let c = -1; c < 4; c++) { const x = c * 390 - 40 + (r % 2) * 0, y = r * 390 + 10; const q = P(p => p.rect(x, y, 384, 384)); g.fillStyle = `rgba(90,80,190,${.05 + R() * .08})`; g.fill(q); g.strokeStyle = '#5c51ae'; g.lineWidth = 7; g.stroke(q); }
  g.fillStyle = 'rgba(170,160,250,.18)'; for (let i = 0; i < 2200; i++) g.fillRect(R() * W, R() * H, 4, 4);
  const k = sm(seg(t, 42.0, 43.2)), tx = 350 + 190 * k;                        // the tile over the gap slides aside
  g.fillStyle = '#000003'; g.fillRect(350, 790, 384, 384);
  const tile = P(p => p.rect(tx, 796, 380, 372)); g.fillStyle = '#2b2264'; g.fill(tile); g.strokeStyle = '#6a5ec4'; g.lineWidth = 9; g.stroke(tile);
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(tx - 16, 800, 16, 366);
  if (k > .5) knuckles(g, 445, 1172, seg(t, 43.6, 45.8), 1.6);
  g.fillStyle = 'rgba(2,0,10,.5)'; g.fill(P(p => { p.rect(0, 0, W, H); p.moveTo(1100, 940); p.ellipse(500, 940, 600, 800, 0, 0, 7, true); }), 'evenodd');
}
function thumbCU(g, e, t, o = {}) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#120c34'); gr.addColorStop(1, '#2b2262'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.filter = 'blur(34px)'; g.globalAlpha = .55; g.fillStyle = '#aab6f0'; g.beginPath(); g.arc(760, 300, 260, 0, 7); g.arc(760, 300, 180, 0, 7, true); g.fill('evenodd'); g.fillStyle = '#b8456e'; g.beginPath(); g.ellipse(120, 1750, 420, 260, .5, 0, 7); g.fill(); g.restore();
  const t2 = on(t, 12), jit = (hash(t2 * 17) - .5) * (o.trem ?? 10);
  const press = pressAt(t);
  clickerHand(g, { m: N, x: 620, y: 760, s: 3.6, lwk: .45, press, pale: o.pale || 0, jit });
}

// ---------- the vertical close: both at once ----------
function squeeze(g, e, t) {
  const bg = g.createRadialGradient(540, 960, 80, 540, 960, 1000); bg.addColorStop(0, '#241c56'); bg.addColorStop(1, '#010006'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const k = sm(seg(t, 124.4, 127.6)), t3 = on(t, 8);
  cel(g, blob([[470, 1180, 1], [610, 1180, 1], [640, 1400], [900, 1500], [1100, 1640], [1100, 1960, 1], [-20, 1960, 1], [-20, 1640], [180, 1500], [440, 1400]]), { fill: N.top, shade: N.topS, line: N.topL, lw: 5, sx: -50, sy: -20 });
  const j = (hash(on(t, 12) * 9) - .5) * 4;
  elenaHead(g, { m: N, x: 540 + j, y: 940, s: 1.75, lwk: .7, dot: true, knit: 1, lift: 8, open: 1.25, iris: .7, mouth: 'tremble', mopen: j, tear: .9, noBack: false });
  block(e, ell(540, 940, 300, 390));
  hangHead(g, e, 1, t, { y: lerp(230, 395, k) });
  underFace(g, 1, t, { y: lerp(1630, 1455, k), s: 1.25 });
}

// ---------- Dr. Vance shots ----------
function doorway(g, e, x, y, w, h, open = 1) {
  cel(g, P(p => p.rect(x - 22, y - 22, w + 44, h + 22)), { fill: '#8aa4a8', line: '#3f5a62', lw: 5 });
  const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#fffdf0'); gr.addColorStop(1, '#ffe7b8'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  e.fillStyle = `rgba(255,240,200,${.55 * open})`; e.fillRect(x, y, w, h);
  if (open < 1) { const q = P(p => p.rect(x, y, w * (1 - open), h)); cel(g, q, { fill: '#9a7b62', shade: '#73584a', line: '#3c2a26', lw: 5, sx: -20, sy: 0 }); block(e, q); }
}
function vanceShot(g, e, t, o = {}) {
  const lit = o.lit !== false, t3 = on(t, 8);
  g.drawImage(paintRoom(lit), 0, 0);
  if (lit) { ceilingLamps(g, e); doorway(g, e, 700, 520, 300, 940, o.door ?? 1); }
  else bowl(g, e, { glow: 1.1 });
  const bob = Math.sin(t3 * 2) * 3;
  const x = o.x ?? 470, y = (o.y ?? 790) + bob, s = o.s ?? 1.1;
  vance(g, e, { lit, x, y, s, smile: o.smile ?? 0, open: o.open ?? blink(t3, [141.3, 151.6, 158.9]), talk: o.talk || 0, cold: o.cold, glare: o.glare || 0, tiltUp: o.tilt || 0, px: o.px, py: o.py });
  block(e, ell(x, y, 160 * s, 220 * s)); block(e, P(p => p.rect(x - 340 * s, y + 250 * s, 680 * s, 700 * s)));
}
function strip(g, x, y, w, h, t) {       // the printed paper strip
  g.save(); g.translate(x, y);
  const q = poly([[-w / 2, 0], [w / 2, 0], [w / 2, h], [w * .25, h - 14], [0, h + 6], [-w * .25, h - 12], [-w / 2, h]]); cel(g, q, { fill: '#f4efdc', shade: '#d5ccb0', line: '#6a604e', lw: 4, sx: -14, sy: 0 });
  g.fillStyle = '#5a5270'; for (let yy = 30; yy < h - 30; yy += 24) for (let xx = -w / 2 + 26; xx < w / 2 - 20; xx += 22) g.fillRect(xx, yy, 5, 5);
  g.restore();
}

// ---------- hallway: she leaves ----------
function elenaBack(g, x, y, s, t) {
  const bob = Math.abs(Math.sin(t * 7)) * 8, sw = Math.sin(t * 7); g.save(); g.translate(x, y - bob * s); g.scale(s, s); const m = L, lw = 5;
  for (const d of [-1, 1]) { const lift = Math.max(0, d * sw) * 46; cel(g, tube([[d * 54, 230, 44], [d * 58, 380 - lift * .5, 34], [d * 60, 500 - lift, 24]]), { fill: '#4d6fa8', shade: '#33507f', line: '#1c2a4a', lw });
    cel(g, tube([[d * 60, 492 - lift, 18], [d * 61, 552 - lift, 14]]), { fill: m.skin, shade: m.skinS, line: m.line, lw }); cel(g, ell(d * 62, 572 - lift, 32, 24), { fill: '#59364a', shade: '#38202e', line: '#0b0618', lw }); }
  cel(g, blob([[-70, -80], [70, -80], [150, -20], [132, 250, 1], [-132, 250, 1], [-150, -20]]), { fill: m.top, shade: m.topS, line: m.topL, lw, sx: -34, sy: -10 });
  for (const d of [-1, 1]) cel(g, tube([[d * 134, -20, 34], [d * (172 + d * sw * 14), 110, 26], [d * (168 + d * sw * 26), 220, 20]]), { fill: m.top, shade: m.topS, line: m.topL, lw });
  stroke(g, [[132, -10], [196, 190]], '#5a3a2a', 9); cel(g, P(p => p.roundRect(160, 180, 92, 104, 18)), { fill: '#8a5638', shade: '#5f3824', line: '#2a1408', lw });
  elenaHairBack(g, { ...m, hairS: m.hair }, sw * 14, lw); g.save(); g.translate(0, 0); cel(g, blob([[0, -268], [130, -230], [176, -120], [150, 40], [80, 110], [0, 90], [-80, 110], [-150, 40], [-176, -120], [-130, -230]]), { fill: m.hair, shade: m.hairS, line: m.hairL, lw, sx: -30, sy: -20 }); g.restore();
  g.fillStyle = m.hairH; g.fill(poly([[-110, -170], [-40, -205], [40, -205], [110, -170], [84, -160], [56, -186], [30, -162], [0, -190], [-30, -164], [-60, -186], [-86, -158]]));
  g.restore();
}
function hallway(g, e, t) {
  const vx = 540, vy = 820;
  const gr = g.createRadialGradient(vx, vy, 30, vx, vy, 1100); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, '#fff2d2'); gr.addColorStop(1, '#8fa9ac'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(70,100,110,.35)'; g.fill(poly([[0, H], [430, 990], [650, 990], [W, H]]));
  for (const d of [-1, 1]) for (let i = 1; i < 6; i++) { const u = 1 / i; stroke(g, [[vx + d * 560 * u, vy - 1100 * u], [vx + d * 560 * u, vy + 1100 * u]], 'rgba(80,110,120,.5)', 3 + 6 * u); }
  for (const u of [1, .62, .42, .3]) { g.fillStyle = '#fff'; g.fillRect(vx - 150 * u, vy - 880 * u, 300 * u, 70 * u); e.fillStyle = 'rgba(255,255,240,.7)'; e.fillRect(vx - 150 * u, vy - 880 * u, 300 * u, 70 * u); }
  e.fillStyle = 'rgba(255,240,210,.5)'; e.beginPath(); e.arc(vx, vy, 150, 0, 7); e.fill();
  const k = seg(t, 160.8, 163.6), s = lerp(1.35, .34, eo(k)), y = lerp(1000, 860, k);
  elenaBack(g, 540 + Math.sin(k * 9) * 14, y, s, on(t, 12));
  block(e, ell(540, y, 160 * s, 420 * s));
  const c = sm(seg(t, 163.3, 164.2));                                          // the door swings shut
  if (c > 0) { const w = W * c; const door = P(p => p.rect(W - w, 0, w, H)); cel(g, door, { fill: '#7d665a', shade: '#5c493f', line: '#2a1d1a', lw: 8, sx: -34, sy: 0 }); block(e, door);
    g.fillStyle = '#c9b074'; g.beginPath(); g.arc(W - w + 90, 1060, 36, 0, 7); g.fill(); g.strokeStyle = '#2a1d1a'; g.lineWidth = 6; g.stroke(); }
  g.fillStyle = '#31474e'; g.fillRect(0, 0, 90, H); g.fillRect(W - 90, 0, 90, H); e.fillStyle = '#000'; e.fillRect(0, 0, 90, H); e.fillRect(W - 90, 0, 90, H);
}

// ---------- title ----------
function title(g, e, t) {
  g.drawImage(paintRoom(false), 0, 0); g.fillStyle = 'rgba(3,0,12,.55)'; g.fillRect(0, 0, W, H);
  bowl(g, e, { glow: seg(t, .6, 2.2) });
  g.fillStyle = 'rgba(2,0,10,.62)'; g.beginPath(); g.arc(540, 800, 400, 0, 7); g.fill();
  if (t < 2.0) return;
  const f = on(t - 2.0, 12), vis = f > .5 || [0, .17, .33].some(a => Math.abs(f - a) < .05);
  if (!vis) return;
  const word = (txt, y) => {
    g.font = 'italic 900 270px Kanit'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const gr = g.createLinearGradient(0, y - 130, 0, y + 130); gr.addColorStop(0, '#9fe8ff'); gr.addColorStop(.46, '#ffffff'); gr.addColorStop(.5, '#2b0a55'); gr.addColorStop(.72, '#e0459a'); gr.addColorStop(1, '#ffd36a');
    g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#0a0222'; g.strokeText(txt, 540, y); g.lineWidth = 14; g.strokeStyle = '#ff3d7f'; g.strokeText(txt, 540, y); g.fillStyle = gr; g.fillText(txt, 540, y);
    e.font = g.font; e.textAlign = 'center'; e.textBaseline = 'middle'; e.lineWidth = 16; e.strokeStyle = 'rgba(255,60,140,.75)'; e.strokeText(txt, 540, y);
  };
  word('BLIND', 660); word('SPOT', 920);
  g.font = '400 62px "Dela Gothic One"'; g.fillStyle = '#bff3ff'; g.fillText('ブラインド・スポット', 540, 1140);
  g.font = '600 40px "Barlow SC"'; g.fillStyle = '#ffd36a'; g.fillText('A  H O R R O R   S H O R T', 540, 1235);
  const sw = seg(t, 2.8, 3.8) * 1500 - 250; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(poly([[sw, 520], [sw + 90, 520], [sw - 70, 1060], [sw - 160, 1060]])); g.restore();
}

// ---------- chart close ----------
function chartShot(g, e, t) {
  g.fillStyle = '#05030f'; g.fillRect(0, 0, W, H);
  const c = chartSheet(), cw = c.width, ch = c.height;
  // hold the top smudge, glide down to the bottom one, then the whole strip
  const down = sm(seg(t, 173.8, 176.4)), out = sm(seg(t, 177.6, 179.2));
  const s = lerp(1.55, 1.13, out), cy = lerp(lerp(560, ch - 540, down), ch / 2 - 12, out);
  g.save(); g.translate(540, 960); g.scale(s, s); g.translate(-cw / 2, -cy);
  g.drawImage(c, 0, 0); const sh = g.createLinearGradient(0, 0, cw, 0); sh.addColorStop(0, 'rgba(20,10,60,.55)'); sh.addColorStop(.5, 'rgba(40,30,90,.12)'); sh.addColorStop(1, 'rgba(10,0,40,.6)'); g.fillStyle = sh; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#1c1430'; g.lineWidth = 5; g.strokeRect(0, 0, cw, ch);
  g.restore();
  const hy = 960 + (ch / 2 - cy) * s;
  gripHand(g, DOC.night, 540 - cw * s / 2 + 8, hy + 80, 1, 1.35); gripHand(g, DOC.night, 540 + cw * s / 2 - 8, hy + 120, -1, 1.35);
}

// ---------- the edit ----------
function shot(g, e, t) {
  const fx = { glitch: 0, flash: 0, invert: 0, bars: 0, black: 0 };
  const t2 = on(t, 12), t3 = on(t, 8);
  if (t < 6) title(g, e, t);
  else if (t < 18) master(g, e, t, { head: { mouth: 'set', open: blink(t3, [7.2, 10.6, 15.1]) } });
  else if (t < 21.6) { const open = t3 < 18.5 ? 1 : t3 < 18.75 ? .45 : t3 < 19.1 ? 0 : t3 < 19.25 ? .5 : t3 < 20.2 ? 1 : 1.1; ecu(g, e, t, { s: 3 + .12 * sm(seg(t, 18, 21.6)), head: { open, mouth: 'set', knit: t3 > 20.2 ? -.25 : 0 } }); }
  else if (t < 28) master(g, e, t, { head: { open: blink(t3, [24.4, 27.2]), mouth: 'set' } });
  else if (t < 33.4) povBowl(g, e, t);
  else if (t < 41) master(g, e, t, { head: { open: blink(t3, [36.4, 39.9]), mouth: 'set' } });
  else if (t < 47) ceilingCU(g, e, t);
  else if (t < 51) { const up = t3 >= 48.0 && t3 < 49.6; ecu(g, e, t, { s: 3.15, head: { py: up ? -1.05 : 0, open: up ? 1.2 : 1, iris: up ? .85 : 1, knit: t3 > 48 ? .7 : 0, mouth: 'set', dot: !up } }); }
  else if (t < 55.5) zoom(g, e, 1 + .03 * sm(seg(t, 51, 55.5)), 540, 960, () => master(g, e, t, { gap: 1, knuck: 1, head: { knit: .5, open: blink(t3, [54.9]), mouth: 'set' } }));
  else if (t < 60.5) ecu(g, e, t, { s: 2.5, dy: 30, head: { sweat: seg(t, 56.0, 60.2), knit: .6, mouth: 'set', scalpShade: .25 } });
  else if (t < 72) master(g, e, t, { gap: 1, knuck: 1, noBreath: t > 66, head: { knit: .6, open: blink(t3, [63.0]), mouth: 'set' } });
  else if (t < 78.3) thumbCU(g, e, t, { trem: 6 + 10 * seg(t, 73, 77) });
  else if (t < 84.6) zoom(g, e, 1 + .12 * sm(seg(t, 80.8, 84.6)), 540, lerp(960, 900, sm(seg(t, 80.8, 84.6))), () => master(g, e, t, { gap: 1, knuck: 1, noBreath: true, glow: t < 80.4 ? .8 : 1, head: { knit: .7, open: 1.05, mouth: 'set' } }));
  else if (t < 90.2) ecu(g, e, t, { s: 3.1 + .35 * sm(seg(t, 84.6, 90.2)), head: { knit: 1, lift: 10, open: 1.3, iris: .66, mouth: 'gasp', mopen: .2, scalpShade: .35 } });
  else if (t < 96.4) master(g, e, t, { gap: 1, knuck: 1, noBreath: true, head: { knit: .9, open: 1.2, iris: .7, mouth: 'set' } });
  else if (t < 100) zoom(g, e, 2.05 + .25 * sm(seg(t, 96.4, 100)), 540, 1270, () => master(g, e, t, { noBreath: true, head: { knit: .9, open: 1.2, iris: .7, mouth: 'tremble' } }));
  else if (t < 103.2) ecu(g, e, t, { s: 2.7, dx: (hash(t2 * 13) - .5) * 8, head: { knit: 1, lift: 6, open: 1.2, iris: .7, mouth: 'tremble', mopen: (hash(t2 * 7) - .5) * 9, tear: seg(t, 101.6, 103.2) * .15 } });
  else if (t < 106.8) thumbCU(g, e, t, { trem: 13, pale: sm(seg(t, 103.4, 105.2)) });
  else if (t < 121) {
    const desc = sm(seg(t, 115.0, 121.0)); fx.bars = 90 * sm(seg(t, 118.5, 121));
    master(g, e, t, { gap: 1, knuck: 1, noBreath: true, pale: 1, trem: 5, chair: seg(t, 117.2, 120.4), head: { knit: 1, open: 1.2, iris: .7, mouth: 'tremble', tear: seg(t, 119, 123) * .5 } });
    if (desc > 0) hangHead(g, e, desc, t, { y: 300 });
  }
  else if (t < 124.4) { fx.bars = lerp(110, 250, sm(seg(t, 121, 124.4))); ecu(g, e, t, { s: 2.9, head: { knit: 1, lift: 6, open: 1.25, iris: .7, mouth: 'tremble', mopen: (hash(t2 * 5) - .5) * 8, tear: .15 + .85 * seg(t, 121.2, 124) } }); }
  else if (t < 128.4) { fx.bars = lerp(150, 320, sm(seg(t, 124.4, 127.8))); squeeze(g, e, t);
    if (t >= 128.2) { fx.invert = 1; fx.bars = 0; } }
  else if (t < 136) {                                             // lights on
    const pulled = t >= 129.6, k = eo(seg(t, 129.6, 130.0));
    const look = t3 >= 131.2 && t3 < 133.3 ? 'up' : t3 >= 133.5 && t3 < 135.6 ? 'down' : null;
    zoom(g, e, 1 + .06 * sm(seg(t, 128.4, 136)), 540, 960, () => master(g, e, t, { lit: true, pulled, head: {
      open: t3 < 129.6 ? 0 : blink(t3, [130.4]) * (look === 'down' ? .65 : 1.15), py: look === 'up' ? -1.1 : look === 'down' ? 1.1 : 0, knit: .6, lift: look === 'up' ? 12 : 4,
      mouth: t3 < 129.6 ? 'set' : 'open', mopen: t3 < 131 ? .8 : .25, rot: look === 'up' ? -.04 : 0 }, hy: pulled ? lerp(0, look === 'up' ? -120 : look === 'down' ? -40 : -90, k) : 0 }));
    fx.flash = 1 - seg(t, 128.4, 128.9);
  }
  else if (t < 139.2) {                                          // the door, Vance, the printer
    const k = sm(seg(t, 135.9, 136.7)), inK = sm(seg(t, 136.2, 137.2)), pull = sm(seg(t, 137.2, 138.7)), torn = t >= 138.7;
    vanceShot(g, e, t, { door: k, x: lerp(850, 500, inK), y: 760, s: 1.02, smile: .2 });
    const pr = P(p => p.roundRect(110, 1450, 330, 180, 20)); cel(g, pr, { fill: '#c9d2d8', shade: '#97a4b0', hi: '#ffffff', line: '#3f4c5a', lw: 5 }); stroke(g, [[150, 1488], [400, 1488]], '#2b3440', 12);
    if (inK > .9) { const len = 150 + 260 * pull, sx = 275, sy = torn ? 1090 : 1488 - len; strip(g, sx, sy, 150, len, t);
      coatArm(g, DOC.lit, [[330, 1120, 62], [210, 1300, 44], [200, sy + 50, 32]]); gripHand(g, DOC.lit, 214, sy + 40, 1, 1); }
    cel(g, P(p => p.rect(0, 1630, 760, 300)), { fill: '#b59c80', shade: '#8f785f', line: '#4a3a2a', lw: 6, sx: 0, sy: -18 });
  }
  else if (t < 143.6) { vanceShot(g, e, t, { talk: flaps(t, 'v9'), smile: t3 > 143.0 ? 1 : .35, glare: 0 }); strip(g, 250, 1180, 160, 520, t); coatArm(g, DOC.lit, [[240, 1140, 66], [130, 1360, 46], [220, 1240, 32]]); gripHand(g, DOC.lit, 214, 1232, 1, 1.1); }
  else if (t < 148.4) {                                           // her relief
    const laugh = t3 < 145.0, talking = t >= 145.0 && t < 147.8;
    zoom(g, e, 1.55, 540, 900, () => master(g, e, t, { lit: true, pulled: true, hy: -70 + (laugh ? Math.abs(Math.sin(t3 * 14)) * -10 : 0), head: {
      open: laugh ? 0 : blink(t3, [146.6]), happy: true, knit: laugh ? .4 : .7, mouth: laugh ? 'smile' : talking ? (flaps(t, 'e1') > .3 ? 'open' : 'set') : 'set', mopen: flaps(t, 'e1') * .6 } }));
  }
  else if (t < 154.9) zoom(g, e, 1 + .07 * sm(seg(t, 148.4, 154.9)), 540 - 30 * sm(seg(t, 148.4, 154.9)), 960 - 50 * sm(seg(t, 148.4, 154.9)), () => vanceShot(g, e, t, { talk: flaps(t, 'v10'), smile: t3 > 154.2 ? 1 : .4, open: t3 > 154.2 ? 0 : blink(t3, [151.6]) }));
  else if (t < 156.2) {                                          // the appointment card
    g.drawImage(paintRoom(true), 0, 0); g.fillStyle = 'rgba(90,120,130,.45)'; g.fillRect(0, 0, W, H);
    const k = sm(seg(t, 154.9, 155.6)), x = lerp(360, 560, k);
    coatArm(g, DOC.lit, [[-120, 1500, 150], [x - 430, 1140, 90], [x - 250, 1000, 66]]); gripHand(g, DOC.lit, x - 130, 1070, 1, 2.0);
    const card = P(p => p.roundRect(x - 170, 800, 480, 320, 18)); cel(g, card, { fill: '#fdf8e8', shade: '#ddd4ba', line: '#6a5a44', lw: 6 }); stroke(g, [[x - 40, 808], [x - 40, 1112]], '#c9bd9c', 5);
    g.fillStyle = '#3a3050'; g.textAlign = 'center'; g.font = '700 36px "Barlow SC"'; g.font = '700 46px "Barlow SC"'; g.fillText('NEXT', x + 135, 880); g.fillText('APPOINTMENT', x + 135, 932); stroke(g, [[x + 40, 990], [x + 230, 990]], '#8b83a0', 4);
    g.save(); g.translate(1080, 0); g.scale(-1, 1); const hx = lerp(-200, 170, k); cel(g, tube([[hx - 420, 1500, 130], [hx - 200, 1150, 70], [hx - 60, 1030, 46]]), { fill: L.top, shade: L.topS, line: L.topL, lw: 5 }); gripHand(g, L, hx + 70, 1075, 1, 1.9); g.restore();
  }
  else if (t < 160.8) vanceShot(g, e, t, { talk: flaps(t, 'v11'), smile: t3 > 160.0 ? 1 : .45, open: t3 > 160.0 ? 0 : 1, x: 430 });
  else if (t < 164.8) hallway(g, e, t);
  else if (t < 167.5) {                                           // the smile stops
    const cold = t >= 165.6;
    vanceShot(g, e, t, { x: 540, y: 880, s: 1.9, door: 0, smile: cold ? 0 : 1, open: cold ? .75 : 0, cold, glare: cold ? sm(seg(t, 166.4, 167.0)) : 0 });
  }
  else if (t < 168.6) {                                           // the switch
    const dark = t >= 168.0; g.drawImage(paintRoom(!dark), 0, 0); g.fillStyle = dark ? 'rgba(2,0,10,.5)' : 'rgba(90,120,130,.3)'; g.fillRect(0, 0, W, H);
    const plate = P(p => p.roundRect(390, 620, 300, 460, 24)); cel(g, plate, { fill: dark ? '#4a4880' : '#f2efe2', shade: dark ? '#2c2a58' : '#c9c4ae', line: '#2a2440', lw: 8 });
    cel(g, P(p => p.roundRect(488, dark ? 840 : 720, 104, 170, 18)), { fill: dark ? '#3a3870' : '#ffffff', shade: dark ? '#22204a' : '#cfcab4', line: '#2a2440', lw: 8 });
    const m = dark ? DOC.night : DOC.lit, hy = lerp(760, 920, sm(seg(t, 167.85, 168.05)));
    coatArm(g, m, [[1200, 1500, 170], [900, hy + 190, 110], [760, hy + 70, 80]]); gripHand(g, m, 596, hy + 10, -1, 2.3);
  }
  else if (t < 172.2) {                                           // holds the chart up
    const up = eo(seg(t, 169.0, 170.0));
    vanceShot(g, e, t, { lit: false, x: 540, y: 660, s: .98, glare: .9, cold: true });
    const y = lerp(1900, 900, up); g.save(); g.translate(540, y); g.scale(.62, .62); g.drawImage(chartSheet(), -310, 0); g.strokeStyle = '#141030'; g.lineWidth = 7; g.strokeRect(-310, 0, 620, 1560); g.fillStyle = 'rgba(30,20,80,.3)'; g.fillRect(-310, 0, 620, 1560); g.restore();
    block(e, P(p => p.rect(348, y, 384, 970)));
    for (const d of [-1, 1]) { coatArm(g, DOC.night, [[540 + d * 280, y + 120 + 40, 70], [540 + d * 330, y + 330, 52], [540 + d * 250, y + 190, 36]]); gripHand(g, DOC.night, 540 + d * 196, y + 180, -d, 1.15); }
  }
  else if (t < 180.6) chartShot(g, e, t);
  else if (t < 192.6) {                                           // he looks up and talks to it
    const tilt = sm(seg(t, 181.4, 182.3)), reach = sm(seg(t, 190.6, 192.3));
    zoom(g, e, 1 + .1 * sm(seg(t, 181, 190)), 540, 960 - 80 * sm(seg(t, 181, 190)), () => {
      g.drawImage(paintRoom(false), 0, 0); bowl(g, e, { glow: 1.15 });
      const q = poly([[440, 150], [640, 150], [626, 232], [454, 232]]); g.fillStyle = '#000004'; g.fill(q); g.strokeStyle = '#4a3f96'; g.lineWidth = 5; g.stroke(q);
      for (const d of [-1, 1]) { g.fillStyle = '#eaf0ff'; const a = seg(t, 183.6, 184.2) * blink(t3, [188.4]); g.fill(ell(540 + d * 34, 196, 9 * a, 5 * a, d * -.2)); e.fillStyle = `rgba(200,215,255,${.8 * a})`; e.fill(ell(540 + d * 34, 196, 14, 10)); }
      const x = 540 + reach * 190; vance(g, e, { x, y: 900, s: 1.05, smile: 0, open: .8, cold: true, glare: tilt < .5 ? .9 : .35, tiltUp: tilt, py: -1, talk: flaps(t, 'v12') || flaps(t, 'v13') }); block(e, ell(x, 870, 165, 230)); block(e, P(p => p.rect(x - 350, 1160, 700, 700)));
      if (reach > 0) { coatArm(g, DOC.night, [[x + 260, 1260, 80], [x + 330, 1330 - reach * 120, 56], [x + 300, 1260 - reach * 180, 38]]); }
    });
    if (t >= 186.0 && t < 187.4) { const k = seg(t, 186.0, 187.4); g.save(); g.globalAlpha = .45 * Math.sin(k * Math.PI); for (let i = 0; i < 9; i++) { g.fillStyle = '#cfd6ff'; g.beginPath(); g.arc(540 + (hash(i) - .5) * 420 * (.4 + k), 1880 - k * 260 - hash(i + 9) * 120, 30 + 60 * hash(i + 4) * k, 0, 7); g.fill(); } g.restore(); }
  }
  else fx.black = 1;
  return fx;
}

// ---------- subtitles ----------
function subtitles(g, t) {
  let cur = null; for (const v of VO) if (t >= v.t && t < v.t + Math.max(v.d + .7, 2.0)) cur = v;
  if (!cur) return;
  g.font = '600 58px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = cur.text.split(' '), lines = ['']; for (const w of words) { const n = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (g.measureText(n).width > 900 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = n; }
  const col = { IC: '#8ff4ff', DR: '#a8e8ff', EL: '#fff0a0' }[cur.who], y0 = 1760 - (lines.length - 1) * 68;
  g.fillStyle = 'rgba(16,6,31,.62)'; lines.forEach((ln, i) => { const w = g.measureText(ln).width + 40; g.beginPath(); g.roundRect(540 - w / 2, y0 + i * 68 - 35, w, 68, 10); g.fill(); });
  g.lineJoin = 'round'; lines.forEach((ln, i) => { g.lineWidth = 11; g.strokeStyle = '#10061f'; g.strokeText(ln, 540, y0 + i * 68); g.fillStyle = col; g.fillText(ln, 540, y0 + i * 68); });
  if (cur.who === 'IC') { g.font = '700 32px "Barlow SC"'; const tag = '● INTERCOM', w = g.measureText(tag).width + 34; g.fillStyle = 'rgba(12,6,34,.85)'; g.fillRect(540 - w / 2, y0 - 84, w, 42); g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(540 - w / 2, y0 - 84, w, 42); g.fillStyle = col; g.fillText(tag, 540, y0 - 62); }
}
