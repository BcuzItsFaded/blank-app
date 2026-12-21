// El Nahual — the eight scenes (dressed stickman edition). Same beats and timings as the first cut.
function lite(k) {
  if (k === 'moon')  { AMB = 'rgba(8,12,44,.28)';  RIMC = 'rgba(150,172,255,.85)'; RIMX = -1; WARM = null }
  if (k === 'dusk')  { AMB = 'rgba(70,24,48,.22)'; RIMC = 'rgba(255,176,96,.9)';   RIMX = -1; WARM = null }
  if (k === 'lamp')  { AMB = 'rgba(14,8,22,.30)';  RIMC = 'rgba(255,170,90,.85)';  RIMX = 1;  WARM = null }
  if (k === 'day')   { AMB = 'rgba(110,125,160,.12)'; RIMC = 'rgba(255,255,255,.45)'; RIMX = -1; WARM = null }
  if (k === 'dark')  { AMB = 'rgba(4,6,22,.5)';   RIMC = 'rgba(130,150,230,.7)';   RIMX = -1; WARM = null }
}
function ridge(y0, amp, col, seed, k = .004, base = H) { g.fillStyle = col; g.beginPath(); g.moveTo(-60, base); for (let x = -60; x <= W + 60; x += 20) g.lineTo(x, y0 + nz(x * k + seed) * amp); g.lineTo(W + 60, base); g.fill() }
function plaster(y0, y1, c0, c1, seed = 1) {   // interior wall: gradient, stains, cracks
  g.fillStyle = lg(0, y0, 0, y1, [[0, c0], [1, c1]]); g.fillRect(-60, y0, W + 120, y1 - y0); const R = rng(seed);
  for (let i = 0; i < 14; i++) { glow(R() * W, y0 + R() * (y1 - y0), 120 + R() * 220, 'rgba(0,0,0,A)', .12) }
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { let x = R() * W, y = y0 + R() * (y1 - y0) * .6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - .5) * 40; y += 20 + R() * 30; g.lineTo(x, y) } g.stroke() } }
function tiles(y, c0 = '#120c10', c1 = '#07060a') {   // terracotta floor in perspective
  g.fillStyle = lg(0, y, 0, H, [[0, c0], [1, c1]]); g.fillRect(-60, y, W + 120, H - y + 60); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3;
  for (let r = 0; r < 7; r++) { const yy = y + Math.pow(r / 7, 1.6) * (H - y); g.beginPath(); g.moveTo(-60, yy); g.lineTo(W + 60, yy); g.stroke() }
  for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(540 + k * 70, y); g.lineTo(540 + k * 190, H); g.stroke() } }
function beams(y, n = 5) { for (let i = 0; i < n; i++) { const yy = 40 + i * y / n; g.fillStyle = '#1b110e'; g.fillRect(-20, yy, W + 40, 38); g.fillStyle = 'rgba(255,200,140,.05)'; g.fillRect(-20, yy, W + 40, 6) } }
function ofrenda(x, gy, t, s = 1, lit = 1) {   // little home altar: shelf, photo, marigolds, candles, crucifix
  g.save(); g.translate(x, gy); g.scale(s, s);
  g.fillStyle = '#2a1810'; g.fillRect(-150, -330, 300, 20); g.fillRect(-170, -190, 340, 20); g.fillRect(-140, -310, 12, 120); g.fillRect(128, -310, 12, 120); g.fillRect(-150, -170, 12, 170); g.fillRect(138, -170, 12, 170);
  g.fillStyle = '#4a2c1e'; g.fillRect(-60, -420, 120, 90); g.fillStyle = '#2b2c40'; g.fillRect(-52, -412, 104, 74); g.fillStyle = '#c4a178'; g.beginPath(); g.arc(0, -382, 16, 0, 7); g.fill(); g.fillStyle = '#41454d'; g.fillRect(-20, -366, 40, 28);
  crucifix(-100, -370, .8); for (const [cx, cy] of [[-110, -334], [-70, -334], [80, -334], [118, -334], [-120, -194], [0, -194], [110, -194]]) { g.fillStyle = '#eadfc4'; g.fillRect(cx - 5, cy - 34, 10, 34); if (lit) { const fl = Math.sin(t * 22 + cx) * 2; g.save(); g.globalCompositeOperation = 'lighter'; glow(cx, cy - 44, 52, 'rgba(255,170,60,A)', .5); g.restore(); g.fillStyle = '#ffb840'; g.beginPath(); g.ellipse(cx + fl * .3, cy - 44, 5, 10, 0, 0, 7); g.fill() } }
  g.fillStyle = '#d98a1a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(-150 + i * 27, -196 - (i % 2) * 6, 11, 0, 7); g.fill() } g.fillStyle = '#e8b030'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-120 + i * 30, -334 - (i % 2) * 4, 8, 0, 7); g.fill() }
  g.restore() }
function chair(x, gy, s = 1, col = '#1a100c') { g.save(); g.translate(x, gy); g.scale(s, s); g.fillStyle = col; g.fillRect(-34, -110, 68, 14); g.fillRect(-34, -110, 8, 110); g.fillRect(26, -110, 8, 110); g.fillRect(-34, -250, 8, 140); g.fillRect(-34, -250, 60, 10); g.fillRect(-34, -190, 60, 8); g.restore() }
function table(x, gy, s = 1) { g.save(); g.translate(x, gy); g.scale(s, s); g.fillStyle = '#1f130e'; g.fillRect(-150, -150, 300, 20); g.fillRect(-136, -130, 16, 130); g.fillRect(120, -130, 16, 130); g.fillStyle = 'rgba(255,200,140,.06)'; g.fillRect(-150, -150, 300, 4); g.fillStyle = '#6b2a2a'; g.fillRect(-90, -154, 180, 6); g.restore() }
function grassFg(t, y = 1920, n = 26, col = '#020306', h = 280) { g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const gx = i * (W / n * 1.04) + hh(i) * 30, ph = Math.sin(t * 1.6 + i) * 14; g.beginPath(); g.moveTo(gx, y); g.quadraticCurveTo(gx + ph * .5, y - h * .55, gx + ph, y - h + hh(i + 9) * h * .35); g.stroke() } }
function marigolds(x, gy, n = 6, s = 1) { for (let i = 0; i < n; i++) { const px = x + (i - n / 2) * 22 * s + hh(i + x) * 10, h_ = (30 + hh(i + 3) * 40) * s; g.strokeStyle = '#0f2a1a'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(px, gy); g.lineTo(px + 2, gy - h_); g.stroke(); g.fillStyle = i % 2 ? '#d98a1a' : '#e8a82a'; g.beginPath(); g.arc(px + 2, gy - h_, 9 * s, 0, 7); g.fill() } }

