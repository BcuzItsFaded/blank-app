// ---------------- found-footage helpers ----------------
const hh = (t, a = 1) => [(Math.sin(t * 2.3) + .6 * Math.sin(t * 5.7 + 1) + .3 * Math.sin(t * 11.3)) * 6 * a, (Math.sin(t * 1.9 + 2) + .5 * Math.sin(t * 6.1) + .25 * Math.sin(t * 13)) * 7 * a, .006 * a * (Math.sin(t * 1.3) + .5 * Math.sin(t * 4.1))];
function hcam(x, y, z, t, a = 1, bob = 0) { const [dx, dy, r] = hh(t, a); return mul(Tm(W / 2 + dx, H / 2 + dy + bob), mul(R(r), mul(S(z), Tm(-x, -y)))); }
const NZ = []; { let s = 7; for (let k = 0; k < 5; k++) { const [c, x] = canvas(135, 240), im = x.createImageData(135, 240); for (let i = 0; i < im.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = 60 + (s >>> 24) * .75; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); NZ.push(c); } }
function grain(gg, t, a) { if (a <= 0) return; gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.imageSmoothingEnabled = false; gg.globalAlpha = a; gg.drawImage(NZ[Math.floor(t * 24) % NZ.length], 0, 0, W, H); gg.restore(); }
function glitchAt(gg, t, t0, len = .22) {
  const u = t - t0; if (u < 0 || u > len) return; const f = Math.floor(t * 24);
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < 7; k++) { const y = rnd(k, f) * H, h = 30 + rnd(k, f + 3) * 160, dx = (rnd(k, f + 5) - .5) * 220; gg.drawImage(gg.canvas, 0, y, W, h, dx, y, W, h); }
  gg.restore(); grain(gg, t, .55 * (1 - u / len));
}
function beam(gg, t, ax, ay, r, k = 1, hx = 860) {      // the flashlight: everything is dark except its cone and pool
  OC.setTransform(1, 0, 0, 1, 0, 0); OC.globalCompositeOperation = 'source-over'; OC.clearRect(0, 0, W, H);
  OC.fillStyle = `rgba(2,3,10,${beam.dk ?? .955})`; OC.fillRect(0, 0, W, H); OC.globalCompositeOperation = 'destination-out';
  const hy = H + 40, dx = ax - hx, dy = ay - hy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i < 5; i++) { const w1 = r * (.28 + .13 * i); OC.fillStyle = `rgba(0,0,0,${.15 * k})`; OC.beginPath(); OC.moveTo(hx + nx * 16, hy + ny * 16); OC.lineTo(ax + nx * w1, ay + ny * w1); OC.lineTo(ax - nx * w1, ay - ny * w1); OC.lineTo(hx - nx * 16, hy - ny * 16); OC.closePath(); OC.fill(); }
  const gr = OC.createRadialGradient(ax, ay, 0, ax, ay, r * 1.15); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(.55, `rgba(0,0,0,${.85 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); OC.fillStyle = gr; OC.fillRect(ax - r * 1.2, ay - r * 1.2, r * 2.4, r * 2.4);
  OC.globalCompositeOperation = 'source-over';
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(OCc, 0, 0); gg.restore();
  glow(ax, ay, r * 1.2, 'rgba(255,226,160,1)', .17 * k, gg); motes(gg, t, ax - r * .7, ay - r * .7, r * 1.4, r * 1.4, 14, '255,236,200', .45 * k);
  const a = Math.atan2(dx, -dy), M0 = mul(Tm(hx + 6, hy - 30 + 3 * Math.sin(t * 5)), R(a));
  put(gg, K.torch, M0, { shadow: .6 }); put(gg, K.hand, mul(M0, Tm(0, 110)), { shadow: .4 }); glow(hx + 6 + Math.sin(a) * 90, hy - 30 - Math.cos(a) * 90, 110, 'rgba(255,230,170,1)', .45 * k, gg);
}
const pad2 = n => String(Math.floor(n)).padStart(2, '0');
function camHud(gg, t, o = {}) {
  gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0);
  const vg = gg.createRadialGradient(540, 960, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); gg.fillStyle = vg; gg.fillRect(0, 0, W, H);
  gg.strokeStyle = 'rgba(255,255,255,.8)'; gg.lineWidth = 5; for (const [x, y, sx, sy] of [[50, 50, 1, 1], [W - 50, 50, -1, 1], [50, H - 50, 1, -1], [W - 50, H - 50, -1, -1]]) { gg.beginPath(); gg.moveTo(x, y + 46 * sy); gg.lineTo(x, y); gg.lineTo(x + 46 * sx, y); gg.stroke(); }
  const tc = Math.min(t, o.stop ?? 1e9);
  if (!o.noRec && (Math.floor(t * 1.4) % 2 === 0 || o.stop != null && t > o.stop)) { gg.fillStyle = '#e8222a'; gg.beginPath(); gg.arc(92, 128, 15, 0, 7); gg.fill(); }
  gg.font = 'bold 36px monospace'; gg.fillStyle = 'rgba(255,255,255,.92)'; gg.textBaseline = 'alphabetic';
  gg.fillText(o.stop != null && t > o.stop ? 'REC' : 'REC', 120, 140); gg.font = '32px monospace'; gg.fillText(`00:${pad2(tc / 60)}:${pad2(tc % 60)}`, 120, 184);
  gg.strokeStyle = 'rgba(255,255,255,.85)'; gg.lineWidth = 4; gg.strokeRect(W - 186, 104, 64, 30); gg.fillStyle = 'rgba(255,255,255,.85)'; gg.fillRect(W - 120, 114, 7, 10); gg.fillRect(W - 182, 108, 22, 22);
  gg.font = '28px monospace'; gg.textAlign = 'right'; gg.fillText('1 BAR', W - 60, 184); gg.textAlign = 'left';
  gg.restore();
}
function arcs(gg, x, y, t, t0, o = {}) { for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.col || '#f0e3c4'; gg.globalAlpha = (1 - ph) * .8; gg.lineWidth = 7 * (1 - ph) + 2; gg.beginPath(); gg.arc(x, y, r, o.a0 ?? -2.4, o.a1 ?? -.7); gg.stroke(); gg.restore(); } }
function earth(gg, C, y = 900) { put(gg, K.earth, mul(C, Tm(540, y)), { shadow: .8 }); }
function eyesGlow(gg, x, y, sep, r, a, t) { const bl = (t % 3.3) > 3.15 ? .08 : 1; for (const s of [-1, 1]) { glow(x + s * sep, y, r, 'rgba(255,176,50,1)', a * bl, gg); glow(x + s * sep, y, r * .35, 'rgba(255,240,170,1)', a * bl, gg); } }
function mateo(gg, C, t, x, y, s, face, pose, opt = {}) { return drawFigure(gg, K.pMan, mul(C, mk(x, y, face < 0 ? -s : s)), pose, { shadow: 1, expr: 'determined', ...opt }); }
function gunAt(gg, hand, ang, s = 1.2, flip = 1) { put(gg, K.gun, mul(Tm(hand[0], hand[1]), mul(R(ang), mk(0, 0, flip * s))), { shadow: .8 }); }
