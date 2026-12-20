  /* ===================== NO ONE SLEEPS HERE — Room 309 ===================== */
  const BADGE = '<path d="M14 -100 l8 -4 8 4 -2 10 -6 4 -6 -4Z" fill="#d8b44a" stroke="#6a5418" stroke-width="2"/><rect x="-24" y="-96" width="12" height="18" rx="3" fill="#111"/><path d="M-18 -96 v-10" stroke="#111" stroke-width="3"/>';
  CAST.guard = person('#e0b394', '#26345a', '#1a2032', '#111', '<path d="M-46 -4 Q-50 -58 0 -58 Q50 -58 46 -4 Q30 -36 -10 -34 Q-34 -30 -46 -4Z" fill="#2a1c12"/>', { bx: BADGE });
  CAST.guardB = { ...CAST.guard, bodyExtra: BADGE + '<path d="M-20 -110 q8 20 -4 30 q14 4 6 20 M10 -80 q10 6 4 18" stroke="#9a0f16" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-8" cy="-70" r="7" fill="#9a0f16"/>', face: '<path d="M-30 -20 q6 14 2 30 M26 24 l6 12" stroke="#9a0f16" stroke-width="4" fill="none"/>' };
  CAST.sup = person('#e8c6a6', '#26345a', '#1a2032', '#111', hairP('#9a9894'), { bx: BADGE, face: '<path d="M-14 14 Q0 8 14 14 L12 18 Q0 13 -12 18Z" fill="#8a8884"/>' });
  CAST.supB = { ...CAST.sup, bodyExtra: BADGE + '<path d="M-22 -104 q10 24 0 40 M16 -90 q-6 20 4 34" stroke="#9a0f16" stroke-width="8" fill="none" stroke-linecap="round"/>' };
  const PAT_EYES = '<ellipse cx="-16" cy="5" rx="8" ry="10" fill="#060406"/><ellipse cx="16" cy="5" rx="8" ry="10" fill="#060406"/><circle cx="-16" cy="5" r="1.5" fill="#fff"/><circle cx="16" cy="5" r="1.5" fill="#fff"/>';
  CAST.patient = person('#d9d2ca', '#c4d2d6', '#c4d2d6', '#d9d2ca', '<path d="M-48 10 Q-56 -60 0 -60 Q56 -60 48 10 Q40 -30 10 -36 Q0 -10 -6 -36 Q-40 -30 -48 10Z" fill="#141014"/>', { back: '<path d="M-52 -16 Q-66 80 -40 120 L40 120 Q66 80 52 -16Z" fill="#141014"/>', eyes: PAT_EYES, noBrows: true,
    bx: '<path d="M-30 -60 L-40 -4 Q0 6 40 -4 L30 -60Z" fill="#c4d2d6"/><path d="M-18 -110 q-6 20 4 38 q-10 10 -2 30 M14 -96 q8 18 0 36 M-30 -20 q10 6 20 0" stroke="#8e0c14" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="20" cy="-50" r="9" fill="#8e0c14"/><path d="M-10 -14 h30" stroke="#9aacb2" stroke-width="3"/>' });
  const SURG_HEAD = '<path d="M-47 -6 Q-50 -60 0 -62 Q50 -60 47 -6 Q30 -24 0 -24 Q-30 -24 -47 -6Z" fill="#3c7a6b"/><path d="M-42 -14 Q0 -30 42 -14" stroke="#2c5a4e" stroke-width="3" fill="none"/>';
  CAST.surgeon = person('#d6cdc2', '#3c7a6b', '#3c7a6b', '#2a2a2a', SURG_HEAD, { eyes: '<path d="M-22 4 q6 3 12 0 M10 4 q6 3 12 0" stroke="#b8ada0" stroke-width="2" fill="none" opacity=".6"/>', noBrows: true,
    mouth: '<path d="M-38 6 Q0 -2 38 6 L34 34 Q0 50 -34 34Z" fill="#a9cfc6" stroke="#6f9a90" stroke-width="3"/><path d="M-30 16 H30 M-28 26 H28" stroke="#86ada4" stroke-width="2"/><path class="mS" d="M0 0" stroke="none"/>', mO: { cx: 0, cy: 22, rx: 0, ry: 0 },
    bx: '<path d="M-6 -112 L0 -96 L6 -112" stroke="#2c5a4e" stroke-width="4" fill="none"/><path d="M-18 -70 q6 10 0 20 M12 -88 q4 8 -2 16" stroke="#7a0c12" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>' });
  const HOLD_RX = '<g transform="translate(4,48) rotate(-20)"><rect x="-8" y="-34" width="16" height="68" rx="7" fill="#1a1a1a"/><rect x="-13" y="-40" width="26" height="16" rx="6" fill="#222"/><rect x="-13" y="24" width="26" height="16" rx="6" fill="#222"/></g>';
  const GS = 1.5;
  const rainFx = (p, t0, d, n = 70) => { const g = html(p, ''); for (let i = 0; i < n; i++) { const r = html(g, `<line x1="0" y1="0" x2="-14" y2="60" stroke="#9fb3d6" stroke-width="2.5" opacity="${rnd(.25, .6).toFixed(2)}"/>`).firstChild, x = rnd(0, 1000), sp = rnd(.45, .8); tl.fromTo(r, { x, y: -100 }, { x: x - 120, y: 1700, duration: sp, repeat: Math.ceil(d / sp), ease: 'none', immediateRender: false }, t0 + rnd(0, sp)); } return g; };
  const lightning = (p, t, sky) => { const f = html(p, `<rect width="900" height="1600" fill="#e8f0ff" opacity="0"/>`).firstChild; tl.to(f, { keyframes: { opacity: [0, .8, .1, .6, 0] }, duration: .45, ease: 'none' }, t); const bolt = html(p, `<path d="M${rnd(150, 700)} 0 l-40 160 l50 -10 l-60 200 l40 -10 l-50 180" stroke="#f4f8ff" stroke-width="6" fill="none" opacity="0"/>`).firstChild; tl.to(bolt, { keyframes: { opacity: [0, 1, 0, 1, 0] }, duration: .4, ease: 'none' }, t); };
  const scan = (p, a = .12) => html(p, `<g opacity="${a}">${Array.from({ length: 80 }, (_, i) => `<rect y="${i * 20}" width="900" height="6" fill="#000"/>`).join('')}</g>`).firstChild;
  const flickerEl = (el, t0, t1, lo = .15) => { for (let t = t0; t < t1; t += rnd(.25, .9)) tl.to(el, { keyframes: { opacity: [1, lo, 1, lo * 2, 1] }, duration: .18, ease: 'none' }, t); };
  const orRoom = (w, id, o = {}) => {
    html(w, `<defs>${GL(id, '#1c2a26', '#2a3a34')}</defs><rect width="900" height="1600" fill="url(#${id})"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 100} 0 V1160" stroke="#16211e" stroke-width="3"/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 100} H900" stroke="#16211e" stroke-width="3"/>`).join('')}
      <path d="M120 700 q20 60 -4 140 M700 500 q-20 60 10 120 M300 380 l10 70" stroke="#4a0a0e" stroke-width="10" fill="none" opacity=".7"/>
      <rect y="1160" width="900" height="440" fill="#232a28"/>${[0, 1, 2, 3].map(i => `<path d="M0 ${1210 + i * 100} H900" stroke="#181d1c" stroke-width="4"/>`).join('')}
      <ellipse cx="${o.poolX || 520}" cy="1330" rx="200" ry="30" fill="#5a0a10" opacity=".85"/>`);
    const lamp = html(w, `<g><path d="M450 0 V160" stroke="#6a706e" stroke-width="12"/><ellipse cx="450" cy="190" rx="150" ry="50" fill="#9aa4a0" stroke="#4a504e" stroke-width="6"/><ellipse cx="450" cy="200" rx="110" ry="30" fill="#f8f6dc" class="bulb"/><path d="M340 220 L120 1200 L780 1200 L560 220Z" fill="#fffbe0" opacity=".1" class="cone"/></g>`).firstChild;
    const table = html(w, `<g><rect x="230" y="1010" width="460" height="46" rx="12" fill="#b8c4c0" stroke="#5a6462" stroke-width="5"/><rect x="430" y="1056" width="60" height="180" fill="#6a7472"/><rect x="360" y="1230" width="200" height="22" rx="8" fill="#4a5250"/></g>`).firstChild;
    const tray = html(w, `<g transform="translate(720,960)"><rect width="150" height="14" fill="#aab4b0" stroke="#4a5250" stroke-width="4"/><path d="M75 14 V280" stroke="#4a5250" stroke-width="8"/><path d="M12 -4 h40 M60 -6 l30 0 l8 -6 M104 -4 h34" stroke="#d8dee0" stroke-width="5"/><path d="M60 -6 h30" stroke="#8a0c12" stroke-width="2"/></g>`).firstChild;
    return { lamp, cone: lamp.querySelector('.cone'), bulb: lamp.querySelector('.bulb'), table, tray };
  };
  const hallBG = (w, id) => {
    html(w, `<defs>${GL(id, '#1e2422', '#2c3430')}</defs><rect width="900" height="1600" fill="url(#${id})"/>
      <path d="M0 0 L330 520 L570 520 L900 0Z" fill="#141816"/><path d="M0 1600 L330 900 L570 900 L900 1600Z" fill="#3a3a32"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${330 - i * 80} ${900 + i * 150} H${570 + i * 80}" stroke="#2a2a24" stroke-width="3"/>`).join('')}
      <path d="M0 0 L330 520 L330 900 L0 1600Z" fill="#26302c"/><path d="M900 0 L570 520 L570 900 L900 1600Z" fill="#232c28"/>
      <rect x="330" y="520" width="240" height="380" fill="#0c0e0d"/>
      ${[0, 1, 2].map(i => `<rect x="${380 + i * 50 - 40}" y="${40 + i * 160}" width="${160 - i * 40}" height="14" fill="#e8f0e0" opacity=".85" class="fl${i}"/>`).join('')}
      <g transform="translate(60,520) skewY(26)"><rect width="150" height="560" fill="#4a524c" stroke="#1a1e1c" stroke-width="6"/><text x="75" y="70" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="40" fill="#d8d8d0">307</text></g>`);
    const door = html(w, `<g><rect x="370" y="640" width="160" height="260" fill="#58605a" stroke="#1a1e1c" stroke-width="6"/><g class="leaf"><rect x="374" y="644" width="152" height="252" fill="#6a726a"/><rect x="410" y="670" width="80" height="60" fill="#0a0c0b" stroke="#2a2e2c" stroke-width="4" class="win"/><circle cx="508" cy="790" r="7" fill="#b8a060"/></g><rect x="410" y="610" width="80" height="26" fill="#1a1e1c"/><text x="450" y="631" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="22" fill="#e8e0c8">309</text><path d="M440 744 l20 -30 M430 720 l40 40" stroke="#8a7a50" stroke-width="5"/></g>`).firstChild;
    return { door, leaf: door.querySelector('.leaf'), win: door.querySelector('.win') };
  };
  const bloodPool = (p, x, y, t, d, rx = 260) => { const e = html(p, `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .16}" fill="#6a0a10"/>`).firstChild; tl.fromTo(e, { scale: 0, svgOrigin: `${x} ${y}` }, { scale: 1, svgOrigin: `${x} ${y}`, duration: d, ease: 'power1.out', immediateRender: false }, t); return e; };
  const faceCU = (fill) => `<g><circle r="300" fill="${fill}"/><path d="M-300 -60 Q-310 -360 0 -360 Q310 -360 300 -60 Q180 -140 0 -140 Q-180 -140 -300 -60Z" fill="#3c7a6b"/><path d="M-260 40 Q0 0 260 40 L230 230 Q0 320 -230 230Z" fill="#a9cfc6" stroke="#6f9a90" stroke-width="10"/><path d="M-200 110 H200 M-190 170 H190" stroke="#86ada4" stroke-width="8"/><path d="M-120 -20 q30 14 60 0 M60 -20 q30 14 60 0" stroke="#a89c90" stroke-width="7" fill="none" opacity=".5"/><path d="M-80 160 q20 60 0 140 M100 200 q-10 50 10 90" stroke="#8a0c12" stroke-width="14" fill="none" stroke-linecap="round"/></g>`;
  const patFaceCU = `<g><path d="M-330 -40 Q-340 -380 0 -380 Q340 -380 330 -40 L360 400 L-360 400Z" fill="#141014"/><ellipse cx="0" cy="20" rx="250" ry="300" fill="#d9d2ca"/><path d="M-250 -60 Q-240 -300 0 -300 Q240 -300 250 -60 Q160 -200 30 -220 Q0 -100 -30 -220 Q-160 -200 -250 -60Z" fill="#141014"/><ellipse cx="-95" cy="20" rx="60" ry="76" fill="#060406"/><ellipse cx="95" cy="20" rx="60" ry="76" fill="#060406"/><circle cx="-95" cy="20" r="10" fill="#fff"/><circle cx="95" cy="20" r="10" fill="#fff"/><ellipse cx="0" cy="210" rx="90" ry="110" fill="#160406"/><path d="M-60 -10 q-10 120 10 260 M120 60 q10 80 -10 200" stroke="#8e0c14" stroke-width="16" fill="none"/></g>`;

  /* ============ 1 — THE WARNING ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    // exterior
    const ext = html(w, `<g><rect width="900" height="1600" fill="#070a12"/><path d="M0 300 Q200 220 450 280 Q700 200 900 290 V0 H0Z" fill="#141a2a"/>
      <g transform="translate(110,560)"><rect width="680" height="760" fill="#1c2026" stroke="#0a0c10" stroke-width="8"/><rect x="250" y="-120" width="180" height="140" fill="#1c2026"/><path d="M310 -90 h60 M340 -120 v60" stroke="#c81e1e" stroke-width="18"/>
      ${Array.from({ length: 24 }, (_, i) => { const x = 40 + (i % 6) * 108, y = 60 + Math.floor(i / 6) * 160, lit = [3, 8, 13, 20].includes(i); return `<rect x="${x}" y="${y}" width="70" height="90" fill="${i === 9 ? '#8a1010' : (lit ? '#d8d0a0' : '#0e1014')}" opacity="${lit || i === 9 ? .9 : 1}" class="${i === 9 ? 'w309' : ''}"/>`; }).join('')}
      <rect x="290" y="620" width="100" height="140" fill="#d8d0a0" opacity=".7"/></g><rect y="1320" width="900" height="280" fill="#0a0c10"/></g>`).firstChild;
    rainFx(w, 0, 7); [1.6, 4.6].forEach(t => lightning(ov, t));
    zoomN(cam, 0, 6.6, 1.0, 1.25, 450, 900, 'sine.inOut');
    caption(ov, 'My first night working hospital security,\nmy supervisor gave me\none strange instruction.', '1a', 200, { size: 40 });
    // security desk
    const dk = html(sc, '<g opacity="0"></g>').firstChild, dw = html(dk, '');
    html(dw, `<defs>${GL('r3d', '#232a30', '#303840')}</defs><rect width="900" height="1600" fill="url(#r3d)"/><rect y="1150" width="900" height="450" fill="#1a1d20"/>
      <g transform="translate(90,330)">${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${(i % 3) * 245},${Math.floor(i / 3) * 190})"><rect width="225" height="170" rx="8" fill="#0c0f12" stroke="#4a5058" stroke-width="7"/><g class="mon"><rect x="10" y="10" width="205" height="150" fill="#1a3024"/><path d="M10 120 L60 90 L215 90 L215 160 L10 160Z" fill="#14241c"/><rect x="${60 + i * 12}" y="40" width="40" height="50" fill="#22382c"/></g></g>`).join('')}</g>
      <g transform="translate(690,140)"><circle r="70" fill="#e8e4d8" stroke="#2a2e34" stroke-width="8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -58 v10" stroke="#333" stroke-width="4" transform="rotate(${i * 30})"/>`).join('')}<path class="hh" d="M0 0 V-34" stroke="#111" stroke-width="7" stroke-linecap="round"/><path class="mh" d="M0 0 V-52" stroke="#111" stroke-width="4" stroke-linecap="round"/></g>
      <rect x="0" y="1060" width="900" height="40" fill="#5a4030" stroke="#2a1a10" stroke-width="5"/><rect x="40" y="1100" width="820" height="200" fill="#4a3426"/>`);
    const phone = html(dw, `<g><rect x="560" y="990" width="170" height="74" rx="14" fill="#1c1c1e" stroke="#444" stroke-width="4"/><rect x="580" y="970" width="130" height="30" rx="12" fill="#2a2a2c" class="rx"/><rect x="590" y="1012" width="90" height="30" fill="#1a2a1a" stroke="#555" stroke-width="2"/><text x="635" y="1034" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="18" fill="#ff3030" opacity="0" class="disp">RM 309</text></g>`).firstChild;
    const guard = mk('guard', dw, 300, 1150, { scale: GS, dir: 1 }), sup = mk('sup', dw, 560, 1150, { scale: GS * 1.05, dir: -1 });
    dw.appendChild(phone.parentNode);
    const dT = E('1a') + .1; tl.set(dk, { opacity: 1 }, dT);
    talk(sup, '1b'); bubble(dk, "If Room 309 calls,\ndisconnect the telephone.", 600, 520, '1b', { size: 46, fill: '#1b1230' }); blinks([guard, sup], dT, E('1c'));
    tl.to(headOf(guard), { rotation: -6, duration: .3, transformOrigin: '50% 90%' }, E('1b') + .2);
    fc(sup, 1, GS * 1.05 * 1.12, E('1b') + .4); walk(sup, E('1b') + .4, 2.2); tl.to(sup.pos, { x: 1060, duration: 2.2, ease: 'none' }, E('1b') + .4);
    const clip = html(dk, `<g opacity="0" transform="translate(450,760) rotate(-4)"><rect x="-330" y="-230" width="660" height="460" fill="#e8dfc8" stroke="#8a7a5a" stroke-width="6"/><text x="0" y="-160" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="38" fill="#1a1a1a">THE DAILY HERALD · 1987</text><path d="M-300 -140 H300" stroke="#1a1a1a" stroke-width="3"/><text x="0" y="-80" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="46" fill="#1a1a1a">SURGICAL TEAM</text><text x="0" y="-26" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="46" fill="#1a1a1a">VANISHES</text><rect x="-280" y="10" width="250" height="180" fill="#8a8a80"/><text x="-155" y="110" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="40" fill="#2a2a2a">309</text>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M10 ${30 + i * 30} H280" stroke="#6a6458" stroke-width="6"/>`).join('')}</g>`).firstChild;
    tl.to(clip, { opacity: 1, duration: .4 }, L('1c') + .3).to(clip, { opacity: 0, duration: .4 }, E('1c') + .2);
    caption(dk, 'The room had been sealed since 1987,\nwhen an entire medical team disappeared.', '1c', 200, { size: 38 });
    const hh = dk.querySelector('.hh'), mh = dk.querySelector('.mh'); tl.fromTo(mh, { rotation: 300, svgOrigin: '690 140' }, { rotation: 360, svgOrigin: '690 140', duration: 3, ease: 'none', immediateRender: false }, E('1c') - 2); tl.fromTo(hh, { rotation: 355, svgOrigin: '690 140' }, { rotation: 360, svgOrigin: '690 140', duration: 3, ease: 'none', immediateRender: false }, E('1c') - 2);
    caption(dk, 'At midnight, my telephone rang.', '1d', 200, { size: 40, t1: L('1d') + 2.6 });
    const rT = L('1d') + 1.2; for (let i = 0; i < 4; i++) { shake(phone, rT + i * .9, 6, .35); sfx(dk, 'RIIING', 640 + (i % 2 ? 90 : -60), 920, rT + i * .9, { size: 48, fill: '#fff', stroke: '#000', hold: .4, rot: i % 2 ? 7 : -7 }); }
    const disp = dk.querySelector('.disp'); pulse4(disp, rT, rT + 4, 0, 1, .3);
    scare(guard, rT); zoomN(dw, rT + .4, 1.4, 1, 1.9, 640, 1010, 'power2.inOut');
    caption(dk, 'ROOM 309.', null, 1400, { t: L('1d') + 2.4, t1: E('1d') + .6, size: 76, fill: '#ff3030' });
    vig(ov, .85); vig(dk, .8);
  }

  /* ============ 2 — THE PATIENT ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#20262c"/><rect y="1150" width="900" height="450" fill="#16191c"/>`);
    const mons = html(w, `<g transform="translate(90,330)">${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${(i % 3) * 245},${Math.floor(i / 3) * 190})"><rect width="225" height="170" rx="8" fill="#0c0f12" stroke="#4a5058" stroke-width="7"/><g class="mon"><rect x="10" y="10" width="205" height="150" fill="#1a3024"/><rect x="${60 + i * 12}" y="40" width="40" height="50" fill="#22382c"/></g><g class="orm" opacity="0"><rect x="10" y="10" width="205" height="150" fill="#16241e"/><ellipse cx="112" cy="30" rx="40" ry="10" fill="#f8f6dc"/><path d="M80 34 L40 160 L184 160 L144 34Z" fill="#fffbe0" opacity=".15"/><g transform="translate(112,150) scale(.32)"><path d="M-30 -10 L-36 -150 Q0 -200 36 -150 L30 -10Z" fill="#c4d2d6"/><circle cy="-180" r="40" fill="#d9d2ca"/><path d="M-40 -170 Q-40 -230 0 -230 Q40 -230 40 -170 L44 -110 L-44 -110Z" fill="#141014"/><path d="M-10 -120 v60" stroke="#8e0c14" stroke-width="14"/></g></g><g class="off" opacity="0"><rect x="10" y="10" width="205" height="150" fill="#000"/></g></g>`).join('')}</g>`).firstChild;
    html(w, `<rect x="0" y="1060" width="900" height="40" fill="#5a4030" stroke="#2a1a10" stroke-width="5"/><rect x="40" y="1100" width="820" height="200" fill="#4a3426"/>`);
    const guard = mk('guard', w, 330, 1150, { scale: GS, dir: 1, hold: HOLD_RX }); scare(guard, S); tl.set(guard.armR, { rotation: -150, transformOrigin: TOP }, S);
    blinks([guard], S + .5, E('2c'));
    caption(ov, 'A woman whispered through the telephone.', '2a', 180, { size: 40 });
    bubble(ov, 'Please help me...\nThey won\'t stop operating.', 450, 1360, '2b', { size: 46, fill: '#f0d0d0', bg: '#14080a', stroke: '#7a1a24', noTail: true });
    const swT = L('2c') + .3; mons.querySelectorAll('.orm').forEach((m, i) => tl.to(m, { keyframes: { opacity: [0, 1, .3, 1] }, duration: .3, ease: 'none' }, swT + i * .12));
    caption(ov, 'Every monitor showed an abandoned operating room.', null, 180, { t: L('2c'), t1: L('2c') + 3.2, size: 38 });
    // full-screen camera feed
    const feed = html(sc, '<g opacity="0"></g>').firstChild, fw = html(feed, ''); const R = orRoom(fw, 'r3o2'); tl.set(fw, { scale: 1.15, svgOrigin: '450 900' }, 0);
    const pat = mk('patient', fw, 450, 1180, { scale: 1.75, dir: 1, shadow: false }); const ph = headOf(pat);
    const fT = L('2c') + 3.0; tl.set(feed, { opacity: 1 }, fT); flickerEl(R.lamp, fT, Sn(3), .2);
    caption(feed, 'A woman in a bloodstained gown\nstood under a flickering light.', null, 180, { t: fT + .1, t1: E('2c') + .4, size: 38, fill: '#dfe8e4' });
    html(feed, `<text x="40" y="1560" font-family="'Courier New',monospace" font-size="30" fill="#e0e0e0" opacity=".8">CAM 309 · 12:01 AM</text><circle cx="840" cy="70" r="14" fill="#ff2020"/>`); scan(feed, .18);
    tl.fromTo(fw, { scale: 1.15 }, { scale: 1.6, svgOrigin: '450 700', duration: 5.5, ease: 'sine.in', immediateRender: false }, fT + .5);
    caption(feed, 'Her head slowly twisted backward.', '2d', 180, { size: 40, fill: '#dfe8e4' });
    tl.to(ph, { rotation: 175, duration: 2.6, ease: 'power1.inOut', transformOrigin: '50% 60%' }, L('2d') + .2);
    sfx(feed, 'krrk... krk...', 450, 1420, L('2d') + .4, { size: 46, fill: '#d0c8c0', stroke: '#000', hold: 2.2 });
    // JUMPSCARE: rush the camera
    const jT = E('2d') + .9; const rush = html(feed, `<g opacity="0"><g transform="translate(450,800)">${patFaceCU}</g></g>`).firstChild;
    tl.set(rush, { opacity: 1 }, jT); tl.fromTo(rush, { scale: .15, svgOrigin: '450 800' }, { scale: 1.55, svgOrigin: '450 800', duration: .3, ease: 'power4.in', immediateRender: false }, jT);
    flash4(feed, jT + .28, .7, '#fff', .2); shake(feed, jT + .28, 40, .6);
    sfx(feed, 'SKREEEEEE!!', 450, 300, jT + .3, { size: 100, fill: '#ff3a3a', stroke: '#000', hold: .9 });
    const off = blk(feed, 0); tl.set(off, { opacity: 1 }, jT + 1.1); const stat = html(feed, `<g opacity="0">${Array.from({ length: 50 }, () => `<rect x="${rnd(0, 900) | 0}" y="${rnd(0, 1600) | 0}" width="${rnd(40, 300) | 0}" height="4" fill="#fff" opacity="${rnd(.2, .8).toFixed(2)}"/>`).join('')}</g>`).firstChild; tl.to(stat, { keyframes: { opacity: [0, 1, 0] }, duration: .3, ease: 'none' }, jT + 1.0);
    vig(ov, .85);
  }

  /* ============ 3 — THE HALLWAY ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const H = hallBG(w, 'r3h'); [0, 1, 2].forEach(i => flickerEl(w.querySelector('.fl' + i), S + i * .3, S + 14, .1));
    const pool = bloodPool(w, 450, 905, S + .8, 6, 220);
    const guard = mk('guard', w, 120, 1560, { scale: 2.1, dir: 1 }); scare(guard, S); tl.set(guard.pos, { x: -200 }, S);
    tl.to(guard.pos, { x: 300, y: 1500, duration: 2.2, ease: 'power1.out' }, S + .2); run(guard, S + .2, 2.2); rest(guard, S + 2.4);
    caption(ov, 'I rushed upstairs.\nBlood was leaking from underneath Room 309.', '3a', 180, { size: 38 });
    zoomN(cam, S + 2.4, 6, 1, 1.5, 450, 860, 'sine.inOut');
    caption(ov, 'Something inside was dragging\nmetal instruments across the floor.', '3b', 180, { size: 38 });
    for (let i = 0; i < 6; i++) sfx(ov, i % 2 ? 'skrrrk' : 'SKRRRRK', 360 + (i % 3) * 90, 1100 + (i % 2) * 80, L('3b') + i * .55, { size: 40 + (i % 3) * 8, fill: '#c8ccd0', stroke: '#000', hold: .45, rot: rnd(-8, 8) });
    bubble(ov, 'HELP!\nSomebody help me!', 450, 380, '3c', { size: 60, fill: '#ff4a4a', bg: '#140608', stroke: '#7a1a24', noTail: true }); shake(cam, L('3c'), 8, .5);
    const oT = L('3d') + .2; caption(ov, 'I opened the door.', null, 180, { t: oT, t1: oT + 1.8, size: 40 });
    tl.to(H.leaf, { scaleX: .1, svgOrigin: '374 770', duration: 1.2, ease: 'power2.in' }, oT + .2);
    tl.to(cam, { scale: 3.2, duration: 1.2, ease: 'power2.in' }, oT + .3);
    // the OR
    const orG = html(sc, '<g opacity="0"></g>').firstChild, ow = html(orG, ''); const R = orRoom(ow, 'r3o3'); flickerEl(R.lamp, oT + 1.4, Sn(4), .4);
    const sup = mk('supB', ow, 300, 1032, { scale: 1.5, dir: 1, shadow: false }); tl.set(sup.root, { rotation: 90, transformOrigin: '50% 100%' }, S); scare(sup, S); tremble(sup.bob, oT + 1.5, 6, 3);
    const sx = [[260, 1, 1.75], [650, -1, 1.75], [470, -1, 1.85]].map(([x, d, s]) => { const c = mk('surgeon', ow, x, 1160 + (s > 1.8 ? 30 : 0), { scale: s, dir: d }); tl.set([c.armR, c.armL], { rotation: -70, transformOrigin: TOP }, S); return c; });
    ow.appendChild(sx[2].pos.parentNode);
    const SCALPEL = html(ow, ''); sx.forEach((c, i) => tl.fromTo(c.armR, { rotation: -70 }, { rotation: -95, duration: .5, yoyo: true, repeat: 12, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, oT + 1.4 + i * .2));
    tl.set(orG, { opacity: 1 }, oT + 1.4);
    caption(orG, 'He was lying on an operating table,\nsurrounded by faceless surgeons.', null, 180, { t: oT + 1.5, t1: E('3d') + .4, size: 38, fill: '#dfe8e4' });
    const tT = L('3e') - 1.0; fc(sx[2], 1, 1.85 * 1.12, tT); tl.to(headOf(sx[2]), { rotation: 8, duration: 1.0, transformOrigin: '50% 90%' }, tT);
    zoomN(ow, tT, 2.2, 1, 1.8, 470, 760, 'sine.inOut');
    bubble(orG, "You're early for\nyour appointment.", 450, 260, '3e', { size: 52, fill: '#cfe8e0', bg: '#0a1210', stroke: '#2c5a4e', noTail: true });
    // JUMPSCARE: another surgeon behind me
    const jT = E('3e') + .8; const back = html(sc, '<g opacity="0"></g>').firstChild, bw = html(back, '');
    hallBG(bw, 'r3h2'); bloodPool(bw, 450, 905, 0, .01, 220); const g2 = mk('guard', bw, 360, 1600, { scale: 3.4, dir: -1 }); scare(g2, S); tl.set(g2.sweat, { opacity: .9 }, S);
    const sb = mk('surgeon', bw, 640, 1700, { scale: 3.8, dir: -1 }); bw.insertBefore(sb.pos.parentNode, g2.pos.parentNode); tl.set(sb.pos, { opacity: 0 }, S);
    tl.set(back, { opacity: 1 }, jT); tl.set(sb.pos, { opacity: 1 }, jT + .5); tl.fromTo(sb.pos, { x: 760, scale: .9 }, { x: 600, scale: 1, duration: .15, ease: 'power3.out', immediateRender: false }, jT + .5);
    flash4(back, jT + .5, .6, '#fff', .2); shake(bw, jT + .5, 30, .5); sfx(back, 'WHOA—!', 300, 600, jT + .55, { size: 90, fill: '#ff4a4a', stroke: '#000', hold: .9 });
    vig(ov, .85); vig(orG, .85); vig(back, .85);
  }

  /* ============ 4 — THE OPERATION ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#1e2624"/><rect y="1160" width="900" height="440" fill="#2e2e28"/><rect y="230" width="900" height="30" fill="#141a18"/>${[0, 1, 2].map(i => `<path d="M0 ${1220 + i * 110} H900" stroke="#242420" stroke-width="4"/>`).join('')}`);
    const strip = html(w, ''); const DW = 420, kinds = ['guard', 'guardB', 'guard', 'guardB', 'guard', 'guardB', 'guard', 'guardB'];
    const rooms = [];
    for (let i = 0; i < 8; i++) { const x0 = i * DW; const g = html(strip, `<g transform="translate(${x0},0)"><rect x="40" y="480" width="300" height="680" fill="#3a443e" stroke="#111614" stroke-width="7"/><rect x="80" y="560" width="220" height="260" fill="#16241e" stroke="#0a0e0c" stroke-width="8"/><rect x="150" y="430" width="80" height="34" fill="#111"/><text x="190" y="456" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="26" fill="#e0d8c0">309</text><ellipse cx="190" cy="580" rx="50" ry="10" fill="#f8f6dc" opacity=".8"/></g>`).firstChild;
      const inner = html(g, `<g></g>`).firstChild; const clipId = 'rc' + i; html(g, `<defs><clipPath id="${clipId}"><rect x="80" y="560" width="220" height="260"/></clipPath></defs>`); inner.setAttribute('clip-path', `url(#${clipId})`);
      const c = mk(kinds[i], inner, 190, 900, { scale: 1.25, dir: i % 2 ? -1 : 1 }); scare(c, S); rooms.push(c); html(g, `<rect x="80" y="560" width="220" height="260" fill="#9fc8c0" opacity=".12"/>`);
      if (i % 2) tl.fromTo(c.mO, { scaleY: .6 }, { scaleY: 1.3, duration: .12, yoyo: true, repeat: 80, ease: 'none', transformOrigin: '50% 50%', immediateRender: false }, S); }
    const len = Sn(5) - S; tl.fromTo(strip, { x: 0 }, { x: -DW * 2, duration: 2.6, repeat: Math.ceil(len / 2.6), ease: 'none', immediateRender: false }, S);
    const guard = mk('guard', w, 450, 1400, { scale: 2.0, dir: 1 }); scare(guard, S); run(guard, S, 13.5);
    caption(ov, 'I ran, but the hallway stretched endlessly.\nEvery door opened into\nanother operating room.', '4a', 160, { size: 36 });
    caption(ov, 'Inside each room was\na different version of me.', '4b', 160, { size: 40 });
    // the pounding one: stop the scroll, push in
    const pT = L('4c') - 1.2; tl.to(cam, { scale: 2.4, svgOrigin: '610 690', smoothOrigin: false, duration: 1.0, ease: 'power2.inOut' }, pT);
    const pc = rooms[1]; tl.to(pc.armR, { rotation: -160, duration: .2, transformOrigin: TOP }, pT); tl.fromTo(pc.armR, { rotation: -160 }, { rotation: -120, duration: .14, yoyo: true, repeat: 20, ease: 'power1.in', transformOrigin: TOP, immediateRender: false }, pT + .2);
    for (let i = 0; i < 5; i++) sfx(ov, 'BAM', 300 + (i % 2) * 300, 1000 + (i % 3) * 60, pT + .3 + i * .45, { size: 56, fill: '#fff', stroke: '#000', hold: .3, rot: rnd(-10, 10) });
    tl.set(strip, { x: -DW * 0.95 + 0 }, pT); tl.killTweensOf; 
    bubble(ov, "DON'T LET THEM\nPUT YOU TO SLEEP!", 450, 300, '4c', { size: 64, fill: '#ff4a4a', bg: '#140608', stroke: '#7a1a24', noTail: true }); shake(cam, L('4c'), 10, .6);
    // grabbed: gloved hands + mask
    const gT = L('4d') + .2; tl.set(cam, { scale: 2.1, svgOrigin: '450 1150', smoothOrigin: false }, gT - .3);
    tl.set(guard.legL, {}, gT);
    const hands = html(w, `<g opacity="0">${[-1, 1].map(d => `<g transform="translate(${450 + d * 58},${1400 - 210}) scale(${d},1)"><path d="M60 -60 Q20 -40 0 0" stroke="#3c7a6b" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M0 0 q-14 10 -20 30 M6 4 q-6 16 -6 34 M14 6 q2 16 6 30" stroke="#d8e4e8" stroke-width="12" fill="none" stroke-linecap="round"/><circle r="16" fill="#d8e4e8"/></g>`).join('')}</g>`).firstChild;
    tl.set(hands, { opacity: 1 }, gT); tl.fromTo(hands, { y: -40 }, { y: 0, duration: .15, ease: 'power3.out', immediateRender: false }, gT); shake(cam, gT, 14, .4);
    sfx(ov, 'GRAB', 450, 1150, gT, { size: 80, fill: '#fff', stroke: '#000', hold: .5 });
    const mask = html(w, `<g opacity="0"><path d="M-70 -40 Q0 -64 70 -40 L60 40 Q0 76 -60 40Z" fill="#9fc0d4" stroke="#4a6a80" stroke-width="6" opacity=".95"/><path d="M0 40 Q10 160 -30 300" stroke="#8a9aa8" stroke-width="16" fill="none"/></g>`).firstChild;
    const mT = gT + 1.0; tl.set(mask, { opacity: 1 }, mT); tl.fromTo(mask, { x: 450, y: 900 }, { x: 454, y: 1085, duration: .7, ease: 'power2.inOut', immediateRender: false }, mT);
    eyesShut(guard, mT + 1.0);
    const bk = blk(ov, 0); tl.to(bk, { opacity: 1, duration: .9 }, mT + .9);
    caption(ov, 'Everything went black.', null, 800, { t: mT + 1.6, t1: Sn(5) - .4, size: 44, fill: '#a8a8b0' });
    vig(ov, .85);
  }

  /* ============ 5 — THE NEW GUARD ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    const R = orRoom(w, 'r3o5', { poolX: 450 });
    const cal = html(w, `<g transform="translate(110,420)"><rect width="220" height="250" fill="#ece4d0" stroke="#5a5040" stroke-width="5"/><rect width="220" height="56" fill="#9a1a1a"/><text x="110" y="40" text-anchor="middle" class="bang" font-size="32" fill="#fff">DECEMBER</text><text x="110" y="170" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="110" fill="#1a1a1a">14</text><text x="110" y="228" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="40" fill="#1a1a1a">1987</text></g>`).firstChild;
    const wphone = html(w, `<g transform="translate(760,520)"><rect x="-40" y="-70" width="80" height="140" rx="10" fill="#d8ccb0" stroke="#5a5040" stroke-width="5"/><circle cy="10" r="26" fill="#b8ac90" stroke="#5a5040" stroke-width="3"/></g>`).firstChild;
    const guard = mk('guardB', w, 300, 1032, { scale: 1.6, dir: 1, shadow: false }); tl.set(guard.root, { rotation: 90, transformOrigin: '50% 100%' }, S);
    html(w, `${[340, 450].map(x => `<rect x="${x}" y="975" width="34" height="90" rx="4" fill="#5a3a22" stroke="#2a1a10" stroke-width="4"/>`).join('')}`);
    eyesShut(guard, S, S + 2.4); scare(guard, S + 2.4);
    caption(ov, 'I woke up strapped to an operating table.', null, 180, { t: L('5a'), t1: L('5a') + 3.0, size: 40 });
    const cT = L('5a') + 3.0; zoomN(cam, cT, .8, 1, 2.6, 220, 545, 'power2.inOut'); zoomN(cam, E('5a') + .6, 1.0, 2.6, 1, 220, 545, 'power2.inOut');
    caption(ov, 'The calendar read\nDecember 14, 1987.', null, 1300, { t: cT + .4, t1: E('5a') + .4, size: 48 });
    // nightly / daily montage: lamp flickers, wounds come and go
    caption(ov, 'Every night, they operate.\nEvery morning, my body heals.', '5b', 180, { size: 40 });
    const sgs = [260, 640].map((x, i) => { const c = mk('surgeon', w, x, 1170, { scale: 1.7, dir: i ? -1 : 1 }); tl.set(c.pos, { opacity: 0 }, S); tl.set([c.armR, c.armL], { rotation: -70, transformOrigin: TOP }, S); return c; });
    const nT = L('5b'); [0, 1].forEach(k => { tl.set(sgs.map(c => c.pos), { opacity: 1 }, nT + k * 2.2); tl.set(sgs.map(c => c.pos), { opacity: 0 }, nT + k * 2.2 + 1.1); flash4(ov, nT + k * 2.2 + 1.1, .5, '#fff8e0', .4); sfx(ov, 'BZZZRRR', 450, 860, nT + k * 2.2 + .2, { size: 56, fill: '#e0e8e4', stroke: '#000', hold: .8 }); });
    caption(ov, 'And whenever a new guard arrives,\nthey allow me one telephone call.', null, 180, { t: L('5c'), t1: L('5c') + 3.6, size: 38 });
    caption(ov, 'Tonight, someone finally answered.', null, 180, { t: L('5c') + 3.7, t1: E('5c') + .4, size: 40 });
    tl.to(wphone, { keyframes: { x: [0, -4, 4, -3, 3, 0] }, duration: .4, ease: 'none', repeat: 3 }, L('5c') + 2.2);
    // whisper: close on my face, receiver pressed to my ear
    const wT = L('5d') - .4; tl.set(cam, { scale: 2.8, svgOrigin: '560 1000', smoothOrigin: false }, wT);
    const rx = html(w, `<g opacity="0" transform="translate(612,1080) rotate(60)"><path d="M0 -30 Q40 -20 60 30" stroke="#3a3428" stroke-width="3" fill="none"/><rect x="-9" y="-40" width="18" height="80" rx="8" fill="#2a2a2a" stroke="#000" stroke-width="2"/><rect x="-15" y="-48" width="30" height="20" rx="7" fill="#333"/><rect x="-15" y="28" width="30" height="20" rx="7" fill="#333"/></g>`).firstChild; tl.set(rx, { opacity: 1 }, wT);
    talk(guard, '5d'); bubble(ov, 'Please help me...\nThey won\'t stop operating.', 450, 1380, '5d', { size: 44, fill: '#f0d0d0', bg: '#14080a', stroke: '#7a1a24', noTail: true });
    // surgeon slowly appears behind
    const bs = mk('surgeon', w, 560, 1060, { scale: 1.9, dir: -1 }); w.insertBefore(bs.pos.parentNode, guard.pos.parentNode); tl.set(bs.pos, { opacity: 0 }, S); tl.to(bs.pos, { opacity: 1, duration: 2.6, ease: 'none' }, L('5d') + .4);
    tl.to(cam, { svgOrigin: '540 820', smoothOrigin: false, duration: 2.6, ease: 'sine.inOut' }, L('5d') + .6);
    bubble(ov, 'Time for your\nnext procedure.', 450, 260, '5e', { size: 54, fill: '#cfe8e0', bg: '#0a1210', stroke: '#2c5a4e', noTail: true });
    // FINAL JUMPSCARE
    const jT = E('5e') + .5; const lunge = html(ov, `<g opacity="0"><g transform="translate(450,800)">${faceCU('#d6cdc2')}</g></g>`).firstChild;
    tl.set(lunge, { opacity: 1 }, jT); tl.fromTo(lunge, { scale: .2, svgOrigin: '450 800' }, { scale: 1.7, svgOrigin: '450 800', duration: .28, ease: 'power4.in', immediateRender: false }, jT);
    const red = html(ov, `<rect width="900" height="1600" fill="#d0101a" opacity="0"/>`).firstChild; tl.to(red, { keyframes: { opacity: [0, .85, .2, .8, 0] }, duration: .6, ease: 'none' }, jT + .25); shake(ov, jT + .25, 40, .6);
    sfx(ov, 'VRRRRRRRR!!', 450, 300, jT + .3, { size: 96, fill: '#fff', stroke: '#300', hold: .6 });
    const bk = blk(ov, 0); tl.set(bk, { opacity: 1 }, jT + .95);
    const ttl = html(ov, `<g opacity="0"><text x="450" y="760" text-anchor="middle" class="bang" font-size="150" fill="#c0181e" letter-spacing="6">ROOM 309</text><text x="450" y="860" text-anchor="middle" class="bang" font-size="44" fill="#9a9aa2" letter-spacing="3">NO ONE SLEEPS HERE</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .6 }, jT + 2.0);
    vig(ov, .8);
  }
