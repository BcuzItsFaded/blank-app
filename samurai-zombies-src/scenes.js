  /* ===================== SAMURAI ZOMBIES: SURVIVAL RULES ===================== */
  const fc = (c, d, k, t) => tl.set(c.pos.querySelector('.flip'), { attr: { transform: `scale(${d * k} ${k})` } }, t);
  const KABUTO = '<path d="M-52 -4 Q-54 -64 0 -66 Q54 -64 52 -4Z" fill="#23232a"/><path d="M-30 -60 L-26 -10 M-12 -64 L-10 -12 M8 -64 L8 -12 M26 -60 L24 -10" stroke="#3a3a46" stroke-width="4"/><path d="M-66 -6 L-50 -18 L50 -18 L66 -6 L60 16 L-60 16Z" fill="#33333d" stroke="#111" stroke-width="3"/><path d="M-62 2 H62 M-60 10 H60" stroke="#8a1c1c" stroke-width="3"/><path d="M-6 -62 Q-44 -112 -34 -124 Q-14 -92 0 -68 Q14 -92 34 -124 Q44 -112 6 -62Z" fill="#e0b040" stroke="#8a6a1a" stroke-width="2"/><circle cx="0" cy="-64" r="7" fill="#e0b040"/>';
  const MENPO = '<path d="M-30 20 Q0 48 30 20 L26 36 Q0 54 -26 36Z" fill="#5a1414" stroke="#111" stroke-width="2.5"/><path d="M-14 34 v8 M-4 36 v9 M6 36 v9 M16 34 v8" stroke="#e8e2c8" stroke-width="3"/>';
  const PLATES = '<g>' + [-108, -94, -80, -66].map(y => `<rect x="-31" y="${y}" width="62" height="12" rx="3" fill="#8a1c1c" stroke="#3a0808" stroke-width="2.5"/><path d="M-20 ${y + 2} v8 M-6 ${y + 2} v8 M8 ${y + 2} v8 M22 ${y + 2} v8" stroke="#e0b040" stroke-width="2"/>`).join('') + '<path d="M-40 -116 L-28 -96 L-28 -78 L-44 -86Z M40 -116 L28 -96 L28 -78 L44 -86Z" fill="#6a1010" stroke="#2a0606" stroke-width="2"/><path d="M-30 -56 L-36 -24 L-10 -28 Z M30 -56 L36 -24 L10 -28Z" fill="#6a1010" stroke="#2a0606" stroke-width="2.5"/></g>';
  const KATANA = '<g class="kat"><line x1="0" y1="56" x2="0" y2="200" stroke="#dfe4ec" stroke-width="6" stroke-linecap="round"/><line x1="2" y1="70" x2="2" y2="196" stroke="#9aa3b2" stroke-width="2"/><line x1="0" y1="34" x2="0" y2="58" stroke="#1d1d22" stroke-width="9"/><ellipse cx="0" cy="58" rx="11" ry="4" fill="#c9a24a"/></g>';
  CAST.samurai = zomb('#93b884', '#8a1c1c', '#23232a', KABUTO, { band: 0, stitch: false, bx: PLATES, shoe: '#5a4630' });
  CAST.samurai.face += MENPO;
  CAST.you = person('#f2c9a0', '#3f6b4a', '#2b2f3a', '#e5e5e5', hairP('#1b1b1b', '<path d="M-10 -52 Q-4 -72 14 -64 Q6 -60 4 -52Z" fill="#1b1b1b"/>'), { bx: '<path d="M-29 -104 h58" stroke="#2c4c34" stroke-width="8"/><rect x="-6" y="-100" width="12" height="40" fill="#2c4c34" opacity=".6"/>' });
  const SF = 1.12 * 1.35, YF = 1.12 * 1.35;
  const sam = (p, x, y, o = {}) => { const c = mk('samurai', p, x, y, { scale: o.scale || 1.35, dir: o.dir || -1, hold: KATANA }); tl.set(c.armR, { rotation: o.arm ?? -60, transformOrigin: TOP }, 0); return c; };
  const you = (p, x, y, o = {}) => mk('you', p, x, y, { scale: o.scale || 1.35, dir: o.dir || 1, hold: o.hold || '' });
  function march(c, t, d, rate = .32, amp = 22) {
    const rep = Math.max(1, Math.round(d / rate)) - 1, o = { duration: rate, repeat: rep, yoyo: true, ease: 'sine.inOut', transformOrigin: TOP, immediateRender: false };
    tl.fromTo(c.legL, { rotation: -amp }, { rotation: amp, ...o }, t).fromTo(c.legR, { rotation: amp }, { rotation: -amp, ...o }, t).fromTo(c.armL, { rotation: amp * .6 }, { rotation: -amp * .6, ...o }, t);
    tl.to([c.legL, c.legR, c.armL], { rotation: 0, duration: .2, transformOrigin: TOP }, t + d);
  }
  const bang = (p, text, x, y, t, o = {}) => sfx(p, text, x, y, t, { size: 96, fill: '#ffd23f', hold: .9, ...o });
  function header(p, t0, num, text, col = '#ffd23f') {
    const g = html(p, `<g opacity="0"><rect x="60" y="96" width="780" height="150" rx="22" fill="#0c0a10" opacity=".88" stroke="${col}" stroke-width="5"/><text x="450" y="152" text-anchor="middle" class="bang" font-size="44" fill="${col}">${num}</text><text x="450" y="218" text-anchor="middle" class="bang" font-size="64" fill="#fff">${text}</text></g>`).firstChild;
    tl.fromTo(g, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .45, ease: 'back.out(2)', immediateRender: false }, t0);
    return g;
  }
  // captions: narration chunked to ~4 words, timed across the line
  const capLayer = (() => { const g = document.createElementNS(NS, 'g'); $('#stage').insertBefore(g, $('#fade')); return g; })();
  function cap(key, text) {
    const words = text.split(' '), chunks = []; let cur = [];
    words.forEach(w => { cur.push(w); if (cur.join(' ').length >= 18 || cur.length >= 4 || /[.,?!:]$/.test(w) && cur.length >= 2) { chunks.push(cur.join(' ')); cur = []; } });
    if (cur.length) chunks.push(cur.join(' '));
    const total = chunks.reduce((a, c) => a + c.length, 0); let t = L(key);
    chunks.forEach(c => {
      const d = D(key) * c.length / total;
      const g = html(capLayer, `<g opacity="0"><text x="450" y="1470" text-anchor="middle" class="bang" font-size="56" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">${esc(c.toUpperCase())}</text></g>`).firstChild;
      tl.set(g, { opacity: 1 }, t).set(g, { opacity: 0 }, t + d); t += d;
    });
  }
  const NAR = { '1a': "If the dead wake up in feudal armor, forget everything zombie movies taught you.", '1b': "A regular zombie shuffles.", '1c': "A samurai zombie holds a line, takes stairs without tripping, and wears lacquered plates that turn a kitchen knife into a bad joke.", '2a': "First rule: lose the open street.", '2b': "You aren't outrunning disciplined footwork on a wide road, and you definitely aren't winning a sword fight against something that doesn't feel lactic acid.", '2c': "Duck into a side alley, a cramped stairwell, anywhere a long blade catches on pipes and low ceilings.", '2d': "Reach wins in a courtyard. Clutter wins in a hallway.", '3a': "Second: don't trust shoji screens or thin sliding doors.", '3b': "Great for airflow. Useless against a shoulder check.", '3c': "Put heavy furniture behind a real frame, or keep moving upward.", '3d': "Armor is loud and heavy on narrow concrete steps. Listen before you turn a corner.", '3e': "Bamboo cords, iron plates, and wet sandals give away an ambush long before a groan does.", '4a': "Third: skip the museum katana.", '4b': "You'll chip the edge on a helmet rim, or get it stuck, and spend five fatal seconds yanking it free.", '4c': "Raid a home center instead.", '4d': "A heavy crowbar hooks under a chin guard and pries a helmet loose.", '4e': "A fiberglass sledgehammer sends shock straight through lacquered wood without getting stuck.", '4f': "Wrap your forearms in thick magazines and duct tape. Not to stop a clean cut. Just to survive a sloppy grab.", '5a': "Fourth: watch the rain.", '5b': "Traditional lacing soaks up water, swells, and drags them down, while slick temple stone wrecks their footing.", '5c': "Use slopes, wet tile, and bottlenecks.", '5d': "Never fight three abreast.", '6a': "Last thing: head for high concrete, not a scenic wooden shrine.", '6b': "Shrines burn, rot, and have four exits you can't watch at once.", '6c': "A mid-rise rooftop with one steel door buys you sleep.", '6d': "And if you hear a conch shell down the block...", '6e': "don't peek.", '6f': "They didn't forget how to flank." };
  Object.entries(NAR).forEach(([k, v]) => cap(k, v));

  /* ---------- scenery ---------- */
  function street(p, o = {}) {
    sky3(p, [[0, '#07060e'], [.6, '#1c1430'], [1, '#3a1c2a']]); stars(p, 30, 500);
    html(p, `<circle cx="720" cy="260" r="56" fill="#e9e4d4" opacity=".9"/>`);
    const cols = ['#3a2a2a', '#2e2a36', '#3a3226', '#2a3036', '#36262e'];
    let s = '';
    for (let i = 0; i < 5; i++) { const x = -40 + i * 200, h = 520 + (i % 2) * 80, c = cols[i];
      s += `<rect x="${x}" y="${1180 - h}" width="196" height="${h}" fill="${c}" stroke="#0a0a0e" stroke-width="5"/><rect x="${x + 14}" y="${1180 - h + 40}" width="70" height="60" fill="#151520"/><rect x="${x + 110}" y="${1180 - h + 40}" width="70" height="60" fill="#e8c46a" opacity="${i % 2 ? .1 : .55}"/>
        <rect x="${x + 8}" y="1000" width="180" height="22" fill="#111"/>${[0, 1, 2, 3].map(k => `<rect x="${x + 14 + k * 44}" y="1022" width="38" height="70" fill="${['#2a3a6a', '#6a1c1c', '#2a3a6a', '#1c4a3a'][(i + k) % 4]}" opacity=".9"/>`).join('')}
        <rect x="${x + 70}" y="${1180 - h - 70}" width="40" height="110" rx="6" fill="#d8d0c0" stroke="#111" stroke-width="3"/><path d="M${x + 80} ${1180 - h - 50} h20 M${x + 80} ${1180 - h - 30} h20 M${x + 90} ${1180 - h - 60} v60" stroke="#6a1c1c" stroke-width="5"/>`; }
    html(p, s);
    for (let i = 0; i < 6; i++) { const x = 60 + i * 160; html(p, `<path d="M${x} 940 v24" stroke="#111" stroke-width="2"/><ellipse cx="${x}" cy="990" rx="24" ry="30" fill="#d8423a"/><path d="M${x - 24} 980 h48 M${x - 22} 1000 h44" stroke="#8a1c1c" stroke-width="3"/>`); glowDot(p, x, 990, 70, '#ff7a4a', .35); }
    html(p, `<path d="M-20 940 Q450 990 920 940" stroke="#0a0a0e" stroke-width="4" fill="none"/>`);
    html(p, `<rect y="1180" width="900" height="420" fill="#262230"/><path d="M0 1180 H900" stroke="#3a3446" stroke-width="10"/>${o.lines === false ? '' : '<path d="M0 1400 H900" stroke="#5a5466" stroke-width="7" stroke-dasharray="70 50"/>'}`);
  }
  const red = (p, x, y, s, t) => { const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g class="x" opacity="0"><path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke="#ef4444" stroke-width="26" stroke-linecap="round"/></g></g>`).firstChild.firstChild; tl.fromTo(g, { opacity: 0, scale: 1.6, transformOrigin: '50% 50%' }, { opacity: .92, scale: 1, duration: .25, ease: 'back.out(2)', immediateRender: false }, t); return g; };
  const chk = (p, x, y, s, t) => { const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><g opacity="0"><path d="M-80 0 L-24 56 L86 -70" stroke="#22c55e" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).firstChild.firstChild; tl.fromTo(g, { opacity: 0, scale: 1.6, transformOrigin: '50% 50%' }, { opacity: .95, scale: 1, duration: .25, ease: 'back.out(2)', immediateRender: false }, t); return g; };
  function rain(p, t0, t1) { const g = html(p, ''); let s = ''; for (let i = 0; i < 90; i++) s += `<line x1="${rnd(-100, 1000)}" y1="${rnd(-200, 1600)}" x2="${0}" y2="0" stroke="#9fb4d8" stroke-width="2.5" opacity=".5"/>`;
    g.innerHTML = [...Array(90)].map(() => { const x = rnd(-100, 1000), y = rnd(-1700, 0); return `<line x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 60}" stroke="#a9bde0" stroke-width="3" opacity=".55"/>`; }).join('');
    const n = Math.floor((t1 - t0) / .5); tl.fromTo(g, { y: 0 }, { y: 1700, duration: .5, ease: 'none', repeat: n - 1, immediateRender: false }, t0); return g; }

  /* ============ 1 — THEY KEEP FORMATION ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S);
    const w = html(sc, ''); street(w);
    const tt = html(w, `<g opacity="0"><rect x="40" y="300" width="820" height="300" rx="30" fill="#0c0a10" opacity=".9" stroke="#e0b040" stroke-width="6"/><text x="450" y="420" text-anchor="middle" class="bang" font-size="110" fill="#e0b040">SAMURAI ZOMBIES</text><text x="450" y="530" text-anchor="middle" class="bang" font-size="72" fill="#fff">SURVIVAL RULES</text></g>`).firstChild;
    tl.fromTo(tt, { opacity: 0, scale: .8, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(2)', immediateRender: false }, S + .1).to(tt, { opacity: 0, duration: .4 }, L('1b') - .3);
    // regular zombie shuffles
    const z = mk('zA', w, 1000, 1330, { scale: 1.3, dir: -1 });
    tl.to(z.pos, { x: 640, duration: D('1b') + 1.2, ease: 'none' }, L('1b') - .3); walk(z, L('1b') - .3, D('1b') + 1.2, .45, 14);
    tl.fromTo(z.root, { rotation: -6 }, { rotation: 6, duration: .45, yoyo: true, repeat: 3, transformOrigin: '50% 100%', immediateRender: false }, L('1b') - .3);
    const lab = html(w, `<g opacity="0"><text x="640" y="900" text-anchor="middle" class="bang" font-size="56" fill="#9fd68a" stroke="#000" stroke-width="10" paint-order="stroke">SHUFFLE...</text></g>`).firstChild;
    tl.to(lab, { opacity: 1, duration: .2 }, L('1b')).to(lab, { opacity: 0, duration: .2 }, L('1c'));
    tl.to(z.pos, { opacity: 0, duration: .3 }, L('1c') - .1);
    // the samurai line marches in, perfectly in step
    const line = [0, 1, 2].map(i => sam(w, 1100 + i * 150, 1360, { arm: -95 }));
    line.forEach((c, i) => { tl.set(c.pos, { opacity: 0 }, 0).set(c.pos, { opacity: 1 }, L('1c') - .05); tl.to(c.pos, { x: 330 + i * 190, duration: 3.2, ease: 'power1.out' }, L('1c')); march(c, L('1c'), 3.2); });
    // kitchen knife bounces off
    const kn = html(w, `<g opacity="0"><path d="M0 0 L70 -8 L74 0 L70 8Z" fill="#dfe4ec" stroke="#555" stroke-width="2"/><rect x="-40" y="-7" width="42" height="14" rx="5" fill="#3a2a1a"/></g>`).firstChild;
    const kT = L('1c') + D('1c') - 2.6;
    tl.set(kn, { opacity: 1 }, kT).fromTo(kn, { x: -80, y: 1150, rotation: 0 }, { x: 300, y: 1160, duration: .35, ease: 'none', immediateRender: false }, kT)
      .to(kn, { x: 120, y: 1420, rotation: -540, duration: .7, ease: 'power1.in' }, kT + .35).to(kn, { opacity: 0, duration: .2 }, kT + 1.4);
    bang(w, 'TINK!', 330, 1000, kT + .35, { size: 90 }); burst(w, 330, 1160, kT + .35, 10, '#fff2a0', 30, 110);
    const bj = html(w, `<g opacity="0"><text x="450" y="760" text-anchor="middle" class="bang" font-size="70" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">KITCHEN KNIFE = BAD JOKE</text></g>`).firstChild;
    tl.to(bj, { opacity: 1, duration: .2 }, kT + .7).to(bj, { opacity: 0, duration: .3 }, Sn(2) - .3);
  }

  /* ============ 2 — LOSE THE OPEN STREET ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const st = html(sc, ''); street(st);
    header(sc, L('2a'), 'RULE #1', 'LOSE THE OPEN STREET');
    const y1 = you(st, 300, 1380, { dir: 1 });
    const ss = [0, 1, 2].map(i => sam(st, -150 - i * 170, 1380, { dir: 1, arm: -95 }));
    scare(y1, S); run(y1, L('2b'), 6); tl.to(y1.pos, { x: 1050, duration: 6, ease: 'none' }, L('2b'));
    ss.forEach((c, i) => { tl.to(c.pos, { x: 1000 - i * 170, duration: 7.5, ease: 'none' }, L('2b')); march(c, L('2b'), 7.5, .2, 26); });
    const wd = html(st, `<g opacity="0"><text x="450" y="760" text-anchor="middle" class="bang" font-size="66" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">WIDE ROAD = THEIR GAME</text></g>`).firstChild;
    tl.to(wd, { opacity: 1, duration: .2 }, L('2b') + 1.5).to(wd, { opacity: 0, duration: .2 }, L('2c') - .2);
    // the alley: low pipes and clutter
    const al = html(sc, ''); tl.set(al, { opacity: 0 }, 0).set(al, { opacity: 1 }, L('2c') - .15);
    html(al, `<rect width="900" height="1600" fill="#14121a"/><rect x="0" y="0" width="160" height="1600" fill="#24202c"/><rect x="740" y="0" width="160" height="1600" fill="#24202c"/><rect x="160" y="0" width="580" height="1600" fill="#1c1a24"/>
      <rect y="1260" width="900" height="340" fill="#201c26"/><path d="M160 1260 L0 1600 M740 1260 L900 1600" stroke="#2c2834" stroke-width="6"/>
      <rect x="-20" y="860" width="940" height="34" rx="16" fill="#6a6e78" stroke="#2a2c32" stroke-width="5"/><rect x="-20" y="930" width="940" height="22" rx="10" fill="#8a5a3a" stroke="#2a1a10" stroke-width="4"/><rect x="380" y="840" width="40" height="70" fill="#4a4e58"/>
      <rect x="560" y="1120" width="150" height="150" fill="#3a5a8a" stroke="#111" stroke-width="5"/><rect x="580" y="1140" width="110" height="50" fill="#9fd0ff" opacity=".4"/><rect x="190" y="1170" width="120" height="100" fill="#5a4a3a" stroke="#111" stroke-width="5"/><path d="M190 1170 l120 100 M310 1170 l-120 100" stroke="#3a2a1a" stroke-width="5"/>
      <rect x="0" y="600" width="900" height="30" fill="#111"/><path d="M200 630 v60 M450 630 v40 M700 630 v70" stroke="#111" stroke-width="4"/><rect x="430" y="670" width="40" height="30" fill="#ffd27a"/>`);
    glowDot(al, 450, 700, 180, '#ffb84a', .35);
    const y2 = you(al, 520, 1300, { dir: -1, scale: 1.25 });
    const s2 = sam(al, 110, 1310, { dir: 1, arm: -175 });
    scare(y2, L('2c'));
    tl.to(s2.pos, { x: 260, duration: 1.4, ease: 'power1.inOut' }, L('2c') + .6); march(s2, L('2c') + .6, 1.4);
    // overhead swing catches the pipe
    const swT = L('2c') + 2.3;
    tl.to(s2.armR, { rotation: -150, duration: .18, ease: 'power3.in', transformOrigin: TOP }, swT);
    bang(al, 'CLANK!', 330, 820, swT + .18, { size: 100, fill: '#dfe4ec' }); burst(al, 330, 880, swT + .18, 12, '#fff2a0', 30, 120); shake(al, swT + .18, 10, .4);
    tl.fromTo(s2.armR, { rotation: -150 }, { rotation: -146, duration: .06, yoyo: true, repeat: 15, transformOrigin: TOP, immediateRender: false }, swT + .25);
    tl.to(s2.root, { rotation: -6, duration: .5, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, swT + .3);
    run(y2, swT + .6, 1.6); fc(y2, 1, YF * 1.25 / 1.35, swT + .5); tl.to(y2.pos, { x: 1000, duration: 1.6, ease: 'power1.in' }, swT + .6);
    // reach vs clutter cards
    const cards = html(sc, `<g opacity="0"><rect x="40" y="320" width="400" height="230" rx="24" fill="#3a1414" stroke="#ef4444" stroke-width="6"/><text x="240" y="410" text-anchor="middle" class="bang" font-size="54" fill="#fff">COURTYARD</text><text x="240" y="490" text-anchor="middle" class="bang" font-size="56" fill="#ef4444">REACH WINS</text>
      <rect x="460" y="320" width="400" height="230" rx="24" fill="#123a1e" stroke="#22c55e" stroke-width="6"/><text x="660" y="410" text-anchor="middle" class="bang" font-size="54" fill="#fff">HALLWAY</text><text x="660" y="490" text-anchor="middle" class="bang" font-size="56" fill="#22c55e">CLUTTER WINS</text></g>`).firstChild;
    tl.to(cards, { opacity: 1, duration: .3 }, L('2d'));
  }

  /* ============ 3 — SHOJI & STAIRS ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const w = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#2a2018"/><rect y="1240" width="900" height="360" fill="#5a4a2e"/><path d="M0 1300 H900 M0 1380 H900 M0 1480 H900" stroke="#4a3a22" stroke-width="5"/><rect y="1220" width="900" height="24" fill="#3a2a18"/>`);
    const scr = html(w, `<g><rect x="150" y="560" width="600" height="660" fill="#f1e8d0" opacity=".95"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${150 + i * 100} 560 V1220" stroke="#5a3a1e" stroke-width="10"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M150 ${560 + i * 110} H750" stroke="#5a3a1e" stroke-width="8"/>`).join('')}<rect x="150" y="560" width="600" height="660" fill="none" stroke="#3a2410" stroke-width="18"/></g>`).firstChild;
    const silh = html(w, `<g opacity="0"><ellipse cx="450" cy="1000" rx="90" ry="200" fill="#1a0c08" opacity=".7"/><circle cx="450" cy="760" r="70" fill="#1a0c08" opacity=".7"/><path d="M400 700 Q370 620 380 600 Q420 660 450 690 Q480 660 520 600 Q530 620 500 700Z" fill="#1a0c08" opacity=".7"/></g>`).firstChild;
    header(sc, L('3a'), 'RULE #2', "DON'T TRUST SHOJI");
    const yo = you(w, 450, 1440, { dir: 1, scale: 1.3 }); scare(yo, S + .5); fc(yo, -1, YF * 1.3 / 1.35, S);
    tl.to(silh, { opacity: 1, duration: 1.2 }, L('3a') + .5);
    const aw = html(w, `<g opacity="0"><text x="450" y="460" text-anchor="middle" class="bang" font-size="60" fill="#9fd0ff" stroke="#000" stroke-width="10" paint-order="stroke">GREAT FOR AIRFLOW...</text></g>`).firstChild;
    tl.to(aw, { opacity: 1, duration: .2 }, L('3b')).to(aw, { opacity: 0, duration: .2 }, L('3b') + 1.4);
    const bT = L('3b') + 1.5;
    const sh = sam(w, 450, 1240, { dir: -1, arm: -100 }); tl.set(sh.pos, { opacity: 0 }, 0).set(sh.pos, { opacity: 1 }, bT);
    tl.to([scr, silh], { opacity: 0, duration: .05 }, bT);
    for (let i = 0; i < 22; i++) { const pc = html(w, `<rect width="${rnd(30, 70)}" height="${rnd(30, 70)}" fill="#f1e8d0" stroke="#5a3a1e" stroke-width="5" opacity="0"/>`).firstChild;
      tl.fromTo(pc, { x: rnd(200, 700), y: rnd(600, 1150), opacity: 0, rotation: 0 }, { x: '+=' + rnd(-300, 300), y: '+=' + rnd(100, 400), rotation: rnd(-360, 360), opacity: 1, duration: .9, ease: 'power2.out', immediateRender: false }, bT); tl.to(pc, { opacity: 0, duration: .3 }, bT + 1.2); }
    bang(w, 'CRASH!', 450, 520, bT, { size: 120, fill: '#ef4444' }); shake(w, bT, 16, .5);
    tl.to(yo.pos, { x: 700, duration: .4 }, bT + .1);
    // heavy furniture behind a real frame, then upward
    const fT = L('3c');
    const f2 = html(sc, ''); tl.set(f2, { opacity: 0 }, 0).set(f2, { opacity: 1 }, fT - .1);
    html(f2, `<rect width="900" height="1600" fill="#26242c"/><rect y="1260" width="900" height="340" fill="#3a3640"/><rect x="380" y="600" width="300" height="660" fill="#4a4e58" stroke="#1a1c22" stroke-width="22"/><circle cx="640" cy="940" r="14" fill="#c9c9d0"/><text x="530" y="560" text-anchor="middle" class="bang" font-size="44" fill="#9fd0ff">REAL FRAME</text>`);
    const dr = html(f2, `<g transform="translate(0,0)"><g class="dr"><rect x="-150" y="-360" width="300" height="360" rx="8" fill="#6b4420" stroke="#2a180a" stroke-width="8"/><path d="M-130 -260 H130 M-130 -150 H130" stroke="#2a180a" stroke-width="6"/><circle cx="0" cy="-300" r="8" fill="#c9a24a"/><circle cx="0" cy="-200" r="8" fill="#c9a24a"/><circle cx="0" cy="-90" r="8" fill="#c9a24a"/></g></g>`).firstChild.firstChild;
    const yp = you(f2, 120, 1300, { dir: 1, scale: 1.3 }); scare(yp, fT);
    tl.set(yp.armR, { rotation: -80, transformOrigin: TOP }, fT).set(yp.armL, { rotation: -80, transformOrigin: TOP }, fT);
    tl.fromTo(dr, { x: 280, y: 1270 }, { x: 530, y: 1270, duration: 1.6, ease: 'power1.inOut', immediateRender: false }, fT + .3);
    tl.fromTo(yp.pos, { x: 120 }, { x: 360 - 20, duration: 1.6, ease: 'power1.inOut', immediateRender: false }, fT + .3); walk(yp, fT + .3, 1.6, .3, 16);
    const up = html(f2, `<g opacity="0"><path d="M780 900 V560 M720 640 L780 560 L840 640" stroke="#22c55e" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="780" y="980" text-anchor="middle" class="bang" font-size="50" fill="#22c55e">GO UP</text></g>`).firstChild;
    tl.to(up, { opacity: 1, duration: .3 }, fT + 2.2);
    // stairwell: listen at the corner
    const sT = L('3d');
    const f3 = html(sc, ''); tl.set(f3, { opacity: 0 }, 0).set(f3, { opacity: 1 }, sT - .1);
    let steps = ''; for (let i = 0; i < 9; i++) steps += `<rect x="${90 + i * 70}" y="${1500 - i * 70}" width="${900}" height="70" fill="${i % 2 ? '#6a6a72' : '#76767e'}" stroke="#3a3a42" stroke-width="4"/>`;
    html(f3, `<rect width="900" height="1600" fill="#3a3a42"/><rect x="0" y="0" width="340" height="1600" fill="#4a4a54"/>${steps}<path d="M90 1500 L720 870" stroke="#9a9aa2" stroke-width="10"/><rect x="330" y="0" width="22" height="1600" fill="#2a2a32"/>`);
    glowDot(f3, 160, 300, 200, '#cfe0ff', .2);
    const yl = you(f3, 230, 1560, { dir: 1, scale: 1.3 }); scare(yl, sT);
    tl.to(yl.root, { x: 30, rotation: 8, duration: .6, transformOrigin: '50% 100%' }, sT + 1);
    const ear = html(f3, `<g opacity="0"><path d="M300 900 q60 -30 60 30 q0 40 -30 50 q-20 10 -20 40" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M380 880 q30 50 0 100 M410 860 q45 70 0 140" stroke="#ffd23f" stroke-width="8" fill="none"/></g>`).firstChild;
    tl.to(ear, { opacity: 1, duration: .3 }, L('3d') + 2.2);
    const sounds = [['CLACK', 600, 760, '#dfe4ec'], ['RATTLE', 700, 920, '#e0b040'], ['SQUELCH', 560, 1080, '#9fd0ff']];
    sounds.forEach(([t, x, y, c], i) => sfx(f3, t, x, y, L('3e') + .3 + i * 1.4, { size: 64, fill: c, stroke: '#111', hold: 1.4 }));
    const shd = html(f3, `<g opacity="0"><ellipse cx="640" cy="1000" rx="70" ry="180" fill="#000" opacity=".45"/><path d="M600 820 Q580 760 590 740 Q620 790 640 810 Q660 790 690 740 Q700 760 680 820Z" fill="#000" opacity=".45"/></g>`).firstChild;
    tl.to(shd, { opacity: 1, duration: 1.5 }, L('3e') + .5);
  }

  /* ============ 4 — WEAPONS ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const w = html(sc, '');
    html(w, `<rect width="900" height="1600" fill="#1e1a1a"/><rect y="1240" width="900" height="360" fill="#2e2828"/><rect x="190" y="560" width="520" height="520" fill="#9fd0ff" opacity=".12" stroke="#c9d4e0" stroke-width="8"/><rect x="160" y="1080" width="580" height="160" fill="#3a2a20"/><text x="450" y="1180" text-anchor="middle" class="bang" font-size="44" fill="#e0b040">MUSEUM EXHIBIT</text>
      <g transform="translate(450,820) rotate(-20)"><path d="M-220 0 Q60 -16 230 -30 L236 -18 Q60 -4 -220 12Z" fill="#dfe4ec" stroke="#6a7080" stroke-width="3"/><rect x="-310" y="-6" width="90" height="20" rx="6" fill="#1d1d22"/><ellipse cx="-220" cy="4" rx="8" ry="22" fill="#c9a24a"/></g>`);
    header(sc, L('4a'), 'RULE #3', 'SKIP THE MUSEUM KATANA');
    red(w, 450, 820, 1.6, L('4a') + .8);
    // the helmet rim and the stuck blade
    const f2 = html(sc, ''); tl.set(f2, { opacity: 0 }, 0).set(f2, { opacity: 1 }, L('4b') - .1);
    street(f2, { lines: false }); html(f2, '<rect width="900" height="1600" fill="#000" opacity=".35"/>');
    const zs = sam(f2, 600, 1380, { dir: -1, arm: -40 });
    const yk = you(f2, 330, 1380, { dir: 1, hold: '<g><line x1="0" y1="50" x2="0" y2="190" stroke="#dfe4ec" stroke-width="6"/><line x1="0" y1="30" x2="0" y2="56" stroke="#1d1d22" stroke-width="9"/></g>' });
    scare(yk, L('4b'));
    tl.set(yk.armR, { rotation: -170, transformOrigin: TOP }, L('4b')).to(yk.armR, { rotation: -70, duration: .2, ease: 'power3.in', transformOrigin: TOP }, L('4b') + .6);
    bang(f2, 'CHINK!', 560, 900, L('4b') + .8, { size: 96, fill: '#dfe4ec' }); burst(f2, 560, 1060, L('4b') + .8, 12, '#fff2a0', 30, 110);
    // yanking
    const yT = L('4b') + 2.4;
    tl.fromTo(yk.root, { x: 0 }, { x: -14, duration: .12, yoyo: true, repeat: 15, transformOrigin: '50% 100%', immediateRender: false }, yT);
    const tm = html(f2, `<g opacity="0"><circle cx="450" cy="600" r="110" fill="#0c0a10" stroke="#ef4444" stroke-width="10"/></g>`).firstChild;
    tl.to(tm, { opacity: 1, duration: .2 }, yT);
    [5, 4, 3, 2, 1].forEach((n, i) => sfx(f2, String(n), 450, 640, yT + i * .7, { size: 110, fill: '#ef4444', stroke: '#000', hold: .45 }));
    tl.to(tm, { opacity: 0, duration: .2 }, yT + 3.6);
    tl.to(zs.armL, { rotation: -100, duration: .4, transformOrigin: TOP }, yT + 2.8);
    // home center
    const f3 = html(sc, ''); tl.set(f3, { opacity: 0 }, 0).set(f3, { opacity: 1 }, L('4c') - .1);
    html(f3, `<rect width="900" height="1600" fill="#d8dce2"/><rect y="0" width="900" height="300" fill="#f97316"/><text x="450" y="200" text-anchor="middle" class="bang" font-size="120" fill="#fff" stroke="#7a2a06" stroke-width="8" paint-order="stroke">HOME CENTER</text>
      ${[0, 1, 2].map(r => `<rect x="40" y="${420 + r * 300}" width="820" height="20" fill="#2a5aa8"/>` + [0, 1, 2, 3, 4, 5].map(k => `<rect x="${70 + k * 130}" y="${330 + r * 300}" width="100" height="90" rx="6" fill="${['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a3a3a3', '#f97316'][(k + r) % 6]}" stroke="#333" stroke-width="3"/>`).join('')).join('')}<rect y="1300" width="900" height="300" fill="#b8bcc4"/>`);
    const card = (y, t, txt, col, svg) => { const g = html(f3, `<g opacity="0"><rect x="60" y="${y}" width="780" height="300" rx="26" fill="#0c0a10" opacity=".93" stroke="${col}" stroke-width="7"/><g transform="translate(220,${y + 150})">${svg}</g><text x="560" y="${y + 135}" text-anchor="middle" class="bang" font-size="68" fill="${col}">${txt[0]}</text><text x="560" y="${y + 210}" text-anchor="middle" class="bang" font-size="44" fill="#fff">${txt[1]}</text></g>`).firstChild;
      tl.fromTo(g, { opacity: 0, x: -200 }, { opacity: 1, x: 0, duration: .4, ease: 'back.out(1.6)', immediateRender: false }, t); return g; };
    const c1 = card(380, L('4d'), ['CROWBAR', 'HOOK. PRY. HELMET OFF.'], '#ef4444', '<path d="M-110 60 L80 -90 Q110 -110 120 -80 Q124 -66 104 -60" stroke="#c0262a" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-110 60 l-20 10" stroke="#c0262a" stroke-width="22" stroke-linecap="round"/>');
    const c2 = card(720, L('4e'), ['SLEDGEHAMMER', "SHOCK THROUGH. NEVER STUCK."], '#facc15', '<rect x="-12" y="-60" width="24" height="190" rx="10" fill="#facc15" stroke="#333" stroke-width="4" transform="rotate(30)"/><rect x="-80" y="-110" width="120" height="70" rx="10" fill="#4a4e58" stroke="#111" stroke-width="5" transform="rotate(30)"/>');
    const c3 = card(1060, L('4f'), ['ARM WRAPS', 'MAGAZINES + DUCT TAPE'], '#9ca3af', '<rect x="-110" y="-40" width="220" height="80" rx="30" fill="#f2c9a0"/>' + [-80, -40, 0, 40, 80].map(x => `<rect x="${x - 18}" y="-48" width="36" height="96" rx="8" fill="#a8acb4" stroke="#6a6e78" stroke-width="3"/>`).join('') + '<rect x="-60" y="-44" width="40" height="88" fill="#ef4444" opacity=".5"/>');
  }

  /* ============ 5 — RAIN ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const w = html(sc, '');
    sky3(w, [[0, '#0a0e18'], [1, '#2a3448']]);
    html(w, `<g transform="translate(700,640)"><rect x="-140" y="-30" width="280" height="30" fill="#5a1a14"/><rect x="-170" y="-60" width="340" height="34" rx="8" fill="#8a2a1e"/><rect x="-110" y="0" width="26" height="420" fill="#8a2a1e"/><rect x="84" y="0" width="26" height="420" fill="#8a2a1e"/></g>`);
    let st = ''; for (let i = 0; i < 10; i++) st += `<path d="M${-40 + i * 100} ${1640 - i * 60} L${-40 + i * 100} ${1580 - i * 60} L${60 + i * 100} ${1580 - i * 60} L${60 + i * 100} 1600Z" fill="${i % 2 ? '#6a6e78' : '#5c606a'}" stroke="#3a3e48" stroke-width="4"/>`;
    html(w, `<path d="M-40 1600 L-40 1580 L960 1000 L960 1600Z" fill="#545862"/>${st}<path d="M0 1560 L900 1040" stroke="#9fb4d8" stroke-width="5" opacity=".35"/>`);
    header(sc, L('5a'), 'RULE #4', 'WATCH THE RAIN', '#9fd0ff');
    rain(w, S, Sn(6) + 1);
    // a samurai slips on the wet stone
    const s1 = sam(w, 720, 1120, { dir: -1, arm: -100 });
    tl.to(s1.pos, { x: 560, y: 1210, duration: 2.2, ease: 'none' }, L('5b')); march(s1, L('5b'), 2.2, .4, 18);
    [0, 1, 2, 3, 4].forEach(i => { const d = html(w, '<circle r="6" fill="#9fd0ff"/>').firstChild; tl.fromTo(d, { x: 560 + rnd(-30, 30), y: 1080, opacity: 0 }, { y: 1200, opacity: .9, duration: .6, ease: 'power1.in', immediateRender: false }, L('5b') + 2.4 + i * .3); });
    const slT = L('5b') + D('5b') - 2;
    tl.to(s1.root, { rotation: -80, duration: .35, ease: 'power2.in', transformOrigin: '50% 100%' }, slT).to(s1.pos, { x: 360, y: 1330, duration: .8, ease: 'power1.in' }, slT);
    bang(w, 'SPLASH!', 360, 1050, slT + .4, { size: 96, fill: '#9fd0ff' }); burst(w, 380, 1320, slT + .4, 16, '#9fd0ff', 30, 140);
    // three abreast vs bottleneck
    const tri = html(sc, ''); tl.set(tri, { opacity: 0 }, 0).set(tri, { opacity: 1 }, L('5c') - .1);
    html(tri, `<rect width="900" height="1600" fill="#141822"/><rect y="1240" width="900" height="360" fill="#3a3e48"/><rect x="0" y="400" width="300" height="840" fill="#2a2e38"/><rect x="600" y="400" width="300" height="840" fill="#2a2e38"/><path d="M300 400 V1240 M600 400 V1240" stroke="#555a66" stroke-width="8"/><text x="450" y="560" text-anchor="middle" class="bang" font-size="52" fill="#9fd0ff">BOTTLENECK</text>`);
    rain(tri, L('5c') - .1, Sn(6) + 1);
    const ab = [0, 1, 2].map(i => sam(tri, 260 + i * 190, 1440, { dir: -1, arm: -100 }));
    const yb = you(tri, 450, 1000, { dir: -1, scale: .75 });
    tl.set(yb.pos, { opacity: 0 }, 0).set(yb.pos, { opacity: 1 }, L('5c') - .1);
    red(tri, 450, 1300, 1.5, L('5d') + .2);
    const nev = html(tri, `<g opacity="0"><text x="450" y="900" text-anchor="middle" class="bang" font-size="80" fill="#ef4444" stroke="#000" stroke-width="12" paint-order="stroke">NEVER 3 ABREAST</text></g>`).firstChild;
    tl.to(nev, { opacity: 1, duration: .2 }, L('5d') + .2);
  }

  /* ============ 6 — HIGH CONCRETE ============ */
  {
    const S = Sn(6), sc = $('#s6'); sceneIn(6, S);
    const w = html(sc, '');
    sky3(w, [[0, '#06060c'], [1, '#1c1a2c']]); stars(w, 40, 700);
    header(sc, L('6a'), 'LAST RULE', 'HEAD FOR HIGH CONCRETE');
    // left: wooden shrine; right: mid-rise
    html(w, `<rect y="1300" width="900" height="300" fill="#1a1820"/><g transform="translate(220,1300)"><rect x="-150" y="-260" width="300" height="260" fill="#7a4a22" stroke="#2a1608" stroke-width="7"/><path d="M-200 -250 Q0 -370 200 -250 L180 -230 Q0 -330 -180 -230Z" fill="#4a2a12" stroke="#2a1608" stroke-width="7"/><rect x="-40" y="-150" width="80" height="150" fill="#1a0e06"/><rect x="-140" y="-120" width="50" height="60" fill="#1a0e06"/><rect x="90" y="-120" width="50" height="60" fill="#1a0e06"/></g>
      <g transform="translate(660,1300)"><rect x="-150" y="-760" width="300" height="760" fill="#6a6e78" stroke="#2a2c32" stroke-width="7"/>${[0, 1, 2, 3, 4, 5].map(r => [0, 1, 2].map(c => `<rect x="${-120 + c * 90}" y="${-720 + r * 115}" width="60" height="70" fill="#1c2030"/>`).join('')).join('')}<rect x="-60" y="-840" width="120" height="80" fill="#4a4e58" stroke="#2a2c32" stroke-width="6"/><rect x="-26" y="-830" width="52" height="70" fill="#8a909c" stroke="#2a2c32" stroke-width="4"/></g>`);
    const fl = html(w, '<g opacity="0">' + [-120, -40, 50, 120].map(x => `<path d="M${220 + x} 1080 q-24 -50 0 -100 q24 50 0 100Z" fill="url(#flameG)"/>`).join('') + '</g>').firstChild;
    tl.to(fl, { opacity: 1, duration: .4 }, L('6b')); tl.fromTo(fl, { scaleY: 1, transformOrigin: '50% 100%' }, { scaleY: 1.2, duration: .2, yoyo: true, repeat: 40, immediateRender: false }, L('6b'));
    const ex = html(w, `<g opacity="0" stroke="#ffd23f" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M220 1130 v120 M190 1220 l30 30 30 -30"/><path d="M40 1210 h-30 M30 1190 l-20 20 20 20"/><path d="M400 1210 h30 M410 1190 l20 20 -20 20"/><path d="M220 960 v-60 M190 930 l30 -30 30 30"/></g>`).firstChild;
    tl.to(ex, { opacity: 1, duration: .3 }, L('6b') + 1.6);
    red(w, 220, 1150, 1.3, L('6b') + 2.6); chk(w, 660, 900, 1.2, L('6c'));
    const yr = you(w, 700, 538, { dir: 1, scale: .7 });
    tl.set(yr.pos, { opacity: 0 }, 0).set(yr.pos, { opacity: 1 }, L('6c') + .4);
    tl.set(yr.root, { rotation: -90, transformOrigin: '50% 100%' }, L('6c') + .4);
    sfx(w, 'z z z', 680, 380, L('6c') + .8, { size: 50, fill: '#cfe0ff', stroke: '#000', hold: 2.5 });
    // the conch
    const f2 = html(sc, ''); tl.set(f2, { opacity: 0 }, 0).set(f2, { opacity: 1 }, L('6d') - .1);
    street(f2, { lines: false }); html(f2, '<rect width="900" height="1600" fill="#000" opacity=".55"/>');
    const cn = html(f2, `<g opacity="0"><g transform="translate(450,640)"><path d="M-150 10 Q-120 -80 0 -90 Q90 -92 130 -40 Q150 -10 120 30 Q60 70 -40 60 Q-120 50 -150 10Z" fill="#f1dcc0" stroke="#8a6a4a" stroke-width="6"/><path d="M-150 10 L-200 -6 L-196 20Z" fill="#e8c8a0" stroke="#8a6a4a" stroke-width="5"/><path d="M90 -60 Q60 -10 100 20 M40 -80 Q0 -10 50 50 M-20 -86 Q-60 -10 -10 58" stroke="#c9a07a" stroke-width="7" fill="none"/><circle cx="105" cy="-20" r="10" fill="#c9a07a"/><path d="M120 -60 l20 -22 M130 -40 l26 -14 M126 -8 l28 0" stroke="#f1dcc0" stroke-width="12" stroke-linecap="round"/><text x="0" y="-120" text-anchor="middle" class="bang" font-size="48" fill="#e0b040">WAR CONCH</text></g></g>`).firstChild;
    tl.to(cn, { opacity: 1, duration: .4 }, L('6d'));
    for (let i = 0; i < 4; i++) { const r = html(f2, `<circle cx="600" cy="600" r="40" fill="none" stroke="#e0b040" stroke-width="6"/>`).firstChild; tl.fromTo(r, { scale: .5, opacity: .9, svgOrigin: '600 600' }, { scale: 4, opacity: 0, duration: 1.4, ease: 'power1.out', immediateRender: false }, L('6d') + .3 + i * .45); }
    sfx(f2, 'BWOOOOOO...', 450, 880, L('6d') + .2, { size: 80, fill: '#e0b040', stroke: '#000', hold: 2 });
    const yc = you(f2, 560, 1380, { dir: -1 }); scare(yc, L('6d'));
    html(f2, `<rect x="0" y="700" width="380" height="900" fill="#0e0c14"/>`);
    tl.to(yc.root, { x: -30, rotation: -6, duration: .5, transformOrigin: '50% 100%' }, L('6d') + 1.4).to(yc.root, { x: 0, rotation: 0, duration: .2 }, L('6e') - .1);
    const dp = html(f2, `<g opacity="0"><text x="450" y="1120" text-anchor="middle" class="bang" font-size="120" fill="#ef4444" stroke="#000" stroke-width="14" paint-order="stroke">DON'T PEEK.</text></g>`).firstChild;
    tl.to(dp, { opacity: 1, duration: .15 }, L('6e'));
    tl.to(cn, { opacity: 0, duration: .3 }, L('6f') - .3);
    // flanking silhouettes on both sides
    const fs = [];
    [[-120, 1100], [-160, 1300], [1020, 1100], [1060, 1300]].forEach(([x, y], i) => { const s = sam(f2, x, y, { dir: x < 0 ? 1 : -1, arm: -100, scale: 1.1 }); s.pos.style.filter = 'brightness(.25)'; tl.to(s.pos, { x: x < 0 ? 140 + i * 20 : 760 - (i - 2) * 20, duration: 1.8, ease: 'power2.out' }, L('6f') + i * .12); march(s, L('6f') + i * .12, 1.8); fs.push(s); });
    tl.to(dp, { opacity: 0, duration: .2 }, L('6f') + .2);
    tl.to('#fade', { opacity: 1, duration: .4 }, E('6f') + .8);
    const end = html($('#stage'), `<g opacity="0"><text x="450" y="760" text-anchor="middle" class="bang" font-size="90" fill="#e0b040">STAY HIGH.</text><text x="450" y="870" text-anchor="middle" class="bang" font-size="90" fill="#fff">STAY QUIET.</text></g>`).firstChild;
    tl.to(end, { opacity: 1, duration: .5 }, E('6f') + 1.3);
  }
