  /* ===================== DON'T OPEN THE WINDOW — Part 4: The Last Doorway (16:9) ===================== */
  /* ---- cast additions ---- */
  CAST.manT = { ...CAST.man, face: CAST.man.face + '<path d="M18 -14 l14 22 M24 -16 l12 18 M-30 26 l10 12" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round"/>', bodyExtra: CAST.man.bodyExtra + '<path d="M-29 -60 l10 6 -6 6 12 4 -10 8 h-6Z M20 -90 l9 4 -3 9 6 6 -12 0Z" fill="#141720"/><path d="M-22 -100 l6 10 M16 -70 l6 8" stroke="#141720" stroke-width="3"/>' };
  CAST.ym = { ...CAST.man, front: '<path d="M-46 -4 Q-50 -58 0 -58 Q50 -58 46 -4 Q30 -36 -10 -34 Q-34 -30 -46 -4Z" fill="#4a3020"/>', face: '' };
  CAST.sarah = person('#ecdcd4', '#7d8fb0', '#4a5878', '#333', '<path d="M-46 -2 Q-54 -60 0 -60 Q54 -60 46 -2 Q34 -36 0 -36 Q-34 -36 -46 -2Z" fill="#2e2018"/>', { back: '<path d="M-48 -10 Q-62 60 -44 84 L44 84 Q62 60 48 -10Z" fill="#2e2018"/>', face: '<circle cx="-28" cy="18" r="6" fill="#ff9aa8" opacity=".3"/><circle cx="28" cy="18" r="6" fill="#ff9aa8" opacity=".3"/>' });
  CAST.girl = person('#f6d3b0', '#f472b6', '#7c3aed', '#fff', '<path d="M-44 -6 Q-50 -50 0 -52 Q50 -50 44 -6 Q30 -28 4 -26 Q-24 -28 -44 -6Z" fill="#3a2418"/>', { head: 1.45, back: '<circle cx="-50" cy="-10" r="18" fill="#3a2418"/><circle cx="50" cy="-10" r="18" fill="#3a2418"/><circle cx="-38" cy="-20" r="6" fill="#f472b6"/><circle cx="38" cy="-20" r="6" fill="#f472b6"/>', face: '<circle cx="-27" cy="20" r="8" fill="#ff8aa0" opacity=".5"/><circle cx="27" cy="20" r="8" fill="#ff8aa0" opacity=".5"/>' });
  CAST.nA = person('#e9c4a4', '#6b7280', '#374151', '#222', hairP('#3b2a1a'));
  CAST.nB = person('#c98e62', '#9a3412', '#1f2937', '#222', '<path d="M-46 -2 Q-54 -58 0 -58 Q54 -58 46 -2 Q34 -34 0 -34 Q-34 -34 -46 -2Z" fill="#1a1210"/>', { back: '<path d="M-48 -10 Q-58 40 -44 62 L44 62 Q58 40 48 -10Z" fill="#1a1210"/>' });
  CAST.nC = person('#f2d4bc', '#0f766e', '#334155', '#222', hairP('#b45309'));
  CAST.nD = person('#8a5a3c', '#7c3aed', '#1e293b', '#222', hairP('#0d0a08'));

  /* ---- staging helpers ---- */
  const M4 = (n, p, x, y, s, dir = 1, o = {}) => { const c = mk(n, p, x, y, { scale: s, dir, ...o }); c.k = 1.12 * s; c.ht = (152 + 44 * (CAST[n].head || 1)) * 1.12 * s; return c; };
  const turn4 = (c, d, t) => fc(c, d, c.k, t);
  const lay4 = n => { const S = Sn(n), sc = $('#s' + n); sceneIn(n, S); const pan = html(sc, ''), cam = html(pan, ''), w = html(cam, ''), ov = html(sc, ''); return { S, sc, pan, cam, w, ov }; };
  const breathe4 = (cs, t0, t1) => cs.forEach((c, i) => { const p = 1.2 + (i % 4) * .17; tl.fromTo(c.root, { scaleY: 1 }, { scaleY: 1.03, duration: p, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / p)), ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, t0 + i * .3); });
  const sway4 = (c, t0, t1, a = 3, p = 1.6) => tl.fromTo(c.root, { rotation: -a }, { rotation: a, duration: p, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / p)), ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, t0);
  const arm4 = (c, side, r, t, d = .25) => tl.to(side === 'R' ? c.armR : c.armL, { rotation: r, duration: d, transformOrigin: TOP }, t);
  const gest4 = (c, key, side = 'R', a0 = -35, a1 = -65, back = 0) => { const arm = side === 'R' ? c.armR : c.armL, t = L(key), d = D(key);
    tl.to(arm, { rotation: a0, duration: .22, transformOrigin: TOP }, t).fromTo(arm, { rotation: a0 }, { rotation: a1, duration: .42, yoyo: true, repeat: Math.max(1, Math.floor(d / .42) - 1), ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t + .22).to(arm, { rotation: back, duration: .3, transformOrigin: TOP }, t + d + .05); };
  const nod4 = (c, key, a = 5) => { const t = L(key), d = D(key); tl.fromTo(headOf(c), { rotation: 0 }, { rotation: a, duration: .3, yoyo: true, repeat: Math.max(1, Math.floor(d / .3) - 1), ease: 'sine.inOut', transformOrigin: '50% 90%', immediateRender: false }, t).to(headOf(c), { rotation: 0, duration: .2, transformOrigin: '50% 90%' }, t + d + .05); };
  const hop4 = (c, t, h = 30) => tl.fromTo(c.bob, { y: 0 }, { y: -h, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, t);
  const dup4 = (c, t = 0, sx = 1) => { hollow(c, t); grinOn(c, t, sx); return c; };
  const tears4 = (p, x, y, t0, d) => { for (let i = 0; i < Math.floor(d / .45); i++) { const e = html(p, `<path d="M0 0 Q-5 8 0 12 Q5 8 0 0Z" fill="#8fd3ff" stroke="#e6f6ff" stroke-width="1" opacity="0"/>`).firstChild, xx = x + (i % 2 ? 22 : -22); tl.fromTo(e, { x: xx, y, opacity: .95 }, { y: y + 70, opacity: 0, duration: .8, ease: 'power1.in', immediateRender: false }, t0 + i * .45); } };
  const detBrows = (c, t, t1) => { const g = html(headOf(c), `<g opacity="0"><path d="M-25 -16 L-8 -8 M25 -16 L8 -8" stroke="#3a2a22" stroke-width="4.2" fill="none" stroke-linecap="round"/></g>`).firstChild; tl.set(g, { opacity: 1 }, t).set(c.bCalm, { opacity: 0 }, t).set(c.bWorry, { opacity: 0 }, t); if (t1) tl.set(g, { opacity: 0 }, t1); return g; };
  const closedEyes = (c, t, t1) => { const g = html(headOf(c), `<g opacity="0"><path d="M-23 6 Q-16 12 -9 6 M9 6 Q16 12 23 6" stroke="#1b1b1b" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`).firstChild; tl.set(g, { opacity: 1 }, t).set(c.eyes, { opacity: 0 }, t); if (t1) tl.set(g, { opacity: 0 }, t1).set(c.eyes, { opacity: 1 }, t1); return g; };
  const STONE = '<g class="stoneH"><path d="M-16 -8 L4 -18 L18 -4 L10 14 L-12 12Z" fill="#7a7d84" stroke="#2e3036" stroke-width="3.5"/><path d="M0 -16 L-2 -2 L6 4 L2 12" stroke="#1a1c20" stroke-width="2.6" fill="none"/><path d="M-10 -4 l8 -6" stroke="#b8bcc6" stroke-width="2" opacity=".6"/></g>';
  const HOLDSTONE = `<g transform="translate(6,60)">${STONE}</g>`;
  const stoneAt = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><circle r="34" fill="url(#glowC)" opacity=".0" class="sg"/>${STONE}</g>`).firstChild;
  const pulse4 = (el, t0, t1, a = .2, b = 1, p = .4) => tl.fromTo(el, { opacity: a }, { opacity: b, duration: p, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / p) - 1), ease: 'sine.inOut', immediateRender: false }, t0);
  const scr4 = (x, y, z) => [z.ox + (x - z.ox) * z.s + (z.px || 0), z.oy + (y - z.oy) * z.s + (z.py || 0)];
  const blk4 = (p, a = 0, col = '#000') => html(p, `<rect x="-200" y="-200" width="2000" height="1300" fill="${col}" opacity="${a}"/>`).firstChild;
  const fadeX = (t, d1 = .45, d2 = .45) => tl.to('#fade', { opacity: 1, duration: d1 }, t - d1).to('#fade', { opacity: 0, duration: d2 }, t + .12);
  const flash4 = (p, t, a = .9, col = '#fff', d = .5) => { const f = blk4(p, 0, col); tl.fromTo(f, { opacity: 0 }, { opacity: a, duration: .06, immediateRender: false }, t).to(f, { opacity: 0, duration: d }, t + .08); return f; };
  const quake = (el, t, d, amp = 8) => { const n = Math.floor(d / .05); tl.to(el, { keyframes: { x: Array.from({ length: n }, (_, i) => i === n - 1 ? 0 : rnd(-amp, amp)), y: Array.from({ length: n }, (_, i) => i === n - 1 ? 0 : rnd(-amp * .6, amp * .6)) }, duration: d, ease: 'none' }, t); };
  const shock4 = (p, x, y, t, col = '#cfe8ff', n = 3, r = 900) => { for (let i = 0; i < n; i++) { const c = html(p, `<ellipse cx="${x}" cy="${y}" rx="40" ry="16" fill="none" stroke="${col}" stroke-width="14" opacity="0"/>`).firstChild; tl.fromTo(c, { attr: { rx: 30, ry: 12 }, opacity: .95, 'stroke-width': 18 }, { attr: { rx: r, ry: r * .38 }, opacity: 0, 'stroke-width': 2, duration: 1.1, ease: 'power2.out', immediateRender: false }, t + i * .16); } };
  const dust4 = (p, n, x0, x1, y0, y1, t0, d, col = '#a8a090') => { for (let i = 0; i < n; i++) { const m = html(p, `<circle r="${rnd(1.5, 3.5)}" fill="${col}" opacity="0"/>`).firstChild, x = rnd(x0, x1), tt = t0 + rnd(0, Math.max(.1, d - 1.6)); tl.fromTo(m, { x, y: y0, opacity: .8 }, { x: x + rnd(-30, 30), y: rnd(y0 + (y1 - y0) * .5, y1), opacity: 0, duration: 1.6, ease: 'power1.in', immediateRender: false }, tt); } };
  const leaves4 = (p, n, t0, d, toX, toY) => { for (let i = 0; i < n; i++) { const lf = html(p, `<path d="M0 0 q8 -8 16 0 q-8 8 -16 0Z" fill="${['#4a5a2a', '#6a4a22', '#3a2a1a', '#8a6a3a'][i % 4]}" opacity="0"/>`).firstChild, x = rnd(-100, 1700), y = rnd(500, 900), tt = t0 + rnd(0, Math.max(.2, d - 1)); tl.fromTo(lf, { x, y, opacity: .9, rotation: 0 }, { x: toX + rnd(-20, 20), y: toY + rnd(-30, 30), rotation: rnd(-720, 720), opacity: 0, duration: rnd(.7, 1.2), ease: 'power2.in', immediateRender: false }, tt); } };
  const wind4 = (p, n, t0, d, toX, toY) => { for (let i = 0; i < n; i++) { const ln = html(p, `<line x1="0" y1="0" x2="90" y2="0" stroke="#e8dcff" stroke-width="3" stroke-linecap="round" opacity="0"/>`).firstChild, a = rnd(0, Math.PI * 2), r = rnd(500, 900), tt = t0 + rnd(0, Math.max(.2, d - .6)); gsap.set(ln, { rotation: a * 180 / Math.PI + 180, x: toX + Math.cos(a) * r, y: toY + Math.sin(a) * r * .6 }); tl.fromTo(ln, { x: toX + Math.cos(a) * r, y: toY + Math.sin(a) * r * .6, opacity: 0 }, { x: toX, y: toY, opacity: .7, duration: .55, ease: 'power2.in', immediateRender: false }, tt).set(ln, { opacity: 0 }, tt + .56); } };
  const typeOn = (el, t, d) => { const len = 600; tl.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: d, ease: 'none', immediateRender: false }, t); };

  /* ---- speech bubble for 16:9: (sx,sy) = point the tail aims at (top of speaker's head, screen coords) ---- */
  function say(p, text, sx, sy, key, o = {}) {
    const lines = text.split('\n'), maxc = Math.max(...lines.map(l => l.length)), size = o.size || 36, lh = size * 1.14;
    const w = Math.max(150, maxc * size * .5 + 56), h = 24 + lines.length * lh, bg = o.bg || '#fff', st = o.stroke || '#1b1230';
    let bx = sx + (o.dx || 0); bx = Math.max(w / 2 + 16, Math.min(1584 - w / 2, bx));
    let by = sy - (o.dy ?? 46) - h; by = Math.max(12, Math.min(880 - h, by));
    const tb = Math.max(bx - w / 2 + 44, Math.min(bx + w / 2 - 44, sx)), tipY = Math.max(by + h + 16, sy - 6);
    const tail = o.noTail ? '' : `<path d="M${tb - 20} ${by + h - 3} L${sx} ${tipY} L${tb + 20} ${by + h - 3}Z" fill="${bg}" stroke="${st}" stroke-width="5" stroke-linejoin="round"/>`;
    const fix = o.noTail ? '' : `<path d="M${tb - 17} ${by + h - 1} L${sx} ${tipY - 7} L${tb + 17} ${by + h - 1}Z" fill="${bg}"/>`;
    const txt = lines.map((l, i) => `<text x="${bx}" y="${by + 13 + size * .86 + i * lh}" text-anchor="middle" class="bang" font-size="${size}" fill="${o.fill || '#1b1230'}">${esc(l)}</text>`).join('');
    const g = html(p, `<g opacity="0">${tail}<rect x="${bx - w / 2}" y="${by}" width="${w}" height="${h}" rx="28" fill="${bg}" stroke="${st}" stroke-width="5"/>${fix}${txt}</g>`).firstChild;
    const t0 = (o.t ?? L(key)) - .05, d = (o.d ?? D(key)) + .35, oy = o.noTail ? by + h / 2 : tipY, ox = o.noTail ? bx : sx;
    tl.fromTo(g, { opacity: 0, scale: .5, svgOrigin: `${ox} ${oy}` }, { opacity: 1, scale: 1, svgOrigin: `${ox} ${oy}`, duration: .22, ease: 'back.out(2.4)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t0 + d);
    if (o.shake) tl.fromTo(g, { x: -3 }, { x: 3, duration: .05, yoyo: true, repeat: Math.floor(d / .05), ease: 'none', immediateRender: false }, t0 + .2);
    return g;
  }
  const EVIL = { bg: '#10101a', fill: '#ef4444', stroke: '#8a2a2a' }, MOMB = { bg: '#fdf0e6', fill: '#8a3a4a', stroke: '#c9a888' }, MANB = { fill: '#2f3542' };

  /* ---- props & sets ---- */
  let wid4 = 0;
  function win4(p, x, y, w, h, o = {}) { // sash window, top-left x,y. returns {g, in, sash}
    const id = 'w4c' + (++wid4), fr = o.frame || '#e8e0d0';
    const g = html(p, `<g><defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" fill="${fr}" stroke="#2a2420" stroke-width="5"/>
      <g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#070a12"/><rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.lit || '#ffd890'}"/><g class="in"></g><rect x="${x}" y="${y}" width="${w}" height="${h / 2}" fill="#cfe8ff" opacity=".12"/>
      <g class="sash"><rect x="${x}" y="${y + h / 2}" width="${w}" height="${h / 2}" fill="#9fc4e8" opacity="${o.glass ?? .3}"/><rect x="${x + 4}" y="${y + h / 2 + 4}" width="${w - 8}" height="${h / 2 - 8}" fill="none" stroke="${fr}" stroke-width="9"/><path d="M${x + 14} ${y + h * .62} l${w * .25} -${h * .08}" stroke="#fff" stroke-width="4" opacity=".35"/></g></g>
      <rect x="${x - 20}" y="${y + h + 8}" width="${w + 40}" height="12" fill="${fr}" stroke="#2a2420" stroke-width="4"/></g>`).firstChild;
    return { g, in: g.querySelector('.in'), sash: g.querySelector('.sash'), lit: g.querySelector('.lit'), x, y, w, h };
  }
  function townArt(p, W, H, o = {}) { // abandoned town art centred on 0,0 spanning W x H
    const id = 'tw' + (++wid4);
    return html(p, `<defs>${GL(id, o.sky1 || '#2a2e30', o.sky2 || '#6a7068')}</defs><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" fill="url(#${id})"/>
      <circle cx="${W * .22}" cy="${-H * .3}" r="${H * .06}" fill="#cfd0c4" opacity=".5"/>
      ${[[-.48, .12, .14, .3], [-.32, .04, .1, .38], [-.2, .14, .12, .26], [.26, .1, .1, .32], [.38, .02, .13, .44]].map(([x, y, w, h]) => `<path d="M${x * W} ${H * .2} V${(y - h) * H * .9} l${w * W * .3} ${-h * H * .1} l${w * W * .7} ${h * H * .14} V${H * .2}Z" fill="#3a3e3c"/><rect x="${(x + w * .2) * W}" y="${(y - h * .7) * H * .9}" width="${w * W * .18}" height="${H * .05}" fill="#1a1c1c"/>`).join('')}
      <g transform="translate(${W * .06},${H * .2})"><rect x="${-W * .07}" y="${-H * .34}" width="${W * .14}" height="${H * .34}" fill="#2e3230"/><path d="M${-W * .08} ${-H * .34} L0 ${-H * .46} L${W * .08} ${-H * .34}Z" fill="#262a28"/><rect x="${-W * .018}" y="${-H * .62}" width="${W * .036}" height="${H * .18}" fill="#262a28"/><path d="M${-W * .03} ${-H * .62} L0 ${-H * .72} L${W * .03} ${-H * .62}Z" fill="#202422"/><path d="M0 ${-H * .74} V${-H * .8} M${-W * .012} ${-H * .77} H${W * .012}" stroke="#202422" stroke-width="${Math.max(2, W * .006)}"/><rect x="${-W * .02}" y="${-H * .14}" width="${W * .04}" height="${H * .14}" fill="#111"/></g>
      <rect x="${-W / 2}" y="${H * .2}" width="${W}" height="${H * .3}" fill="#4a4e48"/><rect x="${-W / 2}" y="${H * .05}" width="${W}" height="${H * .25}" fill="#9aa094" opacity=".25"/>`);
  }
  function portal4(p, x, y, o = {}) { // returns {g, sz, rim, rings}; base ellipse rx 100 ry 190
    const id = 'pc' + (++wid4), g = html(p, `<g transform="translate(${x},${y})"></g>`).firstChild;
    const sz = html(g, `<g class="sz"><defs><clipPath id="${id}"><ellipse rx="100" ry="190"/></clipPath></defs><ellipse rx="150" ry="250" fill="url(#glowC)" opacity=".75" class="halo"/><g clip-path="url(#${id})"><g class="town" transform="scale(.32)"></g><g class="rings">${[1, 2, 3].map(i => `<ellipse rx="${i * 34}" ry="${i * 64}" fill="none" stroke="#e8f4ff" stroke-width="4" opacity=".35"/>`).join('')}</g></g><ellipse rx="100" ry="190" fill="none" stroke="#f4fbff" stroke-width="7" class="rim"/></g>`).firstChild;
    townArt(sz.querySelector('.town'), 700, 1300, o);
    return { g, sz, rings: sz.querySelector('.rings'), halo: sz.querySelector('.halo'), town: sz.querySelector('.town') };
  }
  function shade4(p, x, y, s = 1, dir = 1, o = {}) { // faceless shadow creature, feet at 0,0
    const g = html(p, `<g><g class="fl" transform="scale(${dir * s} ${s})"><g class="bd"><ellipse cx="0" cy="2" rx="50" ry="8" fill="#000" opacity="${o.noShadow ? 0 : .35}"/>
      <path d="M-16 -170 Q-26 -90 -30 0 M16 -170 Q26 -90 32 0" stroke="#08060c" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M-28 -330 Q-34 -250 -18 -170 L18 -170 Q34 -250 28 -330 Q0 -350 -28 -330Z" fill="#08060c" stroke="#3a1a5a" stroke-width="3"/>
      <g transform="translate(-26,-322)"><g class="aL"><path d="M0 0 Q-30 120 -16 250" stroke="#08060c" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-16 250 l-14 34 M-16 250 l0 38 M-16 250 l12 32" stroke="#08060c" stroke-width="5" stroke-linecap="round"/></g></g>
      <g transform="translate(26,-322)"><g class="aR"><path d="M0 0 Q30 120 16 250" stroke="#08060c" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M16 250 l14 34 M16 250 l0 38 M16 250 l-12 32" stroke="#08060c" stroke-width="5" stroke-linecap="round"/></g></g>
      <ellipse cx="0" cy="-380" rx="32" ry="44" fill="#08060c" stroke="#3a1a5a" stroke-width="3"/>${o.grin ? '<path d="M-20 -366 Q0 -346 20 -366 Q0 -356 -20 -366Z" fill="#e8e2d8"/><circle cx="-11" cy="-392" r="3.4" fill="#e8e2d8"/><circle cx="11" cy="-392" r="3.4" fill="#e8e2d8"/>' : ''}</g></g></g>`).firstChild;
    gsap.set(g, { x, y });
    return { pos: g, bd: g.querySelector('.bd'), aL: g.querySelector('.aL'), aR: g.querySelector('.aR') };
  }
  const shadeWalk = (c, t, d, rate = .32) => { tl.fromTo(c.aL, { rotation: -14 }, { rotation: 14, duration: rate, yoyo: true, repeat: Math.max(1, Math.round(d / rate)), ease: 'sine.inOut', svgOrigin: '0 0', immediateRender: false }, t).fromTo(c.aR, { rotation: 14 }, { rotation: -14, duration: rate, yoyo: true, repeat: Math.max(1, Math.round(d / rate)), ease: 'sine.inOut', svgOrigin: '0 0', immediateRender: false }, t).fromTo(c.bd, { y: 0 }, { y: -8, duration: rate / 2, yoyo: true, repeat: Math.max(1, Math.round(d / rate * 2)), ease: 'sine.inOut', immediateRender: false }, t); };
  function nightSky4(p, id, x0 = -200, W = 2000, H = 900, a = '#05070f', b = '#1c2840') {
    html(p, `<defs>${GL(id, a, b)}</defs><rect x="${x0}" y="-100" width="${W}" height="${H + 100}" fill="url(#${id})"/>${Array.from({ length: Math.floor(W / 30) }, () => `<circle cx="${(x0 + rnd(0, W)) | 0}" cy="${rnd(0, 420) | 0}" r="${rnd(.8, 2.2).toFixed(1)}" fill="#fff" opacity="${rnd(.25, .8).toFixed(2)}"/>`).join('')}`);
  }
  function house4(p, x, y, s, col, roof, n = 2) { // small neighbour house; returns window rects
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><rect x="-130" y="-230" width="260" height="230" fill="${col}" stroke="#14161c" stroke-width="5"/><path d="M-150 -230 L0 -330 L150 -230Z" fill="${roof}" stroke="#14161c" stroke-width="5" stroke-linejoin="round"/><rect x="-26" y="-110" width="52" height="110" fill="#2a2420"/>
      ${[-80, 80].map(wx => `<rect class="nw" x="${wx - 30}" y="-190" width="60" height="64" fill="#141824" stroke="#d8d0c0" stroke-width="6"/><rect class="ns" x="${wx - 30}" y="-158" width="60" height="32" fill="#8aa0b8" opacity=".35"/>`).join('')}</g>`).firstChild;
    return { g, nw: [...g.querySelectorAll('.nw')], ns: [...g.querySelectorAll('.ns')] };
  }
  function lamp4(p, x, gy, h = 420) {
    const g = html(p, `<g transform="translate(${x},${gy})"><ellipse cx="160" cy="4" rx="190" ry="12" fill="#000" opacity=".45" transform="skewX(-30)"/><rect x="-7" y="${-h}" width="14" height="${h}" fill="#2a2e38"/><path d="M0 ${-h} q40 -30 80 0" stroke="#2a2e38" stroke-width="10" fill="none"/><rect x="62" y="${-h + 2}" width="40" height="14" rx="4" fill="#3a3e48"/>
      <g class="lg"><path d="M66 ${-h + 16} L-60 0 L230 0 L98 ${-h + 16}Z" fill="#ffe8a0" opacity=".16"/><ellipse cx="82" cy="0" rx="150" ry="22" fill="#ffe8a0" opacity=".22"/><circle cx="82" cy="${-h + 18}" r="60" fill="url(#glowY)" opacity=".8"/></g></g>`).firstChild;
    return { g, lg: g.querySelector('.lg') };
  }
  const flick4 = (el, t, d, lo = .1) => { const n = Math.max(3, Math.round(d / .07)); tl.to(el, { keyframes: { opacity: Array.from({ length: n }, (_, i) => i === n - 1 ? 1 : (i % 2 ? rnd(lo, .5) : rnd(.6, 1))) }, duration: d, ease: 'none' }, t); };
  function car4(p, x, y, s = 1, col = '#5a6e8a') {
    const o = html(p, '<g></g>').firstChild; gsap.set(o, { x, y });
    html(o, `<g transform="scale(${s})"><ellipse cx="0" cy="4" rx="250" ry="14" fill="#000" opacity=".5"/><path d="M-240 -30 Q-240 -90 -180 -96 L-110 -100 Q-70 -170 10 -172 L90 -170 Q150 -150 180 -100 L220 -92 Q250 -80 248 -30Z" fill="${col}" stroke="#14161c" stroke-width="6"/><path d="M-90 -104 Q-60 -158 4 -160 L4 -104Z M20 -104 V-160 L84 -158 Q130 -140 156 -104Z" fill="#1a2232" stroke="#14161c" stroke-width="4"/><path d="M-100 -60 H220" stroke="#00000033" stroke-width="6"/>
      <circle cx="-140" cy="-30" r="42" fill="#15161a"/><circle cx="-140" cy="-30" r="18" fill="#8a8e98"/><circle cx="150" cy="-30" r="42" fill="#15161a"/><circle cx="150" cy="-30" r="18" fill="#8a8e98"/><rect x="226" y="-84" width="20" height="16" rx="4" fill="#ffe8a0" opacity=".6"/><rect x="-246" y="-84" width="12" height="16" rx="3" fill="#c0392b"/></g>`);
    return o;
  }
  function garage4(w, id, red = 0) {
    html(w, `<defs>${GL(id, '#3a3430', '#4a4038')}${GL(id + 'f', '#4a4844', '#2a2826')}</defs><rect x="-200" y="-100" width="2000" height="820" fill="url(#${id})"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 150} 0 V700" stroke="#2e2824" stroke-width="6" opacity=".6"/>`).join('')}
      <rect x="-200" y="700" width="2000" height="300" fill="url(#${id}f)"/><path d="M-200 700 H1800" stroke="#1e1c1a" stroke-width="8"/><path d="M300 900 L420 700 M900 900 L900 700 M1500 900 L1380 700" stroke="#3a3836" stroke-width="3" opacity=".6"/><ellipse cx="1000" cy="820" rx="120" ry="18" fill="#1a1816" opacity=".5"/>
      <rect x="470" y="150" width="120" height="100" fill="#0e1424" stroke="#5a4a3a" stroke-width="10" class="gwin"/><rect class="gred" x="470" y="150" width="120" height="100" fill="#8a1a12" opacity="${red}"/><path d="M530 150 V250 M470 200 H590" stroke="#5a4a3a" stroke-width="6"/>
      <rect x="640" y="250" width="440" height="230" fill="#8a6a44" stroke="#4a3420" stroke-width="6"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${660 + (i % 10) * 44}" cy="${272 + Math.floor(i / 10) * 52}" r="3" fill="#4a3420"/>`).join('')}
      <path d="M690 300 v90 M682 300 h16 M760 300 l20 80 l-10 4Z M840 290 a24 24 0 1 0 1 0 M920 300 v100 M908 300 h24 v20 h-24Z M1000 300 l30 70 M1000 300 l-20 70" stroke="#2a2a30" stroke-width="8" fill="none" stroke-linecap="round"/>
      <rect x="600" y="560" width="560" height="26" fill="#6a4426" stroke="#2a180a" stroke-width="5"/><rect x="620" y="586" width="22" height="180" fill="#4a2e16"/><rect x="1118" y="586" width="22" height="180" fill="#4a2e16"/><rect x="640" y="660" width="480" height="14" fill="#4a2e16"/><rect x="680" y="610" width="80" height="50" fill="#3a5a8a"/><rect x="1020" y="620" width="70" height="40" fill="#8a2a1a"/>
      <rect x="1190" y="170" width="380" height="530" fill="#1a1416"/><rect x="1176" y="160" width="408" height="16" fill="#2a2420"/><rect x="1176" y="160" width="16" height="540" fill="#2a2420"/><rect x="1568" y="160" width="16" height="540" fill="#2a2420"/>
      <rect x="-40" y="420" width="190" height="280" fill="#6a5a44" stroke="#3a2e20" stroke-width="5"/><rect x="-30" y="430" width="80" height="60" fill="#8a7a5a"/><rect x="60" y="500" width="80" height="70" fill="#7a6a4a"/><rect x="-20" y="590" width="150" height="100" fill="#8a7650"/>`);
    // outside view behind the garage door + the door itself (clipped)
    const cid = id + 'dc';
    const out = html(w, `<g><defs><clipPath id="${cid}"><rect x="1192" y="176" width="376" height="524"/></clipPath></defs><g clip-path="url(#${cid})"><g class="outside"><rect x="1192" y="176" width="376" height="524" fill="#2a0806"/><rect x="1192" y="176" width="376" height="300" fill="#5a1410"/><circle cx="1500" cy="260" r="30" fill="#ff8a6a" opacity=".6"/><rect x="1192" y="560" width="376" height="140" fill="#2a2420"/><path d="M1192 600 H1568" stroke="#3a3430" stroke-width="4"/></g><g class="cars"></g><g class="door">${Array.from({ length: 6 }, (_, i) => `<rect x="1192" y="${176 + i * 88}" width="376" height="88" fill="#c8c0b0" stroke="#6a645a" stroke-width="5"/><rect x="1212" y="${192 + i * 88}" width="336" height="56" fill="none" stroke="#a8a090" stroke-width="4"/>`).join('')}<rect x="1360" y="660" width="40" height="12" rx="4" fill="#6a645a"/></g></g></g>`).firstChild;
    // bulb
    const bulb = html(w, `<g transform="translate(860,0)"><g class="bb"><line x1="0" y1="0" x2="0" y2="170" stroke="#1a1a1a" stroke-width="4"/><circle cx="0" cy="184" r="16" fill="#fff4c0"/><circle cx="0" cy="184" r="240" fill="url(#glowY)" opacity=".35"/></g></g>`).firstChild.firstChild;
    return { out, door: out.querySelector('.door'), outside: out.querySelector('.outside'), cars: out.querySelector('.cars'), cid, bulb, gred: w.querySelector('.gred') };
  }
  const swingBulb = (b, t0, t1, a = 6) => tl.fromTo(b, { rotation: -a }, { rotation: a, duration: 1.7, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / 1.7)), ease: 'sine.inOut', svgOrigin: '0 0', immediateRender: false }, t0);
  function mirror4(w, x, y, wd, ht, id) { // old mirror leaning (small, wide-shot version)
    const g = html(w, `<g transform="translate(${x},${y}) rotate(-4)"><defs><clipPath id="${id}"><rect x="${-wd / 2}" y="${-ht}" width="${wd}" height="${ht}" rx="14"/></clipPath></defs><rect x="${-wd / 2 - 18}" y="${-ht - 18}" width="${wd + 36}" height="${ht + 36}" rx="22" fill="#7a5a2a" stroke="#3a2a10" stroke-width="7"/><g clip-path="url(#${id})"><g class="mi"><rect x="${-wd / 2}" y="${-ht}" width="${wd}" height="${ht}" fill="#6a7880"/></g><rect class="mb" x="${-wd / 2}" y="${-ht}" width="${wd}" height="${ht}" fill="#000" opacity="0"/><path d="M${-wd / 2 + 20} ${-ht + 30} l50 -20 M${-wd / 2 + 14} ${-ht + 80} l90 -40" stroke="#fff" stroke-width="6" opacity=".25"/></g></g>`).firstChild;
    return { g, mi: g.querySelector('.mi'), mb: g.querySelector('.mb') };
  }
  function yard4(w, id, mode = 'red') { // backyard. shed at 820-1180, house far left (-900..-200)
    const sky = mode === 'red' ? ['#12030a', '#4a0c10', '#9a2a14'] : mode === 'dawn' ? ['#4a78c8', '#f4a6a0', '#ffd890'] : ['#05070f', '#14203a', '#26344e'];
    html(w, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs><rect x="-1400" y="-200" width="4400" height="1000" fill="url(#${id})"/>`);
    const sun = mode === 'dawn' ? html(w, `<g><circle cx="1350" cy="560" r="300" fill="url(#glowY)" opacity=".9"/><circle cx="1350" cy="560" r="70" fill="#fff4c0"/></g>`).firstChild : html(w, `<g><circle cx="1300" cy="140" r="46" fill="${mode === 'red' ? '#ff6a4a' : '#e8eef6'}" opacity=".85"/><circle cx="1300" cy="140" r="140" fill="url(#${mode === 'red' ? 'glowR' : 'glowC'})" opacity=".35"/></g>`).firstChild;
    const clouds = html(w, `<g>${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${-1200 + i * 520}" cy="${80 + (i % 3) * 60}" rx="${200 + (i % 2) * 90}" ry="26" fill="${mode === 'dawn' ? '#fff' : '#000'}" opacity="${mode === 'dawn' ? .35 : .3}"/>`).join('')}</g>`).firstChild;
    tl.fromTo(clouds, { x: 0 }, { x: 260, duration: 30, ease: 'none', immediateRender: false }, 0);
    const hc = mode === 'dawn' ? '#d8c8b0' : '#7a6a5a';
    html(w, `<g transform="translate(-100,700)"><rect x="-360" y="-480" width="720" height="480" fill="${hc}" stroke="#2a2420" stroke-width="7"/><path d="M-400 -480 L0 -700 L400 -480Z" fill="#3a2a2a" stroke="#2a2420" stroke-width="7"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-360 ${-440 + i * 56} H360" stroke="#00000022" stroke-width="4"/>`).join('')}</g>`);
    const hw = [[-400, 270], [-250, 270], [-100, 270], [50, 270]].map(([x, y]) => win4(w, x, y, 120, 140, { lit: mode === 'dawn' ? '#9fc4e8' : '#ffd890', frame: '#e8e0d0', glass: .3 }));
    html(w, `<rect x="-190" y="500" width="110" height="200" fill="#4a3020" stroke="#1a100a" stroke-width="5"/>`);
    html(w, `<g>${Array.from({ length: 70 }, (_, i) => `<path d="M${-1300 + i * 60} 700 V560 L${-1276 + i * 60} 540 L${-1252 + i * 60} 560 V700Z" fill="${mode === 'dawn' ? '#9a7a5a' : '#3e2e22'}" stroke="#1a120c" stroke-width="3"/>`).join('')}<rect x="-1300" y="590" width="4200" height="10" fill="#2a1d14"/></g>`);
    html(w, `<rect x="-1400" y="690" width="4400" height="400" fill="${mode === 'dawn' ? '#4a8a3a' : mode === 'red' ? '#1e2a18' : '#1c3a24'}"/>${Array.from({ length: 120 }, () => { const x = rnd(-1300, 2900) | 0, y = rnd(705, 890) | 0; return `<path d="M${x} ${y} l-4 -14 M${x + 6} ${y} l4 -12" stroke="${mode === 'dawn' ? '#6ab04a' : '#2c4a2c'}" stroke-width="3.5" stroke-linecap="round"/>`; }).join('')}`);
    const shedW = html(w, '<g></g>').firstChild; const shed = html(shedW, `<g transform="translate(900,720)"><path d="M-200 -300 L0 -400 L200 -300Z" fill="#4a2e22" stroke="#1a100a" stroke-width="6"/><rect x="-180" y="-300" width="360" height="300" fill="#6a4a30" stroke="#2a1a10" stroke-width="6"/>${[0, 1, 2, 3, 4].map(i => `<path d="M-180 ${-260 + i * 56} H180" stroke="#4a3020" stroke-width="4"/>`).join('')}<rect x="-50" y="-190" width="100" height="190" fill="#3a2418"/><circle cx="30" cy="-96" r="6" fill="#c8a060"/></g>`).firstChild;
    return { shed: shedW, sun, hw };
  }
  function bedroom4(w, id) {
    html(w, `<defs>${GL(id, '#2a3a5a', '#1e2a44')}</defs><rect x="-200" y="-100" width="2000" height="820" fill="url(#${id})"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${-200 + i * 70} 0 l12 22 -24 0Z" fill="#3a4a70" opacity=".5" transform="translate(0,${(i % 5) * 120})"/>`).join('')}
      <rect x="-200" y="700" width="2000" height="300" fill="#3a2e28"/><path d="M-200 700 H1800" stroke="#1e1612" stroke-width="10"/><ellipse cx="800" cy="800" rx="300" ry="40" fill="#6a3a5a" opacity=".6"/>
      <rect x="260" y="560" width="420" height="140" rx="16" fill="#3b82f6" stroke="#1e3a8a" stroke-width="6"/><rect x="230" y="470" width="40" height="230" rx="10" fill="#6a4426"/><rect x="250" y="560" width="110" height="50" rx="20" fill="#fff"/>
      <rect x="1040" y="590" width="360" height="110" rx="16" fill="#facc15" stroke="#a16207" stroke-width="6"/><rect x="1380" y="500" width="34" height="200" rx="10" fill="#6a4426"/><rect x="1300" y="590" width="100" height="44" rx="18" fill="#fff"/>
      <g transform="translate(800,0)"><rect x="-6" y="0" width="12" height="40" fill="#222"/></g>`);
    const wn = win4(w, 700, 420, 200, 220, { lit: '#0b1222', frame: '#e8e0d0', glass: .25 });
    html(wn.in, `<circle cx="850" cy="460" r="16" fill="#e8eef6"/>`);
    const lock = html(w, `<g transform="translate(800,530)"><rect x="-20" y="-8" width="40" height="16" rx="5" fill="#9aa0a8" stroke="#333" stroke-width="3"/><g class="lv"><rect x="-4" y="-22" width="8" height="22" rx="3" fill="#c8ccd4" stroke="#333" stroke-width="2"/></g></g>`).firstChild;
    return { wn, lock, lv: lock.querySelector('.lv') };
  }
  function wrist4(p, skin, sleeve, t0, t1, o = {}) {
    const g = html(p, `<g opacity="0"><rect x="-200" y="-200" width="2000" height="1300" fill="#08070a"/><g transform="translate(800,450)"><path d="M-900 -90 H150 Q250 -90 250 0 Q250 90 150 90 H-900Z" fill="${skin}" stroke="#7a5a42" stroke-width="8"/><path d="M-900 -96 H-420 V96 H-900Z" fill="${sleeve}" stroke="#222" stroke-width="6"/><path d="M170 -64 q70 -50 120 -20 M170 -10 q80 -20 130 4 M172 50 q70 10 120 34" stroke="${skin}" stroke-width="40" fill="none" stroke-linecap="round"/><g class="mk">${marksSVG(-120, 0, 1.3)}</g><ellipse class="gl" cx="-120" cy="0" rx="190" ry="140" fill="#7a1aaa" opacity="0" style="mix-blend-mode:screen"/></g></g>`).firstChild;
    tl.set(g, { opacity: 1 }, t0).set(g, { opacity: 0 }, t1); const mk2 = g.querySelector('.mk'), gl = g.querySelector('.gl');
    if (!o.fadeOut) { tl.fromTo(mk2, { scale: 1, svgOrigin: '-120 0' }, { scale: 1.1, svgOrigin: '-120 0', duration: .35, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / .35) - 1), ease: 'sine.inOut', immediateRender: false }, t0); pulse4(gl, t0, t1, 0, .6, .35); }
    return { g, mk: mk2, gl };
  }

  /* sfx with a fixed svgOrigin (bbox-based origins drift once the web font loads) */
  function sfx(parent, text, x, y, t, o = {}) {
    const size = o.size || 120, el = document.createElementNS(NS, 'text');
    el.setAttribute('x', x); el.setAttribute('y', y); el.setAttribute('text-anchor', 'middle'); el.setAttribute('class', 'bang'); el.setAttribute('font-size', size);
    el.setAttribute('fill', o.fill || '#fff200'); el.setAttribute('stroke', o.stroke || '#1b0b0b'); el.setAttribute('stroke-width', 9); el.setAttribute('paint-order', 'stroke'); el.setAttribute('opacity', 0);
    el.textContent = text; parent.appendChild(el); const so = `${x} ${y - size * .35}`;
    tl.fromTo(el, { scale: 0, opacity: 0, rotation: -14, svgOrigin: so }, { scale: 1, opacity: 1, rotation: o.rot ?? -6, svgOrigin: so, duration: .2, ease: 'back.out(3)', immediateRender: false }, t).to(el, { opacity: 0, duration: .25, ease: 'none' }, t + (o.hold || .7));
  }