// =============================================================== 1  WARNING  0 – 15
SCN.warning = (t, u) => {
  if (t < T.push + .6) {
    lite('moon'); const z = 1 + .09 * seg(t, 0, T.push); g.save(); g.translate(540, 1150); g.scale(z, z); g.translate(-540, -1150);
    sky(t, 1300, '#010208', '#0a1330', '#1a2a58', { cy: 360 }); stars(t, 1050, 150); moon(760, 520, 150);
    ridge(1030, 100, '#0a1230', 2.3, .003); ridge(1130, 70, '#080e24', 7.1, .005);
    // the village on its hill
    g.fillStyle = '#070a16'; g.beginPath(); g.moveTo(-50, 1300); g.quadraticCurveTo(300, 1150, 640, 1250); g.quadraticCurveTo(900, 1300, 1130, 1210); g.lineTo(1130, 1500); g.lineTo(-50, 1500); g.fill();
    church(700, 1250, .55);
    for (const [hx, hw, hh_, li] of [[560, 70, 52, 0], [790, 64, 50, 0], [860, 88, 60, 1], [940, 62, 46, 0], [980, 74, 54, 1]]) adobe(hx, 1262 - (hx > 780 ? (hx - 780) * .1 : 0), hw, hh_, { lit: li, win: [0], wall: '#0b0e1e', tile: '#120a14', doorX: 0 });
    g.strokeStyle = 'rgba(20,28,60,.9)'; g.lineWidth = 1; // the path up the hill
    g.fillStyle = '#10172e'; g.beginPath(); g.moveTo(420, 1500); g.quadraticCurveTo(520, 1380, 640, 1282); g.lineTo(676, 1284); g.quadraticCurveTo(640, 1400, 820, 1500); g.fill();
    ground(1380, '#030409', '#080d1c'); tree(190, 1420, 1.5, 21, t); tree(980, 1400, 1.1, 22, t); agave(380, 1480, 1.1, t); cactus(900, 1470, .8);
    // the far villager who is not one
    const k = ez(t, T.far_twist, T.far_twist + 1.4), vx = lerp(330, 560, seg(t, 0.8, T.far_twist)) + (k > 0 ? (t - T.far_twist) * 120 * k : 0), vis = 1 - ez(t, T.far_twist + 3, T.far_twist + 4.2);
    if (vis > 0) { if (k < .2) { const G = gait(t * 5.2, .42); man(vx, 1396, { outfit: 'vilM2', s: .72, ...G, alpha: vis, eyes: 0, sil: .78, shadow: 0 }) } else beast(vx, 1396, { s: .62, up: 1 - k, tw: k < 1 ? 1 : 0, ph: t * 14, walk: k, alpha: vis, t, eye: k }) }
    fog(t, 1330, 300, .3, 1); motes(t, 26, .35, '170,190,255', 700, 1500, .6);
    for (let i = 0; i < 5; i++) { const e = ez(t, T.eyes1 + i * .55, T.eyes1 + i * .55 + .3) * (1 - ez(t, T.eyes1 + 5 + i * .3, T.eyes1 + 5.6 + i * .3)); if (e > 0) eyes([160, 420, 700, 900, 560][i], [1520, 1590, 1560, 1500, 1640][i], [1, 1.2, .9, 1, 1.3][i], e, { open: Math.abs(Math.sin(t * 2 + i)) > .1 ? 1 : .1 }) }
    g.restore(); grassFg(t, 1920, 28, '#020306', 330);
  }
  if (t >= T.push - .4) {   // the village square: figures in their doorways, one with the wrong shadow
    const a = ez(t, T.push - .4, T.push + .6); g.save(); g.globalAlpha = a; lite('lamp'); AMB = 'rgba(10,12,40,.34)'; RIMC = 'rgba(255,175,100,.8)';
    const zc = 1 + .05 * seg(t, T.push, T.push + 6); g.translate(540, 1100); g.scale(zc, zc); g.translate(-540, -1100);
    sky(t, 1400, '#010208', '#070d24', '#0e1838', { clouds: 0 }); stars(t, 800, 90); moon(780, 463, 150); ridge(1010, 80, '#070b1e', 4.4, .004);
    const base = 1380; church(560, 1150, .9);
    adobe(160, base, 340, 560, { lit: 0, win: [.0], wall: '#15152c', tile: '#1c0e18' }); adobe(900, base, 380, 620, { lit: 1, win: [-.22], wall: '#1b1a30', tile: '#1c0e18', doorX: .18 * 380 });
    papel(t, 600, 80, 520, 6); papel(t, 700, 560, 760, 3);
    ground(base, '#02030a', '#0a0f22'); cobbles(base + 10, .25);
    const lx = 540, ly = 760; WARM = { x: lx, y: ly, r: 640, a: .30 }; g.save(); g.globalCompositeOperation = 'lighter'; glow(lx, ly, 640, 'rgba(255,170,60,A)', .26); g.restore(); lamp(lx, base, base - ly, t);
    const vl = [[165, 2.15, 'vilM', 0], [370, 1.85, 'vilW', 1], [735, 2.05, 'vilM2', 2], [950, 1.9, 'vilW2', 3]];
    vl.forEach(([vx, s, of, i]) => { const dx = vx - lx, shl = dx * 1.5, wr = i === 2 && t > T.shadow_dog;
      g.save(); g.globalAlpha = .55 * a; g.fillStyle = '#000'; g.beginPath(); g.ellipse(vx + shl * .8, base + 40, 40 + Math.abs(shl) * .25, 14, 0, 0, 7); g.fill();
      if (wr) { const k = ez(t, T.shadow_dog, T.shadow_dog + .5); g.globalAlpha = k * .95; g.save(); g.translate(vx + (dx > 0 ? 220 : -220), base + 40); g.scale(dx > 0 ? 1 : -1, .35); g.scale(2, 2); beastShadow(); g.restore() } g.restore();
      const pulse = Math.pow(Math.max(0, Math.sin(t * .55 + i * 2.3)), 8), wr2 = i === 2 && t > T.shadow_dog + .8, kk = i === 2 ? ez(t, T.shadow_dog + .8, T.shadow_dog + 2.2) : 0;
      const gz = Math.sin(t * .45 + i * 1.7) * .8 * (1 - kk), shift = Math.sin(t * .6 + i * 1.9) * .05;
      man(vx, base, { outfit: of, s, seed: i, eyes: 1, mouth: wr2 ? 1 : (i === 3 ? 1 : 4), look: wr2 ? 0 : gz, brow: 0, flip: dx > 0 ? -1 : 1,
        la: [.06 - (i % 2 ? 0 : pulse * 2.1), .05 - (i % 2 ? 0 : pulse * 1.2)], ra: [-.06 - (i === 1 ? pulse * .5 : 0), -.05 - (i === 1 ? pulse * 2.3 : 0)],
        ll: [.05 + shift, .05 + shift], rl: [-.05 + shift, -.05 + shift], lean: shift * .35 * (1 - kk), tilt: wr2 ? kk * .22 : Math.sin(t * .5 + i) * .06, idle: 1.6, amb: 'rgba(8,10,36,.46)' }) });
    fog(t, 1400, 260, .22, 2); motes(t, 22, .3, '255,200,140', 600, 1400, .5); g.restore();
  }
};

