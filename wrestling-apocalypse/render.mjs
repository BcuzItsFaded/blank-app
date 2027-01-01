// node render.mjs video <out> <part> <parts> | still <out.png> <t...> | thumb <out.png>
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'; import { spawn } from 'child_process'; import fs from 'fs'; import { once } from 'events';
import { INK, shape, ell, poly, rr, line, group, clamp, lerp } from './toon.mjs'; import { HUM, REST, human, glow, hash } from './cast.mjs';
import * as A from './aliens.mjs'; import * as X from './sets.mjs'; import { FPS, DUR, IDS, ET, pose, state, camera, fx, mouthAt } from './show.mjs';
GlobalFonts.registerFromPath(new URL('./node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2', import.meta.url).pathname, 'Luckiest Guy');
const { sin, cos, PI, max, min, floor, abs } = Math, W = 1080, H = 1920;
const text = (c, s, x, y, size, col, o = {}) => { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `${size}px "Luckiest Guy"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const w = c.measureText(s).width; if (o.w && w > o.w) c.scale(o.w / w, o.w / w); c.strokeStyle = o.inkCol || INK; c.lineWidth = o.ink ?? size * .24; c.strokeText(s, 0, size * .07); c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
const mic = (c, x, y) => { shape(c, '#3a3a52', rr(x - 11, y - 26, 22, 66, 8), 5); shape(c, '#aab0c8', ell(x, y - 40, 24, 26), 6); };
const props = (p, w) => { for (const k of ['armL', 'armR']) { if (p[k].pr === 1) p[k].prop = mic; if (p[k].pr === 2) p[k].prop = (c, x, y) => X.belt(c, x + 6, y - 22, .7); } };
function actor(c, w, p) { if (ET.includes(w)) { if (p.a > .01) A[w](c, p); return; } props(p, w); c.save(); c.globalAlpha = p.a; human(c, w, p); c.restore(); }
function shadowBeast(c, t, k) { if (k <= 0) return; c.save(); c.globalAlpha = min(1, k * 1.2); group(c, 540, 1300 - k * 560, 0, .6 + k * .75, .6 + k * .75, () => { shape(c, 'rgba(14,4,28,.94)', c => { c.moveTo(-560, 900); c.quadraticCurveTo(-470, 100, -250, -40); c.lineTo(-380, -400); c.lineTo(-130, -190); c.quadraticCurveTo(0, -260, 130, -190); c.lineTo(380, -400); c.lineTo(250, -40); c.quadraticCurveTo(470, 100, 560, 900); c.closePath(); }, 8); for (const d of [-1, 1]) { glow(c, d * 110, -40, 170, '255,60,90', .9); shape(c, '#ff5a6a', c => { c.moveTo(d * 40, -20); c.quadraticCurveTo(d * 110, -40, d * 200, -120); c.quadraticCurveTo(d * 180, 20, d * 90, 20); c.closePath(); }, 5); } shape(c, '#b3123c', c => { c.moveTo(-190, 100); c.quadraticCurveTo(0, 180, 190, 100); c.quadraticCurveTo(0, 340 + sin(t * 9) * 20, -190, 100); c.closePath(); }, 7); for (let i = -3; i < 4; i++) shape(c, '#ffe9e0', poly([i * 48 - 18, 128 - abs(i) * 6], [i * 48 + 18, 128 - abs(i) * 6], [i * 48, 190 - abs(i) * 6]), 4); }); c.restore(); }
function world(c, t, s, cam) { const g = s.g; c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  const list = IDS.map(w => [w, pose(w, t)]).filter(q => q[1]).sort((a, b) => (a[1].z || 0) * 100 + a[1].y - ((b[1].z || 0) * 100 + b[1].y));
  if (s.k === 'arena') { X.arena(c, { t, mode: g('crowd', 'cheer'), lights: g('lights', 1), exits: g('exits', 1), screen: g('screen', 0) }); if (g('throne')) X.throne(c); shadowBeast(c, t, g('shadow', 0)); X.beam(c, t, g('beam', 0)); if (g('post')) X.post(c); for (const [w, p] of list) actor(c, w, p); X.ringFront(c); }
  if (s.k === 'back') { X.back(c, t, { lever: g('lever', 0) }); for (const [w, p] of list) actor(c, w, p); }
  c.restore(); }
export function frame(c, t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const s = state(t), cam = camera(t), q = cam.q;
  if (cam.shot) { const o = cam.o, k = cam.shot; const m = mouthAt('unknown', t); X.mouthNow.m = m?.m || 'X'; X.mouthNow.loud = m?.loud || 0;
    if (k === 'ext') X.ext(c, t, q, o); if (k === 'crowd') X.crowdShot(c, t, o); if (k === 'bell') X.bell(c, t, q); if (k === 'planets') X.planets(c, t, q); if (k === 'rule') X.rule(c, t, q, o); if (k === 'screen') X.screenShot(c, t, q, o);
    if (k === 'black' || k === 'end') { c.fillStyle = '#05030a'; c.fillRect(0, 0, W, H); } if (k === 'end') { c.globalAlpha = clamp(q * 5); text(c, 'THE END', 540, 960, 200, '#ffe45a', { inkCol: '#3a1460' }); c.globalAlpha = 1; } }
  else world(c, t, s, cam);
  c.setTransform(1, 0, 0, 1, 0, 0); for (const f of fx) { const u = (t - f.t) / f.d; if (u < 0 || u >= 1) continue;
    if (f.k === 'flash') { c.fillStyle = `rgba(255,250,240,${1 - u})`; c.fillRect(0, 0, W, H); } if (f.k === 'flicker' && floor(u * 9) % 2) { c.fillStyle = 'rgba(5,3,14,.75)'; c.fillRect(0, 0, W, H); }
    if (f.k === 'confetti') for (let i = 0; i < 140; i++) { const y = ((t - f.t) * (260 + hash(i) * 220) + hash(i * 3) * 2200) % 2200 - 140 - (1 - min(1, (t - f.t) / 1.2)) * 900; group(c, hash(i * 7) * W + sin(t * 2 + i) * 30, y, t * 4 + i, 1, abs(sin(t * 5 + i)) + .2, () => { c.fillStyle = ['#ffe45a', '#ff5a6a', '#38b6ff', '#6fe8a0', '#fff'][i % 5]; c.fillRect(-9, -14, 18, 28); }); } } }
function thumb(c) {
  const g = c.createRadialGradient(540, 760, 80, 540, 900, 1400); g.addColorStop(0, '#6a2ab0'); g.addColorStop(.55, '#25104e'); g.addColorStop(1, '#070316'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  X.saucer(c, 540, 500, .95, 1); X.beam(c, 1, .55); A.overlord(c, { t: 1, x: 540, y: 1620, s: 1.12, glow: 1, mouth: 'D', loud: 1, a0x: -430, a0y: -800, a1x: 430, a1y: -800, a2x: -390, a2y: -420, a3x: 390, a3y: -420 });
  const P = o => ({ ...REST, t: 1, ...o }), f = { eye: 1.1, raise: .2, brow: .9, lid: .1, mouth: 'D', loud: .9, sweat: 1, smile: -.3 };
  human(c, 'titan', P({ ...f, x: 250, y: 2060, s: 1.4, turn: .35, lx: .5, ly: -.3, armL: { x: -90, y: -40, h: 'fist' }, armR: { x: 40, y: 60, h: 'fist', over: 1 } }));
  human(c, 'fantasma', P({ eye: 1.35, pupil: .5, raise: 1.2, brow: -.5, lid: 0, gape: 1.2, mouth: 'X', x: 850, y: 2080, s: 1.3, turn: -.35, lx: -.5, ly: -.4, shades: 9, armL: { x: -60, y: 20, h: 'open', over: 1 }, armR: { x: 90, y: -40, h: 'open' } }));
  const v = c.createLinearGradient(0, 1500, 0, 1920); v.addColorStop(0, 'rgba(5,2,16,0)'); v.addColorStop(1, 'rgba(5,2,16,.85)'); c.fillStyle = v; c.fillRect(0, 1500, W, 420);
  text(c, 'WRESTLE', 540, 180, 250, '#fff', { rot: -.03, w: 1000 }); text(c, 'OR LOSE', 540, 1600, 220, '#fff', { rot: -.03, w: 980 }); text(c, 'EARTH', 540, 1805, 290, '#ffe45a', { rot: -.03, w: 1000 });
}
if (process.argv[1].endsWith('/render.mjs')) {
const [, , mode, out, ...a] = process.argv, cv = createCanvas(W, H), c = cv.getContext('2d');
if (mode === 'thumb') { thumb(c); fs.writeFileSync(out, cv.toBuffer('image/png')); }
else if (mode === 'still') { const n = a.length, cols = n > 1 ? 10 : 1, w = n > 1 ? 216 : W, h = w * 16 / 9, sh = createCanvas(min(n, cols) * w, Math.ceil(n / cols) * h), sc = sh.getContext('2d'); a.map(Number).forEach((t, i) => { frame(c, t); sc.drawImage(cv, (i % cols) * w, floor(i / cols) * h, w, h); if (n > 1) { sc.fillStyle = '#000'; sc.fillRect((i % cols) * w, floor(i / cols) * h, 58, 20); sc.fillStyle = '#fff'; sc.font = '16px Inter'; sc.fillText(t.toFixed(1), (i % cols) * w + 3, floor(i / cols) * h + 15); } }); fs.writeFileSync(out, sh.toBuffer('image/png')); }
else { const [part, parts] = a.map(Number), N = Math.round(DUR * FPS), f0 = floor(N * part / parts), f1 = floor(N * (part + 1) / parts), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'animation', '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '1', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] }); for (let f = f0; f < f1; f++) { frame(c, f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await once(ff.stdin, 'drain'); } ff.stdin.end(); await once(ff, 'close'); }
}
