  /* ===================== NO ONE SLEEPS HERE — LOCKDOWN ===================== */
  const MESSYB = hairP('#1a1410', '<path d="M-34 -50 l-6 -16 10 8 M0 -54 l2 -18 8 12 M30 -50 l8 -14 0 12" stroke="#1a1410" stroke-width="6" fill="none"/>');
  const JERSEY = '<path d="M-29 -104 H29" stroke="#fff" stroke-width="6"/><text x="0" y="-62" text-anchor="middle" font-family="Impact,sans-serif" font-size="36" fill="#fff" font-weight="bold">23</text>';
  const BRUISE = '<ellipse cx="22" cy="-8" rx="10" ry="7" fill="#6a3a5a" opacity=".55"/>';
  const NOSEB = '<path d="M-3 12 q-3 12 1 26 M5 12 q3 8 0 18" stroke="#a8101a" stroke-width="4" fill="none" stroke-linecap="round"/>';
  CAST.marcus = person('#d9a47c', '#c8202c', '#2a2e38', '#e8e8e8', MESSYB, { bx: JERSEY, face: BRUISE });
  CAST.marcusB = { ...CAST.marcus, face: BRUISE + NOSEB };
  CAST.marcusD = { ...CAST.marcusB, noBrows: true, eyesSVG: '<g><circle cx="-16" cy="5" r="13" fill="#06060a"/><circle cx="16" cy="5" r="13" fill="#06060a"/></g>' };
  const EARS = '<path d="M-40 -34 L-66 -140 L-8 -56Z" fill="#3a2a20"/><path d="M40 -34 L66 -140 L8 -56Z" fill="#3a2a20"/><path d="M-38 -48 L-56 -112 L-20 -60Z" fill="#c88a8a"/><path d="M38 -48 L56 -112 L20 -60Z" fill="#c88a8a"/><path d="M-48 0 l-14 14 12 -2 -6 18 M48 0 l14 14 -12 -2 6 18" stroke="#3a2a20" stroke-width="7" fill="none"/>';
  const WOLFEYES = '<g><circle cx="-16" cy="5" r="13" fill="#ffb000" opacity=".4"/><circle cx="16" cy="5" r="13" fill="#ffb000" opacity=".4"/><ellipse cx="-16" cy="5" rx="7" ry="9" fill="#ffe14a"/><ellipse cx="16" cy="5" rx="7" ry="9" fill="#ffe14a"/><rect x="-18" y="-3" width="4" height="16" fill="#14101e"/><rect x="14" y="-3" width="4" height="16" fill="#14101e"/><path d="M-32 -10 L-6 -2 M32 -10 L6 -2" stroke="#14101e" stroke-width="5"/></g>';
  const SNOUT = '<ellipse cx="0" cy="26" rx="36" ry="27" fill="#7a6250" stroke="#2a1a10" stroke-width="3"/><ellipse cx="0" cy="8" rx="11" ry="8" fill="#14101e"/><path d="M-30 4 q-10 -6 -22 -2 M30 4 q10 -6 22 -2" stroke="#2a1a10" stroke-width="3" fill="none"/><path d="M-40 30 q-10 14 -2 28 M38 28 q8 16 0 30" stroke="#a8101a" stroke-width="3" fill="none"/>';
  const ZM = '<g class="mS"><path d="M-18 16 Q0 66 18 16Z" fill="#14101e"/><path d="M-14 18 l4 8 4 -8 4 8 4 -8 4 8" stroke="#e8e0c8" stroke-width="2.5" fill="none"/><path d="M-10 52 l-0 0 l4 -8 4 8 4 -8" stroke="#e8e0c8" stroke-width="2" fill="none"/></g>', ZMO = { cx: 0, cy: 40, rx: 18, ry: 26 };
  CAST.wolf = person('#6a5240', '#8a1a20', '#2a2e38', '#1a1a1a', hairP('#3a2a20', EARS), { eyes: WOLFEYES, noBrows: true, face: SNOUT, mouth: ZM, mO: ZMO, bx: '<path d="M-29 -104 l8 20 -8 10 12 14 -10 12 M29 -104 l-6 18 8 12" stroke="#3a2a20" stroke-width="5" fill="none"/><path d="M-27 -90 l6 8 M10 -70 l8 6 M-8 -50 l6 6" stroke="#2a1a10" stroke-width="3"/>' });
  CAST.hale = person('#d8b090', '#3a6a8a', '#3a4250', '#222', hairP('#9a9a9a', '<path d="M-52 -14 Q0 -84 52 -14 Q0 -30 -52 -14Z" fill="#2a3a5a"/><path d="M36 -18 h42 v9 h-42Z" fill="#2a3a5a"/>'), { face: '<path d="M-24 24 Q0 38 24 24 Q0 30 -24 24Z" fill="#9a9a9a"/>', bx: '<rect x="-29" y="-66" width="58" height="10" fill="#2a3a5a"/><circle cx="18" cy="-50" r="9" fill="none" stroke="#d8c04a" stroke-width="3"/>' });
  const KEYS = '<g transform="translate(0,56)"><circle r="10" fill="none" stroke="#d8c04a" stroke-width="4"/><path d="M0 10 v26 M-7 24 h14 M0 20 v30" stroke="#d8c04a" stroke-width="5"/></g>';
  const BEAM = '<path d="M26 -84 L-120 -560 L190 -560Z" fill="#fff7b0" opacity=".16"/>';
  const handSVG = (x, y, sx = 1, col = '#d9a47c') => `<g transform="translate(${x},${y}) scale(${sx},1)"><ellipse rx="130" ry="90" fill="${col}" stroke="#8a5a3a" stroke-width="6"/>${[-85, -28, 28, 85].map(a => `<ellipse cx="${a}" cy="-66" rx="30" ry="36" fill="${col}" stroke="#8a5a3a" stroke-width="5"/><circle cx="${a}" cy="-76" r="9" fill="#a8101a"/>`).join('')}<ellipse cx="-122" cy="14" rx="30" ry="46" fill="${col}" stroke="#8a5a3a" stroke-width="5"/><path d="M-60 40 q10 30 40 24 M30 50 q20 24 50 8" stroke="#a8101a" stroke-width="6" fill="none"/></g>`;
  const lockerBG = (w, id) => html(w, `<defs>${GL(id, '#2a3c40', '#0c1316')}</defs><rect width="900" height="1600" fill="url(#${id})"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 120} H900" stroke="#3a4e54" stroke-width="2" opacity=".5"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 106 - 20}" y="260" width="100" height="780" fill="#4a5a62" stroke="#1c2428" stroke-width="5"/><path d="M${i * 106 + 10} 320 h50 M${i * 106 + 10} 340 h50 M${i * 106 + 10} 360 h50" stroke="#1c2428" stroke-width="4"/><circle cx="${i * 106 + 64}" cy="640" r="7" fill="#aab4ba"/>`).join('')}<rect y="1180" width="900" height="420" fill="#1a2428"/>${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${1180 + i * 70} H900" stroke="#2a363c" stroke-width="3"/>`).join('')}<rect x="60" y="1120" width="780" height="40" fill="#5a4a3a"/>`);
  const hallBG = (w, id) => html(w, `<defs>${GL(id, '#14181c', '#0a0c0e')}</defs><rect width="900" height="1600" fill="url(#${id})"/><path d="M0 0 H900 L600 520 H300Z" fill="#1c2226"/><path d="M0 1600 H900 L600 900 H300Z" fill="#2c343a"/><path d="M0 0 L300 520 V900 L0 1600Z" fill="#37424a"/><path d="M900 0 L600 520 V900 L900 1600Z" fill="#2e3a42"/><rect x="300" y="520" width="300" height="380" fill="#161c20"/>${[1, 2, 3, 4, 5, 6, 7].map(k => { const x = 300 * (1 - Math.pow(.66, k)); return `<path d="M${x} ${x * 1.733} V${1600 - x * 2.333} M${900 - x} ${x * 1.733} V${1600 - x * 2.333}" stroke="#12181c" stroke-width="${Math.max(2, 9 - k)}"/>`; }).join('')}${[1, 2, 3, 4].map(k => { const x = 300 * (1 - Math.pow(.6, k + .5)); const r = 120 * Math.pow(.62, k); return `<ellipse cx="450" cy="${260 * (1 - Math.pow(.6, k))}" rx="${r + 40}" ry="${r * .3 + 6}" fill="#e8f0e0" opacity=".25"/>`; }).join('')}<path d="M300 900 H0 M600 900 H900" stroke="#4a5860" stroke-width="3" opacity=".5"/><path d="M360 1100 H540 M200 1300 H700" stroke="#46525a" stroke-width="3" opacity=".25"/>`);
  const farDoor = (p) => html(p, `<g><rect x="380" y="610" width="140" height="290" fill="#7a8a94" stroke="#222a30" stroke-width="6"/><rect x="396" y="630" width="108" height="30" fill="#c8d4da"/><text x="450" y="652" text-anchor="middle" font-family="Impact,sans-serif" font-size="17" fill="#222">LOCKER RM</text><path d="M380 760 H520" stroke="#556068" stroke-width="3"/><circle cx="500" cy="780" r="6" fill="#d8dee2"/></g>`).firstChild;
  const sideBG = (w, id) => html(w, `<defs>${GL(id, '#1c2228', '#0a0d10')}</defs><rect width="1500" height="1600" x="-200" fill="url(#${id})"/>${Array.from({ length: 17 }, (_, i) => `<rect x="${-200 + i * 100}" y="320" width="96" height="900" fill="#3a4852" stroke="#12181c" stroke-width="5"/><path d="M${-180 + i * 100} 380 h50 M${-180 + i * 100} 400 h50" stroke="#12181c" stroke-width="4"/>`).join('')}<rect x="-200" y="1220" width="1500" height="380" fill="#242c32"/><path d="M-200 1260 H1300" stroke="#4a5860" stroke-width="4"/><ellipse cx="450" cy="1300" rx="500" ry="60" fill="#e8f0e0" opacity=".05"/>`);
  const extBG = (w, id) => { html(w, `<defs>${GL(id, '#05081c', '#1c2c44')}</defs><rect width="900" height="1600" fill="url(#${id})"/><circle cx="690" cy="330" r="190" fill="#f4f0d8" opacity=".12"/><circle cx="690" cy="330" r="130" fill="#f4f0d8"/><circle cx="650" cy="300" r="24" fill="#d8d4b8"/><circle cx="730" cy="380" r="16" fill="#d8d4b8"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 197) % 900}" cy="${(i * 113) % 300}" r="2" fill="#fff" opacity=".6"/>`).join('')}<path d="M0 1010 ${Array.from({ length: 14 }, (_, i) => `L${i * 70 + 35} ${940 + (i % 3) * 40} L${i * 70 + 70} 1010`).join(' ')} V1250 H0Z" fill="#06080c"/><rect y="1250" width="900" height="350" fill="#2c2c36"/><path d="M0 1300 H900 M0 1400 H900" stroke="#3c3c48" stroke-width="3"/>`); };
  const slashes = (w, x, y, t) => { const g = html(w, `<g opacity="0"><path d="M${x} ${y} l70 40 M${x + 20} ${y - 10} l70 40 M${x + 40} ${y - 20} l70 40" stroke="#06080a" stroke-width="7" stroke-linecap="round"/></g>`).firstChild; tl.set(g, { opacity: .85 }, t); };

  /* ============ 1 — THE LOCKER ROOM ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S); const ov = html(sc, '');
    // shot 1: ECU hands on sink
    const w = shotC(sc, 0, L('1b') - 1.2); lockerBG(w, 'lb1'); html(w, '<rect width="900" height="1600" fill="#000" opacity=".5"/>');
    html(w, `<g><rect x="30" y="1010" width="840" height="100" rx="24" fill="#dfe6e8" stroke="#8a969a" stroke-width="6"/><rect x="30" y="1100" width="840" height="500" fill="#c8d0d2"/><ellipse cx="450" cy="1290" rx="280" ry="110" fill="#8a969a"/><ellipse cx="450" cy="1280" rx="230" ry="85" fill="#aab4b8"/><rect x="420" y="760" width="60" height="170" fill="#9aa4a8"/><rect x="370" y="735" width="160" height="44" rx="16" fill="#b8c2c6"/></g>`);
    const hL = html(w, `<g>${handSVG(250, 990, 1)}</g>`).firstChild, hR = html(w, `<g>${handSVG(650, 990, -1)}</g>`).firstChild;
    tremble(hL, .2, 7, 3.2); tremble(hR, .25, 7, 3.2);
    for (let i = 0; i < 6; i++) { const e = html(w, `<circle cx="${230 + (i % 3) * 20}" cy="1050" r="9" fill="${RED}" opacity="0"/>`).firstChild; tl.set(e, { opacity: 1 }, 0); tl.fromTo(e, { y: 0, opacity: 1 }, { y: 230, opacity: 0, duration: .7, ease: 'power1.in', immediateRender: false }, 1 + i * 1.2); }
    const lt = html(w, '<rect x="130" y="30" width="640" height="26" rx="8" fill="#eafff6"/>').firstChild; for (let i = 0; i < 4; i++) tl.to(lt, { keyframes: { opacity: [1, .25, 1, .4, 1, .15, 1] }, duration: .7, ease: 'none' }, .8 + i * 1.9);
    zoomN(w, 0, L('1b') - 1.2, 1.0, 1.1, 450, 1000, 'sine.inOut');
    const ttl = html(ov, `<g opacity="0"><text x="450" y="520" text-anchor="middle" class="bang" font-size="46" fill="#f2efe8" stroke="#000" stroke-width="8" paint-order="stroke" letter-spacing="6">NO ONE SLEEPS HERE</text><text x="450" y="680" text-anchor="middle" class="bang" font-size="150" fill="#e02020" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="6">LOCKDOWN</text></g>`).firstChild; tl.to(ttl, { opacity: 1, duration: .4 }, .2).to(ttl, { opacity: 0, duration: .4 }, L('1a') + D('1a') - .6);
    // shot 2: mirror
    const w2 = shotC(sc, L('1b') - 1.2, L('1c') - 1.4); lockerBG(w2, 'lb2'); html(w2, '<rect width="900" height="1600" fill="#000" opacity=".6"/><rect x="100" y="300" width="700" height="1120" rx="28" fill="#2c3a40" stroke="#9aa4a8" stroke-width="18"/>');
    const mA = mk('marcusB', w2, 450, 1760, { scale: 3.6 }), mD = mk('marcusD', w2, 450, 1760, { scale: 3.6 }); tl.set(mD.pos, { opacity: 0 }, 0); blinks([mA], L('1b') - 1.2, L('1c') - 1.4); tl.to(mD.pos, { opacity: 1, duration: 2.2 }, L('1b') + .8); tremble(mA.bob, L('1b'), 5, 2); flapC(mA, L('1b'), E('1b'));
    html(w2, '<path d="M300 300 L360 600 L330 800 L420 1000 L380 1420 M360 600 L560 700 L640 900 M560 700 L600 520 L700 300" stroke="#e8ffff" stroke-width="4" fill="none" opacity=".75"/><path d="M110 310 L420 310 L110 900Z" fill="#fff" opacity=".05"/><path d="M0 1600 V1250 Q120 1170 330 1260 Q470 1310 500 1600Z" fill="#8a1a20"/><path d="M0 1300 q60 -30 120 0" stroke="#5a0f14" stroke-width="8" fill="none"/>');
    zoomN(w2, L('1b') - 1.2, L('1c') - L('1b'), 1.0, 1.15, 450, 900, 'sine.in');
    // shot 3: towel + crack
    const w3 = shotC(sc, L('1c') - 1.4, Sn(2)); lockerBG(w3, 'lb3'); html(w3, '<rect width="900" height="1600" fill="#000" opacity=".55"/>');
    html(w3, '<rect x="20" y="1420" width="860" height="200" fill="#dfe6e8" stroke="#8a969a" stroke-width="6"/><ellipse cx="450" cy="1560" rx="260" ry="60" fill="#aab4b8"/>');
    const m3 = mk('marcusB', w3, 450, 1900, { scale: 3.6 }); blinks([m3], L('1c') - 1.4, Sn(2)); tremble(m3.bob, L('1c') - 1.4, 5.6, 3); scare(m3, L('1c'));
    const towel = html(w3, '<g><rect x="360" y="1292" width="180" height="46" rx="23" fill="#f0f0f0" stroke="#aaa" stroke-width="5"/><path d="M380 1300 v30 M420 1300 v30 M460 1300 v30 M500 1300 v30" stroke="#ccc" stroke-width="3"/></g>').firstChild; tl.set(towel, { opacity: 0 }, 0); tl.set(towel, { opacity: 1 }, L('1c') - .6);
    const tc = 21.9; tl.to(m3.root, { rotation: -9, duration: .08, svgOrigin: '0 0', ease: 'power3.in' }, tc).to(m3.root, { rotation: 5, duration: .12, svgOrigin: '0 0' }, tc + .08); shake(w3, tc, 24, .5); redF(w3, tc, .35, '#fff'); drops(w3, 470, 1130, tc + .1, 8, .3);
    for (let i = 0; i < 5; i++) { const e = html(w3, `<circle cx="${450 + i * 6}" cy="1190" r="8" fill="${RED}" opacity="0"/>`).firstChild; tl.set(e, { opacity: 1 }, 0); tl.fromTo(e, { y: 0, opacity: 1 }, { y: 250, opacity: 0, duration: .6, ease: 'power1.in', immediateRender: false }, tc + .4 + i * .5); }
    zoomN(w3, L('1c') - 1.4, Sn(2) - L('1c') + 1.4, 1.0, 1.12, 450, 1000, 'sine.in');
    capC(ov, '1a'); capC(ov, '1b', 190, '#ffe0b0'); capC(ov, '1c'); vig(ov, .9); sc.appendChild(ov);
  }

  /* ============ 2 — THE DOOR ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S); const ov = html(sc, '');
    // shot 4: limping to the exit
    const w = shotC(sc, S, L('2b') - 1.0); lockerBG(w, 'lb4'); html(w, '<rect width="900" height="1600" fill="#000" opacity=".4"/>');
    html(w, '<g><rect x="690" y="500" width="180" height="800" fill="#6a7880" stroke="#222a30" stroke-width="8"/><rect x="705" y="450" width="150" height="46" rx="8" fill="#0a2a14"/><text x="780" y="484" text-anchor="middle" font-family="Impact,sans-serif" font-size="30" fill="#58e06a">EXIT</text><rect x="700" y="840" width="160" height="26" rx="8" fill="#aab4ba"/></g>');
    const m = mk('marcusB', w, 130, 1360, { scale: 1.9 }); blinks([m], S, L('2b')); const wd = L('2b') - 1.0 - (S + 1.0);
    tl.to(m.pos, { x: 600, duration: wd, ease: 'none' }, S + 1.0); walk(m, S + 1.0, wd, .75, 13); tl.fromTo(m.root, { rotation: -5 }, { rotation: 6, duration: .75, yoyo: true, repeat: Math.round(wd / .75), svgOrigin: '0 0', ease: 'sine.inOut', immediateRender: false }, S + 1.0); scare(m, S + 1); breathe(m, S, L('2b'), -7);
    for (let i = 0; i < 7; i++) splat(w, 150 + i * 70, 1440, S + 1.6 + i * 1.1, .35);
    zoomN(w, S, L('2b') - 1.0 - S, 1.3, 1.0, 450, 1500, 'sine.inOut');
    // shot 5: chained door
    const w5 = shotC(sc, L('2b') - 1.0, L('2c') - .2); html(w5, `<defs>${GL('dr5', '#7a8890', '#4a565e')}</defs><rect width="900" height="1600" fill="url(#dr5)"/><rect x="40" y="100" width="820" height="1500" fill="none" stroke="#222a30" stroke-width="14"/><path d="M450 100 V1600 M40 600 H860" stroke="#3a464e" stroke-width="5"/>`);
    html(w5, '<rect x="90" y="960" width="720" height="90" rx="20" fill="#c0cace" stroke="#3a464e" stroke-width="7"/>');
    const link = (x1, y1, x2, y2) => { const n = 12, ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; return Array.from({ length: n }, (_, i) => { const x = x1 + (x2 - x1) * i / (n - 1), y = y1 + (y2 - y1) * i / (n - 1); return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="36" ry="17" transform="rotate(${(ang + (i % 2 ? 90 : 0)).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="none" stroke="#2c2c34" stroke-width="12"/><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="34" ry="15" transform="rotate(${(ang + (i % 2 ? 90 : 0)).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="none" stroke="#8a8a96" stroke-width="4"/>`; }).join(''); };
    const ch = html(w5, `<g>${link(110, 560, 450, 1000)}${link(790, 560, 450, 1000)}${link(110, 1440, 450, 1010)}${link(790, 1440, 450, 1010)}<rect x="385" y="960" width="130" height="120" rx="14" fill="#7a4a2a" stroke="#3a2a1a" stroke-width="7"/><path d="M415 960 v-46 q35 -46 70 0 v46" fill="none" stroke="#b0b0b8" stroke-width="14"/><circle cx="450" cy="1020" r="11" fill="#14101e"/></g>`).firstChild;
    const yL = html(w5, `<g>${handSVG(170, 1000, 1)}</g>`).firstChild, yR = html(w5, `<g>${handSVG(730, 1000, -1)}</g>`).firstChild;
    for (let i = 0; i < 9; i++) { const t = L('2b') - .2 + i * .78; tl.fromTo([yL, yR], { y: 0 }, { y: -26, duration: .08, yoyo: true, repeat: 1, immediateRender: false }, t); tl.fromTo(ch, { x: -10 }, { x: 10, duration: .05, yoyo: true, repeat: 5, ease: 'none', immediateRender: false }, t); shake(w5, t, 10, .18); }
    for (let i = 0; i < 4; i++) { const sp = html(w5, '<path d="M0 -8 L5 0 L0 8 L-5 0Z" fill="#ffd890"/>').firstChild; tl.set(sp, { x: 450, y: 1000, opacity: 0 }, 0); tl.fromTo(sp, { x: 450, y: 1000, opacity: 1 }, { x: 450 + rnd(-120, 120), y: 1000 + rnd(-80, 80), opacity: 0, duration: .4, immediateRender: false }, L('2b') + i * 1.7); }
    zoomN(w5, L('2b') - 1.0, L('2c') - L('2b') + .8, 1.0, 1.1, 450, 950, 'sine.inOut');
    // shot 6a: hand turning
    const w6 = shotC(sc, L('2c') - .2, L('2d') - 2.6); html(w6, `<defs>${GL('hb6', '#2a0c0c', '#0a0404')}</defs><rect width="900" height="1600" fill="url(#hb6)"/>`);
    const fxs = [250, 360, 470, 580], skin = '#d9a47c', fur = '#5a4636';
    html(w6, `<ellipse id="palmH" cx="450" cy="1260" rx="270" ry="300" fill="${skin}" stroke="#8a5a3a" stroke-width="6" class="skinH"/>`);
    fxs.forEach(fx => { html(w6, `<rect x="${fx - 10}" y="560" width="96" height="620" rx="48" fill="${skin}" stroke="#8a5a3a" stroke-width="6" class="skinH"/>`); });
    html(w6, `<ellipse cx="190" cy="1020" rx="64" ry="170" transform="rotate(-30 190 1020)" fill="${skin}" stroke="#8a5a3a" stroke-width="6" class="skinH"/>`);
    tl.to(w6.querySelectorAll('.skinH'), { fill: fur, duration: 2.2, stagger: .15, ease: 'none' }, L('2c') + .4);
    fxs.forEach((fx, i) => {
      const nl = html(w6, `<ellipse cx="${fx + 38}" cy="610" rx="30" ry="42" fill="#f0d8c8" stroke="#b89a88" stroke-width="3"/>`).firstChild; const t0 = L('2c') + .9 + i * .45;
      tl.to(nl, { y: 260, x: (i % 2 ? 60 : -60), rotation: 160, opacity: 0, duration: .8, ease: 'power1.in', transformOrigin: '50% 50%' }, t0); drops(w6, fx + 38, 620, t0, 5, .25);
      const cl = html(w6, `<path d="M${fx + 6} 640 L${fx + 70} 640 L${fx + 38} 330Z" fill="#14101e" stroke="#000" stroke-width="3"/>`).firstChild; tl.fromTo(cl, { scaleY: .02 }, { scaleY: 1, duration: .5, ease: 'back.out(2)', svgOrigin: `${fx + 38} 640`, immediateRender: false }, t0 + .35);
    });
    for (let i = 0; i < 14; i++) html(w6, `<path d="M${200 + i * 36} ${900 + (i % 3) * 120} l${rnd(-6, 6)} -26" stroke="#2a1a10" stroke-width="4" opacity="${(.4 + (i % 3) * .2).toFixed(2)}"/>`);
    tremble(w6.firstChild, L('2c') - .2, 4.2, 2.5); zoomN(w6, L('2c') - .2, 4.4, 1.0, 1.12, 450, 800, 'sine.inOut'); redF(w6, L('2c') + 2.6, .35);
    // shot 6b: gap under the door
    const w7 = shotC(sc, L('2d') - 2.6, Sn(3)); html(w7, `<defs>${GL('gp', '#c8b88a', '#7a6a4a')}${'<linearGradient id="bm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8b0" stop-opacity="0"/><stop offset=".5" stop-color="#fff8b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff8b0" stop-opacity="0"/></linearGradient>'}</defs><rect width="900" height="1600" fill="#05080a"/><rect width="900" height="1090" fill="#6a7880"/><path d="M0 300 H900 M0 700 H900 M450 0 V1090" stroke="#4a565e" stroke-width="6"/><rect y="1090" width="900" height="90" fill="url(#gp)"/><rect y="1180" width="900" height="420" fill="#0a0e10"/>`);
    const dent = html(w7, '<g><ellipse cx="450" cy="560" rx="190" ry="250" fill="#323c42" stroke="#aab8c0" stroke-width="10"/><ellipse cx="450" cy="560" rx="120" ry="170" fill="none" stroke="#1a2024" stroke-width="12"/></g>').firstChild; tl.set(dent, { scale: 0, svgOrigin: '450 560' }, 0);
    [L('2d') - 1.6, L('2e') + .8, L('2e') + 3.4].forEach((t, i) => { tl.fromTo(dent, { scale: .05 + i * .5, svgOrigin: '450 560' }, { scale: .55 + i * .3, svgOrigin: '450 560', duration: .1, immediateRender: false }, t); shake(w7, t, 24, .5); redF(w7, t, .3, '#fff'); });
    const bm = html(w7, '<rect x="-300" y="1090" width="300" height="90" fill="url(#bm)"/>').firstChild; tl.fromTo(bm, { x: 0 }, { x: 1300, duration: 2.6, ease: 'sine.inOut', immediateRender: false }, L('2d') - 1.4);
    const bt = html(w7, '<g fill="#14181c"><ellipse cx="560" cy="1150" rx="46" ry="22"/><ellipse cx="660" cy="1152" rx="46" ry="22"/></g>').firstChild; tl.set(bt, { opacity: 0 }, 0); tl.fromTo(bt, { x: 340, opacity: 1 }, { x: 0, duration: 1.2, ease: 'power1.out', immediateRender: false }, L('2d') - .4);
    const cw = html(w7, '<g><path d="M-100 1100 Q200 1090 330 1120 L360 1140 L330 1160 Q200 1170 -100 1170Z" fill="#1a1410"/><path d="M330 1120 l70 -4 M335 1140 l78 0 M330 1160 l70 6" stroke="#14101e" stroke-width="9" stroke-linecap="round"/></g>').firstChild; tl.set(cw, { x: -520 }, 0); tl.to(cw, { x: 0, duration: .6, ease: 'power2.out' }, L('2e') + 1.6);
    zoomN(w7, L('2d') - 2.6, Sn(3) - L('2d') + 2.6, 1.0, 1.1, 450, 1130, 'sine.in');
    capC(ov, '2a'); capC(ov, '2b', 190, '#ffe0b0'); capC(ov, '2c'); capC(ov, '2d', 190, '#bfe0ff'); capC(ov, '2e', 190, '#ffe0b0'); vig(ov, .9); sc.appendChild(ov);
  }

  /* ============ 3 — THE HALLWAY ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S); const ov = html(sc, '');
    const w = shotC(sc, S, 65); hallBG(w, 'hb1'); const fd = farDoor(w);
    const bu = html(w, '<ellipse cx="450" cy="760" rx="52" ry="92" fill="#56646c" stroke="#b0bec6" stroke-width="5" opacity="0"/>').firstChild; tl.to(bu, { opacity: .85, duration: 1, svgOrigin: '450 760' }, S + 6); tl.to(bu, { scale: 1.2, duration: .3, yoyo: true, repeat: 6, svgOrigin: '450 760', ease: 'sine.inOut' }, S + 6);
    const h = mk('hale', w, 450, 1560, { scale: 2.6, hold: KEYS }); html(h.pos, BEAM); blinks([h], S, 65);
    tl.to(h.pos, { y: 1330, duration: 5, ease: 'power1.out' }, S + .3); tl.to(h.root, { scale: .62, duration: 5, ease: 'power1.out', svgOrigin: '0 0' }, S + .3); walk(h, S + .3, 5, .35, 14);
    tl.to(h.pos, { y: 1290, duration: 2.5, ease: 'sine.inOut' }, S + 7.5); walk(h, S + 7.5, 2.5, .6, 8);
    scare(h, S + .4); tremble(h.bob, S + 5.4, 2, 1.5); zoomN(w, S, 10, 1.0, 1.12, 450, 800, 'sine.inOut');
    // shot 8: Hale MCU
    const w8 = shotC(sc, 65, 76); hallBG(w8, 'hb2'); html(w8, '<rect width="900" height="1600" fill="#000" opacity=".55"/>');
    const h8 = mk('hale', w8, 450, 1950, { scale: 3.8 }); blinks([h8], 65, 76); scare(h8, 65.2); tremble(h8.bob, 69, 6, 2);
    tl.to(h8.pos, { y: 2010, duration: 1.4, ease: 'sine.inOut' }, 70.8); drops(w8, 360, 1000, 70, 3, .1);
    html(w8, '<defs><linearGradient id="bl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".45"/><stop offset=".5" stop-color="#ffe9a0" stop-opacity="0"/></linearGradient></defs><rect width="900" height="1600" fill="url(#bl)"/>');
    flapC(h8, L('3b'), E('3b')); scare(h8, E('3b') + .15); zoomN(w8, 65, 11, 1.0, 1.1, 450, 1000, 'sine.in');
    // shot 9: door blast
    const w9 = shotC(sc, 76, Sn(4)); hallBG(w9, 'hb3'); html(w9, '<rect x="330" y="560" width="240" height="340" fill="#030304"/>'); const d9 = farDoor(w9);
    tremble(d9, 76, 1.3, 3); const bu9 = html(w9, '<ellipse cx="450" cy="760" rx="150" ry="200" fill="#4a565e"/>').firstChild; tl.set(bu9, { opacity: 0 }, 0); tl.to(bu9, { opacity: .9, duration: 1.2 }, 76);
    const tb = 77.3; tl.to([d9, bu9], { scale: 3.4, y: 340, rotation: 18, opacity: 0, duration: 1.1, ease: 'power2.in', svgOrigin: '450 900' }, tb);
    smokeC(w9, 450, 780, tb, 18); redF(w9, tb, .95, '#fff'); shake(w9, tb, 36, .9); fog(w9, tb, 7, 1150, 6, .3);
    const ey = html(w9, '<g opacity="0"><ellipse cx="418" cy="700" rx="14" ry="10" fill="#ffd21a"/><ellipse cx="482" cy="700" rx="14" ry="10" fill="#ffd21a"/></g>').firstChild; tl.to(ey, { keyframes: { opacity: [0, 1, .4, 1, .6, 1] }, duration: 2.2, ease: 'none' }, tb + 1.5);
    zoomN(w9, 76, 9, 1.0, 1.35, 450, 780, 'power1.in');
    capC(ov, '3a'); capC(ov, '3b', 190, '#bfe0ff'); vig(ov, .92); sc.appendChild(ov);
  }

  /* ============ 4 — THE CHASE ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S); const ov = html(sc, '');
    const w = shotC(sc, S, 95); html(w, `<defs><radialGradient id="rg4" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff2c8"/><stop offset=".6" stop-color="#e08a48"/><stop offset="1" stop-color="#5a2a18"/></radialGradient></defs><rect width="900" height="1600" fill="url(#rg4)"/><path d="M0 0 H300 L250 1600 H0Z M900 0 H600 L650 1600 H900Z" fill="#07080a"/><path d="M250 0 L300 0 L270 400 Z M650 0 H600 L630 500Z" fill="#14181c"/>`);
    const wf = mk('wolf', w, 450, 1500, { scale: 2.8 }); wf.pos.style.filter = 'brightness(0)'; breathe(wf, S, 95, -14); flapC(wf, S + 4, S + 8, .25); tl.set(wf.mS, { scaleY: 1.8, transformOrigin: '50% 0%' }, S + 7.3); tl.fromTo(wf.root, { rotation: -3 }, { rotation: 3, duration: .9, yoyo: true, repeat: 10, svgOrigin: '0 0', ease: 'sine.inOut', immediateRender: false }, S);
    const ye = html(w, '<g opacity="0"><ellipse cx="410" cy="856" rx="20" ry="13" fill="#ffd21a"/><ellipse cx="490" cy="856" rx="20" ry="13" fill="#ffd21a"/></g>').firstChild; tl.to(ye, { opacity: 1, duration: .6 }, S + 1.5);
    smokeC(w, 450, 1450, S, 14); smokeC(w, 450, 1450, S + 4, 10); shake(w, S + 7.3, 8, .5); zoomN(w, S, 10, 1.0, 1.2, 450, 950, 'sine.in');
    // shot 11: sprint to the exit
    const w2 = shotC(sc, 95, 110); const bg = sideBG(w2, 'sb1'); tl.fromTo(bg, { x: 0 }, { x: -260, duration: 1.1, ease: 'power2.out', immediateRender: false }, 95);
    html(w2, '<g><rect x="660" y="360" width="220" height="940" fill="#7a8890" stroke="#222a30" stroke-width="8"/><rect x="670" y="300" width="200" height="52" rx="8" fill="#0a2a14"/><text x="770" y="340" text-anchor="middle" font-family="Impact,sans-serif" font-size="34" fill="#58e06a">EXIT</text><rect x="680" y="800" width="180" height="28" rx="8" fill="#aab4ba"/></g>');
    const hs = mk('hale', w2, -140, 1350, { scale: 1.9, hold: KEYS }); blinks([hs], 95, 110); scare(hs, 95); tl.to(hs.pos, { x: 600, duration: 3.6, ease: 'power1.in' }, 95.3); walk(hs, 95.3, 3.6, .18, 30);
    tl.fromTo(hs.armR, { rotation: -100 }, { rotation: -70, duration: .09, yoyo: true, repeat: 90, transformOrigin: TOP, ease: 'none', immediateRender: false }, 99); tremble(hs.bob, 99, 10, 3); shake(w2, 99, 12, .3); shake(w2, 100.4, 8, .3);
    const wk = mk('wolf', w2, -460, 1380, { scale: 2.0 }); zArms(wk, 96); tl.to(wk.pos, { x: 250, duration: 13.5, ease: 'power1.in' }, 96); walk(wk, 96, 13.5, .22, 20); tl.fromTo(wk.root, { rotation: -6 }, { rotation: 6, duration: .3, yoyo: true, repeat: 40, svgOrigin: '0 0', ease: 'sine.inOut', immediateRender: false }, 96);
    for (let i = 0; i < 8; i++) slashes(w2, 60 + i * 70, 1360 + (i % 2) * 24, 96.8 + i * 1.5);
    for (let i = 0; i < 8; i++) { const sx = html(w2, '<rect x="0" y="0" width="520" height="5" fill="#fff" opacity="0"/>').firstChild; tl.set(sx, { y: 300 + i * 120 }, 0); tl.fromTo(sx, { x: 900, opacity: .5 }, { x: -700, opacity: 0, duration: .45, ease: 'none', immediateRender: false }, 94.9 + i * .03); }
    zoomN(w2, 95, 15, 1.0, 1.1, 600, 1100, 'sine.inOut');
    capC(ov, '4a'); capC(ov, '4b', 190, '#bfe0ff'); vig(ov, .9); sc.appendChild(ov);
  }

  /* ============ 5 — THE EXIT ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S); const ov = html(sc, '');
    // shot 12a: deadbolt
    const w = shotC(sc, S, 111.6); html(w, `<defs>${GL('db', '#7a8890', '#3a464e')}</defs><rect width="900" height="1600" fill="url(#db)"/><rect x="150" y="420" width="600" height="760" rx="40" fill="#9aa4aa" stroke="#2a3238" stroke-width="10"/><circle cx="450" cy="800" r="170" fill="#c8d2d8" stroke="#2a3238" stroke-width="10"/><rect x="420" y="760" width="60" height="140" rx="10" fill="#14101e"/>`);
    const bolt = html(w, '<rect x="640" y="760" width="260" height="80" rx="14" fill="#b8c2c8" stroke="#2a3238" stroke-width="8"/>').firstChild; tl.to(bolt, { x: -260, duration: .15, ease: 'power3.in' }, 110.6);
    const key = html(w, '<g><circle cx="450" cy="640" r="46" fill="none" stroke="#d8c04a" stroke-width="14"/><rect x="438" y="680" width="24" height="170" fill="#d8c04a"/></g>').firstChild; tl.to(key, { rotation: 90, duration: .3, svgOrigin: '450 800' }, 110.3); shake(w, 110.6, 10, .3);
    // shot 12b: dive out
    const w2 = shotC(sc, 111.6, 115); extBG(w2, 'eb1');
    html(w2, '<g><rect x="0" y="380" width="360" height="900" fill="#2a2420"/><rect x="40" y="470" width="260" height="780" fill="#030304"/><rect x="60" y="400" width="220" height="50" fill="#0a2a14"/><text x="170" y="436" text-anchor="middle" font-family="Impact,sans-serif" font-size="32" fill="#58e06a">EXIT</text></g>');
    const dr = html(w2, '<g><rect x="40" y="470" width="260" height="780" fill="#7a8890" stroke="#222a30" stroke-width="8"/><rect x="80" y="520" width="180" height="300" fill="#1a2a3a" opacity=".9"/></g>').firstChild; tl.fromTo(dr, { scaleX: 1 }, { scaleX: .08, duration: .25, svgOrigin: '40 860', ease: 'power3.out', immediateRender: false }, 111.6);
    const hd = mk('hale', w2, 150, 1330, { scale: 1.8 }); scare(hd, 111.6); blinks([hd], 111.6, 115); tl.fromTo(hd.pos, { x: 150, y: 1260 }, { x: 560, y: 1380, duration: .8, ease: 'power1.in', immediateRender: false }, 111.7); tl.fromTo(hd.root, { rotation: 0 }, { rotation: 78, duration: .8, ease: 'power1.in', svgOrigin: '0 0', immediateRender: false }, 111.7);
    shake(w2, 112.5, 14, .4); smokeC(w2, 560, 1400, 112.5, 5);
    const wh = html(w2, '<g><path d="M-30 -20 Q80 -90 190 -40 L210 80 Q80 120 -20 70Z" fill="#4a3628" stroke="#14101e" stroke-width="6"/><path d="M180 -36 l60 -50 M200 10 l74 -10 M196 60 l66 30" stroke="#14101e" stroke-width="12" stroke-linecap="round"/><path d="M0 30 q20 40 10 80" stroke="#a8101a" stroke-width="12" fill="none"/></g>').firstChild; tl.set(wh, { x: 40, y: 400 }, 0); tl.fromTo(wh, { scale: .1, opacity: 0 }, { scale: 1, opacity: 1, duration: .15, svgOrigin: '40 440', immediateRender: false }, 112.4);
    const gl = html(w2, '<path d="M170 520 L190 640 L120 720 M190 640 L250 780 M150 560 L90 520" stroke="#e8ffff" stroke-width="5" fill="none" stroke-dasharray="1" pathLength="1" stroke-dashoffset="1"/>').firstChild; tl.fromTo(gl.firstChild, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .25, immediateRender: false }, 112.5);
    // shot 13: low angle wolf
    const w3 = shotC(sc, 115, 119.4); html(w3, `<defs>${GL('sk', '#04061a', '#243a5a')}</defs><rect width="900" height="1600" fill="url(#sk)"/><circle cx="640" cy="360" r="210" fill="#f4f0d8" opacity=".12"/><circle cx="640" cy="360" r="150" fill="#f4f0d8"/><circle cx="600" cy="330" r="26" fill="#d8d4b8"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 211) % 900}" cy="${(i * 97) % 500}" r="2" fill="#fff" opacity=".6"/>`).join('')}`);
    const wl = mk('wolf', w3, 450, 1960, { scale: 4.0 }); breathe(wl, 115, 119.4, -10); blinks([wl], 115, 119.4); flapC(wl, 116.4, 117.7, .18);
    for (let i = 0; i < 3; i++) { const d = html(w3, `<path d="M${400 + i * 50} 1640 q-6 60 2 120" stroke="#cfe8ff" stroke-width="6" fill="none" opacity=".7" stroke-linecap="round"/>`).firstChild; tl.fromTo(d, { scaleY: .3, svgOrigin: `${400 + i * 50} 1640` }, { scaleY: 1.6, duration: 1.4, yoyo: true, repeat: 2, svgOrigin: `${400 + i * 50} 1640`, immediateRender: false }, 115 + i * .3); }
    const hc = mk('hale', w3, 170, 1590, { scale: 1.15 }); scare(hc, 115); blinks([hc], 115, 119.4); armTo(hc, 'armL', -150, 115.2, .2); armTo(hc, 'armR', -150, 115.2, .2); tremble(hc.bob, 115, 4, 3);
    tl.to(wl.root, { rotation: -12, duration: .5, svgOrigin: '0 0', ease: 'power2.out' }, 117.9); tl.set(wl.mS, { scaleY: 2.4, transformOrigin: '50% 0%' }, 117.9); tl.to(wl.pos, { y: 1900, duration: .4 }, 117.9); shake(w3, 118, 10, 1.2);
    zoomN(w3, 115, 4.4, 1.0, 1.12, 450, 1000, 'sine.in');
    // shot 14: bolts into the trees
    const w4 = shotC(sc, 119.4, 120.5); extBG(w4, 'eb2'); const rn = mk('wolf', w4, 80, 1380, { scale: 1.4 }); tl.to(rn.pos, { x: 980, y: 1100, duration: 1.0, ease: 'power2.in' }, 119.4); tl.to(rn.root, { scale: .5, duration: 1.0, svgOrigin: '0 0' }, 119.4); walk(rn, 119.4, 1.0, .12, 30); zArms(rn, 119.4);
    const bk = shotC(sc, 120.5, null); html(bk, '<rect width="900" height="1600" fill="#000"/>');
    const en = html(bk, '<g opacity="0"><text x="450" y="860" text-anchor="middle" class="bang" font-size="40" fill="#6a6a72" letter-spacing="6">NO ONE SLEEPS HERE</text></g>').firstChild; tl.to(en, { opacity: 1, duration: .3 }, 120.6);
    capC(ov, '5b', 190, '#ff6a6a'); vig(ov, .9); sc.appendChild(ov);
  }
