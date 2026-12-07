
// ------------------------------------------------------------ environments (all built at the origin, one visible per shot)
const ENV = {};
function mkEnv(name, o) { const g = new THREE.Group(); g.visible = false; scene.add(g); ENV[name] = { g, bg: 0x000000, fog: [0x000000, 10, 80], hemi: [0x8090b0, 0x202030, .6], sun: [0xffffff, .5, [5, 10, 5]], pts: [], tint: [1, 1, 1], upd: null, ...o }; return ENV[name]; }
function gnd(g, tex, size, tile, col = 0xffffff, y = 0) { return plane(g, size, size, mt(col, rep(tex, size / tile, size / tile)), 0, y, 0); }
function bld(g, w, h, d, x, z, tex = T.win, col = 0x8890a8, ty = 0) {
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, w / 2.2), uv.getY(i) * Math.max(1, h / 2.2)); geo.translate(0, h / 2, 0);
  return add(g, geo, mt(col, tex), x, ty, z);
}
function stars(g, n, R, cols = [0xffffff, 0xaaccff, 0xffddaa]) { const items = []; for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, b = rnd() * 1.2 - .1, r = R; items.push({ p: [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r], s: [1.2, 1.2, 1.2], c: cols[i % 3] }); } return inst(g, new THREE.BoxGeometry(1, 1, 1), bs(0xffffff), items); }

// MIDGAR (night city, tower, mako reactors)
{
  const e = mkEnv('midgar', { bg: 0x0a1424, fog: [0x14243a, 30, 190], hemi: [0x5a78b0, 0x141a28, .85], sun: [0xaac0ff, .55, [-20, 30, 10]], pts: [[[0, 7, 0], 0x5aff9a, 2.2, 55], [[18, 10, 14], 0xff9a4a, 1.0, 40], [[-18, 10, -14], 0x5aff9a, 1.2, 40]] });
  const g = e.g; gnd(g, T.conc, 360, 8, 0x3a4048);
  const RP = [0, 1, 2, 3, 4, 5].map((k) => { const a = k / 6 * PI * 2 + .3, r = 30 + (k % 2) * 14; return [Math.cos(a) * r, Math.sin(a) * r]; });
  for (let i = 0; i < 70; i++) { const a = rnd() * PI * 2, r = 18 + rnd() * 90, h = 5 + rnd() * 22; const bx = Math.cos(a) * r, bz = Math.sin(a) * r; if (RP.some(([x, z]) => Math.hypot(bx - x, bz - z) < 9) || Math.hypot(bx - 20, bz - 18) < 9) continue; bld(g, 3 + rnd() * 6, h, 3 + rnd() * 6, Math.cos(a) * r, Math.sin(a) * r, T.win, [0x6a7488, 0x7a6a78, 0x6a8088][i % 3]); }
  // central Shinra tower
  bld(g, 8, 70, 8, 0, 0, T.win, 0x8a96b0); bld(g, 6, 20, 6, 0, 70, T.win, 0xa0acc8); cone(g, 2, 8, mt(0xaab4cc), 0, 94, 0, 4); box(g, 11, 1.4, 11, mt(0x5a6070), 0, 30, 0);
  const reactors = [];
  for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + .3, r = 30 + (k % 2) * 14, x = Math.cos(a) * r, z = Math.sin(a) * r; cyl(g, 4.2, 4.6, 10, mt(0x56607a, T.metal), x, 5, z, 8); cyl(g, 3, 3, 1.2, bs(0x6aff9a), x, 10.6, z, 8); for (let q = 0; q < 3; q++) { const px = x + Math.cos(q * 2.1) * 3.4, pz = z + Math.sin(q * 2.1) * 3.4; cyl(g, .7, .7, 14, mt(0x4a5068, T.metal), px, 14, pz, 6); } const beam = cyl(g, 1.1, 1.6, 60, gl(0x5aff9a, .1), x, 40, z, 8); reactors.push(beam); }
  for (let k = 0; k < 14; k++) { const a = rnd() * PI * 2, r = 16 + rnd() * 30; const sx = Math.cos(a) * r, sz = Math.sin(a) * r; cyl(g, .9, 1.2, 14 + rnd() * 8, mt(0x3a4050), sx, 8, sz, 6); }
  e.smoke = []; for (let k = 0; k < 10; k++) { const m = ico(g, 2 + rnd() * 2, gl(0x30343e, .55), Math.cos(k) * 40, 20 + k * 3, Math.sin(k * 1.7) * 40); e.smoke.push(m); }
  e.fire = new THREE.Group(); e.fire.visible = false; g.add(e.fire); e.fireArr = []; for (let k = 0; k < 7; k++) { const f = new THREE.Group(); f.position.set(Math.cos(k * 1.3) * 26 + 3, 0, Math.sin(k * 1.3) * 26); e.fire.add(f); e.fireArr.push(...flames(f, 5, 7, 1.6)); }
  e.upd = (ta, o) => { reactors.forEach((b, i) => { b.material.opacity = .1 + .05 * Math.sin(ta * 3 + i); }); e.smoke.forEach((m, i) => { m.position.y = 20 + ((ta * 3 + i * 3) % 30); m.scale.setScalar(.8 + ((ta * 3 + i * 3) % 30) / 20); }); e.fire.visible = !!o.fire; if (o.fire) flick(e.fireArr, ta, 1.4); };
}

