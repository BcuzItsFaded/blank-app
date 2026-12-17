// ---------------- scenes ----------------
const walk = (ts, hz = .55, amp = .8) => poseWalk(ts, { hz, amp });
const T_ = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
function titleCard(g, t) { const a = 1 - ssd(t, 3.0, 3.8); if (a <= .01) return; word(g, 'THE GUARDIANS', 96, '#efe2c0', 960, 170, t, T.title, { gap: .05, shadow: 1.6, alpha: a }); word(g, 'OF THE WOODS', 96, '#efe2c0', 960, 290, t, T.title + .5, { gap: .05, shadow: 1.6, alpha: a }); }
function sceneTrail(g, t) {
  const cam = t * 9; forest(g, t, { mode: 'morn', path: { px: 930, bend: .4 }, cam, ferns: 10, flowers: 9 });
  const u = T_(t, 1.2, 5.6), x = lerp(1500, 620, eio(u)), mv = u > 0 && u < 1, ts = st(t);
  trav(g, t, x, 960, 1.3, -1, { pose: mv ? walk(ts, .42, .8) : u >= 1 ? { ...poseIdle(ts), head: .28 * Math.sin(ts * 1.9) * (t < T.eyes ? 1 : 0) - (t > T.eyes ? .1 : 0), sF: F(.1) } : poseIdle(ts), expr: t > T.eyes + .4 ? 'surprise' : 'smile' });
  wash(g, .3 * ssd(t, T.notAlone, T.notAlone + 1), '0,12,12'); eyesAt(g, t, 1560, 840, 1.5, T.eyes); eyesAt(g, t, 300, 790, 1.3, T.eyes + .5); eyesAt(g, t, 1180, 720, 1, T.eyes + 1.0);
  titleCard(g, t); tg(g, 'OFF THE MAIN TRAIL', 470, 420, t, T.offTrail, 2.6, { size: 48, to: [x - 40, 700] }); tg(g, 'A QUIET RIVERBEND', 1470, 420, t, T.riverbend, 2.4, { size: 48, rot: .02 }); tg(g, "YOU AREN'T ALONE", 960, 160, t, T.notAlone, 2.6, { size: 54 });
}
function sceneRiver(g, t) {
  const u = t - 9.6; forest(g, t, { mode: 'dusk', river: { rx: 1260 }, cam: u * 8, flies: 16, ferns: 7 });
  trav(g, t, 420, 960, 1.25, 1, { pose: poseIdle(st(t)), expr: 'smile' });
  eyesAt(g, t, 1560, 790, 1.4, 11.2, { until: 13.6 }); eyesAt(g, t, 290, 720, 1.2, 14.6);
  if (t > 13.8) { const pq = T_(t, 13.8, 14.5), wave = t > 14.6 ? { ...poseIdle(st(t)), sF: F(2.0 + .4 * Math.sin(st(t) * 9)), eF: F(.6) } : poseIdle(st(t)); chan(g, t, 1440, 980, .75, -1, { pose: wave, alpha: Math.min(1, pq * 4), expr: 'smile', glowEyes: false, sq: [Math.max(.05, elastic(pq)) * (1 - .15 * Math.sin(pq * 9) * (1 - pq)), Math.max(.05, elastic(pq)) * (1 + .18 * Math.sin(pq * 9) * (1 - pq))] }); puffBurst(g, 1440, 960, t, 13.8, { n: 6, r: 90, s: .8 }); }
  tg(g, 'MEXICAN & MESOAMERICAN FOLKLORE', 960, 150, t, T.folk, 3.4, { size: 44 });
  const a = (1 - ssd(t, 16.2, 17.0)) * 1; if (a > .01) word(g, 'CHANEQUES', 132, '#efe2c0', 960, 220, t, T.chan, { gap: .06, shadow: 1.8, alpha: a });
  tg(g, 'THE EARTH', 330, 320, t, T.earth, 2.6, { size: 46, to: [330, 900] }); tg(g, 'FORESTS', 960, 330, t, T.forests, 2.4, { size: 46, to: [1050, 620] }); tg(g, 'FLOWING WATER', 1560, 360, t, T.flowing, 2.2, { size: 46, rot: .02, to: [1200, 900] });
}
function sceneSpirits(g, t) {
  const u = t - 19, ts = st(t); forest(g, t, { mode: 'morn', path: { px: 980, bend: -.35 }, cam: u * 7, ferns: 11, flowers: 12 });
  trav(g, t, 520, 960, 1.1, 1, { pose: poseIdle(ts), expr: 'surprise' });
  chan(g, t, 840, 960, .75, -1, { pose: poseIdle(ts, { k: 1 }), cast: K.cqA, hop: 26, k: 1 });
  const dash = (k, t0, y, cast, s) => { const q = (t - t0) / 2.6; if (q < 0 || q > 1) return; const x = lerp(2150, -250, q), p = poseWalk(ts, { hz: 2.8, amp: 1.5 }); for (let j = 1; j <= 4; j++) { gg_streak(g, x + 90 * j * .6, y - 100 - j * 4, 120 - j * 14, .35 - j * .06); } chan(g, t, x, y, s, -1, { pose: { ...p, lean: .22 }, cast, expr: 'surprise', vx: 920 }); const p0 = Math.floor(t * 5) / 5, x0 = lerp(2150, -250, (p0 - t0) / 2.6); if (p0 > t0) puffBurst(g, x0 + 60, y - 6, t, p0, { n: 3, r: 40, s: .5, a: .6 }); };
  dash(0, 22.2, 1000, K.cqB, .75); dash(1, 22.9, 940, K.cqC, .62); dash(2, 23.6, 1020, K.cqA, .8);
  if (t > 25.0) { const k = ssd(t, 25.0, 25.4); chan(g, t, 1560, 940, .75, -1, { pose: { ...poseIdle(ts), sF: F(1.2 + .5 * Math.sin(ts * 7)), eF: F(.2) }, cast: K.cqB, alpha: k, glowEyes: false, hop: 24, k: 2 }); chan(g, t, 1740, 950, .6, -1, { pose: poseIdle(ts, { k: 2 }), cast: K.cqC, alpha: k, hop: 30, k: 4 }); }
  tg(g, 'CHILD-SIZED', 380, 250, t, T.child, 2.4, { size: 52, to: [840, 700] }); tg(g, 'QUICK ON THEIR FEET', 1400, 250, t, T.quick, 2.6, { size: 52, rot: .02 }); tg(g, 'WHERE HUMAN PATHS MEET NATURE', 960, 180, t, T.meet, 3.4, { size: 46 });
}
function gg_streak(gg, x, y, l, a) { if (a <= 0) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.strokeStyle = '#efe2c0'; gg.lineWidth = 5; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + l, y); gg.stroke(); gg.restore(); }
function sceneGuardians(g, t) {
  const u = t - 29, ts = st(t); forest(g, t, { mode: 'morn', river: { rx: 1500 }, cam: u * 5, ferns: 8 });
  const k = ssd(t, 29.2, 29.9), pulse = 1 + .1 * Math.sin(ts * 2.2); gl(g, 900, 700, 620 * pulse, 'rgba(130,255,170,1)', .5 * k);
  { const ra = eio(T_(t, 29.7, 30.5)), lerpP = (a, b) => a + (b - a) * ra, ip = poseIdle(ts); chan(g, t, 900, 990, 1.3, 1, { pose: { ...ip, sF: lerpP(ip.sF, F(3.0 + .1 * Math.sin(ts * 2))), eF: lerpP(ip.eF, F(.1)), sB: lerpP(ip.sB, F(2.7)), eB: lerpP(ip.eB, F(.1)), head: lerpP(ip.head, -.12), bob: ip.bob - 8 * ra * (.5 + .5 * Math.sin(ts * 2.4)) }, expr: ra > .6 ? 'determined' : 'smile', alpha: Math.max(.01, k) }); }
  if (t > T.crops - .2) { for (let j = 0; j < 4; j++) { const gr = ssd(t, T.crops + j * .22, T.crops + j * .22 + 1.2); put(g, K.corn, mul(Tm(210 + j * 110, 950 + (j % 2) * 20), S(1.1 * (.1 + .9 * gr), 1.2 * gr + .05)), { shadow: .6 }); } }
  if (t > T.wild - .3) { const q = ssd(t, T.wild - .3, T.wild + 1.4), bob = Math.abs(Math.sin(ts * 3)) * 4; put(g, K.deer, mul(Tm(lerp(2100, 1560, q), 925 - bob), mul(R(Math.sin(ts * 3) * .03 * (q < 1 ? 1 : 0)), S(-1.0, 1.0))), { shadow: .8 });
    const bx = lerp(1700, -100, T_(t, T.wild, T.wild + 3.4)), by = 260 + Math.sin(ts * .9) * 40; if (t > T.wild && bx > -100) put(g, K.bird, mul(Tm(bx, by), S(-1.1, 1.1 * (.5 + .5 * Math.cos(ts * 9)) + .3)), { shadow: .4 }); }
  if (t > T.water) for (let j = 0; j < 5; j++) { const q = ((ts * .9 + j * .21) % 1), x = 1320 + j * 70, y = 300 + q * 600; put(g, K.drop, mk(x, y, 1.5), { shadow: 0, alpha: Math.sin(Math.PI * q) }); }
  const w = 1 - ssd(t, 33.0, 33.8); if (w > .01) word(g, 'GUARDIANS', 140, '#efe2c0', 960, 160, t, T.guard, { gap: .06, shadow: 1.8, alpha: w });
  tg(g, 'TREES', 1560, 260, t, T.trees, 2.6, { size: 50, to: [1560, 520] }); tg(g, 'WILDLIFE', 1500, 420, t, T.wild, 2.6, { size: 50, rot: .02, to: [1560, 760] }); tg(g, 'CROPS', 400, 360, t, T.crops, 2.6, { size: 50, to: [400, 830] }); tg(g, 'CLEAN WATER', 1020, 440, t, T.water, 2.6, { size: 50, rot: -.02, to: [1100, 800] });
}
function sceneDeities(g, t) {
  const ts = st(t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#08201f'); sg.addColorStop(1, '#173a2c'); g.fillStyle = sg; g.fillRect(0, 0, W, H); g.restore();
  for (const [x, y, c] of [[560, 480, 'rgba(120,200,255,1)'], [1360, 480, 'rgba(255,190,90,1)']]) gl(g, x, y, 520, c, .22 * ssd(t, T.rain, T.rain + 1));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1d3a2a'; g.fillRect(0, 900, W, 200); g.restore();
    const d1 = dropIn(t, T.rain - .7, 800, .5), d2 = dropIn(t, T.earthG - .7, 800, .5); if (d1) { put(g, K.slabRain, mul(Tm(560, 470 + d1.dy), S(1.25)), { shadow: 1.2 }); puffBurst(g, 560, 780, t, T.rain - .2, { n: 7, r: 140, s: 1.1 }); } if (d2) { put(g, K.slabEarth, mul(Tm(1360, 470 + d2.dy), S(1.25)), { shadow: 1.2 }); puffBurst(g, 1360, 780, t, T.earthG - .2, { n: 7, r: 140, s: 1.1 }); }
  if (t > T.rain + 1) for (let j = 0; j < 14; j++) { const q = (ts * .55 + j * .0713 * 3) % 1, x = 330 + (j % 7) * 70 + 30 * Math.sin(j), y = 700 + q * 280; put(g, K.drop, mk(x, y, 1.6), { shadow: 0, alpha: Math.min(1, q * 6) * (1 - q * .5) * ssd(t, T.rain + 1, T.rain + 2) }); }
  if (t > T.earthG) for (let j = 0; j < 12; j++) { const q = (ts * .3 + j / 12) % 1; gl(g, 1160 + (j * 53) % 400, 900 - q * 260, 24, 'rgba(255,200,100,1)', .6 * Math.sin(Math.PI * q)); }
  const grow = ssd(t, T.tend, T.tend + 2.6); put(g, K.sap, mul(Tm(1130, 985), S(.35 + 1.25 * grow, .15 + 1.4 * grow)), { shadow: .6 }); if (grow > 0 && grow < 1) gl(g, 1130, 860, 160, 'rgba(180,255,170,1)', .4);
  chan(g, t, 900, 985, .95, 1, { pose: { ...poseIdle(ts), sF: F(t > T.tend - .6 ? 1.6 + .2 * Math.sin(ts * 3) : .1), eF: F(.3) }, expr: 'smile' });
  tg(g, 'RAIN DEITIES', 560, 800, t, T.rain, 2.8, { size: 46 }); tg(g, 'EARTH DEITIES', 1360, 800, t, T.earthG, 2.8, { size: 46, rot: .02 }); tg(g, 'TENDING THE NATURAL WORLD', 960, 130, t, T.tend, 2.8, { size: 48 });
}
function sceneCare(g, t) {
  const u = t - 47.2, ts = st(t), bl = T_(t, T.bloom, T.bloom + 2.4); forest(g, t, { mode: 'dusk', river: { rx: 1100 }, cam: u * 4, ferns: 8, flowers: 16, bloom: bl, flies: 14 });
  const kn = ssd(t, 47.8, 48.8); trav(g, t, 520, 975, 1.05, 1, { pose: { ...poseIdle(ts), lean: .3 * kn, kneeF: 1.45 * kn, kneeB: 1.5 * kn, hipF: F(1.0 * kn), hipB: F(.85 * kn), sF: F(1.1 * kn), eF: F(.5) }, expr: 'smile' });
  if (kn > .9) put(g, K.canteen, mk(710, 900, 1.2, -.4), { shadow: .4 }); if (t > 48.6 && t < 51) gl(g, 700, 900, 120, 'rgba(160,240,255,1)', .4);
  chan(g, t, 1400, 950, .75, -1, { pose: t > T.gust - .4 ? { ...poseIdle(ts), ...RAISE } : { ...poseIdle(ts), head: .1 * Math.sin(ts * 3) }, cast: K.cqB, glowEyes: false });
  // the careless one: walks in, tosses a can, gets blown back by a gust of leaves
  const wx = t < T.gust ? lerp(2100, 1100, eio(T_(t, 50.2, 52.6))) : lerp(1100, 1800, eio(T_(t, T.gust, T.gust + 1.4)));
  if (t > 50.2 && t < 54.6) trav(g, t, wx, 990, 1.05, t < T.gust ? -1 : -1, { cast: K.tvB, pose: t < T.gust + 1.4 ? { ...walk(ts, .5, .9), lean: t > T.gust ? -.25 : .07 } : poseIdle(ts), expr: t > T.gust ? 'surprise' : 'smile', alpha: 1 - ssd(t, 54.0, 54.6) });
  if (t > 51.8 && t < 54) { const q = T_(t, 51.8, 52.7), cx = lerp(1090, 720, q), cy = 760 - Math.sin(q * Math.PI) * 140 + q * 130; if (q < 1) put(g, K.canteen, mul(Tm(cx, cy), R(q * 9)), { shadow: .4 }); else { const r = T_(t, T.gust, T.gust + 1.4); put(g, K.canteen, mul(Tm(lerp(720, 1500, r), 900 - Math.sin(r * Math.PI) * 220), R(r * -9)), { shadow: .4 }); } }
  if (t > T.gust && t < T.gust + 2.4) { const q = T_(t, T.gust, T.gust + 1.6); for (let j = 0; j < 22; j++) { const x = lerp(1250, 2000, ((q * 1.2 + j * .047) % 1)), y = 700 + j * 14 + Math.sin(ts * 5 + j) * 50; put(g, j % 2 ? K.lfA : K.lfB, mul(Tm(x, y), mul(R(ts * 4 + j), S(.22))), { shadow: 0, alpha: Math.sin(Math.PI * Math.min(1, q * 1.4)) }); } }
  if (t > T.twig) { const q = T_(t, T.twig, T.twig + .7); put(g, K.twigA, mul(Tm(1000 - 30 * q, 1040 + 10 * q), R(-.4 * q)), { shadow: .4 }); put(g, K.twigB, mul(Tm(1000 + 30 * q, 1040 + 10 * q), R(.4 * q)), { shadow: .4 }); eyesAt(g, t, 1560, 760, 1, T.twig + .2); eyesAt(g, t, 340, 740, .9, T.twig + .5); }
  tg(g, 'REWARDING CARE', 520, 330, t, T.reward, 2.6, { size: 50, to: [520, 700] }); tg(g, 'PUSHING BACK', 1500, 280, t, T.gust - .6, 3.0, { size: 50, rot: .02 }); tg(g, 'CARELESSNESS', 1240, 170, t, T.careless, 2.4, { size: 46 });
}
// the trickster world: shared by "trick" and "upside"
function trickWorld(g, t, o = {}) {
  const ts = st(t), tw = o.tw ?? 0; forest(g, t, { mode: 'dusk', path: { px: 930, bend: .2, twist: tw }, cam: (t - 57) * 6, ferns: 9, flies: 22, pathTufts: tw < .3 });
  const lost = t >= T.lost, spin = lost ? (Math.floor(ts * 1.4) % 2 ? 1 : -1) : 1;
  // the traveller
  const wx = t < 66.4 ? lerp(300, 980, T_(t, 61.0, 66.4)) : 980, walking = t > 61.0 && t < 66.4;
  if (t > 60.8) {
    const hatGone = t > T.hide, hatQ = T_(t, T.hide, T.hide + 1.2), canQ = T_(t, T.hide + 1.0, T.hide + 2.2);
    const r = trav(g, t, wx, 975, 1.1, lost ? spin : 1, { hat: !hatGone, pack: true, pose: walking ? walk(ts, .45, .9) : lost ? { ...poseIdle(ts), head: .25 * Math.sin(ts * 6), sF: F(.9), eF: F(1.2) } : hatGone ? { ...poseIdle(ts), sF: F(2.6), eF: F(1.8) } : poseIdle(ts), expr: hatGone ? 'surprise' : 'smile' });
    if (hatGone && hatQ < 1) { const h0 = ap(r.Ms.head, [4, -118]), x = lerp(h0[0], 1500, eio(hatQ)), y = lerp(h0[1], 780, hatQ) - Math.sin(hatQ * Math.PI) * 240; put(g, K.hatT, mul(Tm(x, y), R(hatQ * 12)), { shadow: .5 }); if (hatQ > .9) puffBurst(g, 1500, 800, t, T.hide + 1.1, { n: 5, r: 70, s: .8 }); }
    if (t > T.hide + 1.0 && canQ < 1) { const c0 = ap(r.Ms.torso, [30, -30]), x = lerp(c0[0], 300, eio(canQ)), y = lerp(c0[1], 800, canQ) - Math.sin(canQ * Math.PI) * 180; put(g, K.canteen, mul(Tm(x, y), R(-canQ * 10)), { shadow: .5 }); if (canQ > .9) puffBurst(g, 300, 820, t, T.hide + 2.1, { n: 5, r: 70, s: .8 }); }
  }
  if (t > 63.2) { eyesAt(g, t, 1560, 800, 1, 63.2); eyesAt(g, t, 300, 760, .9, 64.0); eyesAt(g, t, 1250, 700, .6, 65.0); }
  if (t > T.echo) for (const [x, y, w, d] of [[1500, 420, 'hoo-hoo!', 0], [380, 480, 'ha-ha-ha', .5], [1180, 330, 'heyyy…', 1.0]]) { const q = (t - T.echo - d) / 1.8; if (q > 0 && q < 1 && t < T.twist + .5) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.sin(Math.PI * q); g.font = '800 54px Fraunces'; g.fillStyle = '#efe2c0'; g.textAlign = 'center'; g.fillText(w, x, y - q * 40); g.restore(); arcs(g, x, y + 50, t, T.echo + d, { n: 2, r: 130, a0: -2.5, a1: -.6, sp: .8 }); } }
  if (t > T.twist - .4) { const q = T_(t, T.twist - .4, T.twist + 1); put(g, K.sign, mul(Tm(1560, 905), mul(R(Math.sin(ts * 6) * .6 * (1 - .4 * q) + (lost ? ts * 3 : 0)), S(1.3))), { shadow: .6 }); }
  if (lost) { const q = ssd(t, T.lost, T.lost + .3); put(g, tmP('?'), mk(wx + 20, 450 + Math.sin(ts * 5) * 8, 1.6 * q), { shadow: 1 }); }
}
const tmP = s => (tmP.c = tmP.c || {})[s] || (tmP.c[s] = tm(s, 120, 800, '#efe2c0', 55));
function sceneTrick(g, t) {
  const tw = ssd(t, T.twist, T.lost + 1.2) * 1; trickWorld(g, t, { tw });
  // 57-60.8: a big grin looms from the dark
  const k = ssd(t, 56.9, 57.8) * (1 - ssd(t, 60.0, 61.0)); if (k > .01) { wash(g, .55 * k, '2,6,14'); const ts = st(t); chan(g, t, 1290, 1330, 2.5, -1, { pose: poseIdle(ts), expr: 'smile', alpha: k, cast: K.cqB, glowEyes: true, hatTilt: .2 }); gl(g, 1230, 520, 520, 'rgba(255,215,90,1)', .25 * k); }
  tg(g, 'A TRICKSTER STREAK', 520, 170, t, T.trick, 3.2, { size: 52 }); tg(g, 'WANDERING CARELESSLY', 1450, 170, t, T.wander, 3.6, { size: 48, rot: .02 }); tg(g, 'HIDING SMALL ITEMS', 520, 330, t, T.hide - .4, 3.0, { size: 48 }); tg(g, 'STRANGE ECHOES', 700, 170, t, T.echo, 2.4, { size: 48 }); tg(g, 'TWISTED TRAILS', 1500, 170, t, T.twist, 2.4, { size: 48, rot: -.02 });
}
function sceneUpside(g, t) {
  const a = Math.PI * eio(T_(t, T.flip, T.flip + 2.2)) * (1 - eio(T_(t, T.flipBack, 84.2)));
  SCx.setTransform(1, 0, 0, 1, 0, 0); SCx.clearRect(0, 0, W, H); trickWorld(SCx, t, { tw: 1 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b1d2c'; g.fillRect(0, 0, W, H); g.translate(960, 540); g.rotate(a); const zz = Math.abs(Math.cos(a)) + 1.8 * Math.abs(Math.sin(a)); g.scale(zz, zz); g.translate(-960, -540); g.drawImage(SCc, 0, 0); g.restore();
  tg(g, 'TURNED UPSIDE DOWN', 960, 160, t, T.flip + .4, 3.8, { size: 56 });
}
function sceneCharm(g, t) {
  const ts = st(t), tw = 1 - ssd(t, 93.4, 96.2); forest(g, t, { mode: 'morn', path: { px: 930, bend: .3, twist: tw }, cam: (t - 84.2) * 5, ferns: 9, flowers: 10, pathTufts: tw < .3 });
  const turned = t > 93.0, spin = t < 90.4 ? (Math.floor(ts * 1.4) % 2 ? 1 : -1) : 1;
  trav(g, t, 760, 975, 1.15, spin, { cast: turned ? K.tvIn : K.tvOut, pose: t < 90.4 ? { ...poseIdle(ts), head: .2 * Math.sin(ts * 5), sF: F(.8), eF: F(1.1) } : poseIdle(ts), expr: t < 90.4 ? 'surprise' : turned ? 'smile' : 'determined' });
  if (t > 93.0 && t < 93.6) puffBurst(g, 760, 760, t, 93.0, { n: 8, r: 120, s: 1, warm: true });
  const fq = T_(t, T.inside, T.inside + 2.0); if (fq > 0 && fq < 1.0 || (t > T.inside && t < 93.2)) { const q = T_(t, T.inside, 93.0), ang = q * Math.PI * 2, sx = Math.cos(ang); gl(g, 1300, 470, 340, 'rgba(255,230,160,1)', .3 * Math.sin(Math.PI * Math.min(1, q))); put(g, Math.cos(ang) >= 0 ? K.jOut : K.jIn, mul(Tm(1300, 470 + Math.sin(ts * 3) * 8), S(2.1 * (Math.abs(sx) < .08 ? .08 : Math.abs(sx)), 2.1)), { shadow: 1, alpha: 1 - ssd(t, 92.7, 93.1) }); }
  const cx = t < 94.6 ? 1560 : lerp(1560, 2100, T_(t, 94.6, 97.2)), pz = t > 93.0 ? (t < 94.6 ? { ...poseIdle(ts), head: .2 * Math.sin(ts * 4), sF: F(1.5), eF: F(2.3) } : walk(ts, .9, .8)) : poseIdle(ts, { k: 1 });
  chan(g, t, cx, 960, .75, -1, { pose: pz, cast: K.cqA, expr: t > 93 && t < 94.6 ? 'surprise' : 'smile' });
  tg(g, 'SIMPLE CHARMS', 520, 170, t, T.charm, 3.0, { size: 52 }); tg(g, 'TURN IT INSIDE OUT', 560, 230, t, T.inside - .4, 3.4, { size: 50, rot: .02 }); tg(g, "CAN'T LEAD YOU ASTRAY", 640, 360, t, T.astray, 3.0, { size: 48, rot: -.02 });
}
function sceneClose(g, t) {
  const ts = st(t), z = lerp(1.14, 1.0, eio(T_(t, 99.5, 110)));
  SCx.setTransform(1, 0, 0, 1, 0, 0); SCx.clearRect(0, 0, W, H); const gg = SCx;
  forest(gg, t, { mode: 'moon', cam: (t - 97.6) * 3, ferns: 8, flies: 30, rays: .08 });
  const fa = 1 + .08 * Math.sin(ts * 14), fl = flick(t, 3);
  gl(gg, 960, 800, 800 * fl, 'rgba(255,150,60,1)', .5); gl(gg, 960, 880, 300, 'rgba(255,220,120,1)', .5);
  put(gg, K.logsF, mk(960, 940, 1.8), { shadow: .6 }); put(gg, K.fireP, mul(Tm(960, 925), S(1.5 * fa, 1.5 * fl)), { shadow: 0 }); put(gg, K.fireP2, mul(Tm(960, 925), S(1.3 * fa, 1.3 * fl)), { shadow: 0 });
  put(gg, K.log, mk(600, 905, 1.2), { shadow: .6 }); put(gg, K.log, mk(1320, 905, 1.2), { shadow: .6 });
  trav(gg, t, 620, 940, 1.0, 1, { cast: K.tvIn, pose: { ...poseIdle(ts), ...SIT }, expr: 'smile' }); trav(gg, t, 1300, 940, 1.0, -1, { cast: K.tvW, pose: { ...poseIdle(ts, { k: 2 }), ...SIT }, expr: 'smile', pack: false, hat: false });
  embers(gg, t, 960, 880); smokeCol(gg, 960, 860, t, 3, { n: 5, rise: 380, s: 1.3, a: .25, sp: .12, drift: 70 });
  const eyes = [[220, 640], [420, 560], [1500, 600], [1720, 700], [1120, 540], [780, 520], [90, 760], [1860, 580], [1350, 470], [560, 690], [1620, 520], [300, 480], [980, 470], [1790, 840]];
  eyes.forEach(([x, y], i) => eyesAt(gg, t, x, y, 1.0 + (i % 3) * .2, 101.4 + i * .65, { a: .95 }));
  wash(gg, .14, '2,6,20');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#03060f'; g.fillRect(0, 0, W, H); g.translate(960, 760); g.scale(z, z); g.translate(-960, -760); g.drawImage(SCc, 0, 0); g.restore();
  tg(g, 'PAY ATTENTION', 480, 190, t, T.attention, 2.4, { size: 52 }); tg(g, 'STAY HUMBLE', 1450, 190, t, T.humble, 2.4, { size: 52, rot: .02 }); tg(g, 'RESPECT THE PLACES THAT SUSTAIN US', 960, 300, t, T.respect, 3.8, { size: 48 });
  const e = ssd(t, T.end, T.end + 1.4); if (e > .01) { word(g, 'THE GUARDIANS', 92, '#efe2c0', 960, 380, t, T.end, { gap: .05, shadow: 1.6, alpha: e * (1 - ssd(t, 114.4, 116)) }); word(g, 'OF THE WOODS', 92, '#efe2c0', 960, 490, t, T.end + .4, { gap: .05, shadow: 1.6, alpha: e * (1 - ssd(t, 114.4, 116)) }); }
}
