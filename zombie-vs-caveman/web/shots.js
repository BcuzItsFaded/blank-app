const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
// ---------- characters: a caveman with a club or spear, and a zombie ----------
// ---------- looks: a shaggy caveman with a club, and a rotting zombie ----------
const FUR = '#6b4426', HAIR = '#4a2e18', INK_BR = '#221c22';
const cavemanHair = (ctx, hx, hy, hr, lw) => {               // big shaggy mop, bumpy outline
  ctx.beginPath();
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI + i * Math.PI / N, r = hr * (1.22 + (i % 2 ? .06 : .18));
    const x = hx + Math.cos(a) * r, y = hy - .03 + Math.sin(a) * r * .92;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.lineTo(hx + hr * 1.12, hy + .07); ctx.lineTo(hx - hr * 1.12, hy + .07); ctx.closePath();
  ctx.fillStyle = HAIR; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
};
const cavemanBeard = (ctx, hx, hy, hr, lw) => {               // jagged beard under the mouth
  ctx.beginPath();
  ctx.moveTo(hx - .14, hy + .08); ctx.lineTo(hx - .1, hy + .2); ctx.lineTo(hx - .05, hy + .15);
  ctx.lineTo(hx, hy + .23); ctx.lineTo(hx + .05, hy + .15); ctx.lineTo(hx + .1, hy + .2); ctx.lineTo(hx + .14, hy + .08);
  ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill(); ctx.lineWidth = lw * .8; ctx.strokeStyle = INK; ctx.stroke();
};
const cavemanLoin = (ctx) => {                                // fur loincloth over the hips
  ctx.beginPath(); ctx.moveTo(-.14, -.36); ctx.lineTo(.14, -.36); ctx.lineTo(.16, -.22);
  ctx.lineTo(.09, -.25); ctx.lineTo(.04, -.19); ctx.lineTo(-.02, -.25); ctx.lineTo(-.09, -.18); ctx.lineTo(-.16, -.24);
  ctx.closePath(); ctx.fillStyle = FUR; ctx.fill(); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke();
};
const zombieHair = (ctx, hx, hy, hr) => {                     // thin, matted strands sticking out
  ctx.lineCap = 'round';
  for (const a of [-2.7, -2.35, -2.0, -1.6, -1.25, -.9, -.55, -.3]) {
    const x0 = hx + Math.cos(a) * hr * .92, y0 = hy + Math.sin(a) * hr * .92;
    const x1 = hx + Math.cos(a + .25) * hr * 1.38, y1 = hy + Math.sin(a + .25) * hr * 1.38 + .03;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineWidth = .035; ctx.strokeStyle = '#4c4a40'; ctx.stroke();
  }
};
const zombieFace = (ctx, hx, hy, hr, lw) => {                 // stitched scar and dark bruise
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx + .02, hy - .15); ctx.lineTo(hx - .1, hy + .02); ctx.lineWidth = .02; ctx.strokeStyle = '#7a2a2a'; ctx.stroke();
  for (let i = 0; i < 4; i++) { const x = hx + .02 - i * .03, y = hy - .15 + i * .0425; line(ctx, x - .012, y + .012, x + .012, y - .012, .008, INK); }
  ctx.beginPath(); ctx.arc(hx + .11, hy + .08, .04, 0, Math.PI * 2); ctx.fillStyle = 'rgba(70,40,80,.55)'; ctx.fill();
};
const zombieTorso = (ctx) => {                                // torn shirt and a wound on the chest
  ctx.fillStyle = '#3d4a3a';
  for (const [x, y, r] of [[-.07, -.5, .03], [.08, -.36, .04], [-.02, -.4, .022]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.3, .3, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(.04, -.52, .045, 0, Math.PI * 2); ctx.fillStyle = '#6e1b1b'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-.13, -.3); ctx.lineTo(-.09, -.24); ctx.lineTo(-.04, -.3); ctx.lineTo(.02, -.24); ctx.lineTo(.08, -.3); ctx.lineTo(.13, -.25); ctx.lineTo(.13, -.27); ctx.lineTo(-.13, -.27); ctx.closePath();
  ctx.fillStyle = '#5a4a36'; ctx.fill();
};
const CAVE = { cols: ['#e8b07a', '#e8b07a'], hat: 'none', belt: false, overHead: cavemanHair, overFace: cavemanBeard, overTorso: cavemanLoin };
const ZOM = { cols: ['#93b583', '#93b583'], hat: 'none', belt: false, overHead: zombieHair, overFace: zombieFace, overTorso: zombieTorso };
const GY = 1120, S = 480;                       // ground line and figure scale (caption band stays clear below it)
const idleLegs = { L: [.12, -.05], R: [.12, -.05] };
const clubProp = (ctx, k, hx, hy, side) => {
  if (k !== 'R') return;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + .14 * side, hy - .34);
  ctx.lineCap = 'round'; ctx.lineWidth = .115; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = .08; ctx.strokeStyle = '#7a4a26'; ctx.stroke();
};
const spearProp = (ctx, k, hx, hy, side) => {
  if (k !== 'R') return;
  const ex = hx + .85, ey = hy - .2;
  ctx.beginPath(); ctx.moveTo(hx - .35, hy + .09); ctx.lineTo(ex, ey);
  ctx.lineCap = 'round'; ctx.lineWidth = .075; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = .045; ctx.strokeStyle = '#8b5a2b'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex, ey - .05); ctx.lineTo(ex + .12, ey - .01); ctx.lineTo(ex, ey + .05); ctx.closePath();
  ctx.fillStyle = '#c9ced6'; ctx.fill(); ctx.lineWidth = .014; ctx.strokeStyle = INK; ctx.stroke();
};
// a stone axe would need its own prop; the club stands in for it in the reel
const cave = (x, o = {}) => Object.assign({ ...CAVE, x, y: GY, s: S, flip: 1, legs: idleLegs, arms: { L: [.35, -.15], R: [.35, -.15] }, prop: clubProp, shadow: true }, o);
const zom = (x, o = {}) => { const r = Object.assign({ ...ZOM, x, y: GY, s: S, flip: -1, legs: idleLegs, arms: { L: [.35, -.15], R: [.35, -.15] }, face: { eyes: 'x', mouth: 'teeth' }, shadow: true }, o); r.face = { ...r.face, eyes: 'x' }; return r; };
const ik2 = (x, y) => ({ ik: [x, y], bend: 1 });

