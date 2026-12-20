
  CAST.operator = person('#e9b38b', '#41d6ff', '#1e293b', '#fff', '<path d="M-52 -4 Q-56 -66 0 -66 Q56 -66 52 -4 Q0 -22 -52 -4Z" fill="#e6ecf5" stroke="#8aa0c8" stroke-width="3"/><rect x="-54" y="-12" width="108" height="9" rx="3" fill="#41d6ff"/>', { bx: '<rect x="-29" y="-98" width="58" height="9" fill="#fff" opacity=".8"/><circle cx="14" cy="-80" r="7" fill="#ffd23f"/>' });

  /* ============ SCENE 5 — The runaway rocket ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const w = html(sc, ''); tomorrowBG(w, S, 8);
    const left = [], right = [];
    for (let i = 0; i < 10; i++) left.push([-80 - i * 60, 1262 + (i % 3) * 14, .55 + (i % 3) * .06, '#0d0a22']);
    for (let i = 0; i < 8; i++) right.push([980 + i * 70, 1262 + (i % 3) * 14, .55 + (i % 3) * .06, '#0d0a22', -1]);
    crowd(w, left, S + 1.2, 5.5, 500); crowd(w, right, S + 1.5, 5, -330);
    const kev = mk('kevin', w, -150, 1345, { scale: 1.45, dir: 1 }), jul = mk('julianH', w, -240, 1345, { scale: .98, dir: 1 });
    const op = mk('operator', w, 840, 1345, { scale: 1.3, dir: -1 });
    const zl = mk('zA', w, -260, 1345, { scale: 1.3, dir: 1 }), zr = mk('zB', w, 1160, 1345, { scale: 1.3, dir: -1 });
    zombie(zl, -260, 330, S + 1.0, 5.0, .36); zombie(zr, 1160, 600, S + 1.4, 4.6, .36);
    tl.set(zr.pos.querySelector('.flip'), { scaleX: -1.456 }, 0);
    tl.to(kev.pos, { x: 380, duration: 1.9, ease: 'power1.out' }, S + .3); run(kev, S + .3, 1.7); rest(kev, S + 2.2);
    tl.to(jul.pos, { x: 470, duration: 1.8, ease: 'power1.out' }, S + .3); run(jul, S + .3, 1.7); rest(jul, S + 2.1);
    scare(kev, S + 2.2); scare(jul, S + 2.3);
    // the ride operator waves them toward the rocket
    tl.fromTo(op.armR, { rotation: -160 }, { rotation: -110, duration: .28, yoyo: true, repeat: 11, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S + 2.0);
    scare(op, S + 2.0);
    bubble(w, 'THIS WAY!\nHURRY!', 700, 620, 'op', { t: S + 2.4, d: 1.5, size: 42, fill: '#0e7490' });
    // rocket car pulls up at the station
    const rc = rocketCar(w, 1250, 1330, .9);
    const rk = mk('kevin', rc, -60, -30, { scale: 1.1, dir: 1 }), rj = mk('julianH', rc, 60, -30, { scale: .82, dir: 1 });
    rocketFront(rc, .9);
    tl.set([rk.pos, rj.pos], { opacity: 0 }, 0);
    tl.to(rc, { x: 560, duration: 1.4, ease: 'power2.out' }, S + 3.0);
    const hop = S + 4.0;
    tl.to(kev.pos, { x: 520, y: 1230, duration: .5, ease: 'sine.inOut' }, hop); tl.to(jul.pos, { x: 600, y: 1230, duration: .5, ease: 'sine.inOut' }, hop + .1);
    tl.set([kev.pos, jul.pos], { opacity: 0 }, hop + .6); tl.set([rk.pos, rj.pos], { opacity: 1 }, hop + .6);
    [rk, rj].forEach(c => { scare(c, hop + .6); });
    talk(rk, '5a', true); bubble(w, 'Hold on\ntight!', 450, 640, '5a', { size: 54, fill: '#ef4444' });
    tl.to(rk.armR, { rotation: -100, duration: .2, transformOrigin: TOP }, L('5a') - .4); tl.to(rj.armR, { rotation: -170, duration: .2, transformOrigin: TOP }, L('5a'));
    // launch!
    const lT = S + 6.6;
    tl.to(rc, { x: 1250, duration: .9, ease: 'power3.in' }, lT); sfx(w, 'WHOOOSH!', 450, 920, lT, { size: 120, fill: '#41d6ff', hold: 1.0 });
    tl.to(w, { x: -30, duration: .5 }, lT);
    tl.fromTo('#flash', { opacity: 0 }, { opacity: .85, duration: .25, ease: 'none', immediateRender: false }, lT + .7).to('#flash', { opacity: 0, duration: .5, ease: 'none' }, lT + .95);
    // into the dark
    const tn = html(sc, ''); tl.set(tn, { opacity: 0 }, 0); tl.set(tn, { opacity: 1 }, lT + .9); tl.set(w, { opacity: 0 }, lT + .95);
    tunnelBG(tn, lT + 1.0, 7.5); eyesFly(tn, lT + 1.0, 22, 7.5);
    for (let i = 0; i < 20; i++) { const l = html(tn, `<line x1="0" y1="0" x2="0" y2="${rnd(60, 160)}" stroke="#9fe8ff" stroke-width="4" stroke-linecap="round" opacity="0"/>`).firstChild, a = rnd(0, Math.PI * 2), r0 = rnd(80, 160), d = rnd(.6, 1); tl.fromTo(l, { x: 450 + Math.cos(a) * r0, y: 760 + Math.sin(a) * r0, opacity: 0, rotation: a * 180 / Math.PI - 90, scale: .3 }, { x: 450 + Math.cos(a) * 900, y: 760 + Math.sin(a) * 1100, opacity: .9, scale: 1.6, duration: d, repeat: Math.floor(7.5 / d) - 1, ease: 'power2.in', immediateRender: false }, lT + 1.0 + rnd(0, d)); }
    const rc2 = rocketCar(tn, 450, 1450, 1.15);
    const tk = mk('kevin', rc2, -70, -32, { scale: 1.25, dir: 1 }), tj = mk('julianH', rc2, 70, -32, { scale: .95, dir: 1 });
    rocketFront(rc2, 1.15);
    tl.fromTo(rc2, { y: 1450 }, { y: 1462, duration: .12, yoyo: true, repeat: 60, ease: 'sine.inOut', immediateRender: false }, lT + 1.0);
    tl.fromTo(rc2, { rotation: -2.5 }, { rotation: 2.5, duration: .5, yoyo: true, repeat: 14, ease: 'sine.inOut', svgOrigin: '450 1480', immediateRender: false }, lT + 1.0);
    scare(tk, lT + 1.0); tl.to(tk.armR, { rotation: -160, duration: .2, transformOrigin: TOP }, lT + 1.2); tl.to(tk.armL, { rotation: -160, duration: .2, transformOrigin: TOP }, lT + 1.2);
    tl.to(tj.armR, { rotation: -170, duration: .2, transformOrigin: TOP }, lT + 1.2); tl.to(tj.armL, { rotation: -170, duration: .2, transformOrigin: TOP }, lT + 1.2);
    tl.fromTo(tj.bob, { y: 0 }, { y: -14, duration: .18, yoyo: true, repeat: 40, ease: 'sine.out', immediateRender: false }, lT + 1.2);
    tl.set([tj.mS], { opacity: 1 }, lT + 1.0);
    talk(tj, '5b', true); bubble(tn, 'Again!\nAgain!', 600, 520, '5b', { size: 58, fill: '#ec4899' });
    tl.to(tk.root, { keyframes: { rotation: [0, 8, -6, 8, 0] }, duration: 2.4, repeat: 2, transformOrigin: '50% 100%' }, lT + 2);
    blinks([kev, jul], S, S + 6);
  }
  /* ============ SCENE 6 — The castle secret ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const w = html(sc, '');
    sky3(w, [[0, '#080516'], [.55, '#1d1040'], [1, '#3a2060']]); stars(w, 60, 700);
    glowDot(w, 700, 260, 160, '#fff8d0', .5); html(w, '<circle cx="700" cy="260" r="48" fill="#fff8d8"/>');
    const cs = castle(w, 450, 1080, 1.25); gsap.set(cs.lights, { opacity: .12 });
    html(w, `<rect y="1235" width="900" height="365" fill="#2a2342"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${1250 + i * 42} H900" stroke="#1c1730" stroke-width="3"/>`).join('')}<ellipse cx="450" cy="1260" rx="230" ry="26" fill="#1a0f30"/>`);
    html(w, `<g transform="translate(450,1250)"><path d="M-48 0 V-110 Q0 -190 48 -110 V0Z" fill="#0a0612"/></g>`);
    const cr = crystal(w, 450, 1300, 1.7);
    const glow = cr.querySelector('.cg'), body = cr.querySelector('.cr'), crack = cr.querySelector('.crack');
    tl.fromTo(glow, { opacity: .25 }, { opacity: .9, duration: .6, yoyo: true, repeat: 24, ease: 'sine.inOut', immediateRender: false }, S);
    tl.fromTo(body, { scale: 1 }, { scale: 1.06, duration: .6, yoyo: true, repeat: 24, ease: 'sine.inOut', svgOrigin: '450 1300', immediateRender: false }, S);
    cr.querySelectorAll('.tn').forEach((t, i) => tl.fromTo(t, { opacity: .35 }, { opacity: .95, duration: .5 + i * .07, yoyo: true, repeat: 30, ease: 'sine.inOut', immediateRender: false }, S));
    ringPulse(w, 450, 1296, S + .2, 10, .8, 15, '#7a2fd6', 6); ringPulse(w, 450, 1296, S + .6, 10, .8, 15, '#06020e', 5);
    const kev = mk('kevin', w, -120, 1345, { scale: 1.45, dir: 1 }), jul = mk('julianH', w, -220, 1345, { scale: .98, dir: 1 });
    tl.to(kev.pos, { x: 230, duration: 2.4, ease: 'power1.out' }, S + .3); run(kev, S + .3, 2.2); rest(kev, S + 2.7);
    tl.to(jul.pos, { x: 320, duration: 2.3, ease: 'power1.out' }, S + .3); run(jul, S + .3, 2.2); rest(jul, S + 2.6);
    scare(kev, S + 3.0);
    talk(kev, '6a', true); bubble(w, 'That crystal…\nit\'s causing the\noutbreak!', 260, 620, '6a', { size: 40 });
    // Kevin leans in to study it
    tl.to(kev.pos, { x: 330, duration: .8, ease: 'sine.inOut' }, L('6a') + 1.2); tl.to(kev.root, { rotation: 14, duration: .6, transformOrigin: '50% 100%' }, L('6a') + 1.5);
    // Julian gets impatient
    const kT = S + 8.4;
    calm(jul, S + 3.4); tl.to(jul.pos, { x: 560, duration: 1.2, ease: 'sine.inOut' }, S + 6.2); walk(jul, S + 6.2, 1.2, .24, 20); rest(jul, S + 7.4);
    tl.set(jul.pos.querySelector('.flip'), { scaleX: -JF }, S + 7.5);
    tl.to(jul.pos, { x: 520, duration: .6, ease: 'sine.inOut' }, S + 7.6);
    tl.to(jul.legR, { rotation: -75, duration: .12, transformOrigin: TOP }, kT).to(jul.legR, { rotation: 0, duration: .2, transformOrigin: TOP }, kT + .35);
    tl.to(jul.root, { rotation: -8, duration: .15, transformOrigin: '50% 100%' }, kT).to(jul.root, { rotation: 0, duration: .25, transformOrigin: '50% 100%' }, kT + .3);
    // CRACK + shockwave
    const cT = kT + .22;
    tl.set(crack, { opacity: 1 }, cT); sfx(w, 'CRACK!', 450, 760, cT, { size: 150, fill: '#fff', stroke: '#7a2fd6', hold: 1.0 });
    burst(w, 450, 1210, cT, 26, '#b66bff', 60, 340);
    tl.fromTo('#flash', { opacity: 0 }, { opacity: 1, duration: .12, ease: 'none', immediateRender: false }, cT).to('#flash', { opacity: 0, duration: .8, ease: 'none' }, cT + .15);
    const sw = html(w, '<ellipse cx="450" cy="1260" rx="80" ry="30" fill="none" stroke="#e9d8ff" stroke-width="26" opacity="0"/>').firstChild;
    tl.fromTo(sw, { scale: .1, opacity: 1 }, { scale: 14, opacity: 0, duration: 1.3, ease: 'power2.out', svgOrigin: '450 1260', immediateRender: false }, cT);
    shake(w, cT, 30, 1.4); tl.to(cs.lights, { opacity: 1, duration: .3 }, cT + .25); tl.to(cs.lights, { keyframes: { opacity: [1, .1, 1, .2, .12] }, duration: 1.2, ease: 'none' }, cT + .9);
    scare(kev, cT); tl.to(kev.root, { rotation: -10, duration: .3, transformOrigin: '50% 100%' }, cT); tl.to(kev.pos, { x: 250, duration: .5 }, cT);
    scare(jul, cT); tl.to(jul.pos, { x: 600, duration: .5 }, cT); tl.to(jul.root, { rotation: 12, duration: .3, transformOrigin: '50% 100%' }, cT);
    tl.to(kev.root, { rotation: 0, duration: .4, transformOrigin: '50% 100%' }, cT + 1.4);
    talk(kev, '6b', true); bubble(w, 'Julian!\nWhat did\nyou do?!', 300, 580, '6b', { size: 50, fill: '#ef4444' });
    blinks([kev, jul], S + 3, S + 15);
  }
  /* ============ SCENE 7 — Escape from Disneyland ============ */
  {
    const S = Sn(7), sc = $('#s7'); sceneIn(7, S);
    const w = html(sc, ''), ms = mainStreet(w, { night: true, lit: false, castleLit: 0 });
    const red = html(w, '<rect width="900" height="1600" fill="#ff1a1a" opacity="0"/>').firstChild;
    tl.fromTo(red, { opacity: 0 }, { opacity: .12, duration: .4, yoyo: true, repeat: 30, ease: 'sine.inOut', immediateRender: false }, S);
    // fireworks
    [[160, 330, '#ff5a8a'], [700, 260, '#5ac8ff'], [450, 400, '#ffd23f'], [820, 460, '#9be58f'], [260, 520, '#c77dff'], [600, 520, '#ff9a2a'], [120, 600, '#5ac8ff'], [760, 340, '#ff5a8a'], [380, 280, '#9be58f']]
      .forEach(([x, y, c], i) => firework(w, x, y, S + .2 + i * .95, c, 1.2));
    // gate + emergency crew on the right
    const ex = entrance(w, 480, 1250);
    const cop = mk('police', w, 760, 1345, { scale: 1.3, dir: -1 }), fire = mk('fire', w, 700, 1345, { scale: 1.3, dir: -1 }), nrs = mk('nurse', w, 810, 1345, { scale: 1.2, dir: -1 });
    [cop, fire, nrs].forEach((c, i) => { tl.fromTo(c.armR, { rotation: -150 }, { rotation: -100, duration: .3, yoyo: true, repeat: 40, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S + i * .1); scare(c, S); });
    const amb = html(w, '<g transform="translate(850,1130)"><circle r="120" fill="#ff1a1a" opacity="0"/><circle r="120" fill="#2a6bff" opacity="0"/></g>').firstChild; const ac = amb.children;
    tl.fromTo(ac[0], { opacity: 0 }, { opacity: .35, duration: .35, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, S); tl.fromTo(ac[1], { opacity: .35 }, { opacity: 0, duration: .35, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, S);
    // zombie horde
    const back = []; for (let i = 0; i < 14; i++) back.push([-60 - i * 60, 1262 + (i % 3) * 14, .55 + (i % 3) * .06, '#1d1230']);
    crowd(w, back, S, 9, 760);
    const zs = [['zC', -150], ['zGuard', -280], ['zA', -420], ['zB', -560]].map(([n, x]) => { const c = mk(n, w, x, 1345, { scale: 1.3, dir: 1 }); zombie(c, x, x + 760, S + .2, 8.4, .3); return c; });
    // Kevin carries Julian
    const kev = mk('kevin', w, -140, 1345, { scale: 1.45, dir: 1 }), jul = mk('julianH', w, -210, 1262, { scale: .98, dir: 1 });
    scare(kev, S); scare(jul, S);
    const run0 = S + .8, run1 = S + 8.2;
    run(kev, run0, run1 - run0); tl.fromTo(kev.pos, { x: -140 }, { x: 500, duration: run1 - run0, ease: 'power1.inOut', immediateRender: false }, run0);
    tl.fromTo(jul.pos, { x: -210, y: 1262 }, { x: 420, duration: run1 - run0, ease: 'power1.inOut', immediateRender: false }, run0);
    tl.fromTo(jul.bob, { y: 0 }, { y: -9, duration: .12, yoyo: true, repeat: 60, ease: 'sine.out', immediateRender: false }, run0);
    shake(w, S, 8, .4); for (let k = 0; k < 8; k++) shake(w, S + .6 + k * 1.0, 7, .45);
    // gate swings shut behind them
    const gT = S + 8.35;
    tl.to(ex.l, { scaleX: 1, duration: .45, ease: 'power3.in' }, gT); tl.to(ex.r, { scaleX: 1, duration: .45, ease: 'power3.in' }, gT);
    sfx(w, 'CLANG!', 250, 980, gT + .4, { size: 120, fill: '#ffd23f', hold: .9 }); shake(w, gT + .4, 14, .6);
    zs.forEach((c, i) => { tl.to(c.pos, { x: 430 - i * 4, duration: .01 }, gT + .5); });
    // safe
    rest(kev, run1 + .1); calm(kev, E('7a') - .6); calm(jul, E('7a') - .6); rest(jul, run1 + .1);
    tl.to(jul.pos, { y: 1345, x: 580, duration: .4 }, E('7a') - .4); tl.to(kev.pos, { x: 500, duration: .3 }, E('7a') - .4);
    talk(kev, '7a', true); bubble(w, 'We made it!', 440, 640, '7a', { size: 60, fill: '#16a34a' });
    talk(jul, '7b', true); bubble(w, 'Go again?', 640, 560, '7b', { size: 56, fill: '#ec4899' });
    talk(kev, '7c', true); bubble(w, 'Absolutely\nnot!', 420, 600, '7c', { size: 60, fill: '#ef4444' }); scare(kev, L('7c'));
    tl.to(kev.armR, { rotation: -160, duration: .2, transformOrigin: TOP }, L('7c'));
    blinks([kev, jul], S + 8, S + 15);
  }
  /* ============ SCENE 8 — The souvenir ============ */
  {
    const S = Sn(8), sc = $('#s8'); sceneIn(8, S);
    const w = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#232a63"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 80}" y="0" width="40" height="1240" fill="#2a3272"/>`).join('')}<rect y="1180" width="900" height="30" fill="#3a2a5a"/><rect y="1210" width="900" height="390" fill="#4a3320"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${1260 + i * 48} H900" stroke="#2f2014" stroke-width="3"/>`).join('')}`);
    // window with moon
    html(w, `<g transform="translate(450,520)"><rect x="-150" y="-190" width="300" height="360" rx="14" fill="#0b1030" stroke="#d6c4ee" stroke-width="12"/><circle cx="40" cy="-70" r="62" fill="#fff8d8"/><circle cx="62" cy="-86" r="62" fill="#0b1030"/><path d="M0 -190 V170 M-150 -10 H150" stroke="#d6c4ee" stroke-width="8"/><path d="M-170 -210 Q-110 -120 -170 190 H-120 Q-150 -40 -120 -200Z M170 -210 Q110 -120 170 190 H120 Q150 -40 120 -200Z" fill="#7a2f6a" opacity=".9"/></g>`);
    stars(w, 14, 360, 3); html(w, `<circle cx="450" cy="520" r="360" fill="url(#glowC)" opacity=".16"/>`);
    // glow-in-the-dark stars on the wall + shelf
    html(w, [[110, 250], [200, 400], [740, 300], [800, 480], [90, 620]].map(([x, y]) => `<path d="M${x} ${y - 20} l6 14 15 1 -11 10 4 15 -14 -8 -14 8 4 -15 -11 -10 15 -1z" fill="#d8ffb0" opacity=".7"/>`).join('') + `<rect x="60" y="770" width="250" height="14" fill="#6b4420"/><rect x="80" y="716" width="46" height="54" rx="6" fill="#ff5a8a"/><rect x="150" y="730" width="40" height="40" rx="6" fill="#5ac8ff"/><circle cx="240" cy="744" r="26" fill="#ffd23f"/>`);
    // door (ajar) on the left
    html(w, `<g transform="translate(40,1190)"><rect x="0" y="-420" width="170" height="420" fill="#120a1e" stroke="#6b4420" stroke-width="10"/><rect x="10" y="-410" width="150" height="410" fill="#ffe9a8" opacity=".25"/></g>`);
    const dl = html(w, `<g transform="translate(40,1190)"><g class="dl"><rect x="0" y="-420" width="170" height="420" fill="#5a3418" stroke="#2a1608" stroke-width="8"/><rect x="20" y="-380" width="130" height="150" fill="#6b4420"/><rect x="20" y="-200" width="130" height="150" fill="#6b4420"/><circle cx="148" cy="-190" r="10" fill="#ffd23f"/></g></g>`).firstChild.firstChild; gsap.set(dl, { scaleX: .22, svgOrigin: '0 0' });
    // dresser + souvenir
    html(w, `<g transform="translate(560,1190)"><rect x="-130" y="-300" width="260" height="300" rx="10" fill="#7a4a24" stroke="#3a2412" stroke-width="8"/><rect x="-112" y="-280" width="224" height="120" rx="6" fill="#8a5a2e"/><rect x="-112" y="-148" width="224" height="120" rx="6" fill="#8a5a2e"/><circle cx="0" cy="-220" r="9" fill="#ffd23f"/><circle cx="0" cy="-88" r="9" fill="#ffd23f"/><rect x="-140" y="-312" width="280" height="20" rx="6" fill="#6b4420"/></g>`);
    const ms = html(w, `<g transform="translate(560,882) scale(1.25)">${MOUSE}</g>`).firstChild;
    const mh = ms.querySelector('.mh'), egs = ms.querySelectorAll('.eg'), eys = ms.querySelectorAll('.ey'), fa = ms.querySelector('.fa');
    gsap.set(mh, { svgOrigin: '0 -110' }); gsap.set(fa, { svgOrigin: '0 0' }); gsap.set(egs, { opacity: 0 });
    // beds
    html(w, `<rect x="30" y="1390" width="400" height="190" rx="14" fill="#3a2a5a" stroke="#1c1030" stroke-width="6"/><rect x="470" y="1390" width="400" height="190" rx="14" fill="#2a3a6a" stroke="#1c1030" stroke-width="6"/><rect x="20" y="1300" width="30" height="280" rx="10" fill="#5a3a1c"/><rect x="850" y="1300" width="30" height="280" rx="10" fill="#5a3a1c"/>`);
    const k = sleeper(w, 230, 1480, '#f8dcc4', '#6a3b1e', '#3b82f6', 1.05, 'k'), j = sleeper(w, 650, 1480, '#f8dcc4', '#c9a06a', '#facc15', 1.0, 'j');
    zzz(w, 260, 1380, S + .3, 5); zzz(w, 700, 1390, S + .8, 5);
    tl.fromTo(k.querySelector('.sl'), { y: 0 }, { y: -5, duration: 1.4, yoyo: true, repeat: 8, ease: 'sine.inOut', immediateRender: false }, S);
    // night-light & dark vignette
    const dkv = html(w, '<rect width="900" height="1600" fill="#04040e" opacity=".32"/>').firstChild;
    // the souvenir wakes up
    const eT = S + 4.0;
    tl.fromTo(egs, { opacity: 0 }, { opacity: .95, duration: .5, ease: 'none', immediateRender: false }, eT); tl.fromTo(egs, { scale: 1 }, { scale: 1.35, duration: .6, yoyo: true, repeat: 12, ease: 'sine.inOut', immediateRender: false }, eT + .5);
    tl.fromTo(eys, { fill: '#2a2a44' }, { fill: '#c77dff', duration: .5, immediateRender: false }, eT);
    tl.fromTo(mh, { rotation: 0 }, { rotation: -14, duration: 2.2, ease: 'sine.inOut', immediateRender: false }, eT + .6);
    glowDot(w, 560, 960, 200, '#b66bff', .0);
    const ring = html(w, '<circle cx="560" cy="990" r="190" fill="url(#glowR)" opacity="0"/>').firstChild; tl.fromTo(ring, { opacity: 0 }, { opacity: .35, duration: .8, yoyo: true, repeat: 8, ease: 'sine.inOut', immediateRender: false }, eT + .3);
    // Julian wakes
    const jT = L('8a') - .9;
    tl.to(j.querySelector('.cl'), { opacity: 0, duration: .05 }, jT); tl.to(j.querySelector('.op'), { opacity: 1, duration: .05 }, jT);
    tl.to(j.querySelector('.sl'), { y: -90, rotation: -5, duration: .4, ease: 'back.out(2)' }, jT); tl.set(j.querySelector('.mo'), { opacity: 1 }, L('8a'));
    tl.set(j.querySelector('.mo'), { opacity: 0 }, E('8a'));
    bubble(w, 'Mickey?', 340, 760, '8a', { size: 58, fill: '#ec4899' });
    // finger to the lips
    const fT = L('8b') - .8;
    tl.fromTo(fa, { rotation: 0 }, { rotation: -140, duration: .6, ease: 'power2.out', immediateRender: false }, fT);
    tl.fromTo(mh, { rotation: -14 }, { rotation: 0, duration: .6, ease: 'sine.inOut', immediateRender: false }, fT);
    bubble(w, 'Shhhhh…', 560, 470, '8b', { size: 64, bg: '#2a1a44', fill: '#c9b8ff', stroke: '#9b5de5', noTail: true });
    tl.to(dkv, { opacity: .5, duration: 1.2 }, L('8b'));
    // the door slams shut
    const sT = S + 11.4;
    tl.to(dl, { scaleX: 1, duration: .1, ease: 'power4.in' }, sT); sfx(sc, 'SLAM!', 450, 620, sT + .05, { size: 130, fill: '#ff3b3b', hold: .9 }); shake(w, sT + .05, 20, .6);
    tl.to(egs, { opacity: .95 }, sT);
    // cut to black, TO BE CONTINUED…
    const blk = html(sc, '<rect width="900" height="1600" fill="#000" opacity="0"/>').firstChild;
    tl.to(blk, { opacity: 1, duration: .25, ease: 'none' }, S + 12.0);
    const tbc = html(sc, `<g opacity="0"><text x="450" y="800" text-anchor="middle" class="bang" font-size="104" fill="#ffd23f" stroke="#7a1520" stroke-width="10" paint-order="stroke">TO BE</text><text x="450" y="920" text-anchor="middle" class="bang" font-size="104" fill="#ffd23f" stroke="#7a1520" stroke-width="10" paint-order="stroke">CONTINUED…</text></g>`).firstChild;
    tl.fromTo(tbc, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .5, svgOrigin: '450 860', ease: 'back.out(2)', immediateRender: false }, S + 12.6);
    tl.to(tbc, { opacity: 0, duration: .5 }, TM.total - .6);
    blinks([], S, S + 15);
  }
