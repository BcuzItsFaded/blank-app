(function () {
  const O = window.OT, S = O.sets, { K, clamp, lerp, noise, hash, TAU } = O;
  O.mount('vault', 'vault-cv', 10.4, (t, c) => {
    const sand = K(t, [0, 0.62, 'lin'], [3, 0.42, 'lin'], [5.5, 0.17, 'lin'], [8.3, 0.075, 'lin'], [10.4, 0.05, 'lin']);
    const shot = (x, y, z, live, r) => { O.cam(x, y, z, r || 0, () => { S.vaultBg(); O.boil(null); S.guard(745, 1262, 1.02); for (let i = 0; i < 5; i++) O.gem(1006 + i * 27, 930 - (i % 2) * 16, 0.62, 0, ['#bdf3ff', '#ffd0ec', '#d9ffd0'][i % 3]); O.glow(1060, 920, 130, '#6fb8d8', 0.6); }); O.freeze(0.85); O.cam(x, y, z, r || 0, () => { S.lasers(t); O.boil(t); O.rim('rgba(255,200,90,.6)'); live(); O.rim(null); }); };
    const hg = (x, y, s, o = {}) => O.hourglass(x, y, s, o.r || 0, sand, { t, flow: 1, glow: 0.8, ...o });
    if (t < 3) { // strolling past the yawning guard, straight through the lasers
      const x = K(t, [0, 150, 'lin'], [3, 1010, 'lin']), cx = K(t, [0, 420], [3, 860]), look = K(t, [0.9, 0.8], [1.3, -0.1], [1.7, -0.1], [2.1, 0.9]);
      shot(cx, 800, 0.95, () => { O.al({ x, y: 1345, s: 1.05, walk: t * 1.05, lean: -0.05, turn: 0.85, head: { r: Math.sin(t * 13.2) * 0.05 - 0.05 }, eyes: { x: look, y: look < 0.4 ? -0.4 : 0, lid: 0.4 }, brow: { y: 6, a: -4, d: 8 }, mouth: { open: 9, w: 15, cv: 0, teeth: false, y: 4 }, L: { x: -112 + Math.sin(t * 6.6) * 16, y: -215, pose: 'grip', hold: () => hg(0, -18, 0.5) }, R: { x: 128 - Math.sin(t * 6.6) * 26, y: -190, a: 2.8, pose: 'grip', hold: () => O.bag(6, 122, 0.72, 0.12, { rot: Math.sin(t * 6.6) * 0.12 }) } });
        c.globalAlpha = 0.9; c.strokeStyle = '#ff2a44'; c.lineWidth = 8; c.shadowColor = '#ff1030'; c.shadowBlur = 24; c.beginPath(); c.moveTo(450, 860); c.lineTo(1500, 1215); c.stroke(); c.shadowBlur = 0; c.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const d = (t * 0.8 + i * 0.33) % 1; if (d > 0.05) O.text('♪', x + 110 + d * 90 + i * 12, 830 - d * 170, 62 * Math.sin(d * Math.PI) + 8, '#ffe28a', { rot: Math.sin(t * 5 + i) * 0.2, lw: 9 }); } });
    } else if (t < 5.4) { // stuffing the bag
      const u = t - 3, N = 13, P = 0.17, full = clamp(u / 2.2), hit = (u % P) / P;
      shot(K(t, [3, 1400], [5.4, 1440, 'lin']), 850, 1.06, () => { const a = Math.sin(u / P * Math.PI);
        O.al({ x: 1490, y: 1330, s: 1.05, turn: -0.4 + a * 0.4, sq: 1 + a * 0.02, sweat: 1, st: t * 1.6, head: { r: a * 0.07, x: a * 10 }, eyes: { x: a * 0.8, y: 0.3, lid: 0.12, size: 1.08 }, brow: { y: 10, a: -8 }, mouth: { open: 46, w: 80, cv: 28, teeth: 'grin' }, L: { x: -150 - a * 24, y: -190 - a * 50, a: -0.8, pose: 'open', hold: null }, R: { x: 150 + a * 24, y: -300 + a * 90, a: 0.8, pose: 'open' } });
        for (let i = 0; i < N; i++) { const d = (u - i * P) / 0.42; if (d < 0 || d > 1) continue; O.bill(lerp(1690, 1248, d), 960 - Math.sin(d * Math.PI) * 330 + d * 190, d * 5 + i, 1.05); }
        O.bag(1248, 1372, 1.45, 0.15 + full * 0.85, { sq: 1 - 0.09 * Math.exp(-hit * 4) }); });
    } else if (t < 8.35) { // one look at the glass, one laugh
      const la = O.talk(t, [['a3', 7.35]]), gl = K(t, [5.4, 1], [6.55, 1], [6.8, 0]), up = K(t, [5.4, 60], [5.8, 0, 'back'], [6.8, 0], [7.1, 60]);
      shot(1440, 850, K(t, [5.4, 1.62], [8.35, 1.76, 'lin']), () => { const j = t > 7.3 ? Math.abs(Math.sin((t - 7.3) * 12)) * 12 : 0;
        O.al({ x: 1500, y: 1345, s: 1.05, turn: lerp(0.1, -0.85, gl), head: { r: lerp(-0.12, 0.06, gl), y: -j }, sweat: gl, st: t, eyes: { x: lerp(0, -0.9, gl), y: lerp(0, 0.35, gl), lid: t > 7.3 ? 0.95 : lerp(0.3, 0.05, gl), size: lerp(1, 1.12, gl), pr: lerp(14, 9, gl) }, brow: { y: gl * 20, a: lerp(-10, 6, gl) }, mouth: { open: lerp(26 + la * 66, 13, gl), w: lerp(72, 26, gl), cv: lerp(24, -4, gl), teeth: 'top' }, R: { x: 130, y: -200, a: 2.6, pose: 'fist' }, L: { x: -205, y: -385 + up, a: -0.1, pose: 'grip', b: -50, hold: () => hg(0, -14, 0.72, { glow: 0.9 + 0.3 * Math.sin(t * 12) * gl }) } }); });
    } else if (t < 9.35) { // the diamonds
      O.cam(1060, 900, 2.35, 0, () => { S.vaultBg(); }); O.freeze(0.85);
      const h = K(t, [8.35, [1420, 640]], [8.72, [1070, 872], 'out'], [8.86, [1062, 896]], [9.2, [1330, 600], 'in']), g = t > 8.86;
      O.cam(1060, 900, 2.35, 0, () => { O.boil(t); O.glow(1060, 910, 210, '#7fd0f0', g ? 0.2 : 0.8); O.rim('rgba(255,200,90,.6)'); for (let i = 0; i < 7; i++) { const bx = 1002 + i * 19, by = 928 - (i % 3) * 17; if (g && i % 3 !== 0) O.gem(h[0] + (i - 3) * 13, h[1] + 34 - (i % 2) * 16, 0.62, i, ['#bdf3ff', '#ffd0ec', '#d9ffd0'][i % 3]); else O.gem(bx, by, 0.62, 0, ['#bdf3ff', '#ffd0ec', '#d9ffd0'][i % 3]); }
        O.arm(h[0] + 250, h[1] - 190, h[0] + 20, h[1] - 26, -20, 50, '#e6cf86'); O.hand(h[0], h[1], 3.4, g ? 'fist' : 'claw', '#eda673', 1.12); if (!g) for (let i = 0; i < 3; i++) O.star(1010 + i * 52, 905 - (i % 2) * 30, 30 * Math.max(0, Math.sin(t * 9 + i * 2))); });
    } else { // running for it; the loose bills hang where they left the bag
      const d = t - 9.35, x = lerp(1480, 120, d / 1.05), cx = K(t, [9.35, 1150], [10.4, 520]);
      shot(cx, 800, 0.92, () => { for (let i = 0; i < 9; i++) { const bx = 1500 - i * 150; if (bx > x + 150) O.bill(bx, 900 + hash(i) * 190, hash(i + 4) * 5, 0.95); }
        O.al({ x, y: 1345, s: 1.05, flip: -1, walk: t * 2.3, lean: 0.2, turn: 0.9, sweat: 1.5, st: t * 2, eyes: { x: 0.9, lid: 0.02, size: 1.1, pr: 10 }, brow: { y: 18, a: 4 }, mouth: { open: 46, w: 58, cv: 10 }, L: { x: -150, y: -290 + Math.sin(t * 29) * 12, a: -0.6, pose: 'grip', back: 1, hold: () => O.bag(-10, 50, 1.05, 1, { rot: 0.5 + Math.sin(t * 29) * 0.1 }) }, R: { x: 168, y: -300 + Math.sin(t * 29) * 10, pose: 'grip', hold: () => hg(0, -14, 0.5) } }); });
    }
    O.vignette(540, 720, 400, 1240, '#0a1440', 0.85);
  });
})();
