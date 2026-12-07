
  const KEYSVG = '<g><circle cx="0" cy="0" r="18" fill="none" stroke="#f0c040" stroke-width="9"/><rect x="14" y="-4" width="64" height="9" rx="3" fill="#f0c040"/><rect x="58" y="4" width="8" height="16" fill="#f0c040"/><rect x="70" y="4" width="8" height="12" fill="#f0c040"/><circle cx="0" cy="0" r="40" fill="url(#glowY)"/></g>';
  const bedGroup = (p, o = {}) => {   // night bedroom + sleeping family + dresser photos
    const b = bedroomArt(p, o), g = b.g;
    if (!o.noFamily) {
      const w = ch('wife', g, 810, 1235, { scale: 1.35, dir: 1 }), k = ch('kid', g, 870, 1245, { scale: 1.0, dir: 1 });
      [w, k].forEach(c => tl.set(c.root, { rotation: -90, transformOrigin: '50% 100%' }, 0));
      html(g, `<path d="M705 1140 Q780 1120 900 1150 L900 1300 L705 1300Z" fill="#4a6aa8" stroke="#2a3a6a" stroke-width="5"/><path d="M730 1180 Q790 1170 900 1190 M730 1230 Q790 1220 900 1240" stroke="#3a5a98" stroke-width="5" fill="none"/>`);
      b.fam = [w, k];
    }
    b.pA = photoArt(g, 190, 960, .3, 'hero'); b.pB = photoArt(g, 190, 960, .3, 'stranger'); tl.set(b.pB, { opacity: 0 }, 0);
    return b;
  };

  /* ============ 1 — THE HOOK + ARRIVAL ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const h1 = html(sc, ''); showAt(h1, 0, L('1c') - .15);
    const ph = perspHall(h1); cam(ph.g, S, L('1c') - S, 1, 1.55, 450, 760);
    const cols = ['#ffd23f', '#8ec5ff', '#ff6b6b', '#7dff9a', '#ff9ee0', '#b894ff'];
    ph.glows.slice(2, 16).forEach((e, i) => { e.setAttribute('fill', cols[i % 6]); tl.fromTo(e, { opacity: 0 }, { opacity: .95, duration: .12, yoyo: true, repeat: 1, immediateRender: false }, L('1a') + .5 + i * .28); });
    const gl = ph.glows[0]; tl.fromTo(gl, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, L('1b') + .2);
    const tt = html(h1, `<g opacity="0"><rect x="40" y="250" width="820" height="400" rx="30" fill="#0c0a10" opacity=".9" stroke="#f0c040" stroke-width="6"/><text x="450" y="322" text-anchor="middle" class="bang" font-size="40" fill="#cfd6e6">ESCAPE ANOMALY STORIES</text><text x="450" y="470" text-anchor="middle" class="bang" font-size="130" fill="#f0c040">THE ENDLESS</text><text x="450" y="600" text-anchor="middle" class="bang" font-size="150" fill="#fff">HOTEL</text></g>`).firstChild;
    tl.fromTo(tt, { opacity: 0, scale: .85, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(2)', immediateRender: false }, S + .15).to(tt, { opacity: 0, duration: .4 }, L('1b') + 2.1);
    tag(h1, 'ONLY ONE DOOR LEADS BACK', 450, 1250, L('1b') + .3, L('1c') - .45, { size: 62, fill: '#ffd23f' });
    // arrival
    const ex = html(sc, ''); showAt(ex, L('1c') - .15, null);
    sky3(ex, [[0, '#04050c'], [.55, '#10182c'], [1, '#2a2438']]); stars(ex, 40, 700);
    html(ex, `<circle cx="200" cy="260" r="64" fill="#e9e4d4" opacity=".92"/><circle cx="180" cy="244" r="14" fill="#cfc8b4" opacity=".6"/><circle cx="224" cy="284" r="10" fill="#cfc8b4" opacity=".6"/>`);
    html(ex, `<path d="M0 1100 Q150 1010 320 1080 Q520 1000 700 1070 Q820 1030 900 1060 V1360 H0Z" fill="#0b0d16"/>`);
    html(ex, [[60, 1000], [150, 1050], [330, 1020]].map(([x, y]) => `<path d="M${x} 1340 L${x} ${y} M${x} ${y + 60} l-50 -60 M${x} ${y + 100} l60 -50 M${x} ${y + 30} l-30 -40" stroke="#05060a" stroke-width="9" stroke-linecap="round" fill="none"/>`).join(''));
    let win = ''; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const lit = (r * 7 + c * 3) % 4 !== 0; win += `<rect x="${478 + c * 76}" y="${770 + r * 108}" width="46" height="70" fill="${lit ? '#e8c46a' : '#141320'}" opacity="${lit ? .8 : 1}" stroke="#05060a" stroke-width="4"/>`; }
    html(ex, `<rect x="440" y="720" width="440" height="620" fill="#1d1a2c" stroke="#05060a" stroke-width="6"/><path d="M420 720 L660 600 L900 720Z" fill="#14101e" stroke="#05060a" stroke-width="6"/>${win}<rect x="560" y="1190" width="200" height="150" fill="#2a1a10" stroke="#05060a" stroke-width="5"/><rect x="580" y="1210" width="160" height="130" fill="#e8c46a" opacity=".85"/><rect x="530" y="1160" width="260" height="26" fill="#6a1c28" stroke="#05060a" stroke-width="4"/>`);
    glowDot(ex, 660, 1280, 260, '#ffb84a', .45);
    const sign = html(ex, `<g><text x="660" y="700" text-anchor="middle" class="bang" font-size="84" fill="#ff3b3b" filter="url(#glow)">HOTEL</text></g>`).firstChild;
    tl.fromTo(sign, { opacity: 1 }, { opacity: .25, duration: .08, yoyo: true, repeat: 80, repeatDelay: .6, immediateRender: false }, L('1c') + 1.2);
    html(ex, `<rect y="1340" width="900" height="260" fill="#14141c"/><rect y="1340" width="900" height="8" fill="#3a3a48"/><path d="M0 1470 H900" stroke="#c9b04a" stroke-width="8" stroke-dasharray="70 50"/>`);
    const fog = html(ex, `<rect x="-200" y="1100" width="1300" height="240" fill="#9fb4d8" opacity=".12" filter="url(#soft)"/>`).firstChild; tl.fromTo(fog, { x: 0 }, { x: 120, duration: 8, ease: 'sine.inOut', yoyo: true, repeat: 3, immediateRender: false }, L('1c'));
    const car = html(ex, `<g><path d="M134 -34 L520 -100 L520 36 L134 -4Z" fill="#fff6b0" opacity=".16"/><path d="M-120 0 L-120 -44 Q-110 -62 -76 -64 L-44 -102 Q-34 -114 -14 -114 L52 -114 Q74 -114 84 -98 L106 -66 Q132 -62 134 -40 L134 0Z" fill="#8a2020" stroke="#111" stroke-width="5"/><path d="M-40 -96 L-24 -104 L22 -104 L22 -68 L-52 -68Z M36 -104 L56 -104 L78 -68 L36 -68Z" fill="#9fd0ff" opacity=".8" stroke="#111" stroke-width="3"/><circle cx="130" cy="-30" r="10" fill="#fff6b0"/><circle cx="-116" cy="-26" r="7" fill="#ff3b3b"/><g class="w1"><circle cx="-70" cy="0" r="27" fill="#111"/><circle cx="-70" cy="0" r="12" fill="#999"/><path d="M-70 -12 V12 M-82 0 H-58" stroke="#444" stroke-width="3"/></g><g class="w2"><circle cx="82" cy="0" r="27" fill="#111"/><circle cx="82" cy="0" r="12" fill="#999"/><path d="M82 -12 V12 M70 0 H94" stroke="#444" stroke-width="3"/></g></g>`).firstChild;
    gsap.set(car, { x: -420, y: 1440, scale: 1.55 });
    const dr = 4.6; tl.fromTo(car, { x: -420 }, { x: 150, duration: dr, ease: 'power2.out', immediateRender: false }, L('1c') + .2);
    ['.w1', '.w2'].forEach(s => tl.fromTo(car.querySelector(s), { rotation: 0 }, { rotation: 1100, duration: dr, ease: 'power2.out', transformOrigin: '50% 50%', immediateRender: false }, L('1c') + .2));
    tag(ex, '6 HOURS ON THE ROAD', 450, 420, L('1c') + .3, L('1c') + 2.8, { size: 66, fill: '#cfd6e6' });
    tag(ex, 'NOWHERE', 450, 520, L('1c') + 2.9, E('1c') + .2, { size: 90, fill: '#ef4444' });
  }

  /* ============ 2 — THE LOBBY ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const w = html(sc, '');
    let bg = `<rect width="900" height="1600" fill="#1e1219"/>`;
    for (let x = 0; x < 900; x += 80) bg += `<rect x="${x}" y="0" width="34" height="1190" fill="#27161f"/>`;
    bg += `<rect y="900" width="900" height="290" fill="#3b2418"/><rect y="886" width="900" height="16" fill="#c9a24a" opacity=".7"/><rect y="1190" width="900" height="410" fill="#2a1a22"/>`;
    for (let c = 0; c < 15; c++) for (let r = 0; r < 4; r++) if ((c + r) % 2) bg += `<rect x="${c * 60}" y="${1190 + r * 102}" width="60" height="102" fill="#1a0f14"/>`;
    html(w, bg);
    html(w, `<rect x="30" y="740" width="150" height="450" fill="#3a2a1a" stroke="#1a0f08" stroke-width="6"/><rect x="50" y="770" width="110" height="380" fill="#0e1a2a"/><path d="M105 770 V1150" stroke="#3a2a1a" stroke-width="6"/><rect x="30" y="700" width="150" height="34" fill="#c9a24a"/><text x="105" y="726" text-anchor="middle" class="bang" font-size="26" fill="#2a1608">ENTRANCE</text>`);
    html(w, `<circle cx="300" cy="440" r="72" fill="#e8e0d0" stroke="#c9a24a" stroke-width="8"/><path d="M300 440 L296 404" stroke="#1a1a1a" stroke-width="7" stroke-linecap="round"/><path d="M300 440 L246 428" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round"/><circle cx="300" cy="440" r="6" fill="#1a1a1a"/>`);
    html(w, `<rect x="90" y="560" width="160" height="200" fill="#2a1a10" stroke="#c9a24a" stroke-width="8"/><path d="M110 740 L170 640 L200 690 L230 650 L230 740Z" fill="#4a5a7a" opacity=".6"/>`);
    let rack = `<rect x="540" y="590" width="340" height="360" fill="#2a1a10" stroke="#c9a24a" stroke-width="6"/>`;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 556 + c * 80, y = 606 + r * 85, empty = r === 1 && c === 2; rack += `<rect x="${x}" y="${y}" width="68" height="72" fill="#100804"/>` + (empty ? '' : `<circle cx="${x + 34}" cy="${y + 34}" r="9" fill="none" stroke="#d8b04a" stroke-width="4"/><path d="M${x + 34} ${y + 43} v18" stroke="#d8b04a" stroke-width="4"/>`) + `<text x="${x + 34}" y="${y + 68}" text-anchor="middle" class="bang" font-size="16" fill="#c9a24a">${200 + r * 4 + c + 4}</text>`; }
    html(w, rack);
    glowDot(w, 450, 700, 380, '#ffb84a', .22);
    const rc = ch('recep', w, 660, 1195, { scale: 1.35, dir: -1 });
    html(w, `<rect x="455" y="1110" width="440" height="30" fill="#7a5230" stroke="#2a1608" stroke-width="5"/><rect x="470" y="1140" width="410" height="200" fill="#5a3a22" stroke="#2a1608" stroke-width="5"/><rect x="495" y="1165" width="160" height="150" fill="none" stroke="#3a2412" stroke-width="6"/><rect x="695" y="1165" width="160" height="150" fill="none" stroke="#3a2412" stroke-width="6"/><ellipse cx="580" cy="1104" rx="30" ry="12" fill="#c8ccd4" stroke="#555" stroke-width="3"/><circle cx="580" cy="1090" r="5" fill="#888"/><rect x="800" y="1060" width="70" height="50" fill="#1f6a4a" stroke="#0a2a1a" stroke-width="4"/><rect x="820" y="1110" width="30" height="0" fill="#999"/>`);
    glowDot(w, 835, 1060, 150, '#ffe9a0', .55);
    const hero = you(w, -130, 1425, { dir: 1 });
    tl.to(hero.pos, { x: 330, duration: 2.7, ease: 'power1.out' }, S + .2); walk(hero, S + .2, 2.7, .3, 22);
    const kg = html(w, KEYSVG).firstChild;
    tl.set(kg, { opacity: 0 }, 0).set(kg, { opacity: 1 }, L('2a') + .8);
    tl.fromTo(kg, { x: 610, y: 1085, rotation: 0, scale: 1.1 }, { x: 392, y: 1318, rotation: -25, scale: .85, duration: .9, ease: 'power2.inOut', immediateRender: false }, L('2a') + .8);
    burst(w, 392, 1318, L('2a') + 1.7, 10, '#ffe08a', 20, 90);
    tag(w, 'GOLDEN KEY', 450, 600, L('2a') + .5, E('2a') + .2, { size: 70, fill: '#f0c040' });
    yap(rc, L('2b') + .1, D('2b') - .2);
    tag(w, 'ROOM 207', 450, 290, L('2b') + .2, E('2b') + .6, { size: 120, fill: '#f0c040' });
    tag(w, "DON'T ENTER ANOTHER ROOM", 450, 370, L('2b') + 2.2, E('2b') + .6, { size: 54, fill: '#ef4444', rot: -2 });
    tl.fromTo(hero.bob, { y: 0 }, { y: -12, duration: .13, yoyo: true, repeat: 11, immediateRender: false }, L('2c') + .15);
    bang(w, 'HA HA HA!', 360, 1020, L('2c') + .2, { size: 84, fill: '#ffd23f', hold: 1.6 });
  }

  /* ============ 3 — MIDNIGHT ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const rm = html(sc, ''); showAt(rm, 0, L('3c') - .1);
    let bg = `<rect width="900" height="1600" fill="#1b1a2c"/>`;
    for (let x = 0; x < 900; x += 80) bg += `<rect x="${x}" y="0" width="34" height="1330" fill="#20203a"/>`;
    bg += `<rect y="1330" width="900" height="270" fill="#2a1a22"/>`;
    html(rm, bg);
    html(rm, `<rect x="90" y="400" width="220" height="300" fill="#0e1636" stroke="#4a3220" stroke-width="12"/><circle cx="240" cy="480" r="36" fill="#e9e4d4"/><path d="M200 420 l-20 80 M250 440 l-16 60 M150 460 l-18 70" stroke="#6a7ab0" stroke-width="2" opacity=".5"/><path d="M200 400 V700 M90 550 H310" stroke="#4a3220" stroke-width="8"/>`);
    html(rm, `<rect x="30" y="1150" width="430" height="180" fill="#6a4a2a" stroke="#2a1a10" stroke-width="6"/><rect x="30" y="1000" width="40" height="330" fill="#6a4a2a" stroke="#2a1a10" stroke-width="6"/><rect x="60" y="1120" width="400" height="60" fill="#7a2a3a" stroke="#2a1a10" stroke-width="5"/><rect x="80" y="1090" width="110" height="50" rx="22" fill="#fff"/>`);
    html(rm, `<rect x="480" y="1180" width="100" height="150" fill="#5a3a22" stroke="#2a1608" stroke-width="5"/><rect x="505" y="1100" width="50" height="80" fill="#e8c46a"/><path d="M495 1100 L565 1100 L555 1060 L505 1060Z" fill="#c9a24a"/>`);
    glowDot(rm, 530, 1090, 200, '#ffb84a', .35);
    html(rm, `<rect x="470" y="950" width="120" height="70" rx="8" fill="#0a0608" stroke="#444" stroke-width="4"/>`);
    const ca = html(rm, `<text x="530" y="1005" text-anchor="middle" class="orb" font-weight="900" font-size="34" fill="#ff3b3b" filter="url(#glow)">11:59</text>`).firstChild;
    const cb = html(rm, `<text x="530" y="1005" text-anchor="middle" class="orb" font-weight="900" font-size="34" fill="#ff3b3b" filter="url(#glow)" opacity="0">12:00</text>`).firstChild;
    tl.set(ca, { opacity: 0 }, L('3a') + .3).set(cb, { opacity: 1 }, L('3a') + .3);
    html(rm, `<rect x="640" y="700" width="230" height="640" fill="#0a0608" stroke="#1a0f08" stroke-width="8"/>`);
    const lg = html(rm, `<rect x="640" y="700" width="230" height="640" fill="#e8c46a" opacity="0"/>`).firstChild;
    const dl = html(rm, `<g><rect x="640" y="700" width="230" height="640" fill="#5a3a22" stroke="#1a0f08" stroke-width="8"/><rect x="665" y="730" width="180" height="230" fill="none" stroke="#3a2412" stroke-width="6"/><rect x="665" y="990" width="180" height="300" fill="none" stroke="#3a2412" stroke-width="6"/><circle cx="830" cy="1030" r="12" fill="#c9a24a"/><rect x="705" y="640" width="100" height="50" fill="#c9a24a"/><text x="755" y="680" text-anchor="middle" class="bang" font-size="40" fill="#2a1608">207</text></g>`).firstChild;
    const hero = you(rm, 290, 1430, { dir: 1 });
    [0, 1, 2].forEach(i => { const t = L('3a') + 1.15 + i * .62; bang(rm, 'KNOCK!', 740, 560, t, { size: 90, fill: '#fff', hold: .5 }); tl.fromTo(dl, { x: 0 }, { x: -7, duration: .05, yoyo: true, repeat: 3, immediateRender: false }, t); });
    scare(hero, L('3a') + 1.15);
    tl.to(hero.pos, { x: 560, duration: 1.35, ease: 'none' }, L('3a') + 2.25); walk(hero, L('3a') + 2.25, 1.35, .3, 22);
    tl.fromTo(dl, { scaleX: 1 }, { scaleX: .08, duration: .5, ease: 'power2.out', transformOrigin: '0% 50%', immediateRender: false }, L('3b') + .45);
    tl.fromTo(lg, { opacity: 0 }, { opacity: .9, duration: .5, immediateRender: false }, L('3b') + .45);
    // the empty hall
    const hh = flatHall(sc, { W: 1400, nums: ['204', '206', '208', '210', '212'] }); showAt(hh.g, L('3c') - .12, L('3d') - .15);
    const h3 = you(hh.g, 200, 1425, { dir: 1 }); scare(h3, L('3c') - .1);
    fc(h3, -1, YF, L('3c') + .45); fc(h3, 1, YF, L('3c') + .95);
    bang(hh.g, '?', 560, 760, L('3c') + .35, { size: 150, fill: '#fff', hold: 1.2 });
    tag(hh.g, 'EMPTY.', 560, 520, L('3c') + .5, L('3d') - .3, { size: 100, fill: '#cfd6e6' });
    // the hallway changes
    const ph = perspHall(sc); showAt(ph.g, L('3d') - .15, null);
    cam(ph.g, L('3d') - .15, E('3f') + .8 - L('3d'), 1, 1.9, 450, 760);
    ph.ds.forEach((d, k) => { if (k >= 6) { tl.set(d, { opacity: 0 }, 0); tl.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, L('3e') + .1 + (k - 6) * .07); } });
    tl.fromTo(ph.lights, { opacity: 1 }, { opacity: .25, duration: .07, yoyo: true, repeat: 9, immediateRender: false }, L('3d'));
    tag(ph.g.parentNode, 'THE HALL CHANGED', 450, 380, L('3d') + .2, E('3d') + .3, { size: 76, fill: '#ef4444' });
    tag(ph.g.parentNode, 'HUNDREDS OF DOORS', 450, 360, L('3e') + .2, E('3e') + .5, { size: 76, fill: '#f0c040' });
    tl.fromTo(ph.glows[1], { opacity: 0 }, { opacity: 1, duration: .5, yoyo: true, repeat: 7, immediateRender: false }, L('3f') + .2); ph.glows[1].setAttribute('fill', '#ffd23f');
  }

  /* ============ 4 — ROOMS 208 · 209 · 210 ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const r1 = roomView(sc, '208', mansion, S, L('4a') + .7, L('4c') - .1);
    const r2 = roomView(sc, '209', prison, L('4c') - .1, L('4c') + .35, L('4e') - .1);
    const r3 = roomView(sc, '210', xmas, L('4e') - .1, L('4e') + .25, L('4g') - .1);
    const ph = perspHall(sc); showAt(ph.g, L('4g') - .1, null);
    cam(ph.g, L('4g') - .1, E('4h') + .5 - L('4g'), 1, 1.35, 450, 760);
    [[0, '#ffd23f'], [1, '#9aa0aa'], [2, '#ef4444'], [3, '#7dff9a'], [4, '#8ec5ff'], [5, '#ff9ee0']].forEach(([i, c], k) => { ph.glows[i].setAttribute('fill', c); tl.fromTo(ph.glows[i], { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, L('4g') + .3 + k * .35); });
    tag(ph.g.parentNode, 'EVERY DOOR', 450, 340, L('4g') + .2, E('4g') + .4, { size: 86, fill: '#f0c040' });
    tag(ph.g.parentNode, 'A LIFE YOU COULD HAVE LIVED', 450, 430, L('4g') + .9, E('4g') + .4, { size: 50, fill: '#fff' });
    tag(ph.g.parentNode, 'DIFFERENT DECISIONS.', 450, 340, L('4h') + .1, L('4h') + 1.5, { size: 66, fill: '#8ec5ff' });
    tag(ph.g.parentNode, 'DIFFERENT CONSEQUENCES.', 450, 340, L('4h') + 1.5, E('4h') + .5, { size: 66, fill: '#ef4444' });
  }

  /* ============ 5 — ROOM 211 ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const r4 = roomView(sc, '211', coffin, S, L('5a') + .85, E('5c') + .25);
    slam(r4, L('5c') + .15);
    bang(r4.w, 'SLAM!', 450, 1010, L('5c') + .3, { size: 130, fill: '#ef4444', hold: .8 });
    const ph = perspHall(sc); showAt(ph.g, E('5c') + .2, null);
    const spk = html(sc, `<g opacity="0"><path d="M450 330 V520" stroke="#111" stroke-width="8"/><rect x="380" y="520" width="140" height="100" rx="16" fill="#3a3a44" stroke="#111" stroke-width="6"/><circle cx="450" cy="570" r="38" fill="#15151a"/><circle cx="450" cy="570" r="15" fill="#666"/></g>`).firstChild;
    showAt(spk, E('5c') + .2, null);
    for (let i = 0; i < 3; i++) { const r = html(sc, `<circle cx="450" cy="570" r="40" fill="none" stroke="#ef4444" stroke-width="6" opacity="0"/>`).firstChild; tl.fromTo(r, { scale: .5, opacity: .9, transformOrigin: '450px 570px' }, { scale: 5, opacity: 0, duration: 1.3, ease: 'power1.out', repeat: 5, delay: i * .4, immediateRender: false }, L('5d') - .2); }
    bang(sc, 'KRRZZT!', 450, 450, L('5d') - .6, { size: 100, fill: '#fff', hold: 1.0 });
    tag(sc, 'ATTENTION, GUEST', 450, 1180, L('5d') + .1, L('5d') + 2.6, { size: 70, fill: '#ef4444' });
    // the clock that runs the rest of the story
    const T0 = L('5d') + 2.4;
    const clk = html(uiLayer, `<g opacity="0"><rect x="240" y="64" width="420" height="150" rx="24" fill="#0c0a10" opacity=".88" stroke="#ef4444" stroke-width="6"/><text x="450" y="186" text-anchor="middle" class="orb" font-weight="900" font-size="100" fill="#ff3b3b" filter="url(#glow)">05:00</text></g>`).firstChild;
    const ct = clk.querySelector('text');
    tl.fromTo(clk, { opacity: 0, scale: .7, transformOrigin: '450px 140px' }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)', immediateRender: false }, T0).set(clk, { opacity: 0 }, E('7f') + .45);
    countdown(ct, T0, L('7e') - T0, 300, 30); countdown(ct, L('7e'), E('7f') + .3 - L('7e'), 30, 3);
    tl.fromTo(clk, { x: 0 }, { x: 4, duration: .06, yoyo: true, repeat: 7, immediateRender: false }, L('7e'));
  }

  /* ============ 6 — THE SAME NUMBER ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const nums = ['112', '341', '290', '118', '405', '233', '171', '388', '260', '147', '319', '201'];
    const hh = flatHall(sc, { W: 3600, nums });
    const runEnd = L('6c') - .05;
    const hero = you(sc, 330, 1425, { dir: 1 }); scare(hero, S);
    run(hero, S + .2, runEnd - S - .2);
    tl.fromTo(hh.strip, { x: 0 }, { x: -1500, duration: runEnd - S - .2, ease: 'power1.out', immediateRender: false }, S + .2);
    hh.doors.forEach((d, k) => d.swap(L('6b') + .15 + (k % 5) * .1 + Math.floor(k / 5) * .05));
    tag(sc, '207', 250, 560, L('6b') + .2, E('6b') + .9, { size: 150, fill: '#ef4444', rot: -6 });
    tag(sc, '207', 650, 600, L('6b') + .4, E('6b') + .9, { size: 150, fill: '#ef4444', rot: 5 });
    tag(sc, '207', 450, 760, L('6b') + .6, E('6b') + .9, { size: 150, fill: '#ef4444', rot: -2 });
    tl.to(hero.armR, { rotation: -80, duration: .25, transformOrigin: TOP }, L('6c') + .05);
    hh.doors[6].open(L('6c') + .1, .35);
    const rA = roomView(sc, '207', oldRoom, L('6c') + .35, L('6c') + .5, L('6e') - .15);
    const rB = roomView(sc, '207', kidRoom, L('6e') - .15, L('6e') + .0, L('6f') - .15);
    const rC = roomView(sc, '207', trapRoom, L('6f') - .15, L('6f') + .05, E('6f') + .9);
  }

  /* ============ 7 — THEY ALL WANT YOUR LIFE ============ */
  {
    const S = Sn(7), sc = $('#s7'); sceneIn(7, S);
    const hh = flatHall(sc, { W: 2400, sp: 300, x0: -60, nums: ['207', '207', '207', '207', '207', '207', '207', '207'] });
    showAt(hh.g, 0, L('7d') - .15);
    const ha = you(hh.g.parentNode, 830, 1425, { dir: -1 }); scare(ha, S); showAt(ha.pos, 0, L('7d') - .15);
    const names = ['you', 'old', 'kid', 'you', 'you'], from = [340, 340, 640, 640, 40], doorI = [1, 1, 2, 2, 0];
    const cls = names.map((n, i) => { const c = ch(n, hh.g.parentNode, from[i], 1425, { scale: n === 'kid' ? 1.0 : 1.3, dir: 1 }); c.pos.style.filter = 'brightness(.32) contrast(1.15)'; tl.set(c.pos, { opacity: 0 }, 0); showAt(c.pos, 0, L('7d') - .15); tl.set(c.pos, { opacity: 0 }, 0.001); return c; });
    [0, 1, 2].forEach(i => hh.doors[i].open(L('7b') + .4 + i * .55, .5));
    cls.forEach((c, i) => {
      const t = L('7b') + .7 + doorI[i] * .55 + (i % 2) * .15;
      tl.set(c.pos, { opacity: 1 }, t);
      tl.to(c.pos, { x: 520 + i * 60, duration: 3.2, ease: 'power1.out' }, t); march(c, t, 3.2, .34, 20);
      tl.to([c.armL, c.armR], { rotation: -88, duration: .3, transformOrigin: TOP }, L('7c') + .05);
    });
    tl.fromTo(ha.root, { x: -3 }, { x: 3, duration: .06, yoyo: true, repeat: 40, immediateRender: false }, L('7c'));
    tag(sc, 'THEY ALL WANT', 450, 400, L('7c') + .05, E('7c') + 1.4, { size: 84, fill: '#ef4444' });
    tag(sc, 'YOUR LIFE', 450, 500, L('7c') + .35, E('7c') + 1.4, { size: 110, fill: '#ef4444' });
    // the chase
    const hc = flatHall(sc, { W: 3600, sp: 300, x0: 40, special: 9, nums: ['207', '207', '207', '207', '207', '207', '207', '207', '207'] });
    showAt(hc.g, L('7d') - .15, null);
    const crowd = html(sc, ''); showAt(crowd, L('7d') - .15, null);
    const cn = ['you', 'old', 'you', 'kid', 'you', 'you', 'old', 'you', 'kid', 'you'];
    cn.forEach((n, i) => { const c = ch(n, crowd, -180 + i * 62 - (i % 3) * 30, 1425 - (i % 2) * 28, { scale: n === 'kid' ? 1.0 : 1.25, dir: 1 }); c.pos.style.filter = 'brightness(.3) contrast(1.15)'; run(c, L('7d'), 8.4); tl.to([c.armL, c.armR], { rotation: -85, duration: .3, transformOrigin: TOP }, L('7e')); });
    tl.fromTo(crowd, { x: 0 }, { x: 250, duration: E('7f') - L('7d'), ease: 'sine.inOut', immediateRender: false }, L('7d'));
    const hb = you(sc, 470, 1425, { dir: 1 }); scare(hb, L('7d')); showAt(hb.pos, L('7d') - .15, null);
    run(hb, L('7d'), L('7f') + 1.9 - L('7d'));
    tl.fromTo(hc.strip, { x: 0 }, { x: -2200, duration: L('7f') + 2.0 - L('7d'), ease: 'power1.out', immediateRender: false }, L('7d'));
    const red = html(sc, `<rect width="900" height="1600" fill="#ef4444" opacity="0"/>`).firstChild; tl.fromTo(red, { opacity: 0 }, { opacity: .22, duration: .3, yoyo: true, repeat: 9, immediateRender: false }, L('7e'));
    tag(sc, '30 SECONDS', 450, 400, L('7e') + .1, E('7e') + 1.2, { size: 110, fill: '#ff3b3b' });
    tag(sc, 'NO NUMBER', 450, 560, L('7f') + 1.6, L('7g') - .1, { size: 70, fill: '#fff' });
    tl.to(hb.armR, { rotation: -80, duration: .25, transformOrigin: TOP }, L('7f') + 2.1);
    hc.doors[9].open(L('7g') + .15, .45);
    const wh = html(sc, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild; tl.fromTo(wh, { opacity: 0 }, { opacity: 1, duration: .55, immediateRender: false }, L('7g') + .4);
  }

  /* ============ 8 — YOUR BEDROOM ============ */
  {
    const S = Sn(8), sc = $('#s8'); sceneIn(8, S);
    const rv = roomView(sc, '', (g, t0) => { const b = bedGroup(g); }, S - .1, S - 1.0, L('8d') - .05);
    sfx(rv.w, 'z z z', 520, 1040, L('8b') + .2, { size: 60, fill: '#cfe0ff', stroke: '#000', hold: 1.8 });
    tag(rv.w, 'HOME.', 450, 470, L('8a') + .15, E('8a') + .6, { size: 100, fill: '#f0c040' });
    // inside, the slam
    const fb = html(sc, ''); showAt(fb, L('8d') - .05, null);
    const b = bedGroup(fb);
    html(fb, `<rect x="20" y="800" width="190" height="490" fill="#fff" opacity=".95"/>`);
    const door = html(fb, `<g><rect x="20" y="800" width="190" height="490" fill="#5a3a22" stroke="#1a0f08" stroke-width="8"/><rect x="45" y="830" width="140" height="190" fill="none" stroke="#3a2412" stroke-width="6"/><rect x="45" y="1050" width="140" height="210" fill="none" stroke="#3a2412" stroke-width="6"/><circle cx="175" cy="1050" r="11" fill="#c9a24a"/></g>`).firstChild;
    tl.fromTo(door, { scaleX: .06 }, { scaleX: 1, duration: .12, ease: 'power4.in', transformOrigin: '0% 50%', immediateRender: false }, L('8d') + .95);
    const hero = you(fb, -90, 1425, { dir: 1 }); scare(hero, L('8d') - .05);
    tl.fromTo(hero.pos, { x: -90 }, { x: 360, duration: .85, ease: 'power1.out', immediateRender: false }, L('8d') + .1);
    tl.fromTo(hero.pos, { y: 1425 }, { keyframes: { y: [1425, 1230, 1425] }, duration: .85, ease: 'none', immediateRender: false }, L('8d') + .1);
    bang(fb, 'SLAM!', 300, 700, L('8d') + 1.05, { size: 120, fill: '#ef4444', hold: .8 }); shake(fb, L('8d') + 1.07, 16, .45);
    [0, 1, 2, 3].forEach(i => { const t = L('8d') + 1.45 + i * .55; if (t < E('8e') + .4) { tl.fromTo(door, { x: 0 }, { x: 5, duration: .05, yoyo: true, repeat: 3, immediateRender: false }, t); } });
    bang(fb, 'BANG! BANG!', 330, 740, L('8d') + 1.5, { size: 80, fill: '#fff', hold: 1.0 });
    calm(hero, L('8e')); tl.fromTo(hero.bob, { y: 0 }, { y: 5, duration: .8, yoyo: true, repeat: 4, immediateRender: false }, L('8e'));
    tag(fb, 'SAFE.', 450, 560, L('8e') + .2, E('8e') + .5, { size: 110, fill: '#22c55e' });
    scare(hero, L('8f') + .3);
    const fl = html(fb, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.fromTo(fl, { opacity: 0 }, { opacity: .7, duration: .08, yoyo: true, repeat: 7, immediateRender: false }, L('8f'));
    cam(fb, L('8f') + .1, 1.2, 1, 2.2, 190, 1000); tl.set(b.pA, { opacity: 0 }, L('8f') + .8).set(b.pB, { opacity: 1 }, L('8f') + .8);
  }

  /* ============ 9 — WHO ARE YOU? ============ */
  {
    const S = Sn(9), sc = $('#s9'); sceneIn(9, S);
    const mg = html(sc, ''); showAt(mg, 0, L('9d') - .15);
    const mb = bedroomArt(mg, { morning: true }); const mgr = mb.g;
    html(mgr, `<path d="M420 1180 Q560 1130 700 1170 Q820 1140 900 1190 L900 1300 L420 1300Z" fill="#8ab0e0" stroke="#4a6a98" stroke-width="5"/>`);
    const pb = photoArt(mgr, 190, 960, .3, 'stranger');
    const wf = ch('wife', mgr, 640, 1425, { scale: 1.35, dir: -1 }), kd = ch('kid', mgr, 790, 1430, { scale: 1.0, dir: -1 });
    const hero = you(mgr, 270, 1425, { dir: 1 });
    yap(wf, L('9b') + .05, D('9b'));
    tag(mgr, 'WHO ARE YOU?', 450, 700, L('9b') + .05, E('9b') + 1.2, { size: 120, fill: '#fff', sw: 16 });
    scare(hero, L('9b') + .05);
    fc(hero, -1, YF, L('9c') + .1); cam(mgr, L('9c'), E('9c') - L('9c') + .2, 1, 1.9, 190, 1000);
    // the photo, up close
    const pc = html(sc, ''); showAt(pc, L('9d') - .15, null);
    html(pc, `<rect width="900" height="1600" fill="#14100c"/>`); glowDot(pc, 450, 800, 700, '#ffe9a0', .22);
    const pho = photoArt(pc, 450, 800, 2.1, 'stranger'); cam(pho, L('9d') - .15, E('9d') - L('9d') + 1.2, 1, 1.16, 450, 800);
    const cir = html(pc, `<ellipse cx="665" cy="745" rx="115" ry="175" fill="none" stroke="#ef4444" stroke-width="12" opacity="0"/>`).firstChild;
    tl.fromTo(cir, { opacity: 0, scale: 1.8, transformOrigin: '665px 745px' }, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, L('9d') + 1.0);
    tag(pc, 'WHO?', 665, 460, L('9d') + 1.3, E('9d') + .9, { size: 100, fill: '#ef4444', rot: 6 });
    tag(pc, 'YOU ESCAPED.', 450, 300, L('9e') + .1, E('9e') + .4, { size: 100, fill: '#22c55e', rot: -4 });
    tag(pc, "WRONG LIFE.", 450, 300, L('9f') + .2, E('9f') + 1.5, { size: 110, fill: '#ef4444', rot: -4 });
    // the hallway, and another you waking up
    const ph = perspHall(sc); showAt(ph.g, L('9g') - .1, L('9g') + 2.3);
    cam(ph.g, L('9g') - .1, 2.5, 1, 1.5, 450, 760);
    const lg = ph.glows[0]; lg.setAttribute('fill', '#ffd23f'); tl.fromTo(lg, { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, L('9g') + .4);
    const wk = html(sc, ''); showAt(wk, L('9g') + 2.25, null);
    const nb = bedGroup(wk, { noFamily: true });
    const him = you(nb.g, 810, 1235, { scale: 1.35, dir: 1 }); tl.set(him.root, { rotation: -90, transformOrigin: '50% 100%' }, 0);
    html(nb.g, `<path d="M705 1140 Q780 1120 900 1150 L900 1300 L705 1300Z" fill="#4a6aa8" stroke="#2a3a6a" stroke-width="5"/>`);
    tl.set(nb.pA, { opacity: 0 }, 0); tl.set(nb.pB, { opacity: 1 }, 0);
    tl.to(him.root, { rotation: -30, duration: .9, ease: 'power2.out', transformOrigin: '50% 100%' }, L('9g') + 3.2);
    tl.to(him.armR, { rotation: -170, duration: .5, transformOrigin: TOP }, L('9g') + 4.1);
    const ov = html(wk, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.fromTo(ov, { opacity: 0 }, { opacity: .35, duration: 1.2, immediateRender: false }, L('9g') + 3.9);
    // cut to black + end card
    tl.to('#fade', { opacity: 1, duration: .4 }, E('9g') + .6);
    const end = html($('#stage'), `<g opacity="0"><text x="450" y="700" text-anchor="middle" class="bang" font-size="96" fill="#f0c040">THE ENDLESS HOTEL</text><text x="450" y="790" text-anchor="middle" class="bang" font-size="46" fill="#fff">ESCAPE ANOMALY STORIES</text><text x="450" y="900" text-anchor="middle" class="bang" font-size="44" fill="#cfd6e6">WHICH REALITY WOULD YOU CHOOSE?</text></g>`).firstChild;
    tl.to(end, { opacity: 1, duration: .5 }, E('9g') + 1.2);
  }
