
  /* ---------- Episode 1 helpers ---------- */
  function bubble(p, text, x, y, key, o = {}) {
    const lines = text.split('\n'), maxc = Math.max(...lines.map(l => l.length));
    let size = Math.round((o.size || 40) * 1.28); size = Math.min(size, Math.floor(776 / (maxc * .5)));
    const lh = size * 1.18, w = Math.min(840, Math.max(230, maxc * size * .5 + 64)), h = 30 + lines.length * lh;
    x = Math.max(w / 2 + 16, Math.min(900 - w / 2 - 16, x));
    const t0 = L(key) - .05, d = D(key) + .35;
    const out = html(p, `<g transform="translate(${x},${y})"></g>`).firstChild;
    const txt = lines.map((l, i) => `<text x="0" y="${30 + size * .86 + i * lh}" text-anchor="middle" class="bang" font-size="${size}" fill="${o.fill || '#1b1230'}">${esc(l)}</text>`).join('');
    const g = html(out, `<g opacity="0"><path d="M${-w / 2 + 50} ${h - 4} L${-w / 2 + 62} ${h + 54} L${-w / 2 + 118} ${h - 4}Z" fill="#fff" stroke="#1b1230" stroke-width="6" stroke-linejoin="round"/><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="38" fill="#fff" stroke="#1b1230" stroke-width="6"/><path d="M${-w / 2 + 53} ${h - 2} L${-w / 2 + 62} ${h + 44} L${-w / 2 + 115} ${h - 2}Z" fill="#fff"/>${txt}</g>`).firstChild;
    tl.fromTo(g, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .22, ease: 'back.out(2.4)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t0 + d);
  }
  let pgN = 0;
  function portalAt(p, x, y) {
    const id = 'pg' + (pgN++);
    const wrap = html(p, `<g transform="translate(${x},${y})"></g>`).firstChild;
    const pz = html(wrap, `<g><defs><radialGradient id="${id}"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c77dff"/><stop offset="1" stop-color="#4a1a8a" stop-opacity="0"/></radialGradient></defs><ellipse rx="170" ry="290" fill="url(#${id})" opacity=".92"/><ellipse class="ring" rx="130" ry="235" fill="none" stroke="#f0d6ff" stroke-width="18" stroke-dasharray="46 28"/><ellipse rx="100" ry="190" fill="#1a0630"/></g>`).firstChild;
    gsap.set(pz, { scale: 0, svgOrigin: '0 0' });
    return pz;
  }
  function legAnim(c, t0, d, rate = .2, amp = 26) {
    const rep = Math.max(1, Math.round(d / rate)) - 1, o = { duration: rate, repeat: rep, yoyo: true, ease: 'sine.inOut', immediateRender: false };
    tl.fromTo(c.q('.lgB'), { rotation: -amp }, { rotation: amp, svgOrigin: '0 -110', ...o }, t0).fromTo(c.q('.lgF'), { rotation: amp }, { rotation: -amp, svgOrigin: '0 -110', ...o }, t0);
  }
  const face = (c, d, k, t) => tl.set(c.pos.querySelector('.flip'), { scaleX: d * k }, t);
  function fern(p, x, y, s = 1, flip = 1) {
    const leaves = [-70, -45, -20, 0, 20, 45, 70].map(r => `<path d="M0 0 Q-44 -70 0 -170 Q44 -70 0 0Z" fill="${r % 40 ? '#2f8a3a' : '#3fa34a'}" transform="rotate(${r})"/>`).join('');
    return html(p, `<g transform="translate(${x},${y}) scale(${s * flip},${s})">${leaves}</g>`).firstChild;
  }
  function jtree(p, x, y, s = 1) {
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><rect x="-22" y="-420" width="44" height="420" fill="#4a2e18"/><ellipse cx="0" cy="-440" rx="150" ry="90" fill="#1f6b36"/><ellipse cx="-80" cy="-390" rx="90" ry="60" fill="#2a7d42"/><ellipse cx="90" cy="-400" rx="95" ry="62" fill="#2a7d42"/></g>`);
  }
  const egg = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="34" ry="46" fill="#f4ecd8" stroke="#c9b68a" stroke-width="3"/><circle cx="-12" cy="-14" r="8" fill="#9a7a4a"/><circle cx="12" cy="6" r="9" fill="#9a7a4a"/><circle cx="-6" cy="20" r="6" fill="#9a7a4a"/></g>`).firstChild;
  const drop = (c, y0, t0, d = .7) => tl.fromTo(c.pos, { y: y0 }, { y: 1345, duration: d, ease: 'bounce.out', immediateRender: false }, t0);
  const flip = () => 0;

  const JSKY = [[0, '#17635a'], [.42, '#6fbf7a'], [.74, '#eadf8c'], [1, '#f6d77a']];
  function jungleFar(p, w0, S0, T, o = {}) {
    // far layer: mountains, volcano, dinosaurs
    hills(p, 1010, '#5a9a82', 95, 100, -60, w0, 1, 1);
    volcano(p, o.vx ?? 760, 920, 1.0, S0, T);
    bronto(p, o.b1 ?? 280, 1030, .5, '#3d7462', -1); bronto(p, o.b2 ?? 560, 1040, .42, '#3d7462', 1);
  }
  function jungleMid(p, w0) {
    hills(p, 1100, '#2f7d56', 80, 90, -60, w0, 1.25, 2);
    canopy(p, -40, w0, 1090, '#216f3d', 105, 80, '#37935a');
  }
  function topFrame(p, S0, T) {
    let s2 = ''; for (let x = -30, i = 0; x < 960; x += 70, i++) s2 += `<ellipse cx="${x}" cy="${6 + Math.sin(i * 1.9) * 24}" rx="${86 + (i % 3) * 14}" ry="${64 + (i % 2) * 18}" fill="${i % 2 ? '#175a2e' : '#1d6a36'}"/>`;
    html(p, s2 + '<path d="M-20 90 Q60 150 140 110 Q100 70 20 50Z M920 90 Q840 150 760 110 Q800 70 880 50Z" fill="#2f8a3a"/>');
    vines(p, [[90, 360, 10], [210, 520, 8], [360, 300, 9], [560, 440, 8], [700, 560, 10], [830, 340, 9]], S0, T);
  }

  /* ============ SCENE 1 — Backyard portal ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const w = html(sc, '');
    skyG(w, '#62c4ff', '#eafcff');
    glowDot(w, 730, 250, 230, '#fff3b0', .9); html(w, '<circle cx="730" cy="250" r="66" fill="#ffe66d"/>');
    cloud(w, 190, 230, 1.1); cloud(w, 540, 400, .85); cloud(w, 850, 560, .7);
    for (let i = 0; i < 3; i++) { const b = html(w, `<path d="M-14 0 q7 -10 14 0 q7 -10 14 0" stroke="#334" stroke-width="3.5" fill="none"/>`).firstChild; tl.fromTo(b, { x: -60, y: 280 + i * 60 }, { x: 960, duration: 7, ease: 'none', immediateRender: false }, S + i * 2.2); }
    hills(w, 960, '#93de7e', 70, 90, -60, 960, 1, .5); hills(w, 1015, '#78d06a', 50, 80, -60, 960, 1.4, 2);
    html(w, `<g><rect x="400" y="790" width="320" height="250" fill="#f6dcb4" stroke="#c9a070" stroke-width="5"/><path d="M380 795 L560 670 L740 795Z" fill="#c8524a" stroke="#8a2f2a" stroke-width="5" stroke-linejoin="round"/><rect x="640" y="690" width="36" height="70" fill="#b0463f" stroke="#8a2f2a" stroke-width="4"/><rect x="440" y="850" width="86" height="90" fill="#bfe8ff" stroke="#fff" stroke-width="8"/><path d="M483 850 V940 M440 895 H526" stroke="#fff" stroke-width="5"/><rect x="590" y="850" width="86" height="90" fill="#bfe8ff" stroke="#fff" stroke-width="8"/><path d="M633 850 V940 M590 895 H676" stroke="#fff" stroke-width="5"/><path d="M440 850 q-16 0 -16 40 q16 0 16 -40Z M526 850 q16 0 16 40 q-16 0 -16 -40Z" fill="#ff8aa0" opacity=".85"/><rect x="538" y="905" width="40" height="135" fill="#8a5a2a"/></g>`);
    tree(w, 850, 1010, 1.2); tree(w, 30, 1000, 1.05);
    ground(w, 1250, '#6ed06a', '#9bd873');
    fenceRow(w, -10, 900, 1090, '#e5c08a');
    flowerBed(w, [30, 74, 130, 200, 262, 330, 400, 470, 740, 790, 840], 1292);
    const pz = portalAt(w, 170, 1100);
    tl.to(pz, { scale: 1, duration: .5, ease: 'back.out(2)' }, E('1a') + .05);
    const ring = pz.querySelector('.ring'); gsap.set(ring, { svgOrigin: '0 0' });
    tl.to(ring, { rotation: 360, duration: 1.6, ease: 'none', repeat: Math.ceil(70 / 1.6) }, E('1a') + .5);
    html(w, `<path d="M60 1255 L112 972 M164 1255 L112 972 M268 1255 L320 972 M372 1255 L320 972" stroke="#c98e56" stroke-width="15" fill="none" stroke-linecap="round"/><rect x="92" y="958" width="246" height="20" rx="8" fill="#7a4a24"/><circle cx="112" cy="972" r="9" fill="#555"/><circle cx="320" cy="972" r="9" fill="#555"/>`);
    [[158, 1], [272, -1]].forEach(([x, sg], i) => {
      const sw = html(w, `<g transform="translate(${x},978)"><g><line x1="-26" y1="0" x2="-30" y2="150" stroke="#555" stroke-width="4"/><line x1="26" y1="0" x2="30" y2="150" stroke="#555" stroke-width="4"/><rect x="-44" y="146" width="88" height="14" rx="6" fill="#ef4444"/></g></g>`).firstChild.firstChild;
      gsap.set(sw, { svgOrigin: '0 0' }); tl.fromTo(sw, { rotation: -9 * sg }, { rotation: 9 * sg, duration: 1.3 + i * .2, repeat: Math.ceil(24 / (1.3 + i * .2)), yoyo: true, ease: 'sine.inOut', immediateRender: false }, S);
    });
    html(w, `<g><rect x="480" y="1095" width="240" height="175" fill="#d9a86a" stroke="#8a5a2a" stroke-width="6"/><path d="M480 1130 H720 M480 1165 H720 M480 1200 H720 M480 1235 H720" stroke="#a8743a" stroke-width="3"/><rect x="480" y="1095" width="240" height="32" fill="#c08a4a"/><path d="M466 1100 L600 1012 L734 1100Z" fill="#b5483a" stroke="#7a2f26" stroke-width="5" stroke-linejoin="round"/><line x1="600" y1="1012" x2="600" y2="950" stroke="#6b4420" stroke-width="6"/><path d="M600 950 L660 966 L600 984Z" fill="#facc15" stroke="#a37f08" stroke-width="3"/><path d="M520 1270 V1180 H600 V1270Z" fill="#5a3a22"/><rect x="636" y="1160" width="62" height="56" fill="#bfe8ff" stroke="#8a5a2a" stroke-width="5"/><path d="M667 1160 V1216 M636 1188 H698" stroke="#8a5a2a" stroke-width="4"/><text x="600" y="1150" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="30" fill="#5a3a22">FORT</text></g>`);
    html(w, `<g transform="translate(110,1530)"><path d="M-34 0 L-26 -60 H26 L34 0Z" fill="#38bdf8" stroke="#0e7490" stroke-width="4"/><rect x="-36" y="-68" width="72" height="12" rx="4" fill="#0ea5e9"/><line x1="46" y1="-20" x2="80" y2="-90" stroke="#facc15" stroke-width="8" stroke-linecap="round"/><path d="M70 -96 l22 -6 -8 22Z" fill="#facc15"/></g><g transform="translate(760,1500)"><circle r="34" fill="#ef4444"/><path d="M-34 0 H34 M0 -34 V34" stroke="#fff" stroke-width="7" opacity=".9"/><circle r="34" fill="none" stroke="#7f1d1d" stroke-width="4"/></g><g transform="translate(470,1560)"><rect x="-70" y="-34" width="140" height="30" rx="10" fill="#22c55e" stroke="#15803d" stroke-width="4"/><rect x="10" y="-62" width="48" height="30" rx="8" fill="#86efac" stroke="#15803d" stroke-width="4"/><circle cx="-40" cy="-2" r="16" fill="#222"/><circle cx="40" cy="-2" r="16" fill="#222"/></g>`);
    const kev = mk('kevin', w, 420, 1345, { scale: 1.45, dir: 1 }), jul = mk('julian', w, 300, 1345, { scale: .98, dir: -1, hold: DINO_TOY });
    tl.fromTo(jul.bob, { y: 0 }, { y: -24, duration: .2, yoyo: true, repeat: Math.round((E('1a') - S) / .2), ease: 'sine.out', immediateRender: false }, S);
    tl.fromTo(kev.armR, { rotation: -70 }, { rotation: -15, duration: .32, yoyo: true, repeat: Math.round((E('1a') - S) / .32), ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, S);
    talk(kev, '1a'); bubble(w, "Julian, wait!\nDon't knock over the...", 330, 640, '1a', { size: 34 });
    // portal opens: wind + hum
    for (let i = 0; i < 8; i++) { const wl = html(w, `<path d="M0 0 q40 -10 80 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>`).firstChild; tl.fromTo(wl, { x: 900, y: 880 + i * 50, opacity: .9 }, { x: 180, opacity: 0, duration: .5, ease: 'power1.in', immediateRender: false }, E('1a') + .1 + i * .06); }
    sfx(w, 'WHOOSH!', 360, 960, E('1a') + .1, { size: 70, fill: '#e9b8ff', hold: 1.1 });
    // Julian dashes into the portal
    talk(jul, '1b'); bubble(w, 'Ooooh!\nSparkles!', 300, 560, '1b', { size: 40 });
    run(jul, E('1b') + .05, .9); tl.to(jul.pos, { x: 230, duration: .9, ease: 'power2.in' }, E('1b') + .05);
    tl.to(jul.pos, { opacity: 0, duration: .15 }, E('1b') + .9);
    scare(kev, E('1c') - .6); talk(kev, '1c'); bubble(w, 'Julian, NO!\nStay back!', 340, 620, '1c', { size: 36 });
    face(kev, -1, 1.624, E('1c') - .3); run(kev, E('1c') - .2, .9); tl.to(kev.pos, { x: 240, duration: .9, ease: 'power2.in' }, E('1c') - .2);
    tl.to(kev.pos, { opacity: 0, duration: .15 }, E('1d') - .05);
    talk(kev, '1d'); bubble(w, 'Mom is gonna\nbe SO mad!', 300, 600, '1d', { size: 34 });
    tl.fromTo('#flash', { opacity: 0 }, { opacity: 1, duration: .25, ease: 'none', immediateRender: false }, E('1d') + .05).to('#flash', { opacity: 0, duration: .4, ease: 'none' }, E('1d') + .35);
    blinks([kev, jul], S, E('1d'));
  }
  /* ============ SCENE 2 — Jungle landing ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const w = html(sc, '');
    sky3(w, JSKY); glowDot(w, 520, 640, 380, '#fff2a0', .6);
    const T2 = Sn(3) - S;
    ptero(w, -140, 1040, 420, S + .8, 10, .85); ptero(w, 1040, -160, 300, S + 5, 9, .7, '#2f2440'); ptero(w, -120, 1000, 560, S + 12, 10, .6);
    jungleFar(w, 960, S, T2); jungleMid(w, 960);
    for (let i = 0; i < 4; i++) jungleTrunk(w, 90 + i * 260, 1180, 1.0 + (i % 2) * .08);
    mudGround(w, 1230);
    for (let i = 0; i < 7; i++) bigFern(w, i * 140 - 30, 1262, 1.1, i % 2 ? 1 : -1);
    topFrame(w, S, T2); spores(w, 12, S + .5, T2);
    // portal snaps shut behind them
    const pz = portalAt(w, 90, 1130);
    tl.set(pz, { scale: 1 }, 0); tl.to(pz, { scale: 0, duration: .35, ease: 'back.in(2)' }, S + .25);
    const kev = mk('kevin', w, 290, 1345, { scale: 1.45, dir: 1, hold: PHONE }), jul = mk('julian', w, 380, 1345, { scale: .98, dir: 1 });
    tl.fromTo(kev.pos, { y: 480, opacity: 0 }, { y: 1345, opacity: 1, duration: .55, ease: 'power2.in', immediateRender: false }, S + .1);
    tl.fromTo(jul.pos, { y: 420, opacity: 0 }, { y: 1345, opacity: 1, duration: .6, ease: 'power2.in', immediateRender: false }, S + .15);
    burst(w, 330, 1330, S + .65, 16, '#7a4a20', 40, 200);
    tl.set('#flash', { opacity: 0 }, S);
    // Kevin checks his braces in the phone
    tl.to(kev.armR, { rotation: -95, duration: .3, transformOrigin: TOP }, L('2a') - .25);
    talk(kev, '2a'); bubble(w, "Okay, braces are still\nintact. Good. Wait...\nwhere's the backyard?", 300, 600, '2a', { size: 30 });
    // beetle + Julian
    const bt = beetle(w, 660, 1210, 1.05);
    tl.fromTo(bt.querySelector('.bb'), { y: 0 }, { y: -14, duration: .5, yoyo: true, repeat: 20, ease: 'sine.inOut', immediateRender: false }, S + 1);
    tl.to(jul.pos, { x: 560, duration: L('2b') - E('2a') , ease: 'power1.inOut' }, E('2a') + .1); walk(jul, E('2a') + .1, L('2b') - E('2a'), .26, 18);
    tl.to(jul.armR, { rotation: -150, duration: .2, yoyo: true, repeat: 6, transformOrigin: TOP, immediateRender: false }, L('2b') + .3);
    talk(jul, '2b'); bubble(w, 'Buggy!\nGo, go, go!', 430, 540, '2b', { size: 40 });
    // Kevin grabs Julian
    run(kev, L('2c') - 1.0, 1.0); tl.to(kev.pos, { x: 470, duration: 1.0, ease: 'power1.in' }, L('2c') - 1.0);
    scare(kev, L('2c')); talk(kev, '2c'); bubble(w, "Put that down!\nThat bug is bigger\nthan my shoe!", 320, 520, '2c', { size: 32 });
    rest(kev, L('2c') + .1); rest(jul, L('2c') + .1);
    // raptor steps out of the ferns
    const r = raptor(w, -300, 1330, 1.25);
    tl.to(r.pos, { x: 240, duration: 2.4, ease: 'power1.out' }, L('2c') + D('2c'));
    legAnim(r, L('2c') + D('2c'), 2.4, .2, 26);
    tl.to(r.q('.head'), { rotation: -18, duration: .4, yoyo: true, repeat: 3, svgOrigin: RHEAD, ease: 'sine.inOut' }, L('2c') + D('2c') + 2.3);
    scare(kev, L('2d') - .1); talk(kev, '2d'); bubble(w, "Freeze, Julian.\nDon't move a muscle.", 260, 560, '2d', { size: 32 });
    talk(jul, '2e'); bubble(w, 'PUPPY!', 480, 480, '2e', { size: 56, fill: '#ec4899' });
    tl.to(jul.armR, { rotation: -170, duration: .2, transformOrigin: TOP }, L('2e'));
    talk(kev, '2f'); bubble(w, 'Not a puppy!\nRUN!', 300, 620, '2f', { size: 40, fill: '#ef4444' });
    run(kev, E('2f') - .1, 1.6); tl.to(kev.pos, { x: 1050, duration: 1.6, ease: 'power1.in' }, E('2f') - .1);
    run(jul, E('2f') + .05, 1.8); tl.to(jul.pos, { x: 1100, duration: 1.8, ease: 'power1.in' }, E('2f') + .05);
    tl.to(r.pos, { x: 860, duration: 2.0, ease: 'power1.in' }, E('2f') + .1); legAnim(r, E('2f') + .1, 2.0, .16, 34);
    blinks([kev, jul], S + 1, E('2f'));
  }
  /* ============ SCENE 3 — The chase & the cavemen ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const stop = L('3c') - .2, v = 240;
    sky3(sc, JSKY); glowDot(sc, 540, 640, 380, '#fff2a0', .6);
    const T3 = Sn(4) - S;
    ptero(sc, -140, 1040, 380, S + .3, 9, .8); ptero(sc, 1040, -160, 520, S + 4, 9, .7, '#2f2440'); ptero(sc, -120, 1000, 300, S + 11, 10, .65, '#2f2440'); ptero(sc, 1040, -140, 460, S + 18, 10, .75);
    const L1 = html(sc, ''), L2 = html(sc, ''), world = html(sc, '');
    jungleFar(L1, 3000, S, T3, { vx: 1500, b1: 700, b2: 2300 }); jungleMid(L2, 3800);
    for (let i = 0; i < 7; i++) { const tile = html(world, ''); tile.setAttribute('transform', `translate(${i * 900},0)`); mudGround(tile, 1230); }
    for (let i = 0; i < 24; i++) { jungleTrunk(world, i * 300 + 40, 1185, .95 + (i % 3) * .06); bigFern(world, i * 300 + 150, 1262, 1.1, i % 2 ? 1 : -1); }
    tl.fromTo(world, { x: 0 }, { x: -v * (stop - S), duration: stop - S, ease: 'power1.out', immediateRender: false }, S);
    tl.fromTo(L1, { x: 0 }, { x: -v * .12 * (stop - S), duration: stop - S, ease: 'power1.out', immediateRender: false }, S);
    tl.fromTo(L2, { x: 0 }, { x: -v * .4 * (stop - S), duration: stop - S, ease: 'power1.out', immediateRender: false }, S);
    topFrame(sc, S, T3); spores(sc, 12, S + .5, T3);
    const kev = mk('kevin', sc, 360, 1345, { scale: 1.45, dir: 1 }), jul = mk('julian', sc, 290, 1262, { scale: .98, dir: 1, hold: DINO_TOY });
    run(kev, S, stop - S); rest(kev, stop); tl.fromTo(kev.bob, { y: 0 }, { y: -12, duration: .12, repeat: Math.round((stop - S) / .12), yoyo: true, ease: 'sine.out', immediateRender: false }, S);
    tl.fromTo(jul.bob, { y: 0 }, { y: -8, duration: .14, repeat: Math.round((stop - S) / .14), yoyo: true, ease: 'sine.out', immediateRender: false }, S);
    calm(kev, S); scare(kev, L('3b') - .1);
    const r = raptor(sc, 40, 1330, 1.25); legAnim(r, S, L('3b') - S, .14, 34);
    tl.to(r.q('.head'), { rotation: -14, duration: .15, yoyo: true, repeat: 6, svgOrigin: RHEAD }, S + 1);
    talk(kev, '3b'); bubble(sc, 'Why are you so heavy?!', 330, 540, '3b', { size: 34 });
    // cavemen drop from the trees, raptor retreats
    const tD = E('3b') + .05;
    const cv = [[500, 'caveman', SPEAR], [640, 'caveman2', ''], [760, 'caveman3', '']].map(([x, n, h]) => { const c = mk(n, sc, x, -420, { scale: 1.3, dir: -1, hold: h }); tl.fromTo(c.pos, { y: -420 }, { y: 1345, duration: .7, ease: 'bounce.out', immediateRender: false }, tD + Math.abs(x - 500) / 800); return c; });
    sfx(sc, 'THUD!', 560, 1000, tD + .6, { size: 80, fill: '#ffd23f', hold: .8 });
    tl.to(r.pos, { x: -420, duration: 1.4, ease: 'power2.in' }, tD + .2); legAnim(r, tD + .2, 1.4, .1, 34);
    tl.to(r.q('.head'), { rotation: -22, duration: .25, yoyo: true, repeat: 3, svgOrigin: RHEAD }, tD + .2);
    sfx(sc, 'SCREEECH!', 160, 760, tD + .2, { size: 80, fill: '#ff3b3b', hold: 1.2 });
    cv.forEach((c, i) => { calm(c, tD + .9 + i * .05); reach(c, tD + .9); });
    // Kevin stands still and speaks to the cavemen
    talk(kev, '3c'); bubble(sc, 'Uh... hi?\nDo you guys have Wi-Fi?', 330, 540, '3c', { size: 32 });
    talk(cv[0], '3d'); bubble(sc, 'Shiny teeth!\nMagic!', 500, 480, '3d', { size: 38, fill: '#16a34a' });
    // sparkle from the braces
    const beam = html(sc, `<polygon points="350,1135 520,1060 520,1210" fill="#fff6a0" opacity="0"/>`).firstChild;
    tl.fromTo(beam, { opacity: 0 }, { opacity: .7, duration: .2, yoyo: true, repeat: 3, ease: 'none', immediateRender: false }, L('3d'));
    burst(sc, 352, 1140, L('3d'), 14, '#fff6a0', 20, 120); sfx(sc, 'TING!', 360, 1040, L('3d'), { size: 70, fill: '#fff6a0', hold: .9 });
    talk(kev, '3e'); bubble(sc, 'Wait... you think\nmy braces are magic?', 300, 700, '3e', { size: 30 });
    blinks([kev, jul], S, E('3e'));
  }
  /* ============ SCENE 4 — Caveman campfire ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const w = html(sc, '');
    sky3(w, [[0, '#1c1040'], [.38, '#7a3a6a'], [.74, '#ff8a4a'], [1, '#ffc46a']]); stars(w, 40, 700);
    glowDot(w, 640, 600, 330, '#ffd27a', .7); html(w, '<circle cx="640" cy="600" r="84" fill="#ffe9a8"/>');
    ptero(w, -120, 1020, 360, S + 1, 14, .7, '#1d1230'); ptero(w, 1020, -140, 500, S + 9, 13, .6, '#1d1230');
    hills(w, 1040, '#5a2f5e', 90, 100, -60, 960, 1, 1.4);
    volcano(w, 330, 1050, .8, S, 30); bronto(w, 560, 1060, .42, '#321a4a', -1); bronto(w, 830, 1070, .36, '#321a4a', 1);
    hills(w, 1150, '#2f1a44', 70, 90, -60, 960, 1.3, 3);
    for (let i = 0; i < 7; i++) jungleTrunk(w, i * 150 - 30, 1210, .62 + (i % 2) * .12).firstChild.setAttribute('opacity', '.9');
    ground(w, 1250, '#4a6b3a', '#6b4a2a');
    caveWall(w, 110, 1262, .95); tentHut(w, 585, 1262, .9);
    html(w, `<path d="M720 1250 L740 980 L820 930 L900 1000 L900 1250Z" fill="#7a6a6a"/><path d="M760 1000 L800 1080 L780 1150" stroke="#5a4a4a" stroke-width="6" fill="none"/><path d="M740 1010 Q800 1000 850 960" stroke="#9a8a8a" stroke-width="5" fill="none"/>`);
    html(w, '<g transform="translate(860,1260)"><path d="M-30 0 Q0 -26 30 0Z" fill="#8a5a2a"/></g>');
    stoneRing(w, 432, 1318, 74); spores(w, 14, S, Sn(5) - S, '#ffd9a0', 1400);
    egg(w, 800, 1270, 1.1); egg(w, 866, 1276, .95);
    flame(w, 430, 1310, 1.4, E('4e') - S);
    html(w, `<rect x="380" y="1300" width="110" height="18" rx="8" fill="#5a3a22"/><rect x="400" y="1280" width="80" height="16" rx="8" fill="#6b4a2a" transform="rotate(-20 440 1290)"/>`);
    const cv1 = mk('caveman', w, 300, 1345, { scale: 1.3, dir: 1, hold: DRUM }), cv2 = mk('caveman2', w, 190, 1345, { scale: 1.3, dir: 1 });
    const kev = mk('kevin', w, 610, 1345, { scale: 1.45, dir: -1 }), jul = mk('julian', w, 700, 1345, { scale: .98, dir: -1 });
    [cv1, cv2].forEach(c => { calm(c, S); tl.fromTo(c.bob, { y: 0 }, { y: -10, duration: .5, yoyo: true, repeat: Math.round((E('4e') - S) / .5), ease: 'sine.inOut', immediateRender: false }, S); });
    // the king is offered a drumstick
    talk(cv1, '4a', false);
    const dr = html(w, `<g>${DRUM.replace('translate(14,40)', 'translate(0,0)')}</g>`).firstChild; gsap.set(dr, { x: 330, y: 1190 });
    talk(jul, '4a', true); bubble(w, 'Mine!\nHungry!', 640, 560, '4a', { size: 40, fill: '#ec4899' });
    run(jul, L('4a') + .3, 1.2); tl.to(jul.pos, { x: 380, duration: 1.2, ease: 'power1.inOut' }, L('4a') + .3);
    tl.to(dr, { x: 60, duration: .5, ease: 'power1.out' }, L('4a') + 1.3); tl.to(dr, { opacity: 0, duration: .2 }, L('4a') + 1.8);
    rest(jul, L('4a') + 1.6);
    talk(kev, '4b'); scare(kev, L('4b')); bubble(w, "Dude, I can't bite into\nbone with braces! We need\nsoft food... and a way home.", 360, 640, '4b', { size: 25 });
    tl.fromTo(kev.pos, { x: 610 }, { keyframes: { x: [610, 600, 614, 600, 610] }, duration: .6, repeat: 2, immediateRender: false }, L('4b'));
    // Kevin hands over a fruit snack and points at the sky
    const fs = html(w, `<g><rect x="-18" y="-10" width="36" height="20" rx="6" fill="#ff7a1f"/></g>`).firstChild; gsap.set(fs, { x: 600, y: 1190 });
    tl.to(fs, { x: 300, y: 1170, duration: .7, ease: 'power1.inOut' }, L('4c') - .9); tl.to(fs, { opacity: 0, duration: .15 }, L('4c') - .15);
    tl.to(kev.armR, { rotation: -170, duration: .3, transformOrigin: TOP }, L('4c'));
    talk(kev, '4c'); bubble(w, 'Look, we need shelter before\ndark. And we gotta find a way\nto reopen that portal.', 240, 380, '4c', { size: 26 });
    // Julian walks to the eggs
    tl.set(jul.pos.querySelector('.flip'), { scaleX: 1.0976 }, E('4c') + .05);
    walk(jul, E('4c') + .1, L('4d') - E('4c') + .1, .26, 18); tl.to(jul.pos, { x: 780, duration: L('4d') - E('4c') + .1, ease: 'power1.inOut' }, E('4c') + .1);
    talk(jul, '4d'); bubble(w, 'Ball!', 760, 620, '4d', { size: 52, fill: '#ec4899' });
    tl.to(jul.pos, { x: 790, duration: .2 }, L('4d') + D('4d'));
    // Kevin runs after him
    tl.set(kev.pos.querySelector('.flip'), { scaleX: -1.624 }, E('4d') - .2); run(kev, E('4d') - .2, 1.2); tl.to(kev.pos, { x: 730, duration: 1.2, ease: 'power1.inOut' }, E('4d') - .2);
    talk(kev, '4e'); bubble(w, "Julian, no,\nthose aren't balls!", 560, 700, '4e', { size: 36 });
    tl.fromTo('#flash', { opacity: 0 }, { opacity: .2, duration: .1, ease: 'none', immediateRender: false }, E('4e') - .1).to('#flash', { opacity: 0, duration: .3 }, E('4e'));
    blinks([kev, jul], S, E('4e'));
  }
  /* ============ SCENE 5 — T-Rex cliffhanger ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const w = html(sc, '');
    sky3(w, [[0, '#1a0e36'], [.4, '#6a2f5e'], [.75, '#ff7a3a'], [1, '#ffb45a']]); stars(w, 30, 600, 7);
    glowDot(w, 200, 700, 300, '#ffb070', .55);
    ptero(w, 1000, -140, 330, S + 1, 12, .7, '#1d1230'); ptero(w, -120, 1020, 480, S + 6, 12, .55, '#1d1230');
    hills(w, 1040, '#4e2858', 90, 100, -60, 960, 1, 2.5); volcano(w, 220, 1060, .85, S, 30);
    bronto(w, 560, 1070, .4, '#2a1642', -1);
    hills(w, 1150, '#26143c', 70, 90, -60, 960, 1.3, 4);
    for (let i = 0; i < 7; i++) jungleTrunk(w, i * 150 - 30, 1210, .62 + (i % 2) * .12);
    ground(w, 1250, '#3e5b34', '#5b3f26');
    html(w, `<path d="M720 1250 L740 980 L820 930 L900 1000 L900 1250Z" fill="#6a5a5a"/>`);
    egg(w, 800, 1270, 1.1); egg(w, 866, 1276, .95);
    // leaves fall, ground shakes
    for (let i = 0; i < 12; i++) { const lf = html(w, `<ellipse rx="12" ry="7" fill="#3fa34a" opacity="0"/>`).firstChild; tl.fromTo(lf, { x: rnd(80, 860), y: -40, opacity: 1 }, { y: 1400, x: `+=${rnd(-80, 80)}`, rotation: rnd(-360, 360), duration: rnd(2.4, 3.6), ease: 'none', immediateRender: false }, S + .2 + i * .25); }
    shake(sc, S + .4, 14, 1.2); shake(sc, L('5a') - .6, 10, .6);
    const tr = trex(w, 1500, 1010, 1.15);
    tl.to(tr.pos, { x: 740, duration: 1.3, ease: 'power2.out' }, S + 1.2);
    tl.fromTo(tr.q('.jaw'), { rotation: 0 }, { rotation: 20, duration: .22, yoyo: true, repeat: 5, svgOrigin: '-100 -150', ease: 'sine.inOut', immediateRender: false }, S + 2.5);
    tl.fromTo(tr.q('.head'), { rotation: 0 }, { rotation: -3, duration: .12, yoyo: true, repeat: 15, svgOrigin: '-110 -120', ease: 'sine.inOut', immediateRender: false }, S + 2.5);
    sfx(sc, 'ROOAAR!', 450, 440, S + 1.3, { size: 130, fill: '#ff3b3b', hold: 1.7, rot: -4 });
    // cavemen flee
    const cs = [['caveman', 280], ['caveman2', 360], ['caveman3', 440]].map(([n, x]) => mk(n, sc, x, 1345, { scale: 1.3, dir: -1 }));
    cs.forEach((c, i) => { run(c, S + 1.3, 2.2); tl.to(c.pos, { x: -320 - i * 80, duration: 2.2, ease: 'power1.in' }, S + 1.3); });
    // Julian freezes, Kevin dashes in and grabs him
    const kev = mk('kevin', sc, 330, 1345, { scale: 1.45, dir: 1 }), jul = mk('julian', sc, 690, 1345, { scale: .98, dir: 1, hold: DINO_TOY });
    scare(jul, S + 1.3); tl.fromTo(jul.bob, { y: 0 }, { y: -18, duration: .08, repeat: Math.round(2.4 / .08), yoyo: true, ease: 'sine.out', immediateRender: false }, S + 1.3);
    run(kev, S + 2.4, 1.4); tl.to(kev.pos, { x: 640, duration: 1.4, ease: 'power1.inOut' }, S + 2.4);
    tl.to(kev.armR, { rotation: -100, duration: .25, transformOrigin: TOP }, S + 3.7);
    rest(kev, S + 3.8);
    tl.to(jul.pos, { x: 620, duration: .35, ease: 'power2.inOut' }, S + 3.7); tl.to(jul.armR, { rotation: -150, duration: .2, transformOrigin: TOP }, S + 3.7);
    scare(kev, L('5a') - .15); talk(kev, '5a'); bubble(w, 'Okay, survival rule\nnumber one: never let the\ntwo-year-old wander off!', 300, 250, '5a', { size: 27 });
    // on-screen text
    const banner = html(w, `<g opacity="0"><rect x="60" y="1400" width="780" height="150" rx="22" fill="#ffe14a" stroke="#1b0b2a" stroke-width="8"/><text x="450" y="1466" text-anchor="middle" class="bang" font-size="50" fill="#1b0b2a">HOW DO THEY ESCAPE?!</text><text x="450" y="1528" text-anchor="middle" class="bang" font-size="40" fill="#ff3b3b">COMMENT YOUR PLAN FOR PART 2!</text></g>`).firstChild;
    tl.to(banner, { opacity: 1, duration: .3 }, E('5a') + .3);
    // cut to black
    tl.to('#fade', { opacity: 1, duration: .9, ease: 'none' }, TM.total - 1.1);
    sfx(sc, 'ROAR!', 430, 520, TM.total - 1.3, { size: 120, fill: '#ff3b3b', hold: .8 });
    blinks([kev, jul], S, E('5a'));
  }

  /* ---------- finish ---------- */
