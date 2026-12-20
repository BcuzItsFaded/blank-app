  /* ===================== DON'T OPEN THE WINDOW — Part 1 ===================== */
  const MF = 1.12 * 1.6, WF = 1.12 * 1.4;
  CAST.man = person('#e4ddd5', '#2f3542', '#1e2230', '#111', '<path d="M-46 -4 Q-50 -56 0 -56 Q50 -56 46 -4 Q30 -36 -10 -34 Q-34 -30 -46 -4Z" fill="#8d8f96"/>', { face: '<path d="M-26 22 q6 4 12 0 M14 22 q6 4 12 0" stroke="#b9aea4" stroke-width="2.5" fill="none"/>', bx: '<circle cx="0" cy="-100" r="3.5" fill="#c9c2b0"/><circle cx="0" cy="-86" r="3.5" fill="#c9c2b0"/><circle cx="0" cy="-72" r="3.5" fill="#c9c2b0"/><circle cx="0" cy="-58" r="3.5" fill="#c9c2b0"/><path d="M-14 -114 L0 -96 L14 -114" stroke="#1e2230" stroke-width="5" fill="none"/>' });
  const WEYES = '<circle cx="-16" cy="4" r="10" fill="#fff"/><circle cx="16" cy="4" r="10" fill="#fff"/><circle cx="-15" cy="5" r="3.2" fill="#111"/><circle cx="17" cy="5" r="3.2" fill="#111"/>';
  const GRIN = '<g class="grin" opacity="0"><path d="M-30 14 Q0 52 30 14 Q0 26 -30 14Z" fill="#7a1020"/><path d="M-28 15 Q0 25 28 15 L26 20 Q0 28 -26 20Z" fill="#e87b8a"/><path d="M-22 18 v6 M-14 20 v7 M-6 21 v7 M2 21 v7 M10 21 v7 M18 19 v6" stroke="#fff" stroke-width="4"/></g>';
  CAST.woman = person('#f0dcd0', '#c7a7d2', '#5a4a6a', '#333', '<path d="M-46 -2 Q-54 -58 0 -58 Q54 -58 46 -2 Q34 -34 0 -34 Q-34 -34 -46 -2Z" fill="#6b4a2e"/>', { back: '<path d="M-48 -10 Q-60 50 -40 70 L40 70 Q60 50 48 -10Z" fill="#6b4a2e"/>', eyes: WEYES, noBrows: true, mouth: '<path class="mS" d="M-14 20 Q0 30 14 20" stroke="#7a1020" stroke-width="3.5" fill="none" stroke-linecap="round"/>' + GRIN, face: '<circle cx="-28" cy="18" r="7" fill="#ff9aa8" opacity=".3"/><circle cx="28" cy="18" r="7" fill="#ff9aa8" opacity=".3"/>', bx: '<path d="M-29 -110 L-8 -46 M29 -110 L8 -46" stroke="#a983b8" stroke-width="6"/><circle cx="-12" cy="-84" r="3" fill="#fff"/><circle cx="-12" cy="-68" r="3" fill="#fff"/>' });
  const fc = (c, d, k, t) => tl.set(c.pos.querySelector('.flip'), { attr: { transform: `scale(${d * k} ${k})` } }, t);
  const headOf = c => c.eyes.parentNode;
  const jul2 = c => { const e = c.legR.querySelector('ellipse'); if (e) e.setAttribute('fill', '#22c55e'); return c; };
  const thud = (p, text, x, y, t, o = {}) => sfx(p, text, x, y, t, { size: 74, fill: '#cfd6e6', stroke: '#0b0d14', hold: .8, ...o });

  function fence(p, y0, y1, col = '#5b4636') {
    let s = ''; for (let x = -20; x < 920; x += 56) s += `<path d="M${x} ${y1} V${y0 + 20} L${x + 24} ${y0} L${x + 48} ${y0 + 20} V${y1}Z" fill="${col}" stroke="#2a1d14" stroke-width="4"/>`;
    return html(p, s + `<rect x="0" y="${y0 + 60}" width="900" height="14" fill="#3e2e22"/><rect x="0" y="${y1 - 70}" width="900" height="14" fill="#3e2e22"/>`);
  }
  function house(p, x, y, s, col, roof) {
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><rect x="-120" y="-220" width="240" height="220" fill="${col}" stroke="#1c1e24" stroke-width="5"/><path d="M-140 -220 L0 -330 L140 -220Z" fill="${roof}" stroke="#1c1e24" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-90" y="-180" width="56" height="60" fill="#1a1d26" stroke="#3a3e4a" stroke-width="4"/><rect x="34" y="-180" width="56" height="60" fill="#1a1d26" stroke="#3a3e4a" stroke-width="4"/><path d="M-80 -170 l30 40 M48 -176 l-10 50" stroke="#2c3140" stroke-width="3"/>
      <rect x="-28" y="-100" width="56" height="100" fill="#2a2420" stroke="#14110e" stroke-width="4"/><rect x="-140" y="-10" width="280" height="14" fill="#5a5048"/><path d="M-130 -96 h260" stroke="#4a4038" stroke-width="8"/><path d="M-126 -96 v86 M126 -96 v86" stroke="#4a4038" stroke-width="8"/>
      <g class="plight"><circle cx="-50" cy="-80" r="70" fill="url(#glowY)" opacity="0"/><circle cx="-50" cy="-80" r="9" fill="#5a5a50"/></g></g>`);
  }
  let roomN = 0;
  function room(w) {
    const cid = 'winClip' + (++roomN);
    html(w, `<rect width="900" height="1600" fill="#1d1a22"/><rect y="0" width="900" height="1100" fill="#2a2630"/><path d="M0 0 V1100 M90 0 V1100 M180 0 V1100 M270 0 V1100 M360 0 V1100 M450 0 V1100 M540 0 V1100 M630 0 V1100 M720 0 V1100 M810 0 V1100" stroke="#24202a" stroke-width="10"/>
      <rect y="1060" width="900" height="50" fill="#1a1416"/><rect y="1100" width="900" height="500" fill="#2b211c"/><path d="M0 1180 H900 M0 1280 H900 M0 1400 H900 M0 1540 H900" stroke="#21180f" stroke-width="5"/>`);
    // window with the outside world (clipped) + sheer curtain
    html(w, `<defs><clipPath id="${cid}"><rect x="80" y="700" width="300" height="400"/></clipPath><linearGradient id="nightG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1222"/><stop offset="1" stop-color="#26344e"/></linearGradient></defs>`);
    const win = html(w, `<g clip-path="url(#${cid})"><rect x="80" y="700" width="300" height="400" fill="url(#nightG)"/><circle cx="320" cy="760" r="30" fill="#e8eef6"/><circle cx="320" cy="760" r="70" fill="url(#glowC)" opacity=".35"/><rect x="80" y="1040" width="300" height="60" fill="#3a3430"/></g>`).firstChild;
    const curtain = html(w, `<g opacity=".82"><path d="M80 700 H380 V1100 H80Z" fill="#cfd4dc" opacity=".38"/><path d="M110 700 V1100 M150 700 V1100 M200 700 V1100 M250 700 V1100 M300 700 V1100 M345 700 V1100" stroke="#e6e9ef" stroke-width="7" opacity=".35"/></g>`).firstChild;
    html(w, `<rect x="70" y="690" width="320" height="420" fill="none" stroke="#4a3a30" stroke-width="20"/><path d="M230 700 V1100 M80 900 H380" stroke="#4a3a30" stroke-width="10"/><rect x="56" y="1104" width="348" height="20" fill="#4a3a30"/>`);
    // door + deadbolt
    const door = html(w, `<rect x="600" y="700" width="200" height="400" fill="#4a3424" stroke="#1e130b" stroke-width="10"/><rect x="630" y="740" width="140" height="140" fill="none" stroke="#3a2618" stroke-width="7"/><rect x="630" y="920" width="140" height="140" fill="none" stroke="#3a2618" stroke-width="7"/><circle cx="630" cy="980" r="12" fill="#c9a24a"/><rect x="612" y="900" width="36" height="26" rx="5" fill="#9a9aa2"/>`);
    const bolt = html(w, `<rect x="586" y="906" width="30" height="12" rx="4" fill="#d8d8e0"/>`).firstChild;
    // the scratched stone
    html(w, `<path d="M500 700 V780" stroke="#6b5a48" stroke-width="3"/><g transform="translate(500,820)"><ellipse rx="44" ry="40" fill="#6f727a" stroke="#3a3c42" stroke-width="5"/><path d="M-26 -14 L-6 18 L10 -20 L24 14 M-18 22 L22 -2" stroke="#2a2c32" stroke-width="4" fill="none" stroke-linecap="round"/></g>`);
    return { win, curtain, bolt, cid };
  }

  /* ============ 1 — THE BACKYARD (0–20) ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const w = html(sc, '');
    sky3(w, [[0, '#141433'], [.55, '#4a2a5a'], [.85, '#b0565a'], [1, '#e08a5a']]);
    stars(w, 40, 700);
    html(w, `<circle cx="150" cy="300" r="46" fill="#f3e9d2" opacity=".85"/>`);
    html(w, `<path d="M0 1010 Q200 960 450 990 T900 980 V1100 H0Z" fill="#241c30"/>`);
    fence(w, 860, 1130, '#4e3c30');
    // shed
    html(w, `<g transform="translate(640,1180)"><rect x="-150" y="-300" width="260" height="300" fill="#6a4a34" stroke="#2a1a10" stroke-width="7"/><path d="M-176 -300 L-20 -400 L136 -300Z" fill="#3e2a20" stroke="#2a1a10" stroke-width="7" stroke-linejoin="round"/><rect x="-90" y="-200" width="110" height="200" fill="#4e3626" stroke="#2a1a10" stroke-width="6"/><circle cx="6" cy="-100" r="7" fill="#b89a5a"/><path d="M-150 -240 H110 M-150 -150 H-100 M60 -150 H110" stroke="#5a3e2a" stroke-width="5"/></g>`);
    html(w, `<rect x="750" y="900" width="150" height="280" fill="#08060c"/>`);  // dark gap behind the shed
    html(w, `<rect y="1150" width="900" height="450" fill="#2c3a24"/><path d="M0 1150 H900" stroke="#1c2614" stroke-width="10"/>`);
    for (let i = 0; i < 40; i++) html(w, `<path d="M${rnd(0, 900)} ${rnd(1180, 1590)} l-6 -22 M${rnd(0, 900)} ${rnd(1180, 1590)} l5 -20" stroke="#3e5232" stroke-width="5" stroke-linecap="round"/>`);
    // power-line hum (wires overhead shiver)
    const wire = html(w, `<path d="M-20 560 Q450 640 920 540" stroke="#0a0a12" stroke-width="5" fill="none"/><path d="M-20 600 Q450 690 920 590" stroke="#0a0a12" stroke-width="4" fill="none"/>`);
    tl.fromTo(wire, { y: 0 }, { y: 3, duration: .06, yoyo: true, repeat: 99, ease: 'none', immediateRender: false }, S + 1);
    // the slit (behind the shed, in the dark gap)
    const slit = html(w, `<g transform="translate(820,1040)"><g class="sl"><ellipse rx="34" ry="210" fill="url(#glowC)" opacity=".7"/><ellipse rx="20" ry="190" fill="#dfe6ea"/><path d="M-14 120 L14 120 M-10 60 L10 60 M-6 40 v80 M6 40 v80" stroke="#9aa3ad" stroke-width="3"/><rect x="-12" y="20" width="10" height="16" fill="#b7bfc8"/></g></g>`).firstChild.firstChild;
    tl.set(slit, { scaleX: 0, scaleY: .2, opacity: 0, transformOrigin: '50% 50%' }, 0);
    // kids
    const kev = mk('kevin', w, 230, 1400, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 470, 1400, { scale: .98, dir: 1 }));
    tl.set(kev.bob, { y: 22 }, 0).set(kev.legL, { rotation: 35, transformOrigin: TOP }, 0).set(kev.legR, { rotation: -35, transformOrigin: TOP }, 0).set(kev.armR, { rotation: 40, transformOrigin: TOP }, 0).set(kev.armL, { rotation: 30, transformOrigin: TOP }, 0);
    tl.fromTo(kev.armR, { rotation: 40 }, { rotation: 18, duration: .25, yoyo: true, repeat: 23, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S + .5);
    tl.fromTo(jul.bob, { y: 0 }, { y: -16, duration: .22, yoyo: true, repeat: 37, ease: 'sine.out', immediateRender: false }, S + .2);
    calm(kev, S); calm(jul, S); blinks([kev, jul], S, 10);
    talk(kev, '1a', false); bubble(w, "Two seconds, Julian.\nDon't move.", 330, 560, '1a', { size: 44 });
    // the air splits
    const sT = S + 7.2;
    tl.to(slit, { opacity: 1, scaleY: 1, duration: .5, ease: 'power2.out' }, sT).to(slit, { scaleX: 1, duration: .6, ease: 'power2.out' }, sT + .4);
    shake(w, sT + .3, 5, .6);
    for (let i = 0; i < 14; i++) { const lf = html(w, `<path d="M0 0 q8 -10 16 0 q-8 10 -16 0Z" fill="${['#8a5a2a', '#a06a30', '#6a4020'][i % 3]}"/>`).firstChild; const x0 = rnd(80, 700), y0 = rnd(1180, 1500);
      tl.fromTo(lf, { x: x0, y: y0, rotation: 0, scale: 1, opacity: 1 }, { x: 820, y: 1040 + rnd(-120, 120), rotation: 540, scale: .2, opacity: 0, duration: rnd(1, 1.8), ease: 'power2.in', immediateRender: false }, sT + .8 + i * .25); }
    scare(kev, sT + 1); tl.to(headOf(kev), { rotation: 0, duration: .2 }, sT + 1);
    tl.set(jul.bob, { y: 0 }, L('1b') - .1);
    // Julian runs in
    talk(jul, '1b', true); bubble(w, 'Go!', 520, 820, '1b', { size: 70, fill: '#ef4444' });
    run(jul, L('1b'), 1.3); tl.to(jul.pos, { x: 800, y: 1180, duration: 1.3, ease: 'power1.in' }, L('1b'));
    tl.to(jul.pos, { scale: .3, opacity: 0, duration: .3 }, L('1b') + 1.3);
    // Kevin lunges after him
    const kT = L('1c') - .2;
    tl.to(kev.bob, { y: 0, duration: .15 }, kT).to([kev.legL, kev.legR, kev.armL], { rotation: 0, duration: .15, transformOrigin: TOP }, kT).to(kev.armR, { rotation: -150, duration: .2, transformOrigin: TOP }, kT);
    talk(kev, '1c', true); bubble(w, 'Julian — WAIT!', 360, 700, '1c', { size: 56, fill: '#ef4444' });
    run(kev, L('1c') + .6, 1.4); tl.to(kev.pos, { x: 800, y: 1180, duration: 1.4, ease: 'power1.in' }, L('1c') + .6);
    tl.to(kev.pos, { scale: .3, opacity: 0, duration: .3 }, L('1c') + 2.0);
    // the slit seals with a wet thump
    const cT = L('1c') + 2.5;
    tl.to(slit, { scaleX: 0, duration: .25, ease: 'power3.in' }, cT).set(slit, { opacity: 0 }, cT + .3);
    thud(w, 'thump.', 760, 860, cT + .25); shake(w, cT + .25, 10, .4);
    tl.to('#fade', { opacity: 1, duration: 1.6 }, S + 18.2).to('#fade', { opacity: 0, duration: .5 }, S + 20.1);
  }

  /* ============ 2 — THE TOWN (20–48) ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const w = html(sc, '');
    sky3(w, [[0, '#5a5f68'], [1, '#9aa0a8']]);
    html(w, `<circle cx="680" cy="300" r="120" fill="#c7ccd2" opacity=".25"/>`);
    // houses with porches (no power lines anywhere)
    const hs = [[130, 1040, 1.3, '#7a7a74', '#4a4a50'], [470, 1030, 1.2, '#6d7278', '#3e3e46'], [800, 1040, 1.3, '#7e756c', '#48403a']].map(a => house(w, ...a));
    html(w, `<g transform="translate(470,560)"><rect x="-110" y="-46" width="220" height="56" rx="8" fill="#2a2a30" stroke="#111" stroke-width="5"/><text x="0" y="0" text-anchor="middle" class="bang" font-size="42" fill="#6a6a70">DINER</text></g>`);
    html(w, `<rect y="1040" width="900" height="560" fill="#4a4c50"/><rect y="1040" width="900" height="30" fill="#5c5e62"/><path d="M0 1320 H900" stroke="#8a8a7a" stroke-width="8" stroke-dasharray="60 50"/>`);
    // fallen tree at the far end
    html(w, `<g transform="translate(770,1220)"><path d="M-200 0 L230 -40 L240 -10 L-190 30Z" fill="#3a2c22" stroke="#1a120c" stroke-width="6"/><path d="M200 -40 l40 -60 M150 -34 l20 -70 M-120 6 l-30 -50" stroke="#2a1e16" stroke-width="12" stroke-linecap="round"/><circle cx="-195" cy="15" r="20" fill="#5a4636" stroke="#1a120c" stroke-width="5"/></g>`);
    // rusted gas pump
    html(w, `<g transform="translate(110,1340)"><rect x="-50" y="-260" width="100" height="260" rx="10" fill="#8a3a2a" stroke="#2a120a" stroke-width="6"/><rect x="-34" y="-230" width="68" height="60" rx="6" fill="#d8cfbf"/><rect x="-60" y="-280" width="120" height="30" rx="8" fill="#5a2418"/><path d="M50 -150 q40 10 30 80" stroke="#1a1a1a" stroke-width="8" fill="none"/><path d="M-40 -100 l20 30 M10 -60 l20 -20" stroke="#5a2a16" stroke-width="6"/><rect x="-60" y="-6" width="120" height="12" fill="#2a2a2a"/></g>`);
    const kev = mk('kevin', w, 250, 1420, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 340, 1420, { scale: .98, dir: 1 })); tl.set(kev.mS, { scaleY: -.7, transformOrigin: '50% 50%' }, 0);
    tl.set([kev.pos, jul.pos], { opacity: 0 }, 0).to([kev.pos, jul.pos], { opacity: 1, duration: .6 }, S + .4);
    scare(kev, S + .5); calm(jul, S + .5); blinks([kev, jul], S + 1, S + 27);
    // Kevin holds Julian's arm; Julian twists free
    tl.set(kev.armR, { rotation: -70, transformOrigin: TOP }, S);
    tl.fromTo(jul.root, { rotation: 0 }, { rotation: 12, duration: .14, yoyo: true, repeat: 11, transformOrigin: '50% 100%', immediateRender: false }, L('2a') - 1.6);
    talk(jul, '2a', true); bubble(w, 'Down! Now!', 470, 740, '2a', { size: 58, fill: '#ef4444' });
    talk(kev, '2b', true); bubble(w, 'Stay right here—', 300, 620, '2b', { size: 50 });
    tl.to(kev.armR, { rotation: -140, duration: .2, transformOrigin: TOP }, L('2b'));
    run(jul, L('2a') + .8, 2.6); tl.to(jul.pos, { x: 1000, duration: 2.6, ease: 'power1.in' }, L('2a') + .8);
    run(kev, L('2b') + 1.0, 2.4); tl.to(kev.pos, { x: 1020, duration: 2.4, ease: 'power1.in' }, L('2b') + 1.0);
    // dip to black: rounding the bend
    const bT = S + 13.2;
    tl.to('#fade', { opacity: 1, duration: .5 }, bT).to('#fade', { opacity: 0, duration: .5 }, bT + .9);
    tl.set(kev.pos, { x: -160 }, bT + .6).set(jul.pos, { x: -260 }, bT + .6);
    run(kev, bT + 1.1, 1.6); tl.to(kev.pos, { x: 270, duration: 1.6, ease: 'power2.out' }, bT + 1.1);
    run(jul, bT + 1.2, 1.6); tl.to(jul.pos, { x: 380, duration: 1.6, ease: 'power2.out' }, bT + 1.2);
    tl.to([kev.bob, jul.bob], { y: 0, duration: .1 }, bT + 2.9);
    tl.to(kev.root, { x: -12, duration: .12, ease: 'power3.out' }, bT + 2.9).to(kev.root, { x: 0, duration: .3 }, bT + 3.05);
    scare(jul, bT + 3); sfx(w, '?!', 300, 900, bT + 3.1, { size: 90, fill: '#cfd6e6', stroke: '#111', hold: 1 });
    talk(kev, '2c', false); bubble(w, "No. No...\nwe didn't turn.", 330, 700, '2c', { size: 46 });
    tl.fromTo(kev.bob, { x: 0 }, { x: 2, duration: .05, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, L('2c'));
    // every porch light clicks on at once
    const lT = S + 22.2;
    hs.forEach(h => { const g = h.querySelector('.plight'); tl.set(g.children[0], { opacity: .95 }, lT).set(g.children[1], { fill: '#fff2b0' }, lT); });
    thud(w, 'click.', 640, 880, lT + .05, { size: 64 }); calm(kev, lT - .5); scare(kev, lT + .1);
    tl.to(w, { opacity: 1, duration: .01 }, lT);
    tl.to('#fade', { opacity: 1, duration: .8 }, S + 27.2).to('#fade', { opacity: 0, duration: .4 }, S + 28.1);
  }

  /* ============ 3 — INSIDE (48–86) ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    // exterior: the door cracks open and they are hauled in
    const ex = html(sc, '');
    sky3(ex, [[0, '#4a4e58'], [1, '#7a7e86']]);
    house(ex, 450, 1260, 2.4, '#6d7278', '#3e3e46');
    const crack = html(ex, `<rect x="420" y="1020" width="0" height="240" fill="#050507"/>`).firstChild;
    const kE = mk('kevin', ex, 300, 1420, { scale: 1.45, dir: 1 }), jE = jul2(mk('julian', ex, 200, 1420, { scale: .98, dir: 1 }));
    scare(kE, S); scare(jE, S);
    tl.to(crack, { attr: { width: 70 }, duration: .4 }, S + .6);
    const hand = html(ex, `<g opacity="0"><path d="M480 1180 h-60 q-14 0 -14 12 q0 12 14 12 h60Z" fill="#e4ddd5" stroke="#9a9086" stroke-width="3"/><rect x="480" y="1172" width="60" height="40" fill="#2f3542"/></g>`).firstChild;
    tl.set(hand, { opacity: 1 }, S + 1.0).fromTo(hand, { x: 40 }, { x: -60, duration: .25, ease: 'power3.out', immediateRender: false }, S + 1.0);
    tl.to([kE.pos], { x: 460, duration: .35, ease: 'power3.in' }, S + 1.35).to([jE.pos], { x: 440, duration: .4, ease: 'power3.in' }, S + 1.4);
    tl.to([kE.pos, jE.pos, hand], { opacity: 0, duration: .15 }, S + 1.7);
    thud(ex, 'SLAM', 450, 900, S + 1.9, { size: 90, fill: '#e6e6ee' }); shake(ex, S + 1.9, 12, .4);
    tl.to(crack, { attr: { width: 0 }, duration: .1 }, S + 1.85);
    tl.set(ex, { opacity: 0 }, S + 2.6);
    // interior
    const w = html(sc, ''); tl.set(w, { opacity: 0 }, 0).set(w, { opacity: 1 }, S + 2.6);
    const r = room(w);
    const man = mk('man', w, 730, 1420, { scale: 1.6, dir: -1 });
    const kev = mk('kevin', w, 480, 1440, { scale: 1.45, dir: -1 }), jul = jul2(mk('julian', w, 320, 1450, { scale: .98, dir: 1 })); tl.set(kev.mS, { scaleY: -.7, transformOrigin: '50% 50%' }, 0);
    scare(kev, S); scare(jul, S); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S);
    blinks([kev, jul], S + 3, S + 38);
    fc(man, 1, MF, S + 2.6);
    tl.fromTo(r.bolt, { x: 0 }, { x: 22, duration: .15, immediateRender: false }, S + 3.0); thud(w, 'clack', 650, 860, S + 3.1, { size: 56 });
    tl.set(man.armR, { rotation: -100, transformOrigin: TOP }, S + 2.6).to(man.armR, { rotation: 0, duration: .4, transformOrigin: TOP }, S + 3.6);
    fc(man, -1, MF, S + 4.3);
    talk(man, '3a', false); bubble(w, 'Away from the glass.', 560, 520, '3a', { size: 44, bg: '#1e2028', fill: '#d8dce6', stroke: '#6a7080' });
    tl.to(man.armL, { rotation: 40, duration: .4, transformOrigin: TOP }, L('3a'));
    // Julian thrashes, Kevin covers his mouth
    tl.fromTo(jul.root, { rotation: -10 }, { rotation: 10, duration: .12, yoyo: true, repeat: 21, transformOrigin: '50% 100%', immediateRender: false }, L('3b') - .4);
    talk(jul, '3b', true); bubble(w, 'Out! OUT!', 300, 860, '3b', { size: 60, fill: '#ef4444' });
    tl.to(kev.armR, { rotation: -95, duration: .2, transformOrigin: TOP }, L('3c') - .2);
    talk(kev, '3c', false); bubble(w, 'Shh—please, shh!', 560, 700, '3c', { size: 48 });
    tl.set(jul.root, { rotation: 0 }, E('3c') + .2);
    // slow footsteps cross the porch (shadow passes behind the curtain)
    const sh = html(w, `<g clip-path="url(#${r.cid})"><g class="fs"><ellipse cx="0" cy="0" rx="50" ry="150" fill="#05060a" opacity=".55"/><circle cx="0" cy="-170" r="40" fill="#05060a" opacity=".55"/></g></g>`).firstChild.firstChild;
    tl.fromTo(sh, { x: 20, y: 1000 }, { x: 450, y: 1000, duration: 5.5, ease: 'none', immediateRender: false }, S + 12);
    for (let i = 0; i < 6; i++) thud(w, 'step', 160 + i * 40, 1200, S + 12.3 + i * .9, { size: 38, fill: '#8a90a0', hold: .4 });
    // three soft knocks... pause... three more
    [0, .45, .9, 3.4, 3.85, 4.3].forEach((d, i) => { thud(w, 'knock', 700, 820 + (i % 3) * 60, S + 19 + d, { size: 50, hold: .5 }); shake(r.bolt.parentNode, S + 19 + d, 2, .15); });
    scare(kev, S + 19);
    // the woman behind the sheer curtain
    const ws = html(w, `<g clip-path="url(#${r.cid})"></g>`).firstChild;
    const wo = mk('woman', ws, 230, 1190, { scale: 1.4, dir: 1, shadow: false });
    const cw = r.curtain.parentNode; w.insertBefore(ws, cw); w.insertBefore(sh.parentNode.parentNode, cw);
    tl.set(wo.pos, { opacity: 0 }, 0).to(wo.pos, { opacity: 1, duration: 1.4 }, S + 24.5);
    tl.to(headOf(wo), { rotation: 34, duration: 3, ease: 'sine.inOut' }, S + 25.5);
    tl.to(r.curtain, { opacity: .55, duration: 1.4 }, S + 24.5);
    fc(jul, -1, JF, S + 25); fc(kev, -1, KF, S + 25);
    talk(wo, '3d', false); bubble(w, "Kevin. You left the back\ngate open. Your mom's crying.", 450, 470, '3d', { size: 40, bg: '#f3ecf6', fill: '#5a2a6a', stroke: '#a983b8' });
    tl.to(r.curtain, { opacity: .82, duration: .6 }, S + 37.4);
  }

  /* ============ 4 — WRONG (86–108) ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const cam = html(sc, ''), w = html(cam, '');
    const r = room(w); tl.set(r.bolt, { x: 22 }, 0);
    const wo = mk('woman', html(w, `<g clip-path="url(#${r.cid})"></g>`).firstChild, 230, 1190, { scale: 1.4, dir: 1, shadow: false });
    w.insertBefore(wo.pos.parentNode.parentNode, r.curtain.parentNode); tl.set(r.curtain, { opacity: .55 }, 0);
    tl.set(headOf(wo), { rotation: 34 }, 0);
    const man = mk('man', w, 730, 1420, { scale: 1.6, dir: -1 });
    const kev = mk('kevin', w, 480, 1440, { scale: 1.45, dir: -1 }), jul = jul2(mk('julian', w, 320, 1450, { scale: .98, dir: -1 })); tl.set(kev.mS, { scaleY: -.7, transformOrigin: '50% 50%' }, 0);
    scare(kev, S); scare(jul, S); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S);
    tl.set(kev.armR, { rotation: -95, transformOrigin: TOP }, S);
    zoomTo(w, S, 3, 1, 1.28, 300, 1050, 'sine.inOut');
    // breath fog + braces glint
    for (let i = 0; i < 5; i++) { const f = html(w, '<circle r="14" fill="#e8eef6"/>').firstChild; tl.fromTo(f, { x: 440, y: 1130, opacity: .7, scale: .4 }, { x: 380 - i * 6, y: 1080 - i * 8, opacity: 0, scale: 1.6, duration: 1.4, ease: 'sine.out', immediateRender: false }, S + .8 + i * .9); }
    const gl = html(w, '<path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#fff" opacity="0"/>').firstChild;
    tl.fromTo(gl, { x: 452, y: 1155, opacity: 0, scale: .3 }, { opacity: 1, scale: 1.2, duration: .25, yoyo: true, repeat: 1, immediateRender: false }, S + 2.6);
    talk(kev, '4a', false); bubble(cam, "We don't have a gate.", 470, 760, '4a', { size: 42, fill: '#334' });
    // the smile widens until her gums show
    tl.set(wo.mS, { opacity: 0 }, E('4a') + .6).set(wo.pos.querySelector('.grin'), { opacity: 1, scaleX: .5, transformOrigin: '50% 30%' }, E('4a') + .6).to(wo.pos.querySelector('.grin'), { scaleX: 1.25, scaleY: 1.2, duration: 1.6, ease: 'power1.in' }, E('4a') + .6);
    zoomTo(w, E('4a') + .2, 2, 1.28, 1.5, 300, 1050, 'sine.inOut');
    bubble(cam, 'Then come show me. Bring the\nlittle one. He\'s tired of waiting.', 450, 600, '4b', { size: 38, bg: '#f3ecf6', fill: '#5a2a6a', stroke: '#a983b8' });
    zoomTo(w, E('4b') - .4, 1.2, 1.5, 1, 300, 1050, 'sine.inOut');
    // Julian, hypnotized, goes for the deadbolt
    calm(jul, L('4b') + 1); tl.set(jul.bWorry, { opacity: 0 }, L('4b') + 1).set(jul.bCalm, { opacity: 0 }, L('4b') + 1);
    tl.to(kev.armR, { rotation: 0, duration: .3, transformOrigin: TOP }, L('4b') + 3.4);
    fc(jul, 1, JF, L('4b') + 3.5);
    walk(jul, L('4b') + 3.6, 2.2, .3, 20); tl.to(jul.pos, { x: 590, duration: 2.2, ease: 'none' }, L('4b') + 3.6);
    tl.to(jul.pos, { x: 590, duration: .01 }, E('4b') + 1.6);
    tl.to(jul.armR, { rotation: -170, duration: .6, transformOrigin: TOP }, L('4c') - .4);
    talk(jul, '4c', false); bubble(cam, 'Mama.', 560, 900, '4c', { size: 52, fill: '#5a2a6a' });
    // Kevin yanks him back into the dark hall
    const yT = E('4c') + .25;
    fc(kev, 1, KF, yT - .2);
    tl.to(kev.armR, { rotation: -100, duration: .1, transformOrigin: TOP }, yT - .1);
    tl.to(jul.pos, { x: 330, duration: .35, ease: 'power3.out' }, yT).to(jul.armR, { rotation: 0, duration: .2, transformOrigin: TOP }, yT);
    fc(jul, -1, JF, yT); scare(jul, yT);
    tl.to(kev.pos, { x: 430, duration: .35, ease: 'power3.out' }, yT);
    talk(kev, '4d', true); bubble(cam, "That's not her.\nDon't look at her face!", 430, 640, '4d', { size: 46, fill: '#ef4444' });
    const dk = html(w, '<rect width="900" height="1600" fill="#000" opacity="0"/>').firstChild; tl.to(dk, { opacity: .35, duration: 1 }, yT + .3);
    blinks([kev], S + 1, S + 21);
  }

  /* ============ 5 — CLIFFHANGER (108–120) ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const w = html(sc, '');
    const r = room(w); tl.set(r.bolt, { x: 22 }, 0);
    html(w, '<rect width="900" height="1600" fill="#000" opacity=".35"/>');
    const man = mk('man', w, 700, 1420, { scale: 1.6, dir: -1 });
    const kev = mk('kevin', w, 430, 1440, { scale: 1.45, dir: 1 }); tl.set(kev.mS, { scaleY: -.7, transformOrigin: '50% 50%' }, 0);
    scare(kev, S); scare(man, S); tl.set(man.sweat, { opacity: 0 }, S);
    tl.set(kev.armR, { rotation: -100, transformOrigin: TOP }, S);
    tl.to(headOf(man), { rotation: -22, duration: 1.2, ease: 'sine.inOut' }, S + .6);
    tl.to(headOf(kev), { rotation: -14, duration: 1.2, ease: 'sine.inOut' }, S + 1);
    const scr = sfx(w, 'scrrrrrape...', 450, 520, S + 1.3, { size: 56, fill: '#9aa0b0', stroke: '#0b0d14', hold: 2.2 });
    thud(w, 'click.', 220, 760, S + 3.6, { size: 60 });
    tl.to(headOf(kev), { rotation: 18, duration: .5 }, S + 3.9);
    tl.to(kev.armR, { rotation: 10, duration: .4, transformOrigin: TOP }, S + 4.2);
    sfx(w, '...Julian?', 430, 900, S + 4.5, { size: 56, fill: '#dfe6ee', stroke: '#111', hold: .8 });
    // basement window
    const b = html(sc, ''); tl.set(b, { opacity: 0 }, 0).set(b, { opacity: 1 }, S + 5.6);
    html(b, `<rect width="900" height="1600" fill="#16161c"/>${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${i * 120} H900" stroke="#1f1f27" stroke-width="6"/>`).join('')}<rect y="1360" width="900" height="240" fill="#121214"/>`);
    html(b, `<rect x="300" y="770" width="300" height="170" fill="#0d1526" stroke="#3a3a44" stroke-width="16"/><rect x="300" y="770" width="300" height="170" fill="url(#glowC)" opacity=".18"/>`);
    const sash = html(b, `<rect x="300" y="770" width="300" height="170" fill="#28344a" opacity=".85" stroke="#4a4a54" stroke-width="10"/>`).firstChild;
    tl.set(sash, { y: 84 }, 0);
    html(b, `<g transform="translate(450,1380)"><rect x="-90" y="-150" width="180" height="20" fill="#5a3e2a"/><rect x="-80" y="-130" width="14" height="130" fill="#4a3220"/><rect x="66" y="-130" width="14" height="130" fill="#4a3220"/><rect x="-80" y="-330" width="14" height="190" fill="#4a3220"/><rect x="-80" y="-330" width="160" height="16" fill="#4a3220"/></g>`);
    const jul = jul2(mk('julian', b, 450, 1232, { scale: 1.3, dir: 1 }));
    tl.set(jul.armR, { rotation: -175, transformOrigin: TOP }, S + 5.5).set(jul.armL, { rotation: -150, transformOrigin: TOP }, S + 5.5);
    calm(jul, S); tl.set(jul.bCalm, { opacity: 0 }, S);
    tl.to(headOf(jul), { rotation: -8, duration: 1 }, S + 6);
    sfx(b, 'psst... psst...', 640, 600, S + 6.2, { size: 40, fill: '#9aa0b0', stroke: '#0b0d14', hold: 1.4 });
    talk(jul, '5a', false); bubble(b, 'Hi.', 300, 470, '5a', { size: 56, bg: '#1e2028', fill: '#d8dce6', stroke: '#6a7080', noTail: true });
    // pale fingers slide in
    const fg = html(b, `<g opacity="0">${[0, 1, 2, 3].map(i => `<path d="M${380 + i * 18} 760 q4 60 ${2 + i} ${100 + (i % 2) * 14}" stroke="#e8e4dc" stroke-width="15" stroke-linecap="round" fill="none"/>`).join('')}</g>`).firstChild;
    tl.set(fg, { opacity: 1 }, E('5a') + .6).fromTo(fg, { y: -150 }, { y: 0, duration: 1.2, ease: 'power1.in', immediateRender: false }, E('5a') + .6);
    scare(jul, E('5a') + 1.8);
    tl.set('#fade', { opacity: 1 }, S + 10.4);
    const tbc = html(sc, `<text x="450" y="800" text-anchor="middle" class="bang" font-size="78" fill="#d8dce6" opacity="0">TO BE CONTINUED...</text>`).firstChild;
    document.querySelector('#stage').appendChild(tbc);
    tl.to(tbc, { opacity: 1, duration: .5 }, S + 10.9);
  }