// STATION (train platform, rails)
{
  const e = mkEnv('station', { bg: 0x0c1020, fog: [0x1a2236, 14, 90], hemi: [0x6a7aa8, 0x181c26, .8], sun: [0xaab8ff, .5, [4, 12, 6]], pts: [[[0, 7, 9], 0xffe0a0, 2.4, 40], [[10, 6, -8], 0x5aff9a, 1.0, 40], [[-8, 6, 10], 0xff9a4a, .8, 30]] });
  const g = e.g; gnd(g, T.conc, 160, 6, 0x4a5058); box(g, 40, 1.2, 8, mt(0x8a9098, T.conc), 0, .6, 6); box(g, 40, .2, .8, mt(0xe8c840), 0, 1.25, 2.3);
  for (const z of [-4, -2.6]) box(g, 80, .18, .18, mt(0x8a8a90, T.metal), 0, .15, z); for (let k = -20; k < 20; k++) box(g, .5, .1, 3, mt(0x4a3a2a, T.wood), k * 2, .06, -3.3);
  for (let k = -3; k < 4; k++) { cyl(g, .18, .18, 9, mt(0x30343c), k * 5 + 2.5, 4.5, 3.2, 5); box(g, 1.6, .22, .6, bs(0xfff0b0), k * 5 + 2.5, 9, 3.2); }
  for (let k = 0; k < 14; k++) bld(g, 4 + rnd() * 5, 8 + rnd() * 20, 4 + rnd() * 3, -30 + k * 5, -22 - rnd() * 6, T.win, 0x6a7488);
  bld(g, 7, 40, 7, 6, -34, T.win, 0x8a96b0);
  const tr = new THREE.Group(); g.add(tr); e.train = tr; for (let k = 0; k < 5; k++) { box(tr, 9.2, 3.4, 3, mt(0x6a7a8a, T.metal), k * 10, 2.4, -3.3); box(tr, 8.6, 1, 3.04, bs(0xffe8a0), k * 10, 3.2, -3.3); for (let w = -3; w <= 3; w += 1.5) box(tr, .9, .9, 3.08, mt(0x20283a), k * 10 + w, 3.2, -3.3); box(tr, 9, .18, 3.1, mt(0xc02828), k * 10, 1.4, -3.3); }
  e.upd = (ta, o) => { tr.position.x = o.trainX ?? -90; tr.visible = o.trainX !== undefined; };
}