// =============================================================== 2  ARRIVAL  15.15 – 33.04
SCN.arrival = (t, u) => {
  const t2 = S.vo.find(v => v.id === 'N04').t - .1;
  if (t < t2) {    // dusk: the family reaches the grandmother's house
    lite('dusk'); const walk = ez(t, 16.0, 21.5), fx = lerp(-200, 380, walk), moving = walk > 0 && walk < 1, ph = t * 6.4;
    const cz = 1 + .04 * seg(t, 15.2, 21); g.save(); g.translate(540, 1200); g.scale(cz, cz); g.translate(-540, -1200);
    sky(t, 1380, '#0b0620', '#4a1d3d', '#e89a45', { cy: 420, cc: 'rgba(120,40,70,A)', ca: .22 });
    g.fillStyle = '#e7a85a'; g.beginPath(); g.arc(150, 1230, 78, 0, 7); g.fill(); glow(150, 1230, 420, 'rgba(255,150,60,A)', .5);
    ridge(1190, 70, '#2a1030', 3.3, .004); ridge(1290, 50, '#1a0a1c', 8.8, .006);
    adobe(760, 1400, 560, 600, { lit: 1, win: [-.3, .3], wall: '#3a1a22', tile: '#4a1c20', doorX: 0, shut: '#1f3a30' }); papel(t, 700, 480, 1040, 8);
    ground(1400, '#07040a', '#17090e'); g.fillStyle = 'rgba(232,154,69,.10)'; g.beginPath(); g.moveTo(140, 1500); g.lineTo(640, 1410); g.lineTo(700, 1410); g.lineTo(780, 1500); g.fill();
    tree(70, 1420, 1.7, 5, t, '#08040a'); agave(960, 1480, 1.2, t); marigolds(330, 1470, 8); marigolds(700, 1465, 6); fog(t, 1430, 220, .16, 3);
    const gt = i => (moving ? gait(ph + i * .7, .46) : {}), still = k => (walk >= 1 ? { ra: [-.05, -.02], la: [.05, .03], ll: [.04, .05], rl: [-.04, -.04] } : {});
    WARM = { x: 760, y: 1250, r: 760, a: .22, c: '255,150,60' };
    man(fx, 1450, { outfit: 'dad', s: 2.05, seed: 1, ...gt(0), mouth: 1, ...(walk >= 1 ? still() : {}) });
    man(fx + 150, 1452, { outfit: 'mom', s: 2.0, seed: 2, ...gt(1), mouth: 1, ...(walk >= 1 ? still() : {}) });
    const dg = moving ? gait(ph + 2, .5) : {}; man(fx + 275, 1456, { outfit: 'daniel', s: 1.45, seed: 3, ...dg, mouth: 1, look: .6, ...(walk >= 1 ? { ra: [-.1, -.1], la: [-1.15, -.5] } : (moving ? { la: [dg.la[0], .6] } : {})) });
    const gx = 940, wv = ez(t, 19.5, 20.6); man(gx, 1450, { outfit: 'grandma', s: 1.95, seed: 4, flip: -1, ra: [-2.55 + Math.sin(t * 6) * .35 * wv, -2.7], la: [.1, .08], eyes: 1, mouth: 1, brow: 0, tilt: .05 * wv });
    g.restore();
  } else {         // indoors: grandma bolts every shutter
    lite('lamp'); const pan = lerp(0, 2, ez(t, T.lock1 - .5, T.lock3 + .3)), wallx = -pan * 540;
    plaster(0, 1480, '#241420', '#150b10', 4); beams(560, 5); g.save(); g.translate(wallx, 0);
    for (let i = 0; i < 3; i++) { const wx = 540 + i * 1080 * .6, tl = [T.lock1, T.lock2, T.lock3][i], closed = ez(t, tl - .35, tl);
      g.fillStyle = '#1b0f0c'; g.fillRect(wx - 224, 410, 448, 660); g.beginPath(); g.fillStyle = '#10163a'; g.rect(wx - 200, 430, 400, 620); g.fill(); g.save(); g.beginPath(); g.rect(wx - 200, 430, 400, 620); g.clip(); g.fillStyle = lg(0, 430, 0, 1050, [[0, '#18266a'], [1, '#0b1030']]); g.fillRect(wx - 200, 430, 400, 620); moonLite(wx, 560, 1 - closed * .9); stars(t, 0, 0);
      const sh = 200 * closed; g.fillStyle = '#3a2314'; g.fillRect(wx - 200, 430, sh, 620); g.fillRect(wx + 200 - sh, 430, sh, 620); g.strokeStyle = '#150b06'; g.lineWidth = 6; for (let k = 1; k < 5; k++) { for (const sd_ of [-1, 1]) { const xx = wx + sd_ * 200 - sd_ * k * 40 * closed; g.beginPath(); g.moveTo(xx, 430); g.lineTo(xx, 1050); g.stroke() } }
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(wx - 200, 430, sh, 8); g.restore();
      g.strokeStyle = '#7a5530'; g.lineWidth = 14; g.strokeRect(wx - 212, 422, 424, 636); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(wx - 224, 410, 448, 660);
      if (closed > .95) { const bar = ez(t, tl - .05, tl + .1); g.fillStyle = '#a58455'; g.fillRect(wx - 250, 730 - 15, 500 * bar, 30); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(wx - 250, 730 + 12, 500 * bar, 5) }
      const wk0 = wx + 170; if (i < 2) { crucifix(wx + 330, 500, .9) } }
    ofrenda(1520, 1480, t, 1.1, 1); g.restore();
    tiles(1480, '#2a1710', '#100808');
    const gprog = ez(t, T.lock1 - 1.5, T.lock3), gxx = lerp(230, 1010, gprog) + wallx, wk = (gprog > 0 && gprog < 1) ? gait(t * 5.6, .34) : {};
    WARM = { x: gxx, y: 1100, r: 900, a: .22 };
    if (t < T.whisper - .4) man(gxx, 1480, { outfit: 'grandma', s: 2.15, ...wk, la: wk.la || [-.4, -.1], ra: gprog > 0 && gprog < 1 ? [-2.0 - Math.sin(t * 5.6) * .3, -2.3] : [-.2, -.1], eyes: 1, mouth: 4, tilt: .04, brow: 1 });
    if (t >= T.whisper - .4) {    // close: grandma leans in beside Daniel under one lamp
      const k = ez(t, T.whisper - .4, T.whisper + .3), lampA = .5 + .12 * Math.sin(t * 9) + .06 * Math.sin(t * 23);
      g.save(); g.globalAlpha = k; plaster(0, 1480, '#1a0e14', '#0c0608', 9); beams(500, 4); tiles(1480, '#241008', '#0a0505'); g.save(); g.globalCompositeOperation = 'lighter'; glow(540, 900, 1000, 'rgba(255,150,50,A)', lampA * .6); g.restore();
      ofrenda(150, 1480, t, .9, 1);
      man(925, 1290, { outfit: 'grandma', s: 5.4, flip: -1, sil: 1, alpha: .42 * k, shadow: 0, mouth: 4, lean: .02, rimc: 'rgba(0,0,0,0)' }); g.globalAlpha = k;
      const dg = ez(t, T.stare + .2, T.stare + 1.2); if (dg > 0) { g.globalAlpha = .75 * dg; g.save(); g.translate(560, 920); g.scale(-2.6, 2.6); beastShadow(); g.restore() } g.globalAlpha = k;
      WARM = { x: 540, y: 1000, r: 900, a: .30 };
      const lau = ez(t, T.laugh, T.laugh + .2), sh = Math.sin(t * 22) * 7 * lau * (1 - ez(t, T.stare, T.stare + .3));
      man(330, 1450, { outfit: 'daniel', s: 3.4, eyes: lau > .5 ? 1 : 2, mouth: lau > .3 ? 3 : 4, flip: 1, lean: .04 + sh * .01, lift: Math.abs(sh), la: [.2, .1], ra: [-.2, -.1], look: 1, mo: .7 + .3 * Math.sin(t * 20), brow: lau > .3 ? -1 : 1, shadow: 0 });
      const gl = t > T.laugh, near = 1 - lau * .12;
      const tk = talk('G01'); man(740, 1450, { outfit: 'grandma', s: 3.5, flip: -1, eyes: gl ? 2 : 1, mouth: gl ? 4 : (tk > 0 ? 3 : 5), mo: .12 + tk * .55, lean: gl ? 0 : .12 * near, la: [.1, .05], ra: [-.1, -.05], look: -1, brow: gl ? 1 : 1, shadow: 0 });
      g.restore();
    }
  }
};
function moonLite(cx, cy, a) { moon(cx + 40, cy + 20, 90, a) }

