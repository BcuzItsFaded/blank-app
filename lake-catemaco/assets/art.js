/* Shared storybook drawing kit. Everything is a pure function of time and a seed. */
(() => {
  const W = 1920, H = 1080, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const smooth = (p) => p * p * (3 - 2 * p);
  const seg = (t, a, b) => smooth(clamp((t - a) / (b - a)));
  const frac = (v) => v - Math.floor(v);
  const hash = (n) => frac(Math.sin(n * 127.1 + 11.7) * 43758.5453);
  const rng = (s) => (a = 0, b = 1) => a + (b - a) * ((s = (s * 16807) % 2147483647) / 2147483647);
  const noise = (x, s = 0) => { const i = Math.floor(x), f = smooth(x - i); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), f) * 2 - 1; };
  const fbm = (x, s = 0) => noise(x, s) * 0.55 + noise(x * 2.1, s + 1) * 0.28 + noise(x * 4.7, s + 2) * 0.17;
  const layer = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
  const vgrad = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

  // soft dry-brush strokes laid only over what is already painted
  const brush = (c, w, h, seed, n, alpha, size = 60) => {
    const r = rng(seed); c.save(); c.globalCompositeOperation = "source-atop";
    for (let i = 0; i < n; i++) {
      c.globalAlpha = alpha * 0.6 * r(0.3, 1); c.fillStyle = r() > 0.5 ? "#fff3d6" : "#060818";
      c.beginPath(); c.ellipse(r(0, w), r(0, h), r(size * 0.4, size * 1.6), r(1.5, 5), r(-0.35, 0.35), 0, TAU); c.fill();
    }
    c.restore();
  };
  const cache = {};
  const blob = (rgb) => cache[rgb] || (cache[rgb] = layer(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},.45)`); g.addColorStop(0.7, `rgba(${rgb},.1)`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  }));
  const soft = (c, x, y, rx, ry, rgb, a) => { if (a <= 0.003) return; const o = c.globalAlpha; c.globalAlpha = o * Math.min(1, a); c.drawImage(blob(rgb), x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o; };
  const glow = (c, x, y, r, rgb, a) => { const o = c.globalCompositeOperation; c.globalCompositeOperation = "lighter"; soft(c, x, y, r, r, rgb, a); c.globalCompositeOperation = o; };

  // drifting bank of mist
  const mist = (c, t, { y, h, n = 14, rgb = "210,225,225", a = 0.2, v = 18, seed = 1, w = 460 }) => {
    for (let i = 0; i < n; i++) {
      const s = seed * 40 + i, span = W + w * 2;
      const x = ((hash(s) * span + t * v * (0.5 + hash(s + 0.3))) % span) - w;
      soft(c, x, y + (hash(s + 0.6) - 0.5) * h + Math.sin(t * 0.3 + i) * 6, w * (0.6 + hash(s + 0.8) * 0.7), h * (0.35 + hash(s + 0.2) * 0.4), rgb, a * 1.9 * (0.6 + 0.4 * Math.sin(t * 0.25 + i * 2)));
    }
  };
  // ribbon of rising smoke
  const smoke = (c, t, { x, y, h = 500, n = 34, rgb = "205,200,215", a = 0.16, seed = 1, spread = 90, rate = 0.13, size = 60, drift = 0 }) => {
    for (let i = 0; i < n; i++) {
      const life = frac(t * rate + i / n), s = seed * 90 + i;
      const px = x + Math.sin(life * 5 + t * 0.5 + seed) * spread * life + (hash(s) - 0.5) * spread * life * 0.8 + drift * life * life;
      soft(c, px, y - h * life, size * (0.25 + life * 1.5), size * (0.35 + life * 1.5), rgb, a * Math.sin(Math.PI * Math.pow(life, 0.6)));
    }
  };
  const embers = (c, t, { x, y, w = 200, h = 500, n = 30, seed = 1, rgb = "255,170,70" }) => {
    c.save(); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < n; i++) {
      const s = seed * 70 + i, life = frac(t * (0.1 + hash(s) * 0.14) + hash(s + 0.4));
      const px = x + (hash(s + 0.7) - 0.5) * w + Math.sin(life * 9 + i) * 30 * life, r = 7 * (1 - life) + 2;
      soft(c, px, y - h * life, r, r, rgb, (1 - life) * (0.6 + 0.4 * Math.sin(t * 13 + i)));
    }
    c.restore();
  };
  const flicker = (t, s) => 0.86 + 0.09 * noise(t * 7, s) + 0.08 * noise(t * 17, s + 3);
  const flame = (c, x, y, h, t, s) => {
    const k = flicker(t, s), sway = noise(t * 2.2, s + 5) * h * 0.18;
    const drop = (hh, ww, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - ww, y - hh * 0.1, x - ww * 0.7, y - hh * 0.55, x + sway, y - hh); c.bezierCurveTo(x + ww * 0.7, y - hh * 0.55, x + ww, y - hh * 0.1, x, y); c.fill(); };
    drop(h * k, h * 0.27, "#ff9a35"); drop(h * k * 0.72, h * 0.17, "#ffe08a"); drop(h * k * 0.4, h * 0.09, "#fffbe6");
  };
  const candle = (c, x, y, w, h, col, t, s, lit = 1) => {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    const dark = col === "red" ? ["#5c1016", "#c4332f", "#6e141a"] : ["#8f7a62", "#fbeccb", "#9a8468"];
    g.addColorStop(0, dark[0]); g.addColorStop(0.45, dark[1]); g.addColorStop(1, dark[2]);
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + 3); c.quadraticCurveTo(x, y - h - 4, x + w / 2, y - h + 3); c.lineTo(x + w / 2, y); c.fill();
    c.beginPath(); c.ellipse(x - w * 0.36, y - h * 0.72, w * 0.13, h * 0.18, 0, 0, TAU); c.fill();
    if (lit > 0.01) { c.globalAlpha *= lit; glow(c, x, y - h - w * 0.7, w * 5.5 * flicker(t, s), "255,150,60", 0.42); flame(c, x, y - h - 1, w * 1.7, t, s); c.globalAlpha /= lit; }
  };
  const bonfire = (c, x, y, s, t, seed) => {
    glow(c, x, y - s * 0.5, s * 3.6 * flicker(t, seed), "255,110,35", 0.5);
    c.save(); c.strokeStyle = "#1a0c08"; c.lineCap = "round"; c.lineWidth = s * 0.11;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * s * 0.2, y); c.lineTo(x - i * s * 0.12, y - s * 0.42); c.stroke(); }
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      const q = seed * 31 + i, life = frac(t * (0.7 + hash(q) * 0.5) + hash(q + 0.5)), wob = Math.sin(t * 5 + i) * s * 0.07 * life;
      const px = x + (hash(q + 0.2) - 0.5) * s * 0.75 * (1 - life * 0.8) + wob, r = s * 0.27 * (1 - life * 0.72);
      soft(c, px, y - s * 0.1 - life * s * 1.45, r, r * 1.7, life < 0.35 ? "255,190,90" : life < 0.7 ? "255,110,30" : "190,45,20", 0.5 * (1 - life));
    }
    c.restore();
    embers(c, t, { x, y: y - s * 0.6, w: s * 0.8, h: s * 3.6, n: 22, seed });
  };

  // a treed or rocky ridge painted into its own layer
  const ridge = (c, w, h, { base, amp, freq, seed, top, bottom, trees = 0, peaks = [] }) => {
    const y = (x) => base + fbm(x * freq, seed) * amp - peaks.reduce((m, [px, ph, pw]) => m + ph * Math.pow(Math.max(0, 1 - Math.abs(x - px) / pw), 1.35), 0);
    c.fillStyle = vgrad(c, base - amp - peaks.reduce((m, p) => Math.max(m, p[1]), 0), h, [[0, top], [1, bottom]]);
    c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) c.lineTo(x, y(x));
    c.lineTo(w, h); c.fill();
    if (trees) { const r = rng(seed * 991 + 5); for (let x = 0; x < w; x += trees * 0.45) { const s = trees * r(0.5, 1.25); c.fillStyle = top; c.beginPath(); c.ellipse(x, y(x) + s * 0.15, s * 0.75, s * r(0.5, 0.9), 0, 0, TAU); c.fill(); } }
    return y;
  };
  // leafy canopy mass built from dabs, dark underneath and lit on top
  const canopy = (c, x, y, rx, ry, seed, cols, n = 260, dab = 15) => {
    const r = rng(seed);
    c.fillStyle = cols[0]; c.beginPath(); c.ellipse(x, y, rx * 0.93, ry * 0.9, 0, 0, TAU); c.fill();
    for (let i = 0; i < n; i++) {
      const a = r(0, TAU), d = Math.sqrt(r()), px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d;
      const light = clamp(0.5 - (py - y) / ry * 0.5 + r(-0.25, 0.25));
      c.fillStyle = cols[Math.min(cols.length - 1, Math.floor(light * cols.length))];
      c.beginPath(); c.ellipse(px, py, dab * r(0.6, 1.4), dab * r(0.25, 0.5), r(-0.9, 0.9), 0, TAU); c.fill();
    }
  };
  const palm = (c, x, y, h, lean, col, t = 0, s = 1) => {
    const tx = x + lean, ty = y - h, sw = Math.sin(t * 0.9 + s) * h * 0.02;
    c.strokeStyle = col; c.fillStyle = col; c.lineCap = "round"; c.lineWidth = h * 0.035;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.1, y - h * 0.6, tx + sw, ty); c.stroke();
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.02 + (i / 8) * 0.96), l = h * (0.4 + 0.08 * hash(i + s)), ex = tx + sw + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.45 + l * 0.38 + Math.sin(t * 1.3 + i) * 4;
      const mx = tx + Math.cos(a) * l * 0.55, my = ty + Math.sin(a) * l * 0.75;
      c.beginPath(); c.moveTo(tx + sw, ty); c.quadraticCurveTo(mx, my - l * 0.12, ex, ey); c.quadraticCurveTo(mx, my + l * 0.14, tx + sw, ty); c.fill();
    }
  };
  // broad jungle leaf, hinged at (x,y)
  const leaf = (c, x, y, len, ang, col, vein) => {
    c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.25, -len * 0.27, len * 0.75, -len * 0.2, len, 0); c.bezierCurveTo(len * 0.75, len * 0.17, len * 0.25, len * 0.22, 0, 0); c.fill();
    if (vein) { c.strokeStyle = vein; c.lineWidth = Math.max(1.5, len * 0.009); c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.95, 0); for (let i = 1; i < 8; i++) { const p = i / 8.5; c.moveTo(len * p, 0); c.lineTo(len * (p + 0.1), -len * 0.14 * Math.sin(Math.PI * p)); c.moveTo(len * p, 0); c.lineTo(len * (p + 0.1), len * 0.12 * Math.sin(Math.PI * p)); } c.stroke(); }
    c.restore();
  };
  const frond = (c, x, y, len, ang, col, t, s) => { // framing cluster that rustles
    for (let i = 0; i < 5; i++) leaf(c, x, y, len * (0.7 + 0.35 * hash(s + i)), ang + (i - 2) * 0.33 + Math.sin(t * (0.8 + 0.2 * i) + s + i) * 0.035, col);
  };
  /* standing figure, feet at (x,y), h tall. opts: hat, skirt, pack, col, rim+side (firelight), walk phase, arms [near, far] as angles from straight down */
  const person = (c, x, y, h, o = {}) => {
    const u = h / 8, col = o.col || "#0a0a12", ph = o.walk, dir = o.dir || 1, br = Math.sin((o.t || 0) * 1.6 + (o.seed || 0)) * u * 0.05;
    c.save(); c.translate(x, y + (ph != null ? -Math.abs(Math.sin(ph)) * u * 0.18 : 0)); c.scale(dir, 1); c.lineCap = "round"; c.lineJoin = "round";
    const body = () => {
      c.beginPath(); c.moveTo(-u * 0.95, -u * 6.1 + br); c.quadraticCurveTo(0, -u * 6.85 + br, u * 0.95, -u * 6.1 + br);
      if (o.skirt) { c.lineTo(u * 0.75, -u * 4.4); c.quadraticCurveTo(u * 1.1, -u * 2, u * 1.35, -u * 0.35); c.quadraticCurveTo(0, u * 0.05, -u * 1.35, -u * 0.35); c.quadraticCurveTo(-u * 1.1, -u * 2, -u * 0.75, -u * 4.4); }
      else { c.lineTo(u * 0.85, -u * 3.4); c.lineTo(-u * 0.85, -u * 3.4); }
      c.closePath(); c.fill();
    };
    c.fillStyle = col; c.strokeStyle = o.pants || col;
    c.lineWidth = u * 0.72;
    if (!o.skirt) for (const i of [0, 1]) { const f = ph != null ? Math.sin(ph + i * Math.PI) * u * 1.15 : (i ? 0.5 : -0.5) * u, lift = ph != null ? Math.max(0, Math.cos(ph + i * Math.PI)) * u * 0.5 : 0; c.beginPath(); c.moveTo((i ? 0.4 : -0.4) * u, -u * 3.6); c.quadraticCurveTo(f * 0.5 + u * 0.18, -u * 1.9 - lift * 0.5, f, -u * 0.3 - lift); c.lineTo(f + u * 0.3, -u * 0.22 - lift); c.stroke(); }
    if (o.pack) { c.fillStyle = o.pack; c.beginPath(); c.ellipse(-u * 1.15, -u * 5, u * 0.7, u * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = col; }
    c.strokeStyle = col; c.fillStyle = col; body();
    c.lineWidth = u * 0.5; const hands = [];
    (o.arms || [0.2, -0.2]).forEach((a, i) => {
      const sx = (i ? -0.75 : 0.75) * u, sy = -u * 5.9 + br, bend = o.bend == null ? 0.25 : o.bend, a2 = a + bend * (i ? -1 : 1);
      const ex = sx + Math.sin(a) * u * 1.35, ey = sy + Math.cos(a) * u * 1.35, hx = ex + Math.sin(a2) * u * 1.35, hy = ey + Math.cos(a2) * u * 1.35;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke(); hands.push([x + hx * dir, y + hy]);
      if (o.skin) { c.fillStyle = o.skin; c.beginPath(); c.arc(hx, hy, u * 0.27, 0, TAU); c.fill(); c.fillStyle = col; }
    });
    c.save(); c.translate(0, -u * 6.35 + br); c.rotate(o.tilt || 0);
    c.fillStyle = o.skin || col; c.fillRect(-u * 0.25, -u * 0.5, u * 0.5, u * 0.7);
    c.beginPath(); c.ellipse(0, -u * 0.95, u * 0.55, u * 0.68, 0, 0, TAU); c.fill();
    if (o.hair) { c.fillStyle = o.hair; c.beginPath(); c.ellipse(-u * 0.1, -u * 1.12, u * 0.62, u * 0.6, 0, Math.PI * 0.85, TAU + 0.1); c.fill(); if (o.skirt) { c.beginPath(); c.ellipse(-u * 0.42, -u * 0.5, u * 0.27, u * 0.95, 0.1, 0, TAU); c.fill(); } }
    if (o.shawl) { c.fillStyle = o.shawl; c.beginPath(); c.moveTo(-u * 1.1, u * 0.9); c.bezierCurveTo(-u * 1.0, -u * 1.9, u * 0.45, -u * 2.1, u * 0.5, -u * 1.1); c.bezierCurveTo(-u * 0.1, -u * 1.3, 0, -u * 0.2, u * 1.0, u * 1.0); c.closePath(); c.fill(); }
    if (o.hat) { c.fillStyle = o.hat; c.beginPath(); c.ellipse(0, -u * 1.32, u * 1.3, u * 0.24, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-u * 0.58, -u * 1.3); c.quadraticCurveTo(-u * 0.5, -u * 2.1, 0, -u * 2.0); c.quadraticCurveTo(u * 0.5, -u * 2.1, u * 0.58, -u * 1.3); c.fill(); }
    c.restore();
    c.restore();
    return hands;
  };
  const herbs = (c, x, y, len, sway, cols, seed) => { // tied bundle hanging from (x,y)
    const r = rng(seed); c.save(); c.translate(x, y); c.rotate(sway); c.lineCap = "round";
    c.strokeStyle = "#7b6242"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len * 0.22); c.stroke();
    for (let i = 0; i < 24; i++) {
      const a = r(-0.42, 0.42), l = len * r(0.55, 0.85), col = cols[i % cols.length], bx = Math.sin(a) * l, by = len * 0.2 + Math.cos(a) * l;
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, len * 0.2); c.quadraticCurveTo(bx * 0.3, by * 0.6, bx, by); c.stroke();
      for (let k = 3; k < 9; k++) { const p = k / 8.5, q = k % 2 ? 1 : -1; c.beginPath(); c.ellipse(lerp(0, bx, p * p) + q * len * 0.03, lerp(len * 0.2, by, p), len * 0.045, len * 0.017, q * 0.7 + a, 0, TAU); c.fill(); }
    }
    c.fillStyle = "#a8895a"; c.fillRect(-len * 0.045, len * 0.2, len * 0.09, len * 0.075); c.restore();
  };
  const stars = (c, t, n, seed, h, a = 1) => { for (let i = 0; i < n; i++) { const s = seed * 100 + i, r = 0.8 + hash(s) * 1.9; c.globalAlpha = a * (0.35 + 0.5 * hash(s + 0.4) + 0.15 * Math.sin(t * 2 + i)); c.fillStyle = "#f3efda"; c.fillRect(hash(s + 0.1) * W, Math.pow(hash(s + 0.2), 1.4) * h, r, r); } c.globalAlpha = 1; };

  const grain = layer(512, 512, (c) => { const d = c.createImageData(512, 512), r = rng(77); for (let i = 0; i < d.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r(0, 17); } c.putImageData(d, 0, 0); });
  const vignette = layer(W, H, (c) => { const g = c.createRadialGradient(W / 2, H * 0.5, H * 0.5, W / 2, H * 0.5, W * 0.62); g.addColorStop(0, "rgba(4,3,10,0)"); g.addColorStop(1, "rgba(4,3,10,.72)"); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  // zoom z about (cx,cy) with a pan, for one depth layer
  const cam = (c, z, px, py, fn, cx = W / 2, cy = H / 2) => { c.save(); c.translate(cx + px, cy + py); c.scale(z, z); c.translate(-cx, -cy); fn(); c.restore(); };

  /* shots: [{from, to, draw(ctx, t)}] in scene seconds; overlapping shots cross-dissolve */
  const scene = (id, dur, shots, { fadeIn = 0.6, fadeOut = 0.6, outAt = dur, extra } = {}) => {
    const cv = document.getElementById(id + "-canvas"), c = cv.getContext("2d"), buf = layer(W, H, () => {}), b = buf.getContext("2d");
    const draw = (t) => {
      c.globalAlpha = 1; c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
      const on = shots.filter((s) => t >= s.from && t < s.to);
      on.forEach((s, i) => {
        if (!i) { c.save(); s.draw(c, t); c.restore(); return; }
        b.globalAlpha = 1; b.clearRect(0, 0, W, H); b.save(); s.draw(b, t); b.restore();
        c.globalAlpha = smooth(clamp((t - s.from) / (on[0].to - s.from))); c.drawImage(buf, 0, 0); c.globalAlpha = 1;
      });
      c.drawImage(vignette, 0, 0);
      const f = Math.floor(t * 12), ox = -Math.floor(hash(f) * 512), oy = -Math.floor(hash(f + 0.5) * 512);
      for (let y = oy; y < H; y += 512) for (let x = ox; x < W; x += 512) c.drawImage(grain, x, y);
      const k = Math.max(1 - seg(t, 0, fadeIn), seg(t, outAt - fadeOut, outAt - 0.04));
      if (k > 0) { c.globalAlpha = k; c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    };
    const clock = { t: 0 }, tl = gsap.timeline({ paused: true });
    tl.fromTo(clock, { t: 0 }, { t: dur, duration: dur, ease: "none", onUpdate: () => draw(clock.t) }, 0);
    if (extra) extra(tl);
    draw(0);
    (window.__timelines = window.__timelines || {})[id] = tl;
  };
  window.Art = { W, H, TAU, clamp, lerp, smooth, seg, frac, hash, rng, noise, fbm, layer, vgrad, poly, brush, soft, glow, mist, smoke, embers, flicker, flame, candle, bonfire, ridge, canopy, palm, leaf, frond, person, herbs, stars, cam, scene };
})();