// the scene: sunny meadow, ground line below the caption band
function meadow(ctx, t, o = {}) {
  drawSky(ctx, '#5ec2f0', '#e9f7d2');
  drawSun(ctx, 820, 300, 90, t, 1);
  drawCloud(ctx, 180 + t * 10, 330, 120, 1); drawCloud(ctx, 800 + t * 6, 200, 85, 2);
  ctx.fillStyle = '#7fbf5a'; ctx.beginPath(); ctx.moveTo(-40, GY);
  ctx.quadraticCurveTo(260, 860, 560, GY - 8); ctx.quadraticCurveTo(820, 880, 1120, GY); ctx.lineTo(1120, 2000); ctx.lineTo(-40, 2000); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5fa543'; ctx.fillRect(-40, GY, 1200, 900);
  if (o.dark) { ctx.fillStyle = `rgba(20,10,30,${o.dark})`; ctx.fillRect(-40, -40, 1200, 2100); }
}
const hitBurst = (ctx, x, y, a, seed = 7) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); burst(ctx, x, y, 90 + (1 - a) * 80, 13, '#ffd23a', seed); ctx.restore(); };
const sweep = (t, a, b) => clamp((t - a) / (b - a));

const SHOTS = [];
// 1 — face-off: the zombie shuffles in
SHOTS.push({ start: 0, end: 4.1, tr: 'whip', draw(ctx, lt, t) {
  const zx = lerp(930, 760, easeOut(sweep(lt, 0, 3.4)));
  meadow(ctx, t);
  drawStick(ctx, cave(330, { y: GY + Math.sin(t * 4) * 2, arms: { L: [.35, -.15], R: ik2(.22, -.7) }, face: { eyes: 'normal', look: [.5, 0], mouth: 'smirk' }, headTilt: .05 }));
  drawStick(ctx, zom(zx, { legs: walkLegs(t, 7, .4), arms: { L: [.5, -.2], R: [.5, -.2] }, lean: .08, face: { eyes: 'normal', mouth: 'grin' } }));
} });
// 2 — he hunted with spears: flex with the spear raised
SHOTS.push({ start: 4.1, end: 8.3, tr: 'whip', draw(ctx, lt, t) {
  const zx = lerp(760, 720, lt / 4.2);
  meadow(ctx, t);
  drawStick(ctx, cave(340, { prop: spearProp, arms: { L: [.25, -.4], R: ik2(.3, -1.0) }, face: { eyes: 'normal', look: [.4, -.1], mouth: 'grin' }, headTilt: -.06, bob: Math.sin(t * 5) * .006 }));
  drawStick(ctx, zom(zx, { legs: walkLegs(t, 6, .35), arms: { L: [.5, -.2], R: [.5, -.2] }, lean: .05 }));
} });
// 3 — but a zombie feels no pain: club hit, and it keeps walking
SHOTS.push({ start: 8.3, end: 13.2, tr: 'whip', draw(ctx, lt, t) {
  const hit = sweep(lt, 2.6, 2.95);
  const push = Math.sin(hit * Math.PI) * 30 * (lt > 2.7 ? 1 : 0);
  const zx = lerp(930, 640, easeOut(sweep(lt, 0, 2.4))) + push - (lt > 2.95 ? (lt - 2.95) * 40 : 0);
  meadow(ctx, t);
  const swing = easeIn(sweep(lt, 2.0, 2.6));
  drawStick(ctx, cave(340, { arms: { L: [.35, -.15], R: ik2(lerp(.18, .35, swing), lerp(-.95, -.25, swing)) }, face: { eyes: 'normal', mouth: lt > 2.6 ? 'grin' : 'smile', look: [.4, 0] }, lean: lerp(-.04, .1, swing) }));
  drawStick(ctx, zom(zx, { legs: walkLegs(t, 7, .5), arms: { L: [.5, -.2], R: [.5, -.2] }, headTilt: Math.sin(hit * Math.PI) * .4, lean: .1 }));
  hitBurst(ctx, zx - 140, GY - 370, 1 - sweep(lt, 2.7, 3.6));
} });
// 4 — the stone axe needs to be close: the caveman backs off with his club up
SHOTS.push({ start: 13.2, end: 17.6, tr: 'cut', draw(ctx, lt, t) {
  const cx = lerp(340, 250, ease(sweep(lt, 0.2, 2.6)));
  const zx = lerp(640, 470, ease(sweep(lt, 0, 4.2)));
  meadow(ctx, t);
  drawStick(ctx, cave(cx, { arms: { L: [.35, -.15], R: ik2(.25, -.85) }, face: { eyes: 'normal', look: [.6, 0], mouth: 'smirk' }, lean: -.12 }));
  drawStick(ctx, zom(zx, { legs: walkLegs(t, 6, .45), arms: { L: [.5, -.2], R: [.5, -.2] }, lean: .05 }));
} });
// 5 — get too close, and the zombie grabs him
SHOTS.push({ start: 17.6, end: 20.0, tr: 'whip', draw(ctx, lt, t) {
  const lunge = easeIn(sweep(lt, 0.2, 1.4));
  const zx = lerp(470, 370, lunge);
  const cx = lerp(250, 230, lunge * .4);
  meadow(ctx, t, { dark: .08 * lunge });
  drawStick(ctx, cave(cx, { arms: { L: [.35, -.15], R: ik2(.25, -.85) }, face: { eyes: 'normal', mouth: lt > 1.2 ? 'teeth' : 'smirk', look: [0, 0] }, lean: -.1 }));
  drawStick(ctx, zom(zx, { legs: walkLegs(t, 9, .3), arms: { L: ik2(-.2 - .4 * (1 - lunge), -.55), R: ik2(-.1, -.5) }, face: { eyes: 'normal', mouth: 'grin' }, lean: .25 * lunge }));
} });
// 6 — so his spear keeps the zombie at arm's length
SHOTS.push({ start: 20.0, end: 23.7, tr: 'whip', draw(ctx, lt, t) {
  const push = easeOut(sweep(lt, 0, .6));
  const zx = lerp(370, 530, push * .2 + sweep(lt, .6, 3.2) * .0) + Math.sin(t * 9) * 4;
  const cx = 230 + Math.sin(t * 12) * 2;
  meadow(ctx, t);
  drawStick(ctx, cave(cx, { prop: spearProp, arms: { L: [.25, -.4], R: ik2(.28, -.3) }, face: { eyes: 'normal', mouth: 'frown', look: [.5, 0] }, lean: .1 }));
  drawStick(ctx, zom(zx, { legs: walkLegs(t, 9, .4), arms: { L: ik2(-.1 - .05 * Math.sin(t * 9), -.35), R: ik2(-.05, -.5) }, face: { eyes: 'normal', mouth: 'o' }, lean: .2 }));
} });
// 7 — in most stories only the head matters: the club hits the head
SHOTS.push({ start: 23.7, end: 26.5, tr: 'cut', draw(ctx, lt, t) {
  const hit = sweep(lt, 1.2, 1.5);
  meadow(ctx, t, { dark: .1 });
  drawStick(ctx, cave(300, { arms: { L: [.35, -.15], R: ik2(lerp(.2, .42, easeIn(hit)), lerp(-.9, -.35, easeIn(hit))) }, face: { eyes: 'normal', look: [.6, 0], mouth: 'frown' }, lean: lerp(-.05, .18, hit) }));
  drawStick(ctx, zom(430, { s: S * 1.25, y: GY + 25, legs: idleLegs, arms: { L: [.5, -.2], R: [.5, -.2] }, headTilt: Math.sin(hit * Math.PI) * .3, face: { eyes: 'normal', mouth: 'o' } }));
  hitBurst(ctx, 430 - 60, GY - 540, 1 - sweep(lt, 1.6, 2.4), 9);
} });
// 8 — payoff: the zombie falls and the caveman stands
SHOTS.push({ start: 26.5, end: 30.7, tr: 'cut', draw(ctx, lt, t) {
  const fall = easeIn(sweep(lt, 0.1, 1.2));
  meadow(ctx, t);
  drawStick(ctx, cave(300, { arms: { L: ik2(-.05, -.9), R: [.9, -2.1] }, face: { eyes: 'normal', mouth: 'grin', look: [0, 0] }, lean: -.05 + Math.sin(t * 6) * .02, bob: Math.abs(Math.sin(t * 4)) * .008 }));
  drawStick(ctx, zom(440, { legs: idleLegs, lean: lerp(.05, -1.5, fall), y: GY + lerp(0, 40, fall), arms: { L: [.5, -.2], R: [.5, -.2] }, headTilt: lerp(0, .7, fall), face: { eyes: 'normal', mouth: 'o' } }));
  if (lt > 1.4) { const a = sweep(lt, 1.4, 2.4); star5(ctx, 620, 700, 60 * a, t, '#ffe14d'); }
} });
