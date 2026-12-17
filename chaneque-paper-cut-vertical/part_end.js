// ---------------- scene dispatch and transitions ----------------
const FN = { trail: sceneTrail, river: sceneRiver, spirits: sceneSpirits, guardians: sceneGuardians, deities: sceneDeities, care: sceneCare, trick: sceneTrick, upside: sceneUpside, charm: sceneCharm, close: sceneClose };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
// ---------------- the vertical frame: the 16:9 stage is a movable window; canopy above and foreground below fill 9:16 ----------------
const VW = cv.width, VH = cv.height, GY = 1430;           // frame size; where the stage ground line (y=960) sits on screen
const [ZCc, ZC] = canvas(W, H), [FBc, FB] = canvas(VW, VH), [AVc, AV] = canvas(1, 1);
const CAMK = [      // per scene: [t, stage x at the frame centre, zoom] keyframes (eased); window is 1080/zoom stage-px wide
  [[0, 1400, 1.25], [1.2, 1400, 1.25], [5.6, 720, 1.25], [7.4, 760, 1.25], [8.2, 930, .85], [9.6, 930, .85]],
  [[9.6, 640, 1.2], [12.6, 640, 1.2], [13.6, 1000, 1.0], [14.6, 950, .9], [19, 950, .9]],
  [[19, 700, 1.2], [21.8, 700, 1.2], [22.6, 960, .9], [24.8, 960, .9], [25.6, 1250, 1.0], [29, 1250, 1.0]],
  [[29, 900, 1.3], [33.8, 900, 1.3], [34.6, 1250, 1.05], [35.3, 1250, 1.05], [35.9, 520, 1.1], [36.6, 1250, 1.05], [38.6, 1250, 1.05]],
  [[38.6, 960, .95], [47.2, 960, .95]],
  [[47.2, 700, 1.15], [49.8, 700, 1.15], [50.6, 980, .9], [57, 980, .9]],
  [[57, 1150, .9], [60.5, 1150, .9], [61.5, 900, .9], [66, 940, .9], [67, 940, .9], [71.8, 980, 1.2], [75.4, 980, 1.2]],
  [[75.4, 980, 1.0], [84.2, 980, 1.0]],
  [[84.2, 760, 1.2], [90.5, 760, 1.2], [91.6, 1000, 1.0], [93.4, 1160, .9], [97.6, 1160, .9]],
  [[97.6, 960, .85], [118, 960, .85]]];
