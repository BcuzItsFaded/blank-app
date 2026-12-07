  /* ===================== DON'T OPEN THE WINDOW — Part 2: The Boy Outside ===================== */
  const PF2 = 1.12 * 1.3;
  const GL = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const crawl = (c, t, d, ph = 0) => { // hands-and-knees crawl (character tipped forward 78deg)
    tl.fromTo(c.armR, { rotation: -78 }, { rotation: -50, duration: .28, yoyo: true, repeat: Math.max(1, Math.round(d / .28)), ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t + ph);
    tl.fromTo(c.armL, { rotation: -50 }, { rotation: -78, duration: .28, yoyo: true, repeat: Math.max(1, Math.round(d / .28)), ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t + ph);
    tl.fromTo(c.legR, { rotation: -42 }, { rotation: -12, duration: .28, yoyo: true, repeat: Math.max(1, Math.round(d / .28)), ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t + ph);
    tl.fromTo(c.legL, { rotation: -12 }, { rotation: -42, duration: .28, yoyo: true, repeat: Math.max(1, Math.round(d / .28)), ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t + ph);
    tl.fromTo(c.bob, { y: 0 }, { y: 7, duration: .14, yoyo: true, repeat: Math.max(1, Math.round(d / .14)), ease: 'sine.inOut', immediateRender: false }, t + ph);
  };
  const paleArm = (x0, y0, x1, y1, w = 24) => `<path d="M${x0} ${y0} Q${(x0 + x1) / 2 + 14} ${(y0 + y1) / 2} ${x1} ${y1}" stroke="#7d7a74" stroke-width="${w + 6}" fill="none" stroke-linecap="round"/><path d="M${x0} ${y0} Q${(x0 + x1) / 2 + 14} ${(y0 + y1) / 2} ${x1} ${y1}" stroke="#e9e5dc" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const motes = (p, n, sd, x0, x1, y0, y1, t0, d) => { for (let i = 0; i < n; i++) { const m = html(p, `<circle r="${rnd(1.5, 4)}" fill="#cfd6e6" opacity="0"/>`).firstChild, x = rnd(x0, x1), y = rnd(y0, y1), tt = t0 + rnd(0, d - 3);
      tl.fromTo(m, { x, y, opacity: 0 }, { x: x + rnd(-60, 60), y: y + rnd(30, 120), opacity: rnd(.25, .6), duration: 1.5, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, tt); } };
  const smileOverlay = '<path d="M-26 10 Q0 52 26 10 Q0 24 -26 10Z" fill="#5a0c18"/><path d="M-22 13 Q0 22 22 13 L20 19 Q0 27 -20 19Z" fill="#fff"/>';

  /* ============ 1 — THE GRAB (0–20) ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const cam1 = html(sc, ''), w = html(cam1, ''); tl.set(cam1, { scale: 1.22, svgOrigin: '470 1560' }, 0);
    html(w, `<defs><clipPath id="w2c1"><rect x="470" y="880" width="300" height="220"/></clipPath><clipPath id="w2c1b"><rect x="470" y="880" width="300" height="230"/></clipPath>${GL('nG2', '#0b1222', '#2b3a58')}</defs>
      <rect width="900" height="1600" fill="#17171f"/>${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${i * 120} H900" stroke="#20202a" stroke-width="6"/>`).join('')}<rect y="1400" width="900" height="200" fill="#0f0f14"/><rect x="-200" y="420" width="1300" height="46" fill="#0e0e14"/><path d="M-200 520 H1100 M-200 568 H1100" stroke="#3a3c48" stroke-width="22"/><path d="M-200 512 H1100 M-200 560 H1100" stroke="#5a5e70" stroke-width="5" opacity=".6"/><rect x="180" y="500" width="14" height="80" fill="#2a2c36"/><rect x="620" y="500" width="14" height="80" fill="#2a2c36"/><g transform="translate(150,640)"><rect width="260" height="14" fill="#4a3a2e"/><rect x="20" y="-70" width="40" height="70" rx="8" fill="#5a7a5a" opacity=".7"/><rect x="80" y="-54" width="34" height="54" rx="8" fill="#7a5a3a" opacity=".7"/><rect x="140" y="-80" width="44" height="80" rx="8" fill="#6a6a8a" opacity=".6"/><rect x="200" y="-48" width="36" height="48" rx="8" fill="#8a4a4a" opacity=".6"/></g><g transform="translate(790,1060)"><rect x="-70" width="140" height="340" fill="#2a2420" stroke="#14100c" stroke-width="5"/><rect x="-70" y="120" width="140" height="8" fill="#14100c"/></g>`);
    const bulb = html(w, `<g><path d="M300 466 V580" stroke="#14141a" stroke-width="5"/><circle cx="300" cy="596" r="130" fill="url(#glowY)" opacity=".5"/><circle cx="300" cy="596" r="16" fill="#fff4b0"/></g>`).firstChild;
    tl.to(bulb, { opacity: .55, duration: .09, yoyo: true, repeat: 90, ease: 'none', repeatDelay: .4 }, S + .5);
    // window with moonlit night outside
    html(w, `<g clip-path="url(#w2c1)"><rect x="470" y="880" width="300" height="220" fill="url(#nG2)"/><circle cx="700" cy="940" r="26" fill="#e8eef6"/><circle cx="700" cy="940" r="90" fill="url(#glowC)" opacity=".4"/><path d="M470 1070 q60 -40 120 -10 t180 -4 V1100 H470Z" fill="#06070b"/></g>`);
    const glass = html(w, `<g clip-path="url(#w2c1)"><g class="sash"><rect x="470" y="880" width="300" height="220" fill="#8fb0d8" opacity=".25"/><rect x="474" y="884" width="292" height="212" fill="none" stroke="#5a4a3e" stroke-width="12"/><path d="M620 884 V1096" stroke="#5a4a3e" stroke-width="8"/><path d="M500 910 l60 60 M520 905 l25 25" stroke="#fff" stroke-width="5" opacity=".3"/></g></g>`).firstChild.firstChild;
    tl.set(glass, { y: -240 }, 0);
    html(w, `<rect x="458" y="868" width="324" height="244" fill="none" stroke="#4a3a30" stroke-width="22"/><rect x="440" y="1104" width="360" height="22" fill="#4a3a30"/>`);
    // crate
    html(w, `<g transform="translate(400,1232)"><rect x="-110" y="0" width="220" height="170" fill="#6a4a30" stroke="#2a1a10" stroke-width="7"/><path d="M-110 56 H110 M-110 112 H110 M-70 0 V170 M70 0 V170" stroke="#3e2a1c" stroke-width="6"/></g>`);
    const kev = mk('kevin', w, -250, 1400, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 400, 1232, { scale: 1.3, dir: 1 })), man = mk('man', w, 1150, 1420, { scale: 1.6, dir: -1 });
    scare(jul, S); scare(kev, S); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S);
    tl.set(jul.armR, { rotation: -122, transformOrigin: TOP }, 0).set(jul.armL, { rotation: 20, transformOrigin: TOP }, 0);
    // creature arm: long pale arm from the window, big bony hand clamped around Julian's wrist (wrist = 505,1030)
    const fgr = (i) => `<path d="M30 ${-12 + i * 15} q-44 -16 -62 ${4 + i * 3}" stroke="#6e6a64" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M30 ${-12 + i * 15} q-44 -16 -62 ${4 + i * 3}" stroke="#ece8df" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${-26 - i * 2} ${-8 + i * 15 + i * 3} q-8 4 -12 10" stroke="#2a2630" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="2" cy="${-16 + i * 15}" r="3.5" fill="#c9c4ba"/>`;
    const cr = html(w, `<g clip-path="url(#w2c1b)"><g class="cr"><g transform="translate(505,1030)">
      <g class="armw"><path d="M92 -200 Q70 -90 14 -22" stroke="#6e6a64" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M92 -200 Q70 -90 14 -22" stroke="#ece8df" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M60 -150 q8 30 -6 56 M76 -120 q4 24 -8 40" stroke="#b4afa4" stroke-width="3" fill="none"/></g>
      <ellipse cx="14" cy="-8" rx="34" ry="30" fill="#ece8df" stroke="#6e6a64" stroke-width="6" transform="rotate(-25 14 -8)"/>
      <g class="fing">${[0, 1, 2, 3].map(fgr).join('')}<path d="M-8 -38 q26 -36 52 -14" stroke="#6e6a64" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-8 -38 q26 -36 52 -14" stroke="#ece8df" stroke-width="12" fill="none" stroke-linecap="round"/></g>
      </g></g></g>`).firstChild.firstChild;
    const fing = cr.querySelector('.fing'), armw = cr.querySelector('.armw');
    tl.fromTo(fing, { scale: 1.25, transformOrigin: '0 0' }, { scale: 1, transformOrigin: '0 0', duration: .5, ease: 'power2.in', immediateRender: false }, S + .3);
    tl.fromTo(fing, { scale: 1.12, transformOrigin: '0 0' }, { scale: 1, transformOrigin: '0 0', duration: .22, yoyo: true, repeat: 15, ease: 'sine.inOut', immediateRender: false }, S + 1.2);
    tl.fromTo(armw, { rotation: -3, transformOrigin: '14px -22px' }, { rotation: 4, transformOrigin: '14px -22px', duration: .3, yoyo: true, repeat: 30, ease: 'sine.inOut', immediateRender: false }, S);
    tl.to(cam1, { scale: 1.34, duration: 6.5, ease: 'sine.inOut' }, S);
    tl.to(cam1, { scale: 1.2, duration: 2, ease: 'sine.inOut' }, S + 7.5);
    motes(w, 26, 1, 120, 800, 480, 1400, S, 14);
    // pulled up off the crate
    tl.to([jul.pos], { y: 1190, duration: .7, ease: 'power2.in' }, S + .3).to(cr, { y: -42, duration: .7, ease: 'power2.in' }, S + .3);
    talk(jul, '1a', true); bubble(w, 'Kevin!\nKevin!', 330, 760, '1a', { size: 52, fill: '#ef4444' });
    tl.fromTo(jul.root, { rotation: -6 }, { rotation: 6, duration: .12, yoyo: true, repeat: 20, ease: 'none', transformOrigin: '50% 100%', immediateRender: false }, S + .3);
    tl.fromTo(jul.legL, { rotation: -12 }, { rotation: 18, duration: .15, yoyo: true, repeat: 20, ease: 'none', transformOrigin: TOP, immediateRender: false }, S + .3);
    // Kevin charges in and grabs him around the waist
    run(kev, S + 1.9, 1.15); tl.to(kev.pos, { x: 290, duration: 1.15, ease: 'power1.out' }, S + 1.9);
    tl.to([kev.legL, kev.legR], { rotation: 0, duration: .15, transformOrigin: TOP }, S + 3.05).to([kev.armR, kev.armL], { rotation: -88, duration: .2, transformOrigin: TOP }, S + 3.0);
    talk(kev, '1b', true); bubble(w, 'Hold on,\nJulian!', 250, 880, '1b', { size: 46 });
    tl.to(kev.pos, { x: 282, duration: .15 }, S + 3.2);
    // tug of war
    tl.fromTo(kev.root, { rotation: 0 }, { rotation: -14, duration: .16, yoyo: true, repeat: 17, ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, S + 3.3);
    tl.fromTo(cr, { x: 0 }, { x: 5, duration: .07, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, S + 3.3);
    sfx(w, 'PULL!', 320, 1000, S + 3.6, { size: 90, fill: '#ffd23f', hold: .6 }); sfx(w, 'GRRRP!', 640, 780, S + 4.6, { size: 74, fill: '#cfd6e6', stroke: '#111', hold: .7 });
    shake(w, S + 4.2, 6, .5);
    // the man bursts in and slams the window
    walk(man, S + 4.3, 1.5, .12, 40); tl.to(man.pos, { x: 640, duration: 1.5, ease: 'power1.out' }, S + 4.3);
    run(man, S + 4.3, 1.5);
    tl.to(man.armR, { rotation: -168, duration: .2, transformOrigin: TOP }, S + 5.9).to(man.pos, { y: 1330, duration: .22, ease: 'power2.out' }, S + 5.95);
    tl.to(cr, { y: -330, duration: .14, ease: 'power3.in' }, S + 6.2);
    tl.to(glass, { y: 0, duration: .07, ease: 'power4.in' }, S + 6.3);
    tl.to(man.pos, { y: 1420, duration: .2, ease: 'power2.in' }, S + 6.4);
    thud(w, 'SLAM!', 620, 780, S + 6.35, { size: 100, fill: '#ffd23f' }); shake(w, S + 6.35, 16, .5);
    tl.to(man.armR, { rotation: -100, duration: .2, transformOrigin: TOP }, S + 6.6);
    thud(w, 'click.', 760, 1160, S + 6.9, { size: 56 });
    // creature screams beyond the glass
    sfx(w, 'SCREEEEEE!', 460, 740, S + 7.1, { size: 84, fill: '#e03a3a', stroke: '#0b0d14', hold: 1.1 }); shake(w, S + 7.1, 9, .8);
    tl.fromTo(glass, { x: 0 }, { x: 4, duration: .05, yoyo: true, repeat: 15, ease: 'none', immediateRender: false }, S + 7.1);
    // Kevin & Julian drop back
    tl.to(kev.pos, { x: 190, duration: .5, ease: 'power2.out' }, S + 6.3).to(kev.root, { rotation: -18, duration: .3, transformOrigin: '50% 100%' }, S + 6.3).to(kev.root, { rotation: 0, duration: .5 }, S + 6.8);
    tl.to(jul.pos, { x: 280, y: 1420, duration: .55, ease: 'power2.in' }, S + 6.3).to(jul.root, { rotation: 0, duration: .1 }, S + 6.3);
    tl.to([kev.armR, kev.armL], { rotation: 0, duration: .3, transformOrigin: TOP }, S + 7);
    tl.to(jul.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, S + 6.5).to(jul.armL, { rotation: 0, duration: .3, transformOrigin: TOP }, S + 6.5);
    fc(jul, -1, PF2, S + 6.4);
    tl.set([jul.legL, jul.legR], { rotation: 0, transformOrigin: TOP }, S + 6.8);
    // man checks on them
    walk(man, S + 8.0, 1.4, .17, 34); tl.to(man.pos, { x: 360, duration: 1.4, ease: 'none' }, S + 8.0); tl.to(man.bob, { y: 0, duration: .1 }, S + 9.4);
    talk(man, '1c', false); bubble(w, 'Did it touch him?', 480, 800, '1c', { size: 46, fill: '#2f3542' });
    talk(kev, '1d', true); bubble(w, 'His wrist!\nWhy?!', 250, 1000, '1d', { size: 50, fill: '#ef4444' });
    tl.to(man.armR, { rotation: -75, duration: .3, transformOrigin: TOP }, S + 10.6);
    // close-up: the three black marks
    const cu = html(sc, `<g opacity="0"><rect width="900" height="1600" fill="#0b0b10"/><rect width="900" height="1600" fill="url(#soft)" opacity=".1"/></g>`).firstChild;
    tl.set(cu, { opacity: 1 }, S + 12.7);
    html(cu, `<g transform="translate(450,860)"><path d="M-520 -90 H150 Q250 -90 250 0 Q250 90 150 90 H-520Z" fill="#f2cfae" stroke="#7a5a42" stroke-width="8"/><path d="M-520 -90 H-330 V90 H-520Z" fill="#3b3b2a" opacity="0"/><path d="M170 -64 q70 -50 120 -20 M170 -10 q80 -20 130 4 M172 50 q70 10 112 40" stroke="#c9a888" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M-150 -92 V92" stroke="#e8c4a0" stroke-width="6"/></g>`);
    // man's pale-grey hand and sleeve clamped on the arm
    html(cu, `<g transform="translate(450,860)"><path d="M-170 -420 H-30 V-110 Q-30 -90 -60 -90 H-140 Q-170 -90 -170 -110Z" fill="#2f3542" stroke="#161a22" stroke-width="7"/><path d="M-176 -110 Q-176 -70 -170 -52 Q-130 -34 -60 -52 Q-30 -66 -30 -110Z" fill="#e4ddd5" stroke="#8a7e72" stroke-width="7"/><path d="M-160 -52 q10 -50 4 -90 M-120 -46 q10 -52 4 -92 M-80 -48 q8 -50 4 -86" stroke="#b9aea4" stroke-width="5" fill="none"/>
      <path d="M-170 -60 q-30 50 -10 120 l32 -4 q-8 -50 8 -100Z" fill="#e4ddd5" stroke="#8a7e72" stroke-width="7"/></g>`);
    const marks = [0, 1, 2].map(i => html(cu, `<g transform="translate(${450 - 40 + i * 32},860)" opacity="0"><path d="M0 -88 q-12 88 0 176" stroke="#08080c" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M0 -60 q-24 40 -30 70 M0 20 q22 30 24 58" stroke="#1a1218" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g>`).firstChild);
    marks.forEach((m, i) => { tl.set(m, { opacity: 1 }, S + 13.3 + i * .9); tl.fromTo(m, { scaleY: 0, transformOrigin: '50% 50%' }, { scaleY: 1, duration: .5, ease: 'power2.out', immediateRender: false }, S + 13.3 + i * .9); });
    tl.fromTo(cu, { scale: 1, svgOrigin: '450 860' }, { scale: 1.18, svgOrigin: '450 860', duration: 7, ease: 'none', immediateRender: false }, S + 12.8);
    shake(cu, S + 13.35, 4, .3); shake(cu, S + 14.25, 4, .3); shake(cu, S + 15.15, 4, .3);
    sfx(cu, 'creeeak...', 220, 480, S + 13.4, { size: 46, fill: '#8a8e9e', stroke: '#06060a', hold: 1.2, rot: -3 });
    talk(man, '1e', false); bubble(sc, "Oh, no.\nNow it knows him.", 450, 300, '1e', { size: 50, fill: '#fff', bg: '#10101a', stroke: '#6a7080', noTail: true });
    tl.to('#fade', { opacity: 1, duration: 1.4 }, S + 18.4).to('#fade', { opacity: 0, duration: .5 }, S + 20.1);
  }

  /* ============ 2 — THE RULES (20–45) ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<defs>${GL('wp2', '#2a2630', '#1c1a22')}</defs><rect width="900" height="1600" fill="url(#wp2)"/><path d="M0 0 V1150 M90 0 V1150 M180 0 V1150 M270 0 V1150 M360 0 V1150 M450 0 V1150 M540 0 V1150 M630 0 V1150 M720 0 V1150 M810 0 V1150" stroke="#2f2b37" stroke-width="22" opacity=".55"/><rect y="1110" width="900" height="40" fill="#1a1416"/><rect y="1150" width="900" height="450" fill="#2b211c"/><path d="M0 1230 H900 M0 1330 H900 M0 1450 H900" stroke="#21180f" stroke-width="5"/>`);
    // boarded window (left) + thick blanket
    html(w, `<rect x="60" y="610" width="290" height="300" fill="#0d1526"/><rect x="60" y="610" width="290" height="300" fill="url(#glowC)" opacity=".15"/><rect x="48" y="598" width="314" height="324" fill="none" stroke="#4a3a30" stroke-width="22"/><path d="M205 610 V910 M60 760 H350" stroke="#4a3a30" stroke-width="10"/>`);
    const blanket = html(w, `<g><rect x="30" y="560" width="350" height="400" fill="#6a2f2a" stroke="#2a1210" stroke-width="7"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${30 + i * 70} 560 V960" stroke="#8a423a" stroke-width="24" opacity=".5"/><path d="M30 ${560 + i * 80} H380" stroke="#2f1412" stroke-width="14" opacity=".4"/>`).join('')}<path d="M70 560 q10 200 -10 400 M200 560 q-14 200 6 400 M310 560 q16 200 0 400" stroke="#2a1210" stroke-width="5" fill="none" opacity=".6"/><circle cx="52" cy="572" r="9" fill="#cfcfd8"/><circle cx="358" cy="572" r="9" fill="#cfcfd8"/></g>`).firstChild;
    tl.set(blanket, { y: -420 }, 0); tl.to(blanket, { y: 0, duration: .8, ease: 'power2.in' }, S + .4); tl.to(blanket, { y: -6, duration: .3, yoyo: true, repeat: 1 }, S + 1.2);
    // the wall of the lost
    html(w, `<rect x="470" y="270" width="400" height="640" fill="#5a4630" stroke="#2a1d12" stroke-width="12"/><rect x="484" y="284" width="372" height="612" fill="#7a6044" opacity=".35"/>`);
    const ph = [[500, 310, -5, '1989'], [610, 300, 4, '1994'], [725, 316, -3, '1997'], [760, 430, 6, '2003'], [500, 440, 3, '1991'], [620, 425, -6, '2001'], [510, 580, -4, '1999'], [740, 580, 5, '2006'], [620, 590, 2, '1996']];
    ph.forEach(([x, y, r, d], i) => { const sk = ['#e8c4a0', '#c99a78', '#f0d4b4'][i % 3];
      html(w, `<g transform="translate(${x},${y}) rotate(${r})"><rect width="100" height="116" fill="#f4f0e6" stroke="#8a8272" stroke-width="3"/><rect x="8" y="8" width="84" height="76" fill="#3a3a44"/><circle cx="50" cy="42" r="16" fill="${sk}"/><path d="M22 84 q4 -24 28 -24 q24 0 28 24Z" fill="${['#6a8a5a', '#8a5a6a', '#5a6a8a'][i % 3]}"/><text x="50" y="106" text-anchor="middle" class="bang" font-size="17" fill="#2a2a30">${d}</text><circle cx="50" cy="4" r="4" fill="#d04040"/></g>`); });
    html(w, `<path d="M550 314 L660 304 L775 320 L810 436 L670 430 L550 444 L560 584 L790 584 L670 594 L555 314" stroke="#c0322a" stroke-width="3" fill="none" opacity=".8"/>`);
    // hand-drawn portal sketches
    [[540, 760, 1], [700, 770, -1]].forEach(([x, y, f]) => html(w, `<g transform="translate(${x},${y}) rotate(${f * 4})"><rect width="110" height="110" fill="#e8e0c8" stroke="#8a7e60" stroke-width="2"/><ellipse cx="55" cy="55" rx="38" ry="46" fill="none" stroke="#2a2a3a" stroke-width="3"/><ellipse cx="55" cy="55" rx="26" ry="32" fill="none" stroke="#2a2a3a" stroke-width="3"/><ellipse cx="55" cy="55" rx="12" ry="16" fill="#2a2a3a"/><path d="M8 14 l20 6 M96 90 l-14 -6" stroke="#b02a2a" stroke-width="3"/></g>`));
    // the photo of the backyard
    const bk = html(w, `<g transform="translate(600,750) scale(1)"><rect x="-10" y="-8" width="170" height="150" fill="#f4f0e6" stroke="#8a8272" stroke-width="3" transform="rotate(-3)"/><g transform="rotate(-3)"><rect x="0" y="0" width="150" height="110" fill="#1a2238"/><path d="M0 70 H150 V110 H0Z" fill="#2c3a24"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 22} 70 V40 L${i * 22 + 10} 34 L${i * 22 + 20} 40 V70Z" fill="#4e3c30"/>`).join('')}<rect x="96" y="22" width="44" height="48" fill="#6a4a34"/><path d="M92 22 L118 8 L144 22Z" fill="#3e2a20"/><rect x="146" y="40" width="4" height="30" fill="#08060c"/><circle cx="24" cy="20" r="9" fill="#f3e9d2"/><text x="75" y="130" text-anchor="middle" class="bang" font-size="18" fill="#2a2a30">THE BACKYARD ?</text></g></g>`).firstChild;
    const ring = html(w, `<ellipse cx="672" cy="800" rx="100" ry="82" fill="none" stroke="#e03a3a" stroke-width="7" stroke-dasharray="620" stroke-dashoffset="620" opacity="0" transform="rotate(-8 672 800)"/>`).firstChild;
    // characters
    const man = mk('man', w, 320, 1420, { scale: 1.6, dir: -1 }), kev = mk('kevin', w, 640, 1420, { scale: 1.45, dir: -1 }), jul = jul2(mk('julian', w, 530, 1440, { scale: .98, dir: -1 }));
    scare(kev, S); scare(jul, S); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S);
    tl.set(kev.armR, { rotation: -60, transformOrigin: TOP }, S).set(kev.armL, { rotation: -60, transformOrigin: TOP }, S).set(jul.armR, { rotation: -150, transformOrigin: TOP }, S);
    tl.set(man.armR, { rotation: -170, transformOrigin: TOP }, S);
    tl.to(man.armR, { rotation: -30, duration: .5, transformOrigin: TOP }, S + 1.2).to(man.armR, { rotation: 0, duration: .4, transformOrigin: TOP }, S + 2);
    tl.fromTo(jul.root, { x: 0 }, { x: 3, duration: .08, yoyo: true, repeat: 200, ease: 'none', immediateRender: false }, S);
    tl.fromTo(kev.bob, { y: 0 }, { y: 4, duration: .3, yoyo: true, repeat: 80, ease: 'sine.inOut', immediateRender: false }, S);
    blinks([kev, jul, man], S + 1, S + 24); motes(w, 22, 2, 80, 860, 300, 1300, S, 24);
    tl.to(cam, { x: -14, duration: 8, yoyo: true, repeat: 2, ease: 'sine.inOut' }, S + 2);
    tl.fromTo(kev.root, { rotation: -1.5 }, { rotation: 1.5, duration: .6, yoyo: true, repeat: 40, ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, S);
    talk(kev, '2a', true); bubble(ov, 'What are those\nthings?', 600, 900, '2a', { size: 44 });
    talk(man, '2b', true); bubble(ov, "Nobody knows. They watch us.\nListen to us.\nLearn everything about us.", 330, 780, '2b', { size: 40, fill: '#2f3542' });
    tl.to(headOf(man), { rotation: 8, duration: 1, ease: 'sine.inOut' }, L('2b'));
    talk(kev, '2c', true); bubble(ov, 'How do we get home?', 560, 900, '2c', { size: 44 });
    talk(man, '2d', true); bubble(ov, "I've been asking myself that\nfor seventeen years.", 330, 780, '2d', { size: 40, fill: '#2f3542' });
    sfx(ov, '17 YEARS', 450, 540, L('2d') + 2.2, { size: 100, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.2, rot: -4 });
    tl.to(man.armR, { rotation: -70, duration: .3, transformOrigin: TOP }, L('2d') + .6).to(man.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, L('2d') + 2.6);
    // Kevin notices the wall: camera pushes onto the backyard photo
    tl.to(headOf(kev), { rotation: -18, duration: .5 }, S + 18.2);
    fc(kev, -1, KF, S + 18.1);
    zoomTo(cam, S + 18.4, 1.7, 1, 2.3, 640, 700, 'power2.inOut');
    tl.set(ring, { opacity: 1 }, S + 20); tl.to(ring, { strokeDashoffset: 0, duration: .9, ease: 'power1.inOut' }, S + 20);
    tl.fromTo(bk, { scale: 1, svgOrigin: '675 805' }, { scale: 1.08, svgOrigin: '675 805', duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, S + 20.4);
    talk(kev, '2e', true); bubble(ov, "That's our house!", 300, 360, '2e', { size: 54, fill: '#ef4444' });
    talk(man, '2f', false); bubble(ov, "That's where I came through.", 330, 560, '2f', { size: 44, fill: '#2f3542' });
    zoomTo(cam, S + 23.0, 1.5, 2.3, 1, 640, 700, 'power2.inOut');
    tl.to('#fade', { opacity: 1, duration: .5 }, S + 24.2).to('#fade', { opacity: 0, duration: .5 }, S + 25.2);
  }
