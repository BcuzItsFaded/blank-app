// ---------------- scenes ----------------
const tg = (gg, text, x, y, t, t0, dur, o) => { if (t < t0 + dur) tag(gg, text, x, y, t, t0, o); };
const [SCc, SCx] = canvas(W, H);
const walker = (kind, dir, t, o = {}) => (gg, x, y, s, d) => {       // a black figure striding along the lane (silhouette)
  const ts = st(t), C = kind === 'woman' ? K.pWom : kind === 'kid' ? K.pKid : K.pMan;
  drawFigure(gg, C, mul(Tm(x, y), S(dir * s * (o.k ?? 1), s * (o.k ?? 1))), { ...poseWalk(ts, { hz: o.hz ?? .9, amp: .8 }) }, { shadow: 0, filter: 'brightness(0)', alpha: Math.min(1, d / 2) * (o.a ?? 1) });
};
function glint(gg, x, y, s, a) { if (a <= .01) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.fillStyle = '#fff6d0'; gg.beginPath(); [[0, -1], [.16, -.16], [1, 0], [.16, .16], [0, 1], [-.16, .16], [-1, 0], [-.16, -.16]].forEach(([px, py], i) => i ? gg.lineTo(x + px * s, y + py * s) : gg.moveTo(x + px * s, y + py * s)); gg.closePath(); gg.fill(); gg.restore(); gl(gg, x, y, s * 1.4, 'rgba(255,230,150,1)', .5 * a); }
function nightWall(gg, t, o = {}) {      // a stucco wall at night, a cobbled strip under it, lit by lamps
  bg(gg, 'ink'); put(gg, K.stucco, mul(Tm(960, 460), S(1.1)), { shadow: 0 });
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); const gr = gg.createLinearGradient(0, 860, 0, H); gr.addColorStop(0, '#6c5d4c'); gr.addColorStop(1, '#2b251f'); gg.fillStyle = gr; gg.fillRect(0, 880, W, H - 880); gg.fillStyle = 'rgba(60,34,34,.45)'; gg.fillRect(0, 840, W, 40); gg.restore();
  for (let k = 0; k < 26; k++) { const x = rnd(k, 1) * W, row = k % 3, y = 920 + row * 62, sc = .9 + row * .35; put(gg, k % 2 ? K.cobbleA : K.cobbleB, mul(Tm(x, y), S(sc, sc * .4)), { shadow: 0, alpha: .9 }); }
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = `rgba(4,6,24,${o.wash ?? .6})`; gg.fillRect(0, 0, W, H); gg.restore();
}
function lampAt(gg, t, x, y, s = 1.6, on = 1) { put(gg, K.farol, mul(Tm(x, y), S(s)), { shadow: .6 }); gl(gg, x, y - 40 * s, 260 * s, 'rgba(255,190,100,1)', .8 * on * flick(t, x)); gl(gg, x, y + 120 * s, 520 * s, 'rgba(255,170,90,1)', .3 * on); }
function sceneAlley(g, t) {
  alley(g, t, { cz: .6 + t * .36, mode: 'dusk', mist: .55 });
  tg(g, 'COYOACÁN, MEXICO CITY', 360, 150, t, T.coy, 4.6, { size: 52 }); tg(g, '4 METRES WIDE', 1560, 150, t, T.wide, 4, { size: 52, rot: -.02 });
}
function scenePostcard(g, t) {
  bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1a14'; g.fillRect(0, 0, W, H); const vg = g.createRadialGradient(960, 540, 200, 960, 540, 1100); vg.addColorStop(0, 'rgba(120,70,40,.5)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  const d = dropIn(t, T.card, 900, .5) ?? { dy: 900 }, M = mul(Tm(960, 520 + d.dy), mul(R(-.03 + .004 * Math.sin(t * .8)), S(.9)));
  alley(SCx, t, { cz: 3.3 + (t - 12.3) * .2, mode: 'day', mist: .25, niche: 1 }); const dk = ssd(t, T.dark, T.dark + .9);
  if (dk > 0) { alley(OC, t, { cz: 3.3 + (t - 12.3) * .2, mode: 'night', mist: .3 }); }
  g.save(); g.setTransform(...M); g.beginPath(); g.rect(-470, -290, 940, 530); g.clip(); g.drawImage(SCc, -470, -290, 940, 530); if (dk > 0) { g.globalAlpha = dk; g.drawImage(OCc, -470, -290, 940, 530); } g.restore();
  put(g, K.postc, M, { shadow: 1.6 }); put(g, K.stampP, mul(M, mk(420, 292, .6)), { shadow: .6 });
  tg(g, 'AVOCADO ALLEY', 1540, 220, t, T.tagAve, 3.6, { size: 52 }); tg(g, 'A COLONIAL-ERA POSTCARD', 1500, 840, t, T.tagCol, 2.4, { size: 46, rot: .02 });
}
function sceneMidnight(g, t) {
  const u = t - 20.3; alley(g, t, { cz: 4.9 + u * .12, mode: 'night', mist: .6, lamp: .85 + .15 * Math.sin(t * 9) * (t < 21 ? 1 : 0), figs: [{ Z: 7 + ssd(t, T.local, 24.4) * 6.5, X: .5, k: 1, draw: walker('woman', 1, t, { hz: 1.3, k: 1 }) }] });
  word(g, 'AFTER MIDNIGHT', 120, '#efe2c0', 960, 220, t, T.midnight, { gap: .06, shadow: 1.6, alpha: 1 - ssd(t, 23.6, 24.3) }); tg(g, 'LOCALS AVOID IT ALONE', 960, 960, t, T.alone, 1.8, { size: 52 });
}
function shrineView(g, t, o = {}) {
  nightWall(g, t, { wash: .6 }); const z = o.z ?? 1, C = [z, 0, 0, z, 960 - 960 * z, 540 - 540 * z];
  lampAt(g, t, 320, 360, 1.5); lampAt(g, t, 1600, 360, 1.5);
  const nA = o.glow ?? 1; gl(g, 960, 520, 700, 'rgba(255,160,60,1)', .55 * nA); const bx = 960, by = 930;
  put(g, K.virgin, mul(C, mk(bx, by - 62, 1.62)), { shadow: 0 }); gl(g, 960, 500, 280, 'rgba(255,230,160,1)', .35 * nA);
  put(g, K.niche, mul(C, mk(bx, by, 1.75)), { shadow: 1.2 });
  const cs = o.candles ?? 5; for (let k = 0; k < 5; k++) { const x = bx + (k - 2) * 105, y = by - 92, on = k < cs ? (o.on ? o.on(k) : 1) : 0; put(g, K.votive, mul(C, mk(x, y, 1.3)), { shadow: .6 }); if (on > .02) { put(g, K.cflame, mul(C, mul(Tm(x, y - 100 * 1.3), mul(R(Math.sin(st(t) * 13 + k) * .05), S(.5 * flick(t, k) * on, .55 * flick(t, k) * on)))), { shadow: 0 }); gl(g, x, y - 110, 160, 'rgba(255,180,80,1)', .6 * on * flick(t, k)); } }
  put(g, K.marigold, mul(C, mk(bx - 270, by - 40, 1.6)), { shadow: .5 }); put(g, K.marigold, mul(C, mk(bx + 270, by - 40, -1.6)), { shadow: .5 });
}
function sceneShrine(g, t) {
  shrineView(g, t, { z: 1 + .08 * ssd(t, 24.5, 35) }); tg(g, 'A STONE SHRINE', 430, 230, t, T.niche, 4, { size: 50 }); tg(g, 'ACCORDING TO LEGEND', 1540, 250, t, T.legend, 3.6, { size: 50, rot: .02 });
  tg(g, 'AN UNFORGIVABLE CRIME', 1480, 700, t, T.crime, 2.6, { size: 52, rot: -.02 });
}
function sceneArchive(g, t) {
  bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, 760); sg.addColorStop(0, '#8f8f8b'); sg.addColorStop(1, '#d9d7cf'); g.fillStyle = sg; g.fillRect(0, 0, W, 800); g.fillStyle = '#66665f'; g.fillRect(0, 760, W, 330); g.fillStyle = '#4e4e49'; g.fillRect(0, 770, W, 16); g.restore();
  const pan = (t - 35.2) * 6; put(g, K.skyline, mul(Tm(960 - pan, 770), S(1.0)), { shadow: .5 }); put(g, K.skyline, mul(Tm(960 + 1880 - pan, 770), S(-1.0, 1)), { shadow: .5 });
  for (let k = 0; k < 6; k++) { const x = ((t - 35.2) * 150 + k * 330) % 2300 - 200, ts = st(t) + k * .07; drawFigure(g, K.pMan, mul(Tm(x, 1010), S(1.05)), { ...poseWalk(ts, { hz: 1.1, amp: .9 }), sF: F(1.1), eF: F(.6) }, { shadow: 0, filter: 'brightness(.12)' }); put(g, K.rifle, mul(Tm(x + 40, 840), R(-.3)), { shadow: 0, alpha: .9 }); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(120,96,60,.2)'; g.fillRect(0, 0, W, H); g.restore(); grain(g, t, .09);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const x = (rnd(k, Math.floor(t * 12)) * W); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, H); g.stroke(); } const vg = g.createRadialGradient(960, 540, 400, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  word(g, '1930s', 200, '#efe9d4', 520, 360, t, T.thirties, { gap: .08, shadow: 1.6 }); tg(g, 'AFTER THE REVOLUTION', 1400, 300, t, T.revol, 3.2, { size: 50 });
}
function grain(gg, t, a) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = a; gg.imageSmoothingEnabled = false; gg.drawImage(GN[Math.floor(t * 12) % GN.length], 0, 0, W, H); gg.restore(); }
const GN = []; { let s = 11; for (let k = 0; k < 4; k++) { const [c, x] = canvas(240, 135), im = x.createImageData(240, 135); for (let i = 0; i < im.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = 50 + (s >>> 24) * .8; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); GN.push(c); } }
function sceneMedals(g, t) {
  if (t < 47.2) {
    bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1c1612'; g.fillRect(0, 0, W, H); g.restore();
    const z = 1 + .06 * ssd(t, 42, 47), br = Math.sin(t * 1.7) * 6; put(g, K.tunic, mul(Tm(960, 620 + br), S(2.6 * z)), { shadow: 1.3 });
    [[-300, -60, 0], [-140, -40, 1], [20, -60, 2], [180, -40, 3]].forEach(([x, y, k], i) => { const sw = .06 * Math.sin(st(t) * 2.4 + i * 1.3) + .02 * Math.sin(st(t) * 9 + i) * ssd(t, T.officer, T.officer + 1.5), M = mul(Tm(960 + x * 1.9, 620 + y * 1.9 + br), mul(R(sw), S(2.1))); put(g, K.medals[k], M, { shadow: .9 }); const p = ap(M, [0, 114]); glint(g, p[0] - 8, p[1] - 10, 38 * ssd(t, 44 + i * .5, 44.4 + i * .5) * (1 - ssd(t, 45 + i * .5, 45.6 + i * .5)), .9); });
    gl(g, 700, 300, 700, 'rgba(255,190,110,1)', .22); tg(g, 'A STERN, SOLITARY OFFICER', 1500, 200, t, T.officer, 3.6, { size: 50 });
  } else {
    nightWall(g, t, { wash: .5 }); lampAt(g, t, 1500, 330, 1.6); const x = lerp(-200, 2100, eio(seg(t, 47.2, 51.0)) * .98 + .01), ts = st(t);
    const lx = 1500, ox = x; const sh = mul(Tm(ox + 30, 1000), [1.45, 0, 1.5, .75, 0, 0]); drawFigure(g, K.pOff, sh, { ...poseWalk(ts, { hz: .7, amp: .55 }) }, { shadow: 0, filter: 'brightness(0)', alpha: .55 * Math.max(0, 1 - Math.abs(ox - lx) / 1500) });
    drawFigure(g, K.pOff, mul(Tm(ox, 1000), S(1.45)), { ...poseWalk(ts, { hz: .7, amp: .55 }) }, { shadow: 1, expr: 'determined' }); tg(g, 'SILENT EVENING WALKS', 560, 180, t, T.walks, 3.4, { size: 50 });
  }
}
function sceneBoy(g, t) {
  nightWall(g, t, { wash: .5 }); lampAt(g, t, 960, 330, 1.7); const ts = st(t), bx = lerp(380, 900, eio(seg(t, 51.4, 54.6))), ox = 1300;
  drawFigure(g, K.pOff, mul(Tm(ox, 1010), S(-1.45)), { ...poseIdle(ts, { k: 1 }) }, { shadow: 1, expr: 'determined' });
  const up = ssd(t, 54.8, 55.6), pointing = { sF: F(lerp(.1, 2.5, up)), eF: F(.15) };
  const walk = t < 54.6 ? poseWalk(ts, { hz: 1.2, amp: .8 }) : poseIdle(ts); drawFigure(g, K.pKid, mul(Tm(bx, 1010), S(1.35)), { ...walk, ...(t > 54.6 ? pointing : {}) }, { shadow: 1, expr: 'smile' });
  put(g, K.ball, mul(Tm(bx + 52, 1010 - 140 + (t > 57 ? -50 : 0)), S(1.2)), { shadow: .6 });
  [[ox - 60, 760], [ox - 100, 790], [ox - 20, 800]].forEach(([x, y], i) => glint(g, x, y, 30 * (.4 + .6 * Math.max(0, Math.sin(t * 3.1 + i * 2))) * ssd(t, T.medalsGleam, T.medalsGleam + .5), .95));
  tg(g, 'A LOCAL BOY', 520, 200, t, T.boy, 3.4, { size: 50 }); tg(g, 'GLEAMING MEDALS', 1500, 260, t, T.medalsGleam, 3.2, { size: 50, rot: .02 }); tg(g, 'AND ASKED THE OFFICER TO PLAY', 760, 200, t, T.play, 2, { size: 44 });
}
function sceneShadow(g, t) {
  nightWall(g, t, { wash: .62 }); const lampOn = t < T.snap ? 1 : 1 - ssd(t, T.snap, T.snap + .6) + (Math.random() < 0 ? 1 : 0), ts = st(t);
  put(g, K.trunk, mul(Tm(1400, 1020), S(1.35)), { shadow: .8 }); put(g, K.leafA, mul(Tm(1250, 220), S(2.4, 2.0)), { shadow: .5 }); put(g, K.leafB, mul(Tm(1650, 260), S(-2.0, 1.8)), { shadow: .5 });
  lampAt(g, t, 500, 330, 1.6, lampOn);
  const figA = 1 - ssd(t, T.snap, T.snap + .5); if (figA > .02) { drawFigure(g, K.pOff, mul(Tm(1020, 1010), S(-1.45)), { ...poseIdle(ts) }, { shadow: 1, expr: 'determined', alpha: figA }); drawFigure(g, K.pKid, mul(Tm(780, 1010), S(1.3)), { ...poseIdle(ts, { k: 2 }) }, { shadow: 1, alpha: figA }); }
  const sw = ssd(t, T.snap, T.snap + 1.4) * (1 - ssd(t, 62.4, 63.8)); if (sw > .01) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const rg = g.createRadialGradient(1450, 560, 20, 1450, 560, 300 + 1500 * sw); rg.addColorStop(0, `rgba(0,0,4,${.95 * sw})`); rg.addColorStop(.7, `rgba(0,0,4,${.8 * sw})`); rg.addColorStop(1, 'rgba(0,0,4,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore(); }
  const dk = ssd(t, 62.0, 63.2); wash(g, .78 * dk * (1 - ssd(t, 65.4, 66.2)), '0,0,6');
  const bp = eio(seg(t, T.ball, 68.4)); if (t > T.ball - .1) { const bxp = lerp(1800, 760, bp); gl(g, bxp, 980, 260, 'rgba(255,190,100,1)', .55 * ssd(t, T.ball, T.ball + .6)); put(g, K.ball, mul(Tm(bxp, 996), R(-bp * 9)), { shadow: .8, alpha: ssd(t, T.ball, T.ball + .5) }); }
  tg(g, 'BENEATH AN AVOCADO TREE', 960, 160, t, T.tree, 3.6, { size: 50 });
}
function sceneAltar(g, t) {
  shrineView(g, t, { z: 1.0 + .03 * ssd(t, 69, 79), candles: 5, on: k => ssd(t, T.candles[k], T.candles[k] + .5) });
  const ts = st(t), kn = ssd(t, 69.4, 70.6); drawFigure(g, K.pOff, mul(Tm(520, 1020), S(1.6)), { ...poseIdle(ts), lean: lerp(.02, .3, kn), head: -.2 * kn, kneeF: .7 * kn, kneeB: .7 * kn, sF: F(.7 * kn), eF: F(.5 * kn) }, { shadow: 1, filter: 'brightness(.25)' });
  if (t > 76) { const a = ssd(t, 76, 77.2); for (const [x, k] of [[1460, 0], [1600, 1]]) drawFigure(g, k ? K.pWom : K.pMan, mul(Tm(lerp(2100, x, a), 1030), S(-1.35)), { ...(a < .98 ? poseWalk(ts, { hz: .9, amp: .7 }) : poseIdle(ts)) }, { shadow: 0, filter: 'brightness(.18)' }); }
  tg(g, 'IN ONE VERSION', 480, 180, t, T.oneV, 4, { size: 54 }); tg(g, "PRAY FOR THE BOY'S SOUL", 1480, 240, t, 76.4, 2.6, { size: 48, rot: .02 });
}
function sceneTree(g, t) {
  bg(g, 'ink'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#04061a'); sg.addColorStop(1, '#1a2048'); g.fillStyle = sg; g.fillRect(0, 0, W, H); g.fillStyle = '#2c2520'; g.fillRect(0, 900, W, 200); g.restore();
  put(g, K.moon, mk(1500, 220, 1.6), { shadow: .5 }); gl(g, 1500, 220, 620, 'rgba(190,200,255,1)', .35);
  const sway = Math.sin(st(t) * 1.6) * .015 + Math.sin(st(t) * 4.1) * .006; put(g, K.trunk, mul(Tm(900, 1010), mul(R(sway * .4), S(1.45))), { shadow: .9 });
  for (const [x, y, s, v, ph] of [[620, 220, 2.3, 0, 0], [1100, 160, 2.6, 1, 1.3], [840, 100, 2.4, 0, 2.2], [1360, 330, 1.9, 1, 3]]) put(g, v ? K.leafA : K.leafB, mul(Tm(x + Math.sin(st(t) * 1.4 + ph) * 14, y + Math.sin(st(t) * 2.1 + ph) * 6), mul(R(sway * 3 + .03 * Math.sin(st(t) * 1.4 + ph)), S(s))), { shadow: .6 });
  put(g, K.cap, mul(Tm(1130, 1030), S(1.3)), { shadow: .8 });
  const fy = lerp(300, 990, ei(seg(t, 82.6, 83.4))); if (t > 82.6 && t < 83.6) put(g, K.fruit, mul(Tm(1010, fy), R(t * 3)), { shadow: .6 });
  smokeCol(g, 900, 1000, t, 5, { n: 5, rise: 140, s: 2.2, a: .22, sp: .12, drift: 90 }); gl(g, 900, 700, 800, 'rgba(120,130,190,1)', .12); wash(g, .22, '0,0,8');
  tg(g, 'IN ANOTHER VERSION', 480, 190, t, T.anotherV, 4, { size: 54 });
}
function sceneWhisper(g, t) {
  alley(g, t, { cz: 6 + (t - 85.2) * .1, mode: 'night', mist: 1.0, lamp: .7 });
  for (const [i, tl] of T.laugh.entries()) if (t > tl && t < tl + 1.4) { const u = (t - tl) / 1.4, x = 960 + (i - 1) * 90, y = 470 - u * 80; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.sin(Math.PI * u); g.font = '800 54px Fraunces'; g.fillStyle = '#efe2c0'; g.textAlign = 'center'; g.fillText('ha-ha', x, y); g.restore(); }
  for (const k of [0, 1, 2]) arcs(g, 960 + (k - 1) * 220, 520, t, T.never + k * .5, { n: 2, r: 160, a0: -2.5, a1: -.6, sp: .7 });
  word(g, 'NEVER QUIETED DOWN', 96, '#efe2c0', 960, 180, t, T.never, { gap: .05, shadow: 1.6 });
}
function sceneToday(g, t) {
  const u = t - 89.4, f = ssd(t, T.linger, 104), fig = (Z0, X) => ({ Z: Z0 + (t - 94) * .75, X, draw: walker(X < 0 ? 'woman' : 'man', 1, t, { hz: 1.0 }) });
  const figs = t > T.linger ? [fig(4.4, -.35), fig(4.6, .35)] : [];
  if (t > T.pace) figs.push({ Z: 4.1 + (t - 94) * .75, X: .0, draw: walker('man', 1, t, { hz: 1.0, a: .45 * ssd(t, T.pace, T.pace + 1.2) }) });
  alley(g, t, { cz: 2.4 + u * .02, mode: 'night', mist: .7 + .5 * f, lamp: 1, figs });
  if (t < 94) { const ts = st(t); drawFigure(g, K.pWom, mul(Tm(1120, 900), S(-.62)), { ...poseIdle(ts), sF: F(.9), eF: F(.5) }, { shadow: 0, filter: 'brightness(.12)' }); }
  for (const k of [0, 1, 2]) if (t > T.whispers) arcs(g, 520 + k * 440, 420 + (k % 2) * 90, t, T.whispers + k * .4, { n: 2, r: 130, a0: -2.5, a1: -.6, sp: .7 });
  wash(g, .45 * ssd(t, 95, 103), '3,4,16'); tg(g, 'TODAY', 280, 170, t, T.today, 3, { size: 54 }); tg(g, 'CANDLES STILL LIT', 1500, 300, t, T.still, 3.6, { size: 50 }); tg(g, 'A SUFFOCATING HEAVINESS', 480, 260, t, 95.0, 3.2, { size: 48, rot: -.02 }); tg(g, 'FOOTSTEPS MATCHING THEIR PACE', 1380, 720, t, T.pace, 3.4, { size: 48 }); tg(g, 'WHISPERS', 1500, 200, t, T.whispers, 3.2, { size: 52, rot: .02 });
}
function scenePullback(g, t) {
  const u = t - 104.2; alley(g, t, { cz: 9 - u * .6, mode: 'night', mist: .9, lamp: .75 - .5 * ssd(t, 109, 111.6), niche: 1 - .75 * ssd(t, 108.5, 111.6) });
  tg(g, 'COYOACÁN', 360, 150, t, 105, 3, { size: 48 });
}