// =============================================================== 3  ANIMAL  33.04 – 51.53 — the bedroom at midnight
SCN.animal = (t, u) => {
  lite('dark'); const wx = 540, wy = 760, push = 1 + .22 * ez(t, T.scratch, T.mouth + 1.5);
  g.save(); g.translate(540, 900); g.scale(push, push); g.translate(-540, -900);
  plaster(-300, 1500, '#0a0c1c', '#0b0d1c', 12); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-300, 1300, W + 600, 300);
  // window: arched wooden frame, curtains
  g.fillStyle = '#2a1a12'; g.fillRect(wx - 246, wy - 346, 492, 692); g.fillStyle = '#10183a'; g.fillRect(wx - 220, wy - 320, 440, 640); g.fillStyle = lg(0, wy - 330, 0, wy + 330, [[0, '#17255a'], [1, '#0b1030']]); g.fillRect(wx - 220, wy - 320, 440, 640); moon(wx + 90, wy - 190, 70, .9); stars(t, 0, 0);
  g.save(); g.beginPath(); g.rect(wx - 220, wy - 320, 440, 640); g.clip(); tree(wx - 190, wy + 320, .9, 41, t, '#03040a'); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(110,140,255,.08)'; g.beginPath(); g.moveTo(wx - 220, wy + 320); g.lineTo(wx + 220, wy + 320); g.lineTo(wx + 640, 1500); g.lineTo(wx - 300, 1500); g.fill(); g.restore();
  // the dog at the glass
  const dg = ez(t, T.dogwin, T.dogwin + .4), ey = ez(t, T.dogwin - .8, T.dogwin - .6) * (1 - dg);
  if (ey > 0) eyes(wx, wy + 60, 1.3, ey * (Math.floor(t * 12) % 7 ? 1 : .2));
  if (dg > 0) { const rise = lerp(260, 0, ez(t, T.dogwin, T.dogwin + 1.1)); g.save(); g.beginPath(); g.rect(wx - 220, wy - 320, 440, 640); g.clip(); g.translate(0, rise);
    faceFront(wx, wy + 110, 1.0 * (1 + .05 * Math.sin(t * 3)), { dog: 1, jaw: ez(t, T.mouth, T.mouth + 1.2), smile: 0, eye: ez(t, T.yelloweyes, T.yelloweyes + .2), alpha: dg }); g.restore();
    if (t > T.mvoice) for (let k = 0; k < 3; k++) { const p = fr((t - T.mvoice) * .9 + k / 3), r = 80 + p * 420; g.strokeStyle = `rgba(255,210,40,${(1 - p) * .5})`; g.lineWidth = 4; g.beginPath(); g.arc(wx, wy + 150, r, -2.5, -.64); g.stroke() } }
  // frame bars + glass sheen + scratches
  g.strokeStyle = '#1c110b'; g.lineWidth = 18; g.strokeRect(wx - 230, wy - 330, 460, 660); g.beginPath(); g.moveTo(wx, wy - 330); g.lineTo(wx, wy + 330); g.moveTo(wx - 230, wy); g.lineTo(wx + 230, wy); g.stroke();
  g.fillStyle = 'rgba(180,200,255,.05)'; g.beginPath(); g.moveTo(wx - 220, wy - 320); g.lineTo(wx - 60, wy - 320); g.lineTo(wx - 220, wy - 120); g.fill();
  g.strokeStyle = 'rgba(235,240,255,.75)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const ti = T.scratch + i * .55 + (i > 5 ? .4 : 0); if (t < ti) break; const p = ez(t, ti, ti + .18), x0 = wx - 150 + hh(i) * 300, y0 = wy - 220 + hh(i + 4) * 120; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x0 + k * 14, y0); g.lineTo(x0 + k * 14 - 12 + hh(i + k) * 10, y0 + 200 * p); g.stroke() } }
  // curtains stir
  const cw = Math.sin(t * .9) * 6; g.fillStyle = '#3a1a2a'; for (const sd_ of [-1, 1]) { g.beginPath(); g.moveTo(wx + sd_ * 250, wy - 370); g.lineTo(wx + sd_ * (140 + cw * sd_ * .5), wy - 370); g.quadraticCurveTo(wx + sd_ * (170 + cw), wy, wx + sd_ * (130 + cw), wy + 390); g.lineTo(wx + sd_ * 300, wy + 390); g.lineTo(wx + sd_ * 300, wy - 370); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(wx + sd_ * (180 + k * 34), wy - 370); g.quadraticCurveTo(wx + sd_ * (186 + k * 30 + cw), wy, wx + sd_ * (170 + k * 36), wy + 390); g.stroke() } }
  g.fillStyle = '#2a1a12'; g.fillRect(wx - 300, wy - 376, 600, 14);
  tiles(1500, '#0d0b18', '#05060d'); g.fillStyle = '#4a2030'; g.fillRect(60, 1536, 620, 10); for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#7a3a2a' : '#2a4a6a'; g.fillRect(60 + k * 52, 1546, 40, 120); }
  // bed (wood frame, patchwork quilt) + Daniel
  const bx0 = 190, by = 1500, wake = ez(t, T.scratch + .5, T.scratch + 1.2), sit = ez(t, T.dogwin - 1, T.dogwin);
  g.fillStyle = '#2a1810'; g.fillRect(bx0 - 210, by - 130, 790, 130); g.fillRect(bx0 - 230, by - 300, 40, 300); g.fillStyle = '#10142a'; g.fillRect(bx0 - 190, by - 150, 760, 40);
  g.fillStyle = '#e8e0cc'; g.globalAlpha = .75; g.beginPath(); g.roundRect(bx0 - 160, by - 232, 170, 74, 30); g.fill(); g.globalAlpha = 1;
  const quilt = () => { g.fillStyle = '#1a2152'; g.beginPath(); g.roundRect(bx0 - 120, by - 254, 640, 112, 46); g.fill(); g.save(); g.clip(); const cols = ['#3a4a8a', '#7a3a4a', '#3a6a5a', '#8a6a3a']; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { g.fillStyle = cols[(i + j) % 4]; g.globalAlpha = .45; g.fillRect(bx0 - 120 + i * 54, by - 254 + j * 40, 52, 38) } g.restore() };
  if (sit < .5) { g.save(); g.translate(bx0 - 70, by - 258); g.fillStyle = SKIN[0]; g.beginPath(); g.ellipse(0, 0, 50, 52, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.moveTo(-50, 4); g.quadraticCurveTo(-54, -58, 0, -56); g.quadraticCurveTo(54, -58, 50, 4); g.quadraticCurveTo(30, -26, 0, -22); g.quadraticCurveTo(-30, -26, -50, 4); g.fill();
    g.strokeStyle = '#3a1612'; g.lineWidth = 4; if (wake < .15) { g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(-18, 9, -9, 4); g.moveTo(9, 4); g.quadraticCurveTo(18, 9, 26, 4); g.stroke(); g.beginPath(); g.arc(0, 26, 6, .3, 2.8); g.stroke() } else { for (const d of [-1, 1]) { g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(d * 18, 4, 9, 0, 7); g.fill(); g.fillStyle = '#17110d'; g.beginPath(); g.arc(d * 18 + 3, 5, 4.4, 0, 7); g.fill() } g.beginPath(); g.moveTo(-8, 28); g.lineTo(8, 28); g.stroke() }
    g.restore(); quilt() }
  else { quilt(); const sb = spring(t, T.dogwin - 1, 7, 6); man(bx0 + 40, by - 190, { outfit: 'pajama', s: 1.5, plant: 0, lean: .1 * sb, eyes: 2, mouth: 3, la: [-.3, .6], ra: [.5, .9], look: 1, tilt: .1, ll: [1.45, 1.45], rl: [1.45, 1.5], mo: .8, brow: 1, shadow: 0 });
    g.save(); g.beginPath(); g.roundRect(bx0 - 20, by - 236, 560, 118, 46); g.fillStyle = '#1a2152'; g.fill(); g.clip(); const cols = ['#3a4a8a', '#7a3a4a', '#3a6a5a', '#8a6a3a']; for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) { g.fillStyle = cols[(i + j) % 4]; g.globalAlpha = .45; g.fillRect(bx0 - 20 + i * 54, by - 236 + j * 40, 52, 38) } g.restore() }
  g.restore();
};

