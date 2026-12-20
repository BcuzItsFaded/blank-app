// ---------------- scenes ----------------
const tg = (gg, text, x, y, t, t0, dur, o) => { if (t < t0 + dur) tag(gg, text, x, y, t, t0, o); };
function barnAt(gg, C, x, y) { gg.save(); gg.setTransform(...mul(C, Tm(x, y))); gg.fillStyle = '#05060f'; gg.fillRect(-90, -430, 180, 130); gg.fillRect(-200, -250, 400, 240); gg.restore(); put(gg, K.barnWall, mul(C, mk(x, y, 1)), { shadow: 1 }); }
const lerpA = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2] ?? 0, b[2] ?? 0, u)];
function pathAim(t, ks) { if (t <= ks[0][0]) return ks[0].slice(1); for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) { const u = eio(seg(t, ks[i][0], ks[i + 1][0])); return lerpA(ks[i].slice(1), ks[i + 1].slice(1), u); } return ks[ks.length - 1].slice(1); }
const kneelPose = ts => ({ ...poseIdle(ts), lean: .55, head: -.3, sF: F(.85), eF: F(.6), sB: F(.55), eB: F(.7), kneeF: .9, kneeB: .85 });
const aimPose = (ts, u) => ({ ...poseIdle(ts), lean: .04, head: .02, sF: F(lerp(.2, 1.45, u)), eF: F(lerp(.3, .12, u)), sB: F(lerp(.1, 1.25, u)), eB: F(lerp(.3, .55, u)) });

