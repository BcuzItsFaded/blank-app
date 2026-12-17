// ---------------- characters ----------------
K.cqA = makeCast('man', { col: '#2f7d6b', seed: 101 }); K.cqB = makeCast('man', { col: '#b5532e', seed: 102 }); K.cqC = makeCast('man', { col: '#7a5aa0', seed: 103 });
K.tvOut = makeCast('man', { col: '#9a7a42', seed: 91 }); K.tvIn = makeCast('man', { col: '#d63a2a', seed: 92 }); K.tvB = makeCast('man', { col: '#3a4a7a', seed: 93 }); K.tvW = makeCast('woman', { col: '#b0562f', seed: 94 });
const tg = (gg, text, x, y, t, t0, dur, o) => { if (t < t0 + dur) tag(gg, text, x, y, t, t0, { ...o, dur }); };
const [SCc, SCx] = canvas(W, H);
const SIT = { hipF: F(1.5), kneeF: 1.5, hipB: F(1.5), kneeB: 1.5, lean: 0, sF: F(.3), eF: F(.7), sB: F(.2), eB: F(.7) };
const RAISE = { sF: F(3.0), eF: F(.1), sB: F(2.7), eB: F(.1), head: -.12 };
const blinkOf = (t, k = 0) => ((t * 12 + k * 17) % 41) < 2.2;       // a quick blink every few seconds
const hopOf = (t, k = 0, h = 34) => { const q = ((t + k * .37) * 1.15) % 1; return q < .45 ? Math.sin(q / .45 * Math.PI) * h : 0; };
const elastic = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u);
function chan(gg, t, x, y, s, dir, o = {}) {      // a Chaneque: child-sized, leaf-hatted, glowing-eyed
  const C = o.cast || K.cqA, ts = st(t), sil = o.sil, kk = o.k || 0, hop = o.hop ? hopOf(ts, kk, o.hop) : 0, sq = o.sq || [1, 1];
  const air = hop > 1 ? 1 : 0, pose = { ...(o.pose || poseIdle(ts, { k: kk })), ...(air ? { kneeF: .5, kneeB: .7, hipF: F(.35), hipB: F(-.2), sF: F(1.0), sB: F(.8) } : {}) };
  const r = drawFigure(gg, C, mul(Tm(x, y - 60 - hop), S(dir * s * sq[0], s * sq[1])), pose, { shadow: o.shadow ?? .8, expr: o.expr === 'smile' || !o.expr ? (blinkOf(ts, kk) ? 'sleep' : 'smile') : o.expr, alpha: o.alpha, filter: sil ? 'brightness(0)' : o.filter });
  if (hop > 1) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = 'rgba(10,24,16,.28)'; gg.beginPath(); gg.ellipse(x, y - 52, 46 * s * (1 - hop / 90), 10 * s, 0, 0, 7); gg.fill(); gg.restore(); }
  const Ms = r.Ms, a = o.alpha ?? 1, sway = Math.sin(ts * 5 + kk) * .07 + (o.vx ? -Math.min(.35, Math.abs(o.vx) / 3000) : 0);
  if (!sil) put(gg, K.cLeafSkirt, mul(Ms.torso, mul(Tm(0, -6), R(sway))), { shadow: .4, alpha: a });
  put(gg, K.cHat, mul(Ms.head, mul(Tm(6, -112), R((o.hatTilt ?? .1) + Math.sin(ts * 4.2 + kk) * .07 + (hop > 1 ? -.18 : 0)))), { shadow: .6, alpha: a, filter: sil ? 'brightness(0)' : undefined });
  if (o.glow !== false && (sil || o.glowEyes)) { const e = ap(Ms.head, [26, -78]); gl(gg, e[0], e[1], 70 * s + 20, 'rgba(255,225,100,1)', .6 * a); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.fillStyle = '#ffe36a'; gg.globalAlpha = a; for (const d of [-9, 9]) { gg.beginPath(); gg.ellipse(e[0] + d * s * dir, e[1], 5 * s + 1, 8 * s + 1, 0, 0, 7); gg.fill(); } gg.restore(); }
  return r;
}
function trav(gg, t, x, y, s, dir, o = {}) {      // the traveller: olive jacket (red lining when turned inside out), a pack
  const C = o.cast || K.tvOut, ts = st(t), pose = o.pose || poseIdle(ts, { k: o.k || 0 });
  const r = drawFigure(gg, C, mul(Tm(x, y - 60), S(dir * s, s)), pose, { shadow: o.shadow ?? .9, expr: (o.expr === 'smile' || !o.expr) ? (blinkOf(ts, o.k || 3) ? 'sleep' : 'smile') : o.expr, alpha: o.alpha, filter: o.filter });
  if (o.pack !== false) put(gg, K.pack, mul(r.Ms.torso, Tm(-30, -62)), { shadow: .4, alpha: o.alpha });
  if (o.hat !== false) put(gg, K.hatT, mul(r.Ms.head, mul(Tm(4, -118), R(-.05))), { shadow: .5, alpha: o.alpha });
  return r;
}
