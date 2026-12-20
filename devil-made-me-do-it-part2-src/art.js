  /* ===================== PART 2 — THE DEVIL WEARS MY FACE: cast + art ===================== */
  CAST.natej = Object.assign({}, CAST.nate, { top: '#e0702a', pants: '#e0702a', bodyExtra: '<text x="0" y="-74" text-anchor="middle" font-size="12" font-family="monospace" fill="#3a1a0a">1966</text>' });
  CAST.nateb = Object.assign({}, CAST.nate, { face: CAST.nate.face + '<path d="M-30 30 l6 6 M22 34 l6 -4" stroke="#8a0a14" stroke-width="3"/>', bodyExtra: '<circle cx="-14" cy="-92" r="8" fill="#8a0a14"/><circle cx="12" cy="-70" r="11" fill="#8a0a14"/><circle cx="18" cy="-100" r="5" fill="#8a0a14"/>' });
  CAST.det = person('#c89a78', '#3a3a44', '#2a2a30', '#111', hairP('#7a7a7a'), { bx: '<path d="M-12 -114 L0 -100 L12 -114Z" fill="#e8e8e8"/><path d="M0 -104 L-7 -96 L0 -62 L7 -96Z" fill="#8a1a1a"/>', face: '<path d="M-26 -22 L-8 -18 M26 -22 L8 -18" stroke="#5a4a3a" stroke-width="3"/>' });
  CAST.cop = person('#d8a67c', '#1e2a44', '#1a2238', '#111', '<path d="M-48 -18 Q-50 -64 0 -66 Q50 -64 48 -18Z" fill="#141c30"/><path d="M-50 -18 H60 L54 -8 H-50Z" fill="#0c1220"/><circle cx="0" cy="-40" r="7" fill="#d8b040"/>', { bx: '<circle cx="-16" cy="-96" r="5" fill="#d8b040"/>' });
  CAST.corpse = person('#a8aa9c', '#6a7a9a', '#3a3a4a', '#222', hairP('#3a3028'), { face: '<path d="M-36 -20 l10 8 l-4 8 M28 24 l8 10" stroke="#5a5a50" stroke-width="2.5" fill="none"/><ellipse cx="-16" cy="5" rx="14" ry="15" fill="#4a4a40" opacity=".5"/><ellipse cx="16" cy="5" rx="14" ry="15" fill="#4a4a40" opacity=".5"/>', bx: '<circle cx="-10" cy="-90" r="12" fill="#6a0a10"/><circle cx="8" cy="-74" r="7" fill="#6a0a10"/>' });
  CAST.eli = person('#8a5a3a', '#e0702a', '#e0702a', '#333', hairP('#141010'), { bx: '<text x="0" y="-74" text-anchor="middle" font-size="12" font-family="monospace" fill="#3a1a0a">4410</text>' });
  EX.panic = { bl: 20, by: -8, lid: 0, m: 'open', px: 0, py: -2, tear: .5, blush: 0, es: 1.3, pu: .5 };
  EX.choke = { bl: 22, by: -4, lid: 0, m: 'o', px: 0, py: -3, tear: .6, blush: .8, es: 1.25, pu: .5 };
  EX.stern = { bl: -18, by: 3, lid: 7, m: 'flat', px: 0, py: 0, tear: 0, blush: 0, es: 1 };
  SFK.beast = { sk: '#6a1414', sh: '#2a0505', ln: '#140000', pu: '#ffd23a', hair: '' };
  const HORNS = '<path d="M-200 -330 Q-300 -520 -230 -700 Q-200 -560 -120 -420Z" fill="#1a0a06" stroke="#000" stroke-width="6"/><path d="M200 -330 Q300 -520 230 -700 Q200 -560 120 -420Z" fill="#1a0a06" stroke="#000" stroke-width="6"/>';
  let _uid = 0; const uid = p => p + (++_uid);

  const handprint = (x, y, s = 1, r = 0, col = '#8a0810', op = .85) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${op}"><path d="M-22 10 Q-26 -10 -18 -20 L-14 -62 Q-10 -70 -5 -62 L-4 -26 L-2 -76 Q4 -84 9 -76 L10 -28 L14 -70 Q20 -77 25 -69 L24 -22 L32 -50 Q38 -56 41 -48 L34 0 Q30 34 0 38 Q-18 38 -22 10Z" fill="${col}"/><path d="M-4 38 q-2 30 2 60 M14 34 q2 22 0 44" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g>`;
  const handprints = (p, n = 14, y0 = 260, y1 = 1150) => { let o = ''; for (let i = 0; i < n; i++) o += handprint(rnd(40, 860) | 0, rnd(y0, y1) | 0, rnd(.9, 1.5), rnd(-40, 40) | 0); return html(p, o).firstChild; };

  const demonFace = (p, x = 450, y = 760, s = 1) => {
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="df">
      <ellipse rx="420" ry="520" cy="40" fill="#ff1a0a" opacity=".12" style="filter:blur(40px)"/>${HORNS}
      <path d="M-240 -260 Q-290 160 -140 430 Q0 540 140 430 Q290 160 240 -260 Q0 -420 -240 -260Z" fill="#3a0808" stroke="#120000" stroke-width="8"/>
      <path d="M-200 -180 Q-100 -230 -20 -160 M200 -180 Q100 -230 20 -160" stroke="#120000" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M-160 120 Q-120 200 -150 300 M160 120 Q120 200 150 300 M0 -300 V-200 M-60 -320 L-40 -240 M60 -320 L40 -240" stroke="#1e0303" stroke-width="7" fill="none"/>
      <g class="eyes"><path d="M-190 -90 Q-110 -150 -40 -90 Q-110 -40 -190 -90Z" fill="#ffd23a"/><path d="M190 -90 Q110 -150 40 -90 Q110 -40 190 -90Z" fill="#ffd23a"/><ellipse cx="-110" cy="-92" rx="8" ry="30" fill="#000"/><ellipse cx="110" cy="-92" rx="8" ry="30" fill="#000"/></g>
      <path d="M-20 20 L-30 70 M20 20 L30 70" stroke="#120000" stroke-width="10" stroke-linecap="round"/>
      <path d="M-180 170 Q0 230 180 170 L170 200 Q0 250 -170 200Z" fill="#0a0000"/>
      <g class="jaw"><path d="M-170 190 Q0 240 170 190 Q150 320 0 350 Q-150 320 -170 190Z" fill="#050000"/>${Array.from({ length: 11 }, (_, i) => { const tx = -150 + i * 30; return `<path d="M${tx} ${300 - Math.abs(i - 5) * 10} L${tx + 15} ${250 - Math.abs(i - 5) * 6} L${tx + 30} ${300 - Math.abs(i - 5) * 10}Z" fill="#e0d4b8"/>`; }).join('')}</g>
      ${Array.from({ length: 12 }, (_, i) => { const tx = -165 + i * 30; return `<path d="M${tx} 190 L${tx + 15} ${245 - Math.abs(i - 5.5) * 3} L${tx + 30} 192Z" fill="#f0e6c8"/>`; }).join('')}
    </g></g>`).firstChild.firstChild;
    return { g, jaw: g.querySelector('.jaw'), eyes: g.querySelector('.eyes') };
  };
  const jawTalk = (jaw, t0, t1, amt = 40, rate = .16) => { for (let t = t0; t < t1 - rate; t += rate * 2) tl.to(jaw, { y: amt * rnd(.4, 1), duration: rate, ease: 'sine.out' }, t).to(jaw, { y: 0, duration: rate, ease: 'sine.in' }, t + rate); };
  const shadowFg = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="sf2"><path d="M-36 -640 Q-58 -720 0 -740 Q58 -720 36 -640 L70 -560 L80 -300 L70 0 L32 0 L22 -280 L-22 -280 L-32 0 L-70 0 L-80 -300 L-70 -560Z" fill="#030303"/>
    <path d="M-70 -560 Q-120 -400 -130 -200 M70 -560 Q120 -400 130 -200" stroke="#030303" stroke-width="26" fill="none" stroke-linecap="round"/>
    ${[-1, 1].map(sd => [-24, -8, 8, 24].map(f => `<path d="M${sd * 130} -200 Q${sd * 130 + f} -120 ${sd * 130 + f * 1.6} -40" stroke="#030303" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')).join('')}
    <ellipse cx="-14" cy="-690" rx="7" ry="4" fill="#f0f0f0"/><ellipse cx="14" cy="-690" rx="7" ry="4" fill="#f0f0f0"/></g></g>`).firstChild;

  const bathroom = (p) => {
    const id = uid('mc'); bgc(p, '#1a2226', '#222c30');
    let t = ''; for (let y = 120; y < 1300; y += 70) for (let x = 0; x < 900; x += 70) t += `<rect x="${x + 2}" y="${y + 2}" width="66" height="66" fill="#26343a"/>`;
    html(p, t + `<rect y="1240" width="900" height="360" fill="#141a1c"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 150} 1240 L${i * 190 - 120} 1600" stroke="#0a0e10" stroke-width="3"/>`).join('')}
      <rect x="150" y="220" width="600" height="680" rx="10" fill="#7a7a70" stroke="#2a2a26" stroke-width="8"/><rect x="430" y="140" width="40" height="70" fill="#3a3a36"/><ellipse cx="450" cy="140" rx="60" ry="18" fill="#e8e0c0" opacity=".8"/>
      <path d="M150 1010 H750 L700 1120 Q450 1170 200 1120Z" fill="#d8dcd8" stroke="#6a6e6a" stroke-width="6"/><ellipse cx="450" cy="1020" rx="270" ry="40" fill="#9aa0a0"/><rect x="430" y="930" width="40" height="80" fill="#8a8e8e"/><path d="M430 940 h-40 v20" stroke="#8a8e8e" stroke-width="16" fill="none"/>`);
    const glass = html(p, `<defs><clipPath id="${id}"><rect x="172" y="242" width="556" height="636"/></clipPath></defs><g clip-path="url(#${id})"><rect x="172" y="242" width="556" height="636" fill="#141c20"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${172 + i * 70}" y="242" width="66" height="636" fill="#1c262a"/>`).join('')}</g>`).lastChild;
    const sheen = html(p, `<path d="M180 250 L320 250 L180 520Z" fill="#fff" opacity=".06"/>`);
    const pool = html(p, `<ellipse cx="450" cy="1020" rx="250" ry="34" fill="#7a0610" opacity="0"/>`).firstChild;
    return { glass, pool };
  };
  const livingRoom = (p, o = {}) => {
    bgc(p, '#2c1e1c', '#3a2622');
    let w = ''; for (let x = 0; x < 900; x += 60) w += `<path d="M${x} 120 V1150" stroke="#3e2c28" stroke-width="18"/>${[0, 1, 2, 3, 4, 5, 6].map(k => `<circle cx="${x + 30}" cy="${200 + k * 140}" r="8" fill="#4a3430"/>`).join('')}`;
    html(p, w + `<rect x="120" y="300" width="160" height="200" fill="#1a1410" stroke="#8a6a3a" stroke-width="10"/><circle cx="200" cy="380" r="34" fill="#4a3a30"/><path d="M150 480 Q200 420 250 480" fill="#4a3a30"/>
      <rect x="620" y="280" width="200" height="150" fill="#1a1410" stroke="#8a6a3a" stroke-width="10"/><path d="M640 410 L700 340 L740 380 L780 330 L800 410Z" fill="#3a4a3a"/>
      <rect y="1150" width="900" height="450" fill="#22160f"/><rect x="0" y="1150" width="900" height="16" fill="#140c08"/>
      <path d="M60 960 Q60 900 120 900 H520 Q580 900 580 960 V1150 H60Z" fill="#4a2e2e"/><rect x="40" y="1000" width="560" height="150" rx="30" fill="#5a3636"/><rect x="80" y="960" width="210" height="80" rx="20" fill="#663c3c"/><rect x="330" y="960" width="210" height="80" rx="20" fill="#663c3c"/>
      <path d="M720 1150 L760 760 M680 760 H840 L800 680 H720Z" stroke="#2a1a10" stroke-width="8" fill="#d8b878"/>
      ${o.blood !== false ? splat(300, 620, 1.6, '#7a0810') + splat(700, 560, 1.2, '#7a0810') + splat(520, 860, 1.0, '#7a0810') + drips(240, 700, 180, 6, '#7a0810', 90) + splat(140, 1300, 1.4, '#6a0610') : ''}`);
    return {};
  };
  const sheetBody = (x, y, s = 1, flip = 1) => `<g transform="translate(${x},${y}) scale(${s * flip},${s})"><ellipse cx="0" cy="20" rx="210" ry="40" fill="#4a0408" opacity=".85"/><path d="M-200 30 Q-180 -50 -60 -60 Q100 -70 170 -20 Q200 10 190 34 H-200Z" fill="#cfcac0" stroke="#7a766e" stroke-width="5"/><path d="M-120 -50 Q-40 -20 40 -56 M0 -60 Q50 0 130 -30" stroke="#9a968c" stroke-width="4" fill="none"/>${splat(0, -20, .6, '#8a0a14', .85)}<path d="M190 20 l30 4 q8 12 -4 18 l-28 -4Z" fill="#a8aa9c"/></g>`;
  const handsCU = (p) => html(p, `<g><g transform="translate(450,1080)">${[-1, 1].map(sd => `<g transform="translate(${sd * 170},0) scale(${sd},1)"><path d="M-110 120 Q-150 0 -120 -60 L-100 -260 Q-86 -290 -64 -262 L-56 -90 L-46 -320 Q-30 -350 -8 -320 L-4 -100 L14 -300 Q30 -326 50 -298 L46 -90 L74 -220 Q92 -244 106 -216 L84 -10 Q70 130 -20 160 Q-90 170 -110 120Z" fill="#d6a47e" stroke="#7a4a2a" stroke-width="6"/><g fill="#8a0810" opacity=".9"><ellipse cx="-20" cy="20" rx="70" ry="50"/><ellipse cx="-80" cy="-200" rx="18" ry="40"/><ellipse cx="-26" cy="-250" rx="18" ry="50"/><ellipse cx="30" cy="-230" rx="18" ry="44"/><path d="M-30 150 q-4 60 4 120 M20 140 q4 40 0 80" stroke="#8a0810" stroke-width="12" fill="none" stroke-linecap="round"/></g></g>`).join('')}</g></g>`).firstChild;
  const streetN = (p) => {
    bgc(p, '#05060c', '#141828');
    html(p, `<path d="M0 820 H120 V700 L200 640 L280 700 V820 H360 V740 H520 V660 L600 600 L680 660 V820 H900 V1100 H0Z" fill="#0a0c14"/><rect x="430" y="700" width="40" height="50" fill="#d8b060" opacity=".6"/><rect y="1100" width="900" height="500" fill="#16181e"/><path d="M0 1300 H900" stroke="#2a2c30" stroke-width="10" stroke-dasharray="80 60"/>
      <g transform="translate(620,1240)"><path d="M-220 0 V-70 Q-200 -110 -120 -120 L-60 -180 H100 L160 -120 Q220 -110 230 -70 V0Z" fill="#e8e8ec" stroke="#222" stroke-width="5"/><rect x="-220" y="-70" width="450" height="30" fill="#141c34"/><circle cx="-130" cy="0" r="40" fill="#111"/><circle cx="130" cy="0" r="40" fill="#111"/><rect x="-40" y="-200" width="40" height="20" fill="#ff2a2a"/><rect x="0" y="-200" width="40" height="20" fill="#2a5aff"/></g>`);
    const r = html(p, `<rect width="900" height="1600" fill="#ff1a2a" opacity="0"/>`).firstChild, b = html(p, `<rect width="900" height="1600" fill="#2a5aff" opacity="0"/>`).firstChild;
    return { r, b };
  };
  const policeFlash = (o, t0, t1) => { const n = Math.floor((t1 - t0) / .9) + 1; tl.fromTo(o.r, { opacity: 0 }, { opacity: .22, duration: .45, yoyo: true, repeat: n * 2, immediateRender: false }, t0); tl.fromTo(o.b, { opacity: 0 }, { opacity: .2, duration: .45, yoyo: true, repeat: n * 2, immediateRender: false }, t0 + .45); };
  const interro = (p) => {
    bgc(p, '#1c1e22', '#26282c');
    html(p, `<rect x="90" y="300" width="720" height="440" fill="#0a0c10" stroke="#3a3c40" stroke-width="14"/><path d="M110 320 L300 320 L110 520Z" fill="#fff" opacity=".05"/><rect y="1100" width="900" height="500" fill="#121316"/>`);
    const lamp = html(p, `<g transform="translate(450,0)"><g><path d="M0 0 V520" stroke="#111" stroke-width="5"/><path d="M-80 580 L-36 520 H36 L80 580Z" fill="#2a2a2a"/><path d="M-80 580 L-380 1300 H380 L80 580Z" fill="#fff4c8" opacity=".1"/><ellipse cx="0" cy="582" rx="44" ry="8" fill="#fff8d8"/></g></g>`).firstChild.firstChild;
    return { lamp };
  };
  const tableFG = (p, y = 1230) => html(p, `<rect x="-20" y="${y}" width="940" height="420" fill="#3a3a3e" stroke="#1a1a1c" stroke-width="6"/><rect x="-20" y="${y}" width="940" height="22" fill="#4a4a50"/>`);
  const CCF = 'filter:grayscale(1) contrast(1.35) brightness(1.05)';
  const cctvHud = (p, t0, t1) => {
    let lines = ''; for (let y = 0; y < 1600; y += 6) lines += `<path d="M0 ${y} H900" stroke="#000" stroke-opacity=".22" stroke-width="2"/>`;
    html(p, lines + `<text x="50" y="140" font-family="monospace" font-weight="bold" font-size="40" fill="#f0f0f0">CAM 03 · LIVING RM</text><text x="50" y="1330" font-family="monospace" font-size="34" fill="#f0f0f0">11/14/2025</text>`);
    for (let s = 0; s <= Math.ceil(t1 - t0); s++) { const sec = 17 + s; const tx = html(p, `<g opacity="0"><text x="850" y="1330" text-anchor="end" font-family="monospace" font-size="34" fill="#f0f0f0">02:47:${String(sec % 60).padStart(2, '0')}</text></g>`).firstChild; tl.set(tx, { opacity: 1 }, t0 + s).set(tx, { opacity: 0 }, t0 + s + 1); }
    const nz = html(p, `<g opacity=".15">${Array.from({ length: 50 }, () => `<rect x="${rnd(0, 900) | 0}" y="${rnd(0, 1600) | 0}" width="${rnd(2, 50) | 0}" height="2" fill="#fff"/>`).join('')}</g>`).firstChild;
    for (let t = t0; t < t1; t += .1) tl.set(nz, { x: rnd(-300, 300), y: rnd(-400, 400) }, t);
    vign(p, .8);
  };
  const cell = (p) => {
    bgc(p, '#24272a', '#2e3134');
    let b = ''; for (let r = 0; r < 18; r++) for (let c = 0; c < 6; c++) b += `<rect x="${(r % 2 ? -80 : 0) + c * 170}" y="${120 + r * 62}" width="166" height="58" fill="#2e3236" stroke="#1e2124" stroke-width="4"/>`;
    html(p, b + `<rect x="330" y="300" width="240" height="180" fill="#0a1020"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${344 + i * 48}" y="300" width="10" height="180" fill="#3a3e44"/>`).join('')}<path d="M330 480 L570 480 L700 1240 L200 1240Z" fill="#8aa0d0" opacity=".06"/>
      <rect y="1240" width="900" height="360" fill="#16181a"/>
      <rect x="20" y="1000" width="380" height="40" fill="#6a6e74"/><rect x="20" y="1040" width="380" height="140" fill="#3a3e44"/><rect x="20" y="960" width="380" height="50" rx="12" fill="#c8ccd0"/><rect x="20" y="1180" width="16" height="70" fill="#4a4e54"/><rect x="384" y="1180" width="16" height="70" fill="#4a4e54"/>
      <rect x="500" y="1000" width="380" height="40" fill="#6a6e74"/><rect x="500" y="1040" width="380" height="140" fill="#3a3e44"/><rect x="500" y="960" width="380" height="50" rx="12" fill="#c8ccd0"/><rect x="500" y="1180" width="16" height="70" fill="#4a4e54"/><rect x="864" y="1180" width="16" height="70" fill="#4a4e54"/>`);
    const tally = html(p, `<g opacity="0">${Array.from({ length: 6 }, (_, k) => `<g transform="translate(${620 + (k % 3) * 80},${560 + Math.floor(k / 3) * 90})" stroke="#c8c8c0" stroke-width="5" opacity=".6"><path d="M0 0 v60 M14 0 v60 M28 0 v60 M42 0 v60 M-6 50 L50 8"/></g>`).join('')}</g>`).firstChild;
    return { tally };
  };
  const blanketFG = (p, x0, x1, y = 1060) => html(p, `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y - 30} ${x1} ${y} V1240 H${x0}Z" fill="#5a6070"/><path d="M${x0 + 30} ${y + 40} Q${(x0 + x1) / 2} ${y + 70} ${x1 - 30} ${y + 30}" stroke="#3a3e4a" stroke-width="5" fill="none"/>`);
  const peel = (c, t) => { const spots = [[-24, -20, 10], [24, 18, 9], [-10, 32, 7], [28, -24, 7]]; spots.forEach(([x, y, r], i) => { const g = html(c.x.head, `<g><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#2a0505"/><path d="M${x - r * .6} ${y} l${r * .5} ${-r * .3} l${r * .4} ${r * .5}" stroke="#d01a10" stroke-width="2" fill="none"/></g>`).firstChild; tl.fromTo(g, { scale: 0, svgOrigin: `${x} ${y}` }, { scale: 1, svgOrigin: `${x} ${y}`, duration: .6, ease: 'back.out(2)', immediateRender: false }, t + i * .55); const flp = html(c.x.head, `<path d="M${x - r} ${y - r * .3} q${r} ${-r * 1.1} ${r * 2} 0 q${-r * .3} ${-r * .6} ${-r * 2} 0Z" fill="#98a48c" stroke="#5a6450" stroke-width="1.5"/>`).firstChild; tl.fromTo(flp, { opacity: 0, rotation: 0, svgOrigin: `${x} ${y}` }, { opacity: 1, rotation: -40, svgOrigin: `${x} ${y}`, duration: .6, immediateRender: false }, t + i * .55); }); };
  const titleCard2 = (p) => {
    html(p, `<rect width="900" height="1600" fill="#050003"/>`);
    return html(p, `<g opacity="0"><text x="450" y="560" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="58" fill="#e8dcd0">Part 2</text><text x="450" y="720" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="120" fill="#b00a14">THE DEVIL</text><text x="450" y="860" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="120" fill="#b00a14">WEARS</text><text x="450" y="1000" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="120" fill="#b00a14">MY FACE</text>${drips(260, 1000, 380, 6, '#b00a14', 90, false)}</g>`).firstChild;
  };
