
  /* ================= Disneyland After Dark: shared art ================= */
  function bubble(p, text, x, y, key, o = {}) {
    const lines = text.split('\n'), maxc = Math.max(...lines.map(l => l.length));
    let size = Math.round((o.size || 40) * 1.28); size = Math.min(size, Math.floor(776 / (maxc * .5)));
    const lh = size * 1.18, w = Math.min(840, Math.max(230, maxc * size * .5 + 64)), h = 30 + lines.length * lh;
    x = Math.max(w / 2 + 16, Math.min(900 - w / 2 - 16, x));
    const t0 = (o.t ?? L(key)) - .05, d = (o.d ?? D(key)) + .35, bg = o.bg || '#fff', st = o.stroke || '#1b1230';
    const out = html(p, `<g transform="translate(${x},${y})"></g>`).firstChild;
    const txt = lines.map((l, i) => `<text x="0" y="${30 + size * .86 + i * lh}" text-anchor="middle" class="bang" font-size="${size}" fill="${o.fill || '#1b1230'}">${esc(l)}</text>`).join('');
    const tail = o.noTail ? '' : `<path d="M${-w / 2 + 50} ${h - 4} L${-w / 2 + 62} ${h + 54} L${-w / 2 + 118} ${h - 4}Z" fill="${bg}" stroke="${st}" stroke-width="6" stroke-linejoin="round"/>`;
    const fix = o.noTail ? '' : `<path d="M${-w / 2 + 53} ${h - 2} L${-w / 2 + 62} ${h + 44} L${-w / 2 + 115} ${h - 2}Z" fill="${bg}"/>`;
    const g = html(out, `<g opacity="0">${tail}<rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="38" fill="${bg}" stroke="${st}" stroke-width="6"/>${fix}${txt}</g>`).firstChild;
    tl.fromTo(g, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .22, ease: 'back.out(2.4)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t0 + d);
  }
  const face = (c, d, k, t) => tl.set(c.pos.querySelector('.flip'), { scaleX: d * k }, t);
  const KF = 1.624, JF = 1.0976, PF = 1.12 * 1.3;           // flip magnitudes (kevin, julian, 1.3-scale characters)
  const lightsOff = (els, t, d = .5, flick = true) => {
    if (flick) tl.to(els, { keyframes: { opacity: [1, .15, .9, .1, .6, 0] }, duration: d, ease: 'none' }, t); else tl.to(els, { opacity: 0, duration: d }, t);
  };
  const TIARA = '';

  /* ---------- castle (lavender stone, blue & pink roofs) ---------- */
  function castle(p, x, y, s = 1) {
    const id = gid();
    const win = [[-170, -330], [170, -330], [0, -470], [0, -400], [-62, -210], [62, -210], [-170, -240], [170, -240], [-72, -600], [72, -600]].map(([wx, wy]) => `<circle cx="${wx}" cy="${wy}" r="46" fill="url(#${id})"/><rect x="${wx - 9}" y="${wy - 17}" width="18" height="34" rx="9" fill="#ffe28a"/>`).join('');
    const bt = Array.from({ length: 8 }, (_, i) => `<rect x="${-104 + i * 28}" y="-322" width="16" height="24" fill="#cdb9e8" stroke="#8a74b5" stroke-width="3"/>`).join('');
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
      <rect x="-110" y="-300" width="220" height="300" fill="#cdb9e8" stroke="#8a74b5" stroke-width="5"/>${bt}
      <rect x="-210" y="-420" width="80" height="420" fill="#d6c4ee" stroke="#8a74b5" stroke-width="5"/><path d="M-226 -420 L-170 -580 L-114 -420Z" fill="#4a6fd8" stroke="#2b4aa8" stroke-width="5" stroke-linejoin="round"/>
      <rect x="130" y="-420" width="80" height="420" fill="#d6c4ee" stroke="#8a74b5" stroke-width="5"/><path d="M114 -420 L170 -580 L226 -420Z" fill="#4a6fd8" stroke="#2b4aa8" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-56" y="-560" width="112" height="262" fill="#e2d3f4" stroke="#8a74b5" stroke-width="5"/><path d="M-76 -560 L0 -770 L76 -560Z" fill="#e0508f" stroke="#a02d63" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-104" y="-380" width="44" height="90" fill="#d6c4ee" stroke="#8a74b5" stroke-width="4"/><path d="M-112 -380 L-82 -460 L-52 -380Z" fill="#e0508f" stroke="#a02d63" stroke-width="4"/>
      <rect x="60" y="-380" width="44" height="90" fill="#d6c4ee" stroke="#8a74b5" stroke-width="4"/><path d="M52 -380 L82 -460 L112 -380Z" fill="#e0508f" stroke="#a02d63" stroke-width="4"/>
      <path d="M-50 0 V-100 Q0 -170 50 -100 V0Z" fill="#2a1a40"/><line x1="0" y1="-770" x2="0" y2="-850" stroke="#6b5a88" stroke-width="5"/><path class="flag" d="M0 -850 L58 -832 L0 -812Z" fill="#facc15" stroke="#a37f08" stroke-width="3"/>
      <g class="lights">${win}<path d="M-38 0 V-96 Q0 -150 38 -96 V0Z" fill="#ffd27a"/></g></g>`).firstChild;
    const fl = g.querySelector('.flag'); gsap.set(fl, { svgOrigin: '0 -850' });
    tl.fromTo(fl, { skewY: -6 }, { skewY: 6, duration: .9, yoyo: true, repeat: Math.floor(TM.total / .9) - 2, ease: 'sine.inOut', immediateRender: false }, 0);
    return { g, lights: g.querySelector('.lights') };
  }

  /* ---------- main street ---------- */
  function mainStreet(p, o = {}) {
    const night = o.night, lit = o.lit !== false;
    sky3(p, night ? [[0, '#0a0718'], [.5, '#241347'], [1, '#4a2a6a']] : [[0, '#3a1c6e'], [.45, '#e0508f'], [.8, '#ffb35a'], [1, '#ffd98a']]);
    stars(p, night ? 50 : 24, night ? 620 : 380);
    const cs = castle(p, 450, 1090, o.cs || 1.05);
    if (night) gsap.set(cs.lights, { opacity: o.castleLit ?? 0 });
    const st = [['#f2a6c8', '#e0508f'], ['#ffd98a', '#e69a28'], ['#9ad8ff', '#3f8fe0'], ['#c9f0a8', '#4fae3a']];
    let b = '';
    [[-20, 330], [330, 120], [690, 330]].forEach(([bx, bw], bi) => { if (bi === 1) return; for (let i = 0; i < (bi ? 2 : 2); i++) { const x0 = bx + i * 165, [c1, c2] = st[(i + bi * 2) % 4], hh = 280 + (i % 2) * 40; b += `<g><rect x="${x0}" y="${1235 - hh}" width="160" height="${hh}" fill="${c1}" stroke="#5a3a6a" stroke-width="4"/><rect x="${x0 - 6}" y="${1235 - hh - 22}" width="172" height="26" rx="4" fill="${c2}" stroke="#5a3a6a" stroke-width="4"/><path d="M${x0 + 8} 1090 h144 l-12 34 h-120z" fill="${c2}" opacity=".9"/><path d="${Array.from({ length: 6 }, (_, k) => `M${x0 + 8 + k * 24} 1090 l-0 34`).join(' ')}" stroke="#fff" stroke-width="10" opacity=".85"/><rect x="${x0 + 22}" y="${1235 - hh + 36}" width="44" height="54" fill="#2a1a40"/><rect x="${x0 + 94}" y="${1235 - hh + 36}" width="44" height="54" fill="#2a1a40"/><rect x="${x0 + 50}" y="1140" width="62" height="95" fill="#2a1a40"/></g><g class="lights"><rect x="${x0 + 26}" y="${1235 - hh + 40}" width="36" height="46" fill="#ffe28a"/><rect x="${x0 + 98}" y="${1235 - hh + 40}" width="36" height="46" fill="#ffe28a"/><rect x="${x0 + 54}" y="1144" width="54" height="86" fill="#ffd27a" opacity=".85"/></g>`; } });
    const bg = html(p, b);
    const lt = [...bg.querySelectorAll('.lights')];
    html(p, `<rect y="1235" width="900" height="365" fill="${night ? '#2a2342' : '#6a5a7a'}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${1250 + i * 42} H900" stroke="${night ? '#1c1730' : '#54466a'}" stroke-width="3"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 70 - 30} 1235 L${i * 160 - 330} 1600" stroke="${night ? '#1c1730' : '#54466a'}" stroke-width="3"/>`).join('')}`);
    [150, 750].forEach(x => {
      html(p, `<g transform="translate(${x},1240)"><rect x="-8" y="-300" width="16" height="300" fill="#2a2342"/><rect x="-18" y="-312" width="36" height="14" rx="4" fill="#2a2342"/><path d="M-22 -312 q22 -50 44 0Z" fill="#2a2342"/></g>`);
      const lg = html(p, `<g class="lights" transform="translate(${x},1240)"><circle cy="-340" r="70" fill="url(#glowY)"/><circle cy="-340" r="14" fill="#fff6c0"/></g>`).firstChild; lt.push(lg);
    });
    const cols = ['#ff5a8a', '#ffd23f', '#5ac8ff', '#9be58f', '#c77dff'];
    let bulbs = '';
    for (let k = 0; k < 2; k++) for (let i = 0; i <= 16; i++) { const t = i / 16, bx = k * 450 + t * 450, by = 430 + 90 * Math.sin(Math.PI * t) * .9; bulbs += `<circle cx="${bx}" cy="${by}" r="9" fill="${cols[(i + k) % 5]}"/><circle cx="${bx}" cy="${by}" r="20" fill="${cols[(i + k) % 5]}" opacity=".3"/>`; }
    const sl = html(p, `<g class="lights"><path d="M0 430 Q225 520 450 430 Q675 520 900 430" stroke="#2a2342" stroke-width="4" fill="none"/>${bulbs}</g>`).firstChild; lt.push(sl);
    if (!lit) gsap.set(lt, { opacity: 0 });
    return { lights: lt, castle: cs };
  }

  /* ---------- zombie silhouettes ---------- */
  function zsil(p, x, y, s = 1, col = '#1d1230', dir = 1) {
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s * dir},${s})"><ellipse cy="-4" rx="34" ry="9" fill="#000" opacity=".3"/><g class="zs"><rect x="-26" y="-60" width="18" height="60" rx="8" fill="${col}"/><rect x="8" y="-60" width="18" height="60" rx="8" fill="${col}"/><rect x="-22" y="-150" width="44" height="100" rx="16" fill="${col}"/><rect x="12" y="-138" width="70" height="15" rx="7" fill="${col}"/><rect x="-60" y="-132" width="62" height="15" rx="7" fill="${col}"/><circle cy="-176" r="28" fill="${col}"/><circle cx="-10" cy="-180" r="5" fill="#9bff7a"/><circle cx="10" cy="-180" r="5" fill="#9bff7a"/></g></g>`).firstChild;
    return g;
  }
  function crowd(p, list, t0, d, dx = 160) {
    list.forEach(([x, y, s, col, dir], i) => {
      const g = zsil(p, x, y, s, col, dir), z = g.querySelector('.zs'); gsap.set(z, { svgOrigin: '0 0' });
      tl.fromTo(g, { x }, { x: x + dx * (.7 + (i % 3) * .2), duration: d, ease: 'none', immediateRender: false }, t0);
      const r = .34 + (i % 4) * .05;
      tl.fromTo(z, { rotation: -3, y: 0 }, { rotation: 5, y: -6, duration: r, yoyo: true, repeat: Math.max(1, Math.floor(d / r)), ease: 'sine.inOut', immediateRender: false }, t0);
    });
  }

  /* ---------- parade float ---------- */
  function floatCar(p, x, y, s = 1) {
    const id = gid();
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="fc"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff2a0"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient></defs>
      <rect x="-230" y="-120" width="460" height="64" rx="10" fill="#7a2fd6" stroke="#3b1266" stroke-width="6"/><path d="M-230 -88 h460" stroke="#ffd23f" stroke-width="6" stroke-dasharray="14 12"/>
      <path d="M-120 -120 L-90 -380 L-40 -250 L0 -420 L40 -250 L90 -380 L120 -120Z" fill="#ffd23f" stroke="#a37f08" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="-30" cy="-250" r="12" fill="#222"/><circle cx="30" cy="-250" r="12" fill="#222"/><path d="M-36 -210 Q0 -176 36 -210" stroke="#222" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="-60" cy="-224" r="14" fill="#ff8aa0" opacity=".7"/><circle cx="60" cy="-224" r="14" fill="#ff8aa0" opacity=".7"/>
      <path d="M-230 -150 q50 60 100 0 q50 60 100 0 q50 60 100 0 q50 60 100 0 q50 60 90 0" stroke="#ff5a8a" stroke-width="6" fill="none"/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${-220 + i * 55}" cy="-124" r="8" fill="${i % 3 == 1 ? '#222' : ['#ff5a8a', '#5ac8ff', '#9be58f'][i % 3]}"/>`).join('')}
      <circle class="wh" cx="-150" cy="-30" r="40" fill="#222" stroke="#555" stroke-width="6"/><circle class="wh" cx="150" cy="-30" r="40" fill="#222" stroke="#555" stroke-width="6"/></g></g>`).firstChild;
    g.querySelectorAll('.wh').forEach(w => { w.insertAdjacentHTML('afterend', `<g transform="translate(${w.getAttribute('cx')},${w.getAttribute('cy')})"><g class="sp"><path d="M-30 0 H30 M0 -30 V30 M-21 -21 L21 21 M-21 21 L21 -21" stroke="#aaa" stroke-width="4"/></g></g>`); });
    const wheels = [...g.querySelectorAll('.sp')]; wheels.forEach(w => gsap.set(w, { svgOrigin: '0 0' }));
    return { g, wheels, body: g.querySelector('.fc') };
  }

  /* ---------- boat ride (pirate cave) ---------- */
  function pirateCave(p, S, T) {
    sky3(p, [[0, '#06141c'], [.5, '#0f3a44'], [1, '#12505a']]);
    html(p, `<path d="M0 0 H900 V260 Q820 360 760 230 Q700 400 620 250 Q540 420 450 260 Q360 420 290 250 Q220 400 140 240 Q70 340 0 280Z" fill="#05090d"/>${[80, 230, 400, 560, 700, 840].map((x, i) => `<path d="M${x - 24} 250 L${x} ${350 + (i % 3) * 50} L${x + 24} 250Z" fill="#07101a"/>`).join('')}`);
    html(p, `<path d="M0 700 Q120 560 240 640 Q330 440 450 560 Q560 440 680 620 Q790 520 900 650 V1220 H0Z" fill="#0b2a34"/><path d="M0 860 Q150 760 300 840 Q450 700 600 830 Q760 740 900 850 V1230 H0Z" fill="#081d26"/>`);
    glowDot(p, 700, 520, 300, '#ffd27a', .35);
    html(p, `<g transform="translate(110,820)"><rect x="-50" y="-10" width="100" height="260" fill="#3a2414"/><path d="M-80 -10 H80 L60 -60 H-60Z" fill="#2a1a0e"/><rect x="-30" y="40" width="60" height="90" fill="#5ac8ff" opacity=".35"/></g>`);
    // skull-and-crossbones sign
    html(p, `<g transform="translate(450,720)"><circle r="74" fill="#e9e3cf" stroke="#9a8f6a" stroke-width="5"/><circle cx="-26" cy="-8" r="18" fill="#12220f"/><circle cx="26" cy="-8" r="18" fill="#12220f"/><path d="M-10 22 L0 6 L10 22Z" fill="#12220f"/><rect x="-40" y="42" width="80" height="26" rx="4" fill="#e9e3cf"/><path d="M-26 42 v26 M-9 42 v26 M9 42 v26 M26 42 v26" stroke="#12220f" stroke-width="4"/><path d="M-120 100 L120 -70 M-120 -70 L120 100" stroke="#cbbf98" stroke-width="16" stroke-linecap="round" opacity=".5"/></g>`);
    [[220, 520], [680, 540], [450, 420]].forEach(([x, y], i) => {
      const l = html(p, `<g transform="translate(${x},${y})"><g class="sw"><line y1="-140" y2="0" stroke="#333" stroke-width="4"/><circle r="64" fill="url(#glowO)" opacity=".8"/><rect x="-14" y="-18" width="28" height="36" rx="8" fill="#ffd27a" stroke="#6b4420" stroke-width="4"/></g></g>`).firstChild.firstChild;
      gsap.set(l, { svgOrigin: '0 -140' }); tl.fromTo(l, { rotation: -6 }, { rotation: 6, duration: 1.9 + i * .3, yoyo: true, repeat: Math.floor(T / (1.9 + i * .3)), ease: 'sine.inOut', immediateRender: false }, S);
    });
    // water
    html(p, `<rect y="1210" width="900" height="400" fill="#0b3a48"/>`);
    for (let k = 0; k < 4; k++) { const w = html(p, `<path d="M-120 ${1250 + k * 70} q60 -26 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" stroke="${k % 2 ? '#2c8aa0' : '#4fb6c8'}" stroke-width="6" fill="none" opacity=".6"/>`).firstChild; tl.fromTo(w, { x: 0 }, { x: 120, duration: 2.2 + k * .4, ease: 'none', repeat: Math.floor(T / (2.2 + k * .4)), immediateRender: false }, S); }
    smoke(p, 450, 1260, S, 6, 2.2, 5, '#8fd0d8', .18);
  }
  function boat(p, x, y, s = 1) {
    const bc = html(p, '');
    gsap.set(bc, { x, y });
    html(bc, `<g transform="scale(${s})"><path d="M-210 -10 Q-232 -92 -186 -120 L186 -120 Q232 -92 210 -10 Q0 60 -210 -10Z" fill="#7a4a24" stroke="#3a2412" stroke-width="6"/><path d="M-196 -60 Q0 -10 196 -60" stroke="#5a3a1c" stroke-width="6" fill="none"/><rect x="-120" y="-130" width="240" height="14" fill="#5a3a1c"/><line x1="-190" y1="-120" x2="-190" y2="-190" stroke="#3a2412" stroke-width="7"/><circle cx="-190" cy="-198" r="30" fill="url(#glowO)"/><rect x="-198" y="-212" width="16" height="26" rx="6" fill="#ffd27a"/></g>`);
    return bc;
  }
  function boatFront(bc, s = 1) {
    html(bc, `<g transform="scale(${s})"><path d="M-206 -24 Q-226 -96 -184 -112 L184 -112 Q226 -96 206 -24 Q0 40 -206 -24Z" fill="#8a5a2e" stroke="#3a2412" stroke-width="6" opacity="1"/><path d="M-196 -70 Q0 -20 196 -70" stroke="#5a3a1c" stroke-width="6" fill="none"/><path d="M-150 -92 H150" stroke="#6a4420" stroke-width="5"/></g>`);
  }
  const PHAT = '<g transform="translate(0,-52)"><circle cx="-34" cy="-16" r="20" fill="#2a1a2e"/><circle cx="34" cy="-16" r="20" fill="#2a1a2e"/><path d="M-44 6 Q0 -40 44 6Z" fill="#2a1a2e" stroke="#12081a" stroke-width="3"/><path d="M-44 6 Q0 18 44 6" stroke="#ff4d6d" stroke-width="7" fill="none"/></g>';
  function pirateCrew() {
    const hairP2 = (c) => `<path d="M-48 -4 Q-56 -52 0 -54 Q56 -52 48 -4 Q28 -28 0 -22 Q-28 -30 -48 -4Z" fill="${c}"/>`;
    const hat = '<path d="M-56 -26 Q-40 -86 0 -84 Q40 -86 56 -26 Q0 -44 -56 -26Z" fill="#1d1230" stroke="#0b0614" stroke-width="3"/><path d="M-60 -30 Q0 -14 60 -30 L56 -22 Q0 -6 -56 -22Z" fill="#2c1d4a"/><circle cx="0" cy="-56" r="9" fill="#e9e3cf"/><path d="M-6 -62 L6 -50 M6 -62 L-6 -50" stroke="#1d1230" stroke-width="3"/>';
    CAST.zPirate = zomb('#8fd0a0', '#7a1d1d', '#2a2a3a', hairP2('#2a1a10') + hat, { band: 0, stitch: false, bx: '<path d="M-29 -100 L29 -50 M29 -100 L-29 -50" stroke="#e9e3cf" stroke-width="6" opacity=".7"/>' });
    CAST.zPirate2 = zomb('#a8d890', '#1d4ed8', '#3a2a1a', hairP2('#5b3a1a') + hat.replace(/#1d1230/g, '#4a1d1d').replace(/#0b0614/g, '#2a0a0a'), { band: 0, bx: '<rect x="-29" y="-62" width="58" height="12" fill="#e9e3cf" opacity=".5"/>' });
  }
  /* ---------- haunted hall ---------- */
  function portrait(p, x, y, s, kind, S, T) {
    const cols = [['#c9a06a', '#8a5a2a'], ['#9ad8c8', '#5a8a7a'], ['#d8a8e8', '#8a5a9a']][kind % 3];
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="pf"><rect x="-70" y="-100" width="140" height="190" rx="8" fill="#4a2a14" stroke="#2a140a" stroke-width="8"/><rect x="-56" y="-86" width="112" height="162" fill="#1a1230"/><ellipse cx="0" cy="-10" rx="40" ry="50" fill="${cols[0]}"/><path d="M-60 76 Q-40 14 0 20 Q40 14 60 76Z" fill="${cols[1]}"/><path d="M-44 -34 Q0 -92 44 -34 Q0 -50 -44 -34Z" fill="#2a1a10"/>
      <g class="ey"><circle cx="-16" cy="-12" r="9" fill="#fff"/><circle cx="16" cy="-12" r="9" fill="#fff"/><circle class="pp" cx="-16" cy="-12" r="4.5" fill="#111"/><circle class="pp" cx="16" cy="-12" r="4.5" fill="#111"/></g><path d="M-14 22 Q0 30 14 22" stroke="#4a1a1a" stroke-width="4" fill="none"/></g></g>`).firstChild;
    const pf = g.querySelector('.pf'); gsap.set(pf, { svgOrigin: '0 -100' });
    tl.fromTo(pf, { rotation: -2 }, { rotation: 2, duration: 1.1 + kind * .2, yoyo: true, repeat: Math.floor(T / (1.1 + kind * .2)), ease: 'sine.inOut', immediateRender: false }, S);
    const pp = g.querySelectorAll('.pp'); tl.fromTo(pp, { x: -3 }, { x: 4, duration: .7 + kind * .12, yoyo: true, repeat: Math.floor(T / (.7 + kind * .12)), ease: 'sine.inOut', immediateRender: false }, S);
    return g;
  }
  function chandelier(p, x, y, T, S) {
    const g = html(p, `<g transform="translate(${x},${y})"><g class="ch"><line y1="-300" y2="0" stroke="#6b5a88" stroke-width="5"/><path d="M-90 0 Q0 60 90 0 Q0 24 -90 0Z" fill="#c9a06a" stroke="#6b4a1a" stroke-width="4"/>${[-80, -40, 0, 40, 80].map(i => `<rect x="${i - 5}" y="-34" width="10" height="34" fill="#f4ecd8"/><path d="M${i} -36 q-8 -14 0 -26 q8 12 0 26" fill="#ffb347"/>`).join('')}<circle cy="-20" r="110" fill="url(#glowO)" opacity=".5"/></g></g>`).firstChild.firstChild;
    gsap.set(g, { svgOrigin: '0 -300' }); tl.fromTo(g, { rotation: -4 }, { rotation: 4, duration: 1.8, yoyo: true, repeat: Math.floor(T / 1.8), ease: 'sine.inOut', immediateRender: false }, S);
  }
  const shadowFig = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})" opacity="0"><path d="M-70 0 Q-90 -260 -30 -420 Q0 -470 30 -420 Q90 -260 70 0 Q30 -30 0 0 Q-30 -30 -70 0Z" fill="#05030a" opacity=".92"/><path d="M60 -250 Q140 -230 170 -180 L150 -170 Q120 -200 56 -210Z M-60 -250 Q-140 -230 -170 -180 L-150 -170 Q-120 -200 -56 -210Z" fill="#05030a" opacity=".92"/><ellipse cx="-16" cy="-350" rx="9" ry="14" fill="#e9fff2"/><ellipse cx="16" cy="-350" rx="9" ry="14" fill="#e9fff2"/><circle cy="-350" r="90" fill="url(#glowG)" opacity=".5"/></g>`).firstChild;

  /* ---------- tomorrowland & coaster ---------- */
  function tomorrowBG(p, S, T) {
    sky3(p, [[0, '#04040f'], [.5, '#0d1236'], [1, '#2a1a5a']]); stars(p, 70, 700);
    glowDot(p, 450, 820, 420, '#41d6ff', .35);
    let b = '';
    for (let i = 0; i < 11; i++) { const x = i * 85 - 20, h = 220 + ((i * 97) % 240); b += `<rect x="${x}" y="${1180 - h}" width="76" height="${h}" fill="#10163a" stroke="#2a3a8a" stroke-width="3"/>`; for (let k = 0; k < 5; k++) b += `<rect x="${x + 10}" y="${1180 - h + 20 + k * 38}" width="14" height="18" fill="${(i + k) % 3 ? '#41d6ff' : '#ff5ad8'}" opacity=".8"/><rect x="${x + 44}" y="${1180 - h + 20 + k * 38}" width="14" height="18" fill="${(i + k) % 2 ? '#41d6ff' : '#ffd23f'}" opacity=".7"/>`; }
    html(p, b);
    html(p, `<g transform="translate(450,1180)"><path d="M-26 0 L-14 -520 L0 -640 L14 -520 L26 0Z" fill="#e6ecf5" stroke="#8aa0c8" stroke-width="5"/><ellipse cy="-400" rx="110" ry="22" fill="none" stroke="#41d6ff" stroke-width="8"/><ellipse cy="-300" rx="80" ry="16" fill="none" stroke="#ff5ad8" stroke-width="7"/><circle cy="-650" r="14" fill="#41d6ff"/></g>`);
    html(p, `<path d="M0 1010 H900" stroke="#41d6ff" stroke-width="8" opacity=".7"/><path d="M0 1040 H900" stroke="#2a3a8a" stroke-width="10"/>`);
    html(p, `<rect y="1235" width="900" height="365" fill="#171a3c"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${1250 + i * 46} H900" stroke="#2a3a8a" stroke-width="3" opacity=".7"/>`).join('')}`);
    html(p, `<g transform="translate(720,1235)"><path d="M-170 0 Q-170 -260 0 -320 Q170 -260 170 0Z" fill="#f2f6ff" stroke="#8aa0c8" stroke-width="6"/><path d="M-120 0 Q-120 -190 0 -240" stroke="#c9d6f5" stroke-width="6" fill="none"/><rect x="-88" y="-170" width="176" height="64" rx="12" fill="#10163a" stroke="#41d6ff" stroke-width="6"/><text y="-124" text-anchor="middle" class="orb" font-size="30" fill="#41d6ff" font-weight="900">COSMIC RIDE</text><path d="M-46 0 V-90 Q0 -130 46 -90 V0Z" fill="#0a0d22"/><circle cy="-200" r="110" fill="url(#glowC)" opacity=".4"/></g>`);
    for (let i = 0; i < 14; i++) { const c = html(p, `<circle r="3.4" fill="#fff" opacity="0"/>`).firstChild, d = rnd(2, 4); tl.fromTo(c, { x: rnd(0, 900), y: rnd(50, 800), opacity: 0 }, { keyframes: { opacity: [0, 1, 0] }, y: '+=60', duration: d, repeat: Math.floor(T / d) - 1, ease: 'none', immediateRender: false }, S + rnd(0, d)); }
  }
  function rocketCar(p, x, y, s = 1) {
    const bc = html(p, ''); gsap.set(bc, { x, y });
    html(bc, `<g transform="scale(${s})"><path d="M-170 -30 Q-190 -120 -120 -150 L70 -150 Q200 -120 230 -60 Q200 -20 160 -10 L-150 -10Z" fill="#e8394a" stroke="#7a1520" stroke-width="6" stroke-linejoin="round"/><path d="M-170 -30 L-230 -70 L-230 20 L-170 0Z" fill="#c9d6f5" stroke="#6b7ba8" stroke-width="5"/><path d="M-130 -150 L-120 -230 L-80 -150Z" fill="#c9d6f5" stroke="#6b7ba8" stroke-width="5"/><path d="M-110 -50 H190" stroke="#fff" stroke-width="8" opacity=".6"/><circle cx="-170" cy="-10" r="40" fill="url(#glowO)" opacity=".8"/></g>`);
    return bc;
  }
  function rocketFront(bc, s = 1) { html(bc, `<g transform="scale(${s})"><path d="M-120 -90 Q-130 -150 -70 -150 L80 -150 Q140 -140 150 -90Z" fill="#e8394a" stroke="#7a1520" stroke-width="6" opacity="0"/><rect x="-140" y="-92" width="300" height="82" rx="26" fill="#d12b3c" stroke="#7a1520" stroke-width="6"/><rect x="-124" y="-76" width="268" height="12" rx="6" fill="#fff" opacity=".65"/></g>`); }
  function tunnelBG(p, S, T) {
    html(p, `<rect width="900" height="1600" fill="#02010a"/>`);
    const vx = 450, vy = 760;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; html(p, `<line x1="${vx}" y1="${vy}" x2="${vx + Math.cos(a) * 1200}" y2="${vy + Math.sin(a) * 1200}" stroke="#2a1a6a" stroke-width="3" opacity=".35"/>`); }
    for (let k = 0; k < 9; k++) { const r = html(p, `<ellipse cx="${vx}" cy="${vy}" rx="40" ry="60" fill="none" stroke="#41d6ff" stroke-width="5" opacity="0"/>`).firstChild; tl.fromTo(r, { scale: .2, opacity: .8 }, { scale: 9, opacity: 0, duration: 2.4, repeat: Math.floor(T / 2.4), ease: 'power2.in', immediateRender: false }, S + k * .27); }
    html(p, `<path d="M0 1600 L${vx - 40} ${vy + 60} L${vx + 40} ${vy + 60} L900 1600Z" fill="#0a0a22" opacity=".9"/><path d="M120 1600 L${vx - 12} ${vy + 60} M780 1600 L${vx + 12} ${vy + 60}" stroke="#8aa0c8" stroke-width="10"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${200 + i * 0} ${1500 - i * 80} H${700}" stroke="#3a4a8a" stroke-width="5" opacity="0"/>`).join('')}`);
  }
  function eyesFly(p, S, n, T, hue = '#9bff7a') {
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, g = html(p, `<g opacity="0"><circle cx="-14" r="9" fill="${hue}"/><circle cx="14" r="9" fill="${hue}"/><circle cx="-14" r="22" fill="${hue}" opacity=".3"/><circle cx="14" r="22" fill="${hue}" opacity=".3"/></g>`).firstChild, d = rnd(1.3, 2.0), t0 = S + rnd(0, T - 2);
      tl.fromTo(g, { x: 450 + side * 40, y: 740, scale: .15, opacity: 0 }, { x: 450 + side * rnd(260, 520), y: rnd(900, 1200), scale: 2.8, keyframes: { opacity: [0, 1, 1, 0] }, duration: d, ease: 'power2.in', immediateRender: false }, t0);
    }
  }

  /* ---------- crystal, fireworks, gate ---------- */
  function crystal(p, x, y, s = 1) {
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><circle class="cg" cy="-70" r="150" fill="url(#glowR)" opacity=".0"/><g class="cr"><path d="M-70 0 L-40 -110 L-10 -50 L10 -170 L40 -80 L70 0Z" fill="#3a0f66" stroke="#9b5de5" stroke-width="5" stroke-linejoin="round"/><path d="M-10 -50 L10 -170 L40 -80Z" fill="#6a2fd6" opacity=".9"/><path d="M-40 -110 L-10 -50 L-70 0Z" fill="#1d0a38" opacity=".8"/><g class="crack" opacity="0"><path d="M10 -170 L4 -110 L18 -70 L2 -30 L10 0" stroke="#fff" stroke-width="6" fill="none"/></g></g>${Array.from({ length: 6 }, (_, i) => `<path class="tn" d="M0 -80 q${(i - 2.5) * 60} -${70 + i * 20} ${(i - 2.5) * 110} ${60 - i * 6}" stroke="#06020e" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}</g>`).firstChild;
    return g;
  }
  function ringPulse(p, x, y, t0, n, per, T, col = '#9b5de5', mx = 6) {
    for (let i = 0; i < n; i++) { const r = html(p, `<ellipse cx="${x}" cy="${y}" rx="60" ry="40" fill="none" stroke="${col}" stroke-width="10" opacity="0"/>`).firstChild; tl.fromTo(r, { scale: .3, opacity: .9 }, { scale: mx, opacity: 0, duration: per * 1.6, ease: 'power2.out', immediateRender: false }, t0 + i * per); }
  }
  function firework(p, x, y, t, col, big = 1) {
    const g = html(p, `<g transform="translate(${x},${y})"><g class="fw" opacity="0"><circle r="${60 * big}" fill="${col}" opacity=".25"/>${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 360; return `<line x1="${34 * big}" y1="0" x2="${(88 + (i % 2) * 28) * big}" y2="0" stroke="${col}" stroke-width="6" stroke-linecap="round" transform="rotate(${a})"/>`; }).join('')}</g></g>`).firstChild.firstChild;
    tl.fromTo(g, { scale: .15, opacity: 1 }, { scale: 1.4, keyframes: { opacity: [1, 1, 0] }, duration: 1.1, ease: 'power2.out', immediateRender: false }, t);
  }
  function entrance(p, x, y) {
    const wrap = html(p, `<g transform="translate(${x},${y})"><rect x="-90" y="-420" width="70" height="420" fill="#d6c4ee" stroke="#8a74b5" stroke-width="6"/><rect x="170" y="-420" width="70" height="420" fill="#d6c4ee" stroke="#8a74b5" stroke-width="6"/><path d="M-110 -420 H260 V-470 H-110Z" fill="#cdb9e8" stroke="#8a74b5" stroke-width="6"/><rect x="-70" y="-500" width="290" height="70" rx="12" fill="#2a1a40" stroke="#ffd23f" stroke-width="6"/><text x="75" y="-450" text-anchor="middle" class="bang" font-size="44" fill="#ffd23f">THE EXIT</text><circle cx="-55" cy="-440" r="16" fill="#ffd23f"/><circle cx="205" cy="-440" r="16" fill="#ffd23f"/></g>`).firstChild;
    const mkLeaf = (ox, dir) => { const g = html(wrap, `<g transform="translate(${ox},0)"><g class="lf"><rect x="${dir > 0 ? 0 : -90}" y="-400" width="90" height="400" fill="none" stroke="#2a2342" stroke-width="8"/>${Array.from({ length: 6 }, (_, i) => `<line x1="${dir > 0 ? i * 15 : -i * 15}" y1="-400" x2="${dir > 0 ? i * 15 : -i * 15}" y2="0" stroke="#2a2342" stroke-width="6"/>`).join('')}<path d="M0 -300 H${dir * 90} M0 -150 H${dir * 90}" stroke="#2a2342" stroke-width="6"/></g></g>`).firstChild.firstChild; gsap.set(g, { scaleX: .08, svgOrigin: '0 0' }); return g; };
    return { l: mkLeaf(-20, 1), r: mkLeaf(170, -1), wrap };
  }

  /* ---------- bedroom ---------- */
  const MOUSE = '<g class="mouse"><ellipse cy="-6" rx="46" ry="10" fill="#000" opacity=".3"/><rect x="-30" y="-110" width="60" height="100" rx="22" fill="#3a3a5a"/><ellipse cy="-60" rx="22" ry="38" fill="#e9dcc2"/><rect x="-26" y="-14" width="22" height="22" rx="8" fill="#e8394a"/><rect x="4" y="-14" width="22" height="22" rx="8" fill="#e8394a"/><g class="mh"><circle cx="-38" cy="-170" r="26" fill="#2a2a44"/><circle cx="38" cy="-170" r="26" fill="#2a2a44"/><circle cx="-38" cy="-170" r="15" fill="#d9a0b4" opacity=".8"/><circle cx="38" cy="-170" r="15" fill="#d9a0b4" opacity=".8"/><circle cy="-140" r="52" fill="#3a3a5a"/><ellipse cy="-128" rx="32" ry="30" fill="#e9dcc2"/><circle cy="-142" r="9" fill="#222"/><circle class="ey" cx="-18" cy="-158" r="9" fill="#2a2a44"/><circle class="ey" cx="18" cy="-158" r="9" fill="#2a2a44"/><circle class="eg" cx="-18" cy="-158" r="22" fill="#b66bff" opacity="0"/><circle class="eg" cx="18" cy="-158" r="22" fill="#b66bff" opacity="0"/><path d="M-18 -112 Q0 -98 18 -112" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/></g><g class="finger" transform="translate(30,-94)"><g class="fa"><line x1="0" y1="0" x2="14" y2="36" stroke="#3a3a5a" stroke-width="16" stroke-linecap="round"/><circle cx="16" cy="40" r="12" fill="#f4f4f4"/><rect x="12" y="14" width="9" height="30" rx="4" fill="#f4f4f4"/></g></g><g transform="translate(-30,-94)"><line x1="0" y1="0" x2="-14" y2="40" stroke="#3a3a5a" stroke-width="16" stroke-linecap="round"/><circle cx="-16" cy="44" r="12" fill="#f4f4f4"/></g></g>';
  function sleeper(p, x, y, skin, hair, blanket, s = 1, kind = 'k') {
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="sl"><ellipse cx="-40" cy="-10" rx="100" ry="34" fill="#f4f1ff" stroke="#c9c2e8" stroke-width="4"/><circle cx="-30" cy="-34" r="52" fill="${skin}"/>${kind === 'k' ? '<path d="M-82 -40 Q-80 -92 -30 -92 Q20 -92 22 -40 Q-10 -62 -50 -54 Q-70 -50 -82 -40Z" fill="#6a3b1e"/>' : '<path d="M-82 -38 Q-80 -86 -30 -86 Q20 -86 22 -38 Q4 -60 -30 -60 Q-66 -60 -82 -38Z" fill="#c9a06a"/>'}<g class="cl"><path d="M-54 -36 q10 8 20 0 M-14 -36 q10 8 20 0" stroke="#3a2a22" stroke-width="4" fill="none" stroke-linecap="round"/></g><g class="op" opacity="0"><circle cx="-44" cy="-36" r="8" fill="#fff"/><circle cx="-6" cy="-36" r="8" fill="#fff"/><circle cx="-43" cy="-35" r="4" fill="#111"/><circle cx="-5" cy="-35" r="4" fill="#111"/><ellipse class="mo" cx="-25" cy="-12" rx="8" ry="10" fill="#3a0f1c" opacity="0"/></g><circle cx="-60" cy="-18" r="9" fill="#ff8aa0" opacity=".5"/>
      <path d="M-10 -10 Q60 -50 170 -10 L170 40 L-10 40Z" fill="${blanket}" stroke="#00000033" stroke-width="4"/><path d="M30 -10 v50 M80 -14 v54 M130 -10 v50" stroke="#ffffff55" stroke-width="5"/></g></g>`).firstChild;
    return g;
  }

  const zoomTo = (g, t, d, s0, s1, ox, oy, ease = 'power2.inOut') => tl.fromTo(g, { scale: s0, svgOrigin: `${ox} ${oy}` }, { scale: s1, svgOrigin: `${ox} ${oy}`, duration: d, ease, immediateRender: false }, t);
