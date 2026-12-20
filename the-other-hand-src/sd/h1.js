  const DK = '#0a0a16', EYW = '<ellipse cx="-16" cy="4" rx="7" ry="10" fill="#e8f0ff"/><ellipse cx="16" cy="4" rx="7" ry="10" fill="#e8f0ff"/>';
  const longHair = c => hairP(c, `<path d="M-46 -6 Q-56 40 -42 90 L-30 90 Q-38 40 -36 -4Z M46 -6 Q56 40 42 90 L30 90 Q38 40 36 -4Z" fill="${c}"/>`);
  CAST.dalia = person('#c98e62', '#f0b43a', '#3a4a6a', '#222', longHair('#1a1018'), {});
  CAST.dad = person('#d8a67c', '#6a4a3a', '#3a3a44', '#222', hairP('#9a9a9a'), { face: '<g fill="none" stroke="#333" stroke-width="3.5"><circle cx="-16" cy="5" r="12"/><circle cx="16" cy="5" r="12"/><path d="M-4 4h8"/></g><path d="M-30 20 Q0 34 30 20 Q18 38 0 38 Q-18 38 -30 20Z" fill="#aaa" opacity=".7"/>' });
  CAST.mom = person('#cf9a72', '#a05a8a', '#5a3a5a', '#222', longHair('#3a2418'), {});
  CAST.sd = person(DK, DK, DK, DK, hairP(DK, `<path d="M-46 -6 Q-56 40 -42 90 L-30 90 Q-38 40 -36 -4Z M46 -6 Q56 40 42 90 L30 90 Q38 40 36 -4Z" fill="${DK}"/>`), { eyes: EYW, noBrows: true, mouth: '<path class="mS" d="M0 0" />' });
  CAST.sdad = person(DK, DK, DK, DK, hairP(DK), { eyes: EYW, noBrows: true, mouth: '<path class="mS" d="M0 0" />' });
  const BOOK = '<g class="kat"><rect x="-26" y="36" width="52" height="64" rx="5" fill="#a0522d" stroke="#5a2a10" stroke-width="4"/><rect x="-18" y="46" width="36" height="12" fill="#f0d8a0"/><path d="M-18 70 h36" stroke="#f0d8a0" stroke-width="4"/></g>';
  const PH = '<g class="kat"><rect x="-12" y="40" width="24" height="42" rx="5" fill="#1a1a22" stroke="#555" stroke-width="3"/><rect x="-8" y="45" width="16" height="30" rx="2" fill="#7ab8ff"/></g>';
  const P = (k, p, x, y, o = {}) => mk(k, p, x, y, { scale: o.scale || 1.55, dir: o.dir || 1, hold: o.hold || '', shadow: o.shadow });
  // shadow silhouette: flat=true lies on ground (skewed), else upright on wall
  const SH = (name, p, x, y, o = {}) => { const w = html(p, `<g transform="translate(${x},${y})" opacity="${o.op || .78}"><g transform="${o.flat ? `translate(${(o.dir || 1) * -210},16) skewX(${(o.dir || 1) * -52}) scale(1,.5)` : ''}"></g></g>`).firstChild; const c = mk(name, w.firstChild, 0, 0, { scale: o.scale || 1.55, dir: o.dir || 1, shadow: false, hold: o.hold || '' }); c.wrap = w; return c; };
  const wave = (c, t, n = 4) => { for (let i = 0; i < n; i++) tl.to(c.armR, { rotation: -150, duration: .28, transformOrigin: TOP }, t + i * .55).to(c.armR, { rotation: -115, duration: .28, transformOrigin: TOP }, t + i * .55 + .28); };
  const arm = (c, t, r = -90) => tl.to(c.armR, { rotation: r, duration: .5, transformOrigin: TOP, ease: 'power2.out' }, t);
  const stepSfx = [];
  const name = (p, x, y, t0, t1, txt, col = '#ffd23f') => { const g = html(p, `<g opacity="0"><rect x="${x - txt.length * 15 - 24}" y="${y - 40}" width="${txt.length * 30 + 48}" height="60" rx="30" fill="#0c0a10" opacity=".85" stroke="${col}" stroke-width="4"/><text x="${x}" y="${y + 2}" text-anchor="middle" class="bang" font-size="42" fill="${col}">${esc(txt)}</text></g>`).firstChild; tl.fromTo(g, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t1); return g; };
  const big = (p, t0, txt, y, col = '#fff', fs = 110, st = '#000') => { const g = html(p, `<g opacity="0"><text x="450" y="${y}" text-anchor="middle" class="bang" font-size="${fs}" fill="${col}" stroke="${st}" stroke-width="14" paint-order="stroke">${esc(txt)}</text></g>`).firstChild; tl.fromTo(g, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .35, ease: 'back.out(2)', immediateRender: false }, t0); return g; };
  const bgc = (p, a, b) => html(p, `<defs>${GL('g' + a.slice(1) + b.slice(1), a, b)}</defs><rect width="900" height="1600" fill="url(#g${a.slice(1)}${b.slice(1)})"/>`);
  const street = (p, tone = 'day') => { const sk = tone === 'day' ? ['#9ad0f0', '#fbe6c0'] : ['#1a1a3a', '#4a3a5a']; bgc(p, sk[0], sk[1]);
    html(p, `<circle cx="720" cy="300" r="70" fill="#fff6c8"/>`);
    html(p, `<rect x="0" y="560" width="300" height="640" fill="#c9a07a"/><rect x="300" y="500" width="300" height="700" fill="#b8896a"/><rect x="600" y="580" width="300" height="620" fill="#d8b890"/>`);
    html(p, [40, 140, 340, 440].map(x => `<rect x="${x}" y="${x > 300 ? 560 : 620}" width="70" height="100" fill="#fff6d0" opacity=".8"/>`).join(''));
    html(p, `<g transform="translate(640,770)"><rect x="-60" y="-210" width="320" height="420" fill="#f2d8b0" stroke="#6a4a2a" stroke-width="6"/><rect x="-60" y="-210" width="320" height="70" fill="#c83a4a"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${-60 + i * 40}" y="-210" width="20" height="70" fill="#fff"/>`).join('')}<text x="100" y="-160" text-anchor="middle" class="bang" font-size="36" fill="#5a2a10">BAKERY</text><rect x="20" y="-90" width="160" height="260" fill="#4a3022"/><rect x="40" y="-70" width="120" height="120" fill="#ffe6a0" opacity=".85"/><circle cx="50" cy="40" r="6" fill="#ffd23f"/></g>`);
    html(p, `<rect y="1180" width="900" height="420" fill="#5a5a66"/><rect y="1180" width="900" height="26" fill="#8a8a96"/><path d="M0 1500 H900" stroke="#e8e8e0" stroke-width="8" stroke-dasharray="60 50" opacity=".6"/>`); };
  const room = (p, mode = 'night') => { const n = mode === 'night'; bgc(p, n ? '#10162e' : '#f4d8a8', n ? '#1e2442' : '#e8c088');
    html(p, `<rect y="1180" width="900" height="420" fill="${n ? '#2a2236' : '#b08a62'}"/><rect y="1170" width="900" height="16" fill="${n ? '#14102a' : '#8a6a44'}"/>`);
    const w = html(p, `<g transform="translate(450,540)"><rect x="-200" y="-260" width="400" height="520" rx="10" fill="${n ? '#0a1030' : '#bfe4ff'}" stroke="${n ? '#3a4a7a' : '#8a6a44'}" stroke-width="12"/>${n ? '<circle cx="90" cy="-120" r="52" fill="#e8eef6"/>' + Array.from({ length: 14 }, () => `<circle cx="${rnd(-180, 180)}" cy="${rnd(-240, 240)}" r="3" fill="#fff"/>`).join('') : '<circle cx="90" cy="-120" r="70" fill="#fff6c8"/>'}<path d="M0 -260 V260 M-200 0 H200" stroke="${n ? '#3a4a7a' : '#8a6a44'}" stroke-width="8"/></g>`).firstChild; return w; };

  /* ============ 1 — THE STREET ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const A = vw(sc, S - .2, L('1b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    street(A); const dl = P('dalia', A, -120, 1400, { scale: 1.9 }), sd = SH('sd', A, -300, 1405, { flat: true, scale: 1.9 });
    calm(dl, 0); walk(dl, S + .5, 9, .45, 16); tl.to(dl.pos, { x: 300, duration: 9, ease: 'none' }, S + .5); walk(sd, S + .5, 9, .45, 16); tl.to(sd.wrap, { x: 80, duration: 4.5, ease: 'none' }, S + .5);
    // shadow runs ahead and waves before her
    tl.to(sd.wrap, { x: 440, duration: 1.5, ease: 'none' }, S + 5); rest(sd, S + 6.6); wave(sd, S + 6.8, 3);
    const dad = P('dad', A, 760, 1400, { scale: 1.9, dir: -1 }); blinks([dad], S, L('1b'));
    const ttl = html(A, `<g opacity="0"><text x="450" y="330" text-anchor="middle" class="bang" font-size="56" fill="#fff" stroke="#3a2a1a" stroke-width="10" paint-order="stroke">EPISODE 4</text><text x="450" y="470" text-anchor="middle" class="bang" font-size="130" fill="#ffd23f" stroke="#3a2a1a" stroke-width="14" paint-order="stroke">THE OTHER HAND</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .5 }, S + .5).to(ttl, { opacity: 0, duration: .5 }, S + 4.4);
    // B: the bakery, two years
    const B = vw(sc, L('1b') - .25, L('1d') - .15, .3);
    street(B); const d2 = P('dad', B, 740, 1400, { scale: 2, dir: -1 }), da = P('dalia', B, -100, 1400, { scale: 2 }); calm(da, 0); walk(da, L('1b'), 4.6, .45, 16); tl.to(da.pos, { x: 330, duration: 4.6, ease: 'none' }, L('1b')); rest(da, L('1b') + 4.7);
    scare(da, L('1b') + 3.4); const ssh = SH('sd', B, -280, 1405, { flat: true, scale: 2 }); walk(ssh, L('1b'), 4.6, .45, 16); tl.to(ssh.wrap, { x: 150, duration: 4.6, ease: 'none' }, L('1b')); rest(ssh, L('1b') + 4.7);
    big(B, L('1b') + 3.2, 'TWO YEARS', 360, '#fff', 110);
    const C = html(B, `<g opacity="0"><rect x="90" y="420" width="720" height="150" rx="30" fill="#0c0a10" opacity=".85" stroke="#ff8a6a" stroke-width="6"/><text x="450" y="520" text-anchor="middle" class="bang" font-size="54" fill="#ff8a6a">NEITHER HAD CALLED</text></g>`).firstChild; tl.to(C, { opacity: 1, duration: .3 }, L('1c') + .4);
    // C: shadow waves, she hurries off
    const Cv = vw(sc, L('1d') - .25, Sn(2) + .3, .3);
    street(Cv); const d3 = P('dad', Cv, 740, 1400, { scale: 2, dir: -1 }); const da3 = P('dalia', Cv, 470, 1400, { scale: 2 }); calm(da3, 0);
    const s3 = SH('sd', Cv, 330, 1405, { flat: true, scale: 2 });
    walk(da3, L('1d'), 2.6, .45, 16); tl.to(da3.pos, { x: 560, duration: 2.6, ease: 'none' }, L('1d')); rest(da3, L('1d') + 2.7);
    walk(s3, L('1d'), 2.0, .45, 16); tl.to(s3.wrap, { x: 560, duration: 2.0, ease: 'none' }, L('1d')); rest(s3, L('1d') + 2.1); wave(s3, L('1e') + .3, 4);
    tl.to(headOf(d3), { rotation: -10, duration: .4 }, L('1f')); sfx(Cv, '?!', 700, 880, L('1f') + .2, { size: 120, fill: '#fff' });
    tl.set(da3.pos, { scaleX: -1 }, L('1f') + .1); run(da3, L('1f') + .2, 3.2); tl.to(da3.pos, { x: -200, duration: 3.2, ease: 'power1.in' }, L('1f') + .2); scare(da3, L('1f') + .1);
    run(s3, L('1f') + .5, 2.8); tl.to(s3.wrap, { x: -300, duration: 2.8, ease: 'power1.in' }, L('1f') + .5);
  }

  /* ============ 2 — THE MESSAGE ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const A = vw(sc, S - .2, L('2b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    room(A, 'night'); html(A, `<rect x="560" y="1020" width="240" height="14" fill="#3a2a1a"/><rect x="580" y="1034" width="14" height="150" fill="#3a2a1a"/><rect x="766" y="1034" width="14" height="150" fill="#3a2a1a"/>`);
    const ph = html(A, `<g class="ph" transform="translate(680,1000)"><rect x="-30" y="-6" width="60" height="8" rx="3" fill="#1a1a22"/><rect x="-24" y="-3" width="48" height="5" fill="#7ab8ff"/></g>`).firstChild;
    glowDot(A, 680, 980, 120, '#7ab8ff', .35);
    const dl = P('dalia', A, 240, 1390, { scale: 1.9 }); calm(dl, 0); blinks([dl], S, L('2b')); tl.to(headOf(dl), { rotation: 8, duration: .8 }, L('2a') + 1.5);
    const sh = SH('sd', A, 560, 1000, { scale: 1.9, dir: -1, op: .7 }); tl.fromTo(sh.pos, { opacity: 0 }, { opacity: 1, duration: .6, immediateRender: false }, L('2a') + .2); tl.to(sh.wrap, { x: 660, duration: 1.6, ease: 'power1.inOut' }, L('2a') + .8); arm(sh, L('2a') + 1.9, -75); scare(dl, L('2a') + 2.3);
    tab(A, L('2a') + .1, L('2a') + 2.4, 'THAT NIGHT', '', '#8ab0ff');
    // B: the message
    const B = vw(sc, L('2b') - .25, L('2c') - .15, .3);
    bgc(B, '#070a18', '#10162e'); glowDot(B, 450, 800, 700, '#7ab8ff', .25);
    html(B, `<rect x="190" y="260" width="520" height="1000" rx="70" fill="#14141c" stroke="#555" stroke-width="10"/><rect x="215" y="300" width="470" height="920" rx="40" fill="#101830"/><text x="450" y="380" text-anchor="middle" class="bang" font-size="42" fill="#9ab0d0">DAD</text><circle cx="450" cy="345" r="0" fill="#fff"/>`);
    const bub = html(B, `<g opacity="0"><rect x="230" y="450" width="400" height="260" rx="34" fill="#e6ecf8"/><path d="M250 700 L226 746 L290 706Z" fill="#e6ecf8"/><text x="250" y="520" class="bang" font-size="36" fill="#14182a">I found your mother's</text><text x="250" y="570" class="bang" font-size="36" fill="#14182a">recipe book.</text><text x="250" y="650" class="bang" font-size="44" fill="#2a5aaa">Want it?</text></g>`).firstChild;
    tl.fromTo(bub, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .5, ease: 'back.out(2)', immediateRender: false }, L('2b') + .5);
    const dots = html(B, `<g opacity="0"><circle cx="270" cy="860" r="12" fill="#6a7a9a"/><circle cx="310" cy="860" r="12" fill="#6a7a9a"/><circle cx="350" cy="860" r="12" fill="#6a7a9a"/></g>`).firstChild; tl.to(dots, { opacity: 1, duration: .3 }, L('2b') + 2.6);
    // C: facedown
    const C = vw(sc, L('2c') - .25, L('2d') - .15, .3);
    room(C, 'night'); html(C, `<rect x="360" y="1000" width="240" height="14" fill="#3a2a1a"/>`);
    const fd = html(C, `<g transform="translate(480,990)"><rect x="-40" y="-14" width="80" height="14" rx="4" fill="#7ab8ff"/></g>`).firstChild; const fdg = fd.firstChild; tl.fromTo(fd, { rotation: 0, y: -80 }, { rotation: 0, y: 0, duration: .25, ease: 'bounce.out', immediateRender: false }, L('2c') + .7); tl.set(fdg, { fill: '#1a1a22' }, L('2c') + .7);
    const d2 = P('dalia', C, 260, 1390, { scale: 1.9 }); scare(d2, L('2c') - .2); arm(d2, L('2c') + .3, -60); tl.to(d2.armR, { rotation: 10, duration: .3, transformOrigin: TOP }, L('2c') + 1.1); blinks([d2], L('2c'), L('2d'));
    const sh2 = SH('sd', C, 130, 1390, { scale: 1.9, op: .6 });
    // D: morning, shadow takes phone, she snatches
    const Dv = vw(sc, L('2d') - .25, Sn(3) + .3, .3);
    room(Dv, 'day'); html(Dv, `<rect x="360" y="1000" width="240" height="14" fill="#6a4a2a"/>`);
    const ph2 = html(Dv, `<g transform="translate(480,990)"><g><rect x="-40" y="-14" width="80" height="14" rx="4" fill="#1a1a22"/></g></g>`).firstChild;
    const sd = SH('sd', Dv, 700, 1390, { scale: 1.9, dir: -1, op: .78 }); const d3 = P('dalia', Dv, 200, 1390, { scale: 1.9 }); calm(d3, 0);
    tl.to(sd.wrap, { x: 560, duration: .9, ease: 'power1.inOut' }, L('2d') + .3); arm(sd, L('2d') + 1.2, -80); tl.to(ph2.firstChild, { x: 40, y: -90, rotation: -50, duration: .8 }, L('2d') + 1.5);
    scare(d3, L('2d') + 2.6); run(d3, L('2d') + 3.2, .5); tl.to(d3.pos, { x: 440, duration: .5, ease: 'power3.in' }, L('2d') + 3.2); arm(d3, L('2d') + 3.5, -100);
    sfx(Dv, 'SNATCH!', 450, 640, L('2e') + .1, { size: 100, fill: '#ffd23f' }); shake(Dv, L('2e') + .1, 14, .5); tl.to(sd.wrap, { x: 780, duration: .5 }, L('2e') + .2);
  }

  /* ============ 3 — THREE DAYS ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const A = vw(sc, S - .2, L('3c') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    const w = room(A, 'day');
    const cur = [html(A, `<rect x="250" y="270" width="220" height="560" fill="#c8506a" opacity=".95"/>`).firstChild, html(A, `<rect x="430" y="270" width="220" height="560" fill="#c8506a" opacity=".95"/>`).firstChild];
    tl.to(cur[0], { x: -170, duration: .7 }, L('3b') + .2); tl.to(cur[1], { x: 170, duration: .7 }, L('3b') + .2);
    const chair = html(A, `<g transform="translate(180,1380)"><rect x="-50" y="-100" width="100" height="14" fill="#6a4a2a"/><rect x="-46" y="-240" width="12" height="150" fill="#6a4a2a"/><rect x="-46" y="-240" width="100" height="14" fill="#6a4a2a"/><rect x="-44" y="-86" width="10" height="90" fill="#6a4a2a"/><rect x="34" y="-86" width="10" height="90" fill="#6a4a2a"/></g>`).firstChild;
    tl.to(chair, { x: 450, duration: 1.4, ease: 'power1.inOut' }, L('3b') + 1.6);
    const dl = P('dalia', A, 700, 1390, { scale: 1.9, dir: -1 }); calm(dl, 0); blinks([dl], S, L('3c')); tl.to(dl.armR, { rotation: -40, duration: .4, transformOrigin: TOP }, L('3a') + 1.2); scare(dl, L('3a') + 1.6);
    const sh = SH('sd', A, 130, 1390, { scale: 1.9, op: .7 }); tl.fromTo(sh.wrap, { x: 130 }, { x: 330, duration: 1.2, ease: 'power1.inOut', immediateRender: false }, L('3a') + 1.2); arm(sh, L('3b') + .1, -150); tl.to(sh.wrap, { x: 130, duration: .8 }, L('3b') + 1.0); arm(sh, L('3b') + 1.3, -40); tl.to(sh.wrap, { x: 450, duration: 1.4, ease: 'power1.inOut' }, L('3b') + 1.6);
    ['DAY 1', 'DAY 2', 'DAY 3'].forEach((t, i) => tab(A, S + 1.2 + i * 2.8, S + 3.6 + i * 2.8, t, '', '#ffd23f'));
    // B: holds the door
    const B = vw(sc, L('3c') - .25, Sn(4) + .3, .3);
    bgc(B, '#f0dcb4', '#d8b080'); html(B, `<rect y="1180" width="900" height="420" fill="#a8825a"/>`);
    const dr = html(B, `<g transform="translate(450,1180)"><rect x="-190" y="-760" width="380" height="760" fill="#5a3a22" stroke="#2a1a0c" stroke-width="10"/><rect x="-150" y="-720" width="130" height="300" fill="#6a4a2e"/><rect x="20" y="-720" width="130" height="300" fill="#6a4a2e"/><circle cx="120" cy="-330" r="16" fill="#ffd23f"/></g>`).firstChild;
    const dl2 = P('dalia', B, 190, 1390, { scale: 2 }); tl.set(dl2.armR, { rotation: -80, transformOrigin: TOP }, 0); scare(dl2, L('3c') + .5);
    const sd2 = SH('sd', B, 600, 1390, { scale: 2, dir: -1, op: .8 }); arm(sd2, L('3c') + .4, -95);
    tl.fromTo(dl2.pos, { x: 190 }, { x: 330, duration: .6, ease: 'power1.in', immediateRender: false }, L('3c') + .8); tl.to(dl2.pos, { x: 270, duration: .3 }, L('3c') + 1.4); tl.to(dl2.pos, { x: 330, duration: .6 }, L('3c') + 1.9); tl.to(dl2.pos, { x: 270, duration: .3 }, L('3c') + 2.5);
    sfx(B, 'BLOCKED', 450, 380, L('3c') + 1.2, { size: 90, fill: '#c0392b' });
  }

  /* ============ 4 — DAY FOUR ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const A = vw(sc, S - .2, L('4d') - .1, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#9ad0f0', '#fbe6c0'); html(A, `<rect x="380" y="440" width="520" height="780" fill="#b8896a"/><rect x="540" y="620" width="240" height="560" fill="#4a3022"/><rect x="560" y="640" width="200" height="200" fill="#ffe6a0" opacity=".8"/><rect y="1180" width="900" height="420" fill="#7a7a84"/><rect y="1180" width="900" height="22" fill="#a0a0aa"/>`);
    const dad = P('dad', A, 180, 1400, { scale: 2, hold: BOOK }); tl.set(dad.armR, { rotation: -70, transformOrigin: TOP }, 0); calm(dad, 0); blinks([dad], S, L('4c'));
    const sdd = SH('sdad', A, 20, 1405, { flat: true, scale: 2, dir: 1, op: .7 });
    const dl = P('dalia', A, 700, 1330, { scale: 1.9, dir: -1 }); scare(dl, L('4b')); blinks([dl], S, L('4c'));
    const sds = SH('sd', A, 880, 1335, { flat: true, scale: 1.9, dir: -1, op: .78 });
    tab(A, L('4a') + .4, L('4b') - .1, 'DAY 4', '', '#ffd23f'); tab(A, L('4b') + .1, L('4c') - .1, 'SHE FREEZES', '', '#ff8a6a');
    tl.to(sds.wrap, { x: 560, duration: 1.4, ease: 'power1.inOut' }, L('4c')); walk(sds, L('4c'), 1.4, .45, 14); rest(sds, L('4c') + 1.5); arm(sds, L('4c') + 1.5, -75);
    // B: shadows meet hands
    const B = vw(sc, L('4d') - .25, Sn(5) + .3, .3);
    bgc(B, '#e8d0a0', '#c8a070'); html(B, `<rect y="900" width="900" height="700" fill="#b08858"/>`);
    const s1 = SH('sd', B, 150, 1260, { flat: true, scale: 3.1, op: .85 }), s2 = SH('sdad', B, 750, 1260, { flat: true, scale: 3.1, dir: -1, op: .85 });
    tl.set(s1.armR, { rotation: -75, transformOrigin: TOP }, 0); tl.fromTo(s2.armR, { rotation: 0 }, { rotation: -75, duration: .8, transformOrigin: TOP, immediateRender: false }, L('4d') + 1.4);
    tl.to(s1.wrap, { x: 330, duration: 1.8, ease: 'power1.inOut' }, L('4d') + .8); tl.to(s2.wrap, { x: 590, duration: 1.8, ease: 'power1.inOut' }, L('4d') + 1.4);
    glowDot(B, 460, 1000, 200, '#ffe6a0', .0); const gl = glowX(B, 460, 1000, 220, '#ffe6a0'); tl.to(gl, { opacity: 1, duration: 1 }, L('4d') + 3.2);
    const dd = html(B, `<g opacity="0"><text x="450" y="420" text-anchor="middle" class="bang" font-size="100" fill="#fff" stroke="#3a2a1a" stroke-width="12" paint-order="stroke">HIS SHADOW</text><text x="450" y="540" text-anchor="middle" class="bang" font-size="100" fill="#ffd23f" stroke="#3a2a1a" stroke-width="12" paint-order="stroke">REACHED BACK</text></g>`).firstChild; tl.to(dd, { opacity: 1, duration: .4 }, L('4d') + 2.6);
  }

  /* ============ 5 — THE BOOK ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const A = vw(sc, S - .2, L('5c') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#6a4a30', '#c8a070'); html(A, `<rect y="1200" width="900" height="400" fill="#4a3220"/>`); glowDot(A, 450, 800, 600, '#ffd9a0', .3);
    const dd = P('dad', A, 130, 1380, { scale: 1.8 }), dm = P('dalia', A, 770, 1380, { scale: 1.8, dir: -1 }), mm = P('mom', A, 450, 1380, { scale: 1.8 });
    tl.set([dd.armR, dm.armR], { rotation: -85, transformOrigin: TOP }, 0); scare(dd, S); scare(dm, S); calm(mm, 0); tl.set([mm.armR, mm.armL], { rotation: -75, transformOrigin: TOP }, 0);
    tl.to(dd.armR, { rotation: -105, duration: .25, yoyo: true, repeat: 7, transformOrigin: TOP }, S + .8); tl.to(dm.armR, { rotation: -105, duration: .25, yoyo: true, repeat: 7, transformOrigin: TOP }, S + 1.1);
    name(A, 450, 700, S + .3, L('5b'), 'THE ARGUMENT', '#ff8a6a'); sfx(A, '!!', 450, 560, S + 1, { size: 110, fill: '#ff5a3a' });
    const bb = html(A, `<g opacity="0"><rect x="150" y="260" width="600" height="190" rx="46" fill="#fff" stroke="#3a2418" stroke-width="7"/><text x="450" y="340" text-anchor="middle" class="bang" font-size="52" fill="#3a2418">KEEP SHOWING UP</text><text x="450" y="410" text-anchor="middle" class="bang" font-size="52" fill="#3a2418">FOR EACH OTHER</text></g>`).firstChild; tl.fromTo(bb, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)', svgOrigin: '450 440', immediateRender: false }, L('5b'));
    // B: takes the book
    const B = vw(sc, L('5c') - .25, L('5d') - .15, .3);
    bgc(B, '#9ad0f0', '#fbe6c0'); html(B, `<rect x="380" y="440" width="520" height="780" fill="#b8896a"/><rect x="540" y="620" width="240" height="560" fill="#4a3022"/><rect y="1180" width="900" height="420" fill="#7a7a84"/>`);
    const fb = P('dad', B, 160, 1400, { scale: 2, hold: BOOK }); tl.set(fb.armR, { rotation: -80, transformOrigin: TOP }, 0);
    const dl = P('dalia', B, 780, 1400, { scale: 2, dir: -1 }); const sd = SH('sd', B, 840, 1405, { flat: true, scale: 2, dir: -1, op: .75 });
    walk(dl, L('5c') + .2, 1.6, .45, 14); tl.to(dl.pos, { x: 450, duration: 1.6, ease: 'none' }, L('5c') + .2); walk(sd, L('5c') + .2, 1.6, .45, 14); tl.to(sd.wrap, { x: 330, duration: 1.6, ease: 'none' }, L('5c') + .2);
    rest(dl, L('5c') + 1.9); rest(sd, L('5c') + 1.9); arm(dl, L('5c') + 2.0, -85);
    const bk = html(B, `<g transform="translate(300,1350)"><g>${BOOK}</g></g>`).firstChild; tl.to(fb.armR, { rotation: -105, duration: .4, transformOrigin: TOP }, L('5c') + 2.0);
    const ck = html(B, `<g opacity="0"><text x="450" y="500" text-anchor="middle" class="bang" font-size="110" fill="#fff" stroke="#3a2a1a" stroke-width="12" paint-order="stroke">TOGETHER</text></g>`).firstChild; tl.to(ck, { opacity: 1, duration: .4 }, L('5c') + 2.3);
    // C: come in / awkward smile
    const C = vw(sc, L('5d') - .25, Sn(6) + .3, .3);
    html(C, `<rect width="900" height="1600" fill="#3a2a20"/>`); bgc(C, '#4a3626', '#8a6a44'); html(C, `<rect y="1200" width="900" height="400" fill="#3a2a1c"/>`); glowDot(C, 450, 700, 600, '#ffd9a0', .4);
    const dl2 = P('dalia', C, 250, 1390, { scale: 2 }), dd2 = P('dad', C, 660, 1390, { scale: 2, dir: -1, hold: BOOK }); tl.set(dd2.armR, { rotation: -75, transformOrigin: TOP }, 0); blinks([dl2, dd2], L('5d'), Sn(6)); talk(dl2, '5d');
    bubble(C, 'Come in.', 250, 760, '5d', { h: 100 });
    tl.to(dd2.bob, { y: -8, duration: .3, yoyo: true, repeat: 3 }, L('5e') + .2);
    ['...', '...'].forEach((t, i) => { const g = html(C, `<g opacity="0"><rect x="${i ? 560 : 160}" y="800" width="190" height="90" rx="40" fill="#fff" stroke="#1b1230" stroke-width="6"/><text x="${i ? 655 : 255}" y="865" text-anchor="middle" class="bang" font-size="56" fill="#1b1230">...</text></g>`).firstChild; tl.to(g, { opacity: 1, duration: .25 }, L('5e') + 1.5 + i * .7).to(g, { opacity: 0, duration: .25 }, Sn(6) - .4); });
  }

  /* ============ 6 — THE WALL ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S); const END = TM.total;
    const A = vw(sc, S - .2, END, .3); tl.set(A, { opacity: 1 }, END - .01);
    bgc(A, '#f0c880', '#d8a060'); html(A, `<rect y="1300" width="900" height="300" fill="#a8784a"/><path d="M0 0 L900 0 L900 160 Q450 220 0 160Z" fill="#fff0c8" opacity=".5"/>`);
    html(A, `<rect x="130" y="260" width="640" height="900" rx="14" fill="#fff6d8" opacity=".45"/>`);
    const s1 = SH('sd', A, 330, 1180, { scale: 2.5, op: .8 }), s2 = SH('sdad', A, 560, 1180, { scale: 2.5, dir: -1, op: .8 });
    tl.set(s1.armR, { rotation: -20, transformOrigin: TOP }, 0); tl.set(s2.armR, { rotation: -20, transformOrigin: TOP }, 0);
    tl.fromTo([s1.wrap, s2.wrap], { opacity: 0 }, { opacity: .8, duration: .8, immediateRender: false }, S + .4);
    tl.fromTo(s1.wrap, { x: 150 }, { x: 360, duration: 3, ease: 'power1.inOut', immediateRender: false }, S + .4); tl.fromTo(s2.wrap, { x: 750 }, { x: 550, duration: 3, ease: 'power1.inOut', immediateRender: false }, S + .4);
    for (let i = 0; i < 24; i++) { const d = html(A, `<circle r="${rnd(2, 5)}" fill="#fff6c8" opacity=".5"/>`).firstChild; tl.fromTo(d, { x: rnd(0, 900), y: rnd(300, 1200) }, { y: '-=120', x: '+=40', duration: rnd(4, 7), repeat: 8, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0); }
    const te = html(A, `<g opacity="0"><text x="450" y="520" text-anchor="middle" class="bang" font-size="60" fill="#5a3a1a">NEITHER MOVED FIRST</text><text x="450" y="1480" text-anchor="middle" class="bang" font-size="44" fill="#5a3a1a" opacity=".8">EPISODE 4 · THE OTHER HAND</text></g>`).firstChild; tl.to(te, { opacity: 1, duration: 1 }, L('6b') + 1.2);
  }
