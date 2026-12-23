(function () {
  const O = window.OT, N = O.night, { K, clamp, lerp, noise, hash, TAU, E } = O;
  O.mount('claimed', 'claimed-cv', 8.6, (t, c) => {
    if (t < 2.3) { const on = (i) => { const q = 0.35 + Math.abs(i) * 0.16; return t < q ? 0 : t < q + 0.3 ? (noise(t * 45, i) > 0 ? 1 : 0.1) : 1; }, d = 1 - clamp((on(0) + on(1) + on(-1)) / 3);
      N.shot(t, 0, 830, K(t, [0, 0.74], [2.3, 0.84, 'lin']), { dark: d * 0.97, lit: on }, () => N.cart(560, 1310, { tools: 0 }));
    } else if (t < 4.9) { const u = Math.max(0, t - 3.0), f = u * u; O.cam(540, 760, 1.05, 0, () => { c.save(); c.translate(-1300, 260); c.scale(1.5, 1.5); N.wall(); c.restore(); O.boil(t); N.cctv(560, 560, 1.5, t); N.jacket(520 - u * 60 + Math.sin(u * 3) * 40, 540 + Math.min(u, 0.35) * 90 + Math.max(0, u - 0.35) ** 2 * 1500, 1.75, 0.04 - u * 0.5, 26); });
    } else { const k = K(t, [5.7, 0], [6.7, 1, 'io']); O.cam(540, 760, K(t, [4.9, 1.0], [8.6, 1.22, 'lin']), 0, () => { N.close(); O.boil(t); N.tag(620, 640, 1.42, 0.09 + Math.sin(t * 1.4) * 0.012, 0, k); }); }
    O.vignette(540, 720, 420, 1250, '#06121c', 0.7); O.full('#000000', K(t, [0, 1], [0.3, 1], [0.36, 0], [8.2, 0], [8.6, 1]));
  });
})();
