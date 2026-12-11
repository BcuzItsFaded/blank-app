  /* ===================== THE PORCH LIGHT: scenes ===================== */
  const cuts = (sc, ts, first0) => ts.slice(0, -1).map((t, i) => { const g = vw(sc, i ? t - .14 : (first0 ? 0 : t - .2), ts[i + 1], i ? .14 : (first0 ? .01 : .3)); if (i === 0 && first0) tl.set(g, { opacity: 1 }, 0); return g; });
  const dimv = (p, a = .25) => html(p, `<rect width="900" height="1600" fill="#000" opacity="${a}"/>`);
  const bg0 = p => html(p, `<rect width="900" height="1600" fill="#000"/>`);
  const closeFace = (v, who, bgfn, t0, t1, o = {}) => { const b = blurBG(v); bgfn(b); dimv(v, o.dim ?? .3); const c = CU(v, who, { dir: o.dir || 1 }); blink2(c, t0, t1); push(v, t0, t1, 1, o.z || 1.1, 450, 650); return c; };
  const S0 = Sn(1);

  /* ---------- 1 · BLACK: counting + title ---------- */
  {
    const sc = $('#s1');
    const [A, B] = cuts(sc, [0, L('h1') - .15, Sn(2) + .15], true);
    bg0(A); const wave1 = html(A, `<path d="M0 800 ${Array.from({ length: 60 }, (_, i) => `L${i * 15} ${800 + Math.sin(i * .6) * 14}`).join(' ')}" stroke="#4a5a7a" stroke-width="3" fill="none" opacity=".45"/>`).firstChild; tl.fromTo(wave1, { x: 0 }, { x: -60, duration: 2, repeat: 8, ease: 'none', immediateRender: false }, 0);
    ['33', '34', '35'].forEach((n, i) => { const g = html(A, `<g opacity="0"><text x="450" y="900" text-anchor="middle" class="bang" font-size="${230 + i * 20}" fill="#d8e4ff" opacity=".9">${n}</text></g>`).firstChild; const t = L('c1') + .15 + i * D('c1') * .3; tl.fromTo(g, { opacity: 0, scale: 1.2, transformOrigin: '450px 800px' }, { opacity: 1, scale: 1, duration: .25, ease: 'power2.out', immediateRender: false }, t).to(g, { opacity: 0, duration: .5 }, t + .7); });
    bg0(B); glowDot(B, 450, 760, 420, '#ffcf80', .5);
    const bulb = html(B, `<g transform="translate(450,760)"><path d="M-70 -200 V-150" stroke="#222" stroke-width="10"/><path d="M-100 -150 Q0 -230 100 -150Z" fill="#2a2a30"/><path d="M-60 -130 Q0 120 60 -130Z" fill="#fff0c0" stroke="#7a6a40" stroke-width="5"/></g>`).firstChild; tl.fromTo(bulb, { opacity: 0 }, { opacity: 1, duration: 1.2 }, L('h1') - .1);
    const ttl = html(B, `<g opacity="0"><text x="450" y="1160" text-anchor="middle" class="bang" font-size="108" fill="#ffe9b0" stroke="#000" stroke-width="12" paint-order="stroke">THE PORCH LIGHT</text></g>`).firstChild; tl.to(ttl, { opacity: 1, duration: .9 }, L('h1') + .5).to(ttl, { opacity: 0, duration: .6 }, L('h1') + 5.0);
    const n36 = html(B, `<g opacity="0"><text x="450" y="1160" text-anchor="middle" class="bang" font-size="260" fill="#ff3a3a" stroke="#000" stroke-width="14" paint-order="stroke">36</text></g>`).firstChild; tl.fromTo(n36, { opacity: 0, scale: 1.4, transformOrigin: '450px 1060px' }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)', immediateRender: false }, L('h1') + 5.6);
    flick(bulb, L('h1') + 2.5, L('h1') + 4.5, .5, 1);
    push(B, L('h1'), Sn(2), 1, 1.12, 450, 760);
  }

  /* ---------- 2 · GARAGE 2026: the note, the lever, the light ---------- */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const [A, B, C] = cuts(sc, [S, S + 3.3, S + 5.3, Sn(3) + .15]);
    // A: wide — Dan walks in, tapes the note
    const ga = garage(A); const mc = machine(A, 640, 1260, 1.1, { note: false }); const dan = P('dan', A, -80, 1400, { scale: 1.9 });
    ex(dan, 'empty', 0); walk(dan, S + .4, 2.2, .45, 16); tl.to(dan.pos, { x: 380, duration: 2.2, ease: 'none' }, S + .4); rest(dan, S + 2.7);
    tl.fromTo(dan.armR, { rotation: 0 }, { rotation: -100, duration: .5, transformOrigin: TOP, immediateRender: false }, S + 2.7);
    const nt = html(A, `<g transform="translate(640,985) rotate(-3)" opacity="0"><rect x="-100" y="-52" width="200" height="104" fill="#f6f2d8" stroke="#a09878" stroke-width="3"/><text y="-8" text-anchor="middle" class="bang" font-size="30" fill="#2a2a4a">BACK IN</text><text y="34" text-anchor="middle" class="bang" font-size="30" fill="#2a2a4a">TEN MINUTES.</text></g>`).firstChild; tl.fromTo(nt, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, S + 3.0);
    tl.fromTo(ga.marks, { opacity: 1 }, { opacity: .65, duration: 3, immediateRender: false }, S); push(A, S, S + 3.4, 1, 1.12, 560, 900);
    // B: close on Dan's face — a small, tired smile at the wall of old marks
    const cdn = closeFace(B, 'dan', b => garage(b), S + 3.3, S + 5.4); ex(cdn, 'empty', 0); look(cdn, -4, 1, S + 3.4); ex(cdn, 'sad', S + 4.0, .6); look(cdn, 3, 0, S + 4.6); ex(cdn, 'determined', S + 4.9, .3);
    // C: pulls the lever — white light
    garage(C); const m2 = machine(C, 450, 1480, 1.9); const wh = whiteo(C, S + 6.0, S + 7.7); const dnC = P('dan', C, 150, 1440, { scale: 2.2 }); ex(dnC, 'determined', 0); tl.fromTo(dnC.armR, { rotation: 0 }, { rotation: -80, duration: .4, transformOrigin: TOP, immediateRender: false }, S + 5.5);
    tl.fromTo(m2.lever, { rotation: -35, transformOrigin: '50% 100%' }, { rotation: 35, duration: .35, ease: 'power3.in', immediateRender: false }, S + 5.7); tl.to(m2.glow, { opacity: 1, duration: 1.6, ease: 'power2.in' }, S + 5.9); shake(C, S + 6.1, 8, .9); push(C, S + 5.3, Sn(3), 1, 1.18, 450, 1000);
    tl.to(dnC.pos, { x: 180, duration: .3 }, S + 5.5);
  }

  /* ---------- 3 · 2061 STREET ---------- */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const [A, B] = cuts(sc, [S, S + 3.3, Sn(4) + .15]);
    const hd = houseDay(A); const dn = P('dan', A, -60, 1500, { scale: 1.7 }); ex(dn, 'uneasy', 0); look(dn, 3, -1, S + 1.5);
    walk(dn, S + .6, 2.6, .42, 14); tl.to(dn.pos, { x: 290, duration: 2.6, ease: 'none' }, S + .6); rest(dn, S + 3.3);
    flick(hd.pl, S + 1.0, S + 3.2, .55, 1); push(A, S, S + 3.4, 1, 1.15, 450, 900);
    const wh = html(A, `<rect width="900" height="1600" fill="#fff" opacity="1"/>`).firstChild; tl.to(wh, { opacity: 0, duration: 1.0, ease: 'power2.out' }, S);
    // B: the porch light on in broad daylight
    houseDay(B); html(B, `<rect width="900" height="1600" fill="#000" opacity=".15"/>`); const dn2 = P('dan', B, 330, 1500, { scale: 1.7 }); ex(dn2, 'uneasy', 0); look(dn2, 4, -3, S + 3.4); tl.fromTo(B, { scale: 1.0 }, { scale: 1.55, svgOrigin: '615 960', duration: 2.3, ease: 'power1.in', immediateRender: false }, S + 3.2);
    sfx(B, 'BZZT', 700, 720, S + 3.9, { size: 90, fill: '#ffe9a0', stroke: '#2a1a00', hold: .5 });
  }

  /* ---------- 4 · THE HOUSE ---------- */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const [A, B, C, D1, E, F, G, G2] = cuts(sc, [S, L('hx') + 2.3, L('fr') - .05, L('d1') - .05, L('gr') - .05, L('bo') - .05, L('d2') - .05, L('gs') - .05, Sn(5) + .15]);
    // A: Dan opens the door — silence
    hall(A); const dnA = P('dan', A, 60, 1400, { scale: 2 }); ex(dnA, 'uneasy', 0); look(dnA, 3, 0, S + .8); look(dnA, 5, -3, S + 2.0); breathe(dnA, S, S + 3); tl.to(dnA.pos, { x: 240, duration: 2.4, ease: 'power1.inOut' }, S + .4); walk(dnA, S + .4, 2.4, .5, 12); rest(dnA, S + 2.9);
    const wedge = html(A, `<path d="M-30 520 L-30 1180 L200 1180 L90 560Z" fill="#fff" opacity="0"/>`).firstChild; tl.to(wedge, { opacity: .2, duration: .4 }, S + .1); push(A, S, L('hx') + 2.3, 1, 1.1, 300, 1000);
    // B: the stairs — locks clatter one after another
    const sb = html(B, `<rect width="900" height="1600" fill="#0c0a14"/>`); hall(B); html(B, `<rect width="900" height="1600" fill="#000" opacity=".4"/>`);
    ['CLICK', 'CLACK', 'CLICK', 'CLUNK', 'CLICK'].forEach((t, i) => sfx(B, t, 360 + (i % 2) * 280, 620 + i * 120, L('hx') + 2.4 + i * .5, { size: 80, fill: '#cfd6e6', stroke: '#0b0d14', hold: .5, rot: i % 2 ? 6 : -6 }));
    push(B, L('hx') + 2.3, L('fr'), 1, 1.18, 700, 820);
    // C: the fridge note
    const fl = fridgeV(C); fl.forEach((g, i) => tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, L('fr') + .3 + i * .7)); push(C, L('fr') - .05, L('d1'), 1, 1.12, 450, 860);
    // D: Dan calls out
    const cdn = closeFace(D1, 'dan', b => hall(b), L('d1'), L('gr'), { z: 1.12 }); ex(cdn, 'uneasy', 0); look(cdn, 4, 0, L('d1') + .6); ex(cdn, 'confused', L('d1') + 1.4, .3);
    // E: behind the sofa, the girl whispers
    bgc(E, '#14161e', '#22262e'); html(E, `<rect y="1180" width="900" height="420" fill="#2a2230"/>`); const gE = P('girl', E, 450, 1270, { scale: 2.6 }); ex(gE, 'shut', 0); tilt(gE, L('gr'), 4, 1.2);
    html(E, `<rect x="-20" y="1180" width="940" height="320" rx="40" fill="#3a2a44" stroke="#14101a" stroke-width="6"/><rect x="-20" y="1120" width="940" height="110" rx="30" fill="#44324e" stroke="#14101a" stroke-width="6"/>`); html(E, `<rect width="900" height="1600" fill="#000" opacity=".3"/>`); push(E, L('gr') - .05, L('bo'), 1, 1.1, 450, 1150);
    // F: the boy joins from the stairs
    bgc(F, '#14161e', '#22262e'); html(F, `<rect y="1180" width="900" height="420" fill="#2a2230"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${200 + i * 20}" y="${1180 - i * 70}" width="${620 - i * 30}" height="70" fill="${i % 2 ? '#3a2e3a' : '#2e2430'}" stroke="#14101a" stroke-width="3"/>`).join('')}`); const bF = P('boy', F, 500, 1160, { scale: 2.5 }); ex(bF, 'shut', 0); tilt(bF, L('bo'), -4, 1.2); html(F, `<rect width="900" height="1600" fill="#000" opacity=".3"/>`); push(F, L('bo') - .05, L('d2'), 1, 1.1, 500, 1000);
    // G: wide — Dan and the two children against the wall
    hall(G); const g2 = P('girl', G, 700, 1400, { scale: 1.75 }), b2 = P('boy', G, 830, 1400, { scale: 1.85 }), dnG = P('dan', G, 200, 1400, { scale: 2.0 }); ex(g2, 'shut', 0); ex(b2, 'shut', 0); ex(dnG, 'uneasy', 0); ex(dnG, 'warm', L('d2') + .3, .4); tl.to(dnG.pos, { x: 330, duration: 2.0, ease: 'power1.inOut' }, L('d2') + .2); walk(dnG, L('d2') + .2, 2.0, .5, 12); rest(dnG, L('d2') + 2.3); tl.fromTo(dnG.armR, { rotation: 0 }, { rotation: -40, duration: .6, transformOrigin: TOP, immediateRender: false }, L('d2') + 2.0);
    [g2, b2].forEach(c => tl.fromTo(c.pos, { rotation: 0 }, { rotation: 1, duration: .08, yoyo: true, repeat: 30, immediateRender: false }, L('d2'))); push(G, L('d2') - .05, L('gs'), 1, 1.1, 500, 1000);
    // G2: the girl answers with her eyes closed
    const cg = closeFace(G2, 'girl', b => hall(b), L('gs'), Sn(5), { z: 1.1, dim: .45 }); ex(cg, 'shut', 0); tilt(cg, L('gs'), -3, 1.6); ex(cg, 'hurt', L('gs') + 1.4, .4); tears(cg, L('gs') + 1.5, 1);
  }

  /* ---------- 5 · THE KITCHEN ---------- */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const [A, B, C, D1, E, F, G, H, I, J, K] = cuts(sc, [S, L('d3') - .05, L('m1') - .05, L('dr') - .05, L('m2') - .05, L('x1') - .05, L('d4') - .05, L('m3') - .05, L('fl') - .05, L('j1') - .05, L('wb') - .05, Sn(6) + .15]);
    // A: the whole room
    kitchen(A); const mg = P('margaret', A, 280, 1320, { scale: 2.1 }), mx = P('max', A, 520, 1330, { scale: 2.1, dir: -1 }), jn = P('june', A, 770, 1400, { scale: 2.1, dir: -1, hold: KNIFE }), dnA = P('dan', A, -80, 1400, { scale: 2.0 });
    ex(mg, 'sad', 0); ex(mx, 'grim', 0); ex(jn, 'angry', 0); ex(dnA, 'uneasy', 0); tl.to(dnA.pos, { x: 70, duration: 1.8, ease: 'power1.inOut' }, S + .2); walk(dnA, S + .2, 1.8, .5, 12); rest(dnA, S + 2.1);
    tl.fromTo(jn.armR, { rotation: 0 }, { rotation: -10, duration: .3, transformOrigin: TOP, immediateRender: false }, S); tableFront(A); push(A, S, L('d3'), 1, 1.1, 450, 1100);
    // B: Dan asks
    const cd3 = closeFace(B, 'dan', b => kitchen(b), L('d3'), L('m1')); ex(cd3, 'confused', 0); ex(cd3, 'hurt', L('d3') + .9, .4); look(cd3, -4, 1, L('d3') + .3);
    // C: Margaret answers
    const cm1 = closeFace(C, 'margaret', b => kitchen(b), L('m1'), L('dr'), { dim: .35 }); ex(cm1, 'sad', 0); ex(cm1, 'tearful', L('m1') + 1.2, .5); tears(cm1, L('m1') + 1.5, 2); look(cm1, 3, 2, L('m1') + .2);
    // D: the drawer — 35 notes, 35 wristbands blinking red
    const leds = drawerV(D1); tl.fromTo(leds, { opacity: .15 }, { opacity: 1, duration: .5, yoyo: true, repeat: 20, ease: 'steps(1)', immediateRender: false }, L('dr') + .6); push(D1, L('dr') - .05, L('m2'), 1, 1.12, 450, 800);
    sfx(D1, '×35', 450, 250, L('dr') + .8, { size: 130, fill: '#ff5a4a', stroke: '#1a0808', hold: 2.2, rot: -3 });
    // E: Margaret — keep them too
    const cm2 = closeFace(E, 'margaret', b => kitchen(b), L('m2'), L('x1')); ex(cm2, 'determined', 0); ex(cm2, 'tearful', L('m2') + 1.6, .5); look(cm2, 0, 2, L('m2') + 1.0);
    // F: Max's voice cracks
    const cmx = closeFace(F, 'max', b => kitchen(b), L('x1'), L('d4')); ex(cmx, 'grim', 0); ex(cmx, 'hurt', L('x1') + 2.0, .5); tears(cmx, L('x1') + 2.6, 2); ex(cmx, 'tearful', L('x1') + 4.2, .4); look(cmx, 0, 2, L('x1') + 3.0); tilt(cmx, L('x1') + 2.0, -3, 1.5);
    // G: Dan whispers
    const cd4 = closeFace(G, 'dan', b => kitchen(b), L('d4'), L('m3'), { z: 1.14 }); ex(cd4, 'shock', 0); look(cd4, 0, 0, L('d4')); ex(cd4, 'empty', L('d4') + 1.1, .4);
    // H: Margaret — yours
    const cm3 = closeFace(H, 'margaret', b => kitchen(b), L('m3'), L('fl'), { dim: .4 }); ex(cm3, 'tearful', 0); tears(cm3, L('m3') + .6, 3); look(cm3, 0, 3, L('m3') + 2.0); tilt(cm3, L('m3') + .2, 3, 3);
    // I: the porch light flickers (through the window)
    const pw = houseNight(I); const fo = html(I, `<rect width="900" height="1600" fill="#fff6c8" opacity="0"/>`).firstChild; tl.set(pw.pl, { opacity: 1 }, L('fl')); flick(fo, L('fl'), L('fl') + 2.3, 0, .35, .07);
    html(I, `<rect width="900" height="1600" fill="#000" opacity=".25"/>`); push(I, L('fl') - .05, L('j1'), 1, 1.12, 615, 960);
    // J: June — thirty-eight, always
    const cj = closeFace(J, 'june', b => kitchen(b), L('j1'), L('wb')); ex(cj, 'angry', 0); ex(cj, 'tearful', L('j1') + 1.0, .5); tears(cj, L('j1') + 1.2, 2); look(cj, 4, 2, L('j1') + .5);
    // K: the wristband blinks red; white light
    wristV(K); whiteo(K, L('wb') + 1.9, L('wb') + 2.55); push(K, L('wb') - .05, L('wb') + 2.6, 1, 1.2, 450, 860);
  }

  /* ---------- 6 · GARAGE 2026 AGAIN ---------- */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const [A, B, C, D1] = cuts(sc, [S, S + 2.3, S + 4.7, S + 6.9, Sn(7) + .15]);
    const w0 = html(A, `<rect width="900" height="1600" fill="#fff" opacity="1"/>`).firstChild; const cdn = closeFace(A, 'dan', b => garage(b), S, S + 2.3, { z: 1.08 }); html(A, `<rect width="900" height="1600" fill="#fff" opacity="1" class="wA"/>`); tl.to(A.querySelector('.wA'), { opacity: 0, duration: 1.1 }, S);
    ex(cdn, 'shut', 0); ex(cdn, 'confused', S + .7, .35); look(cdn, -3, 1, S + 1.0); ex(cdn, 'shock', S + 1.6, .3); look(cdn, 0, 4, S + 1.6);
    const pv = palmV(B); tl.fromTo(pv.hand, { x: 450 }, { x: 456, duration: .05, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, S + 2.3); tl.fromTo(pv.ink, { opacity: 0 }, { opacity: 1, duration: .6, immediateRender: false }, S + 2.9); tl.fromTo(pv.ink, { x: 450 }, { x: 455, duration: .05, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, S + 2.3); push(B, S + 2.3, S + 4.8, 1, 1.12, 450, 900);
    garage(C); const m3 = machine(C, 640, 1260, 1.1, { note: false }); const dn = P('dan', C, 330, 1400, { scale: 1.9 }); ex(dn, 'confused', 0); look(dn, -3, 1, S + 4.9); tl.fromTo(dn.armR, { rotation: 0 }, { rotation: -100, duration: .5, transformOrigin: TOP, immediateRender: false }, S + 5.1); ex(dn, 'determined', S + 5.5, .3);
    const nt = html(C, `<g transform="translate(640,985) rotate(-3)" opacity="0"><rect x="-100" y="-52" width="200" height="104" fill="#f6f2d8" stroke="#a09878" stroke-width="3"/><text y="-8" text-anchor="middle" class="bang" font-size="30" fill="#2a2a4a">BACK IN</text><text y="34" text-anchor="middle" class="bang" font-size="30" fill="#2a2a4a">TEN MINUTES.</text></g>`).firstChild; tl.fromTo(nt, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, S + 5.7); push(C, S + 4.7, S + 7.0, 1, 1.12, 500, 950);
    const gw = garage(D1, { n: 35 }); tl.fromTo(gw.m36, { opacity: 0, scale: 1.8, transformOrigin: `${markPos(35)[0]}px ${markPos(35)[1]}px` }, { opacity: 1, scale: 1, duration: .25, ease: 'back.out(2)', immediateRender: false }, S + 7.8); html(D1, `<rect width="900" height="1600" fill="#000" opacity=".2"/>`); { const mp = markPos(35), gl = glowDot(D1, mp[0], mp[1], 190, '#fff2b0', .95); tl.set(gl, { opacity: 0 }, 0); tl.to(gl, { opacity: 1, duration: .3 }, S + 7.8); tl.fromTo(gl, { scale: 1 }, { scale: 1.12, duration: .6, yoyo: true, repeat: 3, transformOrigin: `${mp[0]}px ${mp[1]}px`, immediateRender: false }, S + 8.2); }
    const n36 = html(D1, `<g opacity="0"><text x="450" y="1260" text-anchor="middle" class="bang" font-size="300" fill="#ff3a3a" stroke="#000" stroke-width="14" paint-order="stroke">36</text></g>`).firstChild; tl.to(n36, { opacity: 1, duration: .3 }, S + 8.2); thud(D1, 'THUD', 450, 220, S + 7.8, { size: 90 });
    push(D1, S + 6.8, Sn(7), 1, 1.5, markPos(35)[0], markPos(35)[1]);
  }

  /* ---------- 7 · THE PORCH LIGHT ---------- */
  {
    const S = Sn(7), sc = $('#s7'); sceneIn(7, S);
    const [A, B, C] = cuts(sc, [S, L('h2') + 2.0, L('su') - .05, TM.total + .3]);
    const ha = houseNight(A); tl.set(ha.pl, { opacity: 0 }, 0); tl.to(ha.pl, { opacity: 1, duration: .05 }, L('po')); flick(ha.pl, L('po') + .05, L('po') + .5, .3, 1, .06); push(A, S, L('h2') + 2.1, 1, 1.12, 615, 900); tl.fromTo(ha.hand, { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, L('po') + 1.6); tl.to(ha.hand, { x: '-=64', duration: 1.0, ease: 'power1.inOut' }, L('po') + 2.2);
    tl.set(ha.cur, { opacity: 1 }, 0); tl.fromTo(ha.cur, { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, duration: 1.0, ease: 'power1.inOut', immediateRender: false }, L('po') + 2.2); tl.to(ha.hand, { opacity: 0, duration: .25 }, L('po') + 3.3);
    // B: slow push toward the upstairs window while the host speaks
    const hb = houseNight(B); tl.set(hb.pl, { opacity: 1 }, 0); tl.set(hb.cur, { opacity: 1 }, 0); tl.set(hb.cur, { scaleX: 1 }, 0); html(B, `<rect width="900" height="1600" fill="#000" opacity=".1"/>`); push(B, L('h2') + 2.0, L('su'), 1.1, 1.6, 645, 760);
    // C: SUPER
    bg0(C); const sup = html(C, `<g opacity="0"><text x="450" y="820" text-anchor="middle" class="bang" font-size="84" fill="#ffe9b0" stroke="#000" stroke-width="10" paint-order="stroke">BACK IN</text><text x="450" y="940" text-anchor="middle" class="bang" font-size="84" fill="#ffe9b0" stroke="#000" stroke-width="10" paint-order="stroke">TEN MINUTES.</text></g>`).firstChild; tl.to(sup, { opacity: 1, duration: 1.2 }, L('su') + .2).to(sup, { opacity: 0, duration: 1.2 }, TM.total - 1.4);
  }