// =============================================================== 4  MORPH  51.53 – 66.4 — through the window: the yard
SCN.morph = (t, u) => {
  lite('moon'); const zi = ez(t, T.smile - 1.2, T.smile), z = 1 + .12 * ez(t, T.legs - 1, T.rise) + 2.4 * zi;
  g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  sky(t, 1300, '#02030a', '#0a1430', '#142252', { cy: 300 }); stars(t, 900, 100); moon(820, 330, 120); ridge(1090, 60, '#070b1e', 2.2, .005);
  adobe(130, 1290, 330, 520, { lit: 0, win: [.0], wall: '#161a34', tile: '#1c0e18' }); g.fillStyle = '#0a0c14'; for (let x = 330; x < 1100; x += 74) { g.fillRect(x, 1190, 12, 110); g.beginPath(); g.moveTo(x - 2, 1190); g.lineTo(x + 6, 1168); g.lineTo(x + 14, 1190); g.fill() } g.fillRect(320, 1220, 800, 8);
  ground(1280, '#020309', '#0b1224'); fog(t, 1300, 300, .22, 2); tree(990, 1360, 1.2, 33, t); marigolds(250, 1420, 7, 1.3); marigolds(850, 1450, 7, 1.4); leaves(t, 9, 700, 1500);
  const tw = (t > T.legs && t < T.rise + 1.4) ? Math.min(1, ez(t, T.legs, T.legs + .5)) : 0, snap = (t > T.legs && t < T.spine + 1.5), up = ez(t, T.rise, T.rise + 2.2), stretch = ez(t, T.spine, T.rise);
  const bx_ = 540 + (snap ? Math.sin(t * 38) * 4 * tw : 0);
  if (zi < .9) beast(bx_, 1360, { s: 1.75, up, tw: tw * (1 - up * .7), stretch, jaw: 0, t, eye: 1 });
  if (zi > 0) { g.save(); g.globalAlpha = zi; g.fillStyle = '#000'; g.fillRect(-200, -200, W + 400, H + 400); g.restore() }
  g.restore();
  if (zi > 0) { const k = ez(t, T.smile - .5, T.smile + 1.5); g.save(); g.globalAlpha = zi; g.fillStyle = BLK; g.fillRect(0, 0, W, H); faceFront(540, 800, 1.9 + .25 * k, { dog: 0, smile: ez(t, T.smile, T.smile + .35), eye: ez(t, T.smile - 1.3, T.smile - .7), alpha: 1 }); g.restore() }
  if (zi < .6) { g.strokeStyle = '#150d08'; g.lineWidth = 140; g.strokeRect(-30, -30, W + 60, H + 60); g.lineWidth = 26; g.beginPath(); g.moveTo(540, 0); g.lineTo(540, H); g.moveTo(0, 820); g.lineTo(W, 820); g.stroke(); g.strokeStyle = 'rgba(255,220,180,.06)'; g.lineWidth = 6; g.strokeRect(70, 70, W - 140, H - 140) }
};

