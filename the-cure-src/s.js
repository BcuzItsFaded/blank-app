  /* ===================== NO ONE SLEEPS HERE — THE CURE ===================== */
  const SCAR = '<path d="M12 -24 L28 14" stroke="#b05a5a" stroke-width="4" stroke-linecap="round"/><path d="M14 -16 l6 -2 M18 -6 l6 -2 M22 4 l6 -2" stroke="#b05a5a" stroke-width="2"/><path d="M-30 18 q10 6 20 0 M10 18 q10 6 20 0" stroke="#9a7a6a" stroke-width="2.5" fill="none" opacity=".7"/>';
  const BUN = hairP('#2a1a14', '<circle cx="0" cy="-58" r="18" fill="#2a1a14"/><path d="M-44 -4 q-6 20 2 34" stroke="#2a1a14" stroke-width="8" fill="none"/>');
  CAST.elena = person('#e8c4a4', '#aeb8c4', '#2a2e38', '#1a1c22', BUN, { face: SCAR, bx: '<path d="M-29 -100 H29" stroke="#3ab0ff" stroke-width="5"/><rect x="-29" y="-66" width="58" height="8" fill="#3a4250"/><circle cx="14" cy="-88" r="6" fill="#3ab0ff"/>' });
  CAST.elenaB = { ...CAST.elena, bodyExtra: CAST.elena.bodyExtra + '<path d="M18 -108 q8 20 0 40" stroke="#a8101a" stroke-width="10"/>', face: SCAR + '<path d="M-4 12 q-2 10 2 16" stroke="#a8101a" stroke-width="4" fill="none"/>' };
  const MESSY = hairP('#5a3a22', '<path d="M-40 -30 l-10 -10 8 0 M40 -30 l10 -10 -8 0 M-10 -52 l-4 -14 8 6 M10 -52 l6 -12 2 10" stroke="#5a3a22" stroke-width="6" fill="none"/>');
  CAST.kid = person('#e0b898', '#7a6a50', '#4a3a2a', '#2a1a10', MESSY, { face: '<circle cx="-28" cy="20" r="6" fill="#8a6a50" opacity=".4"/><path d="M20 -18 q6 4 10 0" stroke="#8a6a50" stroke-width="3" fill="none" opacity=".5"/>', bx: '<rect x="-20" y="-96" width="16" height="14" fill="#5a4a34"/><rect x="6" y="-74" width="14" height="12" fill="#8a7a5a"/><path d="M-29 -46 l6 6 6 -6 6 6 6 -6 6 6 6 -6 6 6 6 -6" stroke="#7a6a50" stroke-width="4" fill="none"/>' });
  const BILE = '<path d="M-6 40 q-4 26 2 52 M6 42 q4 18 0 34" stroke="#14101e" stroke-width="7" fill="none" stroke-linecap="round"/>';
  CAST.kidZ = person('#a8b4a0', '#6a5a44', '#3a2e22', '#2a1a10', MESSY, { eyes: ZEYES, noBrows: true, face: BILE + '<path d="M-30 -10 q8 -6 14 0 M16 -10 q8 -6 14 0" stroke="#5a6a5a" stroke-width="3" fill="none"/><path d="M-36 -20 q10 14 4 30 M30 -24 q-8 12 -2 28" stroke="#14101e" stroke-width="2.5" fill="none" opacity=".7"/>',
    mouth: '<g class="mS"><path d="M-18 16 Q0 66 18 16Z" fill="#14101e"/><path d="M-14 18 l4 8 4 -8 4 8 4 -8 4 8" stroke="#e8e0c8" stroke-width="2.5" fill="none"/><path d="M-10 52 l4 -8 4 8 4 -8" stroke="#e8e0c8" stroke-width="2" fill="none"/></g>', mO: { cx: 0, cy: 40, rx: 18, ry: 26 }, bx: CAST.kid.bodyExtra + '<path d="M-20 -110 q-6 30 0 60" stroke="#14101e" stroke-width="6" fill="none"/>' });
  CAST.mom = person('#dcb08a', '#6a3a3a', '#4a3a3a', '#2a1a10', BONNET, { bx: '<path d="M-29 -80 h58" stroke="#e8e0d0" stroke-width="10"/><path d="M-29 -60 L-36 -40 H36 L29 -60Z" fill="#e8e0d0"/>' });
  CAST.momZ = { ...CAST.mom, skin: '#a8b4a0', eyesSVG: ZEYES, noBrows: true, face: BILE + '<path d="M-20 34 q20 30 40 0" fill="#a8101a"/>', mouth: CAST.kidZ.mouth, mO: CAST.kidZ.mO };
  CAST.farmer = person('#d8a880', '#6a5a3a', '#3a3a2a', '#2a1a10', hairP('#4a2a1a', '<path d="M-60 -30 Q0 -80 60 -30 Q0 -50 -60 -30Z" fill="#6a5030"/>'), { bx: '<path d="M-18 -112 V-44 M18 -112 V-44" stroke="#3a2a1a" stroke-width="6"/>', face: '<path d="M-30 26 Q0 50 30 26 Q0 38 -30 26Z" fill="#4a2a1a"/>' });
  const VIAL = '<g transform="translate(0,56) rotate(10)"><rect x="-7" y="-26" width="14" height="40" rx="5" fill="#bfffb0" stroke="#e8ffe0" stroke-width="2" opacity=".95"/><rect x="-8" y="-32" width="16" height="9" rx="2" fill="#3a4250"/><rect x="-6" y="-6" width="12" height="18" rx="4" fill="#58e06a"/></g>';
  const FORK = '<g transform="translate(0,40) rotate(110)"><rect x="-4" y="-220" width="8" height="300" fill="#6a4a2a"/><path d="M-24 -220 V-280 M0 -220 V-290 M24 -220 V-280 M-24 -220 H24" stroke="#8a949c" stroke-width="6" fill="none" stroke-linecap="round"/></g>';
  const flapC = (c, t0, t1, r = .12) => { const n = Math.max(1, Math.round((t1 - t0) / r)); tl.set(c.mS, { opacity: 0 }, t0); tl.fromTo(c.mO, { opacity: 0 }, { opacity: 1, duration: r, repeat: n, yoyo: true, ease: 'steps(1)', immediateRender: false }, t0); tl.set(c.mO, { opacity: 0 }, t0 + (n + 1) * r); tl.set(c.mS, { opacity: 1 }, t0 + (n + 1) * r); };
  const armTo = (c, side, ang, t, d = .25, hold) => { tl.to(c[side], { rotation: ang, duration: d, ease: 'back.out(2)', transformOrigin: TOP }, t); if (hold) tl.to(c[side], { rotation: 0, duration: .3, transformOrigin: TOP }, t + hold); };
  const breathe = (c, t0, t1, a = -5) => tl.fromTo(c.bob, { y: 0 }, { y: a, duration: 1, yoyo: true, repeat: Math.max(1, Math.round((t1 - t0))), ease: 'sine.inOut', immediateRender: false }, t0);
  const capC = (ov, k, y = 190, col = '#f2efe8') => { const txt = TM.t[k]; const sents = txt.match(/[^.?!]+[.?!”"]*\s*/g) || [txt]; let parts = []; sents.forEach(se => { se = se.trim(); if (!se) return; const last = parts[parts.length - 1]; if (last && (last + ' ' + se).length <= 50) parts[parts.length - 1] = last + ' ' + se; else parts.push(se); }); parts = parts.flatMap(pt => { if (pt.length <= 62) return [pt]; const w = pt.split(' '); let best = 1, bd = 1e9, run = 0; for (let i = 0; i < w.length - 1; i++) { run += w[i].length + 1; const d = Math.abs(run - pt.length / 2) - (/[,;:]$/.test(w[i]) ? 8 : 0); if (d < bd) { bd = d; best = i + 1; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; }); const tot = parts.join(' ').length; let t = L(k); parts.forEach(pt => { const d = D(k) * pt.length / tot; const lines = []; let c2 = ''; pt.split(' ').forEach(w => { const n = (c2 + ' ' + w).trim(); if (n.length > 26 && c2) { lines.push(c2); c2 = w; } else c2 = n; }); lines.push(c2); const g = html(ov, `<g opacity="0">${lines.map((l, i) => `<text x="450" y="${y + i * 56}" text-anchor="middle" class="bang" font-size="46" fill="${col}" stroke="#000" stroke-width="8" paint-order="stroke" letter-spacing="1">${esc(l)}</text>`).join('')}</g>`).firstChild; tl.to(g, { opacity: 1, duration: .12 }, t).to(g, { opacity: 0, duration: .12 }, t + d - .05); t += d; }); };
  const shotC = (sc, t0, t1) => { const g = html(sc, '<g opacity="0"></g>').firstChild; tl.set(g, { opacity: 1 }, t0); if (t1) tl.set(g, { opacity: 0 }, t1); return html(g, ''); };
  const redF = (p, t, a = .6, col = '#a8101a') => { const f = html(p, `<rect width="900" height="1600" fill="${col}" opacity="0"/>`).firstChild; tl.fromTo(f, { opacity: a }, { opacity: 0, duration: .5, immediateRender: false }, t); };
  const pod = (p, x, y, s) => { const g = html(p, `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="10" rx="190" ry="26" fill="#000" opacity=".4"/><path d="M-140 0 V-380 Q-140 -520 0 -520 Q140 -520 140 -380 V0Z" fill="#9aa4b0" stroke="#2a2e38" stroke-width="10"/><path d="M-110 -40 V-360 Q-110 -480 0 -480 Q110 -480 110 -360 V-40Z" fill="#0e1a24"/><g class="door"><path d="M-110 -40 V-360 Q-110 -480 0 -480 Q110 -480 110 -360 V-40Z" fill="#7fd1ff" opacity=".35" stroke="#c9d2dc" stroke-width="6"/></g><rect x="-150" y="-30" width="300" height="30" fill="#5a6470" stroke="#2a2e38" stroke-width="6"/><circle class="lt" cx="-100" cy="-500" r="12" fill="#3ab0ff"/><circle class="lt" cx="100" cy="-500" r="12" fill="#3ab0ff"/></g>`).firstChild; return { g, door: g.querySelector('.door') }; };
  const smokeC = (p, x, y, t, n = 10) => { for (let i = 0; i < n; i++) { const e = html(p, `<circle r="${rnd(40, 90).toFixed(0)}" fill="#c8ccd0" opacity="0"/>`).firstChild; tl.set(e, { x, y }, 0); tl.fromTo(e, { x, y, opacity: .5, scale: .3 }, { x: x + rnd(-260, 260), y: y - rnd(100, 400), opacity: 0, scale: 1.6, duration: rnd(2, 3.5), ease: 'power1.out', immediateRender: false }, t + i * .12); } };
  const alley = (w, id) => { html(w, `<defs>${GL(id, '#d89a6a', '#3a2a2a')}</defs><rect width="900" height="1600" fill="url(#${id})"/>
    <path d="M0 0 H260 V1300 H0Z" fill="#3a2a22"/><path d="M640 0 H900 V1300 H640Z" fill="#33241e"/>${[0, 1, 2, 3].map(i => `<rect x="${i % 2 ? 650 : 20}" y="${200 + i * 260}" width="${i % 2 ? 230 : 220}" height="16" fill="#1a120e"/><rect x="${i % 2 ? 700 : 70}" y="${260 + i * 260}" width="90" height="120" fill="#e8a860" opacity=".25"/>`).join('')}
    <path d="M0 140 L260 220 M900 100 L640 200" stroke="#1a120e" stroke-width="22"/><rect y="1290" width="900" height="310" fill="#2a2420"/>${Array.from({ length: 30 }, (_, i) => `<ellipse cx="${(i % 10) * 95 + (Math.floor(i / 10) % 2) * 45}" cy="${1320 + Math.floor(i / 10) * 90}" rx="40" ry="18" fill="#3a332c"/>`).join('')}`); };

  /* ============ 1 — THE LAB, 2089 ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S); const ov = html(sc, '');
    const w = shotC(sc, 0, L('1c') + D('1c') * .3);
    html(w, `<defs>${GL('cl1', '#0e1a2a', '#04070c')}</defs><rect width="900" height="1600" fill="url(#cl1)"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 115}" y="0" width="110" height="1280" fill="#122236" opacity=".5"/><path d="M${i * 115 + 10} 0 V1280" stroke="#1a3a5a" stroke-width="2"/>`).join('')}<rect y="1280" width="900" height="320" fill="#0a1018"/><path d="M0 1280 H900" stroke="#3ab0ff" stroke-width="4" opacity=".6"/>`);
    const mon = html(w, `<g><rect x="80" y="420" width="360" height="250" rx="12" fill="#06121c" stroke="#3a5a7a" stroke-width="8"/><text x="260" y="500" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="34" fill="#ff4a4a">OUTBREAK: 2089</text><text class="tg" x="260" y="560" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="34" fill="#58e06a">TARGET: 2029</text><text x="260" y="620" text-anchor="middle" font-family="monospace" font-size="24" fill="#3ab0ff">POPULATION: 0.3%</text></g>`).firstChild;
    tl.fromTo(mon.querySelector('.tg'), { opacity: 1 }, { opacity: .3, duration: .4, yoyo: true, repeat: 20, ease: 'steps(1)', immediateRender: false }, 0);
    const pd = pod(w, 660, 1300, 1.0); tl.fromTo(pd.g.querySelectorAll('.lt'), { opacity: .3 }, { opacity: 1, duration: .5, yoyo: true, repeat: 30, immediateRender: false }, 0);
    const el = mk('elena', w, 300, 1330, { scale: 1.7, hold: VIAL }); blinks([el], 0, L('1d')); breathe(el, 0, L('1d')); tl.fromTo(el.pos, { x: -150 }, { x: 300, duration: 2.2, ease: 'power1.out', immediateRender: false }, .3); walk(el, .3, 2.2);
    tl.fromTo(el.armR, { rotation: -30 }, { rotation: -36, duration: .06, yoyo: true, repeat: 60, transformOrigin: TOP, immediateRender: false }, 3);
    const ttl = html(ov, `<g opacity="0"><text x="450" y="840" text-anchor="middle" class="bang" font-size="46" fill="#f2efe8" stroke="#000" stroke-width="8" paint-order="stroke" letter-spacing="6">NO ONE SLEEPS HERE</text><text x="450" y="980" text-anchor="middle" class="bang" font-size="170" fill="#58e06a" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="8">THE CURE</text></g>`).firstChild; tl.to(ttl, { opacity: 1, duration: .4 }, .2).to(ttl, { opacity: 0, duration: .4 }, L('1b') - .3);
    flapC(el, L('1b'), E('1b')); zoomN(w, L('1b'), D('1b') + 1, 1.0, 1.35, 300, 1050, 'sine.inOut');
    // injection close-up
    const t2 = L('1c') + D('1c') * .3, t3 = L('1d');
    const iw = shotC(sc, t2, t3); html(iw, '<rect width="900" height="1600" fill="#06101a"/><circle cx="450" cy="800" r="520" fill="#3ab0ff" opacity=".06"/>');
    const ac = armCU(iw, 380, 780, 1.05); zoomN(iw, t2, t3 - t2, 1.0, 1.15, 450, 780, 'sine.inOut');
    ac.querySelectorAll('.v').forEach(v => v.setAttribute('stroke', '#58e06a')); veinsGrow(ac, t2 + 1.2, 2.2, .2);
    const syr = html(iw, `<g><g transform="translate(560,560) rotate(-40)"><rect x="-14" y="-190" width="28" height="170" rx="6" fill="#e8f4ff" stroke="#9aa4b0" stroke-width="4"/><rect x="-10" y="-120" width="20" height="96" fill="#58e06a" class="liq"/><rect x="-24" y="-200" width="48" height="12" fill="#9aa4b0"/><rect x="-3" y="-20" width="6" height="60" fill="#c9d2dc"/></g></g>`).firstChild;
    tl.fromTo(syr, { x: 120, y: -120 }, { x: 0, y: 0, duration: .5, ease: 'power2.in', immediateRender: false }, t2 + .2); tl.fromTo(syr.querySelector('.liq'), { scaleY: 1 }, { scaleY: .05, svgOrigin: '0 -24', duration: 1.4, immediateRender: false }, t2 + .8);
    const al = html(iw, `<g opacity="0"><rect width="900" height="1600" fill="#ff1a1a" opacity=".25"/><rect x="90" y="1180" width="720" height="170" rx="14" fill="#1a0606" stroke="#ff3a3a" stroke-width="6"/><text x="450" y="1250" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="38" fill="#ff5a5a">CARRIER STATE:</text><text x="450" y="1310" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="38" fill="#ff5a5a">ASYMPTOMATIC</text></g>`).firstChild;
    tl.to(al, { keyframes: { opacity: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1] }, duration: t3 - (L('1c') + D('1c') * .62), ease: 'none' }, L('1c') + D('1c') * .62);
    // crush alarm, seal, white light
    const w2 = shotC(sc, t3, Sn(2)); html(w2, `<defs>${GL('cl2', '#1a0a0e', '#04070c')}</defs><rect width="900" height="1600" fill="url(#cl2)"/><rect y="1280" width="900" height="320" fill="#0a1018"/>`);
    const bx = html(w2, '<g><rect x="80" y="760" width="200" height="140" rx="12" fill="#3a1010" stroke="#ff3a3a" stroke-width="6"/><circle class="bulb" cx="180" cy="830" r="44" fill="#ff3a3a"/></g>').firstChild;
    const pd2 = pod(w2, 600, 1300, 1.05); const el2 = mk('elena', w2, 300, 1330, { scale: 1.7 }); scare(el2, t3); blinks([el2], t3, Sn(2));
    armTo(el2, 'armL', -150, t3 + .1, .15); armTo(el2, 'armL', -40, t3 + .35, .1); burst(w2, 180, 830, t3 + .4, 22, '#ff8a3a'); shake(w2, t3 + .4, 16, .4); tl.set(bx.querySelector('.bulb'), { fill: '#2a0a0a' }, t3 + .4);
    calm(el2, t3 + 1.0); tl.to(el2.pos, { x: 600, duration: .9, ease: 'power1.inOut' }, t3 + 1.1); walk(el2, t3 + 1.1, .9); tl.to(el2.pos, { opacity: 0, duration: .2 }, t3 + 2.0);
    tl.fromTo(pd2.door, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, t3 + 2.1); tl.set(pd2.door, { opacity: 0 }, 0);
    const wl = html(w2, '<rect width="900" height="1600" fill="#fff" opacity="0"/>').firstChild; tl.to(wl, { opacity: 1, duration: .5, ease: 'power2.in' }, Sn(2) - .7);
    capC(ov, '1a'); capC(ov, '1b', 190, '#bfffb0'); capC(ov, '1c'); capC(ov, '1d'); vig(ov, .85); sc.appendChild(ov);
  }

  /* ============ 2 — LONDON, 1665 ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S); const ov = html(sc, '');
    const w = shotC(sc, S, L('2e')); alley(w, 'al1');
    const wf = html(w, '<rect width="900" height="1600" fill="#fff" opacity="0"/>').firstChild; tl.fromTo(wf, { opacity: 1 }, { opacity: 0, duration: 1.2, immediateRender: false }, S);
    const pd = pod(w, 640, 1310, .72); smokeC(w, 640, 1200, S + .2, 12); fog(w, S, 30, 1200, 6, .14);
    const yr = html(ov, `<g opacity="0"><text x="450" y="520" text-anchor="middle" class="bang" font-size="90" fill="#f2efe8" stroke="#000" stroke-width="10" paint-order="stroke" letter-spacing="6">LONDON · 1665</text></g>`).firstChild; tl.to(yr, { opacity: 1, duration: .3 }, L('2a') + D('2a') * .6).to(yr, { opacity: 0, duration: .3 }, L('2b') - .2);
    const el = mk('elenaB', w, 520, 1340, { scale: 1.55, dir: -1, hold: VIAL }); scare(el, S); blinks([el], S, L('2e')); tl.fromTo(el.root, { rotation: -70 }, { rotation: 0, duration: 1.6, ease: 'power2.out', svgOrigin: '0 0', immediateRender: false }, S + 2.4); tl.fromTo(el.pos, { x: 640 }, { x: 520, duration: 1.6, immediateRender: false }, S + 2.4); calm(el, S + 5); breathe(el, S + 4, L('2e'), -8);
    drops(w, 500, 1095, S + 4.5, 5, .2);
    const kd = mk('kid', w, -120, 1350, { scale: 1.1 }); blinks([kd], S, L('2e')); tl.to(kd.pos, { x: 250, duration: 1.6, ease: 'power1.out' }, L('2b') - 2.2); walk(kd, L('2b') - 2.2, 1.6, .2); breathe(kd, L('2b'), L('2e'));
    flapC(kd, L('2b'), E('2b')); flapC(el, L('2c'), E('2c')); armTo(el, 'armR', -110, L('2c') + .3, .3);
    tl.fromTo(el.armR, { rotation: -110 }, { rotation: -100, duration: .06, yoyo: true, repeat: 30, transformOrigin: TOP, immediateRender: false }, L('2d') + .2);
    const tt = L('2d') + 1.5; scare(el, tt); tl.to(el.root, { rotation: 18, duration: .3, svgOrigin: '0 0', ease: 'power2.in' }, tt); tl.to(el.pos, { x: 430, duration: .3 }, tt);
    const gv = el.pos.querySelector('.armR g g') || null; tl.set(el.armR.querySelector('g[transform*="translate(0,56)"]'), { opacity: 0 }, tt + .35);
    for (let i = 0; i < 12; i++) { const s2 = html(w, `<path d="M0 -8 L6 0 L0 10 L-5 0Z" fill="#dfffe0" opacity="0"/>`).firstChild; tl.set(s2, { x: 470, y: 1300 }, 0); tl.fromTo(s2, { x: 470, y: 1300, opacity: 1 }, { x: 470 + rnd(-200, 200), y: 1300 - rnd(0, 160) + 100, rotation: rnd(-300, 300), opacity: 0, duration: .7, ease: 'power2.out', immediateRender: false }, tt + .35); }
    burst(w, 470, 1300, tt + .35, 14, '#bfffb0'); drops(w, 480, 1220, tt + .8, 10, .5); splat(w, 470, 1340, tt + .9, .5);
    tl.to(kd.pos, { x: 360, duration: .4 }, tt + 1.4); armTo(kd, 'armR', -80, tt + 1.6, .2, 3); drops(w, 400, 1190, tt + 2.0, 6, .3);
    zoomN(w, L('2d'), D('2d'), 1.0, 1.25, 430, 1200, 'sine.inOut');
    // thumb close-up
    const cw = shotC(sc, L('2e'), L('2f')); alley(cw, 'al2'); html(cw, '<rect width="900" height="1600" fill="#000" opacity=".35"/>');
    const kc = mk('kid', cw, 450, 1700, { scale: 3.4 }); blinks([kc], L('2e'), L('2f')); const sm = html(kc.armR, '<circle cx="0" cy="50" r="7" fill="#a8101a"/>');
    armTo(kc, 'armR', -168, L('2e') + .4, .5); zoomN(cw, L('2e'), D('2e') + 1, 1.0, 1.12, 450, 900, 'sine.inOut');
    const ew = shotC(sc, L('2f'), Sn(3)); alley(ew, 'al3'); html(ew, '<rect width="900" height="1600" fill="#000" opacity=".4"/>');
    const ec = mk('elenaB', ew, 450, 1750, { scale: 3.3 }); scare(ec, L('2f')); blinks([ec], L('2f'), Sn(3)); flapC(ec, L('2f'), E('2f') + .1, .1); tremble(ec.bob, L('2f'), 2.5, 3);
    capC(ov, '2a'); capC(ov, '2b', 190, '#ffe0b0'); capC(ov, '2c', 190, '#bfffb0'); capC(ov, '2d'); capC(ov, '2e'); capC(ov, '2f', 190, '#bfffb0'); vig(ov, .85); sc.appendChild(ov);
  }

  /* ============ 3 — THE TURN ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S); const ov = html(sc, '');
    const w = shotC(sc, S, Sn(4)); alley(w, 'al4'); html(w, '<rect width="900" height="1600" fill="#1a0006" opacity=".35"/>');
    const k1 = mk('kid', w, 330, 1350, { scale: 1.6 }), k2 = mk('kidZ', w, 330, 1350, { scale: 1.6 }); tl.set(k2.pos, { opacity: 0 }, 0); blinks([k1], S, Sn(4));
    const el = mk('elenaB', w, 640, 1350, { scale: 1.6, dir: -1 }); scare(el, S); blinks([el], S, Sn(4)); tremble(el.bob, S, 3, 2);
    tl.fromTo(k1.root, { rotation: -6 }, { rotation: 6, duration: .07, yoyo: true, repeat: 40, svgOrigin: '0 0', immediateRender: false }, L('3a') + .3); scare(k1, L('3a') + .3);
    const tz = L('3a') + 2.6; tl.set(k2.pos, { opacity: 1 }, tz); tl.set(k1.pos, { opacity: 0 }, tz); redF(w, tz, .5, '#14101e');
    tl.fromTo(k2.root, { rotation: -8 }, { rotation: 8, duration: .09, yoyo: true, repeat: 30, svgOrigin: '0 0', immediateRender: false }, tz);
    for (let i = 0; i < 8; i++) { const b = html(w, `<circle r="${rnd(5, 11).toFixed(0)}" fill="#14101e" opacity="0"/>`).firstChild; tl.set(b, { x: 330, y: 1095 }, 0); tl.fromTo(b, { x: 330, y: 1095, opacity: 1 }, { x: 330 + rnd(-90, 90), y: 1340, opacity: .9, duration: .6, ease: 'power2.in', immediateRender: false }, tz + .3 + i * .2); }
    splat(w, 330, 1350, tz + 1.2, .6, '#14101e');
    const tj = L('3a') + D('3a') * .82; tl.set(k2.mS, { scaleY: 1.6, transformOrigin: '50% 0%' }, tj); shake(w, tj, 10, .3);
    const tb = L('3b') + .2; tl.to(k2.pos, { x: 540, y: 1300, duration: .22, ease: 'power3.in' }, tb); tl.to(k2.root, { rotation: 30, duration: .22, svgOrigin: '0 0' }, tb);
    redF(w, tb + .22, .8); drops(w, 600, 1120, tb + .25, 26, 1.2); splat(w, 760, 900, tb + .3, 1.1); splat(w, 120, 700, tb + .35, .8); burst(w, 600, 1150, tb + .25, 20, '#a8101a'); shake(w, tb + .25, 22, .6);
    tl.to(el.root, { rotation: -20, duration: .3, svgOrigin: '0 0' }, tb + .25);
    zoomN(w, S, Sn(4) - S, 1.0, 1.2, 450, 1150, 'sine.in');
    capC(ov, '3a'); capC(ov, '3b', 190, '#ff6a6a'); vig(ov, .9); sc.appendChild(ov);
  }

  /* ============ 4 — THE STREET ============ */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S); const ov = html(sc, '');
    const w = shotC(sc, S, Sn(5)); html(w, `<defs>${GL('st1', '#e8a070', '#3a2a2a')}</defs><rect width="900" height="1600" fill="url(#st1)"/>`); skyline(w, '#2a1a16', 1050); html(w, `<rect y="1050" width="900" height="550" fill="#3a302a"/>${Array.from({ length: 40 }, (_, i) => `<ellipse cx="${(i % 10) * 95 + (Math.floor(i / 10) % 2) * 45}" cy="${1090 + Math.floor(i / 10) * 120}" rx="40" ry="16" fill="#4a3e34"/>`).join('')}`);
    fog(w, S, 20, 1100, 5, .12);
    const el = mk('elenaB', w, 760, 1330, { scale: 1.3, dir: -1 }); scare(el, S); blinks([el], S, Sn(5)); tl.fromTo(el.pos, { x: 900 }, { x: 760, duration: 1.2, immediateRender: false }, S); walk(el, S, 1.2, .25, 20); armTo(el, 'armL', -60, S + .2); drops(w, 740, 1220, S + .6, 6, .2);
    flapC(el, L('4a'), E('4a')); armTo(el, 'armR', -100, L('4a') + .1, .2, 1.6);
    const kz = mk('kidZ', w, 150, 1360, { scale: 1.1 }); blinks([kz], S, Sn(5)); tl.fromTo(kz.pos, { x: -100 }, { x: 260, duration: 2, ease: 'none', immediateRender: false }, S); walk(kz, S, 2, .3, 18); zArms(kz, S);
    const mo = mk('mom', w, 560, 1350, { scale: 1.3, dir: -1 }), moZ = mk('momZ', w, 330, 1360, { scale: 1.3 }); tl.set(moZ.pos, { opacity: 0 }, 0); blinks([mo], S, Sn(5)); scare(mo, L('4b'));
    tl.to(mo.pos, { x: 360, duration: 1.4, ease: 'power1.in' }, L('4b') + .2); walk(mo, L('4b') + .2, 1.4, .14); armTo(mo, 'armR', -90, L('4b') + 1.4); armTo(mo, 'armL', -90, L('4b') + 1.4);
    const tk = L('4b') + 2.4; tl.to(kz.pos, { x: 330, y: 1230, duration: .2, ease: 'power3.in' }, tk); redF(w, tk + .2, .7); drops(w, 360, 1150, tk + .2, 30, 1.3); splat(w, 420, 1420, tk + .5, 1.1); splat(w, 260, 1460, tk + .7, .7); shake(w, tk + .2, 18, .5);
    tl.to(mo.root, { rotation: -88, duration: .6, ease: 'bounce.out', svgOrigin: '0 0' }, tk + .4); tl.to(kz.pos, { x: 300, y: 1330, duration: .3 }, tk + .6);
    tl.fromTo(kz.bob, { y: 0 }, { y: 6, duration: .15, yoyo: true, repeat: 16, ease: 'none', immediateRender: false }, tk + .9);
    // pitchfork
    const fm = mk('farmer', w, 980, 1350, { scale: 1.4, dir: -1, hold: FORK }); blinks([fm], S, Sn(5)); tl.to(fm.pos, { x: 520, duration: 1.2, ease: 'power2.in' }, L('4c') - .2); walk(fm, L('4c') - .2, 1.2, .14);
    const tf = L('4c') + .8; armTo(fm, 'armR', -70, tf, .15); redF(w, tf + .1, .5); drops(w, 330, 1250, tf + .1, 14, .8); shake(w, tf + .1, 14, .4); scare(fm, tf + .6);
    tl.to(kz.root, { rotation: 75, duration: .3, svgOrigin: '0 0' }, tf + .3);
    tl.to(kz.pos, { x: 440, y: 1260, duration: 2.6, ease: 'steps(8)' }, L('4c') + 2); tl.fromTo(kz.armL, { rotation: -150 }, { rotation: -60, duration: .3, yoyo: true, repeat: 8, transformOrigin: TOP, immediateRender: false }, L('4c') + 2);
    const tbite = L('4c') + D('4c') * .85; redF(w, tbite, .9); drops(w, 500, 1100, tbite, 30, 1.2); splat(w, 620, 860, tbite + .1, 1.2); burst(w, 500, 1120, tbite, 22, '#a8101a'); shake(w, tbite, 24, .6); tl.to(fm.root, { rotation: 40, duration: .4, svgOrigin: '0 0' }, tbite + .2);
    zoomN(w, S, Sn(5) - S, 1.0, 1.15, 450, 1200, 'sine.inOut');
    capC(ov, '4a', 190, '#bfffb0'); capC(ov, '4b'); capC(ov, '4c'); vig(ov, .88); sc.appendChild(ov);
  }

  /* ============ 5 — THE POD ============ */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S); const ov = html(sc, '');
    const w = shotC(sc, S, L('5b')); alley(w, 'al5'); html(w, '<rect width="900" height="1600" fill="#1a0006" opacity=".3"/>');
    const pd = pod(w, 600, 1310, .8); tl.set(pd.door, { opacity: 1 }, 0); const el = mk('elenaB', w, 100, 1340, { scale: 1.5 }); scare(el, S); blinks([el], S, L('5b'));
    tl.to(el.pos, { x: 430, duration: 1.4, ease: 'power1.in' }, S + .1); walk(el, S + .1, 1.4, .11); armTo(el, 'armR', -90, L('5a') + 1.4);
    for (let i = 0; i < 6; i++) { tl.to(el.armR, { rotation: -70, duration: .12, yoyo: true, repeat: 1, transformOrigin: TOP }, L('5a') + 1.6 + i * .35); } shake(pd.g, L('5a') + 1.6, 6, 2.2);
    const lk = html(w, '<g opacity="0"><text x="600" y="900" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="40" fill="#ff5a5a" stroke="#000" stroke-width="6" paint-order="stroke">LOCKED</text></g>').firstChild; tl.to(lk, { keyframes: { opacity: [0, 1, 0, 1, 0, 1] }, duration: 1.8, ease: 'none' }, L('5a') + 1.8);
    for (let i = 0; i < 3; i++) { const z = mk(['kidZ', 'momZ', 'kidZ'][i], w, -150 - i * 120, 1350 + i * 10, { scale: 1.1 + i * .1 }); zArms(z, S); tl.to(z.pos, { x: 120 - i * 90, duration: 3, ease: 'none' }, L('5a') + 1); walk(z, L('5a') + 1, 3, .3, 16); }
    // close-up
    const cw = shotC(sc, L('5b'), E('5c') + .4); alley(cw, 'al6'); html(cw, '<rect width="900" height="1600" fill="#000" opacity=".45"/>');
    const zf = mk('momZ', cw, 690, 1900, { scale: 3.0, dir: -1 }); tl.set(zf.pos, { opacity: 0 }, 0);
    const ec = mk('elenaB', cw, 400, 1780, { scale: 3.3 }); blinks([ec], L('5b'), E('5c')); scare(ec, L('5b')); flapC(ec, L('5b'), E('5b'));
    for (let i = 0; i < 4; i++) { const t2 = html(cw, '<path d="M0 0 Q-7 12 0 18 Q7 12 0 0Z" fill="#8fd3ff" opacity="0"/>').firstChild; tl.set(t2, { x: 350, y: 1300 }, 0); tl.fromTo(t2, { x: 350, y: 1300, opacity: 1 }, { y: 1420, opacity: 0, duration: .8, ease: 'power1.in', immediateRender: false }, L('5b') + .5 + i * .5); }
    tl.set(zf.pos, { opacity: 1 }, L('5c')); tl.fromTo(zf.pos, { y: 2400 }, { y: 1650, duration: D('5c'), ease: 'power1.out', immediateRender: false }, L('5c')); tl.set(zf.mO, { opacity: 1 }, L('5c') + D('5c') - .2); tl.set(zf.mS, { opacity: 0 }, L('5c') + D('5c') - .2);
    tl.to(ec.eyes, { x: 10, duration: .3 }, L('5c') + 1.2); zoomN(cw, L('5b'), E('5c') - L('5b') + .4, 1.0, 1.2, 500, 1000, 'sine.in');
    const tc = E('5c') + .3; redF(cw, tc - .1, 1); drops(cw, 560, 1200, tc - .1, 30, 1.4);
    const bk = shotC(sc, tc, null); html(bk, '<rect width="900" height="1600" fill="#000"/>');
    const fc = html(bk, `<g opacity="0"><text x="450" y="720" text-anchor="middle" class="bang" font-size="70" fill="#f2efe8" letter-spacing="3">THE GREAT PLAGUE</text><text x="450" y="810" text-anchor="middle" class="bang" font-size="70" fill="#f2efe8" letter-spacing="3">BEGAN</text><text x="450" y="940" text-anchor="middle" class="bang" font-size="130" fill="#c0181e" letter-spacing="4">364 YEARS</text><text x="450" y="1040" text-anchor="middle" class="bang" font-size="70" fill="#f2efe8" letter-spacing="3">EARLY.</text></g>`).firstChild; tl.to(fc, { opacity: 1, duration: .8 }, L('5d') - .4);
    const en = html(bk, `<g opacity="0"><text x="450" y="1380" text-anchor="middle" class="bang" font-size="40" fill="#6a6a72" letter-spacing="6">NO ONE SLEEPS HERE</text></g>`).firstChild; tl.to(en, { opacity: 1, duration: .8 }, E('5d') + .8);
    capC(ov, '5a'); capC(ov, '5b', 190, '#bfffb0'); capC(ov, '5c'); vig(ov, .9); sc.appendChild(ov);
  }
