const gl = (gg, x, y, r, col, a) => glow(x, y, r, col, a, gg);
// ---------------- the alley in perspective ----------------
const AL = { f: 640, vx: 960, vy: 450, hw: 2.0, camH: 1.55, wh: 4.4, ZE: 17 };
const prj = (X, Y, Z, cz) => { const d = Z - cz; return [AL.vx + X / d * AL.f, AL.vy + (AL.camH - Y) / d * AL.f]; };
const PALM = {
  dusk: { sky: ['#232a5c', '#8a4a66', '#f0a15a'], fog: '255,176,120', wash: 0, ww: '#b4795a' },
  night: { sky: ['#04061a', '#0d1233', '#1c2250'], fog: '150,160,205', wash: .55, ww: '#b4795a' },
  day: { sky: ['#6fa0d8', '#a9c8e6', '#f6e3b8'], fog: '255,236,200', wash: 0, ww: '#e0a070' },
};
function wallM(side, cz, Z, Y0, k = 1) {      // a flat piece (1 m = 100 px) standing on a wall: x runs along the alley, y up
  const P0 = prj(side * AL.hw, Y0, Z, cz), Pz = prj(side * AL.hw, Y0, Z + .5, cz), Pm = prj(side * AL.hw, Y0, Z - .5, cz), Py = prj(side * AL.hw, Y0 + 1, Z, cz);
  const ax = [(Pz[0] - Pm[0]) / 100 * k, (Pz[1] - Pm[1]) / 100 * k], b = [-(Py[0] - P0[0]) / 100 * k, -(Py[1] - P0[1]) / 100 * k];
  return [ax[0], ax[1], b[0], b[1], P0[0], P0[1]];
}
const mixc = (a, b, u) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * u)).join(',')})`; };
const DOORZ = [[2.6, 6.8, 11.0, 15.0], [4.4, 8.6, 12.8]], WINZ = [[4.7, 9.0, 13.1], [6.55, 10.8, 14.9]], LAMPZ = [[3.6, 7.9, 12.1], [5.5, 9.75, 13.9]];   // laid out so no door, window or lamp overlaps another or crosses the end wall
function alley(g, t, o = {}) {
  const cz = o.cz ?? .5, mode = o.mode || 'dusk', M = PALM[mode], Z0 = cz + 1.0, ZE = AL.ZE, lampK = o.lamp ?? 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const sg = g.createLinearGradient(0, 0, 0, AL.vy + 40); sg.addColorStop(0, M.sky[0]); sg.addColorStop(.6, M.sky[1]); sg.addColorStop(1, M.sky[2]); g.fillStyle = sg; g.fillRect(0, 0, W, H);
  if (mode === 'night') { g.fillStyle = 'rgba(240,240,255,.8)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(rnd(k, 3) * W, rnd(k, 4) * 360, .8 + rnd(k, 5) * 1.3, 0, 7); g.fill(); } }
  const quad = (a, b, c, d, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill(); };
  // the end wall, with the shrine niche
  const e0 = prj(-AL.hw, 0, ZE, cz), e1 = prj(AL.hw, AL.wh, ZE, cz); quad([e0[0], e0[1]], [e1[0], e0[1]], [e1[0], e1[1]], [e0[0], e1[1]], mixc('#8b5a48', '#6a3f38', 0));
  g.restore();
  const Me = mul(Tm(prj(0, 0, ZE, cz)[0], prj(0, 0, ZE, cz)[1]), S(AL.f / (ZE - cz) / 100 * .9));
  const nA = o.niche ?? 1; if (nA > 0) { const np = prj(0, 1.0, ZE, cz), ns = AL.f / (ZE - cz) / 100 * .85; gl(g, np[0], np[1] - 130 * ns, 300 * ns + 40, 'rgba(255,170,70,1)', .75 * nA * lampK); put(g, K.virgin, mul(Tm(np[0], np[1] - 30 * ns), S(ns * .95)), { shadow: 0 }); put(g, K.niche, mul(Tm(np[0], np[1]), S(ns)), { shadow: .6 }); for (let k = -2; k <= 2; k++) { const fx = np[0] + k * 34 * ns, fy = np[1] - 52 * ns; gl(g, fx, fy - 8 * ns, 38 * ns + 6, 'rgba(255,190,90,1)', .95 * nA * flick(t, k) * lampK); } }
  // the walls, in slices that fade into the mist
  const nseg = 17;
  for (const side of [-1, 1]) for (let i = 0; i < nseg; i++) {
    const za = Math.max(Z0, cz + i * 1.0 + ((cz % 1 + 1) % 1) * 0 - 0), z1 = Z0 + (i) * ((ZE - Z0) / nseg), z2 = Z0 + (i + 1) * ((ZE - Z0) / nseg) + .05, u = Math.min(1, (z1 - cz) / 16);
    const a = prj(side * AL.hw, 0, z1, cz), b = prj(side * AL.hw, AL.wh, z1, cz), c = prj(side * AL.hw, AL.wh, z2, cz), d = prj(side * AL.hw, 0, z2, cz);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = mixc(side < 0 ? M.ww : '#a76a4e', '#7c5a58', u * .7); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
    const a2 = prj(side * AL.hw, .45, z1, cz), d2 = prj(side * AL.hw, .45, z2, cz); g.fillStyle = 'rgba(70,40,40,.35)'; g.beginPath(); g.moveTo(...a); g.lineTo(...a2); g.lineTo(...d2); g.lineTo(...d); g.closePath(); g.fill();
    const e1 = prj(side * AL.hw, AL.wh + .32, z1, cz), e2 = prj(side * AL.hw, AL.wh + .32, z2, cz), f1 = prj(side * AL.hw, AL.wh - .12, z1, cz), f2 = prj(side * AL.hw, AL.wh - .12, z2, cz); g.fillStyle = mixc('#8e3b2e', '#6a4a52', u * .6); g.beginPath(); g.moveTo(...f1); g.lineTo(...e1); g.lineTo(...e2); g.lineTo(...f2); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,12,16,.45)'; g.beginPath(); g.moveTo(...f1); g.lineTo(...b); g.lineTo(...c); g.lineTo(...f2); g.closePath(); g.fill();
    g.restore();
  }
  // doors, windows, lamps, eaves on both walls (far to near)
  const items = []; for (const side of [-1, 1]) { for (const z of (side < 0 ? DOORZ[0] : DOORZ[1])) items.push([z, side, 'door']); for (const z of (side < 0 ? WINZ[0] : WINZ[1])) items.push([z, side, 'win']); for (const z of (side < 0 ? LAMPZ[0] : LAMPZ[1])) items.push([z, side, 'lamp']); }
  items.sort((p, q) => q[0] - p[0]);
  for (const [z, side, kind] of items) {
    const dN = kind === 'door' ? 1.1 : 2.4, near = Math.min(1, (z - cz - dN) / .8); if (near <= 0) continue; const fog = Math.min(.8, (z - cz) / 20);
    
    if (kind === 'door') put(g, K.dArch, wallM(side, cz, z, 0), { shadow: .5, alpha: (1 - fog * .4) * near });
    if (kind === 'win') { const Mw = wallM(side, cz, z, 1.35), p = prj(side * AL.hw, 2.2, z, cz), lit = o.lit?.(z, side) ?? .9; gl(g, p[0], p[1], 150 / ((z - cz) / 6) + 20, 'rgba(255,190,100,1)', (.0 + .5 * lit * (mode === 'night' ? 1 : .5)) * near); put(g, K.winG, Mw, { shadow: .5, alpha: (1 - fog * .4) * near }); }
    if (kind === 'lamp') { const Mw = wallM(side, cz, z, 2.4), p = prj(side * AL.hw, 2.55, z, cz), r = AL.f / (z - cz); put(g, K.farol, Mw, { shadow: .4, alpha: near }); gl(g, p[0], p[1] - 40 * r / 100, r * .9 + 20, 'rgba(255,190,100,1)', .85 * lampK * flick(t, z) * near); gl(g, p[0] + side * -r * .4, p[1] + r * .5, r * 1.6, 'rgba(255,170,90,1)', .3 * lampK * near); }
  }
  // the cobbles
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); { const a = prj(-AL.hw, 0, Z0, cz), b = prj(AL.hw, 0, Z0, cz), c = prj(AL.hw, 0, ZE, cz), d = prj(-AL.hw, 0, ZE, cz); const gg = g.createLinearGradient(0, d[1], 0, H); gg.addColorStop(0, '#7e6f5c'); gg.addColorStop(1, '#3a3228'); g.fillStyle = gg; g.beginPath(); g.moveTo(-200, a[1]); g.lineTo(a[0], a[1]); g.lineTo(d[0], d[1]); g.lineTo(c[0], c[1]); g.lineTo(b[0], b[1]); g.lineTo(W + 200, a[1]); g.lineTo(W + 200, H + 50); g.lineTo(-200, H + 50); g.closePath(); g.fill(); } g.restore();
  for (let k = Math.ceil(Z0 / .62); k * .62 < ZE; k++) { const Z = k * .62, d = Z - cz; if (d < .45) continue; const sc = AL.f / d / 100 * .62, nx = 8;
    for (let j = 0; j < nx; j++) { const X = (-AL.hw + (j + .5 + (k % 2 ? .5 : 0)) * (AL.hw * 2 / nx)) * (1 + (rnd(k, j) - .5) * .04); if (Math.abs(X) > AL.hw - .05) continue; const p = prj(X, 0, Z, cz); put(g, (j + k) % 3 ? K.cobbleA : K.cobbleB, mul(Tm(p[0], p[1]), S(sc * (.8 + rnd(k, j + 7) * .4), sc * .34)), { shadow: 0, alpha: 1 - Math.min(.7, d / 24) }); } }
  // old trees leaning over the lane
  for (const [z, side, v] of [[9.5, -1, 0], [6.0, 1, 1], [2.9, -1, 1], [12.5, 1, 0], [1.6, 1, 0], [4.5, -1, 0]]) { const d = z - cz; if (d < .3) continue; const p = prj(side * 1.2, 4.3, z, cz), s = AL.f / d / 100 * .72; put(g, v ? K.leafA : K.leafB, mul(Tm(p[0], p[1]), S(side * s, s)), { shadow: .5, alpha: Math.min(1, d * 1.2) * (1 - Math.min(.4, d / 30)) }); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (M.wash) { g.fillStyle = `rgba(4,6,24,${M.wash})`; g.fillRect(0, 0, W, H); }
  g.restore();
  // lights and mist (after the night wash so lamps still glow)
  gl(g, AL.vx, AL.vy + 40, 700, `rgba(${M.fog},1)`, (o.mist ?? .5) * (mode === 'night' ? .28 : .45));
  if (o.figs) for (const f of o.figs) { const d = f.Z - cz; if (d < .6) continue; const p = prj(f.X, 0, f.Z, cz), s = AL.f / d / 170 * (f.k ?? 1); f.draw(g, p[0], p[1], s, d); }
  if (mode === 'night' && o.lampPost !== false) for (const side of [-1, 1]) for (const zz of LAMPZ[side < 0 ? 0 : 1]) { const d = zz - cz; if (d < 2.4) continue; const p = prj(side * AL.hw, 2.55, zz, cz), r = AL.f / d; gl(g, p[0], p[1], r * .5 + 10, 'rgba(255,200,120,1)', .5 * lampK * flick(t, zz)); }
  if (o.dark) wash(g, o.dark, '2,3,12');
}
function arcs(gg, x, y, t, t0, o = {}) { for (let k = 0; k < (o.n || 3); k++) { const ph = ((st(t) - t0) * (o.sp || .8) + k / (o.n || 3)) % 1; if (st(t) < t0) return; const r = 40 + ph * (o.r || 200); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.strokeStyle = o.col || '#f0e3c4'; gg.globalAlpha = (1 - ph) * .8; gg.lineWidth = 7 * (1 - ph) + 2; gg.beginPath(); gg.arc(x, y, r, o.a0 ?? -2.4, o.a1 ?? -.7); gg.stroke(); gg.restore(); } }
