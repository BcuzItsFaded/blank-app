
  CAST.t1 = person('#f2c9a0', '#e05a5a', '#2b2f3a', '#fff', hairP('#3a2a1a'), {});
  CAST.t2 = person('#e0b48c', '#3a7ad0', '#6a6a72', '#fff', hairP('#1a1a1a'), {});
  CAST.t3 = person('#f0d0b0', '#e8c43a', '#3a3a52', '#fff', hairP('#8a5a2a'), {});
  const PHONE = '<g class="ph"><rect x="-9" y="26" width="18" height="30" rx="3" fill="#1a1a22" stroke="#555" stroke-width="2"/><rect x="-6" y="30" width="12" height="22" rx="2" fill="#7ab8ff"/></g>';

  /* ============ 5 — THE SACRIFICE ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const e = k => L(k) + D(k);
    const A = vw(sc, S - .2, L('5b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    plain(A, 'eclipse'); const hg = henge(A, 450, 1280, .95, '#6a6c74'); glowX(A, 450, 900, 600, '#8affc8');
    const gAura = glowX(A, 450, 1000, 640, '#8affc8');
    const fs = html(A, `<g transform="translate(450,1290)"><ellipse cx="0" cy="24" rx="110" ry="14" fill="#000" opacity=".35"/><g class="fs"><path d="M-62 0 L-54 -330 L-20 -380 L36 -372 L62 -320 L70 0Z" fill="#9a9ca6" stroke="#2a2c32" stroke-width="7"/><path d="M-30 -260 l12 70 M20 -300 l-10 60" stroke="#00000044" stroke-width="5" fill="none"/></g></g>`).firstChild;
    tl.set(fs, { y: -1500 }, 0).to(fs, { y: 0, duration: .9, ease: 'power3.in' }, L('5a') + .0);
    const lT = L('5a') + .9;
    thud(A, 'BOOOM!', 450, 700, lT, { size: 110, fill: '#ffe27a' }); shake(A, lT, 22, 1); burst(A, 450, 1300, lT, 28, '#d0c0a0', 40, 360); smoke(A, 450, 1300, lT, 6, .08, 2, '#6a5a4a', .5);
    const rg = html(A, `<ellipse cx="450" cy="1310" rx="10" ry="4" fill="none" stroke="#ffe27a" stroke-width="12"/>`).firstChild;
    tl.fromTo(rg, { attr: { rx: 10, ry: 4 }, opacity: 1 }, { attr: { rx: 480, ry: 150 }, opacity: 0, duration: 1.1, ease: 'power2.out', immediateRender: false }, lT);
    hg.runes.forEach((r, i) => tl.to(r, { opacity: 1, duration: .5 }, lT + .4 + i * .25)); tl.to(gAura, { opacity: .9, duration: 1.2 }, lT + .4);
    for (let i = 0; i < 7; i++) { const bm = html(A, `<rect x="${150 + i * 100}" y="-100" width="${14 + (i % 3) * 8}" height="1200" fill="#8affc8" opacity="0"/>`).firstChild; tl.to(bm, { opacity: .35, duration: .5, yoyo: true, repeat: 3 }, lT + .8 + i * .12); }
    tab(A, S + .3, lT - .1, 'THE FINAL STONE', 'falls into place', '#ffe27a');
    // B: the undead scream
    const B = vw(sc, L('5b') - .25, L('5c') - .15, .25);
    plain(B, 'eclipse'); glowDot(B, 450, 800, 640, '#ffffff', .35);
    [110, 260, 420, 580, 730].forEach((x, i) => { const z = tribe(i % 2 ? 'zt' : 'zw', B, x, 1400 + (i % 2) * 30, { dir: i < 3 ? 1 : -1, scale: 1.45 }); tl.set(z.armR, { rotation: -130, transformOrigin: TOP }, 0).set(z.armL, { rotation: -140, transformOrigin: TOP }, 0); scare(z, L('5b')); tl.to(headOf(z), { rotation: -26, duration: .3 }, L('5b')); tl.fromTo(z.root, { x: -6 }, { x: 6, duration: .06, yoyo: true, repeat: 18, ease: 'none', immediateRender: false }, L('5b')); });
    sfx(B, 'AAAAAAGH!', 450, 760, L('5b') + .1, { size: 108, fill: '#ff3a2a', hold: 1.0 }); shake(B, L('5b'), 10, .9);
    // C: the seal demands a sacrifice
    const Cv = vw(sc, L('5c') - .25, L('5d') - .15, .3);
    html(Cv, `<rect width="900" height="1600" fill="#0a0208"/>`); glowDot(Cv, 450, 800, 560, '#c01a1a', .5);
    const sl = html(Cv, `<g transform="translate(450,800)"><g class="rt"><circle r="330" fill="none" stroke="#ff3a2a" stroke-width="10"/><circle r="270" fill="none" stroke="#ff3a2a" stroke-width="5" stroke-dasharray="26 16"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -300 v26 M-10 -286 h20" transform="rotate(${i * 30})" stroke="#ff3a2a" stroke-width="7" stroke-linecap="round"/>`).join('')}<path d="M0 -190 L165 95 L-165 95Z" fill="none" stroke="#ff3a2a" stroke-width="8" stroke-linejoin="round"/></g></g>`).firstChild;
    tl.fromTo(sl.firstChild, { rotation: 0, transformOrigin: '0 0' }, { rotation: -60, transformOrigin: '0 0', duration: 2.6, ease: 'none', immediateRender: false }, L('5c') - .2);
    tl.fromTo(sl, { scale: 1 }, { scale: 1.06, duration: .35, yoyo: true, repeat: 6, ease: 'sine.inOut', transformOrigin: '0 0', immediateRender: false }, L('5c'));
    html(Cv, `<text x="450" y="1280" text-anchor="middle" class="bang" font-size="80" fill="#ff3a2a" stroke="#14041c" stroke-width="12" paint-order="stroke">A LIVING SACRIFICE</text>`);
    const eyeS = html(Cv, `<g opacity="0"><ellipse cx="450" cy="800" rx="60" ry="30" fill="#ff2a1a"/><ellipse cx="450" cy="800" rx="10" ry="28" fill="#1a0000"/></g>`).firstChild; tl.to(eyeS, { opacity: 1, duration: .6 }, L('5c') + .9);
    // D: Eogan walks into the circle
    const Dv = vw(sc, L('5d') - .25, L('5e') - .15, .3);
    plain(Dv, 'eclipse'); const hg2 = henge(Dv, 450, 1130, .8, '#6a6c74'); hg2.runes.forEach(r => tl.set(r, { opacity: 1 }, 0)); glowDot(Dv, 450, 1000, 620, '#8affc8', .35);
    const ring2 = html(Dv, `<g transform="translate(450,1380)"><ellipse rx="300" ry="90" fill="#8affc8" opacity=".12" stroke="#8affc8" stroke-width="8"/><ellipse rx="220" ry="62" fill="none" stroke="#ffe27a" stroke-width="5" stroke-dasharray="20 14"/></g>`);
    const eo = tribe('druid', Dv, -120, 1390, { dir: 1, scale: 1.55 }); calm(eo, L('5d')); walk(eo, L('5d') - .1, 2.2, .45, 14); tl.to(eo.pos, { x: 450, duration: 2.2, ease: 'power1.out' }, L('5d') - .1); rest(eo, L('5d') + 2.1);
    tl.to(Dv, { scale: 1.08, svgOrigin: '450 1100', duration: 3, ease: 'none' }, L('5d') - .2);
    // E: the sacrifice
    const E = vw(sc, L('5e') - .25, L('5f') - .1, .3);
    plain(E, 'eclipse'); const hg3 = henge(E, 450, 1130, .8, '#6a6c74'); hg3.runes.forEach(r => tl.set(r, { opacity: 1 }, 0));
    const col = html(E, `<rect x="360" y="-100" width="180" height="1500" fill="#ffe27a" opacity="0"/>`).firstChild; tl.to(col, { opacity: .45, duration: 1.6 }, L('5e'));
    glowDot(E, 450, 1100, 420, '#ffe27a', .6);
    const ring3 = html(E, `<g transform="translate(450,1380)"><ellipse rx="300" ry="90" fill="none" stroke="#8affc8" stroke-width="8" class="r1"/><ellipse rx="200" ry="58" fill="none" stroke="#ffe27a" stroke-width="6" stroke-dasharray="20 14" class="r2"/></g>`).firstChild;
    tl.fromTo(ring3.querySelector('.r2'), { attr: { rx: 200, ry: 58 } }, { attr: { rx: 110, ry: 32 }, duration: 3, ease: 'power1.in', immediateRender: false }, L('5e'));
    const eo3 = tribe('druid', E, 450, 1390, { dir: 1, scale: 1.7 }); calm(eo3, L('5e')); tl.to([eo3.armR, eo3.armL], { rotation: -165, duration: .8, ease: 'power2.out', transformOrigin: TOP }, L('5e') + .3);
    tl.to(headOf(eo3), { rotation: -14, duration: .8 }, L('5e') + .3); tl.fromTo(eo3.root, { rotation: -2 }, { rotation: 2, duration: .3, yoyo: true, repeat: 8, transformOrigin: '50% 100%', immediateRender: false }, L('5e') + 1);
    for (let i = 0; i < 22; i++) { const pp = html(E, `<circle r="${rnd(3, 7)}" fill="${['#ffe27a', '#8affc8'][i % 2]}"/>`).firstChild; tl.fromTo(pp, { x: 450 + rnd(-140, 140), y: 1380, opacity: 1 }, { y: rnd(300, 900), x: 450 + rnd(-200, 200), opacity: 0, duration: rnd(1.4, 2.4), ease: 'power1.out', immediateRender: false }, L('5e') + .3 + i * .12); }
    // F: the blinding explosion, then silence
    const F = vw(sc, L('5f') - .15, Sn(6) + .4, .4);
    plain(F, 'eclipse'); const hg4 = henge(F, 450, 1130, .8, '#6a6c74'); hg4.runes.forEach(r => tl.set(r, { opacity: 1 }, 0)); tl.to(hg4.runes, { opacity: 0, duration: 2.5 }, L('5f') + 1.4);
    const zf = [90, 200, 330, 580, 700, 810].map((x, i) => { const z = tribe(i % 2 ? 'zt' : 'zw', F, x, 1420 + (i % 3) * 20, { dir: i < 3 ? 1 : -1, scale: 1.3 }); tl.set(z.armR, { rotation: -88, transformOrigin: TOP }, 0).set(z.armL, { rotation: -80, transformOrigin: TOP }, 0); tl.to(z.root, { rotation: i % 2 ? 90 : -90, duration: .45, ease: 'power2.in', transformOrigin: '50% 100%' }, L('5f') + .6 + i * .1); tl.to(z.pos, { y: '+=36', duration: .45, ease: 'power2.in' }, L('5f') + .6 + i * .1); tl.to([z.armR, z.armL], { rotation: 20, duration: .3, transformOrigin: TOP }, L('5f') + .7 + i * .1); return z; });
    const fl = html(F, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild; tl.to(fl, { opacity: 1, duration: .12 }, L('5f') + .05).to(fl, { opacity: 0, duration: 1.6, ease: 'power2.out' }, L('5f') + .3);
    [0, .2, .4].forEach(d => { const rr = html(F, `<ellipse cx="450" cy="1300" rx="10" ry="4" fill="none" stroke="#fff" stroke-width="${16 - d * 20}"/>`).firstChild; tl.fromTo(rr, { attr: { rx: 10, ry: 4 }, opacity: 1 }, { attr: { rx: 900, ry: 300 }, opacity: 0, duration: 1.4, ease: 'power2.out', immediateRender: false }, L('5f') + .05 + d); });
    shake(F, L('5f') + .05, 30, 1); sfx(F, 'KABOOOOM!', 450, 700, L('5f') + .1, { size: 120, fill: '#ff5a2a', hold: 1.2 });
    const dk = html(F, `<rect width="900" height="1600" fill="#05060e" opacity="0"/>`).firstChild; tl.to(dk, { opacity: .55, duration: 1.8 }, L('5f') + 1.5);
    smoke(F, 450, 1300, L('5f') + 1.2, 6, .6, 3.5, '#8a8a90', .35);
    const sil = html(F, `<g opacity="0"><text x="450" y="560" text-anchor="middle" class="bang" font-size="70" fill="#cfd6e6" stroke="#000" stroke-width="10" paint-order="stroke">SILENCE.</text></g>`).firstChild; tl.to(sil, { opacity: 1, duration: .6 }, L('5f') + 3.0);
  }

  /* ============ 6 — THE TWIST ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const e = k => L(k) + D(k), END = TM.total;
    const A = vw(sc, S - .2, L('6b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    plain(A, 'day'); const hg = henge(A, 450, 1240, .95, '#a8a8a0');
    [[130, 420], [560, 330], [760, 500]].forEach(([x, y], i) => { const c = html(A, `<g opacity=".85"><ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff"/><ellipse cx="-50" cy="8" rx="60" ry="26" fill="#fff"/><ellipse cx="54" cy="10" rx="64" ry="26" fill="#fff"/></g>`).firstChild; tl.fromTo(c, { x, y }, { x: x + 140, y, duration: 22, ease: 'none', immediateRender: false }, 0); });
    const tr = []; for (let i = 0; i < 9; i++) { const k = ['t1', 't2', 't3'][i % 3], c = tribe(k, A, -100 - i * 110, 1330 + (i % 3) * 40, { dir: 1, scale: .6 + (i % 3) * .06 }); walk(c, S, 8, .5, 12); tl.to(c.pos, { x: 960 - i * 20, duration: 12, ease: 'none' }, S + i * .3); tr.push(c); }
    tab(A, S + .5, L('6b') - .4, 'THOUSANDS OF YEARS LATER', 'Salisbury Plain, today', '#fff');
    // B: millions of visitors
    const B = vw(sc, L('6b') - .25, L('6c') - .15, .3);
    plain(B, 'day'); const hgb = henge(B, 450, 1020, 1.15, '#a8a8a0');
    [90, 240, 380, 540, 680, 820].forEach((x, i) => { const c = tribe(['t1', 't2', 't3'][i % 3], B, x, 1450 + (i % 2) * 30, { dir: 1, scale: 1.2 + (i % 2) * .1, hold: PHONE }); tl.set(c.armR, { rotation: -150, transformOrigin: TOP }, 0); tl.fromTo(c.bob, { y: 0 }, { y: -6, duration: .5 + i * .05, yoyo: true, repeat: 10, ease: 'sine.inOut', immediateRender: false }, L('6b')); for (let k = 0; k < 2; k++) { const f = html(B, `<circle r="60" fill="#fff" opacity="0" cx="${x + 20}" cy="${1130 - (i % 2) * 30}"/>`).firstChild; tl.to(f, { opacity: .9, duration: .06, yoyo: true, repeat: 1 }, L('6b') + .5 + i * .4 + k * 1.7); } });
    tab(B, L('6b') + .3, L('6c') - .5, 'MILLIONS OF VISITORS', 'never knowing the truth', '#ffd23f');
    // C: beneath the stones
    const Cv = vw(sc, L('6c') - .25, L('6d') - .15, .3);
    html(Cv, `<defs>${GL('ug', '#4a3a2a', '#14100a')}</defs><rect width="900" height="1600" fill="url(#ug)"/><rect width="900" height="420" fill="#8ac0f0"/><rect y="400" width="900" height="50" fill="#4c7a36"/>${[520, 640, 760, 1440, 1520].map(y => `<path d="M0 ${y} H900" stroke="#2a1c10" stroke-width="5" opacity=".5"/>`).join('')}`);
    henge(Cv, 450, 420, .5, '#a8a8a0');
    html(Cv, `<path d="M90 780 Q70 1060 150 1400 L760 1420 Q840 1100 810 800 Q450 700 90 780Z" fill="#0c0612" stroke="#2a1a3a" stroke-width="8"/>`); glowDot(Cv, 450, 1100, 440, '#7a1a9a', .5);
    const en = html(Cv, `<g transform="translate(640,1360)"><path d="M-150 0 Q-190 -260 -80 -420 Q0 -520 90 -420 Q190 -260 150 0Z" fill="#08040c" stroke="#3a1a4a" stroke-width="6"/><g class="ee"><ellipse cx="-44" cy="-300" rx="34" ry="20" fill="#ff2a2a"/><ellipse cx="44" cy="-300" rx="34" ry="20" fill="#ff2a2a"/><ellipse cx="-44" cy="-300" rx="6" ry="18" fill="#1a0000"/><ellipse cx="44" cy="-300" rx="6" ry="18" fill="#1a0000"/></g></g>`).firstChild;
    tl.fromTo(en.querySelector('.ee'), { scaleY: .1, transformOrigin: '0 -300px' }, { scaleY: 1, duration: .6, ease: 'power2.out', transformOrigin: '0 -300px', immediateRender: false }, L('6c') + 1.5);
    tl.fromTo(en, { scale: 1 }, { scale: 1.03, duration: .8, yoyo: true, repeat: 6, ease: 'sine.inOut', transformOrigin: '0 0', immediateRender: false }, L('6c'));
    const eg = tribe('druid', Cv, 260, 1380, { dir: 1, scale: 1.5 }); calm(eg, L('6c')); tl.set(eg.armR, { rotation: -50, transformOrigin: TOP }, 0).set(eg.armL, { rotation: -50, transformOrigin: TOP }, 0);
    html(Cv, `<g stroke="#8affc8" stroke-width="8" fill="none" stroke-dasharray="16 10" opacity=".85"><path d="M215 1210 Q140 1160 110 1100"/><path d="M305 1210 Q380 1160 420 1090"/><path d="M262 1060 Q262 960 300 900"/></g>`);
    glowDot(Cv, 262, 1180, 220, '#8affc8', .35);
    tab(Cv, L('6c') + .1, L('6c') + 2.8, 'BENEATH THE STONES', 'Eogan and the ancient evil', '#c46aff');
    tl.to(Cv, { scale: 1.06, svgOrigin: '450 1000', duration: 4.4, ease: 'none' }, L('6c'));
    // D: the next lunar eclipse
    const Dv = vw(sc, L('6d') - .25, L('6e') - .1, .3);
    plain(Dv, 'eclipse'); const hgd = henge(Dv, 450, 1230, .95, '#3a3a44'); glowDot(Dv, 660, 260, 300, '#a01a14', .5);
    const ck = html(Dv, `<path d="M330 1000 L346 1060 L318 1110 L350 1170 L330 1230" stroke="#ff3a1a" stroke-width="9" fill="none" stroke-dasharray="300" stroke-dashoffset="300" stroke-linecap="round" stroke-linejoin="round"/>`).firstChild;
    tl.to(ck, { strokeDashoffset: 0, duration: 2.6, ease: 'power1.in' }, L('6d') + 1.2);
    glowDot(Dv, 335, 1110, 150, '#ff3a1a', .0); const ckg = glowX(Dv, 335, 1110, 160, '#ff3a1a'); tl.to(ckg, { opacity: 1, duration: 2.6 }, L('6d') + 1.2);
    shake(Dv, L('6d') + 2.2, 12, 2.4); smoke(Dv, 335, 1000, L('6d') + 2.4, 5, .4, 2.2, '#8a8a90', .35);
    sfx(Dv, 'CRRRACK...', 450, 700, L('6d') + 2.4, { size: 90, fill: '#ff5a2a', hold: 1.6 });
    tab(Dv, L('6d') + .1, L('6d') + 2.2, 'THE NEXT LUNAR ECLIPSE', '', '#ff5a3a');
    // E: something whispers
    const E = vw(sc, L('6e') - .1, L('6f') - .05, .25);
    html(E, `<rect width="900" height="1600" fill="#04020a"/>`); glowDot(E, 450, 760, 520, '#ff2a1a', .5);
    html(E, `<path d="M450 160 L420 360 L470 520 L410 700 L480 880 L440 1060 L460 1260" stroke="#ff4a2a" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M450 160 L420 360 L470 520 L410 700 L480 880 L440 1060 L460 1260" stroke="#000" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
    const ey = html(E, `<g opacity="0"><ellipse cx="410" cy="760" rx="46" ry="22" fill="#ff2a2a"/><ellipse cx="500" cy="760" rx="46" ry="22" fill="#ff2a2a"/><ellipse cx="412" cy="760" rx="8" ry="20" fill="#1a0000"/><ellipse cx="502" cy="760" rx="8" ry="20" fill="#1a0000"/></g>`).firstChild;
    tl.set(ey, { opacity: 1 }, L('6e') + .1); tl.fromTo(ey, { scaleY: .05, transformOrigin: '455px 760px' }, { scaleY: 1, duration: .7, ease: 'power2.out', transformOrigin: '455px 760px', immediateRender: false }, L('6e') + .1);
    const wh = html(E, `<g opacity="0"><text x="450" y="1100" text-anchor="middle" class="bang" font-size="140" fill="#ff3a2a" stroke="#000" stroke-width="14" paint-order="stroke">Finally.</text></g>`).firstChild;
    tl.set(wh, { opacity: 1 }, L('6e') + .3); tl.to(wh, { opacity: .55, duration: .18, yoyo: true, repeat: 7 }, L('6e') + .6); shake(E, L('6e') + .1, 6, 1.2);
    // F: the end + historical note
    const Fv = vw(sc, L('6f') - .1, END, .3);
    html(Fv, `<rect width="900" height="1600" fill="#000"/>`);
    const te = html(Fv, `<g opacity="0"><text x="450" y="720" text-anchor="middle" class="bang" font-size="150" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">THE END</text></g>`).firstChild; tl.to(te, { opacity: 1, duration: .4 }, L('6f'));
    const hn = html(Fv, `<g opacity="0"><text x="450" y="1000" text-anchor="middle" class="bang" font-size="46" fill="#ffd23f">HISTORICAL NOTE</text>${['This is fictional alternate history.', 'Stonehenge’s original construction predates', 'the earliest historical accounts of druids', 'by thousands of years.'].map((t, i) => `<text x="450" y="${1068 + i * 52}" text-anchor="middle" class="bang" font-size="38" fill="#e6e8f0">${esc(t)}</text>`).join('')}</g>`).firstChild; tl.to(hn, { opacity: 1, duration: .6 }, L('6f') + 1.3);
  }
