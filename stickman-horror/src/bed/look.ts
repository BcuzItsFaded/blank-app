import {clamp, hash, kf, lerp, noise} from '../lib/math';
import {G, grimeTex, makeCanvas, once} from '../lib/stage';

/** jolt: film seconds where the frame smears and ghosts. still: a stretch where nothing may move. edge: how far the dark has crept in */
export type Look = {jolt: number[]; still?: [number, number]; edge: number[][]};
/** the grade: bloom, crushed cold shadows, and a dark that creeps in from the edges as the night goes on */
export const makeLook = (o: Look) => (g: G, frame: number) => {
  const {ctx, W, H} = g, T = frame / 30, S = o.still ?? [-9, -9], quiet = T > S[0] && T < S[1], D = quiet ? S[0] : T, src = ctx.canvas, q = 6, b = once(`bloom${W}`, () => makeCanvas(W / q, H / q)[1]); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high';
  b.globalCompositeOperation = 'source-over'; b.filter = 'brightness(0.82) contrast(2.1) blur(5px)'; b.drawImage(src, 0, 0, W / q, H / q); b.filter = 'none';
  const j = o.jolt.reduce((a, s) => a + (T >= s ? Math.exp(-(T - s) * 9) : 0), 0); if (j > 0.04 && !(quiet && T > S[0] + 0.6)) { const s = 1 + 0.05 * j; ctx.globalAlpha = 0.45 * clamp(j); ctx.globalCompositeOperation = 'lighten'; ctx.drawImage(src, (W - W * s) / 2 + noise(T * 40, 1) * 24 * j, (H - H * s) / 2, W * s, H * s); }
  ctx.globalAlpha = 0.55; ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(src, 0, 0); // contrast
  ctx.globalAlpha = 0.42; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(b.canvas, 0, 0, W, H);
  // cold shadows, bone highlights
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#dbe6ee'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.4; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'color-dodge'; ctx.fillStyle = '#262626'; ctx.fillRect(0, 0, W, H); // enough lift to read on a phone
  // the dark at the edges is alive: two drifting grime fields eat inwards
  const m = once(`edge${W}`, () => makeCanvas(W / 8, H / 8)[1]), w = W / 8, h = H / 8, k = kf(T, o.edge), br = 1 + 0.04 * Math.sin(D * 1.7); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h); m.globalAlpha = 1;
  const gr = m.createRadialGradient(w / 2, h * 0.5, w * 0.36 * br, w / 2, h * 0.5, h * lerp(0.74, 0.6, k)); gr.addColorStop(0, 'rgba(1,2,5,0)'); gr.addColorStop(0.55, `rgba(1,2,5,${0.42 * Math.min(1, k * 1.6)})`); gr.addColorStop(1, `rgba(1,2,5,${0.97 * Math.min(1, k * 1.6)})`); m.fillStyle = gr; m.fillRect(0, 0, w, h); m.globalCompositeOperation = 'source-atop'; m.globalAlpha = 0.5;
  for (const [i, sp] of [[1, 5], [2, -4]]) { const x = ((D * sp + i * 60) % 160 + 160) % 160 - 160; for (let a = x; a < w; a += 160) for (let c = 0; c < h; c += 160) m.drawImage(grimeTex(i), a, c, 161, 161); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(m.canvas, 0, 0, W, H);
  // worn print: a few specks and a hair, never on the still seconds
  if (!quiet) { const s = Math.floor(frame / 2); for (let i = 0; i < 3; i++) if (hash(s, 90 + i) > 0.72) { ctx.fillStyle = `rgba(200,212,226,${0.1 + hash(s, 95 + i) * 0.14})`; ctx.fillRect(hash(s, 91 + i) * W, hash(s, 92 + i) * H, 2 + hash(s, 93) * 3, 2 + hash(s, 94) * 9); } }
  ctx.restore();
};
export const look = makeLook({jolt: [7.5, 25.72, 27.2, 45, 48.62, 68.42, 73.3, 87.6], still: [73.3, 78], edge: [[0, 0.62], [20, 0.72], [36, 0.85], [44, 0.7], [64, 0.85], [73, 0.95], [78, 0.62], [87, 1]]});