// =============================================================== 5  SECRET  66.4 – 87.89
SCN.secret = (t, u) => {
  const kn = [T.knock1, T.knock2, T.knock3];
  if (t < T.nahual - .6) {   // grandma bursts in with a candle and pulls Daniel away
    lite('dark'); plaster(0, 1500, '#0a0c1c', '#0c0e1e', 21); tiles(1500, '#0d0b18', '#05060d');
    g.fillStyle = '#2a1a12'; g.fillRect(88, 420, 304, 520); g.fillStyle = lg(0, 440, 0, 920, [[0, '#17255a'], [1, '#0b1030']]); g.fillRect(104, 436, 272, 488); moon(280, 560, 46, .9); g.strokeStyle = '#1c110b'; g.lineWidth = 12; g.beginPath(); g.moveTo(240, 436); g.lineTo(240, 924); g.moveTo(104, 680); g.lineTo(376, 680); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(110,140,255,.07)'; g.beginPath(); g.moveTo(104, 924); g.lineTo(376, 924); g.lineTo(640, 1500); g.lineTo(-60, 1500); g.fill(); g.restore();
    g.fillStyle = '#2a1810'; g.fillRect(-40, 1360, 340, 140); g.fillStyle = '#1a2152'; g.beginPath(); g.roundRect(-40, 1310, 330, 90, 30); g.fill();
    g.fillStyle = '#1a0e0a'; g.fillRect(770, 630, 280, 870); g.fillStyle = '#05060d'; g.fillRect(790, 650, 240, 850); g.strokeStyle = 'rgba(150,170,255,.3)'; g.lineWidth = 4; g.strokeRect(790, 650, 240, 850);
    const ru = ez(t, T.rush, T.rush + 1.6), gxp = lerp(1180, 520, ru), pull = ez(t, T.pull, T.pull + 1.4), runp = ru > 0 && ru < 1;
    const dx = lerp(520, -260, pull), gx2 = lerp(gxp, 160, pull), mv = (runp || (pull > 0 && pull < 1));
    g.save(); g.globalCompositeOperation = 'lighter'; glow(gx2 - 40, 1230, 560, 'rgba(255,170,60,A)', .38 + .08 * Math.sin(t * 17)); g.restore(); WARM = { x: gx2 - 40, y: 1230, r: 620, a: .35 };
    const gd = mv ? gait(t * 9, .55, 1) : {};
    man(dx, 1500, { outfit: 'pajama', s: 1.8, lean: .1, eyes: 2, mouth: 3, la: [1.2, 1.2], ra: [-.3, -.2], ll: pull > 0 ? gd.ll : [.1, .1], rl: pull > 0 ? gd.rl : [-.1, -.1], look: -1, flip: pull > 0 ? -1 : 1, mo: .8, brow: 1, lift: pull > 0 && pull < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0 });
    const hands = man(gx2, 1500, { outfit: 'grandma', s: 2.0, flip: -1, lean: -.14, ...(mv ? { ll: gd.ll, rl: gd.rl } : {}), la: [-1.5, -1.1], ra: [-.8, -1.0], eyes: 2, mouth: 4, brow: 1, lift: mv ? Math.abs(Math.sin(t * 9)) * 8 : 0 });
    const [lh] = hands; candle(gx2 - lh[0] * 2.0, 1500 + lh[1] * 2.0 + 6, t, .8);
  } else {     // the front room: whisper, knocks, the father's voice
    lite('lamp'); plaster(0, 1500, '#160c10', '#0b0709', 31); beams(380, 3); tiles(1500, '#1f100a', '#080505');
    const heart = Math.pow(Math.max(0, Math.sin(t * 7.3)), 12) * ez(t, T.knock1 - 1.2, T.knock1);
    ofrenda(900, 1500, t, 1.0, 1);
    const dsh = kn.reduce((a, k) => a + shakeAt(t, k, 14, .5), 0), dw = 330, dh = 780, dx0 = 540 - dw / 2 - 80, dy0 = 1500 - dh;
    g.save(); g.translate(dsh, 0); g.fillStyle = '#1a0e0a'; g.fillRect(dx0 - 20, dy0 - 20, dw + 40, dh + 20); g.fillStyle = '#2a170f'; g.fillRect(dx0, dy0, dw, dh); g.strokeStyle = '#120a06'; g.lineWidth = 6; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(dx0 + k * dw / 4, dy0); g.lineTo(dx0 + k * dw / 4, 1500); g.stroke() } g.strokeRect(dx0, dy0, dw, dh);
    g.fillStyle = '#4a3a20'; for (let k = 0; k < 3; k++) for (const yy of [dy0 + 120, dy0 + 420, dy0 + 680]) { g.beginPath(); g.arc(dx0 + 24 + k * 140, yy, 4, 0, 7); g.fill() }
    g.fillStyle = '#6a5636'; g.beginPath(); g.arc(dx0 + dw - 40, dy0 + 420, 15, 0, 7); g.fill(); g.fillStyle = '#7a6a48'; g.fillRect(dx0 + dw - 56, dy0 + 414, 34, 6); g.restore();
    const fa = ez(t, T.father - .2, T.father + .3); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(150,170,255,${.35 * fa})`; g.fillRect(dx0 + 4, 1490, dw - 8, 10); glow(dx0 + dw / 2, 1500, 260, 'rgba(150,170,255,A)', .25 * fa); g.restore(); g.fillStyle = '#000'; if (fa > 0) { g.fillRect(dx0 + 90, 1488, 44, 12); g.fillRect(dx0 + 190, 1488, 44, 12) }
    const turn = ez(t, T.father + 1.0, T.father + 2.2); if (turn > 0) { g.strokeStyle = 'rgba(255,210,40,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(dx0 + dw - 40, dy0 + 420, 22, 0, 7 * turn); g.stroke() }
    const fl = .5 + .1 * Math.sin(t * 18) + .06 * Math.sin(t * 31); g.save(); g.globalCompositeOperation = 'lighter'; glow(300, 1340, 760, 'rgba(255,150,40,A)', .4 * fl); g.restore(); WARM = { x: 300, y: 1300, r: 760, a: .38 * fl };
    const sp = T.nahual < t && t < T.nahual + 5.3 ? 1 : 0, mm = sp && Math.floor(t * 6) % 2;
    const gh = man(330, 1510, { outfit: 'grandma', s: 2.6, eyes: 2, mouth: talk('G02') > 0 ? 3 : 4, mo: .12 + talk('G02') * .6, lean: .1 * (1 - ez(t, T.knock1 - .3, T.knock1)), look: 1, ra: [-.6, -.3], la: [.1, .1], brow: 1 });
    man(130, 1520, { outfit: 'daniel', s: 1.5, eyes: 2, mouth: 3, lean: .05, look: 1, la: [.15, .1], ra: [-.15, -.1], lift: heart * 6, mo: .5, brow: 1 });
    g.save(); g.fillStyle = `rgba(0,0,0,${heart * .35})`; g.fillRect(0, 0, W, H); g.restore();
    const hv = Math.pow(Math.max(0, Math.sin(t * 7.3)), 10) * ez(t, T.knock1 - 1.4, T.knock1); if (hv > 0) { const q = g.createRadialGradient(540, 960, 400, 540, 960, 1100); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(120,0,16,${.55 * hv})`); g.fillStyle = q; g.fillRect(0, 0, W, H) }
  }
};

