  /* ===================== SUNRISE ON THE REAPING EXPLAINED ===================== */
  const NARS = {
    '1a': "The new Hunger Games movie, Sunrise on the Reaping, completely reframes Woody Harrelson's Haymitch.",
    '1b': "And that surprise epilogue has everyone talking.",
    '1c': "Spoiler warning: here's the entire movie and ending, explained in under three minutes.",
    '2a': "The story is set twenty-four years before Katniss, on the morning of the fiftieth Hunger Games: the Second Quarter Quell.",
    '2b': "Because it's a Quarter Quell, President Snow, played by Ralph Fiennes, doubles the tributes. Forty-eight kids instead of twenty-four.",
    '2c': "It's also sixteen-year-old Haymitch Abernathy's birthday. Technically, his name isn't even called first.",
    '2d': "When the second boy picked from District Twelve tries to run and gets shot, Haymitch steps in, and as punishment, he's thrown in as the replacement.",
    '2e': "Meanwhile, a young Plutarch Heavensbee, played by Jesse Plemons, resets the cameras, so the rest of Panem thinks Haymitch's reaping went off without a hitch.",
    '3a': "Once he's in the Capitol, Haymitch teams up with District Twelve's Maysilee Donner, plus familiar faces like Beetee and Wiress, to do something unthinkable:",
    '3b': "sabotage the arena from the inside.",
    '3c': "The Gamemakers throw everything at them. Mutt birds. Poison plants. Even an erupting volcano.",
    '3d': "Haymitch fights to keep his promise to his girlfriend, Lenore Dove: that he'll help stop another dawn from breaking on a Reaping.",
    '4a': "Here's the devastating twist. Haymitch survives and wins, but the Capitol controls the edit.",
    '4b': "Instead of letting Panem see his rebellion, they spin the footage to make it look like his negligence got his friends killed, and that he only won through selfish, savage cunning.",
    '4c': "Snow makes Haymitch the Capitol's poster child, and destroys the people he loves back home.",
    '4d': "Which is why the Haymitch we meet in the original movies is so broken.",
    '5a': "And then comes the flash-forward, after the war.",
    '5b': "Woody Harrelson, Jennifer Lawrence, and Josh Hutcherson all return as older Haymitch, Katniss, and Peeta, standing together in a world with no more Reaping.",
    '5c': "It proves Haymitch's quiet rebellion, twenty-four years earlier, wasn't for nothing. He kept his promise, and helped light the spark that finally ended the Games.",
    '5d': "Save this if you're rewatching the whole series, and tell me what you thought of that ending!"
  };
  Object.entries(NARS).forEach(([k, v]) => cap(k, v));

  const headOf = c => c.eyes.parentNode;
  const GL = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const thud = (p, text, x, y, t, o = {}) => sfx(p, text, x, y, t, { size: 74, fill: '#cfd6e6', stroke: '#0b0d14', hold: .8, ...o });
  const glowX = (p, x, y, r, col) => { const g = glowDot(p, x, y, r, col, .9); tl.set(g, { opacity: 0 }, 0); return g; };
  const beard = c => `<path d="M-32 12 Q-30 62 0 66 Q30 62 32 12 Q18 36 0 34 Q-18 36 -32 12Z" fill="${c}"/>`;
  CAST.worker = person('#dfb18a', '#8a6a40', '#5a4630', '#3a2a1a', hairP('#4a3020', '<path d="M-40 -10 L-52 30 M40 -10 L52 30" stroke="#4a3020" stroke-width="9" stroke-linecap="round"/>'), { face: beard('#4a3020'), bx: '<path d="M-29 -112 L29 -62 M29 -112 L-29 -62" stroke="#5a4630" stroke-width="6"/><rect x="-29" y="-66" width="58" height="10" fill="#3a2a1a"/>' });
  CAST.warrior = person('#d8a67c', '#6a4a2a', '#4a3a2a', '#3a2a1a', hairP('#2a1a10', '<path d="M-48 -26 Q0 -40 48 -26" stroke="#b03a2a" stroke-width="9" fill="none"/>'), { face: '<path d="M-36 4 H-12 M12 4 H36 M-30 14 H-14 M14 14 H30" stroke="#2a4a9a" stroke-width="6" stroke-linecap="round"/>', bx: '<path d="M-36 -112 Q0 -96 36 -112 L38 -94 Q0 -78 -38 -94Z" fill="#d8cdb0"/><path d="M-29 -70 H29" stroke="#3a2a1a" stroke-width="8"/>' });
  CAST.druid = person('#e6c9a8', '#e8e8e0', '#e8e8e0', '#8a7a5a', '<path d="M-54 0 Q-60 -72 0 -76 Q60 -72 54 0 Q44 -44 0 -38 Q-44 -44 -54 0Z" fill="#e8e8e0" stroke="#a8a89c" stroke-width="3"/>', { back: '<path d="M-48 -10 Q-56 40 -40 66 L40 66 Q56 40 48 -10Z" fill="#e8e8e0"/>', face: beard('#f0f0ea'), bx: '<path d="M-30 -112 L-46 -2 L46 -2 L30 -112Z" fill="#e8e8e0" stroke="#a8a89c" stroke-width="3"/><path d="M-32 -78 H32" stroke="#6a8a4a" stroke-width="9"/><circle cx="0" cy="-78" r="8" fill="#d8b040"/>' });
  CAST.zt = zomb('#9ab08a', '#6a5a3a', '#4a3a2a', hairP('#3a2a1a', '<path d="M-10 -52 l-6 -20 M6 -54 l2 -22" stroke="#3a2a1a" stroke-width="5" fill="none" stroke-linecap="round"/>'), { stitch: false, shoe: '#3a2a1a', band: 0 });
  CAST.zw = zomb('#8ea58f', '#6a4a2a', '#4a3a2a', hairP('#222'), { stitch: false, shoe: '#3a2a1a' });
  const AXE = '<g class="kat"><line x1="0" y1="40" x2="0" y2="124" stroke="#6a4a2a" stroke-width="9" stroke-linecap="round"/><path d="M-4 112 L-34 94 Q-38 124 -4 138Z" fill="#9a9ea6" stroke="#3a3c42" stroke-width="3"/></g>';
  const SPEAR = '<g class="kat"><line x1="0" y1="-110" x2="0" y2="130" stroke="#6a4a2a" stroke-width="8" stroke-linecap="round"/><path d="M-10 -106 L0 -150 L10 -106Z" fill="#9a9ea6" stroke="#3a3c42" stroke-width="3"/></g>';
  const TORCH = '<g class="kat"><line x1="0" y1="30" x2="0" y2="108" stroke="#5a3a1e" stroke-width="10" stroke-linecap="round"/><g class="tf" transform="translate(0,118)"><ellipse rx="22" ry="34" cy="14" fill="#ff9a2a" opacity=".95"/><ellipse rx="12" ry="22" cy="18" fill="#ffe27a"/></g></g>';
  const STAFF = '<g class="kat"><line x1="0" y1="-120" x2="0" y2="190" stroke="#6a4a2a" stroke-width="10" stroke-linecap="round"/><path d="M0 -120 q-26 -4 -22 -30 q6 -18 24 -8" stroke="#6a4a2a" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="-4" cy="-158" r="14" fill="#8affc8" class="orb"/></g>';
  const tribe = (kind, p, x, y, o = {}) => { const c = mk(kind, p, x, y, { scale: o.scale || 1.3, dir: o.dir || 1, hold: o.hold || '' }); const f = c.pos.querySelectorAll('.tf'); f.forEach(e => tl.fromTo(e, { scaleY: .85 }, { scaleY: 1.2, duration: .12, yoyo: true, repeat: 400, ease: 'none', transformOrigin: '50% 100%', immediateRender: false }, 0)); return c; };
  const vw = (sc, t0, t1, fi = .3) => { const g = html(sc, ''); tl.set(g, { opacity: 0 }, 0).to(g, { opacity: 1, duration: fi }, t0).to(g, { opacity: 0, duration: fi }, t1); return g; };
  const zwalk = (c, t, d, x0, x1, rate = .42) => { tl.set(c.armR, { rotation: -88, transformOrigin: TOP }, t).set(c.armL, { rotation: -80, transformOrigin: TOP }, t);
    const rep = Math.max(1, Math.round(d / rate)) - 1; tl.fromTo(c.legL, { rotation: -22 }, { rotation: 22, duration: rate, repeat: rep, yoyo: true, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t).fromTo(c.legR, { rotation: 22 }, { rotation: -22, duration: rate, repeat: rep, yoyo: true, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false }, t);
    tl.fromTo(c.bob, { y: 0 }, { y: -7, duration: rate / 2, repeat: rep * 2 + 1, yoyo: true, ease: 'sine.out', immediateRender: false }, t);
    tl.fromTo(c.root, { rotation: -5 }, { rotation: 5, duration: rate, repeat: rep, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, t);
    tl.fromTo(c.pos, { x: x0 }, { x: x1, duration: d, ease: 'none', immediateRender: false }, t); };
  const swing = (c, t, n, gap = .5, hi = -165, lo = -25) => { for (let i = 0; i < n; i++) { tl.to(c.armR, { rotation: hi, duration: gap * .45, transformOrigin: TOP, ease: 'power1.out' }, t + i * gap).to(c.armR, { rotation: lo, duration: gap * .25, transformOrigin: TOP, ease: 'power3.in' }, t + i * gap + gap * .5); tl.fromTo(c.root, { rotation: 0 }, { rotation: 9, duration: gap * .25, yoyo: true, repeat: 1, transformOrigin: '50% 100%', immediateRender: false }, t + i * gap + gap * .5); } };
  const tflame = (p, x, y, s, t0 = 0, t1 = 999) => { const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="fi"><path d="M-30 0 Q-40 -60 0 -120 Q10 -70 30 -50 Q44 -20 30 0Z" fill="#ff7a1a" opacity=".92"/><path d="M-18 0 Q-24 -40 0 -80 Q6 -50 18 -34 Q26 -14 18 0Z" fill="#ffc93a"/><path d="M-8 0 Q-10 -24 0 -44 Q10 -24 8 0Z" fill="#fff4b0"/></g></g>`).firstChild.firstChild;
    tl.fromTo(g, { scaleY: .8, scaleX: 1.05 }, { scaleY: 1.2, scaleX: .92, duration: .14, yoyo: true, repeat: 600, ease: 'sine.inOut', transformOrigin: '0 0', immediateRender: false }, 0); return g; };
  const plain = (p, mode = 'day') => {
    const M = { dawn: [[0, '#2a2a5a'], [.5, '#c06a6a'], [.8, '#f0b070'], [1, '#f4d090']], day: [[0, '#4a8ad0'], [1, '#bfe0f4']], dusk: [[0, '#1a1634'], [.6, '#6a3a5a'], [1, '#d08a5a']], night: [[0, '#05060e'], [.6, '#0e1226'], [1, '#1c2036']], eclipse: [[0, '#0a0206'], [.6, '#2a0a10'], [1, '#4a1a14']] }[mode];
    sky3(p, M); if (mode === 'night' || mode === 'eclipse') stars(p, 50, 650);
    const sun = { dawn: ['#fff2c0', 700, 640, 70], day: ['#fffbe0', 700, 260, 56], dusk: ['#ffd08a', 220, 760, 70], night: ['#e8eef6', 660, 260, 52], eclipse: ['#a01a14', 660, 260, 56] }[mode];
    glowDot(p, sun[1], sun[2], sun[3] * 3, sun[0], .35); html(p, `<circle cx="${sun[1]}" cy="${sun[2]}" r="${sun[3]}" fill="${sun[0]}"/>`);
    const h = { dawn: ['#6a5a6a', '#5a6a4a', '#3c5a2a'], day: ['#8aa8c0', '#5a8a4a', '#3c7a2a'], dusk: ['#3a2a44', '#2a3a2a', '#24401c'], night: ['#10142a', '#0e1e18', '#0c2412'], eclipse: ['#2a0a10', '#1a1008', '#140c06'] }[mode];
    html(p, `<path d="M0 1010 Q220 930 450 990 T900 960 V1160 H0Z" fill="${h[0]}"/><path d="M0 1080 Q300 1010 560 1070 T900 1050 V1200 H0Z" fill="${h[1]}"/><rect y="1120" width="900" height="480" fill="${h[2]}"/><path d="M0 1120 H900" stroke="#00000033" stroke-width="8"/>`);
    let g = ''; for (let i = 0; i < 46; i++) { const x = rnd(0, 900), y = rnd(1150, 1590); g += `<path d="M${x} ${y} l-5 -18 M${x + 8} ${y} l4 -16" stroke="#00000030" stroke-width="4" stroke-linecap="round"/>`; } html(p, g); };
  const mon = (p, x, y, s, col, glow = false) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><path d="M-70 0 L-62 -190 L62 -190 L70 0Z" fill="${col}" stroke="#00000066" stroke-width="5"/><path d="M-40 -150 L-30 -40 M10 -170 L24 -50 M-10 -110 L-8 -70" stroke="#00000044" stroke-width="4" fill="none"/>${glow ? '<g class="rn"><path d="M-22 -150 v40 M-22 -130 h22 M10 -150 l16 40 M10 -110 l16 -30" stroke="#8affc8" stroke-width="6" fill="none" stroke-linecap="round"/></g>' : ''}</g>`).firstChild;
  const tab = (p, t0, t1, a, b, col = '#e0b040') => { const g = html(p, `<g opacity="0"><rect x="70" y="170" width="760" height="${b ? 190 : 120}" rx="26" fill="#0c0a10" opacity=".88" stroke="${col}" stroke-width="6"/><text x="450" y="${b ? 255 : 252}" text-anchor="middle" class="bang" font-size="${b ? 62 : 70}" fill="${col}">${esc(a)}</text>${b ? `<text x="450" y="328" text-anchor="middle" class="bang" font-size="46" fill="#fff">${esc(b)}</text>` : ''}</g>`).firstChild;
    tl.fromTo(g, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .4, ease: 'back.out(2)', immediateRender: false }, t0).to(g, { opacity: 0, duration: .3 }, t1); return g; };
