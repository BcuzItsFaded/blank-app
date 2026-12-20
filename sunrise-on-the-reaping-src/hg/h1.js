  const curls = c => hairP(c, `<circle cx="-34" cy="-34" r="14" fill="${c}"/><circle cx="-10" cy="-46" r="15" fill="${c}"/><circle cx="16" cy="-46" r="15" fill="${c}"/><circle cx="38" cy="-32" r="13" fill="${c}"/>`);
  const stub = '<path d="M-26 22 Q0 40 26 22" stroke="#8a7050" stroke-width="10" fill="none" opacity=".55"/>';
  CAST.yh = person('#f0c9a0', '#6a7684', '#3a3a44', '#2a2a2a', curls('#d8b050'), {});
  CAST.oh = person('#e4b890', '#6a5a4a', '#3a3530', '#2a2a2a', hairP('#b8954a', '<path d="M-46 -6 Q-56 30 -42 44 M46 -6 Q56 30 42 44" stroke="#b8954a" stroke-width="12" fill="none" stroke-linecap="round"/>'), { face: stub });
  CAST.snow = person('#f2dccc', '#f4f4f0', '#ecece6', '#d8d8d0', hairP('#f4f4f4'), { face: '<path d="M-26 16 Q-24 52 0 56 Q24 52 26 16 Q12 30 0 28 Q-12 30 -26 16Z" fill="#f4f4f4"/>', bx: '<circle cx="-16" cy="-90" r="9" fill="#d01a3a"/><path d="M-16 -82 v14" stroke="#2a7a3a" stroke-width="4"/>' });
  CAST.plut = person('#ecc4a0', '#2a2a3a', '#22222e', '#111', hairP('#5a3a22'), { bx: '<path d="M0 -112 L-8 -60 L0 -54 L8 -60Z" fill="#8a1a2a"/>' });
  CAST.mays = person('#f4d0b0', '#e89ab0', '#5a4a6a', '#333', hairP('#f0d070', '<path d="M-44 -6 Q-50 30 -36 40 M44 -6 Q50 30 36 40" stroke="#f0d070" stroke-width="12" fill="none" stroke-linecap="round"/>'), { back: '', bx: '<circle cx="16" cy="-96" r="6" fill="#ffd23f"/>' });
  CAST.beetee = person('#7a4a2c', '#4a5a6a', '#2e3440', '#222', hairP('#1a1410'), { face: '<g fill="none" stroke="#111" stroke-width="3.5"><rect x="-30" y="-6" width="24" height="18" rx="4"/><rect x="6" y="-6" width="24" height="18" rx="4"/><path d="M-6 2h12"/></g>' });
  CAST.wiress = person('#ecccaa', '#8a8aa6', '#4a4a5a', '#333', hairP('#2a2018', '<path d="M-46 -8 Q-50 24 -42 30 H-30 M46 -8 Q50 24 42 30 H30" stroke="#2a2018" stroke-width="12" fill="none"/>'), {});
  CAST.lenore = person('#c8906a', '#4ab0a0', '#c05a8a', '#3a2a2a', hairP('#2a1810', '<path d="M-40 -4 Q-48 40 -40 70 M40 -4 Q48 40 40 70" stroke="#2a1810" stroke-width="13" fill="none" stroke-linecap="round"/>'), { bx: '<path d="M-29 -84 H29" stroke="#ffd23f" stroke-width="6"/>' });
  CAST.kat = person('#ecc2a0', '#5a3a26', '#3a3a44', '#2a2018', hairP('#3a2414', '<path d="M30 -6 Q46 30 34 70 Q30 90 36 110" stroke="#3a2414" stroke-width="14" fill="none" stroke-linecap="round"/>'), {});
  CAST.peeta = person('#f2cca8', '#3a5a7a', '#3a3a44', '#2a2018', hairP('#e0c060'), {});
  CAST.pk = person('#e8c0a0', '#f2f2f2', '#e6e6e6', '#222', '<path d="M-50 4 Q-54 -64 0 -64 Q54 -64 50 4 L40 4 Q38 -40 0 -40 Q-38 -40 -40 4Z" fill="#f4f4f4" stroke="#bbb" stroke-width="3"/><rect x="-42" y="-30" width="84" height="16" rx="6" fill="#1a1a24" opacity=".8"/>', { noBrows: true });
  CAST.kid = person('#e0b08a', '#7a7a6a', '#4a4a44', '#2a2a2a', hairP('#5a3a22'), {});
  const P = (k, p, x, y, o = {}) => mk(k, p, x, y, { scale: o.scale || 1.5, dir: o.dir || 1, hold: o.hold || '' });
  const name = (p, x, y, t0, t1, txt, col = '#ffd23f') => { const g = html(p, `<g opacity="0"><rect x="${x - txt.length * 15 - 24}" y="${y - 40}" width="${txt.length * 30 + 48}" height="60" rx="30" fill="#0c0a10" opacity=".85" stroke="${col}" stroke-width="4"/><text x="${x}" y="${y + 2}" text-anchor="middle" class="bang" font-size="42" fill="${col}">${esc(txt)}</text></g>`).firstChild; tl.fromTo(g, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t1); return g; };
  const big = (p, t0, txt, y, col = '#fff', fs = 110, st = '#000') => { const g = html(p, `<g opacity="0"><text x="450" y="${y}" text-anchor="middle" class="bang" font-size="${fs}" fill="${col}" stroke="${st}" stroke-width="14" paint-order="stroke">${esc(txt)}</text></g>`).firstChild; tl.fromTo(g, { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, t0); return g; };
  const bgc = (p, a, b) => html(p, `<defs>${GL('g' + a.slice(1) + b.slice(1), a, b)}</defs><rect width="900" height="1600" fill="url(#g${a.slice(1)}${b.slice(1)})"/>`);
  const d12 = (p, dark) => { bgc(p, dark ? '#0a0c14' : '#5a6270', dark ? '#1a1c24' : '#9aa0a8'); for (let i = 0; i < 5; i++) { const x = 20 + i * 180; html(p, `<g><path d="M${x} 1120 V900 L${x + 75} 840 L${x + 150} 900 V1120Z" fill="${dark ? '#1e1e26' : '#5a5250'}" stroke="#2a2422" stroke-width="5"/><rect class="win" x="${x + 50}" y="950" width="50" height="50" fill="${dark ? '#ffcf6a' : '#3a3a40'}"/></g>`); } html(p, `<rect y="1110" width="900" height="490" fill="${dark ? '#14141a' : '#4a4a4c'}"/>`); };
  const sunrise = (p, y = 1120, col = '#ffb347') => { const g = html(p, `<g transform="translate(450,${y})"><g><g class="ry">${Array.from({ length: 16 }, (_, i) => `<path d="M0 0 L-26 -520 L26 -520Z" transform="rotate(${-90 + i * 12 - 0})" fill="${col}" opacity=".18"/>`).join('')}</g><circle r="190" fill="${col}"/></g></g>`).firstChild.firstChild; tl.fromTo(g.querySelector('.ry'), { rotation: -6 }, { rotation: 6, duration: 6, ease: 'none', transformOrigin: '0 0', repeat: Math.floor(TM.total / 6) - 2, yoyo: true, immediateRender: false }, 0); return g; };

  /* ============ 1 — HOOK ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const A = vw(sc, S - .2, L('1b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#1a0606', '#3a0a0a'); const sr = sunrise(A, 980, '#ff8a2a'); tl.fromTo(sr, { y: 300 }, { y: 0, duration: 3, ease: 'power2.out', immediateRender: false }, S);
    html(A, `<rect y="980" width="900" height="620" fill="#140404"/>`);
    big(A, S + .3, 'THE HUNGER GAMES', 330, '#e8c070', 70);
    big(A, S + .8, 'SUNRISE ON', 470, '#fff', 120); big(A, S + 1.1, 'THE REAPING', 600, '#ff5a2a', 130);
    const h = P('yh', A, 450, 1400, { scale: 1.8 }); tl.fromTo(h.pos, { y: 1700 }, { y: 1400, duration: .6, ease: 'back.out(1.5)', immediateRender: false }, S + 1.8); blinks([h], S, L('1b'));
    // B: young vs old
    const B = vw(sc, L('1b') - .25, L('1c') - .15, .3);
    bgc(B, '#141a2a', '#2a344a'); html(B, `<rect x="448" y="0" width="4" height="1600" fill="#ffd23f"/>`);
    const y1 = P('yh', B, 230, 1300, { scale: 1.7 }), o1 = P('oh', B, 670, 1300, { scale: 1.7, dir: -1 }); blinks([y1, o1], L('1b'), L('1c'));
    name(B, 230, 560, L('1b'), L('1c'), 'AGE 16'); name(B, 670, 560, L('1b') + .3, L('1c'), 'LATER');
    big(B, L('1b') + .6, 'SAME MAN?!', 360, '#ffd23f', 100); scare(o1, L('1b') + .9);
    // C: spoiler warning
    const C = vw(sc, L('1c') - .25, Sn(2) + .3, .3);
    bgc(C, '#1a0000', '#000'); const tape = html(C, `<g>${[520, 1040].map(y => `<g transform="translate(450,${y}) rotate(-8)"><rect x="-700" y="-50" width="1400" height="100" fill="#ffd23f"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${-700 + i * 50} -50 l40 0 l-40 100 h-40Z" fill="#111"/>`).join('')}</g>`).join('')}</g>`).firstChild;
    tl.fromTo(tape, { x: -60 }, { x: 60, duration: 4, ease: 'none', immediateRender: false }, L('1c'));
    const sw = big(C, L('1c'), 'SPOILER', 760, '#ff2a2a', 170); const sw2 = big(C, L('1c') + .2, 'WARNING', 900, '#fff', 150);
    tl.to([sw, sw2], { opacity: .4, duration: .15, yoyo: true, repeat: 7 }, L('1c') + .6);
    const clk = html(C, `<g transform="translate(450,1220)"><circle r="110" fill="#fff" stroke="#111" stroke-width="12"/><rect x="-20" y="-150" width="40" height="34" rx="6" fill="#111"/><line class="hd" x1="0" y1="0" x2="0" y2="-84" stroke="#e02a2a" stroke-width="10" stroke-linecap="round"/><text y="60" text-anchor="middle" class="bang" font-size="40" fill="#111">&lt;3:00</text></g>`).firstChild;
    tl.fromTo(clk.querySelector('.hd'), { rotation: 0 }, { rotation: 720, duration: 4, ease: 'none', transformOrigin: '0 0', immediateRender: false }, L('1c'));
  }

  /* ============ 2 — THE REAPING TWIST ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const A = vw(sc, S - .2, L('2b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#0e1424', '#26304a');
    html(A, `<rect x="90" y="790" width="720" height="16" rx="8" fill="#5a6a8a"/>`);
    const tk = []; for (let i = 0; i <= 24; i++) tk.push(html(A, `<rect x="${96 + i * 29}" y="${i % 6 ? 770 : 750}" width="6" height="${i % 6 ? 56 : 76}" fill="#8a9ac0"/>`).firstChild);
    const m1 = html(A, `<g transform="translate(100,700)"><circle r="40" fill="#ff8a2a"/><text y="14" text-anchor="middle" class="bang" font-size="40" fill="#fff">50</text></g>`).firstChild, m2 = html(A, `<g transform="translate(800,700)"><circle r="40" fill="#ffd23f"/><text y="14" text-anchor="middle" class="bang" font-size="40" fill="#111">74</text></g>`).firstChild;
    name(A, 160, 920, S + .5, L('2b'), 'HAYMITCH', '#ff8a2a'); name(A, 730, 920, S + .9, L('2b'), 'KATNISS', '#ffd23f');
    const br = html(A, `<path d="M100 640 Q450 520 800 640" stroke="#fff" stroke-width="6" fill="none" stroke-dasharray="900" stroke-dashoffset="900"/>`).firstChild; tl.to(br, { strokeDashoffset: 0, duration: 1.2 }, S + 1.3);
    big(A, S + 1.6, '24 YEARS EARLIER', 520, '#fff', 84);
    tab(A, L('2a') + 3.4, L('2b') - .2, '50TH HUNGER GAMES', 'THE SECOND QUARTER QUELL', '#ff8a2a');
    // B: Snow doubles the tributes
    const B = vw(sc, L('2b') - .25, L('2c') - .15, .3);
    bgc(B, '#2a0a12', '#4a1420'); html(B, `<rect x="40" y="1180" width="300" height="300" rx="12" fill="#e8e0d0" stroke="#a89a80" stroke-width="6"/>`);
    const sn = P('snow', B, 190, 1180, { scale: 1.6 }); talk(sn, '2b'); blinks([sn], L('2b'), L('2c'));
    name(B, 190, 640, L('2b'), L('2c'), 'PRESIDENT SNOW', '#ff5a6a');
    const dots = []; for (let i = 0; i < 48; i++) { const c = i % 6, r = Math.floor(i / 6); dots.push(html(B, `<circle cx="${450 + c * 64}" cy="${560 + r * 72}" r="22" fill="${i < 24 ? '#ffd23f' : '#ff3a3a'}" opacity="0"/>`).firstChild); }
    dots.forEach((d, i) => tl.fromTo(d, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .2, transformOrigin: '50% 50%', ease: 'back.out(3)', immediateRender: false }, L('2b') + (i < 24 ? .3 + i * .04 : 3.2 + (i - 24) * .06)));
    const cnt = html(B, `<g><text x="610" y="1270" text-anchor="middle" class="bang" font-size="120" fill="#ffd23f" stroke="#000" stroke-width="12" paint-order="stroke">24</text></g>`).firstChild;
    tl.set(cnt.firstChild, { textContent: '48', fill: '#ff3a3a' }, L('2b') + 3.4); sfx(B, 'x2!', 760, 420, L('2b') + 3.3, { size: 100, fill: '#ff3a3a' });
    // C: birthday in District 12
    const C = vw(sc, L('2c') - .25, L('2d') - .15, .3);
    d12(C, false); const hy = P('yh', C, 380, 1380, { scale: 1.8 }); blinks([hy], L('2c'), L('2d'));
    const ck = html(C, `<g transform="translate(640,1330)"><rect x="-80" y="-60" width="160" height="80" rx="10" fill="#f4e0c0" stroke="#8a5a3a" stroke-width="5"/><rect x="-80" y="-60" width="160" height="20" fill="#e07aa0"/><text y="-80" text-anchor="middle" class="bang" font-size="60" fill="#ffd23f" stroke="#000" stroke-width="6" paint-order="stroke">16</text><g class="cf" transform="translate(0,-150)"><ellipse rx="10" ry="18" fill="#ffb347"/></g></g>`).firstChild;
    tl.fromTo(ck.querySelector('.cf'), { scaleY: .8 }, { scaleY: 1.2, duration: .15, yoyo: true, repeat: 40, transformOrigin: '50% 100%', immediateRender: false }, L('2c'));
    big(C, L('2c') + .3, 'HAPPY BIRTHDAY...?', 420, '#ffd23f', 84);
    const bowl = html(C, `<g opacity="0" transform="translate(450,700)"><path d="M-120 0 Q0 160 120 0Z" fill="#cfe6f4" opacity=".8" stroke="#fff" stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${-90 + i * 18}" y="${-18 + (i % 3) * 8}" width="16" height="26" fill="#fff" transform="rotate(${i * 13 - 60})"/>`).join('')}</g>`).firstChild;
    tl.to(bowl, { opacity: 1, duration: .3 }, L('2c') + 2.6); sfx(C, 'NOT CALLED FIRST', 450, 600, L('2c') + 3.0, { size: 64, fill: '#fff' }); scare(hy, L('2c') + 3);
    // D: reaping stage
    const Dv = vw(sc, L('2d') - .25, L('2e') - .15, .3);
    bgc(Dv, '#6a707a', '#a8acb4'); html(Dv, `<rect x="80" y="780" width="740" height="60" fill="#5a3a26"/><rect x="80" y="840" width="740" height="40" fill="#3a2414"/>${[0, 1, 2].map(i => `<rect x="${150 + i * 280}" y="300" width="160" height="300" fill="#c81a2a"/><circle cx="${230 + i * 280}" cy="420" r="44" fill="#ffd23f"/>`).join('')}<rect y="1200" width="900" height="400" fill="#4a4a4c"/>`);
    const pk = P('pk', Dv, 720, 1360, { scale: 1.6, dir: -1 });
    const kid = P('kid', Dv, 300, 1360, { scale: 1.5 }); scare(kid, L('2d')); run(kid, L('2d') + .2, 1.6); tl.to(kid.pos, { x: 900, duration: 1.6, ease: 'none' }, L('2d') + .2);
    const fl = html(Dv, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild; tl.to(fl, { opacity: .9, duration: .05, yoyo: true, repeat: 1 }, L('2d') + 1.8);
    sfx(Dv, 'BANG!', 620, 620, L('2d') + 1.8, { size: 130, fill: '#ff3a2a' }); shake(Dv, L('2d') + 1.8, 18, .5);
    const hd = P('yh', Dv, 140, 1360, { scale: 1.6 }); scare(hd, L('2d') + 2); walk(hd, L('2d') + 3.2, 1.6); tl.fromTo(hd.pos, { x: 140, y: 1360 }, { x: 450, y: 780, duration: 1.6, ease: 'power1.inOut', immediateRender: false }, L('2d') + 3.2); rest(hd, L('2d') + 4.8);
    const st = big(Dv, L('2d') + 5, 'REPLACEMENT', 1060, '#ff3a2a', 110); 
    // E: Plutarch resets the cameras
    const E = vw(sc, L('2e') - .25, Sn(3) + .3, .3);
    bgc(E, '#0a0e18', '#141c2c');
    const mons = [0, 1, 2].map(i => html(E, `<g transform="translate(${170 + i * 280},560)"><rect x="-120" y="-100" width="240" height="190" rx="10" fill="#111" stroke="#5a6a8a" stroke-width="6"/><g class="st">${Array.from({ length: 14 }, (_, k) => `<rect x="${-110 + rnd(0, 200)}" y="${-90 + k * 12}" width="${rnd(20, 90)}" height="6" fill="#ccc" opacity=".6"/>`).join('')}</g><g class="ok" opacity="0"><rect x="-110" y="-90" width="220" height="170" fill="#1a4a2a"/><text y="-10" text-anchor="middle" class="bang" font-size="34" fill="#8aff9a">REAPING</text><text y="40" text-anchor="middle" class="bang" font-size="44" fill="#8aff9a">NO ISSUES</text></g><circle cx="90" cy="-76" r="9" fill="#ff2a2a" class="rec"/></g>`).firstChild);
    mons.forEach((m, i) => { tl.to(m.querySelector('.st'), { opacity: .3, duration: .08, yoyo: true, repeat: 20 }, L('2e')); tl.set(m.querySelector('.st'), { opacity: 0 }, L('2e') + 3 + i * .3).to(m.querySelector('.ok'), { opacity: 1, duration: .2 }, L('2e') + 3 + i * .3); tl.to(m.querySelector('.rec'), { opacity: 0, duration: .4, yoyo: true, repeat: 12 }, L('2e')); });
    html(E, `<rect x="60" y="1180" width="780" height="70" rx="10" fill="#2a3448"/>`);
    const pl = P('plut', E, 450, 1420, { scale: 1.7 }); blinks([pl], L('2e'), Sn(3)); tl.to(pl.armR, { rotation: -70, duration: .2, yoyo: true, repeat: 7, transformOrigin: TOP }, L('2e') + 1);
    name(E, 450, 860, L('2e'), Sn(3), 'YOUNG PLUTARCH', '#8ad0ff'); sfx(E, 'RESET ⟲', 450, 300, L('2e') + 2.6, { size: 90, fill: '#8aff9a' });
  }

  /* ============ 3 — REBELLION IN THE ARENA ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const A = vw(sc, S - .2, L('3b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#2a1a3a', '#6a3a5a'); html(A, `<rect y="1200" width="900" height="400" fill="#3a2440"/>`);
    const cs = [['yh', 'HAYMITCH', '#ffd23f'], ['mays', 'MAYSILEE', '#ff9ac0'], ['beetee', 'BEETEE', '#8ad0ff'], ['wiress', 'WIRESS', '#c0b0ff']].map(([k, n, c], i) => { const ch = P(k, A, 130 + i * 213, 1340, { scale: 1.35 }); tl.fromTo(ch.pos, { y: 1800 }, { y: 1340, duration: .5, ease: 'back.out(1.6)', immediateRender: false }, S + .4 + i * .7); name(A, 130 + i * 213, 860 - (i % 2) * 70, S + .6 + i * .7, L('3b'), n, c); return ch; }); blinks(cs, S, L('3b'));
    big(A, S + 3.4, 'THE TEAM', 420, '#fff', 110);
    // B: sabotage
    const B = vw(sc, L('3b') - .25, L('3c') - .15, .3);
    bgc(B, '#061a14', '#0a3a2a'); const dome = html(B, `<g><path d="M60 1200 Q60 340 450 340 Q840 340 840 1200" fill="#8affd0" opacity=".1" stroke="#8affd0" stroke-width="8"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${60 + i * 130} 1200 Q450 ${400 + i * 10} ${840 - i * 130} 1200" stroke="#8affd0" stroke-width="2" fill="none" opacity=".4"/>`).join('')}</g>`).firstChild;
    const bt = P('beetee', B, 360, 1380, { scale: 1.6 }); const hb = P('yh', B, 620, 1380, { scale: 1.6, dir: -1 });
    html(B, `<path d="M400 1240 Q500 1100 560 900 Q600 720 700 600" stroke="#c0a040" stroke-width="7" fill="none"/>`); burst(B, 700, 600, L('3b') + .5, 18, '#8affd0', 30, 160); burst(B, 700, 600, L('3b') + 1.1, 18, '#fff', 30, 200);
    const ck = html(B, `<path d="M700 600 L660 520 L720 460 L680 380" stroke="#fff" stroke-width="8" fill="none" stroke-dasharray="400" stroke-dashoffset="400"/>`).firstChild; tl.to(ck, { strokeDashoffset: 0, duration: .5 }, L('3b') + .6);
    tl.to(dome, { opacity: .3, duration: .06, yoyo: true, repeat: 9 }, L('3b') + .6); big(B, L('3b') + .5, 'SABOTAGE', 300, '#8affd0', 130);
    // C: arena hazards
    const C = vw(sc, L('3c') - .25, L('3d') - .15, .3);
    plain(C, 'day'); const vol = html(C, `<g transform="translate(680,1120)"><path d="M-260 0 L-70 -420 L70 -420 L260 0Z" fill="#5a4a3a" stroke="#2a1a10" stroke-width="6"/><path d="M-70 -420 L70 -420 L40 -380 L-40 -380Z" fill="#ff5a1a"/></g>`).firstChild;
    const lava = []; for (let i = 0; i < 14; i++) { const b = html(C, `<circle r="${rnd(10, 22)}" fill="${['#ff5a1a', '#ffb347'][i % 2]}"/>`).firstChild; tl.fromTo(b, { x: 680, y: 700, opacity: 1 }, { x: 680 + rnd(-300, 260), y: rnd(200, 500), opacity: 0, duration: 1.2, ease: 'power2.out', immediateRender: false }, L('3c') + 3.0 + i * .08); }
    sfx(C, 'BOOM!', 680, 360, L('3c') + 3, { size: 110, fill: '#ff5a1a' }); shake(C, L('3c') + 3, 14, .8);
    for (let i = 0; i < 4; i++) { const bd = html(C, `<g><path d="M-30 0 Q-15 -20 0 0 Q15 -20 30 0" stroke="#e05aa0" stroke-width="9" fill="none"/><circle r="8" fill="#e05aa0"/></g>`).firstChild; tl.fromTo(bd, { x: -80, y: 300 + i * 70 }, { x: 980, y: 520 + i * 40, duration: 1.6, ease: 'none', immediateRender: false }, L('3c') + .2 + i * .25); }
    sfx(C, 'MUTT BIRDS', 260, 240, L('3c') + .3, { size: 60, fill: '#ff9ad0' });
    const pl = []; for (let i = 0; i < 5; i++) pl.push(html(C, `<g transform="translate(${80 + i * 70},1250)"><path d="M0 0 V-60" stroke="#3a7a2a" stroke-width="6"/><circle cy="-70" r="20" fill="#a03ad0"/><circle cy="-70" r="8" fill="#ffd23f"/></g>`).firstChild);
    tl.fromTo(pl, { scale: .2, transformOrigin: '50% 100%' }, { scale: 1.3, duration: .5, stagger: .1, ease: 'back.out(2)', immediateRender: false }, L('3c') + 1.6); sfx(C, 'POISON!', 240, 1060, L('3c') + 1.7, { size: 64, fill: '#c070ff' });
    const hr = P('yh', C, -100, 1400, { scale: 1.5 }); scare(hr, L('3c')); run(hr, L('3c') + .2, 4.4); tl.to(hr.pos, { x: 1000, duration: 4.4, ease: 'none' }, L('3c') + .2);
    // D: the promise to Lenore Dove
    const Dv = vw(sc, L('3d') - .25, Sn(4) + .3, .3);
    plain(Dv, 'dawn'); const le = P('lenore', Dv, 330, 1380, { scale: 1.7 }), hy = P('yh', Dv, 580, 1380, { scale: 1.7, dir: -1 }); blinks([le, hy], L('3d'), Sn(4));
    tl.to([le.armR, hy.armR], { rotation: -60, duration: .4, transformOrigin: TOP }, L('3d') + .6);
    name(Dv, 330, 820, L('3d') + .2, Sn(4), 'LENORE DOVE', '#4ad0c0');
    const ht = html(Dv, `<g transform="translate(455,620)" opacity="0"><path d="M0 30 C-60 -20 -40 -70 0 -40 C40 -70 60 -20 0 30Z" fill="#ff4a6a"/></g>`).firstChild; tl.fromTo(ht, { opacity: 0, scale: .3 }, { opacity: 1, scale: 1.3, duration: .5, ease: 'back.out(3)', transformOrigin: '50% 50%', immediateRender: false }, L('3d') + .9);
    tab(Dv, L('3d') + 2.6, Sn(4) - .1, 'THE PROMISE', 'no more Reaping dawns', '#ffb347');
  }

  /* ============ 4 — THE CAPITOL'S REAL WEAPON ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const A = vw(sc, S - .2, L('4b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#2a1a40', '#6a3a7a'); const vh = P('yh', A, 450, 1380, { scale: 1.9 }); blinks([vh], S, L('4b'));
    const cr = html(A, `<g transform="translate(450,830)"><g><path d="M-60 0 L-70 -60 L-30 -30 L0 -80 L30 -30 L70 -60 L60 0Z" fill="#ffd23f" stroke="#a07a10" stroke-width="5"/></g></g>`).firstChild.firstChild; tl.fromTo(cr, { y: -500 }, { y: 0, duration: .6, ease: 'bounce.out', immediateRender: false }, S + .3);
    for (let i = 0; i < 30; i++) { const c = html(A, `<rect width="14" height="22" fill="${['#ffd23f', '#ff5a8a', '#5ad0ff'][i % 3]}"/>`).firstChild; tl.fromTo(c, { x: rnd(0, 900), y: -40, rotation: 0 }, { y: 1700, rotation: rnd(-400, 400), duration: rnd(2, 3.5), ease: 'none', immediateRender: false }, S + .4 + rnd(0, 1)); }
    big(A, S + .6, 'VICTOR', 420, '#ffd23f', 130);
    const fs = html(A, `<g opacity="0"><rect width="900" height="1600" fill="#0a0a10" opacity=".85"/><g transform="translate(450,760)"><rect x="-400" y="-110" width="800" height="220" fill="#222"/>${Array.from({ length: 4 }, (_, i) => `<rect x="${-380 + i * 196}" y="-80" width="176" height="160" fill="#5a6a8a"/>`).join('')}${Array.from({ length: 16 }, (_, i) => `<rect x="${-390 + i * 50}" y="-102" width="22" height="14" fill="#666"/><rect x="${-390 + i * 50}" y="88" width="22" height="14" fill="#666"/>`).join('')}</g><text x="450" y="420" text-anchor="middle" class="bang" font-size="80" fill="#ff3a3a" stroke="#000" stroke-width="10" paint-order="stroke">THE CAPITOL</text><text x="450" y="510" text-anchor="middle" class="bang" font-size="80" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">CONTROLS THE EDIT</text></g>`).firstChild;
    tl.to(fs, { opacity: 1, duration: .3 }, L('4a') + 2.4); const sci = html(A, `<g transform="translate(450,760)"><g opacity="0"><circle cx="-30" cy="70" r="26" fill="none" stroke="#ddd" stroke-width="10"/><circle cx="30" cy="70" r="26" fill="none" stroke="#ddd" stroke-width="10"/><path d="M-20 50 L40 -120 M20 50 L-40 -120" stroke="#ccc" stroke-width="14" stroke-linecap="round"/></g></g>`).firstChild.firstChild;
    tl.to(sci, { opacity: 1, duration: .1 }, L('4a') + 2.8).fromTo(sci, { y: -200 }, { y: 0, duration: .5, ease: 'power2.in', immediateRender: false }, L('4a') + 2.8); sfx(A, 'SNIP!', 680, 1000, L('4a') + 3.3, { size: 90, fill: '#fff' });
    // B: propaganda TV
    const B = vw(sc, L('4b') - .25, L('4c') - .15, .3);
    bgc(B, '#1a0a0a', '#3a0a10'); html(B, `<rect x="70" y="420" width="760" height="620" rx="30" fill="#111" stroke="#444" stroke-width="12"/><rect x="100" y="450" width="700" height="560" fill="#2a0a14"/>`);
    const tvh = P('yh', B, 450, 960, { scale: 1.5 }); tl.set(tvh.mS, { opacity: 1 }, 0); 
    const red = html(B, `<rect x="100" y="450" width="700" height="560" fill="#ff1a1a" opacity="0"/>`).firstChild; tl.to(red, { opacity: .35, duration: .5 }, L('4b') + 2);
    html(B, `<rect x="100" y="900" width="700" height="110" fill="#c01a1a"/><text x="450" y="975" text-anchor="middle" class="bang" font-size="62" fill="#fff">"SAVAGE CUNNING"</text>`);
    const sl = html(B, `<g><text x="450" y="404" text-anchor="middle" class="bang" font-size="40" fill="#ffd23f">LIVE FROM THE CAPITOL</text></g>`);
    tab(B, L('4b') + 3.5, L('4c') - .2, 'PROPAGANDA', '> EVERYTHING', '#ff3a3a'); sfx(B, 'NEGLIGENT?!', 450, 1240, L('4b') + 1.5, { size: 90, fill: '#ff5a5a' });
    // C: Snow destroys his home
    const C = vw(sc, L('4c') - .25, L('4d') - .15, .3);
    d12(C, true); const sn = P('snow', C, 450, 1420, { scale: 1.8 }); blinks([sn], L('4c'), L('4d'));
    const wins = [...C.querySelectorAll('.win')]; wins.forEach((w, i) => tl.to(w, { fill: '#111', duration: .2 }, L('4c') + 1.2 + i * .5));
    const pos = html(C, `<g transform="translate(450,520)"><rect x="-150" y="-200" width="300" height="380" fill="#c01a2a" stroke="#ffd23f" stroke-width="8"/><text y="-140" text-anchor="middle" class="bang" font-size="44" fill="#ffd23f">CAPITOL</text><text y="150" text-anchor="middle" class="bang" font-size="44" fill="#ffd23f">CHAMPION</text><circle cy="0" r="80" fill="#f0c9a0"/><circle cx="-30" cy="-10" r="8" fill="#111"/><circle cx="30" cy="-10" r="8" fill="#111"/></g>`).firstChild;
    tl.fromTo(pos, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .4, ease: 'back.out(2)', immediateRender: false }, L('4c') + .2);
    // D: broken Haymitch
    const Dv = vw(sc, L('4d') - .25, Sn(5) + .3, .3);
    bgc(Dv, '#0a0c14', '#1a1e2a');
    for (let i = 0; i < 60; i++) { const r = html(Dv, `<line x1="0" y1="0" x2="-8" y2="40" stroke="#8aa0c0" stroke-width="3" opacity=".5"/>`).firstChild; tl.fromTo(r, { x: rnd(0, 960), y: -60 }, { y: 1650, x: '-=60', duration: rnd(.6, 1), repeat: 6, ease: 'none', immediateRender: false }, L('4d') - .3 + rnd(0, .6)); }
    const ob = P('oh', Dv, 450, 1400, { scale: 2, hold: '<g class="kat"><rect x="-12" y="40" width="24" height="56" rx="6" fill="#5a8a5a" opacity=".85"/><rect x="-6" y="24" width="12" height="20" fill="#5a8a5a"/></g>' }); tl.set(headOf(ob), { rotation: 14, transformOrigin: '50% 100%' }, 0); scare(ob, 0); tl.set(ob.sweat, { opacity: 0 }, 0);
    big(Dv, L('4d') + .4, 'THAT’S WHY', 420, '#fff', 100); big(Dv, L('4d') + .9, 'HE’S BROKEN', 540, '#8aa0ff', 110);
  }

  /* ============ 5 — EPILOGUE & CTA ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S); const END = TM.total;
    const A = vw(sc, S - .2, L('5b') - .15, .01); tl.set(A, { opacity: 1 }, 0);
    bgc(A, '#0a0a14', '#1a1a30'); const ff = big(A, S + .3, '⏩', 760, '#fff', 260); big(A, S + .5, 'AFTER THE WAR', 1000, '#ffd23f', 110);
    tl.to(ff, { x: 60, duration: .3, yoyo: true, repeat: 7 }, S + .6);
    // B: together
    const B = vw(sc, L('5b') - .25, L('5c') - .15, .3);
    plain(B, 'dawn'); const k = P('kat', B, 240, 1390, { scale: 1.6 }), o = P('oh', B, 450, 1390, { scale: 1.6 }), p = P('peeta', B, 660, 1390, { scale: 1.6, dir: -1 }); blinks([k, o, p], L('5b'), L('5c'));
    [[240, 'KATNISS', '#ff8a4a'], [450, 'HAYMITCH', '#ffd23f'], [660, 'PEETA', '#8ad0ff']].forEach(([x, n, c], i) => name(B, x, 820 - (i % 2) * 70, L('5b') + .5 + i * .4, L('5c'), n, c));
    tab(B, L('5b') + 3.2, L('5c') - .2, 'NO MORE REAPING', '', '#ffb347');
    // C: the spark
    const C = vw(sc, L('5c') - .25, L('5d') - .15, .3);
    bgc(C, '#140806', '#3a1408'); const sr = sunrise(C, 1250, '#ff8a2a'); tl.fromTo(sr, { y: 500 }, { y: 150, duration: 5, ease: 'power2.out', immediateRender: false }, L('5c'));
    const fl = tflame(C, 450, 1000, .6); tl.fromTo(fl.parentNode, { scale: .3 }, { scale: 2.6, duration: 4, ease: 'power2.in', transformOrigin: '0 0', immediateRender: false }, L('5c') + .3);
    big(C, L('5c') + 4.2, 'HE KEPT', 380, '#fff', 120); big(C, L('5c') + 4.6, 'HIS PROMISE', 510, '#ffd23f', 120);
    // D: CTA
    const Dv = vw(sc, L('5d') - .25, END, .3);
    bgc(Dv, '#141020', '#2a1a40');
    const bm = html(Dv, `<g transform="translate(260,700)"><g><path d="M-70 -110 H70 V120 L0 60 L-70 120Z" fill="#ffd23f" stroke="#000" stroke-width="8"/><text y="210" text-anchor="middle" class="bang" font-size="70" fill="#fff">SAVE</text></g></g>`).firstChild.firstChild;
    const cb = html(Dv, `<g transform="translate(640,700)"><g><rect x="-130" y="-110" width="260" height="190" rx="40" fill="#fff" stroke="#000" stroke-width="8"/><path d="M-50 76 L-80 140 L10 76Z" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/><text y="-6" text-anchor="middle" class="bang" font-size="80" fill="#111">...</text><text y="210" text-anchor="middle" class="bang" font-size="70" fill="#fff">COMMENT</text></g></g>`).firstChild.firstChild;
    tl.fromTo([bm, cb], { scale: 0, transformOrigin: '0 0' }, { scale: 1, duration: .4, stagger: .5, ease: 'back.out(2.5)', immediateRender: false }, L('5d') + .2);
    tl.to(bm, { y: -30, duration: .3, yoyo: true, repeat: 5 }, L('5d') + 1.2);
    big(Dv, L('5d') + 2.4, 'THAT ENDING?!', 400, '#ff8a4a', 110);
  }
