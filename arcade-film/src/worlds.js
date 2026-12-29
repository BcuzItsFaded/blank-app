// Parallax environments. Layers are painted once into wrap-around bitmaps, then scrolled.
import { W, H, Surf, C, TAU, rng, hash, lerp, clamp, mix, bayer, dot, rect, line, disc, ring, poly, sky, wrap, glow, text, blit, mixAt, addAt, Rig } from './engine.js';
import { RAMP } from './actors.js';
const cache = {}, once = (k, f) => cache[k] ||= f();

/* ---------- 1. NEON HEIGHTS ---------- */
const CITY = {
  dusk: { sky: [0x1a0f4a, 0x2c1566, 0x4a1c80, 0x7a2490, 0xb43490, 0xe85080, 0xff7e66, 0xffb05c], sun: [0xfff3a8, 0xffd05c, 0xff8e5a, 0xff4f86], cloud: [0xff9a8e, 0xb8407e], far: [0x5c2280, 0x74309a, 0xffb878], mid: [0x24104e, 0x3a1c6e, 0x1a0b3a], win: [0xffd66a, 0xff7ab0, 0x5ce8ff], roof: [0x130a30, 0x2a1858, 0x47307e, 0x8a5cc0], sy: 118 },
  dawn: { sky: [0x2c6ed0, 0x4a94e8, 0x74bcf4, 0xa4dcf6, 0xd6f0e4, 0xfff0c0, 0xffdc98, 0xffc27c], sun: [0xffffff, 0xfff6c0, 0xffe07a, 0xffba5a], cloud: [0xffffff, 0xc8d8f4], far: [0x86a4d8, 0xa2bee8, 0xfff0b8], mid: [0x4a5cae, 0x6a80cc, 0x36448c], win: [0xffe48a, 0xff9ac0, 0x8cf4ff], roof: [0x2c2858, 0x5a4c92, 0x8a74c4, 0xffd8a0], sy: 126 },
};
const cloud = (g, x, y, n, R, c) => { for (let i = 0; i < n; i++) { const X = x + i * 9 + R() * 5, r = 4 + R() * 7 * Math.sin((i + .6) / n * Math.PI); for (const d of [0, g.w, -g.w]) { disc(g, X + d, y, r * 1.5, c[1], 1, r * .8); } } for (let i = 0; i < n; i++) { const X = x + i * 9 + 2, r = 4 + 4 * Math.sin((i + .6) / n * Math.PI); disc(g, X, y - 2, r * 1.3, c[0], 1, r * .55); } };
const SIGNS = [[40, 74, 'RAMEN', 0xff4f86, 1], [150, 62, 'HOTEL', 0x5ce8ff, 1], [262, 84, 'ARCADE', 0xffd23c, 0], [420, 66, 'SUSHI', 0x6affa0, 1], [520, 88, 'PIXEL', 0xff7ae0, 0], [640, 64, 'CAFE', 0xffa040, 1]];
export function city(g, cam, t, pal = 'dusk', dy = 0, signs = SIGNS) {
  const P = CITY[pal];
  wrap(g, once('sky' + pal, () => { const s = new Surf(W, H + 60); sky(s, P.sky, 0, 178); rect(s, 0, 178, W, 98, P.sky[7]); const R = rng(4); if (pal === 'dusk') for (let i = 0; i < 70; i++) dot(s, R() * W, R() * 60, i % 4 ? 0xb890e8 : 0xffffff); return s; }), 0, 0);
  const sx = pal === 'dusk' ? 262 : 226, sy = P.sy + dy * .3; for (let r = 0; r < 4; r++) if (!r) glow(g, sx, sy, 100, P.sun[2], .3);
  for (let y = -44; y <= 44; y++) { if (pal === 'dusk' && y > 4 && ((y + Math.floor(t * 6)) % 11 + 11) % 11 < (y - 4) / 8) continue; const w = Math.sqrt(44 * 44 - y * y); for (let x = -w; x < w; x++) { const X = Math.round(sx + x), Y = Math.round(sy + y); if (X >= 0 && X < W && Y >= 0 && Y < H) g.px[Y * W + X] = C(P.sun[Math.min(3, Math.floor((y + 44) / 88 * 3 + bayer(X, Y)))]); } }
  wrap(g, once('cl' + pal, () => { const s = new Surf(640, 120), R = rng(9); for (let i = 0; i < 8; i++) cloud(s, i * 80 + R() * 30, 24 + R() * 70, 4 + R() * 5 | 0, R, P.cloud); return s; }), cam * .06 + t * 4, 4 + dy * .3);
  wrap(g, once('far' + pal, () => { const s = new Surf(700, 140), R = rng(21); let x = 0; while (x < 700) { const w = 14 + R() * 26 | 0, h = 30 + R() * 66 | 0, y = 140 - h; rect(s, x, y, w, h, P.far[0]); rect(s, x, y, 3, h, P.far[1]); if (R() < .5) rect(s, x + w / 2, y - 14, 1, 14, P.far[0]); if (R() < .35) poly(s, [[x, y], [x + w / 2, y - 12], [x + w, y]], P.far[0]); for (let j = y + 5; j < 138; j += 5) for (let i = x + 5; i < x + w - 3; i += 4) if (R() < .32) rect(s, i, j, 2, 2, P.far[2]); x += w; } return s; }), cam * .15, 40 + dy * .5);
  const mo = cam * .38; wrap(g, once('mid' + pal, () => {
    const s = new Surf(760, 200), R = rng(33); let x = 0; while (x < 760) {
      const w = Math.min(760 - x, 40 + R() * 44 | 0), h = 74 + R() * 62 | 0, y = 200 - h; rect(s, x, y, w, h, P.mid[0]); rect(s, x, y, 4, h, P.mid[1]); rect(s, x + w - 3, y, 3, h, P.mid[2]); rect(s, x - 1, y, w + 2, 3, P.mid[1]);
      if (R() < .6) { const a = x + 8 + R() * (w - 26); rect(s, a, y - 13, 14, 10, P.mid[2]); poly(s, [[a - 1, y - 13], [a + 7, y - 19], [a + 15, y - 13]], P.mid[1]); rect(s, a + 1, y - 3, 1, 3, P.mid[2]); rect(s, a + 12, y - 3, 1, 3, P.mid[2]); }
      for (let j = y + 9; j < 198; j += 9) for (let i = x + 9; i < x + w - 8; i += 8) { const q = R(); rect(s, i, j, 4, 5, q < .42 ? P.win[q * 7 | 0] : P.mid[2]); if (q < .42) rect(s, i, j + 3, 4, 2, mix(P.win[q * 7 | 0], P.mid[0], .4)); } x += w;
    } return s;
  }), mo, 14 + dy * .75); rect(g, 0, 212 + dy * .75, W, 60, P.mid[2]);
  for (const [x, y, s, c, v] of signs) {
    const X = ((x - mo) % 760 + 760 + 80) % 760 - 80, Y = y + 30 + dy * .75; if (X > W + 10) continue; const on = hash(Math.floor(t * 12), x) > .06, k = on ? c : mix(c, 0x1a0b3a, .7);
    if (v) { rect(g, X, Y, 12, s.length * 10 + 6, 0x120828); rect(g, X, Y, 12, 1, k); rect(g, X, Y + s.length * 10 + 5, 12, 1, k); rect(g, X, Y, 1, s.length * 10 + 6, k); rect(g, X + 11, Y, 1, s.length * 10 + 6, k); [...s].forEach((h, i) => text(g, h, X + 3, Y + 4 + i * 10, { c: k })); if (on) glow(g, X + 6, Y + 28, 40, c, .22, 1.2); }
    else { const w = s.length * 7 + 7; rect(g, X, Y, w, 15, 0x120828); for (let i = 0; i < w; i += 4) { const l = (i / 4 + Math.floor(t * 8)) % 3 ? k : 0xffffff; rect(g, X + i, Y, 2, 1, l); rect(g, X + i, Y + 14, 2, 1, l); } text(g, s, X + 4, Y + 4, { c: k }); if (on) glow(g, X + w / 2, Y + 7, 40, c, .22, .7); }
  }
}
// Walkable rooftops in world space: [x0, x1, y]
export function roofs(g, cam, L, pal = 'dusk', dy = 0) {
  const P = CITY[pal].roof, WN = CITY[pal].win;
  for (const [a, b, y0, k = 0] of L) {
    const x = Math.round(a - cam), e = Math.round(b - cam), y = y0 + dy; if (e < -40 || x > W + 40) continue;
    rect(g, x + 3, y + 6, e - x - 6, H, P[1]); for (let j = y + 12, r = 0; j < H; j += 5, r++) for (let i = x + 5 + (r % 2) * 5; i < e - 8; i += 10) if (i > -10 && i < W) rect(g, i, j, 8, 3, hash(i + cam | 0, r) < .0 ? P[2] : mix(P[1], P[0], .35));
    for (let i = x + 18; i < e - 26; i += 38) if (i > -20 && i < W) { rect(g, i - 1, y + 16, 18, 22, P[0]); const c = WN[Math.floor(hash(Math.round((i + cam) / 38), k) * 3)]; rect(g, i, y + 17, 16, 20, c); rect(g, i, y + 29, 16, 8, mix(c, P[1], .4)); rect(g, i + 7, y + 17, 2, 20, P[0]); rect(g, i, y + 26, 16, 1, P[0]); }
    rect(g, x, y, e - x, 7, P[2]); rect(g, x, y, e - x, 2, P[3]); rect(g, x, y + 7, e - x, 2, P[0]); for (let i = x + 6; i < e - 4; i += 12) rect(g, i, y + 3, 6, 2, P[1]);
    // rooftop furniture
    if (e - x > 120) {
      const ax = x + 26 + k * 13; rect(g, ax, y - 16, 24, 16, P[1]); rect(g, ax, y - 16, 24, 2, P[3]); rect(g, ax + 1, y - 13, 22, 11, P[0]); for (let i = 0; i < 4; i++) rect(g, ax + 3, y - 12 + i * 3, 18, 1, P[2]);
      const tx = e - 62; for (const l of [2, 22]) rect(g, tx + l, y - 18, 3, 18, P[0]); line(g, tx + 3, y - 16, tx + 23, y - 2, P[0]); rect(g, tx, y - 44, 27, 27, P[1]); for (let i = 0; i < 27; i += 5) rect(g, tx + i, y - 44, 1, 27, P[0]); rect(g, tx, y - 44, 3, 27, P[2]); rect(g, tx, y - 34, 27, 2, P[3]); poly(g, [[tx - 2, y - 44], [tx + 13, y - 56], [tx + 29, y - 44]], P[2]);
      rect(g, x + 74, y - 30, 2, 30, P[0]); rect(g, x + 67, y - 28, 16, 1, P[0]); rect(g, x + 69, y - 23, 12, 1, P[0]); disc(g, x + 75, y - 31, 1.6, 0xff3c5c);
    }
  }
}

