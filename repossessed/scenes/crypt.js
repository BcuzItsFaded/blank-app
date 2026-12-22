(function () {
  const O = window.OT, S = O.sets, { K, clamp, lerp, noise, hash, TAU } = O;
  const cues = [['h1', 0.4], ['h2', 2.2], ['h3', 4.6], ['h4', 6.85], ['h5', 10.25]];
  const flash = (t) => Math.max(0, ...[0, 0.16, 2.2, 10.2].map((f, i) => (t < f ? 0 : Math.exp(-(t - f) * (i ? 5 : 7)))));
  const oil = (t) => { const c = O.ctx(); [[60, 120, 0.3], [300, 40, 0.9], [395, 330, 0.55], [610, 20, 0.1], [1000, 200, 0.7], [1090, 420, 0.4], [-60, 300, 0.8]].forEach(([x, y, ph], i) => { const k = (t * (0.16 + hash(i) * 0.12) + ph) % 1, len = 120 + hash(i + 3) * 200 + Math.min(k * 2, 1) * 90; c.fillStyle = '#0c0812'; c.beginPath(); c.moveTo(x - 34, y - 30); c.quadraticCurveTo(x - 9, y - 10, x - 8, y + len * 0.5); c.lineTo(x - 7, y + len); c.arc(x, y + len, 13, Math.PI, 0, true); c.lineTo(x + 8, y + len * 0.5); c.quadraticCurveTo(x + 9, y - 10, x + 36, y - 30); c.fill(); c.fillStyle = 'rgba(170,150,255,.55)'; c.fillRect(x - 4, y, 3, len - 8); if (k > 0.5) { const d = (k - 0.5) * 2; c.fillStyle = '#0c0812'; c.beginPath(); c.ellipse(x, y + len + 10 + d * d * 700, 9, 14, 0, 0, TAU); c.fill(); } }); };
  const wheel = (x, y, r, a) => O.at(x, y, a, 1, () => { const c = O.ctx(); for (const q of [-Math.PI / 2, Math.PI * 0.17, Math.PI * 0.83]) O.cap([[0, 0], [Math.cos(q) * r, Math.sin(q) * r]], 20, '#8a5a3a', 6); c.lineWidth = 38; c.strokeStyle = O.INK; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 27; c.strokeStyle = '#7a4a30'; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#c98a4a'; c.beginPath(); c.arc(0, 0, r + 5, 3.4, 5.2); c.stroke(); for (let i = 0; i < 26; i++) { const q = hash(i) * TAU; c.fillStyle = i % 2 ? '#b4561e' : '#4a2414'; c.beginPath(); c.arc(Math.cos(q) * (r + (hash(i + 5) - 0.5) * 20), Math.sin(q) * (r + (hash(i + 5) - 0.5) * 20), 3 + hash(i + 9) * 5, 0, TAU); c.fill(); } O.paint(O.ell(0, 0, 34), '#9a6a3a', { sh: 8 }); O.paint(O.ell(0, 0, 14), '#e0b040', { sh: 3, lw: 4 }); });
  const tl = O.mount('crypt', 'crypt-cv', 14.6, (t, c) => {
    const fl = flash(t), op = O.talk(t, cues), laugh = t > 0.4 && t < 1.9 ? Math.sin((t - 0.4) * 26) : 0, W = [770, 930];
    const z = K(t, [0, 1.4], [1.7, 1.36], [2.2, 1.02, 'io'], [6.7, 1.06], [9.8, 1.16], [10.3, 1.36, 'back'], [12.1, 1.4], [12.55, 3.6, 'in'], [14.6, 3.75, 'lin']);
    const cx = K(t, [0, 540], [2.2, 540], [9.8, 555], [10.3, 540], [12.1, 540], [12.55, W[0], 'io']), cy = K(t, [0, 620], [1.7, 620], [2.2, 760], [9.8, 730], [10.3, 660], [12.1, 660], [12.55, W[1], 'io']);
    const sh = O.shake(t, 0, 0.6, 16), buff = K(t, [0, 1], [2.2, 1], [2.5, 0.2], [4.4, 0.2], [4.8, 1], [8, 1], [8.3, 0.2], [10, 0.2], [11, 1]);
    O.cam(cx - sh[0], cy - sh[1], z, noise(t * 0.4) * 0.012, () => {
      S.crypt(t, fl); oil(t); S.fog(t, 1080, 0.3);
      O.rim(fl > 0.2 ? 'rgba(225,235,255,.85)' : 'rgba(255,170,80,.5)');
      const ang = t * 0.25 + Math.sin(t * 2.2) * 0.06, rub = [W[0] - 40 + Math.cos(t * 9 * buff + 1) * 74 * buff, W[1] - 70 + Math.sin(t * 9 * buff + 1) * 46 * buff];
      const hand = K(t, [0, [250, 940]], [2.0, [250, 940]], [2.4, [290, 770], 'back'], [4.4, [300, 800]], [4.9, [430, 960]], [7.9, [430, 960]], [8.3, [240, 800], 'back'], [9.8, [280, 830]], [10.3, [250, 720], 'back'], [11.8, [260, 760]], [12.4, [440, 960]]);
      O.host({ t, x: 500, y: 640, s: 1.13, open: Math.max(op, t < 0.4 ? 0.35 : 0), hx: noise(t * 0.7, 3) * 8, hy: laugh * 9 + noise(t * 0.9, 5) * 5 - op * 9, r: K(t, [0, -0.06], [2.1, -0.06], [2.5, 0.09, 'back'], [4.4, 0.04], [4.9, -0.08, 'back'], [8, -0.03], [8.4, 0.08, 'back'], [10, 0], [10.4, -0.07, 'back'], [12.2, 0]) + laugh * 0.015,
        turn: K(t, [0, 0.5], [2.0, 0.5], [2.3, 0, 'out'], [4.6, 0.6], [6.8, 0.7], [7.3, -0.2], [10, 0], [12.2, 0.7]), ex: K(t, [0, 0.9], [2.0, 0.9], [2.3, 0, 'out'], [4.7, 0.8], [7.0, 0.8], [7.4, 0, 'out'], [11.9, 0], [12.2, 1, 'out']), ey: K(t, [0, 0.7], [2.0, 0.7], [2.3, 0, 'out'], [4.7, 0.6], [7.0, 0.6], [7.4, 0, 'out'], [11.9, 0], [12.2, 0.9, 'out']),
        lid: K(t, [0, 0.1], [4.6, 0.25], [7.0, 0.3], [7.1, 1], [7.2, 0.15], [10, 0.3], [10.4, 0, 'out']), wink: K(t, [9.4, 0], [9.5, 1], [9.85, 1], [9.95, 0]), brow: K(t, [0, 8], [2.2, 14, 'back'], [4.6, -4], [8.2, 10], [10.3, 20, 'back'], [12, 8]) + op * 5 });
      O.arm(720, 1110, W[0] + 110, W[1] + 90, 50, 74, '#46285f'); wheel(W[0], W[1], 132, ang); O.hand(W[0] + 118, W[1] + 70, -1.2, 'grip', '#ece0bb', 1.3, { bone: 1, flip: -1 });
      if (buff <= 0.25) O.arm(310, 1110, hand[0] - 14, hand[1] + 22, -34, 74, '#46285f');
      const hx = lerp(hand[0], rub[0], buff), hy = lerp(hand[1], rub[1], buff);
      if (buff > 0.25) { O.arm(310, 1110, hx - 20, hy + 26, -50, 74, '#46285f'); O.paint(O.curve([[hx - 52, hy - 18], [hx - 10, hy - 46], [hx + 46, hy - 22], [hx + 60, hy + 24], [hx + 16, hy + 50], [hx - 40, hy + 38]]), '#c4444c', { sh: 10 }); O.ln([[hx - 30, hy - 6], [hx + 4, hy + 6], [hx + 40, hy + 2]], 4, '#7a2430'); O.hand(hx - 10, hy + 12, 0.9, 'grip', '#ece0bb', 1.25, { bone: 1 }); for (let i = 0; i < 3; i++) O.star(W[0] - 90 + i * 100, W[1] - 100 + (i % 2) * 130, 26 * Math.max(0, Math.sin(t * 5 + i * 2.4))); }
      else O.hand(hand[0], hand[1], K(t, [2, 0.5], [2.4, -0.2], [8.3, 0.1], [10.3, 0.3]), t > 8.1 && t < 9.9 ? 'point' : 'claw', '#ece0bb', 1.35, { bone: 1, flip: -1 });
      O.rim(null); S.coffin(); S.candle(110, 1184, 150, t, 1); S.candle(1010, 1184, 96, t, 2); S.fog(t + 40, 1290, 0.28);
    });
    O.vignette(540, 720, 420, 1250, fl > 0.4 ? '#4a4a90' : '#150628', 0.92 - fl * 0.5); O.full('#dfe6ff', fl * 0.28, 'screen');
  });
  tl.fromTo('#crypt-title-in', { scale: 2.4, opacity: 0, rotation: -9 }, { scale: 1, opacity: 1, rotation: -4, duration: 0.28, ease: 'back.out(1.6)' }, 12.45);
  tl.to('#crypt-title-in', { scale: 1.4, opacity: 0, duration: 0.12, ease: 'power3.in' }, 14.47);
})();
