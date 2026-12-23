// Thumbnail: his portrait between the two cities, one line, two empty suns.
import { buildPath } from './geom.js'; import { Pen, S } from './scenes.js'; import { prepare, drawLine } from './ink.js'; import { makePaper, drawPaper, makeTooth, drawTooth, vignette } from './paper.js'; import { worldToScreen } from './cam.js';
await document.fonts.load('700 100px Caveat', 'HE?!');
const c = document.getElementById('c'), ctx = c.getContext('2d'), W = 1080, H = 1920;
const hiro = new Pen(-30, 0); hiro.s(-10, 0).s(0, -16, 10, -16, 18, 0).l(20, 0, 20, -54, 40, -54, 40, -96).s(41, -114, 54, -124).l(55, -142, 56, -124).s(69, -114, 70, -96).l(40, -96, 34, -90, 76, -90, 70, -96, 70, -54, 90, -54, 90, 0, 80, 0, 80, -20, 70, -20, 70, 0, 60, 0, 60, -20, 50, -20, 50, 0, 40, 0, 40, -20, 30, -20, 30, 0, 100, 0);
const naga = new Pen(0, 0); naga.l(8, 0, 8, -96).s(8, -112, 20, -120).l(20, -132, 20, -128, 15, -128, 25, -128, 20, -128, 20, -120).s(32, -112, 32, -96).l(8, -96, 32, -96, 32, -62, 46, -78, 60, -62, 60, -96).s(60, -112, 72, -120).l(72, -132, 72, -128, 67, -128, 77, -128, 72, -128, 72, -120).s(84, -112, 84, -96).l(60, -96, 84, -96, 84, 0, 54, 0, 54, -22).s(54, -34, 46, -38, 38, -34, 38, -22).l(38, 0, 84, 0).s(100, -20, 120, -30, 140, -28);
const seg = (d, tf, t) => ({ id: 'x' + t, style: { tr: 0, dry: 0 }, t: [t, t + 3], parts: [{ d: d.pts, tf }], slowK: 1 });
const P = prepare(buildPath([seg(hiro, { x: -164, y: 0, s: .68 }, 0), seg(S.portrait(new Pen()), { x: -100, y: 0 }, 3), seg(naga, { x: 102, y: 0, s: .68 }, 6)]));
window.render = () => {
  const cam = { cx: 0, cy: 12, k: 3.1, r: 0, z: 3.1 }, M = worldToScreen(cam, W, H); drawPaper(ctx, makePaper(), cam, W, H);
  for (const x of [-128, 128]) { const [a, b] = M(x, -70), r = 300, g = ctx.createRadialGradient(a, b, 40, a, b, r); g.addColorStop(0, '#fff'); g.addColorStop(.62, 'rgba(255,255,255,.95)'); g.addColorStop(.66, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  P.WID.forEach((w, i) => { P.WID[i] = 3.1; }); drawLine(ctx, P, P.N - 1, M, cam.k); drawTooth(ctx, makeTooth(), cam, W, H); vignette(ctx, W, H, .55);
  ctx.fillStyle = 'rgb(29,26,23)'; ctx.textAlign = 'center'; ctx.font = '700 236px Caveat'; ctx.fillText('HE SURVIVED', W / 2, 1235, 960); ctx.font = '700 370px Caveat'; ctx.fillText('BOTH?!', W / 2 - 14, 1530, 930);
};
window.DUR = 1; window.READY = true;
