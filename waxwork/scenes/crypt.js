(function () {
  const O = window.OT, S = O.sets, { K, clamp, lerp, noise, hash, TAU } = O;
  const cues = [['h1', 1.5], ['h2', 5.1], ['h3', 7.3], ['h4', 10.0], ['h5', 12.6]], ON = 1.3, OUT = 16.35;
  O.mount('crypt', 'crypt-cv', 19, (t, c) => {
    c.fillStyle = '#030107'; c.fillRect(0, 0, 1080, 1920);
    const sh = t > 1.5 && t < 3.6 ? 1 : 0, op = Math.max(O.talk(t, cues) * (sh ? 1.25 : 1), sh ? 0.5 : 0), jag = sh ? noise(t * 24) : 0;
    const lit = t < ON || t > OUT ? 0 : K(t, [ON, 0.3], [ON + 0.06, 1.5, 'out'], [ON + 0.5, 1], [16, 1], [OUT, 0.25]) * (0.9 + 0.14 * noise(t * 9) + 0.05 * noise(t * 31, 2));
    if (lit > 0) {
      const z = K(t, [0, 2.0], [3.6, 2.15, 'lin'], [4.9, 1.75], [5.2, 1.4, 'io'], [7.2, 1.42], [7.5, 1.12, 'io'], [9.9, 1.18], [10.1, 1.4, 'back'], [12.5, 1.45], [12.8, 1.7, 'out'], [16.3, 1.95, 'lin']), cy = K(t, [0, 650], [4.9, 640], [5.2, 690], [7.5, 760], [9.9, 740], [10.1, 690], [12.8, 650]);
      const m = K(t, [0, [742, 830]], [4.9, [742, 830]], [5.3, [770, 780], 'back'], [9.9, [770, 760]], [10.2, [740, 780], 'back'], [12.5, [740, 780]], [12.9, [712, 830], 'out'], [16.3, [700, 820]]), fx = m[0] - 4, fy = m[1] - 170;
      O.cam(540 + jag * 6, cy, z, noise(t * 0.4) * 0.012 + jag * 0.01, () => {
        S.crypt(t, 0); const hop = noise(t * 5, 8) * 26; c.save(); c.globalAlpha = 0.5; c.fillStyle = '#06030c'; c.beginPath(); c.ellipse(260 + hop, 420 + hop * 0.6, 330 + hop, 470 + hop, 0.1, 0, TAU); c.fill(); c.fillRect(120 + hop * 1.4, -160 + hop, 290, 270); c.fillRect(20 + hop * 1.4, 80 + hop, 500, 50); c.restore();
        S.fog(t, 1080, 0.3); O.rim('rgba(255,180,80,.75)');
        O.host({ t, x: 500, y: 640, s: 1.13, open: op, hx: noise(t * 0.7, 3) * 8 + jag * 10, hy: jag * 12 + noise(t * 0.9, 5) * 5 - op * 9 + K(t, [3.4, 0], [4.8, 26], [5.2, 0]), r: K(t, [0, 0.02], [1.5, 0], [3.2, -0.1], [4.9, -0.02], [5.3, 0.08, 'back'], [7.3, -0.05], [10, 0.02], [10.3, 0.09, 'back'], [12.8, -0.07, 'back'], [16, 0]) + jag * 0.03, turn: K(t, [0, 0], [5, 0], [7.4, 0.3], [10, 0]), ex: K(t, [6, 0], [7.4, 0.5], [9.6, 0.5], [10, 0, 'out']), lid: K(t, [0, 0], [4.9, 0], [5.3, 0.3], [9.9, 0.3], [10.2, 0.05, 'out'], [12.6, 0.42]), wink: K(t, [15.5, 0], [15.6, 1], [15.95, 1], [16.05, 0]), brow: K(t, [0, 24], [4.9, 18], [5.4, 4], [10.2, 16, 'back'], [12.8, 6]) + op * 5 });
        const o2 = K(t, [0, [230, 900]], [1.5, [230, 840], 'back'], [4.9, [250, 900]], [5.2, [300, 700], 'back'], [7.1, [300, 720]], [7.5, [250, 770]], [9.9, [260, 780]], [10.2, [250, 740], 'back'], [12.5, [260, 760]], [12.9, [225, 820]]);
        O.arm(310, 1110, o2[0] - 14, o2[1] + 22, -34, 74, '#46285f'); O.hand(o2[0], o2[1], K(t, [3, 0.1], [5.3, 0.35], [7.5, 0]), t > 10 && t < 12.6 ? 'point' : 'claw', '#ece0bb', 1.35, { bone: 1, flip: 1 });
        O.arm(740, 1110, m[0] + 14, m[1] + 40, 40, 74, '#46285f'); O.paint(O.curve([[fx - 24, m[1] + 6], [fx - 25, fy + 50], [fx - 12, fy + 34], [fx + 24, fy + 40], [fx + 25, m[1] + 6]]), '#ecdcae', { sh: 8, lw: 6 }); O.cap([[fx - 20, fy + 56], [fx - 22, fy + 84 + Math.sin(t * 0.5) * 14]], 11, '#ecdcae', 4); O.ln([[fx, fy + 40], [fx, fy + 14]], 6); O.hand(m[0] + 8, m[1] + 12, 0.1, 'grip', '#ece0bb', 1.35, { bone: 1, flip: -1 });
        const h = 74 * lit, lx = noise(t * 7, 4) * 12 + (sh ? jag * 26 : 0); O.paint(O.curve([[fx - 18, fy + 14], [fx - 24, fy - h * 0.3], [fx + lx, fy - h], [fx + 24, fy - h * 0.3], [fx + 18, fy + 14]]), '#ff9a1e', { sh: 0, lw: 5 }); O.paint(O.curve([[fx - 9, fy + 10], [fx + lx * 0.5, fy - h * 0.55], [fx + 9, fy + 10]]), '#fff2a0', { sh: 0, lw: 0 }); O.glow(fx, fy - 10, 420 * lit, '#ff9a30', 0.75);
        O.rim(null); S.coffin();
      });
      const sx = 540 + (fx - 540) * z, sy = 760 + (fy - cy) * z; O.vignette(sx - 120, sy + 120, 160 * lit, 1000 * Math.min(1.15, lit + 0.1), '#050209', 1);
    } else if (t > OUT) for (let i = 0; i < 9; i++) { const q = clamp((t - OUT) / 2.4), y = 560 - i * 44 - q * 200; O.glow(700 + Math.sin(i * 0.9 + t * 2) * (14 + i * 9), y, 40 + i * 9, '#6a6478', 0.32 * (1 - q) * clamp((t - OUT) * 4 - i * 0.2)); }
    if (t > 16.6) { const q = clamp((t - 16.6) / 0.5), k = clamp((t - 16.9) / 1.5); c.save(); c.globalAlpha = q; O.at(540, 760, -0.05, lerp(1.25, 1, O.E.out(q)), () => { const D = [[-262, 92], [-78, 160], [66, 110], [262, 170]].map(([x, l], i) => [x, 50 + l * O.E.io(clamp(k * 1.3 - i * 0.08))]); if (k > 0) D.forEach(([x, y]) => { O.cap([[x, 40], [x, y]], 18, '#c4152c', 9); O.paint(O.ell(x, y + 4, 14, 19), '#c4152c', { sh: 0, lw: 9 }); }); O.text('WAX WORK', 0, 0, 210, '#c4152c', { font: 'Creepster', lw: 24 }); if (k > 0) D.forEach(([x, y]) => { c.fillStyle = '#c4152c'; c.fillRect(x - 9, 40, 18, y - 40); c.beginPath(); c.ellipse(x, y + 4, 13, 18, 0, 0, TAU); c.fill(); }); }); c.restore(); O.full('#030107', K(t, [18.75, 0], [18.95, 1])); }
  });
})();
