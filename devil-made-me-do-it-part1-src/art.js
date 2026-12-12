  /* ===================== THE DEVIL MADE ME DO IT: art ===================== */
  const BLD = '#7a0a12';
  const splat = (x, y, s = 1, col = BLD, op = .9) => { let o = `<g transform="translate(${x},${y}) scale(${s})" opacity="${op}"><circle r="22" fill="${col}"/>`; for (let i = 0; i < 9; i++) { const a = i * 0.7 + (x % 5), r = 26 + ((i * 17 + x) % 30); o += `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="${4 + (i * 7 % 9)}" fill="${col}"/>`; } o += `<path d="M-8 18 Q-10 60 -6 90 Q-2 96 2 88 Q2 60 6 18Z" fill="${col}"/></g>`; return o; };
  const drips = (x, y, w, n, col = BLD, len = 80, bar = true) => { let o = bar ? `<path d="M${x} ${y} H${x + w}" stroke="${col}" stroke-width="10" stroke-linecap="round"/>` : ''; for (let i = 0; i < n; i++) { const dx = x + 8 + i * (w - 16) / Math.max(1, n - 1), L2 = len * (.4 + ((i * 37) % 10) / 10); o += `<path d="M${dx - 4} ${y} V${y + L2} Q${dx} ${y + L2 + 10} ${dx + 4} ${y + L2} V${y}Z" fill="${col}"/>`; } return o; };
  const darkWash = (p, a = .45, col = '#000') => html(p, `<rect width="900" height="1600" fill="${col}" opacity="${a}"/>`);
  const vign = (p, a = .9) => html(p, `<defs><radialGradient id="vg${a * 100 | 0}" cx="50%" cy="45%" r="70%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a}"/></radialGradient></defs><rect width="900" height="1600" fill="url(#vg${a * 100 | 0})"/>`);

  const kitchenD = (p, o = {}) => {
    bgc(p, '#121016', '#1e1a20');
    html(p, `<rect x="40" y="250" width="820" height="230" fill="#24202a" stroke="#0a090c" stroke-width="6"/>${[0, 1, 2, 3].map(i => `<rect x="${60 + i * 200}" y="270" width="180" height="190" fill="#2c2732" stroke="#0a090c" stroke-width="4"/><circle cx="${i % 2 ? 80 + i * 200 : 220 + i * 200}" cy="430" r="6" fill="#6a6470"/>`).join('')}
      <rect x="330" y="530" width="240" height="220" fill="#05070c" stroke="#2a2630" stroke-width="12"/><path d="M450 530 V750 M330 640 H570" stroke="#2a2630" stroke-width="8"/>
      <rect y="830" width="900" height="36" fill="#3a3440"/><rect y="866" width="900" height="300" fill="#221e28"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${20 + i * 180}" y="886" width="160" height="260" fill="#29242f" stroke="#0a090c" stroke-width="4"/>`).join('')}
      <rect y="1166" width="900" height="434" fill="#2a2226"/>${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${1210 + i * 80} H900" stroke="#00000040" stroke-width="3"/>`).join('')}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 180 - 60} 1166 L${i * 210 - 200} 1600" stroke="#00000030" stroke-width="3"/>`).join('')}
      ${splat(140, 360, 1.3)}${splat(700, 600, 1.1)}${splat(250, 940, .9)}${drips(560, 832, 120, 5, BLD, 70)}${splat(620, 300, .7)}`);
    const red = html(p, `<rect x="342" y="542" width="216" height="196" fill="#ff1a2a" opacity="0"/>`).firstChild, blu = html(p, `<rect x="342" y="542" width="216" height="196" fill="#2a5aff" opacity="0"/>`).firstChild;
    const wr = html(p, `<rect width="900" height="1600" fill="#ff1a2a" opacity="0"/>`).firstChild, wb = html(p, `<rect width="900" height="1600" fill="#2a5aff" opacity="0"/>`).firstChild;
    const n = Math.floor((o.t1 - o.t0) / .9) + 1;
    if (o.t0 != null) { tl.fromTo([red, wr], { opacity: 0 }, { opacity: i => i ? .16 : .9, duration: .45, yoyo: true, repeat: n * 2, ease: 'sine.inOut', immediateRender: false }, o.t0); tl.fromTo([blu, wb], { opacity: 0 }, { opacity: i => i ? .14 : .9, duration: .45, yoyo: true, repeat: n * 2, ease: 'sine.inOut', immediateRender: false }, o.t0 + .45); }
    return {};
  };
  const bodies = (p) => html(p, `<ellipse cx="300" cy="1420" rx="300" ry="70" fill="#4a0408" opacity=".9"/><ellipse cx="660" cy="1300" rx="220" ry="50" fill="#4a0408" opacity=".85"/>
    <path d="M60 1450 Q90 1350 240 1340 Q420 1330 480 1390 Q510 1440 490 1462 H70Z" fill="#cfcac0" stroke="#7a766e" stroke-width="5"/><path d="M150 1352 Q240 1380 330 1350 M260 1342 Q300 1400 400 1360" stroke="#9a968c" stroke-width="4" fill="none"/>${splat(300, 1380, .8, '#8a0a14', .85)}
    <path d="M488 1440 q30 -6 46 6 q4 10 -8 12 h-40Z" fill="#b8a898"/><path d="M60 1446 l-28 4 q-10 -14 2 -24 l26 -2Z M70 1418 l-30 -6 q-8 -16 6 -22 l28 8Z" fill="#2a2a2a"/>
    <path d="M500 1320 Q520 1250 640 1244 Q790 1240 830 1290 Q850 1320 836 1336 H510Z" fill="#cfcac0" stroke="#7a766e" stroke-width="5"/>${splat(690, 1280, .6, '#8a0a14', .85)}<path d="M832 1316 l30 2 q10 12 -2 20 l-28 -4Z" fill="#5a2a3a"/>`);
  const tableD = (p, y = 1290) => html(p, `<rect x="40" y="${y}" width="820" height="40" rx="8" fill="#4a3424" stroke="#1a100a" stroke-width="5"/><rect x="60" y="${y + 40}" width="780" height="400" fill="#2a1c14"/>${splat(470, y + 8, .7, '#8a0a14', .95)}<path d="M380 ${y + 40} q4 40 0 70 M520 ${y + 40} q4 60 0 100" stroke="#8a0a14" stroke-width="8" stroke-linecap="round"/>`);
  const court = (p) => {
    bgc(p, '#2a1a10', '#3a2416');
    html(p, `${[0, 1, 2, 3, 4].map(i => `<rect x="${30 + i * 172}" y="200" width="150" height="760" fill="#4a2e1a" stroke="#1a0e06" stroke-width="5"/>`).join('')}<circle cx="450" cy="420" r="110" fill="#8a6a2a" stroke="#4a3410" stroke-width="10"/><circle cx="450" cy="420" r="70" fill="none" stroke="#4a3410" stroke-width="6"/><path d="M410 420 l40 -40 l40 40 l-40 40Z" fill="#4a3410"/>
      <rect y="960" width="900" height="640" fill="#1e140c"/><rect x="560" y="700" width="340" height="300" fill="#5a3a22" stroke="#1a0e06" stroke-width="6"/><rect x="540" y="680" width="380" height="36" fill="#6a4628"/>`);
    darkWash(p, .35);
  };
  const standFront = (p) => html(p, `<rect x="120" y="1250" width="660" height="400" fill="#5a3a22" stroke="#1a0e06" stroke-width="8"/><rect x="100" y="1226" width="700" height="38" rx="6" fill="#7a5030"/>${[0, 1, 2].map(i => `<rect x="${160 + i * 210}" y="1300" width="170" height="240" fill="none" stroke="#3a2412" stroke-width="5"/>`).join('')}<rect x="420" y="1170" width="14" height="60" fill="#222"/><ellipse cx="427" cy="1166" rx="18" ry="12" fill="#333"/>`);
  const bedroom = (p, o = {}) => {
    bgc(p, '#0a0e1a', '#141a2c');
    html(p, `<rect x="60" y="300" width="250" height="330" fill="#0c1430" stroke="#1e2638" stroke-width="12"/><path d="M185 300 V630 M60 465 H310" stroke="#1e2638" stroke-width="8"/><circle cx="250" cy="370" r="36" fill="#c8d4f0" opacity=".85"/>
      <path d="M60 630 L310 630 L460 1240 L-60 1240Z" fill="#8aa0d0" opacity=".06"/>
      <rect y="1200" width="900" height="400" fill="#10141e"/><path d="M0 1200 H900" stroke="#05070c" stroke-width="8"/>`);
    const cx = o.cx ?? 560;
    const closet = html(p, `<g><rect x="${cx}" y="380" width="300" height="840" fill="#020204"/><g class="hang">${[0, 1, 2, 3].map(i => `<path d="M${cx + 40 + i * 64} 450 l-26 40 v250 h52 v-250Z" fill="#0a0a10" opacity=".9"/>`).join('')}</g>
      <g class="eyes" opacity="0"><ellipse cx="${cx + 120}" cy="640" rx="16" ry="9" fill="#ff3a2a" opacity=".35"/><ellipse cx="${cx + 160}" cy="640" rx="16" ry="9" fill="#ff3a2a" opacity=".35"/><ellipse cx="${cx + 120}" cy="640" rx="8" ry="4.5" fill="#fff0e0"/><ellipse cx="${cx + 160}" cy="640" rx="8" ry="4.5" fill="#fff0e0"/></g>
      <g style="transform-box:fill-box"><rect class="dl" x="${cx}" y="380" width="150" height="840" fill="#2a2c38" stroke="#0a0a10" stroke-width="5" style="transform-box:fill-box"/></g>
      <rect class="dr" x="${cx + 150}" y="380" width="150" height="840" fill="#262834" stroke="#0a0a10" stroke-width="5" style="transform-box:fill-box"/><rect x="${cx - 14}" y="366" width="328" height="20" fill="#1c1e28"/></g>`).firstChild;
    const q = s => closet.querySelector(s);
    const ns = html(p, `<rect x="340" y="1000" width="160" height="200" fill="#1a1c26" stroke="#05070c" stroke-width="5"/><rect x="350" y="940" width="140" height="60" rx="8" fill="#08080a" stroke="#2a2c34" stroke-width="4"/><text x="420" y="988" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="46" fill="#ff2a2a">3:13</text>`).firstChild;
    glowDot(p, 420, 970, 90, '#ff2a2a', .22);
    return { dl: q('.dl'), dr: q('.dr'), eyes: q('.eyes'), hang: q('.hang') };
  };
  const bedFront = (p, x = 0, w = 470) => html(p, `<rect x="${x - 20}" y="1000" width="40" height="300" fill="#2a2018"/><path d="M${x} 1080 H${x + w} V1300 H${x}Z" fill="#2c3a5a"/><path d="M${x} 1080 Q${x + w / 2} 1050 ${x + w} 1080" fill="#34446a"/><path d="M${x + 40} 1120 Q${x + 200} 1150 ${x + w - 40} 1110" stroke="#1e2a44" stroke-width="5" fill="none"/>`);
  const closetIn = (p) => { bgc(p, '#030305', '#0a0a0e'); html(p, `<rect x="0" y="0" width="70" height="1600" fill="#3a3c4a" opacity=".5"/><rect x="830" y="0" width="70" height="1600" fill="#3a3c4a" opacity=".5"/><path d="M70 330 H830" stroke="#4a4a52" stroke-width="10"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${150 + i * 120} 330 v18 l-46 50 h92 l-46 -50" stroke="#4a4a52" stroke-width="5" fill="none"/><path d="M${110 + i * 120} 398 h80 l10 ${380 + (i % 3) * 60} h-100Z" fill="${['#1a1c26', '#201a1e', '#161c1a'][i % 3]}"/>`).join('')}<rect y="1300" width="900" height="300" fill="#08080a"/><path d="M200 1320 h120 v40 h-120Z M560 1330 h140 v36 h-140Z" fill="#141418"/>`); vign(p, .95); };
  const visit = (p) => {
    bgc(p, '#2c322c', '#3a4038');
    let b = ''; for (let r = 0; r < 18; r++) for (let c = 0; c < 6; c++) b += `<rect x="${(r % 2 ? -80 : 0) + c * 170}" y="${200 + r * 60}" width="166" height="56" fill="#3a4238" stroke="#262c26" stroke-width="4"/>`;
    html(p, b + `<rect y="1180" width="900" height="420" fill="#1a1e1a"/><rect y="1170" width="900" height="24" fill="#4a524a"/>`);
    darkWash(p, .25);
  };
  const glassFX = (p) => html(p, `<path d="M-100 300 L500 -100 L560 -100 L-40 300Z" fill="#fff" opacity=".07"/><path d="M200 1300 L1000 500 L1000 560 L260 1300Z" fill="#fff" opacity=".06"/><rect x="0" y="0" width="900" height="1600" fill="#9ac0c8" opacity=".05"/><rect x="0" y="120" width="24" height="1300" fill="#5a625a"/><rect x="876" y="120" width="24" height="1300" fill="#5a625a"/>`);
  const phoneW = (p, x, y, s = 1) => html(p, `<g transform="translate(${x},${y}) scale(${s})"><rect x="-30" y="-60" width="60" height="110" rx="8" fill="#1a1a1a"/><path d="M-12 -40 V30" stroke="#0a0a0a" stroke-width="22" stroke-linecap="round"/><path d="M0 50 q30 40 0 80" stroke="#111" stroke-width="5" fill="none"/></g>`);
  const glassHands = (p, x, y, s = 1) => { const hand = (dx, f) => `<g transform="translate(${dx},0) scale(${f},1)"><path d="M-40 40 Q-46 -10 -36 -30 L-30 -90 Q-24 -100 -18 -90 L-14 -40 L-10 -110 Q-2 -120 6 -110 L8 -44 L14 -104 Q22 -112 28 -102 L28 -36 L36 -80 Q44 -88 48 -78 L44 0 Q40 50 -6 60 Q-34 60 -40 40Z" fill="#c8a088" stroke="#6a4a3a" stroke-width="4"/><path d="M-30 -90 l12 0 M-10 -110 l16 0 M14 -104 l14 0 M36 -80 l12 0" stroke="#7a0a12" stroke-width="12" stroke-linecap="round"/><path d="M-24 -86 v14 M-2 -106 v18 M21 -100 v14" stroke="#7a0a12" stroke-width="4"/></g>`; return html(p, `<g><g transform="translate(${x},${y}) scale(${s})">${hand(-150, -1)}${hand(150, 1)}</g></g>`).firstChild; };
  const cellWall = (p) => {
    bgc(p, '#3a3a36', '#2a2a26');
    let t = ''; for (let i = 0; i < 40; i++) t += `<circle cx="${rnd(0, 900)}" cy="${rnd(150, 1500)}" r="${rnd(2, 8)}" fill="#1a1a18" opacity=".4"/>`;
    html(p, t + `<path d="M0 1240 H900 V1600 H0Z" fill="#1c1c1a"/><rect x="40" y="1100" width="440" height="40" fill="#5a5a54"/><rect x="40" y="1140" width="440" height="20" fill="#2a2a26"/>${splat(160, 1240, 1, '#5a060c')}${splat(700, 1300, .8, '#5a060c')}`);
    const words = ['HE', 'CAN', 'IMITATE', 'THE', 'DEAD'], ys = [380, 520, 680, 850, 1010], xs = [450, 450, 450, 450, 450], fs = [150, 150, 140, 150, 170];
    const ws = words.map((w, i) => html(p, `<g opacity="0"><text x="${xs[i]}" y="${ys[i]}" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="${fs[i]}" fill="#b8101c" transform="rotate(${[-4, 3, -2, 4, -3][i]} 450 ${ys[i]})" style="letter-spacing:6px">${w}</text>${drips(450 - w.length * fs[i] * .26, ys[i] + 6, w.length * fs[i] * .52, Math.min(7, w.length + 1), '#8a0810', 70)}</g>`).firstChild);
    return { ws };
  };
  const torch = (p, x, y, r = 380) => html(p, `<defs><radialGradient id="tch${x}${y}" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".93"/></radialGradient></defs><rect width="900" height="1600" fill="url(#tch${x}${y})"/>`);
  const doorIn = (p) => {
    bgc(p, '#0a0c14', '#121522');
    html(p, `<rect y="1260" width="900" height="340" fill="#0c0e16"/><path d="M0 1260 H900" stroke="#05060a" stroke-width="8"/><rect x="250" y="400" width="400" height="870" fill="#1c1e28" stroke="#05060a" stroke-width="10"/>`);
    const hall = html(p, `<g><rect x="260" y="410" width="380" height="850" fill="#d8b070"/><rect x="260" y="1080" width="380" height="180" fill="#a8804a"/><path d="M260 410 L360 520 V1080 L260 1260Z" fill="#b08a50"/></g>`).firstChild;
    const fig = html(p, '<g></g>').firstChild;
    const door = html(p, `<g><rect class="dr" x="260" y="410" width="380" height="850" fill="#262834" stroke="#05060a" stroke-width="4" style="transform-box:fill-box"/></g>`).firstChild;
    const leaf = door.querySelector('.dr'); const knob = html(door, `<circle cx="600" cy="860" r="14" fill="#8a8470"/>`).firstChild;
    const strip = html(p, `<rect x="262" y="1252" width="376" height="12" fill="#ffd08a"/>`).firstChild;
    glowDot(p, 450, 1262, 160, '#ffb060', .25);
    const feet = html(p, `<g opacity="0"><rect x="370" y="1250" width="60" height="16" fill="#05060a"/><rect x="470" y="1250" width="60" height="16" fill="#05060a"/></g>`).firstChild;
    return { hall, fig, leaf, knob, strip, feet, door };
  };
  /* full-screen screaming face for jumpscares */
  const SFK = {
    pale: { sk: '#e6e2da', sh: '#9a968e', ln: '#5a5650', pu: '#ffffff', hair: '' },
    luke: { sk: '#c8a088', sh: '#7a5a48', ln: '#3a2418', pu: '#ff2a1a', hair: '#2a2420' },
    demon: { sk: '#d0d8c8', sh: '#7a8270', ln: '#2a3020', pu: '#ff2a1a', hair: '#3a2a1a' },
    mom: { sk: '#98a48c', sh: '#5a6450', ln: '#2a3020', pu: '#ffffff', hair: '#4a3a2c' }
  };
  const screamFace = (p, kind = 'pale') => {
    const k = SFK[kind]; let teeth = ''; for (let i = 0; i < 9; i++) { const x = -110 + i * 27.5; teeth += `<path d="M${x} -10 L${x + 13} ${48 + (i % 3) * 12} L${x + 27} -10Z" fill="#e8e0c8"/>`; } let bt = ''; for (let i = 0; i < 8; i++) { const x = -96 + i * 26; bt += `<path d="M${x} 420 L${x + 13} ${370 - (i % 2) * 14} L${x + 26} 420Z" fill="#d8d0b8"/>`; }
    const hair = k.hair ? `<path d="M-360 -40 Q-380 -470 0 -500 Q380 -470 360 -40 Q330 -300 0 -330 Q-330 -300 -360 -40Z" fill="${k.hair}"/>${kind === 'mom' ? [0, 1, 2, 7, 8, 9].map(i => `<path d="M${-340 + i * 76} -300 Q${-360 + i * 76} 100 ${-330 + i * 70} 520" stroke="${k.hair}" stroke-width="18" fill="none"/>`).join('') : ''}` : '';
    const blood = kind !== 'pale' ? `<path d="M-130 30 Q-140 200 -126 420 M130 30 Q140 220 126 440" stroke="#8a0610" stroke-width="22" fill="none" stroke-linecap="round"/>` : '';
    const g = html(p, `<g transform="translate(450,760)"><g class="sf">
      <ellipse rx="350" ry="520" cy="40" fill="${k.sk}"/>${hair}
      <ellipse cx="-130" cy="-60" rx="110" ry="120" fill="${k.sh}" opacity=".8"/><ellipse cx="130" cy="-60" rx="110" ry="120" fill="${k.sh}" opacity=".8"/>
      <ellipse cx="-130" cy="-50" rx="70" ry="96" fill="#000"/><ellipse cx="130" cy="-50" rx="70" ry="96" fill="#000"/>
      <circle class="pu" cx="-124" cy="-50" r="11" fill="${k.pu}"/><circle class="pu" cx="124" cy="-50" r="11" fill="${k.pu}"/>
      <path d="M-240 -190 Q-130 -150 -40 -170 M240 -190 Q130 -150 40 -170" stroke="${k.ln}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M-30 40 Q0 90 30 40" stroke="${k.ln}" stroke-width="10" fill="none"/>
      <g class="mouth"><path d="M-130 110 Q-150 330 -100 470 Q0 560 100 470 Q150 330 130 110 Q0 70 -130 110Z" fill="#070002"/><g transform="translate(0,124)">${teeth}</g><g transform="translate(0,0)">${bt}</g></g>
      ${blood}<path d="M-300 -200 l60 40 l-20 50 M280 120 l-50 30 l10 60 M-260 260 l40 20" stroke="${k.ln}" stroke-width="6" fill="none" opacity=".7"/>
    </g></g>`).firstChild.firstChild;
    return g;
  };
  const jumpscare = (p, t, kind, o = {}) => {
    html(p, `<rect width="900" height="1600" fill="${o.bg || '#000'}"/>`);
    const holder = html(p, '<g></g>').firstChild;
    const sf = screamFace(holder, kind);
    if (o.filter) holder.setAttribute('style', o.filter);
    tl.fromTo(sf, { scale: o.s0 || .55, transformOrigin: '0px 0px' }, { scale: o.s1 || 1.25, duration: o.d || .22, ease: 'power4.out', immediateRender: false }, t);
    const mo = sf.querySelector('.mouth'); tl.fromTo(mo, { scaleY: .7, transformOrigin: '0px 110px' }, { scaleY: 1.18, duration: .3, ease: 'power2.out', immediateRender: false }, t);
    for (let i = 0; i < 16; i++) tl.set(sf, { x: rnd(-22, 22), y: rnd(-16, 16) }, t + .22 + i * .06);
    tl.set(sf, { x: 0, y: 0 }, t + .22 + 16 * .06);
    const fl = html(p, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild; tl.fromTo(fl, { opacity: 1 }, { opacity: 0, duration: .18, immediateRender: false }, t);
    const rd = html(p, `<rect width="900" height="1600" fill="#c8000a" opacity="0" style="mix-blend-mode:multiply"/>`).firstChild; tl.fromTo(rd, { opacity: .55 }, { opacity: .15, duration: .5, immediateRender: false }, t + .05);
    shake(p, t, 26, .9);
    return { sf, holder };
  };
  const NVF = 'filter:grayscale(1) sepia(1) hue-rotate(55deg) saturate(2.6) brightness(.78) contrast(1.3)';
  const nvWrap = (p) => html(p, `<g style="${NVF}"></g>`).firstChild;
  const nvHud = (p, t0, t1, base = 67.29, sec0 = 59) => {
    let lines = ''; for (let y = 0; y < 1600; y += 7) lines += `<path d="M0 ${y} H900" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
    html(p, lines + `<path d="M40 150 v-60 h60 M800 90 h60 v60 M40 1300 v60 h60 M860 1300 v60 h-60" stroke="#e8ffe8" stroke-width="6" fill="none"/><text x="130" y="190" font-family="monospace" font-weight="bold" font-size="40" fill="#e8ffe8">REC</text><text x="770" y="190" text-anchor="end" font-family="monospace" font-size="34" fill="#e8ffe8">CAM 01</text><rect x="720" y="1290" width="90" height="40" fill="none" stroke="#e8ffe8" stroke-width="4"/><rect x="726" y="1296" width="40" height="28" fill="#e8ffe8"/><rect x="810" y="1302" width="8" height="16" fill="#e8ffe8"/>`);
    const dot = html(p, `<circle cx="100" cy="176" r="15" fill="#ff2a2a"/>`).firstChild; for (let t = t0; t < t1; t += 1) tl.set(dot, { opacity: 1 }, t).set(dot, { opacity: 0 }, t + .5);
    for (let s = Math.floor(t0 - base); s <= Math.ceil(t1 - base); s++) { const tot = 12 * 60 + sec0 + s, mm = Math.floor(tot / 60), ss = tot % 60; const tx = html(p, `<g opacity="0"><text x="100" y="1340" font-family="monospace" font-weight="bold" font-size="42" fill="#e8ffe8">03:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} AM</text></g>`).firstChild; tl.set(tx, { opacity: 1 }, Math.max(0, base + s)).set(tx, { opacity: 0 }, base + s + 1); }
    const nz = html(p, `<g opacity=".18">${Array.from({ length: 60 }, () => `<rect x="${rnd(0, 900)}" y="${rnd(0, 1600)}" width="${rnd(2, 40)}" height="2" fill="#fff"/>`).join('')}</g>`).firstChild;
    for (let t = t0; t < t1; t += .08) tl.set(nz, { x: rnd(-300, 300), y: rnd(-400, 400) }, t);
    vign(p, .85);
  };
  const crack = (p, cx, cy) => { let s = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2; let x = cx, y = cy, d = `M${cx} ${cy}`; for (let j = 0; j < 5; j++) { x += Math.cos(a + (j % 2 ? .25 : -.2)) * 90; y += Math.sin(a + (j % 2 ? .25 : -.2)) * 90; d += ` L${x | 0} ${y | 0}`; } s += `<path d="${d}" stroke="#eef6f8" stroke-width="5" fill="none" opacity=".85"/>`; } for (let r = 1; r < 4; r++) s += `<circle cx="${cx}" cy="${cy}" r="${r * 90}" fill="none" stroke="#eef6f8" stroke-width="3" stroke-dasharray="40 50" opacity=".6"/>`; return html(p, `<g opacity="0">${s}</g>`).firstChild; };
  const titleCard = (p) => {
    html(p, `<rect width="900" height="1600" fill="#050003"/>`);
    const g = html(p, `<g opacity="0"><text x="450" y="620" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="128" fill="#b00a14" style="letter-spacing:4px">THE DEVIL</text><text x="450" y="770" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="128" fill="#b00a14" style="letter-spacing:4px">MADE ME</text><text x="450" y="920" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="128" fill="#b00a14" style="letter-spacing:4px">DO IT</text>${drips(270, 918, 360, 6, '#b00a14', 90, false)}<text x="450" y="1120" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="54" fill="#e8dcd0">Part 1: Never Say Yes</text></g>`).firstChild;
    return g;
  };
