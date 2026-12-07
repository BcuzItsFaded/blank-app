
  /* ============ 3 — THE OTHER JULIAN (45–70) ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, ''); tl.set(cam, { scale: 1.2, svgOrigin: '450 1500' }, 0);
    html(w, `<defs>${GL('wp3', '#2c2733', '#1b1822')}<clipPath id="pk3"><rect x="640" y="600" width="210" height="550"/></clipPath></defs><rect width="900" height="1600" fill="url(#wp3)"/><path d="M0 0 V1150 M110 0 V1150 M220 0 V1150 M330 0 V1150 M440 0 V1150 M550 0 V1150 M660 0 V1150 M770 0 V1150" stroke="#332e3c" stroke-width="26" opacity=".5"/><rect y="1110" width="900" height="40" fill="#1a1416"/><rect y="1150" width="900" height="450" fill="#33261f"/><path d="M0 1240 H900 M0 1350 H900 M0 1480 H900" stroke="#271c15" stroke-width="5"/><ellipse cx="400" cy="1420" rx="300" ry="60" fill="#4a2a34" opacity=".6"/><g transform="translate(400,420)"><rect x="-90" y="-70" width="180" height="130" fill="#2a2016" stroke="#6a5030" stroke-width="10"/><rect x="-76" y="-56" width="152" height="102" fill="#5a6a7a"/><path d="M-76 46 L-30 -10 L0 24 L30 -20 L76 46Z" fill="#2a3a2a"/></g><g transform="translate(250,330)"><rect x="-44" y="-50" width="88" height="110" fill="#2a2016" stroke="#6a5030" stroke-width="8"/><circle cx="0" cy="-8" r="22" fill="#c9a888"/><path d="M-30 52 q4 -24 30 -24 q26 0 30 24Z" fill="#6a5a8a"/></g><g transform="translate(560,360)"><circle r="56" fill="#e8e0c8" stroke="#4a3a28" stroke-width="9"/><path d="M0 0 V-34 M0 0 L22 10" stroke="#222" stroke-width="5" stroke-linecap="round"/></g><g transform="translate(130,1160)"><rect x="-6" y="-300" width="12" height="300" fill="#3a2c1c"/><path d="M-60 -300 H60 L40 -380 H-40Z" fill="#c9a050" opacity=".85"/><circle cy="-340" r="80" fill="url(#glowY)" opacity=".3"/></g>`);
    // covered window with a thumb-wide gap
    html(w, `<rect x="60" y="560" width="270" height="360" fill="#6a2f2a" stroke="#2a1210" stroke-width="7"/><path d="M110 560 V920 M170 560 V920 M270 560 V920" stroke="#8a423a" stroke-width="22" opacity=".45"/><rect x="190" y="700" width="16" height="90" fill="#7ea0d0" opacity=".85"/><rect x="190" y="700" width="16" height="90" fill="url(#glowC)" opacity=".5"/>`);
    const gap = html(w, `<circle cx="198" cy="745" r="60" fill="url(#glowC)" opacity="0"/>`).firstChild; tl.to(gap, { opacity: .5, duration: 1, yoyo: true, repeat: 40, ease: 'sine.inOut' }, S);
    // front door (right)
    const door = html(w, `<g><rect x="640" y="600" width="210" height="550" fill="#4a3424" stroke="#1e130b" stroke-width="10"/><rect x="670" y="650" width="150" height="190" fill="none" stroke="#3a2618" stroke-width="7"/><rect x="670" y="880" width="150" height="200" fill="none" stroke="#3a2618" stroke-width="7"/><circle cx="672" cy="960" r="13" fill="#d8c070" stroke="#6a5a20" stroke-width="3"/><rect x="654" y="860" width="26" height="12" rx="4" fill="#d8d8e0"/><rect x="640" y="590" width="210" height="14" fill="#2a1c12"/></g>`).firstChild;
    const knob = html(w, `<g transform="translate(672,960)"><g class="kn"><circle r="13" fill="#d8c070" stroke="#6a5a20" stroke-width="3"/><rect x="-3" y="-3" width="30" height="6" rx="3" fill="#d8c070" stroke="#6a5a20" stroke-width="2"/></g></g>`).firstChild.firstChild;
    [S + 7.8, S + 8.2, S + 8.6, S + 10.2, S + 10.5].forEach(t => tl.fromTo(knob, { rotation: 0, transformOrigin: '0 0' }, { rotation: 35, transformOrigin: '0 0', duration: .12, yoyo: true, repeat: 1, immediateRender: false }, t));
    const gapL = html(w, `<g opacity="0"><rect x="644" y="1136" width="202" height="14" fill="#7ea0d0" opacity=".85"/><path d="M690 1136 h26 v14 h-26Z M770 1136 h30 v14 h-30Z" fill="#050407"/></g>`).firstChild;
    tl.set(gapL, { opacity: 1 }, S + 6); tl.fromTo(gapL.lastChild, { x: 0 }, { x: -18, duration: 1.2, yoyo: true, repeat: 8, ease: 'sine.inOut', immediateRender: false }, S + 6);
    motes(w, 20, 3, 80, 860, 300, 1300, S, 24);
    for (let i = 0; i < 3; i++) { const kt = S + 1.0 + i * .7; shake(door, kt, 5, .25); thud(ov, 'knock', 740, 560, kt, { size: 56, hold: .45, fill: '#e8dcc0' }); }
    // cast
    const man = mk('man', w, 560, 1420, { scale: 1.6, dir: 1 }), kev = mk('kevin', w, 350, 1420, { scale: 1.45, dir: -1 }), jul = jul2(mk('julian', w, 470, 1440, { scale: .98, dir: 1 }));
    // sitting Julian
    tl.set(jul.bob, { y: 30 }, 0).set([jul.legL, jul.legR], { rotation: -88, transformOrigin: TOP }, 0).set(jul.armR, { rotation: -55, transformOrigin: TOP }, 0).set(jul.armL, { rotation: -50, transformOrigin: TOP }, 0);
    tl.fromTo(jul.legL, { rotation: -88 }, { rotation: -62, duration: .35, yoyo: true, repeat: 80, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S);
    tl.fromTo(jul.legR, { rotation: -62 }, { rotation: -88, duration: .35, yoyo: true, repeat: 80, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S);
    tl.fromTo(jul.armR, { rotation: -55 }, { rotation: -80, duration: .35, yoyo: true, repeat: 80, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S);
    calm(jul, S); scare(kev, S); scare(man, S);
    tl.fromTo(man.root, { rotation: -1 }, { rotation: 1, duration: .5, yoyo: true, repeat: 40, ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, S);
 tl.set(man.sweat, { opacity: 0 }, S);
    tl.set(kev.armR, { rotation: -30, transformOrigin: TOP }, S);
    tl.set(man.armR, { rotation: -170, transformOrigin: TOP }, S + 2.2).to(man.armR, { rotation: -150, duration: .4, yoyo: true, repeat: 3, transformOrigin: TOP }, S + 2.4);
    sfx(ov, 'shhh...', 560, 760, S + 2.5, { size: 52, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.2, rot: -3 });
    // the voice outside
    bubble(ov, 'Kevin! Open!', 730, 330, '3a', { size: 52, fill: '#d94a4a', bg: '#dfe8f2', stroke: '#6a7080', noTail: false });
    tl.to(headOf(jul), { rotation: -10, duration: .5 }, L('3a')).to(headOf(jul), { rotation: 0, duration: .5 }, E('3a') + .4);
    tl.fromTo(door, { x: 0 }, { x: 3, duration: .05, yoyo: true, repeat: 7, immediateRender: false }, L('3a') + .3);
    bubble(ov, "Kevin!\nI'm scared!", 730, 300, '3b', { size: 52, fill: '#d94a4a', bg: '#dfe8f2', stroke: '#6a7080' });
    tl.fromTo(door, { x: 0 }, { x: 4, duration: .05, yoyo: true, repeat: 9, immediateRender: false }, L('3b') + .2);
    tl.to(kev.pos, { x: 262, duration: 1.1, ease: 'power1.inOut' }, S + 4.6); walk(kev, S + 4.6, 1.1, .2, 26);
    tl.to(kev.bob, { y: 0, duration: .1 }, S + 5.8);
    tl.to(kev.root, { y: 0, duration: .01 }, S + 5.8);
    // peek: iris-in on the gap
    const pp = html(sc, `<g opacity="0"></g>`).firstChild;
    const pT = S + 9.9;
    tl.set(pp, { opacity: 1 }, pT);
    html(pp, `<defs>${GL('skyP', '#0a1022', '#26344e')}<clipPath id="ppc"><circle cx="450" cy="800" r="400"/></clipPath></defs><g clip-path="url(#ppc)"><rect width="900" height="1600" fill="url(#skyP)"/><circle cx="700" cy="420" r="60" fill="#e8eef6"/><circle cx="700" cy="420" r="150" fill="url(#glowC)" opacity=".4"/><path d="M0 1000 H900 V1600 H0Z" fill="#2c3a24"/><path d="M0 1000 H900" stroke="#1c2614" stroke-width="10"/></g>`);
    const pg = html(pp, `<g clip-path="url(#ppc)"></g>`).firstChild;
    html(pg, `<g transform="translate(130,990)"><rect x="-120" y="-250" width="240" height="250" fill="#2a2e3a" stroke="#14161c" stroke-width="6"/><path d="M-140 -250 L0 -350 L140 -250Z" fill="#1c1e26"/><rect x="-60" y="-190" width="50" height="60" fill="#10131c"/></g><g transform="translate(790,990)"><rect x="-120" y="-250" width="240" height="250" fill="#2a2e3a" stroke="#14161c" stroke-width="6"/><path d="M-140 -250 L0 -350 L140 -250Z" fill="#1c1e26"/></g>`);
    const oj = jul2(mk('julian', pg, 450, 1240, { scale: 2.0, dir: -1 })); // the other Julian (same clothes, same mismatched shoes)
    const ojH = headOf(oj); const sm = html(ojH, `<g opacity="0"><ellipse cx="-16" cy="5" rx="9" ry="11" fill="#000"/><ellipse cx="16" cy="5" rx="9" ry="11" fill="#000"/>${smileOverlay}</g>`).firstChild;
    tl.set(oj.mS, { opacity: 0 }, 0);
    tl.set(oj.pos, { opacity: 0 }, 0).set(oj.pos, { opacity: 1 }, pT + .3);
    tl.fromTo(oj.pos, { y: 1260 }, { y: 1240, duration: 1.4, ease: 'sine.out', immediateRender: false }, pT + .3);
    calm(oj, pT); tl.set(oj.mS, { opacity: 0 }, pT); tl.set(sm, { opacity: 1 }, pT + 1.0);
    tl.fromTo(sm, { scaleX: .6, transformOrigin: '50% 30%' }, { scaleX: 1.15, duration: 2, ease: 'sine.inOut', immediateRender: false }, pT + 1.0);
    tl.to(headOf(oj), { rotation: 10, duration: 1.2, ease: 'sine.inOut' }, pT + 2).to(headOf(oj), { rotation: -6, duration: 1.4, ease: 'sine.inOut' }, pT + 3.4);
    tl.to(oj.pos, { y: 1290, scale: 1.14, duration: 1, ease: 'sine.in' }, pT + 3.6);
    tl.to(pg, { scale: 1.12, svgOrigin: '450 900', duration: 6, ease: 'none' }, pT);
    // vignette ring
    html(pp, `<path d="M0 0H900V1600H0Z M450 800 m-400 0 a400 400 0 1 0 800 0 a400 400 0 1 0 -800 0Z" fill="#050407" fill-rule="evenodd"/><circle cx="450" cy="800" r="400" fill="none" stroke="#5a2a24" stroke-width="30"/><circle cx="450" cy="800" r="400" fill="none" stroke="#2a1210" stroke-width="8"/>`);
    talk(kev, '3c', false); bubble(ov, "That's\nimpossible.", 450, 1180, '3c', { size: 50, bg: '#10101a', fill: '#d8dce6', stroke: '#6a7080', noTail: true });
    // the face presses against the glass
    const fT = S + 14.6;
    const face0 = html(pg, `<g transform="translate(450,800)"><g class="fcg" opacity="0"><circle r="330" fill="#f8dcc4"/><path d="M-330 -60 Q-340 -330 0 -330 Q340 -330 330 -60 Q220 -190 0 -170 Q-220 -190 -330 -60Z" fill="#d8b04a"/><ellipse cx="-110" cy="-20" rx="48" ry="62" fill="#fff"/><ellipse cx="110" cy="-20" rx="48" ry="62" fill="#fff"/><circle cx="-108" cy="-14" r="40" fill="#050505"/><circle cx="112" cy="-14" r="40" fill="#050505"/><circle cx="-96" cy="-30" r="9" fill="#fff"/><circle cx="124" cy="-30" r="9" fill="#fff"/><path d="M-170 140 Q0 340 170 140 Q0 200 -170 140Z" fill="#4a0a14"/><path d="M-165 146 Q0 196 165 146 L152 186 Q0 236 -152 186Z" fill="#fff"/><path d="M-120 160 v30 M-80 170 v34 M-40 176 v36 M0 178 v36 M40 176 v36 M80 170 v34 M120 160 v30" stroke="#d8d8d8" stroke-width="5"/><ellipse cx="0" cy="40" rx="30" ry="22" fill="#f0cfb0" opacity=".6"/></g></g>`).firstChild; const face = face0.querySelector('.fcg');
    const fog = html(pp, `<ellipse cx="450" cy="800" rx="300" ry="360" fill="#e8eef6" opacity="0"/>`).firstChild;
    tl.set(oj.pos, { opacity: 0 }, fT).set(face, { opacity: 1 }, fT);
    tl.fromTo(face, { scale: .55, transformOrigin: '0 0' }, { scale: 1.02, transformOrigin: '0 0', duration: .7, ease: 'power3.in', immediateRender: false }, fT);
    tl.to(face, { scaleX: 1.12, scaleY: .96, transformOrigin: '0 0', duration: .15, ease: 'power2.out' }, fT + .7);
    tl.to(fog, { opacity: .28, duration: .6 }, fT + .8).to(fog, { opacity: .1, duration: .8 }, fT + 1.6);
    tl.fromTo(face, { rotation: -2, transformOrigin: '0 0' }, { rotation: 2, transformOrigin: '0 0', duration: .5, yoyo: true, repeat: 5, ease: 'sine.inOut', immediateRender: false }, fT + 1);
    thud(pp, 'thud.', 700, 380, fT + .72, { size: 70 }); shake(pp, fT + .72, 14, .4);
    bubble(sc, 'Your turn\nto hide.', 450, 1200, '3d', { size: 60, fill: '#d94a4a', bg: '#10101a', stroke: '#8a2a2a', noTail: true });
    tl.to(face, { scale: 1.2, transformOrigin: '0 0', duration: 2.2, ease: 'sine.in' }, fT + 3.2);
    tl.set(pp, { opacity: 0 }, S + 24.2);
    tl.to('#fade', { opacity: 1, duration: .5 }, S + 23.7).to('#fade', { opacity: 0, duration: .5 }, S + 24.9);
  }

  /* ============ 4 — THE STONE (70–80) ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const ext = html(sc, ''), w = html(ext, '');
    html(w, `<defs>${GL('sk4', '#0a0e1c', '#2a2a40')}</defs><rect width="900" height="1600" fill="url(#sk4)"/>`);
    stars(w, 40, 700);
    html(w, `<circle cx="720" cy="260" r="50" fill="#e8eef6" opacity=".9"/><circle cx="720" cy="260" r="140" fill="url(#glowC)" opacity=".3"/>`);
    // porch front of the house
    html(w, `<rect x="0" y="560" width="900" height="760" fill="#54504c" stroke="#1c1a18" stroke-width="6"/>${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${620 + i * 110} H900" stroke="#46423e" stroke-width="5"/>`).join('')}<path d="M-30 560 L450 380 L930 560Z" fill="#2a2630" stroke="#14121a" stroke-width="6"/>
      <rect x="140" y="760" width="200" height="320" fill="#2a2018" stroke="#0e0a06" stroke-width="10"/><rect x="170" y="800" width="140" height="130" fill="none" stroke="#1a120c" stroke-width="6"/><circle cx="318" cy="940" r="12" fill="#d8c070"/>
      <rect x="520" y="800" width="190" height="240" fill="#0c1220" stroke="#3a3228" stroke-width="12"/><path d="M615 800 V1040" stroke="#3a3228" stroke-width="8"/>
      <rect y="1260" width="900" height="340" fill="#2a3220"/><rect x="60" y="1190" width="780" height="80" fill="#6a665e" stroke="#2a2824" stroke-width="5"/><rect x="100" y="1110" width="700" height="80" fill="#7a766e" stroke="#2a2824" stroke-width="5"/>`);
    // the stone beside the door
    const stone = html(w, `<g transform="translate(450,1130)"><ellipse cx="0" cy="44" rx="120" ry="20" fill="#000" opacity=".4"/><path d="M-100 40 Q-110 -80 -30 -108 Q60 -122 100 -40 Q116 20 90 44Z" fill="#7a7d86" stroke="#2c2e36" stroke-width="8"/><path d="M-40 -60 L-10 -10 L20 -66 L50 -4 M-60 0 L-30 20 L-16 -20 M10 -30 L40 14" stroke="#34363e" stroke-width="7" fill="none" stroke-linecap="round"/></g>`).firstChild;
    const glow = html(w, `<ellipse cx="450" cy="1100" rx="250" ry="200" fill="url(#glowY)" opacity="0"/>`).firstChild;
    const cracks = [`M450 1040 L430 1080 L462 1110 L436 1150`, `M450 1040 L478 1070 L470 1100 L506 1140`, `M430 1080 L380 1100 L360 1140`].map((d, i) => html(w, `<path d="${d}" stroke="#ffe9a0" stroke-width="${10 - i * 2}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="260" stroke-dashoffset="260" opacity="0"/><path d="${d}" stroke="#1a1410" stroke-width="3" fill="none" stroke-dasharray="260" stroke-dashoffset="260"/>`).children);
    cracks.forEach((cs, i) => { [...cs].forEach(c => { tl.set(c, { opacity: 1 }, S + .8 + i * .6); tl.to(c, { strokeDashoffset: 0, duration: .6, ease: 'power2.out' }, S + .8 + i * .6); }); });
    tl.to(glow, { opacity: .9, duration: 1.4, ease: 'power2.in' }, S + 1.0);
    tl.fromTo(stone, { scale: 1 }, { scale: 1.06, duration: .12, yoyo: true, repeat: 20, ease: 'none', svgOrigin: '450 1170', immediateRender: false }, S + .8);
    for (let i = 0; i < 16; i++) { const p = html(w, `<circle r="${rnd(4, 11)}" fill="#8a8c94"/>`).firstChild; tl.fromTo(p, { x: 450 + rnd(-90, 90), y: 1130, opacity: 1 }, { x: 450 + rnd(-260, 260), y: 1130 - rnd(120, 340), opacity: 0, duration: rnd(.8, 1.4), ease: 'power2.out', immediateRender: false }, S + 1.2 + i * .1); }
    tl.fromTo(ext, { x: 0, y: 0 }, { keyframes: { x: [0, -10, 12, -9, 8, -6, 4, 0], y: [0, 6, -8, 5, -5, 3, -2, 0] }, duration: .5, ease: 'none', repeat: 5, immediateRender: false }, S + .8);
    sfx(w, 'RRRRRUMBLE', 450, 520, S + .9, { size: 92, fill: '#9aa0b0', stroke: '#0b0d14', hold: 2.2, rot: -3 });
    sfx(w, 'CRACK!', 640, 1000, S + 2.1, { size: 90, fill: '#ffd23f', hold: .8 });
    tl.to(ext, { opacity: 1, duration: .01 }, S);
    // —— cut inside: the stairs ——
    const hall = html(sc, `<g opacity="0"></g>`).firstChild; tl.set(hall, { opacity: 1 }, S + 3.0).set(ext, { opacity: 0 }, S + 3.0);
    html(hall, `<rect width="900" height="1600" fill="#1c1822"/><path d="M0 0 V1150 M120 0 V1150 M240 0 V1150 M360 0 V1150 M480 0 V1150 M600 0 V1150 M720 0 V1150 M840 0 V1150" stroke="#242030" stroke-width="22" opacity=".6"/><rect y="1400" width="900" height="200" fill="#2a1f1a"/>`);
    // staircase rising to the right
    let st = ''; for (let i = 0; i < 8; i++) st += `<rect x="${360 + i * 62}" y="${1400 - (i + 1) * 62}" width="${540 - i * 62}" height="${(i + 1) * 62}" fill="${i % 2 ? '#4a362a' : '#54402e'}" stroke="#1a100a" stroke-width="5"/>`;
    html(hall, st + `<path d="M350 1380 L900 880" stroke="#2a1c12" stroke-width="14"/><rect x="40" y="740" width="180" height="660" fill="#251c18" stroke="#120d0a" stroke-width="8"/><circle cx="190" cy="1060" r="10" fill="#d8c070"/>`);
    const man = mk('man', hall, 150, 1420, { scale: 1.6, dir: 1 });
    const kev = mk('kevin', hall, -200, 1420, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', hall, -160, 1420, { scale: .98, dir: 1 }));
    scare(man, S); tl.set(man.sweat, { opacity: 0 }, S); scare(kev, S); scare(jul, S);
    tl.set(jul.armR, { rotation: -160, transformOrigin: TOP }, S).set(jul.armL, { rotation: -160, transformOrigin: TOP }, S).set([jul.legL, jul.legR], { rotation: 18, transformOrigin: TOP }, S);
    tl.set(kev.armR, { rotation: -70, transformOrigin: TOP }, S).set(kev.armL, { rotation: -70, transformOrigin: TOP }, S);
    tl.set(man.armR, { rotation: -150, transformOrigin: TOP }, S + 3.2);
    talk(man, '4a', true); bubble(hall, 'Upstairs!\nNow!', 270, 1000, '4a', { size: 64, fill: '#ef4444', t: S + 3.35, d: 1.6 });
    thud(hall, 'RRRUMBLE', 450, 360, S + 3.3, { size: 80, fill: '#9aa0b0', hold: 2 });
    tl.fromTo(hall, { x: 0, y: 0 }, { keyframes: { x: [0, -6, 8, -5, 4, 0], y: [0, 4, -5, 3, -2, 0] }, duration: .4, ease: 'none', repeat: 12, immediateRender: false }, S + 3.0);
    // Kevin scoops Julian and they sprint up the stairs
    const rT = S + 3.4;
    run(kev, rT, 1.0); run(jul, rT, 1.0);
    tl.to(kev.pos, { x: 380, duration: 1.0, ease: 'power1.in' }, rT); tl.to(jul.pos, { x: 424, y: 1300, duration: 1.0, ease: 'power1.in' }, rT);
    const sT = rT + 1.0;
    run(kev, sT, 2.8); run(jul, sT, 2.8);
    tl.to(kev.pos, { x: 690, y: 1030, duration: 2.8, ease: 'none' }, sT); tl.to(jul.pos, { x: 734, y: 910, duration: 2.8, ease: 'none' }, sT);
    tl.set([jul.legL, jul.legR], { rotation: 18, transformOrigin: TOP }, sT + .01);
    walk(man, rT + .6, 1.0, .16, 36); tl.to(man.pos, { x: 360, duration: 1.0, ease: 'none' }, rT + .6);
    walk(man, sT + .1, 2.8, .16, 30); tl.to(man.pos, { x: 600, y: 1090, duration: 2.8, ease: 'none' }, sT + .1);
    tl.to('#fade', { opacity: 1, duration: .5 }, S + 9.4).to('#fade', { opacity: 0, duration: .5 }, S + 10.3);
  }