function camOf(i, t) { const kf = CAMK[i]; for (let n = 1; n < kf.length; n++) if (t < kf[n][0]) { const a = kf[n - 1], b = kf[n], u = eio(seg(t, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; } const l = kf[kf.length - 1]; return [l[1], l[2]]; }
function avgOf(y0, h) { AV.clearRect(0, 0, 1, 1); AV.drawImage(ZCc, 0, y0, W, h, 0, 0, 1, 1); const d = AV.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }
function placeScene(dst, i, ts, t) {       // draw scene i at scene time ts into the stage, then frame it on dst with the camera float
  drawScene(ZC, i, ts);
  const [cx0, k0] = camOf(i, ts), shake = shakeOf(t, T.twig, 9, .5) + shakeOf(t, T.flip, 8, .7) + shakeOf(t, 66.4, 5, .4) + shakeOf(t, 93.0, 5, .4) + shakeOf(t, T.rain - .2, 7, .4) + shakeOf(t, T.earthG - .2, 7, .4);
  const k = k0 * (1.02 + .02 * Math.sin(t * .27) + .006 * Math.sin(t * .9)), px = Math.sin(t * .21) * 10 + shake * .8, py = Math.sin(t * .17 + 1) * 8 + shake * .5;
  const cx = Math.max(VW / 2 / k, Math.min(W - VW / 2 / k, cx0)), x0 = VW / 2 + px - cx * k, y0 = GY + py - 960 * k, y1 = y0 + H * k;
  dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; noShadow(dst);
  const [tr, tg_, tb] = avgOf(0, 30), [br, bg_, bb] = avgOf(H - 30, 30), flat = i === 7;
  dst.fillStyle = `rgb(${flat ? '11,29,44' : [tr, tg_, tb]})`; dst.fillRect(0, 0, VW, VH);
  dst.imageSmoothingEnabled = true; dst.imageSmoothingQuality = 'high';
  dst.drawImage(ZCc, 0, 0, W, 6, x0, 0, W * k, y0 + 2);       // the top rows pulled upward, then canopy on top of it
  dst.drawImage(ZCc, 0, H - 6, W, 6, x0, y1 - 2, W * k, VH - y1 + 2);
  dst.drawImage(ZCc, x0, y0, W * k, H * k);
  { const gr = dst.createLinearGradient(0, y0, 0, 0); gr.addColorStop(0, `rgba(${tr * .45 | 0},${tg_ * .5 | 0},${tb * .45 | 0},.3)`); gr.addColorStop(1, `rgba(${tr * .2 | 0},${tg_ * .25 | 0},${tb * .22 | 0},.92)`); dst.fillStyle = gr; dst.fillRect(0, 0, VW, y0 + 2); }
  const ts12 = st(t);
  for (let r = Math.ceil(y0 / 140); r >= 0; r--) for (let n = 0; n < 7; n++) { const x = (n + .5 * (r % 2)) / 6 * (VW + 260) - 130 + Math.sin(ts12 * .8 + n + r) * 14, y = y0 + 20 - r * 150 + Math.sin(ts12 * 1.1 + n * 2 + r) * 7, sc = 1.9 + (n + r) % 3 * .3 + r * .15; put(dst, (n + r) % 3 ? K.lfA : K.lfB, mul(Tm(x, y), mul(R(Math.sin(ts12 * .9 + n * 3 + r) * .03), S((n + r) % 2 ? sc : -sc, sc))), { shadow: .6, alpha: 1 }); }
  { const gr = dst.createLinearGradient(0, y0 + 30, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(${tr * .15 | 0},${tg_ * .2 | 0},${tb * .15 | 0},.75)`); dst.fillStyle = gr; dst.fillRect(0, 0, VW, y0 + 30); }
  { const gr = dst.createLinearGradient(0, y1 - 40, 0, VH); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.35, `rgba(${br * .35 | 0},${bg_ * .4 | 0},${bb * .35 | 0},.85)`); gr.addColorStop(1, `rgba(${br * .15 | 0},${bg_ * .2 | 0},${bb * .15 | 0},.97)`); dst.fillStyle = gr; dst.fillRect(0, y1 - 40, VW, VH - y1 + 40); }
  if (!flat) for (let n = 0; n < 9; n++) { const x = n / 8 * (VW + 200) - 100 + Math.sin(ts12 * 1.2 + n) * 8, s2 = 1.5 + (n % 3) * .35; put(dst, K.fern, mul(Tm(x, y1 + 8 + (n % 2) * 20), mul(R(Math.sin(ts12 * 1.3 + n) * .03), S(n % 2 ? s2 : -s2, s2))), { shadow: .6 }); }
}
function leafWipe(gg, i, t, u, D) {      // the new scene is revealed behind a ragged edge of sweeping leaves
  const p = eio(u / D), dir = i % 2 ? 1 : -1, edge = dir > 0 ? -220 + (VW + 440) * p : VW + 220 - (VW + 440) * p, wob = y => 60 * Math.sin(y * .008 + p * 9) + 34 * Math.sin(y * .02 - p * 5);
  placeScene(FB, i, t, t);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.beginPath(); gg.moveTo(dir > 0 ? -50 : VW + 50, -50); for (let y = -50; y <= VH + 50; y += 30) gg.lineTo(edge + wob(y), y); gg.lineTo(dir > 0 ? -50 : VW + 50, VH + 50); gg.closePath(); gg.clip(); gg.drawImage(FBc, 0, 0); gg.restore();
  for (let k = 0; k < 30; k++) { const y = k / 29 * (VH + 120) - 60, lag = (rnd(k, 81) - .5) * 200, x = edge + wob(y) + lag * dir, sc = .55 + rnd(k, 82) * .7; put(gg, K.lfA, mul(Tm(x, y), mul(R(p * 7 * (k % 2 ? 1 : -1) + k), S(dir * sc, sc))), { shadow: .8, alpha: Math.min(1, p * 6) * Math.min(1, (1 - p) * 6 + .35) }); }
  for (let k = 0; k < 18; k++) { const y = rnd(k, 83) * VH, x = edge + wob(y) + (rnd(k, 84) - .5) * 460 * dir; put(gg, K.leaf1[k % 4], mul(Tm(x, y), mul(R(p * 10 + k), S(1.4 + rnd(k, 85)))), { shadow: .4, alpha: Math.sin(Math.PI * p) }); }
}
function drawLabels(gg, t, Q) {       // titles and tags, laid out in the top band instead of on the stage
  for (const e of Q) if (e.k === 'w') { const [s, size, col, , y, tt, t0, o] = e.a; word(gg, s, Math.round(size * .86), col, VW / 2, y * .86 + 120, tt, t0, o); }
  const tags = Q.filter(e => e.k === 't').sort((a, b) => a.a[2] - b.a[2]);
  tags.forEach((e, n) => {
    const [text, tt, t0, o] = e.a, end = t0 + (o.dur || 3), occ = tags.slice(0, n).reduce((s, f) => s + (1 - ssd(t, f.a[2] + (f.a[3].dur || 3) - .25, f.a[2] + (f.a[3].dur || 3))), 0);
    const q = st(tt - t0); if (q < 0) return; const sc0 = q < .09 ? 1.22 : q < .18 ? 1.07 : 1, p = tagPiece(text, o.col || PAL.red, Math.min(o.size || 46, 52)), fit = Math.min(1, 1000 / p.w);
    put(gg, p, mk(VW / 2, 520 + occ * 118, sc0 * fit, (n % 2 ? .012 : -.012)), { shadow: 1.2, alpha: 1 - ssd(t, end - .2, end) });
  });
}
function render(t) {
  const i = sceneAt(t), [t0, , name, tr] = SC[i], D = tr === 'fade' ? .9 : .75, u = t - t0, wipe = i > 0 && tr !== 'cut' && u < D, Q = [];
  setVQ(Q);
  if (wipe) { placeScene(g, i - 1, t0 - .001, t); leafWipe(g, i, t, u, D); } else placeScene(g, i, t, t);
  setVQ(null);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  if (!qs.get('nolabels')) drawLabels(g, t, Q);
  const fo = ssd(t, T.fade, DUR - .3); if (fo > 0) { g.fillStyle = `rgba(0,0,0,${fo})`; g.fillRect(0, 0, VW, VH); }
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
const drawSceneTo = (gg, i, t) => drawScene(gg, i, t);
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));

// ambience: a river, leaves, birds by day, crickets at night
ev(0, 'river', { dur: 56 }); ev(57, 'river', { dur: 30, v: .5 }); ev(84, 'river', { dur: 16, v: .6 });
ev(0, 'rustle', { dur: 9 }); ev(10, 'rustle', { dur: 12 }); ev(0, 'crick', { dur: 0 });
for (const t of [1.6, 3.4, 6.0, 9.0, 11.0, 15.4, 20.6, 24.0, 28.0, 31.0, 34.0, 87.0, 90.0, 94.0]) ev(t, 'bird', { v: .7 + (t % 3) * .15 });
ev(57, 'crick', { dur: 27 }); ev(97.6, 'crick', { dur: 18 });
// scene changes
for (const [a, , name] of SC) if (a > 0) ev(a - .2, 'swish', { v: .7 });
// tags
for (const t of [T.offTrail, T.riverbend, T.notAlone, T.folk, T.earth, T.forests, T.flowing, T.child, T.quick, T.meet, T.trees, T.wild, T.crops, T.water, T.rain, T.earthG, T.tend, T.reward, T.careless, T.trick, T.wander, T.hide - .4, T.echo, T.twist, T.flip + .4, T.charm, T.inside - .4, T.astray, T.attention, T.humble, T.respect]) ev(t, 'tag');
// 1: off the trail
for (let t = 1.4; t < 5.6; t += .62) ev(t, 'leafstep', { v: .6 }); ev(T.eyes, 'glint'); ev(T.eyes + .5, 'glint'); ev(T.eyes + 1.0, 'glint');
// 2: the river, the first Chaneque
ev(T.chan, 'chime'); ev(11.2, 'glint'); ev(13.8, 'poof'); ev(14.0, 'giggle'); ev(14.6, 'glint');
// 3: child-sized, quick
for (const t0 of [22.2, 22.9, 23.6]) { ev(t0, 'swish', { v: .8 }); for (let k = 0; k < 9; k++) ev(t0 + .2 + k * .27, 'patter', { v: .6 }); } ev(25.2, 'giggle');
// 4: guardians
ev(T.guard, 'chime'); ev(T.guard + .1, 'sparkle'); ev(T.wild - .2, 'leafstep'); ev(T.wild, 'bird'); ev(T.wild + .5, 'leafstep', { v: .5 }); ev(T.crops, 'grow'); ev(T.water, 'dripsnd'); ev(T.water + .6, 'dripsnd'); ev(T.water + 1.2, 'dripsnd');
// 5: the old deities
ev(T.rain - .6, 'stone'); ev(T.earthG - .6, 'stone'); ev(40.8, 'rain', { dur: 6.5 }); ev(T.tend, 'grow'); ev(T.tend + .4, 'sparkle'); ev(T.tend + 1.4, 'chime');
// 6: care and carelessness
ev(48.2, 'splash'); ev(T.bloom, 'sparkle'); ev(T.bloom + .2, 'chime'); ev(51.9, 'clank'); ev(T.gust - .2, 'wind', { dur: 3.4 }); ev(T.gust, 'rustle', { dur: 3 }); ev(T.twig, 'twsnap'); ev(T.twig + .3, 'glint'); ev(T.twig + .5, 'glint');
// 7: trickster
ev(57.1, 'giggle', { v: 1 }); ev(57.0, 'drone', { dur: 26 }); for (let t = 61.4; t < 66.2; t += .6) ev(t, 'leafstep', { v: .55 });
for (const t of [63.2, 64.0, 65.0]) ev(t, 'glint'); ev(66.4, 'swish', { v: 1.1 }); ev(67.6, 'poof'); ev(67.4, 'swish'); ev(68.6, 'poof');
ev(T.echo, 'hoo'); ev(T.echo + .5, 'laugh'); ev(T.echo + 1.0, 'hoo', { v: .7 }); ev(T.echo + 1.5, 'laugh'); ev(T.twist, 'twirl', { dur: 3 }); ev(T.twist + .2, 'creak', { dur: 1.8, v: .5 }); ev(T.lost, 'thud', { v: .3 }); ev(T.lost + .4, 'giggle', { v: .7 });
// 8: upside down
ev(T.flip, 'flip'); ev(T.flip + 1.6, 'drone', { dur: 8 }); ev(T.flipBack, 'flip');
// 9: the charm
ev(T.charm, 'chime'); for (let t = 91.4; t < 93.0; t += .3) ev(t, 'cloth', { v: .6 }); ev(93.0, 'sparkle'); ev(93.0, 'poof'); ev(94.4, 'puzzle'); for (let t = 95.0; t < 97.2; t += .6) ev(t, 'leafstep', { v: .4 });
// 10: the campfire
ev(97.6, 'fire', { dur: 18 }); ev(100, 'wind', { dur: 14 });
for (let i = 0; i < 14; i++) ev(101.4 + i * .65, 'glint', { v: .5 });
ev(T.end, 'chime'); ev(111.4, 'wind', { dur: 6 }); ev(T.fade, 'breath');
window.EV = EV;
window.READY = true;