// REACTOR interior (catwalk, core, bomb, explosion)
{
  const e = mkEnv('reactor', { bg: 0x041008, fog: [0x061a10, 8, 60], hemi: [0x3a8a60, 0x0a1810, .7], sun: [0x88ffbb, .25, [0, 10, 5]], pts: [[[0, 4, -16], 0x5aff9a, 3.0, 50], [[0, 4, 8], 0xfff0d0, 2.0, 30], [[8, 4, 0], 0x5aff9a, 1.2, 30]] });
  const g = e.g; gnd(g, T.metal, 200, 5, 0x384a40, -14);
  box(g, 4.2, .3, 40, mt(0x6a7480, T.metal), 0, 0, -4); for (const x of [-2, 2]) { box(g, .12, 1.0, 40, mt(0x9aa4b0), x, .8, -4); for (let z = -22; z < 14; z += 4) cyl(g, .06, .06, 1, mt(0x9aa4b0), x, .8, z, 4); }
  const core = ico(g, 6, bs(0x5aff9a), 0, 2, -28, 1); e.core = core; ico(g, 8.6, gl(0x5aff9a, .22), 0, 2, -28, 1);
  for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2, x = Math.cos(a) * 14, z = -28 + Math.sin(a) * 14; cyl(g, 1.2, 1.2, 40, mt(0x4a5a58, T.metal), x, 6, z, 6); }
  for (let k = -4; k < 5; k++) { box(g, .5, 14, .5, mt(0x2a3430), k * 4.5 + 2.25, 6, 6); box(g, .5, .5, 12, mt(0x2a3430), k * 4.5 + 2.25, 12, 0); }
  const bomb = new THREE.Group(); bomb.position.set(0, .4, -2); g.add(bomb); e.bomb = bomb; box(bomb, 1.4, .8, .8, mt(0x3a3a44), 0, .4, 0); box(bomb, .5, .3, .1, bs(0xff2a2a), 0, .62, .44); cyl(bomb, .12, .12, .5, mt(0xaa2a2a), .4, .9, 0, 4);
  const exp = new THREE.Group(); g.add(exp); exp.position.set(0, 2, 0); e.exp = exp; const eb = []; for (let k = 0; k < 9; k++) { const m = ico(exp, 1, bs([0xfff0b0, 0xff9a2a, 0xff4a10][k % 3]), 0, 0, 0, 1); eb.push([m, rnd() * PI * 2, rnd() * 2 - .4, rnd()]); } e.eb = eb;
  e.upd = (ta, o) => { core.rotation.y = ta; core.rotation.x = ta * .6; bomb.visible = o.bomb !== false; exp.visible = o.ex > 0; if (o.ex > 0) { const k = o.ex; eb.forEach(([m, a, h, r], i) => { const rr = (3 + k * 22) * (.4 + r * .8); m.position.set(Math.cos(a) * rr * .5, 1 + h * rr * .4, Math.sin(a) * rr * .5); m.scale.setScalar((2 + k * 9) * (1 - k * .5) * (.6 + r * .6)); m.visible = !(o.ex > .9 && i % 2); }); } e.bomb.children[2].visible = ((ta * 4) % 1) < .5; };
}

// CHURCH (flowers, light shaft)
{
  const e = mkEnv('church', { bg: 0x1a1810, fog: [0x2a2418, 8, 50], hemi: [0xb8a888, 0x2a2418, .75], sun: [0xfff0b0, .5, [2, 14, 4]], pts: [[[0, 9, 0], 0xfff0b8, 3.0, 40], [[-6, 3, 6], 0xff8aa0, .8, 20], [[6, 3, -4], 0xffe890, .7, 20]] });
  const g = e.g; gnd(g, T.wood, 60, 4, 0x8a7a68); const fl = []; for (let k = 0; k < 90; k++) { const a = rnd() * PI * 2, r = 1.3 + rnd() * 6; fl.push({ p: [Math.cos(a) * r, .22, Math.sin(a) * r - 1], s: [.26, .3, .26], c: [0xffe040, 0xffd020, 0xfff080, 0xf8f0a0][k % 4] }); } inst(g, new THREE.BoxGeometry(1, 1, 1), bs(0xffffff), fl);
  const gr = []; for (let k = 0; k < 70; k++) { const a = rnd() * PI * 2, r = rnd() * 8; gr.push({ p: [Math.cos(a) * r, .12, Math.sin(a) * r - 1], s: [.5, .24, .5], c: 0x58a040 }); } inst(g, new THREE.BoxGeometry(1, 1, 1), mt(0xffffff), gr);
  for (const s of [-1, 1]) { for (let z = -4; z <= 12; z += 4) { box(g, 1, 12, 1, mt(0x8a8078, T.rock), s * 9, 6, z - 8); box(g, 1.8, .6, 1.8, mt(0x9a9088, T.rock), s * 9, .3, z - 8); } for (let z = 2; z <= 12; z += 2.5) { box(g, 2.2, .5, 1, mt(0x5a3a22, T.wood), s * 4.4, .55, z); box(g, 2.2, 1, .2, mt(0x5a3a22, T.wood), s * 4.4, 1.1, z + .5); } }
  box(g, 22, 14, .8, mt(0x8a8078, T.rock), 0, 7, -16); box(g, 6, 9, .5, bs(0xffe8a0), 0, 8, -15.4); box(g, 6.4, .5, .6, mt(0x5a5048), 0, 12.5, -15.2); box(g, .5, 9, .6, mt(0x5a5048), 0, 8, -15.2);
  for (let z = -2; z < 20; z += 4) { box(g, 20, .7, .7, mt(0x4a3a2a, T.wood), 0, 13, z - 6); }
  const sh = cone(g, 4.5, 20, gl(0xfff4b0, .2), 0, 10, 0, 8); sh.geometry = new THREE.CylinderGeometry(1.4, 4.8, 22, 8, 1, true); e.sh = sh;
  e.pet = []; for (let k = 0; k < 22; k++) { e.pet.push(box(g, .12, .02, .12, bs(0xffe890), 0, 0, 0)); }
  e.upd = (ta) => { sh.material.opacity = .2 + .03 * Math.sin(ta * 2); e.pet.forEach((m, i) => { const t2 = (ta * .5 + i * .37) % 1; m.position.set(Math.cos(i * 2.4) * 3 + Math.sin(ta + i) * .4, 10 - t2 * 10, Math.sin(i * 2.4) * 3); }); };
}

