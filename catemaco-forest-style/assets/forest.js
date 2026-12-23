/* Forest-style kit: moonlit woods, waking trees and the storybook character rig. */
(() => {
  const { W, H, TAU, clamp, lerp, seg, hash, rng, noise, layer, vgrad, soft, glow, flicker, flame, mist } = Art;
  const P = (d) => new Path2D(d);
  const branch = (c, r, x, y, ang, len, wid, depth) => {
    const mx = x + Math.cos(ang + r(-0.35, 0.35)) * len * 0.55, my = y + Math.sin(ang + r(-0.35, 0.35)) * len * 0.55, ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    c.lineWidth = wid; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    if (depth > 0) for (const s of [-1, 1]) branch(c, r, ex, ey, ang + s * r(0.35, 0.85), len * r(0.55, 0.75), wid * 0.55, depth - 1);
  };
  const trunk = (w, h, b) => `M${-w * 1.05} 20 C${-w * 0.5} -10 ${-w * 0.55} ${-h * 0.2} ${-w * 0.45 + b} ${-h * 0.55} L${-w * 0.3 + b * 0.3} ${-h} L${w * 0.3 + b * 0.3} ${-h} L${w * 0.48 + b} ${-h * 0.55} C${w * 0.55} ${-h * 0.2} ${w * 0.5} -10 ${w * 1.1} 20 Z`;
  // a row of distant trees in one flat colour
  const treeRow = (w, { seed, step, tw, th, base, col, skip }) => layer(w, H, (c) => {
    const r = rng(seed); c.fillStyle = c.strokeStyle = col;
    for (let x = -60; x < w + 60; x += step) {
      const px = x + r(-step * 0.3, step * 0.3), k = r(tw[0], tw[1]), h = r(th[0], th[1]);
      if (skip && skip(px)) continue;
      c.save(); c.translate(px, base); c.fill(P(trunk(k, h, r(-20, 20))));
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; branch(c, r, s * k * 0.2, -h * r(0.45, 0.9), s > 0 ? r(-1, -0.2) : r(-2.9, -2.1), k * r(1.6, 2.8), k * 0.22, 2); }
      c.restore();
    }
  });
  const sky = (stops) => layer(W, H, (c) => { c.fillStyle = vgrad(c, 0, H, stops || [[0, "#0a1030"], [0.55, "#1d3a55"], [0.85, "#3d6a6c"], [1, "#1c3536"]]); c.fillRect(0, 0, W, H); });
  const moon = (c, x, y, r = 78) => { glow(c, x, y, r * 4.4, "159,208,189", 0.5); c.fillStyle = "#eef5dc"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = "#d5e2c6"; for (const [a, b, k] of [[-0.32, -0.23, 0.22], [0.31, 0.31, 0.14], [0.1, -0.5, 0.1]]) { c.beginPath(); c.arc(x + a * r, y + b * r, k * r, 0, TAU); c.fill(); } };
  // black branches, trunks and grass right against the lens
  const foreground = (seed, w = 2300) => layer(w, H, (c) => {
    const r = rng(seed); c.fillStyle = c.strokeStyle = "#04060a";
    c.fill(P("M-120 1100C-40 800 -90 400 -40 -40L110 -40C60 380 140 800 210 1100Z")); c.fill(P(`M${w - 170} 1100C${w - 70} 760 ${w - 130} 380 ${w - 60} -40L${w + 80} -40L${w + 80} 1100Z`));
    branch(c, r, 40, 120, 0.15, 260, 34, 3); branch(c, r, w - 60, 80, 2.95, 300, 38, 3);
    for (let i = 0; i < w / 19; i++) { const x = r(-60, w + 60), h = r(30, 105); c.fill(P(`M${x - 14} 1090Q${x - 4} ${1080 - h * 0.6} ${x + r(-24, 24)} ${1080 - h}Q${x + 6} ${1080 - h * 0.5} ${x + 14} 1090Z`)); }
  });
  const ground = (c, y, a = "#0f1a1d", b = "#1d2b29") => { c.fillStyle = a; c.fill(P(`M-400 ${y - 55}C200 ${y - 90} 500 ${y - 45} 960 ${y - 70}C1400 ${y - 92} 1750 ${y - 60} 2400 ${y - 85}L2400 1400L-400 1400Z`)); c.fillStyle = b; c.fill(P(`M-400 ${y + 5}C300 ${y - 40} 700 ${y - 35} 1000 ${y - 20}C1400 ${y} 1800 ${y - 25} 2400 ${y - 10}L2400 ${y + 70}C1700 ${y + 50} 1300 ${y + 90} 900 ${y + 50}C500 ${y + 15} 100 ${y + 70} -400 ${y + 90}Z`)); };
  const fireflies = (c, t, n, seed, a = 1, y0 = 380, y1 = 960) => { for (let i = 0; i < n; i++) { const s = seed * 60 + i, v = 0.4 + hash(s) * 0.7, p = hash(s + 0.3) * TAU, x = hash(s + 0.5) * W + Math.sin(t * v + p) * 45, y = lerp(y0, y1, hash(s + 0.7)) + Math.cos(t * v * 1.4 + p) * 28; soft(c, x, y, 11, 11, "230,255,176", a * (0.3 + 0.7 * Math.abs(Math.sin(t * v * 2 + p)))); } };

  /* a tree that hides a face: draw(c, x, y, p, t) turns it (p 0..1); eyes(...) are separate so they survive darkness */
  const faceTree = ({ w, seed, side = 1, lean = 4, fy = -470, bark = "#0b161b", grain = "#1c2e33", rim = "#4d8079" }) => {
    const d = P(trunk(w, 1250, -side * 14)), OX = 750, OY = 1290;
    const limbs = layer(1500, 1340, (c) => { const r = rng(seed); c.translate(OX, OY); c.strokeStyle = bark; for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1; branch(c, r, s * w * 0.25, -r(600, 880), s > 0 ? r(-1, -0.15) : r(-3, -2.15), r(150, 250), w * 0.24, 2); } });
    const lines = (() => { const r = rng(seed + 9); return Array.from({ length: 46 }, () => P(`M${r(-w * 3, w * 3)} ${-r(0, 1050)}q${r(-14, 14)} ${r(25, 70)} ${r(-8, 8)} ${r(60, 150)}`)); })();
    const u = w, brow = P(`M${-u * 0.75} ${-u * 0.28}Q${-u * 0.35} ${-u * 0.6} ${-u * 0.06} ${-u * 0.12}L0 ${u * 0.5}L${u * 0.06} ${-u * 0.12}Q${u * 0.35} ${-u * 0.6} ${u * 0.75} ${-u * 0.28}`);
    const place = (c, x, y, p, z) => { c.translate(x, y); c.scale(z, z); c.rotate((side * -lean * p * Math.PI) / 180); };
    return {
      draw(c, x, y, p, t, gape = 0, z = 1) {
        c.save(); place(c, x, y, p, z); c.drawImage(limbs, -OX, -OY); c.fillStyle = bark; c.fill(d);
        c.save(); c.clip(d); c.save(); c.translate(-side * p * w * 1.8, 0); c.strokeStyle = grain; c.lineWidth = 5; c.lineCap = "round"; lines.forEach((l) => c.stroke(l)); c.restore();
        if (p > 0.01) {
          c.translate(side * (1 - p) * w * 1.7, fy); c.scale(lerp(0.25, 1, p), 1); c.strokeStyle = "#39575a"; c.lineJoin = c.lineCap = "round"; c.lineWidth = u * 0.11; c.stroke(brow); c.fillStyle = "#010204";
          for (const e of [-1, 1]) { c.beginPath(); c.ellipse(e * u * 0.37, 0, u * 0.27, u * 0.17, -e * 0.24, 0, TAU); c.fill(); }
          c.lineWidth = 4; const m = P(`M${-u * 0.45} ${u * 0.85}Q0 ${u * (0.75 - 0.08 * gape)} ${u * 0.45} ${u * 0.85}L${u * 0.24} ${u * (0.95 + 0.3 * gape)}L${u * 0.08} ${u * (0.9 + 0.1 * gape)}L${-u * 0.1} ${u * (0.98 + 0.45 * gape)}L${-u * 0.28} ${u * (0.92 + 0.1 * gape)}Z`); c.fill(m); c.stroke(m);
        }
        c.restore(); c.globalAlpha *= 0.45; c.strokeStyle = rim; c.lineWidth = 4; c.stroke(d); c.restore();
      },
      eyes(c, x, y, p, open, tx, ty, z = 1) { // glowing eyes that look at (tx, ty)
        if (open < 0.01) return;
        c.save(); place(c, x, y, p, z); c.translate(side * (1 - p) * w * 1.7, fy); c.scale(lerp(0.25, 1, p), 1);
        for (const e of [-1, 1]) { c.save(); c.translate(e * u * 0.37, 0); c.rotate(-e * 0.24); glow(c, 0, 0, u * 0.55, "150,255,90", 0.55 * open); c.scale(1, open); c.fillStyle = "#e4ff9a"; c.beginPath(); c.ellipse(0, 0, u * 0.15, u * 0.085, 0, 0, TAU); c.fill(); c.fillStyle = "#14240a"; c.beginPath(); c.ellipse(clamp((tx - x) / 500, -1, 1) * u * 0.07, clamp((ty - y - fy * z) / 400, -1, 1) * u * 0.02, u * 0.035, u * 0.075, 0, 0, TAU); c.fill(); c.restore(); }
        c.restore();
      },
    };
  };

  /* storybook character, feet at (x,y), about 285 units tall at s = 1. front/back are hand positions. */
  const folk = (c, x, y, s, o = {}) => {
    const t = o.t || 0, g = o.gait || 0, ph = o.phase || 0, R = o.robe || ["#8e2f3c", "#b8473f"], skin = o.skin || "#c98a5e", sd = o.seed || 0, dir = o.dir || 1, sc = o.scared || 0;
    const bob = -Math.abs(Math.sin(ph)) * 9 * g + Math.sin(t * 2.3 + sd) * 1.6 * (1 - g);
    c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineCap = c.lineJoin = "round";
    if (!o.noShadow) { c.fillStyle = "rgba(0,0,0,.42)"; c.beginPath(); c.ellipse(0, 0, 90, 13, 0, 0, TAU); c.fill(); }
    if (o.sit) { c.strokeStyle = "#38385c"; c.lineWidth = 26; c.beginPath(); c.moveTo(-5, -66); c.lineTo(62, -70); c.lineTo(66, -14); c.stroke(); c.fillStyle = "#23140f"; c.fill(P("M52 -14h22q22 2 22 14h-44Z")); }
    else if (!o.legless) for (const i of [0, 1]) {
      const q = ph + i * Math.PI, fx = lerp(i ? 24 : -26, Math.sin(q) * 46, g), fy = -Math.max(0, Math.cos(q)) * 24 * g;
      c.strokeStyle = o.pants ? o.pants[i] : i ? "#38385c" : "#2a2a44"; c.lineWidth = 22; c.beginPath(); c.moveTo(i ? 8 : -8, -70 + bob); c.quadraticCurveTo(fx * 0.5 + 12, -38 + fy * 0.6, fx, fy - 10); c.stroke();
      c.save(); c.translate(fx, fy); c.fillStyle = "#23140f"; c.fill(P("M-13 -12h22q22 2 22 14h-44Z")); c.restore();
    }
    c.translate(0, bob - 60); c.rotate((4 * g + (o.lean || 0)) * 0.01745); c.translate(0, 60);
    const w = (k) => Math.sin(t * 5 - k + sd) * (4 + 6 * g);
    if (o.scarf) { c.fillStyle = o.scarf; const dr = 30 * (1 - g); c.fill(P(`M-20 -184Q-60 ${-188 + w(1)} -105 ${-170 + w(2) - 14 * g + dr}L-112 ${-150 + w(3) + dr}Q-66 ${-166 + w(2)} -20 -166Z`)); }
    if (o.pack) { c.fillStyle = "#6b4630"; c.beginPath(); c.roundRect(-70, -178, 48, 78, 18); c.fill(); c.fillStyle = "#8a7a57"; c.beginPath(); c.roundRect(-76, -196, 60, 24, 12); c.fill(); }
    const armTo = (h, sx, col) => { c.strokeStyle = col; c.lineWidth = 18; c.beginPath(); c.moveTo(sx, -160); c.quadraticCurveTo((sx + h[0]) / 2 + 4, (-160 + h[1]) / 2 + 14, h[0], h[1]); c.stroke(); c.fillStyle = skin; c.beginPath(); c.arc(h[0], h[1], 10, 0, TAU); c.fill(); };
    if (o.back) { armTo(o.back, -18, R[0]); if (o.heldBack) { c.save(); c.translate(o.back[0], o.back[1]); o.heldBack(c); c.restore(); } }
    if (o.skirt) { c.fillStyle = R[0]; c.fill(P("M-28 -182C-52 -130 -66 -60 -76 -6Q0 12 76 -6C62 -80 44 -150 24 -184Z")); c.fillStyle = R[1]; c.fill(P("M24 -184C44 -150 62 -80 76 -6Q50 3 30 4C34 -80 22 -150 4 -182Z")); if (o.trim) { c.strokeStyle = o.trim; c.lineWidth = 7; c.stroke(P("M-71 -28Q0 -8 71 -28")); } }
    else { c.fillStyle = R[0]; c.fill(P("M-28 -182C-55 -130 -62 -85 -68 -52Q0 -34 60 -54C48 -100 42 -150 24 -184Z")); c.fillStyle = R[1]; c.fill(P("M24 -184C42 -150 48 -100 60 -54Q38 -49 22 -47C28 -100 20 -150 4 -182Z")); }
    // head
    c.save(); c.translate(2, -178); c.rotate(-(o.look || 0) * 0.3); const f = o.turn == null ? 1 : lerp(1, -1, o.turn); c.scale(Math.abs(f) < 0.15 ? 0.15 * Math.sign(f || 1) : f, 1);
    if (o.hood) { c.fillStyle = R[0]; c.fill(P("M-44 -4C-58 -62 -20 -100 16 -96C52 -92 60 -52 46 -8Q4 10 -44 -4Z")); c.fillStyle = "#7a2634"; c.fill(P("M-44 -4C-58 -62 -20 -100 16 -96C-6 -108 -50 -112 -68 -76Q-52 -74 -46 -62Z")); }
    else if (o.shawl) { c.fillStyle = o.shawl; c.fill(P("M-58 26C-62 -58 -28 -98 14 -94C48 -90 54 -58 46 -30L52 24Q0 44 -58 26Z")); }
    else { c.fillStyle = o.hair || "#1c1318"; c.fill(P(o.skirt ? "M-36 30C-46 -50 -24 -92 12 -92C48 -92 54 -60 46 -34L8 -20Q0 20 -8 36Z" : "M-26 -14C-36 -60 -18 -90 14 -90C46 -90 52 -64 46 -40L4 -16Z")); }
    c.fillStyle = skin; c.beginPath(); c.ellipse(18, -46, 29, 34, 0, 0, TAU); c.fill();
    c.fillStyle = o.hair || "#3a2118"; c.fill(P("M-8 -66Q12 -92 46 -66Q22 -70 8 -54Q4 -64 -8 -66Z"));
    if (o.beard) { c.fillStyle = o.beard; c.fill(P("M-6 -34Q16 -20 46 -32Q44 2 22 6Q-2 2 -6 -34Z")); }
    if (o.hat) { c.fillStyle = o.hat; c.fill(P("M-22 -70C-20 -112 0 -116 14 -112C32 -118 50 -108 50 -70Z")); c.beginPath(); c.ellipse(14, -70, 74, 12, 0.03, 0, TAU); c.fill(); c.fillStyle = "rgba(60,25,20,.55)"; c.fillRect(-21, -83, 71, 8); }
    const blink = o.closed ? 0.1 : (t + sd * 1.7) % 3.7 < 0.12 ? 0.12 : 1; c.fillStyle = "#1b1210";
    for (const ex of [20, 40]) { c.beginPath(); c.ellipse(ex, -48, 3.6 + sc * 1.6, (4.6 + sc * 3) * blink, 0, 0, TAU); c.fill(); }
    c.strokeStyle = o.brow || "#3a2118"; c.lineWidth = 4; c.stroke(P(`M13 ${-60 - sc * 8}q8 ${-4 - sc * 3} 15 ${sc * 2}M35 ${-58 - sc * 6}q6 -4 12 ${-sc * 3}`)); if (!o.beard) { c.strokeStyle = "#5a2620"; c.lineWidth = 3.5; c.stroke(P(`M28 -29q6 ${(o.smile || 3) - sc * 6} 13 0`)); }
    c.restore();
    if (o.collar) { c.fillStyle = o.collar; c.fill(P("M-32 -190Q0 -168 30 -190L36 -170Q0 -148 -34 -170Z")); }
    const hd = o.front || [58, -112]; armTo(hd, 16, R[1]);
    if (o.held) { c.save(); c.translate(hd[0], hd[1]); o.held(c); c.restore(); }
    if (o.lantern != null) {
      const lit = o.lantern * flicker(t, 77); c.save(); c.translate(hd[0], hd[1]); c.rotate((o.swing || 0) * 0.01745);
      c.strokeStyle = "#2a2018"; c.lineWidth = 4; c.stroke(P("M0 0v18M-13 24q13 -16 26 0")); c.fillStyle = lit > 0.05 ? "#ffb04a" : "#2b2a26"; c.beginPath(); c.roundRect(-17, 24, 34, 44, 8); c.fill(); if (lit > 0.05) { c.fillStyle = "#fff3c4"; c.beginPath(); c.ellipse(0, 48, 7 * lit, 13 * lit, 0, 0, TAU); c.fill(); } c.stroke(P("M-20 24h40M-20 68h40M-8 24v44M8 24v44"));
      glow(c, 0, 46, 340, "255,150,60", 0.62 * lit); glow(c, 0, 46, 110, "255,215,140", 0.55 * lit); c.restore();
    }
    c.restore();
    return [x + dir * s * hd[0], y + s * (hd[1] + bob)];
  };
  const HERO = { hood: 1, scarf: "#d9a13b", collar: "#e8b249", pack: 1, skin: "#e9b48a", lantern: 1 };
  const hero = (c, x, y, s, o) => folk(c, x, y, s, { ...HERO, front: [78, -128], ...o });
  const BRUJO = { robe: ["#b3a68f", "#d8ccb4"], hat: "#a88652", skin: "#8a5638", hair: "#d8d2c8", beard: "#d8d2c8", brow: "#d8d2c8", collar: "#2f8a86", pants: ["#7f7565", "#978b78"] };
  const HEALER = { robe: ["#b9ac98", "#ded2bd"], skirt: 1, trim: "#a33a3f", hair: "#8d8792", skin: "#9a6242", collar: "#a33a3f", brow: "#6d6670" };
  Object.assign(Art, { P, branch, trunk, treeRow, sky, moon, foreground, ground, fireflies, faceTree, folk, hero, BRUJO, HEALER });
})();
