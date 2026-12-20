  /* ===================== NO ONE SLEEPS HERE — Revolution of the Dead 2 ===================== */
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
  const SLV = { clerk: '#4e4862', clerkI: '#4e4862', clerkB: '#4e4862', clerkC: '#4e4862', valois: '#5a1a24', comm: '#2c48a0', margot: '#a04040', woman: '#62744a', sold: '#2c52b0' };
  const _mk = mk; mk = (n, ...a) => { const c = _mk(n, ...a); const col = SLV[n]; if (col) [c.armL, c.armR].forEach(ar => { if (!ar) return; const ls = ar.querySelectorAll('line'); if (ls[0]) ls[0].setAttribute('stroke', col); if (ls[1]) { ls[1].setAttribute('stroke', col); ls[1].setAttribute('stroke-width', '15'); } }); return c; };


  /* ---------- part 2 cast + gore helpers ---------- */
  const RED = '#a8101a', DRED = '#5a060c';
  const VEIN = '<path d="M-30 -96 q-6 20 2 40 M26 -100 q4 18 -2 34" stroke="#9a0f16" stroke-width="8" fill="none"/><path d="M-6 -112 q-4 12 4 22 q-6 8 2 18 M8 -108 q6 10 0 20 M-22 -100 q-8 8 -4 18" stroke="#14101e" stroke-width="3.5" fill="none"/>';
  CAST.clerkB = { ...CAST.clerkI, bodyExtra: CAST.clerkI.bodyExtra + VEIN, face: '<path d="M-20 -4 q8 10 4 22 M18 -8 q-6 12 -2 24 M-30 8 q4 6 10 4" stroke="#14101e" stroke-width="2.5" fill="none" opacity=".8"/>' };
  CAST.clerkC = { ...CAST.clerkB, face: CAST.clerkB.face + '<path d="M-34 -10 q10 10 6 26 M30 -14 q-8 14 -4 30 M-8 -22 q4 8 0 16 M10 -20 q-4 10 2 18" stroke="#14101e" stroke-width="3" fill="none"/>', eyes: '<g><circle cx="-16" cy="5" r="9" fill="#d8ff6a" opacity=".3"/><circle cx="16" cy="5" r="9" fill="#d8ff6a" opacity=".3"/><circle cx="-16" cy="5" r="5" fill="#f4ffc0"/><circle cx="16" cy="5" r="5" fill="#f4ffc0"/></g>' };
  CAST.valois = person('#e8c8aa', '#5a1a24', '#f0ece0', '#111', hairP('#cfcac0', '<circle cx="-46" cy="0" r="12" fill="#cfcac0"/><circle cx="46" cy="0" r="12" fill="#cfcac0"/>'), { bx: '<path d="M-30 -112 L30 -60" stroke="#1d3f8f" stroke-width="12"/><path d="M-30 -102 L30 -50" stroke="#fff" stroke-width="10"/><path d="M-30 -92 L30 -40" stroke="#c81e1e" stroke-width="10"/>', face: '<path d="M-24 -6 l14 4 M24 -6 l-14 4" stroke="#3a2a22" stroke-width="4"/>' });
  const drops = (p, x, y, t, n = 16, pw = 1) => { for (let i = 0; i < n; i++) { const e = html(p, `<circle r="${rnd(3, 9).toFixed(1)}" fill="${RED}"/>`).firstChild, dx = rnd(-230, 230) * pw, up = rnd(80, 280) * pw, fall = rnd(80, 240), dd = rnd(.5, .9); tl.set(e, { x, y, opacity: 0 }, 0); tl.set(e, { opacity: 1 }, t); tl.to(e, { keyframes: { x: [x, x + dx * .5, x + dx], y: [y, y - up, y + fall] }, duration: dd, ease: 'none' }, t); tl.set(e, { opacity: 0 }, t + dd + .05); } };
  const splat = (p, x, y, t, s = 1, col = RED) => { const b = html(p, `<g opacity="0"><g transform="translate(${x},${y}) scale(${s})"><path d="M0 -40 Q30 -60 46 -20 Q80 -10 52 20 Q60 60 20 50 Q0 80 -22 52 Q-66 56 -50 18 Q-84 -8 -44 -22 Q-40 -58 0 -40Z" fill="${col}"/><circle cx="70" cy="-50" r="9" fill="${col}"/><circle cx="-76" cy="40" r="7" fill="${col}"/><circle cx="14" cy="92" r="8" fill="${col}"/><path d="M-10 40 v70 M20 40 v40" stroke="${col}" stroke-width="9" stroke-linecap="round"/></g></g>`).firstChild; tl.set(b, { opacity: 0 }, 0); tl.fromTo(b, { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .18, ease: 'back.out(2)', transformOrigin: '50% 50%', immediateRender: false }, t); return b; };
  const flyHead = (p, x, y, t, dir, floorY) => { const h = html(p, `<g opacity="0"><g class="hr"><circle r="38" fill="#9aa89a" stroke="#4a5a4a" stroke-width="4"/><path d="M-36 -8 Q-34 -44 0 -44 Q34 -44 36 -8 Q18 -24 0 -22 Q-18 -24 -36 -8Z" fill="#3a3a3a"/><circle cx="-14" cy="2" r="8" fill="#d8ff6a" opacity=".4"/><circle cx="14" cy="2" r="8" fill="#d8ff6a" opacity=".4"/><circle cx="-14" cy="2" r="4" fill="#f4ffc0"/><circle cx="14" cy="2" r="4" fill="#f4ffc0"/><path d="M-12 22 q12 6 24 0" stroke="#2a2a2a" stroke-width="4" fill="none"/><ellipse cy="40" rx="22" ry="8" fill="${RED}"/></g></g>`).firstChild; tl.set(h, { x, y, opacity: 0 }, 0); tl.set(h, { opacity: 1 }, t); tl.to(h, { keyframes: { x: [x, x + dir * 90, x + dir * 170, x + dir * 220], y: [y, y - 170, floorY, floorY - 40, floorY] }, duration: .9, ease: 'none' }, t); tl.to(h.querySelector('.hr'), { rotation: dir * 520, duration: .9, ease: 'none', transformOrigin: '50% 50%' }, t); tl.to(h, { x: x + dir * 270, duration: .5, ease: 'power2.out' }, t + .9); return h; };
  const decap = (w, c, x, y, sc, t, dir, floorY) => { const hd = headOf(c); tl.set(hd, { opacity: 0 }, t); const st = html(c.pos, `<g opacity="0"><ellipse cx="0" cy="-108" rx="17" ry="9" fill="${RED}"/><path d="M-10 -108 q0 -30 10 -50 q10 20 10 50" fill="${RED}" opacity=".0"/></g>`).firstChild; tl.set(st, { opacity: 1 }, t); const nx = x, ny = y - 112 * sc; flyHead(w, nx, ny - 40, t, dir, floorY); drops(w, nx, ny, t, 22, 1.1); for (let i = 1; i < 8; i++) drops(w, nx + rnd(-6, 6), ny, t + i * .18, 5, .45); };
  const slash = (p, x, y, t, rot = -30) => { const s = html(p, `<g opacity="0"><path d="M-110 40 Q0 -50 110 -30 Q10 -10 -110 40Z" fill="#f4f8ff" transform="translate(${x},${y}) rotate(${rot})"/></g>`).firstChild; tl.to(s, { keyframes: { opacity: [0, 1, 0] }, duration: .22, ease: 'none' }, t); };
  const NAMES = ['Citoyen Moreau', 'Veuve Delorme', 'Abbé Fontaine', 'J. Garnier', 'L. Beaumont', 'Juge Vautrin', 'Proc. Delacroix', 'M. Rousseau', 'Mme. Picard', 'H. Morel', 'R. Duval', 'Comte de Laval', 'Sœur Agnès', 'Dr. Perrin', 'Voisin Lambert', 'Marie Tessier', 'Pierre Gaudet', 'Mme. Roche', 'C. Bertrand', 'Boulanger Faure', 'Général Marchand', 'E. Lemaire'];
  const ledger = (p, x, y, s, n) => html(p, `<g><g transform="translate(${x},${y}) scale(${s})"><rect x="-380" y="-640" width="760" height="1280" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="6"/><path d="M0 -640 V640" stroke="#b8a888" stroke-width="3" opacity=".5"/><text x="0" y="-592" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="40" fill="#2a1a10">REGISTRE DES CONDAMNÉS</text>${Array.from({ length: n }, (_, i) => `<g class="rw"><text x="-330" y="${-520 + i * (1060 / n)}" font-family="'Brush Script MT','Segoe Script',cursive" font-style="italic" font-size="36" fill="#14101e" opacity="0">${NAMES[i % NAMES.length]}</text><path class="sk" d="M-340 ${-532 + i * (1060 / n)} h330" stroke="${RED}" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0"/></g>`).join('')}</g></g>`).firstChild;
  const armCU = (p, x, y, s, ext = false) => html(p, `<g><g transform="translate(${x},${y}) scale(${s})"><path d="M-330 -104 L-236 -92 L-210 -40 L-236 -10 L-214 40 L-236 94 L-330 108Z" fill="#4a4460"/>
    <path d="M-230 -86 Q0 -110 250 -64 L250 64 Q0 108 -230 94Z" fill="#e6c2a0" stroke="#8a6a50" stroke-width="6"/><ellipse cx="330" cy="-6" rx="66" ry="54" fill="#e6c2a0" stroke="#8a6a50" stroke-width="5"/><rect x="340" y="-70" width="74" height="28" rx="14" fill="#e6c2a0" stroke="#8a6a50" stroke-width="4"/><rect x="350" y="46" width="70" height="26" rx="13" fill="#e6c2a0" stroke="#8a6a50" stroke-width="4"/>
    <g class="vn" fill="none" stroke-linecap="round">${['M80 0 Q20 -30 -40 -20 T-210 -50', 'M80 0 Q10 30 -60 20 T-220 40', 'M80 -8 Q40 -60 -20 -70 T-150 -80', 'M80 10 Q40 60 0 70 T-120 80', 'M80 0 Q150 -20 230 -30', 'M80 5 Q160 30 240 40'].map(d => `<path class="v" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" stroke="#14101e" stroke-width="8"/>`).join('')}${ext ? ['M-210 -50 Q-260 -60 -320 -70', 'M-220 40 Q-270 50 -325 60', 'M-150 -80 Q-200 -100 -250 -102'].map(d => `<path class="v" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" stroke="#2a1840" stroke-width="7"/>`).join('') : ''}</g>
    <g class="wd"><ellipse cx="80" rx="48" ry="32" fill="${DRED}"/><ellipse cx="80" rx="36" ry="22" fill="${RED}"/>${[[-30, -34], [0, -40], [30, -34], [-30, 34], [0, 40], [30, 34]].map(([a, b]) => `<circle cx="${80 + a}" cy="${b}" r="5" fill="${DRED}"/>`).join('')}<path d="M70 28 v50 M98 24 v36" stroke="${RED}" stroke-width="8" stroke-linecap="round"/></g>
    <g transform="translate(250,110)"><rect x="-60" y="10" width="420" height="220" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="5" transform="rotate(6)"/><path class="scr" d="M-20 60 l40 30 -36 10 60 30 -50 6 80 34 -40 14 90 24" stroke="#14101e" stroke-width="7" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><g class="qu"><path d="M0 0 L110 -170 Q140 -150 120 -118 Q80 -60 6 -4Z" fill="#f4f0e6" stroke="#8a8478" stroke-width="3"/><path d="M0 0 L58 -90" stroke="#8a8478" stroke-width="2"/></g></g></g></g>`).firstChild;
  const veinsGrow = (g, t, d = 2.2, st = .25) => g.querySelectorAll('.v').forEach((v, i) => tl.fromTo(v, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: 'power1.inOut', immediateRender: false }, t + i * st));
  const rmBg = (p, a, b) => html(p, `<defs>${GL('p2' + a.slice(1), a, b)}</defs><rect width="900" height="1600" fill="url(#p2${a.slice(1)})"/>${Array.from({ length: 14 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${c * 200 - (r % 2) * 100}" y="${r * 120}" width="196" height="116" fill="#fff" opacity=".035"/>`).join('')).join('')}`);
  const hand = (x, y, r, s, col = '#7a8a7a', st = '#3a463a') => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M-30 200 L-34 0 Q-36 -30 -20 -30 L-18 -110 Q-10 -126 0 -110 L2 -30 L14 -100 Q24 -114 32 -98 L28 -10 Q40 60 30 200Z" fill="${col}" stroke="${st}" stroke-width="4"/></g>`;
  const BLK = (g, t0, t1) => { const b = blk(g, 0); tl.set(b, { opacity: 1 }, t0); if (t1) tl.set(b, { opacity: 0 }, t1); return b; };

  /* ============ 1 — THE CELLAR ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    rmBg(w, '#1c2028', '#08080c');
    html(w, `<g transform="translate(560,180)"><rect width="200" height="260" fill="#050608" stroke="#2a2e38" stroke-width="12"/>${[50, 100, 150].map(x => `<rect x="${x - 4}" width="8" height="260" fill="#2a2e38"/>`).join('')}</g><path d="M560 440 L420 1300 L900 1300 L760 440Z" fill="#8aa0c0" opacity=".1"/><rect y="1280" width="900" height="320" fill="#0a0a0e"/><ellipse cx="450" cy="1420" rx="260" ry="40" fill="#14202a" opacity=".7"/>
      <path d="M110 700 Q190 900 250 1090" stroke="#6a6e78" stroke-width="12" fill="none" stroke-dasharray="20 8"/><path d="M790 760 Q730 980 650 1150" stroke="#6a6e78" stroke-width="12" fill="none" stroke-dasharray="20 8"/><circle cx="110" cy="700" r="18" fill="#4a4e58"/><circle cx="790" cy="760" r="18" fill="#4a4e58"/>`);
    const dr = html(w, `<circle r="6" fill="#4a7a9a" opacity="0"/>`).firstChild; tl.set(dr, { x: 470, y: 460, opacity: 1 }, 0); tl.fromTo(dr, { y: 460 }, { y: 1420, duration: .8, repeat: 70, repeatDelay: .9, ease: 'power2.in', immediateRender: false }, 0);
    const lc = mk('clerkB', w, 330, 1230, { scale: 1.55, dir: 1 }), mg = mk('margot', w, 580, 1250, { scale: 1.15, dir: -1 });
    scare(lc, S); scare(mg, S); blinks([lc, mg], S, 24); tl.fromTo(lc.root, { rotation: -2 }, { rotation: 3, duration: 1.4, yoyo: true, repeat: 20, ease: 'sine.inOut', transformOrigin: '50% 100%' }, S);
    zoomN(cam, 0, 12, 1.0, 1.2, 450, 1000, 'sine.inOut');
    const ttl = html(ov, `<g opacity="0"><text x="450" y="640" text-anchor="middle" class="bang" font-size="130" fill="#c0181e" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="6">PART TWO</text><text x="450" y="730" text-anchor="middle" class="bang" font-size="46" fill="#f2efe8" stroke="#000" stroke-width="8" paint-order="stroke" letter-spacing="5">THE LEDGER</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .4 }, .2).to(ttl, { opacity: 0, duration: .4 }, 1.8);
    caption(ov, 'The dead did not kill me.', null, 200, { t: L('1a') + .8, t1: L('1a') + 3.0, size: 46 });
    caption(ov, 'I woke in a cellar, chained\nbeside my daughter,\nmy arm torn open.', null, 200, { t: L('1a') + 3.1, t1: E('1a') + .4, size: 42 });
    // arm close-up: veins crawl
    const acw = html(sc, '<g opacity="0"></g>').firstChild; html(acw, `<rect width="900" height="1600" fill="#0a080c"/><circle cx="450" cy="800" r="520" fill="#9a0f16" opacity=".08"/>`);
    const ac = armCU(acw, 380, 760, 1.05); tl.set(acw, { opacity: 1 }, L('1b') - .2); tl.set(acw, { opacity: 0 }, L('1d') - .2);
    zoomN(acw, L('1b'), 4.2, 1.0, 1.18, 450, 760, 'sine.inOut'); veinsGrow(ac, L('1b') + .5, 2.4, .3);
    tl.fromTo(ac.querySelector('.wd'), { scale: 1 }, { scale: 1.08, duration: .5, yoyo: true, repeat: 12, ease: 'sine.inOut', transformOrigin: '50% 50%', immediateRender: false }, L('1b'));
    drops(acw, 480, 790, L('1b') + 1.0, 6, .3); drops(acw, 480, 790, L('1b') + 2.2, 6, .3);
    caption(ov, 'Black veins crawled from the wound\ntoward my heart.', null, 200, { t: L('1b'), t1: L('1b') + 3.0, size: 42 });
    caption(ov, 'They looked like ink.', null, 1440, { t: L('1b') + 3.1, t1: L('1c') - .1, size: 58, fill: '#d8ff6a' });
    const sq = ac.querySelector('.qu'); const scr = ac.querySelector('.scr');
    tl.fromTo(scr, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3.2, ease: 'none', immediateRender: false }, L('1c') + .2);
    tl.fromTo(sq, { x: 0, y: 0 }, { keyframes: { x: [0, 20, 40, 5, 60, 20, 90], y: [0, 30, 60, 62, 100, 110, 150] }, duration: 3.2, ease: 'none', immediateRender: false }, L('1c') + .2);
    bubble(ov, 'Papa. Your hand is\nwriting by itself.', 450, 1280, '1c', { size: 46, fill: '#1b1230' });
    // ledger page filling with names
    const lgw = html(sc, '<g opacity="0"></g>').firstChild; html(lgw, `<rect width="900" height="1600" fill="#0a0808"/><circle cx="450" cy="800" r="560" fill="#ffcf5a" opacity=".06"/>`);
    const lg = ledger(lgw, 450, 940, .84, 22); tl.set(lgw, { opacity: 1 }, L('1d') - .2);
    lg.querySelectorAll('.rw text').forEach((t, i) => tl.to(t, { opacity: 1, duration: .15 }, L('1d') + .3 + i * .17));
    zoomN(lgw, L('1d'), 6, 1.0, 1.15, 450, 940, 'sine.inOut');
    const ink = html(lgw, `<path d="M450 1500 Q400 1300 450 1100 Q500 900 440 700" stroke="#14101e" stroke-width="18" fill="none" opacity="0" stroke-linecap="round"/>`).firstChild; tl.to(ink, { opacity: .8, duration: 2 }, L('1d') + 2);
    caption(ov, 'The plague was never a curse.', null, 200, { t: L('1d'), t1: L('1d') + 2.6, size: 46 });
    caption(ov, 'It was a page.\nAnd I filled it.', null, 200, { t: L('1d') + 2.7, t1: Sn(2) - .4, size: 58, fill: '#d8ff6a' });
    vig(ov, .9); vig(acw, .8); sc.appendChild(ov);
  }

  /* ============ 2 — THE PALACE ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<defs>${GL('p2h', '#3a2028', '#120a10')}</defs><rect width="900" height="1600" fill="url(#p2h)"/>${[120, 330, 570, 780].map(x => `<rect x="${x - 34}" y="150" width="68" height="1020" fill="#3a2a30" stroke="#1a1014" stroke-width="5"/><rect x="${x - 50}" y="140" width="100" height="30" fill="#4a3a40"/>`).join('')}${[225, 450, 675].map(x => `<rect class="win" x="${x - 50}" y="300" width="100" height="520" rx="50" fill="#8aa0c8" opacity=".2"/>`).join('')}<rect x="300" y="180" width="300" height="20" fill="#1d3f8f"/><rect x="300" y="200" width="300" height="20" fill="#f2efe8"/><rect x="300" y="220" width="300" height="20" fill="#c81e1e"/><rect y="1170" width="900" height="430" fill="#1a0e12"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${1190 + i * 55} H900" stroke="#2a1a1e" stroke-width="4"/>`).join('')}<rect x="520" y="1170" width="360" height="40" fill="#3a2a30"/>`);
    const ch = html(w, `<g><g transform="translate(450,300)"><path d="M0 -300 V0" stroke="#6a5a40" stroke-width="5"/><path d="M-100 0 H100 M-70 -20 H70" stroke="#b89a50" stroke-width="10"/>${[-100, -50, 0, 50, 100].map(x => `<path d="M${x} 0 l-6 -26 h12z" fill="#ffcf5a"/>`).join('')}</g></g>`).firstChild;
    tl.fromTo(ch, { rotation: -4 }, { rotation: 4, duration: 1.6, yoyo: true, repeat: 40, ease: 'sine.inOut', svgOrigin: '450 0', immediateRender: false }, S);
    w.querySelectorAll('.win').forEach((e, i) => tl.to(e, { opacity: .5, duration: .12, yoyo: true, repeat: 1 }, S + 3 + i * 4));
    const va = mk('valois', w, 750, 1170, { scale: 1.4, dir: -1 });
    const sol = [330, 470].map((x, i) => mk('sold', w, x, 1290, { scale: 1.35, dir: -1 })); [va, ...sol].forEach(c => scare(c, S));
    const zs = ['z1', 'z2', 'z3', 'z4'].map((n, i) => mk(n, w, -160 - i * 160, 1290 + (i % 2) * 14, { scale: 1.3, dir: 1 }));
    const tD = i => L('2b') + .5 + i * .9, xD = i => 200 + i * 38;
    zs.forEach((c, i) => { zArms(c, S); walk(c, S, 30, .4, 16); tl.to(c.pos, { x: xD(i), duration: tD(i) - S, ease: 'none' }, S); tl.to(c.pos, { x: xD(i) + 180, duration: 9, ease: 'none' }, tD(i));
      const sd = sol[i % 2]; tl.to(sd.armR, { rotation: -150, duration: .12, transformOrigin: TOP }, tD(i) - .2).to(sd.armR, { rotation: -20, duration: .25, transformOrigin: TOP }, tD(i) - .08);
      slash(w, xD(i) + 20, 1190, tD(i) - .1, i % 2 ? 20 : -25); decap(w, c, xD(i), 1290 + (i % 2) * 14, 1.3 * 1.12, tD(i), 1, 1360); splat(w, xD(i) + 100, 1420, tD(i) + .6, .8 + i * .1); sfx(ov, 'SHING!', 300 + (i % 2) * 300, 900, tD(i) - .05, { size: 70, fill: '#f4f8ff', stroke: '#000', hold: .4 }); shake(w, tD(i) + .05, 12, .3); });
    const rd = html(w, `<rect width="900" height="1600" fill="${RED}" opacity="0"/>`).firstChild; tl.to(rd, { opacity: .22, duration: 3 }, L('2b') + 2);
    talk(va, '2b'); bubble(w, 'Fire! Cut off their heads!\nCut off EVERY head!', 560, 640, '2b', { size: 44, fill: '#fff', bg: '#5a0c10', stroke: '#000' });
    zoomN(cam, S, 12, 1.0, 1.15, 450, 1150, 'sine.inOut');
    caption(ov, 'Above us, the Committee barricaded\nthe palace with every soldier\nleft in Paris.', '2a', 200, { size: 40 });
    caption(ov, 'They cut off a hundred heads.', null, 200, { t: L('2c'), t1: L('2c') + 2.0, size: 46 });
    caption(ov, 'The bodies kept walking.', null, 200, { t: L('2c') + 2.1, t1: E('2c') + .3, size: 58, fill: '#ff4a4a' });
    // shadow-play massacre behind a curtain
    const cu = html(sc, '<g opacity="0"></g>').firstChild;
    html(cu, `<defs><radialGradient id="p2cu" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#f4e8c8"/><stop offset="1" stop-color="#a89870"/></radialGradient></defs><rect width="900" height="1600" fill="url(#p2cu)"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 80} 0 q20 800 0 1600" stroke="#8a7a58" stroke-width="5" opacity=".25" fill="none"/>`).join('')}`);
    const sil = html(cu, `<g fill="#120a08"><g transform="translate(450,1250)"><circle cy="-330" r="46"/><rect x="-50" y="-280" width="100" height="270" rx="40"/><path d="M-50 -250 L-130 -420 M50 -250 L130 -430" stroke="#120a08" stroke-width="26" stroke-linecap="round"/></g>${[[130, 1300, 1], [250, 1330, -1], [660, 1310, 1], [780, 1340, -1], [150, 1200, 1], [740, 1190, -1]].map(([x, y, d]) => `<g transform="translate(${x},${y}) scale(${d * 1.1},1.1)"><circle cy="-330" r="42"/><rect x="-44" y="-286" width="88" height="280" rx="36"/><path d="M-40 -250 L90 -330 M40 -250 L120 -300" stroke="#120a08" stroke-width="24" stroke-linecap="round"/></g>`).join('')}</g>`).firstChild;
    tl.fromTo(sil, { x: -8 }, { x: 8, duration: .12, yoyo: true, repeat: 40, ease: 'none', immediateRender: false }, L('2d'));
    tl.set(cu, { opacity: 1 }, L('2d') - .3); tl.set(cu, { opacity: 0 }, L('2d') + 4.2);
    [[430, 700], [520, 820], [380, 900], [470, 560], [560, 640], [330, 760], [600, 960]].forEach(([x, y], i) => { const sp = splat(cu, x, y, L('2d') + .3 + i * .5, 1.4 + (i % 3) * .3); drops(cu, x, y, L('2d') + .3 + i * .5, 12, 1.3); });
    shake(cu, L('2d') + .2, 10, 3.6);
    caption(ov, 'Soldiers fell. The walls ran red.', null, 200, { t: L('2d') + .2, t1: L('2d') + 4.0, size: 46, fill: '#fff' });
    // aftermath
    const af = html(sc, '<g opacity="0"></g>').firstChild;
    html(af, `<rect width="900" height="1600" fill="#1a0c10"/><rect width="900" height="1600" fill="${RED}" opacity=".16"/><rect y="1180" width="900" height="420" fill="#2a0a10"/>`);
    html(af, `<g>${[[180, 520], [420, 380], [660, 560], [300, 860], [600, 900]].map(([x, y], i) => hand(x, y, i * 7 - 12, 1.1, RED, DRED).replace('opacity', 'o')).join('')}</g>`);
    [[180, 520], [420, 380], [660, 560], [300, 860], [600, 900]].forEach(([x, y]) => html(af, `<path d="M${x} ${y + 180} v${240 + rnd(0, 140)}" stroke="${RED}" stroke-width="12" stroke-linecap="round" opacity=".8"/>`));
    const pl = html(af, `<ellipse cx="450" cy="1350" rx="40" ry="10" fill="${RED}"/>`).firstChild; tl.fromTo(pl, { scale: 1 }, { scale: 9, duration: 5, ease: 'sine.out', transformOrigin: '50% 50%', immediateRender: false }, L('2d') + 4.2);
    const fg = html(af, `<g opacity="0"><g transform="translate(450,1100)"><circle cy="-330" r="44" fill="#08060a"/><rect x="-50" y="-286" width="100" height="290" rx="40" fill="#08060a"/><path d="M-50 -250 L-110 -150 M50 -250 L110 -150" stroke="#08060a" stroke-width="24" stroke-linecap="round"/><circle cx="-16" cy="-334" r="7" fill="#d8ff6a"/><circle cx="16" cy="-334" r="7" fill="#d8ff6a"/></g></g>`).firstChild;
    tl.set(af, { opacity: 1 }, L('2d') + 4.2); tl.to(fg, { opacity: 1, duration: 1.6 }, L('2d') + 5.2); zoomN(af, L('2d') + 4.2, 6, 1.0, 1.25, 450, 800, 'sine.inOut');
    caption(ov, 'By midnight, the Committee had\nstopped giving orders.', null, 200, { t: L('2d') + 4.4, t1: Sn(3) - .3, size: 44 });
    vig(ov, .9); vig(cu, .5); vig(af, .85); sc.appendChild(ov);
  }

  /* ============ 3 — THE RULE ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    rmBg(w, '#26182c', '#0a060e');
    html(w, `<rect y="1180" width="900" height="420" fill="#0a060c"/>`);
    const pg = html(w, `<g transform="translate(450,420)"><rect x="-330" y="-160" width="660" height="320" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="6" transform="rotate(-2)"/><text x="0" y="-100" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="30" fill="#2a1a10">LISTE DES CONDAMNÉS</text><text x="0" y="20" text-anchor="middle" font-family="'Brush Script MT','Segoe Script',cursive" font-style="italic" font-size="84" fill="#14101e">J. Garnier</text><path class="stk" d="M-230 4 H230" stroke="${RED}" stroke-width="14" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>`).firstChild;
    const th = html(w, `<path d="M450 560 Q500 780 450 920" stroke="#d8ff6a" stroke-width="8" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 10px #d8ff6a)"/>`).firstChild;
    const zm = mk('z2', w, 450, 1280, { scale: 1.8, dir: 1 }); zArms(zm, S); zGroan(zm, S, 7);
    const lcA = mk('clerkC', w, 140, 1300, { scale: 1.5, dir: 1 }); tl.set(lcA.pos, { opacity: 1 }, S);
    tl.to(th, { strokeDashoffset: 0, duration: 1.4 }, L('3a') + .4); tl.to(th, { opacity: .5, duration: .3, yoyo: true, repeat: 7 }, L('3a') + 2);
    const sT = E('3a') - 1.5; tl.to(pg.querySelector('.stk'), { strokeDashoffset: 0, duration: .35, ease: 'power2.out' }, sT);
    tl.to(th, { keyframes: { opacity: [1, 0, 1, 0] }, duration: .3 }, sT + .35); tl.set(th, { opacity: 0 }, sT + .7); flash4(ov, sT + .35, .5, '#fff', .3); sfx(ov, 'SNAP!', 450, 760, sT + .35, { size: 110, fill: '#d8ff6a', stroke: '#000', hold: .6 });
    tl.to(zm.root, { rotation: -92, duration: .7, ease: 'power2.in', transformOrigin: '50% 100%' }, sT + .45); tl.set(zm.redEyes || zm.eyes, { opacity: 0 }, sT + .5); tl.to(zm.pos, { opacity: .25, duration: 1.2 }, sT + 1.3);
    drops(w, 450, 1200, sT + 1.0, 10, .8); shake(cam, sT + 1.1, 14, .35);
    for (let i = 0; i < 8; i++) { const e = html(w, `<circle r="${rnd(18, 40).toFixed(0)}" fill="#8a8a92" opacity="0"/>`).firstChild; tl.set(e, { x: 450 + rnd(-120, 120), y: 1300 }, 0); tl.to(e, { keyframes: { opacity: [0, .5, 0], y: [1300, 1220, 1140] }, duration: 1.2 }, sT + 1.1 + i * .05); }
    zoomN(cam, S, 12, 1.0, 1.12, 450, 900, 'sine.inOut');
    caption(ov, 'Then I understood the rule.', null, 200, { t: L('3a') + .1, t1: L('3a') + 2.0, size: 46 });
    caption(ov, 'The dead hunt a name,\nuntil it is struck from the page.', null, 200, { t: L('3a') + 2.1, t1: E('3a') + .5, size: 42 });
    talk(lcA, '3a'); bubble(ov, 'Then strike them out, Papa.\nAll of them.', 450, 1380, '3b', { size: 44, fill: '#1b1230' });
    // catacombs
    const ct = html(sc, '<g opacity="0"></g>').firstChild;
    html(ct, `<rect width="900" height="1600" fill="#16120e"/>`);
    const strip = html(ct, `<g>${[0, 900, 1800].map(o => `<g transform="translate(${o},0)">${[0, 1, 2].map(r => Array.from({ length: 6 }, (_, i) => `<g transform="translate(${70 + i * 150 + (r % 2) * 75},${420 + r * 300})"><ellipse rx="46" ry="52" fill="#d8ccb0" stroke="#6a5e48" stroke-width="4"/><ellipse cx="-16" cy="-6" rx="12" ry="14" fill="#120e0a"/><ellipse cx="16" cy="-6" rx="12" ry="14" fill="#120e0a"/><path d="M-6 16 l6 -12 6 12Z" fill="#120e0a"/><rect x="-30" y="34" width="60" height="26" rx="8" fill="#c8bca0"/></g>`).join('')).join('')}${[0, 1, 2, 3].map(i => `<path d="M${40 + i * 220} 1180 q40 -40 80 0" stroke="#3a3028" stroke-width="8" fill="none"/>`).join('')}</g>`).join('')}</g>`).firstChild;
    tl.fromTo(strip, { x: 0 }, { x: -900, duration: 1.6, repeat: 20, ease: 'none', immediateRender: false }, L('3c') - .3);
    html(ct, `<rect y="1250" width="900" height="350" fill="#0c0a08"/><rect width="900" height="1600" fill="url(#nv3)" opacity="0"/>`);
    const rl = mk('clerkC', ct, 380, 1400, { scale: 1.4, dir: 1 }), rm = mk('margot', ct, 560, 1420, { scale: 1.05, dir: 1 });
    [rl, rm].forEach(c => { walk(c, L('3c') - .3, 14, .13, 38); scare(c, L('3c')); tl.fromTo(c.bob, { y: 0 }, { y: -10, duration: .13, yoyo: true, repeat: 100, ease: 'sine.inOut', immediateRender: false }, L('3c') - .3); });
    const chs = ['z1', 'z3', 'z4'].map((n, i) => { const c = mk(n, ct, -100 - i * 150, 1400 + i * 12, { scale: 1.25, dir: 1 }); zArms(c, S); walk(c, L('3c') - .3, 14, .14, 30); tl.to(c.pos, { x: 130 + i * 70, duration: 8, ease: 'sine.out' }, L('3c') - .3); return c; });
    const torch = html(ct, `<g transform="translate(300,900)"><circle r="210" fill="#ff8a2a" opacity=".16"/><rect x="-6" width="12" height="90" fill="#4a3220"/><path class="tf" d="M0 0 Q-22 -34 0 -70 Q24 -34 0 0Z" fill="#ff9a3a"/></g>`).firstChild; tl.fromTo(torch, { opacity: .7 }, { opacity: 1, duration: .1, yoyo: true, repeat: 100, ease: 'none', immediateRender: false }, S);
    tl.set(ct, { opacity: 1 }, L('3c') - .4); tl.set(ct, { opacity: 0 }, L('3d') - .2);
    caption(ov, 'Ten thousand names, in a ledger\nlocked in the Tribunal.', null, 200, { t: L('3c'), t1: L('3c') + 3.2, size: 40 });
    caption(ov, 'We ran through the catacombs,\nover bones, and worse.', null, 200, { t: L('3c') + 3.3, t1: E('3c') + .4, size: 40 });
    sfx(ov, 'CRUNCH', 250, 1100, L('3c') + 3.6, { size: 70, fill: '#d8ccb0', stroke: '#000', hold: .4 }); sfx(ov, 'CRUNCH', 650, 1150, L('3c') + 5.2, { size: 70, fill: '#d8ccb0', stroke: '#000', hold: .4 });
    // sprint
    const sp = html(sc, '<g opacity="0"></g>').firstChild;
    html(sp, `<defs><radialGradient id="p2sp" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#3a2a22"/><stop offset="1" stop-color="#050304"/></radialGradient></defs><rect width="900" height="1600" fill="url(#p2sp)"/><path d="M0 0 L350 700 H550 L900 0Z M0 1600 L350 900 H550 L900 1600Z" fill="#0a0608"/>`);
    const sz = ['z1', 'z2', 'z3', 'z4', 'z2', 'z1'].map((n, i) => { const c = mk(n, sp, 450 + (i - 2.5) * 110, 940, { scale: .5, dir: 1 }); zArms(c, S); walk(c, L('3d') - .2, 8, .12, 40); tl.to(c.pos, { x: 450 + (i - 2.5) * 300, y: 1560, scale: 1.7, duration: 4.2, ease: 'power2.in' }, L('3d') - .1 + i * .15); return c; });
    tl.set(sp, { opacity: 1 }, L('3d') - .2); tl.set(sp, { opacity: 0 }, Sn(4) - .2);
    drops(sp, 450, 1300, L('3d') + 3, 14, 1.2);
    caption(ov, 'Behind us, the dead\nwere learning to run.', null, 200, { t: L('3d'), t1: Sn(4) - .3, size: 48 });
    vig(ov, .9); vig(ct, .85); vig(sp, .6); sc.appendChild(ov);
  }

  /* ============ 4 — THE LEDGER ROOM ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#120a08"/><circle cx="450" cy="760" r="560" fill="#ffcf5a" opacity=".07"/>`);
    const lg = ledger(w, 450, 940, .84, 22);
    lg.querySelectorAll('.rw text').forEach(t => tl.set(t, { opacity: 1 }, S));
    const qk = quill(w, 700, 500); const sks = [...lg.querySelectorAll('.sk')];
    sks.forEach((s, i) => { const t = L('4a') + .4 + i * .3; tl.set(s, { opacity: 1 }, t); tl.fromTo(s, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .18, ease: 'power2.out', immediateRender: false }, t); if (i % 3 === 0) { const cp = html(w, `<circle r="${rnd(24, 44).toFixed(0)}" fill="#8a8a92" opacity="0"/>`).firstChild; tl.set(cp, { x: rnd(120, 780), y: rnd(250, 1300) }, 0); tl.to(cp, { keyframes: { opacity: [0, .4, 0] }, duration: .6 }, t + .1); } });
    tl.fromTo(qk.firstChild, { x: -120 }, { x: 120, duration: .3, yoyo: true, repeat: 22, ease: 'sine.inOut', immediateRender: false }, L('4a') + .4);
    tl.fromTo(qk, { y: 0 }, { y: 880, duration: 6.6, ease: 'none', immediateRender: false }, L('4a') + .4);
    zoomN(cam, L('4a'), 7, 1.0, 1.1, 450, 940, 'sine.inOut');
    caption(ov, 'I tore through the ledger,\nscratching out name after name.', null, 200, { t: L('4a'), t1: L('4a') + 3.4, size: 40 });
    caption(ov, 'With every stroke,\nthe dead behind us fell.', null, 200, { t: L('4a') + 3.5, t1: E('4a') + .4, size: 42 });
    // door bursting
    const dw = html(sc, '<g opacity="0"></g>').firstChild;
    html(dw, `<rect width="900" height="1600" fill="#1a0e08"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 150}" y="0" width="146" height="1600" fill="#4a3220" stroke="#22140c" stroke-width="6"/><path d="M${i * 150 + 40} 200 q10 40 0 80 M${i * 150 + 100} 900 q-8 50 4 90" stroke="#2a1a10" stroke-width="5" fill="none"/>`).join('')}<rect y="500" width="900" height="30" fill="#2a2a30"/><rect y="1100" width="900" height="30" fill="#2a2a30"/>`);
    [[200, 700, -8], [450, 900, 4], [700, 640, 12], [330, 1200, -4], [600, 1250, 6]].forEach(([x, y, r], i) => { const h = html(dw, hand(x, y, r, 1.5)).firstChild; tl.set(h, { opacity: 0 }, 0); const tt = [.0, 1.0, 1.6, 3.0, 3.6][i]; [[0, 2.7], [4.2, 6.6]].forEach(([a, b]) => { }); tl.set(h, { opacity: 1 }, L('4a') + 2.4 + tt); tl.fromTo(h, { scale: .4, svgOrigin: `${x} ${y}` }, { scale: 1, svgOrigin: `${x} ${y}`, duration: .25, ease: 'back.out(2)', immediateRender: false }, L('4a') + 2.4 + tt); sfx(ov, 'SMASH!', x, y - 220, L('4a') + 2.4 + tt, { size: 72, fill: '#e8e0d0', stroke: '#000', hold: .4 }); for (let k = 0; k < 6; k++) { const sp = html(dw, `<rect width="${rnd(10, 30).toFixed(0)}" height="6" fill="#6a4a30"/>`).firstChild; tl.set(sp, { x, y, opacity: 0 }, 0); tl.to(sp, { keyframes: { opacity: [1, 1, 0], x: [x, x + rnd(-160, 160), x + rnd(-300, 300)], y: [y, y - rnd(40, 160), y + 160], rotation: [0, rnd(-300, 300)] }, duration: .6, ease: 'none' }, L('4a') + 2.4 + tt); } });
    tl.set(dw, { opacity: 1 }, L('4a') + 2.4); tl.set(dw, { opacity: 0 }, E('4a') - .2); shake(dw, L('4a') + 2.4, 14, 4);
    // veins reach the shoulder
    const aw = html(sc, '<g opacity="0"></g>').firstChild; html(aw, `<rect width="900" height="1600" fill="#0a080c"/><circle cx="450" cy="800" r="520" fill="#9a0f16" opacity=".1"/>`);
    const ac = armCU(aw, 380, 760, 1.05, true); ac.querySelectorAll('.v').forEach(v => tl.set(v, { strokeDashoffset: 0 }, S)); ac.querySelectorAll('.v').forEach((v, i) => { if (i > 5) { tl.set(v, { strokeDashoffset: 1 }, S); tl.to(v, { strokeDashoffset: 0, duration: 2, ease: 'none' }, L('4b') + .4 + (i - 6) * .5); } });
    tl.set(aw, { opacity: 1 }, L('4b') - .2); tl.set(aw, { opacity: 0 }, L('4c') - .2);
    tl.fromTo(ac.querySelector('.qu'), { x: 0, y: 0 }, { keyframes: { x: [0, 30, -20, 50, -10, 40, 0], y: [0, 20, 60, 20, 70, 40, 0] }, duration: .6, repeat: 8, ease: 'none', immediateRender: false }, L('4b'));
    tl.fromTo(ac.querySelector('.scr'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3.0, ease: 'none', immediateRender: false }, L('4b'));
    for (let i = 0; i < 6; i++) { const e = html(aw, `<circle r="${rnd(4, 9).toFixed(0)}" fill="#14101e"/>`).firstChild; tl.set(e, { x: 780, y: 880, opacity: 0 }, 0); tl.to(e, { keyframes: { opacity: [1, 1, 0], x: [780, 780 + rnd(-200, 200)], y: [880, 880 + rnd(-200, 100)] }, duration: .5, ease: 'none' }, L('4b') + .8 + i * .6); }
    shake(aw, L('4b'), 8, 5); zoomN(aw, L('4b'), 5, 1.0, 1.2, 300, 760, 'sine.inOut');
    caption(ov, 'But the black veins reached my shoulder.', null, 200, { t: L('4b'), t1: L('4b') + 2.6, size: 40 });
    caption(ov, 'My hand began to shake,\nand to hunger.', null, 200, { t: L('4b') + 2.7, t1: E('4b') + .4, size: 46, fill: '#d8ff6a' });
    // the last name
    const lw = html(sc, '<g opacity="0"></g>').firstChild; html(lw, `<rect width="900" height="1600" fill="#0e0808"/>`);
    const lp = html(lw, `<g transform="translate(450,960) scale(.88)"><rect x="-340" y="-420" width="680" height="840" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="6"/><text x="0" y="-340" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="34" fill="#2a1a10">REGISTRE DES CONDAMNÉS</text>${Array.from({ length: 6 }, (_, i) => `<text x="-290" y="${-250 + i * 60}" font-family="'Brush Script MT','Segoe Script',cursive" font-style="italic" font-size="34" fill="#14101e">${NAMES[i + 2]}</text><path d="M-300 ${-262 + i * 60} h300" stroke="${RED}" stroke-width="7" stroke-linecap="round"/>`).join('')}<g class="lst"><circle cx="0" cy="170" r="260" fill="${RED}" opacity=".18"/><text x="0" y="190" text-anchor="middle" font-family="'Brush Script MT','Segoe Script',cursive" font-style="italic" font-weight="bold" font-size="76" fill="#5a1008">Margot Leclerc</text><text x="140" y="290" font-family="Georgia,serif" font-style="italic" font-size="30" fill="#5a1008">— V. Valois</text></g></g>`).firstChild;
    tl.set(lw, { opacity: 1 }, L('4c') - .2); const ls = lp.querySelector('.lst'); tl.fromTo(ls, { opacity: 0 }, { opacity: 1, duration: .6 }, L('4c') + 1.2);
    tl.fromTo(lw, { scale: 1, svgOrigin: '450 800' }, { scale: 1.2, svgOrigin: '450 1130', duration: 6, ease: 'sine.inOut', immediateRender: false }, L('4c') + 1.0);
    const gp = html(lw, `<rect width="900" height="1600" fill="${RED}" opacity="0"/>`).firstChild; tl.to(gp, { opacity: .2, duration: .6, yoyo: true, repeat: 8 }, L('4d'));
    talk(CAST ? { } : {}, '4c');
    bubble(ov, 'Papa. There is one more name.\nAt the bottom.', 450, 1300, '4c', { size: 40, fill: '#1b1230' });
    caption(ov, 'Margot Leclerc.', null, 200, { t: L('4d'), t1: L('4d') + 1.8, size: 66, fill: '#ff4a4a' });
    caption(ov, "In Citizen Valois's handwriting.\nInsurance, in case I ever refused him.", null, 200, { t: L('4d') + 1.9, t1: Sn(5) - .3, size: 40 });
    vig(ov, .9); vig(lw, .85); vig(aw, .8); vig(dw, .8); sc.appendChild(ov);
  }

  /* ============ 5 — THE LAST NAME ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const cam = html(sc, ''), w = html(cam, ''), ov = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#0a0608"/><circle cx="450" cy="800" r="560" fill="#9a0f16" opacity=".09"/>`);
    const ac = armCU(w, 380, 600, 1.05, true); ac.querySelectorAll('.v').forEach(v => tl.set(v, { strokeDashoffset: 0 }, S)); ac.querySelectorAll('.scr').forEach(v => tl.set(v, { opacity: 0 }, S));
    html(w, `<defs><clipPath id="p2cp"><rect id="p2cr" x="100" y="1080" width="0" height="260"/></clipPath></defs><rect x="60" y="1040" width="780" height="420" fill="#e8dcc0" stroke="#8a7a5a" stroke-width="6" transform="rotate(-1 450 1250)"/><text clip-path="url(#p2cp)" x="450" y="1280" text-anchor="middle" font-family="'Brush Script MT','Segoe Script',cursive" font-style="italic" font-weight="bold" font-size="150" fill="#14101e" style="filter:drop-shadow(0 0 12px #d8ff6a)">A. Leclerc</text>`);
    const cr = w.querySelector('#p2cr'); tl.fromTo(cr, { attr: { width: 0 } }, { attr: { width: 700 }, duration: 2.6, ease: 'none', immediateRender: false }, L('5b') + .8);
    for (let i = 0; i < 14; i++) { const e = html(w, `<circle r="${rnd(5, 10).toFixed(0)}" fill="#14101e"/>`).firstChild; tl.set(e, { x: 480, y: 640, opacity: 0 }, 0); tl.to(e, { keyframes: { opacity: [1, 1, 0], x: [480, 480 + rnd(-30, 30), 480 + rnd(-60, 60)], y: [640, 900, 1240] }, duration: .8, ease: 'none' }, L('5a') + 1 + i * .35); }
    const qq = ac.querySelector('.qu'); tl.fromTo(qq, { x: 0, y: 0 }, { keyframes: { x: [0, 20, 60, 100, 140, 180, 220], y: [0, 40, 20, 60, 30, 70, 40] }, duration: 2.6, ease: 'none', immediateRender: false }, L('5b') + .8);
    zoomN(cam, S, 5, 1.0, 1.15, 450, 800, 'sine.inOut');
    caption(ov, 'A name can only be struck out\nby another name.', null, 200, { t: L('5a'), t1: E('5a') + .2, size: 42 });
    caption(ov, 'I knew whose.', null, 1440, { t: L('5a') + 2.0, t1: E('5a') + .4, size: 60, fill: '#ff4a4a' });
    caption(ov, 'I wrote my own, in the ink\nalready in my veins.', null, 200, { t: L('5b'), t1: L('5b') + 3.2, size: 42, fill: '#d8ff6a' });
    // swarm
    const sw = html(sc, '<g opacity="0"></g>').firstChild; html(sw, `<rect width="900" height="1600" fill="#1a0408"/><rect y="1100" width="900" height="500" fill="#0a0204"/>`);
    const lcs = mk('clerkC', sw, 450, 1250, { scale: 1.6, dir: 1 }); scare(lcs, S);
    const zsw = [[-200, 1260], [1100, 1280], [-260, 1320], [1180, 1230], [-120, 1200], [1060, 1330], [450, 1700], [300, 1700]].map(([x, y], i) => { const c = mk(['z1', 'z2', 'z3', 'z4'][i % 4], sw, x, y, { scale: 1.5, dir: x > 450 ? -1 : 1 }); zArms(c, S); const tt = E('5b') - .4 + i * .15; tl.to(c.pos, { x: 450 + (i % 2 ? 60 : -60) + (i > 5 ? (i - 6.5) * 80 : 0), y: 1260 + (i > 5 ? 20 : 0), duration: .9, ease: 'power2.out' }, tt); return c; });
    tl.set(sw, { opacity: 1 }, E('5b') - .6); tl.set(sw, { opacity: 0 }, E('5c') + .2);
    const bt = E('5b') + .6; [[430, 1100], [520, 1180], [380, 1250], [470, 1020], [560, 1250], [330, 1120]].forEach(([x, y], i) => { splat(sw, x, y, bt + i * .22, 1.8 + (i % 3) * .4); drops(sw, x, y, bt + i * .22, 18, 1.5); }); shake(sw, bt, 24, 2.6);
    const redf = html(sw, `<rect width="900" height="1600" fill="${RED}" opacity="0"/>`).firstChild; tl.to(redf, { keyframes: { opacity: [0, .5, .2, .6, .3] }, duration: 1.6 }, bt);
    BLK(ov, E('5c') + .2, E('5c') + 1.4); const scream = html(ov, `<text x="450" y="860" text-anchor="middle" class="bang" font-size="190" fill="#fff" stroke="${RED}" stroke-width="18" paint-order="stroke" opacity="0">PAPA!!</text>`).firstChild; tl.to(scream, { keyframes: { opacity: [0, 1, 1, 0], scale: [.6, 1.1, 1.2, 1.3] }, duration: 1.2, transformOrigin: '50% 50%' }, L('5c') + .0); shake(scream, L('5c') + .1, 20, .6);
    // dawn road
    const dn = html(sc, '<g opacity="0"></g>').firstChild;
    html(dn, `<defs><linearGradient id="p2dn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a4a"/><stop offset=".55" stop-color="#e0804a"/><stop offset="1" stop-color="#3a2018"/></linearGradient></defs><rect width="900" height="1600" fill="url(#p2dn)"/>`);
    const sun = html(dn, `<circle r="130" fill="#ffd8a0" opacity=".9"/>`).firstChild; tl.set(sun, { x: 450, y: 1000 }, 0); tl.to(sun, { y: 760, duration: 12, ease: 'none' }, L('5d') - .2);
    skyline(dn, '#1a0c10', 1020); html(dn, `<path d="M300 1020 q-30 -200 20 -400 M600 1020 q30 -220 -20 -440" stroke="#3a2a30" stroke-width="40" fill="none" opacity=".55" stroke-linecap="round"/><path d="M0 1020 H900 V1600 H0Z" fill="#2a1612"/><path d="M340 1600 L430 1020 H470 L560 1600Z" fill="#3a2218"/>`);
    [[120, 1180, 1], [220, 1300, 1.2], [760, 1190, -1], [680, 1310, -1.2], [60, 1420, 1.4], [840, 1440, -1.4]].forEach(([x, y, k]) => html(dn, `<g transform="translate(${x},${y}) scale(${k},${Math.abs(k)})"><circle cy="-120" r="30" fill="#0a0608"/><path d="M-32 -92 h64 v90 h-64Z" fill="#0a0608"/><path d="M-32 -80 l-14 70 M32 -80 l14 70" stroke="#0a0608" stroke-width="16" stroke-linecap="round"/><circle cx="-10" cy="-118" r="4" fill="#d8ff6a" opacity=".6"/><circle cx="10" cy="-118" r="4" fill="#d8ff6a" opacity=".6"/></g>`));
    const mgw = mk('margot', dn, 450, 1100, { scale: .45, dir: 1 }); const mq = html(mgw.armR, `<g transform="translate(0,48) rotate(24)"><path d="M0 0 L40 -64 Q54 -52 46 -40 Q30 -18 2 -2Z" fill="#f4f0e6" stroke="#8a8478" stroke-width="2"/></g>`);
    tl.set(dn, { opacity: 1 }, L('5d') - .4); tl.to(mgw.pos, { y: 1560, scale: 1.6, duration: 11, ease: 'power1.in' }, L('5d') - .2); walk(mgw, L('5d') - .2, 11, .2, 28);
    for (let i = 0; i < 12; i++) { const e = html(dn, `<circle r="5" fill="#14101e"/>`).firstChild; tl.set(e, { x: 450 + rnd(-6, 6), y: 1120 + i * 36, opacity: 0 }, 0); tl.set(e, { opacity: 1 }, L('5d') + i * .6); }
    caption(ov, 'At dawn, my daughter\nwalked out of Paris.', null, 200, { t: L('5d'), t1: L('5d') + 2.9, size: 44 });
    caption(ov, 'In her hand, she carried my quill.', null, 200, { t: L('5d') + 3.0, t1: E('5d') + .3, size: 42 });
    // the wrist
    const wr = html(sc, '<g opacity="0"></g>').firstChild; html(wr, `<rect width="900" height="1600" fill="#100a0a"/><circle cx="450" cy="800" r="500" fill="#ffcf5a" opacity=".08"/><g transform="translate(450,860)"><path d="M-300 -70 Q0 -100 180 -60 L180 60 Q0 100 -300 80Z" fill="#f0cfb0" stroke="#8a6a50" stroke-width="6"/><ellipse cx="230" cy="0" rx="70" ry="56" fill="#f0cfb0" stroke="#8a6a50" stroke-width="5"/><path d="M200 -30 L330 -190 Q370 -170 340 -130 Q290 -60 230 -4Z" fill="#f4f0e6" stroke="#8a8478" stroke-width="3"/><path class="wv" d="M-40 -10 Q0 -34 60 -18 T170 -20 M-40 14 Q10 36 70 24" stroke="#14101e" stroke-width="7" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>`);
    tl.set(wr, { opacity: 1 }, L('5e') - .3); wr.querySelectorAll('.wv').forEach((v, i) => tl.to(v, { strokeDashoffset: 0, duration: 2.6, ease: 'power1.inOut' }, L('5e') + 2.2 + i * .4)); tl.set(wr, { opacity: 0 }, E('5e') + .2);
    zoomN(wr, L('5e'), 6, 1.0, 1.3, 450, 860, 'sine.inOut');
    const mo = html(ov, `<g opacity="0"><text x="450" y="580" text-anchor="middle" class="bang" font-size="52" fill="#f2efe8">Every list has an author.</text><text x="450" y="690" text-anchor="middle" class="bang" font-size="52" fill="#d8ff6a">Sooner or later, the ink</text><text x="450" y="770" text-anchor="middle" class="bang" font-size="52" fill="#d8ff6a">asks for his name.</text></g>`).firstChild;
    tl.to(mo, { opacity: 1, duration: .6 }, L('5e') + .1).to(mo, { opacity: 0, duration: .5 }, E('5e') + .3);
    const endb = BLK(ov, E('5e') + .5); const ttl = html(ov, `<g opacity="0"><text x="450" y="700" text-anchor="middle" class="bang" font-size="104" fill="#c0181e" letter-spacing="4">REVOLUTION</text><text x="450" y="810" text-anchor="middle" class="bang" font-size="104" fill="#c0181e" letter-spacing="4">OF THE DEAD</text><text x="450" y="900" text-anchor="middle" class="bang" font-size="52" fill="#f2efe8" letter-spacing="8">PART 3 · COMING SOON</text><text x="450" y="980" text-anchor="middle" class="bang" font-size="40" fill="#9a9aa2" letter-spacing="3">NO ONE SLEEPS HERE</text></g>`).firstChild;
    tl.to(ttl, { opacity: 1, duration: .6 }, E('5e') + 1.0);
    vig(ov, .85); vig(sw, .6); vig(dn, .6); sc.appendChild(ov);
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
    ash(SN(1), 0, Z[1], 22, '#9aa0a8', 3.2, .5); ash(SN(2), Z[1], Z[2], 36, '#ff9a3a', 3, .8, true); ash(SN(2), Z[1], Z[2], 26, '#9aa0a8', 3.2, .45);
    ash(SN(3), Z[2], Z[3], 22, '#b8a888', 3, .4); ash(SN(4), Z[3], Z[4], 26, '#9aa0a8', 3.2, .45); ash(SN(5), Z[4], TM.total, 30, '#ffb060', 2.8, .7, true);
    crow(SN(1), 1.0, 300, 400, 1, 1.2); crow(SN(5), L('5d') + 1, 280, 360, 1, 1.4); crow(SN(5), L('5d') + 4, 340, 300, -1, 1.1);
    [[1, L('1d') + .5], [2, L('2b') - .3], [2, L('2c') + .5], [3, L('3d') + .3], [4, L('4a') + 2.4], [5, L('5b') + 2.6], [5, E('5b') + .5]].forEach(([n, t]) => bolt(n, t));
    for (let k = 1; k < 5; k++) wipe(Z[k] - .5);
    const rp = html(SN(4), '<rect width="900" height="1600" fill="#d0101a" opacity="0"/>').firstChild; for (let i = 0; i < 12; i++) tl.to(rp, { keyframes: { opacity: [0, .16, 0] }, duration: .5, ease: 'none' }, L('4b') + i * .7);
  }
