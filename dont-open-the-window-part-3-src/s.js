  /* ===================== DON'T OPEN THE WINDOW — Part 3: Stolen Lives ===================== */
  CAST.dad = person('#f0cfb4', '#4a6a5a', '#2a2a3a', '#222', hairP('#3a2a1a'), { face: '<path d="M-30 30 Q0 44 30 30" stroke="#3a2a1a" stroke-width="0" fill="none"/>' });
  const torch = (p, x, y, r = 420, a = .93) => { const id = 'tq' + Math.floor(rnd(0, 1e6)); const g = html(p, `<defs><radialGradient id="${id}" cx="0" cy="0" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity="${a * .45}"/><stop offset="1" stop-color="#000" stop-opacity="${a}"/></radialGradient></defs><g><rect x="-3000" y="-3600" width="6000" height="7200" fill="url(#${id})"/></g>`).lastChild; gsap.set(g, { x, y }); return g; };
  const blk = (p, a = 0) => html(p, `<rect width="900" height="1600" fill="#000" opacity="${a}"/>`).firstChild;
  const grinOn = (c, t, sx = 1) => { const g = html(headOf(c), `<g opacity="0">${smileOverlay}</g>`).firstChild; tl.set(g, { opacity: 1 }, t).set(c.mS, { opacity: 0 }, t); if (sx !== 1) tl.fromTo(g, { scaleX: 1, svgOrigin: '0 18' }, { scaleX: sx, svgOrigin: '0 18', duration: 1.2, ease: 'power2.in', immediateRender: false }, t + .2); return g; };
  const hollow = (c, t) => { const g = html(headOf(c), `<g opacity="0"><ellipse cx="-16" cy="5" rx="9" ry="11" fill="#050308"/><ellipse cx="16" cy="5" rx="9" ry="11" fill="#050308"/><circle cx="-16" cy="5" r="1.6" fill="#fff"/><circle cx="16" cy="5" r="1.6" fill="#fff"/></g>`).firstChild; tl.set(g, { opacity: 1 }, t); return g; };
  const marksSVG = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${[0, 1, 2].map(i => `<path d="M${-34 + i * 32} -60 q-10 60 0 120" stroke="#08080c" stroke-width="13" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  const wristCU = (p, skin, sleeve, t0, t1, pulse = true) => {
    const g = html(p, `<g opacity="0"><rect width="900" height="1600" fill="#08070a"/><g transform="translate(450,800)"><path d="M-520 -90 H150 Q250 -90 250 0 Q250 90 150 90 H-520Z" fill="${skin}" stroke="#7a5a42" stroke-width="8"/><path d="M-520 -96 H-260 V96 H-520Z" fill="${sleeve}" stroke="#222" stroke-width="6"/><path d="M170 -64 q70 -50 120 -20 M170 -10 q80 -20 130 4 M172 50 q70 10 120 34" stroke="${skin}" stroke-width="40" fill="none" stroke-linecap="round"/><g class="mk">${marksSVG(-40, 0, 1.3)}</g><ellipse class="gl" cx="-40" cy="0" rx="150" ry="120" fill="#5a0a7a" opacity="0" style="mix-blend-mode:multiply"/></g></g>`).firstChild;
    tl.set(g, { opacity: 1 }, t0).set(g, { opacity: 0 }, t1); const mk2 = g.querySelector('.mk'), gl = g.querySelector('.gl');
    if (pulse) { tl.fromTo(mk2, { scale: 1, svgOrigin: '-40 0' }, { scale: 1.12, svgOrigin: '-40 0', duration: .35, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / .35) - 1), ease: 'sine.inOut', immediateRender: false }, t0); tl.fromTo(gl, { opacity: 0 }, { opacity: .55, duration: .35, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / .35) - 1), ease: 'sine.inOut', immediateRender: false }, t0); }
    return g;
  };
  const passage = (w, id) => { html(w, `<defs>${GL(id, '#0a0a0e', '#16121a')}</defs><rect width="900" height="1600" fill="url(#${id})"/><rect y="560" width="900" height="520" fill="#100d12"/>`); const ribs = html(w, `<g>${Array.from({ length: 14 }, (_, i) => `<g transform="translate(${i * 150 - 150},0)"><rect x="0" y="540" width="26" height="560" fill="#2a1e16" stroke="#0e0906" stroke-width="4"/><path d="M26 600 q60 30 124 -10 M26 1000 q70 20 124 -8" stroke="#3a3430" stroke-width="3" fill="none" opacity=".5"/></g>`).join('')}</g>`).firstChild; html(w, `<rect y="500" width="900" height="60" fill="#1a1410"/><rect y="1080" width="900" height="520" fill="#14100e"/><path d="M0 1080 H900" stroke="#2a2018" stroke-width="10"/>`); return ribs; };
  const churchBG = (w, id) => {
    html(w, `<defs>${GL(id, '#1a1820', '#2a2430')}</defs><rect width="900" height="1600" fill="url(#${id})"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 100}" y="0" width="12" height="1240" fill="#141218"/>`).join('')}
      <path d="M330 520 V260 Q450 120 570 260 V520Z" fill="#2a1a3a" stroke="#3a2e22" stroke-width="16"/><path d="M450 150 V520 M330 340 H570 M360 440 H540" stroke="#3a2e22" stroke-width="9"/><path d="M340 340 L450 250 L560 340" fill="#5a2a4a" opacity=".5"/><circle cx="450" cy="420" r="40" fill="#3a5a6a" opacity=".55"/>
      <rect y="1240" width="900" height="360" fill="#241c16"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M0 ${1270 + i * 48} H900" stroke="#1a140f" stroke-width="4"/>`).join('')}`);
    let n = ''; const names = ['KEVIN', 'JULIAN', 'K. 1987', 'J. 1987', 'KEVIN 03', 'JULIAN 03', 'MARCUS', 'TOBY', 'KEVIN', 'JULIAN', 'ELLA', 'SAM', 'KEVIN 61', 'JULIAN 61', 'NOAH', 'KEVIN', 'JULIAN'];
    for (let i = 0; i < 46; i++) { const x = 40 + (i * 137) % 820, y = 600 + ((i * 89) % 560), r = rnd(-14, 14) | 0; if (x > 300 && x < 600 && y < 640) continue; n += `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" font-family="'Courier New', monospace" font-weight="bold" font-size="${rnd(24, 36) | 0}" fill="#9a8e80" opacity=".55" stroke="#000" stroke-width="1">${names[i % names.length]}</text>`; }
    for (let i = 0; i < 10; i++) { const x = 70 + i * 84, y = 1180 - (i % 3) * 40; n += `<g transform="translate(${x},${y}) scale(.7)" opacity=".5" stroke="#9a8e80" stroke-width="3" fill="none"><circle cx="0" cy="-40" r="14"/><path d="M0 -26 V0 M-12 -16 H12 M0 0 l-8 18 M0 0 l8 18"/></g>`; }
    return html(w, `<g class="names">${n}</g>`).firstChild;
  };
  const kitchen = (w, id) => {
    html(w, `<defs>${GL(id, '#f0d8b0', '#e0c090')}</defs><rect width="900" height="1600" fill="url(#${id})"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 100} 0 V1120" stroke="#e6c898" stroke-width="22" opacity=".6"/>`).join('')}
      <rect x="560" y="260" width="300" height="230" fill="#9a6a3a" stroke="#5a3a1a" stroke-width="8"/><path d="M710 260 V490" stroke="#5a3a1a" stroke-width="6"/><rect x="560" y="880" width="320" height="260" fill="#cfd2d6" stroke="#6a6e74" stroke-width="7"/><rect x="580" y="860" width="280" height="30" fill="#2a2a2e"/><ellipse cx="650" cy="860" rx="54" ry="10" fill="#555"/><ellipse cx="790" cy="860" rx="54" ry="10" fill="#555"/>
      <path d="M620 850 q-20 -60 10 -120 M650 845 q20 -70 -10 -140" stroke="#fff" stroke-width="10" fill="none" opacity=".35" stroke-linecap="round"/><rect x="600" y="790" width="100" height="60" rx="10" fill="#c84a3a" stroke="#6a1a10" stroke-width="5"/>
      <rect x="60" y="300" width="260" height="300" fill="#16203a" stroke="#fff" stroke-width="14"/><path d="M190 300 V600 M60 450 H320" stroke="#fff" stroke-width="8"/><circle cx="250" cy="380" r="20" fill="#e8eef6"/>
      <rect y="1120" width="900" height="480" fill="#a8744a"/>${[0, 1, 2, 3].map(i => `<path d="M0 ${1180 + i * 100} H900" stroke="#8a5a36" stroke-width="5"/>`).join('')}<path d="M440 260 V0" stroke="#333" stroke-width="4"/><ellipse cx="440" cy="280" rx="60" ry="22" fill="#f8e8b0"/><circle cx="440" cy="300" r="200" fill="url(#glowY)" opacity=".35"/>`);
  };
  const tableF = (w, x0, x1, y) => html(w, `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="40" rx="8" fill="#7a4a2a" stroke="#3a2210" stroke-width="6"/><rect x="${x0 + 20}" y="${y + 40}" width="20" height="200" fill="#5a3418"/><rect x="${x1 - 40}" y="${y + 40}" width="20" height="200" fill="#5a3418"/><rect x="${x0}" y="${y + 40}" width="${x1 - x0}" height="70" fill="#6a3e22" opacity=".9"/><circle cx="${x0 + 90}" cy="${y - 6}" r="26" fill="#fff" stroke="#bbb" stroke-width="3"/><circle cx="${x0 + 250}" cy="${y - 6}" r="26" fill="#fff" stroke="#bbb" stroke-width="3"/>`);
  const yard = (w, id) => {
    html(w, `<defs>${GL(id, '#08101e', '#22304a')}</defs><rect width="900" height="1600" fill="url(#${id})"/>${Array.from({ length: 30 }, () => `<circle cx="${rnd(0, 900) | 0}" cy="${rnd(0, 600) | 0}" r="${rnd(1, 2.4).toFixed(1)}" fill="#fff" opacity="${rnd(.3, .8).toFixed(2)}"/>`).join('')}<circle cx="760" cy="180" r="44" fill="#e8eef6"/><circle cx="760" cy="180" r="150" fill="url(#glowC)" opacity=".25"/>
      <rect y="1060" width="900" height="540" fill="#1c3a24"/>${Array.from({ length: 60 }, () => { const x = rnd(0, 900) | 0, y = rnd(1080, 1590) | 0; return `<path d="M${x} ${y} l-5 -16 M${x + 7} ${y} l4 -14" stroke="#2c5a34" stroke-width="4" stroke-linecap="round"/>`; }).join('')}
      <g transform="translate(20,640)"><path d="M0 120 L130 20 L260 120Z" fill="#4a2e22"/><rect x="10" y="120" width="240" height="320" fill="#6a4a30" stroke="#2a1a10" stroke-width="6"/><rect x="90" y="250" width="80" height="190" fill="#3a2418"/>${[0, 1, 2, 3].map(i => `<path d="M10 ${150 + i * 70} H250" stroke="#4a3020" stroke-width="4"/>`).join('')}</g>
      <rect x="430" y="300" width="500" height="780" fill="#c8b8a0" stroke="#4a3e32" stroke-width="8"/><path d="M400 310 L680 120 L960 310Z" fill="#3a2a2a"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M430 ${340 + i * 74} H930" stroke="#a8987e" stroke-width="4"/>`).join('')}
      <rect x="760" y="760" width="120" height="300" fill="#5a3a2a" stroke="#2a1a10" stroke-width="6"/><circle cx="780" cy="910" r="8" fill="#d8b060"/><rect x="740" y="1060" width="160" height="22" fill="#6a6a6a"/>`);
  };

  /* ============ 1 — SOMETHING IN THE DARK (0–20) ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, ''); tl.set(cam, { scale: 1.15, svgOrigin: '450 1000' }, 0);
    const ribs = passage(w, 'pg31');
    const kev = mk('kevin', w, 480, 1110, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 530, 1050, { scale: .98, dir: -1 })), man = mk('man', w, 700, 1110, { scale: 1.6, dir: -1 });
    scare(kev, 0); scare(jul, 0); scare(man, 0); tl.set(man.sweat, { opacity: 0 }, 0);
    tl.set(jul.armR, { rotation: -150, transformOrigin: TOP }, 0).set(jul.armL, { rotation: -150, transformOrigin: TOP }, 0).set([jul.legL, jul.legR], { rotation: 20, transformOrigin: TOP }, 0);
    tl.set(kev.armR, { rotation: -75, transformOrigin: TOP }, 0).set(kev.armL, { rotation: -75, transformOrigin: TOP }, 0); tl.set(man.armR, { rotation: -100, transformOrigin: TOP }, 0);
    tl.fromTo([kev.bob, jul.bob], { y: 0 }, { y: 4, duration: .18, yoyo: true, repeat: 40, ease: 'sine.inOut', immediateRender: false }, 0);
    // the woman on the ceiling (flipped upside-down, crawling)
    const ww = html(w, '<g></g>').firstChild, wf = html(ww, '<g transform="translate(0,560) scale(1,-1)"></g>').firstChild; const wom = mk('woman', wf, 0, 0, { scale: 1.5, dir: -1 });
    tl.set(wom.root, { rotation: -56, transformOrigin: '50% 80%' }, 0); tl.set(wom.shadow, { opacity: 0 }, 0); const wg = wom.pos.querySelector('.grin'); if (wg) tl.set(wg, { opacity: 1 }, 0); tl.set(wom.mS, { opacity: 0 }, 0);
    tl.set(ww, { x: 170, opacity: 0 }, 0); tl.to(ww, { keyframes: { opacity: [0, 1, .3, 1, .4, 1] }, duration: .5, ease: 'none' }, 8.6); crawl(wom, 9.0, 11, 0);
    // flashlight beam from the man's hand (off until 8.6)
    const beam = html(w, `<g opacity="0"><path d="M640 900 L120 480 L420 470Z" fill="#fff4b0" opacity=".22"/><circle cx="640" cy="900" r="14" fill="#fff8d0"/></g>`).firstChild;
    const dark = blk(ov, .85); const tq = torch(ov, 300, 560, 360, .92); tl.set(tq, { opacity: 0 }, 0);
    blinks([kev, man], 1, 8); motes(w, 18, 3, 40, 860, 560, 1080, 0, 9);
    sfx(ov, 'hehehe...', 340, 420, .5, { size: 60, fill: '#d8dce6', stroke: '#06060a', hold: 1.8, rot: -4 }); sfx(ov, 'hehe...', 660, 1350, 3.9, { size: 54, fill: '#d8dce6', stroke: '#06060a', hold: 1.4, rot: 5 });
    tl.to(dark, { opacity: .6, duration: 1 }, 1.4);
    talk(kev, '1a', true); scare(kev, E('1a') + .05); bubble(ov, 'Where are you?!', 330, 700, '1a', { size: 56, fill: '#ef4444' });
    talk(man, '1b', false); bubble(ov, "Don't move.\nDon't make a sound.", 600, 640, '1b', { size: 46, fill: '#2f3542' });
    // flashlight flickers back on
    const fT = 8.6; tl.to(dark, { keyframes: { opacity: [.6, .2, .8, .15, .7, 0] }, duration: .5, ease: 'none' }, fT); tl.to(beam, { keyframes: { opacity: [0, 1, .2, 1, .3, 1] }, duration: .5, ease: 'none' }, fT); tl.set(tq, { opacity: 1 }, fT + .5);
    tl.fromTo(beam, { rotation: 0, svgOrigin: '640 900' }, { rotation: 4, svgOrigin: '640 900', duration: .6, yoyo: true, repeat: 6, ease: 'sine.inOut', immediateRender: false }, fT + .6);
    sfx(ov, 'click', 680, 980, fT, { size: 54, fill: '#cfd6e6', stroke: '#0b0d14', hold: .5 });
    zoomTo(cam, 9.4, 1.0, 1.15, 1.7, 220, 640, 'power2.out'); tl.to(headOf(kev), { rotation: -14, duration: .3 }, 9.6);
    talk(wom, '1c', false); bubble(ov, "Mommy's going to\nmiss you.", 450, 240, '1c', { size: 50, fill: '#ef4444', bg: '#10101a', stroke: '#8a2a2a', noTail: true });
    zoomTo(cam, 12.6, .6, 1.7, 1.15, 220, 640, 'power2.inOut');
    talk(man, '1d', true); bubble(ov, 'RUN!', 700, 560, '1d', { size: 90, fill: '#ef4444' }); shake(w, 14.0, 10, .4);
    // the chase
    const cT = 14.6; tl.to(tq, { x: 600, y: 760, duration: 1 }, cT);
    [kev, jul, man].forEach(c => fc(c, 1, c === jul ? JF : (c === man ? MF : KF), cT));
    run(kev, cT, 5); run(man, cT, 5); tl.to(kev.pos, { x: 640, duration: 5, ease: 'none' }, cT); tl.to(jul.pos, { x: 690, duration: 5, ease: 'none' }, cT); tl.to(man.pos, { x: 860, duration: 5, ease: 'none' }, cT);
    tl.fromTo(ribs, { x: 0 }, { x: -300, duration: .6, repeat: 7, ease: 'none', immediateRender: false }, cT);
    tl.to(ww, { x: 420, duration: 5, ease: 'power1.in' }, cT);
    tl.to('#fade', { opacity: 1, duration: .5 }, 19.4).to('#fade', { opacity: 0, duration: .4 }, 20.2);
  }

  /* ============ 2 — THE CHURCH (20–45) ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const names = churchBG(w, 'cg32');
    const door = html(w, `<g><rect x="30" y="700" width="230" height="540" fill="#3a2414" stroke="#1a0e06" stroke-width="8"/><path d="M145 700 V1240" stroke="#1a0e06" stroke-width="6"/></g>`).firstChild;
    const cab = html(w, `<g><rect x="0" y="760" width="200" height="480" fill="#5a3a22" stroke="#2a180a" stroke-width="8"/><rect x="20" y="790" width="160" height="200" fill="#4a2e1a"/><rect x="20" y="1010" width="160" height="200" fill="#4a2e1a"/><circle cx="100" cy="1000" r="8" fill="#c8a060"/></g>`).firstChild;
    const man = mk('man', w, 400, 1300, { scale: 1.6, dir: -1 }), kev = mk('kevin', w, 580, 1300, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 680, 1300, { scale: .98, dir: -1 }));
    scare(man, S); tl.set(man.sweat, { opacity: 0 }, S); scare(kev, S); scare(jul, S); blinks([kev, jul, man], S + 1, S + 24); motes(w, 22, 6, 40, 860, 300, 1300, S, 24);
    tl.fromTo(cab, { x: 360 }, { x: 40, duration: 1.8, ease: 'power1.inOut', immediateRender: false }, S + .2); tl.set(man.armR, { rotation: -80, transformOrigin: TOP }, S).set(man.armL, { rotation: -80, transformOrigin: TOP }, S); walk(man, S + .2, 1.8, .2, 20); tl.fromTo(man.pos, { x: 600 }, { x: 290, duration: 1.8, ease: 'power1.inOut', immediateRender: false }, S + .2); rest(man, S + 2.1);
    thud(ov, 'THUD', 160, 700, S + 2.0, { size: 90 }); shake(w, S + 2.0, 8, .4); fc(man, 1, MF, S + 2.6);
    tl.fromTo(kev.armR, { rotation: 0 }, { rotation: -100, duration: .4, transformOrigin: TOP, immediateRender: false }, S + 3.0);
    zoomTo(cam, S + 2.8, 1.4, 1, 1.25, 600, 800, 'sine.inOut');
    talk(kev, '2a', false); bubble(ov, 'Why do they\nlook like us?', 600, 360, '2a', { size: 52 });
    // insert: carved names close-up
    const ins = html(ov, `<g opacity="0"><rect width="900" height="1600" fill="#1e1a20"/><g font-family="'Courier New', monospace" font-weight="bold" fill="#b0a494" stroke="#000" stroke-width="1.5">${[['KEVIN · 1987', 140, 420, -6], ['JULIAN · 1987', 520, 520, 5], ['KEVIN · 2003', 120, 760, 4], ['JULIAN · 2003', 480, 860, -5], ['KEVIN · 1961', 160, 1100, -3], ['JULIAN · 1961', 500, 1200, 6]].map(([t, x, y, r]) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" font-size="54">${t}</text>`).join('')}</g>${[[280, 560], [650, 660], [260, 900], [620, 1000], [290, 1240]].map(([x, y]) => `<g transform="translate(${x},${y})" stroke="#b0a494" stroke-width="5" fill="none"><circle cx="0" cy="-50" r="22"/><path d="M0 -28 V20 M-20 -8 H20 M0 20 l-14 30 M0 20 l14 30"/></g>`).join('')}</g>`).firstChild;
    tl.set(ins, { opacity: 1 }, L('2a') - .4).set(ins, { opacity: 0 }, L('2b') + 1.6); tl.fromTo(ins, { scale: 1, svgOrigin: '450 800' }, { scale: 1.12, svgOrigin: '450 800', duration: 3.6, ease: 'none', immediateRender: false }, L('2a') - .4);
    zoomTo(cam, L('2b') + 1.6, .01, 1.25, 1.1, 450, 900);
    talk(man, '2b', false); bubble(ov, "They can't leave this place\nwithout replacing someone.\nOnce they touch you,\nthey can become you.", 450, 220, '2b', { size: 40, fill: '#2f3542' });
    talk(kev, '2c', true); scare(kev, E('2c') + .05); bubble(ov, 'But nothing\ntouched me!', 620, 500, '2c', { size: 54, fill: '#ef4444' });
    // the man slowly turns to look at Julian
    zoomTo(cam, L('2d') - .2, 3, 1.1, 1.45, 560, 1050, 'sine.inOut'); tl.to(headOf(man), { rotation: 10, duration: 1.6, ease: 'sine.inOut' }, L('2d') - .2); tl.to(headOf(kev), { rotation: 12, duration: .8 }, L('2d') + 1.6);
    talk(man, '2d', false); bubble(ov, 'They only needed\none of you\nto open the way.', 330, 360, '2d', { size: 46, fill: '#2f3542' });
    tl.to(names, { opacity: .3, duration: .2, yoyo: true, repeat: 5 }, L('2d') + 1);
    // Julian's wrist marks pulse
    const cu = wristCU(ov, '#f8dcc4', '#facc15', E('2d') + .3, Sn(3) - .3);
    sfx(ov, 'thump... thump...', 450, 1260, E('2d') + .8, { size: 56, fill: '#b8a0d0', stroke: '#0a0610', hold: 3 });
  }

  /* ============ 3 — THE IMPOSTORS (45–65) ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    kitchen(w, 'kg33');
    const okev = mk('kevin', w, 170, 1290, { scale: 1.45, dir: 1 }), ojul = jul2(mk('julian', w, 360, 1230, { scale: .98, dir: 1 })), mom = mk('mom', w, 700, 1330, { scale: 1.65, dir: 1 });
    calm(okev, S); calm(ojul, S); calm(mom, S); tableF(w, 60, 520, 1150); blinks([mom], S + 1, S + 20);
    tl.set(mom.armR, { rotation: -70, transformOrigin: TOP }, S); tl.fromTo(mom.armR, { rotation: -70 }, { rotation: -50, duration: .3, yoyo: true, repeat: 12, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S + .3);
    sfx(ov, 'sizzle...', 700, 720, S + .4, { size: 50, fill: '#fff', stroke: '#6a3a1a', hold: 1.6 });
    // the kids never blink; they stare straight ahead
    fc(mom, -1, 1.12 * 1.65, L('3a') - .3); talk(mom, '3a', false); bubble(ov, 'Did you boys have\nfun outside?', 620, 520, '3a', { size: 48, bg: '#fdf0e6', fill: '#8a3a4a', stroke: '#c9a888' });
    talk(okev, '3b', false); bubble(ov, 'We made some\nnew friends.', 220, 760, '3b', { size: 50 }); grinOn(okev, E('3b') + .1);
    tl.set(okev.mS, { opacity: 1 }, E('3b') + .9); const okg = okev.pos.querySelector('.flip');
    // mother turns back to the stove
    const tT = E('3b') + .5; fc(mom, 1, 1.12 * 1.65, tT);
    // the other Julian's jaw opens far too wide; clicking
    const jT = 52.4; zoomTo(cam, jT - .2, .6, 1, 1.9, 360, 1000, 'power2.out');
    tl.set(ojul.mS, { opacity: 0 }, jT).set(ojul.mO, { opacity: 1 }, jT); tl.fromTo(ojul.mO, { scaleY: 1, scaleX: 1, svgOrigin: '0 14' }, { scaleY: 4.2, scaleX: 2.1, svgOrigin: '0 14', duration: .9, ease: 'power2.in', immediateRender: false }, jT);
    const he = hollow(ojul, jT + .3); tl.fromTo(headOf(ojul), { rotation: 0 }, { rotation: 6, duration: .06, yoyo: true, repeat: 30, ease: 'steps(1)', immediateRender: false }, jT + .9);
    ['click', 'click-click', 'clk-clk-clk'].forEach((t, i) => sfx(ov, t, [250, 650, 420][i], [520, 640, 1280][i], jT + .2 + i * .9, { size: 56, fill: '#d8dce6', stroke: '#0a0a10', hold: .8, rot: i % 2 ? 6 : -6 }));
    talk(okev, '3c', false); bubble(ov, "Stop.\nShe'll notice.", 300, 420, '3c', { size: 52, fill: '#ef4444', bg: '#10101a', stroke: '#8a2a2a' });
    tl.set(okev.armR, { rotation: -80, transformOrigin: TOP }, L('3c'));
    // back to normal the instant she turns
    const nT = E('3c') + .4; tl.set(ojul.mO, { scaleY: 1, scaleX: 1, opacity: 0, svgOrigin: '0 14' }, nT).set(ojul.mS, { opacity: 1 }, nT).set(he, { opacity: 0 }, nT).set(okev.armR, { rotation: 0, transformOrigin: TOP }, nT); tl.to(headOf(ojul), { rotation: 0, duration: .05 }, nT);
    zoomTo(cam, nT, .3, 1.9, 1, 360, 1000, 'power2.out'); fc(mom, -1, 1.12 * 1.65, nT + .1);
    talk(mom, '3d', false); bubble(ov, 'What was that?', 620, 520, '3d', { size: 52, bg: '#fdf0e6', fill: '#8a3a4a', stroke: '#c9a888' });
    talk(okev, '3e', false); bubble(ov, 'Nothing, Mom.', 230, 760, '3e', { size: 52 });
    const glintK = html(w, `<path d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5Z" fill="#fff" opacity="0"/>`).firstChild; tl.fromTo(glintK, { x: 178, y: 1080, opacity: 0, scale: .2 }, { opacity: 1, scale: 1.2, duration: .3, yoyo: true, repeat: 1, immediateRender: false }, E('3e') + .3);
    tl.to('#fade', { opacity: 1, duration: .4 }, Sn(4) - .5).to('#fade', { opacity: 0, duration: .4 }, Sn(4) + .1);
  }

  /* ============ 4 — THE WAY BACK (65–90) ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    churchBG(w, 'cg34');
    const clock = html(w, `<g transform="translate(760,300)"><circle r="70" fill="#e8dcc0" stroke="#3a2a1a" stroke-width="10"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -60 V-50" stroke="#3a2a1a" stroke-width="5" transform="rotate(${i * 30})"/>`).join('')}<g class="hh"><path d="M0 0 V-36" stroke="#1a1010" stroke-width="8" stroke-linecap="round"/></g><g class="mm"><path d="M0 0 V-54" stroke="#1a1010" stroke-width="5" stroke-linecap="round"/></g><circle r="6" fill="#1a1010"/></g>`).firstChild;
    const hh = clock.querySelector('.hh'), mm = clock.querySelector('.mm'); tl.set(hh, { rotation: -15, svgOrigin: '0 0' }, 0).set(mm, { rotation: -60, svgOrigin: '0 0' }, 0); tl.to(mm, { rotation: 0, svgOrigin: '0 0', duration: 13, ease: 'none' }, S + .5); tl.to(hh, { rotation: 0, svgOrigin: '0 0', duration: 13, ease: 'none' }, S + .5);
    const door = html(w, `<g><rect x="0" y="760" width="200" height="480" fill="#5a3a22" stroke="#2a180a" stroke-width="8"/><rect x="20" y="790" width="160" height="200" fill="#4a2e1a"/><rect x="20" y="1010" width="160" height="200" fill="#4a2e1a"/></g>`).firstChild;
    // the mirror under its sheet; reflection shows the backyard
    const mir = html(w, `<g transform="translate(480,820)"><defs><clipPath id="mc34"><rect x="-190" y="-300" width="380" height="560" rx="20"/></clipPath></defs><rect x="-214" y="-324" width="428" height="608" rx="30" fill="#6a4a22" stroke="#2a1a08" stroke-width="10"/><g clip-path="url(#mc34)"><g class="yd"><rect x="-190" y="-300" width="380" height="560" fill="#16243a"/><circle cx="110" cy="-220" r="26" fill="#e8eef6"/><rect x="-190" y="60" width="380" height="200" fill="#1c3a24"/><g transform="translate(-170,-80)"><path d="M0 60 L70 0 L140 60Z" fill="#4a2e22"/><rect x="6" y="60" width="128" height="140" fill="#6a4a30"/></g><rect x="20" y="-140" width="170" height="200" fill="#c8b8a0"/><rect x="60" y="-90" width="70" height="60" fill="#ffd890"/></g><g class="rp" opacity="0">${[1, 2, 3, 4].map(i => `<ellipse rx="${i * 60}" ry="${i * 80}" fill="none" stroke="#cfe8ff" stroke-width="6" opacity=".6"/>`).join('')}</g></g><rect x="-190" y="-300" width="380" height="560" rx="20" fill="#cfe8ff" opacity=".08"/></g>`).firstChild;
    const yd = mir.querySelector('.yd'), rp = mir.querySelector('.rp');
    const sheet = html(w, `<g><path d="M260 480 Q480 440 700 480 L720 1130 Q480 1160 240 1130Z" fill="#cfc8bc" stroke="#7a7266" stroke-width="6"/><path d="M330 520 q20 300 0 600 M480 500 q-20 320 10 640 M620 520 q14 300 -6 600" stroke="#a8a094" stroke-width="5" fill="none"/></g>`).firstChild;
    const man = mk('man', w, 760, 1320, { scale: 1.6, dir: -1 }), kev = mk('kevin', w, 300, 1330, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 190, 1330, { scale: .98, dir: 1 }));
    scare(man, S); tl.set(man.sweat, { opacity: 0 }, S); calm(kev, S); calm(jul, S); blinks([kev, jul, man], S + 1, S + 22); motes(w, 22, 6, 40, 860, 300, 1300, S, 22);
    tl.set(man.armR, { rotation: -130, transformOrigin: TOP }, S + .4); tl.to(sheet, { y: -900, x: 200, rotation: 20, svgOrigin: '480 480', opacity: 0, duration: 1.2, ease: 'power2.in' }, S + .8); tl.set(man.armR, { rotation: 0, transformOrigin: TOP }, S + 2.0);
    sfx(ov, 'FWOOSH', 640, 420, S + .9, { size: 70, fill: '#e8e0d0', stroke: '#1a1410', hold: .7 });
    tl.fromTo(yd, { x: 0 }, { x: -6, duration: 2, yoyo: true, repeat: 10, ease: 'sine.inOut', immediateRender: false }, S + 2);
    tl.to(kev.mS, { opacity: 0, duration: .01 }, S + 2.2); tl.to(kev.mO, { opacity: 1, duration: .01 }, S + 2.2); tl.to(kev.mO, { opacity: 0, duration: .01 }, S + 3.0); tl.to(kev.mS, { opacity: 1, duration: .01 }, S + 3.0);
    zoomTo(cam, S + 1.6, 2, 1, 1.15, 480, 900, 'sine.inOut');
    talk(man, '4a', false); bubble(ov, 'Every doorway\nopens both ways.\nBut this one only\nopens at midnight.', 600, 200, '4a', { size: 42, fill: '#2f3542' });
    talk(kev, '4b', true); bubble(ov, 'Then we can\ngo home?', 320, 380, '4b', { size: 54 });
    talk(man, '4c', false); bubble(ov, "Only if you destroy\nwhat's wearing\nyour faces.", 600, 220, '4c', { size: 46, fill: '#ef4444', bg: '#10101a', stroke: '#8a2a2a' }); scare(kev, L('4c') + 1); scare(jul, L('4c') + 1);
    // midnight: the bell tolls, the mirror ripples, the doors shake
    const bT = 79.9; for (let i = 0; i < 6; i++) { sfx(ov, 'DONG', 760, 470 + (i % 2) * 40, bT + i, { size: 70, fill: '#ffd23f', stroke: '#2a1a08', hold: .6, rot: i % 2 ? 6 : -6 }); tl.fromTo(clock, { rotation: -3, svgOrigin: '760 300' }, { rotation: 3, svgOrigin: '760 300', duration: .12, yoyo: true, repeat: 3, immediateRender: false }, bT + i); }
    tl.set(rp, { opacity: 1 }, bT + .5); tl.fromTo(rp, { scale: .2, svgOrigin: '0 0' }, { scale: 1.6, svgOrigin: '0 0', duration: 1.2, repeat: 6, ease: 'none', immediateRender: false }, bT + .5); tl.fromTo(yd, { scaleX: 1 }, { scaleX: 1.04, svgOrigin: '0 0', duration: .3, yoyo: true, repeat: 20, ease: 'sine.inOut', immediateRender: false }, bT + .5);
    const glo = html(w, `<ellipse cx="480" cy="820" rx="300" ry="400" fill="url(#glowC)" opacity="0"/>`).firstChild; tl.to(glo, { opacity: .5, duration: 1 }, bT + .5);
    for (let i = 0; i < 10; i++) tl.fromTo(door, { x: 0 }, { x: 10, duration: .06, yoyo: true, repeat: 1, immediateRender: false }, 81.9 + i * .42);
    ['BANG!', 'BANG!', 'BANG!'].forEach((t, i) => sfx(ov, t, 130 + i * 30, 700 + i * 140, 82 + i * 1.3, { size: 80, fill: '#ef4444', stroke: '#1a0004', hold: .5, rot: i % 2 ? 8 : -8 }));
    scare(man, 82); fc(man, -1, MF, 84.2); talk(man, '4d', true); bubble(ov, "GO! I'll hold\nthem back!", 620, 520, '4d', { size: 56, fill: '#ef4444' }); tl.to(man.pos, { x: 260, duration: 1.0, ease: 'power2.in' }, 85.2); run(man, 85.2, 1.0);
    // Kevin grabs Julian's hand and they jump through
    const gT = 86.6; tl.set(kev.armR, { rotation: -60, transformOrigin: TOP }, gT); tl.to(jul.pos, { x: 360, duration: .3 }, gT); run(kev, gT + .2, 1.1); run(jul, gT + .2, 1.1);
    tl.to([kev.pos, jul.pos], { x: 480, y: 980, duration: 1.1, ease: 'power2.in' }, gT + .3); tl.to([kev.pos, jul.pos], { scale: .4, opacity: 0, duration: .5, ease: 'power2.in' }, gT + .9);
    const fl = blk(ov, 0); fl.setAttribute('fill', '#fff'); tl.to(fl, { opacity: .9, duration: .15 }, gT + 1.3).to(fl, { opacity: 0, duration: .4 }, gT + 1.5);
    sfx(ov, 'SPLOOSH', 480, 600, gT + 1.3, { size: 80, fill: '#cfe8ff', stroke: '#0a1420', hold: .8 });
    tl.to('#fade', { opacity: 1, duration: .4 }, Sn(5) - .5).to('#fade', { opacity: 0, duration: .4 }, Sn(5) + .2);
  }

  /* ============ 5 — HOME AGAIN (90–108) ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    yard(w, 'yg35');
    const kw = html(w, `<g transform="translate(470,420)"><defs><clipPath id="kc35"><rect x="0" y="0" width="240" height="200"/></clipPath></defs><rect x="-10" y="-10" width="260" height="220" fill="#3a2a1a"/><g clip-path="url(#kc35)"><g class="inK"><rect width="240" height="200" fill="#ffd890"/><rect y="150" width="240" height="50" fill="#a8744a"/></g></g><path d="M120 0 V200 M0 100 H240" stroke="#fff" stroke-width="8"/></g>`).firstChild; const inK = kw.querySelector('.inK');
    const dk = mk('kevin', inK, 80, 230, { scale: .7, dir: 1 }), dj = jul2(mk('julian', inK, 170, 230, { scale: .5, dir: -1 })); calm(dk, S); calm(dj, S);
    const kev = mk('kevin', w, 200, 1300, { scale: 1.45, dir: 1 }), jul = jul2(mk('julian', w, 300, 1300, { scale: .98, dir: 1 })); calm(kev, S); calm(jul, S); blinks([kev, jul], S + 2, S + 10);
    // the portal at the shed wall closes behind them
    const por = html(w, `<g transform="translate(150,980)"><ellipse rx="120" ry="170" fill="url(#glowC)" opacity=".8"/><ellipse rx="90" ry="140" fill="#e8ecf4" stroke="#fff" stroke-width="8"/></g>`).firstChild;
    tl.fromTo(por, { scale: 1, svgOrigin: '0 0', opacity: 1 }, { scale: 0, svgOrigin: '0 0', duration: .5, ease: 'back.in(2)', immediateRender: false }, S + 1.4);
    tl.fromTo([kev.pos, jul.pos], { x: i => i ? 160 : 140, y: 1000, rotation: -40 }, { x: i => i ? 300 : 200, y: 1300, rotation: 0, duration: .5, ease: 'power2.in', immediateRender: false }, S + .2);
    thud(ov, 'THUMP', 260, 1150, S + .7, { size: 70 }); shake(w, S + .7, 8, .3);
    talk(kev, '5a', true); bubble(ov, 'We made it!', 260, 900, '5a', { size: 60, fill: '#22c55e' }); tl.set(kev.armR, { rotation: -160, transformOrigin: TOP }, L('5a')).set(kev.armR, { rotation: 0, transformOrigin: TOP }, E('5a') + .5);
    talk(jul, '5b', true); bubble(ov, 'Mommy!', 360, 1000, '5b', { size: 70, fill: '#ef4444' });
    run(jul, 94.4, 1.3); tl.to(jul.pos, { x: 620, duration: 1.3, ease: 'none' }, 94.4); run(kev, 94.7, 1.2); tl.to(kev.pos, { x: 560, duration: 1.2, ease: 'power1.out' }, 94.7); rest(jul, 95.7); rest(kev, 95.9);
    tl.set(kev.armR, { rotation: -80, transformOrigin: TOP }, 95.8); scare(kev, 96.6); scare(jul, 96.6);
    // they look up at the kitchen window: their duplicates stare back
    zoomTo(cam, 97.0, 1.6, 1, 2.6, 590, 520, 'power2.inOut'); tl.to([headOf(kev), headOf(jul)], { rotation: -12, duration: .4 }, 97.0);
    const dkf = hollow(dk, 0), djf = hollow(dj, 0); tl.set([dkf, djf], { opacity: 0 }, 0); tl.set([dkf, djf], { opacity: 1 }, 98.6);
    tl.set(dk.armR, { rotation: -150, transformOrigin: TOP }, 101.4); const fin = html(headOf(dk), `<rect x="-3" y="4" width="6" height="30" rx="3" fill="#f8dcc4" stroke="#9a7a5a" stroke-width="1.5" opacity="0"/>`).firstChild; tl.set(fin, { opacity: 1 }, 101.6);
    bubble(ov, 'Shhhhhhh.', 450, 260, '5c', { size: 70, fill: '#ef4444', bg: '#10101a', stroke: '#8a2a2a', noTail: true });
    const dkk = blk(ov, 0); tl.to(dkk, { opacity: .35, duration: 2 }, 98.6);
    tl.to('#fade', { opacity: 1, duration: .4 }, Sn(6) - .5).to('#fade', { opacity: 0, duration: .4 }, Sn(6) + .1);
  }

  /* ============ 6 — THE FAMILY (108–135) ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#c8b8a0"/>${Array.from({ length: 22 }, (_, i) => `<path d="M0 ${i * 74} H900" stroke="#a8987e" stroke-width="5"/>`).join('')}`);
    const wnd = html(html(w, '<g></g>').firstChild, `<g transform="translate(130,240)"><defs><clipPath id="kc36"><rect x="0" y="0" width="640" height="760"/></clipPath></defs><rect x="-26" y="-26" width="692" height="812" fill="#3a2a1a"/><g clip-path="url(#kc36)"><g class="inK"></g></g><path d="M320 0 V760 M0 380 H640" stroke="#fff" stroke-width="14"/><rect x="0" y="0" width="640" height="760" fill="#cfe8ff" opacity=".1"/><g class="lat"><rect x="296" y="360" width="48" height="40" rx="6" fill="#999" stroke="#333" stroke-width="4"/></g></g>`).firstChild;
    const inK = wnd.querySelector('.inK'), lat = wnd.querySelector('.lat'); kitchen(inK, 'kg36'); html(inK, `<rect width="640" height="760" fill="#000" opacity=".1"/>`);
    const dk = mk('kevin', inK, 90, 820, { scale: 1.6, dir: 1 }), dj = jul2(mk('julian', inK, 560, 820, { scale: 1.1, dir: -1 })); calm(dk, S); calm(dj, S); hollow(dk, S); hollow(dj, S); grinOn(dk, S + .1); grinOn(dj, S + .1);
    const mom = mk('mom', inK, 330, 1020, { scale: 3.2, dir: -1 }); calm(mom, S); tl.set(mom.pos, { opacity: 0 }, 0);
    const dad = mk('dad', inK, 520, 1120, { scale: 3.4, dir: -1 }); calm(dad, S); tl.set(dad.pos, { opacity: 0 }, 0);
    html(w, `<rect y="1100" width="900" height="500" fill="#1c3a24"/><rect y="1060" width="900" height="50" fill="#6a6a6a"/>`);
    const kev = mk('kevin', w, 360, 1560, { scale: 2.6, dir: 1 }), jul = jul2(mk('julian', w, 700, 1560, { scale: 1.8, dir: -1 })); scare(kev, S); scare(jul, S);
    // Kevin pounds on the glass
    for (let i = 0; i < 6; i++) { const t = 108.4 + i * .4; tl.to(kev.armR, { rotation: -160, duration: .12, transformOrigin: TOP }, t).to(kev.armR, { rotation: -120, duration: .14, transformOrigin: TOP }, t + .14).to(kev.armL, { rotation: -160, duration: .12, transformOrigin: TOP }, t + .2).to(kev.armL, { rotation: -120, duration: .14, transformOrigin: TOP }, t + .32); }
    ['BANG', 'BANG', 'BANG'].forEach((t, i) => sfx(ov, t, 200 + i * 250, 560 + (i % 2) * 100, 108.4 + i * .8, { size: 74, fill: '#e8e0d0', stroke: '#0a0608', hold: .4, rot: i % 2 ? 6 : -6 }));
    shake(wnd.parentNode, 108.5, 5, 2);
    talk(kev, '6a', true); scare(kev, E('6a') + .05); bubble(ov, "MOM!\nThat's not us!", 450, 180, '6a', { size: 64, fill: '#ef4444' });
    // she comes slowly to the glass
    tl.to(mom.pos, { opacity: 1, duration: .6 }, 110.6); tl.fromTo(mom.pos, { x: 330, y: 900, scale: .55 }, { x: 330, y: 1020, scale: 1, duration: 1.6, ease: 'power1.out', immediateRender: false }, 110.6); walk(mom, 110.6, 1.6, .25, 16);
    tl.to([kev.armR, kev.armL], { rotation: -40, duration: .4, transformOrigin: TOP }, 111.4);
    // her wrist: three black marks
    const cu = wristCU(ov, '#f2d4bc', '#d86a8a', 112.2, 113.4, true);
    zoomTo(cam, 113.4, 4, 1, 1.25, 450, 560, 'sine.inOut');
    talk(mom, '6b', false); bubble(ov, "Kevin, sweetheart.\nYou're not supposed\nto be outside.", 450, 140, '6b', { size: 46, bg: '#fdf0e6', fill: '#8a3a4a', stroke: '#c9a888', noTail: true });
    // the smile stretches; the father steps in
    const sT = E('6b') + .1; hollow(mom, sT + .4); grinOn(mom, sT, 2.0);
    tl.set(dad.pos, { opacity: 1 }, sT + .5); tl.fromTo(dad.pos, { x: 760 }, { x: 540, duration: 1.0, ease: 'power1.out', immediateRender: false }, sT + .5); hollow(dad, sT + .5); grinOn(dad, sT + .5, 1.8);
    talk(jul, '6c', false); bubble(ov, "That's not Mommy.", 560, 1100, '6c', { size: 52 }); tl.set(jul.armR, { rotation: -60, transformOrigin: TOP }, L('6c'));
    // every window in the house unlocks
    const uT = 120.7; tl.to(lat, { x: 40, duration: .15 }, uT); zoomTo(cam, uT, .6, 1.25, 1, 450, 560);
    const wide = html(ov, `<g opacity="0"><rect width="900" height="1600" fill="#0e1626"/><rect x="80" y="420" width="740" height="760" fill="#c8b8a0" stroke="#4a3e32" stroke-width="8"/><path d="M40 430 L450 150 L860 430Z" fill="#3a2a2a"/><rect y="1180" width="900" height="420" fill="#1c3a24"/>${[[150, 500], [380, 500], [610, 500], [150, 820], [610, 820]].map(([x, y]) => `<g><rect x="${x}" y="${y}" width="140" height="180" fill="#ffd890" stroke="#3a2a1a" stroke-width="8"/><ellipse cx="${x + 70}" cy="${y + 90}" rx="34" ry="40" fill="#f2d4bc"/><path d="M${x + 44} ${y + 98} Q${x + 70} ${y + 130} ${x + 96} ${y + 98} Q${x + 70} ${y + 110} ${x + 44} ${y + 98}Z" fill="#5a0c18"/><ellipse cx="${x + 58}" cy="${y + 82}" rx="6" ry="8" fill="#050308"/><ellipse cx="${x + 82}" cy="${y + 82}" rx="6" ry="8" fill="#050308"/></g>`).join('')}<rect x="380" y="820" width="140" height="360" fill="#5a3a2a" stroke="#2a1a10" stroke-width="6"/></g>`).firstChild;
    tl.set(wide, { opacity: 1 }, uT + .3).set(wide, { opacity: 0 }, 124.0);
    ['click', 'click', 'click', 'click', 'click'].forEach((t, i) => sfx(ov, t, [220, 450, 680, 220, 680][i], [480, 480, 480, 800, 800][i], uT + .4 + i * .14, { size: 48, fill: '#fff', stroke: '#0a0a10', hold: .6 }));
    tl.fromTo(wide, { scale: 1, svgOrigin: '450 800' }, { scale: 1.15, svgOrigin: '450 800', duration: 3.4, ease: 'none', immediateRender: false }, uT + .3);
    bubble(ov, 'Welcome home.', 450, 1300, '6d', { size: 80, fill: '#ef4444', bg: '#10101a', stroke: '#8a2a2a', noTail: true });
    // cut to black; narrator
    const bl = blk(ov, 0); tl.set(bl, { opacity: 1 }, 124.0);
    const n1 = html(ov, `<g opacity="0"><text x="450" y="700" text-anchor="middle" class="bang" font-size="62" fill="#e8e4dc">WILL KEVIN &amp; JULIAN</text><text x="450" y="780" text-anchor="middle" class="bang" font-size="62" fill="#e8e4dc">EVER GET THEIR REAL</text><text x="450" y="860" text-anchor="middle" class="bang" font-size="62" fill="#e8e4dc">FAMILY BACK?</text></g>`).firstChild;
    tl.to(n1, { opacity: 1, duration: .5 }, L('6e')).to(n1, { opacity: 0, duration: .4 }, L('6e') + 3.6);
    const n2 = html(ov, `<g opacity="0"><text x="450" y="660" text-anchor="middle" class="bang" font-size="56" fill="#cfd6e6">DON'T OPEN THE WINDOW</text><text x="450" y="800" text-anchor="middle" class="bang" font-size="120" fill="#ef4444">PART 4</text><text x="450" y="900" text-anchor="middle" class="bang" font-size="48" fill="#e8e4dc">THE FINAL EPISODE</text></g>`).firstChild;
    tl.fromTo(n2, { opacity: 0, scale: .9, svgOrigin: '450 780' }, { opacity: 1, scale: 1, svgOrigin: '450 780', duration: .6, immediateRender: false }, L('6e') + 4.1);
  }