/* ---------- 2. SPORE JUNGLE ---------- */
const mush = (s, x, y, h, w, cp, R) => { // stem + cap with spots
  rect(s, x - w * .13, y - h, w * .26, h, cp[4]); rect(s, x - w * .13, y - h, w * .08, h, cp[5]); for (let i = 4; i < h; i += 6) rect(s, x - w * .13, y - h + i, w * .26, 1, cp[3]);
  for (let j = 0; j <= w * .42; j++) { const v = j / (w * .42), hw = Math.sqrt(1 - (1 - v) ** 2) * w / 2; rect(s, x - hw, y - h - w * .3 + j, hw * 2, 1, cp[v > .82 ? 0 : v > .45 ? 1 : 2]); }
  for (let i = 0; i < 6; i++) { const a = (i / 5 - .5) * w * .74, b = R() * w * .16; disc(s, x + a, y - h - w * .12 + b - (1 - Math.abs(a) / w) * 4, w * .045 + R() * w * .035, cp[6], 1, w * .035 + 1); }
};
export function jungle(g, cam, t, dy = 0) {
  wrap(g, once('jsky', () => { const s = new Surf(W, H + 60); sky(s, [0x07304a, 0x0a4a5e, 0x0f6e74, 0x1e9484, 0x4cbc8c, 0x96dc8c, 0xe0f49c], 0, 190); rect(s, 0, 190, W, 86, 0xe0f49c); return s; }), 0, 0);
  for (let i = 0; i < 5; i++) { const x = 40 + i * 86 - (cam * .05) % 86, a = .07 + .04 * Math.sin(t * .9 + i * 2); poly(g, [[x, 0], [x + 24, 0], [x - 40, 200], [x - 100, 200]], 0xf6ffb0, a); }
  wrap(g, once('j1', () => { const s = new Surf(640, 190), R = rng(51); for (let i = 0; i < 26; i++) mush(s, i * 25 + R() * 10, 190, 50 + R() * 80, 30 + R() * 34, [0x1a7a78, 0x228c84, 0x2c9e8e, 0x187070, 0x1c7a76, 0x228c84, 0x36ac98], R); return s; }), cam * .16, 6 + dy * .5);
  // waterfall
  const fx = ((330 - cam * .28) % 520 + 520) % 520 - 70, fy = dy * .7;
  if (fx < W) { poly(g, [[fx - 22, 0], [fx + 66, 0], [fx + 76, H], [fx - 30, H]], 0x0c4450); rect(g, fx, 0, 44, H, 0x3cc8dc); for (let i = 0; i < 44; i += 2) for (let j = 0; j < 9; j++) { const Y = (hash(i, j) * 240 + t * (110 + hash(i) * 70)) % 240 - 20; rect(g, fx + i, Y, 2, 9 + hash(j, i) * 14, hash(i, j + 3) > .5 ? 0xd8fffa : 0x7ceaf0); } for (let i = 0; i < 16; i++) { const p = (t * 1.2 + hash(i)) % 1; disc(g, fx - 6 + hash(i, 2) * 58, 168 + fy - p * 20, 7 * (1 - p) + 2, 0xe6fffa, .55); } }
  wrap(g, once('j2', () => { const s = new Surf(720, 210), R = rng(77), K = [[0x7a1648, 0xd0305c, 0xff6a72, 0xb89a80, 0xd8c09c, 0xf6e6c4, 0xffe6c0], [0x4a1c84, 0x8038c4, 0xb468f0, 0x907cb0, 0xb8a4d4, 0xe0d0f4, 0xf4dcff], [0xa04a10, 0xf08c24, 0xffc04c, 0xb89a80, 0xd8c09c, 0xf6e6c4, 0xfff4c0]]; for (let i = 0; i < 9; i++) mush(s, i * 80 + 30 + R() * 24, 210, 60 + R() * 62, 54 + R() * 36, K[i % 3], R); for (let x = 0; x < 720; x += 3) { const h = 12 + R() * 22; line(s, x, 210, x + (R() - .5) * 14, 210 - h, R() < .5 ? 0x0f5a48 : 0x167058, 2); } return s; }), cam * .42, 4 + dy * .8);
  for (let i = 0; i < 26; i++) { const x = ((hash(i) * 460 + Math.sin(t + i) * 14 - cam * .5) % 460 + 460) % 460 - 30, y = 40 + hash(i, 1) * 130 + Math.sin(t * 1.4 + i * 2) * 10 + dy * .6, on = Math.sin(t * 3 + i * 1.7); if (on > -.2) { dot(g, x, y, 0xfffbb0); if (on > .5) { glow(g, x, y, 7, 0xd8ff60, .5); dot(g, x + 1, y, 0xffffff); } } }
}
export function moss(g, cam, L, dy = 0) {
  const s = once('moss', () => { const s = new Surf(256, 100), R = rng(5); rect(s, 0, 4, 256, 96, 0x3a2038); for (let i = 0; i < 150; i++) { const x = R() * 256, y = 14 + R() * 84; disc(s, x, y, 2 + R() * 5, [0x4e2c44, 0x2a1630, 0x623a50][i % 3], 1, 2 + R() * 3); } for (let x = 0; x < 256; x += 5) { const h = 7 + R() * 12; poly(s, [[x - 1, 3], [x + 6, 3], [x + 3, 3 + h]], 0x1c7a4a); } rect(s, 0, 2, 256, 6, 0x34a852); rect(s, 0, 1, 256, 3, 0x7ae05c); rect(s, 0, 1, 256, 1, 0xd0ff8c); for (let i = 0; i < 26; i++) { const x = R() * 250; rect(s, x, 14 + R() * 70, 3, 3, [0x5cf0d0, 0xff8ad8][i % 2]); } return s; });
  for (const [a, b, y] of L) for (let X = Math.max(0, Math.round(a - cam)); X < Math.min(W, b - cam); X++) { const u = ((X + Math.round(cam)) % 256 + 256) % 256; for (let j = 0; j < 100 && y + dy + j < H; j++) { const p = s.px[j * 256 + u], Y = Math.round(y + dy + j); if (p && Y >= 0) g.px[Y * W + X] = p; } if (hash(X + Math.round(cam), 2) < .22) { const h = 2 + hash(X + Math.round(cam)) * 5; rect(g, X, y + dy - h + 1, 1, h, 0x7ae05c); } }
}
export function shroom(g, x, y, sq, k = 0) { // bouncy trampoline mushroom
  const cp = [[0xff4f6e, 0xff8a80, 0xc02450], [0xffb02c, 0xffe070, 0xc06a14], [0xa858ff, 0xd0a0ff, 0x6a28b8]][k % 3], w = 25 * (1 + sq * .4), h = 17 * (1 - sq * .55), top = y - 16 * (1 - sq * .5);
  rect(g, x - 7, top - 2, 14, y - top + 3, 0x2a1230); rect(g, x - 6, top - 2, 12, y - top + 2, 0xe8d0b0); rect(g, x - 6, top - 2, 4, y - top + 2, 0xfff4d8);
  for (let j = -1; j <= h + 1; j++) { const v = clamp(j / h), a = Math.sqrt(1 - (1 - v) ** 2) * w; rect(g, x - a - 1, top - h + j, a * 2 + 2, 1, 0x2a1230); if (j >= 0 && j <= h) rect(g, x - a, top - h + j, a * 2, 1, v > .8 ? cp[2] : v < .4 ? cp[1] : cp[0]); }
  for (const [a, b, r] of [[-13, .55, 3], [0, .32, 4], [13, .6, 3]]) disc(g, x + a * (1 + sq * .4), top - h + b * h, r, 0xfff6e0, 1, r * .7);
}

