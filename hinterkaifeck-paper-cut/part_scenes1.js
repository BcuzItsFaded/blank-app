// ---------------- the scenes ----------------
function sceneField(g, t) {
  const C = cam(540, 1480, .7 + .06 * ssd(t, 0, 7));
  farmBG(g, C, t, { moon: false }); farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? .45 * ssd(t, 4.2, 6) : i === 1 ? .35 : 0 });
  const N = 15; for (let i = 0; i < N; i++) { if (st(t) < T.prints + i * .36) continue; const [x, y, u] = stepPath(i, N, [400, 2080], [540, 1370], 90), sc = lerp(1.9, .8, u), side = i % 2 ? 1 : -1; put(g, K.printSnow, mul(C, mk(x + side * 28 * sc, y, sc, .12 * side)), { shadow: .4, alpha: .95 }); }
  drawSnow(g, t, W, H, 1, C0);
  const al = 1 - ssd(t, 6.0, 6.8);
  word(g, 'THE FAMILY WHO', 72, PAL.red, 540, 130, t, .3, { gap: .06, shadow: 1.6, alpha: al }); word(g, 'LIVED WITH A KILLER', 72, PAL.red, 540, 230, t, 1.0, { gap: .05, shadow: 1.6, alpha: al });
  tag(g, 'NONE LEADING AWAY', 740, 1040, t, T.none, { size: 44, rot: -.05 });
}
function sceneAttic(g, t) {
  bg(g, 'ink'); const k = eio(seg(t, 10.9, 12.6)), zz = lerp(1.4, .9, k), cy = lerp(-300, 30, k), M = mul(Tm(540, 960 - cy * zz), S(zz));
  const sw = ssd(t, 8.4, 9.4) * (1 - ssd(t, 12.5, 14)) + .5 * ssd(t, 16.4, 19);
  cutaway(g, M, t, { lamp: .25 + .75 * ssd(t, 11, 12.4), inside: (gg, MM) => {
    creeper(gg, MM, t, { a: .55 * sw, x: lerp(250, 150, ssd(t, 8.4, 10.6)), eyes: ssd(t, 16.6, 18.5) });
    if (t > 11.2) family(gg, MM, t, { alpha: ssd(t, 11.2, 12.4) });
    T.creak.forEach(c => { const u = st(t) - c; if (u > 0 && u < 1.2) motes(gg, t, MM[4] - 200 * zz, MM[5] - 560 * zz, 400 * zz, 300 * zz, 10, '220,210,190', .7 * (1 - u / 1.2)); });
  } });
  [['CREAK', T.creak[0], 330, 500, -.08], ['THUMP', T.creak[1], 760, 600, .07], ['SCRAPE', T.creak[2], 400, 760, -.05]].forEach(([w, t0, x, y, r]) => { const u = t - t0; if (u > 0 && u < 1.5) word(g, w, 74, '#efe2c0', x, y, t, t0, { gap: .05, shadow: 1.2, alpha: 1 - ssd(t, t0 + 1.0, t0 + 1.5) }); });
  tag(g, 'GERMANY, 1922', 540, 200, t, T.ger, { size: 54 }); tag(g, 'JUST DAYS BEFORE', 540, 300, t, T.days, { size: 44, rot: .02 });
}
function sceneGruber(g, t) {
  const C = cam(540, 1050 + 40 * ssd(t, 20.7, 28), 1.0); farmBG(g, C, t);
  farmAt(g, C, t, { s: 1.5, lit: i => i === 2 ? .5 * ssd(t, T.q + .4, T.q + 1.2) : 1, atticCol: '255,170,80' });
  const ts = st(t), look = ssd(t, 22.0, 23.2);
  drawFigure(g, K.pMan, mul(C, mk(230, 1990, 1.9)), { ...poseIdle(ts), head: -.5 * look, lean: -.05 * look, sF: F(.1), eF: F(.3) }, { shadow: 1.2, expr: 'smile' });
  const sg = dropIn(t, T.sign, 600); if (sg) { put(g, K.post, mul(C, mk(840, 2060, 1.7)), { shadow: 1 }); put(g, stampPiece('HINTERKAIFECK', 'ISOLATED FARM', 50), mul(C, mul(Tm(840, 1750 + sg.dy), mul(R(.03 * Math.sin(sg.u * 3) * Math.exp(-sg.u * .5)), S(.78)))), { shadow: 1.2 }); puffBurst(g, 840, 2060, t, T.sign + .22, { r: 100, n: 6, s: .8, warm: 1 }); }
  tag(g, 'ANDREAS GRUBER', 540, 230, t, T.andreas, { size: 60 });
  [[170, 760, 0], [400, 600, .3]].forEach(([x, y, d], i) => { const q = st(t - T.q - d); if (q >= 0) { const s = q < .09 ? 1.25 : 1, p = tm('?', 190 - i * 40, 800, '#efe2c0', 5 + i); put(g, p, [s, 0, 0, s, x - p.w / 2, y], { shadow: 1.4 }); } });
  drawSnow(g, t, W, H, 1, C);
}
function sceneClues(g, t) {
  bg(g, 'ink'); glow(540, 900, 1100, 'rgba(90,40,70,1)', .3);
  [[440, T.news], [860, T.key], [1280, T.noise]].forEach(([y, t0], i) => {
    const d = dropIn(t, t0 - .4, 800); if (!d) return; const lu = Math.max(0, d.u - .22), rot = (i - 1) * .02 + .05 * Math.exp(-lu * 4) * Math.sin(lu * 16);
    put(g, K.cardL, mul(Tm(540, y + d.dy), mul(R(rot), S(.88))), { shadow: 1.4 }); puffBurst(g, 540, y + 175, t, t0 - .4 + .22, { r: 160, n: 7, s: .9, warm: 1, spread: .5 });
    const M = mul(Tm(540, y + d.dy), R(rot));
    if (i === 0) put(g, K.news, mul(M, mul(Tm(-250, 0), mul(R(-.06), S(.72)))), { shadow: 1 });
    if (i === 1) { const a = 1 - ssd(t, T.keyGone, T.keyGone + .35); if (a > .01) put(g, K.key, mul(M, mul(Tm(-250, 0), mul(R(-.5), S(1.0)))), { shadow: 1, alpha: a }); puffBurst(g, 540 - 250, y, t, T.keyGone + .05, { r: 80, n: 6, s: .7 }); if (a < .99) put(g, K.slash, mul(M, mul(Tm(-250, 0), S(.8))), { shadow: 0, alpha: ssd(t, T.keyGone + .2, T.keyGone + .5) }); }
    if (i === 2) { put(g, K.cut, mul(M, mul(Tm(-250, 40), S(.17))), { shadow: .8 }); const ap3 = ap(M, [-250, -70]); arcs(g, ap3[0], ap3[1], t, T.noise, { n: 3, r: 120, a0: -2.6, a1: -.5 }); }
  });
  tag(g, 'NOBODY BOUGHT IT', 730, 460, t, T.news + .3, { size: 34 });
  if (t < T.keyGone) tag(g, 'HOUSE KEY', 730, 880, t, T.key + .3, { size: 38 }); else tag(g, 'KEY GONE', 730, 880, t, T.keyGone + .2, { size: 44 });
  tag(g, 'SOUNDS ABOVE', 730, 1300, t, T.noise + .3, { size: 38 });
}
function sceneMaid(g, t) {
  const C = cam(540, 1000, 1); farmBG(g, C, t);
  const pul = .5 + .5 * Math.sin(st(t) * 2.5);
  farmAt(g, C, t, { s: 1.0, x: 830, y: 1330, lit: i => i === 2 ? .8 * ssd(t, T.haunted - .5, T.haunted + .6) : 1, atticCol: '200,215,255' });
  const ap2 = atticPos(1.0); put(g, K.puff, mul(C, mk(830, ap2[1], .7 + .25 * pul)), { shadow: 0, alpha: .75 * ssd(t, T.haunted - .5, T.haunted + .6) * (.6 + .4 * pul) });
  const ts = st(t), x = lerp(640, -200, eio(seg(t, 37.6, 44.2))), r = drawFigure(g, K.pWom, mul(C, mk(x, 1480, -2.1)), { ...poseWalk(ts, { hz: .9, amp: .7 }), sF: F(.3), eF: F(.4), lean: .1 }, { shadow: 1.2, expr: 'smile', handF: 'fist' });
  put(g, K.case, mk(r.hand[0], r.hand[1] + 36, 1.0), { shadow: 1 });
  drawSnow(g, t, W, H, 1, C);
  tag(g, 'FORMER MAID', 300, 300, t, T.maid, { size: 54 }); tag(g, '"HAUNTED"', 760, 470, t, T.haunted, { size: 58, rot: .03 });
}
function sceneInside(g, t) {
  bg(g, 'indigo'); const wm = mul(Tm(540, 800), S(2.5)), rise = ssd(t, T.ghostGone + .4, T.eyes + 1.2), pul = .5 + .5 * Math.sin(st(t) * 2.5);
  windowAt(g, wm, t, () => {
    put(g, K.puff, mul(wm, mk(0, 0, 2.2 + .3 * pul)), { shadow: 0, alpha: .7 * (1 - ssd(t, T.ghostGone - .6, T.ghostGone + .3)) * (.6 + .4 * pul) });
    const M2 = mul(wm, mul(Tm(30 + (1 - rise) * 60, 90 + (1 - rise) * 200), mul(R(Math.sin(st(t) * .8) * .03), S(1.05)))), al = ssd(t, T.ghostGone + .4, T.ghostGone + 1.2);
    put(g, K.pMan.head('smile'), M2, { shadow: 0, filter: 'brightness(0)', alpha: al });
    const e1 = ap(M2, [26, -68]), e2 = ap(M2, [52, -68]), eo2 = ssd(t, T.eyes, T.eyes + .6) * ((t % 2.6) > 2.45 ? .15 : 1); glow(e1[0], e1[1], 56, 'rgba(255,170,60,1)', .95 * eo2); glow(e2[0], e2[1], 56, 'rgba(255,170,60,1)', .95 * eo2);
  });
  frostOn(g, wm, .3, 1); tag(g, 'SOMEONE WAS INSIDE', 540, 200, t, T.inside, { size: 58 });
  wash(g, .2, '0,0,14');
}