// NIBELHEIM (burning village)
{
  const e = mkEnv('nibel', { bg: 0x3a0e08, fog: [0x5a1a0e, 14, 90], hemi: [0xff7a4a, 0x2a0a06, .7], sun: [0xff8a4a, .5, [-8, 12, 6]], pts: [[[0, 6, 0], 0xff7a1a, 3.2, 50], [[-10, 4, -8], 0xff5a10, 2.0, 36], [[10, 4, 4], 0xff9a2a, 2.0, 36]] });
  const g = e.g; gnd(g, T.dirt, 200, 6, 0x8a6a50); e.fl = [];
  const hs = [[-9, -6], [8, -8], [-14, 6], [13, 4], [0, -16], [-4, 14], [18, -12], [-20, -10]];
  hs.forEach(([x, z], i) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = i * .7; g.add(h); box(h, 6, 4, 5, mt(0xa08060, T.wood), 0, 2, 0); const r = cone(h, 5, 3.2, mt(0x7a2a1a, T.brick), 0, 5.5, 0, 4); r.rotation.y = PI / 4; r.scale.set(1.1, 1, 1); const fl = new THREE.Group(); fl.position.y = 4; h.add(fl); e.fl.push(...flames(fl, 7, 5, 1.4)); box(h, 1, 2.2, .1, mt(0x3a2a1a), 0, 1.1, 2.55); });
  for (let k = 0; k < 18; k++) { const a = k / 18 * PI * 2; const r = 60 + rnd() * 10; cone(g, 14 + rnd() * 10, 28 + rnd() * 24, mt(0x6a4a40, T.rock), Math.cos(a) * r, 14, Math.sin(a) * r, 5); }
  cyl(g, 1.6, 1.6, 7, mt(0x8a6a42, T.wood), 9, 3.5, 9, 6); box(g, 4, .5, 4, mt(0x5a4030, T.wood), 9, 7, 9);
  e.emb = []; for (let k = 0; k < 40; k++) e.emb.push(box(g, .12, .12, .12, bs(0xffc040), 0, 0, 0));
  e.upd = (ta) => { flick(e.fl, ta, 1.2); e.emb.forEach((m, i) => { const t2 = (ta * .4 + i * .173) % 1; m.position.set(Math.cos(i * 1.9) * (6 + i % 9 * 2) + Math.sin(ta * 2 + i) * .8, t2 * 14, Math.sin(i * 1.9) * (6 + i % 7 * 2)); }); };
}

