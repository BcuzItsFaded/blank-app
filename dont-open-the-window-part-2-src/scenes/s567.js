
  /* ============ 5 — THE WINDOW OF SMILES (80–95) ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<defs>${GL('wp5', '#2a2234', '#1a1620')}${GL('sk5', '#101a2c', '#3a4a64')}<clipPath id="wc5"><rect x="40" y="300" width="500" height="620"/></clipPath></defs><rect width="900" height="1600" fill="url(#wp5)"/><rect y="1380" width="900" height="220" fill="#2e211a"/><path d="M0 1450 H900" stroke="#21170f" stroke-width="5"/>`);
    // the street outside
    const st = html(w, `<g clip-path="url(#wc5)"><rect x="40" y="300" width="500" height="620" fill="url(#sk5)"/><circle cx="450" cy="400" r="34" fill="#e8eef6"/><circle cx="450" cy="400" r="110" fill="url(#glowC)" opacity=".35"/><rect x="40" y="800" width="500" height="120" fill="#34383e"/><path d="M40 860 H540" stroke="#8a8a7a" stroke-width="6" stroke-dasharray="40 30"/></g>`).firstChild;
    const hs = [[110, 800, .6], [270, 790, .7], [430, 800, .6]].map(a => { const h = house(st, ...a); return h; });
    hs.forEach((h, i) => { tl.set(h.querySelector('.plight').children[0], { opacity: .95 }, S + .3 + i * .2); });
    const figs = [];
    const fig = (x, y, s) => { const g = html(st, `<g transform="translate(${x},${y}) scale(${s})" opacity="0"><ellipse cx="0" cy="2" rx="26" ry="6" fill="#000" opacity=".4"/><path d="M-20 0 L-24 -96 Q0 -112 24 -96 L20 0Z" fill="#0a0a10"/><ellipse cx="0" cy="-124" rx="22" ry="28" fill="#e8e4dc"/><circle cx="-8" cy="-130" r="3.4" fill="#111"/><circle cx="8" cy="-130" r="3.4" fill="#111"/><path d="M-15 -116 Q0 -92 15 -116 Q0 -108 -15 -116Z" fill="#3a0a10"/><path d="M-12 -113 Q0 -106 12 -113" stroke="#fff" stroke-width="3" fill="none"/></g>`).firstChild; figs.push([g, x, y, s]); return g; };
    const doors = [[96, 800, .6], [256, 790, .7], [416, 800, .6]];
    for (let i = 0; i < 34; i++) { const d = doors[i % 3], x = d[0] + rnd(-30, 30) + (i % 5) * 18 - 30, yy = 820 + rnd(0, 90), s = .5 + (yy - 820) / 90 * .55; fig(Math.max(70, Math.min(520, x + rnd(-60, 120))), yy, s); }
    figs.sort((a, b) => a[2] - b[2]).forEach(([g, x, y, s], i) => { g.parentNode.appendChild(g); tl.fromTo(g, { opacity: 0, scale: s * .2, svgOrigin: `${x} ${y}` }, { opacity: 1, scale: s, svgOrigin: `${x} ${y}`, duration: .35, ease: 'back.out(2)', immediateRender: false }, S + 1.8 + i * .09); });
    figs.forEach(([g], i) => tl.fromTo(g, { rotation: -2 }, { rotation: 2, duration: .6 + (i % 4) * .1, yoyo: true, repeat: 20, ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, S + 4));
    html(w, `<rect x="30" y="290" width="520" height="640" fill="none" stroke="#4a3a30" stroke-width="22"/><path d="M290 300 V920" stroke="#4a3a30" stroke-width="10"/><rect x="14" y="924" width="552" height="22" fill="#4a3a30"/><path d="M40 300 q-30 200 -4 620 l60 0 q20 -300 0 -620Z M540 300 q30 200 4 620 l-60 0 q-20 -300 0 -620Z" fill="#3a2a44" opacity=".85"/>`);
    // bookshelf (right) hiding the narrow passage
    html(w, `<rect x="590" y="760" width="280" height="640" fill="#050408"/><path d="M590 1400 H870" stroke="#1a1218" stroke-width="10"/>`);
    const shelf = html(w, `<g><rect x="590" y="740" width="280" height="660" fill="#4a3220" stroke="#1e130b" stroke-width="8"/>${[0, 1, 2, 3, 4].map(i => `<rect x="600" y="${748 + i * 126}" width="260" height="10" fill="#2a1a10"/>${Array.from({ length: 8 }, (_, j) => `<rect x="${606 + j * 31 + (i % 2) * 4}" y="${760 + i * 126 + (j % 3) * 6}" width="${20 + (j % 3) * 4}" height="${100 - (j % 3) * 6}" fill="${['#8a2a3a', '#2a5a8a', '#6a8a3a', '#c9a02a', '#5a3a7a'][(i + j) % 5]}" stroke="#1a100a" stroke-width="2"/>`).join('')}`).join('')}</g>`).firstChild;
    // cast
    const man = mk('man', w, 700, 1420, { scale: 1.6, dir: -1 }), kev = mk('kevin', w, 300, 1430, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 372, 1360, { scale: .98, dir: 1 }));
    scare(man, S); tl.set(man.sweat, { opacity: 0 }, S); scare(kev, S); scare(jul, S);
    tl.set(jul.armR, { rotation: -160, transformOrigin: TOP }, S).set(jul.armL, { rotation: -160, transformOrigin: TOP }, S).set([jul.legL, jul.legR], { rotation: 20, transformOrigin: TOP }, S);
    tl.set(kev.armR, { rotation: -70, transformOrigin: TOP }, S).set(kev.armL, { rotation: -70, transformOrigin: TOP }, S);
    tl.set(man.armR, { rotation: -50, transformOrigin: TOP }, S);
    tl.fromTo(kev.bob, { y: 0 }, { y: 5, duration: .2, yoyo: true, repeat: 60, ease: 'sine.inOut', immediateRender: false }, S);
    blinks([kev, jul, man], S + 1, S + 13); motes(w, 22, 5, 40, 860, 300, 1300, S, 14);
    zoomTo(w, S + .5, 6, 1, 1.22, 290, 600, 'sine.inOut');
    talk(jul, '4b', true); bubble(ov, 'Bad people!', 330, 1050, '4b', { size: 56, fill: '#ef4444' });
    tl.to(jul.armR, { rotation: -100, duration: .3, transformOrigin: TOP }, L('4b') - .2);
    talk(kev, '4c', true); bubble(ov, 'I know, buddy.\nHold on!', 250, 1000, '4c', { size: 48 });
    // the bookshelf grinds aside
    const bT = S + 7.4;
    tl.to(man.pos, { x: 640, duration: .8, ease: 'power1.inOut' }, bT - 1.4); walk(man, bT - 1.4, .8, .17, 28);
    tl.set(man.armR, { rotation: -80, transformOrigin: TOP }, bT - .5).set(man.armL, { rotation: -80, transformOrigin: TOP }, bT - .5);
    tl.fromTo(man.root, { x: 0 }, { x: 4, duration: .06, yoyo: true, repeat: 30, ease: 'none', immediateRender: false }, bT);
    tl.to(shelf, { x: 300, duration: 2.2, ease: 'power1.inOut' }, bT); tl.to(man.pos, { x: 900, duration: 2.2, ease: 'power1.inOut' }, bT);
    sfx(ov, 'scraaaape...', 600, 700, bT + .2, { size: 64, fill: '#9aa0b0', stroke: '#0b0d14', hold: 2, rot: -3 });
    shake(w, bT, 5, 1.8);
    talk(man, '4d', false); bubble(ov, "Whatever you hear,\ndon't stop.", 600, 560, '4d', { size: 46, fill: '#2f3542' });
    tl.to(man.pos, { x: 640, duration: .5 }, bT + 2.3);
    // everyone dives into the passage
    const gT = S + 11.4;
    tl.to([kev.armR, kev.armL], { rotation: 0, duration: .2, transformOrigin: TOP }, gT);
    fc(kev, 1, KF, gT); fc(jul, 1, JF, gT);
    run(kev, gT, 2.4); run(jul, gT, 2.4);
    tl.to(kev.pos, { x: 800, duration: 2.4, ease: 'power1.in' }, gT); tl.to(jul.pos, { x: 840, duration: 2.4, ease: 'power1.in' }, gT);
    tl.to('#fade', { opacity: 1, duration: .6 }, S + 13.8).to('#fade', { opacity: 0, duration: .4 }, S + 15.2);
    // the crowd all turns to look (lights flicker)
    const dk = html(ov, '<rect width="900" height="1600" fill="#000" opacity="0"/>').firstChild; tl.to(dk, { opacity: .3, duration: 3 }, S + 5);
  }

  /* ============ 6 — THE ESCAPE (95–110) ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, ''); tl.set(cam, { scale: 1.22, svgOrigin: '450 1050' }, 0); tl.to(cam, { x: -110, duration: 7, ease: 'sine.inOut' }, S + 1);
    html(w, `<defs><clipPath id="pc6"><ellipse cx="0" cy="0" rx="150" ry="230"/></clipPath>${GL('pg6', '#0a0a0e', '#16121a')}</defs><rect width="900" height="1600" fill="url(#pg6)"/><rect y="560" width="900" height="520" fill="#08070a"/>`);
    // scrolling ribs of the narrow passage
    const ribs = html(w, `<g>${Array.from({ length: 14 }, (_, i) => `<g transform="translate(${i * 150 - 150},0)"><rect x="0" y="540" width="26" height="560" fill="#2a1e16" stroke="#0e0906" stroke-width="4"/><path d="M26 600 q60 30 124 -10 M26 1000 q70 20 124 -8" stroke="#3a3430" stroke-width="3" fill="none" opacity=".5"/></g>`).join('')}</g>`).firstChild;
    tl.fromTo(ribs, { x: 0 }, { x: -300, duration: 1.2, repeat: 6, ease: 'none', immediateRender: false }, S);
    html(w, `<rect y="520" width="900" height="40" fill="#1a1410"/><rect y="1080" width="900" height="520" fill="#14100e"/><path d="M0 1080 H900" stroke="#2a2018" stroke-width="10"/>`);
    // pale hands pressing out of the walls
    const hands = [];
    [[200, 600], [470, 640], [660, 1010], [330, 1020]].forEach(([x, y], i) => { const h = html(w, `<g transform="translate(${x},${y})"><g opacity="0"><ellipse cx="0" cy="0" rx="34" ry="22" fill="#e9e5dc" stroke="#7d7a74" stroke-width="5"/><path d="M-30 -8 q-14 -14 -20 -2 M-30 4 q-18 -2 -22 8 M-26 14 q-12 8 -14 18 M30 -8 q14 -14 20 -2" stroke="#e9e5dc" stroke-width="10" fill="none" stroke-linecap="round"/></g></g>`).firstChild.firstChild; hands.push(h);
      tl.set(h, { opacity: 1 }, S + 1.5 + i * 1.6).fromTo(h, { scale: .2, transformOrigin: '0 0' }, { scale: 1, transformOrigin: '0 0', duration: .25, ease: 'back.out(3)', immediateRender: false }, S + 1.5 + i * 1.6).to(h, { opacity: 0, duration: .3 }, S + 2.4 + i * 1.6); });
    // crawlers (side view)
    const jul = jul2(mk('julian', w, 650, 1070, { scale: .98, dir: 1 })), kev = mk('kevin', w, 360, 1070, { scale: 1.45, dir: 1 }), man = mk('man', w, 40, 1070, { scale: 1.6, dir: 1 });
    [kev, jul, man].forEach(c => { tl.set(c.root, { rotation: 56, transformOrigin: '50% 80%' }, 0); scare(c, S); });
    tl.set(man.sweat, { opacity: 0 }, S); tl.set(jul.mS, { opacity: 1 }, S); tl.set(jul.mO, { opacity: 0 }, S);
    crawl(kev, S, 7, 0); crawl(jul, S, 7, .1); crawl(man, S, 7, .2);
    // flashlight cone from Kevin
    const beam = html(w, `<g opacity=".9"><path d="M470 1020 L900 880 L900 1160Z" fill="url(#glowY)" opacity=".35"/><path d="M470 1020 L900 900 L900 1140Z" fill="#fff4b0" opacity=".16"/><circle cx="470" cy="1020" r="16" fill="#fff8d0"/><circle cx="470" cy="1020" r="46" fill="url(#glowY)" opacity=".8"/></g>`).firstChild;
    tl.fromTo(beam, { rotation: -3, svgOrigin: '470 1020' }, { rotation: 3, duration: .5, yoyo: true, repeat: 12, ease: 'sine.inOut', svgOrigin: '470 1020', immediateRender: false }, S);
    // braces catch the light (close-up inset)
    const glW = html(w, `<g transform="translate(474,925)"><g class="gg" opacity="0"><path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6Z" fill="#fff"/></g></g>`).firstChild; const gl = glW.querySelector('.gg');
    const bT = S + 3.2;
    tl.fromTo(gl, { opacity: 0, scale: .3, transformOrigin: '0 0' }, { opacity: 1, scale: 1.4, transformOrigin: '0 0', duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, bT);
    const insO = html(ov, `<g transform="translate(180,330)"><g class="insi" opacity="0"><circle r="150" fill="#08070a" stroke="#cfd6e6" stroke-width="8"/><g clip-path="url(#ic6)"><circle r="150" fill="#1a1620"/><ellipse cx="0" cy="-10" rx="100" ry="110" fill="#f8dcc4"/><path d="M-100 -30 Q-110 -120 0 -118 Q110 -120 100 -30 Q50 -78 0 -70 Q-50 -78 -100 -30Z" fill="#6a3b1e"/><ellipse cx="-34" cy="-20" rx="10" ry="16" fill="#1b1b1b"/><ellipse cx="34" cy="-20" rx="10" ry="16" fill="#1b1b1b"/><path d="M-40 28 Q0 80 40 28Z" fill="#5a1020"/><rect x="-38" y="26" width="76" height="20" rx="8" fill="#fff"/><path d="M-38 36 H38" stroke="#9aa3b5" stroke-width="5"/>${[-24, -8, 8, 24].map(x => `<rect x="${x - 5}" y="30" width="10" height="10" rx="2" fill="#cfd6e6" stroke="#7b8499" stroke-width="2"/>`).join('')}<path d="M-150 -60 L150 60 L150 -60Z" fill="#fff4b0" opacity=".18"/></g></g></g>`).firstChild; const ins = insO.querySelector('.insi');
    html(ins, `<defs><clipPath id="ic6"><circle r="146"/></clipPath></defs>`);
    tl.set(ins, { opacity: 1 }, bT - .1).fromTo(ins, { scale: .2, transformOrigin: '0 0' }, { scale: 1, transformOrigin: '0 0', duration: .3, ease: 'back.out(2)', immediateRender: false }, bT - .1).to(ins, { opacity: 0, duration: .3 }, bT + 1.7);
    const sp = html(ins, `<path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6Z" fill="#fff" opacity="0" transform="translate(-24,36)"/>`).firstChild;
    tl.fromTo(sp, { opacity: 0, scale: .2 }, { opacity: 1, scale: 1.2, duration: .25, yoyo: true, repeat: 3, immediateRender: false, transformOrigin: '50% 50%' }, bT + .2);
    sfx(ov, '...whispers...', 560, 420, S + 1.8, { size: 46, fill: '#8a8e9e', stroke: '#06060a', hold: 1.6, rot: -4 }); sfx(ov, 'hehehe...', 280, 1300, S + 4.4, { size: 50, fill: '#8a8e9e', stroke: '#06060a', hold: 1.4, rot: 5 });
    // the pale portal at the far end
    const pT = S + 5.4;
    const por = html(w, `<g transform="translate(870,830)" opacity="0"><ellipse rx="190" ry="270" fill="url(#glow)" opacity=".8"/><ellipse rx="150" ry="230" fill="#e8ecf4" stroke="#fff" stroke-width="10"/><ellipse rx="120" ry="190" fill="#c9d4e6" opacity=".6"/></g>`).firstChild;
    tl.set(por, { opacity: 1 }, pT).fromTo(por, { scale: 0 }, { scale: 1, duration: .8, ease: 'back.out(1.4)', transformOrigin: '50% 50%', immediateRender: false }, pT);
    tl.fromTo(por, { rotation: -2 }, { rotation: 2, duration: .6, yoyo: true, repeat: 8, ease: 'sine.inOut', transformOrigin: '50% 50%', immediateRender: false }, pT + .8);
    talk(jul, '6a', true); bubble(ov, 'Home!', 640, 560, '6a', { size: 70, fill: '#22c55e' });
    tl.set([jul.legL, jul.legR, jul.armL, jul.armR], { rotation: 0 }, S + 6.2);
    talk(kev, '6b', true); bubble(ov, 'Julian,\nwe found it!', 330, 520, '6b', { size: 54 });
    tl.to(beam, { opacity: 0, duration: .5 }, S + 6.4);
    // wait! something's wrong! — everyone freezes inches from the portal
    talk(man, '6c', true); bubble(ov, "Wait!\nSomething's wrong!", 200, 480, '6c', { size: 52, fill: '#ef4444' });
    const frz = S + 11.4;
    tl.to(ribs, { x: '+=0', duration: .01 }, frz);
    zoomTo(cam, S + 8.5, 6, 1, 1.35, 860, 830, 'power1.inOut');
    tl.fromTo(w, { x: 0 }, { x: 5, duration: .05, yoyo: true, repeat: 25, ease: 'none', immediateRender: false }, S + 11.5);
    sfx(ov, '...!', 450, 1250, S + 12.4, { size: 90, fill: '#cfd6e6', stroke: '#111', hold: 1 });
    tl.to('#fade', { opacity: 1, duration: .4 }, S + 14.4).to('#fade', { opacity: 0, duration: .4 }, S + 15.3);
  }

  /* ============ 7 — ALREADY HOME (110–122) ============ */
  {
    const S = Sn(7), sc = $('#s7'); sceneIn(7, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#050407"/>`);
    // the portal opening: our bedroom in warm light
    const pg = html(w, `<g transform="translate(450,760)"><defs><clipPath id="pc7"><ellipse rx="400" ry="560"/></clipPath></defs><ellipse rx="440" ry="600" fill="url(#glow)" opacity=".7"/><ellipse rx="410" ry="570" fill="#e8ecf4"/><g clip-path="url(#pc7)"><g transform="translate(-450,-760)" class="room7"></g></g><ellipse rx="400" ry="560" fill="none" stroke="#fff" stroke-width="14" opacity=".8"/></g>`).firstChild;
    const rm = pg.querySelector('.room7');
    const rings = html(pg, `<g><ellipse rx="420" ry="580" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="40 30" opacity=".7"/><ellipse rx="440" ry="600" fill="none" stroke="#cfd6e6" stroke-width="4" stroke-dasharray="14 40" opacity=".6"/></g>`).firstChild;
    tl.fromTo(rings.children[0], { rotation: 0, transformOrigin: '0 0' }, { rotation: 360, transformOrigin: '0 0', duration: 12, ease: 'none', immediateRender: false }, S);
    tl.fromTo(rings.children[1], { rotation: 0, transformOrigin: '0 0' }, { rotation: -360, transformOrigin: '0 0', duration: 9, ease: 'none', immediateRender: false }, S);
    tl.fromTo(pg, { scale: 1 }, { scale: 1.03, duration: .8, yoyo: true, repeat: 8, ease: 'sine.inOut', transformOrigin: '0 0', immediateRender: false }, S);
    motes(w, 24, 7, 40, 860, 200, 1400, S, 8);
    html(rm, `<rect width="900" height="1600" fill="#f2d8b8"/><path d="M0 0 V1100 M100 0 V1100 M200 0 V1100 M300 0 V1100 M400 0 V1100 M500 0 V1100 M600 0 V1100 M700 0 V1100 M800 0 V1100" stroke="#e8c8a0" stroke-width="30" opacity=".5"/><rect y="1050" width="900" height="550" fill="#b8805a"/><path d="M0 1130 H900 M0 1240 H900 M0 1370 H900" stroke="#9a6a46" stroke-width="5"/><rect y="1030" width="900" height="30" fill="#8a5a3a"/>
      <rect x="90" y="360" width="200" height="260" fill="#2a3a5a" stroke="#fff" stroke-width="14"/><circle cx="220" cy="460" r="22" fill="#f3e9d2"/><path d="M190 360 V620 M90 490 H290" stroke="#fff" stroke-width="8"/>
      <rect x="560" y="780" width="300" height="270" fill="#4a7ac0" stroke="#2a4a80" stroke-width="7"/><rect x="560" y="780" width="300" height="60" fill="#e8f0fa"/><rect x="590" y="760" width="90" height="40" rx="18" fill="#fff"/>
      <rect x="560" y="700" width="300" height="80" fill="#3a6aa0" opacity="0"/>
      <rect x="340" y="320" width="150" height="200" fill="#e8c860" stroke="#9a7a20" stroke-width="5"/><circle cx="415" cy="410" r="40" fill="#e87a5a"/>
      <g transform="translate(180,1280)"><rect width="60" height="60" fill="#e04a4a" stroke="#6a1a1a" stroke-width="5" transform="rotate(10)"/><rect x="90" y="-20" width="60" height="60" fill="#4a8ae0" stroke="#1a3a6a" stroke-width="5" transform="rotate(-14 120 10)"/><circle cx="270" cy="30" r="34" fill="#e8c840" stroke="#7a5a10" stroke-width="5"/><path d="M360 40 l50 -40 l50 40Z" fill="#4ac07a" stroke="#1a5a30" stroke-width="5"/></g>
      <rect x="20" y="1020" width="140" height="22" fill="#6a4a30"/>`);
    // family inside the portal
    const jin = jul2(mk('julian', rm, -100, 1330, { scale: 1.2, dir: 1 })), kin = mk('kevin', rm, -260, 1340, { scale: 1.5, dir: 1 });
    const mom = mk('mom', rm, 1200, 1340, { scale: 1.65, dir: -1 });
    calm(kin, S); calm(jin, S); calm(mom, S);
    // (kids run from the left to the mother, who enters from the door on the right)
    const doorR = html(rm, `<rect x="760" y="360" width="200" height="680" fill="#8a5a3a" stroke="#4a2a14" stroke-width="10"/>`);
    tl.set([kin.pos, jin.pos], { opacity: 1 }, 0);
    // mother walks in
    walk(mom, S + 1.0, 1.4, .17, 34); tl.to(mom.pos, { x: 640, duration: 1.4, ease: 'none' }, S + 1.0); tl.to(mom.bob, { y: 0, duration: .1 }, S + 2.4);
    tl.set(mom.armR, { rotation: -70, transformOrigin: TOP }, S + 2.5).set(mom.armL, { rotation: -70, transformOrigin: TOP }, S + 2.5);
    talk(mom, '7a', false); bubble(ov, 'Oh, my babies.\nCome here.', 560, 340, '7a', { size: 50, bg: '#fdf0e6', fill: '#8a3a4a', stroke: '#c9a888' });
    // the two children run to her
    run(kin, S + 1.8, 1.3); run(jin, S + 1.9, 1.3); fc(kin, 1, 1.12 * 1.5, S + 1.8);
    tl.to(kin.pos, { x: 470, duration: 1.3, ease: 'power1.out' }, S + 1.8).to(jin.pos, { x: 560, duration: 1.3, ease: 'power1.out' }, S + 1.9);
    tl.to([kin.bob, jin.bob], { y: 0, duration: .1 }, S + 3.2);
    tl.to([kin.armR, kin.armL, jin.armR, jin.armL], { rotation: -150, duration: .25, transformOrigin: TOP }, S + 3.2);
    tl.to([mom.armR, mom.armL], { rotation: -120, duration: .25, transformOrigin: TOP }, S + 3.3);
    const hug = [...[0, 1, 2].map(i => html(rm, `<path d="M${540 + i * 22} 1010 q-10 -14 0 -26 q12 -12 22 0 q-10 14 -22 26Z" fill="#ff6a8a" opacity="0"/>`).firstChild)];
    hug.forEach((h, i) => { tl.fromTo(h, { opacity: 1, y: 0, scale: .6 }, { opacity: 0, y: -160, scale: 1.2, duration: 1.4, ease: 'power1.out', immediateRender: false }, S + 3.5 + i * .35); });
    // the other Kevin turns toward the portal — identical silver braces
    const tT = S + 5.0;
    fc(kin, -1, 1.12 * 1.5, tT); tl.to(headOf(kin), { rotation: 0, duration: .1 }, tT);
    scare(kin, tT + .5); tl.set(kin.mO, { opacity: 0 }, tT + .5); tl.set(kin.mS, { opacity: 1 }, tT + .5);
    tl.set([kin.armR, kin.armL], { rotation: 0, transformOrigin: TOP }, tT + .2);
    const gl = html(rm, `<path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5Z" fill="#fff" opacity="0"/>`).firstChild;
    tl.fromTo(gl, { x: 462, y: 1130, opacity: 0, scale: .2 }, { opacity: 1, scale: 1.3, duration: .3, yoyo: true, repeat: 3, immediateRender: false }, tT + .6);
    zoomTo(cam, tT, 3.4, 1, 1.5, 450, 800, 'sine.inOut');
    talk(kin, '7b', false);
    bubble(ov, "You weren't supposed\nto survive.", 450, 300, '7b', { size: 54, fill: '#ef4444', bg: '#10101a', stroke: '#8a2a2a', noTail: true });
    // real brothers' silhouettes + dying flashlight in the foreground
    const fg = html(sc, `<g opacity="1"><path d="M-30 1600 Q-30 1360 120 1330 Q260 1320 300 1600Z" fill="#000"/><circle cx="140" cy="1270" r="86" fill="#000"/><path d="M290 1600 Q300 1420 400 1400 Q480 1400 500 1600Z" fill="#000"/><circle cx="400" cy="1360" r="64" fill="#000"/></g>`).firstChild;
    const fl = html(sc, `<g opacity=".8"><path d="M140 1560 L40 1240 L260 1240Z" fill="#fff4b0" opacity=".25"/></g>`).firstChild;
    tl.to(fl, { keyframes: { opacity: [.8, .2, .7, .1, .5, 0] }, duration: .8, ease: 'none' }, S + 8.0);
    // portal snaps shut
    const snT = S + 7.6;
    tl.to(pg, { scaleX: 0, scaleY: .02, duration: .22, ease: 'power4.in', transformOrigin: '50% 50%', svgOrigin: '450 760' }, snT);
    tl.fromTo(pg, { opacity: 1 }, { opacity: 0, duration: .02 }, snT + .22);
    const flash = html(sc, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild;
    tl.to(flash, { opacity: .8, duration: .05 }, snT + .15).to(flash, { opacity: 0, duration: .35 }, snT + .2);
    thud(ov, 'SNAP!', 450, 700, snT + .1, { size: 120, fill: '#ffd23f' }); shake(sc, snT + .2, 16, .5);
    // darkness; a child's distorted giggle
    const bl = html(sc, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild;
    tl.to(bl, { opacity: 1, duration: .5 }, S + 8.1);
    sfx(html(sc, ''), 'hehehehe...', 450, 800, S + 9.2, { size: 80, fill: '#d8dce6', stroke: '#06060a', hold: 1.6, rot: -3 });
    const tbc = html(sc, `<text x="450" y="800" text-anchor="middle" class="bang" font-size="78" fill="#d8dce6" opacity="0">TO BE CONTINUED...</text>`).firstChild;
    document.querySelector('#stage').appendChild(tbc);
    tl.set('#fade', { opacity: 1 }, S + 10.4);
    tl.to(tbc, { opacity: 1, duration: .5 }, S + 10.2);
  }
