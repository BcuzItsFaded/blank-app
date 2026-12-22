  const shotW = (sc, a, b, ...r) => { window.__W = [a, b]; return shotC(sc, a, b, ...r); };
  /* ============ SIMON SAYS — cast, props, sets (900x1600) ============ */
  let _nu = 0; const nid = p => p + (_nu++);
  const bgV = (w, a, b) => { const id = nid('nb'); html(w, `<defs>${GL(id, a, b)}</defs><rect x="-100" y="-100" width="1100" height="1800" fill="url(#${id})"/>`); };
  const glow = (p, x, y, r, col, a = .4) => { const id = nid('ng'); return html(p, `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`); };
  const SHORT = (c, g = '') => `<path d="M-28 0 Q-33 -44 0 -45 Q33 -44 28 0 L24 -14 Q12 -26 -6 -20 Q-20 -18 -24 -12Z" fill="${c}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>${g}`;
  const MESSY = c => `<path d="M-28 0 Q-36 -34 -24 -38 L-20 -48 L-8 -42 L2 -52 L10 -42 L24 -46 L24 -34 Q34 -28 28 0 L20 -16 L12 -10 L4 -19 L-6 -10 L-14 -19 L-22 -10Z" fill="${c}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`;
  const LONG = c => `<path d="M-27 -4 Q-32 -44 0 -43 Q32 -44 27 -4 Q36 30 30 62 L18 56 Q25 20 21 -10 L-21 -10 Q-25 20 -18 56 L-30 62 Q-36 30 -27 -4Z" fill="${c}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`;
  const BANGS = c => LONG(c) + `<path d="M-25 -8 Q-24 -34 0 -34 Q24 -34 25 -8 L16 -12 L8 -7 L0 -12 L-8 -7 L-16 -12Z" fill="${c}" stroke="#000" stroke-width="3"/>`;
  /* phone hand + bent arm, drawn in head space */
  const ARMPH = (sl, sk) => `<path d="M24 54 L62 74 L34 20" stroke="#000" stroke-width="27" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 54 L62 74 L48 47" stroke="${sl}" stroke-width="18" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M47 44 L36 22" stroke="${sk}" stroke-width="16" stroke-linecap="round"/><rect x="21" y="-14" width="13" height="38" rx="3" fill="#12141c" stroke="#000" stroke-width="3" transform="rotate(-8 27 4)"/><path d="M23 6 h14 M23 13 h14 M25 20 h12" stroke="#000" stroke-width="8" stroke-linecap="round"/><path d="M23 6 h14 M23 13 h14 M25 20 h12" stroke="${sk}" stroke-width="5" stroke-linecap="round"/>`;
  const ARMNOSE = (sl, sk) => `<path d="M-24 54 L-58 72 L-10 16" stroke="#000" stroke-width="25" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-24 54 L-58 72 L-36 47" stroke="${sl}" stroke-width="17" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-34 45 L-19 27" stroke="${sk}" stroke-width="15" stroke-linecap="round"/><path d="M-18 26 L-4 11" stroke="#000" stroke-width="10" stroke-linecap="round"/><path d="M-18 26 L-4 11" stroke="${sk}" stroke-width="6" stroke-linecap="round"/>`;
  const STUB = '<path d="M-17 27 l3 3 M-10 31 l2 3 M10 31 l-2 3 M17 27 l-3 3 M0 34 v2" stroke="#3a2418" stroke-width="2"/>';
  const TEAR = '<path d="M-15 6 Q-18 18 -14 26 M15 6 Q18 18 14 26" stroke="#000" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M-15 6 Q-18 18 -14 26 M15 6 Q18 18 14 26" stroke="#9ad8ff" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  const EY = (r, pr, col = '#f4f0e4', x = 12) => `<g>${[-x, x].map(a => `<ellipse cx="${a}" cy="-1" rx="${r}" ry="${r}" fill="${col}" stroke="#000" stroke-width="2.6"/><circle cx="${a}" cy="-1" r="${pr}" fill="#000"/>${pr > 4 ? `<circle cx="${a + 2}" cy="-3.5" r="1.6" fill="#fff"/>` : ''}`).join('')}</g>`;
  const SMILE = '<path class="mS" d="M-12 20 Q0 30 12 20" stroke="#000" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  const GRIN = '<g class="mS"><path d="M-19 15 Q0 42 19 15 Q0 23 -19 15Z" fill="#f4f0e4" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M-10 19 v7 M-4 21 v9 M4 21 v9 M10 19 v7" stroke="#000" stroke-width="1.5"/></g>';
  const FLAT = '<path class="mS" d="M-8 24 H8" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>';
  const HENLEY = '<path d="M0 2 V34" stroke="#000" stroke-width="3"/><circle cx="4" cy="12" r="2.4" fill="#e8e0cc"/><circle cx="4" cy="24" r="2.4" fill="#e8e0cc"/>';
  const dan = { skin: '#c8946c', top: '#4a6a8a', sleeve: '#4a6a8a', pants: '#2a2f45', shoe: '#2a1a14', face: STUB, bx: HENLEY, mouth: '<path class="mS" d="M-11 27 Q0 20 11 27" stroke="#000" stroke-width="3.4" fill="none" stroke-linecap="round"/>' };
  FIG.dan = { ...dan, hair: SHORT('#2a1a12') };
  FIG.danP = { ...dan, hair: SHORT('#2a1a12', ARMPH('#4a6a8a', '#c8946c')) };
  FIG.danT = { ...FIG.danP, face: STUB + TEAR };
  FIG.danN = { ...dan, face: STUB + TEAR, hair: SHORT('#2a1a12', ARMPH('#4a6a8a', '#c8946c') + ARMNOSE('#4a6a8a', '#c8946c')) };
  FIG.danB = { ...FIG.danP, eyesSVG: EY(8.5, 2.2), mouth: FLAT, face: STUB + '<path d="M-15 8 q-2 8 0 13" stroke="#9ad8ff" stroke-width="2.6" fill="none"/>' };
  const fut = { skin: '#a88a78', top: '#3a3630', sleeve: '#3a3630', pants: '#22222a', shoe: '#14100e', brow: '#8a8a8a', mouth: '<path class="mS" d="M-11 27 Q0 20 11 27" stroke="#000" stroke-width="3.4" fill="none" stroke-linecap="round"/>' };
  const BEARD = '<path d="M-24 10 Q-24 42 0 46 Q24 42 24 10 Q14 16 0 15 Q-14 16 -24 10Z" fill="#8a8680" stroke="#000" stroke-width="3"/><path d="M-22 -16 L-12 10" stroke="#6a1a1a" stroke-width="3.4"/><path d="M-18 6 q5 4 10 1 M18 6 q-5 4 -10 1" stroke="#4a3428" stroke-width="2.4" fill="none"/>';
  FIG.fut = { ...fut, face: BEARD, hair: MESSY('#9a9690') + ARMPH('#3a3630', '#a88a78'), bx: '<path d="M-18 20 l8 14 M10 50 l12 10 M-8 70 l10 8" stroke="#000" stroke-width="3"/>' };
  FIG.futT = { ...FIG.fut, face: BEARD + TEAR };
  const PJ1 = '<path d="M-12 24 l2.5 5 5 .6 -3.8 3.4 1 5 -4.7 -2.6 -4.7 2.6 1 -5 -3.8 -3.4 5 -.6Z M12 58 l2.5 5 5 .6 -3.8 3.4 1 5 -4.7 -2.6 -4.7 2.6 1 -5 -3.8 -3.4 5 -.6Z" fill="#f4e8a0" stroke="#000" stroke-width="1.6"/><path d="M-26 4 H26" stroke="#f4f0e4" stroke-width="6"/>';
  const PJ2 = '<path d="M-25 18 H25 M-23 36 H23 M-22 54 H22 M-23 72 H23 M-25 90 H25" stroke="#e8e4d0" stroke-width="6"/><path d="M0 2 V98" stroke="#000" stroke-width="2.4"/>';
  const em = { skin: '#e8bc9c', top: '#a88ac8', sleeve: '#a88ac8', pants: '#a88ac8', skirt: '#a88ac8', shoe: '#e8bc9c', bx: PJ1, brow: '#3a1e10' };
  FIG.emma = { ...em, hair: BANGS('#3a1e10'), eyesSVG: EY(8.5, 5), mouth: SMILE };
  FIG.emmaC = { ...FIG.emma, eyesSVG: EY(10.5, 8.2), noBrows: true, mouth: GRIN };
  const lu = { skin: '#e8bc9c', top: '#3a8a6a', sleeve: '#3a8a6a', pants: '#3a8a6a', shoe: '#e8bc9c', bx: PJ2, brow: '#8a5a2a' };
  FIG.lucas = { ...lu, hair: MESSY('#b8823a'), eyesSVG: EY(8.5, 5), mouth: SMILE };
  FIG.lucasC = { ...FIG.lucas, eyesSVG: EY(10.5, 8.2), noBrows: true, mouth: GRIN };
  const sa = { skin: '#dcae8c', top: '#c87a3a', sleeve: '#c87a3a', pants: '#3a4460', shoe: '#5a3a2a', brow: '#5a2414', mouth: '<path class="mS" d="M-11 27 Q0 20 11 27" stroke="#000" stroke-width="3.4" fill="none" stroke-linecap="round"/>', hair: LONG('#8a3a1e'), bx: '<path d="M-26 5 H26" stroke="#e8c8a0" stroke-width="8"/>' };
  const BLIP = '<g class="mS"><path d="M-9 23 Q0 19 9 23 Q0 29 -9 23Z" fill="#5a7ab8" stroke="#000" stroke-width="2.6"/></g>';
  FIG.sarah = { ...sa, face: TEAR };
  FIG.sarahF = { ...sa, skin: '#c0a89c', face: TEAR, eyesSVG: EY(10.5, 2.4), noBrows: true, mouth: BLIP };
  const KID = new Set(['emma', 'emmaC', 'lucas', 'lucasC', 'boy', 'pup1', 'pup2', 'pup3']);
  FIG.boy = { skin: '#c8946c', top: '#c8a03a', sleeve: '#c8a03a', pants: '#3a4460', shoe: '#2a1a14', hair: SHORT('#2a1a12') };
  const PUFF = '<g class="mS"><path d="M-6 26 h12" stroke="#000" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="-19" cy="17" rx="10" ry="9" fill="#e87a6a" stroke="#000" stroke-width="2.6"/><ellipse cx="19" cy="17" rx="10" ry="9" fill="#e87a6a" stroke="#000" stroke-width="2.6"/></g>';
  const pup = (top, sk, h) => ({ skin: sk, top, sleeve: top, pants: '#2a2f45', shoe: '#1a1a1a', hair: h, eyesSVG: EY(9.5, 2.6), mouth: PUFF });
  FIG.pup1 = pup('#b83a3a', '#e8a88c', MESSY('#5a3a1a')); FIG.pup2 = pup('#3a7ab8', '#b87a54', BANGS('#14100e')); FIG.pup3 = pup('#d8a83a', '#e8b89c', SHORT('#8a4a1e'));
  FIG.teach = { skin: '#d8a880', top: '#6a8a5a', sleeve: '#6a8a5a', pants: '#5a4a3a', skirt: '#5a4a3a', shoe: '#2a1a14', hair: SHORT('#7a7a80') + '<path d="M-20 -1 h16 M4 -1 h16 M-4 -1 h8" stroke="#000" stroke-width="2.6"/>', face: TEAR };
  FIG.man1 = { skin: '#b8845e', top: '#8a3a3a', sleeve: '#8a3a3a', pants: '#2a2f45', shoe: '#1a1a1a', hair: SHORT('#1a1210') };
  FIG.man2 = { skin: '#d8a880', top: '#4a5a6a', sleeve: '#4a5a6a', pants: '#3a3428', shoe: '#1a1a1a', hair: MESSY('#6a4a2a') };
  /* figure with kid proportions and phone-arm handling */
  const fg = (n, p, x, y, o = {}) => {
    const c = gm(n, p, x, y, o);
    if (KID.has(n)) { const h = c.pos.querySelector('g[transform="translate(0,-252)"]'); h.setAttribute('transform', 'translate(0,-250) scale(1.32)'); }
    if (/^(danP|danT|danB|danN|fut|futT)$/.test(n)) c.armR.setAttribute('visibility', 'hidden');
    const [w0, w1] = window.__W, q = window.__I = (window.__I || 0) + 1, ph = (q * .37) % 1, rp = d => Math.max(0, Math.min(Math.ceil((w1 - w0) / d) + 1, Math.floor((TM.total - w0) / (d + .5)) - 1)), O = { ease: 'sine.inOut', yoyo: true, immediateRender: false, smoothOrigin: false };
    const d1 = 1.1 + ph * .7, sg = q % 2 ? 1 : -1; tl.fromTo(c.head, { rotation: -2.2 * sg, svgOrigin: '0 36' }, { rotation: 2.4 * sg, svgOrigin: '0 36', duration: d1, repeat: rp(d1), ...O }, w0);
    tl.fromTo(c.br, { scaleY: 1, svgOrigin: '0 0' }, { scaleY: 1.014, svgOrigin: '0 0', duration: .95 + ph * .3, repeat: rp(.95), ...O }, w0);
    c.pos.querySelectorAll('.az').forEach((e, i) => tl.fromTo(e, { rotation: -2, svgOrigin: '0 0' }, { rotation: 3, svgOrigin: '0 0', duration: 1.2 + i * .25 + ph * .3, repeat: rp(1.2), ...O }, w0));
    const pu = c.pos.querySelectorAll('.pu'); if (pu.length) [0, 1.6, 0, -1.6, 0].forEach((x, i) => { const t = w0 + .5 + ph * .5 + i * .8; if (t < w1 - .15) tl.to(pu, { x, duration: .12 }, t); });
    return c;
  };
  const flapC = (c, t0, t1, r = .12) => { let o = true, n = 0; tl.set([c.mS, c.mO], { opacity: i => i ? 1 : 0 }, t0); for (let t = t0; t < t1 - .3; t += .46) tl.fromTo(c.head, { y: 0 }, { y: 1.8, duration: .2, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, t); for (let t = t0 + r; t < t1 - .02; t += r * (n % 3 === 1 ? 1.5 : 1), n++) { o = !o; if (o) tl.set(c.mO, { scaleY: [1.1, .6, 1.3, .8, .5][n % 5], scaleX: [1, 1.1, .8, .95, 1.15][n % 5], svgOrigin: '0 26', smoothOrigin: false }, t); tl.set([c.mS, c.mO], { opacity: (o ? [0, 1] : [1, 0]).at ? (x => i => x[i])(o ? [0, 1] : [1, 0]) : 0 }, t); } tl.set([c.mS, c.mO], { opacity: i => i ? 0 : 1 }, t1); };
  const say = (c, ...ks) => ks.forEach(k => { flapC(c, L(k) + .03, E(k) - .05, .11); tl.set(c.mO, { opacity: 0 }, E(k)); tl.set(c.mS, { opacity: 1 }, E(k)); });
  const yell = (c, k) => { flapC(c, L(k) + .03, E(k) - .05, .09); tl.set(c.mO, { opacity: 1 }, E(k)); tl.set(c.mS, { opacity: 0 }, E(k)); };
  const worry = (c, t) => tl.set(c.bCalm, { opacity: 0 }, t).set(c.bWorry, { opacity: 1 }, t).set(c.sweat, { opacity: .9 }, t);
  /* face shot; k = scale */
  const fc = (sc, t0, t1, n, a, b, o = {}) => {
    const g = shotW(sc, t0, t1); bgV(g, b, b); glow(g, 450, 760, 760, a, 1);
    const k = o.k || 9, kid = KID.has(n), cy = o.cy || 760;
    zoomN(g, t0, t1 - t0, o.z0 || 1.0, o.z1 || 1.14, 450, 760, o.ease || 'sine.inOut');
    const c = fg(n, g, 450, cy + (kid ? 250 : 252) * k * .82, { scale: k, dir: o.dir || 1 });
    if (o.glow) glowG(c, o.glow, 26); if (o.blink !== false) blinks([c], t0, t1); if (o.worry) worry(c, t0); if (o.tremble) tremble(c.bob, t0, t1 - t0, o.tremble);
    (o.talk || []).forEach(q => o.yell ? yell(c, q) : say(c, q)); if (o.whip !== false) vWhip(sc, t0); return { g, c };
  };
  /* captions, one colour per speaker */
  const WHO = { D: ['DANIEL', '#e8d49a', '#14100c'], F: ['FUTURE DANIEL', '#a8d0f0', '#0a1a30'], E: ['EMMA', '#f4f0e6', '#7a0a0e'], L: ['LUCAS', '#f4f0e6', '#7a0a0e'] };
  const cap = (ov, key, y = 1215) => {
    const [nm, bg, col] = WHO[TM.w[key]], txt = TM.t[key]; let parts = [];
    (txt.match(/[^.?!]+[.?!]+”?\s*/g) || [txt]).map(x => x.trim()).forEach(x => { const l = parts.length - 1; if (l >= 0 && (parts[l] + ' ' + x).length <= 44) parts[l] += ' ' + x; else parts.push(x); });
    parts = parts.flatMap(x => { const n = Math.ceil(x.length / 46); if (n < 2) return [x]; const out = []; let r = x.split(' '); for (let q = n; q > 1; q--) { const tl2 = r.join(' ').length / q; let bi = 1, bd = 1e9, c = 0; r.slice(0, -1).forEach((w, i) => { c += w.length + 1; const d = Math.abs(c - tl2) - (/,$/.test(w) ? 9 : 0); if (d < bd) { bd = d; bi = i + 1; } }); out.push(r.slice(0, bi).join(' ')); r = r.slice(bi); } return [...out, r.join(' ')]; });
    const tot = parts.join('').length; let t = L(key);
    parts.forEach((pt, pi) => {
      const fit = m => { let n = 1, c = 0; pt.split(' ').forEach(w => { if (c && c + 1 + w.length > m) { n++; c = w.length; } else c += (c ? 1 : 0) + w.length; }); return n; }, lim = (() => { const n = fit(23); let m = 23; while (m > 6 && fit(m - 1) === n && Math.max(...pt.split(' ').map(w => w.length)) < m) m--; return m; })(), d = D(key) * pt.length / tot + (pi === parts.length - 1 ? .22 : 0), ls = ['']; pt.split(' ').forEach(w => { const l = ls.length - 1, n = (ls[l] + ' ' + w).trim(); if (n.length > lim && ls[l]) ls.push(w); else ls[l] = n; });
      const hh = ls.length * 60 + 36, r = pi % 2 ? .7 : -.7;
      const g = html(ov, `<g opacity="0"><g transform="rotate(${r} 450 ${y})"><rect x="76" y="${y + 10}" width="764" height="${hh}" fill="#000"/><rect x="66" y="${y}" width="764" height="${hh}" fill="${bg}" stroke="#000" stroke-width="7"/><rect x="66" y="${y - 40}" width="${nm.length * 17 + 44}" height="42" fill="#000"/><text x="88" y="${y - 9}" class="bang" font-size="28" fill="${bg}" letter-spacing="3">${nm}</text>${ls.map((l, i) => `<text x="448" y="${y + 62 + i * 60}" text-anchor="middle" class="bang" font-size="50" fill="${col}" letter-spacing="1">${esc(l.toUpperCase())}</text>`).join('')}</g></g>`).firstChild;
      tl.fromTo(g, { opacity: 0, scale: .92, svgOrigin: `450 ${y}`, smoothOrigin: false }, { opacity: 1, scale: 1, duration: .12, svgOrigin: `450 ${y}`, smoothOrigin: false, immediateRender: false }, t).to(g, { opacity: 0, duration: .08 }, t + d - .05); t += D(key) * pt.length / tot;
    });
  };
  const chapV = (ov, n, txt, t0, t1) => { const g = html(ov, `<g opacity="0"><rect x="-20" y="150" width="700" height="124" fill="#000" opacity=".85" stroke="#e8c860" stroke-width="4"/><text x="44" y="196" class="bang" font-size="30" fill="#e8c860" letter-spacing="8">${n}</text><text x="44" y="250" class="bang" font-size="50" fill="#f2efe8" letter-spacing="2">${esc(txt)}</text></g>`).firstChild; tl.fromTo(g, { opacity: 0, x: -140 }, { opacity: 1, x: 0, duration: .3, immediateRender: false }, t0).to(g, { opacity: 0, x: -80, duration: .25 }, t1); };
  const say2 = (ov, txt, t0, t1, y, size, col = '#f2efe8') => { const g = html(ov, `<text x="450" y="${y}" text-anchor="middle" class="bang" font-size="${size}" fill="${col}" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="3" opacity="0">${esc(txt)}</text>`).firstChild; tl.fromTo(g, { opacity: 0, scale: 1.5, svgOrigin: `450 ${y}`, smoothOrigin: false }, { opacity: 1, scale: 1, duration: .16, ease: 'power4.in', svgOrigin: `450 ${y}`, smoothOrigin: false, immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t1); return g; };
  const ringFx = (p, x, y, t, col = '#c8a0ff') => [0, .14, .28].forEach(a => shock(p, x, y, t + a, col, 780));
  /* sets */
  const floorB = (w, y, a) => html(w, `<rect x="-100" y="${y}" width="1100" height="700" fill="${a}" stroke="#000" stroke-width="8"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${450 + (i - 5) * 90} ${y} L${450 + (i - 5) * 260} 1700" stroke="#000" stroke-width="4" opacity=".45"/>`).join('')}`);
  const kitchen = (w, o = {}) => {
    bgV(w, '#3a4450', '#5a5a50'); html(w, `<g opacity=".25" stroke="#000" stroke-width="3">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${640 + i * 40} H900"/>`).join('')}${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 60} 640 V960"/>`).join('')}</g>`);
    html(w, `<rect x="40" y="300" width="230" height="280" fill="#6a4a34" stroke="#000" stroke-width="8"/><path d="M155 300 V580" stroke="#000" stroke-width="6"/><rect x="640" y="300" width="230" height="280" fill="#6a4a34" stroke="#000" stroke-width="8"/><path d="M755 300 V580" stroke="#000" stroke-width="6"/><rect x="320" y="330" width="270" height="330" fill="#0c1630" stroke="#000" stroke-width="14"/><circle cx="520" cy="410" r="30" fill="#e8eeff"/><path d="M455 330 V660 M320 495 H590" stroke="#000" stroke-width="9"/><path d="M306 316 Q330 480 312 670 H350 Q340 470 372 316Z M604 316 Q580 480 598 670 H560 Q570 470 538 316Z" fill="#a83a3a" stroke="#000" stroke-width="6"/>`);
    floorB(w, 1080, '#3a3430');
    html(w, `<rect x="-20" y="820" width="940" height="34" fill="#c8c0ac" stroke="#000" stroke-width="7"/><rect x="-20" y="854" width="940" height="250" fill="#54402e" stroke="#000" stroke-width="7"/>${[90, 290, 490, 690].map(x => `<rect x="${x}" y="880" width="150" height="196" fill="#6a4a34" stroke="#000" stroke-width="6"/><circle cx="${x + 128}" cy="970" r="7" fill="#d8b060" stroke="#000" stroke-width="3"/>`).join('')}<path d="M660 820 V730 Q660 700 690 700 Q722 700 722 736" stroke="#000" stroke-width="24" fill="none"/><path d="M660 820 V730 Q660 700 690 700 Q722 700 722 736" stroke="#b8c0c8" stroke-width="13" fill="none"/><ellipse cx="140" cy="812" rx="50" ry="10" fill="#e8e4d8" stroke="#000" stroke-width="5"/><ellipse cx="140" cy="802" rx="46" ry="10" fill="#e8e4d8" stroke="#000" stroke-width="5"/>`);
    glow(w, 450, 180, 720, '#ffc870', .34); html(w, '<path d="M450 0 V120" stroke="#000" stroke-width="7"/><path d="M380 170 Q450 70 520 170Z" fill="#d8a840" stroke="#000" stroke-width="7"/>');
    const wt = html(w, '<path d="M722 742 V822" stroke="#a8e0ff" stroke-width="11" stroke-dasharray="22 7"/>').firstChild; tl.fromTo(wt, { attr: { 'stroke-dashoffset': 0 } }, { attr: { 'stroke-dashoffset': -2900 }, duration: 25, ease: 'none', immediateRender: false }, 0); return wt;
  };
  const doorway = (w) => { bgV(w, '#1c1a24', '#2a2430'); floorB(w, 1080, '#1e1a1e'); html(w, '<rect x="190" y="330" width="520" height="760" fill="#e8b870" stroke="#000" stroke-width="16"/><path d="M190 1090 L20 1500 H880 L710 1090Z" fill="#e8b870" opacity=".3"/><path d="M230 1080 V900 H330 V790 H430 V680 H530 V570 H680 V1080Z" fill="#a8743a" stroke="#000" stroke-width="6"/>'); glow(w, 450, 640, 520, '#ffe0a0', .5); };
  const living = (w, o = {}) => {
    bgV(w, o.a || '#161c30', o.b || '#2e2a40'); html(w, `<rect x="70" y="330" width="230" height="330" fill="#0a1226" stroke="#000" stroke-width="13"/><path d="M185 330 V660 M70 495 H300" stroke="#000" stroke-width="8"/><path d="M70 330 L300 330 L520 1090 L200 1090Z" fill="#9ab4ff" opacity=".09"/><rect x="560" y="350" width="220" height="170" fill="#2a2030" stroke="#8a6a30" stroke-width="12"/>${[610, 670, 730].map((x, i) => `<circle cx="${x}" cy="${430 + (i % 2) * 16}" r="17" fill="#c8a488"/><path d="M${x - 24} 512 Q${x} ${440 + (i % 2) * 16} ${x + 24} 512Z" fill="${['#4a6a8a', '#a88ac8', '#3a8a6a'][i]}"/>`).join('')}`);
    floorB(w, 1040, '#2c2228'); html(w, `<path d="M560 1070 V850 Q560 800 610 800 H900 V1070Z" fill="#5a2a3a" stroke="#000" stroke-width="8"/><rect x="530" y="900" width="390" height="190" rx="22" fill="#6a3444" stroke="#000" stroke-width="8"/><ellipse cx="430" cy="1190" rx="400" ry="70" fill="#4a3a5a" stroke="#000" stroke-width="6"/><path d="M60 1080 V700" stroke="#000" stroke-width="14"/><path d="M0 720 L30 590 H100 L130 720Z" fill="#d8a050" stroke="#000" stroke-width="7"/>`); glow(w, 65, 690, 460, '#ffb050', .42);
  };
  const tally = (n, x0, y0, col = '#9aa8b8') => Array.from({ length: n }, (_, i) => { const x = x0 + (i % 8) * 96, y = y0 + Math.floor(i / 8) * 86; return `<path d="M${x} ${y} v54 M${x + 14} ${y + 3} v52 M${x + 28} ${y} v54 M${x + 42} ${y + 2} v52 M${x - 8} ${y + 46} L${x + 52} ${y + 8}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`; }).join('');
  const futRoom = (w) => { bgV(w, '#0a1420', '#1a2a3a'); html(w, `<g opacity=".55">${tally(56, 74, 300)}</g><rect x="330" y="40" width="240" height="150" fill="#5a7a98" stroke="#000" stroke-width="12"/><path d="M390 40 V190 M450 40 V190 M510 40 V190" stroke="#000" stroke-width="9"/><path d="M330 190 L120 1100 H780 L570 190Z" fill="#9ac8f0" opacity=".12"/>`); floorB(w, 1060, '#121a22'); html(w, '<rect x="610" y="960" width="230" height="22" fill="#3a3028" stroke="#000" stroke-width="6"/><path d="M630 980 V1100 M820 980 V1100" stroke="#000" stroke-width="12"/><rect x="650" y="890" width="60" height="72" fill="#2a1a14" stroke="#c8b070" stroke-width="5"/><circle cx="680" cy="920" r="11" fill="#c8a488"/>'); };