// =============================================================== 6  INSIDE  87.89 – 101.06
SCN.inside = (t, u) => {
  lite('lamp'); const dark = t >= T.dark && t < T.lights, flickOut = ez(t, T.drop, T.dark);
  plaster(0, 1500, '#140d14', '#0d0a12', 41); g.fillStyle = '#0d0a12'; g.fillRect(0, 0, W, 520); beams(520, 5); g.fillStyle = lg(0, 0, 0, 560, [[0, 'rgba(90,110,200,.0)'], [1, 'rgba(90,110,200,.12)']]); g.fillRect(0, 0, W, 560);
  tiles(1500, '#1c100c', '#07060a'); g.fillStyle = '#0c0910'; g.fillRect(380, 1000, 320, 500); ofrenda(150, 1500, t, 1.05, t < T.dark || t >= T.lights); table(850, 1500, 1.0); chair(640, 1500, 1.2);
  const cr = ez(t, T.crawl, T.crawl + 6.5), cx = lerp(-240, 1320, cr), cph = t * 6;
  if (cr > 0 && cr < 1) { const cy = 330; g.save(); g.translate(cx, cy); g.scale(1.35, 1.35); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, col] of [[26, RIM], [18, BLK]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(-130, 0); g.lineTo(150, 6); g.stroke();
      for (let k = 0; k < 4; k++) { const sx = [-110, -60, 90, 130][k], sd = Math.sin(cph + k * 1.6), px = sx + sd * 40 + (k > 1 ? 26 : -26), kx = sx + (k > 1 ? 70 : -70) + sd * 20; g.beginPath(); g.moveTo(sx, 0); g.lineTo(kx, 70 + Math.abs(sd) * 30); g.lineTo(px + (k > 1 ? 60 : -60), 150); g.stroke() }
      g.beginPath(); g.moveTo(150, 6); g.lineTo(220, 40 + Math.sin(cph) * 10); g.stroke() }
    g.fillStyle = BLK; g.beginPath(); g.arc(232, 50 + Math.sin(cph) * 10, 36, 0, 7); g.fill(); g.restore(); eyes(cx + 232 * 1.35, cy + (62 + Math.sin(cph) * 10) * 1.35, 1.1, 1, { gap: 14 }); }
  const drop = ez(t, T.drop, T.drop + .5), gone = t >= T.lights, dpose = ez(t, T.crawl, T.crawl + 1.2);
  const dk = t < T.drop ? .5 - .08 * Math.sin(t * 5) : (t < T.dark ? .72 + .28 * flickOut : (t < T.lights ? 1 : .55 * (1 - ez(t, T.lights, T.lights + .5)) + .42));
  g.fillStyle = `rgba(0,0,4,${dk})`; g.fillRect(0, 0, W, H);
  const lampA = (!dark) ? (t < T.drop ? .3 + .05 * Math.sin(t * 18) : .3 * (1 - flickOut)) : 0;
  if (lampA > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(340, 1230, 760, 'rgba(255,150,40,A)', lampA); g.restore() }
  WARM = { x: 340, y: 1250, r: 700, a: dark ? 0 : .16 }; const fam = `rgba(0,0,6,${Math.min(.8, dk * .85)})`;
  if (!dark) {
    if (!gone) { const gx = 330, cl = man(gx, 1500, { outfit: 'grandma', s: 2.3, eyes: 2, mouth: t > T.drop ? 3 : 4, lean: .05, tilt: -.1 * dpose, la: [-.9 + drop * .9, -1.1 + drop * 1.0], ra: [-.1, -.05], look: -1, mo: 1, brow: 1, amb: fam });
      const hx = gx + cl[0][0] * 2.3, hy = 1500 + cl[0][1] * 2.3; if (drop < 1) candle(hx, hy + 4, t, .8); else { const fy = lerp(hy, 1500, Math.min(1, (t - T.drop - .5) / .3)); candle(hx, fy, t, .8, 0) } }
    man(700, 1500, { outfit: 'daniel', s: 2.0, eyes: 2, mouth: 3, look: -1, tilt: -.18 * dpose, la: [.5 * dpose, .3], ra: [-.5 * dpose, -.3], lean: -.06 * dpose, mo: .6, brow: 1, amb: fam });
  }
  if (gone) { g.save(); g.globalCompositeOperation = 'lighter'; glow(560, 1420, 700, 'rgba(255,150,40,A)', .22 + .05 * Math.sin(t * 21)); g.restore(); g.save(); g.translate(500, 1490); g.rotate(1.45); g.fillStyle = '#efe4c8'; g.fillRect(-7, -50, 14, 50); g.restore(); g.fillStyle = '#ffcf5a'; g.beginPath(); g.ellipse(460 + Math.sin(t * 20) * 3, 1480, 14, 8, 0, 0, 7); g.fill(); g.fillStyle = '#4a3020'; g.beginPath(); g.ellipse(520, 1496, 24, 6, 0, 0, 7); g.fill() }
};

