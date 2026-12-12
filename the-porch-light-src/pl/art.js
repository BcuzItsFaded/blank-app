  /* ===================== THE PORCH LIGHT: art ===================== */
  const flick = (g, t0, t1, lo = .35, hi = 1, step = .08) => { for (let t = t0; t < t1; t += step * (1 + rnd(0, 1.6))) tl.set(g, { opacity: rnd(lo, hi) }, t); tl.set(g, { opacity: hi }, t1); };
  const markPos = i => { const col = i % 7, row = Math.floor(i / 7); return [96 + col * 118 + ((i * 37) % 23 - 11), 330 + row * 118 + ((i * 53) % 31 - 15), ((i * 29) % 21 - 10)]; };
  const markSvg = (i, col = '#d8cfa0', op = .6) => { const [x, y, r] = markPos(i); return `<g transform="translate(${x},${y}) rotate(${r})"><rect x="-34" y="-12" width="68" height="24" fill="${col}" opacity="${op}"/><path d="M-26 -3 h52 M-26 5 h34" stroke="#5a5040" stroke-width="2.4" opacity="${op}"/></g>`; };
  const balloon = (x, y, c, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 30 Q-3 90 8 150 Q-8 210 4 260" stroke="#9a9488" stroke-width="2.5" fill="none"/><ellipse rx="34" ry="30" fill="${c}"/><path d="M-22 -6 q10 8 22 0 q12 -8 22 0" stroke="#00000040" stroke-width="3" fill="none"/><ellipse cx="-10" cy="-12" rx="8" ry="5" fill="#fff" opacity=".25"/><path d="M-4 30 l4 8 l4 -8Z" fill="${c}"/></g>`;
  const garage = (p, o = {}) => {
    bgc(p, '#14171e', '#262a32');
    html(p, `<rect y="1180" width="900" height="420" fill="#2a2a2e"/><rect y="1168" width="900" height="16" fill="#101016"/><path d="M0 1260 H900 M0 1360 H900 M0 1470 H900" stroke="#00000040" stroke-width="3"/>`);
    html(p, `<rect x="40" y="250" width="820" height="780" fill="#1c2028" stroke="#0c0e12" stroke-width="6"/>`);
    const marks = html(p, Array.from({ length: o.n ?? 35 }, (_, i) => markSvg(i)).join('')).firstChild;
    const m36 = html(p, `<g opacity="0">${markSvg(35, '#fff6c8', .98)}</g>`).firstChild;
    html(p, [balloon(120, 190, '#8a4a5a', 1.1), balloon(250, 240, '#4a6a98', 1), balloon(740, 200, '#b09a40', 1.1), balloon(820, 260, '#6a4a88', .95), balloon(60, 300, '#4a8a78', 1)].join(''));
    html(p, `<path d="M40 150 Q250 250 450 170 Q650 250 860 150" stroke="#6a5a48" stroke-width="5" fill="none"/>${[130, 230, 340, 560, 680, 790].map((x, i) => `<path d="M${x} ${185 + (i % 2) * 30} l16 40 l16 -40Z" fill="${['#8a4a5a', '#4a6a98', '#b09a40'][i % 3]}" opacity=".7"/>`).join('')}`);
    const lamp = glowDot(p, 450, 110, 380, '#ffd9a0', .5); html(p, `<path d="M450 0 V90" stroke="#111" stroke-width="5"/><path d="M420 120 Q450 70 480 120Z" fill="#2a2a30"/><circle cx="450" cy="124" r="14" fill="#fff0c0"/>`);
    return { marks, m36, lamp };
  };
  const machine = (p, x, y, s = 1, o = {}) => {
    const w = html(p, `<g transform="translate(${x},${y}) scale(${s})"></g>`).firstChild;
    html(w, `<rect x="-210" y="-120" width="420" height="120" rx="10" fill="#3a4048" stroke="#14181e" stroke-width="6"/><path d="M-200 -80 H200" stroke="#00000050" stroke-width="3"/>${[-190, -150, 150, 190].map(a => `<circle cx="${a}" cy="-100" r="5" fill="#8a929c"/>`).join('')}
      <rect x="-190" y="-520" width="46" height="400" rx="8" fill="#4a5058" stroke="#14181e" stroke-width="6"/><rect x="144" y="-520" width="46" height="400" rx="8" fill="#4a5058" stroke="#14181e" stroke-width="6"/>
      <path d="M-190 -520 Q0 -700 190 -520 L190 -490 Q0 -640 -190 -490Z" fill="#4a5058" stroke="#14181e" stroke-width="6"/>
      <ellipse cx="0" cy="-330" rx="130" ry="170" fill="#0c1018" stroke="#2a3038" stroke-width="10"/>`);
    const lens = html(w, `<ellipse cx="0" cy="-330" rx="118" ry="158" fill="#bfe4ff" opacity=".18"/>`).firstChild; tl.fromTo(lens, { opacity: .15 }, { opacity: .5, duration: .7, yoyo: true, repeat: 60, ease: 'sine.inOut', immediateRender: false }, 0);
    const glow = html(w, `<ellipse cx="0" cy="-330" rx="118" ry="158" fill="#fff" opacity="0"/>`).firstChild;
    html(w, `<rect x="-90" y="-110" width="180" height="80" rx="8" fill="#1c2026"/>${[-60, -30, 0, 30, 60].map((a, i) => `<circle cx="${a}" cy="-70" r="6" fill="${i % 2 ? '#3aff7a' : '#ff5a3a'}" opacity=".8"/>`).join('')}`);
    const lv = html(w, `<g transform="translate(240,-200)"><g class="lever"><rect x="-8" y="-150" width="16" height="170" rx="6" fill="#9aa0a8" stroke="#14181e" stroke-width="4"/><circle cy="-156" r="20" fill="#c83a3a" stroke="#14181e" stroke-width="4"/></g><rect x="-26" y="10" width="52" height="30" rx="6" fill="#2a2e34"/></g>`).firstChild.firstChild;
    const note = html(w, `<g transform="translate(0,-250) rotate(-3)" opacity="${o.note === false ? 0 : 1}"><rect x="-100" y="-52" width="200" height="104" fill="#f6f2d8" stroke="#a09878" stroke-width="3"/><rect x="-30" y="-64" width="60" height="22" fill="#e8e0b8" opacity=".75"/><text y="-8" text-anchor="middle" class="bang" font-size="30" fill="#2a2a4a">BACK IN</text><text y="34" text-anchor="middle" class="bang" font-size="30" fill="#2a2a4a">TEN MINUTES.</text></g>`).firstChild;
    return { g: w, lever: lv, glow, lens, note };
  };
  const ptree = (x, h, w2, c1, c2) => `<g transform="translate(${x},1180)"><rect x="${-w2 * .1}" y="${-h}" width="${w2 * .2}" height="${h}" fill="#3a2e24"/><ellipse cx="0" cy="${-h}" rx="${w2}" ry="${w2 * .85}" fill="${c1}"/><ellipse cx="${-w2 * .5}" cy="${-h + 40}" rx="${w2 * .6}" ry="${w2 * .55}" fill="${c2}"/><ellipse cx="${w2 * .5}" cy="${-h + 30}" rx="${w2 * .6}" ry="${w2 * .55}" fill="${c2}"/></g>`;
  const curtainWin = (x, y, w, h, col = '#6a3a3a') => `<g transform="translate(${x},${y})"><rect width="${w}" height="${h}" fill="#1a1c22" stroke="#4a3a2a" stroke-width="5"/><rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="${col}"/>${[.25, .5, .75].map(f => `<path d="M${w * f} 3 V${h - 3}" stroke="#00000050" stroke-width="3"/>`).join('')}</g>`;
  const houseDay = (p, o = {}) => {
    bgc(p, '#7f968c', '#c6cabb');
    html(p, `<rect y="1180" width="900" height="420" fill="#4a6a3a"/><path d="M0 1180 H900" stroke="#2a4a22" stroke-width="8"/><path d="M380 1600 L430 1180 H520 L580 1600Z" fill="#b8ad98"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${rnd(0, 900)} ${rnd(1190, 1590)} l4 -26 l5 26Z" fill="#3a5a2a" opacity=".6"/>`).join('')}`);
    html(p, [ptree(40, 640, 210, '#2e4a34', '#3a5a40'), ptree(870, 700, 220, '#2a4630', '#385a3c'), ptree(-60, 520, 150, '#26402c', '#34503a')].join(''));
    const bb = html(p, `<g transform="translate(150,470)"><rect x="-14" y="150" width="28" height="560" fill="#3a3a40"/><rect x="-170" y="-80" width="340" height="230" rx="10" fill="#10303a" stroke="#06181e" stroke-width="8"/><text y="-8" text-anchor="middle" class="bang" font-size="44" fill="#9ad8e0">JUNE 14,</text><text y="62" text-anchor="middle" class="bang" font-size="68" fill="#fff">2061</text></g>`).firstChild;
    html(p, `<rect x="230" y="620" width="520" height="560" fill="#b6a58c" stroke="#3a2e22" stroke-width="6"/><path d="M200 630 L490 440 L780 630Z" fill="#4a3a34" stroke="#2a1e1a" stroke-width="6"/><rect x="230" y="1150" width="520" height="30" fill="#6a5a48"/>`);
    html(p, [curtainWin(270, 680, 130, 170), curtainWin(580, 680, 130, 170), curtainWin(270, 920, 130, 170, '#5a3a4a'), curtainWin(580, 920, 130, 170, '#5a3a4a')].join(''));
    html(p, `<rect x="440" y="900" width="120" height="280" fill="#3a2a22" stroke="#1a120e" stroke-width="5"/><circle cx="470" cy="1050" r="7" fill="#d8b040"/><rect x="410" y="870" width="180" height="20" fill="#2a1e1a"/><rect x="410" y="890" width="12" height="290" fill="#6a5a48"/><rect x="578" y="890" width="12" height="290" fill="#6a5a48"/>`);
    const pl = html(p, `<g transform="translate(615,960)"><g class="plg"><circle r="260" fill="url(#glowY)"/><circle r="40" fill="#fff6c0" opacity=".85"/></g><rect x="-10" y="-18" width="20" height="14" fill="#2a2a30"/><path d="M-12 -4 Q0 34 12 -4Z" fill="#fff4c8" stroke="#7a6a40" stroke-width="3"/></g>`).firstChild.querySelector('.plg');
    return { bb, pl };
  };
  const hall = (p) => {
    bgc(p, '#1c2028', '#2a2e38');
    html(p, `<rect y="1180" width="900" height="420" fill="#2e2630"/><rect y="1166" width="900" height="16" fill="#14101a"/>`);
    html(p, `<path d="M480 1180 L900 760 V1180Z" fill="#241c28"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${500 + i * 46}" y="${1130 - i * 44}" width="${400 - i * 46}" height="${44}" fill="${i % 2 ? '#3a2e3a' : '#2e2430'}" stroke="#14101a" stroke-width="3"/>`).join('')}<path d="M470 1180 L900 700" stroke="#4a3a4a" stroke-width="10"/>`);
    html(p, `<rect x="40" y="1030" width="400" height="170" rx="30" fill="#3a2a44" stroke="#14101a" stroke-width="5"/><rect x="40" y="960" width="400" height="110" rx="26" fill="#44324e" stroke="#14101a" stroke-width="5"/><rect x="70" y="1070" width="160" height="70" rx="14" fill="#4a3858"/><rect x="250" y="1070" width="160" height="70" rx="14" fill="#4a3858"/>`);
    html(p, `<rect x="-30" y="520" width="190" height="660" fill="#f2e8c8" opacity=".22"/><path d="M-30 520 L170 700 V1180 H-30Z" fill="#ffe8a0" opacity=".14"/>`);
    html(p, `<rect x="300" y="520" width="150" height="240" fill="#0c1220" stroke="#4a3a2a" stroke-width="6"/><path d="M375 520 V760" stroke="#4a3a2a" stroke-width="5"/><rect x="304" y="524" width="40" height="232" fill="#5a2a3a"/><rect x="406" y="524" width="40" height="232" fill="#5a2a3a"/>`);
  };
  const kitchen = (p) => {
    bgc(p, '#2c241e', '#3c3028');
    html(p, `<rect y="1180" width="900" height="420" fill="#3a2e24"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 120} 1180 L${i * 120 - 160} 1600" stroke="#00000040" stroke-width="3"/>`).join('')}<rect y="1170" width="900" height="14" fill="#1e1610"/>`);
    html(p, `<rect x="0" y="380" width="900" height="320" fill="#4a3c30" opacity=".6"/><rect x="520" y="500" width="260" height="300" fill="#0c1220" stroke="#6a5a48" stroke-width="8"/><path d="M650 500 V800 M520 650 H780" stroke="#6a5a48" stroke-width="5"/><circle cx="730" cy="580" r="28" fill="#cdd6e6" opacity=".7"/>`);
    html(p, `<rect x="30" y="880" width="260" height="300" fill="#5a4030" stroke="#1e1610" stroke-width="5"/><rect x="48" y="900" width="224" height="80" fill="#6a4c38" stroke="#1e1610" stroke-width="3"/><rect x="48" y="1000" width="224" height="80" fill="#6a4c38" stroke="#1e1610" stroke-width="3"/><rect x="130" y="930" width="60" height="10" rx="5" fill="#c8b070"/><rect x="130" y="1030" width="60" height="10" rx="5" fill="#c8b070"/>`);
    glowDot(p, 450, 1100, 520, '#ffb060', .22);
  };
  const tableFront = (p, y = 1260) => {
    html(p, `<ellipse cx="450" cy="${y}" rx="360" ry="64" fill="#7a5638" stroke="#2a1a10" stroke-width="6"/><rect x="60" y="${y + 20}" width="780" height="120" fill="#6a4a30" stroke="#2a1a10" stroke-width="5"/><rect x="80" y="${y + 140}" width="26" height="290" fill="#5a3c26"/><rect x="794" y="${y + 140}" width="26" height="290" fill="#5a3c26"/>`);
    html(p, `<ellipse cx="450" cy="${y - 14}" rx="120" ry="26" fill="#d8d0c0" stroke="#7a7060" stroke-width="3"/><path d="M350 ${y - 24} V${y - 80} Q450 ${y - 100} 550 ${y - 80} V${y - 24} Q450 ${y} 350 ${y - 24}Z" fill="#f0d8c0" stroke="#a08060" stroke-width="3"/><path d="M350 ${y - 80} Q380 ${y - 50} 410 ${y - 80} Q440 ${y - 50} 470 ${y - 80} Q500 ${y - 50} 530 ${y - 80}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect x="444" y="${y - 126}" width="12" height="46" fill="#e8a0b0"/>`);
    const fl = html(p, `<g transform="translate(450,${y - 142})"><path d="M0 -26 Q-14 -6 0 8 Q14 -6 0 -26Z" fill="#ffb02e"/><path d="M0 -14 Q-6 -4 0 4 Q6 -4 0 -14Z" fill="#fff4b0"/></g>`).firstChild.firstChild;
    tl.fromTo(fl, { scaleY: .85, scaleX: 1.05 }, { scaleY: 1.2, scaleX: .9, duration: .13, yoyo: true, repeat: 500, ease: 'sine.inOut', transformOrigin: '50% 100%', immediateRender: false }, 0);
    glowDot(p, 450, y - 150, 170, '#ffc060', .55); return fl;
  };
  const fridgeV = (p) => {
    bgc(p, '#2c241e', '#3c3028');
    html(p, `<rect x="80" y="120" width="740" height="1360" rx="40" fill="#d8d4c4" stroke="#6a6658" stroke-width="10"/><path d="M80 560 H820" stroke="#6a6658" stroke-width="8"/><rect x="740" y="260" width="22" height="200" rx="10" fill="#8a867a"/><rect x="740" y="640" width="22" height="260" rx="10" fill="#8a867a"/>`);
    html(p, `<g transform="translate(450,860) rotate(-2)"><rect x="-300" y="-330" width="600" height="660" fill="#fbf8ea" stroke="#b0a888" stroke-width="5"/><circle cx="-260" cy="-300" r="16" fill="#c8483a"/><circle cx="260" cy="-300" r="16" fill="#3a78c8"/></g>`);
    const lines = [['IF HE COMES:', 640, '#c8483a'], ["DON'T ANSWER.", 780, '#2a6ac8'], ["DON'T LOOK.", 920, '#2a9a4a'], ["DON'T LET HIM", 1060, '#8a3ac8'], ['COUNT YOU.', 1170, '#8a3ac8']];
    return lines.map(([t, y, c], i) => html(p, `<g opacity="0" transform="rotate(${[-2, 1, -1, 2, -1][i]} 450 ${y})"><text x="450" y="${y}" text-anchor="middle" class="bang" font-size="${i ? 72 : 66}" fill="${c}">${esc(t)}</text><path d="M170 ${y + 18} Q450 ${y + 30} 730 ${y + 14}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/></g>`).firstChild);
  };
  const drawerV = (p) => {
    bgc(p, '#2a2018', '#3a2c22');
    html(p, `<rect x="40" y="260" width="820" height="1120" rx="20" fill="#5a4030" stroke="#1e1610" stroke-width="8"/><rect x="80" y="300" width="740" height="1040" rx="14" fill="#2a1e16" stroke="#0e0a08" stroke-width="6"/>`);
    html(p, Array.from({ length: 35 }, (_, i) => { const c = i % 7, r = Math.floor(i / 7); return `<g transform="translate(${250 + c * 88},${600 + r * 78})"><rect x="-34" y="-16" width="68" height="32" rx="10" fill="#2a2a32" stroke="#555" stroke-width="3"/><rect x="-26" y="-6" width="26" height="12" rx="3" fill="#1c1c22"/></g>`; }).join(''));
    const leds = html(p, Array.from({ length: 35 }, (_, i) => { const c = i % 7, r = Math.floor(i / 7); return `<circle cx="${250 + c * 88 + 18}" cy="${600 + r * 78}" r="7" fill="#ff2a2a"/>`; }).join('')).firstChild;
    html(p, `<g transform="translate(160,1190)"><text class="bang" font-size="44" fill="#d8cfa0" y="0">35 NOTES.</text></g><g transform="translate(160,1260)"><text class="bang" font-size="44" fill="#ff6a5a" y="0">35 WRISTBANDS.</text></g>`);
    html(p, Array.from({ length: 6 }, (_, i) => `<g transform="translate(${130 + i * 5},${530 - i * 3}) rotate(${i * 2 - 5})"><rect x="-70" y="-24" width="140" height="48" fill="#f4f0d8" stroke="#a09878" stroke-width="2"/><path d="M-50 -6 h100 M-50 8 h70" stroke="#5a5040" stroke-width="3"/></g>`).join(''));
    return leds;
  };
  const houseNight = (p) => {
    bgc(p, '#05081a', '#141a30'); stars(p, 40, 700);
    html(p, `<circle cx="720" cy="240" r="54" fill="#d8dfee"/>`);
    html(p, `<rect y="1180" width="900" height="420" fill="#0e1a14"/>`);
    html(p, [ptree(60, 640, 210, '#0e1c18', '#12241e'), ptree(850, 700, 220, '#0e1c18', '#12241e')].join(''));
    html(p, `<rect x="230" y="620" width="520" height="560" fill="#2a2e44" stroke="#0a0c18" stroke-width="6"/><path d="M200 630 L490 440 L780 630Z" fill="#1a1c30" stroke="#0a0c18" stroke-width="6"/>`);
    html(p, [curtainWin(270, 920, 130, 170, '#3a2a3a'), curtainWin(580, 920, 130, 170, '#3a2a3a'), curtainWin(270, 680, 130, 170, '#3a2a3a')].join(''));
    html(p, `<rect x="440" y="900" width="120" height="280" fill="#1c1620" stroke="#0a0810" stroke-width="5"/><circle cx="470" cy="1050" r="7" fill="#a08030"/>`);
    // upstairs window with a child's hand
    const wx = 580, wy = 680; html(p, `<rect x="${wx}" y="${wy}" width="130" height="170" fill="#1a1c22" stroke="#4a3a2a" stroke-width="5"/><rect x="${wx + 3}" y="${wy + 3}" width="124" height="164" fill="#e8c880" opacity=".35"/>`);
    const hand = html(p, `<g transform="translate(${wx + 92},${wy + 70})" opacity="0"><rect x="-10" y="0" width="18" height="60" rx="9" fill="#d8a888"/><rect x="-26" y="-10" width="9" height="30" rx="4.5" fill="#d8a888"/><rect x="-16" y="-18" width="9" height="34" rx="4.5" fill="#d8a888"/><rect x="-6" y="-20" width="9" height="36" rx="4.5" fill="#d8a888"/><rect x="4" y="-16" width="9" height="32" rx="4.5" fill="#d8a888"/></g>`).firstChild;
    const cur = html(p, `<g transform="translate(${wx + 3},${wy + 3})"><rect class="cur" width="124" height="164" fill="#6a3a3a" opacity="0" style="transform-box:fill-box"/></g>`).firstChild.firstChild;
    const pl = html(p, `<g transform="translate(615,960)"><g class="plg" opacity="0"><circle r="280" fill="url(#glowY)"/><circle r="44" fill="#fff6c0" opacity=".9"/></g><rect x="-10" y="-18" width="20" height="14" fill="#2a2a30"/><path d="M-12 -4 Q0 34 12 -4Z" fill="#fff4c8" stroke="#7a6a40" stroke-width="3"/></g>`).firstChild.querySelector('.plg');
    return { hand, cur, pl };
  };
  const palmV = (p) => {
    bgc(p, '#14171e', '#262a32');
    const g = html(p, `<g transform="translate(450,900)"><path d="M-160 120 Q-190 -40 -130 -120 L130 -120 Q190 -40 160 120 Q60 220 -160 120Z" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><rect x="-140" y="-380" width="56" height="290" rx="28" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><rect x="-70" y="-440" width="56" height="350" rx="28" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><rect x="0" y="-430" width="56" height="340" rx="28" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><rect x="70" y="-370" width="56" height="280" rx="28" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><path d="M-160 20 Q-250 -60 -230 -150 Q-180 -120 -150 -60Z" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><path d="M-90 60 Q-20 90 60 40 M-60 100 Q0 120 80 90" stroke="#a87850" stroke-width="4" fill="none" opacity=".6"/></g>`).firstChild;
    const ink = html(p, `<g transform="translate(450,950) rotate(-6)" opacity="0"><text text-anchor="middle" class="bang" font-size="96" fill="#2a3aa8" stroke="#1a2268" stroke-width="2">DON'T.</text></g>`).firstChild;
    return { hand: g, ink };
  };
  const wristV = (p) => {
    bgc(p, '#14171e', '#262a32');
    html(p, `<g transform="translate(450,860) rotate(-12)"><rect x="-170" y="-130" width="340" height="260" rx="60" fill="#d9a37a" stroke="#8a6040" stroke-width="6"/><rect x="-176" y="-60" width="352" height="110" rx="30" fill="#2a2a32" stroke="#555" stroke-width="5"/><rect x="-120" y="-32" width="100" height="52" rx="10" fill="#14141a"/></g>`);
    const led = html(p, `<g transform="translate(450,860) rotate(-12)"><circle cx="-70" cy="-6" r="18" fill="#ff2a2a"/><circle cx="-70" cy="-6" r="60" fill="#ff2a2a" opacity=".35"/></g>`).firstChild; tl.fromTo(led, { opacity: .1 }, { opacity: 1, duration: .14, yoyo: true, repeat: 40, ease: 'steps(1)', immediateRender: false }, 0);
    return led;
  };
  const whiteo = (p, t0, t1, hold = true) => { const w = html(p, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild; tl.to(w, { opacity: 1, duration: t1 - t0, ease: 'power2.in' }, t0); return w; };
