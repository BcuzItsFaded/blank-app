  const cuts = (sc, ts, first0) => ts.slice(0, -1).map((t, i) => { const g = vw(sc, i ? t - .14 : (first0 ? 0 : t - .2), ts[i + 1], i ? .14 : (first0 ? .01 : .3)); if (i === 0 && first0) tl.set(g, { opacity: 1 }, 0); return g; });
  const glint = (p, x, y) => { const g = html(p, `<g transform="translate(${x},${y})" opacity="0"><path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5Z" fill="#fff"/></g>`).firstChild; return g; };
  const blueGlow = (p, t0) => { const g = html(p, `<rect width="900" height="1600" fill="#4a8aff" opacity="0"/>`).firstChild; tl.to(g, { opacity: .1, duration: .6 }, t0); return g; };
  const lookAround = (c, t) => { look(c, -3, 0, t); look(c, 3, 1, t + .7); look(c, 0, 0, t + 1.3); };

  /* ============ 1 — THE STREET ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const [A, B1, B2, B3, C1, C2, C3] = cuts(sc, [S, L('1b') - .1, L('1c') - .1, L('1d') - .1, L('1e') - .1, L('1f') - .05, L('1f') + 3.0, Sn(2) + .15], true);
    // A: wide street, title, shadow runs ahead and waves
    street(A); const dl = P('dalia', A, -120, 1400, { scale: 1.9 }), sd = SH('sd', A, -300, 1405, { flat: true, scale: 1.9 }), dad = P('dad', A, 760, 1400, { scale: 1.9, dir: -1 });
    ex(dl, 'guarded', 0); ex(dad, 'sad', 0); ex(sd, 'hope', S + 5); blink2(dl, S, L('1b')); blink2(dad, S, L('1b')); breathe(dad, S, L('1b'));
    walk(dl, S + .5, 9, .45, 16); tl.to(dl.pos, { x: 300, duration: 9, ease: 'none' }, S + .5); walk(sd, S + .5, 9, .45, 16); tl.to(sd.wrap, { x: 80, duration: 4.5, ease: 'none' }, S + .5);
    tl.to(sd.wrap, { x: 450, duration: 1.5, ease: 'power2.in' }, S + 5); rest(sd, S + 6.6); wave(sd, S + 6.8, 3); look(dl, 2, 0, S + 6.5); ex(dl, 'shock', S + 7.2, .15);
    const ttl = html(A, `<g opacity="0"><text x="450" y="330" text-anchor="middle" class="bang" font-size="56" fill="#fff" stroke="#3a2a1a" stroke-width="10" paint-order="stroke">EPISODE 4</text><text x="450" y="470" text-anchor="middle" class="bang" font-size="130" fill="#ffd23f" stroke="#3a2a1a" stroke-width="14" paint-order="stroke">THE OTHER HAND</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .5 }, S + .5).to(ttl, { opacity: 0, duration: .5 }, S + 4.4); push(A, S, L('1b'), 1, 1.14, 600, 1300);
    // B1: she sees him
    street(B1); const d2 = P('dad', B1, 740, 1400, { scale: 2, dir: -1 }), da = P('dalia', B1, -100, 1400, { scale: 2 }); ex(d2, 'sad', 0); ex(da, 'neutral', 0); blink2(da, L('1b'), L('1c')); blink2(d2, L('1b'), L('1c'));
    walk(da, L('1b'), 4.2, .45, 16); tl.to(da.pos, { x: 330, duration: 4.2, ease: 'none' }, L('1b')); rest(da, L('1b') + 4.3); ex(da, 'shock', L('1b') + 3.3, .12); tl.to(da.pos, { y: 1396, duration: .08, yoyo: true, repeat: 1 }, L('1b') + 3.4);
    const ssh = SH('sd', B1, -280, 1405, { flat: true, scale: 2 }); walk(ssh, L('1b'), 4.2, .45, 16); tl.to(ssh.wrap, { x: 150, duration: 4.2, ease: 'none' }, L('1b')); rest(ssh, L('1b') + 4.3); ex(ssh, 'hope', L('1b') + 4);
    big(B1, L('1b') + 3.2, 'TWO YEARS', 360, '#fff', 110); push(B1, L('1b'), L('1c'), 1, 1.16, 330, 1250);
    // B2: close-up Dalia — the hurt
    const cb = blurBG(B2); street(cb); html(B2, `<rect width="900" height="1600" fill="#000" opacity=".25"/>`);
    const cd = CU(B2, 'dalia'); ex(cd, 'shock', 0); ex(cd, 'sad', L('1c') + 1.0, .5); look(cd, -4, 2, L('1c') + 1.0); ex(cd, 'hurt', L('1c') + 2.6, .6); tears(cd, L('1c') + 3.0, 2); look(cd, 0, 0, L('1c') + 4.2); ex(cd, 'determined', L('1c') + 4.6, .4); look(cd, 5, 0, L('1c') + 4.6); blink2(cd, L('1c'), L('1d'));
    tl.to(cd.x.head, { rotation: -4, duration: 2, ease: 'sine.inOut' }, L('1c')); push(B2, L('1c'), L('1d'), 1, 1.12, 450, 640);
    const C0 = html(B2, `<g opacity="0"><rect x="90" y="1060" width="720" height="130" rx="30" fill="#0c0a10" opacity=".85" stroke="#ff8a6a" stroke-width="6"/><text x="450" y="1150" text-anchor="middle" class="bang" font-size="50" fill="#ff8a6a">NEITHER HAD CALLED</text></g>`).firstChild; tl.to(C0, { opacity: 1, duration: .3 }, L('1c') + 2.5).to(C0, { opacity: 0, duration: .2 }, L('1d') - .2);
    // B3: she keeps walking — tracking
    street(B3); const da3 = P('dalia', B3, 120, 1400, { scale: 2 }); ex(da3, 'determined', 0); walk(da3, L('1d'), 2.4, .42, 18); tl.to(da3.pos, { x: 600, duration: 2.4, ease: 'none' }, L('1d')); look(da3, 5, 0, L('1d'));
    const s3 = SH('sd', B3, -60, 1405, { flat: true, scale: 2 }); ex(s3, 'sad', 0); walk(s3, L('1d'), 1.4, .45, 16); tl.to(s3.wrap, { x: 330, duration: 1.4, ease: 'power2.out' }, L('1d')); rest(s3, L('1d') + 1.5); tl.fromTo(s3.pos, { skewX: 0 }, { skewX: 8, duration: .3, yoyo: true, repeat: 1, immediateRender: false }, L('1d') + 1.5);
    tl.to(B3, { x: -90, duration: 2.4, ease: 'none' }, L('1d'));
    // C1: shadow stops, waves — low angle
    street(C1); const dwy = P('dalia', C1, 400, 1330, { scale: 1.0 }); ex(dwy, 'determined', 0); walk(dwy, L('1e') - .2, 4.9, .4, 16); tl.to(dwy.pos, { x: 900, duration: 4.9, ease: 'none' }, L('1e') - .2);
    const s4 = SH('sd', C1, 330, 1560, { scale: 3.2, op: .88 }); ex(s4, 'hope', 0); wave(s4, L('1e') + .2, 5); tl.to(s4.x.head, { rotation: 7, duration: .5, yoyo: true, repeat: 5 }, L('1e') + .3); blink2(s4, L('1e'), L('1f'));
    push(C1, L('1e'), L('1f'), 1, 1.12, 350, 1100);
    const sm = html(C1, `<g transform="translate(400,220)" opacity="0"><text text-anchor="middle" class="bang" font-size="70" fill="#fff" stroke="#3a2a1a" stroke-width="10" paint-order="stroke">SHE'S WAVING?!</text></g>`).firstChild; tl.to(sm, { opacity: 1, duration: .2 }, L('1e') + 1).to(sm, { opacity: 0, duration: .2 }, L('1e') + 3.2);
    // C2: close-up dad
    const cb2 = blurBG(C2); street(cb2); html(C2, `<rect width="900" height="1600" fill="#000" opacity=".2"/>`);
    const cdad = CU(C2, 'dad'); ex(cdad, 'sad', 0); look(cdad, -4, 1, 0); ex(cdad, 'shock', L('1f') + .3, .15); look(cdad, 0, 0, L('1f') + .3); ex(cdad, 'hope', L('1f') + 1.1, .5); tears(cdad, L('1f') + 1.8, 2); ex(cdad, 'warm', L('1f') + 2.2, .5); blink2(cdad, L('1f'), L('1f') + 3); tilt(cdad, L('1f') + 1.0, -5, 1.2);
    push(C2, L('1f') - .05, L('1f') + 3, 1, 1.1, 450, 650);
    // C3: she hurries away
    street(C3); const fl = P('dalia', C3, 760, 1400, { scale: 2.2, dir: -1 }); ex(fl, 'hurt', 0); tears(fl, L('1f') + 3.2, 3); tl.to(fl.armR, { rotation: -150, duration: .3, transformOrigin: TOP }, L('1f') + 3.0); run(fl, L('1f') + 3.1, 2.6); tl.to(fl.pos, { x: -260, duration: 2.6, ease: 'power1.in' }, L('1f') + 3.1);
    const sf = SH('sd', C3, 900, 1405, { flat: true, scale: 2.2, dir: -1 }); ex(sf, 'sad', 0); run(sf, L('1f') + 3.2, 2.6); tl.to(sf.wrap, { x: -200, duration: 2.8, ease: 'power1.in' }, L('1f') + 3.2);
  }

  /* ============ 2 — THE MESSAGE ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const [A1, A2, B1, B2, C, D1, D2] = cuts(sc, [S, L('2a') + 2.1, L('2b') - .05, L('2b') + 3.3, L('2c') - .1, L('2d') - .1, L('2e') - .1, Sn(3) + .15]);
    // A1: night room wide — shadow reaches
    room(A1, 'night'); html(A1, `<rect x="560" y="1020" width="240" height="14" fill="#3a2a1a"/><rect x="580" y="1034" width="14" height="150" fill="#3a2a1a"/><rect x="766" y="1034" width="14" height="150" fill="#3a2a1a"/>`);
    html(A1, `<g transform="translate(680,1000)"><rect x="-30" y="-6" width="60" height="8" rx="3" fill="#1a1a22"/><rect x="-24" y="-3" width="48" height="5" fill="#7ab8ff"/></g>`); glowDot(A1, 680, 980, 130, '#7ab8ff', .4);
    const dl = P('dalia', A1, 220, 1390, { scale: 1.9 }); ex(dl, 'sleepy', 0); blink2(dl, S, L('2a')); breathe(dl, S, L('2b')); tl.to(dl.x.head, { rotation: 6, duration: 1.2 }, L('2a') + .8);
    const sh = SH('sd', A1, 540, 1000, { scale: 2.2, dir: -1, op: .72 }); tl.fromTo(sh.wrap, { opacity: 0 }, { opacity: .72, duration: .7, immediateRender: false }, L('2a') + .1); ex(sh, 'hope', L('2a') + .3); tl.to(sh.wrap, { x: 655, duration: 1.5, ease: 'power1.inOut' }, L('2a') + .6); arm(sh, L('2a') + 1.6, -78);
    tab(A1, L('2a') + .0, L('2a') + 2.0, 'THAT NIGHT', '', '#8ab0ff'); push(A1, S, L('2a') + 2.1, 1, 1.15, 560, 1000);
    // A2: close-up Dalia — wakes and sees
    html(A2, `<rect width="900" height="1600" fill="#070a18"/>`); const bl = blurBG(A2); room(bl, 'night'); blueGlow(A2, L('2a') + 2);
    glowDot(A2, 450, 1300, 560, '#7ab8ff', .25);
    const cd = CU(A2, 'dalia'); ex(cd, 'sleepy', 0); ex(cd, 'confused', L('2a') + 2.5, .4); look(cd, 4, 1, L('2a') + 2.5); ex(cd, 'shock', L('2a') + 3.3, .15); look(cd, 5, -1, L('2a') + 3.3); blink2(cd, L('2a') + 2, L('2b'));
    push(A2, L('2a') + 2.0, L('2b'), 1, 1.12, 450, 640);
    // B1: the message
    bgc(B1, '#070a18', '#10162e'); glowDot(B1, 450, 800, 700, '#7ab8ff', .25);
    html(B1, `<rect x="190" y="260" width="520" height="1000" rx="70" fill="#14141c" stroke="#555" stroke-width="10"/><rect x="215" y="300" width="470" height="920" rx="40" fill="#101830"/><text x="450" y="380" text-anchor="middle" class="bang" font-size="42" fill="#9ab0d0">DAD</text>`);
    const bub = html(B1, `<g opacity="0"><rect x="230" y="450" width="400" height="260" rx="34" fill="#e6ecf8"/><path d="M250 700 L226 746 L290 706Z" fill="#e6ecf8"/><text x="250" y="520" class="bang" font-size="36" fill="#14182a">I found your mother's</text><text x="250" y="570" class="bang" font-size="36" fill="#14182a">recipe book.</text><text x="250" y="650" class="bang" font-size="44" fill="#2a5aaa">Want it?</text></g>`).firstChild;
    tl.fromTo(bub, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .5, ease: 'back.out(2)', immediateRender: false }, L('2b') + .4); const dots = html(B1, `<g opacity="0"><circle cx="270" cy="860" r="12" fill="#6a7a9a"/><circle cx="310" cy="860" r="12" fill="#6a7a9a"/><circle cx="350" cy="860" r="12" fill="#6a7a9a"/></g>`).firstChild; tl.to(dots, { opacity: 1, duration: .3 }, L('2b') + 2.4);
    push(B1, L('2b') - .05, L('2b') + 3.3, 1, 1.1, 450, 560);
    // B2: close-up Dalia reading
    html(B2, `<rect width="900" height="1600" fill="#070a18"/>`); glowDot(B2, 450, 1400, 700, '#7ab8ff', .4); const cr = CU(B2, 'dalia'); ex(cr, 'neutral', 0); look(cr, 0, 3, 0); ex(cr, 'sad', L('2b') + 3.6, .6); ex(cr, 'tearful', L('2b') + 4.6, .8); tears(cr, L('2b') + 4.8, 2); blink2(cr, L('2b') + 3.3, L('2c')); tilt(cr, L('2b') + 3.5, 3, 2);
    const fl = html(B2, `<rect width="900" height="1600" fill="#4a8aff" opacity=".08"/>`); push(B2, L('2b') + 3.3, L('2c') - .1, 1.0, 1.14, 450, 640);
    // C: facedown — guilt
    room(C, 'night'); html(C, `<rect x="330" y="1020" width="300" height="14" fill="#3a2a1a"/>`);
    const fd = html(C, `<g transform="translate(480,1010)"><rect x="-44" y="-14" width="88" height="14" rx="4" fill="#7ab8ff"/></g>`).firstChild; tl.set(fd.firstChild, { fill: '#1a1a22' }, L('2c') + .8); tl.fromTo(fd, { y: -90 }, { y: 0, duration: .25, ease: 'bounce.out', immediateRender: false }, L('2c') + .8);
    const d2 = P('dalia', C, 250, 1390, { scale: 2 }); ex(d2, 'sad', 0); tl.to(d2.armR, { rotation: -70, duration: .4, transformOrigin: TOP }, L('2c') + .3); tl.to(d2.armR, { rotation: 0, duration: .4, transformOrigin: TOP }, L('2c') + 1.3); ex(d2, 'tearful', L('2c') + 1.2, .5); look(d2, -3, 4, L('2c') + 1.2); blink2(d2, L('2c'), L('2d'));
    const sh2 = SH('sd', C, 130, 1390, { scale: 2, op: .6 }); ex(sh2, 'sad', L('2c') + .5); tl.to(sh2.x.head, { rotation: 10, duration: .8 }, L('2c') + 1);
    push(C, L('2c'), L('2d'), 1, 1.1, 300, 1100);
    // D1: morning — the shadow picks up the phone
    room(D1, 'day'); html(D1, `<rect x="330" y="1020" width="300" height="14" fill="#6a4a2a"/>`);
    const ph2 = html(D1, `<g transform="translate(480,1010)"><g><rect x="-44" y="-14" width="88" height="14" rx="4" fill="#1a1a22"/></g></g>`).firstChild;
    const sd = SH('sd', D1, 720, 1390, { scale: 2, dir: -1, op: .8 }); ex(sd, 'hope', 0); const d3 = P('dalia', D1, 170, 1390, { scale: 2 }); ex(d3, 'sleepy', 0); ex(d3, 'neutral', L('2d') + 1.5);
    tl.to(sd.wrap, { x: 580, duration: .9, ease: 'power1.inOut' }, L('2d') + .3); arm(sd, L('2d') + 1.2, -80); tl.to(ph2.firstChild, { x: 60, y: -100, rotation: -50, duration: .8 }, L('2d') + 1.6); tl.to(sd.x.head, { rotation: -8, duration: .6 }, L('2d') + 1.6);
    ex(d3, 'shock', L('2d') + 2.7, .12); look(d3, 4, 0, L('2d') + 2.7); push(D1, L('2d'), L('2e'), 1, 1.12, 560, 1100);
    // D2: snatch
    room(D2, 'day'); html(D2, `<rect x="330" y="1020" width="300" height="14" fill="#6a4a2a"/>`);
    const sd2 = SH('sd', D2, 740, 1390, { scale: 2, dir: -1, op: .8 }); ex(sd2, 'shock', 0); const d4 = P('dalia', D2, 190, 1390, { scale: 2 }); ex(d4, 'angry', 0); run(d4, L('2e') + .1, .45); tl.to(d4.pos, { x: 520, duration: .45, ease: 'power3.in' }, L('2e') + .1); arm(d4, L('2e') + .4, -100);
    sfx(D2, 'SNATCH!', 450, 640, L('2e') + .5, { size: 100, fill: '#ffd23f' }); shake(D2, L('2e') + .5, 14, .5); tl.to(sd2.wrap, { x: 800, duration: .5 }, L('2e') + .55); ex(sd2, 'sad', L('2e') + 1.0);
  }

  /* ============ 3 — THREE DAYS ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const [A, B, C1, C2] = cuts(sc, [S, L('3b') - .05, L('3c') - .05, L('3c') + 1.9, Sn(4) + .15]);
    const mkroom = (p) => { room(p, 'day'); const cur = [html(p, `<rect x="250" y="270" width="220" height="560" fill="#c8506a" opacity=".95"/>`).firstChild, html(p, `<rect x="430" y="270" width="220" height="560" fill="#c8506a" opacity=".95"/>`).firstChild]; return cur; };
    // A: a moment before she did — side by side, shadow leads
    room(A, 'day'); const dl = P('dalia', A, 650, 1390, { scale: 1.95, dir: -1 }); ex(dl, 'neutral', 0); const sh = SH('sd', A, 250, 1390, { scale: 1.95, op: .75 }); ex(sh, 'warm', 0); blink2(dl, S, L('3b')); breathe(dl, S, L('3b'));
    for (let i = 0; i < 3; i++) { const t = L('3a') + .6 + i * 1.5; arm(sh, t, -70); tl.to(sh.x.head, { rotation: 6, duration: .3, yoyo: true, repeat: 1 }, t); tl.to(sh.armR, { rotation: 0, duration: .4, transformOrigin: TOP }, t + 1); arm(dl, t + .45, -70); tl.to(dl.armR, { rotation: 0, duration: .4, transformOrigin: TOP }, t + 1.45); }
    ex(dl, 'confused', L('3a') + 1.0, .4); look(dl, -4, 0, L('3a') + 1.0); ex(dl, 'worry' in EX ? 'worry' : 'confused', L('3a') + 3, .3); ex(dl, 'angry', L('3a') + 4.4, .4);
    ['DAY 1', 'DAY 2', 'DAY 3'].forEach((t, i) => tab(A, S + .6 + i * 1.9, S + 2.3 + i * 1.9, t, '', '#ffd23f')); push(A, S, L('3b'), 1, 1.1, 450, 1100);
    // B: curtains, chair
    const cur = mkroom(B); tl.to(cur[0], { x: -170, duration: .7 }, L('3b') + .2); tl.to(cur[1], { x: 170, duration: .7 }, L('3b') + .2);
    const chair = html(B, `<g transform="translate(180,1380)"><rect x="-50" y="-100" width="100" height="14" fill="#6a4a2a"/><rect x="-46" y="-240" width="12" height="150" fill="#6a4a2a"/><rect x="-46" y="-240" width="100" height="14" fill="#6a4a2a"/><rect x="-44" y="-86" width="10" height="90" fill="#6a4a2a"/><rect x="34" y="-86" width="10" height="90" fill="#6a4a2a"/></g>`).firstChild; tl.to(chair, { x: 450, duration: 1.4, ease: 'power1.inOut' }, L('3b') + 1.6);
    const d2 = P('dalia', B, 740, 1390, { scale: 1.95, dir: -1 }); ex(d2, 'angry', 0); look(d2, -5, 0, 0); ex(d2, 'confused', L('3b') + 1.5, .4); const s2 = SH('sd', B, 130, 1390, { scale: 1.95, op: .75 }); ex(s2, 'warm', 0);
    tl.to(s2.wrap, { x: 330, duration: .6 }, L('3b')); arm(s2, L('3b') + .1, -150); tl.to(s2.wrap, { x: 130, duration: .8 }, L('3b') + .9); tl.to(s2.armR, { rotation: -40, duration: .4, transformOrigin: TOP }, L('3b') + 1.3); tl.to(s2.wrap, { x: 450, duration: 1.4, ease: 'power1.inOut' }, L('3b') + 1.6);
    push(B, L('3b'), L('3c'), 1, 1.1, 450, 700);
    // C1: the door
    bgc(C1, '#f0dcb4', '#d8b080'); html(C1, `<rect y="1180" width="900" height="420" fill="#a8825a"/>`);
    html(C1, `<g transform="translate(450,1180)"><rect x="-190" y="-760" width="380" height="760" fill="#5a3a22" stroke="#2a1a0c" stroke-width="10"/><rect x="-150" y="-720" width="130" height="300" fill="#6a4a2e"/><rect x="20" y="-720" width="130" height="300" fill="#6a4a2e"/><circle cx="120" cy="-330" r="16" fill="#ffd23f"/></g>`);
    const dl2 = P('dalia', C1, 190, 1390, { scale: 2 }); tl.set(dl2.armR, { rotation: -80, transformOrigin: TOP }, 0); ex(dl2, 'determined', 0); const sd2 = SH('sd', C1, 600, 1390, { scale: 2, dir: -1, op: .8 }); ex(sd2, 'sad', 0); arm(sd2, L('3c') + .2, -95);
    tl.fromTo(dl2.pos, { x: 190 }, { x: 330, duration: .5, ease: 'power1.in', immediateRender: false }, L('3c') + .5); tl.to(dl2.pos, { x: 270, duration: .25 }, L('3c') + 1.05); tl.to(dl2.pos, { x: 330, duration: .4 }, L('3c') + 1.4);
    ex(dl2, 'angry', L('3c') + .6, .2); sfx(C1, 'BLOCKED', 450, 380, L('3c') + .9, { size: 90, fill: '#c0392b' });
    // C2: face to face
    html(C2, `<rect width="900" height="1600" fill="#e8c88c"/>`); const bgg = blurBG(C2); html(bgg, `<rect width="900" height="1600" fill="#d8b080"/><rect x="250" y="200" width="400" height="900" fill="#5a3a22"/>`);
    const fd = CU(C2, 'dalia', { x: 245, s: 3.6, y: 1380 }), fs = CUS(C2, 'sd', { x: 655, s: 3.6, dir: -1, y: 1380, op: .88 });
    ex(fd, 'angry', 0); ex(fs, 'sad', 0); look(fd, 4, 0, 0); look(fs, -4, 0, 0); ex(fd, 'sad', L('3c') + 2.4, .6); ex(fs, 'hope', L('3c') + 2.4, .5); look(fd, 4, 2, L('3c') + 2.4); ex(fd, 'hurt', L('3c') + 3.2, .6);
    blink2(fd, L('3c') + 2, L('3c') + 4.1); blink2(fs, L('3c') + 2, L('3c') + 4.1); push(C2, L('3c') + 1.9, Sn(4) + .1, 1, 1.12, 450, 640);
  }

  /* ============ 4 — DAY FOUR ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const [A1, A2, B, C, D1, E] = cuts(sc, [S, L('4a') + 5.4, L('4b') - .05, L('4c') - .1, L('4d') - .1, L('4d') + 2.7, Sn(5) + .15]);
    const front = (p) => { bgc(p, '#9ad0f0', '#fbe6c0'); html(p, `<rect x="380" y="440" width="520" height="780" fill="#b8896a"/><rect x="540" y="620" width="240" height="560" fill="#4a3022"/><rect x="560" y="640" width="200" height="200" fill="#ffe6a0" opacity=".8"/><rect y="1180" width="900" height="420" fill="#7a7a84"/><rect y="1180" width="900" height="22" fill="#a0a0aa"/>`); };
    // A1: dad waits (wide), nervous
    front(A1); const dad = P('dad', A1, 200, 1400, { scale: 2, hold: BOOK }); tl.set(dad.armR, { rotation: -70, transformOrigin: TOP }, 0); ex(dad, 'hope', 0); lookAround(dad, S + 1); look(dad, 4, 0, S + 3); ex(dad, 'awkward', S + 3.5, .4); blink2(dad, S, L('4a') + 5.4); breathe(dad, S, L('4a') + 6);
    tab(A1, S + .3, S + 2.4, 'DAY 4', '', '#ffd23f'); tl.to(dad.pos, { x: 240, duration: 1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, S + 1); push(A1, S, L('4a') + 5.4, 1, 1.13, 300, 1100);
    // A2: dad close-up, hopeful and nervous
    const cb = blurBG(A2); front(cb); html(A2, `<rect width="900" height="1600" fill="#000" opacity=".15"/>`); const cdad = CU(A2, 'dad', { hold: '' }); ex(cdad, 'awkward', 0); look(cdad, 4, 0, 0); ex(cdad, 'hope', L('4a') + 6.1, .4); look(cdad, 5, -1, L('4a') + 6.1); blink2(cdad, L('4a') + 5, L('4b')); push(A2, L('4a') + 5.3, L('4b'), 1, 1.1, 450, 650);
    // B: Dalia freezes in the doorway (close-up)
    const bb = blurBG(B); front(bb); html(B, `<rect width="900" height="1600" fill="#000" opacity=".3"/>`); const cdl = CU(B, 'dalia', { dir: -1 }); ex(cdl, 'neutral', 0); ex(cdl, 'shock', L('4b') + .05, .12); tl.fromTo(cdl.pos, { x: 446 }, { x: 454, duration: .05, yoyo: true, repeat: 28, ease: 'none', immediateRender: false }, L('4b') + .2); ex(cdl, 'hurt', L('4b') + 1.5, .5); tears(cdl, L('4b') + 1.7, 1);
    big(B, L('4b') + .2, 'SHE FREEZES', 260, '#fff', 90); push(B, L('4b'), L('4c'), 1.0, 1.1, 450, 640);
    // C: shadow steps forward (wide, low)
    front(C); const dl = P('dalia', C, 760, 1330, { scale: 1.9, dir: -1 }); ex(dl, 'shock', 0); const dd = P('dad', C, 170, 1400, { scale: 2, hold: BOOK }); tl.set(dd.armR, { rotation: -70, transformOrigin: TOP }, 0); ex(dd, 'hope', 0);
    const sds = SH('sd', C, 880, 1335, { flat: true, scale: 1.9, dir: -1, op: .8 }); ex(sds, 'hope', 0); tl.to(sds.wrap, { x: 560, duration: 1.6, ease: 'power1.inOut' }, L('4c')); walk(sds, L('4c'), 1.6, .45, 14); rest(sds, L('4c') + 1.7); arm(sds, L('4c') + 1.8, -75); ex(sds, 'warm', L('4c') + 2.2); look(dl, -4, 0, L('4c') + 1); look(dd, 4, 1, L('4c') + 1.8); push(C, L('4c'), L('4d'), 1, 1.12, 600, 1200);
    // D1: dad sees his shadow reach back
    const cb2 = blurBG(D1); front(cb2); html(D1, `<rect width="900" height="1600" fill="#000" opacity=".15"/>`); const cd2 = CU(D1, 'dad'); ex(cd2, 'neutral', 0); look(cd2, 0, 5, L('4d') + .1, .6); tilt(cd2, L('4d') + .1, 5, .8); ex(cd2, 'shock', L('4d') + 1.3, .15); ex(cd2, 'warm', L('4d') + 2.0, .5); tears(cd2, L('4d') + 2.1, 3); push(D1, L('4d') - .1, L('4d') + 2.7, 1, 1.12, 450, 650);
    // E: the shadows' hands
    bgc(E, '#e8d0a0', '#c8a070'); html(E, `<rect y="900" width="900" height="700" fill="#b08858"/>`);
    const s1 = SH('sd', E, 150, 1260, { flat: true, scale: 3.1, op: .85 }), s2 = SH('sdad', E, 750, 1260, { flat: true, scale: 3.1, dir: -1, op: .85 }); ex(s1, 'hope', 0); ex(s2, 'shock', 0); ex(s2, 'warm', L('4d') + 3.6, .5);
    tl.set(s1.armR, { rotation: -75, transformOrigin: TOP }, 0); tl.fromTo(s2.armR, { rotation: 0 }, { rotation: -75, duration: .8, transformOrigin: TOP, immediateRender: false }, L('4d') + 2.9);
    tl.to(s1.wrap, { x: 330, duration: 1.4, ease: 'power1.inOut' }, L('4d') + 2.6); tl.to(s2.wrap, { x: 590, duration: 1.4, ease: 'power1.inOut' }, L('4d') + 2.9); const gl = glowX(E, 460, 1000, 240, '#ffe6a0'); tl.to(gl, { opacity: 1, duration: 1 }, L('4d') + 4.1);
    const dd2 = html(E, `<g opacity="0"><text x="450" y="420" text-anchor="middle" class="bang" font-size="100" fill="#fff" stroke="#3a2a1a" stroke-width="12" paint-order="stroke">HIS SHADOW</text><text x="450" y="540" text-anchor="middle" class="bang" font-size="100" fill="#ffd23f" stroke="#3a2a1a" stroke-width="12" paint-order="stroke">REACHED BACK</text></g>`).firstChild; tl.to(dd2, { opacity: 1, duration: .4 }, L('4d') + 3.7); push(E, L('4d') + 2.6, Sn(5) + .1, 1, 1.12, 460, 1000);
  }

  /* ============ 5 — THE BOOK ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const [A1, A2, B1, B2, C, D] = cuts(sc, [S, L('5a') + 3.2, L('5c') - .1, L('5c') + 1.9, L('5d') - .1, L('5e') - .1, Sn(6) + .15]);
    const warm = (p) => { bgc(p, '#6a4a30', '#c8a070'); html(p, `<rect y="1200" width="900" height="400" fill="#4a3220"/>`); glowDot(p, 450, 800, 600, '#ffd9a0', .3); };
    // A1: the argument (memory)
    warm(A1); const dd = P('dad', A1, 130, 1380, { scale: 1.8 }), dm = P('dalia', A1, 770, 1380, { scale: 1.8, dir: -1 }), mm = P('mom', A1, 450, 1380, { scale: 1.8 });
    tl.set([dd.armR, dm.armR], { rotation: -85, transformOrigin: TOP }, 0); ex(dd, 'angry', 0); ex(dm, 'angry', 0); ex(mm, 'sad', 0); tl.set([mm.armR, mm.armL], { rotation: -75, transformOrigin: TOP }, 0);
    tl.to(dd.armR, { rotation: -105, duration: .25, yoyo: true, repeat: 7, transformOrigin: TOP }, S + .3); tl.to(dm.armR, { rotation: -105, duration: .25, yoyo: true, repeat: 7, transformOrigin: TOP }, S + .6);
    tl.fromTo(dd.pos, { x: 130 }, { x: 160, duration: .3, yoyo: true, repeat: 6, immediateRender: false }, S + .3); tl.fromTo(dm.pos, { x: 770 }, { x: 740, duration: .3, yoyo: true, repeat: 6, immediateRender: false }, S + .5); look(mm, -3, 0, S + .5); look(mm, 3, 0, S + 1.5); ex(mm, 'tearful', S + 2.0, .5);
    name(A1, 450, 700, S + .3, L('5a') + 3.0, 'THE ARGUMENT', '#ff8a6a'); sfx(A1, '!!', 450, 560, S + .8, { size: 110, fill: '#ff5a3a' }); html(A1, `<rect width="900" height="1600" fill="#8a5a20" opacity=".16"/>`); push(A1, S, L('5a') + 3.2, 1, 1.1, 450, 1100);
    // A2: mom close-up
    const bw = blurBG(A2); warm(bw); const cm = CU(A2, 'mom'); ex(cm, 'sad', 0); ex(cm, 'tearful', L('5a') + 4, .5); tears(cm, L('5a') + 4.3, 2); ex(cm, 'warm', L('5b') + .4, .7); look(cm, 0, 0, L('5b')); blink2(cm, L('5a') + 3.2, L('5c')); tilt(cm, L('5a') + 3.4, -4, 2);
    html(A2, `<rect width="900" height="1600" fill="#8a5a20" opacity=".14"/>`); const bb = html(A2, `<g opacity="0"><rect x="100" y="1130" width="700" height="190" rx="46" fill="#fff" stroke="#3a2418" stroke-width="7"/><text x="450" y="1210" text-anchor="middle" class="bang" font-size="52" fill="#3a2418">KEEP SHOWING UP</text><text x="450" y="1280" text-anchor="middle" class="bang" font-size="52" fill="#3a2418">FOR EACH OTHER</text></g>`).firstChild; tl.fromTo(bb, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4, ease: 'back.out(2)', immediateRender: false }, L('5b') + .1); push(A2, L('5a') + 3.1, L('5c'), 1, 1.1, 450, 640);
    // B1: she crosses to him with the shadow beside her
    front5(B1); const fb = P('dad', B1, 160, 1400, { scale: 2, hold: BOOK }); tl.set(fb.armR, { rotation: -80, transformOrigin: TOP }, 0); ex(fb, 'hope', 0); const dl = P('dalia', B1, 780, 1400, { scale: 2, dir: -1 }); ex(dl, 'guarded', 0); const sd = SH('sd', B1, 840, 1405, { flat: true, scale: 2, dir: -1, op: .75 }); ex(sd, 'hope', 0);
    walk(dl, L('5c') + .1, 1.6, .45, 14); tl.to(dl.pos, { x: 450, duration: 1.6, ease: 'none' }, L('5c') + .1); walk(sd, L('5c') + .1, 1.6, .45, 14); tl.to(sd.wrap, { x: 330, duration: 1.6, ease: 'none' }, L('5c') + .1); rest(dl, L('5c') + 1.8); rest(sd, L('5c') + 1.8); ex(dl, 'warm', L('5c') + 1.2, .5); push(B1, L('5c') - .1, L('5c') + 2, 1, 1.12, 450, 1250);
    // B2: take the book — close-up Dalia softening
    const bw2 = blurBG(B2); front5(bw2); html(B2, `<rect width="900" height="1600" fill="#000" opacity=".12"/>`); const cd = CU(B2, 'dalia'); ex(cd, 'guarded', 0); look(cd, 0, 5, 0); ex(cd, 'sad', L('5c') + 2.3, .4); look(cd, 0, 0, L('5c') + 2.3); ex(cd, 'tearful', L('5c') + 2.9, .6); tears(cd, L('5c') + 3.0, 2); ex(cd, 'relief', L('5c') + 3.5, .6); blink2(cd, L('5c') + 2, L('5d'));
    const ck = html(B2, `<g opacity="0"><text x="450" y="1250" text-anchor="middle" class="bang" font-size="100" fill="#fff" stroke="#3a2a1a" stroke-width="12" paint-order="stroke">TOGETHER</text></g>`).firstChild; tl.to(ck, { opacity: 1, duration: .4 }, L('5c') + 2.9); push(B2, L('5c') + 1.9, L('5d'), 1, 1.12, 450, 640);
    // C: "Come in."
    const bw3 = blurBG(C); warm(bw3); const cc = CU(C, 'dalia'); ex(cc, 'relief', 0); const spk = () => { for (let i = 0; i < 6; i++) { tl.to(cc.x.m.open, { opacity: 1, duration: .02 }, L('5d') + i * .2); tl.to(cc.x.m.smallsmile, { opacity: 0, duration: .02 }, L('5d') + i * .2); tl.to(cc.x.m.open, { opacity: 0, duration: .02 }, L('5d') + i * .2 + .11); tl.to(cc.x.m.smallsmile, { opacity: 1, duration: .02 }, L('5d') + i * .2 + .11); } }; spk();
    ex(cc, 'warm', L('5d') + 1.3, .4); tears(cc, L('5d') + .3, 2); html(C, `<rect width="900" height="1600" fill="#ffcf80" opacity=".1"/>`); bubble(C, 'Come in.', 450, 1150, '5d', { h: 100 }); push(C, L('5d') - .1, L('5e') - .1, 1, 1.12, 450, 640);
    // D: awkward two-shot at the doorway
    warm(D); const dl2 = P('dalia', D, 250, 1390, { scale: 2 }), dd2 = P('dad', D, 650, 1390, { scale: 2, dir: -1, hold: BOOK }); tl.set(dd2.armR, { rotation: -75, transformOrigin: TOP }, 0);
    ex(dl2, 'warm', 0); ex(dd2, 'joy', 0); ex(dd2, 'awkward', L('5e') + 1.2, .4); look(dd2, -4, 3, L('5e') + 1.2); ex(dl2, 'awkward', L('5e') + 1.7, .4); look(dl2, 4, 3, L('5e') + 1.7); look(dd2, 3, 2, L('5e') + 3); look(dl2, -3, 2, L('5e') + 3.4); ex(dl2, 'warm', L('5e') + 4.2, .5); ex(dd2, 'warm', L('5e') + 4.4, .5); blink2(dl2, L('5e'), Sn(6)); blink2(dd2, L('5e'), Sn(6));
    ['...', '...'].forEach((t, i) => { const g = html(D, `<g opacity="0"><rect x="${i ? 560 : 160}" y="800" width="190" height="90" rx="40" fill="#fff" stroke="#1b1230" stroke-width="6"/><text x="${i ? 655 : 255}" y="865" text-anchor="middle" class="bang" font-size="56" fill="#1b1230">...</text></g>`).firstChild; tl.to(g, { opacity: 1, duration: .25 }, L('5e') + 1.8 + i * .8).to(g, { opacity: 0, duration: .25 }, Sn(6) - .4); });
    tl.to(dd2.pos, { x: 640, duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' }, L('5e') + 2); push(D, L('5e') - .1, Sn(6) + .1, 1, 1.1, 450, 1100);
  }

  /* ============ 6 — THE WALL ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S); const END = TM.total;
    const A = vw(sc, S - .2, END, .3); tl.set(A, { opacity: 1 }, END - .01);
    bgc(A, '#f0c880', '#d8a060'); html(A, `<rect y="1300" width="900" height="300" fill="#a8784a"/><path d="M0 0 L900 0 L900 160 Q450 220 0 160Z" fill="#fff0c8" opacity=".5"/>`); html(A, `<rect x="130" y="260" width="640" height="900" rx="14" fill="#fff6d8" opacity=".45"/>`);
    const s1 = SH('sd', A, 330, 1180, { scale: 2.5, op: .85 }), s2 = SH('sdad', A, 560, 1180, { scale: 2.5, dir: -1, op: .85 });
    tl.set(s1.armR, { rotation: -20, transformOrigin: TOP }, 0); tl.set(s2.armR, { rotation: -20, transformOrigin: TOP }, 0); ex(s1, 'warm', 0); ex(s2, 'warm', 0); look(s1, 4, 0, L('6b') + .3); look(s2, -4, 0, L('6b') + .3); blink2(s1, S, END); blink2(s2, S, END); breathe(s1, S, END); breathe(s2, S, END);
    tl.fromTo([s1.wrap, s2.wrap], { opacity: 0 }, { opacity: .85, duration: .8, immediateRender: false }, S + .4); tl.fromTo(s1.wrap, { x: 150 }, { x: 330, duration: 3, ease: 'power1.inOut', immediateRender: false }, S + .4); tl.fromTo(s2.wrap, { x: 750 }, { x: 590, duration: 3, ease: 'power1.inOut', immediateRender: false }, S + .4);
    tl.to(s1.x.head, { rotation: 5, duration: 1.2 }, L('6b') + .5); tl.to(s2.x.head, { rotation: -5, duration: 1.2 }, L('6b') + .5);
    for (let i = 0; i < 24; i++) { const d = html(A, `<circle r="${rnd(2, 5)}" fill="#fff6c8" opacity=".5"/>`).firstChild; tl.fromTo(d, { x: rnd(0, 900), y: rnd(300, 1200) }, { y: '-=120', x: '+=40', duration: rnd(4, 7), repeat: 8, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0); }
    const te = html(A, `<g opacity="0"><text x="450" y="520" text-anchor="middle" class="bang" font-size="60" fill="#5a3a1a">NEITHER MOVED FIRST</text><text x="450" y="1480" text-anchor="middle" class="bang" font-size="44" fill="#5a3a1a" opacity=".8">EPISODE 4 · THE OTHER HAND</text></g>`).firstChild; tl.to(te, { opacity: 1, duration: 1 }, L('6b') + 1.2); push(A, S, END, 1, 1.1, 450, 900);
  }
