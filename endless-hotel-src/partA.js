  /* ===================== THE ENDLESS HOTEL — cast, helpers, scenery ===================== */
  const fc = (c, d, k, t) => tl.set(c.pos.querySelector('.flip'), { attr: { transform: `scale(${d * k} ${k})` } }, t);
  const HAIR = '#1b1b1b', TUFT = '<path d="M-10 -52 Q-4 -72 14 -64 Q6 -60 4 -52Z" fill="#1b1b1b"/>';
  const heroHair = hairP(HAIR, TUFT);
  const HOOD = '<path d="M-29 -104 h58" stroke="#2c4c34" stroke-width="8"/><rect x="-6" y="-100" width="12" height="40" fill="#2c4c34" opacity=".6"/>';
  CAST.you = person('#f2c9a0', '#3f6b4a', '#2b2f3a', '#e5e5e5', heroHair, { bx: HOOD });
  CAST.tux = person('#f2c9a0', '#15151a', '#15151a', '#050505', heroHair, { bx: '<path d="M-14 -112 L0 -78 L14 -112Z" fill="#fff"/><path d="M-12 -108 l12 6 12 -6 -12 -5z" fill="#c1121f"/>' });
  CAST.inmate = person('#f2c9a0', '#e8770c', '#e8770c', '#222', heroHair, { bx: '<text x="0" y="-68" text-anchor="middle" font-family="Bangers" font-size="24" fill="#1b1b1b">207</text>' });
  CAST.santa = person('#f2c9a0', '#c1121f', '#2b2f3a', '#5a3a1a', hairP(HAIR, '<path d="M-46 -28 Q-2 -108 44 -30Z" fill="#d11"/><rect x="-48" y="-34" width="96" height="16" rx="8" fill="#fff"/><circle cx="42" cy="-78" r="10" fill="#fff"/>'), { bx: '<path d="M-29 -100 h58" stroke="#fff" stroke-width="8"/>' });
  CAST.recep = person('#e9dccd', '#6b1c28', '#17171d', '#111', hairP('#15151a', '<path d="M-46 -4 Q-52 16 -42 30 L-34 6Z M46 -4 Q52 16 42 30 L34 6Z" fill="#15151a"/>'), { bx: '<rect x="-9" y="-100" width="18" height="36" fill="#c9a24a" opacity=".85"/><rect x="10" y="-92" width="16" height="9" fill="#e9dccd"/>', face: '<path d="M-26 14 q9 7 18 0 M8 14 q9 7 18 0" stroke="#7a6a8a" stroke-width="3" fill="none" opacity=".75"/>' });
  CAST.old = person('#e2c1a0', '#7a7f8c', '#3a3a44', '#222', '<path d="M-45 -4 Q-52 -30 -38 -36 L-34 0Z M45 -4 Q52 -30 38 -36 L34 0Z" fill="#d6d9df"/><path d="M-30 -42 Q0 -66 30 -42" stroke="#d6d9df" stroke-width="5" fill="none"/>', { face: '<path d="M-26 -16 q10 -6 20 0 M6 -16 q10 -6 20 0" stroke="#8a6a50" stroke-width="3" fill="none"/><path d="M-18 16 Q0 6 18 16 Q0 28 -18 16Z" fill="#e6e8ee"/><path d="M-30 6 q4 8 0 14 M30 6 q-4 8 0 14" stroke="#8a6a50" stroke-width="2.5" fill="none"/>' });
  CAST.kid = person('#f2c9a0', '#e0a82e', '#2b4a7a', '#e5e5e5', hairP(HAIR, TUFT), { head: 1.3 });
  const LHB = c => `<path d="M-50 -10 Q-60 44 -34 64 L34 64 Q60 44 50 -10Z" fill="${c}"/>`;
  CAST.wife = person('#f0c8a4', '#b4608f', '#2b2f3a', '#3a2a2a', hairP('#5a3320'), { back: LHB('#5a3320') });
  CAST.mournW = person('#f0c8a4', '#1c1c24', '#1c1c24', '#111', hairP('#5a3320'), { back: LHB('#5a3320') });
  CAST.mournK = person('#f2c9a0', '#1c1c24', '#1c1c24', '#111', hairP(HAIR, TUFT), { head: 1.3 });
  CAST.mournO = person('#e2c1a0', '#2a2a32', '#2a2a32', '#111', '<path d="M-45 -4 Q-52 -30 -38 -36 L-34 0Z M45 -4 Q52 -30 38 -36 L34 0Z" fill="#d6d9df"/><path d="M-30 -42 Q0 -66 30 -42" stroke="#d6d9df" stroke-width="5" fill="none"/>');
  const GL = '<circle cx="-16" cy="4" r="11" fill="none" stroke="#222" stroke-width="3"/><circle cx="16" cy="4" r="11" fill="none" stroke="#222" stroke-width="3"/><path d="M-5 4 h10" stroke="#222" stroke-width="3"/>';
  CAST.stranger = person('#d9a87c', '#2c4a7a', '#2b2b2b', '#111', hairP('#d9b04a'), { face: GL });
  const ghost = (top, hairc, o = {}) => person('#cfdde8', top, '#5a6a7a', '#3a4a5a', o.bald ? '' : hairP(hairc));
  CAST.ghA = ghost('#7a8aa0', '#e6e9ee');
  CAST.ghB = ghost('#6a7a90', '', { bald: 1 });
  CAST.ghC = ghost('#8a7a9a', '#9aa6b8');
  const YF = 1.12 * 1.35;
  const ch = (name, p, x, y, o = {}) => mk(name, p, x, y, { scale: o.scale || 1.35, dir: o.dir || 1, hold: o.hold || '' });
  const you = (p, x, y, o = {}) => ch('you', p, x, y, o);
  function march(c, t, d, rate = .32, amp = 22) {
    const rep = Math.max(1, Math.round(d / rate)) - 1, o = { duration: rate, repeat: rep, yoyo: true, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false };
    tl.fromTo(c.legL, { rotation: -amp }, { rotation: amp, ...o }, t).fromTo(c.legR, { rotation: amp }, { rotation: -amp, ...o }, t).fromTo(c.armL, { rotation: amp * .6 }, { rotation: -amp * .6, ...o }, t);
    tl.to([c.legL, c.legR, c.armL], { rotation: 0, duration: .2, transformOrigin: TOP }, t + d);
  }
  const yap = (c, t0, d, step = .22) => { for (let t = t0; t < t0 + d - .12; t += step) tl.set(c.mS, { opacity: 0 }, t).set(c.mO, { opacity: 1 }, t).set(c.mO, { opacity: 0 }, t + step * .5).set(c.mS, { opacity: 1 }, t + step * .5); };
  const bang = (p, text, x, y, t, o = {}) => sfx(p, text, x, y, t, { size: 96, fill: '#ffd23f', hold: .9, ...o });
  const showAt = (g, t0, t1) => { tl.set(g, { opacity: 0 }, 0).set(g, { opacity: 1 }, t0); if (t1 != null) tl.set(g, { opacity: 0 }, t1); return g; };
  const tag = (p, text, x, y, t0, t1, o = {}) => {
    const g = html(p, `<g opacity="0"><text x="${x}" y="${y}" text-anchor="middle" class="bang" font-size="${o.size || 64}" fill="${o.fill || '#fff'}" stroke="${o.stroke || '#000'}" stroke-width="${o.sw || 12}" paint-order="stroke" transform="rotate(${o.rot || 0} ${x} ${y})">${esc(text)}</text></g>`).firstChild;
    tl.fromTo(g, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .22, immediateRender: false }, t0).to(g, { opacity: 0, duration: .2 }, t1);
    return g;
  };
  // captions
  const capLayer = (() => { const g = document.createElementNS(NS, 'g'); $('#stage').insertBefore(g, $('#fade')); return g; })();
  function cap(key, text) {
    const words = text.split(' '), chunks = []; let cur = [];
    words.forEach(w => { cur.push(w); if (cur.join(' ').length >= 18 || cur.length >= 4 || /[.,?!:”]$/.test(w) && cur.length >= 2) { chunks.push(cur.join(' ')); cur = []; } });
    if (cur.length) chunks.push(cur.join(' '));
    const total = chunks.reduce((a, c) => a + c.length, 0); let t = L(key);
    chunks.forEach(c => {
      const d = D(key) * c.length / total;
      const g = html(capLayer, `<g opacity="0"><text x="450" y="1500" text-anchor="middle" class="bang" font-size="56" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">${esc(c.toUpperCase())}</text></g>`).firstChild;
      tl.set(g, { opacity: 1 }, t).set(g, { opacity: 0 }, t + d); t += d;
    });
  }
  const NAR = { '1a': "Imagine checking into a hotel where every room contains a different version of your life.", '1b': "And only one room leads back to reality.", '1c': "After driving for six hours, you pull into an isolated hotel in the middle of nowhere.", '2a': "The receptionist hands you a golden key.", '2b': "“Room 207. Whatever happens, don't enter another room.”", '2c': "You laugh, assuming it's a strange joke.", '3a': "At exactly midnight, someone knocks on your door.", '3b': "You open it.", '3c': "Nobody's there.", '3d': "But the hallway has changed.", '3e': "Hundreds of doors stretch endlessly into the darkness.", '3f': "Curiosity gets the better of you.", '4a': "You open Room 208.", '4b': "Inside, you see yourself living in a luxurious mansion with millions of dollars.", '4c': "Room 209.", '4d': "You're sitting in prison, serving a life sentence.", '4e': "Room 210.", '4f': "You're celebrating Christmas with relatives who died years ago.", '4g': "Every room contains a life you could have lived.", '4h': "Different decisions. Different consequences.", '5a': "Then you open Room 211.", '5b': "Inside, your family is gathered around your coffin.", '5c': "You quickly slam the door.", '5d': "“Attention, guest. You have five minutes to return to your original reality.”", '6a': "You run back toward Room 207.", '6b': "But every door now has the same number.", '6c': "You open the first.", '6d': "Inside, you're an elderly man begging you not to enter.", '6e': "Behind another door, you're a child who doesn't recognize you.", '6f': "Behind the third, another version of yourself is desperately trying to escape.", '7a': "Then you notice something terrifying.", '7b': "The versions of you are beginning to leave their rooms.", '7c': "They all want your life.", '7d': "You sprint through the hallway as hundreds of footsteps echo behind you.", '7e': "Thirty seconds remaining.", '7f': "At the end of the corridor, you discover a door without a number.", '7g': "You open it.", '8a': "Your bedroom.", '8b': "Your family is asleep.", '8c': "Everything looks exactly as you remember.", '8d': "You jump inside and slam the door.", '8e': "The nightmare is finally over.", '8f': "Or so you think.", '9a': "The following morning, your wife asks you a strange question.", '9b': "“Who are you?”", '9c': "You look at the family photographs.", '9d': "Another man is standing beside her.", '9e': "You escaped the hotel.", '9f': "But you entered someone else's life.", '9g': "And somewhere inside that endless hallway, another version of you is waking up in yours." };
  Object.entries(NAR).forEach(([k, v]) => cap(k, v));
  // persistent countdown clock (above the scenes, below the captions)
  const uiLayer = (() => { const g = document.createElementNS(NS, 'g'); $('#stage').insertBefore(g, capLayer); return g; })();

  /* ---------- hallways ---------- */
  function perspHall(p) {
    const g = html(p, ''), VY = 760, fY = s => VY + 840 * s, cY = s => VY - 760 * s, dT = s => VY - 152 * s;
    html(g, `<rect width="900" height="1600" fill="#08060c"/><path d="M0 0 L450 760 L900 0Z" fill="#150e18"/><path d="M0 1600 L450 760 L900 1600Z" fill="#3c0f1c"/><path d="M0 0 L450 760 L0 1600Z" fill="#2b1a24"/><path d="M900 0 L450 760 L900 1600Z" fill="#2b1a24"/><path d="M130 1600 L450 760 L770 1600Z" fill="#6a1626"/><path d="M104 1600 L450 760 M796 1600 L450 760" stroke="#c9a24a" stroke-width="5" opacity=".6"/><path d="M0 1130 L450 760 M900 1130 L450 760" stroke="#c9a24a" stroke-width="4" opacity=".45"/>`);
    const lights = html(g, '');
    for (let i = 0; i < 9; i++) { const s = 1 / (1 + .5 + i * .9); html(lights, `<ellipse cx="450" cy="${cY(s) + 40 * s}" rx="${80 * s}" ry="${16 * s}" fill="#ffd98a" opacity=".9"/>`); glowDot(lights, 450, cY(s) + 60 * s, 220 * s, '#ffb84a', .3); }
    const ds = [], glows = [];
    for (let i = 0; i < 14; i++) for (const side of [-1, 1]) {
      const z0 = .3 + i * .85 + (side > 0 ? .42 : 0), z1 = z0 + .5, sb = 1 / (1 + z0), sa = 1 / (1 + z1), sm = (sa + sb) / 2;
      const X = s => side < 0 ? 450 - 450 * s : 450 + 450 * s;
      const pts = [[X(sa), fY(sa)], [X(sb), fY(sb)], [X(sb), dT(sb)], [X(sa), dT(sa)]].map(q => q.join(',')).join(' ');
      const num = side < 0 ? 207 + 2 * i : 208 + 2 * i;
      const slope = (dT(sa) - dT(sb)) / (X(sa) - X(sb)), ang = Math.atan(slope) * 180 / Math.PI;
      const cx = (X(sa) + X(sb)) / 2, cy = fY(sm) - .8 * 992 * sm, pw = Math.abs(X(sb) - X(sa)) * .55, ph = 60 * sm;
      const dg = html(g, `<g><polygon points="${pts}" fill="#5a3a22" stroke="#120a06" stroke-width="${Math.max(1.5, 4 * sm)}"/>${sm > .13 ? `<g transform="translate(${cx},${cy}) skewY(${ang})"><rect x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" fill="#c9a24a"/><text x="0" y="${ph * .3}" text-anchor="middle" class="bang" font-size="${ph * .85}" fill="#2a1608">${num}</text></g>` : ''}</g>`);
      const gp = [[X(sa), fY(sa)], [X(sb), fY(sb)], [X(sb), fY(sb) - 26 * sb], [X(sa), fY(sa) - 26 * sa]].map(q => q.join(',')).join(' ');
      const gl = html(g, `<polygon points="${gp}" fill="#ffd23f" opacity="0"/>`).firstChild;
      ds.push(dg); glows.push(gl);
    }
    html(g, '<ellipse cx="450" cy="760" rx="95" ry="120" fill="#000" filter="url(#soft)" opacity=".8"/>');
    return { g, ds, glows, lights };
  }
  function flatHall(p, o = {}) {
    const g = html(p, ''), strip = html(g, ''), W = o.W || 3400, sp = o.sp || 300, x0 = o.x0 ?? 40, nums = o.nums || [], doors = [];
    let s = `<rect x="-300" y="0" width="${W + 300}" height="1280" fill="#2a1822"/>`;
    for (let x = -300; x < W; x += 70) s += `<rect x="${x}" y="44" width="30" height="850" fill="#33202c"/>`;
    s += `<rect x="-300" y="0" width="${W + 300}" height="44" fill="#14090e"/><rect x="-300" y="900" width="${W + 300}" height="380" fill="#3b2418"/><rect x="-300" y="886" width="${W + 300}" height="16" fill="#c9a24a" opacity=".7"/>`;
    for (let x = -300; x < W; x += 150) s += `<rect x="${x + 10}" y="930" width="130" height="320" fill="none" stroke="#2a1608" stroke-width="5" opacity=".7"/>`;
    s += `<rect x="-300" y="1280" width="${W + 300}" height="320" fill="#5a1424"/><rect x="-300" y="1330" width="${W + 300}" height="12" fill="#c9a24a" opacity=".55"/><rect x="-300" y="1560" width="${W + 300}" height="12" fill="#c9a24a" opacity=".55"/>`;
    for (let x = -300; x < W; x += 90) s += `<path d="M${x} 1450 l45 -30 l45 30 l-45 30Z" fill="none" stroke="#8a2a3a" stroke-width="4" opacity=".6"/>`;
    html(strip, s);
    const n = Math.floor((W - x0) / sp);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * sp, spc = o.special === i, num = String(nums[i] ?? 200 + ((i * 37) % 97) + 10);
      html(strip, `<path d="M${x + 252} 770 h28 l-6 40 h-16Z" fill="#c9a24a"/>`); glowDot(strip, x + 266, 790, 100, '#ffb84a', .32);
      html(strip, `<rect x="${x - 10}" y="710" width="220" height="580" fill="#1a0f08"/><rect x="${x}" y="720" width="200" height="560" fill="#0a0608"/>`);
      const glow = html(strip, `<rect x="${x}" y="720" width="200" height="560" fill="${spc ? '#ffffff' : '#ffd98a'}" opacity="${spc ? .55 : 0}"/>`).firstChild;
      const col = spc ? '#ece8e0' : '#5a3a22', st = spc ? '#a8a49a' : '#1a0f08', pn = spc ? '#c8c4ba' : '#3a2412';
      const leaf = html(strip, `<g><rect x="${x}" y="720" width="200" height="560" fill="${col}" stroke="${st}" stroke-width="6"/><rect x="${x + 22}" y="750" width="156" height="210" fill="none" stroke="${pn}" stroke-width="6"/><rect x="${x + 22}" y="990" width="156" height="260" fill="none" stroke="${pn}" stroke-width="6"/><circle cx="${x + 172}" cy="1010" r="10" fill="${spc ? '#9aa0aa' : '#c9a24a'}"/></g>`).firstChild;
      let a = null, b = null;
      if (!spc) { const pl = html(strip, `<rect x="${x + 60}" y="772" width="80" height="44" fill="#c9a24a" stroke="#6a4a10" stroke-width="3"/><text x="${x + 100}" y="806" text-anchor="middle" class="bang" font-size="34" fill="#2a1608">${num}</text><text x="${x + 100}" y="806" text-anchor="middle" class="bang" font-size="34" fill="#c1121f" opacity="0">207</text>`); const ts = pl.querySelectorAll('text'); a = ts[0]; b = ts[1]; }
      else glowDot(strip, x + 100, 1000, 260, '#ffffff', .35);
      doors.push({ x, cx: x + 100, leaf, glow, a, b,
        open(t, d = .5) { tl.fromTo(leaf, { scaleX: 1 }, { scaleX: .08, duration: d, ease: 'power2.out', transformOrigin: '0% 50%', immediateRender: false }, t); tl.fromTo(glow, { opacity: spc ? .55 : 0 }, { opacity: .95, duration: d, immediateRender: false }, t); },
        swap(t) { if (a) { tl.set(a, { opacity: 0 }, t).set(b, { opacity: 1 }, t); } } });
    }
    return { g, strip, doors };
  }
  let cidN = 0;
  function roomView(sc, num, drawInt, tShow, tOpen, tEnd, o = {}) {
    const id = 'rcl' + (cidN++), w = html(sc, '');
    showAt(w, tShow, tEnd);
    let bg = `<rect width="900" height="1600" fill="#100b14"/>`;
    for (let x = 0; x < 900; x += 70) bg += `<rect x="${x}" y="0" width="30" height="1380" fill="#170f1a"/>`;
    html(w, bg + `<rect y="1330" width="900" height="270" fill="#34101a"/><rect y="1330" width="900" height="10" fill="#c9a24a" opacity=".5"/>`);
    html(w, `<clipPath id="${id}"><rect x="130" y="320" width="640" height="1000"/></clipPath>`);
    const inner = html(w, ''); inner.setAttribute('clip-path', `url(#${id})`);
    drawInt(inner, tOpen);
    html(w, `<rect x="130" y="320" width="640" height="1000" fill="none" stroke="#2a1608" stroke-width="28"/><rect x="108" y="298" width="684" height="1044" fill="none" stroke="#c9a24a" stroke-width="4" opacity=".5"/><rect x="360" y="212" width="180" height="72" rx="10" fill="#c9a24a" stroke="#6a4a10" stroke-width="5"/><text x="450" y="266" text-anchor="middle" class="bang" font-size="58" fill="#2a1608">${num}</text>`);
    const leaf = html(w, `<g><rect x="130" y="320" width="640" height="1000" fill="#5a3a22" stroke="#1a0f08" stroke-width="8"/><rect x="180" y="370" width="250" height="400" fill="none" stroke="#3a2412" stroke-width="8"/><rect x="470" y="370" width="250" height="400" fill="none" stroke="#3a2412" stroke-width="8"/><rect x="180" y="820" width="250" height="440" fill="none" stroke="#3a2412" stroke-width="8"/><rect x="470" y="820" width="250" height="440" fill="none" stroke="#3a2412" stroke-width="8"/><circle cx="725" cy="860" r="22" fill="#c9a24a"/></g>`).firstChild;
    tl.fromTo(leaf, { scaleX: 1 }, { scaleX: .05, duration: .8, ease: 'power2.inOut', transformOrigin: '0% 50%', immediateRender: false }, tOpen);
    const hero = you(w, 96, 1440, { scale: 1.15, dir: 1 }); scare(hero, tOpen + .3);
    return { w, leaf, inner, hero };
  }
  const slam = (rv, t) => { tl.fromTo(rv.leaf, { scaleX: .05 }, { scaleX: 1, duration: .14, ease: 'power4.in', transformOrigin: '0% 50%', immediateRender: false }, t); shake(rv.w, t + .14, 18, .5); };

  /* ---------- the rooms behind the doors ---------- */
  const CHAMP = '<g transform="translate(0,40)"><path d="M-9 0 L9 0 L5 20 L-5 20Z" fill="#ffe9a0" stroke="#fff" stroke-width="1.5"/><rect x="-1.5" y="20" width="3" height="14" fill="#ddd"/><rect x="-8" y="34" width="16" height="3" fill="#ddd"/></g>';
  const mansion = (g, t0) => {
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#5a3f1c"/><rect x="120" y="310" width="660" height="700" fill="#7a5628"/>`);
    html(g, [160, 360, 540, 740].map(x => `<rect x="${x - 26}" y="340" width="52" height="780" fill="#eadfc4" stroke="#a8946a" stroke-width="4"/><rect x="${x - 38}" y="340" width="76" height="26" fill="#c9a24a"/><rect x="${x - 38}" y="1100" width="76" height="26" fill="#c9a24a"/>`).join(''));
    html(g, `<rect x="205" y="520" width="120" height="160" fill="#2a1a10" stroke="#c9a24a" stroke-width="8"/><circle cx="265" cy="590" r="30" fill="#c9a24a" opacity=".6"/><rect x="575" y="520" width="120" height="160" fill="#2a1a10" stroke="#c9a24a" stroke-width="8"/><path d="M590 660 L635 560 L680 660Z" fill="#c9a24a" opacity=".6"/>`);
    let fl = `<rect x="120" y="1120" width="660" height="210" fill="#d9d2c0"/>`;
    for (let c = 0; c < 11; c++) for (let r = 0; r < 3; r++) if ((c + r) % 2) fl += `<rect x="${120 + c * 60}" y="${1120 + r * 70}" width="60" height="70" fill="#2a2a30"/>`;
    html(g, fl + `<rect x="330" y="1120" width="240" height="210" fill="#8a1c2a" opacity=".9"/>`);
    html(g, `<path d="M450 310 V420" stroke="#c9a24a" stroke-width="6"/><ellipse cx="450" cy="430" rx="150" ry="28" fill="#c9a24a"/>${[-120, -70, -20, 30, 80, 120].map(x => `<path d="M${450 + x} 440 v50" stroke="#fff6c0" stroke-width="5"/><circle cx="${450 + x}" cy="498" r="9" fill="#fff6c0"/>`).join('')}`);
    glowDot(g, 450, 480, 320, '#ffd98a', .6);
    html(g, `<rect x="150" y="1230" width="90" height="70" fill="#5fbf6a" stroke="#1d5a28" stroke-width="4"/><rect x="150" y="1200" width="90" height="30" fill="#6fcf7a" stroke="#1d5a28" stroke-width="4"/><text x="195" y="1288" text-anchor="middle" class="bang" font-size="40" fill="#1d5a28">$$$</text><rect x="640" y="1230" width="100" height="80" fill="#5fbf6a" stroke="#1d5a28" stroke-width="4"/><text x="690" y="1290" text-anchor="middle" class="bang" font-size="40" fill="#1d5a28">$$$</text>`);
    const m = ch('tux', g, 450, 1220, { scale: 1.3, hold: CHAMP }); tl.fromTo(m.armR, { rotation: 0 }, { rotation: -110, duration: .5, transformOrigin: TOP, immediateRender: false }, t0 + .9);
    tl.fromTo(m.bob, { y: 0 }, { y: -6, duration: .5, yoyo: true, repeat: 20, ease: 'sine.inOut', immediateRender: false }, t0 + 1);
    for (let i = 0; i < 16; i++) { const x0 = 150 + (i * 41) % 620, b = html(g, `<g><rect x="-17" y="-9" width="34" height="18" fill="#5fbf6a" stroke="#1d5a28" stroke-width="3"/><text x="0" y="6" text-anchor="middle" class="bang" font-size="17" fill="#1d5a28">$</text></g>`).firstChild;
      tl.fromTo(b, { x: x0, y: 330, rotation: 0 }, { x: x0 + rnd(-50, 50), y: 1330, rotation: rnd(-300, 300), duration: 2.6, ease: 'none', repeat: 4, immediateRender: false }, t0 + (i * .17)); }
  };
  const prison = (g, t0) => {
    let bg = `<rect x="120" y="310" width="660" height="1020" fill="#353b44"/>`;
    for (let y = 310; y < 1180; y += 60) bg += `<path d="M120 ${y} H780" stroke="#2a2f37" stroke-width="4"/>`;
    for (let r = 0; r < 15; r++) for (let c = 0; c < 6; c++) bg += `<path d="M${120 + c * 120 + (r % 2) * 60} ${310 + r * 60} v60" stroke="#2a2f37" stroke-width="4"/>`;
    html(g, bg + `<rect x="120" y="1180" width="660" height="150" fill="#262a31"/>`);
    html(g, `<path d="M560 400 L700 400 L860 1180 L420 1180Z" fill="#cfe0ff" opacity=".1"/><rect x="560" y="400" width="140" height="150" fill="#0c1018" stroke="#1a1d24" stroke-width="8"/>${[590, 620, 650, 680].map(x => `<path d="M${x} 400 V550" stroke="#4a4f5a" stroke-width="7"/>`).join('')}<circle cx="630" cy="470" r="22" fill="#e9e4d4" opacity=".8"/>`);
    html(g, `<rect x="150" y="760" width="14" height="430" fill="#4a4f5a"/><rect x="330" y="760" width="14" height="430" fill="#4a4f5a"/><rect x="150" y="760" width="200" height="40" fill="#5a606a" stroke="#2a2f37" stroke-width="4"/><rect x="150" y="1000" width="200" height="40" fill="#5a606a" stroke="#2a2f37" stroke-width="4"/><rect x="160" y="1040" width="180" height="22" fill="#8a8f99"/>`);
    let tally = ''; for (let k = 0; k < 6; k++) { const x = 400 + (k % 3) * 70, y = 640 + Math.floor(k / 3) * 70; tally += `<path d="M${x} ${y} v50 M${x + 12} ${y} v50 M${x + 24} ${y} v50 M${x + 36} ${y} v50 M${x - 6} ${y + 36} L${x + 46} ${y + 10}" stroke="#d8dce4" stroke-width="5" stroke-linecap="round"/>`; }
    html(g, tally + `<text x="520" y="860" text-anchor="middle" class="bang" font-size="64" fill="#8a8f99" opacity=".8">LIFE</text><rect x="620" y="1130" width="90" height="120" rx="10" fill="#9aa0aa" stroke="#4a4f5a" stroke-width="5"/><rect x="630" y="1090" width="70" height="50" fill="#b8bec8" stroke="#4a4f5a" stroke-width="4"/>`);
    const m = ch('inmate', g, 470, 1230, { scale: 1.3 }); tl.set(m.root, { rotation: -6, transformOrigin: '50% 100%' }, 0);
    tl.fromTo(m.bob, { y: 0 }, { y: 6, duration: 1.2, yoyo: true, repeat: 8, ease: 'sine.inOut', immediateRender: false }, t0);
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#000" opacity=".28"/>`);
  };
  const xmas = (g, t0) => {
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#4a2018"/>`);
    for (let x = 120; x < 780; x += 60) html(g, `<rect x="${x}" y="310" width="24" height="880" fill="#55261c"/>`);
    html(g, `<rect x="120" y="1180" width="660" height="150" fill="#5a3418"/><rect x="560" y="640" width="200" height="540" fill="#2a1410" stroke="#8a5a30" stroke-width="10"/><rect x="590" y="900" width="140" height="280" fill="#120806"/>`);
    const fl = html(g, `<g>${[620, 660, 700].map(x => `<path d="M${x} 1180 q-24 -70 0 -130 q24 70 0 130Z" fill="url(#flameG)"/>`).join('')}</g>`).firstChild;
    tl.fromTo(fl, { scaleY: 1 }, { scaleY: 1.22, duration: .2, yoyo: true, repeat: 60, transformOrigin: '50% 100%', immediateRender: false }, t0); glowDot(g, 660, 1050, 300, '#ff9a3a', .5);
    html(g, `<path d="M240 1180 L300 520 L360 1180Z" fill="#1f6a3a"/><path d="M260 1100 L300 760 L340 1100Z" fill="#2a8a4a"/><path d="M300 480 l12 26 28 4 -20 20 5 28 -25 -14 -25 14 5 -28 -20 -20 28 -4z" fill="#ffd23f"/>`);
    ['#ff5a5a', '#ffd23f', '#5ab8ff', '#7dff9a'].forEach((c, i) => { const b = html(g, `<circle cx="${265 + (i % 2) * 70 + i * 6}" cy="${700 + i * 100}" r="11" fill="${c}"/>`).firstChild; tl.fromTo(b, { opacity: .35 }, { opacity: 1, duration: .5 + i * .13, yoyo: true, repeat: 40, immediateRender: false }, t0); });
    html(g, `<rect x="140" y="1110" width="80" height="70" fill="#c1121f" stroke="#fff" stroke-width="3"/><rect x="170" y="1110" width="20" height="70" fill="#ffd23f"/><rect x="380" y="1130" width="70" height="50" fill="#2a6ac1" stroke="#fff" stroke-width="3"/><rect x="408" y="1130" width="14" height="50" fill="#ffd23f"/>`);
    html(g, `<rect x="150" y="440" width="70" height="90" fill="#2a1a10" stroke="#8a5a30" stroke-width="6"/><path d="M150 440 l22 20" stroke="#000" stroke-width="10"/><rect x="450" y="420" width="70" height="90" fill="#2a1a10" stroke="#8a5a30" stroke-width="6"/><path d="M450 440 l22 20" stroke="#000" stroke-width="10"/>`);
    const gh = [['ghA', 400, 1200, -1], ['ghB', 520, 1170, -1], ['ghC', 330, 1230, 1]].map(([n, x, y, d], i) => { const c = ch(n, g, x, y, { scale: 1.15, dir: d }); c.pos.style.opacity = .74; glowDot(c.pos, 0, -130, 120, '#bfe6ff', .35); tl.fromTo(c.pos, { y }, { y: y - 14, duration: 1.2 + i * .2, yoyo: true, repeat: 10, ease: 'sine.inOut', immediateRender: false }, t0); return c; });
    const m = ch('santa', g, 450, 1250, { scale: 1.3 }); tl.fromTo(m.bob, { y: 0 }, { y: -10, duration: .22, yoyo: true, repeat: 30, immediateRender: false }, t0 + .6);
    tl.fromTo(m.armR, { rotation: 0 }, { rotation: -140, duration: .4, transformOrigin: TOP, immediateRender: false }, t0 + .6);
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#7a4a10" opacity=".12"/>`);
  };
  const coffin = (g, t0) => {
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#14121a"/>`);
    html(g, `<rect x="330" y="360" width="240" height="400" rx="120" fill="#1a2440" stroke="#2a2342" stroke-width="10"/>${[[360, 420, '#7a2a3a'], [450, 400, '#2a6a8a'], [540, 420, '#8a6a2a'], [400, 560, '#2a6a4a'], [500, 560, '#7a2a6a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="40" fill="${c}" opacity=".6"/>`).join('')}`);
    html(g, `<rect x="120" y="1200" width="660" height="130" fill="#1e1a24"/>`);
    [[190, 1180], [710, 1180]].forEach(([x, y]) => { html(g, `<rect x="${x - 14}" y="${y - 220}" width="28" height="220" fill="#d8d0c0"/>`); const f = html(g, `<path d="M${x} ${y - 220} q-20 -40 0 -70 q20 30 0 70Z" fill="#ffb84a"/>`).firstChild; tl.fromTo(f, { scaleY: 1 }, { scaleY: 1.25, duration: .25, yoyo: true, repeat: 60, transformOrigin: '50% 100%', immediateRender: false }, t0); glowDot(g, x, y - 250, 160, '#ffb84a', .35); });
    html(g, `<path d="M270 1180 L630 1180 L600 1000 L300 1000Z" fill="#5a3a22" stroke="#1a0f08" stroke-width="6"/><rect x="290" y="960" width="320" height="60" fill="#3a2412" stroke="#1a0f08" stroke-width="6"/><rect x="310" y="900" width="280" height="64" fill="#e8e0d0"/>`);
    const lay = html(g, `<g transform="translate(450,950)"><circle cx="-60" cy="0" r="38" fill="#f2c9a0"/><path d="M-96 -6 Q-90 -40 -60 -36 Q-40 -34 -34 -10 Q-52 -22 -96 -6Z" fill="#1b1b1b"/><path d="M-46 -4 q8 -6 16 0 M-84 -4 q8 -6 16 0" stroke="#3a2a22" stroke-width="3" fill="none"/><rect x="-30" y="-30" width="150" height="70" rx="26" fill="#3f6b4a"/></g>`);
    html(g, `<path d="M300 1020 L600 1020 L610 1060 L290 1060Z" fill="#5a3a22" stroke="#1a0f08" stroke-width="5"/>${[320, 380, 440, 500, 560].map((x, i) => `<circle cx="${x}" cy="${1000 + (i % 2) * 14}" r="22" fill="${['#e8e0d0', '#c9d6f0', '#e8e0d0', '#f0c8d8', '#e8e0d0'][i]}"/>`).join('')}`);
    html(g, `<rect x="560" y="700" width="130" height="170" fill="#2a1a10" stroke="#c9a24a" stroke-width="7"/><circle cx="625" cy="760" r="30" fill="#f2c9a0"/><path d="M595 752 Q600 722 625 724 Q650 722 655 752 Q640 740 625 742Z" fill="#1b1b1b"/><path d="M560 700 l50 0 l-50 50Z" fill="#000"/>`);
    const mw = ch('mournW', g, 230, 1270, { scale: 1.2, dir: 1 }), mk2 = ch('mournK', g, 330, 1290, { scale: .95, dir: 1 }), mo = ch('mournO', g, 700, 1270, { scale: 1.2, dir: -1 }), mw2 = ch('mournW', g, 610, 1290, { scale: .95, dir: -1 });
    [mw, mk2, mo, mw2].forEach((c, i) => { scare(c, 0); tl.fromTo(c.bob, { y: 0 }, { y: 6, duration: .45, yoyo: true, repeat: 30, ease: 'sine.inOut', immediateRender: false }, t0 + i * .1); tl.set(c.root, { rotation: i % 2 ? -6 : 6, transformOrigin: '50% 100%' }, 0);
      const tr = html(g, `<path d="M0 0 q-5 10 0 16 q5 -6 0 -16z" fill="#8fd3ff"/>`).firstChild; const hx = [230, 330, 700, 610][i], hy = [1270, 1290, 1270, 1290][i] - [200, 160, 200, 160][i];
      tl.fromTo(tr, { x: hx + (i > 1 ? -14 : 14), y: hy, opacity: 1 }, { y: hy + 90, opacity: 0, duration: .9, ease: 'power1.in', repeat: 12, immediateRender: false }, t0 + .3 + i * .22); });
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#000" opacity=".25"/>`);
  };
  const oldRoom = (g, t0) => {
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#1a1620"/><rect x="120" y="1180" width="660" height="150" fill="#2a2018"/><rect x="150" y="900" width="220" height="300" fill="#4a3a2a" stroke="#1a0f08" stroke-width="6"/><rect x="160" y="940" width="200" height="120" fill="#8a8a96"/><rect x="560" y="1020" width="120" height="170" fill="#3a2a1a" stroke="#1a0f08" stroke-width="5"/><rect x="590" y="960" width="60" height="64" fill="#e8c46a"/>`);
    glowDot(g, 620, 990, 220, '#ffb84a', .45);
    const m = ch('old', g, 450, 1250, { scale: 1.6, dir: 1 }); scare(m, t0 + .2);
    tl.fromTo([m.armL, m.armR], { rotation: 0 }, { rotation: -150, duration: .4, transformOrigin: TOP, immediateRender: false }, t0 + .3);
    tl.fromTo(m.root, { x: -4 }, { x: 4, duration: .07, yoyo: true, repeat: 60, immediateRender: false }, t0 + .3);
    tl.set(m.pos, { opacity: 0 }, 0).set(m.pos, { opacity: 1 }, t0 + .2);
    html(g, `<g opacity="0"><text x="450" y="560" text-anchor="middle" class="bang" font-size="84" fill="#ef4444" stroke="#000" stroke-width="12" paint-order="stroke">DON'T!</text></g>`);
    const dg = g.lastChild.firstChild; tl.fromTo(dg, { opacity: 0 }, { opacity: 1, duration: .15, immediateRender: false }, t0 + .6).to(dg, { opacity: 0, duration: .2 }, t0 + 3.4);
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#000" opacity=".3"/>`);
  };
  const kidRoom = (g, t0) => {
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#1c2640"/><rect x="120" y="1180" width="660" height="150" fill="#3a3050"/>`);
    html(g, [[200, 420], [330, 520], [520, 400], [650, 540], [430, 640], [250, 700]].map(([x, y]) => `<path d="M${x} ${y} l9 20 22 3 -16 15 4 22 -19 -11 -19 11 4 -22 -16 -15 22 -3z" fill="#ffd23f" opacity=".5"/>`).join(''));
    html(g, `<rect x="150" y="1060" width="240" height="130" rx="14" fill="#5a8ad0" stroke="#2a3a5a" stroke-width="5"/><rect x="560" y="1100" width="90" height="90" fill="#e0603a" stroke="#6a2a1a" stroke-width="4"/><text x="605" y="1170" text-anchor="middle" class="bang" font-size="60" fill="#fff">A</text><rect x="660" y="1130" width="80" height="60" fill="#3aa86a" stroke="#1a5a30" stroke-width="4"/><circle cx="260" cy="1010" r="34" fill="#d9a05b"/>`);
    glowDot(g, 450, 460, 300, '#9ac0ff', .35);
    const m = ch('kid', g, 450, 1250, { scale: 1.55, dir: 1 }); tl.set(m.pos, { opacity: 0 }, 0).set(m.pos, { opacity: 1 }, t0 + .2);
    tl.fromTo(m.root, { rotation: -8 }, { rotation: 8, duration: 1.1, yoyo: true, repeat: 8, transformOrigin: '50% 100%', ease: 'sine.inOut', immediateRender: false }, t0 + .3);
    html(g, `<g opacity="0"><text x="450" y="620" text-anchor="middle" class="bang" font-size="170" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">?</text></g>`);
    const q = g.lastChild.firstChild; tl.fromTo(q, { opacity: 0, scale: .4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, t0 + .6).to(q, { opacity: 0, duration: .2 }, t0 + 3.6);
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#000" opacity=".2"/>`);
  };
  const trapRoom = (g, t0) => {
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#171b26"/><rect x="120" y="1200" width="660" height="130" fill="#222836"/>`);
    html(g, [[200, 500], [260, 560], [610, 620], [680, 700]].map(([x, y]) => `<path d="M${x} ${y} l60 80 M${x + 14} ${y} l60 80 M${x + 28} ${y} l60 80" stroke="#3a4258" stroke-width="5" stroke-linecap="round"/>`).join(''));
    const m = ch('you', g, 450, 1330, { scale: 2.05, dir: 1 }); scare(m, t0 + .2); tl.set(m.pos, { opacity: 0 }, 0).set(m.pos, { opacity: 1 }, t0 + .2);
    for (let t = t0 + .5; t < t0 + 6; t += .36) { tl.set(m.armR, { rotation: -105, transformOrigin: TOP }, t).set(m.armL, { rotation: 80, transformOrigin: TOP }, t).set(m.armR, { rotation: -70, transformOrigin: TOP }, t + .18).set(m.armL, { rotation: 110, transformOrigin: TOP }, t + .18); }
    tl.fromTo(m.root, { x: -3 }, { x: 3, duration: .06, yoyo: true, repeat: 80, immediateRender: false }, t0 + .4);
    html(g, `<g opacity="0"><text x="450" y="560" text-anchor="middle" class="bang" font-size="78" fill="#ef4444" stroke="#000" stroke-width="12" paint-order="stroke">LET ME OUT!</text></g>`);
    const lt = g.lastChild.firstChild; tl.fromTo(lt, { opacity: 0 }, { opacity: 1, duration: .15, immediateRender: false }, t0 + .5);
    html(g, `<rect x="120" y="310" width="660" height="1020" fill="#000" opacity=".25"/>`);
  };
  const bedroomArt = (p, o = {}) => {
    const g = html(p, ''), mor = !!o.morning;
    html(g, `<rect width="900" height="1600" fill="${mor ? '#d8b88a' : '#2a1a28'}"/>`);
    for (let x = 0; x < 900; x += 80) html(g, `<rect x="${x}" y="0" width="34" height="1290" fill="${mor ? '#d0ac7c' : '#311f30'}"/>`);
    html(g, `<rect y="1290" width="900" height="310" fill="${mor ? '#9a6a3a' : '#3a2418'}"/>`);
    for (let y = 1330; y < 1600; y += 52) html(g, `<path d="M0 ${y} H900" stroke="${mor ? '#7a5028' : '#2a1810'}" stroke-width="4"/>`);
    html(g, `<rect x="150" y="360" width="200" height="300" fill="${mor ? '#9fd8ff' : '#0e1636'}" stroke="#4a3220" stroke-width="12"/>` + (mor ? `<circle cx="300" cy="440" r="44" fill="#fff6b0"/>` : `<circle cx="300" cy="450" r="34" fill="#e9e4d4"/><circle cx="195" cy="520" r="3" fill="#fff"/><circle cx="240" cy="590" r="3" fill="#fff"/>`) + `<path d="M250 360 V660 M150 510 H350" stroke="#4a3220" stroke-width="8"/><path d="M130 340 Q150 500 130 680 L170 680 Q150 500 175 340Z M370 340 Q350 500 370 680 L330 680 Q350 500 325 340Z" fill="${mor ? '#d85a6a' : '#6a2a3a'}"/>`);
    if (mor) glowDot(g, 250, 520, 420, '#fff2b0', .45);
    html(g, `<rect x="400" y="860" width="500" height="440" fill="#6a4a2a" stroke="#2a1a10" stroke-width="6"/><rect x="420" y="1150" width="480" height="150" fill="${mor ? '#e8e0d0' : '#cfc8bc'}" stroke="#2a1a10" stroke-width="5"/><rect x="440" y="1110" width="110" height="60" rx="26" fill="#fff"/><rect x="580" y="1110" width="110" height="60" rx="26" fill="#fff"/>`);
    html(g, `<rect x="30" y="1010" width="320" height="290" fill="#6a4a2a" stroke="#2a1a10" stroke-width="6"/><rect x="45" y="1030" width="290" height="8" fill="#8a6a4a"/>`);
    const ph = html(g, ''); // dresser photo (swappable)
    return { g, ph };
  };
  const photoArt = (p, x, y, s, who) => {
    const man = who === 'hero' ? `<rect x="-30" y="-10" width="60" height="110" rx="26" fill="#3f6b4a"/><circle cx="0" cy="-34" r="40" fill="#f2c9a0"/><path d="M-42 -42 Q-44 -90 0 -86 Q44 -90 42 -42 Q22 -62 0 -58 Q-22 -62 -42 -42Z" fill="#1b1b1b"/><circle cx="-14" cy="-32" r="5" fill="#1b1b1b"/><circle cx="14" cy="-32" r="5" fill="#1b1b1b"/><path d="M-10 -14 q10 8 20 0" stroke="#5a1020" stroke-width="3.5" fill="none"/>`
      : `<rect x="-30" y="-10" width="60" height="110" rx="26" fill="#2c4a7a"/><circle cx="0" cy="-34" r="40" fill="#d9a87c"/><path d="M-42 -40 Q-44 -92 0 -88 Q44 -92 42 -40 Q22 -62 0 -58 Q-22 -62 -42 -40Z" fill="#d9b04a"/><circle cx="-16" cy="-34" r="12" fill="none" stroke="#222" stroke-width="3.5"/><circle cx="16" cy="-34" r="12" fill="none" stroke="#222" stroke-width="3.5"/><path d="M-4 -34 h8" stroke="#222" stroke-width="3.5"/><circle cx="-16" cy="-34" r="4" fill="#1b1b1b"/><circle cx="16" cy="-34" r="4" fill="#1b1b1b"/><path d="M-10 -12 q10 8 20 0" stroke="#5a1020" stroke-width="3.5" fill="none"/>`;
    const wife = `<rect x="-28" y="-10" width="56" height="100" rx="24" fill="#b4608f"/><path d="M-46 -34 Q-54 20 -34 42 L34 42 Q54 20 46 -34Z" fill="#5a3320"/><circle cx="0" cy="-34" r="38" fill="#f0c8a4"/><path d="M-40 -40 Q-42 -86 0 -82 Q42 -86 40 -40 Q20 -60 0 -56 Q-20 -60 -40 -40Z" fill="#5a3320"/><circle cx="-14" cy="-32" r="5" fill="#1b1b1b"/><circle cx="14" cy="-32" r="5" fill="#1b1b1b"/><path d="M-10 -14 q10 8 20 0" stroke="#5a1020" stroke-width="3.5" fill="none"/>`;
    const kid = `<rect x="-22" y="10" width="44" height="80" rx="20" fill="#e0a82e"/><circle cx="0" cy="-16" r="38" fill="#f2c9a0"/><path d="M-40 -22 Q-42 -68 0 -64 Q42 -68 40 -22 Q20 -44 0 -40 Q-20 -44 -40 -22Z" fill="#1b1b1b"/><circle cx="-13" cy="-14" r="5" fill="#1b1b1b"/><circle cx="13" cy="-14" r="5" fill="#1b1b1b"/><path d="M-9 4 q9 7 18 0" stroke="#5a1020" stroke-width="3.5" fill="none"/>`;
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><rect x="-190" y="-170" width="380" height="330" fill="#4a3220" stroke="#c9a24a" stroke-width="8"/><rect x="-170" y="-150" width="340" height="290" fill="#e8d4a8"/><rect x="-170" y="60" width="340" height="80" fill="#8ab070"/><g transform="translate(-95,10)">${wife}</g><g transform="translate(0,40) scale(.78)">${kid}</g><g transform="translate(95,10)">${man}</g></g>`);
  };
