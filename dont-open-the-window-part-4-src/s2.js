
  /* ============ 5 — THE HUNT ============ */
  {
    const { S, pan, cam, w, ov } = lay4(5);
    const G = garage4(w, 'g45', 1); swingBulb(G.bulb, S, Sn(6), 7);
    const st = stoneAt(w, 900, 552, 1); pulse4(st.querySelector('.sg'), S, Sn(6), .1, .7, .8);
    const rr = blk4(ov, .3, '#7a0a06'); rr.style.mixBlendMode = 'multiply';
    // outside the door: a parked car, the other Kevin, and something under the car
    const ocar = car4(G.cars, 1500, 700, .8, '#6a5a4a');
    const dk1 = M4('kevin', G.cars, 1360, 700, KS, -1); calm(dk1, 0); dup4(dk1);
    const dj1 = jul2(M4('julian', G.cars, 1560, 704, JS, -1, { shadow: false })); calm(dj1, 0); dup4(dj1); tl.set(dj1.pos, { opacity: 0 }, 0);
    const man = M4('manT', w, 960, GY, MS4, 1, { hold: HOLDSTONE }), kev = M4('kevin', w, 700, GY, KS, 1), jul = jul2(M4('julian', w, 590, GY, JS, 1));
    tl.set(man.armR.querySelector('.stoneH'), { opacity: 0 }, 0); calm(man, S); calm(kev, S); calm(jul, S); blinks([kev, jul, man], S + .5, Sn(6)); breathe4([kev, jul, man], S, Sn(6));
    const dk = M4('kevin', w, 1360, 700, KS, -1); calm(dk, 0); dup4(dk); tl.set(dk.pos, { opacity: 0 }, 0);
    const dj = jul2(M4('julian', w, 1420, 704, JS, -1, { shadow: false })); calm(dj, 0); dup4(dj); tl.set(dj.pos, { opacity: 0 }, 0);
    // the garage door rises by itself
    tl.to(G.door, { y: -540, duration: 3.0, ease: 'power1.inOut' }, S + .3);
    sfx(ov, 'CREEEAAAK', 1380, 140, S + .4, { size: 56, fill: '#d8cfc0', stroke: '#1a0a0a', hold: 2.2, rot: -3 });
    scare(kev, S + 1.2); scare(jul, S + 1.2); scare(man, S + 1.2); tl.set(man.sweat, { opacity: 0 }, S + 1.2);
    zoomTo(cam, S + .4, 3, 1, 1.2, 1200, 500, 'sine.inOut');
    tl.set(dk1.pos, { opacity: 0 }, S + 3.4).set(dk.pos, { opacity: 1 }, S + 3.4);
    // Kevin shields Julian
    tl.to(jul.pos, { x: 520, duration: .4 }, S + 1.4).to(kev.armR, { rotation: -70, duration: .3, transformOrigin: TOP }, S + 1.5).to(kev.armL, { rotation: 70, duration: .3, transformOrigin: TOP }, S + 1.5);
    tl.set(jul.armR, { rotation: -100, transformOrigin: TOP }, S + 1.6);
    walk(dk, L('5a') - .2, 3.2, .3, 16); tl.to(dk.pos, { x: 1180, y: 790, duration: 3.2, ease: 'none' }, L('5a') - .2); rest(dk, E('5a'));
    const tilt = (c, t, d) => tl.fromTo(headOf(c), { rotation: 0 }, { keyframes: { rotation: [0, 18, 12, 28, 22, 34] }, duration: d, ease: 'none', transformOrigin: '50% 90%', immediateRender: false }, t);
    tilt(dk, L('5a'), D('5a')); say(ov, "You always have to take care\nof him, don't you?", 1200, 360, '5a', { ...EVIL, size: 34 });
    talk(kev, '5b', true); hop4(kev, L('5b'), 12); say(ov, 'Stay away from us!', 720, 430, '5b', { size: 40, fill: '#ef4444' });
    tl.fromTo(dk.pos, { x: 1180 }, { x: 1186, duration: .05, yoyo: true, repeat: Math.floor(D('5c') / .05), ease: 'steps(1)', immediateRender: false }, L('5c'));
    tl.to(headOf(dk), { keyframes: { rotation: [34, -30, -24, -40] }, duration: 1.2, ease: 'none', transformOrigin: '50% 90%' }, L('5c'));
    say(ov, "You could've left him behind.\nNobody would've blamed you.", 1200, 360, '5c', { ...EVIL, size: 34 });
    // the other Julian crawls out from under the car, joints bending the wrong way
    const cT = E('5c') + .2; tl.set(dj1.pos, { opacity: 1 }, cT); tl.set(dj1.root, { rotation: 74, transformOrigin: '50% 100%' }, 0).set(headOf(dj1), { rotation: 150, transformOrigin: '50% 100%' }, 0);
    tl.set(dj.root, { rotation: 74, transformOrigin: '50% 100%' }, 0).set(headOf(dj), { rotation: 150, transformOrigin: '50% 100%' }, 0);
    crawl(dj1, cT, 1.6); tl.fromTo(dj1.pos, { x: 1600 }, { x: 1420, duration: 1.5, ease: 'none', immediateRender: false }, cT);
    tl.set(dj1.pos, { opacity: 0 }, cT + 1.5).set(dj.pos, { opacity: 1 }, cT + 1.5); crawl(dj, cT + 1.5, 2.2);
    tl.to(dj.pos, { x: 1270, y: 790, duration: 2.0, ease: 'none' }, cT + 1.5);
    tl.fromTo(headOf(dj), { rotation: 150 }, { rotation: 170, duration: .07, yoyo: true, repeat: 30, ease: 'steps(1)', immediateRender: false }, cT + 1.5);
    sfx(ov, 'crk', 1450, 560, cT + .4, { size: 48, fill: '#e8e0d0', stroke: '#200', hold: .4 }); sfx(ov, 'CRACK', 1300, 520, cT + 1.4, { size: 62, fill: '#e8e0d0', stroke: '#200', hold: .5 });
    sfx(ov, 'hehehe', 1420, 460, cT + 2.0, { size: 46, fill: '#d8dce6', stroke: '#06060a', hold: 1.2 });
    say(ov, 'Play with me!', 1290, 600, '5d', { ...EVIL, size: 40, shake: true });
    scare(kev, cT); tl.to(jul.pos, { x: 470, duration: .3 }, cT + 1.8);
    // the man hurls the protective stone onto the concrete
    const sT = E('5d') + .3; tl.set(st, { opacity: 0 }, sT - .7).set(man.armR.querySelector('.stoneH'), { opacity: 1 }, sT - .7);
    tl.to(man.armR, { rotation: -170, duration: .3, transformOrigin: TOP }, sT - .5).to(man.armR, { rotation: -40, duration: .15, transformOrigin: TOP }, sT - .05);
    tl.set(man.armR.querySelector('.stoneH'), { opacity: 0 }, sT + .05);
    const fly = stoneAt(w, 0, 0, 1); tl.set(fly, { opacity: 0 }, 0); tl.set(fly, { opacity: 1 }, sT + .05).fromTo(fly, { x: 990, y: 520, rotation: 0 }, { keyframes: { x: [990, 1060, 1110], y: [520, 470, 790] }, rotation: 540, duration: .45, ease: 'none', immediateRender: false }, sT + .05).set(fly, { opacity: 0 }, sT + .52);
    const hT = sT + .5; flash4(ov, hT, .85, '#e8f4ff'); shock4(w, 1110, 790, hT, '#cfe8ff', 4, 1100); quake(cam, hT, .9, 14);
    sfx(ov, 'VRRMMMM!!', 1100, 300, hT + .05, { size: 96, fill: '#cfe8ff', stroke: '#0a1420', hold: 1.0 });
    html(w, `<g opacity="0" class="shards">${[[-30, 4], [10, -2], [36, 6], [-8, 10]].map(([x, y]) => `<path d="M${1110 + x} ${790 + y} l10 -6 6 8 -8 6Z" fill="#7a7d84" stroke="#2e3036" stroke-width="2"/>`).join('')}</g>`); tl.set(w.querySelector('.shards'), { opacity: 1 }, hT);
    tl.to(dk.pos, { x: 1460, y: 720, duration: .7, ease: 'power2.out' }, hT).to(dk.root, { rotation: 50, duration: .5, transformOrigin: '50% 100%' }, hT);
    tl.to(dj.pos, { x: 1540, y: 730, duration: .7, ease: 'power2.out' }, hT).to(dj.root, { rotation: 140, duration: .5, transformOrigin: '50% 100%' }, hT);
    tl.to([kev.pos, jul.pos], { x: '-=40', duration: .3 }, hT); tl.to(man.pos, { x: '-=30', duration: .3 }, hT);
    turn4(man, -1, L('5e') - .2); talk(man, '5e', true); say(ov, 'GET TO THE SHED!', 940, 400, '5e', { size: 50, fill: '#ef4444' });
    const rT = E('5e') + .3; turn4(kev, -1, rT); turn4(jul, -1, rT); tl.set(kev.armL, { rotation: 60, transformOrigin: TOP }, rT);
    run(kev, rT, 2.6); run(jul, rT, 2.6); run(man, rT + .3, 2.4); tl.to(kev.pos, { x: -250, duration: 2.4, ease: 'power1.in' }, rT).to(jul.pos, { x: -320, duration: 2.4, ease: 'power1.in' }, rT).to(man.pos, { x: -200, duration: 2.4, ease: 'power1.in' }, rT + .3);
    fadeX(Sn(6));
  }

  /* ---- shared backyard set for the finale (portal at world 520,590; shed at 900) ---- */
  function finaleSet(n, o = {}) {
    const L4 = lay4(n), { w } = L4; const Y = yard4(w, 'yy4' + n, o.mode || 'red');
    const runes = html(w, `<g class="runes">${[[380, 812, 'M0 0 l14 -20 l10 18 l14 -22'], [450, 834, 'M0 0 q10 -24 22 0 q10 24 22 0'], [530, 842, 'M0 0 l20 -10 l-12 -12 l22 -4'], [610, 834, 'M0 -16 l10 22 l12 -22 l8 18'], [680, 812, 'M0 0 l22 0 m-11 -14 v28'], [330, 790, 'M0 -10 a10 10 0 1 0 1 0 m-1 10 v14']].map(([x, y, d]) => `<path d="${d}" transform="translate(${x},${y})" stroke="#2a1408" stroke-width="5" fill="none" stroke-linecap="round" class="rn"/>`).join('')}<ellipse cx="520" cy="820" rx="200" ry="34" fill="none" stroke="#2a1408" stroke-width="4" class="rn"/></g>`).firstChild;
    const P = portal4(w, 520, 590, { sky1: '#2a2e30', sky2: '#6a7068' });
    tl.fromTo(P.rings, { rotation: 0, svgOrigin: '0 0' }, { rotation: 360, svgOrigin: '0 0', duration: 6, repeat: Math.ceil(30 / 6), ease: 'none', immediateRender: false }, Sn(n));
    pulse4(P.halo, Sn(n), Sn(n) + 28, .5, .9, .7);
    return { ...L4, Y, runes, P };
  }
  const glowRunes = (R, t) => { tl.to(R.querySelectorAll('.rn'), { stroke: '#e8d4ff', duration: .3 }, t); R.style.filter = 'url(#glow)'; };

  /* ============ 6 — THE ORIGINAL DOORWAY ============ */
  {
    const F = finaleSet(6), { S, pan, cam, w, ov, P, runes } = F;
    tl.set(pan, { x: 100 }, 0); tl.set(P.sz, { scaleX: .04, scaleY: 0, svgOrigin: '0 0' }, 0); tl.set(runes, { opacity: 0 }, 0);
    const man = M4('manT', w, 1750, GY, MS4, -1, { hold: `<g transform="translate(6,58) scale(.6)">${STONE}</g>` }), kev = M4('kevin', w, 1850, GY, KS, -1), jul = jul2(M4('julian', w, 1930, GY, JS, -1));
    scare(kev, S); scare(jul, S); calm(man, S); blinks([kev, jul, man], S + 2, Sn(7)); breathe4([kev, jul, man], S + 2.4, Sn(7));
    run(man, S, 2.2); run(kev, S + .1, 2.2); run(jul, S + .2, 2.2);
    tl.to(man.pos, { x: 760, duration: 2.2, ease: 'power2.out' }, S).to(kev.pos, { x: 900, duration: 2.2, ease: 'power2.out' }, S + .1).to(jul.pos, { x: 990, duration: 2.2, ease: 'power2.out' }, S + .2);
    rest(man, S + 2.2); rest(kev, S + 2.3); rest(jul, S + 2.4);
    // the pale slit reappears ... and widens
    const oT = S + 1.4; tl.to(P.sz, { scaleY: 1, duration: .5, ease: 'power2.out', svgOrigin: '0 0' }, oT).to(P.sz, { scaleX: .8, duration: 1.2, ease: 'power1.inOut', svgOrigin: '0 0' }, oT + .9);
    tl.fromTo(P.sz, { opacity: .6 }, { opacity: 1, duration: .08, yoyo: true, repeat: 20, ease: 'none', immediateRender: false }, oT);
    sfx(ov, 'vwmmmm...', 620, 280, oT + .2, { size: 50, fill: '#e8f4ff', stroke: '#0a1420', hold: 1.4 });
    zoomTo(cam, oT + .8, 1.4, 1, 1.7, 520, 560, 'power2.inOut'); zoomTo(cam, L('6a') + .4, 1.2, 1.7, 1.1, 520, 560, 'power2.inOut');
    // the man crouches and scratches symbols into the dirt
    tl.to(man.root, { rotation: 24, duration: .4, transformOrigin: '50% 100%' }, L('6a') - .2); tl.set(runes, { opacity: 1 }, L('6a'));
    runes.querySelectorAll('.rn').forEach((r, i) => typeOn(r, L('6a') + i * 1.2, 1.1));
    tl.fromTo(man.armR, { rotation: -20 }, { rotation: -55, duration: .3, yoyo: true, repeat: 26, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, L('6a'));
    const zS = { s: 1.1, ox: 520, oy: 560, px: 100 }, mS = scr4(760, 500, zS), kS = scr4(900, 520, zS), jS = scr4(990, 600, zS);
    say(ov, 'The doorway needs something from\nboth worlds to stay open.', mS[0], mS[1], '6a', { ...MANB, size: 32 });
    talk(kev, '6b', false); say(ov, 'What?', kS[0], kS[1], '6b', { size: 40 });
    say(ov, "Julian's mark connects this side.\nThe creatures connect the other.", mS[0], mS[1], '6c', { ...MANB, size: 32 });
    // Julian's mark tethers to the doorway; shapes move in the other world
    const jg = html(jul.armR, `<circle cx="0" cy="34" r="16" fill="#b04aff" opacity="0" filter="url(#glow)"/>`).firstChild; pulse4(jg, L('6c') + .3, Sn(7), .2, 1, .35); tl.to(jul.armR, { rotation: -40, duration: .3, transformOrigin: TOP }, L('6c') + .3);
    const teth = html(w, `<path d="M950 640 Q760 560 580 600" stroke="#c07aff" stroke-width="4" fill="none" stroke-dasharray="10 10" opacity="0" filter="url(#glow)"/>`).firstChild;
    tl.to(teth, { opacity: .9, duration: .4 }, L('6c') + .4).fromTo(teth, { strokeDashoffset: 0 }, { strokeDashoffset: -200, duration: 1, repeat: 8, ease: 'none', immediateRender: false }, L('6c') + .4).to(teth, { opacity: 0, duration: .4 }, L('6e'));
    const inT = P.town.parentNode; [[-50, 120, .32], [10, 130, .28], [60, 118, .3]].forEach(([x, y, s], i) => { const c = shade4(inT, x, y, s, i % 2 ? -1 : 1, { grin: true, noShadow: true }); tl.set(c.pos, { opacity: 0 }, 0); tl.to(c.pos, { opacity: 1, duration: .6 }, L('6c') + 2.4 + i * .3); shadeWalk(c, L('6c') + 2.4, 8); tl.to(c.pos, { x: x * .5, duration: 6, ease: 'none' }, L('6c') + 2.4); });
    scare(kev, L('6d')); talk(kev, '6d', true); say(ov, 'So we make them go back?', kS[0], kS[1], '6d', { size: 38 });
    tl.to(man.root, { rotation: 0, duration: .4, transformOrigin: '50% 100%' }, L('6e') - .3); turn4(man, 1, L('6e') - .3); talk(man, '6e', false); gest4(man, '6e', 'R', -60, -90);
    say(ov, 'Exactly. The stone will break their disguises.\nBut we need to get them close enough.', mS[0], mS[1], '6e', { ...MANB, size: 32 });
    // Kevin looks toward the house: the whole family is coming, and the neighbours behind them
    const hT = E('6e') + .4; turn4(kev, -1, hT); tl.to(pan, { x: 640, duration: 2, ease: 'power2.inOut' }, hT);
    const fam = [['mom', -260, MOS], ['dad', -380, DS], ['kevin', -140, KS], ['julian', -40, JS]].map(([n, x, s]) => { const c = M4(n, w, x, GY, s, 1); calm(c, 0); dup4(c); if (n === 'julian') jul2(c); return c; });
    fam.forEach((c, i) => { tl.set(c.pos, { opacity: 0 }, 0); tl.to(c.pos, { opacity: 1, duration: .8 }, hT + .4 + i * .2); walk(c, hT + .4, Sn(7) + 2 - hT, .32, 14); tl.to(c.pos, { x: `+=${330}`, duration: Sn(7) + 2 - hT, ease: 'none' }, hT + .4); });
    const nbr = Array.from({ length: 12 }, (_, i) => { const c = M4(['nA', 'nB', 'nC', 'nD'][i % 4], w, -700 + i * 55, 735 - (i % 3) * 14, .8 - (i % 3) * .08, 1, { shadow: false }); calm(c, 0); dup4(c); tl.set(c.pos, { opacity: 0 }, 0); tl.to(c.pos, { opacity: .9, duration: 1.2 }, hT + 1 + i * .15); walk(c, hT + 1, Sn(7) + 2 - hT, .34, 12); tl.to(c.pos, { x: `+=${200}`, duration: Sn(7) + 2 - hT, ease: 'none' }, hT + 1); return c; });
    const mist = html(w, `<rect x="-1000" y="560" width="900" height="260" fill="#0a0204" opacity=".55" filter="url(#soft)"/>`);
    // 'I have an idea.'
    zoomTo(cam, L('6f') - .6, .8, 1, 1.7, 1644, 620, 'power2.inOut'); turn4(kev, 1, L('6f') - .6); detBrows(kev, L('6f') - .5); calm(kev, L('6f') - .5); tl.set([kev.bWorry, kev.bCalm], { opacity: 0 }, L('6f') - .5);
    talk(kev, '6f', false); say(ov, 'I have an idea.', 900, 440, '6f', { size: 42 });
    fadeX(Sn(7), .3, .3);
  }

  /* ============ 7 — KEVIN'S TRAP ============ */
  {
    const F = finaleSet(7), { S, pan, cam, w, ov, P, runes, Y } = F;
    tl.set(pan, { x: 100 }, 0); tl.set(P.sz, { scaleX: .8, svgOrigin: '0 0' }, 0);
    const man = M4('manT', w, 860, 718, MS4, -1, { hold: `<g transform="translate(6,58) scale(.6)">${STONE}</g>` }), jul = jul2(M4('julian', w, 745, 718, JS, -1));
    w.appendChild(Y.shed); const kev = M4('kevin', w, 650, GY, KS, -1);
    calm(man, S); scare(jul, S); calm(kev, S); detBrows(kev, S, L('7e') - 2); tl.set([kev.bWorry, kev.bCalm], { opacity: 0 }, S); blinks([kev, jul], S + 1, Sn(8)); breathe4([kev], S, Sn(8));
    const fam = [['mom', 0, MOS], ['dad', -120, DS], ['kevin', 220, KS], ['julian', 110, JS]].map(([n, x, s]) => { const c = M4(n, w, x, GY, s, 1); calm(c, 0); dup4(c); if (n === 'julian') jul2(c); return c; });
    const dk = fam[2]; fam.forEach(c => { walk(c, S, 2.6, .32, 14); tl.to(c.pos, { x: '+=110', duration: 2.6, ease: 'none' }, S); rest(c, S + 2.6); });
    const nbr = Array.from({ length: 8 }, (_, i) => { const c = M4(['nA', 'nB', 'nC', 'nD'][i % 4], w, -380 + i * 62, 740 - (i % 3) * 12, .78 - (i % 3) * .06, 1, { shadow: false }); calm(c, 0); dup4(c); return c; });
    // Kevin baits his double
    talk(kev, '7a', true); tl.to(kev.armR, { rotation: -120, duration: .2, transformOrigin: TOP }, L('7a')).to(kev.armL, { rotation: 120, duration: .2, transformOrigin: TOP }, L('7a'));
    const zS = { s: 1, ox: 0, oy: 0, px: 100 }, kS = scr4(650, 520, zS), dS = scr4(330, 520, zS);
    say(ov, 'You want to be me?!', kS[0], kS[1], '7a', { size: 42, fill: '#ef4444' });
    walk(dk, L('7a') + .2, 1.2, .3, 16); tl.to(dk.pos, { x: 400, duration: 1.2, ease: 'none' }, L('7a') + .2); rest(dk, L('7a') + 1.4);
    talk(kev, '7b', true); tl.fromTo(kev.armR, { rotation: -60 }, { rotation: -100, duration: .18, yoyo: true, repeat: 5, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, L('7b')); say(ov, 'Then come get me!', kS[0], kS[1], '7b', { size: 42, fill: '#ef4444' });
    tl.to(kev.armL, { rotation: 0, duration: .3, transformOrigin: TOP }, E('7b') + .2);
    tl.to(headOf(dk), { keyframes: { rotation: [0, 16, 10, 26] }, duration: 1.4, ease: 'none', transformOrigin: '50% 90%' }, L('7c'));
    say(ov, "You're not special anymore.\nNobody needs you.", dS[0] + 60, dS[1], '7c', { ...EVIL, size: 36 });
    tl.to(jul.pos, { x: 715, duration: .4 }, L('7d') - .4); calm(jul, L('7d')); tl.set(jul.sweat, { opacity: 0 }, L('7d'));
    talk(kev, '7d', false); say(ov, 'Julian does.', kS[0], kS[1], '7d', { size: 44, fill: '#22c55e' });
    zoomTo(cam, L('7d') - .2, .4, 1, 1.25, 650, 600, 'power2.out'); zoomTo(cam, E('7d') + .5, .3, 1.25, 1, 650, 600, 'power2.in');
    tl.to(jul.pos, { x: 745, duration: .3 }, E('7d') + .6);
    // the charge, the duck, the stone
    const cT = E('7d') + .9; tl.to(dk.armR, { rotation: -90, duration: .2, transformOrigin: TOP }, cT).to(dk.armL, { rotation: 90, duration: .2, transformOrigin: TOP }, cT); run(dk, cT, .8); tl.to(dk.pos, { x: 600, duration: .8, ease: 'power2.in' }, cT);
    turn4(kev, 1, cT + .2); run(kev, cT + .2, .6); tl.to(kev.pos, { x: 1170, duration: .6, ease: 'power2.out' }, cT + .2); rest(kev, cT + .8); tl.to(kev.root, { scaleY: .82, duration: .2, transformOrigin: '50% 100%' }, cT + .8).to(kev.root, { scaleY: 1, duration: .3, transformOrigin: '50% 100%' }, Sn(8) - 1.5);
    rest(dk, cT + .8); tl.to(dk.root, { rotation: 20, duration: .2, transformOrigin: '50% 100%' }, cT + .8);
    turn4(man, -1, cT + .1); run(man, cT + .1, .5); tl.to(man.pos, { x: 690, y: GY, duration: .5 }, cT + .1); rest(man, cT + .6);
    const pT = cT + .9; tl.to(man.root, { rotation: 30, duration: .2, transformOrigin: '50% 100%' }, pT - .2).to(man.armR, { rotation: -10, duration: .2, transformOrigin: TOP }, pT - .2);
    glowRunes(runes, pT); flash4(ov, pT, .7, '#e8dcff', .5); shock4(w, 520, 820, pT, '#d8c0ff', 4, 1200); quake(cam, pT, 1.2, 12);
    sfx(ov, 'SHRIIIEEEEK!!', 700, 260, pT + .1, { size: 104, fill: '#f4e8ff', stroke: '#2a0a3a', hold: 1.6, rot: -4 });
    tl.to(P.sz, { scaleX: 1.5, scaleY: 1.5, duration: 1.4, ease: 'back.out(1.6)', svgOrigin: '0 0' }, pT + .2);
    // their disguises peel away into faceless things ... and the doorway drags them in
    const shp = fam.concat(nbr.slice(4)).map((c, i) => {
      const x0 = gsap.getProperty(c.pos, 'x'), sh = shade4(w, 0, GY, .62 - (i > 3 ? .12 : 0), 1, { grin: i < 4 }); tl.set(sh.pos, { opacity: 0, x: c === dk ? 600 : x0 + (i < 4 ? 110 : 0) }, 0);
      const t = pT + .5 + i * .14; tl.to(c.pos, { opacity: 0, duration: .5 }, t).to(sh.pos, { opacity: 1, duration: .5 }, t);
      for (let k = 0; k < 6; k++) { const pc = html(w, `<path d="M0 0 l18 -6 l6 14 l-16 8Z" fill="#f0cfb4" stroke="#7a5a42" stroke-width="2" opacity="0"/>`).firstChild; const px = (c === dk ? 600 : x0 + (i < 4 ? 110 : 0)) + rnd(-30, 30), py = GY - rnd(80, 260); tl.fromTo(pc, { x: px, y: py, opacity: 1, rotation: 0 }, { x: px + rnd(-60, 120), y: py - rnd(40, 160), rotation: rnd(-300, 300), opacity: 0, duration: .9, ease: 'power2.out', immediateRender: false }, t); }
      tl.fromTo(sh.aL, { rotation: -40 }, { rotation: 30, duration: .14, yoyo: true, repeat: 20, ease: 'none', svgOrigin: '0 0', immediateRender: false }, t + .6);
      const dT = t + 1.6 + (i % 4) * .3; tl.to(sh.pos, { x: 520, y: 640, rotation: rnd(-200, 200), duration: 1.4 + (i % 3) * .2, ease: 'power2.in' }, dT).to(sh.pos, { opacity: 0, duration: .25 }, dT + 1.2 + (i % 3) * .2);
      if (i < 4) { const sc = html(w, `<path d="M${(c === dk ? 600 : x0 + 110) - 20} ${GY + 6} L520 ${GY + 10} M${(c === dk ? 600 : x0 + 110) - 4} ${GY + 14} L520 ${GY + 18}" stroke="#1a0a06" stroke-width="4" opacity="0"/>`).firstChild; tl.to(sc, { opacity: .7, duration: .6 }, dT + .4); }
      return sh;
    });
    nbr.slice(0, 4).forEach((c, i) => { tl.to(c.pos, { x: 520, y: 640, rotation: 300, opacity: 0, duration: 1.4, ease: 'power2.in' }, pT + 1.5 + i * .25); });
    wind4(w, 60, pT + .4, Sn(8) - pT, 520, 590); leaves4(w, 40, pT + .4, Sn(8) - pT - .5, 520, 590);
    const dkS = scr4(560, 380, zS); say(ov, 'STOP!', dkS[0], dkS[1], '7e', { ...EVIL, size: 60, shake: true });
    tl.to(Y.shed, { x: 4, duration: .05, yoyo: true, repeat: 40, ease: 'none' }, pT + .2);
    scare(jul, pT); tl.set(jul.armR, { rotation: -150, transformOrigin: TOP }, pT).set(jul.armL, { rotation: -150, transformOrigin: TOP }, pT);
    turn4(kev, -1, Sn(8) - 1.4); scare(kev, Sn(8) - 1.2); tl.to(jul.pos, { x: 715, duration: .4 }, Sn(8) - 1.2);
  }

  /* ============ 8 — ONE LAST NIGHTMARE ============ */
  {
    const F = finaleSet(8), { S, pan, cam, w, ov, P, runes, Y } = F;
    tl.set(pan, { x: 100 }, 0); tl.set(P.sz, { scaleX: 1.5, scaleY: 1.5, svgOrigin: '0 0' }, 0); glowRunes(runes, S);
    const man = M4('manT', w, 1010, GY, MS4, -1), jul = jul2(M4('julian', w, 820, GY, JS, -1)), kev = M4('kevin', w, 910, GY, KS, -1, { hold: HOLDSTONE });
    tl.set(kev.armR.querySelector('.stoneH'), { opacity: 0 }, 0); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S); scare(jul, S); scare(kev, S); blinks([kev, jul, man], S + 1, Sn(9));
    wind4(w, 50, S, Sn(9) - S, 520, 590); leaves4(w, 26, S, Sn(9) - S, 520, 590);
    // the other mother breaks free (half-peeled: her face still clings on)
    const om = shade4(w, 400, GY, .7, 1, {}); const omf = html(om.bd, `<g transform="translate(0,-385) scale(.85)"><circle r="44" fill="#f2d4bc"/><path d="M-46 -2 Q-54 -58 0 -58 Q54 -58 46 -2 Q34 -34 0 -34 Q-34 -34 -46 -2Z" fill="#5a3a24"/><ellipse cx="-16" cy="5" rx="9" ry="11" fill="#050308"/><ellipse cx="16" cy="5" rx="9" ry="11" fill="#050308"/>${smileOverlay}<path d="M30 -10 l14 30 -8 20" stroke="#08060c" stroke-width="10" fill="none"/></g>`);
    tl.fromTo(om.pos, { x: 400, rotation: -20 }, { x: 430, rotation: -10, duration: .12, yoyo: true, repeat: 6, ease: 'none', immediateRender: false }, S);
    const bT = S + .9; tl.to(om.pos, { x: 660, rotation: 6, duration: .7, ease: 'power2.out' }, bT); tl.to(om.aR, { rotation: -70, svgOrigin: '0 0', duration: .3 }, bT); tl.to(om.aL, { rotation: -60, svgOrigin: '0 0', duration: .3 }, bT);
    say(ov, 'MY BABY!', 760, 480, '8a', { ...EVIL, size: 56, shake: true });
    talk(jul, '8b', false); hop4(jul, L('8b'), 20); say(ov, 'NO!', 920, 620, '8b', { size: 60, fill: '#ef4444' });
    // Kevin jumps between them; the man shoves the creature away
    const jT = E('8b') + .2; tl.to(kev.pos, { x: 750, duration: .3, ease: 'power2.out' }, jT); hop4(kev, jT, 40); tl.to(kev.armR, { rotation: -80, duration: .2, transformOrigin: TOP }, jT).to(kev.armL, { rotation: 80, duration: .2, transformOrigin: TOP }, jT);
    tl.to(jul.pos, { x: 850, duration: .3 }, jT);
    tl.to(man.pos, { x: 720, duration: .25 }, jT + .4).to(man.armR, { rotation: -90, duration: .15, transformOrigin: TOP }, jT + .45).to(man.armL, { rotation: 90, duration: .15, transformOrigin: TOP }, jT + .45);
    sfx(ov, 'SHOVE', 640, 400, jT + .6, { size: 70, fill: '#fff', stroke: '#1b1230', hold: .5 }); tl.to(om.pos, { x: 520, rotation: -16, duration: .4, ease: 'power2.out' }, jT + .6);
    // ... but she grabs his coat and drags him toward the doorway
    const grab = html(w, `<path d="M0 0 L100 0" stroke="#08060c" stroke-width="9" stroke-linecap="round" opacity="0"/>`).firstChild;
    const dT = jT + 1.1; tl.set(grab, { opacity: 1 }, dT); tl.fromTo(grab, { attr: { d: 'M540 560 L690 600' } }, { attr: { d: 'M510 570 L620 610' }, duration: 4, ease: 'none', immediateRender: false }, dT);
    tl.to(om.pos, { x: 490, duration: 4, ease: 'none' }, dT); tl.to(man.pos, { x: 640, duration: 4, ease: 'power1.in' }, dT); tl.to(man.root, { rotation: -16, duration: .4, transformOrigin: '50% 100%' }, dT);
    tl.fromTo(man.legL, { rotation: -20 }, { rotation: 10, duration: .2, yoyo: true, repeat: 18, ease: 'none', transformOrigin: TOP, immediateRender: false }, dT);
    turn4(man, 1, dT); tl.to(man.armR, { rotation: -95, duration: .3, transformOrigin: TOP }, dT + .1); tl.to(man.armL, { rotation: 0, duration: .3, transformOrigin: TOP }, dT + .1);
    tl.to(kev.armL, { rotation: 0, duration: .2, transformOrigin: TOP }, L('8c') - .2); tl.to(kev.armR, { rotation: -92, duration: .2, transformOrigin: TOP }, L('8c') - .2);
    talk(kev, '8c', true); say(ov, 'TAKE MY HAND!', 850, 510, '8c', { size: 52, fill: '#ef4444' });
    // he looks through the portal: Sarah
    const lT = E('8c') + .7; turn4(man, -1, lT); calm(man, lT + .3);
    const cu = html(ov, '<g opacity="0"></g>').firstChild; tl.set(cu, { opacity: 1 }, lT + .4).set(cu, { opacity: 0 }, L('8e') - .2);
    html(cu, `<rect x="-200" y="-100" width="2000" height="1100" fill="#08060c"/><defs><clipPath id="sc48"><ellipse cx="800" cy="450" rx="560" ry="430"/></clipPath></defs><ellipse cx="800" cy="450" rx="640" ry="500" fill="url(#glowC)" opacity=".7"/>`);
    const ci = html(html(cu, `<g clip-path="url(#sc48)"></g>`).firstChild, ''); const ct = html(ci, ''); gsap.set(ct, { x: 800, y: 450 }); townArt(ct, 1200, 900);
    const sar = M4('sarah', ci, 820, 1000, 2.3, -1); calm(sar, 0); breathe4([sar], lT, L('8e'));
    html(cu, `<ellipse cx="800" cy="450" rx="560" ry="430" fill="none" stroke="#f4fbff" stroke-width="12"/>`);
    tl.to(sar.armR, { rotation: -80, duration: 1.2, ease: 'sine.inOut', transformOrigin: TOP }, lT + 1);
    tl.fromTo(cu, { scale: 1, svgOrigin: '800 450' }, { scale: 1.1, svgOrigin: '800 450', duration: 3.6, ease: 'none', immediateRender: false }, lT + .4);
    say(cu, 'Sarah?', 800, 150, '8d', { ...MANB, size: 52, noTail: true });
    // he gives Kevin the stone
    tl.to(man.root, { rotation: -8, duration: .3, transformOrigin: '50% 100%' }, L('8e')); turn4(man, 1, L('8e')); talk(man, '8e', false);
    say(ov, 'Kevin, listen to me. When your parents\ncome through, break the stone.', 740, 490, '8e', { ...MANB, size: 32 });
    const tT = E('8e') - 1.2, fly = stoneAt(w, 0, 0, 1); tl.set(fly, { opacity: 0 }, 0); tl.to(man.armL, { rotation: -60, duration: .2, transformOrigin: TOP }, tT - .2);
    tl.set(fly, { opacity: 1 }, tT).fromTo(fly, { x: 660, y: 560 }, { keyframes: { x: [660, 710, 760], y: [560, 480, 580] }, rotation: 360, duration: .5, ease: 'none', immediateRender: false }, tT).set(fly, { opacity: 0 }, tT + .5).set(kev.armR.querySelector('.stoneH'), { opacity: 1 }, tT + .5);
    tl.to(kev.armR, { rotation: -60, duration: .2, transformOrigin: TOP }, tT + .4);
    talk(kev, '8f', true); say(ov, 'But what about you?!', 850, 510, '8f', { size: 42 });
    calm(man, L('8g')); talk(man, '8g', false); say(ov, "I've waited seventeen years to find her.", 740, 490, '8g', { ...MANB, size: 34 });
    zoomTo(cam, L('8g') - .2, 3, 1, 1.3, 640, 560, 'sine.inOut');
    // he carries the creature into the doorway
    const eT = E('8g') + .5; turn4(man, -1, eT); tl.set(grab, { opacity: 0 }, eT); tl.to(man.armR, { rotation: -80, duration: .2, transformOrigin: TOP }, eT).to(man.armL, { rotation: 80, duration: .2, transformOrigin: TOP }, eT);
    walk(man, eT + .2, 1.6, .25, 18); tl.to(man.pos, { x: 520, y: 640, opacity: 0, duration: 1.8, ease: 'power1.in' }, eT + .2); tl.to(om.pos, { x: 520, y: 640, rotation: -60, opacity: 0, duration: 1.5, ease: 'power1.in' }, eT + .3);
    flash4(ov, eT + 1.8, .6, '#e8f4ff', .4); tl.to(P.sz, { scaleX: 1.7, scaleY: 1.7, duration: .2, yoyo: true, repeat: 1, svgOrigin: '0 0' }, eT + 1.8);
    tl.to(kev.armR, { rotation: -95, duration: .2, transformOrigin: TOP }, eT + .4); tl.to(kev.pos, { x: 700, duration: .8 }, eT + .5);
    fadeX(Sn(9), .3, .3);
  }
