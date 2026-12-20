
  const henge = (p, x, y, s, col = '#8a8c92', rune = '#8affc8') => {
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"></g>`).firstChild, runes = [];
    [[-310, .85], [310, .85], [0, 1]].forEach(([cx, k]) => { const t = html(g, `<g transform="translate(${cx},0) scale(${k})"><rect x="-122" y="-360" width="74" height="360" rx="10" fill="${col}" stroke="#2a2c32" stroke-width="7"/><rect x="48" y="-360" width="74" height="360" rx="10" fill="${col}" stroke="#2a2c32" stroke-width="7"/><rect x="-140" y="-430" width="280" height="68" rx="10" fill="${col}" stroke="#2a2c32" stroke-width="7"/><path d="M-100 -300 l20 80 M-86 -160 l10 60 M80 -320 l-14 70 M-60 -410 l14 36 M30 -396 l30 20" stroke="#00000040" stroke-width="5" fill="none" stroke-linecap="round"/><g class="rn" opacity="0"><path d="M-85 -280 v50 M-85 -260 h20 M85 -280 v50 M85 -250 l18 -20 M-30 -396 h50 M0 -396 v20" stroke="${rune}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="-122" y="-360" width="74" height="360" rx="10" fill="${rune}" opacity=".18"/><rect x="48" y="-360" width="74" height="360" rx="10" fill="${rune}" opacity=".18"/><rect x="-140" y="-430" width="280" height="68" rx="10" fill="${rune}" opacity=".18"/></g></g>`).firstChild; runes.push(t.querySelector('.rn')); });
    return { g, runes };
  };
  const giant = (p, x, y, s) => {
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="gb"><path d="M-170 0 L-150 -300 Q-130 -420 0 -430 Q130 -420 150 -300 L170 0Z" fill="#5a6a4a" stroke="#1a2412" stroke-width="8"/><path d="M-90 -300 h180 M-100 -250 h200 M-90 -200 h180 M-80 -150 h160" stroke="#d8d8c0" stroke-width="12" stroke-linecap="round" opacity=".7"/><path d="M0 -330 V-120" stroke="#d8d8c0" stroke-width="12" opacity=".7"/><path d="M-120 -380 l-10 80 M80 -350 l30 70" stroke="#2a3a1c" stroke-width="7"/>
      <g class="gh" transform="translate(0,-470)"><ellipse rx="96" ry="88" fill="#6a7a5a" stroke="#1a2412" stroke-width="8"/><path d="M-60 -70 q-20 -50 -50 -40 M60 -70 q20 -50 50 -40 M0 -88 q0 -40 14 -50" stroke="#2a3a1c" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="-36" cy="-12" r="18" fill="#ff2a1a"/><circle cx="36" cy="-12" r="18" fill="#ff2a1a"/><circle cx="-36" cy="-12" r="7" fill="#1a0000"/><circle cx="36" cy="-12" r="7" fill="#1a0000"/><path d="M-60 40 Q0 120 60 40 Q0 70 -60 40Z" fill="#2a0808"/><path d="M-48 44 v20 M-24 54 v24 M0 58 v24 M24 54 v24 M48 44 v20" stroke="#f0e8c8" stroke-width="9" stroke-linecap="round"/></g>
      <g class="gl" transform="translate(-150,-360)"><g class="gal"><path d="M0 0 Q-70 90 -64 250" stroke="#1a2412" stroke-width="86" fill="none" stroke-linecap="round"/><path d="M0 0 Q-70 90 -64 250" stroke="#6a7a5a" stroke-width="72" fill="none" stroke-linecap="round"/><path d="M-84 262 l-20 70 M-60 270 l0 76 M-36 262 l18 66" stroke="#e8e0c0" stroke-width="12" stroke-linecap="round"/></g></g>
      <g class="gr" transform="translate(150,-360)"><g class="gar"><path d="M0 0 Q70 90 64 250" stroke="#1a2412" stroke-width="86" fill="none" stroke-linecap="round"/><path d="M0 0 Q70 90 64 250" stroke="#6a7a5a" stroke-width="72" fill="none" stroke-linecap="round"/><path d="M84 262 l20 70 M60 270 l0 76 M36 262 l-18 66" stroke="#e8e0c0" stroke-width="12" stroke-linecap="round"/></g></g></g></g>`).firstChild;
    return { g, body: g.querySelector('.gb'), head: g.querySelector('.gh'), armL: g.querySelector('.gal'), armR: g.querySelector('.gar') };
  };
  const arrowArc = (p, x0, y0, x1, y1, ym, t, dur) => { const g = html(p, `<g opacity="0"><line x1="-42" y1="0" x2="10" y2="0" stroke="#6a4a2a" stroke-width="5"/><path d="M10 -7 L28 0 L10 7Z" fill="#aaa"/><g class="tf" transform="translate(-48,0)"><ellipse rx="20" ry="9" fill="#ff9a2a"/><ellipse rx="10" ry="5" fill="#ffe27a"/></g></g>`).firstChild;
    const X = [], Y = [], R = []; for (let i = 0; i <= 8; i++) { const k = i / 8; X.push(x0 + (x1 - x0) * k); Y.push(y0 + (y1 - y0) * k - 4 * ym * k * (1 - k)); R.push(Math.atan2((y1 - y0) - 4 * ym * (1 - 2 * k), x1 - x0) * 180 / Math.PI); }
    tl.set(g, { opacity: 1 }, t).fromTo(g, { x: x0, y: y0, rotation: R[0] }, { keyframes: { x: X, y: Y, rotation: R }, duration: dur, ease: 'none', immediateRender: false }, t).set(g, { opacity: 0 }, t + dur); return g; };

  /* ============ 3 — THE FINAL PLAN ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const e = k => L(k) + D(k);
    const A = vw(sc, S - .2, L('3b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    plain(A, 'night');
    tflame(A, 450, 1290, 1.7); glowDot(A, 450, 1180, 420, '#ff8a2a', .45);
    const ds = [[130, 1360], [270, 1420], [630, 1420], [770, 1360]].map(([x, y], i) => { const c = tribe('druid', A, i < 2 ? -200 : 1100, y, { dir: i < 2 ? 1 : -1, scale: 1.4, hold: STAFF }); walk(c, S + .2 + i * .15, 1.8, .4, 12); tl.to(c.pos, { x, duration: 1.8, ease: 'power1.out' }, S + .2 + i * .15); rest(c, S + 2.1 + i * .15); return c; });
    const eo = tribe('druid', A, 450, 1215, { dir: 1, scale: 1.6, hold: STAFF }); calm(eo, S);
    tl.to(eo.armL, { rotation: -100, duration: .4, transformOrigin: TOP }, L('3a') + .2);
    tab(A, S + .6, L('3b') - .5, 'THE LAST DRUIDS', 'gathered around the fire');
    // B: the plan
    const B = vw(sc, L('3b') - .25, L('3c') - .15, .3);
    html(B, `<defs>${GL('pl', '#101a30', '#06101e')}</defs><rect width="900" height="1600" fill="url(#pl)"/>${Array.from({ length: 16 }, (_, i) => `<path d="M0 ${i * 100} H900 M${i * 60} 0 V1600" stroke="#1a2a4a" stroke-width="2" opacity=".5"/>`).join('')}`);
    const tb = tab(B, L('3b') - .1, L('3b') + 2.2, 'THE PLAN', 'finish the circle before the eclipse', '#8affc8');
    const R = 300, N = 24, stones = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = 450 + Math.cos(a) * R, y = 880 + Math.sin(a) * R * .62, done = i < 17; const st = html(B, `<g transform="translate(${x},${y})"><rect x="-17" y="-26" width="34" height="52" rx="6" fill="${done ? '#9a9ca6' : 'none'}" stroke="${done ? '#2a2c32' : '#8affc8'}" stroke-width="${done ? 5 : 4}" stroke-dasharray="${done ? '' : '8 6'}" opacity="${done ? 1 : .8}"/></g>`).firstChild; if (!done) stones.push([st, i]); }
    const inf = html(B, '<g/>').firstChild; const reds = []; for (let i = 0; i < 16; i++) { reds.push(html(inf, `<circle r="9" fill="#ff3a2a" opacity="0"/>`).firstChild); }
    reds.forEach((d, i) => { const a = i / 16 * Math.PI * 2, dst = i % 3 === 0 ? [450 + 300 * Math.cos(3.2 + i * .06), 880 + 190 * Math.sin(3.2 + i * .06)] : [450 + 140 * Math.cos(a), 880 + 90 * Math.sin(a)]; tl.fromTo(d, { x: 450, y: 880, opacity: 0 }, { x: dst[0], y: dst[1], opacity: 1, duration: 1.3, ease: 'power1.out', immediateRender: false }, L('3b') + 1.0 + i * .08); tl.to(d, { x: 450 + (i % 2 ? 380 : -380), y: 880 + (i % 3 - 1) * 200, duration: 1.8, ease: 'power1.in' }, L('3b') + 2.3 + i * .05); });
    glowDot(B, 450, 880, 120, '#ff3a2a', .35);
    stones.forEach(([st, i], k) => { const t = L('3b') + 2.8 + k * .35; tl.set(st.firstChild, { attr: { fill: '#9a9ca6', stroke: '#2a2c32', 'stroke-dasharray': '' } }, t); tl.fromTo(st, { scale: 1.5, transformOrigin: '0 0' }, { scale: 1, transformOrigin: '0 0', duration: .25, ease: 'back.out(2)', immediateRender: false }, t); });
    const bar = html(B, `<g opacity="0"><ellipse cx="450" cy="880" rx="330" ry="215" fill="#8affc8" opacity=".12" stroke="#8affc8" stroke-width="10"/></g>`).firstChild; const bT = L('3b') + 5.0;
    tl.set(bar, { opacity: 1 }, bT).fromTo(bar, { scale: .5, transformOrigin: '450px 880px' }, { scale: 1, transformOrigin: '450px 880px', duration: .6, ease: 'back.out(1.6)', immediateRender: false }, bT);
    tl.to(reds, { opacity: 0, duration: .3 }, bT);
    // eclipse timer
    html(B, `<g transform="translate(450,1280)"><rect x="-300" y="-34" width="600" height="46" rx="23" fill="#14203a" stroke="#fff" stroke-width="4"/><rect class="tm" x="-296" y="-30" width="592" height="38" rx="19" fill="#e0b040"/><text y="-60" text-anchor="middle" class="bang" font-size="44" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">TIME BEFORE THE ECLIPSE</text></g>`);
    const tm = B.lastChild.querySelector('.tm'); tl.fromTo(tm, { attr: { width: 592 } }, { attr: { width: 150 }, duration: 5.6, ease: 'none', immediateRender: false }, L('3b'));
    html(B, `<g transform="translate(780,430)"><circle r="62" fill="#e8eef6"/><circle class="es" r="62" fill="#14203a" cx="-130"/></g>`);
    tl.fromTo(B.lastChild.querySelector('.es'), { attr: { cx: -130 } }, { attr: { cx: -20 }, duration: 5.6, ease: 'none', immediateRender: false }, L('3b'));
    // C: dragging the stones
    const C = vw(sc, L('3c') - .3, L('3d') - .1, .3);
    plain(C, 'night'); [[140, 1135, .7], [750, 1135, .7]].forEach(([x, y, s]) => mon(C, x, y, s, '#6a6c74'));
    const tow = html(C, '');
    html(tow, `<g transform="translate(330,1320)"><ellipse cx="0" cy="30" rx="260" ry="18" fill="#000" opacity=".3"/>${[-170, -60, 50, 160].map(x => `<circle class="lg" cx="${x}" cy="10" r="26" fill="#6a4a2a" stroke="#2a1a0c" stroke-width="5"/>`).join('')}<path d="M-230 -30 Q-250 -190 -130 -260 Q0 -300 130 -260 Q250 -210 230 -30Z" fill="#7a7c84" stroke="#2a2c32" stroke-width="8"/><path d="M-130 -160 L-70 -90 M30 -230 L50 -130 M120 -190 L160 -100" stroke="#4a4c54" stroke-width="5" fill="none"/></g>`);
    tow.querySelectorAll('.lg').forEach(l => tl.fromTo(l, { rotation: 0, transformOrigin: '0 0' }, { rotation: 300, transformOrigin: '0 0', duration: 5, ease: 'none', immediateRender: false }, L('3c')));
    [610, 720, 830, 940].forEach((x, i) => { const c = tribe(i % 2 ? 'worker' : 'warrior', tow, x, 1350, { dir: 1, scale: 1.2, hold: i % 2 ? '' : TORCH }); walk(c, L('3c'), 5, .4, 12); tl.set(c.armR, { rotation: i % 2 ? -70 : -150, transformOrigin: TOP }, L('3c')); scare(c, L('3c')); });
    html(tow, `<path d="M560 1180 Q620 1200 670 1170 M560 1210 Q680 1240 780 1170 M560 1240 Q720 1270 890 1170" stroke="#a89060" stroke-width="7" fill="none"/>`);
    tl.fromTo(tow, { x: -260 }, { x: -60, duration: 5, ease: 'none', immediateRender: false }, L('3c'));
    sfx(C, 'HEAVE!', 300, 760, L('3c') + .4, { size: 90, fill: '#ffd23f', hold: .9 }); sfx(C, 'HEAVE!', 300, 760, L('3c') + 2.6, { size: 90, fill: '#ffd23f', hold: .9 });
    const wr = tribe('warrior', C, 30, 1440, { dir: 1, scale: 1.3, hold: AXE }); tl.set(wr.armR, { rotation: -100, transformOrigin: TOP }, 0); swing(wr, L('3c') + 1, 5, .8);
    const zz = tribe('zt', C, 1050, 1445, { dir: -1, scale: 1.3 }); zwalk(zz, L('3c') + .3, 3.2, 1050, 520, .4);
    tflame(C, 110, 1100, .6); tflame(C, 800, 1100, .6);
    // D: the horde in the treeline
    const Dv = vw(sc, L('3d') - .3, Sn(4) + .3, .4);
    plain(Dv, 'night'); glowDot(Dv, 450, 1000, 520, '#6a0a0a', .25);
    let pines = ''; for (let i = 0; i < 26; i++) { const x = i * 36 - 20, h = rnd(180, 330); pines += `<path d="M${x} 1000 L${x + 20} ${1000 - h} L${x + 40} 1000Z" fill="#06100a"/>`; } html(Dv, pines + '<rect y="990" width="900" height="30" fill="#06100a"/>');
    const hz = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 80 + i * 90 + (r % 2) * 40, z = tribe(i % 2 ? 'zt' : 'zw', Dv, x, 1040 + r * 60, { dir: 1, scale: .5 + r * .22 }); tl.set(z.pos, { opacity: 0 }, 0).to(z.pos, { opacity: 1, duration: .3 }, L('3d') + r * .5 + i * .06); zwalk(z, L('3d') + r * .5 + i * .06, 4.2, x, x + (i % 3 - 1) * 20, .45 - r * .04); tl.to(z.pos, { y: '+=' + (60 + r * 70), duration: 4.2, ease: 'none' }, L('3d') + r * .5 + i * .06); hz.push(z); }
    tl.to(Dv, { scale: 1.06, svgOrigin: '450 1000', duration: 4, ease: 'none' }, L('3d'));
    tab(Dv, L('3d') + .1, L('3e') - .2, 'HUNDREDS OF UNDEAD', 'from the forest', '#ff5a3a');
    const fb = html(Dv, `<g opacity="0"><text x="450" y="560" text-anchor="middle" class="bang" font-size="104" fill="#ff3a2a" stroke="#14041c" stroke-width="14" paint-order="stroke">THE FINAL</text><text x="450" y="700" text-anchor="middle" class="bang" font-size="104" fill="#ff3a2a" stroke="#14041c" stroke-width="14" paint-order="stroke">BATTLE</text></g>`).firstChild;
    tl.fromTo(fb, { opacity: 0, scale: 1.5, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .3, ease: 'power4.out', immediateRender: false }, L('3e') + .1); shake(Dv, L('3e') + .1, 12, .5);
  }

  /* ============ 4 — BATTLE OF THE STONES ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const e = k => L(k) + D(k);
    const A = vw(sc, S - .2, L('4b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    plain(A, 'night'); const hg = henge(A, 450, 1130, .55, '#6a6c74'); glowDot(A, 450, 800, 500, '#ff6a1a', .18);
    [0, 1, 2].forEach(i => { const ar = tribe('warrior', A, 130 + i * 90, 1400 - i * 10, { dir: 1, scale: 1.3 }); tl.set(ar.armR, { rotation: -105, transformOrigin: TOP }, 0).set(ar.armL, { rotation: -90, transformOrigin: TOP }, 0); tl.fromTo(ar.armR, { rotation: -105 }, { rotation: -92, duration: .35, yoyo: true, repeat: 5, transformOrigin: TOP, immediateRender: false }, S + .3 + i * .1); });
    for (let i = 0; i < 10; i++) arrowArc(A, 160 + (i % 3) * 60, 1230, 560 + i * 36, 1220 + (i % 3) * 30, 420 + (i % 4) * 60, S + .35 + i * .16, 1.25);
    for (let i = 0; i < 6; i++) { const z = tribe(i % 2 ? 'zt' : 'zw', A, 1000 + i * 90, 1360 + (i % 3) * 20, { dir: -1, scale: 1 }); zwalk(z, S + .2, 2.2, 1000 + i * 90, 620 + i * 60, .4); const t = S + 1.5 + i * .15; tflame(A, 620 + i * 60, 1190, .4); burst(A, 640 + i * 60, 1220, t, 7, '#ffb347', 10, 70); }
    sfx(A, 'FWOOSH!', 450, 700, S + .6, { size: 80, fill: '#ff9a2a', hold: .9 });
    // B: charge, barriers, waves of fire
    const B = vw(sc, L('4b') - .25, L('4c') - .15, .3);
    plain(B, 'night'); glowDot(B, 450, 1000, 520, '#ff6a1a', .2);
    const dome = html(B, `<g opacity="0"><ellipse cx="450" cy="1050" rx="420" ry="330" fill="#8affc8" opacity=".1" stroke="#8affc8" stroke-width="9"/><ellipse cx="450" cy="1050" rx="420" ry="330" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="14 18"/></g>`).firstChild;
    tl.to(dome, { opacity: 1, duration: .5, yoyo: true, repeat: 7, ease: 'sine.inOut' }, L('4b') + 1.2);
    [[110, 1420], [230, 1440]].forEach(([x, y], i) => { const dr = tribe('druid', B, x, y, { dir: 1, scale: 1.4, hold: STAFF }); tl.to(dr.armR, { rotation: -150, duration: .3, transformOrigin: TOP, yoyo: true, repeat: 6, repeatDelay: .3 }, L('4b') + .3 + i * .15); glowDot(B, x + 60, y - 380, 120, '#8affc8', .4); });
    const ws = [0, 1, 2, 3].map(i => { const w = tribe('warrior', B, 160 + i * 70, 1350 + (i % 2) * 40, { dir: 1, scale: 1.3, hold: i % 2 ? SPEAR : AXE }); tl.set(w.armR, { rotation: -100, transformOrigin: TOP }, 0); run(w, L('4b'), 3.4); tl.to(w.pos, { x: 520 + i * 40, duration: 3.4, ease: 'power1.out' }, L('4b')); swing(w, L('4b') + 3.4, 3, .55); return w; });
    for (let i = 0; i < 7; i++) { const z = tribe(i % 2 ? 'zt' : 'zw', B, 1100 + i * 80, 1340 + (i % 3) * 30, { dir: -1, scale: 1.25 }); zwalk(z, L('4b'), 3.2, 1100 + i * 80, 700 + i * 30, .4); }
    const wall = []; for (let i = 0; i < 9; i++) { const x = 220 + i * 78, f = tflame(B, x, 1300 + (i % 2) * 30, .9); wall.push(f.parentNode); tl.set(f.parentNode, { opacity: 0 }, 0).to(f.parentNode, { opacity: 1, duration: .15 }, L('4b') + 2.3 + i * .13).to(f.parentNode, { opacity: 0, duration: .4 }, L('4b') + 4.2); }
    sfx(B, 'CHARGE!', 450, 600, L('4b') + .1, { size: 96, fill: '#ffd23f', hold: 1 });
    // C: the giant erupts
    const C = vw(sc, L('4c') - .25, L('4d') - .15, .3);
    plain(C, 'night'); glowDot(C, 450, 1000, 520, '#ff2a1a', .22);
    const hg2 = henge(C, 450, 1100, .5, '#5a5c64');
    const bg = [0, 1, 2, 3].map(i => { const w = tribe('warrior', C, 120 + i * 130, 1400 - (i % 2) * 15, { dir: 1, scale: 1.2, hold: i % 2 ? SPEAR : AXE }); scare(w, L('4c')); tl.set(w.armR, { rotation: -110, transformOrigin: TOP }, 0); return w; });
    const gt = giant(C, 540, 1700, 1.35); tl.to(gt.g, { y: 1380, duration: 1.1, ease: 'power3.out' }, L('4c') + .5);
    burst(C, 540, 1330, L('4c') + .6, 26, '#6a4a2a', 40, 360); smoke(C, 540, 1340, L('4c') + .5, 8, .1, 2.2, '#4a3a2a', .5);
    shake(C, L('4c') + .5, 22, 1.4); sfx(C, 'ROOOAAAR!', 450, 560, L('4c') + 1.0, { size: 96, fill: '#ff3a2a', hold: 1.4 });
    tl.to(gt.head, { rotation: -14, duration: .5, transformOrigin: '0 40px' }, L('4c') + 1.2);
    const sm = L('4c') + 2.4;
    tl.fromTo(gt.armL, { rotation: 20, transformOrigin: '0 0' }, { rotation: -150, duration: .3, ease: 'power3.in', transformOrigin: '0 0', immediateRender: false }, sm).to(gt.armL, { rotation: 20, duration: .8, transformOrigin: '0 0' }, sm + .5);
    bg.forEach((w, i) => { tl.to(w.pos, { x: -200 - i * 60, y: 900 - i * 120, rotation: -240 - i * 60, duration: 1.1, ease: 'power2.out' }, sm + .22 + i * .05); });
    thud(C, 'SMASH!', 300, 900, sm + .25, { size: 100, fill: '#ffd23f' }); shake(C, sm + .25, 24, .8); burst(C, 330, 1200, sm + .25, 22, '#ffb347', 60, 320);
    // D: too heavy
    const Dv = vw(sc, L('4d') - .3, L('4e') - .1, .3);
    plain(Dv, 'night'); const hg3 = henge(Dv, 450, 1130, .62, '#6a6c74');
    const eclip = html(Dv, `<g transform="translate(700,330)"><circle r="70" fill="#e8eef6"/><circle class="es" r="70" fill="#0a0e1c" cx="-44"/></g>`).firstChild;
    tl.fromTo(eclip.querySelector('.es'), { attr: { cx: -44 } }, { attr: { cx: 4 }, duration: 3.5, ease: 'none', immediateRender: false }, L('4d'));
    html(Dv, `<g transform="translate(450,1290)"><ellipse cx="0" cy="24" rx="230" ry="16" fill="#000" opacity=".3"/><path d="M-210 -10 Q-220 -150 -110 -210 Q0 -240 110 -210 Q220 -160 210 -10Z" fill="#8a8c92" stroke="#2a2c32" stroke-width="8"/></g>`);
    const pushers = [100, 190, 710, 800].map((x, i) => { const c = tribe(i % 2 ? 'warrior' : 'worker', Dv, x, 1420, { dir: i < 2 ? 1 : -1, scale: 1.25 }); tl.set(c.armR, { rotation: -80, transformOrigin: TOP }, 0).set(c.armL, { rotation: -80, transformOrigin: TOP }, 0); scare(c, L('4d')); tl.fromTo(c.root, { x: 0 }, { x: i < 2 ? 10 : -10, duration: .12, yoyo: true, repeat: 30, ease: 'none', immediateRender: false }, L('4d')); return c; });
    const eo = tribe('druid', Dv, 450, 1500, { dir: 1, scale: 1.4, hold: STAFF }); scare(eo, L('4d') + 1.5);
    tl.to(headOf(eo), { rotation: -18, duration: .6 }, L('4d') + .4);
    tab(Dv, L('4d') + .2, L('4e') - .3, 'TOO HEAVY', 'the eclipse is almost here', '#ff5a3a');
    // E: forbidden magic
    const E = vw(sc, L('4e') - .3, L('4f') - .1, .3);
    plain(E, 'eclipse');
    const eg = glowX(E, 450, 1100, 540, '#8affc8');
    const ring = html(E, `<g transform="translate(450,1380)"><ellipse rx="10" ry="4" fill="none" stroke="#8affc8" stroke-width="12" class="rg"/><ellipse rx="10" ry="4" fill="none" stroke="#ffe27a" stroke-width="8" class="rg2"/></g>`).firstChild;
    const eo2 = tribe('druid', E, 450, 1380, { dir: 1, scale: 1.8, hold: STAFF }); scare(eo2, L('4e'));
    tl.set(eo2.armR, { rotation: -160, transformOrigin: TOP }, L('4e') - .3).to(eo2.armR, { rotation: 0, duration: .25, ease: 'power4.in', transformOrigin: TOP }, L('4e') + 1.0);
    const pl = L('4e') + 1.25;
    tl.fromTo(ring.querySelector('.rg'), { attr: { rx: 10, ry: 4 }, opacity: 1 }, { attr: { rx: 460, ry: 160 }, opacity: 0, duration: 1.2, ease: 'power2.out', immediateRender: false }, pl).fromTo(ring.querySelector('.rg2'), { attr: { rx: 10, ry: 4 }, opacity: 1 }, { attr: { rx: 340, ry: 118 }, opacity: 0, duration: 1.0, ease: 'power2.out', immediateRender: false }, pl + .15);
    thud(E, 'THOOM!', 450, 760, pl, { size: 100, fill: '#8affc8' }); shake(E, pl, 14, .7);
    tl.to(eg, { opacity: .9, duration: .6 }, pl);
    const beam = html(E, `<rect x="420" y="-200" width="60" height="1500" fill="#8affc8" opacity="0"/>`).firstChild; tl.to(beam, { opacity: .5, duration: .5 }, pl + .2);
    for (let i = 0; i < 16; i++) { const lf = html(E, `<path d="M0 0 q8 -10 16 0 q-8 10 -16 0Z" fill="${['#8affc8', '#ffe27a'][i % 2]}"/>`).firstChild; tl.fromTo(lf, { x: 450 + rnd(-60, 60), y: 1300, opacity: 1, rotation: 0 }, { x: 450 + rnd(-380, 380), y: rnd(200, 900), rotation: rnd(-360, 360), opacity: 0, duration: rnd(1.2, 2.2), ease: 'power2.out', immediateRender: false }, pl + i * .06); }
    tl.to(eo2.root, { rotation: 3, duration: .2, yoyo: true, repeat: 8, transformOrigin: '50% 100%' }, pl);
    // F: the stone rises
    const F = vw(sc, L('4f') - .3, Sn(5) + .3, .35);
    plain(F, 'eclipse'); const hg4 = henge(F, 450, 1250, .62, '#5a5c64'); glowDot(F, 450, 900, 560, '#ffe27a', .25);
    const st = html(F, `<g transform="translate(450,1130)"><g class="rk"><path d="M-230 0 Q-240 -120 -120 -190 Q0 -220 120 -190 Q240 -130 230 0Z" fill="#9a9ca6" stroke="#2a2c32" stroke-width="8"/><path d="M-130 -110 L-70 -50 M30 -170 L50 -80 M120 -130 L160 -60" stroke="#4a4c54" stroke-width="5" fill="none"/><rect x="-230" y="-4" width="460" height="10" fill="#ffe27a" opacity=".6"/></g></g>`).firstChild;
    const rk = st.firstChild; tl.to(st, { y: 520, duration: 2.2, ease: 'power2.inOut' }, L('4f')); tl.fromTo(rk, { rotation: -3 }, { rotation: 3, duration: .4, yoyo: true, repeat: 6, transformOrigin: '0 -90px', immediateRender: false }, L('4f'));
    for (let i = 0; i < 6; i++) { const bm = html(F, `<path d="M${300 + i * 60} 1240 L${420 + i * 12} 700" stroke="#ffe27a" stroke-width="6" opacity="0"/>`).firstChild; tl.to(bm, { opacity: .6, duration: .3, yoyo: true, repeat: 5 }, L('4f') + i * .1); }
    for (let i = 0; i < 14; i++) { const pb = html(F, `<circle r="${rnd(3, 8)}" fill="#8a7a64"/>`).firstChild; tl.fromTo(pb, { x: 450 + rnd(-200, 200), y: 1130, opacity: 1 }, { y: 1500, opacity: 0, duration: rnd(.8, 1.5), ease: 'power1.in', immediateRender: false }, L('4f') + i * .12); }
    shake(F, L('4f'), 8, 2.2); sfx(F, 'RRRUMBLE...', 450, 500, L('4f') + .3, { size: 76, fill: '#ffe27a', hold: 1.6 });
  }