// LAB (Shinra mako tanks, Jenova)
{
  const e = mkEnv('lab', { bg: 0x061018, fog: [0x0a1c26, 8, 50], hemi: [0x3a8a8a, 0x0a1418, .5], sun: [0x88ffee, .2, [0, 10, 4]], pts: [[[0, 6, -4], 0x5affbe, 2.6, 36], [[-8, 3, 6], 0x5aa0ff, 1.2, 26], [[2, 3, 5], 0xd8fff0, 1.6, 22]] });
  const g = e.g; gnd(g, T.metal, 80, 4, 0x4a5a60); box(g, 40, 16, .6, mt(0x3a4854, T.metal), 0, 8, -18);
  for (let k = -3; k <= 3; k++) { const x = k * 4.4, z = -10; cyl(g, 1.6, 1.6, 7.2, gl(0x5affbe, .14), x, 4, z, 8); cyl(g, 1.9, 1.9, .6, mt(0x4a5460, T.metal), x, .3, z, 8); cyl(g, 1.9, 1.9, .6, mt(0x4a5460, T.metal), x, 7.9, z, 8); const f = new THREE.Group(); f.position.set(x, 4.2, z); g.add(f); (e.figs = e.figs || []).push(f); box(f, .9, 2.4, .7, bs(0x20483c), 0, 0, 0); sph(f, .5, bs(0x20483c), 0, 1.5, 0); }
  const J = new THREE.Group(); J.position.set(0, 0, -14); g.add(J); e.J = J; cyl(J, 3.4, 3.4, 11, gl(0x7a5aff, .28), 0, 6, 0, 10); cyl(J, 3.8, 3.8, .8, mt(0x4a5460, T.metal), 0, .4, 0, 10); cyl(J, 3.8, 3.8, .8, mt(0x4a5460, T.metal), 0, 11.8, 0, 10);
  const jm = mt(0xe07ab0, null, { emissive: 0x502040 }); box(J, 1.6, 3.4, 1.2, jm, 0, 5, 0); sph(J, 1, jm, 0, 7.4, 0); for (let k = 0; k < 6; k++) { const a = k * 1.05; const t = box(J, .3, 3.2, .3, jm, Math.cos(a) * 1.4, 5 + Math.sin(a * 2) * 1, Math.sin(a) * .8); t.rotation.z = Math.cos(a) * .5; }
  for (let k = 0; k < 8; k++) cyl(g, .3, .3, 16, mt(0x3a4a50, T.metal), -16 + k * 4.6, 8, -17, 5);
  e.bub = []; for (let k = 0; k < 14; k++) e.bub.push(box(J, .2, .2, .2, bs(0xbfa8ff), 0, 0, 0));
  e.upd = (ta, o) => { J.visible = !o.noJ; e.figs.forEach((f, i) => f.visible = !(o.hideFig || []).includes(i)); J.rotation.y = Math.sin(ta * .5) * .1; e.bub.forEach((m, i) => { const t2 = (ta * .5 + i * .31) % 1; m.position.set(Math.cos(i * 2.3) * 2.4, 1 + t2 * 10, Math.sin(i * 2.3) * 2.4); }); };
}

// FORGOTTEN CAPITAL altar (water, glow)
{
  const e = mkEnv('forgot', { bg: 0x061426, fog: [0x0c2840, 8, 60], hemi: [0x6aa0d0, 0x102030, .8], sun: [0xa8d8ff, .5, [0, 14, 4]], pts: [[[0, 5, 0], 0xb8e8ff, 2.6, 40], [[-8, 3, -6], 0x5aa0ff, 1.2, 30], [[8, 3, 4], 0x5affd0, 1.2, 30]] });
  const g = e.g; plane(g, 120, 120, mt(0x4a8ac0, rep(T.rock, 20, 20), { emissive: 0x0a2a40 }), 0, -.4, 0);
  for (let s = 0; s < 3; s++) cyl(g, 7 - s * 1.7, 7.4 - s * 1.7, .6, mt(0x9aa8b8, T.rock), 0, .1 + s * .6, 0, 10);
  for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2, x = Math.cos(a) * 11, z = Math.sin(a) * 11; cyl(g, .9, 1.0, 13 + (k % 3) * 2, mt(0x8a98a8, T.rock), x, 6, z, 6); }
  for (let k = 0; k < 12; k++) { const a = k * .8, r = 20 + k * 3; cyl(g, 1.4, 1.8, 6 + (k % 4) * 3, mt(0x6a7888, T.rock), Math.cos(a) * r, 3, Math.sin(a) * r, 5); }
  const holy = new THREE.Group(); holy.position.set(0, 5, 0); g.add(holy); e.holy = holy; ico(holy, 3.2, bs(0xffffff), 0, 0, 0, 1); ico(holy, 4.6, gl(0xbfe8ff, .22), 0, 0, 0, 1); ico(holy, 6.4, gl(0x9ad0ff, .08), 0, 0, 0, 1); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; const b = box(holy, .25, 9, .25, gl(0xffffff, .14), Math.cos(a) * 3, 0, Math.sin(a) * 3); b.rotation.z = Math.cos(a) * .6; b.rotation.x = Math.sin(a) * .6; }
  e.sp = []; for (let k = 0; k < 30; k++) e.sp.push(box(g, .14, .14, .14, bs(0xcaf0ff), 0, 0, 0));
  e.upd = (ta, o) => { holy.visible = o.holy > 0; holy.scale.setScalar(Math.max(.01, (o.holy || 0)) * (1 + .05 * Math.sin(ta * 6))); holy.rotation.y = ta * .8; e.sp.forEach((m, i) => { const t2 = (ta * .35 + i * .23) % 1; m.position.set(Math.cos(i * 2.1) * (3 + i % 5), t2 * 12, Math.sin(i * 2.1) * (3 + i % 4)); }); };
}

