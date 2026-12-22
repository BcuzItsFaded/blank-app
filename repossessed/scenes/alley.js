(function () {
  const O = window.OT, R = O.repo, { K, clamp, lerp, noise, hash, TAU } = O, TILT = 0.14;
  O.mount('alley', 'alley-cv', 17.4, (t, c) => {
    const go = clamp((t - 14.7) / 2.7), drive = go * go * 1700, tx = t < 14.7 ? K(t, [0, -1150], [3.0, -150, 'io']) : -150 - drive, hx = 700 - drive;
    const tilt = K(t, [11.0, 0], [12.6, TILT, 'io']) + (t > 12.6 && t < 13.4 ? Math.sin((t - 12.6) * 18) * 0.01 * (13.4 - t) : 0);
    const engine = t > 14.0 ? noise(t * 30, 2) * 4 : t < 3 ? noise(t * 22, 2) * 3 : 0, taut = clamp((t - 10.9) / 0.3);
    const rig = (chain = true) => { const bp = R.bumper(hx, 1200, tilt); R.hearse(hx, 1200, { tilt, spin: -drive / 70 }); R.truck(tx, 1200 + engine, { t, lights: 1, flash: 1, spin: (t < 3 ? tx / 76 : -drive / 76), driver: t > 14.0 }); if (chain) { if (t > 10.2) R.chain(tx + 392, 768, bp[0], bp[1] - 6, (1 - taut) * 90); else R.chain(tx + 392, 768, tx + 400, 930 + Math.sin(t * 5) * 8); } };
    const shot = (x, y, z, live, r) => { O.cam(x, y, z, r || 0, () => { R.alley(); R.streetlight(880, t); O.boil(t); O.rim('rgba(255,210,130,.45)'); live(); O.rim(null); R.fog(t, 1180, 0.42); }); };

    if (t < 3.2) { // headlights in the fog, the truck backs up to the hearse
      shot(K(t, [0, -1420], [1.0, -1080], [3.2, 320]), K(t, [0, 930], [3.2, 850]), K(t, [0, 0.8], [3.2, 0.66]), () => rig());
      O.cam(540, 760, 1, 0, () => { for (let i = 0; i < 3; i++) { const q = (t - 1.2 - i * 0.55) / 0.3; if (q > 0 && q < 1) O.text('BEEP!', 790 - i * 40, 350 + i * 40, 70 * Math.min(1, q * 4), '#ffd23a', { rot: 0.1 }); } });
      R.fog(t * 3, 800, 0.5 * (1 - t / 3.2) + 0.1);
    } else if (t < 8.8) { // Earl and the paperwork
      const op = O.talk(t, [['e1', 3.9], ['e2', 6.4]]), z = K(t, [3.2, 1.3], [6.1, 1.38, 'lin'], [6.35, 1.62, 'out'], [8.8, 1.68, 'lin']), look = K(t, [5.7, 0], [6.0, 1, 'out'], [6.9, 1], [7.2, 0, 'out']), tap = t > 3.3 && t < 3.9 ? Math.abs(Math.sin(t * 16)) * 14 : 0;
      shot(K(t, [3.2, 560], [6.1, 560], [6.35, 540, 'out']), K(t, [3.2, 900], [6.1, 900], [6.35, 840, 'out']), z, () => { rig();
        R.earl({ x: 520, y: 1330, s: 1.0, pt: t, turn: look * 0.8 + 0.05, head: { r: lerp(0.05, -0.08, look), y: -op * 10 }, eyes: { x: look * 0.9, y: lerp(t < 6.2 ? 0.8 : 0, 0, look), lid: 0.34 }, brow: { a: -6, d: look * 16 }, mouth: { open: 4 + op * 40, cv: t > 8.1 ? 16 : -2, teeth: 'top' }, L: { x: -104, y: -268, pose: 'grip', a: 0.3, b: -40, hold: () => R.clipboard(-0.14) }, R: { x: t > 6.3 ? 150 : 40 + tap, y: t > 6.3 ? K(t, [6.3, -260], [6.7, -390, 'back']) : -262, a: t > 6.3 ? 0.5 : -1.3, pose: 'point' } });
      });
    } else if (t < 11.0) { // hook on the bumper
      const bp = R.bumper(700, 1200, 0), k = K(t, [8.8, 0], [9.9, 1, 'out']), hxx = lerp(30, bp[0], k), hyy = lerp(880, bp[1] - 6, k);
      shot(230, 1030, K(t, [8.8, 2.1], [11.0, 2.35, 'lin']), () => { R.hearse(700, 1200, {}); R.truck(-150, 1200, { t, flash: 1 }); R.chain(242, 768, hxx, hyy, (1 - k) * 60);
        if (t < 10.35) { O.arm(Math.max(hxx + 230, 580), hyy - 140, hxx + 42, hyy - 6, 30, 52, '#4f6a4a'); O.hand(hxx + 24, hyy, -1.6, 'grip', '#e3a57a', 1.2); }
        if (t > 9.9 && t < 10.5) { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, d = (t - 9.9) / 0.6; O.ln([[bp[0] + Math.cos(a) * (30 + d * 40), bp[1] + Math.sin(a) * (30 + d * 40)], [bp[0] + Math.cos(a) * (58 + d * 60), bp[1] + Math.sin(a) * (58 + d * 60)]], 8 * (1 - d) + 1, '#fff4cc'); } O.text('CLANK!', 250, 915, 66, '#ffd23a', { rot: -0.1 }); } });
    } else if (t < 12.8) { // the winch takes the weight
      const sh = noise(t * 40, 3) * 5;
      shot(330 + sh, 900, K(t, [11.0, 0.86], [12.8, 0.92, 'lin']), () => { rig(); for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; O.text('WHIRRR', 110 + i * 40, 640 - q * 140, 56 * Math.sin(q * Math.PI) + 4, '#bfe8ff', { rot: -0.12 + i * 0.1, lw: 10 }); } });
    } else { // back in the cab, and away
      const inx = K(t, [12.8, 160], [13.95, -285, 'io']);
      shot(K(t, [12.8, -120], [14.6, -160], [17.4, -620, 'io']), 890, K(t, [12.8, 0.9], [14.6, 0.84], [17.4, 0.7]), () => {
        if (t < 14.0) R.earl({ x: inx, nolegs: t > 13.35, y: K(t, [13.3, 1196], [13.75, 1290, 'io']), s: 0.62, flip: -1, pt: t, walk: t < 13.85 ? t * 2 : null, lean: 0.08, turn: 0.8, eyes: { x: 0.8, lid: 0.35 }, mouth: { open: 8, cv: 14 } });
        rig();
        if (t > 14.0) for (let i = 0; i < 10; i++) { const q = ((t - 14.0) * 1.4 + i / 10) % 1; O.glow(tx + 270 + q * 260 + drive * q * 0.2, 1130 - q * 130, 40 + q * 90, '#8a8a9a', 0.8 * (1 - q)); }
        if (t > 14.05 && t < 14.7) O.text('VRRRM!', tx - 100, 660, 90, '#ff8a3a', { rot: -0.08 });
      });
    }
    R.rain(t, 1, -0.16, t > 3.2 && t < 8.8 ? 1250 : 1180);
    O.vignette(540, 720, 420, 1250, '#0a0e30', 0.85); O.full('#000000', K(t, [16.9, 0], [17.4, 0.7]));
  });
})();
