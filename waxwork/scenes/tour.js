(function () {
  const O = window.OT, W = O.wax, { K, clamp, lerp, noise, hash, TAU, INK, E } = O;
  const cues = [['g1', 12.4], ['g2', 13.95]], gum = (t) => t * 1.6;
  O.mount('tour', 'tour-cv', 28.2, (t, c) => {
    if (t < 4.2) { // in from the front doors
      const x = lerp(-2060, -1130, t / 4.2), sw = Math.sin(t * 1.5), bx = x + 560 + sw * 90, by = 700 + sw * 90, hx = x + 132, hy = 1320 - 330;
      W.shot(t, x + 250, 850, K(t, [0, 0.82], [4.2, 0.94]), { lights: () => { W.beam(hx + 90, hy - 20, bx, by, 250); O.glow(x, 850, 420, '#c8b8a0', 0.8); }, air: () => W.beam(hx + 90, hy - 20, bx, by, 240, 0.1) }, () => { W.crowd(t, x - 700, x + 1200); W.gabe({ x, y: 1320, t, walk: t * 1.15, lean: 0.03, turn: 0.6, gum: gum(t), eyes: { x: 0.6, lid: 0.45 }, brow: { a: -4, d: 8 }, mouth: { open: 4 + 6 * Math.max(0, Math.sin(t * 10)), cv: 5, w: 40 }, L: { x: -80 + Math.sin(t * 7.2) * 50, y: -230, back: 1 }, R: { x: 132, y: -330, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.35 + sw * 0.12) } }); });
    } else if (t < 6.6) { // glass eyes
      const x = K(t, [4.2, -1840], [4.9, -1800], [5.2, -1340, 'io'], [5.8, -1340], [6.1, -880, 'io'], [6.6, -870]);
      W.shot(t, x, 740, 1.75, { lights: () => W.beam(x - 900, 1300, x + noise(t * 2) * 16, 700, 225), air: () => W.beam(x - 900, 1300, x, 700, 220, 0.07) }, () => W.crowd(t, x - 300, x + 300, { butcher: { wet: 0.7, ex: -0.1 }, queen: { wet: 0.7 }, old: { wet: 0.7 } }));
    } else if (t < 9.2 || (t >= 13.7 && t < 16)) { // the bench
      const go = t >= 13.7, hold = K(t, [8.2, 0], [8.8, 1]), x = go ? K(t, [15.0, 120], [16, 760, 'in']) : K(t, [6.6, -760], [7.6, 120, 'lin']) - 0, w = go ? (t > 15.0 ? t * 1.25 : null) : t < 7.6 ? t * 1.25 : null, face = go && t > 15 ? 1 : go ? -1 : t < 7.6 ? 1 : -1, ear = go ? 1 : 0;
      const la = go && t > 13.95 && t < 15 ? Math.sin(t * 24) : 0, lit = go && t < 14.95 ? 1 : 0, bx = face > 0 ? x + 600 : -230, by = face > 0 ? 850 : 850;
      const hx = x + face * 132, hy = 1320 - 330;
      W.shot(t, K(t, [6.6, -420], [7.8, -80], [15.0, -80], [16, 60]), 850, K(t, [6.6, 1.0], [7.8, 1.15], [9.2, 1.25, 'lin'], [13.7, 1.25], [16, 1.1]), { moon: 0.9, lights: () => { W.beam(hx + face * 90, hy - 20, bx, by, 240); O.glow(x, 820, 420, '#c8b8a0', 0.9); if (lit) O.glow(x - 130, 850, 420, '#ffb050', 0.9); } }, () => {
        const G = () => W.gabe({ x, y: 1320, flip: face, t, walk: w, turn: 0.4, gum: gum(t), lean: go ? la * 0.02 : hold * 0.06, head: { y: la * 5, r: la * 0.02 }, eyes: { x: 0.7, y: 0.2, lid: go && t < 15 ? 0.5 : 0.42 }, brow: { a: -5, d: 12 }, mouth: { open: go ? 10 + O.talk(t, cues) * 50 : 5 + 6 * Math.max(0, Math.sin(t * 10)), cv: 14, w: 46, teeth: 'top' }, L: { x: -96, y: -230, back: 1 }, R: { x: 132, y: -330, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.3) }, front: null });
        if (face > 0 && !go) G(); W.bench(t, { hag: { ear } }); if (face < 0 || go) G(); });
      if (go && t > 14.95 && t < 15.5) W.pop(t, 14.95, 0.4, 'SNAP', 560, 560, 90, '#ffd23a', -0.08);
    } else if (t < 13.7) { // the lighter
      const on = t > 9.75, f = on ? 1 : 0, m = K(t, [10.5, 0], [12.4, 1, 'io']), tear = K(t, [11.2, 0], [12.9, 1, 'lin']), lx = K(t, [9.2, 330], [9.7, 215, 'out'], [13.2, 212], [13.7, 260]), op = O.talk(t, cues);
      W.shot(t, -140, 830, K(t, [9.2, 1.9], [13.7, 2.2, 'lin']), { dark: '#241c34', lights: () => { O.glow(-110, 830, 420, '#8a80a0', 0.8); if (on) O.glow(-300 + lx + 20, 770, 520, '#ffd090', 1); } }, () => {
        W.gabe({ x: 100, y: 1345, flip: -1, s: 0.98, t, turn: 0.7, gum: gum(t), lean: 0.06, head: { x: 14, r: 0.05 }, eyes: { x: 0.8, y: 0.2, lid: 0.45, size: 0.95 }, brow: { a: -6, d: 14 }, mouth: { open: t > 12.3 && t < 13.6 ? 6 + op * 56 : 5 + 5 * Math.max(0, Math.sin(t * 10)), cv: 12, w: 44 }, L: { x: -100, y: -200, back: 1 }, R: { x: 60, y: -230, pose: 'none' } });
        W.bench(t, { hag: { ear: Math.max(0.001, m), tear } });
        const X = -300 + lx, Y = 890; O.arm(-10, 1120, X + 6, Y + 26, -20, 44, '#55719c'); O.at(X - 8, Y - 10, -0.12, 0.8, () => W.lighter(f, t)); O.hand(X, Y + 12, 0, 'grip', '#dd9f78', 1.05); if (on && t < 10.0) O.star(X - 10, Y - 92, 90 * (1 - (t - 9.75) / 0.25)); });
      W.pop(t, 9.75, 0.4, 'FLICK', 800, 420, 110, '#ffd23a', 0.08);
    } else if (t < 18.6) { // end of the hall, the torch dies
      const x = K(t, [16, 1180], [17.3, 1560, 'lin']), w = t < 17.3 ? t * 1.15 : null, on = t < 17.45 ? 1 : t < 17.6 ? 0 : t < 17.9 ? 1 : t < 18.1 ? 0 : t < 18.25 ? 0.7 : 0, tap = t > 17.8 ? Math.abs(Math.sin(t * 9)) : 0;
      W.shot(t, 1660, 830, K(t, [16, 0.95], [18.6, 1.12]), { lights: () => { if (on) W.beam(x + 210, 960, x + 460, 760, 260, on); O.glow(x, 850, 430, '#a8a0b8', 0.7); } }, () => { W.ropes(700, 1300); W.fig('old2', { x: 880, y: 1214, s: 0.92 }, t); W.mirror(t); W.gabe({ x, y: 1320, t, walk: w, turn: 0.6, gum: gum(t), eyes: { x: 0.6, y: t > 17.45 ? 0.8 : 0, lid: 0.3 }, brow: { y: t > 17.45 ? 8 : 0, a: t > 17.45 ? -10 : -3 }, mouth: { open: 5, cv: t > 17.45 ? -6 : 4, w: 40 }, L: t > 17.7 ? { x: 96, y: -330 + tap * 26, pose: 'open', a: 1.2, b: -30 } : { x: -90, y: -230, back: 1 }, R: { x: 128, y: -340, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.3, on) } }); });
      W.pop(t, 17.45, 0.35, 'CLICK.', 330, 470, 90, '#bfe8ff', -0.06); W.pop(t, 18.05, 0.35, 'CLICK.', 760, 420, 90, '#bfe8ff', 0.06);
    } else if (t < 20.9) { // the gentleman
      const on = t < 18.75 ? 0 : t < 18.85 ? 1 : t < 19.0 ? 0.1 : 1;
      W.shot(t, 1340, K(t, [18.6, 800], [20.9, 730]), K(t, [18.6, 1.15], [20.9, 1.6, 'io']), { lights: () => { if (on > 0.2) W.beam(1900, 1500, 1340, 680, 300, on); }, air: () => { if (on > 0.2) W.beam(1900, 1500, 1340, 680, 290, 0.07); } }, () => W.crowd(t, 1300, 1380, { gent: { turn: 0.7, hr: 0, head: { r: 0.12 }, ex: 0.5 } }));
    } else if (t < 22.4) { // that is not right
      W.shot(t, 1560, 760, K(t, [20.9, 1.7], [22.4, 1.85, 'lin']), { lights: () => O.glow(1530, 800, 520, '#e8dcc0', 1) }, () => { W.mirror(t); W.gabe({ x: 1540, y: 1320, flip: -1, t, turn: 0.5, eyes: { x: 0.8, lid: K(t, [20.9, 0.3], [21.5, 0.5]) }, brow: { y: 2, a: -14, d: 10 }, mouth: { open: 3, cv: -12, w: 34 }, R: { x: 120, y: -330, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.35) }, L: { x: -100, y: -220, back: 1 } }); });
    } else if (t < 24.2) { // he remembers: it faced the wall
      O.cam(1340, 800, K(t, [22.4, 1.25], [24.2, 1.32, 'lin']), 0, () => { W.wall(); W.crowd(t, 1300, 1380, { gent: { back: 1, flip: -1 } }); }); O.freeze(0.85); O.vignette(540, 720, 260, 780, '#06081c', 1); O.full('#dfe8ff', K(t, [22.4, 0.7], [22.65, 0]), 'screen');
    } else if (t < 26) { // wet eyes
      W.shot(t, 1352, 688, K(t, [24.2, 3.4], [26, 3.9, 'lin']), { lights: () => W.beam(1900, 1500, 1350, 690, 190) }, () => W.crowd(t, 1300, 1380, { gent: { turn: 0.7, head: { r: 0.12 }, ex: 0.55, wet: K(t, [24.3, 0], [24.9, 1]) } })); O.full('#dfe8ff', K(t, [24.2, 0.5], [24.4, 0]), 'screen');
    } else { // shrug
      const u = K(t, [26.1, 0], [26.4, 1, 'back'], [26.8, 1], [27.1, 0]), x = K(t, [27.2, 1540], [28.2, 1240, 'in']), w = t > 27.2 ? t * 1.2 : null, sp = t * 13;
      W.shot(t, 1470, 830, 1.15, { lights: () => { W.beam(x - 210, 960, x - 520, 780, 260); O.glow(x, 850, 440, '#c8b8a0', 0.9); } }, () => { W.mirror(t); W.crowd(t, 1300, 1380, { gent: { turn: 0.7, head: { r: 0.12 }, ex: 0.5 } }); W.gabe({ x, y: 1320, flip: -1, t, walk: w, turn: 0.4, gum: gum(t), head: { y: u * 12, r: u * 0.08 }, eyes: { x: 0.2, lid: 0.5 }, brow: { y: u * 14 }, mouth: { open: 4, cv: -4 + u * -4, w: 40 }, R: { x: 130, y: -330 - u * 40, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.3) }, L: { x: -140, y: -330 - u * 60, pose: 'point', a: -0.3, over: () => { O.at(-50, -96, sp, 1, () => { const g = O.ctx(); g.lineWidth = 13; g.strokeStyle = INK; g.beginPath(); g.arc(0, 26, 24, 0, TAU); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#e0b040'; g.stroke(); for (const q of [-0.4, 0, 0.4]) O.at(0, 48, q, 1, () => { O.cap([[0, 0], [0, 44]], 8, '#c8d0da', 4); O.paint(O.ell(0, 8, 11), '#c8d0da', { sh: 0, lw: 4 }); }); }); } } }); });
    }
    O.vignette(540, 720, 420, 1350, '#0a0818', 0.6);
  });
})();
