// usage: node render.mjs video <out> <part> <parts> | node render.mjs still <out.png> <t...> (contact sheet)
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn } from 'child_process'; import fs from 'fs'; import { once } from 'events';
import { INK, CAST, drawChar, shape, ell, poly, rr, stacheHalf, curl, shoebrush, prop, clamp } from './rig.mjs';
import { shop, exterior, chairBack, chairFront, text, FONT, pole } from './sets.mjs';
import { FPS, DUR, pose, spk, setState, camera, fx, flyPos } from './show.mjs';
GlobalFonts.registerFromPath(new URL('./node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2', import.meta.url).pathname, FONT);
const { sin, cos, PI, max, min, floor, abs } = Math, W = 1920, H = 1080;
const group = (c, x, y, r, s, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); };
const pop = (t, d = .32) => t <= 0 ? 0 : t >= d ? 1 : 1 + 2.7 * (t / d - 1) ** 3 + 1.7 * (t / d - 1) ** 2;
const base = o => ({ x: 0, y: 0, sq: 1, turn: 0, lean: 0, breath: 0, mouth: 'X', smile: .8, brow: 0, raise: .5, skew: 0, lid: .08, low: .1, blink: 0, eye: 1, pupil: 1, lx: 0, ly: 0, walk: 0, wob: 0, armL: { x: -34, y: 165, h: 'relax' }, armR: { x: 34, y: 165, h: 'relax' }, stache: null, t: 0, ...o });
function rays(c, t, a, b) { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < 16; i++) { const q = i * PI / 8 + t * .12; c.beginPath(); c.moveTo(960, 560); c.lineTo(960 + cos(q) * 1500, 560 + sin(q) * 1500); c.lineTo(960 + cos(q + PI / 16) * 1500, 560 + sin(q + PI / 16) * 1500); c.closePath(); c.fill(); } }
const NAMES = { gus: 'GUS', dot: 'DOT', wendell: 'WENDELL', plunk: 'MRS. PLUNK' };
function title(c, t) { // four character cards on the theme's bars, then the logo
  const BAR = 1.6, i = floor(t / BAR), q = t - i * BAR, who = ['gus', 'dot', 'wendell', 'plunk'][i], blinkAt = q > .9 && q < 1.04 ? 1 : 0;
  if (who) {
    const [a, b] = [['#22a6a1', '#1c918d'], ['#f2a93b', '#e59a2a'], ['#e4572e', '#cf4a24'], ['#7b4fa0', '#6c4390']][i]; rays(c, t, a, b);
    const beat = abs(sin(t * PI / .4)), k = pop(q, .4), o = { gus: { stache: 'full', armR: { x: 120, y: -40, h: 'thumb' }, armL: { x: -60, y: 100, h: 'fist' } }, dot: { lid: .45, smile: -.1, skew: 1, raise: .2, armL: { x: 112, y: 100, h: 'flat', over: 1 }, armR: { x: -112, y: 88, h: 'flat', over: 1 } }, wendell: { smile: 1, armR: { x: 70, y: -100 - 10 * beat, h: 'open' }, armL: { x: -50, y: 60, h: 'fist', prop: 'clippers', rot: -2.2 } }, plunk: { armL: { x: -30, y: 76, h: 'relax' }, armR: { x: 70, y: 40, h: 'fist' } } }[who];
    const z = { gus: 1.45, dot: 1.18, wendell: 1.62, plunk: 1.8 }[who], X = i % 2 ? 1290 : 630;
    group(c, X, 1010 + (1 - k) * 900, 0, z, () => drawChar(c, who, base({ ...o, turn: (i % 2 ? -.35 : .35), sq: 1 - .03 * beat, tilt: sin(t * PI / .8) * .05, blink: blinkAt, t, wob: t * 4, lx: i % 2 ? -.2 : .2 })));
    text(c, NAMES[who], i % 2 ? 560 : 1390, 560, who === 'plunk' ? 150 : 190, '#fff6e6', { rot: i % 2 ? -.07 : .07, drop: 14, ink: 40, sx: pop(q - .12) || .001, sy: pop(q - .12) || .001 });
  } else {
    const u = t - BAR * 4; rays(c, t, '#f2b632', '#f6c652'); pole(c, 200, 210, 660, t, 120); pole(c, 1720, 210, 660, t, 120);
    const a = pop(u), b = pop(u - .2), d = pop(u - .55, .4); if (a) text(c, 'JUST A', 960, 300, 190, '#fff6e6', { rot: -.04, drop: 14, ink: 42, sx: a, sy: a }); if (b) text(c, 'TRIM', 960, 540, 350, '#e4412e', { drop: 18, ink: 54, sx: b, sy: b });
    if (d) group(c, 960, 800, sin(t * 5) * .03, d * 2.1, () => { const o = u > 1.55; const w = clamp((u - 1.55) / .5); stacheHalf(c, -1); if (!o) stacheHalf(c, 1); else group(c, 20 * w, 260 * w * w, w * .9, 1, () => stacheHalf(c, 1)); });
    if (u > .9) text(c, '"HALF A MUSTACHE"', 960, 990, 66, '#fff6e6', { ink: 18 });
  }
}
function credits(c, t) {
  rays(c, t, '#22a6a1', '#1c918d'); const b = abs(sin(t * PI / .4)), k = pop(t, .5);
  const line = [['wendell', 250, 1.08, 1], ['dot', 600, .92, 1], ['gus', 985, 1.1, 1], ['plunk', 1370, 1.12, -1], ['judge', 1700, .84, -1]];
  line.forEach(([w, x, z, d], i) => { const j = pop(t - i * .15, .45), s = sin(t * PI / .8 + i * .6); group(c, x, 1010 + (1 - j) * 900 - abs(sin(t * PI / .4 + i * .4)) * 16, 0, z, () => drawChar(c, w, base({ stache: w === 'gus' ? 'half' : w === 'plunk' ? 'curl' : w === 'judge' ? 'none' : null, turn: s * .5, tilt: s * .1, lean: s * .1, sq: 1 - .04 * b, lid: w === 'dot' ? .42 : .08, blink: (t * .5 + i * .21) % 1 < .05 ? 1 : 0, t, wob: t * 4, armL: { x: -CAST[w].arm * .8, y: -CAST[w].arm * (.3 + .6 * s), h: 'open' }, armR: { x: CAST[w].arm * .8, y: -CAST[w].arm * (.3 - .6 * s), h: 'open' }, }))); });
  if (k) text(c, 'JUST A TRIM', 960, 140, 150, '#fff6e6', { drop: 12, ink: 34, sx: k, sy: k }); if (t > .8) text(c, t < 4.2 ? 'NO MUSTACHES WERE HARMED. EXCEPT KEVIN.' : 'NEXT WEEK: WENDELL GETS A RAZOR.', 960, 262, 56, '#f6d46b', { ink: 16 });
}
function frame(c, t) {
  const s = setState(t), t2 = floor(t * 12 + 1e-6) / 12; // characters on twos, camera and mouths on ones
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  if (s.k === 'title') return title(c, s.local); if (s.k === 'credits') return credits(c, s.local); if (s.k === 'black') { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; }
  if (s.k === 'card') { rays(c, t, '#e4572e', '#cf4a24'); const k = pop(s.local); text(c, s.text, 960, 540, 380, '#fff6e6', { drop: 22, ink: 60, sx: k || .001, sy: k || .001, rot: -.05 }); return; }
  const cam = camera(t); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  if (s.k === 'ext') return exterior(c, { ...s, t: t2 });
  shop(c, { ...s, t: t2 });
  const sp = spk(t2), P = {}, tq = max(t2, s.t + 1e-3); for (const w in CAST) { const p = pose(w, tq, sp); if (!p) continue; const m = pose(w, t, spk(t)); p.mouth = m.mouth; p.loud = m.loud; P[w] = p; }
  chairBack(c, 1300, 930);
  const order = ['dot', 'gus', 'judge', 'wendell', 'plunk'].filter(w => P[w]);
  for (const w of order) { drawChar(c, w, P[w]); if (w === 'gus' && P.gus.seated) chairFront(c, 1300, 930); }
  for (const f of fx) {
    const q = t2 - f.t; if (q < 0) continue;
    if (f.k === 'fall' && t2 < f.until) { const y = min(f.y + q * 210, 905), l = y >= 905; group(c, f.x + (l ? 40 : sin(q * 5) * 62), y, l ? .08 : sin(q * 5 + 1) * .5, .8, () => stacheHalf(c, 1)); }
    if (f.k === 'brushfall' && s.t <= f.t) { const G = 520, y = 545 + 1300 * q * q, L = 938; let Y = y, r = .28 + q * 7; if (y > L) { const u = q - .55; r = 0; Y = L - max(0, 60 * sin(min(1, u / .28) * PI)) * (u < .28); } group(c, f.x + min(q, .6) * 60, Y, r, 1, () => shoebrush(c)); }
    if (f.k === 'gust' && q < f.d) { const e = q / f.d; for (let i = 0; i < 9; i++) { const a = clamp(e * 1.7 - i * .06), X = f.x0 + (f.x1 - f.x0) * a, y = 470 + (i * 137 % 300), l = 170 * sin(a * PI); if (a > 0 && a < 1) { c.strokeStyle = INK; c.lineWidth = 24; c.lineCap = 'round'; const p = () => { c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + l * .5, y - 26, X + l, y); if (i % 3 === 0) c.arc(X + l, y - 22, 22, PI / 2, -PI * .8, true); c.stroke(); }; p(); c.strokeStyle = '#fff'; c.lineWidth = 11; p(); } } }
    if (f.k === 'fly' && q < f.d) { const [x, y, r] = flyPos(f, t2); group(c, x, y, r, 1.05, () => curl(c)); }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const f of fx) if (f.k === 'flash' && t >= f.t && t < f.t + f.d) { c.fillStyle = `rgba(255,255,255,${clamp((t - f.t) / .2)})`; c.fillRect(0, 0, W, H); }
}
const [, , mode, out, ...a] = process.argv;
if (mode === 'still') {
  const ts = a.map(Number), n = ts.length, cols = n > 1 ? 4 : 1, w = n > 1 ? 640 : 1920, h = w * 9 / 16, sheet = createCanvas(cols * w, Math.ceil(n / cols) * h), sc = sheet.getContext('2d'), cv = createCanvas(W, H), c = cv.getContext('2d');
  ts.forEach((t, i) => { frame(c, t); const x = (i % cols) * w, y = floor(i / cols) * h; sc.drawImage(cv, x, y, w, h); if (n > 1) { sc.fillStyle = '#000'; sc.fillRect(x, y, 92, 30); sc.fillStyle = '#fff'; sc.font = '22px Inter'; sc.fillText(t.toFixed(2), x + 6, y + 22); } }); fs.writeFileSync(out, sheet.toBuffer('image/png'));
} else {
  const [part, parts] = a.map(Number), N = Math.round(DUR * FPS), f0 = floor(N * part / parts), f1 = floor(N * (part + 1) / parts), cv = createCanvas(W, H), c = cv.getContext('2d');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'animation', '-crf', '21', '-pix_fmt', 'yuv420p', '-threads', '1', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) { frame(c, f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await once(ff.stdin, 'drain'); }
  ff.stdin.end(); await once(ff, 'close'); 
}
