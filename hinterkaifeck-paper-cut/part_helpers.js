// ---------------- helpers for these scenes ----------------
const FX = 540, FY = 1330;       // the farmhouse base
function winGlow(gg, M, win, I, col = '255,190,96') {   // light behind a window of the farmhouse (the panes are holes in the paper)
  gg.save(); gg.setTransform(...M); gg.fillStyle = I > .01 ? `rgba(${col},${Math.min(1, I)})` : INK; gg.fillRect(win.x - win.w / 2 - 6, win.y - win.h / 2 - 6, win.w + 12, win.h + 12); gg.restore();
  if (I > .05) { const p = ap(M, [win.x, win.y]); glow(p[0], p[1], 200 * M[0], `rgba(${col},1)`, .35 * I, gg); }
}
function farmBG(g, C, t, o = {}) {
  bg(g, 'ink'); const z = C[0], Cf = [z, 0, 0, z, C[4] * .35, C[5]], Cm = [z, 0, 0, z, C[4] * .6, C[5]];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sg = g.createLinearGradient(0, 0, 0, 1100); sg.addColorStop(0, 'rgba(10,12,40,0)'); sg.addColorStop(1, 'rgba(60,40,90,.35)'); g.fillStyle = sg; g.fillRect(0, 0, W, 1300); g.restore();
  if (o.moon !== false) put(g, K.moon, mul(C, mk(900, 600, 1.3)), { shadow: .5 });
  put(g, K.far, mul(Cf, Tm(2800, 1060)), { shadow: .9 }); put(g, K.mid, mul(Cm, Tm(3000, 1190)), { shadow: .9 });
  [[60, 1300, 0], [990, 1290, 1], [230, 1320, 2], [850, 1330, 3]].forEach(([x, y, k]) => put(g, K.firs[k], mul(C, Tm(x, y)), { shadow: .8 }));
  put(g, K.snowGround, mul(C, Tm(540, 1320)), { shadow: .8 }); put(g, K.snowGround, mul(C, Tm(540, 2600)), { shadow: .8 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const sh = g.createLinearGradient(0, 1250, 0, H); sh.addColorStop(0, 'rgba(14,18,60,0)'); sh.addColorStop(1, 'rgba(14,18,60,.6)'); g.fillStyle = sh; g.fillRect(0, 1250, W, H - 1250); g.restore();
  if (o.fore !== false) { put(g, K.firs[1], mul(C, mk(-70, 2050, 1.6)), { shadow: .9 }); put(g, K.firs[2], mul(C, mk(1150, 2000, 1.5)), { shadow: .9 }); }
}
function farmAt(g, C, t, o = {}) {    // the farmhouse; o.lit(i) gives each window's light (0..1)
  const s = o.s || 1.5, M = mul(C, mk(o.x ?? FX, o.y ?? FY, s)), wins = K.farm.wins;
  wins.forEach((w, i) => winGlow(g, M, w, o.lit ? o.lit(i) : (i === 2 ? 0 : 1), i === 2 && o.atticCol ? o.atticCol : undefined));
  { const d = K.farm.door; g.save(); g.setTransform(...M); g.fillStyle = o.doorCol || INK; g.fillRect(d.x - d.w / 2 - 4, -d.h - 2, d.w + 8, d.h + 4); g.restore(); }
  put(g, K.farm, M, { shadow: 1 }); return M;
}
const atticPos = (s = 1.5) => [FX, FY - (230 + 170 * .58) * s];
// the section of the house: M maps its local coordinates to the screen
const CUT = { attic: [[-350, -300], [0, -590], [350, -300], [350, -30], [-350, -30]] };
function cutaway(g, M, t, o = {}) {
  if (o.ground !== false) put(g, K.moon, mk(880, 330, 1.2), { shadow: .5 });
  g.save(); g.setTransform(...M); g.beginPath(); g.moveTo(...CUT.attic[0]); for (const p of CUT.attic) g.lineTo(...p); g.closePath(); g.rect(-350, 20, 700, 470); g.clip();
  g.fillStyle = '#0b0f2c'; g.fillRect(-360, -600, 720, 640); g.fillStyle = INDIGO; g.fillRect(-360, 20, 720, 480); g.fillStyle = '#10152e'; g.fillRect(-360, 450, 720, 60);
  g.fillStyle = '#1b2250'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 90 - 6, -30); g.lineTo(0, -590); g.lineTo(k * 90 + 6, -30); g.fill(); }      // the rafters
  g.restore();
  g.save(); g.setTransform(...M); g.beginPath(); g.moveTo(...CUT.attic[0]); for (const p of CUT.attic) g.lineTo(...p); g.closePath(); g.rect(-350, 20, 700, 470); g.clip();
  if (o.lamp !== 0) { const pl = ap(M, [0, 240]); glow(pl[0], pl[1], 360 * M[0], 'rgba(255,170,80,1)', .6 * (o.lamp ?? 1) * flick(t, 2), g); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.inside) o.inside(g, M);
  g.restore();
  put(g, K.cut, M, { shadow: 1.2 });
  if (o.ground !== false) { put(g, K.snowGround, mul(M, Tm(0, 552)), { shadow: .8 }); put(g, K.snowGround, mul(M, Tm(0, 1830)), { shadow: .8 }); put(g, K.firs[1], mul(M, mk(-470, 560, 1.5)), { shadow: .9 }); put(g, K.firs[2], mul(M, mk(480, 560, 1.4)), { shadow: .9 }); }
}
function family(g, M, t, o = {}) {      // the household around the table, in the room of the section
  const ts = st(t), kinds = [['pMan', -230, 1.18, 1], ['pWom', -110, 1.15, 1], ['pWom', 110, 1.1, -1], ['pKid', 235, .82, -1]];
  kinds.forEach(([k, x, s, f], i) => { if (o.n != null && i >= o.n) return; drawFigure(g, K[k], mul(M, mk(x, 458, s * f)), { ...poseIdle(ts, { k: i }), sF: F(.12 * Math.sin(ts + i)), eF: F(.3) }, { shadow: .8, expr: 'smile', alpha: o.alpha }); });
  put(g, K.table, mul(M, mk(0, 352, .72)), { shadow: .9 });
  put(g, K.candle, mul(M, mk(0, 352, .5)), { shadow: .6 });
  put(g, K.cflame, mul(M, mul(Tm(0, 352 - 150 * .5), mul(R(Math.sin(st(t) * 13) * .05), S(.5 * flick(t), .5 * flick(t))))), { shadow: 0 });
}
function creeper(g, M, t, o = {}) {      // the hidden one: a black crouched figure in the attic, two amber eyes
  const ts = st(t), a = o.a ?? 1, x = o.x ?? 150;
  drawFigure(g, K.pMan, mul(M, mk(x, -34, -1.05)), { ...poseIdle(ts), lean: .75, head: -.5, sF: F(.9), eF: F(.8), sB: F(.7), eB: F(.9), kneeF: .9, kneeB: .8, bob: 0 }, { shadow: 0, alpha: a, filter: 'brightness(0)' });
  const e = ap(mul(M, mk(x, -34, -1.05)), [-58, -250 * .6]);       // approximate eye height of the crouched head
  const bl = (t % 3.1) > 2.95 ? .1 : 1; glow(e[0], e[1], 34 * M[0], 'rgba(255,170,60,1)', .95 * a * bl * (o.eyes ?? 1)); glow(e[0] - 22 * M[0], e[1] + 3, 34 * M[0], 'rgba(255,170,60,1)', .8 * a * bl * (o.eyes ?? 1));
}
function arcs(g, x, y, t, t0, o = {}) {     // sound waves: cut-paper arcs that expand and fade
  for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = o.col || '#f0e3c4'; g.globalAlpha = (1 - ph) * .8; g.lineWidth = 7 * (1 - ph) + 2; g.beginPath(); g.arc(x, y, r, (o.a0 ?? -.9), (o.a1 ?? .9)); g.stroke(); g.restore(); }
}
function stepPath(i, n, a, b, curve = 0) {    // the i-th of n points on a gently bent path from a to b
  const u = i / (n - 1), x = lerp(a[0], b[0], u) + Math.sin(u * 3.1) * curve * (1 - u * .3), y = lerp(a[1], b[1], u); return [x, y, u];
}
