(function () {
  const O = window.OT, S = O.sets, { K, clamp, lerp, noise, TAU, E } = O, FZ = 9.9, HG = [1050, 850];
  O.mount('shop', 'shop-cv', 17.4, (t, c) => {
    const wt = Math.min(t, FZ), fz = t >= FZ, ck = [0.99, 0.985, Math.floor(wt * 2) / 16 - Math.exp(-((wt * 2) % 1) * 9) * 0.02 * (fz ? 0 : 1)];
    const world = (ex) => { S.shopBg(); S.door(470, 0, 1); S.door(1790, ex.back || 0, -1); S.bell(640, 0); S.neon(fz ? 3.1 : t, 1); O.boil(fz ? null : t); O.clock(615, 225, 92, ck); S.lamp(fz ? 0.03 : Math.sin(t * 1.3) * 0.03); O.glow(1250, 640, 620, '#7a5520', 0.65); };
    const rc = K(wt, [8.25, [1405, 738, 0]], [8.8, [1470, 430, 2.6], 'out'], [9.9, [1530, 560, 5.9], 'io']);
    const grade = (r) => { if (!fz) return; if (r == null) return O.freeze(1); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.arc(r[0], r[1], r[2], 0, TAU); c.clip(); O.freeze(1); c.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = 'rgba(255,225,140,.9)'; c.lineWidth = 16; c.beginPath(); c.arc(r[0], r[1], r[2], 0, TAU); c.stroke(); c.restore(); };
    const coldCounter = (cx, cy, z) => { const k = O.onLayer('fc', () => { O.cam(cx, cy, z, 0, () => S.counter()); O.freeze(1); O.ctx().globalCompositeOperation = 'destination-in'; O.cam(cx, cy, z, 0, () => S.counter()); O.ctx().globalCompositeOperation = 'source-over'; }); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(k, 0, 0); c.restore(); };
    const cam = (x, y, z, live, ring) => { O.cam(x, y, z, 0, () => { world({ back: K(t, [15.9, 0], [16.3, 1, 'out']) }); S.dust(wt, x - 700, y - 700, 1400, 1300); if (t >= 8.25) O.receipt(rc[0], rc[1], rc[2]); if (!fz) S.counter(); }); grade(ring); O.cam(x, y, z, 0, () => { O.boil(t); O.rim(fz ? 'rgba(255,200,90,.65)' : 'rgba(255,90,90,.45)'); live(); O.rim(null); }); };

    if (t < 3.2) { // the watch becomes the wall clock; Al locks up
      const z = K(t, [0.25, 4.4], [1.35, 0.96, 'io'], [3.2, 1.02, 'lin']), x = K(t, [0.25, 615], [1.35, 545]), y = K(t, [0.25, 225], [1.35, 800]);
      cam(x, y, z, () => {
        const look = K(t, [1.3, 0], [1.45, -1, 'out'], [1.75, -1], [1.9, 1, 'out'], [2.15, 1], [2.3, -0.8, 'out']), turnk = K(t, [2.3, 0], [2.5, 0.9, 'back'], [2.9, 0.9], [3.1, 0]);
        O.al({ x: 925, y: 1300, s: 1.02, turn: -0.6 + look * 0.4, lean: -0.05, sweat: 1, st: t, head: { r: look * 0.04, y: Math.abs(look) * -4 }, eyes: { x: look, y: 0.1, lid: 0.32 }, brow: { a: -9, y: -4 }, mouth: { open: 14, cv: -5, w: 44, teeth: 'grin' }, L: { x: -178, y: -458, a: -0.9 + turnk, pose: 'grip', b: -50, hold: () => O.at(-14, -4, turnk, 1, () => { O.cap([[0, 0], [-34, -4]], 9, '#d8a23a', 4); }) }, R: { x: 116, y: -190, a: 2.6, pose: 'fist' } });
      });
    } else if (t < 8.9) { // counter: hourglass, receipt, "Suckers."
      const z = K(t, [3.2, 1.2], [5.1, 1.27, 'lin'], [7.5, 1.27], [7.7, 1.55, 'out'], [8.9, 1.6, 'lin']), op = O.talk(t, [['a1', 5.3], ['a2', 7.75]]);
      cam(1240, K(t, [7.5, 640], [7.7, 690, 'out']), z, () => {
        const up = K(t, [3.4, 1160], [4.25, 820, 'back'], [4.7, 820], [4.9, HG[1], 'grav']), hold = K(t, [3.4, 0], [4.2, 1], [5, 1], [5.2, 0]);
        const rx = K(t, [4.9, [120, -200]], [5.25, [152, -430], 'back'], [7.7, [160, -440]], [8.1, [130, -360]], [8.28, [190, -520], 'out'], [8.8, [150, -330]]);
        const nod = Math.sin(t * 9) * 3 * op;
        O.al({ x: 1240, y: 1200, s: 1.1, turn: K(t, [3.2, 0], [3.6, -0.8], [4.9, -0.8], [5.2, 0.8, 'out'], [7.4, 0.7], [7.65, 0, 'out']), head: { r: K(t, [3.4, -0.06], [5, -0.05], [5.3, 0.06, 'back'], [7.5, 0.06], [7.75, -0.05, 'back']), y: nod + K(t, [3.4, 26], [4.2, 0]) }, sweat: 0.6, st: t,
          eyes: { x: K(t, [3.4, -0.8], [5, -0.9], [5.2, 0.9, 'out'], [7.4, 0.9], [7.6, 0, 'out']), y: K(t, [3.4, 0.9], [4.2, 0.2], [7.6, 0]), lid: K(t, [3.4, 0.15], [5.2, 0.3], [7.5, 0.3], [7.75, 0.48]), sq: 0 }, brow: { a: K(t, [3.4, 4], [5.2, -5], [7.7, -12]), y: K(t, [3.4, 10], [5.2, 2]), d: K(t, [5.2, 0], [5.5, 16, 'back'], [7.5, 16], [7.7, 6]) },
          mouth: { open: 6 + op * 46 + (t > 8.3 ? 24 : 0), cv: K(t, [3.4, 6], [7.6, 6], [7.8, 22]), w: t > 8.3 ? 74 : 56, teeth: t > 8.3 ? 'grin' : 'top' },
          L: { x: (HG[0] - 1240) / 1.1 + 6, y: (up - 1200) / 1.1 + 8, a: 0.2, pose: 'grip', b: -50, hold: () => O.hourglass(-2, -6, 0.618, 0, 0, { t, glow: 0.6 }) }, R: { x: rx[0], y: rx[1], a: 0.12, pose: 'grip', hold: () => { if (t > 4.9 && t < 8.27) O.receipt(4, -62, 0.06 + noise(t * 2) * 0.04, 0.95); } } });
        S.counter();
      });
      const m = clamp((t - 5.35) / 0.25) * clamp((7.55 - t) / 0.15); // memory: who he took it from
      if (m > 0) { O.boil(t); const P = O.curve(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, r = i % 2 ? 216 : 246; return [330 + Math.cos(a) * r * 1.12, 372 + Math.sin(a) * r * 0.86]; }));
        c.save(); c.translate(560, 640); c.scale(m, m); c.translate(-560, -640); for (const [x, y, r] of [[610, 590, 26], [565, 622, 15]]) O.paint(O.ell(x, y, r), '#f6ecd2', { sh: 5, dot: 0 }); O.paint(P, '#f6ecd2', { sh: 0, lw: 10 }); c.save(); c.clip(P); O.full('#8d86b8', 1);
        c.fillStyle = '#6c659a'; c.fillRect(0, 520, 800, 200);
        O.woman({ x: 300, y: 800, s: 1.12, t, eyes: { tears: 1, water: 1, lid: 0.25, y: 0.4 }, brow: 16, mc: -14, mo: 12 + noise(t * 8) * 6, head: { r: Math.sin(t * 7) * 0.03, y: Math.abs(Math.sin(t * 5)) * 5 }, L: { x: -30, y: -300, a: 0.5, pose: 'fist', habs: () => O.paint(O.curve([[-52, -350], [-8, -362], [10, -318], [-20, -286], [-60, -300]]), '#ffffff', { sh: 6, dot: 0 }) } });
        const b = K(t, [5.5, 720], [6.0, 500, 'out'], [7.4, 480]); O.arm(760, 470, b + 24, 452, 20, 54, '#e6cf86'); O.bill(b - 56, 448, -0.1, 1.05); O.hand(b, 452, -1.45, 'grip', '#eda673', 1.1); c.restore(); O.paint(P, null, { lw: 11 }); c.restore(); }
    } else if (t < FZ) { // the flip
      const r = K(t, [9.02, 0], [9.14, -0.22, 'out'], [9.52, Math.PI, 'back']), done = t > 9.52;
      cam(1070, 850, K(t, [8.9, 2.5], [9.9, 2.9, 'lin']), () => { S.counter(); const y = HG[1] - Math.sin(clamp((t - 9.05) / 0.5) * Math.PI) * 46; O.arm(1300, 1010, HG[0] + 70, y + 20, 30, 50, '#e6cf86'); O.hourglass(HG[0], y, 0.68, done ? 0 : r, done ? 1 - (t - 9.52) * 0.02 : 0, { t, flow: done, glow: 0.7 + (done ? 0.5 : 0) }); O.hand(HG[0] + 62, y, -1.2 + (done ? 0 : r * 0.25), 'grip', '#eda673', 1.2); });
    } else if (t < 10.75) { // time stops: the cold spreads out from the glass
      const z = 0.92, sx = 540 + (HG[0] - 1150) * z, sy = 760 + (HG[1] - 720) * z;
      O.cam(1150, 720, z, 0, () => { world({}); S.dust(wt, 450, 20, 1400, 1300); O.receipt(rc[0], rc[1], rc[2]); S.counter(); }); grade([sx, sy, E.io(clamp((t - FZ) / 0.6)) * 1700]);
      O.cam(1150, 720, z, 0, () => { O.rim('rgba(255,200,90,.65)'); O.al({ x: 1240, y: 1200, s: 1.1, turn: -0.7, eyes: { x: -0.9, y: 0.4, lid: 0.02, size: 1.1, pr: 10 }, brow: { y: 22 }, mouth: { open: 26, w: 30, cv: 0 }, head: { y: -10 }, L: { x: -120, y: -310, a: -0.3, pose: 'open' }, R: { x: 150, y: -330, a: 0.4, pose: 'open' } }); });
      coldCounter(1150, 720, z); O.cam(1150, 720, z, 0, () => O.hourglass(HG[0], HG[1], 0.68, 0, 0.97, { t, flow: 1, glow: 1 })); O.full('#fff4cc', Math.max(0, 1 - (t - FZ) * 7), 'screen');
    } else if (t < 11.5) { O.cam(640, 250, 2.9, 0.02, () => { world({}); S.dust(wt, 440, 60, 420, 440, 0, 40); }); grade(); }
    else if (t < 14.1) { // awe, then greed
      const g = K(t, [12.7, 0], [13.05, 1, 'back']), cb = K(t, [13.2, 0], [13.6, 1, 'back']), z = K(t, [11.5, 1.6], [14.1, 1.78, 'lin']);
      cam(1240, 700, z, () => { O.al({ x: 1240, y: 1200, s: 1.1, turn: K(t, [11.5, -0.7], [12, -0.7], [12.25, 0.7], [12.6, 0.6], [12.8, 0]), head: { r: K(t, [12, -0.05], [12.3, 0.05], [12.8, 0], [13.1, -0.06, 'back']), y: g * 10 }, eyes: { x: K(t, [11.5, -0.9], [12, -0.9], [12.2, 0.9, 'out'], [12.6, 0.9], [12.75, 0, 'out']), y: K(t, [11.5, -0.3], [12.7, 0]), lid: lerp(0.02, 0.34, g), size: lerp(1.16, 1, g), pr: lerp(9, 14, g) }, brow: { y: lerp(24, -4, g), a: lerp(5, -14, g) }, mouth: { open: lerp(30, 52, g), w: lerp(32, 88, g), cv: lerp(0, 30, g), teeth: g > 0.4 ? 'grin' : 'top', y: -8 * g },
        R: { x: 158, y: lerp(-120, -300, cb), a: 0.05, pose: 'grip', habs: () => { if (cb > 0) O.crowbar(158, lerp(-60, -320, cb), 0.18, 1.1); } } }); if (t > 13.55) O.star(1455, 700, 74 * Math.sin(clamp((t - 13.55) / 0.4) * Math.PI)); });
      coldCounter(1240, 700, z); O.cam(1240, 700, z, 0, () => O.hourglass(HG[0], HG[1], 0.68, 0, 0.93, { t, flow: 1, glow: 0.9 }));
    } else { // out the back door into the stopped night
      const x = K(t, [14.1, 1150], [16.2, 1720, 'lin'], [17.4, 2010, 'lin']), cx = K(t, [14.1, 1230], [16.6, 1720]), s = K(t, [16.2, 1.02], [17.4, 0.86, 'lin']), open = K(t, [15.9, 0], [16.3, 1, 'out']);
      O.cam(cx, 800, 0.98, 0, () => { world({ back: open }); S.dust(wt, cx - 700, 100, 1400, 1300); O.receipt(rc[0], rc[1], rc[2]); S.counter(); }); grade();
      O.cam(cx, 800, 0.98, 0, () => { O.boil(t); O.rim('rgba(255,200,90,.65)'); O.al({ x, y: K(t, [16.2, 1310], [17.4, 1235, 'lin']), s, walk: t * 1.15, lean: 0.07, turn: 0.9, head: { r: Math.sin(t * 14) * 0.03 }, eyes: { x: 0.8, lid: 0.35 }, brow: { a: -13, y: -3 }, mouth: { open: 34, w: 74, cv: 24, teeth: 'grin' }, L: { x: -96 + Math.sin(t * 7.2) * 20, y: -230, a: 0, pose: 'grip', habs: () => O.hourglass(-96 + Math.sin(t * 7.2) * 20, -250, 0.5, 0.1, 0.86, { t, flow: 1, glow: 0.8 }) }, R: { x: 140, y: -330 + Math.sin(t * 7.2) * 14, a: 0.3, pose: 'grip', habs: () => O.crowbar(150, -370, 0.55 + Math.sin(t * 7.2) * 0.08, 1) } }); O.rim(null); });
    }
    O.vignette(540, 720, 380, 1220, fz ? '#0a1440' : '#2a0a1c', 0.9);
  });
})();
