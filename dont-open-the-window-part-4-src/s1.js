
  const KS = 1.2, JS = .82, MS4 = 1.3, MOS = 1.35, DS = 1.4, GY = 790;
  const topY = (c, fy) => fy - c.ht - 12;
  const dupIn = (wn, name, s, dir = 1) => { const c = M4(name, wn.in, wn.x + wn.w / 2, wn.y + wn.h * .42 + 152 * 1.12 * s, s, dir, { shadow: false }); calm(c, 0); hollow(c, 0); grinOn(c, 0); return c; };

  /* ============ 1 — THE NIGHTMARE ISN'T OVER ============ */
  {
    const { S, pan, cam, w, ov } = lay4(1);
    const Y = yard4(w, 'y41', 'night');
    const nh = [house4(w, 2330, 712, 1.2, '#6a5a58', '#2a2224'), house4(w, 2800, 712, 1.2, '#5a6470', '#22262c'), house4(w, 3250, 712, 1.2, '#706050', '#2a2420')];
    // duplicate family in the four upstairs windows
    const dj = dupIn(Y.hw[0], 'julian', .62, 1), dk = dupIn(Y.hw[1], 'kevin', .82, 1), dm = dupIn(Y.hw[2], 'mom', .86, -1), dd = dupIn(Y.hw[3], 'dad', .86, -1); jul2(dj);
    Y.hw.forEach((wn, i) => { tl.set([wn.in, wn.lit], { opacity: 0 }, 0); const t = .5 + i * .55; tl.to(wn.sash, { y: -wn.h * .48, duration: 1.1, ease: 'power1.inOut' }, t).to([wn.in, wn.lit], { opacity: 1, duration: .5 }, t + .2); });
    breathe4([dk, dd], 2, 12); tl.fromTo([headOf(dk), headOf(dj)], { rotation: -6 }, { rotation: 8, duration: 1.4, yoyo: true, repeat: 6, ease: 'sine.inOut', transformOrigin: '50% 90%', immediateRender: false }, 2.2);
    // the brothers in the yard
    const kev = M4('kevin', w, 420, GY, KS, -1), jul = jul2(M4('julian', w, 520, GY, JS, -1));
    scare(kev, 0); scare(jul, 0); blinks([kev, jul], .4, 16); breathe4([kev, jul], 0, 11);
    tl.set(jul.armR, { rotation: -60, transformOrigin: TOP }, 0); tl.fromTo([kev.bob, jul.bob], { y: 0 }, { y: 3, duration: .16, yoyo: true, repeat: 30, ease: 'sine.inOut', immediateRender: false }, 4);
    tl.set(pan, { x: 600 }, 0); zoomTo(cam, 0, 8, 1, 1.12, 600, 420, 'sine.inOut');
    // the mother beckons
    const mArm = dm.armR; tl.fromTo(mArm, { rotation: -120 }, { rotation: -70, duration: .45, yoyo: true, repeat: 9, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, L('1a'));
    nod4(dm, '1a', 7); say(ov, "Come inside, sweetheart.\nIt's cold.", 640, 250, '1a', { ...EVIL, size: 34, dy: 30 });
    talk(kev, '1b', true); gest4(kev, '1b', 'R', -60, -90); say(ov, "Where's our real mom?!", 1060, 470, '1b', { size: 38, fill: '#ef4444' });
    nod4(dm, '1c', 4); say(ov, 'Right here.', 640, 250, '1c', { ...EVIL, size: 40, dy: 30 });
    scare(kev, E('1b') + .1);
    // neck bends with a crack
    const cT = E('1c') + .15; zoomTo(cam, cT - .1, .25, 1.12, 2.3, 600, 420, 'power3.out');
    tl.to(headOf(dm), { keyframes: { rotation: [0, 14, 10, 38, 34, 62] }, duration: .7, ease: 'none', transformOrigin: '50% 95%' }, cT);
    sfx(ov, 'CRACK', 1000, 300, cT + .05, { size: 110, fill: '#e8e0d0', stroke: '#200', hold: .6 }); sfx(ov, 'crk', 420, 520, cT + .5, { size: 60, fill: '#e8e0d0', stroke: '#200', hold: .4 });
    zoomTo(cam, cT + 1.3, .35, 2.3, 1, 600, 420, 'power2.inOut');
    // Kevin grabs Julian and runs for the street
    const rT = cT + 1.7; turn4(kev, 1, rT); turn4(jul, 1, rT); tl.set(kev.armL, { rotation: 60, transformOrigin: TOP }, rT);
    run(kev, rT + .1, 4.6); run(jul, rT + .1, 4.6); tl.to(kev.pos, { x: 1900, duration: 4.6, ease: 'power1.inOut' }, rT + .1).to(jul.pos, { x: 1820, duration: 4.6, ease: 'power1.inOut' }, rT + .1);
    tl.to(pan, { x: -1100, duration: 4.8, ease: 'power1.inOut' }, rT);
    const sT = rT + 4.75; rest(kev, sT); rest(jul, sT); hop4(kev, sT, 14);
    // the neighbours, standing perfectly still, facing their houses
    const nb = [['nA', 2240, 790, 1.25], ['nB', 2400, 790, 1.3], ['nC', 2560, 790, 1.2], ['nD', 2720, 790, 1.25], ['nC', 2320, 745, .9], ['nA', 2480, 745, .95], ['nD', 2640, 745, .9], ['nB', 2900, 745, .95], ['nA', 3050, 790, 1.2]];
    const nbs = nb.map(([n, x, y, s]) => { const c = M4(n, w, x, y, s, 1, { shadow: false }); calm(c, 0); return c; });
    nbs.sort((a, b) => 0);
    nbs.forEach((c, i) => { const t = sT + .6 + i * .32; turn4(c, -1, t); hollow(c, t); grinOn(c, t + .5); tl.fromTo(headOf(c), { rotation: 0 }, { rotation: -14, duration: .08, yoyo: true, repeat: 1, ease: 'none', transformOrigin: '50% 90%', immediateRender: false }, t); });
    sfx(ov, 'tk', 1250, 480, sT + .6, { size: 44, fill: '#cfd6e6', stroke: '#0a0a10', hold: .3 }); sfx(ov, 'tk', 1500, 470, sT + 1.3, { size: 44, fill: '#cfd6e6', stroke: '#0a0a10', hold: .3 });
    scare(kev, sT + .7); scare(jul, sT + .7); tl.set(jul.armR, { rotation: -150, transformOrigin: TOP }, sT + 1.2).set(jul.armL, { rotation: -150, transformOrigin: TOP }, sT + 1.2);
    talk(jul, '1d', false); say(ov, 'Kevin... scared.', 720, 560, '1d', { size: 36 });
    turn4(kev, -1, L('1e') - .2); tl.to(kev.armR, { rotation: -85, duration: .3, transformOrigin: TOP }, L('1e')); talk(kev, '1e', false); say(ov, "Don't look at them.", 830, 470, '1e', { size: 36 });
    // hundreds of windows unlocking
    const uT = E('1e') + .6;
    nh.forEach((h, i) => { h.nw.forEach((r, j) => { const t = uT + (i * 2 + j) * .18; tl.to(r, { fill: '#ffd890', duration: .1 }, t); tl.to(h.ns[j], { y: -30, duration: .25 }, t); }); });
    Y.hw.forEach((wn, i) => tl.to(wn.lit, { opacity: .4, duration: .05, yoyo: true, repeat: 3 }, uT + i * .2));
    ['click', 'click', 'clk', 'click', 'clk-clk', 'click'].forEach((t, i) => sfx(ov, t, [200, 520, 900, 1250, 1450, 700][i], [180, 320, 140, 260, 380, 420][i], uT + i * .22, { size: 46, fill: '#fff', stroke: '#0a0a10', hold: .5, rot: i % 2 ? 7 : -7 }));
    zoomTo(cam, uT, Sn(2) - uT, 1, 1.12, 800, 600, 'sine.in');
    fadeX(Sn(2));
  }

  /* ============ 2 — THE MAN RETURNS ============ */
  {
    const { S, pan, cam, w, ov } = lay4(2);
    nightSky4(w, 'ns42', -200, 2000);
    [[200, '#5a5048', '#22201e'], [620, '#4a5060', '#1e2028'], [1040, '#605048', '#261e1c'], [1460, '#504858', '#201c24']].forEach(([x, c, r]) => { const h = house4(w, x, 600, .9, c, r); h.nw.forEach(e => e.setAttribute('fill', '#3a2a14')); });
    html(w, `<rect x="-200" y="600" width="2000" height="40" fill="#2a3a2a"/><rect x="-200" y="636" width="2000" height="34" fill="#6a6a6e"/><rect x="-200" y="670" width="2000" height="300" fill="#2a2a30"/><path d="M-200 790 H1800" stroke="#d8c060" stroke-width="6" stroke-dasharray="60 50" opacity=".6"/>`);
    // tiny neighbours standing in their yards
    [[120, .55], [330, .5], [700, .55], [1180, .5], [1520, .55]].forEach(([x, s], i) => { const c = M4(['nA', 'nB', 'nC', 'nD'][i % 4], w, x, 640, s, i % 2 ? 1 : -1, { shadow: false }); calm(c, 0); hollow(c, 0); grinOn(c, 0); });
    const l1 = lamp4(w, 230, 680, 430), l2 = lamp4(w, 1330, 680, 430);
    const nbr = M4('nB', w, 1420, 690, .95, -1, { shadow: false }); calm(nbr, 0); tl.set(nbr.shadow, { opacity: 0 }, 0);
    const hyd = html(w, `<g transform="translate(1250,690)"><ellipse cx="40" cy="2" rx="46" ry="8" fill="#000" opacity=".5" transform="skewX(-30)"/><rect x="-12" y="-50" width="24" height="50" rx="6" fill="#c0392b"/><rect x="-18" y="-56" width="36" height="12" rx="4" fill="#a02a20"/></g>`);
    const kev = M4('kevin', w, 1750, 760, KS, -1), jul = jul2(M4('julian', w, 1700, 700, JS, -1)); scare(kev, S); scare(jul, S);
    const man = M4('manT', w, -150, 760, MS4, 1, { hold: HOLDSTONE }); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S);
    // Kevin carries Julian behind the parked car
    tl.set(jul.root, { rotation: -20, transformOrigin: '50% 100%' }, S).set([jul.legL, jul.legR], { rotation: 30, transformOrigin: TOP }, S).set([kev.armR, kev.armL], { rotation: -70, transformOrigin: TOP }, S);
    run(kev, S + .1, 2.9); tl.to(kev.pos, { x: 900, duration: 2.9, ease: 'none' }, S + .1).to(jul.pos, { x: 850, duration: 2.9, ease: 'none' }, S + .1);
    tl.fromTo(jul.pos, { y: 700 }, { y: 690, duration: .11, yoyo: true, repeat: 25, ease: 'sine.inOut', immediateRender: false }, S + .1);
    const dT = S + 3.1; rest(kev, dT); tl.to(jul.pos, { x: 800, y: 760, duration: .35 }, dT).to(jul.root, { rotation: 0, duration: .3 }, dT).to([jul.legL, jul.legR], { rotation: 0, duration: .3 }, dT).to([kev.armR, kev.armL], { rotation: 0, duration: .3, transformOrigin: TOP }, dT);
    tl.to([kev.root, jul.root], { scaleY: .86, duration: .3, transformOrigin: '50% 100%' }, dT + .3);
    const car = car4(w, 800, 800, 1.25, '#4a5e7a');
    turn4(kev, 1, dT + .9); turn4(jul, 1, dT + .9);
    // street lights flicker
    flick4(l1.lg, S + 2, 2.2, .05); flick4(l2.lg, S + 2.6, 2.4, .05); flick4(l1.lg, L('2g') - 1, 1.2, .1); flick4(l2.lg, L('2i') + 1, 1.6, .1);
    // a hand on the shoulder
    tl.to(man.pos, { x: 760, duration: 1.4, ease: 'power1.out' }, L('2a') - 1.6); walk(man, L('2a') - 1.6, 1.4, .22, 22); rest(man, L('2a') - .2);
    tl.to(man.armL, { rotation: -80, duration: .25, transformOrigin: TOP }, L('2a') - .3);
    turn4(kev, -1, L('2a')); hop4(kev, L('2a'), 50); talk(kev, '2a', false); say(ov, 'AHH!', 900, 470, '2a', { size: 70, fill: '#ef4444' }); shake(w, L('2a'), 6, .3);
    tl.to(kev.root, { scaleY: 1, duration: .2, transformOrigin: '50% 100%' }, L('2a') + .1);
    talk(man, '2b', false); tl.to(man.armL, { rotation: 0, duration: .3, transformOrigin: TOP }, L('2b')); say(ov, "Quiet! It's me!", 640, 450, '2b', { ...MANB, size: 38 });
    calm(kev, E('2b') + .3); tl.set(kev.sweat, { opacity: .9 }, E('2b') + .3);
    talk(kev, '2c', true); gest4(kev, '2c', 'R', -50, -80); say(ov, 'How did you escape?!', 900, 480, '2c', { size: 36 });
    talk(man, '2d', false); gest4(man, '2d', 'R', -40, -60); say(ov, 'The doorway stayed\nopen long enough.', 620, 450, '2d', { ...MANB, size: 34 });
    talk(kev, '2e', true); scare(kev, L('2e')); gest4(kev, '2e', 'L', 60, 90); say(ov, 'They took everybody!', 900, 480, '2e', { size: 36, fill: '#ef4444' });
    calm(man, L('2f')); talk(man, '2f', false); tl.to(man.armR, { rotation: -95, duration: .3, transformOrigin: TOP }, L('2f') + .8); say(ov, 'Not everybody.\nLook carefully.', 620, 450, '2f', { ...MANB, size: 34 });
    turn4(kev, 1, L('2f') + .9);
    // zoom to the neighbour under the street light: no shadow
    const zT = L('2f') + 1.6; zoomTo(cam, zT, 1.3, 1, 2.6, 1460, 600, 'power2.inOut'); zoomTo(cam, L('2g') + .3, 1, 2.6, 1, 1460, 600, 'power2.inOut');
    const ring = html(w, `<ellipse cx="1420" cy="694" rx="60" ry="10" fill="none" stroke="#ff6a6a" stroke-width="3" stroke-dasharray="8 8" opacity="0"/>`).firstChild; pulse4(ring, zT + 1.3, zT + 3.6, 0, .9, .35); tl.set(ring, { opacity: 0 }, zT + 3.8);
    tl.to(headOf(nbr), { rotation: -12, duration: 1.2, ease: 'sine.inOut', transformOrigin: '50% 90%' }, zT + 1.6); hollow(nbr, zT + 2.4); grinOn(nbr, zT + 2.6);
    tl.set(man.armR, { rotation: 0, transformOrigin: TOP }, L('2g'));
    talk(man, '2g', false); say(ov, "You're not home.\nNot completely.", 620, 450, '2g', { ...MANB, size: 34, t: L('2g') + .9, d: D('2g') - .9 });
    turn4(kev, -1, L('2h') - .2); talk(kev, '2h', false); say(ov, 'What do you mean?', 900, 480, '2h', { size: 36 });
    talk(man, '2i', false); gest4(man, '2i', 'R', -45, -75); say(ov, "We're standing between both worlds.\nThey're trying to pull yours into theirs.", 640, 450, '2i', { ...MANB, size: 32 });
    // the other world bleeds through
    const ow = html(w, `<g opacity="0"></g>`).firstChild; html(ow, `<rect x="-200" y="-100" width="2000" height="1000" fill="#5a6058" opacity=".55"/>`); const ta = html(ow, ''); gsap.set(ta, { x: 800, y: 300 }); townArt(ta, 1800, 900, { sky1: '#3a3e3a', sky2: '#7a8078' }); tl.set(ta, { opacity: .5 }, 0);
    [0, 1.6, 3.2].forEach(d => tl.to(ow, { keyframes: { opacity: [0, .7, .2, .8, 0] }, duration: .7, ease: 'none' }, L('2i') + .6 + d));
    quake(w, L('2i') + 2.2, .5, 5); blinks([kev, man], S + 6, Sn(3) - 1); breathe4([man], S + 6, Sn(3));
    fadeX(Sn(3));
  }

  /* ============ 3 — THE TRUTH ============ */
  {
    const { S, pan, cam, w, ov } = lay4(3);
    const G = garage4(w, 'g43'); swingBulb(G.bulb, S, Sn(4));
    const st = stoneAt(w, 900, 552, 1); tl.set(st, { opacity: 0 }, 0);
    const man = M4('manT', w, 1700, GY, MS4, -1, { hold: HOLDSTONE }), kev = M4('kevin', w, 1820, GY, KS, -1), jul = jul2(M4('julian', w, 1900, GY, JS, -1));
    calm(man, S); scare(kev, S); calm(jul, S); tl.set(jul.sweat, { opacity: .9 }, S);
    walk(man, S + .1, 2.2, .2, 24); walk(kev, S + .4, 2.2, .2, 24); walk(jul, S + .5, 2.2, .18, 24);
    tl.to(man.pos, { x: 900, duration: 2.2, ease: 'power1.out' }, S + .1).to(kev.pos, { x: 1180, duration: 2.2, ease: 'power1.out' }, S + .4).to(jul.pos, { x: 1290, duration: 2.2, ease: 'power1.out' }, S + .5);
    rest(man, S + 2.3); rest(kev, S + 2.6); rest(jul, S + 2.7);
    tl.to(man.armR, { rotation: -60, duration: .3, transformOrigin: TOP }, S + 2.0); tl.set(man.armR.querySelector('.stoneH'), { opacity: 0 }, S + 2.4).set(st, { opacity: 1 }, S + 2.4).to(man.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, S + 2.5);
    pulse4(st.querySelector('.sg'), S + 2.5, Sn(4), .1, .7, .8);
    turn4(man, 1, S + 2.6); blinks([man, kev, jul], S + 3, Sn(4)); breathe4([man, kev, jul], S + 3, Sn(4));
    zoomTo(cam, S + 2.4, 3, 1, 1.25, 1000, 600, 'sine.inOut');
    talk(man, '3a', false); gest4(man, '3a', 'R', -30, -55); say(ov, 'Seventeen years ago, I opened that same window.\nI thought something outside needed help.', 880, 360, '3a', { ...MANB, size: 32, d: 2.9 });
    // ---- flashback (sepia) ----
    const fA = L('3a') + 2.6, fB = E('3b') + .1, fb = html(ov, '<g opacity="0"></g>').firstChild;
    tl.to(fb, { keyframes: { opacity: [0, 1, .4, 1] }, duration: .5, ease: 'none' }, fA).set(fb, { opacity: 0 }, fB);
    const fw = html(fb, ''); const B = bedroom4(fw, 'fb43'); html(fw, `<rect x="-200" y="-100" width="2000" height="1100" fill="#7a5020" opacity=".28" style="mix-blend-mode:multiply"/>`);
    const ym = M4('ym', fw, 300, GY, MS4, 1); calm(ym, 0);
    const crt = shade4(B.wn.in, 800, 760, .62, -1, { grin: true, noShadow: true }); tl.set(crt.pos, { y: 1060 }, 0);
    sfx(fb, 'waaah... help me...', 800, 330, fA + .3, { size: 44, fill: '#f0e0c0', stroke: '#2a1a08', hold: 2.2, rot: -3 });
    walk(ym, fA + .6, 1.8, .22, 22); tl.to(ym.pos, { x: 640, duration: 1.8, ease: 'none' }, fA + .6); rest(ym, fA + 2.4);
    tl.to(ym.armR, { rotation: -150, duration: .3, transformOrigin: TOP }, fA + 2.6); tl.to(B.wn.sash, { y: -B.wn.h * .48, duration: .8, ease: 'power1.inOut' }, fA + 2.8);
    tl.to(crt.pos, { y: 790, duration: 1, ease: 'power2.out' }, fA + 3.4); scare(ym, fA + 4.0); tl.to(ym.armR, { rotation: 0, duration: .2, transformOrigin: TOP }, fA + 4.0); tl.to(ym.pos, { x: 560, duration: .3 }, fA + 4.0);
    // the creature takes his face
    const fT = L('3b') + .4; flash4(fb, fT, .8, '#fff4d0');
    const blank = html(headOf(ym), `<g opacity="0"><circle r="45" fill="#e4ddd5"/><path d="M-20 4 q8 4 16 0 M6 4 q8 4 16 0" stroke="#b8aea4" stroke-width="2" fill="none"/></g>`).firstChild; tl.set(blank, { opacity: 1 }, fT + .1);
    const mask = html(fb, `<g opacity="0"><circle r="46" fill="#e4ddd5" stroke="#8d8f96" stroke-width="4"/><ellipse cx="-16" cy="5" rx="5.5" ry="8" fill="#1b1b1b"/><ellipse cx="16" cy="5" rx="5.5" ry="8" fill="#1b1b1b"/><path d="M-9 22 Q0 28 9 22" stroke="#5a1020" stroke-width="3.5" fill="none"/><path d="M-46 -4 Q-50 -56 0 -56 Q50 -56 46 -4 Q30 -36 -10 -34 Q-34 -30 -46 -4Z" fill="#4a3020"/></g>`).firstChild;
    tl.fromTo(mask, { x: 560, y: 520, opacity: 1, scale: 1.4 }, { x: 800, y: 540, scale: .8, duration: 1.4, ease: 'power2.inOut', immediateRender: false }, fT + .2).to(mask, { opacity: 0, duration: .3 }, fT + 1.6);
    tl.to(crt.aR, { rotation: -40, svgOrigin: '0 0', duration: .4 }, fT - .3);
    // ... and steps into his life (duplicate with Sarah at the table)
    const fC = L('3b') + 2.6; const fam = html(fb, '<g opacity="0"></g>').firstChild; tl.set(fam, { opacity: 1 }, fC).set(fam, { opacity: 0 }, fB);
    html(fam, `<rect x="-200" y="-100" width="2000" height="1100" fill="#3a2a18"/><rect x="420" y="160" width="760" height="520" fill="#5a3e22" stroke="#2a1a0a" stroke-width="18"/>`);
    const fi = html(fam, ''); html(fi, `<rect x="430" y="170" width="740" height="500" fill="#d8b070"/><rect x="430" y="560" width="740" height="110" fill="#8a5a30"/>`);
    const dym = M4('ym', fi, 650, 700, 1.2, 1); calm(dym, 0); hollow(dym, 0); grinOn(dym, 0);
    const sar = M4('sarah', fi, 900, 700, 1.2, -1); calm(sar, 0); breathe4([sar, dym], fC, fB);
    html(fam, `<rect x="420" y="660" width="760" height="40" fill="#5a3e22"/><rect x="-200" y="700" width="2000" height="400" fill="#4a4a46"/>`);
    const rym = M4('ym', fam, 300, 860, 1.6, 1); scare(rym, 0); tl.set(rym.pos, { opacity: .75 }, 0);
    for (let i = 0; i < 8; i++) { const t = fC + .4 + i * .5; tl.to(rym.armR, { rotation: -150, duration: .12, transformOrigin: TOP }, t).to(rym.armR, { rotation: -110, duration: .14, transformOrigin: TOP }, t + .14); }
    sfx(fam, 'thud', 400, 260, fC + .5, { size: 46, fill: '#e8d8c0', stroke: '#201008', hold: .4 }); sfx(fam, 'thud', 380, 330, fC + 1.5, { size: 46, fill: '#e8d8c0', stroke: '#201008', hold: .4 });
    tl.to(headOf(dym), { rotation: -14, duration: .6, transformOrigin: '50% 90%' }, fC + 2.4);
    tl.fromTo(fam, { scale: 1, svgOrigin: '800 450' }, { scale: 1.08, svgOrigin: '800 450', duration: 5, ease: 'none', immediateRender: false }, fC);
    say(ov, 'By the time I understood what happened, something had stolen\nmy face, my family, my entire life.', 800, 880, '3b', { ...MANB, size: 30, noTail: true, dy: 0 });
    const grain = html(fb, `<g opacity=".25">${Array.from({ length: 6 }, (_, i) => `<line x1="${200 + i * 230}" y1="0" x2="${210 + i * 230}" y2="900" stroke="#fff" stroke-width="2"/>`).join('')}</g>`).firstChild; tl.fromTo(grain, { x: 0 }, { x: 60, duration: .1, repeat: Math.floor((fB - fA) / .1), yoyo: true, ease: 'steps(2)', immediateRender: false }, fA);
    // ---- back in the garage ----
    talk(kev, '3c', false); say(ov, "Why didn't you stop it?", 1210, 330, '3c', { size: 36 });
    zoomTo(cam, L('3d') - .3, 1.2, 1.25, 1.7, 900, 520, 'sine.inOut'); tl.to(headOf(man), { rotation: 14, duration: .8, transformOrigin: '50% 90%' }, L('3d') - .2); scare(man, L('3d')); tl.set(man.sweat, { opacity: 0 }, L('3d'));
    talk(man, '3d', false); say(ov, 'I was afraid.', 800, 160, '3d', { ...MANB, size: 40, noTail: true });
    tl.to(headOf(man), { rotation: 0, duration: .5, transformOrigin: '50% 90%' }, L('3e') - .6); calm(man, L('3e'));
    zoomTo(cam, L('3e') - .5, 1.4, 1.7, 1.35, 1150, 560, 'sine.inOut');
    talk(man, '3e', false); tl.to(man.armR, { rotation: -80, duration: .3, transformOrigin: TOP }, L('3e') + .4).to(man.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, L('3e') + 3);
    say(ov, 'But your brother is still connected to their world.', 900, 250, '3e', { ...MANB, size: 32, d: 3.2 });
    scare(jul, L('3e') + 1); tl.to(headOf(kev), { rotation: 10, duration: .4, transformOrigin: '50% 90%' }, L('3e') + 1.2);
    const wc = wrist4(ov, '#f8dcc4', '#facc15', L('3e') + 3.3, E('3e') + .3); say(ov, 'Those marks are keeping the doorway open.', 800, 860, '3e', { ...MANB, size: 34, noTail: true, t: L('3e') + 3.3, d: D('3e') - 3.3 });
    talk(kev, '3f', true); scare(kev, L('3f')); say(ov, 'How do we get rid of them?', 1210, 330, '3f', { size: 36 });
    zoomTo(cam, L('3g') - .3, 1, 1.35, 1.2, 1000, 600, 'sine.inOut');
    talk(man, '3g', false); gest4(man, '3g', 'R', -40, -70); say(ov, 'We have to send the creatures back,\nand close the original doorway before sunrise.', 900, 290, '3g', { ...MANB, size: 32 });
    // the sky turns dark red
    const rT = E('3g') - 1.6; tl.to(G.gred, { opacity: 1, duration: 2.5 }, rT); const rr = blk4(ov, 0, '#7a0a06'); rr.style.mixBlendMode = 'multiply'; tl.to(rr, { opacity: .35, duration: 3 }, rT);
    zoomTo(cam, E('3g') + .3, 2, 1.2, 2.6, 361, 106, 'power2.inOut'); tl.to(G.bulb, { opacity: .3, duration: .1, yoyo: true, repeat: 5 }, E('3g') + .6);
    fadeX(Sn(4));
  }

  /* ============ 4 — THE REAL FAMILY ============ */
  {
    const { S, pan, cam, w, ov } = lay4(4);
    const G = garage4(w, 'g44', 1); swingBulb(G.bulb, S, Sn(5), 4);
    const st = stoneAt(w, 900, 552, 1); pulse4(st.querySelector('.sg'), S, Sn(5), .1, .7, .8);
    const MR = mirror4(w, 300, 700, 300, 420, 'mc44');
    // reflection: the abandoned town, real mom & dad trapped behind the glass
    const ta = html(MR.mi, ''); gsap.set(ta, { x: 0, y: -210 }); townArt(ta, 320, 440);
    const rmom = M4('mom', MR.mi, -55, -10, .62, 1), rdad = M4('dad', MR.mi, 70, 0, .66, -1); scare(rmom, S); scare(rdad, S); tl.set([rmom.sweat, rdad.sweat], { opacity: 0 }, S);
    const fog = html(MR.mi, `<rect x="-160" y="-440" width="320" height="460" fill="#9aa094" opacity="0"/>`).firstChild;
    const rr = blk4(ov, .35, '#7a0a06'); rr.style.mixBlendMode = 'multiply';
    const man = M4('manT', w, 900, GY, MS4, 1), kev = M4('kevin', w, 1180, GY, KS, -1), jul = jul2(M4('julian', w, 1290, GY, JS, -1));
    calm(man, S); calm(kev, S); calm(jul, S); tl.set(man.armR.querySelector('.stoneH') || man.armR, { opacity: 1 }, S); blinks([man, kev, jul], S + .5, Sn(5)); breathe4([man, kev, jul], S, Sn(5));
    // muffled screaming beneath the floor
    sfx(ov, 'mmmHHH!!', 900, 860, S + .5, { size: 48, fill: '#a89888', stroke: '#1a0a0a', hold: 1.4, rot: 2 }); quake(w, S + .6, 1.4, 3); dust4(w, 20, 300, 1500, 0, 300, S + .5, 2.5);
    tl.to([headOf(kev), headOf(jul), headOf(man)], { rotation: 16, duration: .4, transformOrigin: '50% 90%' }, S + .8).to([headOf(kev), headOf(jul), headOf(man)], { rotation: 0, duration: .4, transformOrigin: '50% 90%' }, L('4a') + .9);
    scare(kev, L('4a')); talk(kev, '4a', false); say(ov, 'Did you hear that?', 1210, 470, '4a', { size: 36 });
    const glint = html(w, `<path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5Z" fill="#fff" opacity="0"/>`).firstChild; tl.fromTo(glint, { x: 380, y: 360, opacity: 0, scale: .2 }, { opacity: 1, scale: 1.3, rotation: 90, duration: .35, yoyo: true, repeat: 1, immediateRender: false }, E('4a') + .2);
    // Kevin walks to the mirror
    const wT = E('4a') + .5; walk(kev, wT, 1.6, .2, 24); tl.to(kev.pos, { x: 520, duration: 1.6, ease: 'power1.inOut' }, wT); rest(kev, wT + 1.6); walk(jul, wT + .3, 1.5, .18, 24); tl.to(jul.pos, { x: 680, duration: 1.5, ease: 'power1.inOut' }, wT + .3); rest(jul, wT + 1.8);
    zoomTo(cam, wT + .4, 1.6, 1, 1.45, 380, 560, 'sine.inOut');
    // banging inside the mirror
    const bang = (c, t0, n) => { for (let i = 0; i < n; i++) { const t = t0 + i * .42; tl.to(c.armR, { rotation: -150, duration: .12, transformOrigin: TOP }, t).to(c.armR, { rotation: -115, duration: .16, transformOrigin: TOP }, t + .14).to(c.armL, { rotation: 150, duration: .12, transformOrigin: TOP }, t + .2).to(c.armL, { rotation: 115, duration: .16, transformOrigin: TOP }, t + .34); } };
    bang(rmom, S + .4, 14); bang(rdad, S + .6, 14);
    // ---- mirror close-up ----
    const cu = html(ov, '<g opacity="0"></g>').firstChild; const cuOn = (a, b) => tl.set(cu, { opacity: 1 }, a).set(cu, { opacity: 0 }, b);
    html(cu, `<rect x="-200" y="-100" width="2000" height="1100" fill="#2a1a0c"/><defs><clipPath id="mcu44"><rect x="230" y="40" width="1140" height="820" rx="40"/></clipPath></defs><rect x="200" y="10" width="1200" height="880" rx="56" fill="#7a5a2a" stroke="#3a2a10" stroke-width="12"/>`);
    const cin = html(html(cu, `<g clip-path="url(#mcu44)"></g>`).firstChild, ''); const ct = html(cin, ''); gsap.set(ct, { x: 800, y: 450 }); townArt(ct, 1200, 900);
    const cmom = M4('mom', cin, 640, 1060, 2.6, 1), cdad = M4('dad', cin, 1040, 1090, 2.7, -1); scare(cmom, S); scare(cdad, S); tl.set([cmom.sweat, cdad.sweat], { opacity: 0 }, S);
    const kh = html(cin, `<g opacity="0"><path d="M1230 770 Q1120 680 1010 600" stroke="#f8dcc4" stroke-width="80" fill="none" stroke-linecap="round"/><path d="M1560 1040 Q1380 880 1230 770" stroke="#3b82f6" stroke-width="96" fill="none" stroke-linecap="round"/><circle cx="990" cy="585" r="58" fill="#f8dcc4"/>${[-50, -20, 10, 40].map((a, i) => `<path d="M990 585 l${Math.cos((a - 110) * Math.PI / 180) * 90} ${Math.sin((a - 110) * Math.PI / 180) * 90}" stroke="#f8dcc4" stroke-width="26" stroke-linecap="round"/>`).join('')}</g>`).firstChild;
    const mh = html(cin, `<g opacity="0"><circle cx="1000" cy="570" r="50" fill="#e8c8b0" opacity=".85"/>${[-60, -30, 0, 30].map(a => `<path d="M1000 570 l${Math.cos((a - 80) * Math.PI / 180) * 80} ${Math.sin((a - 80) * Math.PI / 180) * 80}" stroke="#e8c8b0" stroke-width="22" stroke-linecap="round" opacity=".85"/>`).join('')}</g>`).firstChild;
    const cfog = html(cin, `<rect x="0" y="0" width="1600" height="900" fill="#9aa094" opacity="0"/>`).firstChild, cblk = html(cin, `<rect x="0" y="0" width="1600" height="900" fill="#000" opacity="0"/>`).firstChild;
    html(cu, `<path d="M300 120 l180 -60 M300 220 l320 -130" stroke="#fff" stroke-width="12" opacity=".18"/>`);
    bang(cmom, L('4b') - .6, 5); bang(cdad, L('4b') - .4, 5);
    ['BANG', 'BANG', 'BANG'].forEach((t, i) => sfx(cu, t, 420 + i * 360, 150 + (i % 2) * 60, L('4b') - .5 + i * .45, { size: 60, fill: '#d8d0c0', stroke: '#1a0a0a', hold: .35 }));
    cuOn(L('4b') - .7, E('4e') - 1.4);
    talk(cmom, '4b', false); say(cu, 'Kevin! Can you hear me?!', 640, 220, '4b', { ...MOMB, size: 40 });
    tl.set(kh, { opacity: 1 }, L('4c')); tl.fromTo(kh, { x: 300, y: 260 }, { x: 0, y: 0, duration: .4, ease: 'power2.out', immediateRender: false }, L('4c'));
    say(cu, 'MOM!', 1300, 520, '4c', { size: 60, fill: '#ef4444', noTail: true });
    calm(cmom, E('4c') + .2); tl.set(cmom.sweat, { opacity: 0 }, E('4c') + .2); tl.to(cmom.armR, { rotation: -165, duration: .4, transformOrigin: TOP }, E('4c') + .3); tl.to(mh, { opacity: 1, duration: .4 }, E('4c') + .5);
    const rip = html(cin, `<g>${[1, 2, 3].map(i => `<circle cx="1000" cy="575" r="${i * 40}" fill="none" stroke="#cfe8ff" stroke-width="4" opacity="0"/>`).join('')}</g>`).firstChild;
    [...rip.children].forEach((c, i) => tl.fromTo(c, { opacity: .9, scale: .4, svgOrigin: '1000 575' }, { opacity: 0, scale: 2, svgOrigin: '1000 575', duration: 1, repeat: 2, ease: 'none', immediateRender: false }, E('4c') + .8 + i * .3));
    talk(cdad, '4d', false); gest4(cdad, '4d', 'R', -60, -100); say(cu, 'Take your brother and\nget somewhere safe!', 1050, 230, '4d', { ...MANB, size: 38 });
    // wide: Kevin at the glass
    tl.set(kev.armR, { rotation: -100, transformOrigin: TOP }, E('4e') - 1.4); talk(kev, '4e', true); say(ov, "I'm not leaving you!", 600, 300, '4e', { size: 40, fill: '#ef4444' });
    walk(man, L('4f') - .6, 1.2, .22, 20); tl.to(man.pos, { x: 760, duration: 1.2 }, L('4f') - .6); rest(man, L('4f') + .6); turn4(man, -1, L('4f') - .6);
    talk(man, '4f', false); say(ov, 'The creatures are keeping them alive\nuntil the replacement is permanent.', 980, 260, '4f', { ...MANB, size: 32 });
    // close-up again: the reflection fades
    cuOn(L('4g') - .4, E('4g') + .2); calm(cmom, L('4g') - .4); calm(cdad, L('4g') - .4); tl.set([cmom.armR, cmom.armL, cdad.armR, cdad.armL], { rotation: 0, transformOrigin: TOP }, L('4g') - .4); tl.set(mh, { opacity: 0 }, L('4g') - .4);
    tl.to(cfog, { opacity: .45, duration: 3 }, L('4g')); talk(cmom, '4g', false); say(cu, 'Kevin, remember what\nI always tell you.', 640, 220, '4g', { ...MOMB, size: 38 });
    zoomTo(cam, L('4h') - .3, .8, 1.45, 2.4, 520, 520, 'power2.out'); scare(kev, L('4h') - .2); tears4(w, 540, 410, L('4h'), 2.4);
    talk(kev, '4h', false); say(ov, 'Take care of Julian.', 800, 120, '4h', { size: 42, noTail: true });
    cuOn(E('4h') + .2, E('4i') + 1.2); tl.set(cfog, { opacity: .55 }, E('4h') + .2); tl.to(cfog, { opacity: .85, duration: 1.6 }, L('4i'));
    talk(cmom, '4i', false); say(cu, 'And come home together.', 640, 220, '4i', { ...MOMB, size: 40 }); tl.to(cblk, { opacity: 1, duration: .5 }, E('4i') + .5);
    // wide: the mirror is black
    tl.set(MR.mb, { opacity: 1 }, E('4i') + 1.2); zoomTo(cam, E('4i') + 1.2, .01, 2.4, 1.3, 400, 560); tl.to(kev.armR, { rotation: -40, duration: 1, transformOrigin: TOP }, E('4i') + 1.4);
    fadeX(Sn(5));
  }