function sceneGrass(g, t) {
  bg(g, 'ink'); const walk = ssd(t, 2.2, 3.2), C = hcam(540, 1000, 1 + .05 * ssd(t, 0, 8), t, 1.2, 10 * Math.abs(Math.sin(t * 6.3)) * walk);
  earth(g, C, 880); for (const x of [250, 860]) put(g, K.fence, mul(C, mk(x, 900, 1.0)), { shadow: .6 });
  const ps = []; for (let k = 0; k < 44; k++) ps.push([k, (rnd(k, 1) + t * .055) % 1]); ps.sort((a, b) => a[1] - b[1]);
  for (const [k, p] of ps) { const y = 905 + p * p * 1250, s = .22 + p * 1.9, x = 540 + (rnd(k, 2) - .5) * (400 + p * 2200); put(g, [K.grassA, K.grassB, K.grassC][k % 3], mul(C, mk(x, y, s)), { shadow: .6, alpha: Math.min(1, p * 7) }); }
  const on = ssd(t, 2.4, 3.4), ax = 540 + 34 * Math.sin(t * 1.7), ay = 1060 + 60 * Math.sin(t * 1.1) + 70 * ssd(t, 6.5, 8.4);
  beam.dk = lerp(.995, .935, on); beam(g, t, ax, ay, 380, on);
  const ta = 1 - ssd(t, 4.0, 5.0); if (ta > 0) { word(g, 'THE GOAT', 160, PAL.red, 540, 560, t, T.title, { gap: .09, shadow: 1.6, alpha: ta }); word(g, 'SUCKER', 210, '#efe2c0', 540, 790, t, T.title + .8, { gap: .1, shadow: 1.6, alpha: ta }); }
  tg(g, 'THIRD ONE THIS WEEK', 540, 400, t, T.third, 3.4, { size: 46 });
}
function sceneGoat(g, t) {
  bg(g, 'ink'); const zf = ssd(t, 10.4, 11.9) - ssd(t, 16.0, 17.6), zz = 1 + 1.4 * zf, cx = lerp(540, 300, zf), cy = lerp(1100, 1370, zf);
  const walkB = 8 * Math.abs(Math.sin(t * 5.5)) * (1 - ssd(t, 8.4, 9.6));
  let C = hcam(cx, cy, zz, t, 1.0, walkB); const sk = shakeOf(t, T.screech, 16, .5); C = mul(Tm(sk, sk * .6), C);
  earth(g, C, 880); put(g, K.mesq, mul(C, mk(1010, 1080, .95)), { shadow: .8 });
  put(g, K.fence, mul(C, mk(240, 1000, 1.5)), { shadow: .7 }); put(g, K.fence, mul(C, mk(1130, 1000, 1.5)), { shadow: .7 });
  put(g, K.goat, mul(C, mk(540, 1430, 2.2)), { shadow: 1 });
  const ts = st(Math.min(t, T.screech)), mx = lerp(-260, 190, eio(seg(t, T.mIn, T.kneel))), kn = ssd(t, T.kneel - .4, T.kneel + .4);
  if (t > T.mIn - .3 && zf < .5) { const pose = kn > .5 ? kneelPose(ts) : poseWalk(ts, { hz: .9, amp: .8 }); mateo(g, C, t, mx, 1700, 1.9, 1, { ...pose, head: pose.head - .5 * ssd(t, T.screech, T.screech + .4) }); }
  for (const [x, y, s, k] of [[110, 1560, .9, 0], [930, 1600, 1.1, 1], [640, 1000, .5, 2], [30, 1010, .6, 1]]) put(g, [K.grassA, K.grassB, K.grassC][k], mul(C, mk(x, y, s)), { shadow: .6 });
  const A = ap(C, [540, 1360]), B = ap(C, [300, 1385]);
  const [ax, ay, ar] = pathAim(t, [[8.4, 540, 1000, 360], [9.4, A[0], A[1], 400], [11.0, B[0], B[1], 330], [16.4, B[0], B[1], 380], [17.8, 480, 1360, 420], [T.screech + .6, 500, 1350, 420], [T.snap, 500, 1350, 420], [T.snap + .45, 880, 1010, 380], [25, 880, 1010, 390]]);
  beam.dk = .935; beam(g, t, ax + 6 * Math.sin(t * 9), ay + 6 * Math.sin(t * 7), ar, 1);
  arcs(g, 900, 1030, t, T.screech, { n: 3, r: 260, a0: Math.PI - 1.0, a1: Math.PI + 1.0, sp: .9 });
  tg(g, 'NO BLOOD', 700, 440, t, T.nob, 5.5, { size: 50 }); tg(g, '2 PUNCTURE WOUNDS', 680, 580, t, T.punct, 5, { size: 44, rot: .03 });
}
function sceneMesq(g, t) {
  bg(g, 'ink'); const C = hcam(540, 1050, 1.0 + .04 * ssd(t, 40, 58) - .05 * ssd(t, 62, 70), t, 1.0, 4 * Math.sin(t * 4.2) * ssd(t, 36, 38));
  earth(g, C, 900);
  for (const [x, y, s] of [[230, 1010, .8], [820, 1000, .95], [540, 1030, 1.25]]) put(g, K.mesq, mul(C, mk(x, y, s)), { shadow: .8 });
  const dart = eio(seg(t, T.dart, T.dart + 1.9)), cxp = 560 + 1250 * dart, alive = t < T.vanish ? 1 : 0, ca = ssd(t, 39.8, 41.4), br = Math.sin(t * 4.2), hissJ = shakeOf(t, T.hiss, 8, .6);
  const drawCreature = (x, a, y = 1160) => { const s = 1.05 * (1 + .012 * br), M = mul(C, mk(x, y, s, .01 * br)); put(g, K.chupa, M, { shadow: .9, alpha: a }); const H0 = ap(M, [-150, -74]); put(g, K.chupaHead, mul(Tm(H0[0], H0[1] + 4 * br), mul(R(-.06 + hissJ * .02), S(.6))), { shadow: .9, alpha: a }); return H0; };
  let head = [410, 1080];
  if (alive) { if (t > T.dart) for (let k = 3; k >= 1; k--) drawCreature(560 + 1250 * eio(seg(t - k * .05, T.dart, T.dart + 1.9)), ca * .22 / k); head = drawCreature(cxp, ca); }
  barnAt(g, C, 1560, 1210);
  for (const [x, y, s, k] of [[160, 1330, 1.1, 0], [450, 1400, 1.3, 2], [760, 1340, 1.0, 1], [1010, 1300, 1.2, 0]]) put(g, [K.grassA, K.grassB, K.grassC][k], mul(C, mk(x, y, s)), { shadow: .6 });
  const up = ssd(t, T.gunUp, T.gunUp + 1.0), r0 = mateo(g, C, t, 150, 1800, 2.3, 1, aimPose(st(t), up));
  gunAt(g, [r0.hand[0] + 80, r0.hand[1] - 10], -.08 - .05 * Math.sin(t * 1.3) + .012 * Math.sin(t * 40) * up, 1.35);
  const [ax, ay, ar] = pathAim(t, [[25, 880, 1010, 380], [27, 560, 1040, 380], [35, 560, 1040, 330], [39, 540, 1100, 330], [41.6, 560, 1150, 360], [57, 560, 1130, 360], [T.dart, 600, 1130, 360], [T.dart + 1.2, 1000, 1130, 340], [62.5, 820, 1000, 330], [66, 520, 1060, 380], [70, 300, 1130, 400]]);
  beam.dk = .935; beam(g, t, ax + 8 * Math.sin(t * 8), ay + 7 * Math.sin(t * 6), ar, 1);
  const ea = ssd(t, T.eyes, T.eyes + .5) * (t < T.vanish - .3 ? 1 : 1 - ssd(t, T.vanish - .3, T.vanish));
  if (ea > 0) eyesGlow(g, head[0] - 2, head[1] - 4, 24, 46, .95 * ea * (1 - .7 * ssd(t, T.hiss - .3, T.hiss)), t);
  if (t > T.eyes + 3 && t < T.vanish) smokeCol(g, head[0], head[1] + 30, t, 3, { n: 3, rise: 120, s: .45, a: .3, sp: .5 });
  if (t > T.hiss && t < T.hiss + 1.4) puffBurst(g, head[0], head[1] + 40, t, T.hiss, { r: 120, n: 6, s: .8 });
  tg(g, 'AMBER EYES', 760, 640, t, T.eyes + .4, 6, { size: 46 }); tg(g, 'SPINES', 790, 770, t, T.spines + .5, 6, { size: 46, rot: -.03 }); tg(g, 'TOO FAST', 700, 620, t, T.dart + .5, 2.6, { size: 52 });
}
function sceneBarn(g, t) {
  bg(g, 'ink'); const u = ssd(t, 70, 84.6), C = hcam(540, 1000, 1.35 - .3 * u, t, 1.5, 9 * Math.abs(Math.sin(t * 5.2)));
  earth(g, C, 1130); for (let k = 0; k < 70; k++) { const x = -300 + rnd(k, 5) * 1700, y = 1160 + rnd(k, 6) * 900; put(g, K.stone ??= piece([-14, -10, 14, 10], q => { poly(q, [[-10, 4], [-4, -8], [8, -6], [10, 4]], '#6b6650', 5); }, { ss: 2, col: '#6b6650', seed: 5 }), mul(C, mk(x, y, 1 + rnd(k, 7) * 1.4)), { shadow: .4 }); }
  barnAt(g, C, 540, 1300);
  const dent = t > T.thud ? 26 * Math.exp(-(t - T.thud) * 5) * Math.cos((t - T.thud) * 18) + 8 * ssd(t, T.thud, T.thud + .1) : 0;
  put(g, K.tin, mul(C, mk(230, 680 + dent, .5, -.31)), { shadow: .8 }); put(g, K.tin, mul(C, mk(850, 680 + dent * .8, .5, .31)), { shadow: .8 });
  if (t > T.thud) { const p = ap(C, [540, 650]); puffBurst(g, p[0], p[1], t, T.thud + .05, { r: 150, n: 7, s: 1.0 }); motes(g, t, p[0] - 260, p[1], 520, 600, 26, '210,200,170', .7 * (1 - ssd(t, T.thud + 3, T.thud + 6))); arcs(g, p[0], p[1], t, T.thud, { n: 3, r: 240, a0: -2.8, a1: -.3, sp: 1.2 }); }
  const mx = 250 - 60 * u, ts = st(t), ur = ssd(t, T.aimUp, T.aimUp + .8), pose = { ...aimPose(ts, 1), ...(t < T.back + 3 ? poseWalk(ts, { hz: .7, amp: .5 }) : {}) };
  const aimW = ssd(t, 70.2, 71), p2 = t < T.back + 3 ? { ...poseWalk(ts, { hz: .7, amp: .5 }), sF: F(1.3), eF: F(.2), sB: F(1.1), eB: F(.5) } : aimPose(ts, 1);
  const r0 = mateo(g, C, t, mx, 1860, 1.8, 1, p2, { expr: t > T.thud ? 'scared' : 'determined' });
  gunAt(g, [r0.hand[0] + 80, r0.hand[1] - 10], lerp(-.05, -.95, ur) + .014 * Math.sin(t * 38) * ur, 1.35);
  const [ax, ay, ar] = pathAim(t, [[70, 540, 1160, 380], [78.3, 560, 1040, 380], [78.6, 560, 860, 360], [79.4, 540, 700, 380], [82, 520, 720, 390], [84.6, 560, 760, 380]]);
  beam.dk = .935; beam(g, t, ax + 8 * Math.sin(t * 9), ay + 8 * Math.sin(t * 7), ar, 1);
  tg(g, 'ON THE ROOF', 700, 420, t, T.thud + .4, 4, { size: 52 });
}
function sceneTruck(g, t) {
  const u = t - T.swingToTruck;
  if (t >= T.bang + .0) { // the frame the camera died on, dissolving into static
    const fz = sceneTruckFrame(g, Math.min(t, T.bang - .05)); const a = ssd(t, T.bang + .2, T.bang + 2.4);
    grain(g, t, .25 + .75 * a); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let k = 0; k < 5; k++) { const y = ((t * 700 + k * 410) % (H + 200)) - 100; g.fillStyle = `rgba(255,255,255,${.1 + .12 * (k % 2)})`; g.fillRect(0, y, W, 20 + 40 * rnd(k, Math.floor(t * 24))); } g.restore();
    const fl = 1 - ssd(t, T.bang, T.bang + .55); wash(g, fl, '255,248,225'); glow(930, 1220, 800, 'rgba(255,236,170,1)', fl); return;
  }
  sceneTruckFrame(g, t);
}
function sceneTruckFrame(g, t) {
  bg(g, 'ink'); const ph1 = ssd(t, 99.6, 100.8), whip = t > T.whip && t < T.onHood;
  const cx = lerp(600, 420, ph1), cy = lerp(1240, 1180, ph1), zz = lerp(1.45 - .08 * ssd(t, 86, 95), 1.0, ph1);
  const lunge = eio(seg(t, T.lunge, T.lunge + 2.2)), shake = 1 + (whip ? 3 : 0) + 6 * lunge;
  let C = hcam(cx, cy, zz + .5 * lunge, t, shake, 0);
  earth(g, C, 1000); barnAt(g, C, 1250, 1250); put(g, K.tin, mul(C, mk(930, 640, .5, -.31)), { shadow: .8 });
  const Mt = mul(C, mk(600, 1500, 1.9)); put(g, K.truck, Mt, { shadow: 1.1 });
  const jig = t > T.fumble && t < T.whip ? .22 * Math.sin(st(t) * 17) * Math.abs(Math.sin(t * 1.3)) + .05 * Math.sin(t * 40) : 0; put(g, K.handle, mul(Mt, mul(Tm(14, -118), R(jig))), { shadow: .6 });
  const hood = [130, 1250], ca = ssd(t, T.onHood, T.onHood + .6) * (1 - ssd(t, T.lunge + .05, T.lunge + .2));
  if (ca > 0) {
    const br = Math.sin(t * 4), turn = ssd(t, 102.5, 104.4), Mc = mul(C, mk(hood[0] + 20, hood[1] + 20, 1.05, .01 * br));
    put(g, K.chupa, Mc, { shadow: .9, alpha: ca }); const H0 = ap(Mc, [-150, -74]);
    put(g, K.chupaHead, mul(Tm(H0[0], H0[1] + 4 * br), mul(R(-.1 * (1 - turn)), S(.6 * (1 + .5 * lunge)))), { shadow: .9, alpha: ca });
  }
  const hs = ap(C, [hood[0] + 20 - 157, hood[1] + 20 - 78]); if (lunge > 0) { const sc = lerp(.63, 3.2, ei(lunge)), x = lerp(hs[0], 540, lunge), y = lerp(hs[1] + 4, 930, lunge); put(g, K.chupaHead, mul(Tm(x, y), S(sc)), { shadow: 1.2 }); }
  if (t > T.whip - .6) { const mr = mateo(g, C, t, 1000, 1900, 2.1, -1, { ...aimPose(st(t), 1), head: 0 }, { expr: 'scared' }); gunAt(g, [mr.hand[0] - 80, mr.hand[1] - 10], .06 + .012 * Math.sin(t * 40), 1.35, -1); }
  const hp = ap(C, [hood[0] - 130, hood[1] - 60]);
  const [ax, ay, ar] = whip ? [540 + 420 * Math.sin((t - T.whip) * 8.6), 980 + 380 * Math.sin((t - T.whip) * 6.7 + 1), 400] : pathAim(t, [[T.swingToTruck, 619, 1262, 330], [95, 620, 1252, 360], [T.onHood + 1, hp[0] + 90, hp[1] + 20, 420], [T.lunge, hp[0] + 90, hp[1] + 20, 420], [T.lunge + 2, 540, 950, 520]]);
  beam.dk = .935; beam(g, t, ax + 8 * Math.sin(t * 9), ay + 8 * Math.sin(t * 7), ar, 1);
  const ev = ssd(t, T.onHood + .2, T.onHood + .8) * (1 - ssd(t, T.lunge + .8, T.lunge + 1.2)); if (ev > 0) eyesGlow(g, hp[0] + 6, hp[1] - 6, 26, 52, .95 * ev, t);
  if (lunge > 0) eyesGlow(g, lerp(hp[0] + 6, 540, lunge), lerp(hp[1] - 6, 880, lunge), lerp(26, 150, ei(lunge)), lerp(52, 260, ei(lunge)), .95, t);
  tg(g, 'ON THE HOOD', 700, 420, t, T.onHood + .5, 4, { size: 52 });
  return 1;
}
