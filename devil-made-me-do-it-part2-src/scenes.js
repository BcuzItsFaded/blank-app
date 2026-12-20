  /* ===================== PART 2 — THE DEVIL WEARS MY FACE: scenes ===================== */
  const cuts = (sc, ts, first0) => ts.slice(0, -1).map((t, i) => { const g = vw(sc, i ? t - .1 : (first0 ? 0 : t - .2), ts[i + 1], i ? .1 : (first0 ? .01 : .3)); if (i === 0 && first0) tl.set(g, { opacity: 1 }, 0); return g; });
  const dimv = (p, a = .25) => html(p, `<rect width="900" height="1600" fill="#000" opacity="${a}"/>`);
  const pz = (g, t0, t1, s0, s1, ox, oy, ease = 'none') => tl.fromTo(g, { scale: s0, svgOrigin: `${ox} ${oy}` }, { scale: s1, svgOrigin: `${ox} ${oy}`, duration: t1 - t0, ease, immediateRender: false }, t0);
  const closeFace = (v, who, bgfn, t0, t1, o = {}) => { const b = blurBG(v); bgfn(b); dimv(v, o.dim ?? .35); const c = CU(v, who, { dir: o.dir || 1, s: o.s, y: o.y, hold: o.hold }); if (!o.noBlink) blink2(c, t0, t1); if (!o.still) pz(v, t0, t1, 1, o.z || 1.1, 450, 650); return c; };
  const inner = (v, t0, t1, a = 7) => { const o = html(v, '<g></g>').firstChild; if (t0 != null) { tl.fromTo(o, { x: -a, y: -a * .4 }, { x: a, y: a * .4, duration: t1 - t0, ease: 'sine.inOut', immediateRender: false }, t0); } return html(o, '<g></g>').firstChild; };
  const sway = (c, t0, t1, a = 2.5, per = 1.7) => tl.fromTo(c.x.head, { rotation: -a }, { rotation: a, svgOrigin: '0 -112', duration: per, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / per)), ease: 'sine.inOut', immediateRender: false }, t0);
  const dust = (p, t0, t1, n = 16, col = '#c8ccd8', op = .35) => { for (let i = 0; i < n; i++) { const x = rnd(0, 900), y = rnd(200, 1400), r = rnd(1.5, 4); const d = html(p, `<circle cx="${x | 0}" cy="${y | 0}" r="${r.toFixed(1)}" fill="${col}" opacity="${(op * rnd(.4, 1)).toFixed(2)}"/>`).firstChild; tl.fromTo(d, { x: 0, y: 0 }, { x: rnd(-60, 60), y: rnd(-140, -40), duration: t1 - t0 + .4, ease: 'none', immediateRender: false }, Math.max(0, t0 - .2)); } };
  const flicker2 = (p, t0, t1, col = '#000', hi = .35) => { const r = html(p, `<rect width="900" height="1600" fill="${col}" opacity="0"/>`).firstChild; for (let t = t0 + rnd(.3, 1.2); t < t1 - .3; t += rnd(1.2, 2.6)) { tl.set(r, { opacity: hi }, t).set(r, { opacity: 0 }, t + .06).set(r, { opacity: hi * .7 }, t + .12).set(r, { opacity: 0 }, t + .2); } return r; };
  const bolt = (p, t) => { const w = html(p, `<g opacity="0"><rect width="900" height="1600" fill="#c8d8ff" opacity=".2"/></g>`).firstChild; tl.set(w, { opacity: 1 }, t).set(w, { opacity: 0 }, t + .07).set(w, { opacity: .8 }, t + .14).to(w, { opacity: 0, duration: .35 }, t + .2); };
  const whisp = (p, t0, t1, word, x0 = 560, w = 280) => { for (let t = t0; t < t1; t += .42) { const x = x0 + rnd(0, w), y = 380 + rnd(0, 700); const g = html(p, `<g opacity="0"><text x="${x | 0}" y="${y | 0}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${rnd(32, 56) | 0}" fill="#dce8f4">${word}</text></g>`).firstChild; tl.fromTo(g, { opacity: 0, y: 0 }, { opacity: .9, y: -30, duration: .6, immediateRender: false }, t).to(g, { opacity: 0, duration: .6 }, t + .7); } };
  const redwash = (p, a = 0) => { const r = html(p, `<rect width="900" height="1600" fill="#a0000a" opacity="${a}" style="mix-blend-mode:multiply"/>`).firstChild; return r; };
  const pulse = (el, t0, t1, lo, hi, per = .5) => tl.fromTo(el, { opacity: lo }, { opacity: hi, duration: per, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / per) - 1), ease: 'sine.inOut', immediateRender: false }, t0);
  const blackAt = (p, t) => { const b = html(p, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.set(b, { opacity: 1 }, t); return b; };
  const mflap = (c, t0, t1, a = 'dgrin', b = 'demon', r = .17) => { let i = 0; for (let t = t0; t < t1 - r; t += r, i++) ex(c, i % 2 ? a : b, t, .05); ex(c, a, t1, .1); };
  const beast = (p, t, o = {}) => { const r = jumpscare(p, t, 'beast', { s0: .5, s1: 1.4, d: .26, ...o }); const h = html(r.sf, HORNS); r.sf.insertBefore(h, r.sf.firstChild); return r; };
  EX.sternO = { bl: -18, by: 3, lid: 7, m: 'open', px: 0, py: 0, tear: 0, blush: 0, es: 1 };
  CAST.eliL = Object.assign({}, CAST.eli, { bodyExtra: '<text x="0" y="-74" text-anchor="middle" font-size="12" font-family="monospace" fill="#3a1a0a" transform="scale(-1,1)">4410</text>' });
  EX.accuse = { bl: -20, by: 3, lid: 0, m: 'open', px: 0, py: 0, tear: 0, blush: 0, es: 1.25, pu: .3 };
  const bulb = (p, x, len) => { const g = html(p, `<g transform="translate(${x},0)"><g class="sw"><path d="M0 0 V${len}" stroke="#111" stroke-width="4"/><rect x="-10" y="${len}" width="20" height="18" fill="#555"/><g class="gl"><circle cy="${len + 40}" r="160" fill="#fff2c0" opacity=".16"/><ellipse cy="${len + 42}" rx="20" ry="26" fill="#fff8d8"/></g></g></g>`).firstChild.firstChild; return { sw: g, gl: g.querySelector('.gl'), y: len + 42 }; };
  const shards = (p, x, y, t, n = 14) => { for (let i = 0; i < n; i++) { const s = html(p, `<path d="M${x} ${y} l${rnd(4, 12) | 0} ${rnd(-10, 2) | 0} l${rnd(-6, 6) | 0} ${rnd(6, 14) | 0}Z" fill="#e8f4ff" opacity="0"/>`).firstChild; tl.fromTo(s, { opacity: 1, x: 0, y: 0, rotation: 0 }, { opacity: 0, x: rnd(-260, 260), y: rnd(300, 900), rotation: rnd(-400, 400), svgOrigin: `${x} ${y}`, duration: rnd(.7, 1.2), ease: 'power1.in', immediateRender: false }, t); } };

  /* ---------- 1 · POSSESSION ---------- */
  {
    const sc = $('#s1');
    const [A, B, C, D1, E, F, G] = cuts(sc, [0, L('n1') - .1, L('n2') - .05, L('n3') - .05, L('d1') - .05, L('n4') - .05, L('j1'), Sn(2) + .15], true);
    // A: title
    dust(A, 0, L('n1'), 22, '#c84a4a', .45); const tc = titleCard2(A); tl.fromTo(tc, { opacity: 0, scale: 1.08, svgOrigin: '450 800' }, { opacity: 1, scale: 1, svgOrigin: '450 800', duration: 1.1, ease: 'power2.out', immediateRender: false }, .2); flick(tc, 1.7, 2.1, .3, 1, .05);
    // B: he said yes; every light explodes
    const ib = inner(B, L('n1') - .1, L('n2')); bedroom(ib); handprints(ib, 10, 260, 900); const bb = bulb(ib, 450, 300), lamp2 = html(ib, `<g><circle cx="120" cy="980" r="120" fill="#ffd890" opacity=".18"/><path d="M90 1000 H150 L135 960 H105Z" fill="#e8c890"/></g>`).firstChild;
    const nb = P('nate', ib, 450, 1560, { scale: 2.6 }); ex(nb, 'uneasy', 0); blink2(nb, L('n1'), L('n1') + .8); tl.fromTo(bb.sw, { rotation: -4, svgOrigin: '0 0' }, { rotation: 4, svgOrigin: '0 0', duration: .9, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, L('n1') - .1);
    const dk = dimv(ib, 0), T1 = L('n1') + 1.5; tl.fromTo(bb.gl, { scale: 1, svgOrigin: `0 ${bb.y}` }, { scale: 2.4, svgOrigin: `0 ${bb.y}`, duration: .12, immediateRender: false }, T1 - .12).set(bb.gl, { opacity: 0 }, T1); shards(ib, 450, bb.y, T1); tl.set(lamp2, { opacity: 0 }, T1 + .12); shards(ib, 120, 980, T1 + .12, 8);
    const wf = html(ib, `<rect width="900" height="1600" fill="#fff8e0" opacity="0"/>`).firstChild; tl.fromTo(wf, { opacity: .9 }, { opacity: 0, duration: .25, immediateRender: false }, T1); tl.set(dk.firstChild, { opacity: .62 }, T1 + .05); flick(dk.firstChild, T1 + .3, L('n2'), .5, .7, .1);
    ex(nb, 'horror', T1 + .05, .1); tl.to(nb.armR, { rotation: -150, duration: .18, transformOrigin: TOP }, T1 + .05).to(nb.armL, { rotation: 150, duration: .18, transformOrigin: TOP }, T1 + .08); shake(ib, T1, 20, .6); sfx2(ib, 'SMASH!', 450, 520, T1 + .02, { size: 110, fill: '#fff4c8', stroke: '#1a0004', hold: .7, rot: -6 }); vign(ib, .9); pz(ib, L('n1') - .1, L('n2'), 1, 1.12, 450, 900);
    // C: mother's corpse crawls across the ceiling
    const ic = inner(C, L('n2') - .05, L('n3'), 4); bedroom(ic); handprints(ic, 8, 300, 900); html(ic, `<rect width="900" height="250" fill="#0c0a10"/><path d="M0 250 H900" stroke="#2a2630" stroke-width="10"/>`);
    const nC = P('nate', ic, 450, 1640, { scale: 2.4 }); ex(nC, 'horror', 0); look(nC, 0, -4, 0, .01); tl.set(nC.x.head, { rotation: -6, svgOrigin: '0 -112' }, 0); darkWash(ic, .35);
    const mw = html(ic, '<g></g>').firstChild, mr = html(mw, `<g transform="translate(880,300) rotate(-90)"></g>`).firstChild, mom = P('mrot', mr, 0, 0, { scale: 1.9 }); ex(mom, 'dgrin', 0); blackEyes(mom, 0, .01, '#fff'); tl.set(mom.shadow, { opacity: 0 }, 0); tl.set(mom.x.head, { rotation: -25, svgOrigin: '0 -112' }, 0);
    tl.fromTo(mw, { x: 220 }, { x: -520, duration: L('n3') - L('n2'), ease: 'steps(14)', immediateRender: false }, L('n2') - .05);
    for (let i = 0; i < 8; i++) { const t = L('n2') + i * .38; tl.to(mom.armR, { rotation: i % 2 ? -60 : -120, duration: .18, ease: 'steps(2)', transformOrigin: TOP }, t).to(mom.armL, { rotation: i % 2 ? -120 : -60, duration: .18, ease: 'steps(2)', transformOrigin: TOP }, t).to(mom.legR, { rotation: i % 2 ? -70 : -110, duration: .18, ease: 'steps(2)', transformOrigin: TOP }, t).to(mom.legL, { rotation: i % 2 ? -110 : -70, duration: .18, ease: 'steps(2)', transformOrigin: TOP }, t); }
    bolt(ic, L('n2') + .9); bolt(ic, L('n2') + 2.4); vign(ic, .9); pz(ic, L('n2') - .05, L('n3'), 1, 1.08, 450, 500);
    // D: the skin peels away
    const mD = closeFace(D1, 'mrot', b => { bedroom(b); darkWash(b, .4); }, L('n3'), L('d1'), { z: 1.2, dim: .45, noBlink: 1 }); ex(mD, 'dead', 0); blackEyes(mD, 0, .01, '#fff'); peel(mD, L('n3') + .5);
    const glo = html(D1, `<ellipse cx="450" cy="640" rx="330" ry="380" fill="#ff2a0a" opacity="0" style="filter:blur(30px);mix-blend-mode:screen"/>`).firstChild; tl.to(glo, { opacity: .22, duration: 3 }, L('n3') + 1); flicker2(D1, L('n3'), L('d1'), '#000', .5);
    tl.to(mD.x.head, { rotation: 14, svgOrigin: '0 -112', duration: .2, ease: 'steps(2)' }, L('n3') + 1.6).to(mD.x.head, { rotation: -10, svgOrigin: '0 -112', duration: .2, ease: 'steps(2)' }, L('n3') + 3.0).to(mD.x.head, { rotation: 4, svgOrigin: '0 -112', duration: .6 }, L('n3') + 3.6); ex(mD, 'dgrin', L('n3') + 3.0, .08);
    // E: the thing underneath speaks
    html(E, `<rect width="900" height="1600" fill="#0e0102"/>`); dust(E, L('d1'), L('n4'), 26, '#ff5a2a', .55); const de = demonFace(E, 450, 780, .95); jawTalk(de.jaw, L('d1') + .1, L('d1') + D('d1') - .1, 46); flick(de.eyes, L('d1'), L('d1') + .6, .2, 1, .06);
    tl.fromTo(de.g, { rotation: -3, svgOrigin: '0 0' }, { rotation: 3, svgOrigin: '0 0', duration: 1.4, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, L('d1')); vign(E, .85); pz(E, L('d1') - .05, L('n4'), 1, 1.18, 450, 700);
    // F: it drops onto him
    const iF = inner(F, L('n4') - .05, L('j1'), 3); bedroom(iF); html(iF, `<rect width="900" height="250" fill="#0c0a10"/>`); darkWash(iF, .5); const dw = html(iF, '<g></g>').firstChild, dIn = html(dw, '<g transform="translate(450,330) scale(.32,-.32)"></g>').firstChild; const dF = demonFace(dIn, 0, 0, 1); flick(dF.eyes, L('n4'), L('n4') + 1, .3, 1, .07);
    const T2 = L('n4') + 1.15; tl.to(dw, { y: 520, duration: .32, ease: 'power3.in' }, T2); pz(dw, T2, T2 + .32, 1, 7, 450, 330, 'power3.in'); sfx2(iF, 'THUD', 450, 1150, T2 + .32, { size: 120, fill: '#e8dcd0', stroke: '#1a0004', hold: .5 }); shake(iF, T2 + .3, 30, .5); blackAt(F, T2 + .42); vign(iF, .9);
    // G: JUMPSCARE
    beast(G, L('j1')); blackAt(G, L('j1') + 1.6);
  }

  /* ---------- 2 · THE MIRROR ---------- */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const [A, B, C, D1, E, F, G, H] = cuts(sc, [S, L('n6') - .05, L('n7') - .05, L('n8') - .05, L('n9') - .05, L('r1') - .05, L('n10') - .05, L('n10') + 2.3, Sn(3) + .15]);
    // A: runs into the bathroom, locks the door
    const ia = inner(A, S, L('n6')); bathroom(ia); const dr = html(ia, `<g><rect x="0" y="230" width="150" height="1010" fill="#3a2a1e" stroke="#1a120c" stroke-width="8"/><circle cx="120" cy="760" r="14" fill="#c8a860"/><rect class="lk" x="108" y="700" width="24" height="10" fill="#8a8a8a"/></g>`).firstChild;
    const na = P('nate', ia, -120, 1560, { scale: 2.6 }); ex(na, 'panic', 0); walk(na, S + .1, .9, .12, 40); tl.to(na.pos, { x: 330, duration: .9, ease: 'power2.out' }, S + .1); rest(na, S + 1.0);
    tl.to(na.armL, { rotation: 70, duration: .25, transformOrigin: TOP }, S + 1.1); tl.fromTo(dr, { x: 0 }, { x: -6, duration: .05, yoyo: true, repeat: 3, immediateRender: false }, S + 1.3); sfx2(ia, 'SLAM!', 260, 520, S + 1.3, { size: 100, fill: '#e8e0d0', stroke: '#0a0608', hold: .5, rot: -5 }); sfx2(ia, 'CLICK', 200, 660, S + 2.3, { size: 60, fill: '#cfd6e6', stroke: '#0b0d14', hold: .5 });
    tl.fromTo(na.bob, { y: 0 }, { y: -8, duration: .25, yoyo: true, repeat: 4, ease: 'sine.inOut', immediateRender: false }, S + 1.6); tears(na, S + 1.5, 2); flicker2(ia, S, L('n6'), '#000', .4); darkWash(ia, .25); vign(ia, .9); pz(ia, S, L('n6'), 1, 1.08, 350, 1000);
    // B: the reflection doesn't move
    const ibb = inner(B, L('n6') - .05, L('n7'), 3); const bm = bathroom(ibb); const rB = P('nate', bm.glass, 470, 1220, { scale: 3.2, dir: -1 }); ex(rB, 'neutral', 0); tl.set(rB.shadow, { opacity: 0 }, 0); html(ibb, `<rect x="172" y="242" width="556" height="636" fill="#0a1418" opacity=".18"/>`);
    const nB = P('nate', ibb, 190, 1760, { scale: 3.6 }); ex(nB, 'uneasy', 0); blink2(nB, L('n6'), L('n7')); look(nB, 5, 0, L('n6') + .2); look(nB, -3, 2, L('n6') + 1.2); tl.to(nB.x.head, { rotation: -12, svgOrigin: '0 -112', duration: .5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, L('n6') + .5);
    tl.to(nB.armR, { rotation: -120, duration: .5, transformOrigin: TOP }, L('n6') + 1.4); ex(nB, 'shock', L('n6') + 2.0, .15); darkWash(ibb, .25); vign(ibb, .9); pz(ibb, L('n6') - .05, L('n7'), 1, 1.1, 470, 700);
    // C: it smiled
    const icc = inner(C, L('n7') - .05, L('n8'), 2); const cm = bathroom(icc); const rC = P('nate', cm.glass, 450, 1250, { scale: 3.6, dir: -1 }); ex(rC, 'neutral', 0); tl.set(rC.shadow, { opacity: 0 }, 0); ex(rC, 'creepy', L('n7') + .3, .5); ex(rC, 'dgrin', L('n7') + .8, .2); tl.to(rC.x.head, { rotation: 8, svgOrigin: '0 -112', duration: 1.2 }, L('n7') + .4);
    darkWash(icc, .3); vign(icc, .9); pz(icc, L('n7') - .05, L('n8'), 1.5, 1.75, 450, 640);
    // D: it tears at its own face
    const idd = inner(D1, L('n8') - .05, L('n9'), 2); const dm = bathroom(idd); const rD = P('nate', dm.glass, 450, 1250, { scale: 3.6, dir: -1 }); ex(rD, 'dgrin', 0); blackEyes(rD, L('n8') + .4, .1); tl.set(rD.shadow, { opacity: 0 }, 0);
    tl.to(rD.armR, { rotation: -160, duration: .3, transformOrigin: TOP }, L('n8') + .1).to(rD.armL, { rotation: 160, duration: .3, transformOrigin: TOP }, L('n8') + .2);
    for (let i = 0; i < 8; i++) { const t = L('n8') + .5 + i * .26; tl.to(rD.armR, { rotation: i % 2 ? -160 : -140, duration: .12, transformOrigin: TOP }, t).to(rD.armL, { rotation: i % 2 ? 140 : 160, duration: .12, transformOrigin: TOP }, t); }
    [[-30, -10], [-18, 6], [14, -14], [26, 4], [-6, 20]].forEach(([x, y], i) => { const s = html(rD.x.head, `<path d="M${x} ${y} l8 22" stroke="#9a0a14" stroke-width="3.5" stroke-linecap="round"/>`).firstChild; tl.fromTo(s, { opacity: 0, scale: 0, svgOrigin: `${x} ${y}` }, { opacity: 1, scale: 1, svgOrigin: `${x} ${y}`, duration: .2, immediateRender: false }, L('n8') + .6 + i * .4); });
    shake(idd, L('n8') + .6, 6, 2); darkWash(idd, .3); vign(idd, .9); pz(idd, L('n8') - .05, L('n9'), 1.6, 1.85, 450, 640);
    // E: blood pours into the sink
    const ie = inner(E, L('n9') - .05, L('r1'), 3); const em = bathroom(ie); const rE = P('nate', em.glass, 470, 1220, { scale: 3.2, dir: -1 }); ex(rE, 'dgrin', 0); blackEyes(rE, 0, .01); tl.set(rE.shadow, { opacity: 0 }, 0);
    const gd = html(em.glass, `<g>${drips(172, 242, 556, 12, '#8a0810', 520, true)}</g>`).firstChild; tl.fromTo(gd, { scaleY: .05, svgOrigin: '450 242' }, { scaleY: 1.2, svgOrigin: '450 242', duration: 2.4, ease: 'power1.in', immediateRender: false }, L('n9'));
    [300, 410, 520, 610].forEach((x, i) => { const st = html(ie, `<rect x="${x}" y="878" width="${10 + i % 2 * 6}" height="140" fill="#8a0810"/>`).firstChild; tl.fromTo(st, { scaleY: 0, svgOrigin: `${x} 878` }, { scaleY: 1, svgOrigin: `${x} 878`, duration: .5, immediateRender: false }, L('n9') + .8 + i * .2); });
    tl.to(em.pool, { opacity: .95, duration: 1.6 }, L('n9') + 1.1); sfx2(ie, 'DRIP', 760, 980, L('n9') + 1.4, { size: 60, fill: '#d8c8c8', stroke: '#1a0004', hold: .6 }); darkWash(ie, .25); vign(ie, .9); pz(ie, L('n9') - .05, L('r1'), 1, 1.1, 450, 900);
    // F: "You're not in control anymore."
    const iF = inner(F, L('r1') - .05, L('n10'), 2); const fm = bathroom(iF); const rF = P('nate', fm.glass, 450, 1250, { scale: 3.6, dir: -1 }); ex(rF, 'dgrin', 0); blackEyes(rF, 0, .01); tl.set(rF.shadow, { opacity: 0 }, 0); bloodStreak(rF, 0); tl.set(rF.x.head.lastChild, { opacity: 1 }, 0);
    const rw = redwash(iF, .35); mflap(rF, L('r1') + .1, L('r1') + D('r1') - .1); tl.to(rF.x.head, { rotation: -14, svgOrigin: '0 -112', duration: 1.6, ease: 'sine.inOut' }, L('r1')); flick(rw, L('r1'), L('r1') + .5, .1, .4, .06); vign(iF, .9); pz(iF, L('r1') - .05, L('n10'), 1.65, 2.05, 450, 640);
    // G: the reflection reaches through the glass
    const ig = inner(G, L('n10') - .05, L('n10') + 2.4, 2); const gm = bathroom(ig); const rG = P('nate', gm.glass, 470, 1220, { scale: 3.2, dir: -1 }); ex(rG, 'dgrin', 0); blackEyes(rG, 0, .01); tl.set(rG.shadow, { opacity: 0 }, 0); darkWash(ig, .25);
    const T3 = L('n10') + 1.0, ck = crack(ig, 450, 700); tl.set(ck, { opacity: 1 }, T3); sfx2(ig, 'CRASH!', 450, 380, T3, { size: 110, fill: '#e8f4ff', stroke: '#0b0d14', hold: .6, rot: 6 }); shards(ig, 450, 700, T3, 20); shake(ig, T3, 22, .5);
    const arm = html(ig, `<g><g><path d="M-40 60 L-30 -40 Q0 -70 30 -40 L40 60Z" fill="#d6a47e" stroke="#7a4a2a" stroke-width="4"/><path d="M-30 -40 Q-60 -90 -52 -130 M-14 -56 Q-20 -120 -12 -150 M6 -58 Q8 -120 18 -146 M24 -48 Q46 -100 52 -126" stroke="#d6a47e" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-30 -40 Q-60 -90 -52 -130 M-14 -56 Q-20 -120 -12 -150 M6 -58 Q8 -120 18 -146 M24 -48 Q46 -100 52 -126" stroke="#7a4a2a" stroke-width="2" fill="none"/></g></g>`).firstChild.firstChild;
    tl.fromTo(arm, { opacity: 0, x: 450, y: 720, scale: .3 }, { opacity: 1, x: 450, y: 1000, scale: 3.6, duration: .7, ease: 'power3.in', immediateRender: false }, T3 + .1); vign(ig, .9); pz(ig, L('n10') - .05, L('n10') + 2.4, 1, 1.15, 450, 700);
    // H: grabbed by the throat
    const nH = closeFace(H, 'nate', b => bathroom(b), L('n10') + 2.3, Sn(3), { z: 1.08, noBlink: 1, still: 1 }); ex(nH, 'choke', 0); html(H, `<g transform="translate(450,850)"><path d="M900 40 L330 -10 L300 110 L900 170Z" fill="#cfa07a" stroke="#6a3a1a" stroke-width="6"/><path d="M340 -30 Q120 -80 -120 -40 Q-200 -20 -190 40 Q-170 70 -120 50 L120 30 Q200 60 300 130Z" fill="#d6a47e" stroke="#6a3a1a" stroke-width="6"/>${[[-150,-30],[-130,10],[-110,50]].map(([x,y]) => `<path d="M${x + 140} ${y - 6} Q${x} ${y - 14} ${x - 50} ${y + 10}" stroke="#6a3a1a" stroke-width="4" fill="none"/>`).join('')}<path d="M260 120 Q140 150 60 110" stroke="#d6a47e" stroke-width="40" stroke-linecap="round" fill="none"/><path d="M260 120 Q140 150 60 110" stroke="#6a3a1a" stroke-width="4" fill="none" stroke-dasharray="0"/></g>`);
    for (let i = 0; i < 26; i++) tl.set(nH.pos, { x: 450 + rnd(-10, 10), y: 1480 + rnd(-14, 4) }, L('n10') + 2.3 + i * .12); tl.to(nH.pos, { y: 1380, duration: 2, ease: 'power1.in' }, L('gr') - 1); tears(nH, L('n10') + 2.5, 3); redwash(H, .2);
    const hb = html(H, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.to(hb, { opacity: 1, duration: 1.2 }, L('gr') + .5);
  }

  /* ---------- 3 · MISSING HOURS ---------- */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const [A, B, C, D1, E, F, G, H, I1, I2] = cuts(sc, [S, L('n12') - .05, L('n12') + 1.8, L('n13') - .05, L('n14') - .05, L('n15') - .05, L('la') - .05, L('n16') - .05, L('j2'), L('c1') - .1, Sn(4) + .15]);
    // A: eyes open in a stranger's house
    const ia = inner(A, S, L('n12')); livingRoom(ia); darkWash(ia, .2); const bl = blurBG(ia); livingRoom(bl); tl.to(bl, { opacity: 0, duration: 1.4 }, L('n11') + 1.2); vign(ia, .9);
    const lt = html(A, `<rect x="0" y="-800" width="900" height="1600" fill="#000"/>`).firstChild, lb = html(A, `<rect x="0" y="800" width="900" height="1600" fill="#000"/>`).firstChild;
    tl.to(lt, { y: -500, duration: .5 }, S + .2).to(lb, { y: 500, duration: .5 }, S + .2).to(lt, { y: 0, duration: .25 }, S + .9).to(lb, { y: 0, duration: .25 }, S + .9).to(lt, { y: -820, duration: .7 }, S + 1.4).to(lb, { y: 820, duration: .7 }, S + 1.4); pz(ia, S, L('n12'), 1.15, 1, 450, 800);
    // B: blood on his hands
    const ib = inner(B, L('n12') - .05, L('n12') + 1.9, 3); const bb = blurBG(ib); livingRoom(bb); dimv(ib, .3); const hc = handsCU(ib); for (let i = 0; i < 14; i++) tl.set(hc, { x: rnd(-5, 5), y: rnd(-4, 4) }, L('n12') + i * .13); vign(ib, .85); pz(ib, L('n12') - .05, L('n12') + 1.9, 1, 1.1, 450, 1000);
    // C: the walls are splattered red
    const ic = inner(C, L('n12') + 1.8, L('n13')); livingRoom(ic); const nC = P('nateb', ic, 450, 1460, { scale: 2.3 }); ex(nC, 'horror', 0); look(nC, -5, -2, L('n12') + 2); look(nC, 5, -2, L('n12') + 2.8); tl.set([nC.armL, nC.armR], { rotation: i => i ? -40 : 40, transformOrigin: TOP }, 0); darkWash(ic, .2); vign(ic, .9); pz(ic, L('n12') + 1.8, L('n13'), 1.2, 1, 450, 700);
    // D: three bodies
    const id = inner(D1, L('n13') - .05, L('n14'), 4); livingRoom(id); const nD = P('nateb', id, 450, 1240, { scale: 1.9 }); ex(nD, 'horror', 0); blink2(nD, L('n13'), L('n14')); html(id, sheetBody(190, 1330, .8) + sheetBody(700, 1380, .9, -1) + sheetBody(430, 1520, 1.05)); darkWash(id, .2); flicker2(id, L('n13'), L('n14'), '#000', .4); vign(id, .9); pz(id, L('n13') - .05, L('n14'), 1, 1.12, 450, 1300);
    // E: he screams
    const nE = closeFace(E, 'nateb', b => livingRoom(b), L('n14'), L('n15'), { z: 1.15, noBlink: 1 }); ex(nE, 'panic', 0); shake(E, L('n14') + .05, 18, .9); sfx2(E, 'AAAAH!', 450, 330, L('n14') + .05, { size: 110, fill: '#fff4c8', stroke: '#1a0004', hold: .8, rot: -4 });
    // F: but it comes out as laughter
    const nF = closeFace(F, 'nateb', b => livingRoom(b), L('n15'), L('la'), { z: 1.12 }); ex(nF, 'panic', 0); ex(nF, 'manic', L('n15') + 1.2, .2); for (let i = 0; i < 8; i++) tl.fromTo(nF.bob, { y: 0 }, { y: -14, duration: .1, yoyo: true, repeat: 1, immediateRender: false }, L('n15') + 1.4 + i * .22);
    // G: HA HA HA
    const nG = closeFace(G, 'nateb', b => { livingRoom(b); }, L('la'), L('n16'), { z: 1.25, noBlink: 1 }); ex(nG, 'manic', 0); blackEyes(nG, L('la') + .5, .06); const rG = redwash(G, 0); flick(rG, L('la') + .5, L('n16'), .1, .45, .1);
    for (let i = 0; i < 12; i++) { const t = L('la') + i * .24; tl.to(nG.x.head, { rotation: i % 2 ? 10 : -10, svgOrigin: '0 -112', duration: .1, ease: 'steps(2)' }, t); tl.fromTo(nG.bob, { y: 0 }, { y: -18, duration: .1, yoyo: true, repeat: 1, immediateRender: false }, t); }
    ['HA', 'HA HA', 'HA!', 'HA HA HA'].forEach((w, i) => sfx2(G, w, [250, 650, 300, 600][i], [380, 520, 1150, 1050][i], L('la') + .2 + i * .65, { size: 90, fill: '#ff3a3a', stroke: '#1a0004', hold: .5, rot: i % 2 ? 8 : -8 }));
    // H: something inside was enjoying it
    const nH = closeFace(H, 'nateb', b => { livingRoom(b); }, L('n16'), L('j2'), { z: 1.3, noBlink: 1, dim: .5 }); ex(nH, 'dgrin', 0); blackEyes(nH, 0, .01); tl.set(nH.x.head, { rotation: 12, svgOrigin: '0 -112' }, 0); tl.to(nH.x.head, { rotation: -6, svgOrigin: '0 -112', duration: 3, ease: 'sine.inOut' }, L('n16'));
    const hg = html(H, `<ellipse cx="450" cy="640" rx="330" ry="380" fill="#ff2a0a" opacity="0" style="filter:blur(30px);mix-blend-mode:screen"/>`).firstChild; pulse(hg, L('n16'), L('j2'), .05, .25, .6); vign(H, .9);
    // I: a body sits up — JUMPSCARE, then "Look what you did!"
    jumpscare(I1, L('j2'), 'pale', { filter: 'filter:grayscale(.85) brightness(.9)' });
    const cI = closeFace(I2, 'corpse', b => livingRoom(b), L('c1') - .1, Sn(4), { z: 1.15, noBlink: 1, dim: .45 }); ex(cI, 'accuse', 0); blackEyes(cI, 0, .01, '#fff'); tl.to(cI.x.head, { rotation: -16, svgOrigin: '0 -112', duration: .2, ease: 'steps(2)' }, L('c1')); flicker2(I2, L('c1'), Sn(4), '#000', .5); shake(I2, L('c1'), 10, .4);
    const ib2 = html(I2, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.to(ib2, { opacity: 1, duration: .3 }, Sn(4) - .3);
  }

  /* ---------- 4 · THE INTERROGATION ---------- */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const [A, B, C, D1, E, F, G] = cuts(sc, [S, L('n18') - .05, L('n19') - .05, L('n20') - .05, L('q1') - .05, L('n21') - .05, L('d2') - .05, Sn(5) + .15]);
    // A: arrested
    const ia = inner(A, S, L('n18')); const st = streetN(ia); const cop = P('cop', ia, 640, 1500, { scale: 2.4, dir: -1 }), nA = P('nateb', ia, 330, 1500, { scale: 2.4 }); ex(cop, 'stern', 0); ex(nA, 'dead', 0); tl.set(nA.x.head, { rotation: 10, svgOrigin: '0 -112' }, 0);
    tl.set(nA.armL, { rotation: 18, transformOrigin: TOP }, 0); tl.set(nA.armR, { rotation: -18, transformOrigin: TOP }, 0); tl.set(cop.armR, { rotation: -70, transformOrigin: TOP }, 0); policeFlash(st, S, L('n18')); walk(nA, S + .3, 1.8, .3, 14); walk(cop, S + .3, 1.8, .3, 14); tl.to([nA.pos, cop.pos], { x: '-=120', duration: 1.8 }, S + .3); rest(nA, S + 2.1); rest(cop, S + 2.1);
    sfx2(ia, 'WEEE-OOO', 450, 420, S + .3, { size: 72, fill: '#ff6a6a', stroke: '#0a0a1a', hold: 1.2 }); vign(ia, .85); pz(ia, S, L('n18'), 1, 1.1, 450, 1000);
    // B: interrogation room
    const ib = inner(B, L('n18') - .05, L('n19'), 3); const ir = interro(ib); tl.fromTo(ir.lamp, { rotation: -5, svgOrigin: '0 0' }, { rotation: 5, svgOrigin: '0 0', duration: 1.3, yoyo: true, repeat: 2, ease: 'sine.inOut', immediateRender: false }, L('n18'));
    const nB = P('natej', ib, 220, 1500, { scale: 2.6 }), dB = P('det', ib, 690, 1500, { scale: 2.6, dir: -1 }); ex(nB, 'uneasy', 0); ex(dB, 'stern', 0); blink2(nB, L('n18'), L('n19')); tableFG(ib, 1230);
    const tab = html(ib, `<g><rect x="380" y="1180" width="220" height="140" rx="10" fill="#111" stroke="#333" stroke-width="5"/><rect x="392" y="1192" width="196" height="116" fill="#9aa4a8"/><path d="M420 1290 v-50 a12 12 0 1 1 24 0 v50Z" fill="#3a3a3a"/></g>`).firstChild; tl.fromTo(tab, { x: 200 }, { x: 0, duration: .6, ease: 'power2.out', immediateRender: false }, L('n18') + 1.2);
    tl.to(dB.armR, { rotation: -60, duration: .4, transformOrigin: TOP }, L('n18') + 1.0); look(nB, 5, 4, L('n18') + 1.9); darkWash(ib, .15); vign(ib, .9); pz(ib, L('n18') - .05, L('n19'), 1, 1.1, 450, 1100);
    // C: CCTV — he walks through the house grinning
    const cw = html(C, `<g style="${CCF}"></g>`).firstChild; const ccv = inner(cw, null); livingRoom(ccv); const nC = P('nateb', ccv, 120, 1340, { scale: 1.7 }); ex(nC, 'dgrin', 0); walk(nC, L('n19'), D('n19') + .1, .22, 22); tl.to(nC.pos, { x: 520, duration: D('n19') + .1, ease: 'none' }, L('n19') - .05); cctvHud(C, L('n19') - .05, L('n20'));
    // D: and something tall behind him
    const dw2 = html(D1, `<g style="${CCF}"></g>`).firstChild; const ccd = inner(dw2, null); livingRoom(ccd); const nD = P('nateb', ccd, 520, 1340, { scale: 1.7 }); ex(nD, 'dgrin', 0); walk(nD, L('n20'), D('n20'), .3, 18); tl.to(nD.pos, { x: 640, duration: D('n20') + .3, ease: 'none' }, L('n20') - .05);
    const fw = html(ccd, '<g></g>').firstChild; const sf = shadowFg(fw, 380, 1360, 1.1); tl.to(fw, { x: 120, duration: D('n20') + .3, ease: 'none' }, L('n20') - .05); tl.set(sf, { opacity: 0 }, 0); flick(sf, L('n20') + .6, L('n20') + 1.5, 0, .95, .08);
    const fing = sf.firstChild; tl.fromTo(fing, { scaleY: 1, svgOrigin: '0 -200' }, { scaleY: 1.06, svgOrigin: '0 -200', duration: .8, yoyo: true, repeat: 3, immediateRender: false }, L('n20') + 1.5); cctvHud(D1, L('n20') - .05, L('q1')); pz(ccd, L('n20') - .05, L('q1'), 1, 1.35, 500, 700);
    // E: "Why did you do it?"
    const dE = closeFace(E, 'det', b => interro(b), L('q1'), L('n21'), { z: 1.1, dir: -1 }); ex(dE, 'stern', 0); mflap(dE, L('q1') + .1, L('q1') + D('q1'), 'stern', 'sternO', .18); ex(dE, 'stern', L('q1') + D('q1'), .1);
    // F: he tries to explain — his mouth moves on its own
    const nF = closeFace(F, 'natej', b => interro(b), L('n21'), L('d2'), { z: 1.14 }); ex(nF, 'plead', 0); tears(nF, L('n21') + .3, 3); mflap(nF, L('n21') + .2, L('n21') + 2.2, 'plead', 'tearful', .2);
    const T4 = L('n21') + 2.6; for (let i = 0; i < 8; i++) tl.set(nF.x.head, { rotation: rnd(-9, 9), svgOrigin: '0 -112' }, T4 + i * .1); tl.set(nF.x.head, { rotation: 0, svgOrigin: '0 -112' }, T4 + .9); ex(nF, 'dead', T4, .05);
    // G: "The devil made me do it."
    const nG = closeFace(G, 'natej', b => interro(b), L('d2'), Sn(5), { z: 1.22, noBlink: 1, dim: .5 }); ex(nG, 'dgrin', 0); blackEyes(nG, 0, .01); tl.to(nG.x.head, { rotation: 14, svgOrigin: '0 -112', duration: 1.6 }, L('d2')); const rg = redwash(G, 0); tl.to(rg, { opacity: .35, duration: .6 }, L('d2')); mflap(nG, L('d2') + .05, L('d2') + D('d2'));
    const gb = html(G, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.to(gb, { opacity: 1, duration: .4 }, Sn(5) - .5);
  }

  /* ---------- 5 · THE FINAL INVITATION ---------- */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const [A, B, C, D1, E, F, G, H, I, J, K] = cuts(sc, [S, L('n23') - .05, L('n24') - .05, L('n25') - .05, L('n26') - .05, L('n27') - .05, L('d3') - .05, L('c2') - .1, L('bo'), L('em'), L('j3'), TM.total + .5]);
    // A: years pass in the cell
    const ia = inner(A, S, L('n23')); const cA = cell(ia); const nA = P('natej', ia, 210, 1150, { scale: 1.8 }); ex(nA, 'dead', 0); blanketFG(ia, 20, 400, 1000); const day = dimv(ia, 0);
    tl.fromTo(day.firstChild, { opacity: 0 }, { opacity: .55, duration: .35, yoyo: true, repeat: 8, ease: 'sine.inOut', immediateRender: false }, S); tl.to(cA.tally, { opacity: 1, duration: 3, ease: 'steps(6)' }, S + .2);
    ['YEAR 1', 'YEAR 2', 'YEAR 3', 'YEAR 4'].forEach((y, i) => { const g = html(ia, `<g opacity="0"><text x="450" y="230" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="60" fill="#e8e0d0" stroke="#000" stroke-width="6" paint-order="stroke">${y}</text></g>`).firstChild; tl.set(g, { opacity: 1 }, S + .3 + i * .75).set(g, { opacity: 0 }, S + 1.05 + i * .75); });
    tl.to(nA.x.head, { rotation: 8, svgOrigin: '0 -112', duration: 3 }, S); vign(ia, .85); pz(ia, S, L('n23'), 1, 1.08, 450, 900);
    // B: new cellmate wakes up screaming
    const ib = inner(B, L('n23') - .05, L('n24'), 3); cell(ib); const nB = P('natej', ib, 210, 1150, { scale: 1.8 }), eB = P('eliL', ib, 690, 1150, { scale: 1.8, dir: -1 }); ex(nB, 'sleepy', 0); ex(eB, 'sleepy', 0); blanketFG(ib, 20, 400, 1000); blanketFG(ib, 500, 880, 1000);
    const T5 = L('n23') + 1.6; ex(eB, 'panic', T5, .1); tl.to(eB.bob, { y: -40, duration: .15 }, T5); shake(eB.root, T5, 8, 1.2); ex(nB, 'shock', T5 + .3, .15); look(nB, 6, 0, T5 + .35); sfx2(ib, 'AAAH!', 690, 600, T5, { size: 90, fill: '#e8e0d0', stroke: '#0a0608', hold: .8 }); darkWash(ib, .4); vign(ib, .9); pz(ib, L('n23') - .05, L('n24'), 1, 1.1, 600, 900);
    // C: the wall whispers his name
    const eC = closeFace(C, 'eliL', b => cell(b), L('n24'), L('n25'), { z: 1.12, dir: -1, dim: .45 }); ex(eC, 'horror', 0); look(eC, 6, 0, L('n24') + .4); look(eC, 4, -2, L('n24') + 1.6); whisp(C, L('n24') + .3, L('n25') - .3, 'eli…', 600, 260); flicker2(C, L('n24'), L('n25'), '#000', .4);
    // D: he tries to warn him — the jaw cracks
    const nD = closeFace(D1, 'natej', b => cell(b), L('n25'), L('n26'), { z: 1.15, dim: .45 }); ex(nD, 'plead', 0); mflap(nD, L('n25') + .2, L('n25') + 1.4, 'plead', 'horror', .2); const T6 = L('n25') + 1.8; jaw(nD, T6, 2.8, .7); ex(nD, 'horror', T6 - .1, .05);
    tl.to(nD.x.head, { rotation: 18, svgOrigin: '0 -112', duration: .15, ease: 'steps(2)' }, T6 + .1).to(nD.x.head, { rotation: -10, svgOrigin: '0 -112', duration: .15, ease: 'steps(2)' }, T6 + .6); sfx2(D1, 'CRACK', 650, 420, T6 + .1, { size: 100, fill: '#e8dcd0', stroke: '#1a0004', hold: .5, rot: 8 }); sfx2(D1, 'CRACK', 260, 520, T6 + .6, { size: 80, fill: '#e8dcd0', stroke: '#1a0004', hold: .4, rot: -8 }); bleedMouth(nD, T6 + .3);
    // E: his eyes turn black
    const nE = closeFace(E, 'natej', b => cell(b), L('n26'), L('n27'), { z: 1.3, noBlink: 1, dim: .5 }); ex(nE, 'dead', 0); blackEyes(nE, L('n26') + .5, .25); const rE = redwash(E, 0); tl.to(rE, { opacity: .35, duration: .4 }, L('n26') + .5); tl.set(nE.x.head, { rotation: 6, svgOrigin: '0 -112' }, 0);
    // F: forced to crawl toward the bed
    const iF = inner(F, L('n27') - .05, L('d3'), 3); cell(iF); const eF = P('eliL', iF, 690, 1150, { scale: 1.8, dir: -1 }); ex(eF, 'horror', 0); blanketFG(iF, 500, 880, 1000); for (let i = 0; i < 14; i++) tl.set(eF.root, { x: rnd(-4, 4) }, L('n27') + i * .2); darkWash(iF, .35);
    const cw = html(iF, '<g></g>').firstChild, cr = P('natej', cw, 200, 1400, { scale: 1.6 }); ex(cr, 'dgrin', 0); blackEyes(cr, 0, .01); tl.set([cr.legL, cr.legR, cr.shadow], { opacity: 0 }, 0); tl.set(cr.x.head, { rotation: 30, svgOrigin: '0 -112' }, 0);
    tl.fromTo(cw, { x: 0 }, { x: 300, duration: D('n27') + .4, ease: 'steps(12)', immediateRender: false }, L('n27') - .05);
    for (let i = 0; i < 7; i++) { const t = L('n27') + i * .42; tl.to(cr.armL, { rotation: i % 2 ? -40 : -120, duration: .2, ease: 'steps(2)', transformOrigin: TOP }, t).to(cr.armR, { rotation: i % 2 ? -120 : -40, duration: .2, ease: 'steps(2)', transformOrigin: TOP }, t); }
    redwash(iF, .25); vign(iF, .9); pz(iF, L('n27') - .05, L('d3'), 1, 1.15, 600, 1100);
    // G: "Would you like me to make it stop?"
    const nG = closeFace(G, 'natej', b => cell(b), L('d3'), L('c2'), { z: 1.2, noBlink: 1, dim: .55, s: 6, y: 1700 }); ex(nG, 'dgrin', 0); blackEyes(nG, 0, .01); bloodStreak(nG, 0); tl.set(nG.x.head.lastChild, { opacity: 1 }, 0); tl.set(nG.x.head, { rotation: -22, svgOrigin: '0 -112' }, 0); mflap(nG, L('d3') + .1, L('d3') + D('d3') - .1); redwash(G, .3); vign(G, .9);
    // H: "Yes."
    const eH = closeFace(H, 'eliL', b => cell(b), L('c2') - .1, L('bo'), { z: 1.06, dir: -1, dim: .5 }); ex(eH, 'tearful', 0); tears(eH, L('c2') - .1, 2); tl.to(eH.x.m.o, { opacity: 1, duration: .05 }, L('c2')); tl.to(eH.x.m.o, { opacity: 0, duration: .05 }, L('c2') + .45);
    // I: the lights go out — strobe
    html(I, `<rect width="900" height="1600" fill="#000"/>`); const fr = html(I, `<g opacity="0"></g>`).firstChild; cell(fr); const eI = P('eliL', fr, 690, 1150, { scale: 1.8, dir: -1 }); ex(eI, 'panic', 0); blanketFG(fr, 500, 880, 1000); shadowFg(fr, 520, 1240, 1.0); darkWash(fr, .3);
    [.25, .9, 1.35, 2.0, 2.5].forEach((d, i) => { tl.set(fr, { opacity: 1 }, L('bo') + d).set(fr, { opacity: 0 }, L('bo') + d + .07); }); sfx2(I, 'CLUNK', 450, 800, L('bo') + .05, { size: 90, fill: '#cfd6e6', stroke: '#0b0d14', hold: .3 });
    // J: the demon emerges — "Can I come into your house next?"
    html(J, `<rect width="900" height="1600" fill="#060001"/>`); dust(J, L('em'), L('j3'), 30, '#ff5a2a', .55); const dJw = html(J, '<g></g>').firstChild; const dJ = demonFace(dJw, 450, 800, .9); tl.fromTo(dJw, { y: 900 }, { y: 0, duration: 1.3, ease: 'power2.out', immediateRender: false }, L('em'));
    tl.set(dJ.eyes, { opacity: 0 }, 0); flick(dJ.eyes, L('em') + 1.2, L('em') + 1.7, 0, 1, .06); jawTalk(dJ.jaw, L('d4') + .1, L('d4') + D('d4') - .1, 46); pz(J, L('em'), L('j3'), 1, 1.25, 450, 700); vign(J, .85);
    // K: FINAL JUMPSCARE, cut to black, end tag
    beast(K, L('j3'), { s1: 1.6, d: .3 }); const mk2 = K.querySelector('.mouth'); tl.to(mk2, { scaleY: 1.45, duration: .6, ease: 'power2.in' }, L('j3') + .3); blackAt(K, L('j3') + 1.4);
    const tag = html(K, `<g opacity="0"><text x="450" y="780" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="92" fill="#9a0810" style="letter-spacing:3px">DON'T LET IT IN.</text><text x="450" y="870" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="44" fill="#a8a0a0">Part 3 coming soon</text></g>`).firstChild;
    tl.fromTo(tag, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: false }, L('j3') + 1.9);
  }

  /* hands: sleeve covers the wrist so fists don't read as a raised finger */
  document.querySelectorAll('#s1 .armL,#s1 .armR,#s2 .armL,#s2 .armR,#s3 .armL,#s3 .armR,#s4 .armL,#s4 .armR,#s5 .armL,#s5 .armR').forEach(a => { const ls = a.querySelectorAll(':scope > line'); if (ls.length >= 2) { ls[0].setAttribute('y2', '38'); ls[1].setAttribute('stroke-width', '0'); } const cs = a.querySelectorAll(':scope > circle'); if (cs[0]) cs[0].setAttribute('r', '11'); if (cs[1]) cs[1].setAttribute('r', '0'); });