// SPACE (planet, meteor)
{
  const e = mkEnv('space', { bg: 0x02030a, fog: [0x02030a, 400, 2000], hemi: [0x5a6a9a, 0x101020, .5], sun: [0xfff0e0, 1.3, [60, 20, 40]], pts: [[[0, 0, 0], 0xff6a20, 0, 1]] });
  const g = e.g; stars(g, 260, 600);
  const pl = sph(g, 60, mt(0xffffff, T.planet), 0, -70, -160, 14, 10); e.pl = pl; sph(g, 63.5, gl(0x7ab8ff, .22), 0, -70, -160, 14, 10);
  const met = new THREE.Group(); g.add(met); e.met = met; const spin = new THREE.Group(); met.add(spin); e.spin = spin; const rk = ico(spin, 14, mt(0xffffff, T.meteor, { emissive: 0x401408 }), 0, 0, 0, 1); rk.scale.set(1, .85, 1.1); for (let k = 0; k < 14; k++) { const a = k * 2.2; ico(spin, 3 + (k % 3) * 1.4, mt(0xffffff, T.meteor, { emissive: 0x401408 }), Math.cos(a) * 12, Math.sin(a * 1.7) * 9, Math.sin(a) * 12, 0); }
  const aura = ico(met, 20, gl(0xff7a20, .3), 0, 0, 0, 1); const tg = new THREE.ConeGeometry(16, 90, 7, 1, true); tg.translate(0, -45, 0); const tail = add(met, tg, gl(0xff9a30, .32)); const td = new THREE.Vector3(140, -62, 310).normalize(); tail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), td); e.tail = tail;
  e.upd = (ta, o) => { met.position.set(o.mx ?? 0, o.my ?? 0, o.mz ?? -300); met.scale.setScalar(o.ms ?? 1); spin.rotation.y = ta * .4; spin.rotation.x = ta * .2; pl.rotation.y = ta * .02; };
}

// LIFESTREAM (green swirl tunnel)
{
  const e = mkEnv('life', { bg: 0x052a1a, fog: [0x0a4a30, 8, 70], hemi: [0x5affb0, 0x0a3020, 1.0], sun: [0xbfffd8, .3, [0, 10, 4]], pts: [[[0, 0, 0], 0x7affb8, 3.2, 60], [[0, 0, -20], 0xffffff, 1.6, 40], [[0, 0, 20], 0x5affd0, 1.6, 40]] });
  const g = e.g; e.rib = []; for (let k = 0; k < 90; k++) { const m = box(g, .5, .5, 4 + rnd() * 4, bs([0x7affb8, 0x5aff9a, 0xbfffe0, 0x3affc8][k % 4]), 0, 0, 0); e.rib.push([m, rnd() * PI * 2, 4 + rnd() * 10, rnd()]); }
  e.sp = []; for (let k = 0; k < 40; k++) e.sp.push(box(g, .3, .3, .3, bs(0xe8fff0), 0, 0, 0));
  e.upd = (ta) => { e.rib.forEach(([m, a, r, ph], i) => { const z = ((-ta * 14 * (.5 + ph) + i * 5) % 80) - 40, aa = a + ta * .5 + z * .08; m.position.set(Math.cos(aa) * r, Math.sin(aa) * r, z); m.rotation.z = aa; m.rotation.y = .3 * Math.sin(ta + i); }); e.sp.forEach((m, i) => { const z = ((-ta * 8 + i * 4) % 60) - 30; m.position.set(Math.cos(i * 2.7) * (3 + i % 8), Math.sin(i * 2.7) * (3 + i % 6), z); }); };
}