/* ---------- 3. THE NULL THRONE ---------- */
export function throne(g, cam, t, dy = 0, storm = 0) {
  wrap(g, once('tsky', () => { const s = new Surf(W, H + 40); sky(s, [0x05020f, 0x0c0424, 0x1a0838, 0x340c4c, 0x5c1258, 0x8c1c58, 0xc43050], 0, 176); rect(s, 0, 176, W, 80, 0xc43050); const R = rng(14); for (let i = 0; i < 110; i++) dot(s, R() * W, R() * 100, [0x6a4a9c, 0xb890e8, 0xffffff][i % 3]); return s; }), 0, 0);
  // broken moon
  const mx = 200, my = 66 + dy * .3; glow(g, mx, my, 92, 0xff2e88, .32);
  blit(g, once('moon', () => { const s = new Surf(100, 90); for (let y = -38; y <= 38; y++) { const w = Math.sqrt(38 * 38 - y * y), k = y > 8 ? 5 : 0; for (let x = Math.ceil(-w); x < w; x++) { if (Math.abs(x - y * .35 - Math.sin(y * .5) * 3) < 1.4) continue; const far = x > y * .35, X = 45 + x + (far ? 5 + k : -2), Y = 42 + y + (far ? 3 : 0); s.px[Y * 100 + X] = C([0xffd0c0, 0xff7a8c, 0xe83c78, 0x9c1c60][clamp(Math.floor((x + y + 60) / 120 * 4 + bayer(X, Y) - .3), 0, 3)]); } } return s; }), mx, my, { ox: 45, oy: 42 });
  for (let i = 0; i < 7; i++) { const x = mx + 52 + i * 9 + Math.sin(t + i) * 2, y = my - 20 + i * 9 + Math.sin(t * 1.3 + i * 2) * 3; rect(g, x, y, 4 - i % 3, 4 - i % 3, 0xff7a8c); }
  wrap(g, once('t1', () => { const s = new Surf(620, 180), R = rng(88); for (let i = 0; i < 15; i++) { const x = i * 42 + R() * 14, w = 16 + R() * 18, h = 50 + R() * 80; rect(s, x, 180 - h, w, h, 0x240a3c); rect(s, x, 180 - h, 3, h, 0x5a1a5c); poly(s, [[x - 3, 180 - h], [x + w / 2, 180 - h - 26 - R() * 16], [x + w + 3, 180 - h]], 0x240a3c); poly(s, [[x - 3, 180 - h], [x + w / 2, 180 - h - 26], [x + 4, 180 - h]], 0x5a1a5c); for (let j = 188 - h; j < 176; j += 15) rect(s, x + w / 2 - 1, j, 3, 7, R() < .55 ? 0xff5a7c : 0x12041f); } return s; }), cam * .15, 20 + dy * .6);
  for (let i = 0; i < 12; i++) { const x = ((i * 47 + hash(i) * 20 - cam * .3) % 480 + 480) % 480 - 40, y = 34 + hash(i, 4) * 92 + Math.sin(t * .8 + i) * 6 + dy * .7, r = 6 + hash(i, 6) * 13; poly(g, [[x - r, y], [x - r * .5, y - r * .4], [x + r * .7, y - r * .4], [x + r, y], [x + r * .2, y + r * 1.1], [x - r * .4, y + r * .7]], 0x160628); rect(g, x - r * .5, y - r * .4, r * 1.2, 2, 0xb03a7c); }
  wrap(g, once('t2', () => { const s = new Surf(560, 190); for (let i = 0; i < 2; i++) { const x = i * 280 + 30; rect(s, x, 20, 26, 170, 0x12051f); rect(s, x, 20, 4, 170, 0x4a1650); rect(s, x + 9, 20, 2, 170, 0x2a0c3c); rect(s, x + 17, 20, 2, 170, 0x2a0c3c); rect(s, x - 5, 12, 36, 10, 0x2a0c3c); rect(s, x - 5, 12, 36, 2, 0xb03a7c); rect(s, x + 46, 36, 30, 74, 0x5a1040); rect(s, x + 46, 36, 30, 3, 0xffb84a); poly(s, [[x + 46, 110], [x + 61, 122], [x + 76, 110]], 0x5a1040); disc(s, x + 61, 68, 9, 0xffb84a); disc(s, x + 61, 68, 6, 0x5a1040); rect(s, x + 55, 66, 13, 3, 0xffb84a); } return s; }), cam * .45, 0 + dy * .85);
  if (storm) bolt(g, 60 + hash(Math.floor(t * 1.7)) * 270, 0, 130, t, storm);
}
export function bolt(g, x, y0, y1, t, a = 1) { const p = (t * 1.7) % 1; if (p > .16 * a) return; let s = Math.floor(t * 1.7) * 7; for (let y = y0; y < y1; y += 9) { const nx = x + (hash(s++, y) - .5) * 24; line(g, x, y, nx, y + 9, 0xff9ad0, 3); line(g, x, y, nx, y + 9, 0xffffff); if (hash(s, 3) > .7) line(g, nx, y + 9, nx + 18 * (hash(s) - .5) * 2, y + 24, 0xff9ad0); x = nx; } for (let i = 0; i < g.px.length; i += 1) addAt(g, i, 0x401038, .5 * (1 - p / .16)); }
export function dais(g, cam, dy = 0, y = 172) {
  y += dy; rect(g, 0, y, W, H - y + 1, 0x1c0a30); rect(g, 0, y, W, 2, 0xff7aa8); rect(g, 0, y + 2, W, 4, 0x5a2468); rect(g, 0, y + 6, W, 1, 0x0a0314);
  for (let j = y + 7, r = 0, h = 7; j < H; j += h, h += 3, r++) { rect(g, 0, j + h - 1, W, 1, 0x0a0314); for (let i = -12; i < 14; i++) { const w = 38 + r * 8, x = W / 2 + i * w + (r % 2) * w / 2 - (cam * (1 + r * .12)) % w; rect(g, x, j, 1, h, 0x0a0314); if (hash(i + r * 7, r) > .75) rect(g, x + 2, j + 1, w - 3, h - 2, 0x281040); } }
}

