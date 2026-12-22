(function () {
  const O = window.OT, S = O.sets, { K, clamp, lerp, noise, hash, TAU } = O;
  const cues = [['h6', 0.5], ['h7', 3.5], ['h8', 5.75], ['h9', 7.6], ['h10', 9.75]], BL = 12.05;
  O.mount('outro', 'outro-cv', 14.4, (t, c) => {
    const fl = Math.max(0, ...[0.05, 7.5].map((f) => (t < f ? 0 : Math.exp(-(t - f) * 5)))), op = O.talk(t, cues), laugh = t > 9.7 && t < 11.4 ? Math.sin((t - 9.7) * 26) : 0;
    const z = K(t, [0, 1.0], [3.3, 1.06], [3.6, 1.2, 'io'], [5.6, 1.24], [7.5, 1.26], [7.75, 1.5, 'back'], [9.6, 1.53], [9.9, 1.08, 'io'], [11.6, 1.1], [12.1, 1.35, 'io'], [13.2, 1.5, 'lin']), cy = K(t, [0, 770], [3.3, 770], [3.6, 710], [7.5, 710], [7.75, 650], [9.6, 650], [9.9, 780], [11.6, 780], [12.1, 730]);
    const suck = K(t, [11.4, 0], [11.95, 1, 'io'], [BL + 0.08, 0, 'out']), blow = t > BL ? 1 : 0, pan = K(t, [0, [540, 1010]], [3.3, [540, 1010]], [3.7, [470, 1040]], [9.6, [470, 1040]], [10, [540, 1010]], [11.5, [540, 1000]], [11.95, [540, 905], 'back']);
    O.cam(540, cy, z, noise(t * 0.4) * 0.012, () => {
      S.crypt(t, fl); S.fog(t, 1080, 0.35); O.rim(fl > 0.2 ? 'rgba(225,235,255,.85)' : 'rgba(255,170,80,.5)');
      O.host({ t, x: 540, y: 635 - suck * 26, s: 1.13, open: blow ? 0.42 : Math.max(op, suck * 0.55), hx: noise(t * 0.7, 3) * 8, hy: laugh * 9 + noise(t * 0.9, 5) * 5 - op * 9 + blow * 22, r: blow ? 0 : K(t, [0, -0.05], [2.4, 0.07], [3.4, 0], [3.7, -0.08, 'back'], [5.6, 0.02], [5.9, 0.08, 'back'], [7.4, 0.05], [7.7, -0.07, 'back'], [9.7, 0]) + laugh * 0.015, turn: K(t, [0, 0], [3.5, 0.2], [5.8, -0.4], [7.7, 0]), ey: K(t, [0, 0.8], [0.5, 0, 'out'], [11.4, 0], [11.6, 0.9, 'out'], [12, 0, 'out']), lid: K(t, [0, 0.2], [3.5, 0.25], [7.6, 0.25], [7.75, 0, 'out'], [9.6, 0], [10, 0.4], [11.5, 0.1]), wink: K(t, [8.9, 0], [9, 1], [9.35, 1], [9.45, 0]), brow: K(t, [0, 4], [3.5, 0], [5.8, -8], [7.7, 18, 'back'], [9.6, 14], [10, 0], [11.9, 16], [12.1, -10]) + op * 5 });
      const x = pan[0], y = pan[1] + noise(t * 0.8, 9) * 3 + laugh * 3, amt = blow ? clamp(1 - (t - BL) * 5) : 1;
      // dustpan with what is left of Al
      O.arm(845, 1120, x + 168, y + 56, 40, 74, '#46285f'); O.cap([[x + 96, y + 30], [x + 176, y + 58]], 24, '#b32035', 6); O.ash(x, y + 12, 96 * amt, 66 * amt); if (amt > 0.6) { O.gem(x + 30, y - 24, 0.001); O.at(x - 34, y - 14, 0.4, 1, () => O.paint(O.rect(-8, -9, 15, 17, 0.5), '#f2b92e', { lw: 4, sh: 0 })); }
      O.paint(O.poly([[x - 118, y + 4], [x + 118, y + 4], [x + 98, y + 56], [x - 98, y + 56]]), '#c22b40', { sh: 10 }); O.hand(x + 176, y + 58, -1.1, 'fist', '#ece0bb', 1.25, { bone: 1, flip: -1 });
      // little brush
      const b = K(t, [0, [300, 900]], [3.3, [280, 900]], [3.6, [230, 760], 'back'], [5.6, [230, 780]], [5.85, [260, 700], 'back'], [7.4, [240, 760]], [7.7, [250, 690], 'back'], [9.6, [240, 760]], [10, [280, 900]], [11.6, [270, 940]], [12, [220, 1000]]), wag = t > 3.5 && t < 9.6 ? Math.sin(t * 7) * 0.12 : t < 2.6 ? Math.sin(t * 9) * 0.22 : 0;
      O.arm(240, 1120, b[0] - 8, b[1] + 26, -34, 74, '#46285f'); O.at(b[0], b[1], 0.15 + wag, 1, () => { O.cap([[0, 40], [0, -70]], 17, '#8a5530', 5); O.paint(O.poly([[-34, -74], [34, -74], [46, -136], [-46, -136]]), '#e8d9a0', { sh: 6 }); for (let i = 0; i < 6; i++) O.ln([[-28 + i * 11, -80], [-36 + i * 14, -132]], 3, '#a8905a', 0.3); }); O.hand(b[0], b[1], 0.15 + wag, 'fist', '#ece0bb', 1.25, { bone: 1 });
      O.rim(null); S.coffin(); S.candle(110, 1184, 150, t, 1); S.candle(985, 1184, 96, t, 2); S.fog(t + 80, 1290, 0.28);
    });
    O.vignette(540, 720, 420, 1250, '#150628', 0.92 - fl * 0.5); O.full('#dfe6ff', fl * 0.28, 'screen');
    if (t > BL) { // straight into the lens
      const d0 = t - BL, puff = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, r * 0.15, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
      for (let i = 0; i < 110; i++) { const d = d0 - hash(i) * 0.45; if (d < 0) continue; const an = hash(i + 50) * TAU, k = d * d * 2.4 + d * 0.55, r = (60 + hash(i + 80) * 620) * k; puff(540 + Math.cos(an) * r + noise(t * 3, i) * 30, 880 + Math.sin(an) * r * 1.4 - d * 60, 20 + 340 * k * (0.35 + hash(i + 9) * 0.65), ['#c9c4be', '#9a9496', '#ddd8d0', '#7d777e'][i % 4], clamp(d * 7) * 0.85); }
      for (let i = 0; i < 520; i++) { const d = d0 - hash(i + 200) * 0.5; if (d < 0) continue; const an = hash(i + 300) * TAU, r = (80 + hash(i + 400) * 900) * (d * 1.7 + d * d * 2.2), sz = 2 + hash(i + 500) * 9 * (1 + d * 3); c.globalAlpha = clamp(d * 8); c.fillStyle = ['#e6e1da', '#8d8889', '#5f5966', '#c4bfba'][i % 4]; c.beginPath(); c.arc(540 + Math.cos(an) * r, 880 + Math.sin(an) * r * 1.4 - d * 60 + d * d * 180, sz, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      O.full('#a39d9f', clamp((d0 - 0.55) / 0.35)); O.full('#0b070f', clamp((d0 - 0.95) / 0.55)); }
  });
})();