// NORTHERN CRATER (crystals, floating rock)
{
  const e = mkEnv('crater', { bg: 0x14082a, fog: [0x2a1450, 10, 90], hemi: [0x8a6ad0, 0x180a30, .8], sun: [0xc8a8ff, .4, [4, 14, -6]], pts: [[[0, 8, 0], 0xff5aa0, 2.4, 50], [[-10, 4, -6], 0x5ae0ff, 1.6, 36], [[10, 4, 6], 0xb06aff, 1.6, 36]] });
  const g = e.g; gnd(g, T.rock, 200, 5, 0x5a4a78);
  const cs = [0x5ae0ff, 0xff5aa0, 0xb06aff]; for (let k = 0; k < 34; k++) { const a = rnd() * PI * 2, r = 14 + rnd() * 40, h = 5 + rnd() * 16; const c = cone(g, 1.6 + rnd() * 1.8, h, bs(cs[k % 3]), Math.cos(a) * r, h / 2, Math.sin(a) * r, 5); c.rotation.z = (rnd() - .5) * .4; c.rotation.x = (rnd() - .5) * .4; }
  box(g, 14, .8, 14, mt(0x6a5a88, T.rock), 0, .4, 0).rotation.y = .4; cyl(g, 7.6, 8.6, 1.4, mt(0x7a6a98, T.rock), 0, .7, 0, 8);
  const fr = []; for (let k = 0; k < 12; k++) fr.push(ico(g, 1 + rnd() * 2.4, mt(0x6a5a88, T.rock), Math.cos(k * 2) * (12 + rnd() * 24), 6 + rnd() * 12, Math.sin(k * 2) * (12 + rnd() * 24), 0)); e.fr = fr;
  const orb = ico(g, 6, gl(0xff5aa0, .4), 0, 14, -24, 1); ico(g, 3.6, bs(0xffd0e0), 0, 14, -24, 1); e.orb = orb;
  e.upd = (ta) => { fr.forEach((m, i) => { m.position.y += Math.sin(ta * 1.2 + i) * .01; m.rotation.y = ta * .3 + i; }); orb.rotation.y = ta; };
}

// CLIFF (sunset wasteland, Midgar far away)
{
  const e = mkEnv('cliff', { bg: 0xc87a50, fog: [0xd09068, 20, 150], hemi: [0xffc090, 0x5a3a28, .95], sun: [0xffb070, 1.0, [-30, 10, -20]], pts: [[[0, 8, 6], 0xffa060, .8, 30]] });
  const g = e.g; gnd(g, T.dirt, 400, 8, 0xb0906a);
  for (let k = 0; k < 20; k++) { const a = rnd() * PI * 2, r = 20 + rnd() * 80; ico(g, 1.5 + rnd() * 3, mt(0xffffff, T.rock), Math.cos(a) * r, 1, Math.sin(a) * r, 0); }
  for (let k = 0; k < 14; k++) cone(g, 20 + rnd() * 20, 30 + rnd() * 40, mt(0x8a5a40, T.rock), -140 + k * 22, 15, -160 - rnd() * 40, 5);
  const sk = new THREE.Group(); sk.position.set(0, 0, -120); g.add(sk); for (let k = 0; k < 16; k++) bld(sk, 4 + rnd() * 5, 6 + rnd() * 14, 4, -40 + k * 5, 0, T.win, 0x5a4a58); bld(sk, 6, 32, 6, 0, 0, T.win, 0x6a5a68);
  const sun = ico(g, 22, bs(0xffe0a0), -60, 24, -250, 1); e.sun2 = sun;
  const mk = new THREE.Group(); mk.position.set(3, 0, -3); g.add(mk); e.mk = mk; cyl(mk, .12, .16, 2, mt(0x3a3a44), 0, 1, 0, 5); box(mk, .4, .5, .1, mt(0xaab4c4), 0, 1.7, 0);
  e.upd = (ta, o) => { mk.visible = !!o.mk; };
}