// =============================================================== 7  ESCAPE  101.06 – 117.83 — the village square
SCN.escape = (t, u) => {
  lite('moon'); const sh = shakeAt(t, T.twist, 6, 1.2); g.save(); g.translate(sh, 0);
  sky(t, 1400, '#01020a', '#070d24', '#0e1736'); stars(t, 800, 100); moon(850, 300, 110); ridge(1050, 70, '#070b1e', 6.6, .005);
  const base = 1390; church(540, base - 80, 1.15);
  [[80, 250, 520, 0], [330, 230, 440, 1], [800, 250, 470, 0], [1010, 240, 520, 1]].forEach(([x, w, h, i]) => adobe(x, base - 90 + (i % 2) * 40, w, h, { lit: 0, win: [.0], wall: i ? '#151a34' : '#191833', tile: '#1c0e18', door: '#030308' }));
  papel(t, 500, 100, 540, 7); papel(t, 580, 560, 1040, 7); ground(base - 20, '#02030a', '#0a1020'); cobbles(base, .3); fog(t, 1340, 280, .2, 1); lamp(540, base - 20, 560, t, 0);
  const kinds = ['dog', 'cat', 'goat', 'dog', 'cat', 'dog', 'goat'], pos = [[110, 1440, 1.6, 'vilM'], [320, 1380, 1.3, 'vilW'], [560, 1450, 1.7, 'vilM2'], [800, 1390, 1.3, 'vilW2'], [980, 1440, 1.6, 'vilM3'], [200, 1500, 1.9, 'vilW'], [880, 1500, 1.9, 'vilM']];
  pos.forEach(([vx0, vy, s, of], i) => {
    const e0 = T.emerge + i * .55, em = ez(t, e0, e0 + .9), glw = ez(t, T.glow, T.glow + .6), tw0 = T.twist + i * .18, k = ez(t, tw0, tw0 + 1.6), ci = ez(t, T.circle, T.circle + 2.4);
    if (em <= 0) return; const x = vx0 * (1 - ci * .12) + 540 * ci * .12, stepIn = em < 1 ? gait(t * 5 + i, .22) : {};
    if (k < .05) man(x, vy, { outfit: of, s, seed: i, eyes: glw > .1 ? 3 : 1, mouth: 4, alpha: em, ...stepIn, la: [.08, .05], ra: [-.08, -.05], flip: x < 540 ? 1 : -1, sil: .72 - .4 * glw, look: x < 540 ? .6 : -.6 });
    else beast(x, vy, { s: s * .75, up: 1 - k, tw: k < 1 ? 1 : 0, kind: kinds[i], flip: x < 540 ? 1 : -1, ph: t * 5 + i, walk: k > .9 ? .4 : 0, alpha: em, t, eye: Math.max(glw, k) }) });
  const rn = ez(t, T.run, T.run + 2.4), dxp = lerp(-120, 540, rn), running = rn > 0 && rn < 1, stop = rn >= 1, look = stop ? Math.sin(t * .9) * .6 : 0, rg = running ? gait(t * 13, .7, 1) : {};
  man(dxp, 1500, { outfit: 'daniel', s: 1.4, lean: stop ? 0 : .2, ...(running ? rg : { ll: [.05, .05], rl: [-.05, -.05] }), ...(stop ? { la: [-2.4, -2.6], ra: [.4, .3] } : {}), eyes: 2, mouth: 3, look, lift: running ? Math.abs(Math.sin(t * 13)) * 8 : 0, mo: .9, brow: 1, seed: 9 });
  g.restore();
  const v = ez(t, T.circle, T.circle + 2.5); if (v > 0) { const q = g.createRadialGradient(540, 1000, 300, 540, 1000, 1000); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(0,0,0,${.7 * v})`); g.fillStyle = q; g.fillRect(0, 0, W, H) }
};

// =============================================================== 8  TWIST  117.83 – end
SCN.twist = (t, u) => {
  if (t < T.night - .4) {   // morning: Daniel comes home, the neighbours watch
    lite('day'); sky(t, 1380, '#27324f', '#8d97ad', '#e8dfcf', { cc: 'rgba(255,255,255,A)', ca: .10, cy: 400 }); g.fillStyle = '#f6ecd4'; g.beginPath(); g.arc(240, 1000, 84, 0, 7); g.fill(); glow(240, 1000, 440, 'rgba(255,232,190,A)', .45);
    ridge(1130, 60, '#7d869c', 1.7, .004, 1400); ridge(1220, 40, '#677088', 9.1, .006, 1400);
    adobe(790, 1380, 520, 580, { lit: 0, win: [-.3, .3], wall: '#b79a78', tile: '#8a3f2a', door: '#5a3a24', shut: '#3a6a5a', glass: '#2a3550' }); papel(t, 640, 560, 1040, 7);
    ground(1380, '#6f6a62', '#8c867a'); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 1380, W, 10); cobbles(1385, .12);
    const wk = ez(t, T.morning + 1, T.still - .2), px = lerp(-140, 480, wk), walking = wk > 0 && wk < 1, wg = walking ? gait(t * 5.4, .34) : {};
    man(px, 1475, { outfit: 'daniel', s: 1.85, amb: 'rgba(120,130,160,.1)', ...wg, ...(walking ? {} : { la: [.1, .1], ra: [-.1, -.1] }), mouth: 4, eyes: 1, look: .6, seed: 5, lean: .05 });
    for (const [nx, fl, of] of [[730, -1, 'neighW'], [880, -1, 'neighM']]) { const ang = clamp((px - nx) / 600, -.7, .5); man(nx, 1455, { outfit: of, s: 1.55, flip: fl, tilt: ang * .3, look: ang * 1.8, eyes: 2, mouth: 5, la: [.1, .1], ra: [-.1, -.1], brow: 1, seed: nx }) }
    if (t > T.still - .3) { const k = ez(t, T.still - .3, T.still + .5); g.save(); g.globalAlpha = k; g.fillStyle = lg(0, 0, 0, H, [[0, '#d8d2c4'], [1, '#b8b2a2']]); g.fillRect(0, 0, W, H); plaster(0, 1560, '#cfc8b6', '#b4ad9a', 3);
      man(540, 1700, { outfit: 'daniel', s: 5.2, amb: 'rgba(120,130,160,.08)', eyes: 2, mouth: 4, look: Math.sin(t * .5) * .3, la: [.1, .1], ra: [-.1, -.1], shadow: 0, brow: 1, seed: 7 }); const ey = ez(t, T.night - 1.6, T.night - 1.2); if (ey > 0) { g.globalAlpha = ey * .7; eyes(540, 1700 - 5.2 * 256 - 12, 2.3, 1, { gap: 14, glowA: .3 }) } g.restore() }
  } else {    // that night: every window has a dog in it
    lite('moon'); sky(t, 1500, '#01020a', '#070d24', '#0c1432'); stars(t, 700, 80); moon(860, 260, 90);
    const cam = lerp(0, -120, ez(t, T.night, T.name)); g.save(); g.translate(cam, 0); ridge(1010, 60, '#070b1e', 3.1, .005);
    for (let i = 0; i < 3; i++) { const bx0 = 260 + i * 560, bh = 560 + (i % 2) * 40; g.fillStyle = '#0a0c1c'; g.fillRect(bx0 - 230, 1380 - bh, 460, bh); g.fillStyle = '#12091a'; g.beginPath(); g.moveTo(bx0 - 250, 1380 - bh); g.lineTo(bx0 - 210, 1380 - bh - 56); g.lineTo(bx0 + 210, 1380 - bh - 56); g.lineTo(bx0 + 250, 1380 - bh); g.fill(); g.fillStyle = 'rgba(150,170,255,.07)'; g.fillRect(bx0 - 230, 1380 - bh, 9, bh);
      g.fillStyle = '#120a0e'; g.beginPath(); g.moveTo(bx0 - 36, 1380); g.lineTo(bx0 - 36, 1380 - 150); g.quadraticCurveTo(bx0, 1380 - 190, bx0 + 36, 1380 - 150); g.lineTo(bx0 + 36, 1380); g.fill();
      for (const [wx, wy_] of [[-90, 1380 - bh + 120], [90, 1380 - bh + 120], [-90, 1380 - bh + 330], [90, 1380 - bh + 330]]) { const idx = i * 4 + (wx < 0 ? 0 : 1) + (wy_ > 1000 ? 2 : 0), on = ez(t, T.night + .3 + idx * .55, T.night + .6 + idx * .55), isHome = i === 1 && wx > 0 && wy_ < 1000;
        g.fillStyle = '#26324f'; g.fillRect(bx0 + wx - 55, wy_, 110, 120); g.strokeStyle = '#04050a'; g.lineWidth = 8; g.strokeRect(bx0 + wx - 55, wy_, 110, 120); g.fillStyle = '#2a1a10'; g.fillRect(bx0 + wx - 73, wy_ - 2, 14, 124); g.fillRect(bx0 + wx + 59, wy_ - 2, 14, 124);
        if (on > 0 && !isHome) { g.save(); g.beginPath(); g.rect(bx0 + wx - 55, wy_, 110, 120); g.clip(); g.fillStyle = BLK; g.beginPath(); g.ellipse(bx0 + wx, wy_ + 120, 40, 52 * on, 0, 0, 7); g.fill(); eyes(bx0 + wx, wy_ + 76, .5, on); g.restore() } } }
    g.restore(); ground(1380, '#02030a', '#080e1e'); cobbles(1385, .2); fog(t, 1400, 260, .22, 3); lamp(100, 1380, 520, t, 1);
    const fin = ez(t, T.name - 1.8, T.name);
    if (fin > 0) { g.save(); g.globalAlpha = fin; g.fillStyle = '#030409'; g.fillRect(0, 0, W, H); const zz = 1 + .3 * ez(t, T.name, T.jump); g.translate(540, 900); g.scale(zz, zz); g.translate(-540, -900);
      g.fillStyle = '#2a1a12'; g.fillRect(230, 360, 620, 800); g.fillStyle = '#10183a'; g.fillRect(270, 400, 540, 720); moon(640, 560, 60, .8); g.strokeStyle = '#1c110b'; g.lineWidth = 20; g.strokeRect(250, 380, 580, 760); g.beginPath(); g.moveTo(540, 380); g.lineTo(540, 1140); g.moveTo(250, 760); g.lineTo(830, 760); g.stroke();
      const dw = ez(t, T.name - .6, T.name + .4); g.save(); g.beginPath(); g.rect(270, 400, 540, 720); g.clip(); faceFront(540, 1010 - 60 * (1 - dw), .95, { dog: 1, jaw: (.2 + .2 * Math.abs(Math.sin(t * 5))) * ez(t, T.name, T.name + 1.8), smile: 0, eye: dw, alpha: dw }); g.restore(); g.restore() }
  }
  const jz = ez(t, T.jump, T.jump + .12), out = t >= T.black;
  if (jz > 0 && !out) { g.save(); g.fillStyle = BLK; g.fillRect(0, 0, W, H); const k = 1 + 1.6 * jz + .15 * Math.sin(t * 60); faceFront(540 + Math.sin(t * 80) * 8, 900, 1.3 * k, { dog: 0, smile: 1, jaw: 0, eye: 1 }); g.fillStyle = `rgba(255,255,255,${flashAt(t, T.jump, .22, .9)})`; g.fillRect(0, 0, W, H); g.restore() }
  if (out) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H) }
};
