(function () {
  const O = window.OT, S = O.sets, { K, clamp, lerp, noise, hash, TAU } = O;
  const cues = [['h1', 1.3], ['h2', 3.05], ['h3', 5.55], ['h4', 9.1], ['h5', 11.95]], OUT = 14.62;
  const tl = O.mount('crypt', 'crypt-cv', 17.2, (t, c) => {
    c.fillStyle = '#030107'; c.fillRect(0, 0, 1080, 1920);
    const op = O.talk(t, cues), laugh = t > 1.3 && t < 2.8 ? Math.sin(t * 26) : 0;
    const lit = t < 0.55 ? 0 : t > OUT ? 0 : K(t, [0.55, 0], [0.65, 1.5, 'out'], [1.1, 1], [14.3, 1], [OUT, 0.25]) * (0.9 + 0.14 * noise(t * 9) + 0.05 * noise(t * 31, 2));
    const z = K(t, [0, 1.75], [2.9, 1.5], [3.2, 1.12, 'io'], [8.9, 1.2, 'lin'], [9.2, 1.42, 'back'], [11.8, 1.46], [12.1, 1.75, 'out'], [15, 1.9, 'lin']), cy = K(t, [0, 640], [2.9, 650], [3.2, 760, 'io'], [8.9, 740], [9.2, 680], [12.1, 640]);
    const m = K(t, [0, [742, 760]], [2.9, [742, 760]], [3.3, [790, 700], 'back'], [5.4, [780, 720]], [7, [750, 760]], [9.0, [770, 730]], [9.3, [720, 760], 'back'], [11.8, [720, 750]], [12.2, [700, 790], 'out'], [14.1, [690, 790]], [14.4, [640, 770], 'io']), blow = clamp((t - 14.2) / 0.3);
    if (lit > 0) {
      const fx = m[0] - 6, fy = m[1] - 170, burn = 60 - clamp(t / 15) * 34;
      O.cam(540, cy, z, noise(t * 0.4) * 0.012, () => {
        S.crypt(t, 0); const hop = noise(t * 5, 8) * 26; // his shadow leaps on the wall
        c.save(); c.globalAlpha = 0.5; c.fillStyle = '#06030c'; c.beginPath(); c.ellipse(260 + hop, 420 + hop * 0.6, 330 + hop, 470 + hop, 0.1, 0, TAU); c.fill(); c.fillRect(120 + hop * 1.4, -160 + hop, 290, 270); c.fillRect(20 + hop * 1.4, 80 + hop, 500, 50); c.restore();
        S.fog(t, 1080, 0.3); O.rim('rgba(255,180,80,.75)');
        O.host({ t, x: 500, y: 640, s: 1.13, open: t > 14.05 && t < 14.7 ? 0.2 : op, hx: noise(t * 0.7, 3) * 8 + blow * 26, hy: laugh * 9 + noise(t * 0.9, 5) * 5 - op * 9, r: K(t, [0, -0.06], [2.9, -0.04], [3.3, 0.08, 'back'], [5.4, 0.03], [6, -0.06], [9.1, 0], [9.4, 0.08, 'back'], [12.1, -0.07, 'back'], [14.2, 0.04]) + laugh * 0.015, turn: K(t, [0, 0.3], [3, 0], [5.6, 0.2], [9.1, 0], [14, 0.5]), ex: K(t, [0, 0.8], [1.2, 0.8], [1.5, 0, 'out'], [13.9, 0], [14.2, 0.8, 'out']), ey: K(t, [0, 0.4], [1.2, 0.4], [1.5, 0, 'out']), lid: K(t, [0, 0], [3, 0.2], [5.6, 0.35], [9, 0.3], [9.3, 0, 'out'], [11.9, 0.45], [14, 0.4]), wink: K(t, [8.35, 0], [8.45, 1], [8.75, 1], [8.85, 0]), brow: K(t, [0, 16], [3, 10], [5.6, -2], [9.2, 18, 'back'], [12.1, 8]) + op * 5 });
        const o2 = K(t, [0, [250, 960]], [2.9, [250, 960]], [3.2, [300, 740], 'back'], [5.2, [300, 760]], [5.6, [240, 800]], [8.9, [250, 820]], [9.2, [250, 730], 'back'], [11.8, [260, 760]], [12.2, [220, 820]]);
        O.arm(310, 1110, o2[0] - 14, o2[1] + 22, -34, 74, '#46285f'); O.hand(o2[0], o2[1], K(t, [3, 0.4], [3.3, 0], [9.2, -0.1]), (t > 5.5 && t < 11.8) ? 'point' : 'claw', '#ece0bb', 1.35, { bone: 1, flip: 1 });
        O.arm(740, 1110, m[0] + 14, m[1] + 40, 40, 74, '#46285f'); O.cap([[m[0], m[1] - 20], [fx + 4, fy + 60 - burn]], 13, '#d8b070', 5); O.cap([[fx + 4, fy + 60 - burn], [fx, fy + 16]], 11, '#1c1210', 3); O.hand(m[0] + 8, m[1] + 12, 0.1, 'grip', '#ece0bb', 1.35, { bone: 1, flip: -1 });
        const h = 74 * lit, lx = noise(t * 7, 4) * 12 + blow * 60; O.paint(O.curve([[fx - 18, fy + 14], [fx - 24, fy - h * 0.3], [fx + lx, fy - h], [fx + 24, fy - h * 0.3], [fx + 18, fy + 14]]), '#ff9a1e', { sh: 0, lw: 5 }); O.paint(O.curve([[fx - 9, fy + 10], [fx + lx * 0.5, fy - h * 0.55], [fx + 9, fy + 10]]), '#fff2a0', { sh: 0, lw: 0 }); O.glow(fx, fy - 10, 420 * lit, '#ff9a30', 0.75);
        if (t < 1.0) for (let i = 0; i < 16; i++) { const a = hash(i) * TAU, d = (t - 0.55) * 700 * hash(i + 4); O.star(fx + Math.cos(a) * d, fy + Math.sin(a) * d, 22 * (1 - (t - 0.55) / 0.45)); }
        O.rim(null); S.coffin();
      });
      const sx = 540 + (fx - 540) * z, sy = 760 + (fy - cy) * z; O.vignette(sx - 60, sy + 120, 120 * lit, 900 * Math.min(1.15, lit + 0.1), '#050209', 1);
    } else if (t > OUT) for (let i = 0; i < 9; i++) { const q = clamp((t - OUT) / 2.4) , y = 560 - i * 44 - q * 200; O.glow(700 + Math.sin(i * 0.9 + t * 2) * (14 + i * 9), y, 40 + i * 9, '#6a6478', 0.32 * (1 - q) * clamp((t - OUT) * 4 - i * 0.2)); }
  });
  tl.fromTo('#crypt-title-in', { scale: 1.25, opacity: 0, rotation: -3 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.5, ease: 'power2.out' }, 15.0);
  tl.to('#crypt-title-in', { opacity: 0, duration: 0.15 }, 17.0);
})();
