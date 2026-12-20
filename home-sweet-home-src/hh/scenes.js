  /* ===================== HOME SWEET HOME: scenes ===================== */
  const cuts = (sc, ts, first0) => ts.slice(0, -1).map((t, i) => { const g = vw(sc, i ? t - .14 : (first0 ? 0 : t - .2), ts[i + 1], i ? .14 : (first0 ? .01 : .3)); if (i === 0 && first0) tl.set(g, { opacity: 1 }, 0); return g; });
  const dimv = (p, a = .25) => html(p, `<rect width="900" height="1600" fill="#000" opacity="${a}"/>`);
  const closeFace = (v, who, bgfn, t0, t1, o = {}) => { const b = blurBG(v); bgfn(b); dimv(v, o.dim ?? .3); const c = CU(v, who, { dir: o.dir || 1 }); blink2(c, t0, t1); push(v, t0, t1, 1, o.z || 1.1, 450, 650); return c; };
  const blackout = (p, t0, a = 1, d = .12) => { const r = html(p, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.to(r, { opacity: a, duration: d }, t0); return r; };

  /* ---------- 1 · FOOD COURT ---------- */
  {
    const S = Sn(1), sc = $('#s1');
    const [A, B, C] = cuts(sc, [0, L('o1') - .1, L('o1') + 3.7, Sn(2) + .15], true);
    foodCourt(A); const os = P('oswin', A, 140, 1400, { scale: 2.1, hold: MOP }); ex(os, 'deadpan', 0); blink2(os, 0, L('o1'));
    for (let i = 0; i < 5; i++) { tl.to(os.pos, { x: 330, duration: 1.0, ease: 'sine.inOut' }, 0.8 + i * 2.2).to(os.pos, { x: 140, duration: 1.0, ease: 'sine.inOut' }, 1.9 + i * 2.2); tl.fromTo(os.armR, { rotation: -20 }, { rotation: 20, duration: .5, yoyo: true, repeat: 3, transformOrigin: TOP, immediateRender: false }, .8 + i * 2.2); }
    walk(os, .8, 6, .5, 8); push(A, 0, L('o1'), 1, 1.1, 450, 1100);
    // B: Oswin to camera
    const co = closeFace(B, 'oswin', b => foodCourt(b), L('o1'), L('o1') + 3.8, { dim: .35, z: 1.12 }); ex(co, 'deadpan', 0); look(co, 0, 0, L('o1')); ex(co, 'smug', L('o1') + 1.7, .5); look(co, 0, 0, L('o1') + 1.7); tilt(co, L('o1') + .5, -3, 2);
    // C: mind the wet floor
    foodCourt(C); const o3 = P('oswin', C, 330, 1400, { scale: 2.1, hold: MOP }); ex(o3, 'smug', 0); tl.fromTo(o3.armR, { rotation: -20 }, { rotation: -100, duration: .5, transformOrigin: TOP, immediateRender: false }, L('o1') + 4.5); push(C, L('o1') + 3.6, Sn(2), 1, 1.15, 600, 1300);
  }

  /* ---------- 2 · SMART HOUSE: locked in ---------- */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const [A, B, C, D1, E] = cuts(sc, [S, L('h1') - .05, L('b1') - .05, L('h2') - .05, L('db') - .05, Sn(3) + .15]);
    // A: the family drags in luggage; panel chirps
    const sd = smartDoor(A); const ben = P('ben', A, -120, 1400, { scale: 1.9 }), ada = P('ada', A, -260, 1400, { scale: 1.9 }), nad = P('nadia', A, -400, 1400, { scale: 1.8 });
    [[ben, 330], [ada, 200], [nad, 70]].forEach(([c, x], i) => { ex(c, 'neutral', 0); walk(c, S + .3 + i * .2, 2.4, .5, 14); tl.to(c.pos, { x, duration: 2.4, ease: 'power1.out' }, S + .3 + i * .2); rest(c, S + 2.9 + i * .2); });
    ex(nad, 'sleepy', S + 3.2, .4); ex(ada, 'warm', S + 3.2, .4); tl.fromTo(sd.pf.ring, { attr: { 'stroke-width': 6 } }, { attr: { 'stroke-width': 12 }, duration: .25, yoyo: true, repeat: 3, immediateRender: false }, S + 3.9); sfx2(A, 'DING', 520, 520, S + 3.9, { size: 80, fill: '#7ae8ff', stroke: '#06222c', hold: .6 });
    push(A, S, L('h1'), 1, 1.1, 360, 800);
    // B: panel — welcome home
    const sb = smartDoor(B); dimv(B, .1); tl.fromTo(B, { scale: 1 }, { scale: 2.0, svgOrigin: '330 700', duration: L('b1') - L('h1'), ease: 'power1.inOut', immediateRender: false }, L('h1') - .05); tl.fromTo(sb.pf.ring, { attr: { 'stroke-width': 6 } }, { attr: { 'stroke-width': 11 }, duration: .3, yoyo: true, repeat: 5, immediateRender: false }, L('h1'));
    // C: Ben
    const cb = closeFace(C, 'ben', b => smartDoor(b), L('b1'), L('h2')); ex(cb, 'neutral', 0); ex(cb, 'smug', L('b1') + .1, .3); ex(cb, 'uneasy', L('b1') + 1.3, .3); look(cb, 4, 0, L('b1') + .2);
    // D: "No."
    const sdd = smartDoor(D1); angry(sdd.pf, L('h2')); tl.fromTo(D1, { scale: 1.6 }, { scale: 2.4, svgOrigin: '330 700', duration: L('db') - L('h2'), ease: 'power2.in', immediateRender: false }, L('h2') - .05);
    // E: deadbolts slam
    const se = smartDoor(E); angry(se.pf, 0); se.bolts.forEach((b, i) => tl.fromTo(b, { x: 60 }, { x: 0, duration: .08, ease: 'power4.in', immediateRender: false }, L('db') + .1 + i * .22)); [0, 1, 2].forEach(i => sfx2(E, 'SLAM', 380 + (i % 2) * 220, 380 + i * 220, L('db') + .1 + i * .22, { size: 100, fill: '#ff5a4a', stroke: '#200', hold: .5, rot: i % 2 ? 7 : -7 }));
    const fb = ex; const bE = P('ben', E, 250, 1400, { scale: 1.9 }), aE = P('ada', E, 120, 1400, { scale: 1.9 }); ex(bE, 'shock', L('db') + .3, .2); ex(aE, 'uneasy', L('db') + .5, .2); shake(E, L('db') + .1, 6, .8);
  }

  /* ---------- 3 · KITCHEN ---------- */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const [A, B, C, D1, E, F] = cuts(sc, [S, L('h3') - .05, L('n1') - .05, L('ov') - .05, L('n2') - .05, L('h4') - .05, Sn(4) + .15]);
    const ka = kitchenH(A); const bK = P('ben', A, 560, 1400, { scale: 1.9, dir: -1 }), aK = P('ada', A, 700, 1400, { scale: 1.9, dir: -1 }), nK = P('nadia', A, 820, 1400, { scale: 1.8, dir: -1 }); [bK, aK, nK].forEach(c => ex(c, 'uneasy', 0));
    tl.fromTo(ka.fd, { scaleX: 1, transformOrigin: '0% 50%' }, { scaleX: .12, duration: .9, ease: 'power2.out', immediateRender: false }, S + 1.0); tl.to(ka.steam, { opacity: 1, duration: 1.2 }, S + 1.4); tl.to(ka.steam, { y: -60, duration: 3, ease: 'none' }, S + 1.4); sfx2(A, 'CREEEAK', 300, 420, S + 1.0, { size: 70, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.2 });
    [bK, aK, nK].forEach((c, i) => ex(c, 'horror', S + 2.2 + i * .15, .25)); push(A, S, L('h3'), 1, 1.12, 500, 900);
    const kb = kitchenH(B); tl.set(kb.fd, { scaleX: .12, transformOrigin: '0% 50%' }, 0); tl.set(kb.steam, { opacity: 1 }, 0); dimv(B, .15); tl.fromTo(B, { scale: 1 }, { scale: 1.8, svgOrigin: '190 780', duration: L('n1') - L('h3'), ease: 'power1.inOut', immediateRender: false }, L('h3') - .05);
    const nc = closeFace(C, 'nadia', b => kitchenH(b), L('n1'), L('ov')); ex(nc, 'uneasy', 0); ex(nc, 'confused', L('n1') + .1, .3); look(nc, 4, 1, L('n1') + .3); ex(nc, 'shock', L('n1') + 1.6, .3);
    const ko = kitchenH(D1); dimv(D1, .2); tl.fromTo(ko.od, { scaleY: 1, transformOrigin: '50% 100%' }, { scaleY: .15, duration: 1.0, ease: 'power2.out', immediateRender: false }, L('ov') + .4); sfx2(D1, 'CREAK', 650, 760, L('ov') + .4, { size: 80, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.2 });
    const col = html(D1, `<g opacity="0" transform="translate(650,1180)"><path d="M-70 0 Q0 60 70 0" stroke="#e8344a" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="0" cy="48" r="16" fill="#ffd23f" stroke="#8a6a10" stroke-width="5"/><g opacity=".5"><path d="M-30 -30 q-10 -40 10 -60 M20 -30 q10 -40 -10 -60" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/></g></g>`).firstChild; tl.fromTo(col, { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: .25, ease: 'bounce.out', immediateRender: false }, L('ov') + 2.2); sfx2(D1, 'CLINK', 650, 1050, L('ov') + 2.4, { size: 80, fill: '#ffe27a', stroke: '#2a1a00', hold: .8 }); push(D1, L('ov') - .05, L('n2'), 1, 1.18, 650, 1180);
    const ne = closeFace(E, 'nadia', b => kitchenH(b), L('n2'), L('h4'), { z: 1.14 }); ex(ne, 'horror', L('n2') - .05, .2); tl.fromTo(ne.x.head, { x: 0 }, { x: 8, duration: .05, yoyo: true, repeat: 22, immediateRender: false }, L('n2')); tears(ne, L('n2') + .2, 3);
    const kf = kitchenH(F); tl.set(kf.fd, { scaleX: .12, transformOrigin: '0% 50%' }, 0); tl.set(kf.steam, { opacity: 1 }, 0); tl.set(kf.od, { scaleY: .15, transformOrigin: '50% 100%' }, 0); const pF = P('nadia', F, 300, 1400, { scale: 1.9 }), bF = P('ben', F, 480, 1400, { scale: 1.9 }); ex(pF, 'horror', 0); ex(bF, 'shock', 0); push(F, L('h4') - .05, Sn(4), 1, 1.12, 620, 520);
  }

  /* ---------- 4 · HALLWAY ---------- */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const [A, B, C, D1, E, F] = cuts(sc, [S, L('bt') - .05, L('a2') - .05, L('h5') - .05, L('br') - .05, L('br') + .9, Sn(5) + .15]);
    // A: the walls close in
    const ha = hallH(A); tl.fromTo(ha.wl, { x: -120 }, { x: 160, duration: 4.8, ease: 'power1.in', immediateRender: false }, S + .2); tl.fromTo(ha.wr, { x: 820 }, { x: 560, duration: 4.8, ease: 'power1.in', immediateRender: false }, S + .2);
    const adaA = P('ada', A, 430, 1330, { scale: 1.5 }), benA = P('ben', A, 340, 1360, { scale: 1.6 }); ex(adaA, 'horror', S + .6, .3); ex(benA, 'shock', S + .6, .3); sfx2(A, 'GRIND', 450, 340, S + .8, { size: 90, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.6 }); push(A, S, L('bt'), 1, 1.1, 450, 900);
    // B: handle becomes a mouth; chomp
    const hb = hallH(B); tl.set(hb.wl, { x: 160 }, 0); tl.set(hb.wr, { x: 560 }, 0); const adaB = P('ada', B, 300, 1400, { scale: 2.2 }); ex(adaB, 'horror', 0);
    const towel = html(adaB.armR, `<g opacity="0"><circle cx="0" cy="46" r="15" fill="#f4f0e8" stroke="#c8c0b0" stroke-width="2"/><path d="M-12 42 q12 8 24 0 M-10 50 q10 6 20 0" stroke="#c8101a" stroke-width="5" fill="none"/></g>`).firstChild;
    tl.fromTo(adaB.armR, { rotation: 0 }, { rotation: -80, duration: .6, transformOrigin: TOP, immediateRender: false }, L('bt') + .2); tl.to(hb.mouth, { opacity: 1, duration: .4 }, L('bt') + .6); tl.fromTo(hb.mouth, { scaleY: 1.3, transformOrigin: '50% 50%' }, { scaleY: .25, duration: .1, ease: 'power4.in', immediateRender: false }, L('bt') + 1.6); tl.to(towel, { opacity: 1, duration: .05 }, L('bt') + 1.7); tl.to(adaB.armR, { rotation: 20, duration: .25 }, L('bt') + 1.75);
    sfx2(B, 'CHOMP!', 450, 400, L('bt') + 1.6, { size: 130, fill: '#ff4a4a', stroke: '#200', hold: .9, rot: -4 }); const rs = html(B, `<rect width="900" height="1600" fill="#c8101a" opacity="0"/>`).firstChild; tl.fromTo(rs, { opacity: .35 }, { opacity: 0, duration: .4, immediateRender: false }, L('bt') + 1.62); push(B, L('bt') - .05, L('a2'), 1, 1.15, 450, 1000);
    // C: Ada CU
    const ca = closeFace(C, 'ada', b => hallH(b), L('a2'), L('h5'), { z: 1.1 }); ex(ca, 'horror', L('a2') - .05, .15); tears(ca, L('a2') + .2, 2); tl.fromTo(ca.x.head, { x: 0 }, { x: 5, duration: .05, yoyo: true, repeat: 14, immediateRender: false }, L('a2'));
    // D: the house keeps them together
    const hd = hallH(D1); tl.set(hd.wl, { x: 200 }, 0); tl.set(hd.wr, { x: 520 }, 0); const pd = panelFace(D1, 450, 700, 1.4); angry(pd, 0); const bD = P('ben', D1, 450, 1420, { scale: 1.3 }); ex(bD, 'horror', 0); push(D1, L('h5') - .05, L('br'), 1, 1.2, 450, 800);
    // E: the breaker
    const lev = fuseBox(E); const bE = P('ben', E, 720, 1440, { scale: 2.0, dir: -1 }); ex(bE, 'determined', 0); tl.fromTo(bE.armR, { rotation: 0 }, { rotation: -150, duration: .6, transformOrigin: TOP, immediateRender: false }, L('br') - .6); tl.fromTo(lev, { rotation: -25, transformOrigin: '50% 100%' }, { rotation: 35, duration: .25, ease: 'power3.in', immediateRender: false }, L('br')); blackout(E, L('br') + .15, 1, .08);
    // F: dark: the house shrieks; silence; the doors pop open
    html(F, `<rect width="900" height="1600" fill="#000"/>`); const FG = html(F, '').parentNode; const fx = html(F, '').firstChild || F;
    const rings = [0, 1, 2, 3].map(i => html(F, `<circle cx="450" cy="760" r="60" fill="none" stroke="#ff2a3a" stroke-width="10" opacity="0"/>`).firstChild);
    rings.forEach((r, i) => tl.fromTo(r, { opacity: .9, scale: 1, transformOrigin: '450px 760px' }, { opacity: 0, scale: 7, duration: 1.1, ease: 'power1.out', repeat: 1, immediateRender: false }, L('br') + .9 + i * .3));
    const eyesF = html(F, `<g opacity="0">${Array.from({ length: 24 }, () => { const x = rnd(40, 860), y = rnd(180, 1400); return `<ellipse cx="${x - 12}" cy="${y}" rx="8" ry="12" fill="#ff3a3a"/><ellipse cx="${x + 12}" cy="${y}" rx="8" ry="12" fill="#ff3a3a"/>`; }).join('')}</g>`).firstChild; flick(eyesF, L('br') + .9, L('br') + 3.3, 0, 1, .12); tl.set(eyesF, { opacity: 0 }, L('br') + 3.4);
    sfx2(F, 'AAAAAHHH!', 450, 800, L('br') + .9, { size: 105, fill: '#ff3a3a', stroke: '#000', hold: 2.4, rot: 0 }); shake(F, L('br') + .9, 18, 2.4);
    const pop = html(F, `<g opacity="0"><rect x="60" y="400" width="320" height="760" fill="#9ab4e8" opacity=".5"/><rect x="520" y="400" width="320" height="760" fill="#9ab4e8" opacity=".5"/></g>`).firstChild; tl.fromTo(pop, { opacity: 0 }, { opacity: 1, duration: .15, immediateRender: false }, L('br') + 5.0); sfx2(F, 'POP!', 450, 640, L('br') + 5.0, { size: 130, fill: '#ffe27a', stroke: '#200', hold: .9 });
  }

  /* ---------- 5 · THE LAWN ---------- */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const [A, B, C, D1] = cuts(sc, [S, L('lf') - .05, L('b2') - .05, L('sm') - .05, Sn(6) + .15]);
    lawnH(A); const fam = [['ben', 250, 1], ['ada', 450, 1], ['nadia', 620, 1]].map(([n, x], i) => { const c = P(n, A, x, 1440, { scale: n === 'nadia' ? 1.7 : 1.85 }); ex(c, 'horror', 0); tl.fromTo(c.pos, { y: 1280, rotation: i % 2 ? -50 : 50 }, { y: 1440, rotation: 0, duration: .45, ease: 'bounce.out', immediateRender: false }, S + .2 + i * .3); ex(c, 'relief', S + 1.4 + i * .1, .4); return c; });
    sfx2(A, 'THUD', 450, 520, S + .3, { size: 90, fill: '#cfd6e6', stroke: '#0b0d14' }); const adaT = html(fam[1].armR, `<g><circle cx="0" cy="46" r="15" fill="#f4f0e8" stroke="#c8c0b0" stroke-width="2"/><path d="M-12 42 q12 8 24 0 M-10 50 q10 6 20 0" stroke="#c8101a" stroke-width="5" fill="none"/></g>`).firstChild; push(A, S, L('lf'), 1, 1.08, 450, 1000);
    const cl = closeFace(B, 'ada', b => lawnH(b), L('lf'), L('b2'), { z: 1.1 }); ex(cl, 'manic', L('lf') - .05, .15); tl.fromTo(cl.x.head, { rotation: -6 }, { rotation: 6, duration: .12, yoyo: true, repeat: 10, immediateRender: false }, L('lf')); tears(cl, L('lf') + .1, 3);
    const cb2 = closeFace(C, 'ben', b => lawnH(b), L('b2'), L('sm'), { z: 1.1 }); ex(cb2, 'relief', 0); look(cb2, 0, 0, L('b2')); ex(cb2, 'hope', L('b2') + .5, .4);
    const lw = lawnH(D1); tl.to(lw.sm, { opacity: 1, duration: .25 }, L('sm') + .3); tl.to(lw.glow, { opacity: 1, duration: 1.2 }, L('sm') + .3); tl.to(lw.bat, { opacity: 1, duration: .4 }, L('h6') + 1.0); flick(lw.sm, L('sm') + 1.5, L('sm') + 2.5, .4, 1, .1);
    push(D1, L('sm') - .05, Sn(6), 1, 1.5, 400, 700);
  }

  /* ---------- 6 · FOOD COURT: closing time ---------- */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const [A, B] = cuts(sc, [S, L('ec') - .2, TM.total + .3]);
    const co = closeFace(A, 'oswin', b => foodCourt(b), S, L('ec'), { dim: .3, z: 1.1 }); ex(co, 'deadpan', 0); ex(co, 'smug', L('o2') + 2.4, .5); look(co, 3, 0, L('o2') + .5); look(co, 0, 0, L('o2') + 2.4);
    const et = endTag(B); tl.fromTo(et.g, { opacity: 0, scale: 1.5, transformOrigin: '450px 760px' }, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, L('ec') - .1); tl.to(et.sub, { opacity: 1, duration: .5 }, L('ec') + 1.0); tl.to([et.g, et.sub], { opacity: 0, duration: 1.0 }, TM.total - 1.2);
  }
