(function () {
  const O = window.OT, { K, clamp, noise, E } = O;
  O.mount('endcard', 'endcard-cv', 3.2, (t, c) => {
    c.fillStyle = '#0c0714'; c.fillRect(0, 0, 1080, 1920); O.glow(540, 700, 620, '#3a1a5c', 0.7);
    const lid = Math.max(K(t, [0.15, 1], [0.45, 0.12, 'back']), K(t, [1.75, 0], [1.83, 1], [1.9, 1], [2.0, 0])), look = K(t, [0.7, 0], [0.85, -0.7, 'out'], [1.2, -0.7], [1.35, 0.7, 'out'], [1.7, 0.7], [2.05, 0, 'out']);
    for (const q of [-1, 1]) { O.glow(540 + q * 130, 560, 200, '#e8e040', 0.35 * (1 - clamp(lid))); O.eye(540 + q * 130, 560, 92, 100, look, 0.1, 22, clamp(lid), '#4a6a3a', { iris: '#c4152c' }); }
    const k = clamp((t - 0.45) / 0.22); if (k > 0) O.text('No Sleeps Here', 540, 830 + noise(t * 2) * 4, 150 * E.back(k), '#c9f06a', { font: 'Creepster', lw: 20, rot: -0.03 });
    const f = clamp((t - 0.9) / 0.2); if (f > 0) O.text('FOLLOW FOR MORE', 540, 980, 70 * E.back(f), '#ffd45a');
    O.full('#000000', K(t, [2.95, 0], [3.2, 1]));
  });
})();
