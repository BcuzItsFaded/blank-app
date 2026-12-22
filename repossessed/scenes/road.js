(function () {
  const O = window.OT, R = O.repo, { K, clamp, lerp, noise, hash, TAU, INK, E } = O, TILT = 0.14;
  const pop = (t, t0, d, s, x, y, size, col, rot = 0) => { if (t >= t0 && t < t0 + d) O.text(s, x + noise(t * 30) * 5, y, size * E.back(clamp((t - t0) / 0.16)), col, { rot }); };
  const mud = (t, t0, x, y) => { const u = t - t0; if (u < 0 || u > 0.7) return; for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.15 + hash(i) * 0.7), v = 200 + hash(i + 3) * 330; O.paint(O.ell(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 700 * u * u, 8 + hash(i + 6) * 12), '#4a2e28', { sh: 3, lw: 3.5 }); } };
  O.mount('road', 'road-cv', 22.4, (t, c) => {
    const snapped = t >= 7.9, su = clamp((t - 7.9) / 0.7), tx = snapped ? lerp(-150, -880, E.out(su)) : -150;
    const tilt = !snapped ? TILT : Math.max(0, TILT * (1 - (t - 7.9) / 0.2)) + (t > 8.1 && t < 8.8 ? Math.abs(Math.sin((t - 8.1) * 13)) * 0.03 * (8.8 - t) : 0);
    const roll = K(t, [13.9, 0], [16.2, 1, 'io']), hx = 700 - roll * 250, lights = t < 10.45 ? 0 : t < 10.6 ? (noise(t * 50) > 0 ? 1 : 0.2) : 1;
    const whip = () => { if (!snapped) { const bp = R.bumper(700, 1200, TILT); R.chain(-150 + 392, 768, bp[0], bp[1] - 6); } else { const u = t - 7.9, a = Math.exp(-u * 1.8) * Math.sin(u * 13); R.chain(tx + 392, 768, tx + 400 + a * 260, 930 - Math.abs(a) * 330, a * 120, false); if (u < 1.4) R.chain(250, 1100 + Math.min(1, u * 4) * 80, 60 + a * 90, 1185, 0, true); else R.chain(250, 1180, 90, 1186); } };
    const car = (o = {}) => R.hearse(hx, 1200, { tilt, lights, spin: -roll * 3.6, driver: t > 10.4, door: 1, lid: K(t, [5.2, 0], [5.45, 0.16, 'back']), coffin: t < 16.4, ...o });
    const shot = (x, y, z, live, r) => { O.cam(x, y, z, r || 0, () => { R.road(); O.boil(t); O.rim(lights > 0.5 ? 'rgba(255,250,210,.6)' : 'rgba(150,170,255,.4)'); live(); O.rim(null); R.fog(t, 1240, 0.3); }); };

    if (t < 3.4) { // out of the cab with a torch
      const x = t < 0.7 ? lerp(-330, -230, t / 0.7) : K(t, [0.7, -230], [2.9, 1330, 'lin']), jy = t < 0.7 ? 1100 + E.grav(clamp(t / 0.6)) * 215 : 1315, sq = 1 - (t > 0.6 ? 0.18 * Math.exp(-(t - 0.6) * 9) * Math.cos((t - 0.6) * 20) : 0);
      shot(K(t, [0, -200], [0.8, -180], [3.4, 1130]), 900, K(t, [0, 0.98], [3.4, 0.92]), () => { R.truck(tx, 1200, { t, flash: 1 }); car(); whip(); const sw = Math.sin(t * 3.4) * 0.14;
        R.earl({ x, y: jy, s: K(t, [0, 0.66], [0.9, 0.95]), flip: t > 2.9 ? -1 : 1, sq, pt: t, walk: t > 0.8 && t < 2.9 ? (t - 0.8) * 1.15 : null, lean: 0.06, turn: 0.7, eyes: { x: 0.8, lid: 0.3, sq: 0.1 }, brow: { a: -8 }, mouth: { open: 5, cv: -8 }, R: { x: 150, y: -300 + Math.sin(t * 7) * 8, a: 1.2, pose: 'grip', hold: () => R.flashlight(0.05 + sw) } }); mud(t, 0.62, x, 1315); });
    } else if (t < 6.3) { // the door is wide open
      const z = K(t, [3.4, 1.35], [4.4, 1.55], [4.9, 1.6], [5.25, 2.35, 'out'], [6.3, 2.5, 'lin']), flick = noise(t * 3, 8) * 26;
      shot(K(t, [3.4, 1090], [4.9, 1000], [5.25, 915, 'out']), K(t, [3.4, 950], [4.9, 960], [5.25, 1010, 'out']), z, () => { R.truck(tx, 1200, { t, flash: 1 }); car(); whip(); O.glow(920 + flick, 1000, 190, '#e8d070', 0.55);
        if (t < 5.1) R.earl({ x: 1370, y: 1315, s: 0.95, flip: -1, pt: t, turn: 0.7, head: { r: 0.06 }, eyes: { x: 0.8, lid: 0.12 }, brow: { y: 10, d: 12 }, mouth: { open: 12, w: 30, cv: -6 }, sweat: 0.8, st: t, R: { x: 172, y: -316, a: 1.35, pose: 'grip', hold: () => R.flashlight(-0.04 + noise(t * 4) * 0.05) } });
        pop(t, 5.22, 0.9, 'CLICK!', 1040, 880, 74, '#ffd23a', 0.1); });
    } else if (t < 7.75) { // a step back, into the mud
      const k = K(t, [6.45, 0], [6.9, 1, 'out']);
      shot(1330, 920, K(t, [6.3, 1.25], [7.75, 1.32, 'lin']), () => { car(); R.earl({ x: 1380 + k * 120, y: 1315 + (t > 6.9 ? Math.min(30, (t - 6.9) * 120) : 0), s: 0.98, flip: -1, pt: t, kick: Math.sin(clamp((t - 6.45) / 0.45) * Math.PI) * 0.9, lean: -0.1 * k, turn: 0.6, eyes: { x: 0.7, lid: 0.02, size: 1.12, pr: 8 }, brow: { y: 22, a: 10 }, mouth: { open: 40, w: 52, cv: -10 }, sweat: 1.5, st: t * 1.5, pale: 0.6, R: { x: 172, y: -330 + noise(t * 30) * 8, a: 1.3 + noise(t * 8) * 0.2, pose: 'grip', hold: () => R.flashlight(noise(t * 5) * 0.2) }, L: { x: -190, y: -380, a: -0.7, pose: 'open' } });
        mud(t, 6.9, 1490, 1340); pop(t, 6.92, 0.7, 'SQUELCH!', 1430, 1150, 70, '#c89a70', -0.08); });
    } else if (t < 9.1) { // the chains let go
      const sh = O.shake(t, 7.9, 0.8, 36);
      shot(120 + sh[0], 880 + sh[1], K(t, [7.75, 1.2], [7.9, 1.2], [8.6, 0.8, 'out']), () => { car(); R.truck(tx, 1200, { t, flash: 1, spin: -tx / 76 }); whip();
        if (t < 7.9) { const q = (t - 7.75) / 0.15; O.glow(250, 950, 90 + q * 60, '#ffe0a0', q); }
        else { for (let i = 0; i < 12; i++) { const u = t - 7.9, a = hash(i) * TAU, v = 260 + hash(i + 2) * 420; O.at(250 + Math.cos(a) * v * u, 940 + Math.sin(a) * v * u + 600 * u * u, u * 9 + i, 1, () => { c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 16, 9, 0, 0, TAU); c.stroke(); c.strokeStyle = '#b4bfd0'; c.lineWidth = 4; c.stroke(); }); } pop(t, 7.9, 1.2, 'SNAP!', 260, 640, 190, '#ffd23a', -0.1); } });
      O.full('#ffffff', t > 7.9 ? Math.max(0, 0.7 - (t - 7.9) * 5) : 0, 'screen');
    } else if (t < 10.45) { // run for the cab
      const x = K(t, [9.3, 900], [10.45, -60, 'lin']);
      shot(K(t, [9.1, 640], [10.45, 60]), 900, 0.95, () => { R.truck(tx, 1200, { t, flash: 1 }); car(); whip(); R.earl({ x, y: 1300, s: 0.95, flip: t < 9.3 ? K(t, [9.1, 1], [9.2, -1]) || -1 : -1, pt: t, walk: t * 2.5, lean: 0.2, turn: 0.9, eyes: { x: 0.9, lid: 0, size: 1.12, pr: 8 }, brow: { y: 20 }, mouth: { open: 46, w: 56, cv: -6 }, sweat: 1.8, st: t * 3, pale: 0.7, L: { x: -120 - Math.sin(t * 16) * 70, y: -300, pose: 'fist' }, R: { x: 120 + Math.sin(t * 16) * 70, y: -300, pose: 'grip', hold: () => R.flashlight(0.3, 0.4) } }); });
    } else if (t < 12.2) { // high beams
      const k = K(t, [10.6, 0], [10.9, 1, 'back']), j = noise(t * 34) * 6, rev = clamp((t - 11.2) / 0.8), sh = O.shake(t, 11.2, 1.0, 16);
      shot(K(t, [10.45, 70], [12.2, 20]) + sh[0], 850 + sh[1], K(t, [10.45, 0.95], [11.2, 1.0], [12.2, 1.2]), () => { R.truck(tx, 1200, { t, flash: 1 }); car(); whip(); R.earl({ x: -100 + j, y: 1290, s: 0.95, pt: t, lean: -0.12 * k, turn: 0.75, eyes: { x: 0.9, lid: 0.1, sq: 0.1, size: 1.14, pr: 6 }, brow: { y: 24, a: 12 }, mouth: { open: 66, w: 58, cv: -14, teeth: 'grin' }, pale: 1, sweat: 2, st: t * 2, pick: false, R: { x: 130, y: -470, a: 0.5, pose: 'open', b: -60 }, L: { x: -150, y: -330, a: -0.9, pose: 'open' } }); O.glow(250, 1054, 380, '#fff0b0', 0.6 + rev * 0.3); pop(t, 11.25, 0.95, 'VRROOOM!', 180, 640, 140, '#ff5a3a', 0.08); });
      O.full('#fff6d0', t < 10.9 ? Math.max(0, 0.85 - (t - 10.45) * 2.2) : 0, 'screen');
    } else if (t < 16.4) { // down, and the wheels come
      const dive = E.io(clamp((t - 12.3) / 0.5)), flat = clamp((t - 12.8) / 0.5), rot = -Math.PI / 2 * E.in(flat) - dive * 0.25 * (1 - flat);
      const ex = lerp(lerp(-100, -40, dive), 40, E.in(flat)), ey = lerp(lerp(1290, 1180, Math.sin(dive * Math.PI / 2)), 1135, E.in(flat)), down = flat >= 1, pin = t > 15.3, j = noise(t * 28) * (down ? 5 : 2), sh = O.shake(t, 13.3, 0.4, 24);
      shot(K(t, [12.2, -60], [13.3, -190], [14.0, -190], [16.4, -190]) + sh[0], K(t, [12.2, 880], [13.3, 940]) + sh[1], K(t, [12.2, 1.05], [13.3, 1.12], [16.4, 1.2, 'lin']), () => { R.truck(tx, 1200, { t, flash: 1 }); whip();
        R.earl({ x: ex, y: ey, rot, s: 0.92, pt: t, kick: down ? 0 : Math.sin(t * 22) * 0.8, turn: down ? -0.2 : -0.7, head: { x: j, r: down ? 0.12 + j * 0.01 : 0 }, eyes: { x: down ? 0.3 : -0.8, y: down ? 0.7 : 0, lid: 0, size: 1.2, pr: pin ? 5 : 8 }, brow: { y: 26, a: 14 }, mouth: { open: down ? 62 + j * 3 : 44, w: 62, cv: -12, teeth: 'grin' }, pale: 1, sweat: down ? 2 : 1, st: t * 2.4, pick: false, capY: flat * -46, capR: flat * 0.5, L: { x: -170 - j * 4, y: down ? -470 + Math.sin(t * 17) * 60 : -440, a: -0.6, pose: 'open' }, R: { x: 170 + j * 4, y: down ? -520 - Math.sin(t * 17) * 60 : -300, a: 0.6, pose: 'open' } });
        car(); mud(t, 13.3, -230, 1200); pop(t, 12.35, 0.6, 'WHOOPS!', -360, 700, 92, '#ffd23a', -0.1); pop(t, 13.3, 0.7, 'SPLAT!', -250, 850, 130, '#c89a70', -0.07); pop(t, 15.3, 1.0, 'CRUNCH.', 80, 800, 110, '#ffd23a', 0.08); });
    } else if (t < 18.3) { // the coffin slides out, empty
      const sl = E.in(clamp((t - 16.55) / 0.55)), drop = E.grav(clamp((t - 17.0) / 0.3)), op = K(t, [17.45, 0.16], [17.8, 1, 'back']), sh = O.shake(t, 17.3, 0.35, 20);
      const x = 665 + sl * 420 + drop * 80, y = 1056 + drop * 170;
      shot(K(t, [16.4, 830], [17.3, 1090, 'io']) + sh[0], 990 + sh[1], K(t, [16.4, 1.5], [17.4, 1.7], [18.3, 1.95]), () => { car(); R.coffin(x, y, 1.0, op, Math.sin(clamp((t - 17.0) / 0.3) * Math.PI) * 0.16); mud(t, 17.3, x, 1230); pop(t, 17.3, 0.5, 'THUD!', 1150, 860, 90, '#ffd23a', 0.1); });
    } else if (t < 20.7) { // the driver
      const tip = K(t, [19.0, 0], [19.35, 1, 'back'], [19.9, 1], [20.25, 0]), hk = K(t, [18.6, 0], [19.0, 1, 'out'], [20.0, 1], [20.5, 0]);
      O.cam(540, 760, K(t, [18.3, 1.0], [20.7, 1.16, 'lin']), 0, () => { O.paint(O.rect(-60, -60, 1200, 2000, 0), '#3a0d22', { sh: 0, lw: 0 }); for (let i = 0; i < 12; i++) { O.ln([[i * 100 - 20, -40], [i * 100 - 20, 1900]], 8, '#280816', 0.5); for (let j = 0; j < 9; j++) O.paint(O.ell(i * 100 + 30, j * 200 + (i % 2) * 100, 11), '#c99a3a', { sh: 3, lw: 3.5 }); }
          const P = new Path2D(); P.roundRect(70, 300, 940, 800, 130); O.cap([[540, 140], [540, 320]], 30, '#8b97ad', 8); O.paint(P, '#8b97ad', { sh: 26, lw: 11 }); const I = new Path2D(); I.roundRect(104, 334, 872, 732, 100); c.save(); c.clip(I); c.fillStyle = '#141638'; c.fillRect(0, 0, 1100, 1200); O.glow(540, 700, 600, '#205a40', 0.8);
          O.boil(t); R.chauffeur({ x: 540, y: 740, s: 1.3, r: tip * 0.1 + Math.sin(t * 2) * 0.02, tip, open: t > 20.1 ? Math.abs(Math.sin(t * 20)) * 10 : 0 });
          if (hk > 0) { const hxx = lerp(1150, 778, hk), hyy = lerp(1100, 570 - tip * 66, hk); O.arm(1100, 1150, hxx + 30, hyy + 40, -60, 90, '#232133'); O.hand(hxx, hyy, -1.0, 'grip', '#f2eedf', 1.75, { bone: 1, flip: -1 }); }
          if (tip > 0.8) O.star(400, 500, 60 * Math.max(0, Math.sin((t - 19.3) * 6)));
          c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(O.poly([[220, 320], [360, 320], [200, 1090], [70, 1090]], true, 0)); c.restore(); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(I); });
      O.full('#000000', K(t, [18.3, 0.9], [18.55, 0]));
    } else { // into DRIVE
      const k = E.back(clamp((t - 21.15) / 0.28)), a = lerp(-2.45, -0.72, k), sh = O.shake(t, 21.4, 0.4, 26), go = clamp((t - 21.7) / 0.7);
      O.cam(540 + sh[0], 760 + sh[1], K(t, [20.7, 1.05], [22.4, 1.2, 'lin']), 0, () => { O.paint(O.rect(-60, -60, 1200, 2000, 0), '#4a2420', { sh: 0, lw: 0 }); for (let i = 0; i < 16; i++) O.ln([[-40, i * 130], [1120, i * 130 + 30]], 6, '#3a1a18', 1);
          const P = new Path2D(); P.roundRect(130, 300, 820, 250, 110); O.paint(P, '#cfd6e2', { sh: 20, lw: 10 }); ['P', 'R', 'N', 'D'].forEach((s, i) => { const x = 250 + i * 193, on = (k < 0.3 && i === 0) || (k >= 0.3 && k < 0.6 && i === 1) || (k >= 0.6 && k < 0.85 && i === 2) || (k >= 0.85 && i === 3); if (on) O.glow(x, 425, 170, i === 3 ? '#ff2a1a' : '#e0b040', 1); O.text(s, x, 432, on ? 168 : 120, on ? (i === 3 ? '#ff3a2a' : '#ffd23a') : '#4a506a', { lw: on ? 26 : 0 }); });
          O.boil(t); const ex = 540 + Math.cos(a) * 520, ey = 1150 + Math.sin(a) * 520; O.cap([[540, 1150], [ex, ey]], 46, '#aab6c4', 10); O.paint(O.ell(540, 1150, 96), '#59657c', { sh: 16 }); O.paint(O.ell(ex, ey, 56), '#f2eedf', { sh: 14, lw: 9 }); O.arm(ex - 120, 1800, ex - 26, ey + 92, 40, 110, '#232133'); O.hand(ex - 12, ey + 52, 0.35, 'grip', '#f2eedf', 2.3, { bone: 1 }); pop(t, 21.4, 1.0, 'CLUNK!', 640, 720, 150, '#ffd23a', 0.08); });
      O.full('#ff2a10', go * 0.25, 'screen'); O.full('#000000', K(t, [22.05, 0], [22.4, 1]));
    }
    if (t < 18.3) R.rain(t, 1, -0.16, t < 3.4 ? 1190 : 1230);
    O.vignette(540, 720, 420, 1250, '#0a0a2a', lights > 0.5 && t < 16.4 ? 0.6 : 0.86);
  });
})();
