
  const hut = (p, x, y, s) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><path d="M-110 0 L-100 -110 L100 -110 L110 0Z" fill="#a08a64" stroke="#3a2a18" stroke-width="5"/><path d="M-150 -100 L0 -250 L150 -100 Q0 -80 -150 -100Z" fill="#c9a84a" stroke="#4a3a14" stroke-width="5" stroke-linejoin="round"/><path d="M-100 -110 l30 -80 M-40 -100 l20 -110 M20 -100 l-10 -120 M80 -105 l-30 -90" stroke="#6a5a24" stroke-width="4"/><path d="M-26 0 V-70 Q0 -90 26 -70 V0Z" fill="#2a1c10" stroke="#14100a" stroke-width="4"/></g>`).firstChild;
  const hand = (p, x, y) => html(p, `<g transform="translate(${x},${y})"><g class="hd"><path d="M-16 40 L-14 -4 Q-14 -14 -8 -12 L-8 -44 Q-8 -52 -2 -50 L0 -22 L4 -58 Q4 -64 10 -60 L12 -26 L18 -50 Q20 -56 24 -52 L22 -14 L30 -34 Q34 -38 36 -32 L26 12 Q20 36 14 44Z" fill="#a6b894" stroke="#4a5a3a" stroke-width="4" stroke-linejoin="round"/></g></g>`).firstChild.firstChild;

  /* ============ 1 — THE AWAKENING ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const T = L, e = k => L(k) + D(k);
    // A: hauling a sarsen at dawn
    const A = vw(sc, 0, L('1b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    plain(A, 'dawn');
    [[110, 1135, .55, '#8a8a90'], [250, 1135, .55, '#8a8a90']].forEach(([x, y, s, c]) => mon(A, x, y, s, c));
    html(A, `<path d="M70 1135 H290" stroke="#5a5a60" stroke-width="10"/>`);
    const tow = html(A, '');
    html(tow, `<g transform="translate(300,1330)"><ellipse cx="0" cy="26" rx="230" ry="18" fill="#000" opacity=".3"/>${[-150, -50, 50, 150].map(x => `<circle class="lg" cx="${x}" cy="8" r="24" fill="#6a4a2a" stroke="#2a1a0c" stroke-width="5"/><circle cx="${x}" cy="8" r="9" fill="#8a6a40"/>`).join('')}<path d="M-210 -30 Q-230 -170 -120 -230 Q0 -260 120 -230 Q230 -190 210 -30Z" fill="#8a8c92" stroke="#3a3c42" stroke-width="7"/><path d="M-120 -150 L-60 -80 M20 -210 L40 -120 M110 -170 L150 -90 M-30 -60 L10 -30" stroke="#5a5c62" stroke-width="5" fill="none" stroke-linecap="round"/></g>`);
    const logs = tow.querySelectorAll('.lg'); logs.forEach(l => tl.fromTo(l, { rotation: 0, transformOrigin: '0 0' }, { rotation: 380, transformOrigin: '0 0', duration: 7.2, ease: 'none', immediateRender: false }, 0));
    const ws = [640, 760, 880].map((x, i) => { const c = tribe('worker', tow, x, 1330, { dir: 1, scale: 1.25 }); walk(c, 0, L('1b') - .3, .34, 15); tl.set(c.armR, { rotation: -70, transformOrigin: TOP }, 0); return c; });
    html(tow, `<path d="M500 1170 Q580 1190 640 1160 M500 1200 Q600 1240 740 1170 M500 1230 Q650 1260 860 1170" stroke="#a89060" stroke-width="7" fill="none"/>`);
    tl.fromTo(tow, { x: -180 }, { x: 140, duration: L('1b') - .15, ease: 'none', immediateRender: false }, 0);
    smoke(A, 330, 1350, 0.4, 7, .9, 2.4, '#b09a78', .35);
    const ti = html(A, `<g opacity="0"><text x="450" y="300" text-anchor="middle" class="bang" font-size="132" fill="#fff" stroke="#1a0a06" stroke-width="16" paint-order="stroke">STONEHENGE</text><text x="450" y="440" text-anchor="middle" class="bang" font-size="132" fill="#ff5a3a" stroke="#1a0a06" stroke-width="16" paint-order="stroke">APOCALYPSE</text><text x="450" y="520" text-anchor="middle" class="bang" font-size="52" fill="#ffe6a8" stroke="#1a0a06" stroke-width="10" paint-order="stroke">THE DEAD SHALL RISE</text></g>`).firstChild;
    tl.fromTo(ti, { opacity: 0, scale: .85, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.8)', immediateRender: false }, .5).to(ti, { opacity: 0, duration: .5 }, 6.2);
    // B: the pit and the black stone
    const B = vw(sc, L('1b') - .3, L('1c') - .1, .35);
    html(B, `<defs>${GL('soil', '#5a3e28', '#2a1a10')}</defs><rect width="900" height="1600" fill="url(#soil)"/><rect width="900" height="560" fill="#f0b070"/><rect y="500" width="900" height="70" fill="#4c7a36"/>`);
    html(B, `<path d="M0 560 L200 560 L260 1320 L640 1320 L700 560 L900 560 V1600 H0Z" fill="#3a2616"/><path d="M200 560 L262 1320 L640 1320 L700 560Z" fill="#120a14"/>${[700, 820, 940, 1060, 1180].map(y => `<path d="M${200 + (y - 560) * .08} ${y} H${700 - (y - 560) * .08}" stroke="#2a1a10" stroke-width="5" opacity=".5"/>`).join('')}`);
    const aura = glowX(B, 450, 900, 420, '#b03aff');
    const stn = html(B, `<g transform="translate(450,1320)"><path d="M-110 0 L-80 -520 L-30 -600 L50 -590 L90 -520 L120 0Z" fill="#0b0b12" stroke="#2a2a3a" stroke-width="6"/><g class="gl" opacity=".2"><path d="M-40 -440 h60 M-20 -440 v70 M-50 -330 l50 -30 l40 30 M-30 -260 h70 M0 -260 v80 M-50 -150 q40 -40 80 0 M-40 -80 h60" stroke="#c46aff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).firstChild;
    const gl = stn.querySelector('.gl');
    tl.to(gl, { opacity: 1, duration: .5, yoyo: true, repeat: 7, ease: 'sine.inOut' }, L('1b') + 2.2);
    tl.to(aura, { opacity: .9, duration: 1.2 }, L('1b') + 2.4);
    const wl = tribe('worker', B, 110, 560, { dir: 1, scale: 1.2, hold: AXE }), wr = tribe('worker', B, 790, 560, { dir: -1, scale: 1.2, hold: AXE });
    tl.set([wl.armR, wr.armR], { rotation: -150, transformOrigin: TOP }, L('1b') - .3);
    tl.to([wl.armR, wr.armR], { rotation: -40, duration: .35, yoyo: true, repeat: 5, ease: 'power2.in', transformOrigin: TOP }, L('1b') - .2);
    tl.to(wl.root, { rotation: -12, duration: .3, yoyo: true, repeat: 5, transformOrigin: '50% 100%' }, L('1b') - .2);
    const awT = L('1b') + 3.0;
    scare(wl, awT); scare(wr, awT); tl.to([wl.armR, wr.armR], { rotation: -150, duration: .2, transformOrigin: TOP }, awT);
    tl.to(wl.pos, { x: -60, duration: .6, ease: 'power2.in' }, awT + .3).to(wr.pos, { x: 960, duration: .6, ease: 'power2.in' }, awT + .3);
    shake(B, awT, 16, 1.2); smoke(B, 450, 700, awT, 6, .25, 2.2, '#2a0a3a', .5);
    sfx(B, 'RUUUMBLE', 450, 440, awT + .1, { size: 90, fill: '#c46aff', hold: 1.4 });
    // C: a dead worker rises from the burial mound
    const C = vw(sc, L('1c') - .15, L('1d') - .05, .3);
    plain(C, 'night');
    html(C, `<ellipse cx="170" cy="1130" rx="140" ry="50" fill="#14240f"/><ellipse cx="740" cy="1120" rx="150" ry="54" fill="#14240f"/><path d="M168 1070 v-44 M720 1066 v-40" stroke="#6a5a48" stroke-width="12" stroke-linecap="round"/>`);
    const cg = html(C, `<g clip-path="url(#cc1)"></g>`).firstChild; html(C, `<defs><clipPath id="cc1"><rect x="0" y="0" width="900" height="1260"/></clipPath></defs>`);
    const zr = tribe('zt', cg, 450, 1590, { dir: 1, scale: 1.4 });
    const hd = hand(cg, 450, 1262);
    const rT = L('1c') + .5;
    tl.set(hd, { y: 70 }, 0).to(hd, { y: -10, duration: .5, ease: 'power2.out' }, rT).to(hd, { rotation: 14, duration: .12, yoyo: true, repeat: 5, transformOrigin: '0 40px' }, rT + .5).to(hd, { y: 90, duration: .3 }, rT + 1.1);
    tl.to(zr.pos, { y: 1260, duration: 1.2, ease: 'power2.out' }, rT + .9); tl.set(zr.armR, { rotation: -88, transformOrigin: TOP }, 0).set(zr.armL, { rotation: -80, transformOrigin: TOP }, 0);
    tl.fromTo(zr.root, { rotation: -10 }, { rotation: 10, duration: .3, yoyo: true, repeat: 4, transformOrigin: '50% 100%', immediateRender: false }, rT + .9);
    html(C, `<ellipse cx="450" cy="1264" rx="130" ry="22" fill="#2a1c10"/><ellipse cx="450" cy="1258" rx="90" ry="14" fill="#3a2818"/>`);
    burst(C, 450, 1250, rT + .4, 14, '#6a4a2a', 20, 120); burst(C, 450, 1250, rT + 1.0, 18, '#6a4a2a', 30, 170);
    glowDot(C, 450, 1100, 300, '#9ad08a', .18);
    const gz = html(C, `<g opacity="0"><circle cx="446" cy="1000" r="8" fill="#ff3a2a"/><circle cx="476" cy="1000" r="8" fill="#ff3a2a"/></g>`).firstChild; tl.set(gz, { opacity: 1 }, rT + 1.6);
    // D: sunrise rampage
    const Dv = vw(sc, L('1d') - .15, Sn(2) + .3, .3);
    plain(Dv, 'dawn');
    [[150, 1130, 1], [450, 1100, .85], [770, 1130, 1]].forEach(([x, y, s]) => hut(Dv, x, y, s));
    for (let i = 0; i < 3; i++) { const v = tribe('worker', Dv, 200 + i * 40, 1380, { dir: 1, scale: 1.2 }); run(v, L('1d'), 2.4); tl.to(v.pos, { x: 1000 + i * 40, duration: 2.4, ease: 'power1.in' }, L('1d') + i * .2); scare(v, L('1d')); }
    for (let i = 0; i < 4; i++) { const z = tribe(i % 2 ? 'zt' : 'zw', Dv, -160 - i * 120, 1380 + (i % 2) * 20, { dir: 1, scale: 1.3 }); zwalk(z, L('1d') - .3, 3.2, -160 - i * 120, 560 + i * 60, .3); }
    tflame(Dv, 150, 880, .9); tflame(Dv, 770, 880, .9);
    tab(Dv, L('1d') + .1, e('1d') - .1, 'HALF THE VILLAGE', 'INFECTED BY SUNRISE', '#ff5a3a');
    smoke(Dv, 150, 860, L('1d'), 5, .3, 2.4, '#2a2a30', .5);
  }

  /* ============ 2 — THE OUTBREAK ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const e = k => L(k) + D(k);
    const A = vw(sc, S - .2, L('2b') - .25, .01); tl.set(A, { opacity: 1 }, 0);
    plain(A, 'dusk');
    hut(A, 140, 1130, 1.1); hut(A, 450, 1100, .9); hut(A, 800, 1130, 1.1);
    [[140, 770], [450, 770], [800, 790]].forEach(([x, y]) => { tflame(A, x, y, 1.1); glowDot(A, x, y - 80, 230, '#ff8a2a', .35); });
    smoke(A, 140, 760, 0, 8, .9, 2.8, '#1a1a20', .5); smoke(A, 800, 780, 0, 8, 1.1, 2.8, '#1a1a20', .5);
    const wa = tribe('warrior', A, 260, 1390, { dir: 1, scale: 1.35, hold: AXE }), wb = tribe('warrior', A, 380, 1400, { dir: 1, scale: 1.35, hold: SPEAR }), wc = tribe('warrior', A, 160, 1380, { dir: 1, scale: 1.35, hold: TORCH });
    [wa, wb, wc].forEach(c => { scare(c, 0); tl.set(c.armR, { rotation: -100, transformOrigin: TOP }, 0); });
    const zs = [0, 1, 2, 3, 4].map(i => { const z = tribe(i % 2 ? 'zt' : 'zw', A, 1100 + i * 120, 1385 + (i % 3) * 12, { dir: -1, scale: 1.3 }); zwalk(z, S + .2, 4.2, 1100 + i * 120, 560 + i * 70, .38); return z; });
    swing(wa, S + 2.6, 5, .7); swing(wb, S + 3.0, 5, .75, -120, -70); swing(wc, S + 2.8, 5, .8, -150, -90);
    for (let i = 0; i < 4; i++) { const t = S + 3.2 + i * .75; burst(A, 560 + i * 20, 1230, t, 9, '#ff3a3a', 20, 100); sfx(A, ['THWACK!', 'CRACK!', 'SMASH!', 'THUD!'][i], 520 + (i % 2) * 90, 960 - (i % 3) * 40, t, { size: 64, fill: '#ffd23f', hold: .6 }); tl.to(zs[i % 5].pos, { x: '+=40', duration: .15 }, t); }
    for (let i = 0; i < 2; i++) { const v = tribe('worker', A, 700 + i * 70, 1410, { dir: -1, scale: 1.15 }); run(v, S + .5 + i * .3, 3.2); tl.to(v.pos, { x: -100, duration: 3.2, ease: 'none' }, S + .5 + i * .3); scare(v, S + .5); }
    sfx(A, 'AAAAAH!', 700, 760, S + 1.2, { size: 80, fill: '#ffd23f', hold: 1.2 });
    tab(A, S + .4, S + 3.5, 'THE OUTBREAK', 'axes · spears · torches');
    // B: a fallen warrior rises again
    const Bv = vw(sc, L('2b') - .3, L('2c') - .1, .3);
    plain(Bv, 'dusk'); glowDot(Bv, 450, 1000, 360, '#ff5a2a', .25);
    const fw = tribe('warrior', Bv, 450, 1360, { dir: 1, scale: 1.8, hold: AXE }), fz = tribe('zw', Bv, 450, 1360, { dir: 1, scale: 1.8 });
    tl.set(fz.pos, { opacity: 0 }, 0); tl.set(fz.armR, { rotation: -88, transformOrigin: TOP }, 0).set(fz.armL, { rotation: -80, transformOrigin: TOP }, 0);
    scare(fw, L('2b') - .3);
    const fT = L('2b') + .2;
    tl.to(fw.root, { rotation: -95, duration: .5, ease: 'power2.in', transformOrigin: '50% 100%' }, fT).to([fw.armR, fw.armL], { rotation: 40, duration: .3, transformOrigin: TOP }, fT + .2);
    thud(Bv, 'THUD.', 450, 1140, fT + .5, { size: 70 }); burst(Bv, 450, 1380, fT + .5, 10, '#8a6a4a', 20, 100);
    tl.to(fw.pos, { opacity: 0, duration: .01 }, fT + 1.0).set(fz.pos, { opacity: 1 }, fT + 1.0);
    tl.set(fz.root, { rotation: -95, transformOrigin: '50% 100%' }, 0).to(fz.root, { rotation: 0, duration: .9, ease: 'steps(6)', transformOrigin: '50% 100%' }, fT + 1.05);
    const ey = html(Bv, `<g opacity="0"><circle cx="418" cy="1090" r="10" fill="#ff3a2a"/><circle cx="482" cy="1090" r="10" fill="#ff3a2a"/></g>`).firstChild; tl.set(ey, { opacity: 1 }, fT + 1.9);
    sfx(Bv, 'RISES AGAIN', 450, 640, fT + 1.7, { size: 84, fill: '#ff5a3a', hold: 1.0 });
    // C: Eogan examines the black stone
    const Cv = vw(sc, L('2c') - .3, L('2d') - .1, .35);
    plain(Cv, 'night'); glowDot(Cv, 640, 1000, 360, '#a03aff', .3);
    html(Cv, `<g transform="translate(650,1330)"><path d="M-130 0 L-95 -640 L-40 -740 L60 -720 L110 -640 L140 0Z" fill="#0b0b12" stroke="#2a2a3a" stroke-width="7"/><g class="gl"><path d="M-50 -540 h70 M-24 -540 v80 M-60 -410 l60 -36 l48 36 M-36 -320 h84 M0 -320 v96 M-60 -190 q48 -48 96 0 M-48 -100 h72" stroke="#c46aff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`);
    tl.fromTo(Cv.lastChild.querySelector('.gl'), { opacity: .4 }, { opacity: 1, duration: .5, yoyo: true, repeat: 12, ease: 'sine.inOut', immediateRender: false }, L('2c'));
    const eo = tribe('druid', Cv, 220, 1380, { dir: 1, scale: 1.55, hold: STAFF }), tr = tribe('warrior', Cv, 100, 1395, { dir: 1, scale: 1.3, hold: TORCH });
    tl.set(tr.armR, { rotation: -150, transformOrigin: TOP }, 0); glowDot(Cv, 130, 1040, 260, '#ff9a2a', .35);
    calm(eo, L('2c')); tl.to(eo.pos, { x: 380, duration: 2, ease: 'power1.inOut' }, L('2c')); walk(eo, L('2c'), 2, .4, 12);
    tl.to(eo.armL, { rotation: -100, duration: .5, transformOrigin: TOP }, L('2c') + 2.3);
    scare(eo, L('2c') + 3.2); tl.to(eo.armL, { rotation: -140, duration: .2, transformOrigin: TOP }, L('2c') + 3.2);
    sfx(Cv, '!!', 400, 760, L('2c') + 3.3, { size: 110, fill: '#ffd23f', hold: .9 });
    tab(Cv, L('2c') + .2, L('2c') + 2.2, 'EOGAN THE DRUID', 'he reads the symbols', '#8affc8');
    // D: the seal breaks
    const Dv = vw(sc, L('2d') - .3, Sn(3) + .35, .4);
    html(Dv, `<rect width="900" height="1600" fill="#0a0410"/>`); glowDot(Dv, 450, 800, 520, '#7a1a9a', .45);
    const ev = html(Dv, `<g opacity="0"><ellipse cx="320" cy="640" rx="76" ry="40" fill="#ff2a2a"/><ellipse cx="580" cy="640" rx="76" ry="40" fill="#ff2a2a"/><ellipse cx="324" cy="640" rx="12" ry="36" fill="#1a0000"/><ellipse cx="584" cy="640" rx="12" ry="36" fill="#1a0000"/></g>`).firstChild;
    glowDot(Dv, 320, 640, 160, '#ff2a2a', .5); glowDot(Dv, 580, 640, 160, '#ff2a2a', .5);
    tl.set(ev, { opacity: 1 }, L('2d') + 3.2); tl.fromTo(ev, { scaleY: .1, transformOrigin: '450px 640px' }, { scaleY: 1, duration: .5, ease: 'power2.out', transformOrigin: '450px 640px', immediateRender: false }, L('2d') + 3.2);
    const seal = html(Dv, `<g transform="translate(450,860)"><g class="rt"><circle r="320" fill="none" stroke="#e0b040" stroke-width="10"/><circle r="270" fill="none" stroke="#e0b040" stroke-width="5" stroke-dasharray="26 16"/><circle r="200" fill="#1a0c24" stroke="#e0b040" stroke-width="8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -250 v28 M-10 -236 h20" transform="rotate(${i * 30})" stroke="#e0b040" stroke-width="7" stroke-linecap="round"/>`).join('')}<path d="M0 -160 L140 80 L-140 80Z M0 160 L140 -80 L-140 -80Z" fill="none" stroke="#e0b040" stroke-width="7" stroke-linejoin="round"/></g></g>`).firstChild;
    tl.fromTo(seal.firstChild, { rotation: 0, transformOrigin: '0 0' }, { rotation: 90, transformOrigin: '0 0', duration: 5, ease: 'none', immediateRender: false }, L('2d'));
    const crk = html(Dv, `<path d="M450 560 L430 700 L480 780 L420 900 L490 1000 L450 1160" stroke="#ff4a2a" stroke-width="12" fill="none" stroke-dasharray="700" stroke-dashoffset="700" stroke-linecap="round" stroke-linejoin="round"/>`).firstChild;
    tl.to(crk, { strokeDashoffset: 0, duration: .9, ease: 'power2.in' }, L('2d') + 2.0);
    shake(Dv, L('2d') + 2.0, 10, 1);
    const shT = L('2d') + 3.0;
    tl.to(seal, { opacity: 0, scale: 1.25, duration: .3, transformOrigin: '0 0' }, shT);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, sh = html(Dv, `<path d="M0 0 L${rnd(40, 90)} ${rnd(-20, 20)} L${rnd(10, 40)} ${rnd(30, 70)}Z" fill="#e0b040" opacity="0"/>`).firstChild; tl.fromTo(sh, { x: 450 + Math.cos(a) * 200, y: 860 + Math.sin(a) * 200, opacity: 1, rotation: 0 }, { x: 450 + Math.cos(a) * 700, y: 860 + Math.sin(a) * 700, rotation: rnd(-360, 360), opacity: 0, duration: 1.2, ease: 'power2.out', immediateRender: false }, shT); }
    burst(Dv, 450, 860, shT, 24, '#ffd27a', 60, 400);
    const tt = html(Dv, `<g opacity="0"><text x="450" y="260" text-anchor="middle" class="bang" font-size="76" fill="#fff" stroke="#14041c" stroke-width="12" paint-order="stroke">NOT A TOMB.</text><text x="450" y="1380" text-anchor="middle" class="bang" font-size="76" fill="#ff4a2a" stroke="#14041c" stroke-width="12" paint-order="stroke">A SEAL.</text></g>`).firstChild;
    tl.to(tt, { opacity: 1, duration: .4 }, L('2d') + .3);
    smoke(Dv, 450, 1000, shT, 8, .3, 2.5, '#2a0a3a', .5);
  }
