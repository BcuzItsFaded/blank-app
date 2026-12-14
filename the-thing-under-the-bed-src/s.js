  /* ===================== NO ONE SLEEPS HERE — The Thing Under the Bed ===================== */
  const EM_HAIR = '<path d="M-47 -2 Q-56 -60 0 -60 Q56 -60 47 -2 Q30 -40 -6 -36 Q-34 -32 -47 -2Z" fill="#3a2418"/>';
  CAST.emily = person('#f1d2b8', '#8c9099', '#17171d', '#f1d2b8', EM_HAIR, { back: '<path d="M-50 -12 Q-60 46 -42 58 L42 58 Q60 46 50 -12Z" fill="#3a2418"/>', face: '<circle cx="-28" cy="18" r="6" fill="#ff9aa8" opacity=".25"/><circle cx="28" cy="18" r="6" fill="#ff9aa8" opacity=".25"/>' });
  const CR_EYES = '<ellipse cx="-17" cy="4" rx="11" ry="14" fill="#2a2a28" opacity=".5"/><ellipse cx="17" cy="4" rx="11" ry="14" fill="#2a2a28" opacity=".5"/><ellipse cx="-17" cy="5" rx="8" ry="11" fill="#030304"/><ellipse cx="17" cy="5" rx="8" ry="11" fill="#030304"/><circle cx="-15" cy="2" r="1.6" fill="#fff"/><circle cx="19" cy="2" r="1.6" fill="#fff"/>';
  CAST.creature = person('#e2e0d6', '#d8d5ca', '#cfccc0', '#e2e0d6', '<path d="M-30 -36 q4 -10 10 -4 M-4 -44 q2 -10 8 -2 M20 -38 q6 -8 10 2" stroke="#6a6a66" stroke-width="3" fill="none"/>', { eyes: CR_EYES, noBrows: true,
    mouth: '<path class="mS" d="M-12 24 H12" stroke="#4a4a46" stroke-width="3" stroke-linecap="round"/>', mO: { cx: 0, cy: 25, rx: 9, ry: 13 },
    bx: '<path d="M-8 -104 q4 10 0 22 M8 -104 q-4 10 0 22 M-18 -84 h36 M-18 -74 h36" stroke="#a9a69a" stroke-width="2.4" fill="none"/><path d="M14 -112 l10 4 -4 6Z" fill="#8a1018"/><path d="M19 -106 q2 14 -2 30" stroke="#a3121c" stroke-width="3.2" fill="none" stroke-linecap="round"/>' });
  const VIS_EYES = '<circle cx="-16" cy="4" r="9" fill="#f4f2ec"/><circle cx="16" cy="4" r="9" fill="#f4f2ec"/><circle cx="-16" cy="4" r="2.6" fill="#111"/><circle cx="16" cy="4" r="2.6" fill="#111"/>';
  CAST.visitor = person('#e9ddd2', '#ece6d8', '#ece6d8', '#e9ddd2', '<path d="M-46 -2 Q-54 -58 0 -58 Q54 -58 46 -2 Q34 -34 0 -34 Q-34 -34 -46 -2Z" fill="#a9a8a4"/>', { back: '<path d="M-48 -10 Q-64 70 -44 96 L44 96 Q64 70 48 -10Z" fill="#a9a8a4"/>', eyes: VIS_EYES, noBrows: true,
    mouth: '<path class="mS" d="M-14 20 Q0 28 14 20" stroke="#7a1020" stroke-width="3.5" fill="none" stroke-linecap="round"/>' + GRIN,
    bx: '<path d="M-30 -60 L-44 -6 Q0 6 44 -6 L30 -60Z" fill="#ece6d8"/><path d="M-36 -30 q8 4 16 0 M6 -22 q10 4 20 0" stroke="#c8c0ae" stroke-width="3" fill="none"/>' });
  CAST.tenant = person('#d6a684', '#2f6f6a', '#3a4152', '#222', hairP('#1e1612'));
  const NBG = 1290; // floor line where bed legs/feet stand
  const bedroom = (w, id, mode = 'night') => {
    const day = mode === 'day';
    const wallA = day ? '#c9c2b2' : '#1d2433', wallB = day ? '#ddd5c2' : '#2a3246';
    html(w, `<defs>${GL(id, wallA, wallB)}<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day ? '#fff6d8' : '#cfe0ff'}" stop-opacity="${day ? .55 : .3}"/><stop offset="1" stop-color="${day ? '#fff6d8' : '#cfe0ff'}" stop-opacity="0"/></linearGradient></defs>
      <rect width="900" height="1600" fill="url(#${id})"/>
      <rect y="1150" width="900" height="450" fill="${day ? '#9a6a42' : '#2a1d16'}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 ${1190 + i * 70} H900" stroke="${day ? '#7a5030' : '#1a120d'}" stroke-width="4"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 110 + (i % 2) * 40} ${1190 + (i % 6) * 70} v70" stroke="${day ? '#7a5030' : '#1a120d'}" stroke-width="3"/>`).join('')}
      <rect y="1140" width="900" height="16" fill="${day ? '#e8e2d4' : '#3a4256'}"/>
      <g transform="translate(500,330)"><rect width="300" height="380" fill="${day ? '#bfe2ff' : '#0a1222'}" stroke="${day ? '#f4f0e6' : '#8a93a8'}" stroke-width="14"/>${day ? '<circle cx="230" cy="90" r="70" fill="#fff8d0" opacity=".8"/>' : '<circle cx="210" cy="90" r="38" fill="#e8eef6"/><circle cx="210" cy="90" r="120" fill="url(#glowC)" opacity=".3"/>'}<path d="M150 0 V380 M0 190 H300" stroke="${day ? '#f4f0e6' : '#8a93a8'}" stroke-width="9"/><rect x="-26" y="-22" width="352" height="18" fill="#3a3030"/><path d="M-20 -6 Q-10 200 -30 400 L30 400 Q10 200 20 -6Z M320 -6 Q310 200 330 400 L270 400 Q290 200 280 -6Z" fill="${day ? '#7a8aa8' : '#202a40'}"/></g>
      <path d="M520 710 L780 710 L900 1240 L330 1240Z" fill="url(#${id}m)"/>
      <rect x="50" y="560" width="230" height="590" fill="#000" opacity=".5"/>`);
    // door: frame + leaf (leaf hinges on the left edge)
    const door = html(w, `<g><rect x="40" y="548" width="250" height="600" fill="none" stroke="${day ? '#efe9dc' : '#9aa2b4'}" stroke-width="14"/><g class="leaf"><rect x="50" y="556" width="232" height="590" fill="${day ? '#f4f1ea' : '#c2c8d4'}"/><rect x="76" y="590" width="180" height="230" fill="none" stroke="${day ? '#ddd8cc' : '#a4abba'}" stroke-width="6"/><rect x="76" y="860" width="180" height="250" fill="none" stroke="${day ? '#ddd8cc' : '#a4abba'}" stroke-width="6"/><g class="knob" transform="translate(252,870)"><circle r="14" fill="#c8a85a" stroke="#6a5420" stroke-width="3"/><rect x="-3" y="-12" width="6" height="24" fill="#6a5420" opacity=".6"/></g></g></g>`).firstChild;
    // bedside table + clock
    html(w, `<g transform="translate(300,1010)"><rect width="110" height="20" fill="#4a3022"/><rect x="6" y="20" width="98" height="200" fill="#3a241a"/><rect x="16" y="40" width="78" height="70" fill="#2e1c14"/><circle cx="55" cy="75" r="5" fill="#a88a5a"/><rect x="6" y="220" width="12" height="60" fill="#2a1a12"/><rect x="92" y="220" width="12" height="60" fill="#2a1a12"/>
      <rect x="18" y="-46" width="74" height="46" rx="8" fill="#111"/><text x="55" y="-14" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="26" fill="#ff3030" class="clk">${day ? '7:42' : '3:17'}</text></g>`);
    // bed: under-dark, legs, frame, mattress, bedding, headboard (right)
    const under = html(w, `<g><rect x="440" y="1110" width="430" height="180" fill="#020203"/><ellipse cx="655" cy="1292" rx="230" ry="14" fill="#000" opacity=".6"/></g>`).firstChild;
    html(w, `<rect x="440" y="1110" width="18" height="180" fill="#2a1a12"/><rect x="852" y="1110" width="18" height="180" fill="#2a1a12"/><rect x="430" y="1080" width="450" height="34" fill="#4a3022" stroke="#24150e" stroke-width="5"/><rect x="840" y="820" width="46" height="470" rx="10" fill="#4a3022" stroke="#24150e" stroke-width="5"/><rect x="436" y="1010" width="420" height="74" rx="14" fill="#e8e6e0"/>`);
    return { door, leaf: door.querySelector('.leaf'), knob: door.querySelector('.knob'), under };
  };
  const bedding = (w, y0 = 985, x0 = 420) => html(w, `<g><path d="M${x0} ${y0 + 20} Q${x0 - 10} ${y0} ${x0 + 30} ${y0 - 6} L840 ${y0 - 14} L862 ${y0 + 20} L862 1120 L${x0 + 6} 1120 Q${x0 - 8} 1100 ${x0} ${y0 + 20}Z" fill="#1e3466" stroke="#0e1a36" stroke-width="5"/><path d="M${x0 + 40} ${y0 + 40} Q600 ${y0 + 60} 840 ${y0 + 30} M${x0 + 30} 1080 Q620 1100 850 1076" stroke="#152650" stroke-width="5" fill="none"/></g>`).firstChild;
  const pillow = (w) => html(w, `<rect x="740" y="960" width="110" height="52" rx="22" fill="#2a4078" stroke="#0e1a36" stroke-width="4"/>`).firstChild;
  const caption = (ov, text, key, y = 230, o = {}) => {
    const lines = text.split('\n'), size = o.size || 46, g = html(ov, `<g opacity="0">${lines.map((l, i) => `<text x="450" y="${y + i * size * 1.25}" text-anchor="middle" class="bang" font-size="${size}" fill="${o.fill || '#f2efe8'}" stroke="#000" stroke-width="8" paint-order="stroke" letter-spacing="1">${esc(l)}</text>`).join('')}</g>`).firstChild;
    const t0 = o.t ?? L(key), t1 = o.t1 ?? E(key) + .5; tl.to(g, { opacity: 1, duration: .35 }, t0 - .1).to(g, { opacity: 0, duration: .4 }, t1); return g;
  };
  const vig = (ov, a = .85, id = 'nv' + Math.floor(rnd(0, 1e6))) => html(ov, `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="72%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a}"/></radialGradient></defs><rect width="900" height="1600" fill="url(#${id})" pointer-events="none"/>`).firstChild;
  const eyesShut = (c, t, t1) => { const g = html(headOf(c), `<g opacity="0"><path d="M-23 6 Q-16 12 -9 6 M9 6 Q16 12 23 6" stroke="#1b1b1b" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`).firstChild; tl.set(g, { opacity: 1 }, t).set(c.eyes, { opacity: 0 }, t); if (t1 !== undefined) tl.set(g, { opacity: 0 }, t1).set(c.eyes, { opacity: 1 }, t1); return g; };
  const PHONE = '<g transform="translate(2,50)"><rect x="-10" y="-16" width="20" height="32" rx="4" fill="#1a1a1e" stroke="#444" stroke-width="2"/><circle cx="0" cy="12" r="3" fill="#fffbe0"/></g>';
  const tremble = (el, t, d, a = 2.5) => tl.fromTo(el, { x: -a }, { x: a, duration: .05, yoyo: true, repeat: Math.max(1, Math.round(d / .05)), ease: 'none', immediateRender: false }, t).to(el, { x: 0, duration: .05 }, t + d);
  // big creature face (for the lunge) centered at 0,0
  const CRFACE = `<g><path d="M-250 -280 Q0 -380 250 -280 Q330 0 220 260 Q0 400 -220 260 Q-330 0 -250 -280Z" fill="#e2e0d6" stroke="#8a887e" stroke-width="10"/><path d="M-120 -250 q10 -40 40 -10 M10 -290 q10 -40 40 0 M120 -250 q20 -30 40 10" stroke="#5a5a56" stroke-width="7" fill="none"/>
    <ellipse cx="-100" cy="-30" rx="78" ry="96" fill="#55554e" opacity=".55"/><ellipse cx="100" cy="-30" rx="78" ry="96" fill="#55554e" opacity=".55"/><ellipse cx="-100" cy="-24" rx="58" ry="78" fill="#020203"/><ellipse cx="100" cy="-24" rx="58" ry="78" fill="#020203"/><circle cx="-88" cy="-44" r="8" fill="#fff"/><circle cx="112" cy="-44" r="8" fill="#fff"/>
    <path d="M-20 70 l20 -30 20 30" stroke="#a6a498" stroke-width="7" fill="none"/><ellipse cx="0" cy="190" rx="110" ry="80" fill="#140608"/><path d="M-92 160 l14 34 14 -36 14 38 14 -38 14 38 14 -38 14 38 14 -38 14 36" stroke="#d8d4c4" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M-200 100 q30 20 40 80 M200 100 q-30 20 -40 80" stroke="#bcb8ac" stroke-width="5" fill="none"/></g>`;
  const HAND = (s = 1) => `<g transform="scale(${s})"><path d="M0 0 Q-10 -30 -6 -80" stroke="#8a887e" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M0 0 Q-10 -30 -6 -80" stroke="#e2e0d6" stroke-width="24" fill="none" stroke-linecap="round"/>${[-24, -8, 8, 24].map((dx, i) => `<path d="M${dx * .5} -76 Q${dx} -130 ${dx * 1.6} ${-150 - (i % 2) * 20} q6 14 ${dx > 0 ? 10 : -10} 30" stroke="#8a887e" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M${dx * .5} -76 Q${dx} -130 ${dx * 1.6} ${-150 - (i % 2) * 20} q6 14 ${dx > 0 ? 10 : -10} 30" stroke="#e2e0d6" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  const EMS = 1.55, CRS = 1.5;
  const zoomN = (g, t, d, s0, s1, ox, oy, ease = 'power2.inOut') => tl.fromTo(g, { scale: s0, svgOrigin: `${ox} ${oy}`, smoothOrigin: false }, { scale: s1, svgOrigin: `${ox} ${oy}`, smoothOrigin: false, duration: d, ease, immediateRender: false }, t);

  /* ============ 1 — THE BREATHING (0–8) ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb1'); pillow(w);
    const em = mk('emily', w, 470, 1012, { scale: EMS, dir: 1, shadow: false }); tl.set(em.root, { rotation: 90, transformOrigin: '50% 100%' }, 0);
    tl.set(em.pos, { x: 440, y: 965 }, 0);
    bedding(w, 975, 400);
    eyesShut(em, 0, 3.0); scare(em, 4.4); tl.set(em.sweat, { opacity: 0 }, 4.4);
    tl.fromTo(em.bob, { y: 0 }, { y: -3, duration: 1.3, yoyo: true, repeat: 6, ease: 'sine.inOut', immediateRender: false }, 0);
    // breathing under the bed: darkness swells
    const br = html(w, `<g opacity="0"><ellipse cx="650" cy="1200" rx="160" ry="50" fill="#16161c"/></g>`).firstChild;
    tl.fromTo(br, { opacity: 0, scale: .9, svgOrigin: '650 1200' }, { opacity: .9, scale: 1.08, svgOrigin: '650 1200', duration: .9, yoyo: true, repeat: 8, ease: 'sine.inOut', immediateRender: false }, .4);
    ['hhhhh...', 'hhhhHHH...', 'hhhhHHHH...'].forEach((t, i) => sfx(ov, t, [640, 560, 700][i], [1250, 1330, 1400][i], .8 + i * 2.3, { size: 44 + i * 8, fill: '#9aa0ae', stroke: '#050508', hold: 1.6, rot: i % 2 ? 4 : -4 }));
    // camera: extreme close-up on her eye, slowly pulling back
    const eyeX = 440 + 152 * 1.12 * EMS * 1, eyeY = 965 - 4;
    zoomN(cam, 0, 7.6, 4.2, 1.0, 712, 930, 'sine.inOut');
    vig(ov, .9);
    caption(ov, "The breathing underneath\nEmily's bed wasn't hers.", '1a', 210);
    caption(ov, "And tonight, it was\ngetting louder.", '1b', 210);
    tl.to('#fade', { opacity: 1, duration: .35 }, 7.7).to('#fade', { opacity: 0, duration: .3 }, 8.1);
  }

  /* ============ 2 — THE SCRATCHING (8–20) ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    bedroom(w, 'nb2'); pillow(w);
    const em = mk('emily', w, 620, 1040, { scale: EMS, dir: -1, shadow: false });
    bedding(w, 1000, 400);
    scare(em, S); tl.set(em.sweat, { opacity: 0 }, S);
    tl.fromTo(em.root, { rotation: -80, transformOrigin: '50% 100%' }, { rotation: 0, transformOrigin: '50% 100%', duration: .9, ease: 'power2.out', immediateRender: false }, S + .4);
    blinks([em], S + 1.4, S + 11);
    // scratching
    for (let i = 0; i < 9; i++) sfx(ov, i % 3 ? 'skrtch' : 'SKRRTCH', 520 + (i % 3) * 120, 1240 + (i % 2) * 70, S + 1.4 + i * .2, { size: 40 + (i % 3) * 8, fill: '#c9b8a0', stroke: '#140c06', hold: .3, rot: rnd(-10, 10) });
    const scr = html(w, `<g opacity="0">${[0, 1, 2, 3].map(i => `<path d="M${560 + i * 22} 1270 l40 -6" stroke="#8a6a4a" stroke-width="3"/>`).join('')}</g>`).firstChild; tl.to(scr, { opacity: 1, duration: 1.6 }, S + 1.4);
    tl.to(headOf(em), { rotation: 14, duration: .4, transformOrigin: '50% 90%' }, S + 2.2);
    talk(em, '2a'); scare(em, E('2a') + .05); tl.set(em.sweat, { opacity: .9 }, E('2a') + 1); bubble(ov, 'Hello?', 640, 560, '2a', { size: 50, fill: '#1b1230' });
    // silence... then the voice
    tl.to(headOf(em), { rotation: 22, duration: 2.6, ease: 'sine.inOut', transformOrigin: '50% 90%' }, E('2a') + .4);
    tremble(em.bob, E('2a') + 1, 3, 1.4);
    bubble(ov, "Don't look.", 600, 1380, '2b', { size: 48, fill: '#d8d4c8', bg: '#0a0a0c', stroke: '#5a5a56', noTail: true });
    zoomN(cam, S + 1.0, 10.5, 1.0, 1.9, 600, 1130, 'sine.inOut');
    vig(ov, .9);
    tl.to('#fade', { opacity: 1, duration: .35 }, 19.6).to('#fade', { opacity: 0, duration: .3 }, 20.05);
  }

  /* ============ 3 — UNDERNEATH (20–32) ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    bedroom(w, 'nb3'); pillow(w);
    const em = mk('emily', w, 470, 1040, { scale: EMS, dir: -1, shadow: false, hold: PHONE });
    bedding(w, 1000, 400); tl.set(em.sweat, { opacity: .9 }, S); scare(em, S);
    tl.to(em.armR, { rotation: -60, duration: .4, transformOrigin: TOP }, S + .6);
    const beamA = html(w, `<g opacity="0"><path d="M0 0 L-360 -120 L-360 120Z" fill="#fffbe0" opacity=".25"/></g>`).firstChild;
    sfx(ov, 'tik', 380, 900, S + 1.0, { size: 40, fill: '#fff', stroke: '#000', hold: .3 });
    // lean over the edge
    tl.to(em.root, { rotation: 70, duration: 3.6, ease: 'sine.inOut', transformOrigin: '50% 100%' }, S + 1.6);
    tl.to(em.pos, { x: 520, duration: 3.6, ease: 'sine.inOut' }, S + 1.6);
    caption(ov, 'She should have listened.', '3a', 220, { size: 52 });
    vig(ov, .9);
    // POV: under the bed
    const pov = html(sc, `<g opacity="0"><rect width="900" height="1600" fill="#000"/><rect y="1150" width="900" height="450" fill="#0c0806"/>${[0, 1, 2].map(i => `<path d="M0 ${1250 + i * 110} H900" stroke="#060403" stroke-width="5"/>`).join('')}</g>`).firstChild;
    const cone = html(pov, `<g><defs><radialGradient id="nbc" cx="0" cy="0" r="340" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6d0" stop-opacity=".42"/><stop offset=".6" stop-color="#fff6d0" stop-opacity=".12"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="0" rx="340" ry="230" fill="url(#nbc)"/></g>`).firstChild;
    const dust = html(pov, ''); for (let i = 0; i < 24; i++) { const m = html(dust, `<circle r="${rnd(1.5, 3.5)}" fill="#e8dcc0" opacity="${rnd(.2, .6)}"/>`).firstChild; gsap.set(m, { x: rnd(150, 750), y: rnd(900, 1400) }); tl.to(m, { x: '+=' + rnd(-40, 40), y: '+=' + rnd(-30, 30), duration: 5, ease: 'sine.inOut' }, S + 6); }
    const pT = S + 5.6; tl.to(pov, { opacity: 1, duration: .5 }, pT);
    tl.fromTo(cone, { x: 200, y: 1150 }, { keyframes: { x: [200, 650, 380, 520, 450], y: [1150, 1100, 1240, 1150, 1160] }, duration: 5.4, ease: 'sine.inOut', immediateRender: false }, pT + .3);
    sfx(pov, 'hh... hh...', 450, 560, pT + 2.4, { size: 44, fill: '#c8ccd6', stroke: '#000', hold: 1.6 });
  }

  /* ============ 4 — THE CREATURE (32–40) — JUMP SCARE #1 ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#000"/><rect y="1150" width="900" height="450" fill="#0c0806"/>`);
    const cone = html(w, `<ellipse cx="450" cy="1160" rx="340" ry="230" fill="url(#nbc)"/>`).firstChild;
    const face = html(w, `<g opacity="0"><g transform="translate(450,1050)">${CRFACE}</g></g>`).firstChild;
    const jT = S + 1.2;
    tl.set(face, { opacity: 1 }, jT); tl.fromTo(face, { scale: .25, svgOrigin: '450 1050' }, { scale: 1.9, svgOrigin: '450 1050', duration: .22, ease: 'power4.in', immediateRender: false }, jT);
    tl.to(face, { scale: 2.05, svgOrigin: '450 1050', duration: 1.2, ease: 'none' }, jT + .22);
    flash4(ov, jT + .2, .85, '#fff', .3); shake(cam, jT + .2, 40, .7);
    sfx(ov, 'AAAAAHH!!', 450, 260, jT + .3, { size: 110, fill: '#ff4a4a', stroke: '#1a0000', hold: 1.0, rot: -5 });
    // cut: low floor shot — phone drops, skeletal hand grabs the mattress edge
    const fl = html(sc, `<g opacity="0"></g>`).firstChild, cT = jT + 1.5;
    const fw = html(fl, ''); bedroom(fw, 'nb4'); bedding(fw, 1000, 400); tl.set(fw, { scale: 1.5, svgOrigin: '600 1300' }, 0);
    const phone = html(fw, `<g><rect x="-14" y="-24" width="28" height="48" rx="6" fill="#1a1a1e" stroke="#555" stroke-width="3"/><circle cx="0" cy="16" r="4" fill="#fffbe0"/></g>`).firstChild;
    const pbeam = html(fw, `<path d="M0 0 L340 -60 L340 60Z" fill="#fffbe0" opacity="0"/>`).firstChild;
    tl.set(fl, { opacity: 1 }, cT);
    tl.fromTo(phone, { x: 470, y: 960, rotation: 0 }, { x: 420, y: 1280, rotation: 290, duration: .45, ease: 'power2.in', immediateRender: false }, cT);
    tl.set(pbeam, { x: 420, y: 1280, opacity: .35 }, cT + .45); sfx(ov, 'CLACK', 400, 1180, cT + .45, { size: 54, fill: '#ddd', stroke: '#000', hold: .4 });
    const hand = html(fw, `<g opacity="0"><g transform="translate(610,1150)">${HAND(1)}</g></g>`).firstChild;
    tl.set(hand, { opacity: 1 }, cT + .7); tl.fromTo(hand, { y: 160 }, { y: 0, duration: .25, ease: 'power3.out', immediateRender: false }, cT + .7);
    tl.fromTo(hand, { scaleY: 1, svgOrigin: '610 1150' }, { scaleY: .9, svgOrigin: '610 1150', duration: .06, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, cT + 1.0);
    shake(fw, cT + .7, 10, .3);
    bubble(ov, 'QUIET!', 450, 520, '4a', { size: 90, fill: '#e8e4d8', bg: '#0a0a0c', stroke: '#6a6a66', noTail: true }); shake(fl, L('4a'), 16, .5);
    vig(ov, .92);
  }

  /* ============ 5 — THE WARNING (40–55) ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb5'); pillow(w); bedding(w, 1000, 400);
    const em = mk('emily', w, 780, 1040, { scale: EMS * .95, dir: -1, shadow: false }); scare(em, S);
    tl.set(em.root, { rotation: 12, transformOrigin: '50% 100%' }, S); tremble(em.bob, S, 14, 1.2);
    const cr = mk('creature', w, 740, 1300, { scale: CRS, dir: -1 }); tl.set(cr.root, { rotation: -78, transformOrigin: '50% 100%' }, S);
    const crw = cr.pos; tl.fromTo(crw, { x: 760 }, { x: 330, duration: 4.4, ease: 'sine.inOut', immediateRender: false }, S + .4); crawl(cr, S + .4, 4.4);
    tremble(cr.root, S + .4, 14, 2.5);
    // blood streak trickles
    const drip = html(w, `<g opacity="0"><circle r="4" fill="#a3121c"/></g>`).firstChild;
    for (let i = 0; i < 4; i++) { const d2 = html(w, `<circle r="3.5" fill="#a3121c" opacity="0"/>`).firstChild; tl.fromTo(d2, { x: 520 - i * 60, y: 1160, opacity: .9 }, { y: 1292, opacity: .7, duration: .6, ease: 'power1.in', immediateRender: false }, S + 1.4 + i * 1.0); }
    tl.to(cr.root, { rotation: -30, duration: 1.0, ease: 'power2.out', transformOrigin: '50% 100%' }, S + 4.9);
    rest(cr, S + 4.9);
    zoomN(cam, S + 3.2, 2.2, 1.0, 1.35, 450, 1150, 'sine.inOut');
    talk(cr, '5a'); bubble(ov, "It'll hear you.", 360, 680, '5a', { size: 48, fill: '#e0dcd0', bg: '#0a0a0c', stroke: '#6a6a66' });
    talk(em, '5b'); bubble(ov, 'What will?', 640, 620, '5b', { size: 46, fill: '#1b1230' });
    // slowly turns toward the door
    const tT = E('5b') + .6; tl.to(headOf(cr), { rotation: -18, duration: 2.0, ease: 'sine.inOut', transformOrigin: '50% 90%' }, tT);
    zoomN(cam, tT, 5.0, 1.35, 1.6, 160, 900, 'sine.inOut');
    sfx(ov, 'creak...', 220, 1380, S + 2.6, { size: 42, fill: '#bca88a', stroke: '#140c06', hold: 1.0 }); sfx(ov, 'creak...', 700, 1420, S + 9.5, { size: 42, fill: '#bca88a', stroke: '#140c06', hold: 1.0 });
    vig(ov, .9);
  }

  /* ============ 6 — THREE KNOCKS (55–68) ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb6'); pillow(w); bedding(w, 1000, 400);
    const em = mk('emily', w, 760, 1040, { scale: EMS * .95, dir: -1, shadow: false }); scare(em, S);
    const cr = mk('creature', w, 420, 1300, { scale: CRS, dir: -1 }); tl.set(cr.root, { rotation: -30, transformOrigin: '50% 100%' }, S); tremble(cr.root, S, 13, 2);
    const kn = [S + .8, S + 1.9, S + 3.0];
    kn.forEach((t, i) => { shake(B.leaf, t, 5, .2); sfx(ov, 'KNOCK', 165, 700 + i * 120, t, { size: 64, fill: '#e8e4d8', stroke: '#000', hold: .6, rot: i % 2 ? 6 : -6 }); });
    // alternate: door CU / Emily CU
    tl.set(cam, { scale: 1.8, svgOrigin: '165 850', smoothOrigin: false }, S);
    tl.set(cam, { scale: 2.2, svgOrigin: '740 820', smoothOrigin: false }, S + 3.6);
    tl.set(cam, { scale: 1.8, svgOrigin: '165 850', smoothOrigin: false }, L('6a') - .2);
    bubble(ov, "Emily? It's Mom.", 450, 380, '6a', { size: 50, fill: '#f2d0d0', bg: '#1a0a0e', stroke: '#8a2a3a', noTail: true });
    const sT = E('6a') + .3; tl.set(cam, { scale: 2.2, svgOrigin: '740 820', smoothOrigin: false }, sT);
    tl.set(em.mO, { opacity: 0 }, sT);
    talk(em, '6b'); bubble(ov, "My mother's dead.", 450, 380, '6b', { size: 46, fill: '#1b1230' });
    zoomN(cam, sT, 2.5, 2.2, 2.6, 740, 820, 'sine.in');
    // creature covers its mouth
    const cT = E('6b') + .3; tl.set(cam, { scale: 1.6, svgOrigin: '420 1050', smoothOrigin: false }, cT);
    tl.to([cr.armR, cr.armL], { rotation: -150, duration: .25, transformOrigin: TOP }, cT + .2);
    tl.fromTo(cr.eyes, { scale: 1 }, { scale: 1.25, duration: .3, transformOrigin: '50% 50%', immediateRender: false }, cT + .3);
    vig(ov, .9);
  }

  /* ============ 7 — THE VISITOR (68–82) ============ */
  {
    const S = Sn(7), sc = $('#s7'); sceneIn(7, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb7'); pillow(w); bedding(w, 1000, 400);
    const dark = html(w, `<rect x="50" y="556" width="232" height="590" fill="#050506"/>`).firstChild; w.insertBefore(dark.parentNode, B.door.parentNode);
    const em = mk('emily', w, 760, 1040, { scale: EMS * .95, dir: -1, shadow: false }); scare(em, S);
    const cr = mk('creature', w, 420, 1300, { scale: CRS, dir: -1 }); tl.set(cr.root, { rotation: -30, transformOrigin: '50% 100%' }, S);
    tl.set([cr.armR, cr.armL], { rotation: -150, transformOrigin: TOP }, S);
    // knob CU, rotating
    tl.set(cam, { scale: 4.2, svgOrigin: '252 870', smoothOrigin: false }, S);
    tl.to(B.knob, { rotation: -70, duration: 2.4, ease: 'sine.inOut', svgOrigin: '252 870' }, S + .6);
    sfx(ov, 'click...', 450, 1200, S + 3.0, { size: 56, fill: '#d8d8d8', stroke: '#000', hold: .6 });
    bubble(ov, 'Sweetheart...\nlet me see your face.', 450, 300, '7a', { size: 46, fill: '#f2d0d0', bg: '#1a0a0e', stroke: '#8a2a3a', noTail: true });
    // slow reveal: door opens by itself
    const oT = E('7a') + .4; tl.to(cam, { scale: 1, duration: 2.2, ease: 'power2.inOut' }, oT);
    tl.to(B.leaf, { scaleX: .12, svgOrigin: '50 850', duration: 3.2, ease: 'sine.inOut' }, oT + .4);
    sfx(ov, 'eeeeeerrrk', 240, 520, oT + .5, { size: 50, fill: '#bca88a', stroke: '#140c06', hold: 2.4, rot: -3 });
    // creature scrambles back under the bed
    tl.set([cr.armR, cr.armL], { rotation: 0, transformOrigin: TOP }, oT + .6); tl.to(cr.root, { rotation: -80, duration: .3, transformOrigin: '50% 100%' }, oT + .6);
    tl.to(cr.pos, { x: 700, duration: 1.4, ease: 'power2.in' }, oT + .9); crawl(cr, oT + .9, 1.4); tl.to(cr.pos, { opacity: 0, duration: .3 }, oT + 2.1);
    // Emily backs to the wall
    tl.to(em.pos, { x: 830, duration: 1.4, ease: 'power2.out' }, oT + 1.4); tl.to(em.root, { rotation: 8, duration: 1.4, transformOrigin: '50% 100%' }, oT + 1.4); tremble(em.bob, oT + 2.9, 5, 1.6);
    tl.fromTo(w, { x: 0 }, { x: 3, duration: .08, yoyo: true, repeat: 30, ease: 'none', immediateRender: false }, oT + 3.4);
    vig(ov, .92);
  }

  /* ============ 8 — THAT'S NOT MOM (82–95) ============ */
  {
    const S = Sn(8), sc = $('#s8'); sceneIn(8, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb8'); pillow(w); bedding(w, 1000, 400);
    tl.set(B.leaf, { scaleX: .12, svgOrigin: '50 850' }, S);
    const dark = html(w, `<rect x="50" y="556" width="232" height="590" fill="#050506"/>`).firstChild; w.insertBefore(dark.parentNode, B.door.parentNode);
    const vis = mk('visitor', w, 175, 1146, { scale: 1.45, dir: 1, shadow: false }); w.insertBefore(vis.pos.parentNode, B.door.parentNode);
    const g = vis.pos.querySelector('.grin'); tl.set(g, { opacity: 1 }, S).set(vis.mS, { opacity: 0 }, S);
    tl.fromTo(g, { scaleX: 1, svgOrigin: '0 18' }, { scaleX: 1.45, svgOrigin: '0 18', duration: 3, ease: 'power1.in', immediateRender: false }, S + .8);
    const em = mk('emily', w, 830, 1040, { scale: EMS * .95, dir: -1, shadow: false }); scare(em, S); tl.set(em.root, { rotation: 8, transformOrigin: '50% 100%' }, S); tremble(em.bob, S, 6, 1.4);
    zoomN(cam, S, 6.4, 1.0, 2.6, 175, 760, 'sine.in');
    bubble(ov, 'Have you been feeding\nmy little pet?', 450, 260, '8a', { size: 46, fill: '#f2d0d0', bg: '#1a0a0e', stroke: '#8a2a3a', noTail: true });
    sfx(ov, 'sss...hhhh...', 220, 1380, S + 2, { size: 40, fill: '#a89aa8', stroke: '#000', hold: 2.2, rot: 3 });
    // Emily looks under the bed — quick cut: empty
    const lT = E('8a') + 1.0; tl.set(cam, { scale: 1.9, svgOrigin: '780 860', smoothOrigin: false }, lT);
    tl.to(headOf(em), { rotation: 28, duration: .4, transformOrigin: '50% 90%' }, lT + .2);
    const pov = html(sc, `<g opacity="0"><rect width="900" height="1600" fill="#000"/><rect y="1150" width="900" height="450" fill="#0c0806"/><ellipse cx="450" cy="1160" rx="340" ry="230" fill="url(#nbc)"/><path d="M420 1250 l40 -6 M440 1262 l40 -6 M460 1274 l40 -6" stroke="#5a3a24" stroke-width="3"/></g>`).firstChild;
    tl.set(pov, { opacity: 1 }, lT + 1.6); caption(ov, '...gone.', null, 1450, { t: lT + 2.2, t1: lT + 4.4, size: 40, fill: '#a8a8b0' }); tl.set(pov, { opacity: 0 }, Sn(9) - .3);
    vig(ov, .92);
  }

  /* ============ 9 — FOUND YOU (95–108) — JUMP SCARE #2 ============ */
  {
    const S = Sn(9), sc = $('#s9'); sceneIn(9, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb9'); pillow(w); bedding(w, 1000, 400); tl.set(B.leaf, { scaleX: .12, svgOrigin: '50 850' }, S);
    const dark = html(w, `<rect x="50" y="556" width="232" height="590" fill="#050506"/>`).firstChild; w.insertBefore(dark.parentNode, B.door.parentNode);
    const em = mk('emily', w, 760, 1040, { scale: EMS * .95, dir: -1, shadow: false }); scare(em, S);
    for (let i = 0; i < 7; i++) sfx(ov, i % 2 ? 'klk' : 'KLIK', 380 + (i % 3) * 140, 160 + (i % 2) * 80, S + .6 + i * .55, { size: 40 + (i % 3) * 6, fill: '#c8c0b0', stroke: '#000', hold: .35, rot: rnd(-8, 8) });
    zoomN(cam, S, 5.6, 1.6, 1.6, 760, 820);
    tl.to(headOf(em), { rotation: -28, duration: 3.0, ease: 'sine.inOut', transformOrigin: '50% 90%' }, S + 2.4);
    tl.to(cam, { svgOrigin: '760 640', smoothOrigin: false, duration: 3.4, ease: 'sine.inOut' }, S + 2.6);
    // the woman, upside down from the ceiling
    const hang = html(w, '<g></g>').firstChild, hf = html(hang, '<g transform="translate(745,240) scale(1,-1)"></g>').firstChild;
    const vis = mk('visitor', hf, 0, 0, { scale: 1.55, dir: -1, shadow: false });
    const g = vis.pos.querySelector('.grin'); tl.set(g, { opacity: 1, scaleX: 1.45, svgOrigin: '0 18' }, S).set(vis.mS, { opacity: 0 }, S);
    tl.set(hang, { y: -620 }, S);
    const fT = L('9a') - .6; tl.to(hang, { y: 0, duration: .25, ease: 'power3.in' }, fT);
    tl.set(cam, { scale: 2.2, svgOrigin: '745 640', smoothOrigin: false }, fT + .25);
    tl.fromTo(hang, { rotation: -5, svgOrigin: '745 240' }, { rotation: 5, svgOrigin: '745 240', duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, fT + .3);
    bubble(ov, 'Found you.', 450, 1250, '9a', { size: 64, fill: '#ff5a5a', bg: '#0a0003', stroke: '#8a1020', noTail: true });
    const jT = E('9a') + .1; flash4(ov, jT, .9, '#fff', .2); shake(cam, jT, 50, .45); tl.to(cam, { scale: 4.2, duration: .2, ease: 'power4.in' }, jT);
    sfx(ov, 'AAAAHH!!', 450, 800, jT + .05, { size: 120, fill: '#ff3a3a', stroke: '#000', hold: .35, rot: -4 });
    const bk = blk(ov, 0); tl.set(bk, { opacity: 1 }, jT + .45);
  }

  /* ============ 10 — THE REPLACEMENT (108–120) ============ */
  {
    const S = Sn(10), sc = $('#s10'); sceneIn(10, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const B = bedroom(w, 'nb10', 'day'); pillow(w);
    html(w, `<path d="M436 1010 L856 1010 L856 1110 L436 1110Z" fill="#e8e6e0"/><rect x="430" y="996" width="430" height="20" rx="8" fill="#d8d4ca"/>`);
    tl.set(B.leaf, { scaleX: .12, svgOrigin: '50 850' }, S);
    const sun = html(w, `<path d="M520 710 L800 710 L900 1240 L300 1240Z" fill="#fff4c0" opacity=".25"/>`).firstChild;
    for (let i = 0; i < 18; i++) { const m = html(w, `<circle r="${rnd(1.5, 3)}" fill="#fff8d8" opacity="${rnd(.3, .8)}"/>`).firstChild; tl.fromTo(m, { x: rnd(450, 820), y: rnd(760, 1200) }, { x: '+=' + rnd(-30, 30), y: '-=' + rnd(20, 60), duration: 8, ease: 'sine.inOut', immediateRender: false }, S); }
    sfx(ov, 'tweet', 650, 280, S + .6, { size: 40, fill: '#fff', stroke: '#4a78c8', hold: 1 }); sfx(ov, 'chirp', 740, 400, S + 2.0, { size: 36, fill: '#fff', stroke: '#4a78c8', hold: 1 });
    const tn = mk('tenant', w, -80, 1300, { scale: 1.45, dir: 1, hold: '<g transform="translate(0,54)"><rect x="-26" y="0" width="52" height="70" rx="8" fill="#7a3a2a" stroke="#3a1a10" stroke-width="4"/><rect x="-10" y="-10" width="20" height="12" rx="4" fill="none" stroke="#3a1a10" stroke-width="4"/></g>' });
    tl.to(tn.pos, { x: 300, duration: 2.6, ease: 'none' }, S + .6); walk(tn, S + .6, 2.6); rest(tn, S + 3.2); blinks([tn], S + 3.2, S + 8);
    // trembling fingers from under the bed
    const hand = html(w, `<g opacity="0"><g transform="translate(470,1290) rotate(-90)">${HAND(.55).replace(/#e2e0d6/g, '#f1d2b8').replace(/#8a887e/g, '#8a6a52')}</g></g>`).firstChild;
    const hT = S + 3.6; tl.set(hand, { opacity: 1 }, hT); tl.fromTo(hand, { x: 60 }, { x: 0, duration: 1.2, ease: 'sine.out', immediateRender: false }, hT); tremble(hand, hT + 1.2, 3.6, 2);
    zoomN(cam, hT, 2.4, 1.0, 2.2, 430, 1220, 'sine.inOut');
    bubble(ov, 'Whatever you do...\ndon\'t open the door.', 450, 1380, '10a', { size: 44, fill: '#e0d8d0', bg: '#0a0a0c', stroke: '#5a5a56', noTail: true });
    const endT = E('10a') + .9, bk = blk(ov, 0); tl.set(bk, { opacity: 1 }, endT);
    const ttl = html(ov, `<g opacity="0"><text x="450" y="760" text-anchor="middle" class="bang" font-size="92" fill="#e8e4dc" letter-spacing="3">NO ONE</text><text x="450" y="880" text-anchor="middle" class="bang" font-size="92" fill="#c0181e" letter-spacing="3">SLEEPS HERE</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .8 }, endT + .5);
    [0, 1, 2].forEach(i => { sfx(ov, 'knock', 300 + i * 150, 1100, endT + 1.6 + i * .7, { size: 44, fill: '#9a9aa2', stroke: '#000', hold: 1.6 - i * .7 + .8 }); });
  }
