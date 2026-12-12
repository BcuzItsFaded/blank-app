
  /* ---------- Episode 1 detailed art ---------- */
  let gidN = 0; const gid = () => 'gd' + (gidN++);
  function sky3(p, stops) {
    const id = gid();
    return html(p, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="900" height="1600" fill="url(#${id})"/>`);
  }
  function glowDot(p, x, y, r, col, op = .8) {
    const id = gid();
    return html(p, `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`);
  }
  function hills(p, y, col, amp, step, x0 = -60, x1 = 960, seed = 1, ph = 0) {
    const f = x => y - amp * (.5 + .5 * Math.sin(x * .0105 * seed + ph));
    let d = `M${x0} 1600 L${x0} ${f(x0)}`;
    for (let x = x0; x < x1; x += step) d += ` Q${x + step / 2} ${f(x + step / 2) - amp * .35} ${x + step} ${f(x + step)}`;
    return html(p, `<path d="${d} L${x1} 1600Z" fill="${col}"/>`).firstChild;
  }
  function canopy(p, x0, x1, y, col, rx = 95, ry = 70, col2) {
    let s = '';
    for (let x = x0, i = 0; x < x1; x += rx * .8, i++) s += `<ellipse cx="${x}" cy="${y + Math.sin(i * 1.7) * 26}" rx="${rx + Math.sin(i * 2.3) * 22}" ry="${ry + Math.cos(i * 1.3) * 16}" fill="${col}"/>`;
    if (col2) for (let x = x0 + 40, i = 0; x < x1; x += rx * 1.3, i++) s += `<ellipse cx="${x}" cy="${y - 30 + Math.sin(i * 1.1) * 18}" rx="${rx * .55}" ry="${ry * .4}" fill="${col2}" opacity=".7"/>`;
    return html(p, `<rect x="${x0 - rx}" y="${y}" width="${x1 - x0 + rx * 2}" height="700" fill="${col}"/>${s}`).firstChild;
  }
  function volcano(p, x, y, s, t0, dur) {
    dur = Math.min(dur, TM.total - 6 - t0);
    const id = gid();
    const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#ffb347" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient></defs>
      <circle cy="-330" r="190" fill="url(#${id})"/>
      <path d="M-380 0 L-80 -320 Q0 -345 80 -320 L380 0Z" fill="#54405e"/><path d="M60 -330 L380 0 L120 0 L20 -250Z" fill="#46334f"/>
      <path d="M-80 -320 Q0 -300 80 -320 Q0 -345 -80 -320Z" fill="#ff7a1f"/>
      <path d="M-10 -312 Q-30 -240 -60 -190 M20 -310 Q50 -230 40 -150 M-20 -300 Q10 -200 -10 -100" stroke="#ff9a2a" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>
    </g>`);
    const cx = x, cy = y - 330 * s;
    for (let i = 0; i < 6; i++) {
      const c = html(p, `<circle cx="${cx}" cy="${cy}" r="${46 * s}" fill="#7d6a7c" opacity="0"/>`).firstChild;
      tl.fromTo(c, { y: 0, x: 0, scale: .4, opacity: .5 }, { y: -330 * s, x: 40 + i * 6, scale: 2.6, opacity: 0, duration: 3.6, repeat: Math.max(0, Math.floor(dur / 3.6) - 1), ease: 'none', immediateRender: false }, t0 + i * .6);
    }
    return g;
  }
  function ptero(p, x0, x1, y, t0, d, s = 1, col = '#2a1f3a') {
    const dir = x1 > x0 ? 1 : -1;
    const g = html(p, `<g opacity="0"><g transform="scale(${dir * s},${s})" fill="${col}"><path class="wl" d="M0 0 Q-50 -64 -130 -48 Q-80 -22 -26 14Z"/><path class="wr" d="M0 0 Q50 -64 130 -48 Q80 -22 26 14Z"/><ellipse rx="26" ry="10"/><path d="M20 -4 L82 -10 L24 8Z"/><path d="M-14 -8 L-58 -30 L-16 6Z"/><path d="M-22 4 L-70 14 L-20 12Z"/></g></g>`).firstChild;
    tl.set(g, { opacity: 1 }, t0);
    tl.fromTo(g, { x: x0, y }, { x: x1, y: y - 60, duration: d, ease: 'none', immediateRender: false }, t0);
    const rep = Math.ceil(d / .34);
    g.querySelectorAll('.wl,.wr').forEach(w => { gsap.set(w, { svgOrigin: '0 0' }); tl.fromTo(w, { scaleY: 1 }, { scaleY: -.5, duration: .34, repeat: rep, yoyo: true, ease: 'sine.inOut', immediateRender: false }, t0); });
    return g;
  }
  function bronto(p, x, y, s, col, fx = 1) {
    return html(p, `<g transform="translate(${x},${y}) scale(${s * fx},${s})" fill="${col}"><ellipse cx="0" cy="-92" rx="125" ry="64"/><path d="M82 -122 Q150 -170 152 -300 Q152 -366 194 -372 L222 -356 Q196 -350 192 -300 Q188 -170 124 -66Z"/><path d="M-112 -104 Q-230 -60 -320 -6 Q-220 -78 -112 -64Z"/><rect x="-86" y="-66" width="34" height="68" rx="13"/><rect x="-22" y="-60" width="34" height="62" rx="13"/><rect x="42" y="-60" width="34" height="62" rx="13"/><rect x="88" y="-66" width="32" height="68" rx="13"/></g>`).firstChild;
  }
  function vines(p, list, t0, dur) {
    dur = Math.min(dur, TM.total - 6 - t0);
    list.forEach(([x, len, th], i) => {
      const dx = i % 2 ? 26 : -26;
      let lv = ''; for (let k = 1; k < 6; k++) { const yy = len * k / 6; lv += `<ellipse cx="${(k % 2 ? 1 : -1) * 14 + dx * Math.sin(k / 6 * 3)}" cy="${yy}" rx="16" ry="8" fill="#2f8a3a" transform="rotate(${k % 2 ? 30 : -30} ${(k % 2 ? 1 : -1) * 14} ${yy})"/>`; }
      const g = html(p, `<g transform="translate(${x},0)"><g><path d="M0 -20 Q${dx} ${len * .45} 0 ${len}" stroke="#2a7a36" stroke-width="${th || 9}" fill="none" stroke-linecap="round"/>${lv}</g></g>`).firstChild.firstChild;
      gsap.set(g, { svgOrigin: '0 0' });
      tl.fromTo(g, { rotation: -3 }, { rotation: 3, duration: 1.6 + i * .15, repeat: Math.max(1, Math.floor(dur / (1.6 + i * .15)) - 1), yoyo: true, ease: 'sine.inOut', immediateRender: false }, t0);
    });
  }
  function spores(p, n, t0, dur, col = '#eaffb0', y0 = 1500) {
    dur = Math.min(dur, TM.total - 6 - t0);
    for (let i = 0; i < n; i++) {
      const c = html(p, `<circle r="${rnd(3, 6)}" fill="${col}" opacity="0"/>`).firstChild, d = rnd(3.2, 5.4);
      tl.fromTo(c, { x: rnd(20, 880), y: y0 - rnd(0, 500), opacity: 0 }, { y: `-=${rnd(120, 260)}`, x: `+=${rnd(-60, 60)}`, keyframes: { opacity: [0, .9, 0] }, duration: d, repeat: Math.max(0, Math.floor(dur / d) - 2), ease: 'none', immediateRender: false }, t0 + rnd(0, d));
    }
  }
  function mudGround(p, y, col1 = '#6b4a2a', col2 = '#8a6238') {
    const id = gid();
    let s = '';
    [[130, 1330, 120, 22], [680, 1440, 150, 26], [420, 1520, 110, 20]].forEach(([x, yy, rx, ry]) => s += `<ellipse cx="${x}" cy="${yy}" rx="${rx}" ry="${ry}" fill="#3e2a16"/><ellipse cx="${x - rx * .15}" cy="${yy - 3}" rx="${rx * .8}" ry="${ry * .6}" fill="#8cc6c0" opacity=".55"/>`);
    [[260, 1400], [350, 1470], [560, 1360], [800, 1380]].forEach(([x, yy], i) => s += `<g transform="translate(${x},${yy}) rotate(${i * 25 - 20})"><path d="M-8 -22 L0 -48 L8 -22Z M-30 -2 L-52 -22 L-24 -14Z M30 -2 L52 -22 L24 -14Z" fill="#4a3018" opacity=".7"/><ellipse rx="16" ry="14" fill="#4a3018" opacity=".7"/></g>`);
    [[60, 1560], [780, 1550], [520, 1580]].forEach(([x, yy], i) => s += `<path d="M${x} ${yy} l-20 -24 M${x} ${yy} l0 -32 M${x} ${yy} l20 -24" stroke="#4a8a3a" stroke-width="8" stroke-linecap="round"/>`);
    [[200, 1500], [610, 1570]].forEach(([x, yy]) => s += `<g transform="translate(${x},${yy})"><rect x="-4" y="-24" width="8" height="26" fill="#e9dfc4"/><path d="M-22 -22 Q0 -52 22 -22Z" fill="#ef4444"/><circle cx="-8" cy="-32" r="3" fill="#fff"/><circle cx="8" cy="-28" r="3" fill="#fff"/></g>`);
    return html(p, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col2}"/><stop offset="1" stop-color="${col1}"/></linearGradient></defs><rect y="${y}" width="900" height="${1600 - y}" fill="url(#${id})"/><path d="M0 ${y} Q200 ${y - 14} 450 ${y} T900 ${y}" stroke="#4a8a3a" stroke-width="14" fill="none"/>${s}`);
  }
  function jungleTrunk(p, x, y, s = 1, big = false) {
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30 0 Q-24 -200 -22 -430 L22 -430 Q24 -200 30 0Z" fill="#5a3a20"/><path d="M-12 0 Q-10 -200 -8 -420 M10 0 Q10 -180 12 -400" stroke="#3a2412" stroke-width="5" fill="none" opacity=".6"/><path d="M-30 0 Q-60 4 -76 14 L76 14 Q60 4 30 0Z" fill="#4a2e18"/><ellipse cx="0" cy="-444" rx="160" ry="90" fill="#1f6b36"/><ellipse cx="-90" cy="-396" rx="100" ry="62" fill="#2a7d42"/><ellipse cx="100" cy="-410" rx="104" ry="64" fill="#2a7d42"/><ellipse cx="-20" cy="-480" rx="80" ry="40" fill="#36924c" opacity=".8"/></g>`);
  }
  function bigFern(p, x, y, s = 1, flip = 1) {
    const leaves = [-80, -58, -36, -14, 8, 30, 52, 74].map((r, i) => `<path d="M0 0 Q-34 -70 0 ${-190 + (i % 2) * 24} Q34 -70 0 0Z" fill="${i % 2 ? '#2f8a3a' : '#44ad52'}" transform="rotate(${r})"/><path d="M0 -10 L0 ${-170 + (i % 2) * 24}" stroke="#1d5f2a" stroke-width="3" transform="rotate(${r})"/>`).join('');
    return html(p, `<g transform="translate(${x},${y}) scale(${s * flip},${s})">${leaves}</g>`).firstChild;
  }
  function flowerBed(p, xs, y) {
    const cols = ['#ff5a8a', '#ffd23f', '#c77dff', '#ff9a2a', '#ffffff'];
    return html(p, xs.map((x, i) => `<g transform="translate(${x},${y})"><path d="M0 0 Q4 -24 0 -46" stroke="#2f8a3a" stroke-width="5" fill="none"/><path d="M0 -14 q-16 -6 -20 -16 q16 -2 20 16Z" fill="#3fa34a"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-60" rx="8" ry="13" fill="${cols[i % 5]}" transform="rotate(${a} 0 -46)"/>`).join('')}<circle cy="-47" r="7" fill="#ffd23f"/></g>`).join(''));
  }
  function tentHut(p, x, y, s = 1) {
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><path d="M-150 0 L0 -250 L150 0Z" fill="#b87a3e" stroke="#6b4420" stroke-width="6" stroke-linejoin="round"/><path d="M0 -250 L-60 0 M0 -250 L70 0" stroke="#8a5a2a" stroke-width="5" fill="none"/><path d="M-30 0 L0 -110 L30 0Z" fill="#241408"/><path d="M-100 -60 q10 -10 20 0 M60 -120 q10 -10 20 0 M-70 -140 q10 -10 20 0" stroke="#6b4420" stroke-width="5" fill="none"/><path d="M0 -250 l-14 -48 M0 -250 l14 -48" stroke="#6b4420" stroke-width="7" stroke-linecap="round"/><path d="M-120 -30 l30 -10 M-100 -12 l40 -6" stroke="#e8c98a" stroke-width="4" opacity=".7"/></g>`);
  }
  function caveWall(p, x, y, s = 1) {
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><path d="M-170 0 Q-190 -200 -90 -300 Q0 -360 100 -290 Q190 -200 170 0Z" fill="#6a5a60"/><path d="M-150 0 Q-160 -170 -70 -250 Q10 -300 90 -240 Q150 -170 140 0Z" fill="#46363c"/><path d="M-60 -120 q8 -22 16 0 M-66 -140 l6 -14 M-44 -142 l-4 -14 M-52 -150 l2 -16" stroke="#e86a3a" stroke-width="6" fill="none" stroke-linecap="round"/><g stroke="#f0c040" stroke-width="5" fill="none" stroke-linecap="round"><circle cx="30" cy="-170" r="8"/><path d="M30 -162 V-130 M30 -150 l-14 12 M30 -150 l14 12 M30 -130 l-10 22 M30 -130 l10 22"/></g><path d="M-6 -90 q30 -30 60 -4 q-10 -26 -44 -30Z" fill="#e86a3a" opacity=".85"/></g>`);
  }
  function stoneRing(p, x, y, r) {
    let s = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, px = Math.cos(a) * r, py = Math.sin(a) * r * .32; s += `<ellipse cx="${px}" cy="${py}" rx="${20 + (i % 3) * 5}" ry="${14 + (i % 2) * 4}" fill="${i % 2 ? '#8a7a80' : '#6a5a60'}" stroke="#3a2a30" stroke-width="3"/>`; }
    return html(p, `<g transform="translate(${x},${y})">${s}</g>`);
  }
  function stars(p, n, y1, seed = 3) {
    let s = ''; for (let i = 0; i < n; i++) { const x = (i * 197 + seed * 41) % 900, y = (i * 83 + seed * 17) % y1; s += `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3) * .7}" fill="#fff" opacity="${.5 + (i % 4) * .12}"/>`; }
    return html(p, s);
  }

  /* ---------- redesigned creatures ---------- */
  const RHEAD = '96 -222';
  const raptor = (p, x, y, s = 1) => mkA(p, x, y, s, 1, `<g class="bd">
    <path class="tail" d="M-62 -152 Q-170 -160 -276 -90 Q-190 -122 -150 -106 Q-104 -96 -56 -100Z" fill="#3f9a5c"/>
    <path d="M-110 -142 l8 24 M-150 -138 l6 22 M-196 -126 l5 18 M-70 -146 l8 28" stroke="#1f5a34" stroke-width="7" stroke-linecap="round"/>
    <g class="lgB"><ellipse cx="-8" cy="-100" rx="28" ry="46" fill="#3a8c55"/><path d="M-6 -68 L-30 -28 L-24 -8" stroke="#3a8c55" stroke-width="19" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24 -8 l-28 8 M-24 -8 l-6 14 M-24 -8 l20 8" stroke="#f4e3b2" stroke-width="6" stroke-linecap="round"/></g>
    <g class="lgF"><ellipse cx="34" cy="-100" rx="28" ry="46" fill="#4fb06b"/><path d="M34 -68 L12 -28 L18 -8" stroke="#4fb06b" stroke-width="19" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 -8 l-28 8 M18 -8 l-6 14 M18 -8 l20 8" stroke="#f4e3b2" stroke-width="6" stroke-linecap="round"/><path d="M16 -12 q-22 -26 -38 -10" stroke="#fff6d8" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <ellipse cx="0" cy="-134" rx="94" ry="50" fill="#4fb06b"/><ellipse cx="14" cy="-112" rx="74" ry="26" fill="#d6ecaa"/>
    <path d="M-70 -170 q8 -30 30 -20 M-28 -178 q10 -32 34 -20 M18 -176 q12 -30 34 -16" fill="none" stroke="#ff8a2a" stroke-width="9" stroke-linecap="round"/>
    <path d="M-56 -146 q10 18 4 36 M-20 -150 q10 20 4 38 M20 -148 q8 18 2 34" stroke="#2f7a46" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g class="armF"><path d="M56 -138 L82 -112" stroke="#3b8f5a" stroke-width="12" stroke-linecap="round"/><path d="M82 -112 l12 4 M82 -112 l6 10 M82 -112 l-2 12" stroke="#f4e3b2" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M52 -152 Q92 -184 96 -222" stroke="#4fb06b" stroke-width="46" fill="none" stroke-linecap="round"/>
    <g class="head"><ellipse cx="116" cy="-232" rx="56" ry="36" fill="#4fb06b"/><path d="M142 -250 Q200 -250 212 -230 Q206 -208 142 -210Z" fill="#4fb06b"/>
      <path d="M112 -214 Q172 -202 206 -214 L202 -198 Q154 -188 108 -196Z" fill="#3d8d58"/><path d="M116 -210 Q170 -204 204 -212" stroke="#7a1a2a" stroke-width="5" fill="none"/>
      <path d="M150 -208 l5 11 5 -11 M164 -208 l5 11 5 -11 M178 -208 l5 11 5 -11 M192 -210 l4 10 4 -10" fill="#fff"/>
      <circle cx="134" cy="-246" r="11" fill="#ffd23f" stroke="#7a5a10" stroke-width="2"/><ellipse cx="136" cy="-246" rx="3.4" ry="8" fill="#222"/><path d="M118 -260 Q134 -270 150 -256" stroke="#2f6d44" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="198" cy="-238" r="3.5" fill="#2f6d44"/><path d="M96 -266 q-12 -34 12 -44 q-4 22 10 34Z M110 -270 q-4 -36 22 -42 q-8 24 6 38Z" fill="#ff8a2a"/><path d="M104 -272 q0 -22 14 -28" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>`);
  const trex = (p, x, y, s = 1) => mkA(p, x, y, s, -1, `
    <path d="M-140 -300 Q-460 -340 -640 -40 L-640 280 L-210 280 Q-270 60 -130 -60Z" fill="#5f8234"/>
    <path d="M-150 -20 Q-320 140 -250 262 L-70 262 Q-110 110 -70 -10Z" fill="#6d9340"/>
    <path d="M-130 -70 Q-230 30 -210 190 Q-290 90 -220 -70Z" fill="#d9d89c" opacity=".85"/>
    <path d="M-250 262 L-60 262 Q10 264 58 276 L56 292 L-250 292Z" fill="#5f8234"/><path d="M-4 268 l34 4 M-84 270 l30 4" stroke="#fff7d8" stroke-width="12" stroke-linecap="round"/><path d="M56 270 q22 4 28 22 q-26 -4 -34 -14Z" fill="#fff7d8"/>
    <g class="arm"><path d="M-60 40 Q-10 60 14 96" stroke="#6d9340" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M14 96 l16 8 M14 96 l6 16" stroke="#fff7d8" stroke-width="6" stroke-linecap="round"/></g>
    <g class="head">
      <path class="jaw" d="M-100 -150 L346 -164 Q356 -90 296 -74 Q150 -48 -40 -58 Q-110 -80 -100 -150Z" fill="#5f8234"/>
      <path d="M-70 -138 L336 -150 L330 -122 Q150 -92 -60 -108Z" fill="#6a1a28"/><path d="M60 -122 Q180 -112 320 -126" stroke="#ff7a8a" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M-30 -66 l8 -24 8 24 M40 -62 l8 -28 8 28 M120 -58 l8 -26 8 26 M200 -62 l8 -26 8 26 M270 -70 l8 -24 8 24" fill="#fff" stroke="#ece6c4" stroke-width="2"/>
      <path d="M-140 -250 Q-130 -340 -20 -344 Q130 -356 240 -310 Q336 -284 366 -216 Q372 -186 346 -170 L-100 -146 Q-142 -190 -140 -250Z" fill="#6d9340"/>
      <path d="M-100 -150 L346 -164 L340 -176 L-96 -166Z" fill="#6a1a28" opacity=".7"/>
      <path d="M-20 -150 l8 26 8 -26 M50 -152 l8 28 8 -28 M130 -156 l8 26 8 -26 M210 -160 l8 26 8 -26 M290 -164 l8 22 8 -22" fill="#fff" stroke="#ece6c4" stroke-width="2"/>
      <path d="M-60 -250 q24 -24 52 -10 M-30 -210 q28 -14 56 2 M30 -300 q20 20 52 14 M180 -330 q30 14 30 36" stroke="#4f6e28" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M60 -296 Q130 -330 190 -296 Q150 -300 120 -276Z" fill="#4f6e28"/>
      <circle cx="122" cy="-262" r="36" fill="#fff4b0" stroke="#4f6e28" stroke-width="6"/><circle cx="130" cy="-260" r="24" fill="#e11d48"/><ellipse cx="134" cy="-260" rx="7" ry="20" fill="#220"/><circle cx="124" cy="-272" r="7" fill="#fff"/>
      <path d="M72 -300 Q130 -314 180 -290" stroke="#2f4a14" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="338" cy="-228" rx="12" ry="9" fill="#2f4a14"/><path d="M-80 -200 q40 40 20 80 M-10 -210 q30 30 20 70" stroke="#4f6e28" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>`);
  const beetle = (p, x, y, s = 1) => {
    const id = gid();
    return html(p, `<g transform="translate(${x},${y}) scale(${s})"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#d49bff" stop-opacity=".6"/><stop offset="1" stop-color="#9b5de5" stop-opacity="0"/></radialGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b66bff"/><stop offset="1" stop-color="#5a1fb0"/></linearGradient></defs>
      <ellipse cy="-70" rx="190" ry="170" fill="url(#${id})"/>
      <g class="bb">
        ${[-1, 1].map(sd => [[-42, -26], [-12, 4], [20, 30]].map(([yy, dx]) => `<path d="M${sd * 40} ${yy - 40} l${sd * 36} ${dx - 26} l${sd * 18} ${dx + 50}" stroke="#2a0f4a" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')).join('')}
        <ellipse cx="0" cy="-62" rx="64" ry="78" fill="url(#${id}b)" stroke="#2a0f4a" stroke-width="6"/>
        <path d="M0 -138 V-6" stroke="#2a0f4a" stroke-width="6"/>
        <path d="M-40 -110 Q-50 -62 -34 -24 M40 -110 Q50 -62 34 -24" stroke="#e9c8ff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>
        ${[[-30, -88], [30, -78], [-26, -44], [28, -36]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#ffd23f" opacity=".85"/>`).join('')}
        <circle cx="0" cy="-146" r="34" fill="#2a0f4a"/>
        <circle cx="-15" cy="-154" r="11" fill="#ffd23f" stroke="#7a5a10" stroke-width="2"/><circle cx="15" cy="-154" r="11" fill="#ffd23f" stroke="#7a5a10" stroke-width="2"/><circle cx="-13" cy="-153" r="5" fill="#222"/><circle cx="17" cy="-153" r="5" fill="#222"/>
        <path d="M-14 -178 Q-34 -210 -22 -232 M14 -178 Q34 -210 22 -232" stroke="#2a0f4a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="-22" cy="-234" r="6" fill="#ffd23f"/><circle cx="22" cy="-234" r="6" fill="#ffd23f"/>
        <path d="M-12 -122 Q-30 -104 -18 -92 M12 -122 Q30 -104 18 -92" stroke="#e9c8ff" stroke-width="7" fill="none" stroke-linecap="round"/>
      </g></g>`).firstChild;
  };

  /* ---------- caveman variety ---------- */
  const FURTUNIC = '<path d="M-30 -64 l7 14 8 -14 8 14 8 -14 8 14 7 -14 v-6 h-46z" fill="#c9954f" stroke="#7a5426" stroke-width="2"/>';
  CAST.caveman.front += '<g transform="translate(34,-62) rotate(28)"><rect x="-24" y="-5" width="48" height="10" rx="5" fill="#efe6cf" stroke="#b9ad8a" stroke-width="2"/><circle cx="-24" cy="-6" r="7" fill="#efe6cf" stroke="#b9ad8a" stroke-width="2"/><circle cx="-24" cy="6" r="7" fill="#efe6cf" stroke="#b9ad8a" stroke-width="2"/><circle cx="24" cy="-6" r="7" fill="#efe6cf" stroke="#b9ad8a" stroke-width="2"/><circle cx="24" cy="6" r="7" fill="#efe6cf" stroke="#b9ad8a" stroke-width="2"/></g>';
  CAST.caveman.bodyExtra += FURTUNIC + '<path d="M-22 -86 Q0 -60 22 -86" stroke="#e9e3cf" stroke-width="4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>';
  CAST.caveman2.front += '<path d="M-54 -32 Q0 -52 54 -32" stroke="#c0392b" stroke-width="10" fill="none"/><path d="M38 -40 q18 -36 34 -48 q-2 32 -24 52Z" fill="#3fa34a" stroke="#1f6b2a" stroke-width="2"/><path d="M44 -44 q14 -26 24 -36" stroke="#9be58f" stroke-width="3" fill="none"/>';
  CAST.caveman2.bodyExtra += FURTUNIC;
  CAST.caveman2.face = (CAST.caveman2.face || '') + '<path d="M-16 8 q16 -9 32 0 q-16 6 -32 0Z" fill="#2b1a10"/>';
  CAST.caveman3 = person('#b9825c', '#6e4a2a', '#4b3621', '#2a1d12', '<path d="M-54 -6 Q-70 -38 -52 -58 Q-42 -34 -48 -8Z M54 -6 Q70 -38 52 -58 Q42 -34 48 -8Z" fill="#2b1a10"/><path d="M-18 -50 Q0 -62 18 -50 Q0 -56 -18 -50Z" fill="#2b1a10"/>', { head: 1.18, bx: FURTUNIC + '<circle cx="-18" cy="-74" r="6" fill="#efe6cf"/><circle cx="0" cy="-70" r="7" fill="#efe6cf"/><circle cx="18" cy="-74" r="6" fill="#efe6cf"/>', face: '<path d="M-36 8 Q-30 66 0 70 Q30 66 36 8 Q22 38 0 40 Q-22 38 -36 8Z" fill="#3a2514"/><path d="M-14 0 q14 -8 28 0" stroke="#3a2514" stroke-width="6" fill="none" stroke-linecap="round"/>' });
