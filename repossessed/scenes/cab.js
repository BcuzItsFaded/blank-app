(function () {
  const O = window.OT, R = O.repo, { K, clamp, lerp, noise, hash, TAU, INK } = O;
  const F = (P, col) => { const c = O.ctx(); c.fillStyle = col; c.fill(P); };
  /* the towed hearse seen from the front, centred, 600 wide */
  const hearseFront = (x, y, s, door) => O.at(x, y, 0, s, () => {
    for (const q of [-1, 1]) O.paint(O.rect(q * 232 - 36, 60, 72, 120), '#141018', { sh: 8 });
    if (door > 0) { O.paint(O.poly([[232, -250], [296, -240], [304, 60], [240, 74]]), '#0a2a14', { sh: 0 }); O.glow(270, -90, 210, '#3cff6a', 0.9 * clamp(door * 3)); }
    O.paint(O.curve([[-222, -270], [-120, -322], [0, -330], [120, -322], [222, -270], [256, -60], [300, 0], [306, 120], [0, 136], [-306, 120], [-300, 0], [-256, -60]]), '#231d2e', { sh: 30, lw: 9 });
    O.paint(O.poly([[-206, -258], [206, -258], [236, -78], [-236, -78]], true, 0.6), '#2c3c66', { sh: 16, lw: 8 }); O.ln([[-170, -110], [-90, -230]], 9, 'rgba(255,255,255,.28)', 0); O.ln([[-110, -100], [-60, -170]], 6, 'rgba(255,255,255,.22)', 0);
    O.paint(O.rect(-120, -4, 240, 96, 0.5), '#8b97ad', { sh: 14 }); for (let i = 0; i < 9; i++) O.ln([[-102 + i * 25.5, 4], [-102 + i * 25.5, 84]], 8, '#2a2c44', 0);
    for (const q of [-1, 1]) O.paint(O.ell(q * 205, 40, 46, 40), '#8fa0b8', { sh: 10 }); O.paint(O.rect(-310, 110, 620, 40, 0.6), '#cfd6e2', { sh: 12 }); O.cap([[0, -36], [0, -12]], 12, '#cfd6e2', 4);
    if (door > 0) { const w = door * 190; O.paint(O.poly([[232, -250], [232 + w, -292 - door * 30], [250 + w, 96 + door * 20], [240, 74]], true, 0.6), '#231d2e', { sh: 14, lw: 9 }); O.paint(O.poly([[240 + w * 0.15, -228], [222 + w * 0.9, -262 - door * 24], [232 + w * 0.92, -80], [246 + w * 0.15, -78]], true, 0.4), '#2c3c66', { sh: 6, dot: 0 });
      if (door > 0.2) for (let i = 0; i < 4; i++) O.cap([[282, -110 + i * 34], [248, -118 + i * 34], [224, -104 + i * 34]], 15, '#e9dfbe', 5); }
  });
  /* the street sliding away behind the truck */
  const behind = (t, x, y, w, h, door, hs) => { const c = O.ctx(); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const hz = y + h * 0.36, mx = x + w / 2; const g = c.createLinearGradient(0, y, 0, hz); g.addColorStop(0, '#10143a'); g.addColorStop(1, '#343a74'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#181a34'; c.fillRect(x, hz, w, y + h - hz); c.fillStyle = '#2c2a54'; for (let i = 0; i < 10; i++) { const bw = w * (0.08 + hash(i) * 0.05), bx = i < 5 ? x + i * bw * 0.9 : x + w - (i - 4) * bw * 0.9, bh = h * (0.14 + hash(i + 4) * 0.2) * (i % 5 === 4 ? 0.4 : 1); c.fillRect(bx, hz - bh, bw, bh); }
    for (let i = 0; i < 6; i++) { const k = 1 - ((t * 0.5 + i / 6) % 1), d = k * k; for (const q of [-1, 1]) { const px = mx + q * (w * 0.04 + d * w * 0.62), py = hz + d * (y + h - hz); c.fillStyle = '#e8d9a0'; c.fillRect(mx + q * d * 6 - 3 - d * 8, py, 6 + d * 16, 6 + d * 26); c.strokeStyle = '#0e1020'; c.lineWidth = 3 + d * 12; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 30 - d * h * 0.7); c.stroke(); O.glow(px, py - 30 - d * h * 0.7, 18 + d * 90, '#e0a840', 0.9); } }
    hearseFront(mx, y + h * 0.66 + noise(t * 9, 4) * 7, hs, door);
    for (let i = 0; i < 26; i++) { const k = (t * 2.1 + hash(i)) % 1; c.strokeStyle = 'rgba(200,225,255,.3)'; c.lineWidth = 3; const px = x + hash(i + 3) * w, py = y + k * h; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 6, py + 34); c.stroke(); }
    c.restore(); };
  const mirror = (x, y, w, h, inside) => { O.cap([[x + w / 2, y - 120], [x + w / 2, y + 6]], 22, '#3a3d5c', 7); const P = new Path2D(); P.roundRect(x - 22, y - 22, w + 44, h + 44, 80); O.paint(P, '#3a3d5c', { sh: 16, lw: 9 }); const I = new Path2D(); I.roundRect(x, y, w, h, 62); const c = O.ctx(); c.save(); c.clip(I); inside(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(O.poly([[x + w * 0.1, y], [x + w * 0.24, y], [x + w * 0.06, y + h], [x - w * 0.08, y + h]], true, 0)); c.restore(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(I); };
  const radio = (x, y, s, t, live, hot) => O.at(x, y, 0, s, () => { const c = O.ctx(); O.paint(O.rect(-230, -110, 460, 220, 0.8), '#8a4a2a', { sh: 20 }); O.paint(O.rect(-208, -88, 416, 108, 0.5), hot ? '#3a0a10' : '#f4e2a8', { sh: 8, dot: 0 }); if (live) O.glow(0, -34, 300, hot ? '#ff2a1a' : '#ffd060', 0.8);
    for (let i = 0; i <= 20; i++) O.ln([[-184 + i * 18.4, -76], [-184 + i * 18.4, i % 5 ? -62 : -52]], 3, hot ? '#ff8a70' : '#4a3018', 0); if (!hot) ['88', '94', '100', '106'].forEach((s2, i) => O.text(s2, -150 + i * 100, -28, 30, '#4a3018', { lw: 0 }));
    if (live) { c.strokeStyle = hot ? '#ffb0a0' : '#2a5a8a'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 60; i++) { const px = -192 + i * 6.4, a = hot ? 6 + O.talk(t, [['v1', 9.7]]) * 44 : 7 + hash(i + Math.floor(t * 24) * 61) * 16; c[i ? 'lineTo' : 'moveTo'](px, -24 + Math.sin(i * 1.7 + t * 40) * a * (hot ? Math.sin((i / 60) * Math.PI) : 1)); } c.stroke(); }
    const nx = K(t, [8.9, -130], [9.3, 90, 'out'], [9.55, -20, 'out']); if (!hot) O.ln([[nx, -86], [nx, 16]], 6, '#c4152c', 0); for (const q of [-1, 1]) { O.at(q * 150, 66, q < 0 ? K(t, [8.8, -0.8], [9.0, 0.9, 'out']) : K(t, [9.1, 0.3], [9.4, -1.1, 'out']), 1, () => { O.paint(O.ell(0, 0, 32), '#cfd6e2', { sh: 8 }); O.ln([[0, 0], [0, -26]], 6, INK, 0); }); } for (let i = 0; i < 9; i++) O.ln([[-76 + i * 19, 46], [-76 + i * 19, 88]], 7, '#3a1c10', 0); });
  const interior = () => { const c = O.ctx(); O.paint(O.rect(-40, -40, 1160, 2000, 0), '#3a2c34', { sh: 0, lw: 0 }); for (let i = 0; i < 12; i++) O.ln([[-30, 150 + i * 90], [1110, 156 + i * 90]], 4, '#2a1e26', 0.6); O.paint(O.poly([[-40, -40], [1120, -40], [1120, 150], [-40, 150]]), '#2a2030', { sh: 0 }); };
  const wipers = (t) => { const c = O.ctx(), a = Math.abs(((t / 1.3) % 1) * 2 - 1), e = O.E.io(a); c.save(); for (const [px, sx] of [[200, 1], [740, 1]]) { const ang = lerp(-2.95, -1.0, e); O.cap([[px, 1500], [px + Math.cos(ang) * 620, 1500 + Math.sin(ang) * 620]], 15, '#14101c', 4); O.cap([[px + Math.cos(ang) * 300, 1500 + Math.sin(ang) * 300], [px + Math.cos(ang) * 880, 1500 + Math.sin(ang) * 880]], 24, '#14101c', 4); } c.restore(); };
  const glass = (t) => { const c = O.ctx(); c.save(); for (let i = 0; i < 90; i++) { const born = (t * 0.55 + hash(i)) % 1, x = hash(i + 11 + Math.floor(t * 0.55 + hash(i)) * 7) * 1080, y = hash(i + 23) * 1500 + born * 40, r = 4 + hash(i + 5) * 9; c.fillStyle = `rgba(190,220,255,${0.3 * (1 - born)})`; c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255,255,255,${0.6 * (1 - born)})`; c.fillRect(x - r * 0.4, y - r * 0.6, 3, 3); } c.restore(); };
  /* Earl at the wheel, front view */
  const driver = (t, p) => { R.earl({ x: 540, y: 1650 + (p.dy || 0), s: p.s || 1.3, nolegs: 1, pt: t, ...p, L: p.L || { x: -186, y: -262, a: 0.5, pose: 'grip', b: -20 }, R: p.R || { x: 186, y: -262, a: -0.5, pose: 'grip', b: 20 } }); const c = O.ctx(); c.lineWidth = 66; c.strokeStyle = INK; c.beginPath(); c.arc(540, 1640 + (p.dy || 0) * 0.4, 370, Math.PI, TAU); c.stroke(); c.lineWidth = 48; c.strokeStyle = '#2c2434'; c.stroke(); O.paint(O.rect(-30, 1540, 1140, 420, 0.6), '#5a3a34', { sh: 24 }); };

  O.mount('cab', 'cab-cv', 14.2, (t, c) => {
    const bump = noise(t * 11, 6) * 4;
    const set = (z, fy, body) => O.cam(540, fy, z, 0, () => body());
    const face = (p, z = 1, fy = 760, door = 0) => set(z, fy, () => { interior(); behind(t, 160, 330, 760, 390, door, 0.5); c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(160, 330, 760, 390); O.boil(t); O.rim('rgba(255,200,120,.45)'); driver(t, p); O.rim(null); mirror(350, 150, 380, 130, () => behind(t, 350, 150, 380, 130, door, 0.17)); });
    const op = O.talk(t, [['e3', 7.3]]);

    if (t < 3.4) {
      const up = K(t, [2.3, 0], [2.55, 1, 'out']);
      face({ head: { y: bump + Math.sin(t * 6) * 3 * (1 - up), r: Math.sin(t * 3) * 0.04 * (1 - up) }, eyes: { x: 0, y: -up, lid: lerp(0.34, 0.18, up) }, brow: { y: up * 12, d: up * 8 }, mouth: { open: 6 + Math.max(0, Math.sin(t * 7)) * 8, cv: lerp(16, 0, up), teeth: 'top' } }, K(t, [0, 1.0], [2.5, 1.02], [3.4, 1.9, 'in']), K(t, [0, 760], [2.5, 760], [3.4, 250, 'in']));
    } else if (t < 6.0) { // the mirror
      const door = K(t, [4.1, 0], [4.35, 0.08], [4.8, 0.09], [5.5, 0.4, 'out']);
      set(K(t, [3.4, 1.0], [6.0, 1.1, 'lin']), 760, () => { interior(); mirror(70, 330, 940, 760, () => behind(t, 70, 330, 940, 760, door, 1.02)); });
    } else if (t < 8.6) { // squint, then that laugh
      const la = t > 7.3;
      face({ head: { r: K(t, [6.1, 0], [6.5, -0.09], [7.2, -0.09], [7.4, 0.05, 'back']), y: bump - op * 14 }, turn: K(t, [6.1, 0], [6.5, 0.25]), eyes: { x: K(t, [6.0, 0], [6.3, -0.2]), y: K(t, [6.0, -0.9], [7.1, -0.9], [7.3, 0]), lid: la ? 0.14 : K(t, [6.1, 0.2], [6.5, 0.6]), sq: la ? 0 : 0.14 }, brow: { a: la ? 10 : -10, y: la ? 8 : -4, d: la ? 0 : 18 }, mouth: { open: la ? 14 + op * 36 : 3, w: la ? 62 : 36, cv: la ? 8 : -6, teeth: 'grin' }, sweat: la ? 1 : 0.4, st: t, pale: K(t, [7.3, 0], [8.6, 0.2]) }, K(t, [6.0, 1.3], [7.2, 1.45, 'lin'], [7.35, 1.15, 'out']), K(t, [6.0, 830], [7.35, 800]));
    } else if (t < 11.0) { // the radio
      const hot = t > 9.65, k = K(t, [8.6, 0], [8.9, 1, 'out'], [9.3, 1], [9.65, 0]);
      set(hot ? K(t, [9.65, 1.15], [11.0, 1.32, 'lin']) : 1.0, 760, () => { const sh = hot ? O.shake(t, 9.7, 0.5, 14) : [0, 0]; interior(); radio(540 + sh[0], 720 + sh[1], 1.95, t, t > 8.95, hot); O.boil(t); if (k > 0) { O.arm(1200, 1500, 900 + (1 - k) * 220, 920 + (1 - k) * 260, 40, 100, '#4f6a4a'); O.hand(862 + (1 - k) * 220, 880 + (1 - k) * 260, -0.75, 'grip', '#e3a57a', 2.1); }
          if (!hot && t > 9.0) for (let i = 0; i < 3; i++) O.text('KSSHHT', 260 + i * 270, 360 + (i % 2) * 90 + noise(t * 30, i) * 9, 66, '#bfe8ff', { rot: -0.15 + i * 0.14 }); });
      if (hot) O.full('#ff1a10', 0.08 + O.talk(t, [['v1', 9.7]]) * 0.2, 'screen');
    } else if (t < 12.4) { // it sinks in
      const k = K(t, [11.0, 0], [11.4, 1, 'out']), j = noise(t * 26, 2) * 4;
      face({ head: { x: j, y: bump }, pale: 0.2 + k * 0.8, sweat: 1.6, st: t * 1.4, eyes: { x: K(t, [11.6, 0], [11.75, 0.9, 'out'], [12.1, 0.9], [12.3, -0.9, 'out']), y: 0.3, lid: 0.02, size: 1.14, pr: 8 }, brow: { y: 24, a: 10 }, mouth: { open: 30 + j, w: 56, cv: -12, teeth: 'grin' }, pick: t < 11.7, capY: -k * 14 }, K(t, [11.0, 1.35], [12.4, 1.7, 'lin']), 800);
      O.full('#ff1a10', 0.1, 'screen');
    } else if (t < 13.2) { // brakes
      const u = t - 12.4, sh = O.shake(t, 12.4, 0.8, 30), lurch = O.E.out(clamp(u / 0.2)) - O.E.io(clamp((u - 0.45) / 0.35)) * 0.6;
      set(1.08, 790, () => { c.save(); c.translate(sh[0], sh[1]); interior(); behind(t, 160, 330, 760, 390, 0, 0.55); c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(160, 330, 760, 390); O.boil(t); driver(t, { dy: lurch * 130, s: 1.3 + lurch * 0.16, pale: 1, sweat: 2, st: t * 3, head: { r: -lurch * 0.14, y: lurch * 40 }, eyes: { size: 1.2, pr: 7, lid: 0 }, brow: { y: 28, a: 12 }, mouth: { open: 80, w: 70, cv: -8, teeth: 'grin' }, pick: false, capY: -lurch * 110, capR: lurch * 0.5 }); mirror(350 + noise(t * 30) * 30, 150, 380, 130, () => behind(t, 350, 150, 380, 130, 0, 0.17)); c.restore(); });
      O.text('SCREEEECH!', 540, 250 + noise(t * 40) * 10, 150, '#ffd23a', { rot: -0.07 });
    } else { // rubber on wet road
      const u = t - 13.2, x = lerp(260, 620, O.E.out(clamp(u / 0.8)));
      O.cam(540, 760, 1, -0.03, () => { R.alley(); c.fillStyle = 'rgba(10,8,30,.5)'; c.fillRect(-600, -400, 2400, 2200); O.boil(t); for (let i = 0; i < 14; i++) { const d = i / 14; O.ln([[x - 150 - d * 420, 1192 + (i % 3) * 9], [x - 250 - d * 460, 1192 + (i % 3) * 9]], 24 * (1 - d) + 3, '#08060e'); }
          O.at(x, 930, 0, 1, () => { O.paint(O.curve([[-330, 100], [-320, -190], [-120, -330], [160, -320], [330, -170], [340, 100], [250, 100], [200, -80], [0, -150], [-200, -80], [-250, 100]]), '#d9902a', { sh: 30, lw: 10 }); O.paint(O.ell(0, 70, 196, 196, 0, 22), '#1b1822', { sh: 26, lw: 10 }); O.paint(O.ell(0, 70, 96, 96, 0, 18), '#aab6c4', { sh: 16 }); for (let i = 0; i < 6; i++) F(O.ell(Math.cos(i * 1.047 + 0.4) * 56, 70 + Math.sin(i * 1.047 + 0.4) * 56, 14), INK); O.paint(O.rect(286, -70, 40, 90, 0.3), '#ff3a30', { sh: 0 }); O.glow(306, -25, 210, '#ff2010', 1); });
          for (let i = 0; i < 22; i++) { const q = (u * 2.4 + hash(i)) % 1; O.glow(x - 190 - q * 380, 1160 - q * 250 * hash(i + 4), 40 + q * 150, '#9aa4c0', 0.7 * (1 - q)); } });
    }
    if (!(t >= 3.4 && t < 6.0) && !(t >= 8.6 && t < 11.0) && t < 13.2) { c.setTransform(1, 0, 0, 1, 0, 0); glass(t); wipers(t); }
    if (t >= 13.2) R.rain(t, 1, -0.16, 1200);
    O.vignette(540, 720, 420, 1250, t > 9.65 && t < 13.2 ? '#2a0408' : '#0a0e30', 0.85); O.full('#000000', K(t, [0, 0.8], [0.35, 0]));
  });
})();