// RUINS (Midgar reclaimed, dawn)
{
  const e = mkEnv('ruins', { bg: 0xf0b890, fog: [0xf0c8a0, 24, 170], hemi: [0xffe0c0, 0x58783a, 1.0], sun: [0xffd8a0, 1.05, [20, 16, -20]], pts: [[[0, 10, 0], 0xffd890, .6, 40]] });
  const g = e.g; gnd(g, T.grass, 400, 6, 0xb0e090);
  for (let k = 0; k < 40; k++) { const a = rnd() * PI * 2, r = 14 + rnd() * 80, h = 4 + rnd() * 16; if (Math.abs(Math.cos(a) * r) < 14 && Math.sin(a) * r > -40) continue; const b = bld(g, 3 + rnd() * 5, h, 3 + rnd() * 5, Math.cos(a) * r, Math.sin(a) * r, T.win, 0x8a8e98); b.rotation.y = rnd() * .6; b.rotation.z = (rnd() - .5) * .08; if (rnd() > .4) box(g, 3.4, h * .35, 3.4, mt(0x58a040, T.grass), Math.cos(a) * r, h * .85, Math.sin(a) * r); }
  const tw = bld(g, 8, 50, 8, 0, -90, T.win, 0x8a8e98); tw.rotation.z = .05; box(g, 8.4, 14, 8.4, mt(0x58a040, T.grass), 0, 42, -90); for (let k = 0; k < 10; k++) cyl(g, .3, .3, 22, mt(0x58a040, T.grass), -4 + k * .9, 24, -86, 4);
  const fl = []; for (let k = 0; k < 200; k++) { const a = rnd() * PI * 2, r = rnd() * 60; fl.push({ p: [Math.cos(a) * r, .4, Math.sin(a) * r], s: [.3, .5, .3], c: [0xffe040, 0xff7aa0, 0xffffff, 0xa0a0ff][k % 4] }); } inst(g, new THREE.BoxGeometry(1, 1, 1), bs(0xffffff), fl);
  for (let k = 0; k < 24; k++) { const a = rnd() * PI * 2, r = 10 + rnd() * 60; if (Math.abs(Math.cos(a) * r) < 14 && Math.sin(a) * r > -40) continue; cyl(g, .5, .7, 4, mt(0x6a4a2a, T.wood), Math.cos(a) * r, 2, Math.sin(a) * r, 5); ico(g, 3 + rnd() * 1.5, mt(0x58a040, T.grass), Math.cos(a) * r, 6, Math.sin(a) * r, 0); }
  box(g, 14, 2.4, 10, mt(0x8a8078, T.rock), 0, 1.2, 0); box(g, 10, 3.4, 8, mt(0x8a8078, T.rock), 0, 1.7, -1);
  const sn = ico(g, 18, bs(0xfff0c0), 60, 36, -240, 1);
  e.bd = []; for (let k = 0; k < 8; k++) e.bd.push(box(g, .5, .08, .22, bs(0x2a2a30), 0, 0, 0));
  e.upd = (ta) => { e.bd.forEach((m, i) => { const a = ta * .4 + i * .8; m.position.set(Math.cos(a) * 14 + i, 16 + Math.sin(a * 2) * 1.2, Math.sin(a) * 14 - 20); m.rotation.z = Math.sin(ta * 9 + i) * .6; m.rotation.y = -a; }); };
}

// VOID (memory shards)
{
  const e = mkEnv('void', { bg: 0x03050c, fog: [0x03050c, 18, 70], hemi: [0x5a6aa0, 0x101428, .75], sun: [0xaab8ff, .4, [0, 8, 6]], pts: [[[0, 3, 4], 0x7aa0ff, 2.0, 30], [[-6, 2, 2], 0xff7aa0, 1.0, 24]] });
  const g = e.g; e.sh = []; for (let k = 0; k < 26; k++) { const m = box(g, 2.6, 3.4, .08, mt(0xffffff, T.mem[k % 6], { emissive: 0x181820 }), 0, 0, 0); e.sh.push([m, rnd() * PI * 2, 6 + rnd() * 14, rnd() * 10 - 4, rnd()]); }
  plane(g, 80, 80, bs(0x0a1020), 0, -3, 0); stars(g, 80, 60);
  e.upd = (ta) => { e.sh.forEach(([m, a, r, y, ph], i) => { const aa = a + ta * (.12 + ph * .06); m.position.set(Math.cos(aa) * r, y + Math.sin(ta + i) * .5, Math.sin(aa) * r - 4); m.rotation.y = -aa + PI / 2; m.rotation.x = Math.sin(ta * .7 + i) * .3; }); };
}

const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, .6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, .5); scene.add(sun); scene.add(sun.target);
const PL = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffffff, 0, 30, 1.2); scene.add(l); return l; });