/* ---------- 0. THE ARCADE ---------- */
const CX = 192, SCR = [160, 62, 64, 46];
export const cabinetScreen = SCR;
export function arcade(g, t, screen, lit = 1) { // screen(surf) paints the 64x46 display
  wrap(g, once('arc', () => {
    const s = new Surf(W, H), R = rng(3); sky(s, [0x0a0620, 0x120a30, 0x1a0e40], 0, 160); for (let i = 0; i < W; i += 24) rect(s, i, 0, 1, 158, 0x0a0620);
    rect(s, 0, 158, W, 58, 0x1a0c34); for (let y = 160; y < H; y++) for (let x = 0; x < W; x++) { const d = (y - 150) / 40, u = Math.floor((x - CX) / d / 11), v = Math.floor(160 / d / 13); if (hash(u, v) > .78) mixAt(s, y * W + x, [0x2ce0e8, 0xff4f9c, 0xffc83c][Math.floor(hash(v, u) * 3)], .28); }
    return s;
  }), 0);
  const cab = (x, z, c, on, k) => { const y = 176, h = 112 * z, w = 58 * z; rect(g, x - w / 2 - 2, y - h - 2, w + 4, h + 4, 0x07030f); rect(g, x - w / 2, y - h, w, h, mix(c, 0x07030f, .55)); rect(g, x - w / 2, y - h, 4, h, mix(c, 0x07030f, .25)); rect(g, x - w / 2 + 3, y - h + 3, w - 6, 13 * z, on ? c : 0x1c1034); rect(g, x - w / 2 + 6, y - h + 24 * z, w - 12, 32 * z, 0x0c1430); if (on) for (let i = 0; i < 12; i++) rect(g, x - w / 2 + 8 + hash(i, Math.floor(t * 3) + k) * (w - 20), y - h + 26 * z + hash(i, k + Math.floor(t * 3) * 2) * 26 * z, 4, 3, [c, 0xffffff, 0x5ce8ff][i % 3]); rect(g, x - w / 2 - 2, y - h + 60 * z, w + 4, 9 * z, 0x2a1848); for (let i = 0; i < 4; i++) disc(g, x - w * .2 + i * 9, y - h + 63 * z, 1.7, [0xff4f6e, 0xffd23c, 0x6affa0, 0x5ce8ff][i]); if (on) glow(g, x, y - h + 40 * z, 46, c, .16); };
  cab(34, .95, 0xff4f9c, 1, 1); cab(100, 1, 0x2ca0e8, 0, 2); cab(286, 1, 0x4ae08c, 0, 3); cab(350, .95, 0xffa02c, 1, 4);
  const fl = hash(Math.floor(t * 14), 6) > .08; text(g, 'ARCADE', 192, 8, { z: 2, mid: 1, c: fl ? 0xffe8f4 : 0x5a2450, out: fl ? 0xff3c8c : 0x2a1030 }); if (fl) glow(g, 192, 16, 90, 0xff3c8c, .35, .4);
  // hero cabinet
  poly(g, [[146, 34], [238, 34], [240, 58], [234, 112], [246, 124], [242, 136], [240, 206], [144, 206], [142, 136], [138, 124], [150, 112], [144, 58]], 0x07030f);
  poly(g, [[148, 36], [236, 36], [238, 57], [232, 112], [244, 124], [240, 134], [238, 204], [146, 204], [144, 134], [140, 124], [152, 112], [146, 57]], 0x3a2080); poly(g, [[148, 36], [153, 36], [151, 57], [157, 112], [145, 124], [149, 134], [151, 204], [146, 204], [144, 134], [140, 124], [152, 112], [146, 57]], 0x7a50d8); 
  rect(g, 153, 39, 78, 16, 0xffd23c); rect(g, 154, 40, 76, 14, 0xe02c4c); text(g, 'LAST CREDIT', 192, 43, { mid: 1, adv: 6, c: [0xffffff, 0xfff0a0, 0xffd23c] });
  rect(g, SCR[0] - 4, SCR[1] - 3, SCR[2] + 8, SCR[3] + 6, 0x07030f); const s = cabS; screen(s); blit(g, s, SCR[0], SCR[1]); for (const [x, y] of [[0, 0], [63, 0], [0, 45], [63, 45]]) dot(g, SCR[0] + x, SCR[1] + y, 0x07030f);
  poly(g, [[152, 113], [232, 113], [243, 124], [141, 124]], 0x241450); rect(g, 141, 124, 102, 7, 0x120828); rect(g, 141, 124, 102, 1, 0xa884ff); rect(g, 163, 112, 2, 7, 0xa9bcdc); disc(g, 164, 111, 3.6, 0xe02c4c); dot(g, 163, 109, 0xffffff); [[190, 117, 0xffd23c], [200, 115, 0x5ce8ff], [210, 117, 0x6affa0], [220, 119, 0xff7ae0]].forEach(([x, y, c]) => { disc(g, x, y, 3.4, 0x07030f, 1, 2.6); disc(g, x, y - 1, 2.6, c, 1, 1.8); });
  poly(g, [[150, 140], [234, 140], [233, 152], [151, 152]], 0x5ce8ff); poly(g, [[151, 154], [233, 154], [233, 160], [151, 160]], 0xff4f9c);
  rect(g, 176, 164, 32, 32, 0x120828); rect(g, 177, 165, 30, 30, 0x2a2348); for (const x of [180, 194]) { rect(g, x, 169, 10, 14, 0x07030f); rect(g, x + 1, 170, 8, 12, x === 180 && lit ? 0xff5a3c : 0x5a1c28); rect(g, x + 4, 172, 2, 8, 0x07030f); } rect(g, 184, 187, 16, 5, 0x07030f);
  if (lit) { glow(g, 192, 84, 100, 0x4a8cff, .3 + .04 * Math.sin(t * 20)); glow(g, 192, 206, 90, 0x5a6cff, .3, .2); }
}
const cabS = new Surf(64, 46);
// Spinning coin with a stamped star
export function coin(g, x, y, r, t, c = [0x7a3c0c, 0xd8861c, 0xffc83c, 0xfff3a0]) {
  const w = Math.abs(Math.cos(t * 7)) * r, s = Math.max(1.2, w); disc(g, x, y, s + 1, 0x2a1008, 1, r + 1); disc(g, x, y, s, c[1], 1, r); disc(g, x - .4, y, s * .8, c[2], 1, r * .8); if (w > r * .4) { rect(g, x - w * .16, y - r * .5, Math.max(1, w * .32), r, c[1]); } if (Math.cos(t * 7) > .55) rect(g, x - w * .55, y - r * .5, 1, r * .7, c[3]);
}
export const cities = CITY;
