(function () {
  const O = window.OT, W = O.wax, { K, clamp, lerp, noise, hash, TAU, INK, E } = O;
  const scared = (t, o = {}) => ({ t, y: 1320, pale: 0.6, sweat: 1.5, eyes: { lid: 0, size: 1.12, pr: 8, x: 0.6 }, brow: { y: 18, a: 10 }, mouth: { open: 20, cv: -10, w: 40 }, ...o });
  O.mount('creep', 'creep-cv', 17.6, (t, c) => {
    if (t < 2.9) { // walking away
      const x = K(t, [0, 940], [1.75, 560, 'lin']), w = t < 1.75 ? t * 1.15 : null, fr = t > 1.75;
      W.shot(t, x + 170, 840, K(t, [0, 1.05], [1.75, 1.05], [2.1, 1.3, 'out'], [2.9, 1.36, 'lin']), { lights: () => { W.beam(x - 210, 960, x - 560, 800, 260); O.glow(x, 850, 420, '#c8b8a0', 0.9); if (fr) O.glow(x + 330, 800, 330, '#5a4a8a', 0.6); } }, () => { W.crowd(t, 300, 1400, { skip: ['gent'], old2: { turn: K(t, [1.2, 0], [1.9, -0.9]), ex: K(t, [1.2, 0], [1.9, -0.8]) } }); W.gabe({ x, y: 1320, flip: -1, t, walk: w, turn: fr ? 0.1 : 0.5, gum: fr ? null : t * 1.6, eyes: { x: fr ? -0.8 : 0.4, lid: K(t, [1.75, 0.42], [1.9, 0, 'out']), size: fr ? 1.1 : 1, pr: fr ? 9 : 12 }, brow: { y: fr ? 18 : 0 }, mouth: { open: fr ? 6 : 5, cv: fr ? -10 : 5, w: fr ? 28 : 40 }, hat: fr ? 0.3 * Math.exp(-(t - 1.75) * 4) : 0, R: { x: 130, y: -330, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.3) }, L: { x: -104, y: -240, pose: fr ? 'open' : 'fist', a: Math.PI, back: 1 } }); });
      W.pop(t, 1.3, 1.3, 'CRRREEEAK', 700, 300, 120, '#d8c8f0', 0.05);
    } else if (t < 4.2) { // he turns, slowly
      W.shot(t, 560, 760, K(t, [2.9, 2.0], [4.2, 2.2, 'lin']), { lights: () => O.glow(560, 800, 460, '#e0d4c0', 1) }, () => { W.gabe(scared(t, { x: 560, flip: t < 3.6 ? -1 : 1, turn: K(t, [2.9, 0.5], [3.59, -0.2], [3.6, -0.2], [4.2, 0.6]), eyes: { x: t < 3.6 ? -0.9 : 0.8, lid: 0, size: 1.1, pr: 9 }, mouth: { open: 8, cv: -10, w: 32 }, pale: 0.4, sweat: 1 })); });
    } else if (t < 6.0) { // nothing there
      const bx = K(t, [4.2, 300], [5.0, 900, 'io'], [5.8, 480, 'io']); W.shot(t, 640, 860, 0.86, { dark: '#10132c', lights: () => W.beam(100, 1500, bx, 800, 270), air: () => W.beam(100, 1500, bx, 800, 260, 0.07) }, () => { W.crowd(t, 300, 1500); });
    } else if (t < 7.6) { // the empty bench
      W.shot(t, -300, 860, K(t, [6, 1.2], [7.6, 1.42, 'lin']), { moon: 0.8, lights: () => W.beam(600, 1500, K(t, [6, -40], [6.5, -260, 'out']), 860, 290) }, () => { O.boil(null); O.cap([[-262, 1100], [-262, 1290]], 24, '#6a4428', 6); W.bench(t, {}); for (let i = 0; i < 6; i++) O.paint(O.ell(-60 + i * 62, 1300 + (i % 2) * 24, 22 - i, 8), '#e3cf9f', { sh: 3, dot: 0, lw: 5 }); });
      W.pop(t, 6.45, 0.9, '?!', 770, 420, 200, '#ffd23a', 0.12);
    } else if (t < 10.4) { // ten feet closer
      const z = K(t, [7.6, 1.05], [8.6, 1.12, 'lin'], [8.8, 1.75, 'back'], [10.4, 1.95, 'lin']), gl = Math.max(0, Math.sin((t - 8.9) * 4)) * (t > 8.8 ? 1 : 0);
      W.shot(t, 130, K(t, [7.6, 880], [8.6, 880], [8.8, 880]), z, { moon: 0.5, lights: () => W.beam(900, 1500, 130, 900, 330), air: () => W.beam(900, 1500, 130, 900, 320, 0.06) }, () => W.fig('hag', { x: 120, y: 1330, s: 1, ear: 1, tear: 1, ey: 0, ex: 0.2, lid: 0.16, ang: 1, turn: 0.3, R: { x: 176, y: -262, pose: 'grip', a: 0.25, b: 30, hold: () => W.needle(1.3, gl) }, L: { x: -70, y: -230, pose: 'claw', a: 0.3 } }, t));
    } else if (t < 12.5) { // backs into something
      const x = K(t, [10.4, 620], [11.6, 800, 'lin']), hit = t > 11.6, sh = O.shake(t, 11.6, 0.35, 22), w = hit ? null : -t * 1.1;
      W.shot(t, 760 + sh[0], 830 + sh[1], K(t, [10.4, 1.1], [11.6, 1.18, 'lin'], [11.75, 1.5, 'back'], [12.5, 1.55]), { lights: () => { O.glow(x, 850, 470, '#d8ccb8', 1); W.beam(x - 200, 960, x - 700, 880, 260); if (hit) O.glow(960, 700, 330, '#a898c8', 1); else O.glow(970, 760, 260, '#3a3a6a', 0.8); } }, () => { W.crowd(t, 500, 1000); W.fig('gent', { x: 985, y: 1300, s: 1.06, flip: -1, turn: 0.4, head: { r: hit ? 0.16 : 0.02 }, ex: hit ? 0.6 : 0, ey: hit ? 0.5 : 0, wet: hit ? 0.8 : 0 }, t); W.gabe(scared(t, { x, flip: -1, walk: w, turn: hit ? -0.4 : 0.5, eyes: { x: hit ? -0.9 : 0.8, lid: 0, size: 1.16, pr: 7 }, hat: hit ? 0.5 * Math.exp(-(t - 11.6) * 3) : 0, R: { x: 130, y: -330, pose: 'grip', a: 1.2, b: 24, hold: () => W.torch(-0.15) }, L: { x: -100, y: -300, pose: 'open', a: -0.5, back: 1 } })); });
      W.pop(t, 11.6, 0.6, 'BUMP!', 330, 380, 150, '#ffd23a', -0.08);
    } else if (t < 14.3) { // too close
      const sn = t > 13.0 ? Math.abs(Math.sin(t * 7)) : 0;
      W.shot(t, 880, 730, K(t, [12.5, 1.75], [12.7, 1.95, 'back'], [14.3, 2.1, 'lin']), { lights: () => { O.glow(790, 780, 380, '#f0e4c8', 1); O.glow(1000, 720, 380, '#e0d4c0', 1); } }, () => { W.fig('gent', { x: 1000, y: 1300, s: 1.1, flip: -1, turn: 0.8, head: { r: 0.14, x: 30 }, ex: 0.7, ey: 0.3, wet: 1 }, t); W.gabe(scared(t, { x: 770, turn: 0.8, head: { x: -14, r: -0.06 }, eyes: { x: 0.9, y: -0.1, lid: 0, size: 1.18, pr: 6 }, mouth: { open: 10 + sn * 6, cv: -12, w: 30 }, L: { x: -90, y: -240, back: 1 }, R: { x: 60, y: -250, pose: 'fist' } })); for (let i = 0; i < 6; i++) { const u = (t * 0.5 + i / 6) % 1; O.ln([[960 - u * 90, 860 - i * 16], [930 - u * 100, 846 - i * 16 + Math.sin(t * 3 + i) * 10], [890 - u * 110, 860 - i * 16]], 5, `rgba(214,200,150,${0.6 * Math.sin(u * Math.PI)})`, 0); } });
    } else if (t < 16.1) { // Maglite
      const s = K(t, [14.3, 0], [14.75, -1, 'out'], [14.98, 1, 'in']), hit = t > 14.98, sh = O.shake(t, 14.98, 0.35, 24), dr = clamp((t - 15.35) / 0.6), shk = hit ? noise(t * 34) * 5 : 0;
      const hx = lerp(lerp(60, -70, clamp(-s)), 176, clamp(s)), hy = lerp(lerp(-330, -640, clamp(-s)), -330, clamp(s));
      W.shot(t, 880 + sh[0], 830 + sh[1], 1.3, { lights: () => { O.glow(870, 800, 620, '#e8dcc4', 1); if (hit) W.beam(1000, 1250, 1300, 1400, 200, 0.8); } }, () => { W.fig('gent', { x: 1030, y: 1310, s: 1.08, flip: -1, turn: 0.6, head: { r: 0.14 + (hit ? 0.03 * Math.exp(-(t - 15) * 6) * Math.sin(t * 50) : 0) }, ex: 0.7, ey: 0.1, wet: 0.6 }, t); W.gabe(scared(t, { x: 750, turn: 0.8, lean: s * 0.1, eyes: { x: 0.9, lid: 0, size: hit ? 1.2 : 1.08, pr: hit ? 6 : 9 }, brow: hit ? { y: 24, a: 12 } : { y: 0, a: -14 }, mouth: hit ? { open: 34, cv: -12, w: 40 } : { open: 26, cv: -4, w: 50, teeth: 'grin' }, L: { x: -90, y: -260, back: 1, pose: hit ? 'open' : 'fist' }, R: { x: hx + shk, y: hy + shk, pose: dr > 0 ? 'open' : 'grip', a: dr > 0 ? 0.3 : lerp(-0.8, 1.2, (s + 1) / 2), b: 30, hold: () => { if (!dr) W.torch(lerp(-2.0, -0.05, (s + 1) / 2)); } } })); if (dr > 0) O.at(750 + 180 + dr * 60, lerp(990, 1360, dr * dr), dr * 7, 1, () => W.torch(0)); });
      W.pop(t, 14.98, 0.6, 'THUNK.', 660, 330, 150, '#ffd23a', 0.06);
    } else { // into the dark
      const u = K(t, [16.1, 0], [17.5, 1, 'out']), x = 700 + u * 520, on = t < 17.0 ? 1 - 0.6 * (noise(t * 20) > 0.4 ? 1 : 0) : t < 17.35 ? (Math.floor(t * 9) % 2 ? 0.55 : 0.15) : 0;
      W.shot(t, 560 + u * 480, 1200, 1.45, { dark: '#1c2146', lights: () => { if (on) W.beam(x + 90, 1310, x + 520, 1240, 190, on); O.glow(x, 1300, 420, '#8a90c0', 0.9); } }, () => { W.fig('queen', { x: 1500, y: 1290, s: 1 }, t); W.fig('butcher', { x: 1240, y: 1300, s: 1 }, t); O.at(x, 1330, 0, 1.25, () => { W.torch(-0.05, on); O.ln([[-60 + u * 90, -8 + Math.sin(u * 30) * 9], [30, -8 + Math.sin(u * 30) * 9]], 5, '#9aa8bc', 0); }); });
    }
    O.vignette(540, 720, 420, 1350, '#0a0818', 0.6); O.full('#000000', K(t, [17.4, 0], [17.55, 1]));
  });
})();
