/* Ice Age kit: jointed characters, props, snow country, cave, and paintings that draw themselves. */
(() => {
  const { W, H, TAU, clamp, lerp, seg, frac, hash, rng, noise, fbm, layer, vgrad, poly, soft, glow, flicker } = Art;
  const P = (d) => new Path2D(d);
  const spiky = (pts, depth, seed) => { // closed ragged outline: extra points pushed out between corners
    const r = rng(seed), out = [];
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 13)), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < n; k++) { const a = k / n, b = (k + 0.55) / n, d = depth * r(0.5, 1.2); out.push([p[0] + dx * a, p[1] + dy * a], [p[0] + dx * b + (dy / l) * d, p[1] + dy * b - (dx / l) * d]); } });
    const g = new Path2D(); out.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); return g;
  };
  const F = { // garment and hair shapes, built once
    tunic: spiky([[-30, -94], [30, -94], [46, 34], [-46, 34]], 8, 3), light: spiky([[4, -94], [30, -94], [46, 34], [12, 34]], 6, 5),
    collar: spiky([[-42, -104], [0, -110], [42, -104], [46, -78], [0, -62], [-46, -78]], 11, 7),
    hair: spiky([[-34, -6], [-40, -50], [-26, -86], [8, -96], [38, -84], [44, -56], [30, -40], [-10, -30], [-14, 4]], 10, 11), long: spiky([[-40, 40], [-44, -50], [-26, -86], [8, -94], [38, -82], [42, -56], [20, -40], [-8, -20], [-8, 44]], 6, 13),
    fringe: spiky([[-22, -52], [-14, -80], [10, -90], [36, -80], [40, -64], [8, -64]], 7, 17), beard: spiky([[42, -32], [36, 0], [16, 12], [-8, 2], [-20, -36], [2, -20], [28, -20]], 7, 19), stub: spiky([[40, -28], [30, -8], [12, -4], [-8, -10], [-14, -32], [6, -18], [28, -18]], 4, 23),
    boot: P("M-13 -14h24q20 4 20 14h-44Z"),
  };
  // two-bone limb; returns where the hand or foot really landed
  const limb = (c, ax, ay, bx, by, l1, l2, bend, w1, w2, col) => {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 0.001; const m = (l1 + l2) * 0.998; if (d > m) { bx = ax + (dx / d) * m; by = ay + (dy / d) * m; d = m; }
    d = Math.max(d, Math.abs(l1 - l2) + 1); const th = Math.atan2(by - ay, bx - ax) + Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend, jx = ax + Math.cos(th) * l1, jy = ay + Math.sin(th) * l1;
    c.strokeStyle = col; c.lineCap = c.lineJoin = "round"; c.lineWidth = w1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(jx, jy); c.stroke(); c.lineWidth = w2; c.beginPath(); c.moveTo(jx, jy); c.lineTo(bx, by); c.stroke();
    return [bx, by];
  };
  const palm = (c, col, missing, w = 1) => { // open hand, fingers up, about 40 units tall
    c.strokeStyle = c.fillStyle = col; c.lineCap = "round"; c.beginPath(); c.roundRect(-11, -16, 22, 25, 8); c.fill();
    [[-9, -34, 5.4], [-3, -39, 5.6], [4, -37, 5.4], [10, missing ? -17 : -29, 5]].forEach(([x, y, k]) => { c.lineWidth = k * w; c.beginPath(); c.moveTo(x * 0.85, -12); c.lineTo(x * 1.15, y); c.stroke(); });
    c.lineWidth = 6 * w; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-20, -14); c.stroke();
  };
  const axe = (c, rot = 0, s = 1, blood = 0) => { // held at the origin, head up
    c.save(); c.rotate(rot); c.scale(s, s); c.lineCap = "round"; c.strokeStyle = "#5b3b26"; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 34); c.lineTo(0, -84); c.stroke();
    c.fillStyle = "#7f8a90"; c.fill(P("M-12 -96L10 -100L46 -86L50 -66L40 -52L8 -62L-14 -66Z")); c.fillStyle = "#b4bec2"; c.fill(P("M10 -100L46 -86L50 -66L28 -78Z")); if (blood) { c.fillStyle = "#8d1d1a"; c.fill(P("M46 -86L50 -66L40 -52L32 -66Z")); }
    c.strokeStyle = "#c9b48c"; c.lineWidth = 4; for (const y of [-90, -80, -70]) { c.beginPath(); c.moveTo(-8, y + 5); c.lineTo(9, y - 3); c.stroke(); } c.restore();
  };
  const torch = (c, t, seed = 1, k = 1) => { c.strokeStyle = "#4a3022"; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -74); c.stroke(); glow(c, 0, -100, 300, "255,140,50", 0.6 * flicker(t, seed) * k); Art.flame(c, 0, -62, 92 * k, t, seed); Art.flame(c, 6, -58, 60 * k, t, seed + 4); };

  /* one jointed character. Origin at the feet, about 300 tall at s = 1, facing right.
     hip, feet, hands are points in that space; lean and tilt are degrees; rot lays the body over. */
  const man = (c, x, y, s, o = {}) => {
    const t = o.t || 0, sd = o.seed || 0, dir = o.dir || 1, g = o.gait || 0, ph = o.phase || 0, dead = o.dead, K = o.kid ? 0.72 : 1;
    const br = Math.sin(t * (o.breath || 2.2) + sd) * 1.8 * (dead || o.still ? 0 : 1), hip = o.hip || [0, -104], bob = -Math.abs(Math.sin(ph)) * 10 * g;
    const hx = hip[0], hy = hip[1] + bob, ln = ((o.lean || 0) + 5 * g) * 0.01745, sx = hx + Math.sin(ln) * 86, sy = hy - Math.cos(ln) * 86 + br;
    let feet = o.feet || [[-20, 0], [22, 0]], hands = o.hands || [[50, -122], [-28, -112]];
    if (g) { feet = [0, 1].map((i) => { const q = ph + i * Math.PI, st = o.stride || 46; return [lerp(feet[i][0], Math.sin(q) * st, g), -Math.max(0, Math.cos(q)) * 26 * g]; }); if (!o.hands) hands = [[sx + 22 + Math.sin(ph) * 40 * g, sy + 74], [sx - 18 - Math.sin(ph) * 40 * g, sy + 74]]; }
    c.save(); c.translate(x, y); if (!o.noShadow && !o.rot) { c.fillStyle = "rgba(0,0,0,.38)"; c.beginPath(); c.ellipse(0, 2, 80 * s, 13 * s, 0, 0, TAU); c.fill(); }
    c.scale(dir * s * K, s * K); if (o.rot) c.rotate(o.rot);
    const skin = o.skin, dk = o.skin2 || "#8a5a40", boot = o.boots || "#3a2a24";
    const leg = (i, col) => { const f = limb(c, hx + (i ? 9 : -9), hy + 6, feet[i][0], feet[i][1] - 12, 45, 45, o.knee || -1, 25, 20, col); c.save(); c.translate(f[0], f[1] + 12); c.fillStyle = boot; c.fill(F.boot); c.restore(); };
    const arm = (i, col) => { const a = limb(c, sx + (i ? -20 : 20), sy + 10, hands[i][0], hands[i][1], 52, 50, i ? (o.elbowB || 1) : (o.elbow || 1), 20, 15, col), open = i ? o.openB : o.open;
      c.save(); c.translate(a[0], a[1]); const h = i ? o.heldB : o.held; if (h && !open) h(c); if (open != null) { c.rotate(open); palm(c, col, o.missing); } else { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); if (o.point && !i) { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(26 * Math.cos(o.point - 1.57), 26 * Math.sin(o.point - 1.57)); c.stroke(); } } c.restore(); };
    arm(1, dk); leg(0, dk); leg(1, skin);
    if (o.load) o.load(c, sx, sy);
    c.save(); c.translate(hx, hy); c.rotate(ln); c.fillStyle = o.fur[0]; c.fill(F.tunic); c.fillStyle = o.fur[1]; c.fill(F.light); c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 7; c.beginPath(); c.moveTo(-42, -4); c.quadraticCurveTo(0, 6, 42, -4); c.stroke();
    if (o.blood) { c.fillStyle = "rgba(125,20,18,.85)"; c.beginPath(); c.ellipse(12, -60, 14, 22, 0.3, 0, TAU); c.fill(); }
    c.restore();
    c.save(); c.translate(sx, sy - 4); c.rotate(ln * 0.5); c.translate(0, 92); c.fillStyle = o.collar; c.fill(F.collar); if (o.neck) { c.fillStyle = "#e9dfc6"; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(i * 9 + 4, -70 + 9 - i * i * 1.4, 3.5, 8, i * -0.12, 0, TAU); c.fill(); } } c.restore();
    // head
    c.save(); c.translate(sx + 4, sy - 8); c.rotate((o.tilt || 0) * 0.01745 + ln * 0.35); const f = o.turn == null ? 1 : lerp(1, -1, o.turn); c.scale(Math.abs(f) < 0.62 ? 0.62 * Math.sign(f || 1) : f, 1);
    c.fillStyle = o.hair; c.fill(o.long ? F.long : F.hair); c.fillStyle = dk; c.beginPath(); c.roundRect(-10, -20, 24, 26, 8); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(12, -46, 32, 36, 0, 0, TAU); c.fill();
    if (o.paint) { c.strokeStyle = o.paint; c.lineWidth = 4.5; c.lineCap = "round"; for (const k of [0, 8]) { c.beginPath(); c.moveTo(-4, -36 + k); c.lineTo(8, -34 + k); c.moveTo(34, -34 + k); c.lineTo(42, -36 + k); c.stroke(); } }
    if (o.beard) { c.fillStyle = o.beard; c.fill(o.stubble ? F.stub : F.beard); }
    const fear = o.fear || 0, anger = o.anger || 0, lk = o.look || [0.4, 0], shut = o.closed ? 1 : dead ? 0 : (t + sd * 1.7) % 3.9 < 0.12 ? 1 : 0;
    if (dead && o.eyes !== 0) glow(c, 18, -50, 46, "150,215,250", 0.5 * (o.eyes == null ? 1 : o.eyes));
    for (const [i, ex] of [[0, 6], [1, 29]]) {
      if (dead) { const e = o.eyes == null ? 1 : o.eyes; c.fillStyle = "#0a1016"; c.beginPath(); c.ellipse(ex, -50, 9, 9.5, 0, 0, TAU); c.fill(); if (e > 0.01) { c.fillStyle = `rgba(226,246,255,${e})`; c.beginPath(); c.arc(ex, -50, 4.6, 0, TAU); c.fill(); } continue; }
      if (shut) { c.strokeStyle = "#2a1712"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(ex - 7, -49); c.quadraticCurveTo(ex, -45, ex + 7, -49); c.stroke(); }
      else { c.fillStyle = "#f3ead8"; c.beginPath(); c.ellipse(ex, -50, 7.6 + fear * 1.4, 7 + fear * 3.4 - anger * 1.6, 0, 0, TAU); c.fill(); c.fillStyle = "#1a0f0c"; c.beginPath(); c.arc(ex + clamp(lk[0], -1, 1) * 3.4, -50 + clamp(lk[1], -1, 1) * 3, 4.2 - fear * 1.2, 0, TAU); c.fill(); }
      if (o.tears && !dead) { const q = frac(t * 0.5 + i * 0.4); c.fillStyle = `rgba(180,220,240,${0.9 * (1 - q)})`; c.beginPath(); c.ellipse(ex + (i ? 4 : -3), -42 + q * 34, 2.4, 4.4, 0, 0, TAU); c.fill(); }
    }
    c.strokeStyle = o.brow || o.hair; c.lineWidth = 7.5; c.lineCap = "round"; const bi = -61 - fear * 6 + anger * 4, bo = -62 + fear * 3 - anger * 4; c.beginPath(); c.moveTo(-5, bo); c.lineTo(12, bi); c.moveTo(22, bi); c.lineTo(38, bo); c.stroke();
    c.strokeStyle = dk; c.lineWidth = 6; c.beginPath(); c.moveTo(19, -46); c.quadraticCurveTo(27, -33, 16, -32); c.stroke();
    const mo = o.mouth || 0; c.fillStyle = "#2c0f0d"; c.beginPath(); c.ellipse(18, -19, 9, 2 + mo * 8, 0, 0, TAU); c.fill();
    if (o.old) { c.strokeStyle = "rgba(70,40,30,.5)"; c.lineWidth = 2.5; for (const d of ["M-10 -40q-4 5 -2 10", "M40 -40q4 5 2 10", "M2 -72q12 -4 24 0", "M4 -28q-3 6 0 10", "M34 -28q3 6 0 10"]) c.stroke(P(d)); }
    c.fillStyle = o.hair; c.fill(F.fringe);
    if (o.wound) { c.fillStyle = "#16070a"; c.fill(P("M-8 -92L4 -84L0 -76L12 -70L8 -62L16 -56L4 -60L6 -68L-6 -72L-2 -80L-14 -86Z")); c.strokeStyle = dead ? "#5b1c22" : "#8d1d1a"; c.lineWidth = 3; c.stroke(P("M4 -84L20 -80M0 -76L-14 -70M12 -70L24 -68M8 -62L-4 -56")); }
    if (o.frost) { c.fillStyle = "rgba(225,240,248,.8)"; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(-34 + hash(i + sd) * 74, -88 + hash(i + 0.5) * 22, 1.5 + hash(i + 0.2) * 3, 0, TAU); c.fill(); } }
    c.restore();
    arm(0, skin);
    c.restore();
  };
  const KOR = { skin: "#b97f5a", hair: "#17100f", beard: "#17100f", fur: ["#4a2f24", "#70493a"], collar: "#2c1c18", paint: "#b5402c" };
  const TAR = { skin: "#c48c66", hair: "#7a4326", beard: "#7a4326", stubble: 1, fur: ["#676459", "#928c7c"], collar: "#cbbfa8", neck: 1, missing: 1, seed: 3 };
  const MOTHER = { skin: "#a8765a", hair: "#cfcac2", brow: "#a9a39a", fur: ["#7a5c44", "#a07d5e"], collar: "#d8cbb2", neck: 1, old: 1, long: 1, seed: 5 };
  const TRIBE = [{ skin: "#a87150", hair: "#241816", beard: "#241816", fur: ["#5a4a3c", "#7c6855"], collar: "#8d7a62" }, { skin: "#bd8763", hair: "#3b241a", long: 1, fur: ["#6d4a38", "#8f6650"], collar: "#c2ae90", neck: 1 }, { skin: "#9c6a4c", hair: "#1b1413", beard: "#1b1413", stubble: 1, fur: ["#3f4146", "#5d6066"], collar: "#7d7f82" }, { skin: "#b57e5c", hair: "#52311f", long: 1, fur: ["#4c3b46", "#6b5462"], collar: "#a08f80" }, { skin: "#c08a66", hair: "#2c1c18", fur: ["#6b5a3c", "#8d7850"], collar: "#c9b78f", kid: 1 }].map((o, i) => ({ ...o, seed: 11 + i * 3 }));
  const ghost = (o) => ({ ...o, skin: "#8ba6b5", skin2: "#5f7a8a", hair: "#2b3b48", beard: o.beard && "#34454f", brow: "#2b3b48", fur: ["#2c3c48", "#46596a"], collar: "#a9bcc6", paint: null, boots: "#22303a", dead: 1, wound: 1, frost: 1 });

  const deer = (c, x, y, s, dir = 1) => { // dead, on its side, head trailing
    c.save(); c.translate(x, y); c.scale(s * dir, s); c.strokeStyle = "#6b4630"; c.lineCap = "round"; c.lineWidth = 13; for (const [a, b, d, e] of [[-58, 6, -92, 30], [-40, 10, -62, 38], [48, 8, 84, 32], [62, 2, 108, 20]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    c.fillStyle = "#8a5d40"; c.fill(P("M-86 -6C-84 -44 -30 -50 20 -46C70 -46 90 -28 88 -4C84 24 40 28 0 26C-50 28 -88 24 -86 -6Z")); c.fillStyle = "#c9a37e"; c.fill(P("M-70 10C-30 30 40 30 76 8C50 40 -40 42 -70 10Z")); c.fillStyle = "#8a5d40"; c.fill(P("M-72 -30C-110 -30 -126 -14 -140 -2L-126 16C-110 10 -90 14 -74 12Z")); c.fill(P("M-128 -14C-150 -18 -176 -2 -186 10C-184 20 -160 22 -134 18Z"));
    c.strokeStyle = "#d9c6a2"; c.lineWidth = 7; c.stroke(P("M-140 -8C-150 -40 -190 -44 -204 -72M-160 -34C-168 -56 -160 -70 -152 -80M-178 -46C-200 -48 -214 -44 -226 -34M-132 -12C-124 -44 -140 -66 -134 -92M-130 -50C-116 -60 -108 -72 -108 -84")); c.strokeStyle = "#1a0f0c"; c.lineWidth = 3; c.stroke(P("M-160 0l8 6m0 -6l-8 6")); c.restore();
  };
  const mammoth = (c, x, y, s, t, col) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = c.strokeStyle = col; c.lineCap = "round"; c.lineWidth = 34; [-78, -40, 44, 82].forEach((lx, i) => { c.beginPath(); c.moveTo(lx, -80); c.lineTo(lx + Math.sin(t * 1.5 + i * 1.7) * 14, -8); c.stroke(); });
    c.fill(P("M-120 -60C-130 -160 -70 -196 0 -196C40 -200 56 -238 96 -236C140 -232 156 -196 150 -150C148 -110 120 -70 100 -54L-108 -44Z")); c.lineWidth = 22; c.beginPath(); c.moveTo(144, -170); c.quadraticCurveTo(188, -110, 168 + Math.sin(t) * 8, -30); c.stroke(); c.strokeStyle = "#e4dcc8"; c.lineWidth = 9; c.beginPath(); c.moveTo(138, -126); c.quadraticCurveTo(190, -70, 226, -124); c.stroke(); c.restore();
  };

  // ---------- snow country ----------
  const duskSky = (cold = 0) => layer(W, H, (c) => { c.fillStyle = vgrad(c, 0, 1250, cold ? [[0, "#050a1c"], [0.5, "#14284a"], [0.85, "#3d5f7c"], [1, "#6d8a9a"]] : [[0, "#0b1230"], [0.42, "#2f3a68"], [0.72, "#94627a"], [0.92, "#ea9a68"], [1, "#f7c98d"]]); c.fillRect(0, 0, W, H); });
  const peaks = (w, { seed, base, amp, step, dark, snow, edge }) => layer(w, H, (c) => {
    const r = rng(seed); const list = []; for (let x = -step; x < w + step; x += step * r(0.55, 0.95)) list.push([x, base - amp * r(0.45, 1), step * r(0.8, 1.25)]); list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, k] of list) { const h = base + 260 - y; c.fillStyle = vgrad(c, y, base + 200, [[0, dark], [1, edge]]); poly(c, [[x, y], [x + k * 0.45, y + h * 0.42], [x + k * 1.2, base + 260], [x - k * 1.2, base + 260], [x - k * 0.4, y + h * 0.36]]); c.fill();
      c.fillStyle = snow; poly(c, [[x, y], [x + k * 0.45, y + h * 0.42], [x + k * 0.26, y + h * 0.36], [x + k * 0.2, y + h * 0.5], [x + k * 0.05, y + h * 0.33], [x - k * 0.02, y + h * 0.46], [x - k * 0.1, y + h * 0.24], [x - k * 0.24, y + h * 0.3], [x - k * 0.16, y + h * 0.14]]); c.fill(); }
  });
  const snowGround = (c, y, a = "#c9d3e4", b = "#6d7fa6") => { c.fillStyle = vgrad(c, y - 60, y + 620, [[0, a], [1, b]]); c.fill(P(`M-400 ${y - 20}C-60 ${y - 60} 220 ${y - 6} 520 ${y - 26}C800 ${y - 46} 1000 ${y - 4} 1500 ${y - 34}L1500 2400L-400 2400Z`)); };
  const snow = (c, t, n, seed, { wind = 150, fall = 130, a = 0.85 } = {}) => { c.fillStyle = "#f2f6ff"; for (let i = 0; i < n; i++) { const s = seed * 50 + i, z = 0.4 + hash(s) * 0.9, x = frac(hash(s + 0.3) + (t * wind * z) / (W + 200)) * (W + 200) - 100 + Math.sin(t * 1.4 + i) * 12, y = frac(hash(s + 0.6) + (t * fall * z) / (H + 60)) * (H + 60) - 30; c.globalAlpha = a * (0.35 + 0.65 * hash(s + 0.8)); c.beginPath(); c.arc(x, y, 1.6 + z * z * 5, 0, TAU); c.fill(); } c.globalAlpha = 1; };
  const branchy = (c, r, x, y, ang, len, wid, depth) => { const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len; c.lineWidth = wid; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(ang + r(-0.4, 0.4)) * len * 0.55, y + Math.sin(ang + r(-0.4, 0.4)) * len * 0.55, ex, ey); c.stroke(); if (depth) for (const s of [-1, 1]) branchy(c, r, ex, ey, ang + s * r(0.3, 0.8), len * r(0.55, 0.78), wid * 0.56, depth - 1); };
  const deadTrees = (w, { seed, step, tw, base, col, cap, xs }) => layer(w, H, (c) => { const r = rng(seed); for (const x of xs || Array.from({ length: Math.ceil(w / step) }, (_, i) => i * step)) { const px = xs ? x : x + r(-0.3, 0.3) * step, k = r(tw[0], tw[1]), b = r(-30, 30); c.fillStyle = c.strokeStyle = col; c.fill(P(`M${px - k * 1.2} ${base + 20}Q${px - k * 0.4} ${base - 300} ${px - k * 0.4 + b} -20L${px + k * 0.4 + b} -20Q${px + k * 0.5} ${base - 300} ${px + k * 1.2} ${base + 20}Z`)); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; branchy(c, r, px + b * 0.5, base - (xs ? r(820, 1300) : r(420, 1150)), s > 0 ? r(-1, -0.1) : r(-3.05, -2.15), k * r(2.2, 4), k * 0.3, 2); } if (cap) { c.fillStyle = cap; c.beginPath(); c.ellipse(px, base + 18, k * 1.9, k * 0.42, 0, 0, TAU); c.fill(); } } });

  // ---------- cave ----------
  const caveWall = (w = W, h = H, seed = 5) => layer(w, h, (c) => { c.fillStyle = "#7d6a55"; c.fillRect(0, 0, w, h); const r = rng(seed * 131 + 7); for (let i = 0; i < (w * h) / 9500; i++) { const x = r(-60, w), y = r(-60, h), k = r(60, 230); c.fillStyle = r() > 0.5 ? `rgba(196,166,128,${r(0.05, 0.16)})` : `rgba(44,34,34,${r(0.05, 0.17)})`; poly(c, [[x, y], [x + k, y + r(-40, 40)], [x + k * r(0.6, 1), y + k * r(0.4, 0.8)], [x + r(-20, 40), y + k * r(0.4, 0.9)]]); c.fill(); } c.strokeStyle = "rgba(38,28,28,.4)"; c.lineJoin = "round"; for (let i = 0; i < 16; i++) { let x = r(0, w), y = r(0, h); c.lineWidth = r(2, 5); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo((x += r(-50, 50)), (y += r(20, 80))); c.stroke(); } });
  const caveFrame = layer(W + 200, H, (c) => { // black rock around the view
    c.fillStyle = "#07080c"; const r = rng(77); c.beginPath(); c.moveTo(0, 0); c.lineTo(W + 200, 0); for (let x = W + 200; x >= 0; x -= 20) c.lineTo(x, 60 + fbm(x * 0.008, 4) * 40 + 190 * Math.pow(Math.abs(Math.sin(x * 0.0105 + 0.6)), 9) + 60 * Math.pow(Math.abs(x - 640) / 640, 3)); c.fill();
    for (const s of [0, 1]) { c.beginPath(); c.moveTo(s ? W + 200 : 0, 0); for (let y = 0; y <= H; y += 24) { const d = 120 + fbm(y * 0.006, 9 + s) * 50 + 60 * Math.pow(Math.abs(y - 900) / 900, 3); c.lineTo(s ? W + 200 - d : d, y); } c.lineTo(s ? W + 200 : 0, H); c.fill(); } });
  const caveFloor = (c, y, a = "#3b312d", b = "#0c0b10") => { c.fillStyle = vgrad(c, y - 30, y + 380, [[0, a], [1, b]]); c.beginPath(); c.moveTo(-300, 2300); for (let x = -300; x <= W + 300; x += 24) c.lineTo(x, y - 22 + fbm(x * 0.009, 21) * 24); c.lineTo(W + 300, 2300); c.fill(); };
  // darkness with a hole of light
  const gloom = (c, x, y, r, a, rgb = "6,9,20") => { const g = c.createRadialGradient(x, y, r * 0.12, x, y, r); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.45})`); g.addColorStop(1, `rgba(${rgb},${a})`); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); };

  // ---------- paintings: strokes become dabs, so any fraction can be shown ----------
  const COAL = "#17100e", OCHRE = "#8e2c1a", RED = "#a3171a";
  const curve = (pts, closed) => { const q = closed ? [...pts, pts[0]] : pts, out = [], n = q.length, at = (i) => (closed ? q[(i + n - 1) % (n - 1)] : q[clamp(i, 0, n - 1)]); for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = q[i], c = q[i + 1], d = at(i + 2); for (let k = 0; k < 7; k++) { const u = k / 7, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u3))); } } out.push(q[n - 1]); return out; };
  const sketch = (strokes, seed = 1) => {
    const r = rng(seed * 97 + 3), dabs = [];
    for (const { pts, w = 10, col = COAL } of strokes) for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / Math.max(2.6, w * 0.27))); for (let k = 0; k < n; k++) { const u = k / n; dabs.push([ax + (bx - ax) * u + r(-0.12, 0.12) * w, ay + (by - ay) * u + r(-0.12, 0.12) * w, w * r(0.34, 0.6), r(0.5, 0.95), col, r(0, 3)]); if (r() < 0.16) dabs.push([ax + (bx - ax) * u + r(-0.9, 0.9) * w, ay + (by - ay) * u + r(-0.9, 0.9) * w, r(0.8, 2.4), 0.5, col, 0]); } }
    const paint = (c, from, to) => { const o = c.globalAlpha; for (let i = from; i < to; i++) { const [x, y, w, a, col, rot] = dabs[i]; c.globalAlpha = o * a; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, w * 0.72, rot, 0, TAU); c.fill(); } c.globalAlpha = o; };
    let full = null; const BX = 700, BY = 900, BW = 1400, BH = 1200;
    return { draw(c, x, y, s, p = 1) { c.save(); c.translate(x, y); c.scale(s, s); const n = Math.floor(clamp(p) * dabs.length); if (p >= 1) { full = full || layer(BW * 1.4, BH * 1.4, (k) => { k.scale(1.4, 1.4); k.translate(BX, BY); paint(k, 0, dabs.length); }); c.drawImage(full, -BX, -BY, BW, BH); } else paint(c, 0, n); c.restore(); const d = dabs[clamp(n, 0, dabs.length - 1)]; return [x + d[0] * s, y + d[1] * s]; } };
  };
  // painted figures: arrays of strokes
  const hunter = (x, y, s, { lean = 0, feet = [[-34, 0], [34, 0]], hands = [[60, -140], [-50, -120]], item, col = COAL, tall = 1, head = 1, five = 0 } = {}) => {
    const T = (px, py) => [x + px * s, y + py * s * tall], S = [], hp = [0, -92], sh = [lean, -172];
    S.push({ pts: curve([T(...hp), T(lean * 0.5 + 3, -132), T(...sh)]), w: 26 * s, col }); feet.forEach((f, i) => S.push({ pts: curve([T(...hp), T((hp[0] + f[0]) / 2 + (i ? 9 : 5), (hp[1] + f[1]) / 2 - 4), T(...f)]), w: 13 * s, col }));
    if (head) { const ring = []; for (let i = 0; i < 16; i++) { const a = i * 0.8, k = 3 + i * 0.75; ring.push(T(lean * 1.25 + Math.cos(a) * k, -206 + Math.sin(a) * k)); } S.push({ pts: ring, w: 13 * s, col }); }
    hands.forEach((h, i) => S.push({ pts: curve([T(sh[0], sh[1] + 8), T((sh[0] + h[0]) / 2 + (i ? -6 : 6), (sh[1] + h[1]) / 2 + 10), T(...h)]), w: 10 * s, col }));
    if (item === "axe") { const h = hands[0], q = [h[0] + 8, h[1] - 46]; S.push({ pts: [T(h[0] - 5, h[1] + 24), T(...q)], w: 7 * s, col }, { pts: [T(q[0] - 12, q[1]), T(q[0] + 24, q[1] + 4), T(q[0] + 20, q[1] + 14), T(q[0] - 6, q[1] + 8)], w: 13 * s, col: OCHRE }); }
    if (item === "spear") S.push({ pts: [T(hands[0][0] - 40, hands[0][1] + 60), T(hands[0][0] + 46, hands[0][1] - 92)], w: 6 * s, col });
    if (item === "torch") { const h = hands[0]; S.push({ pts: [T(...h), T(h[0] + 12, h[1] - 36)], w: 8 * s, col }, { pts: curve([T(h[0] + 4, h[1] - 38), T(h[0] + 2, h[1] - 62), T(h[0] + 18, h[1] - 84), T(h[0] + 26, h[1] - 56), T(h[0] + 16, h[1] - 40)]), w: 11 * s, col: OCHRE }); }
    return S;
  };
  const bearS = () => { const o = curve([[60, -420], [100, -404], [72, -380], [50, -366], [64, -330], [130, -336], [172, -312], [126, -288], [66, -280], [74, -200], [88, -110], [58, -60], [78, 0], [10, 0], [-2, -60], [-28, -42], [-22, 0], [-92, 0], [-86, -80], [-112, -180], [-96, -290], [-50, -380], [-32, -432], [-8, -456], [6, -430], [32, -440]], true), S = [{ pts: o, w: 13 }]; for (let i = 0; i < 21; i++) S.push({ pts: curve([[-84 - (i < 9 ? 0 : 6), -330 + i * 13], [-14, -322 + i * 13], [i < 9 ? 52 : 66, -334 + i * 13]]), w: 19, col: i % 5 === 2 ? "#5a3220" : "#38211a" }); S.push({ pts: [[48, -404], [54, -403]], w: 11, col: OCHRE }); for (const k of [-12, 0, 12]) S.push({ pts: [[168, -312 + k], [202, -302 + k * 1.3]], w: 6 }); return S; };
  const deerS = (x, y, s) => { const T = (a) => a.map(([p, q]) => [x + p * s, y + q * s]); return [{ pts: curve(T([[-90, -20], [-40, -46], [40, -44], [92, -22], [80, 14], [0, 22], [-70, 16]]), true), w: 11 * s }, ...[-28, -8, 10].map((k) => ({ pts: T([[-72, k], [76, k]]), w: 17 * s, col: OCHRE })), { pts: curve(T([[90, -14], [130, 0], [168, 14]])), w: 18 * s }, { pts: curve(T([[140, -4], [160, -44], [200, -60]])), w: 6 * s }, { pts: T([[160, -40], [150, -74]]), w: 6 * s }, { pts: curve(T([[132, -6], [138, -50], [118, -84]])), w: 6 * s }, ...[[-70, -112], [-46, -74], [40, 60], [64, 100]].map(([a, b]) => ({ pts: T([[a, 10], [b, 54]]), w: 8 * s }))]; };
  const print = (c, x, y, s, rot, { missing = 1, a = 1, drip = 0, col = RED, flip = 1 } = {}) => { // wet handprint
    if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); c.globalAlpha *= a; palm(c, col, missing, 1.15);
    c.globalAlpha *= 0.35; c.fillStyle = "#ff6a55"; c.beginPath(); c.ellipse(-4, -8, 3, 7, 0.4, 0, TAU); c.fill(); c.globalAlpha /= 0.35; c.fillStyle = "rgba(125,106,85,.4)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-9 + hash(i + x) * 18, -34 + hash(i + 0.4 + x) * 40, 0.8 + hash(i + 0.7) * 1.1, 0, TAU); c.fill(); }
    c.restore(); if (drip > 0) { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineCap = "round"; for (let i = 0; i < 3; i++) { const dx = x + (i - 1) * 7.5 * s, l = drip * s * (16 + 34 * hash(i + x * 0.7)); c.lineWidth = s * 2.6; c.beginPath(); c.moveTo(dx, y + 6 * s); c.lineTo(dx, y + 6 * s + l); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(dx, y + 6 * s + l, s * 2, 0, TAU); c.fill(); } c.restore(); }
  };
  const dust = (c, t, x, y, n, seed) => { for (let i = 0; i < n; i++) { const q = frac(t * 0.9 + hash(seed + i)), k = 2 + 3 * hash(seed + i + 0.5); c.fillStyle = `rgba(23,16,14,${0.8 * (1 - q)})`; c.beginPath(); c.arc(x + (hash(seed + i + 0.2) - 0.5) * 60 + q * 14, y + q * q * 230, k, 0, TAU); c.fill(); } };
  const coal = (c, x, y, rot, s) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = "#0d0a0a"; poly(c, [[0, 0], [9, -13], [14, -96], [2, -108], [-12, -98], [-10, -14]]); c.fill(); c.fillStyle = "#3a3233"; poly(c, [[9, -13], [14, -96], [2, -108], [3, -20]]); c.fill(); c.restore(); };
  Object.assign(Art, { P, limb, palm, axe, torch, man, KOR, TAR, MOTHER, TRIBE, ghost, deer, mammoth, duskSky, peaks, snowGround, snow, deadTrees, caveWall, caveFrame, caveFloor, gloom, curve, sketch, hunter, bearS, deerS, print, dust, coal, COAL, OCHRE, RED });
  // paintings used by more than one scene
  const line = (pts, w, col) => ({ pts, w, col });
  Art.PAINT = {
    bear: sketch([...hunter(-250, 0, 1.5, { lean: -24, feet: [[-60, 0], [30, 0]], hands: [[56, -196], [-60, -190]], item: "spear" }), ...bearS().map((k) => ({ ...k, pts: k.pts.map(([x, y]) => [x * -0.98 + 170, y]) }))], 1),
    two: sketch([...deerS(20, 40, 1.15), ...hunter(150, -60, 1.55, { lean: 12, feet: [[-26, 0], [44, 0]], hands: [[64, -96], [44, -84]] }), ...hunter(-190, -60, 1.6, { lean: 16, feet: [[-50, 0], [40, 0]], hands: [[74, -246], [58, -130]], item: "axe" })], 2),
    ring: (() => { const S = [...hunter(0, -230, 1.2, { col: OCHRE, feet: [[-46, 0], [46, 0]], hands: [[62, -236], [-62, -236]] })]; for (const [n, rx, ry, k, off] of [[10, 215, 245, 0.62, 0.3], [16, 425, 400, 0.72, 0.1]]) for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i / n) * TAU + off, x = Math.cos(a) * rx, y = -330 + Math.sin(a) * ry, d = -Math.sign(Math.cos(a)) || 1; S.push(...hunter(x, y + 75, k, { feet: [[-26, 0], [26, 0]], hands: [[d * 62, -166], [-d * 30, -110]], item: i % 2 ? "axe" : "spear" })); } return sketch(S, 8); })(),
    future: sketch([...[-430, -300, 60, 420].flatMap((x, i) => [line(curve([[x, 60], [x + 10, -260], [x - 8, -620 - i * 20]]), 20), line([[x + 4, -330], [x + 76, -430]], 9), line([[x, -430], [x - 70, -520]], 9), line([[x, -520], [x + 54, -610]], 7)]), line(curve([[-480, 70], [-100, 56], [200, 74], [500, 60]]), 9), ...hunter(-190, 40, 1.35, { lean: -30, feet: [[-84, -20], [62, 0]], hands: [[-70, -200], [40, -110]], item: "torch" }),
      line(curve([[230, 40], [262, -110], [216, -240]]), 24), line(curve([[290, 44], [306, -100], [224, -240]]), 22), line(curve([[222, -236], [262, -370], [212, -500]]), 40), line(curve([[214, -490], [130, -450], [160, -330], [112, -270]]), 17), line(curve([[222, -490], [330, -520], [356, -620]]), 17), line([[112, -300], [104, -60]], 11), line([[80, -66], [140, -70], [132, -44], [92, -46]], 20, OCHRE),
      ...[[-34, -58], [-10, -74], [14, -70]].map(([dx, dy]) => line([[356 + dx * 0.4, -628], [356 + dx, -628 + dy]], 11)), line([[366, -628], [376, -634]], 10), line([[346, -622], [312, -640]], 10)], 6),
  };
})();
