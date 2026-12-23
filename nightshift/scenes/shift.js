(function () {
  const O = window.OT, N = O.night, { K, clamp, lerp, noise, hash, TAU, INK, E } = O, G = N.GLOVE;
  /* the dead hand, big. Ring finger is the upper-middle one; p = how far the ring has come (0..1) */
  const deadHand = (jx, p, extra) => { const g = '#9fb0ae'; O.cap([[1300, 1010], [820, 900]], 230, g, 10); O.cap([[700, 1040], [560, 1130], [470, 1120]], 74, g, 8);
    const F = [[[640, 1000], [420, 1000], [270, 1030]], [[640, 900], [400, 880], [200, 890]], [[650, 800], [420, 760], [230, 740]], [[690, 710], [520, 650], [390, 620]]];
    F.forEach((f) => { O.cap(f, 86, g, 9); const e = f[2]; O.paint(O.curve([[e[0] - 34, e[1] - 14], [e[0] - 4, e[1] - 26], [e[0] + 6, e[1] + 8], [e[0] - 30, e[1] + 16]]), '#cfd8d0', { sh: 3, dot: 0, lw: 5 }); });
    O.paint(O.curve([[620, 700], [720, 660], [880, 740], [900, 920], [800, 1060], [640, 1040], [590, 880]]), g, { sh: 30, lw: 9 }); F.forEach((f, i) => { O.ln([[f[1][0] - 16, f[1][1] - 26], [f[1][0] - 6, f[1][1] - 6], [f[1][0] - 16, f[1][1] + 14]], 5, '#6f8280', 0.6); O.ln([[660, f[0][1] - 20], [720, f[0][1] + 10], [800, 860 + i * 6]], 5, '#82948f', 0.8); });
    const q = p, x = lerp(500, 150, q) + jx, y = lerp(775, 735, q); if (p < 1) { O.cap([[x, y - 52], [x + 6, y + 54]], 40, '#c08a24', 8); N.ring(x - 2, y - 8, 1.05, { band: 0, r: -0.08 }); } if (extra) extra(x, y); };
  const slab = (t, z, y, live) => O.cam(540, y, z, 0, () => { c0().save(); c0().translate(540, 0); N.wall(); c0().restore(); O.boil(t); O.rim('rgba(210,250,240,.4)'); live(); O.rim(null); }), c0 = () => O.ctx();

  O.mount('shift', 'shift-cv', 25.4, (t, c) => {
    const lit = (i) => N.flick(t, i);
    if (t < 3.5) { // the corridor
      const x = K(t, [0, -1350], [3.5, -140, 'out']), w = t < 3.1 ? t * 1.15 : null;
      N.shot(t, K(t, [0, -930], [3.5, 40]), 830, K(t, [0, 0.78], [3.5, 0.98]), { dark: 0.45, pool: 0, poolR: 1500, lit }, () => { N.cart(x + 250, 1300, { jacket: 1 }); N.troy({ x: x - 20, y: 1310, s: 0.98, t, walk: w, lean: 0.07, turn: 0.6, eyes: { x: 0.5, lid: 0.55 }, brow: { a: 6 }, mouth: { open: 3, cv: -8 }, L: { x: 60, y: -324, pose: 'grip', a: 1, b: -30 }, R: { x: 122, y: -318, pose: 'grip', a: 1, b: 20 } }); });
    } else if (t < 6.3) { // drawer 14
      const ck = K(t, [3.8, 0], [4.15, 1, 'back']), b = noise(t * 11) > 0.7 ? 0.25 : 0;
      O.cam(540, 760, K(t, [3.5, 1.0], [6.3, 1.12, 'lin']), 0, () => { N.close(); O.boil(t); N.tag(640, 640, 1.35, Math.sin(t * 1.6) * 0.03, 0); O.at(lerp(-300, 220, ck), 1240, -0.12, 2.5, () => { O.paint(O.rect(-64, -90, 128, 190, 0.6), '#a8743e', { sh: 8, lw: 4 }); O.paint(O.rect(-52, -72, 104, 160, 0.4), '#f4eed8', { sh: 4, dot: 0, lw: 2.5 }); O.paint(O.rect(-22, -102, 44, 24, 0.3), '#9aa6b8', { sh: 4, lw: 3.5 }); O.text('DRAWER', 0, -44, 24, '#33405a', { lw: 0 }); O.text('14', 0, -4, 54, '#b0141c', { lw: 0 }); for (let i = 0; i < 3; i++) O.ln([[-36, 38 + i * 15], [34 - i * 10, 38 + i * 15]], 3, '#8a8478', 0); O.hand(-50, 84, 0.5, 'grip', G, 0.8); }); });
      O.full('#0a1424', b, 'multiply');
    } else if (t < 9.6) { // the camera, and the jacket
      const k = clamp((t - 7.9) / 0.45), on = t > 8.35, up = K(t, [7.5, 0], [7.95, 1, 'out'], [8.5, 1], [9.1, 0]);
      O.cam(540, 760, K(t, [6.3, 1.0], [7.7, 1.1, 'lin'], [9.6, 1.0]), 0, () => { c.save(); c.translate(-1300, 260); c.scale(1.5, 1.5); N.wall(); c.restore(); c.fillStyle = 'rgba(20,40,50,.35)'; c.fillRect(-300, -300, 1700, 2400); O.boil(t); N.cctv(560, 560, 1.5, t); if (up > 0 || on) { const jy = on ? 540 + Math.max(0, Math.sin((t - 8.35) * 14)) * 12 * Math.exp(-(t - 8.35) * 5) : lerp(1200, 400, E.out(k)); if (t > 7.5) { N.jacket(520, on ? jy : lerp(1300, jy, up), 1.75, on ? 0.04 : -0.1 + k * 0.14, on ? 26 : 0); } if (up > 0) for (const q of [-1, 1]) { const hy = lerp(1700, on ? 640 : 1000 - k * 420, up); O.arm(540 + q * 300, 1900, 530 + q * 270, hy + 60, q * 40, 110, '#4a62b4'); O.hand(530 + q * 262, hy, q * -0.3, 'grip', G, 2.4, { flip: q }); } } });
    } else if (t < 11.7) { // pull
      const k = K(t, [10.2, 0], [11.1, 1, 'io']);
      N.shot(t, 70, 860, K(t, [9.6, 1.2], [11.7, 1.3, 'lin']), { dark: 0.4, pool: 60, poolR: 1100, lit }, () => { N.cart(520, 1310, {}); N.drawer(14, 1, k, { body: 1 }); const hy = 868 + k * 150 + k * 12; N.troy({ x: 270 + k * 40, y: 1320, s: 1, flip: -1, t, turn: 0.5, lean: -0.05 * k, eyes: { x: 0.7, y: 0.6, lid: 0.45 }, brow: { a: -5 }, mouth: { open: 4, cv: -4 }, R: { x: 268 + k * 36, y: hy - 1320, pose: 'grip', a: 1.2, b: 30 }, L: { x: -110, y: -230, pose: 'fist' } }); });
    } else if (t < 15.4) { // under the sheet
      const pe = K(t, [12.2, 0], [13.0, 1, 'io']), li = K(t, [13.6, 0], [14.3, 1, 'io']), sx = 540 + lerp(-470, -120, pe);
      slab(t, K(t, [11.7, 1.0], [13.4, 1.04], [15.4, 1.22, 'io']), K(t, [11.7, 800], [15.4, 800]), () => {
        const hx = lerp(500, 440, li), hy = lerp(900, 800, li);
        N.troy({ x: 600, y: 1340, s: 1.02, t, turn: K(t, [11.7, -0.5], [13.6, 0]), eyes: { x: K(t, [11.7, -0.6], [13.4, -0.1]), y: 0.8, lid: li > 0.8 ? 0.12 : 0.4 }, brow: { y: li * 14, a: -4 }, mouth: { open: li > 0.8 ? 16 : 4, cv: li > 0.8 ? 12 : -5, w: li > 0.8 ? 34 : 44 }, L: { x: lerp(sx - 600, -170, clamp((t - 13.0) / 0.4)), y: t < 13.1 ? -480 : lerp(-440, -500, li), pose: 'grip', a: 0.6, b: -30 }, R: { x: 150, y: -390, pose: 'open', a: 0.4 } });
        O.paint(O.rect(-60, 996, 1200, 40, 0.6), '#cbd6de', { sh: 10, lw: 8 }); O.at(540, 996, 0, 1, () => N.body(pe)); O.paint(O.poly([[-60, 1036], [1140, 1036], [1140, 1100], [-60, 1100]]), '#8296a4', { sh: 12, lw: 8 });
        if (pe > 0.5) { O.arm(410, 930, hx - 60, hy + 26, li * 40, 46, '#9fb0ae'); O.hand(hx - 40, hy + 12, 1.35, 'open', '#9fb0ae', 1.25); if (li > 0.1) { N.ring(hx + 4, hy + 8, 0.26, { band: 0 }); O.star(hx + 10, hy - 6, 60 * Math.max(0, Math.sin((t - 14.2) * 5)) * li); } }
        if (t < 13.1) O.hand(sx + 10, 880, 0.4, 'grip', G, 1.2);
      });
    } else if (t < 18.0) { // it won't budge
      const tug = t > 16.5, j = tug ? Math.sin(t * 34) * 7 - Math.abs(Math.sin((t - 16.5) * 5)) * 26 : 0;
      O.cam(540, 800, K(t, [15.4, 1.0], [18, 1.12, 'lin']), 0, () => { O.paint(O.rect(-100, -100, 1300, 2300, 0), '#4a6a72', { sh: 0, lw: 0 }); O.paint(O.curve([[-100, 1160], [300, 1120], [700, 1180], [1200, 1130], [1200, 2200], [-100, 2200]]), '#dfe8ea', { sh: 40, lw: 9 }); O.boil(t); deadHand(j, 0, (x, y) => { if (t > 16.1) { const k = K(t, [16.1, 0], [16.45, 1, 'out']); O.arm(260, -300, x - 20, lerp(200, y - 160, k), 50, 130, '#4a62b4'); O.hand(x - 10, lerp(160, y - 96, k), 3.1, 'grip', G, 2.5); } else O.star(x + 30, y - 40, 90 * Math.max(0, Math.sin((t - 15.6) * 6))); }); N.pop(t, 16.7, 1.2, 'NNNGH!', 760, 460, 110, '#ffd23a', 0.08); });
    } else if (t < 19.5) { // 2:58
      O.cam(540, 760, K(t, [18, 1.0], [19.5, 1.1, 'lin']), 0, () => { c.save(); c.translate(600, 700); N.wall(); c.restore(); O.boil(t); const P = new Path2D(); P.roundRect(120, 480, 840, 380, 50); O.paint(P, '#39424e', { sh: 26, lw: 11 }); O.paint(O.rect(170, 530, 740, 280, 0.6), '#12080c', { sh: 0, lw: 7 }); O.glow(540, 670, 480, '#ff2010', 0.55); O.text(t % 1 < 0.5 ? '2:58' : '2 58', 470, 680, 250, '#ff4a30', { lw: 0, font: '"Courier New", monospace' }); O.text('AM', 830, 740, 90, '#ff4a30', { lw: 0 }); });
    } else if (t < 22.8) { // one drop, and a twist
      const T1 = 21.9, p = t < T1 ? K(t, [21.0, 0], [T1, 0.34, 'io']) : lerp(0.34, 1, E.out(clamp((t - T1) / 0.18))), tw = t > 20.8 && t < T1 ? Math.sin(t * 16) * 8 : 0, d = clamp((t - 20.0) / 0.4);
      O.cam(540, 800, K(t, [19.5, 1.05], [T1, 1.2, 'lin'], [T1 + 0.2, 1.0, 'out']), 0, () => { O.paint(O.rect(-100, -100, 1300, 2300, 0), '#4a6a72', { sh: 0, lw: 0 }); O.paint(O.curve([[-100, 1160], [300, 1120], [700, 1180], [1200, 1130], [1200, 2200], [-100, 2200]]), '#dfe8ea', { sh: 40, lw: 9 }); O.boil(t); deadHand(tw, p, (x, y) => {
        if (t > 20.35) { O.paint(O.ell(470, 740, 46, 18), '#bff4ea', { sh: 4, lw: 5 }); O.star(456, 734, 24); }
        if (t < 20.75) { const b = K(t, [19.5, -300], [19.8, 0, 'out'], [20.45, 0], [20.75, -420, 'in']); O.at(500, 440 + b, 0, 1, () => { O.arm(300, -500, 60, -130, 50, 130, '#4a62b4'); O.paint(O.poly([[-56, -160], [56, -160], [60, 60], [20, 96], [-20, 96], [-60, 60]], true, 0.8), '#7fd8c8', { sh: 18, lw: 8 }); O.paint(O.poly([[-18, 96], [18, 96], [8, 140], [-8, 140]], true, 0.4), '#f4f4ee', { sh: 4, lw: 6 }); O.text('GEL', -6, 26, 50, '#1c5a50', { lw: 0 }); O.hand(92, -96, 0.2, 'grip', G, 2.3, { flip: -1 }); }); if (d > 0 && d < 1) O.paint(O.curve([[500, 570 + d * d * 150], [514, 600 + d * d * 150], [500, 614 + d * d * 150], [486, 600 + d * d * 150]]), '#bff4ea', { sh: 0, lw: 5 }); }
        if (t > 20.75) { const k = K(t, [20.75, 0], [21.0, 1, 'out']); O.arm(260, -300, x - 20, lerp(200, y - 160, k), 50, 130, '#4a62b4'); if (p >= 1) N.ring(x - 6, y + 20, 0.9, {}); O.hand(x - 10, lerp(160, y - 96, k), 3.1 + tw * 0.02, 'grip', G, 2.5); } });
        N.pop(t, T1, 0.85, 'POP!', 620, 440, 200, '#ffd23a', -0.1); });
    } else { // into the pocket
      const po = K(t, [24.1, 0], [24.6, 1, 'io']), fl = clamp((t - 23.1) / 0.8), ry = -Math.sin(fl * Math.PI) * 170;
      N.shot(t, 250, 830, K(t, [22.8, 1.45], [25.4, 1.6, 'lin']), { dark: 0.4, pool: 240, poolR: 900, lit }, () => { N.drawer(14, 1, 1, { body: 1 }); const hx = lerp(150, -47, po), hy = lerp(-440, -256, po); N.troy({ x: 250, y: 1320, s: 1, t, turn: 0.1, head: { r: po * -0.05 }, eyes: { x: fl < 1 && fl > 0 ? 0.6 : 0.1, y: fl > 0 && fl < 1 ? -0.5 : po * 0.2, lid: 0.42 }, brow: { d: 16, a: -4 }, mouth: { open: 9 + po * 8, cv: 18, w: 50, teeth: 'grin' }, L: { x: -130, y: -240, pose: 'fist' }, R: { x: hx, y: hy, pose: 'grip', a: po * -1, b: 40, hold: () => { if (po < 0.8) N.ring(-4, -50 + ry, 0.42, { r: fl * TAU * 2 }); } } }); if (po < 0.1) O.star(396, 820 + ry, 44 * Math.max(0, Math.sin(t * 7))); });
    }
    O.vignette(540, 720, 420, 1250, '#06121c', 0.85); O.full('#000000', K(t, [0, 1], [0.35, 0]));
  });
})();
