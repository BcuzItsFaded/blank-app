
  /* ============ 9 — THE FINAL ESCAPE ============ */
  {
    const F = finaleSet(9), { S, pan, cam, w, ov, P, runes, Y } = F;
    tl.set(pan, { x: 100 }, 0); tl.set(P.sz, { scaleX: 1.5, scaleY: 1.5, svgOrigin: '0 0' }, 0); glowRunes(runes, S);
    const kev = M4('kevin', w, 860, GY, KS, -1, { hold: HOLDSTONE }), jul = jul2(M4('julian', w, 960, GY, JS, -1));
    scare(kev, S); scare(jul, S); blinks([kev, jul], S + 1, Sn(10)); wind4(w, 40, S, 16, 520, 590);
    const dad = M4('dad', w, 520, 640, DS, 1), mom = M4('mom', w, 520, 640, MOS, 1), man = M4('manT', w, 520, 640, MS4, 1), sar = M4('sarah', w, 520, 640, 1.3, 1);
    [dad, mom, man, sar].forEach(c => { scare(c, S); tl.set(c.sweat, { opacity: 0 }, S); tl.set(c.pos, { opacity: 0 }, 0); });
    // ---- the other side: the abandoned town ----
    const A = html(ov, '<g opacity="0"></g>').firstChild; const aw = html(A, ''); const at = html(aw, ''); gsap.set(at, { x: 800, y: 380 }); townArt(at, 2000, 1000);
    html(aw, `<rect x="-200" y="560" width="2000" height="400" fill="#4a4e48"/><ellipse cx="1330" cy="520" rx="170" ry="300" fill="url(#glowC)" opacity=".8"/><defs><clipPath id="dc49"><ellipse cx="1330" cy="520" rx="130" ry="250"/></clipPath>${GL('dg49', '#4a0c10', '#9a2a14')}</defs><g clip-path="url(#dc49)"><rect x="1150" y="260" width="360" height="520" fill="url(#dg49)"/><rect x="1150" y="640" width="360" height="140" fill="#1e2a18"/></g><ellipse cx="1330" cy="520" rx="130" ry="250" fill="none" stroke="#f4fbff" stroke-width="9"/>`);
    const tkev = M4('kevin', aw, 1370, 760, .9, -1); scare(tkev, S); tl.set(tkev.armR, { rotation: -100, transformOrigin: TOP }, S);
    const aOn = (a, b) => tl.set(A, { opacity: 1 }, a).set(A, { opacity: 0 }, b);
    const amom = M4('mom', aw, -150, 790, 1.2, 1), adad = M4('dad', aw, -260, 800, 1.25, 1), aman = M4('manT', aw, -500, 800, 1.2, 1), asar = M4('sarah', aw, -620, 800, 1.15, 1);
    [amom, adad, aman, asar].forEach(c => { scare(c, S); tl.set(c.sweat, { opacity: 0 }, S); });
    const hord = Array.from({ length: 22 }, (_, i) => { const x = rnd(-950, 150), y = 640 + (i % 4) * 40, s = .38 + (i % 4) * .08, c = shade4(aw, x, y, s, 1, { grin: true }); tl.set(c.pos, { opacity: 0 }, 0); tl.to(c.pos, { opacity: 1, duration: .6 }, S + rnd(0, 2.5)); shadeWalk(c, S, 10, .22); tl.to(c.pos, { x: x + 650, duration: 10, ease: 'none' }, S); return c; });
    aOn(S, S + 5.6); run(adad, S, 5); run(amom, S + .1, 5); run(aman, S, 10); run(asar, S, 10);
    tl.to(adad.pos, { x: 1240, duration: 4.6, ease: 'none' }, S).to(amom.pos, { x: 1180, duration: 4.8, ease: 'none' }, S + .2);
    tl.to(aman.pos, { x: 560, duration: 5.6, ease: 'none' }, S).to(asar.pos, { x: 460, duration: 5.6, ease: 'none' }, S);
    tl.fromTo(aw, { scale: 1, svgOrigin: '800 600' }, { scale: 1.12, svgOrigin: '800 600', duration: 5.6, ease: 'none', immediateRender: false }, S);
    say(A, 'MOM! DAD! HURRY!', 1330, 420, '9a', { size: 46, fill: '#ef4444' });
    // dad leaps through first, then mom
    tl.to(adad.pos, { x: 1340, y: 640, opacity: 0, duration: .4, ease: 'power1.in' }, S + 4.6).to(amom.pos, { x: 1320, y: 640, opacity: 0, duration: .4, ease: 'power1.in' }, S + 5.0);
    // ---- this side: they come tumbling out ----
    const bT = S + 5.6; tl.set(dad.pos, { opacity: 1 }, bT - .3).fromTo(dad.pos, { x: 560, y: 600, rotation: -60 }, { x: 760, y: GY, rotation: 0, duration: .5, ease: 'power2.in', immediateRender: false }, bT - .3);
    tl.set(mom.pos, { opacity: 1 }, bT + .2).fromTo(mom.pos, { x: 560, y: 600, rotation: -60 }, { x: 680, y: GY, rotation: 0, duration: .5, ease: 'power2.in', immediateRender: false }, bT + .2);
    thud(ov, 'THUMP', 860, 700, bT + .2, { size: 60 }); thud(ov, 'THUMP', 760, 720, bT + .7, { size: 60 });
    turn4(dad, -1, bT + .9); turn4(mom, -1, bT + 1.1); tl.to(dad.armR, { rotation: -90, duration: .3, transformOrigin: TOP }, bT + 1.0); tl.to(mom.armR, { rotation: -90, duration: .3, transformOrigin: TOP }, bT + 1.2);
    tl.to(dad.pos, { x: 680, duration: .5 }, bT + 1).to(mom.pos, { x: 610, duration: .5 }, bT + 1.2);
    talk(kev, '9b', true); hop4(kev, L('9b'), 18); say(ov, 'COME ON!', 960, 500, '9b', { size: 56, fill: '#ef4444' });
    // the other side again: the man and Sarah, the creatures closing in, hands reaching through
    const a2 = E('9b') + .2; aOn(a2, a2 + 2.2);
    tl.set(aman.pos, { x: 900 }, a2).set(asar.pos, { x: 800 }, a2); tl.to(aman.pos, { x: 1220, duration: 1.6, ease: 'none' }, a2).to(asar.pos, { x: 1150, duration: 1.8, ease: 'none' }, a2);
    hord.forEach((c, i) => tl.set(c.pos, { x: 560 + (i % 8) * 70 }, a2)); hord.forEach((c, i) => tl.to(c.pos, { x: `+=${300}`, duration: 2, ease: 'none' }, a2));
    const hands = html(A, `<g opacity="0"><path d="M1330 460 L1170 560" stroke="#4a6a5a" stroke-width="34" stroke-linecap="round"/><circle cx="1170" cy="560" r="20" fill="#f0cfb4"/><path d="M1330 520 L1120 610" stroke="#d86a8a" stroke-width="30" stroke-linecap="round"/><circle cx="1120" cy="610" r="18" fill="#f2d4bc"/></g>`).firstChild;
    tl.set(hands, { opacity: 1 }, a2 + 1.0); tl.to(aman.pos, { x: 1330, y: 640, opacity: 0, duration: .4 }, a2 + 1.6).to(asar.pos, { x: 1320, y: 640, opacity: 0, duration: .4 }, a2 + 1.8);
    // they're through
    const cT = a2 + 2.2; tl.set(man.pos, { opacity: 1 }, cT).fromTo(man.pos, { x: 560, y: 610, rotation: -50 }, { x: 980, y: GY, rotation: 0, duration: .5, ease: 'power2.in', immediateRender: false }, cT);
    tl.set(sar.pos, { opacity: 1 }, cT + .2).fromTo(sar.pos, { x: 560, y: 610, rotation: -50 }, { x: 1080, y: GY, rotation: 0, duration: .5, ease: 'power2.in', immediateRender: false }, cT + .2);
    tl.to([dad.armR, mom.armR], { rotation: 0, duration: .3, transformOrigin: TOP }, cT + .2); tl.to(kev.pos, { x: 820, duration: .3 }, cT);
    // the doorway tears wide open; something enormous pushes through
    const xT = cT + .9; tl.to(P.sz, { scaleX: 2.6, scaleY: 1.9, duration: .8, ease: 'back.out(1.4)', svgOrigin: '0 0' }, xT); quake(cam, xT, 3.6, 9);
    const face = html(P.town.parentNode, `<g opacity="0"><ellipse cx="0" cy="10" rx="120" ry="150" fill="#d8d2c6"/><ellipse cx="-42" cy="-30" rx="24" ry="30" fill="#050308"/><ellipse cx="42" cy="-30" rx="24" ry="30" fill="#050308"/><circle cx="-42" cy="-30" r="3" fill="#fff"/><circle cx="42" cy="-30" r="3" fill="#fff"/><path d="M-90 40 Q0 150 90 40 Q0 80 -90 40Z" fill="#3a0610"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-80 + i * 16} ${46 + Math.abs(i - 5) * -2 + 6} l7 14 l7 -14Z" fill="#f4f0e4"/>`).join('')}<path d="M-60 -90 l18 26 M50 -100 l-10 30" stroke="#8a8478" stroke-width="3"/></g>`).firstChild;
    tl.set(face, { opacity: 1 }, xT + .5); tl.fromTo(face, { scale: .2, y: 120, transformOrigin: '50% 50%' }, { scale: 1.25, y: 0, transformOrigin: '50% 50%', duration: 1.4, ease: 'power2.out', immediateRender: false }, xT + .5); tl.fromTo(face, { rotation: -3 }, { rotation: 3, duration: .1, yoyo: true, repeat: 30, ease: 'none', transformOrigin: '50% 50%', immediateRender: false }, xT + 1.9);
    [dad, mom, man, sar, jul].forEach(c => scare(c, xT + .6)); tl.to([kev.pos], { x: 880, duration: .3 }, xT + .7);
    say(ov, 'YOU BELONG TO US!', 620, 120, '9c', { ...EVIL, size: 66, noTail: true, shake: true }); zoomTo(cam, xT + .5, 2.2, 1, .92, 520, 600, 'power2.out');
    // Kevin smashes the stone
    const sT = E('9c') - .2; turn4(kev, -1, sT - 1); detBrows(kev, sT - 1); tl.set([kev.bWorry, kev.bCalm], { opacity: 0 }, sT - 1);
    tl.to(kev.armR, { rotation: -175, duration: .4, transformOrigin: TOP }, sT - .6).to(kev.armR, { rotation: -20, duration: .12, ease: 'power3.in', transformOrigin: TOP }, sT + .1);
    const bT2 = sT + .22; const wf = blk4(ov, 0, '#fff'); tl.set(wf, { opacity: 1 }, bT2).to(wf, { opacity: 0, duration: 2.4, ease: 'power2.in' }, bT2 + .5);
    sfx(ov, 'KRA-KOOOM!', 800, 450, bT2, { size: 150, fill: '#fff6c0', stroke: '#3a1a08', hold: .45 });
    shock4(w, 860, 800, bT2, '#fff', 3, 1600);
    tl.set(P.sz, { scaleX: 0, scaleY: 0, svgOrigin: '0 0' }, bT2 + .3); tl.set(runes, { opacity: 0 }, bT2 + .3); tl.set(kev.armR.querySelector('.stoneH'), { opacity: 0 }, bT2);
    const shards = html(w, `<g opacity="0">${[[-30, 6], [10, -2], [32, 8], [-6, 12], [20, 14]].map(([x, y]) => `<path d="M${830 + x} ${800 + y} l9 -5 5 7 -7 5Z" fill="#7a7d84"/>`).join('')}</g>`).firstChild; tl.set(shards, { opacity: 1 }, bT2 + .3);
    [dad, mom, man, sar, jul, kev].forEach((c, i) => tl.set(c.root, { rotation: i % 2 ? 80 : -80, transformOrigin: '50% 100%' }, bT2 + .3).to(c.root, { rotation: 0, duration: .8, transformOrigin: '50% 100%' }, bT2 + 2.4 + i * .15));
    const smk = html(w, ''); smoke(smk, 520, 760, bT2 + .5, 8, .1, 3.5, '#d8d0c8', .4);
    tl.to(Y.sun, { opacity: .4, duration: 2 }, bT2 + 1);
    // the marks fade from Julian's wrist
    const wc = wrist4(ov, '#f8dcc4', '#facc15', bT2 + 3.0, Sn(10) - .3, { fadeOut: true }); tl.to(wc.mk, { opacity: 0, duration: 1.8, ease: 'power1.in' }, bT2 + 3.6);
    for (let i = 0; i < 10; i++) { const sp = html(wc.g, `<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="#fff8c0" opacity="0"/>`).firstChild; const x = 680 + rnd(-60, 60), y = 450 + rnd(-60, 60); tl.fromTo(sp, { x, y, opacity: 0, scale: .3 }, { opacity: 1, scale: 1.3, y: y - 40, duration: .5, yoyo: true, repeat: 1, immediateRender: false }, bT2 + 4.0 + i * .12); }
    tl.to('#fade', { opacity: 1, duration: .5 }, Sn(10) - .5).to('#fade', { opacity: 0, duration: .8 }, Sn(10) + .1);
  }

  /* ============ 10 — FINALLY HOME ============ */
  {
    const { S, pan, cam, w, ov } = lay4(10); const Y = yard4(w, 'yd410', 'dawn');
    tl.set(pan, { x: 100 }, 0); tl.fromTo(Y.sun, { y: 120 }, { y: -60, duration: 20, ease: 'sine.out', immediateRender: false }, S);
    const glow = blk4(ov, 0, '#ffcf80'); glow.style.mixBlendMode = 'soft-light'; tl.to(glow, { opacity: .5, duration: 3 }, S);
    // birds
    for (let i = 0; i < 7; i++) { const b = html(w, `<path d="M-14 0 Q-7 -8 0 0 Q7 -8 14 0" stroke="#3a3a4a" stroke-width="3" fill="none"/>`).firstChild; const y = 120 + i * 26; tl.fromTo(b, { x: -200 - i * 80, y }, { x: 1700, y: y - 60, duration: 12, ease: 'none', immediateRender: false }, S + i * 1.2); tl.fromTo(b, { scaleY: 1 }, { scaleY: -.6, duration: .18, yoyo: true, repeat: 60, ease: 'sine.inOut', immediateRender: false }, S + i * 1.2); }
    ['tweet', 'chirp!', 'tweet tweet'].forEach((t, i) => sfx(ov, t, [300, 1300, 700][i], [140, 110, 90][i], S + .6 + i * 1.6, { size: 38, fill: '#fff', stroke: '#4a78c8', hold: 1.0, rot: i % 2 ? 6 : -6 }));
    const kev = M4('kevin', w, 560, GY, KS, 1), jul = jul2(M4('julian', w, 660, GY, JS, -1)), mom = M4('mom', w, 620, GY - 6, MOS, 1), dad = M4('dad', w, 780, GY, DS, -1);
    w.appendChild(kev.pos); w.appendChild(jul.pos);
    const man = M4('manT', w, 1240, GY, MS4, 1), sar = M4('sarah', w, 1330, GY, 1.3, 1);
    [kev, jul, mom, dad, man, sar].forEach(c => calm(c, S)); blinks([jul, mom, dad, man, sar], S + 1, Sn(11)); breathe4([kev, jul, mom, dad, man, sar], S, Sn(11));
    // the hug
    tl.to(mom.root, { rotation: 8, duration: .6, transformOrigin: '50% 100%' }, S + .8).to(mom.armR, { rotation: -70, duration: .5, transformOrigin: TOP }, S + .8).to(mom.armL, { rotation: 70, duration: .5, transformOrigin: TOP }, S + .8);
    tl.to(kev.armR, { rotation: -50, duration: .4, transformOrigin: TOP }, S + 1).to(jul.armR, { rotation: -60, duration: .4, transformOrigin: TOP }, S + 1);
    tl.to(dad.armR, { rotation: -60, duration: .5, transformOrigin: TOP }, S + 1.4);
    tl.fromTo([kev.pos, jul.pos, mom.pos], { y: '+=0' }, { y: '-=4', duration: .5, yoyo: true, repeat: 15, ease: 'sine.inOut', immediateRender: false }, S + 1.2);
    for (let i = 0; i < 6; i++) { const h = html(w, `<path d="M0 6 C-14 -6 -8 -18 0 -10 C8 -18 14 -6 0 6Z" fill="#ff7a9c" opacity="0"/>`).firstChild; const x = 560 + rnd(0, 140); tl.fromTo(h, { x, y: 480, opacity: 0, scale: .5 }, { y: 360, opacity: .95, scale: 1.2, duration: 1.4, ease: 'sine.out', immediateRender: false }, S + 1.4 + i * .5).to(h, { opacity: 0, duration: .4 }, S + 2.6 + i * .5); }
    talk(mom, '10a', false); say(ov, "You're safe. You're both safe.", 720, 470, '10a', { ...MOMB, size: 38 });
    talk(jul, '10b', true); say(ov, 'Mommy!', 760, 600, '10b', { size: 46, fill: '#ef4444' });
    closedEyes(kev, E('10b') + .1, L('10d') - .3); tears4(w, 590, 440, E('10b') + .1, 3.0); tl.fromTo(kev.bob, { y: 0 }, { y: 3, duration: .2, yoyo: true, repeat: 12, ease: 'sine.inOut', immediateRender: false }, E('10b') + .1);
    // the man and his wife watching the sunrise
    zoomTo(cam, E('10b') + .4, 1.6, 1, 1.25, 1000, 650, 'sine.inOut');
    tl.to(man.armR, { rotation: -30, duration: .4, transformOrigin: TOP }, S + 1).to(sar.armL, { rotation: 30, duration: .4, transformOrigin: TOP }, S + 1);
    turn4(man, -1, L('10c') - .3); calm(man, L('10c')); talk(man, '10c', false); say(ov, 'Thank you, Kevin.', 1300, 360, '10c', { ...MANB, size: 40 });
    tl.to([mom.armR, mom.armL], { rotation: 0, duration: .4, transformOrigin: TOP }, L('10d') - .6).to(mom.root, { rotation: 0, duration: .4, transformOrigin: '50% 100%' }, L('10d') - .6);
    talk(kev, '10d', false); say(ov, 'Is it over?', 760, 400, '10d', { size: 42 });
    talk(man, '10e', false); gest4(man, '10e', 'R', -40, -70); say(ov, "That doorway is gone.\nIt can't open again.", 1300, 360, '10e', { ...MANB, size: 36 });
    // Kevin looks behind the shed: nothing there at all
    const lT = E('10e') + .3; turn4(kev, -1, lT); zoomTo(cam, lT, 2.4, 1.25, 1.9, 380, 700, 'sine.inOut');
    const bfly = html(w, `<g><path d="M0 0 Q-14 -16 -18 -2 Q-12 8 0 0 Q12 8 18 -2 Q14 -16 0 0Z" fill="#ffd23f" stroke="#a0700a" stroke-width="1.5"/></g>`).firstChild;
    tl.fromTo(bfly, { x: 380, y: 720 }, { keyframes: { x: [380, 440, 500, 560, 620], y: [720, 660, 700, 640, 600] }, duration: 3, ease: 'none', immediateRender: false }, lT + .3); tl.fromTo(bfly, { scaleX: 1 }, { scaleX: .2, duration: .1, yoyo: true, repeat: 30, ease: 'none', immediateRender: false }, lT + .3);
    tl.to('#fade', { opacity: 1, duration: .6 }, Sn(11) - .6).to('#fade', { opacity: 0, duration: .6 }, Sn(11) + .1);
  }

  /* ============ 11 — THE FINAL TWIST ============ */
  {
    const { S, pan, cam, w, ov } = lay4(11);
    const A = html(w, ''), B = html(w, '<g opacity="0"></g>').firstChild;
    const BR = bedroom4(A, 'br411');
    const kev = M4('kevin', A, 640, 600, 1.0, 1, { shadow: false }), jul = jul2(M4('julian', A, 1110, 610, .78, -1, { shadow: false }));
    tl.set(kev.root, { rotation: -90, svgOrigin: '0 0' }, 0); tl.set(jul.root, { rotation: -90, svgOrigin: '0 0' }, 0); calm(kev, 0); calm(jul, 0); closedEyes(kev, 0); closedEyes(jul, 0);
    html(A, `<rect x="470" y="575" width="220" height="80" rx="24" fill="#2563eb" stroke="#1e3a8a" stroke-width="5"/><rect x="1060" y="590" width="190" height="74" rx="24" fill="#f59e0b" stroke="#a16207" stroke-width="5"/>`);
    html(A, `<ellipse cx="980" cy="770" rx="26" ry="11" fill="#ef4444" stroke="#7a1a1a" stroke-width="3"/><rect x="960" y="770" width="40" height="4" fill="#fff"/><ellipse cx="1030" cy="776" rx="26" ry="11" fill="#22c55e" stroke="#14532d" stroke-width="3"/><rect x="1010" y="776" width="40" height="4" fill="#fff"/>`);
    tl.fromTo([kev.bob, jul.bob], { y: 0 }, { y: -3, duration: 1.4, yoyo: true, repeat: 6, ease: 'sine.inOut', immediateRender: false }, S);
    zzz(A, 420, 520, S + .5, 6); zzz(A, 1300, 540, S + 1.3, 5);
    const nl = html(A, `<g transform="translate(160,690)"><path d="M0 -18 L5 -5 L18 0 L5 5 L0 18 L-5 5 L-18 0 L-5 -5Z" fill="#fff4a0"/><circle r="60" fill="url(#glowY)" opacity=".6"/></g>`);
    const card = html(ov, `<g opacity="0"><rect x="-200" y="-100" width="2000" height="1100" fill="#000" opacity=".55"/><text x="800" y="470" text-anchor="middle" class="bang" font-size="96" fill="#f4ecd8">THREE WEEKS LATER</text></g>`).firstChild;
    tl.to(card, { opacity: 1, duration: .5 }, S + .2).to(card, { opacity: 0, duration: .5 }, S + 2.8);
    const mom = M4('mom', A, 1750, GY, 1.4, -1); calm(mom, S); walk(mom, S + 2.4, 1.6, .24, 20); tl.to(mom.pos, { x: 900, duration: 1.6, ease: 'power1.out' }, S + 2.4); rest(mom, S + 4.0);
    tl.to(mom.armR, { rotation: -165, duration: .3, transformOrigin: TOP }, S + 4.0); tl.to(BR.lv, { rotation: 90, svgOrigin: '0 0', duration: .25 }, S + 4.4); sfx(A, 'click', 800, 500, S + 4.4, { size: 40, fill: '#fff', stroke: '#0a0a10', hold: .4 });
    tl.to(mom.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, S + 4.8); turn4(mom, 1, L('11a') - .4);
    talk(mom, '11a', false); say(ov, 'Goodnight, boys.', 900, 440, '11a', { ...MOMB, size: 40 });
    walk(mom, E('11a') + .1, 1.3, .24, 20); tl.to(mom.pos, { x: 1750, duration: 1.3, ease: 'power1.in' }, E('11a') + .1);
    const dk = blk4(A, 0, '#05060f'); tl.to(dk, { opacity: .55, duration: .15 }, E('11a') + 1.0); sfx(A, 'click', 1500, 400, E('11a') + 1.0, { size: 34, fill: '#fff', stroke: '#0a0a10', hold: .3 });
    zoomTo(cam, S + .2, 6, 1, 1.12, 800, 600, 'sine.inOut');
    // ---- a different neighbourhood ----
    const bT = E('11a') + 2.4; tl.set(A, { opacity: 0 }, bT).set(B, { opacity: 1 }, bT); zoomTo(cam, bT, .01, 1.12, 1, 800, 600);
    html(B, `<defs>${GL('gr411', '#6a3a7a', '#4a2a5a')}</defs><rect x="-200" y="-100" width="2000" height="820" fill="url(#gr411)"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${-150 + (i % 12) * 150}" cy="${120 + Math.floor(i / 12) * 260}" r="10" fill="#8a5a9a" opacity=".5"/>`).join('')}<rect x="-200" y="700" width="2000" height="300" fill="#3a2a34"/><path d="M-200 700 H1800" stroke="#1e1418" stroke-width="10"/><rect x="40" y="300" width="160" height="120" fill="#fff" stroke="#c8a0d0" stroke-width="6"/><path d="M70 400 l30 -40 l30 40 Z M140 400 v-30 h30 v30" stroke="#ef4444" stroke-width="4" fill="none"/>`);
    const gw = win4(B, 1020, 300, 240, 300, { lit: '#060810', frame: '#f0e8f4', glass: .25 });
    const wom = M4('woman', gw.in, 1140, gw.y + gw.h * .7 + 152 * 1.12 * 1.5, 1.5, -1, { shadow: false }); calm(wom, 0);
    const cL = html(B, `<g><path d="M1000 280 H1140 V620 Q1100 600 1060 620 Q1030 600 1000 620Z" fill="#f9a8d4" stroke="#be5a8a" stroke-width="4"/><path d="M1030 290 V610 M1070 290 V610 M1110 290 V610" stroke="#e88ab8" stroke-width="5"/></g>`).firstChild;
    const cR = html(B, `<g><path d="M1140 280 H1280 V620 Q1240 600 1200 620 Q1170 600 1140 620Z" fill="#f9a8d4" stroke="#be5a8a" stroke-width="4"/><path d="M1170 290 V610 M1210 290 V610 M1250 290 V610" stroke="#e88ab8" stroke-width="5"/></g>`).firstChild;
    html(B, `<rect x="980" y="270" width="320" height="16" rx="6" fill="#c8a0d0"/>`);
    const girl = M4('girl', B, 470, GY + 20, 1.3, 1); calm(girl, bT); blinks([girl], bT + .5, Sn(11) + 18);
    html(B, `<rect x="280" y="690" width="460" height="26" fill="#c08a5a" stroke="#6a4020" stroke-width="5"/><rect x="300" y="716" width="420" height="190" fill="#a8744a" stroke="#6a4020" stroke-width="5"/><g transform="translate(590,680) rotate(-6)"><rect x="-70" y="-14" width="140" height="18" fill="#fff" stroke="#ccc" stroke-width="2"/><path d="M-50 0 l20 -10 20 10 M10 -2 h30" stroke="#ef4444" stroke-width="3" fill="none"/></g><rect x="400" y="674" width="40" height="8" rx="3" fill="#3b82f6"/><rect x="450" y="676" width="40" height="8" rx="3" fill="#22c55e"/>`);
    tl.fromTo(girl.armR, { rotation: -70 }, { rotation: -55, duration: .16, yoyo: true, repeat: 18, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, bT + .2);
    // three soft knocks
    const kT = bT + 1.6; for (let i = 0; i < 3; i++) { sfx(B, 'knock', 1140 + (i - 1) * 90, 250 - i * 10, kT + i * .55, { size: 40, fill: '#d8dce6', stroke: '#06060a', hold: .4, rot: i % 2 ? 6 : -6 }); tl.fromTo(gw.g, { x: 0 }, { x: 3, duration: .04, yoyo: true, repeat: 3, ease: 'none', immediateRender: false }, kT + i * .55); }
    tl.to(girl.armR, { rotation: 0, duration: .2, transformOrigin: TOP }, kT); tl.to(headOf(girl), { rotation: -8, duration: .3, transformOrigin: '50% 90%' }, kT + .3).to(headOf(girl), { rotation: 0, duration: .3, transformOrigin: '50% 90%' }, kT + 1.6);
    walk(girl, kT + 1.8, 1.4, .2, 22); tl.to(girl.pos, { x: 940, y: GY, duration: 1.4, ease: 'power1.inOut' }, kT + 1.8); rest(girl, kT + 3.2);
    const oT = kT + 3.4; tl.to(girl.armR, { rotation: -120, duration: .25, transformOrigin: TOP }, oT - .2); tl.to(cL, { x: -130, scaleX: .4, svgOrigin: '1000 280', duration: .6, ease: 'power2.out' }, oT).to(cR, { x: 0, scaleX: .4, svgOrigin: '1280 280', duration: .6, ease: 'power2.out' }, oT);
    tl.to(girl.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, oT + .6); zoomTo(cam, oT + .2, L('11b') + D('11b') - oT, 1, 1.35, 1100, 450, 'sine.inOut');
    say(ov, 'Sweetheart, your mommy sent me.', 1100, 210, '11b', { size: 38, fill: '#8a3a4a', bg: '#fdf0e6', stroke: '#c9a888', noTail: true });
    // the girl reaches for the latch
    const lT = E('11b') + .4; zoomTo(cam, lT, 1.6, 1.35, 2.2, 1140, 460, 'power2.inOut'); tl.to(girl.armR, { rotation: -150, duration: 1.2, ease: 'sine.inOut', transformOrigin: TOP }, lT);
    const latch = html(B, `<g transform="translate(1140,450)"><rect x="-22" y="-8" width="44" height="16" rx="5" fill="#9aa0a8" stroke="#333" stroke-width="3"/><g class="lv"><rect x="-4" y="-24" width="8" height="24" rx="3" fill="#c8ccd4" stroke="#333" stroke-width="2"/></g></g>`).firstChild;
    const wg = wom.pos.querySelector('.grin'); tl.set(wg, { opacity: 1 }, lT + 1.0).set(wom.mS, { opacity: 0 }, lT + 1.0);
    tl.to(latch.querySelector('.lv'), { rotation: -90, svgOrigin: '0 0', duration: .12 }, lT + 1.5); sfx(ov, 'CLICK.', 800, 450, lT + 1.5, { size: 150, fill: '#fff', stroke: '#0a0a10', hold: .35 });
    const bl = blk4(ov, 0); tl.set(bl, { opacity: 1 }, lT + 1.75);
    // narrator + end card
    const lines = ['KEVIN AND JULIAN ESCAPED.', 'THEIR FAMILY SURVIVED.', 'BUT THEIR WINDOW WAS NEVER THE ONLY ONE.'];
    const n1 = html(ov, `<g opacity="0">${lines.map((t, i) => `<text class="nl" x="800" y="${360 + i * 90}" text-anchor="middle" class="bang" font-size="${i === 2 ? 64 : 58}" fill="${i === 2 ? '#ef4444' : '#e8e4dc'}" opacity="0">${t}</text>`).join('')}</g>`).firstChild;
    [...n1.querySelectorAll('text')].forEach(t => t.setAttribute('class', 'bang'));
    tl.set(n1, { opacity: 1 }, L('11c')); [0, 1.6, 3.1].forEach((d, i) => tl.to(n1.children[i], { opacity: 1, duration: .5 }, L('11c') + d)); tl.to(n1, { opacity: 0, duration: .5 }, E('11c') + .4);
    const end = html(ov, `<g opacity="0"><text x="800" y="380" text-anchor="middle" class="bang" font-size="64" fill="#cfd6e6">DON'T OPEN THE WINDOW</text><text x="800" y="520" text-anchor="middle" class="bang" font-size="130" fill="#ef4444">END OF SERIES</text></g>`).firstChild;
    tl.fromTo(end, { opacity: 0, scale: .92, svgOrigin: '800 450' }, { opacity: 1, scale: 1, svgOrigin: '800 450', duration: .8, immediateRender: false }, E('11c') + .9);
    sfx(ov, 'knock  knock  knock', 800, 700, E('11c') + 2.4, { size: 40, fill: '#8a8e98', stroke: '#000', hold: 1.6 });
  }
