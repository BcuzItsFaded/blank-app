  /* ===================== NO ONE SLEEPS HERE — Revolution of the Dead ===================== */
  const COCK = '<circle cx="34" cy="-50" r="11" fill="#1d3f8f"/><circle cx="34" cy="-50" r="7" fill="#fff"/><circle cx="34" cy="-50" r="3.5" fill="#c81e1e"/>';
  const QUEUE = '<path d="M-44 -6 Q-50 -62 0 -62 Q50 -62 44 -6 Q30 -40 0 -40 Q-30 -40 -44 -6Z" fill="#2a1e18"/>';
  CAST.clerk = person('#e6c2a0', '#2c2836', '#3a3242', '#111', QUEUE, { back: '<path d="M-10 40 q-4 30 4 56" stroke="#2a1e18" stroke-width="12" stroke-linecap="round"/><path d="M-12 44 h16" stroke="#111" stroke-width="5"/>', bx: '<path d="M-14 -114 L0 -92 L14 -114 Q0 -104 -14 -114Z" fill="#f2efe6"/><path d="M-8 -96 q8 14 0 26" stroke="#f2efe6" stroke-width="7" fill="none"/>' });
  CAST.clerkI = { ...CAST.clerk, bodyExtra: CAST.clerk.bodyExtra + '<path d="M18 -70 q10 4 6 16" stroke="#0e0e1a" stroke-width="4" fill="none"/>' };
  CAST.comm = person('#e8c8aa', '#1d2f6a', '#f0ece0', '#111', hairP('#cfcac0', '<circle cx="-46" cy="0" r="12" fill="#cfcac0"/><circle cx="46" cy="0" r="12" fill="#cfcac0"/>'),
    { bx: '<path d="M-30 -112 L30 -60" stroke="#1d3f8f" stroke-width="12"/><path d="M-30 -102 L30 -50" stroke="#fff" stroke-width="10"/><path d="M-30 -92 L30 -40" stroke="#c81e1e" stroke-width="10"/><path d="M-12 -114 L0 -96 L12 -114Z" fill="#fff"/>',
      face: '<path d="M-24 -6 l14 4 M24 -6 l-14 4" stroke="#3a2a22" stroke-width="4"/>' });
  const BONNET = '<path d="M-50 4 Q-58 -66 0 -66 Q58 -66 50 4 Q40 -30 0 -32 Q-40 -30 -50 4Z" fill="#f4efe2" stroke="#b8b0a0" stroke-width="3"/><path d="M-52 -10 Q0 -40 52 -10" stroke="#c81e1e" stroke-width="5" fill="none"/>';
  CAST.margot = person('#f0cfb0', '#7a2a2a', '#e8e0d0', '#3a2a1a', BONNET, { back: '<path d="M-40 0 Q-48 50 -30 70 M40 0 Q48 50 30 70" stroke="#6a3a1a" stroke-width="14" fill="none" stroke-linecap="round"/>' });
  CAST.woman = person('#dcb08a', '#4a5a3a', '#6a4a30', '#2a1a10', BONNET, { bx: '<path d="M-30 -80 h60" stroke="#e8e0d0" stroke-width="10"/>' });
  const BICORNE = '<path d="M-70 -30 Q0 -110 70 -30 Q0 -56 -70 -30Z" fill="#141414"/>' + COCK.replace(/cx="34" cy="-50"/g, 'cx="0" cy="-58"');
  CAST.sold = person('#e0b394', '#1d3f8f', '#f0ece0', '#111', hairP('#3a2a1a') + BICORNE, { bx: '<path d="M-30 -112 L30 -50 M30 -112 L-30 -50" stroke="#f0ece0" stroke-width="8"/><rect x="-30" y="-70" width="60" height="10" fill="#c81e1e"/>' });
  const ZEYES = '<g><circle cx="-16" cy="5" r="11" fill="#d8ff6a" opacity=".35"/><circle cx="16" cy="5" r="11" fill="#d8ff6a" opacity=".35"/><circle cx="-16" cy="5" r="6" fill="#f4ffc0"/><circle cx="16" cy="5" r="6" fill="#f4ffc0"/></g>';
  const zom = (shirt, hair) => person('#9aa89a', shirt, '#3a3a40', '#1a1a1a', hair, { eyes: ZEYES, noBrows: true,
    mouth: '<path class="mS" d="M-14 24 Q0 18 14 24" stroke="#2a2a2a" stroke-width="4" fill="none"/>', mO: { cx: 0, cy: 24, rx: 10, ry: 8 },
    face: '<path d="M-30 -14 q6 -4 12 0 M18 -14 q6 -4 12 0" stroke="#6a786a" stroke-width="3" fill="none"/><path d="M-36 26 q4 -10 10 -4" stroke="#7a887a" stroke-width="3" fill="none"/>',
    bx: '<path d="M-28 -112 L-20 -60 M22 -100 L18 -70" stroke="#00000030" stroke-width="5"/><path d="M-30 -48 l8 -10 6 10 8 -12 6 12 8 -10 6 10 8 -12" stroke="#00000040" stroke-width="3" fill="none"/>' });
  CAST.z1 = zom('#d8d2c4', hairP('#3a3a3a')); CAST.z2 = zom('#b8b0a0', hairP('#6a5a40')); CAST.z3 = zom('#cfc8b0', BONNET.replace('#f4efe2', '#bab4a4'));
  CAST.z4 = zom('#5a4a6a', hairP('#c8c4ba', '<circle cx="-46" cy="0" r="12" fill="#c8c4ba"/><circle cx="46" cy="0" r="12" fill="#c8c4ba"/>'));
  const fog = (p, t0, d, y0 = 900, n = 7, a = .22) => { const g = html(p, ''); for (let i = 0; i < n; i++) { const e = html(g, `<ellipse cx="0" cy="0" rx="${rnd(260, 420)}" ry="${rnd(50, 90)}" fill="#b8c4cc" opacity="${a}"/>`).firstChild; const y = y0 + rnd(-260, 380), x = rnd(-200, 900), sp = rnd(14, 26); tl.fromTo(e, { x, y }, { x: x + (i % 2 ? 260 : -260), y, duration: sp, ease: 'none', immediateRender: false }, t0); tl.set(e, { x, y }, 0); } return g; };
  const skyline = (p, col = '#120c14', y = 900) => html(p, `<g fill="${col}"><path d="M0 ${y} V${y - 180} h70 v-60 h50 v80 h80 v-120 h40 v120 h60 v-90 h50 v-40 h40 v130 h90 v-70 h60 v70 h80 v-110 h50 v110 h90 v-60 h40 V${y}Z"/>
    <g transform="translate(560,${y - 200})"><rect x="-120" y="-220" width="90" height="240"/><rect x="30" y="-220" width="90" height="240"/><rect x="-120" y="-80" width="240" height="100"/><circle cx="0" cy="-40" r="34" fill="#3a2a2a" opacity=".6"/></g></g>`);
  const guill = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="0" width="300" height="40" fill="#2a1a14"/><rect x="-130" y="40" width="20" height="120" fill="#2a1a14"/><rect x="110" y="40" width="20" height="120" fill="#2a1a14"/><rect x="-60" y="-420" width="18" height="420" fill="#3a2418"/><rect x="42" y="-420" width="18" height="420" fill="#3a2418"/><rect x="-74" y="-440" width="148" height="24" fill="#3a2418"/><path class="blade" d="M-42 -400 H42 V-360 L-42 -330Z" fill="#9aa4ac" stroke="#5a646c" stroke-width="3"/></g>`).firstChild;
  const cart = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="cbody"><rect x="-200" y="-90" width="400" height="90" fill="#4a3220" stroke="#22160c" stroke-width="6"/>${[-160, -80, 0, 80, 160].map(a => `<rect x="${a - 6}" y="-150" width="12" height="60" fill="#4a3220"/>`).join('')}<rect x="-200" y="-156" width="400" height="12" fill="#4a3220"/><path d="M200 -40 L300 -20" stroke="#22160c" stroke-width="10"/></g>
    <g class="wheel" transform="translate(-110,0)"><circle r="56" fill="none" stroke="#22160c" stroke-width="12"/>${[0, 45, 90, 135].map(a => `<path d="M-50 0 H50" stroke="#22160c" stroke-width="7" transform="rotate(${a})"/>`).join('')}</g><g class="wheel" transform="translate(110,0)"><circle r="56" fill="none" stroke="#22160c" stroke-width="12"/>${[0, 45, 90, 135].map(a => `<path d="M-50 0 H50" stroke="#22160c" stroke-width="7" transform="rotate(${a})"/>`).join('')}</g></g>`).firstChild;
  const spin = (g, t, d, n = 1) => g.querySelectorAll('.wheel').forEach(w => { const m = w.getAttribute('transform').match(/translate\(([-\d.]+),([-\d.]+)\)/); const h = html(w.parentNode, ''); w.parentNode.insertBefore(h, w); h.appendChild(w); w.removeAttribute('transform'); h.setAttribute('transform', `translate(${m[1]},${m[2]})`); tl.to(w, { rotation: 360 * n, svgOrigin: '0 0', duration: d, ease: 'none' }, t); });
  const paper = (p, x, y, names, rot = -3, s = 1) => html(p, `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-210" y="-280" width="420" height="560" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="5"/><text x="0" y="-220" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="30" fill="#2a1a10">LISTE DES CONDAMNÉS</text><path d="M-180 -200 H180" stroke="#2a1a10" stroke-width="3"/>${names.map((n, i) => `<text class="nm" x="-170" y="${-150 + i * 52}" font-family="'Brush Script MT','Segoe Script',cursive" font-style="italic" font-size="36" fill="#14101e" opacity="0">${n}</text>`).join('')}<text x="40" y="250" font-family="Georgia,serif" font-style="italic" font-size="24" fill="#14101e">— A. Leclerc, greffier</text></g>`).firstChild;
  const writeNames = (pp, t0, gap = .45) => pp.querySelectorAll('.nm').forEach((n, i) => tl.to(n, { opacity: 1, duration: .25 }, t0 + i * gap));
  const quill = (p, x, y) => html(p, `<g transform="translate(${x},${y})"><g class="q"><path d="M0 0 L120 -170 Q150 -150 130 -120 Q90 -70 6 -4Z" fill="#f4f0e6" stroke="#8a8478" stroke-width="3"/><path d="M0 0 L60 -86" stroke="#8a8478" stroke-width="2"/></g></g>`).firstChild;
  const zGroan = (c, t, d) => tl.fromTo(c.root, { rotation: -4 }, { rotation: 4, duration: .9, yoyo: true, repeat: Math.max(1, Math.round(d / .9)), ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, t);
  const zArms = (c, t) => tl.set([c.armL, c.armR], { rotation: -82, transformOrigin: TOP }, t);
  const glowEyes = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><circle cx="-14" r="9" fill="#d8ff6a" opacity=".35"/><circle cx="14" r="9" fill="#d8ff6a" opacity=".35"/><circle cx="-14" r="4" fill="#f4ffc0"/><circle cx="14" r="4" fill="#f4ffc0"/></g>`).firstChild;
  const GS = 1.5;
  const SLV = { clerk: '#4e4862', clerkI: '#4e4862', comm: '#2c48a0', margot: '#a04040', woman: '#62744a', sold: '#2c52b0' };
  const _mk = mk; mk = (n, ...a) => { const c = _mk(n, ...a); const col = SLV[n]; if (col) [c.armL, c.armR].forEach(ar => { if (!ar) return; const ls = ar.querySelectorAll('line'); if (ls[0]) ls[0].setAttribute('stroke', col); if (ls[1]) { ls[1].setAttribute('stroke', col); ls[1].setAttribute('stroke-width', '15'); } }); return c; };

  /* ============ 1 — THE LIST ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<defs>${GL('rv1', '#3a0c10', '#0a0608')}</defs><rect width="900" height="1600" fill="url(#rv1)"/><circle cx="660" cy="430" r="90" fill="#d8c8a0" opacity=".55"/>`);
    skyline(w, '#0e080c', 1000); guill(w, 250, 1060, .7); html(w, '<rect y="1000" width="900" height="600" fill="#0a0608"/>'); fog(w, 0, 12, 950, 6, .18);
    zoomN(cam, 0, 7, 1.15, 1.0, 450, 800, 'sine.out');
    const hook = html(ov, `<g opacity="0"><text x="450" y="420" text-anchor="middle" class="bang" font-size="118" fill="#f2efe8" stroke="#000" stroke-width="10" paint-order="stroke" letter-spacing="6">PARIS, 1794</text><text x="450" y="500" text-anchor="middle" class="bang" font-size="44" fill="#c81e1e" stroke="#000" stroke-width="7" paint-order="stroke" letter-spacing="4">THE REIGN OF TERROR</text></g>`).firstChild;
    tl.to(hook, { opacity: 1, duration: .6 }, .2).to(hook, { opacity: 0, duration: .5 }, L('1a') + 2.6);
    // clerk's office
    const of = html(sc, '<g opacity="0"></g>').firstChild, ow = html(of, '');
    html(ow, `<defs>${GL('rv1o', '#2a1e18', '#120c0a')}</defs><rect width="900" height="1600" fill="url(#rv1o)"/><rect x="560" y="260" width="240" height="380" fill="#0c1420" stroke="#3a2a1e" stroke-width="14"/><path d="M680 260 V640 M560 450 H800" stroke="#3a2a1e" stroke-width="10"/><circle cx="740" cy="330" r="30" fill="#d8c8a0" opacity=".4"/>
      <g transform="translate(110,300)"><rect width="300" height="200" fill="#e8dcc0" opacity=".25"/><text x="150" y="80" text-anchor="middle" class="bang" font-size="34" fill="#c81e1e" opacity=".7">LIBERTÉ</text><text x="150" y="124" text-anchor="middle" class="bang" font-size="34" fill="#c81e1e" opacity=".7">ÉGALITÉ</text><text x="150" y="168" text-anchor="middle" class="bang" font-size="30" fill="#c81e1e" opacity=".7">OU LA MORT</text></g>`);
    const clerk = mk('clerk', ow, 330, 1180, { scale: GS, dir: 1 });
    html(ow, `<rect x="40" y="1040" width="820" height="40" fill="#5a3a22" stroke="#2a1a10" stroke-width="5"/><rect x="80" y="1080" width="740" height="330" fill="#4a2e1a"/><g transform="translate(680,1040)"><rect x="-14" y="-110" width="28" height="110" fill="#efe6cc"/><path class="flm" d="M0 -150 Q16 -128 0 -110 Q-16 -128 0 -150Z" fill="#ffcf5a"/><circle cy="-128" r="70" fill="#ffcf5a" opacity=".12"/></g>`);
    const pp = paper(ow, 470, 990, ['Citoyen Moreau', 'Veuve Delorme', 'Abbé Fontaine', 'J. Garnier', 'L. Beaumont'], -8, .55);
    const qq = quill(ow, 470, 1000); tl.fromTo(qq.firstChild, { x: -90, y: -40 }, { x: 60, y: 60, duration: .4, yoyo: true, repeat: 14, ease: 'sine.inOut', immediateRender: false }, L('1a') + 3.4);
    const fl = of.querySelector('.flm'); tl.fromTo(fl, { scaleY: .85 }, { scaleY: 1.1, duration: .2, yoyo: true, repeat: 80, svgOrigin: '0 -110', ease: 'sine.inOut', immediateRender: false }, S);
    tl.set(of, { opacity: 1 }, L('1a') + 3.0); writeNames(pp, L('1a') + 3.4, .7);
    caption(ov, 'Every night, I copied\nthe names of the condemned.', null, 200, { t: L('1a') + 3.1, t1: E('1a') + .4, size: 44 });
    tl.set(of, { opacity: 0 }, L('1b'));
    // cart to the scaffold (no gore)
    const yd = html(sc, '<g opacity="0"></g>').firstChild, yw = html(yd, '');
    html(yw, `<defs>${GL('rv1y', '#5a3a30', '#2a1a1a')}</defs><rect width="900" height="1600" fill="url(#rv1y)"/>`); skyline(yw, '#1a1014', 1000); html(yw, '<rect y="1000" width="900" height="600" fill="#22160e"/>');
    const G = guill(yw, 620, 1060, 1.0); const ct = cart(yw, -300, 1300, .9); spin(ct, L('1b'), 3.2, 1.5);
    const crowd = html(yw, `<g fill="#0e0808">${Array.from({ length: 12 }, (_, i) => `<g transform="translate(${30 + i * 78},${1500 + (i % 2) * 30})"><circle cy="-150" r="34"/><rect x="-36" y="-120" width="72" height="140" rx="26"/></g>`).join('')}</g>`).firstChild;
    tl.set(yd, { opacity: 1 }, L('1b')); tl.fromTo(ct, { x: -300 }, { x: 0, duration: 3.2, ease: 'sine.out', immediateRender: false }, L('1b'));
    caption(ov, 'Every morning, the carts carried them\nto the guillotine.', '1b', 200, { size: 40 });
    const bl = G.querySelector('.blade'); const bT = E('1b') + .1; tl.to(bl, { y: 330, duration: .14, ease: 'power3.in' }, bT);
    const b1 = blk(ov, 0); tl.set(b1, { opacity: 1 }, bT + .14).set(b1, { opacity: 0 }, bT + 1.0); sfx(ov, 'THUNK', 450, 820, bT + .16, { size: 120, fill: '#e8e0d0', stroke: '#000', hold: .6 });
    // committee man
    const cm = html(sc, '<g opacity="0"></g>').firstChild, cw = html(cm, '');
    html(cw, `<rect width="900" height="1600" fill="url(#rv1o)"/><rect x="0" y="1180" width="900" height="420" fill="#1a120c"/>`);
    const clerk2 = mk('clerk', cw, 260, 1180, { scale: GS, dir: 1 }); const comm = mk('comm', cw, 640, 1180, { scale: GS * 1.08, dir: -1 });
    tl.set(cm, { opacity: 1 }, L('1c') - .3); talk(comm, '1c'); blinks([clerk2, comm], L('1c'), E('1c') + 1);
    bubble(cw, 'Faster, Citizen Leclerc.\nThe Republic has many enemies.', 450, 470, '1c', { size: 40, fill: '#f2efe8', bg: '#1a0c10', stroke: '#c81e1e' });
    tl.to(comm.armR, { rotation: -70, duration: .3, transformOrigin: TOP }, L('1c') + .4); tl.to(headOf(clerk2), { rotation: 8, duration: .3, transformOrigin: '50% 90%' }, L('1c') + .6); scare(clerk2, L('1c') + 1.2);
    zoomN(cw, L('1c'), 4, 1, 1.15, 450, 900, 'sine.inOut');
    tl.set(cm, { opacity: 0 }, L('1d') - .2);
    // the carts came back
    const fg = html(sc, '<g opacity="0"></g>').firstChild, fw = html(fg, '');
    html(fw, `<rect width="900" height="1600" fill="#2a3238"/>`); skyline(fw, '#3a444a', 1000); html(fw, '<rect y="1000" width="900" height="600" fill="#1e2428"/>');
    const ct2 = cart(fw, 1250, 1250, 1.0); html(ct2.querySelector('.cbody'), [-140, -40, 60, 150].map(x => `<g transform="translate(${x},-150)"><circle cy="-30" r="28" fill="#3a4440"/><rect x="-26" y="-6" width="52" height="40" rx="12" fill="#3a4440"/></g>`).join(''));
    const eyes2 = [-140, -40, 60, 150].map(x => { const e = glowEyes(ct2.querySelector('.cbody'), x, -186, .9); tl.set(e, { opacity: 0 }, S); return e; });
    fog(fw, L('1d') - 1, 9, 1200, 6, .14); tl.set(fg, { opacity: 1 }, L('1d') - .2);
    tl.fromTo(ct2, { x: 1250 }, { x: 450, duration: 4.2, ease: 'sine.out', immediateRender: false }, L('1d')); spin(ct2, L('1d'), 4.2, -2);
    caption(ov, 'Then, one foggy morning,\nthe carts came back.', '1d', 200, { size: 46, t1: Sn(2) - .4 });
    eyes2.forEach((e, i) => tl.to(e, { opacity: 1, duration: .15 }, E('1d') + .6 + i * .25)); sfx(ov, '...', 450, 760, E('1d') + .6, { size: 80, fill: '#d8ff6a', stroke: '#000', hold: 1.0 });
    vig(ov, .9); vig(of, .8); vig(cm, .8); sc.appendChild(ov);
  }

  /* ============ 2 — THE DEAD RISE ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#252c32"/>`); skyline(w, '#333c42', 980);
    html(w, `<g fill="#1c2226"><rect x="0" y="560" width="180" height="440"/><rect x="720" y="520" width="180" height="480"/>${[40, 100, 760, 820].map(x => `<rect x="${x}" y="${640}" width="34" height="60" fill="#d8c88a" opacity=".35"/>`).join('')}</g><rect y="980" width="900" height="620" fill="#181d20"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${1060 + i * 64} H900" stroke="#222a2e" stroke-width="4"/>`).join('')}`);
    const ct = cart(w, 470, 1160, .9);
    const zs = ['z1', 'z2', 'z3', 'z4'].map((n, i) => { const c = mk(n, w, 280 + i * 120, 1120, { scale: 1.15, dir: i % 2 ? -1 : 1 }); tl.set(c.pos, { opacity: 0 }, S); return c; });
    w.appendChild(ct);
    zs.forEach((c, i) => { const t = L('2a') + .5 + i * .6; tl.set(c.pos, { opacity: 1 }, t); tl.fromTo(c.pos, { y: 1200 }, { y: 1120, duration: 1.2, ease: 'power2.out', immediateRender: false }, t); zArms(c, t + 1.2); zGroan(c, t, 8); });
    fog(w, S, 20, 1100, 10, .3);
    caption(ov, 'The condemned climbed down.\nPale. Silent.', null, 200, { t: L('2a'), t1: L('2a') + 3.2, size: 46 });
    caption(ov, 'Their eyes glowing in the fog.', null, 200, { t: L('2a') + 3.3, t1: E('2a') + .4, size: 44 });
    zoomN(cam, L('2a') + 2.6, 1.6, 1, 2.0, 520, 960, 'power2.inOut'); zoomN(cam, E('2a') + .2, .6, 2.0, 1, 520, 960, 'power2.inOut');
    // the march past soldiers
    const st = html(sc, '<g opacity="0"></g>').firstChild, sw = html(st, '');
    html(sw, `<rect width="900" height="1600" fill="#2a3238"/>`); skyline(sw, '#384248', 960); html(sw, '<rect y="960" width="900" height="640" fill="#1a1f22"/>');
    const s1 = mk('sold', sw, 140, 1220, { scale: 1.3, dir: 1 }), s2 = mk('sold', sw, 760, 1220, { scale: 1.3, dir: -1 }), wm = mk('woman', sw, 640, 1260, { scale: 1.35, dir: -1 });
    const march = ['z1', 'z2', 'z4', 'z3', 'z1'].map((n, i) => { const c = mk(n, sw, -120 - i * 170, 1180 + (i % 2) * 30, { scale: 1.2, dir: 1 }); zArms(c, S); return c; });
    tl.set(st, { opacity: 1 }, L('2b') - .2); march.forEach((c, i) => { tl.to(c.pos, { x: 1100 - i * 10, duration: 11, ease: 'none' }, L('2b') - .2); walk(c, L('2b') - .2, 11, .45, 18); zGroan(c, L('2b'), 10); });
    [s1, s2].forEach(c => { scare(c, L('2b') + 1); tl.to(c.pos, { x: '+=' + (c === s1 ? -60 : 60), duration: .5 }, L('2b') + 1.2); });
    caption(ov, 'They walked past the soldiers,\npast the crowds,\nstraight into the city.', '2b', 200, { size: 42 });
    caption(ov, 'Each one was searching\nfor something.', '2c', 200, { size: 46 });
    zoomN(sw, L('2c'), 3, 1, 1.25, 450, 1100, 'sine.inOut');
    scare(wm, L('2d') - .3); talk(wm, '2d'); bubble(sw, "They're coming for\nthe ones who signed!", 450, 640, '2d', { size: 48, fill: '#fff', bg: '#5a0c10', stroke: '#000' }); shake(sw, L('2d'), 10, .5);
    vig(ov, .85); sc.appendChild(ov);
  }

  /* ============ 3 — THE HAND THAT WROTE ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#1c1418"/><rect x="230" y="420" width="440" height="760" fill="#2e2018" stroke="#120a08" stroke-width="12"/><text x="450" y="390" text-anchor="middle" class="bang" font-size="38" fill="#a89a80">TRIBUNAL RÉVOLUTIONNAIRE</text><rect y="1180" width="900" height="420" fill="#120c0c"/>`);
    const door = html(w, `<g><rect x="260" y="450" width="380" height="730" fill="#4a3020" stroke="#22140c" stroke-width="8"/>${[0, 1, 2].map(i => `<rect x="300" y="${500 + i * 220}" width="300" height="170" fill="none" stroke="#22140c" stroke-width="6"/>`).join('')}<circle cx="600" cy="840" r="14" fill="#b89a50"/></g>`).firstChild;
    const zz = ['z2', 'z4', 'z1'].map((n, i) => { const c = mk(n, w, 330 + i * 120, 1260, { scale: 1.4, dir: 1 }); zArms(c, S); zGroan(c, S, 20); return c; });
    w.appendChild(zz[1].pos.parentNode);
    zoomN(cam, S, L('3b') - S, 1.0, 1.2, 450, 900, 'sine.inOut');
    [0, 1].forEach(k => { const t = L('3a') + .5 + k * 2.4; shake(door, t, 16, .4); sfx(ov, k ? 'CRASH!' : 'BAM!', 450, 760, t, { size: 120, fill: '#e8e0d0', stroke: '#000', hold: .5 }); });
    tl.to(door, { rotation: -70, svgOrigin: '260 450', skewY: 10, duration: .4, ease: 'power3.in' }, L('3a') + 3.0); tl.to(door, { opacity: 0, duration: .3 }, L('3a') + 3.3);
    caption(ov, "They broke down a judge's door.\nThen a prosecutor's.", '3a', 200, { size: 42 });
    // the list, written in my hand
    const ls = html(sc, '<g opacity="0"></g>').firstChild, lw = html(ls, '');
    html(lw, `<rect width="900" height="1600" fill="#140e0c"/><circle cx="450" cy="820" r="520" fill="#ffcf5a" opacity=".07"/>`);
    const pp = paper(lw, 450, 820, ['Juge Vautrin', 'Proc. Delacroix', 'Citoyen Moreau', 'Veuve Delorme', 'Abbé Fontaine', 'J. Garnier', 'L. Beaumont'], -2, 1.2);
    pp.querySelectorAll('.nm').forEach(n => tl.set(n, { opacity: 1 }, S));
    const sig = html(lw, `<g opacity="0"><ellipse cx="560" cy="1120" rx="220" ry="40" fill="#d8ff6a" opacity=".35"/></g>`).firstChild;
    tl.set(ls, { opacity: 1 }, L('3b')); zoomN(lw, L('3b'), 4.5, 1, 1.35, 520, 1100, 'sine.inOut');
    tl.to(sig, { opacity: 1, duration: .4, repeat: 5, yoyo: true }, L('3b') + 2.6);
    caption(ov, 'They were hunting every name\non my lists.', null, 200, { t: L('3b') + 1.6, t1: L('3b') + 4.4, size: 44 });
    caption(ov, 'Written in my hand.', null, 1420, { t: L('3b') + 4.5, t1: E('3b') + .5, size: 56, fill: '#d8ff6a' });
    tl.set(ls, { opacity: 0 }, L('3c') - .2);
    // committee orders more names
    const cm = html(sc, '<g opacity="0"></g>').firstChild, cw = html(cm, '');
    html(cw, `<defs>${GL('rv3c', '#2a1e18', '#120c0a')}</defs><rect width="900" height="1600" fill="url(#rv3c)"/><rect y="1180" width="900" height="420" fill="#1a120c"/>`);
    const clerk = mk('clerkI', cw, 280, 1180, { scale: GS, dir: 1 }), comm = mk('comm', cw, 640, 1180, { scale: GS * 1.08, dir: -1 });
    const bang = html(cw, `<g><rect x="380" y="1040" width="140" height="40" fill="#5a3a22"/></g>`);
    tl.set(cm, { opacity: 1 }, L('3c') - .2); talk(comm, '3c'); scare(comm, L('3c')); scare(clerk, L('3c'));
    tl.to(comm.armR, { rotation: -120, duration: .2, transformOrigin: TOP }, L('3c') + .2).to(comm.armR, { rotation: -20, duration: .12, transformOrigin: TOP }, L('3c') + 1.6); shake(cw, L('3c') + 1.72, 10, .3);
    bubble(cw, 'Then write new names, Leclerc!\nFeed them our enemies!', 450, 460, '3c', { size: 40, fill: '#fff', bg: '#5a0c10', stroke: '#000' });
    tl.set(cm, { opacity: 0 }, L('3d'));
    // writing montage
    const wr = html(sc, '<g opacity="0"></g>').firstChild, ww = html(wr, '');
    html(ww, `<rect width="900" height="1600" fill="#100a08"/><circle cx="450" cy="820" r="520" fill="#ffcf5a" opacity=".06"/>`);
    const p2 = paper(ww, 450, 820, ['Voisin Lambert', 'M. Rousseau', 'Mme. Picard', 'Inconnu, rue du Bac', 'Inconnue, Pont-Neuf', 'H. Morel', 'R. Duval'], 3, 1.2);
    const q2 = quill(ww, 300, 700); tl.set(wr, { opacity: 1 }, L('3d')); writeNames(p2, L('3d') + .2, .55);
    tl.fromTo(q2, { x: 280, y: 640 }, { x: 280, y: 1000, duration: 3.8, ease: 'none', immediateRender: false }, L('3d') + .2); tl.fromTo(q2.firstChild, { x: 0 }, { x: 160, duration: .27, yoyo: true, repeat: 13, ease: 'sine.inOut', immediateRender: false }, L('3d') + .2);
    caption(ov, 'So I wrote.\nNeighbors. Rivals. Strangers.', null, 200, { t: L('3d'), t1: L('3d') + 4.0, size: 44 });
    const ey = [[160, 1400], [450, 1460], [740, 1400], [300, 1520], [600, 1520]].map(([x, y]) => { const e = glowEyes(ov, x, y, 1.4); tl.set(e, { opacity: 0 }, S); return e; });
    ey.forEach((e, i) => tl.to(e, { opacity: 1, duration: .2 }, L('3d') + 4.0 + i * .15));
    caption(ov, 'And the dead obeyed.', null, 200, { t: L('3d') + 4.1, t1: Sn(4) - .3, size: 54, fill: '#d8ff6a' });
    vig(ov, .85); vig(cm, .8); sc.appendChild(ov);
  }

  /* ============ 4 — ONE LAST LIST ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<defs>${GL('rv4', '#6a4a52', '#2a2230')}</defs><rect width="900" height="1600" fill="url(#rv4)"/>`); skyline(w, '#241c26', 980); html(w, '<rect y="980" width="900" height="620" fill="#1e1a20"/>');
    // horde of silhouettes with glowing eyes
    const hd = html(w, `<g>${Array.from({ length: 16 }, (_, i) => { const x = 20 + (i % 8) * 120 + (i > 7 ? 60 : 0), y = 1020 + (i > 7 ? 70 : 0); return `<g transform="translate(${x},${y})"><circle cy="-130" r="30" fill="#141016"/><rect x="-30" y="-104" width="60" height="110" rx="20" fill="#141016"/><path d="M-30 -90 l-30 30 M30 -90 l30 30" stroke="#141016" stroke-width="14"/><circle cx="-10" cy="-132" r="4" fill="#d8ff6a"/><circle cx="10" cy="-132" r="4" fill="#d8ff6a"/></g>`; }).join('')}</g>`).firstChild;
    tl.fromTo(hd, { x: -20 }, { x: 20, duration: 1.4, yoyo: true, repeat: 14, ease: 'sine.inOut', immediateRender: false }, S);
    const clerk = mk('clerkI', w, -100, 1330, { scale: 1.45, dir: 1 }), mg = mk('margot', w, -220, 1350, { scale: 1.0, dir: 1 });
    [clerk, mg].forEach((c, i) => { tl.to(c.pos, { x: 1050 - i * 60, duration: 5.6, ease: 'none' }, L('4a') + .4); walk(c, L('4a') + .4, 5.6, .14, 36); }); scare(clerk, L('4a')); scare(mg, L('4a'));
    fog(w, S, 22, 1150, 8, .2); zoomN(cam, S, L('4b') - S, 1.0, 1.22, 450, 1100, 'sine.inOut');
    caption(ov, 'By dawn, the dead filled every street.', null, 200, { t: L('4a'), t1: L('4a') + 2.9, size: 42 });
    caption(ov, 'I took my daughter\nand ran for the city gate.', null, 200, { t: L('4a') + 3.0, t1: E('4a') + .4, size: 44 });
    // Margot asks
    const al = html(sc, '<g opacity="0"></g>').firstChild, aw = html(al, '');
    html(aw, `<rect width="900" height="1600" fill="#2a2230"/><rect x="0" y="300" width="300" height="900" fill="#1a141e"/><rect x="620" y="260" width="280" height="940" fill="#1a141e"/><rect y="1200" width="900" height="400" fill="#141016"/>`);
    const c2 = mk('clerkI', aw, 360, 1240, { scale: GS, dir: 1 }), m2 = mk('margot', aw, 590, 1260, { scale: 1.1, dir: -1 });
    [[150, 700], [760, 640], [820, 980]].forEach(([x, y], i) => { const e = glowEyes(aw, x, y, 1.6); tl.set(e, { opacity: 0 }, S); tl.to(e, { opacity: 1, duration: .2 }, L('4b') + .3 + i * .3); });
    tl.set(al, { opacity: 1 }, L('4b') - .3); talk(m2, '4b'); scare(m2, L('4b')); scare(c2, L('4b') + .3);
    bubble(aw, 'Papa, why do they keep\nlooking at you?', 450, 520, '4b', { size: 44, fill: '#1b1230' });
    tl.set(al, { opacity: 0 }, L('4c') - .1);
    // one last list against a wall
    const ll = html(sc, '<g opacity="0"></g>').firstChild, lw = html(ll, '');
    html(lw, `<rect width="900" height="1600" fill="#3a3238"/>${Array.from({ length: 14 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${c * 200 - (r % 2) * 100}" y="${r * 120}" width="196" height="116" fill="#4a4048"/>`).join('')).join('')}`);
    const p3 = paper(lw, 450, 820, ['Comité de Salut Public', 'Citoyen Président', 'Citoyen Secrétaire', 'Membre Valois', 'Membre Durand', 'Membre Fabre', '— (pas Leclerc)'], -1, 1.2);
    tl.set(ll, { opacity: 1 }, L('4c') - .1); writeNames(p3, L('4c') + .2, .45);
    caption(ov, 'I had one last list.\nThe whole Committee.', null, 200, { t: L('4c'), t1: L('4c') + 2.4, size: 44 });
    caption(ov, 'Every name but mine.', null, 1420, { t: L('4c') + 2.4, t1: E('4c') + .3, size: 56, fill: '#d8ff6a' });
    tl.set(ll, { opacity: 0 }, L('4d') - .1);
    // the dead turn to the palace
    const pl = html(sc, '<g opacity="0"></g>').firstChild, pw = html(pl, '');
    html(pw, `<defs>${GL('rv4p', '#8a6a5a', '#3a2a30')}</defs><rect width="900" height="1600" fill="url(#rv4p)"/><g fill="#1a1418" transform="translate(450,860)"><rect x="-400" y="-160" width="800" height="200"/><rect x="-90" y="-300" width="180" height="340"/><path d="M-110 -300 L0 -400 L110 -300Z"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-370 + i * 64}" y="-120" width="26" height="60" fill="#d8b860" opacity=".5"/>`).join('')}<path d="M0 -400 v-60" stroke="#1a1418" stroke-width="6"/><path d="M0 -460 h36 v12 h-36 M0 -448 h36 v12 h-36" fill="none"/><rect x="0" y="-462" width="12" height="28" fill="#1d3f8f"/><rect x="12" y="-462" width="12" height="28" fill="#fff"/><rect x="24" y="-462" width="12" height="28" fill="#c81e1e"/></g><rect y="900" width="900" height="700" fill="#241c22"/><text x="450" y="560" text-anchor="middle" class="bang" font-size="36" fill="#f2efe8" opacity=".7">PALAIS DES TUILERIES</text>`);
    const backs = Array.from({ length: 10 }, (_, i) => html(pw, `<g transform="translate(${60 + (i % 5) * 190 + (i > 4 ? 90 : 0)},${1260 + (i > 4 ? 150 : 0)})"><circle cy="-150" r="36" fill="#141016"/><rect x="-36" y="-118" width="72" height="140" rx="24" fill="#141016"/></g>`).firstChild);
    tl.set(pl, { opacity: 1 }, L('4d') - .1); backs.forEach((b, i) => tl.to(b, { y: '-=' + 160, scale: .8, duration: 4.5, ease: 'none' }, L('4d') + i * .1));
    caption(ov, 'The dead turned toward the palace.', null, 200, { t: L('4d'), t1: L('4d') + 2.2, size: 42 });
    caption(ov, 'We were free.', null, 200, { t: L('4d') + 2.3, t1: Sn(5) - .3, size: 60 });
    vig(ov, .85); vig(al, .8); sc.appendChild(ov);
  }

  /* ============ 5 — THE INK ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#3a3a44"/><g fill="#24222a"><rect x="0" y="300" width="250" height="900"/><rect x="650" y="300" width="250" height="900"/><path d="M250 300 H650 V560 Q450 380 250 560Z"/><rect x="220" y="260" width="460" height="60"/></g><text x="450" y="300" text-anchor="middle" class="bang" font-size="34" fill="#a8a2b0">BARRIÈRE D'ENFER</text><rect y="1200" width="900" height="400" fill="#1c1a20"/>`);
    const clerk = mk('clerkI', w, 400, 1300, { scale: GS, dir: -1 }), mg = mk('margot', w, 560, 1320, { scale: 1.1, dir: -1 });
    const hz = ['z1', 'z2', 'z3', 'z4', 'z2'].map((n, i) => { const c = mk(n, w, 450 + (i - 2) * 160, 1080, { scale: .8, dir: i % 2 ? -1 : 1 }); w.insertBefore(c.pos.parentNode, clerk.pos.parentNode); zArms(c, S); zGroan(c, S, 28); tl.set(c.pos, { opacity: 0 }, S); return c; });
    caption(ov, 'But at the gate,\nthey turned around.', '5a', 200, { size: 46 });
    hz.forEach((c, i) => { tl.set(c.pos, { opacity: 1 }, L('5a') + .6 + i * .2); tl.to(c.pos, { y: 1240, scale: 1.25, duration: 14, ease: 'none' }, L('5a') + .6); });
    tl.to(headOf(clerk), { rotation: -10, duration: .3, transformOrigin: '50% 90%' }, L('5a') + 1); scare(clerk, L('5a') + 1); scare(mg, L('5a') + 1.2);
    // the ink-stained hand
    const hn = html(sc, '<g opacity="0"></g>').firstChild, hw = html(hn, '');
    html(hw, `<rect width="900" height="1600" fill="#0c0a10"/><g transform="translate(450,860) rotate(-10)"><circle r="330" fill="#d8ff6a" opacity=".08" class="hg"/><path d="M-120 300 L-130 40 Q-140 -20 -100 -30 L-96 -200 Q-80 -236 -56 -200 L-50 -40 L-40 -250 Q-20 -284 0 -250 L4 -40 L20 -230 Q40 -262 60 -228 L56 -30 L90 -170 Q114 -196 128 -164 L110 40 Q100 150 60 300Z" fill="#e6c2a0" stroke="#8a6a50" stroke-width="5"/><path d="M-20 -40 q-30 40 -10 110 q20 30 60 10 M-60 60 q30 -10 50 20" stroke="#14101e" stroke-width="16" fill="none" stroke-linecap="round" class="ink"/><circle cx="-4" cy="-232" r="12" fill="#14101e"/><circle cx="40" cy="-210" r="10" fill="#14101e"/></g>`);
    const ink = hn.querySelector('.ink'), hg = hn.querySelector('.hg');
    tl.set(hn, { opacity: 1 }, L('5b')); tl.to(ink, { stroke: '#d8ff6a', duration: 1.2 }, L('5b') + 2.6); tl.fromTo(hg, { opacity: .08 }, { opacity: .5, duration: .6, yoyo: true, repeat: 8, immediateRender: false }, L('5b') + 2.6);
    zoomN(hw, L('5b'), 4, 1, 1.25, 450, 860, 'sine.inOut');
    caption(ov, 'They were never following the names.', null, 200, { t: L('5b'), t1: L('5b') + 2.4, size: 40 });
    caption(ov, 'They were following the ink.', null, 1400, { t: L('5b') + 2.5, t1: E('5b') + .4, size: 54, fill: '#d8ff6a' });
    tl.set(hn, { opacity: 0 }, L('5c'));
    caption(ov, 'Every name I wrote led them\none step closer to\nthe hand that wrote it.', '5c', 200, { size: 42 });
    zoomN(cam, L('5c'), 5, 1, 1.4, 470, 1150, 'sine.inOut');
    [0, 1, 2, 3, 4].forEach(i => { const zx = 450 + (i - 2) * 160, ts = L('5c') + .4 + i * .25; const pth = html(w, `<path d="M${zx} 1180 Q${(zx + 400) / 2} ${1010 - i * 25} 420 1190" pathLength="1" stroke="#d8ff6a" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" opacity="0" style="filter:drop-shadow(0 0 8px #d8ff6a)"/>`).firstChild; tl.set(pth, { opacity: .9 }, ts); tl.fromTo(pth, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.out', immediateRender: false }, ts); tl.to(pth, { opacity: .25, duration: 1 }, L('5c') + 3.4); });
    // Margot whisper, closing in
    talk(mg, '5d'); bubble(w, "Papa. They're here.", 450, 760, '5d', { size: 46, fill: '#1b1230' });
    const hands = html(ov, `<g opacity="0">${[[120, 1200, 30], [780, 1180, -30], [200, 1520, 50], [720, 1520, -50]].map(([x, y, r]) => `<g transform="translate(${x},${y}) rotate(${r})"><path d="M-30 200 L-34 0 Q-36 -30 -20 -30 L-18 -110 Q-10 -126 0 -110 L2 -30 L14 -100 Q24 -114 32 -98 L28 -10 Q40 60 30 200Z" fill="#9aa89a" stroke="#5a685a" stroke-width="4"/></g>`).join('')}</g>`).firstChild;
    const gT = E('5d') + .5; tl.set(hands, { opacity: 1 }, gT); tl.fromTo(hands, { scale: .6, svgOrigin: '450 1400' }, { scale: 1.15, svgOrigin: '450 1400', duration: .35, ease: 'power3.out', immediateRender: false }, gT); shake(sc, gT, 20, .5);
    const bk = blk(ov, 0); tl.set(bk, { opacity: 1 }, gT + .5); sfx(ov, 'AAAH—', 450, 820, gT + .2, { size: 110, fill: '#e8e0d0', stroke: '#000', hold: .3 });
    // moral and end card
    const mo = html(ov, `<g opacity="0"><text x="450" y="560" text-anchor="middle" class="bang" font-size="50" fill="#f2efe8">In a reign of terror,</text><text x="450" y="630" text-anchor="middle" class="bang" font-size="50" fill="#f2efe8">the monsters aren't</text><text x="450" y="700" text-anchor="middle" class="bang" font-size="50" fill="#f2efe8">the ones who rise.</text><text x="450" y="830" text-anchor="middle" class="bang" font-size="56" fill="#d8ff6a">They're the ones who</text><text x="450" y="906" text-anchor="middle" class="bang" font-size="56" fill="#d8ff6a">keep the list.</text></g>`).firstChild;
    tl.to(mo, { opacity: 1, duration: .6 }, L('5e')).to(mo, { opacity: 0, duration: .5 }, E('5e') + .8);
    const ttl = html(ov, `<g opacity="0"><text x="450" y="700" text-anchor="middle" class="bang" font-size="104" fill="#c0181e" letter-spacing="4">REVOLUTION</text><text x="450" y="810" text-anchor="middle" class="bang" font-size="104" fill="#c0181e" letter-spacing="4">OF THE DEAD</text><text x="450" y="900" text-anchor="middle" class="bang" font-size="42" fill="#9a9aa2" letter-spacing="3">NO ONE SLEEPS HERE</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .6 }, E('5e') + 1.4);
    [[340, 1060], [560, 1060]].forEach(([x, y], i) => { const e = glowEyes(ov, x, y, 1.6); tl.set(e, { opacity: 0 }, S); tl.to(e, { opacity: 1, duration: .2 }, E('5e') + 2.0 + i * .1); });
    vig(ov, .8); sc.appendChild(ov);
  }

  /* ===================== ADVANCED FX PASS ===================== */
  {
    const SN = n => $('#s' + n), top = html(document.querySelector('#stage') || document.querySelector('svg'), '');
    const ash = (p, t0, t1, n, col, sz, op = .6, up = false) => { const g = html(p, ''); for (let i = 0; i < n; i++) { const e = html(g, `<circle r="${rnd(sz * .4, sz).toFixed(1)}" fill="${col}" opacity="${rnd(op * .4, op).toFixed(2)}"/>`).firstChild; const x = rnd(0, 900), sp = rnd(6, 12), dx = rnd(-160, 160), y0 = up ? 1660 : -40, y1 = up ? -40 : 1660; tl.set(e, { x, y: y0 }, 0); tl.fromTo(e, { x, y: y0 }, { x: x + dx, y: y1, duration: sp, repeat: Math.ceil((t1 - t0) / sp), ease: 'none', immediateRender: false }, t0 + rnd(0, sp)); } return g; };
    const crow = (p, t, y0, y1, dir, s, d = 4.5) => { const o = html(p, `<g><g transform="scale(${s * dir},${s})"><g class="cw"><path d="M-46 4 Q-24 -30 0 2 Q24 -30 46 4 Q24 -8 0 10 Q-24 -8 -46 4Z" fill="#07050a"/><circle cx="0" cy="2" r="9" fill="#07050a"/><path d="M8 0 l16 4 -14 4Z" fill="#07050a"/></g></g></g>`).firstChild; const x0 = dir > 0 ? -120 : 1020, x1 = dir > 0 ? 1020 : -120; tl.set(o, { x: x0, y: y0, opacity: 0 }, 0); tl.set(o, { opacity: 1 }, t); tl.fromTo(o, { x: x0, y: y0 }, { x: x1, y: y1, duration: d, ease: 'none', immediateRender: false }, t); tl.set(o, { opacity: 0 }, t + d + .05); tl.fromTo(o.querySelector('.cw'), { scaleY: 1 }, { scaleY: -.5, duration: .16, yoyo: true, repeat: Math.round(d / .16), ease: 'sine.inOut', transformOrigin: '50% 60%', immediateRender: false }, t); };
    const bolt = (n, t) => { const p = SN(n), x = rnd(150, 750); const f = html(p, `<rect width="900" height="1600" fill="#dfe8ff" opacity="0"/><path d="M${x} 0 l-40 180 l56 -14 l-70 230 l44 -12 l-60 220" stroke="#f4f8ff" stroke-width="8" fill="none" opacity="0"/>`); const [r, b] = [f.firstChild, f.lastChild]; tl.to(r, { keyframes: { opacity: [0, .75, .08, .5, 0] }, duration: .5, ease: 'none' }, t); tl.to(b, { keyframes: { opacity: [0, 1, 0, .8, 0] }, duration: .5, ease: 'none' }, t); };
    const mob = (p, t0, d) => { const g = html(p, ''); const gl = html(g, '<rect y="900" width="900" height="700" fill="#ff7a2a" opacity="0"/>').firstChild; tl.to(gl, { opacity: .14, duration: .4, yoyo: true, repeat: Math.round(d / .4), ease: 'sine.inOut' }, t0); tl.set(gl, { opacity: 0 }, t0 + d + .2);
      for (let i = 0; i < 7; i++) { const k = rnd(1.5, 2.2), y = 1400 + rnd(0, 140), dl = i * .45; const m = html(g, `<g opacity="0"><g class="bb"><g transform="scale(${k.toFixed(2)})"><circle cy="-120" r="26" fill="#060306"/><path d="M-26 -96 h52 v96 h-52Z" fill="#060306"/><path d="M20 -86 L52 -150" stroke="#060306" stroke-width="14" stroke-linecap="round"/><g transform="translate(54,-160)"><g class="tf"><path d="M0 0 Q-16 -28 0 -54 Q18 -28 0 0Z" fill="#ff8a2a"/><path d="M0 -4 Q-8 -22 0 -38 Q9 -22 0 -4Z" fill="#ffd36a"/></g></g></g></g></g>`).firstChild; tl.set(m, { x: -250, y }, 0); tl.set(m, { opacity: 1 }, t0 + dl); tl.fromTo(m, { x: -250 }, { x: 1150, duration: d - dl, ease: 'none', immediateRender: false }, t0 + dl); tl.set(m, { opacity: 0 }, t0 + d + .1);
        tl.fromTo(m.querySelector('.bb'), { y: 0 }, { y: -16, duration: .18, yoyo: true, repeat: Math.round(d / .18), ease: 'sine.inOut', immediateRender: false }, t0 + dl); tl.fromTo(m.querySelector('.tf'), { scaleY: .8 }, { scaleY: 1.2, duration: .12, yoyo: true, repeat: Math.round(d / .12), ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, t0 + dl); } };
    const gHands = (p, t0, t1) => { const g = html(p, ''); [60, 190, 330, 470, 610, 750, 860].forEach((x, i) => { const h = html(g, `<g><g transform="translate(${x},0) scale(${rnd(.8, 1.2).toFixed(2)}) rotate(${Math.round(rnd(-12, 12))})"><path d="M-30 200 L-34 0 Q-36 -30 -20 -30 L-18 -110 Q-10 -126 0 -110 L2 -30 L14 -100 Q24 -114 32 -98 L28 -10 Q40 60 30 200Z" fill="#7a8a7a" stroke="#3a463a" stroke-width="4"/></g></g>`).firstChild; tl.set(h, { y: 1800 }, 0); tl.to(h, { y: 1500 - (i % 3) * 70, duration: .7, ease: 'back.out(1.6)' }, t0 + i * .3); tl.to(h, { x: '+=12', duration: .3, yoyo: true, repeat: 6, ease: 'sine.inOut' }, t0 + i * .3 + .8); tl.to(h, { y: 1800, duration: .4 }, t1); }); };
    const streaks = (p, t0, t1) => { const g = html(p, ''); for (let i = 0; i < 14; i++) { const y = rnd(900, 1500), w = rnd(120, 320), e = html(g, `<rect width="${w.toFixed(0)}" height="3" rx="1.5" fill="#f2efe8" opacity="${rnd(.08, .22).toFixed(2)}"/>`).firstChild, sp = rnd(.5, 1.0); tl.set(e, { x: 1000, y }, 0); tl.fromTo(e, { x: 1000 }, { x: -400, duration: sp, repeat: Math.ceil((t1 - t0) / sp), ease: 'none', immediateRender: false }, t0 + rnd(0, sp)); } };
    const wipe = t => { const g = html(top, ''); [['#1d3f8f', 0], ['#f2efe8', .07], ['#c81e1e', .14]].forEach(([c, d]) => { const r = html(g, `<rect x="-900" y="0" width="900" height="1600" fill="${c}"/>`).firstChild; tl.fromTo(r, { x: 0 }, { x: 1800, duration: .55, ease: 'power2.inOut', immediateRender: false }, t + d); }); };
    const Z = TM.s;
    ash(SN(1), 0, Z[1], 26, '#9aa0a8', 3.2, .5); ash(SN(1), 0, Z[1], 16, '#ff9a3a', 3, .8, true);
    ash(SN(2), Z[1], Z[2], 40, '#b8c0c8', 3.4, .45); ash(SN(3), Z[2], Z[3], 22, '#ff9a3a', 3, .8, true); ash(SN(3), Z[2], Z[3], 18, '#9aa0a8', 3, .4);
    ash(SN(4), Z[3], Z[4], 30, '#9aa0a8', 3.4, .45); ash(SN(5), Z[4], TM.total, 34, '#d8ff6a', 2.6, .7, true);
    crow(SN(1), .8, 320, 430, 1, 1.3); crow(SN(1), 2.8, 230, 340, -1, 1.0); crow(SN(1), L('1b') + 1, 280, 330, 1, 1.1);
    crow(SN(2), L('2b') + 2, 260, 350, -1, 1.2); crow(SN(4), L('4a') + 2, 300, 360, 1, 1.2); crow(SN(5), L('5a') + 1, 280, 330, -1, 1.4);
    [[1, L('1d') - .4], [2, L('2a') + .2], [2, L('2d') - .3], [3, L('3a') + .4], [3, L('3c') - .3], [4, L('4a') + .2], [5, L('5d') - .5], [5, E('5d') + .5]].forEach(([n, t]) => bolt(n, t));
    mob(SN(3), L('3a') + .6, 5.6); gHands(SN(4), L('4a') + .8, L('4b') - .2); streaks(SN(4), L('4a') + .4, L('4b') - .3);
    for (let k = 1; k < 5; k++) wipe(Z[k] - .5);
    const rp = html(SN(5), '<rect width="900" height="1600" fill="#d0101a" opacity="0"/>').firstChild; for (let i = 0; i < 14; i++) tl.to(rp, { keyframes: { opacity: [0, .16, 0] }, duration: .5, ease: 'none' }, L('5b') + i * .8);
  }
