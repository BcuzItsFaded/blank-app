// node render.mjs video <out> <part> <parts> | still <out.png> <t...> | thumb <out.png>
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'; import { spawn } from 'child_process'; import fs from 'fs'; import { once } from 'events';
import { INK, shape, ell, poly, rr, line, group, clamp, lerp } from './toon.mjs'; import { REST, human, glow, hash } from './cast.mjs';
import * as A from './aliens.mjs'; import * as X from './sets.mjs'; import { FPS, DUR, IDS, ET, VILL, pose, state, camera, fx, mouthAt } from './show.mjs';
GlobalFonts.registerFromPath(new URL('./node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2', import.meta.url).pathname, 'Luckiest Guy');
const { sin, cos, PI, max, min, floor, abs } = Math, W = 1080, H = 1920;
const text = (c, s, x, y, size, col, o = {}) => { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `${size}px "Luckiest Guy"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const w = c.measureText(s).width; if (o.w && w > o.w) c.scale(o.w / w, o.w / w); c.strokeStyle = o.inkCol || INK; c.lineWidth = o.ink ?? size * .24; c.strokeText(s, 0, size * .07); c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
function actor(c, w, p, who = 'astro') { if (ET.includes(w)) { if (p.a > .01) A.alien(c, p); return; } c.save(); c.globalAlpha = p.a; human(c, who, p); c.restore(); }
const actors = t => IDS.map(w => [w, pose(w, t)]).filter(q => q[1]).sort((a, b) => (a[1].z || 0) * 100 + a[1].y - ((b[1].z || 0) * 100 + b[1].y));
function eyeGlow(c, list, a) { for (const [w, p] of list) { if (!ET.includes(w) || p.a < .05) continue; const s = p.s, y = p.y - 636 * s; for (const d of [-1, 1]) { const x = p.x + (d * 58 + p.turn * 22) * s; glow(c, x, y, 110 * s, '180,160,255', a * p.a); c.save(); c.globalAlpha = a * p.a; shape(c, '#d9ccff', ell(x, y, 27 * s, 40 * s, d * -.5), 0); shape(c, '#0c0714', ell(x, y + 2 * s, 14 * s, 25 * s, d * -.5), 0); c.restore(); } } }
function world(c, t, s, cam) {
  const g = s.g, list = actors(t); c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  const all = () => { for (const [w, p] of list) actor(c, w, p); };
  if (s.k === 'cockpit') { const dark = g('cabdark', 0), space = g('space', 0); X.cockpit(c, t, { alarm: g('alarm', 0), dark, space }); all(); X.console_(c, t, { dark }); if (dark) { c.fillStyle = 'rgba(3,4,20,.45)'; c.fillRect(-200, -200, 1480, 2320); glow(c, 540, 1750, 700, '80,200,255', .35); } }
  if (s.k === 'village') { X.village(c, t); all(); }
  if (s.k === 'bighut') { X.bigHut(c, t); all(); }
  if (s.k === 'hut') { const m = mouthAt('radio', t); X.hut(c, t, { talk: m ? .25 + m.loud : 0, curtain: 0, eyes: 0 }); all(); }
  if (s.k === 'obs') { X.obsHall(c, t); all(); }
  if (s.k === 'run') { X.forest(c, t); all(); }
  if (s.k === 'ext') { X.forest(c, t); const lamps = g('lamps', 1); list.filter(q => q[1].y < 1500).forEach(([w, p]) => actor(c, w, p)); X.ship(c, 540, 1500, .82, { t, lamps, engine: 0 }); list.filter(q => q[1].y >= 1500).forEach(([w, p]) => actor(c, w, p)); if (lamps < 1) { c.fillStyle = `rgba(2,3,16,${.6 * (1 - lamps)})`; c.fillRect(-200, -200, 1480, 2320); } if (lamps < 1) eyeGlow(c, list, 1 - lamps); }
  if (s.k === 'bath') { X.bathroom(c, t); for (const [w, p] of list) actor(c, w, p, 'home'); X.sink(c, t, g('water', 0)); if (g('splash', 0)) X.droplets(c, 260, 1000, t); }
  c.restore();
}
// the reflection, staged per beat: eyes a little too big, then moving on their own
const R = { armL: { x: -30, y: 200, h: 'relax' }, armR: { x: 30, y: 200, h: 'relax' } };
function mirror(c, t, q, stage) {
  const m = mouthAt('daniel', t), k = clamp, mouth = m ? m.m : 'X';
  const base = { mouth, loud: m?.loud || 0, eye: 1.16, turn: 0, smile: -.1, brow: 0, raise: 0, lid: .16, blink: q % 2.7 < .12 ? 1 : 0, breath: sin(t * 2) * 3, ...R };
  const back = { x: 900, y: 1500, s: 1.25, tilt: -.06 };
  if (stage === 'over') return { photo: 1, back, refl: { s: 2.0, x: 450, y: 830, p: { ...base, lid: m ? .3 : .4, smile: .35 } } };
  if (stage === 'notice') { const e = EASE(k((q - .7) / .9)), z = EASE(k((q - .4) / 2)); return { photo: q < 1.4 ? 1 : 0, back, refl: { s: 2.0 + z * .75, x: 450 + z * 80, y: 830 + z * 60, p: { ...base, eye: 1.16 + e * .24, pupil: 1 - e * .25, raise: e, lid: .16 * (1 - e), gape: e * .6, blink: 0 } } }; }
  if (stage === 'flicker') return { flick: 1, back, refl: { s: 2.7, x: 530, y: 880, p: { ...base, eye: 1.4, pupil: .7, raise: 1.1, lid: 0, gape: .8, blink: 0, black: q > .9 && q < 1.12 ? 1 : 0 } } };
  if (stage === 'smile') { const a = EASE(k((q - 1.2) / .6)), b = EASE(k((q - 2.4) / 1.2)); return { back: { x: 860, y: 1480, s: 1.25, tilt: -.06 }, refl: { s: 2.25 + b * .35, x: 470 + b * 60, y: 840 + b * 40, p: { ...base, mouth: 'X', eye: 1.4, lid: 0, blink: 0, smile: -.1 + a * 1.6, brow: a * .5, tilt: EASE(k((q - 1.8) / .8)) * .3, black: q > 2.9 ? 1 : 0 } } }; }
  const z = EASE(k(q / .35)); return { refl: { s: 2.6 + z * 2.6 + q * .4, x: 540 + sin(t * 70) * 14 * (1 - k(q - .8)), y: 960, p: { ...base, mouth: 'D', loud: 1, eye: 1.5, black: 1, smile: .9, brow: 1, lid: 0, blink: 0, tilt: .12, gape: 1.2 } } };
}
const EASE = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
export function frame(c, t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const s = state(t), cam = camera(t), q = cam.q;
  if (cam.shot) { const o = cam.o, k = cam.shot;
    if (k === 'fall') { const b = q - 3.1, a = b > 0 ? max(0, 1 - b) * 30 : 0; c.save(); c.translate(540 + sin(q * 71) * a, 960 + cos(q * 87) * a); c.scale(1.06, 1.06); c.translate(-540, -960); X.fall(c, t, q); c.restore(); }
    if (k === 'pov') X.pov(c, t, q, o); if (k === 'window') X.windowShot(c, t, q, o); if (k === 'tower') X.towerShot(c, t, q); if (k === 'screens') X.screensShot(c, t, q, o); if (k === 'hive') X.hive(c, t, q);
    if (k === 'launch') X.launchShot(c, t, q); if (k === 'orbit') X.orbitShot(c, t, q, o); if (k === 'warp') X.warp(c, t, q); if (k === 'earth') X.earthShot(c, t, q);
    if (k === 'mirror') { const z = 1 + q * .022; c.save(); c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); X.mirrorShot(c, t, q, mirror(c, t, q, o.stage)); c.restore(); } if (k === 'street') X.winShot(c, t, q, { ...o, zoom: .08, tilt: q > 1.9 ? .2 * EASE(clamp((q - 1.9) / .3)) : 0 });
    if (k === 'black' || k === 'end') { c.fillStyle = '#05030a'; c.fillRect(0, 0, W, H); } if (k === 'end') { c.globalAlpha = clamp(q * 5); text(c, 'THE END', 540, 960, 200, '#e8e4ff', { inkCol: '#3a1460' }); c.globalAlpha = 1; } }
  else world(c, t, s, cam);
  c.setTransform(1, 0, 0, 1, 0, 0); for (const f of fx) { const u = (t - f.t) / f.d; if (u < 0 || u >= 1) continue; if (f.k === 'flash') { c.fillStyle = `rgba(255,250,240,${1 - u})`; c.fillRect(0, 0, W, H); } }
}
function thumb(c) {
  X.sky(c, 1); 
  const R = 470; c.save(); c.translate(540, 660); c.scale(1, 1); glow(c, 0, 0, R * 1.7, '170,110,255', .8); shape(c, '#2c4a9a', ell(0, 0, R, R), 12); c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); for (let i = 0; i < 9; i++) shape(c, '#3f8f7a', ell((hash(i) - .5) * 900, (hash(i * 3) - .5) * 900, 60 + hash(i * 5) * 150, 40 + hash(i * 7) * 80, hash(i * 9) * 3), 7);
  const al = c => { c.moveTo(-R, 10); c.quadraticCurveTo(0, -R * .95, R, 10); c.quadraticCurveTo(0, R * .95, -R, 10); c.closePath(); }; shape(c, '#eceaff', al, 0); c.save(); c.beginPath(); al(c); c.clip(); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; line(c, 'rgba(170,80,190,.55)', 5, c => { c.moveTo(cos(a) * R, sin(a) * R); c.quadraticCurveTo(cos(a + .3) * 340, sin(a + .3) * 340, cos(a) * 240, sin(a) * 240); }); } shape(c, '#6a34c8', ell(0, 0, 250, 250), 12); glow(c, 0, 0, 260, '255,150,255', .6); shape(c, '#05020c', ell(0, 0, 150, 170), 0); shape(c, '#fff', ell(-95, -100, 46, 34, -.6), 0); c.restore(); line(c, INK, 20, al); line(c, '#8d9ae0', 8, al); c.restore(); line(c, INK, 12, ell(0, 0, R, R)); c.restore();
  for (let i = 0; i < 9; i++) X.tree(c, -40 + i * 145, 1390 + (i > 2 && i < 6 ? -30 : 20), .55 + hash(i) * .2, 1, i, '#232a55'); X.ground(c, 1380);
  X.smoke(c, 150, 1150, 2, 1);
  for (const [x, y, s, i, tilt] of [[980, 1660, .84, 1, -.17], [840, 1480, .6, 2, -.1], [400, 1420, .45, 3, .12], [970, 2040, 1.02, 4, -.2], [80, 2180, .98, 5, .2]]) A.alien(c, { t: 1, x, y, s, i, tilt, turn: (540 - x) / 900, lx: (540 - x) / 500, hLx: -130, hLy: -250, hRx: 130, hRy: -250 });
  X.ship(c, 215, 1545, .8, { t: 1, rot: -.36, dmg: 1, lamps: 1 });
  human(c, 'astro', { ...REST, t: 1, x: 570, y: 1990, s: 1.32, turn: .1, eye: 1.4, pupil: .45, raise: 1.3, brow: -.6, lid: 0, gape: 1.3, sweat: 1, mouth: 'D', loud: .9, smile: -.7, armL: { x: -50, y: -30, h: 'open', over: 1 }, armR: { x: 50, y: -30, h: 'open', over: 1 } });
  const v = c.createLinearGradient(0, 1560, 0, 1920); v.addColorStop(0, 'rgba(5,2,16,0)'); v.addColorStop(.6, 'rgba(5,2,16,.85)'); c.fillStyle = v; c.fillRect(0, 1560, W, 360);
  text(c, 'DON\u2019T LOOK', 540, 160, 200, '#fff', { rot: -.025, w: 1000 }); text(c, 'INTO THEIR', 540, 1625, 180, '#fff', { rot: -.025, w: 980 }); text(c, 'EYES', 540, 1835, 240, '#ffe45a', { rot: -.025, w: 900 });
}
if (process.argv[1].endsWith('/render.mjs')) {
const [, , mode, out, ...a] = process.argv, cv = createCanvas(W, H), c = cv.getContext('2d');
if (mode === 'thumb') { thumb(c); fs.writeFileSync(out, cv.toBuffer('image/png')); }
else if (mode === 'still') { const n = a.length, cols = n > 1 ? 10 : 1, w = n > 1 ? 216 : W, h = w * 16 / 9, sh = createCanvas(min(n, cols) * w, Math.ceil(n / cols) * h), sc = sh.getContext('2d'); a.map(Number).forEach((t, i) => { frame(c, t); sc.drawImage(cv, (i % cols) * w, floor(i / cols) * h, w, h); if (n > 1) { sc.fillStyle = '#000'; sc.fillRect((i % cols) * w, floor(i / cols) * h, 58, 20); sc.fillStyle = '#fff'; sc.font = '16px Inter'; sc.fillText(t.toFixed(1), (i % cols) * w + 3, floor(i / cols) * h + 15); } }); fs.writeFileSync(out, sh.toBuffer('image/png')); }
else { const [part, parts] = a.map(Number), N = Math.round(DUR * FPS), f0 = floor(N * part / parts), f1 = floor(N * (part + 1) / parts), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'animation', '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '1', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] }); for (let f = f0; f < f1; f++) { frame(c, f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await once(ff.stdin, 'drain'); } ff.stdin.end(); await once(ff, 'close'); }
}
