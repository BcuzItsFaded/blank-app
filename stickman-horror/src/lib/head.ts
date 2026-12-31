import {style} from './ik';
import {TAU, clamp, hash, lerp, mix, noise, rgb} from './math';
import type {Ctx} from './stage';

export type Face = {turn: number; lx: number; ly: number; blink: number; fear: number; mouth: number; back?: boolean; mut: number; jaw?: number; glint?: number; black?: number; throat?: string; skin?: number[]; blank?: number};
export const face0: Face = {turn: 0, lx: 0, ly: 0, blink: 0, fear: 0, mouth: 0, mut: 0};
export const SKIN = [206, 209, 210], ASH = [122, 124, 126], HIDE = [50, 52, 60];

/** one head for both: mut 0 = man, 1 = the thing he turns into. Origin = centre of skull */
export const drawHead = (c: Ctx, x: number, y: number, r: number, rot: number, f: Face, seed: number, sil?: string) => {
  const m = f.mut, jaw = f.jaw ?? 0, big = r > 90, lw = Math.max(2.4, r * (big ? (style.rich ? 0.042 : 0.028) : 0.085));
  const rx = r * lerp(1, 0.86, m), top = r * lerp(1, 1.12, m), bot = r * lerp(1, 1.5, m) + jaw * r * 1.0;
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath();
  const N = big ? 90 : 40; for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, s = Math.sin(a), co = Math.cos(a), nar = s > 0 ? lerp(1, 1 - 0.36 * s * s, m) : 1, w = 1 + (sil ? 0 : big ? noise((i % N) * 0.4, seed) * 0.005 : (hash(i % 40, seed) - 0.5) * 0.022);
    const px = co * rx * nar * w, py = (s > 0 ? s * bot : s * top) * w; i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  if (sil) { c.fillStyle = sil; c.fill(); c.restore(); return; }
  c.strokeStyle = '#08080b'; c.lineWidth = lw * 2; c.stroke();
  const base = mix(f.skin ?? SKIN, ASH, m), g = c.createRadialGradient(-rx * 0.35, -top * 0.4, r * 0.1, 0, r * 0.1, r * lerp(1.35, 1.75, m) + jaw * r);
  g.addColorStop(0, rgb(mix(base, [255, 255, 255], 0.22))); g.addColorStop(0.55, rgb(base)); g.addColorStop(1, rgb(mix(base, [18, 20, 30], style.rich ? 0.3 : 0.72)));
  c.fillStyle = g; c.fill(); c.save(); c.clip();
  if (style.rich) { // one soft shadow down the far side and under the chin, and a few loose pencil strokes in it
    const q = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.65, -r * 0.12, -r * 0.1, r * 1.32); q.addColorStop(0, 'rgba(52,56,80,0)'); q.addColorStop(0.55, 'rgba(52,56,80,.22)'); q.addColorStop(1, 'rgba(30,32,52,.72)'); c.fillStyle = q; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.6);
    if (big) { c.strokeStyle = 'rgba(20,20,34,.34)'; c.lineWidth = r * 0.012; c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const a = 0.12 + i * 0.1, l = r * (0.1 + hash(i, 91) * 0.13); c.beginPath(); c.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.lineTo(Math.cos(a) * r * 0.95 - l, Math.sin(a) * r * 0.95 - l * 0.5); c.stroke(); } }
  }
  // pencil hatching on the shaded side
  c.strokeStyle = 'rgba(12,12,20,.30)'; c.lineWidth = Math.max(0.7, r * 0.012);
  const hn = style.rich ? 0 : big ? 26 : 7; for (let i = 0; i < hn; i++) { const k = i / hn, hx = rx * (0.28 + k * 0.8), hy = -top * 0.7 + hash(i, 4) * r * 0.5; c.beginPath(); c.moveTo(hx, hy + k * r * 0.4); c.lineTo(hx - r * 0.34, hy + r * (0.5 + k * 0.6)); c.stroke(); }
  if (m > 0.3 && !f.back) { // cracked, stretched skin
    c.strokeStyle = `rgba(10,10,16,${0.6 * m})`; for (let i = 0; i < (big ? 15 : 4); i++) { let px = (hash(i, 21) - 0.5) * rx * 1.9, py = -top * 0.95 + hash(i, 22) * r * 2; c.beginPath(); c.moveTo(px, py); for (let j = 0; j < 6; j++) { px += (hash(i * 9 + j, 23) - 0.5) * r * 0.2; py += r * 0.07; c.lineTo(px, py); } c.stroke(); }
  }
  c.restore();
  if (!f.back) {
    if (m < 0.75) { const X0 = f.turn * rx * 0.52, k = (style.rich ? 0.12 : big ? 0.62 : 0.4) * (0.55 + 0.45 * f.fear); for (const s of [-1, 1]) { const qx = X0 + s * rx * 0.36, q = c.createRadialGradient(qx, 0, r * 0.05, qx, r * 0.02, r * 0.46); q.addColorStop(0, `rgba(26,24,38,${k})`); q.addColorStop(0.55, `rgba(30,28,42,${k * 0.6})`); q.addColorStop(1, 'rgba(30,28,42,0)'); c.save(); c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); c.clip(); c.fillStyle = q; c.fillRect(-r * 1.2, -r, r * 2.4, r * 2); if (big && !style.rich) { const z = c.createRadialGradient(s * rx * 0.86, r * 0.42, 0, s * rx * 0.86, r * 0.42, r * 0.5); z.addColorStop(0, 'rgba(20,20,32,.55)'); z.addColorStop(1, 'rgba(20,20,32,0)'); c.fillStyle = z; c.fillRect(-r * 1.2, -r, r * 2.4, r * 2); c.strokeStyle = 'rgba(14,14,22,.42)'; c.lineWidth = r * 0.008; for (let i = 0; i < 9; i++) { const y = r * (0.3 + i * 0.045), x = s * rx * (0.94 - i * 0.035); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * r * 0.1, y + r * 0.05, x - s * r * 0.17, y + r * 0.13); c.stroke(); } } c.restore(); } }
    const ox = f.turn * rx * 0.52, sq = 1 - Math.abs(f.turn) * 0.32, sp = rx * lerp(0.36, 0.42, m) * sq, ey = -r * 0.06 + f.ly * r * 0.05;
    for (const s of [-1, 1]) {
      const ex = ox + s * sp + f.lx * r * 0.04, side = 1 - Math.max(0, s * f.turn) * 0.5; if (Math.abs(f.turn) > 0.86 && s === Math.sign(f.turn)) continue;
      const er = r * lerp(0.17, 0.2, f.fear) * side, eh = r * lerp(0.2, 0.31, f.fear) * (1 - f.blink * 0.94);
      if (m < 0.75) {
        c.globalAlpha = clamp(1 - m * 1.35); c.beginPath(); c.ellipse(ex, ey, er, Math.max(eh, r * 0.018), 0, 0, TAU); c.fillStyle = style.rich ? '#ffffff' : '#f0f1ee'; c.fill(); c.strokeStyle = '#0a0a0e'; c.lineWidth = lw * 0.75; c.stroke();
        if (f.blink < 0.9) {
          const pr = r * (style.rich ? lerp(0.12, 0.088, f.fear) : lerp(0.1, 0.062, f.fear)); c.save(); c.clip(); if (style.rich) { const q = c.createLinearGradient(0, ey - eh, 0, ey + eh * 0.2); q.addColorStop(0, 'rgba(24,24,40,.5)'); q.addColorStop(1, 'rgba(24,24,40,0)'); c.fillStyle = q; c.fillRect(ex - er, ey - eh, er * 2, eh * 2); } c.beginPath(); c.arc(ex + f.lx * er * 0.55, ey + f.ly * eh * 0.5, pr, 0, TAU); c.fillStyle = '#08080c'; c.fill();
          if (big) { c.strokeStyle = 'rgba(120,20,26,.55)'; c.lineWidth = r * 0.006; for (let i = 0; i < (style.rich ? 0 : 7); i++) { const a = hash(i, 31 + s) * TAU; c.beginPath(); c.moveTo(ex + Math.cos(a) * er, ey + Math.sin(a) * eh); c.quadraticCurveTo(ex + Math.cos(a + 0.3) * er * 0.8, ey + Math.sin(a) * eh * 0.8, ex + Math.cos(a - 0.1) * er * 0.6, ey + Math.sin(a - 0.1) * eh * 0.62); c.stroke(); } c.beginPath(); c.arc(ex + f.lx * er * 0.55 - pr * 0.35, ey + f.ly * eh * 0.5 - pr * 0.4, pr * 0.25, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
          c.restore();
        }
        c.strokeStyle = 'rgba(20,20,30,.5)'; c.lineWidth = lw * 0.45; for (let i = 0; i < (style.rich ? 0 : big ? 3 : 1); i++) { c.beginPath(); c.ellipse(ex, ey + eh * 0.4 + i * r * 0.035, er * (1.05 + i * 0.08), eh * 0.92, 0, 0.55, Math.PI - 0.55); c.stroke(); } // tired eyes
        c.strokeStyle = '#0a0a0e'; c.lineWidth = lw * 0.95; c.beginPath(); c.moveTo(ex - s * er * 1.1, ey - eh - r * lerp(0.1, 0.2, f.fear)); c.quadraticCurveTo(ex, ey - eh - r * lerp(0.17, 0.2, f.fear), ex + s * er * 1.2, ey - eh - r * lerp(0.1, 0.03, f.fear)); c.stroke(); c.globalAlpha = 1;
      }
      if (f.black) { c.globalAlpha = clamp(f.black); c.beginPath(); c.ellipse(ex, ey, er * 1.12, Math.max(eh, r * 0.2) * 1.08, 0, 0, TAU); c.fillStyle = '#010102'; c.fill(); c.globalAlpha = 1; }
      if (m > 0.05) { // hollow pit
        c.globalAlpha = clamp(m * 1.6); const pr = r * lerp(0.12, 0.3, m) * side, q = c.createRadialGradient(ex, ey, pr * 0.3, ex, ey, pr * 1.6); q.addColorStop(0, '#000'); q.addColorStop(0.55, 'rgba(2,2,5,.98)'); q.addColorStop(1, 'rgba(6,6,12,0)');
        c.fillStyle = q; c.beginPath(); c.ellipse(ex, ey, pr * 1.6, pr * 1.9, s * 0.16, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(4,4,8,.85)'; c.lineWidth = r * 0.03; for (let i = 0; i < 3; i++) { const dx = ex + (i - 1) * pr * 0.45; c.beginPath(); c.moveTo(dx, ey + pr); c.quadraticCurveTo(dx + r * 0.02, ey + pr * 1.7, dx - r * 0.01, ey + pr * (1.9 + hash(i, 44 + s) * 1.3)); c.stroke(); }
        if (f.glint) { c.globalAlpha = f.glint; c.fillStyle = '#e9eef2'; c.beginPath(); c.arc(ex + f.lx * pr * 0.4, ey + f.ly * pr * 0.4, Math.max(1.1, r * 0.03), 0, TAU); c.fill(); }
        c.globalAlpha = 1;
      }
    }
    const my = r * lerp(0.52, 0.72, m), mw = r * lerp(lerp(0.2, 0.15, f.mouth), 0.46, m) * sq, mh = r * (f.mouth * 0.15 * (1 - m)) + jaw * r * 0.78;
    if (mh > r * 0.03) {
      c.beginPath(); for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, px = ox * 0.95 + Math.cos(a) * mw * (1 + jaw * 0.1), py = my + mh * 0.6 + Math.sin(a) * mh * (1 + (hash(i % 20, 51) - 0.5) * 0.12); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath();
      c.fillStyle = '#040406'; c.fill(); c.strokeStyle = '#08080b'; c.lineWidth = lw * 0.8; c.stroke();
      if (jaw > 0.15) { c.save(); c.clip(); const q = c.createRadialGradient(ox, my + mh, 0, ox, my + mh, mh); q.addColorStop(0, f.throat ?? 'rgba(110,12,20,.75)'); q.addColorStop(1, 'rgba(8,0,4,0)'); c.fillStyle = q; c.fillRect(-r * 2, 0, r * 4, r * 4);
        const teeth = big ? 13 : 6; for (let i = 0; i < teeth; i++) for (const s of [-1, 1]) { const k = (i + 0.5) / teeth * 2 - 1, tx = ox + k * mw * 1.02, e = Math.sqrt(1 - k * k), ty = my + mh * 0.6 + s * mh * e, l = mh * (0.24 + hash(i, 60 + s) * 0.3); c.beginPath(); c.moveTo(tx - mw * 0.05, ty); c.lineTo(tx + mw * 0.05, ty); c.lineTo(tx + (hash(i, 63) - 0.5) * mw * 0.06, ty - s * l); c.closePath(); c.fillStyle = '#a9a798'; c.fill(); }
        c.strokeStyle = 'rgba(150,148,146,.8)'; c.lineWidth = r * 0.016; for (let i = 0; i < 4; i++) { const k = hash(i, 71) * 1.6 - 0.8; c.beginPath(); c.moveTo(ox + k * mw, my - mh * 0.4); c.quadraticCurveTo(ox + k * mw * 0.8, my + mh * 0.6, ox + k * mw * 1.05, my + mh * 1.6); c.stroke(); } c.restore(); }
    } else {
      c.strokeStyle = '#0a0a0e'; c.lineWidth = lw * 0.9; c.beginPath(); for (let i = 0; i <= 8; i++) { const k = i / 8 * 2 - 1; const px = ox * 0.95 + k * mw, py = my + lerp(k * k * r * 0.05 * f.fear, -k * k * r * 0.12, m) + noise(i * 1.3 + (f.fear > 0.6 ? seed : 0), 80) * r * 0.012 * (1 + f.fear * 2); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
      if (m > 0.5) { c.lineWidth = lw * 0.4; for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1, py = my - k * k * r * 0.12; c.beginPath(); c.moveTo(ox + k * mw, py - r * 0.06); c.lineTo(ox + k * mw, py + r * 0.06); c.stroke(); } }
    }
  }
  c.restore();
};

/** the back of its skull, near-black with a cold rim: for shots over its shoulder */
export const drawBackHead = (c: Ctx, x: number, y: number, r: number, rot: number, seed: number) => {
  c.save(); c.translate(x, y); c.rotate(rot); const path = () => { c.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, s = Math.sin(a), n = s > 0 ? 1 - 0.36 * s * s : 1, w = 1 + noise((i % 80) * 0.5, seed) * 0.012; const px = Math.cos(a) * r * 0.86 * n * w, py = s * r * (s > 0 ? 1.5 : 1.12) * w; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
  path(); c.strokeStyle = '#010103'; c.lineWidth = r * 0.07; c.stroke(); c.fillStyle = '#0c0e13'; c.fill(); c.save(); path(); c.clip();
  const g = c.createRadialGradient(r * 0.22, r * 0.25, r * 0.55, 0, r * 0.1, r * 1.32); g.addColorStop(0, 'rgba(120,138,160,0)'); g.addColorStop(0.72, 'rgba(110,128,150,.10)'); g.addColorStop(1, 'rgba(160,180,204,.62)'); c.fillStyle = g; c.fillRect(-r * 2, -r * 2, r * 3, r * 4);
  for (let i = 0; i < 34; i++) { const a = hash(i, 4) * 2.4 + 2.6, q = r * (0.6 + hash(i, 5) * 0.4); c.strokeStyle = `rgba(150,168,190,${0.08 + hash(i, 6) * 0.2})`; c.lineWidth = r * 0.012; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q * 1.1); c.lineTo(Math.cos(a) * q + r * 0.1, Math.sin(a) * q * 1.1 + r * 0.3); c.stroke(); }
  for (let i = 0; i < 6; i++) { let px = (hash(i, 21) - 0.6) * r, py = -r + hash(i, 22) * r; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = r * 0.018; c.beginPath(); c.moveTo(px, py); for (let j = 0; j < 7; j++) { px += (hash(i * 9 + j, 23) - 0.5) * r * 0.22; py += r * 0.1; c.lineTo(px, py); } c.stroke(); }
  c.restore(); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.26; c.strokeStyle = 'rgba(8,9,13,.95)'; c.lineWidth = r * 0.014; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 1.08); c.quadraticCurveTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.2, Math.cos(a + 0.14) * r * (1.08 + hash(i, 8) * 0.2), Math.sin(a + 0.2) * r * 1.1); c.stroke(); } c.restore();
};
