function shadowIn(g, M, win, u) {      // a dark shape crossing a lit window, seen from outside
  g.save(); g.setTransform(...M); g.beginPath(); g.rect(win.x - win.w / 2, win.y - win.h / 2, win.w, win.h); g.clip();
  const x = win.x + lerp(-win.w * .7, win.w * .7, u); g.fillStyle = '#0b0e24'; g.beginPath(); g.arc(x, win.y - 6, 14, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 30, win.y + win.h); g.quadraticCurveTo(x - 28, win.y + 12, x, win.y + 8); g.quadraticCurveTo(x + 28, win.y + 12, x + 30, win.y + win.h); g.fill(); g.restore();
}
const chimneyPos = (x, s) => [x + 130 * s, FY - 422 * s];
function sceneMarch(g, t) {
  const C = cam(540, 1090, 1 + .06 * ssd(t, 49.4, 58)); farmBG(g, C, t, { moon: false });
  const M = farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? 0 : .9 + .1 * Math.sin(st(t) * 5 + i) });
  const cp = ap(M, [130, -422]); smokeCol(g, cp[0], cp[1], t, 2, { n: 5, rise: 200, s: 1.2, a: .45, sp: .2, drift: 40 });
  word(g, 'MARCH 31', 150, PAL.red, 540, 110, t, T.mar, { gap: .07, shadow: 1.6 }); word(g, '1922', 240, '#efe2c0', 540, 270, t, T.mar + .9, { gap: .1, shadow: 1.6 });
  tag(g, 'NO ONE NOTICED', 540, 1060, t, T.noone, { size: 52 });
  drawSnow(g, t, W, H, 1, C);
}
function sceneNormal(g, t) {
  const C = cam(560, 1080, 1.0); farmBG(g, C, t);
  const up = ssd(t, T.smoke - .4, T.smoke + 1.2), M = farmAt(g, C, t, { s: 1.4, x: 400, y: 1340, lit: i => i === 2 ? 0 : .9 + .1 * Math.sin(st(t) * 5 + i) });
  put(g, K.barn, mul(C, mk(880, 1350, 1.15)), { shadow: 1 });
  const bob = Math.sin(st(t) * 5) * 3; put(g, K.cow, mul(C, mk(900, 1480 + bob, -1.25)), { shadow: 1.1 });
  [[1000, 1470], [770, 1500]].forEach(([x, y], i) => put(g, K.straw, mul(C, mk(x, y, .8 + .1 * i)), { shadow: .8 }));
  const cp = ap(M, [130, -422]); smokeCol(g, cp[0] - 0, cp[1], t, 1, { n: 6, rise: 260, s: 1.2, a: .25 + .45 * up, sp: .18 + .2 * up, drift: 50 });
  const w0 = K.farm.wins[0], wu = seg(t, T.still + .4, T.still + 2.4); if (wu > 0 && wu < 1) { const MM = mul(C, mk(400, 1340, 1.4)); shadowIn(g, MM, w0, wu); }
  tag(g, 'LOOKED NORMAL', 300, 330, t, T.normal, { size: 50 }); tag(g, 'SMOKE', 820, 560, t, T.smoke, { size: 46, to: cp });
  tag(g, 'ANIMALS FED', 780, 1010, t, T.fed, { size: 46, to: ap(mul(C, mk(900, 1480, -1.25)), [0, -90]) });
  tag(g, 'STILL LIVING THERE?', 440, 640, t, T.still, { size: 40, to: ap(mul(C, mk(400, 1340, 1.4)), [w0.x, w0.y]) });
  drawSnow(g, t, W, H, 1, C);
}
function sceneDead(g, t) {
  const C = cam(540, 1060 - 60 * ssd(t, 70.4, 73.6), 1.0 + .12 * ssd(t, 70.4, 73.6)); farmBG(g, C, t);
  const out = i => 1 - ssd(t, T.dark + i * .25, T.dark + .9 + i * .25);
  const M = farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? 0 : .9 * out(i) });
  const cp = ap(M, [130, -422]); smokeCol(g, cp[0], cp[1], t, 1, { n: 5, rise: 220, s: 1.2, a: .45 * (1 - ssd(t, T.dark, T.dark + 1.2)), sp: .2 });
  drawSnow(g, t, W, H, 1, C); wash(g, .25 + .5 * ssd(t, T.dark, 73.4), '0,0,10');
}
function sceneNeigh(g, t) {
  const C = cam(540, 1180, .95); farmBG(g, C, t);
  const door = ssd(t, T.door, T.door + .8), M = farmAt(g, C, t, { s: 1.2, y: 1330, lit: () => 0, doorCol: door > .01 ? '#2a1620' : INK });
  const ts = st(t), P = [[200, 2060], [470, 1520]], who = [['pMan', 0], ['pWom', .5], ['pMan', 1.0]];
  who.forEach(([k, d], i) => {
    const p = eo(seg(t, T.neigh - .8 + d * .5, T.door - .4)), x = lerp(P[0][0], P[1][0], p) + (i - 1) * 110 * (1 - p * .4), y = lerp(P[0][1], P[1][1], p) - i * 24, sc = lerp(1.9, 1.15, p) * (1 - i * .04), mv = p < .98;
    const pose = mv ? { ...poseWalk(ts + d, { hz: .75, amp: .7 }), head: -.05 } : (i === 0 && t > T.door ? { ...poseIdle(ts), sF: F(2.1), eF: F(1.9), head: .1, lean: -.08 } : poseIdle(ts, { k: i }));
    const r = drawFigure(g, K[k], mul(C, mk(x, y, -sc)), { ...pose, sB: F(1.3), eB: F(.6) }, { shadow: 1.1, expr: 'smile' });
    const lp = [r.hand[0] + 6, r.hand[1] + 6]; glow(lp[0], lp[1], 260 * sc / 1.5, 'rgba(255,190,90,1)', .55, g); put(g, K.lantern, mk(lp[0], lp[1] + 14, 1.1 * sc / 1.6), { shadow: .6 });
  });
  tag(g, 'DAYS LATER', 540, 230, t, T.days2, { size: 64 }); tag(g, 'NEIGHBORS', 300, 380, t, T.neigh, { size: 48 });
  drawSnow(g, t, W, H, 1, C); wash(g, .12, '0,0,14');
}
function sceneSix(g, t) {
  bg(g, 'ink'); const xs = [250, 540, 830], ys = [760, 1200];
  const cand = [0, 1, 2, 3, 4, 5].map(i => ({ x: xs[i % 3], y: ys[i < 3 ? 0 : 1], s: i === 5 ? 1.25 : 1.5 }));
  cand.forEach((c, i) => {
    let on = 1, d = null; if (i === 5) { d = dropIn(t, T.maidC, 700); if (!d) return; on = ssd(t, T.maidC + .4, T.maidC + .7); } else on = ssd(t, T.candles[i], T.candles[i] + .25);
    const sn = 1 - ssd(t, T.snuff[i], T.snuff[i] + .25), f = on * sn, y = c.y + (d ? d.dy : 0);
    glow(c.x, y - 150 * c.s, 280, 'rgba(255,170,70,1)', .5 * f * flick(t, i));
    put(g, K.candle, mk(c.x, y, c.s), { shadow: 1.2 });
    if (f > .02) put(g, K.cflame, mul(Tm(c.x, y - 150 * c.s), mul(R(Math.sin(st(t) * 13 + i) * .05), S(c.s * .95 * f * flick(t, i), c.s * 1.05 * f * flick(t, i)))), { shadow: 0 });
    if (t > T.snuff[i]) smokeCol(g, c.x, y - 150 * c.s - 10, t - T.snuff[i] + 1, i, { n: 4, rise: 200, s: .8, a: .4 * (1 - ssd(t, T.snuff[i] + 1.2, T.snuff[i] + 2.4)), sp: .5 });
    if (d) puffBurst(g, c.x, y + 20, t, T.maidC + .22, { r: 90, n: 5, s: .7, warm: 1 });
  });
  tag(g, 'SIX RESIDENTS', 540, 250, t, T.six, { size: 62 }); tag(g, 'NEWLY ARRIVED MAID', 540, 1380, t, T.maidC + .5, { size: 40 });
  wash(g, .6 * ssd(t, 86.9, 87.5), '0,0,6');
}
function sceneUnsolved(g, t) {
  bg(g, 'ink'); glow(540, 900, 1100, 'rgba(90,40,70,1)', .3); const ts = st(t);
  [[520, T.susp, 'SUSPECTS'], [1010, T.mot, 'POSSIBLE MOTIVES']].forEach(([y, t0, lab], i) => {
    const d = dropIn(t, t0 - .3, 700); if (!d) return; put(g, K.cardL, mul(Tm(540, y + d.dy), S(.88)), { shadow: 1.4 }); puffBurst(g, 540, y + 170, t, t0 - .3 + .22, { r: 150, n: 7, s: .9, warm: 1, spread: .5 });
    for (let k = 0; k < 3; k++) { const x = 300 + k * 240, q = st(t - t0 - .5 - k * .35); if (i === 0) drawFigure(g, [K.pMan, K.pWom, K.pMan][k], mul(Tm(x, y + 150 + d.dy), S(-(k === 1 ? -1 : 1) * .95, .95)), { ...poseIdle(ts, { k }) }, { shadow: 0, filter: 'brightness(0)', alpha: Math.min(1, Math.max(0, q * 4)) });
      else { const kk = [K.coin, K.key, K.news][k]; put(g, kk, mul(Tm(x, y + 10 + d.dy), mul(R(-.1 + k * .1), S([2.4, .8, .42][k]))), { shadow: 1, alpha: Math.min(1, Math.max(0, q * 4)) }); }
      if (q >= 0) { const s = q < .09 ? 1.25 : 1, p = tm('?', 120, 800, '#efe2c0', 5 + k); put(g, p, [s, 0, 0, s, x - p.w / 2 + 50, y - 110 + d.dy], { shadow: 1.2 }); } }
    tag(g, lab, 540, y - 245, t, t0, { size: 46 });
  });
  const mg = ssd(t, 90.0, 93.6), mx = 540 + 260 * Math.sin(mg * 7), my = lerp(560, 1010, mg) + 30 * Math.cos(mg * 9); if (t > T.mot && t < T.stamp) put(g, X.magnifier(), mk(mx, my, 1.6, .3), { shadow: 1.2 });
  const su = t - T.stamp; if (su > 0) { const k = su < .15 ? lerp(2.2, 1.25, su / .15) : 1.25, sh = shakeOf(t, T.stamp + .12, 16, .5); put(g, stampPiece('UNSOLVED', 'NO ONE CONVICTED'), mul(Tm(540 + sh, 1330 + sh * .6), mul(R(-.07), S(k))), { shadow: 1.4 }); if (su < .3) wash(g, .5 * (1 - su / .3), '255,240,220'); }
}
function sceneCentury(g, t) {
  const C = cam(540, 1060, .95 - .05 * ssd(t, 96.3, 102)); farmBG(g, C, t, { moon: false });
  farmAt(g, C, t, { s: 1.5, lit: () => 0 });
  drawSnow(g, t, W, H, 0, C); drawSnow(g, t, W, H, 1, C); drawSnow(g, t, W, H, 2, C);
  word(g, '100+', 270, '#efe2c0', 540, 80, t, T.hundred, { gap: .1, shadow: 1.6 }); word(g, 'YEARS', 150, PAL.red, 540, 370, t, T.hundred + .5, { gap: .09, shadow: 1.6 });
  tag(g, 'STILL UNSOLVED', 540, 1050, t, T.unsolved, { size: 64, rot: -.04 }); wash(g, .15, '0,0,14');
}
function sceneStranger(g, t) {
  const C = cam(540, 1150, .95); farmBG(g, C, t); farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? 0 : 1 });
  const ts = st(t), p = eo(seg(t, 102.8, 105.9)), x = lerp(1180, 640, p), a = 1 - ssd(t, T.cross + .6, T.cross + 1.2);
  drawFigure(g, K.pMan, mul(C, mk(x, 1480, -1.75)), p < .99 ? { ...poseWalk(ts, { hz: .85, amp: .7 }), lean: .06 } : poseIdle(ts), { shadow: 0, filter: 'brightness(0)', alpha: a });
  if (t > T.cross) { const sh = shakeOf(t, T.cross, 10, .4); put(g, K.slash, mul(C, mk(x + sh, 1330, 2.8)), { shadow: 1.2, alpha: ssd(t, T.cross, T.cross + .15) }); }
  tag(g, 'A STRANGER?', 540, 230, t, T.stranger, { size: 62 }); drawSnow(g, t, W, H, 1, C);
}
function sceneHiding(g, t) {
  bg(g, 'ink'); const zz = .9 + .03 * ssd(t, 107.4, 117), M = mul(Tm(540, 960 - 30 * zz), S(zz)), rv = ssd(t, T.reveal, T.reveal + 1.0), ls = st(t) - T.listen;
  cutaway(g, M, t, { lamp: 1, inside: (gg, MM) => {
    family(gg, MM, t, {}); creeper(gg, MM, t, { a: rv, eyes: ssd(t, T.already - .4, T.already + .4) });
    put(gg, K.clock, mul(MM, mk(-262, 120, .58)), { shadow: .6 }); { const sp = t > T.learn ? (t - T.learn) * 7 : 0; put(gg, K.hand, mul(MM, mul(Tm(-262, 120), mul(R(sp), S(.5)))), { shadow: 0 }); put(gg, K.hand, mul(MM, mul(Tm(-262, 120), mul(R(sp * 12), S(.36)))), { shadow: 0 }); }
  } });
  if (ls > 0) { const a = ap(M, [0, 290]), b = ap(M, [150, -150]); arcs(g, a[0], a[1], t, T.listen, { n: 3, r: 200, a0: -2.3, a1: -.8, sp: .9 }); arcs(g, b[0], b[1], t, T.listen + .3, { n: 2, r: 90, a0: 1.9, a1: 3.6, sp: .9 }); }
  tag(g, 'ALREADY INSIDE', 540, 220, t, T.already, { size: 56 }); tag(g, 'LISTENING', 280, 640, t, T.listen, { size: 46 }); tag(g, 'LEARNING ROUTINES', 330, 370, t, T.learn, { size: 40, rot: -.03 });
  const wd = ssd(t, T.wait, T.wait + .7); word(g, 'WAITING', 150, '#efe2c0', 540, 700, t, T.wait, { gap: .09, shadow: 1.6 });
  wash(g, .5 * ssd(t, T.wait, 117.1), '0,0,8');
}
function sceneCeiling(g, t) {
  bg(g, 'ink'); for (let i = 0; i < 11; i++) put(g, K.plank, mul(Tm(540, 90 + i * 188), S(1, .95)), { shadow: .7, alpha: .8 + .2 * (i % 2) });
  const op = ssd(t, T.hatch, T.hatch + 5.5), hM = mul(Tm(540, 800), mul(R(.012 * Math.sin(st(t) * .9) + .03 * op), S(1.8)));
  put(g, K.hatch, hM, { shadow: 1.3 });
  g.save(); g.setTransform(...mul(Tm(540, 800), S(1.8))); g.fillStyle = '#04050f'; g.fillRect(-140, 134 - 4, 280, 4 + 26 * op); g.restore();
  const ey = ssd(t, T.eyes2, T.eyes2 + .5) * ((t % 2.8) > 2.65 ? .1 : 1); glow(480, 1000, 52, 'rgba(255,170,60,1)', .95 * ey); glow(600, 1000, 52, 'rgba(255,170,60,1)', .95 * ey);
  motes(g, t, 300, 900, 480, 500, 14, '200,200,225', .45 * op);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const vg = g.createRadialGradient(540, 960, 200, 540, 960, 1100); vg.addColorStop(0, 'rgba(0,0,10,0)'); vg.addColorStop(1, 'rgba(0,0,10,.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  wash(g, ssd(t, T.black, T.black + .4), '0,0,0');
}
