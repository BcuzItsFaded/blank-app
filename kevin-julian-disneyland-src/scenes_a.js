
  /* ---------- props & cast tweaks ---------- */
  const POPCORN = '<g class="pc" transform="translate(14,50)"><path d="M-16 -6 L-12 34 H12 L16 -6Z" fill="#e8394a" stroke="#fff" stroke-width="3"/><path d="M-9 -4 L-6 32 M0 -4 V32 M9 -4 L6 32" stroke="#fff" stroke-width="3"/><circle cx="-8" cy="-12" r="9" fill="#fff6c8"/><circle cx="6" cy="-14" r="10" fill="#ffe9a0"/><circle cx="0" cy="-22" r="9" fill="#fff6c8"/><circle cx="12" cy="-6" r="7" fill="#ffe9a0"/></g>';
  const EARS = '<g transform="translate(0,-40)"><circle cx="-34" cy="-30" r="20" fill="#1b1b1b"/><circle cx="34" cy="-30" r="20" fill="#1b1b1b"/><path d="M-46 -2 Q0 -66 46 -2Z" fill="#1b1b1b"/><rect x="-46" y="-6" width="92" height="9" rx="3" fill="#e8394a"/></g>';
  CAST.julianH = { ...CAST.julian, front: CAST.julian.front + EARS };
  CAST.kevinF = CAST.kevin;
  pirateCrew();
  const hatFly = p => html(p, `<g opacity="0"><g transform="scale(.9)"><circle cx="-26" cy="-22" r="16" fill="#1b1b1b"/><circle cx="26" cy="-22" r="16" fill="#1b1b1b"/><path d="M-36 0 Q0 -50 36 0Z" fill="#1b1b1b"/><rect x="-36" y="-4" width="72" height="8" rx="3" fill="#e8394a"/></g></g>`).firstChild;
  const titleCard = (p, t0, t1) => {
    const g = html(p, `<g opacity="0"><text x="450" y="200" text-anchor="middle" class="bang" font-size="108" fill="#fff" stroke="#3a1c6e" stroke-width="12" paint-order="stroke">KEVIN &amp; JULIAN</text><text x="450" y="300" text-anchor="middle" class="bang" font-size="74" fill="#ffd23f" stroke="#7a1520" stroke-width="10" paint-order="stroke">DISNEYLAND AFTER DARK</text></g>`).firstChild;
    tl.fromTo(g, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .4, svgOrigin: '450 250', ease: 'back.out(2)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .4 }, t1);
  };

  /* ============ SCENE 1 — The magic disappears ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const w = html(sc, ''), ms = mainStreet(w, { night: false, lit: true });
    const dk = html(w, '<rect width="900" height="1600" fill="#05030f" opacity="0"/>').firstChild;
    // balloons that float away when the music stops
    [[760, 1010, '#ff5a8a'], [810, 960, '#ffd23f'], [715, 1050, '#5ac8ff']].forEach(([x, y, c], i) => {
      const b = html(w, `<g><line x1="0" y1="0" x2="0" y2="150" stroke="#555" stroke-width="3"/><ellipse cy="-4" rx="34" ry="42" fill="${c}"/><ellipse cx="-10" cy="-18" rx="8" ry="12" fill="#fff" opacity=".5"/></g>`).firstChild;
      gsap.set(b, { x, y });
      tl.fromTo(b, { rotation: -4 }, { rotation: 4, duration: 1.1 + i * .2, yoyo: true, repeat: 3, ease: 'sine.inOut', svgOrigin: `${x} ${y + 150}`, immediateRender: false }, S);
      tl.to(b, { y: y - 1500, x: x + 60 - i * 70, duration: 6, ease: 'power1.in' }, S + 4.4);
    });
    const kev = mk('kevin', w, 300, 1345, { scale: 1.45, dir: 1 }), jul = mk('julianH', w, 440, 1345, { scale: .98, dir: 1, hold: POPCORN });
    tl.fromTo(jul.bob, { y: 0 }, { y: -10, duration: .22, yoyo: true, repeat: 15, ease: 'sine.out', immediateRender: false }, S);
    tl.fromTo(kev.armR, { rotation: -20 }, { rotation: 14, duration: .6, yoyo: true, repeat: 5, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S);
    titleCard(w, S + .3, S + 3.5);
    // the lights die
    lightsOff(ms.lights, S + 3.8, .7); lightsOff([ms.castle.lights], S + 4.15, .7);
    tl.to(dk, { opacity: .64, duration: 2.0, ease: 'sine.inOut' }, S + 3.9);
    sfx(w, 'ZZZT…', 450, 640, S + 3.9, { size: 84, fill: '#ffd23f', hold: 1.1 });
    scare(kev, S + 4.2); scare(jul, S + 4.3);
    // Julian drags Kevin toward the rides
    tl.set(jul.armR, { rotation: 0 }, S + 6.4);
    talk(jul, '1a', true); bubble(w, 'Come on!\nGo!', 520, 640, '1a', { size: 52, fill: '#ec4899' });
    calm(jul, E('1a'));
    run(jul, L('1a') - .1, 2.6); tl.to(jul.pos, { x: 650, duration: 2.6, ease: 'power1.inOut' }, L('1a') - .1);
    run(kev, L('1a') + .1, 2.6); tl.to(kev.pos, { x: 520, duration: 2.6, ease: 'power1.inOut' }, L('1a') + .1);
    tl.to(jul.armL, { rotation: 150, duration: .2, transformOrigin: TOP }, L('1a') - .1);
    rest(jul, S + 9.2); rest(kev, S + 9.3);
    // the announcement
    const speaker = html(w, `<g transform="translate(450,250)"><g class="sk" opacity="0"><rect x="-26" y="-18" width="52" height="36" rx="6" fill="#2a2342" stroke="#ffd23f" stroke-width="5"/><path d="M26 -14 L62 -34 V34 L26 14Z" fill="#2a2342" stroke="#ffd23f" stroke-width="5"/></g></g>`).firstChild;
    bubble(w, 'ANNOUNCEMENT\nGuests must evacuate immediately.\nDo not approach anyone\nacting strangely.', 450, 150, '1b', { size: 30, bg: '#1c1b2e', fill: '#ffd23f', stroke: '#ffd23f', noTail: true });
    scare(kev, L('1b')); scare(jul, L('1b') + .3);
    tl.to(jul.pos, { x: 640, duration: .5, ease: 'sine.inOut' }, L('1b') + .5);
    tl.set(kev.pos.querySelector('.flip'), { scaleX: -KF }, L('1b') + 2.5); tl.set(jul.pos.querySelector('.flip'), { scaleX: -JF }, L('1b') + 2.5);
    crowd(w, [[-60, 1290, .55, '#241347'], [-150, 1290, .5, '#241347'], [-240, 1295, .6, '#241347']], L('1b') + 1.5, 6, 220);
    blinks([kev, jul], S, S + 15);
  }
  /* ============ SCENE 2 — The zombie parade ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const w = html(sc, ''), ms = mainStreet(w, { night: true, lit: false, castleLit: 0 });
    const red = html(w, '<rect width="900" height="1600" fill="#ff1a1a" opacity="0"/>').firstChild;
    tl.fromTo(red, { opacity: 0 }, { opacity: .16, duration: .5, yoyo: true, repeat: 28, ease: 'sine.inOut', immediateRender: false }, S);
    // back crowd (silhouettes), then the float, then front zombies
    const back = [];
    for (let i = 0; i < 16; i++) back.push([-120 - i * 60, 1262 + (i % 3) * 14, .5 + (i % 3) * .06, '#1d1230']);
    crowd(w, back, S + .2, 11, 600);
    const fc = floatCar(w, -300, 1215, 1);
    tl.fromTo(fc.g, { x: -300 }, { x: 420, duration: 11.5, ease: 'none', immediateRender: false }, S);
    fc.wheels.forEach(wh => tl.fromTo(wh, { rotation: 0 }, { rotation: 720, duration: 11.5, ease: 'none', immediateRender: false }, S));
    tl.fromTo(fc.body, { y: 0 }, { y: -4, duration: .3, yoyo: true, repeat: 38, ease: 'sine.inOut', immediateRender: false }, S);
    const kev = mk('kevin', w, 700, 1345, { scale: 1.45, dir: -1 }), jul = mk('julianH', w, 800, 1345, { scale: .98, dir: -1, hold: POPCORN });
    const zs = [['zA', -430], ['zB', -540], ['zC', -650], ['zGuard', -760], ['zChef', -870]].map(([n, x]) => { const c = mk(n, w, x, 1345, { scale: 1.3, dir: 1 }); zombie(c, x, x + 700, S + .6, 11.4, .34); return c; });
    scare(kev, L('2a') - .8); tl.set(kev.mS, { opacity: 1 }, L('2a') - .79).set(kev.mO, { opacity: 0 }, L('2a') - .79);
    zoomTo(w, L('2a') - 1.0, .9, 1, 1.3, 780, 1150); zoomTo(w, L('2a') + .7, .8, 1.3, 1, 780, 1150);
    tl.set(kev.mO, { opacity: 1 }, L('2a')).set(kev.mS, { opacity: 0 }, L('2a'));
    talk(kev, '2a', true); bubble(w, 'Julian, we\nneed to run!', 640, 600, '2a', { size: 44 });
    talk(jul, '2b', true); bubble(w, 'My\npopcorn!', 760, 640, '2b', { size: 52, fill: '#ec4899' });
    // popcorn drops
    const pc = jul.armR.querySelector('.pc'); tl.set(pc, { opacity: 0 }, L('2b') - .9);
    const pb = html(w, '<g opacity="0"><path d="M-16 -6 L-12 34 H12 L16 -6Z" fill="#e8394a" stroke="#fff" stroke-width="3"/><circle cx="-8" cy="-12" r="9" fill="#fff6c8"/><circle cx="6" cy="-14" r="10" fill="#ffe9a0"/></g>').firstChild;
    tl.fromTo(pb, { x: 822, y: 1240, opacity: 1, rotation: 0 }, { y: 1330, x: 840, rotation: 70, duration: .5, ease: 'bounce.out', immediateRender: false }, L('2b') - .9); tl.set(pb, { opacity: 0 }, L('2b') - .9 - .01);
    for (let i = 0; i < 14; i++) { const k = html(w, `<circle r="${rnd(6, 10)}" fill="${i % 2 ? '#fff6c8' : '#ffe9a0'}" opacity="0"/>`).firstChild; tl.fromTo(k, { x: 826, y: 1260, opacity: 1 }, { x: 826 + rnd(-110, 110), y: 1340 + rnd(-8, 10), duration: rnd(.4, .7), ease: 'bounce.out', immediateRender: false }, L('2b') - .9); }
    // Kevin grabs his hand and they bolt
    scare(jul, L('2b') - .9);
    const goT = E('2b') + .1;
    tl.set(kev.pos.querySelector('.flip'), { scaleX: KF }, goT); tl.set(jul.pos.querySelector('.flip'), { scaleX: JF }, goT);
    tl.to(jul.armL, { rotation: 170, duration: .2, transformOrigin: TOP }, goT);
    run(kev, goT, 4.3); tl.to(kev.pos, { x: 1050, duration: 4.3, ease: 'power1.in' }, goT);
    run(jul, goT + .05, 4.4); tl.to(jul.pos, { x: 1150, duration: 4.4, ease: 'power1.in' }, goT + .05);
    blinks([kev, jul], S, S + 12);
  }
  /* ============ SCENE 3 — Pirates of the undead ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const w = html(sc, ''); pirateCave(w, S, 15);
    // ledges & dock
    html(w, `<path d="M0 1130 H280 V1170 H0Z" fill="#4a2e18" stroke="#2a180a" stroke-width="6"/><path d="M0 1170 H250 V1250 H0Z" fill="#2a180a"/><path d="M640 1010 H900 V1050 H640Z" fill="#3a2414" stroke="#2a180a" stroke-width="6"/><path d="M660 1050 H900 V1230 H660Z" fill="#1e1209"/>`);
    html(w, `<g transform="translate(230,1128)"><rect x="-6" y="-70" width="12" height="70" fill="#5a3a1c"/><rect x="-24" y="-80" width="48" height="14" rx="4" fill="#5a3a1c"/></g><g transform="translate(790,1006)"><rect x="-60" y="-70" width="120" height="70" rx="8" fill="#6b4420" stroke="#2a180a" stroke-width="6"/><rect x="-60" y="-70" width="120" height="22" rx="8" fill="#8a5a2a"/><circle cy="-36" r="10" fill="#ffd23f"/></g>`);
    // animatronic pirates (background) turn their heads
    const p1 = mk('zPirate2', w, 130, 1128, { scale: 1.0, dir: 1 }), p2 = mk('zPirate', w, 760, 1008, { scale: 1.0, dir: 1 }), p3 = mk('zPirate2', w, 860, 1008, { scale: .9, dir: 1 });
    [p1, p2, p3].forEach((c, i) => { tl.fromTo(c.bob, { y: 0 }, { y: -6, duration: .5 + i * .08, yoyo: true, repeat: 28, ease: 'sine.inOut', immediateRender: false }, S); tl.fromTo(c.armR, { rotation: -20 }, { rotation: 20, duration: .8, yoyo: true, repeat: 18, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S); });
    tl.set(p2.pos.querySelector('.flip'), { scaleX: -1.12 }, S + 6.6); tl.set(p3.pos.querySelector('.flip'), { scaleX: -1.0 }, S + 6.9); tl.set(p1.pos.querySelector('.flip'), { scaleX: 1.12 }, S + 6.4);
    // our heroes run up and hop in the boat
    const bt = boat(w, 450, 1330, 1);
    const kev = mk('kevin', bt, -70, -36, { scale: 1.2, dir: 1 }), jul = mk('julianH', bt, 80, -36, { scale: .9, dir: 1, hold: '' });
    boatFront(bt, 1);
    tl.set(kev.pos, { x: -620 }, 0); tl.set(jul.pos, { x: -700 }, 0);
    tl.fromTo(kev.pos, { x: -620, y: -36 }, { x: -70, duration: 2.4, ease: 'power1.out', immediateRender: false }, S + .2); run(kev, S + .2, 2.2); rest(kev, S + 2.5);
    tl.fromTo(jul.pos, { x: -700, y: -36 }, { x: 80, duration: 2.5, ease: 'power1.out', immediateRender: false }, S + .1); run(jul, S + .1, 2.4); rest(jul, S + 2.6);
    tl.fromTo(kev.pos, { y: -36 }, { keyframes: { y: [-36, -150, -36] }, duration: .5, ease: 'sine.inOut', immediateRender: false }, S + 2.0);
    tl.fromTo(jul.pos, { y: -36 }, { keyframes: { y: [-36, -170, -36] }, duration: .5, ease: 'sine.inOut', immediateRender: false }, S + 2.1);
    tl.fromTo(bt, { y: 1330 }, { y: 1346, duration: .8, yoyo: true, repeat: 17, ease: 'sine.inOut', immediateRender: false }, S);
    tl.fromTo(bt, { x: 450 }, { x: 500, duration: 14, ease: 'none', immediateRender: false }, S + 1);
    calm(kev, S); calm(jul, S);
    // the zombie pirate comes after them
    const zp = mk('zPirate', w, 120, 1128, { scale: 1.3, dir: 1 }); tl.set(zp.pos, { opacity: 0 }, 0); tl.set(zp.pos, { opacity: 1 }, S + 6.8);
    p1.pos.style.display = 'none'; tl.set(p1.pos, { display: 'block' }, 0);
    tl.set(zp.pos.querySelector('.flip'), { scaleX: 1.456 }, 0);
    reach(zp, L('3a') - 2.2); tl.to(zp.pos, { x: 200, duration: 2.6, ease: 'power1.in' }, L('3a') - 2.2); walk(zp, L('3a') - 2.2, 2.6, .34, 18);
    scare(kev, L('3a') - .6); scare(jul, L('3a') - .5);
    tl.set(kev.pos.querySelector('.flip'), { scaleX: -1.35 }, L('3a') - .9);
    talk(kev, '3a', true); bubble(w, "Those aren't\ndecorations\nanymore!", 330, 520, '3a', { size: 46 });
    tl.set(jul.pos.querySelector('.flip'), { scaleX: -1.0976 * .9 }, E('3a') + .3);
    const hat = hatFly(w);
    tl.set(hat, { opacity: 1 }, E('3a') + 1.2);
    tl.fromTo(hat, { x: 520, y: 1100, rotation: 0 }, { keyframes: { x: [520, 380, 235], y: [1100, 960, 1010] }, rotation: 720, duration: .7, ease: 'none', immediateRender: false }, E('3a') + 1.2);
    tl.set(hat, { opacity: 0 }, E('3a') + 1.95);
    tl.to(jul.armR, { rotation: -170, duration: .18, transformOrigin: TOP }, E('3a') + 1.05); tl.to(jul.armR, { rotation: 20, duration: .18, transformOrigin: TOP }, E('3a') + 1.3);
    const hit = E('3a') + 1.95;
    tl.to(zp.root, { keyframes: { rotation: [0, -28, 0] }, duration: .35, transformOrigin: '50% 100%' }, hit);
    sfx(w, 'BONK!', 250, 900, hit, { size: 110, fill: '#ffd23f', hold: .9 }); burst(w, 235, 1010, hit, 14, '#ffd23f', 40, 160);
    tl.to(zp.pos, { x: 120, y: 1520, rotation: 40, opacity: 0, duration: .6, ease: 'power2.in' }, hit + .45);
    for (let i = 0; i < 16; i++) { const d = html(w, '<circle r="7" fill="#bfeaf2"/>').firstChild; tl.fromTo(d, { x: 160, y: 1250, opacity: 1 }, { x: 160 + rnd(-90, 90), y: 1180 - rnd(40, 160), opacity: 0, duration: rnd(.5, .9), ease: 'power2.out', immediateRender: false }, hit + .8); }
    calm(kev, hit + 1.2); calm(jul, hit + 1.2);
    blinks([kev, jul], S + 3, S + 15);
  }
  /* ============ SCENE 4 — The haunted mansion ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const w = html(sc, ''), hall = html(w, ''), HW = 2700;
    html(hall, `<rect width="${HW}" height="1600" fill="#2a1840"/>`);
    for (let i = 0; i < HW / 60; i++) html(hall, `<rect x="${i * 60}" y="0" width="30" height="1250" fill="#34204e"/>`);
    html(hall, `<rect y="1000" width="${HW}" height="250" fill="#4a2a14"/><rect y="990" width="${HW}" height="14" fill="#2a140a"/><rect y="1250" width="${HW}" height="350" fill="#3a1a2a"/><path d="M0 1262 H${HW}" stroke="#7a2a4a" stroke-width="10"/>${Array.from({ length: 46 }, (_, i) => `<path d="M${i * 60} 1250 V1600" stroke="#2a0f1a" stroke-width="3"/>`).join('')}`);
    glowDot(hall, 420, 560, 520, '#ffb347', .18);
    [[160, 680, 1.2, 0], [480, 640, 1.3, 1], [900, 690, 1.2, 2], [1260, 650, 1.3, 1], [1640, 680, 1.2, 0], [2000, 650, 1.3, 2]].forEach(([x, y, s, k]) => portrait(hall, x, y, s, k, S, 16));
    [[330, 460], [1100, 420], [1830, 440]].forEach(([x, y]) => chandelier(hall, x, y, 16, S));
    // the glowing doorways
    [820, 2380].forEach(x => { html(hall, `<g transform="translate(${x},1250)"><rect x="-70" y="-380" width="140" height="380" fill="#0a1a14" stroke="#6b4420" stroke-width="10"/><rect x="-56" y="-366" width="112" height="366" fill="#bfffe0"/><circle cy="-190" r="230" fill="url(#glowG)" opacity=".7"/><path d="M-30 0 L-120 90 H120 L30 0Z" fill="#7dff9a" opacity=".35"/></g>`); });
    // doors that slam
    [[600, 'a'], [1560, 'b'], [2080, 'c']].forEach(([x, k], i) => {
      html(hall, `<g transform="translate(${x},1250)"><rect x="-60" y="-340" width="120" height="340" fill="#1a0a14" stroke="#6b4420" stroke-width="8"/></g>`);
      const dg = html(hall, `<g transform="translate(${x - 60},1250)"><g class="dr"><rect y="-340" width="120" height="340" fill="#5a3418" stroke="#2a1608" stroke-width="6"/><rect x="14" y="-300" width="92" height="110" fill="#6b4420" stroke="#2a1608" stroke-width="4"/><rect x="14" y="-170" width="92" height="110" fill="#6b4420" stroke="#2a1608" stroke-width="4"/><circle cx="100" cy="-150" r="8" fill="#ffd23f"/></g></g>`).firstChild.firstChild;
      gsap.set(dg, { scaleX: .05, svgOrigin: '0 0' });
      const t = [S + 3.0, S + 9.9, S + 11.2][i]; tl.to(dg, { scaleX: 1, duration: .12, ease: 'power4.in' }, t);
      sfx(sc, 'SLAM!', x < 700 ? 450 : 450, 380 + i * 80, t + .08, { size: 100, fill: '#ff3b3b', hold: .7 });
    });
    // ghosts
    for (let i = 0; i < 4; i++) { const g = html(hall, `<g opacity="0"><path d="M-40 0 Q-52 -90 0 -96 Q52 -90 40 0 Q24 -16 14 0 Q0 -16 -14 0 Q-24 -16 -40 0Z" fill="#cfe9ff" opacity=".75"/><circle cx="-14" cy="-60" r="6" fill="#222"/><circle cx="14" cy="-60" r="6" fill="#222"/><ellipse cy="-40" rx="8" ry="10" fill="#222"/></g>`).firstChild; tl.fromTo(g, { x: 300 + i * 450, y: 900 + (i % 2) * 120, opacity: 0 }, { x: `+=${200 * (i % 2 ? -1 : 1)}`, y: `-=${120}`, keyframes: { opacity: [0, .9, 0] }, duration: 3.6, ease: 'sine.inOut', immediateRender: false }, S + 1.5 + i * 2.8); }
    spores(w, 12, S, 15, '#cfe9ff', 1200);
    const kev = mk('kevin', w, -150, 1345, { scale: 1.45, dir: 1 }), jul = mk('julianH', w, -60, 1345, { scale: .98, dir: 1 });
    tl.to(kev.pos, { x: 220, duration: 2.2, ease: 'power1.out' }, S + .3); run(kev, S + .3, 2.0); rest(kev, S + 2.5);
    tl.to(jul.pos, { x: 330, duration: 2.0, ease: 'power1.out' }, S + .3); run(jul, S + .3, 1.9); rest(jul, S + 2.4);
    scare(kev, S + 2.9); scare(jul, S + 3.0);
    shake(w, S + 3.0, 8, .5);
    bubble(w, 'Juuulian…\nJuuulian…', 430, 330, '4a', { size: 52, bg: '#2a1a44', fill: '#c9b8ff', stroke: '#9b5de5', noTail: true });
    tl.to(jul.eyes, { x: -4, duration: .3 }, L('4a'));
    // Julian bolts toward the glowing doorway, Kevin chases
    const rT = L('4a') + D('4a') + .6;
    run(jul, rT, 1.6); tl.to(jul.pos, { x: 640, duration: 1.6, ease: 'power1.in' }, rT);
    talk(kev, '4b', true); bubble(w, 'Julian!\nWait!', 200, 640, '4b', { size: 54, fill: '#ef4444' });
    run(kev, L('4b') - .1, 1.9); tl.to(kev.pos, { x: 520, duration: 1.9, ease: 'power1.in' }, L('4b') - .1);
    const sh = shadowFig(w, 90, 1330, 1.15);
    tl.fromTo(sh, { opacity: 0, x: 90 }, { opacity: 1, x: 140, duration: 1.0, immediateRender: false }, S + 7.8);
    // sprint through the corridor: the hall scrolls, walls shake
    const sp = S + 9.4;
    tl.to(jul.pos, { x: 560, duration: .6 }, sp - .3); tl.to(kev.pos, { x: 410, duration: .6 }, sp - .3);
    run(jul, sp, 5.4); run(kev, sp, 5.4);
    tl.fromTo(hall, { x: 0 }, { x: -1700, duration: 5.6, ease: 'power1.inOut', immediateRender: false }, sp);
    tl.to(sh, { x: 300, scale: 1.6, duration: 5, ease: 'power1.in' }, sp);
    for (let k = 0; k < 6; k++) shake(w, sp + k * .9, 10, .5);
    scare(kev, S + 9); scare(jul, S + 9);
    blinks([kev, jul], S + 3, S + 15);
  }
