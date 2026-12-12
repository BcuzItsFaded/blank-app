  /* ===================== THE DEVIL MADE ME DO IT: scenes ===================== */
  const cuts = (sc, ts, first0) => ts.slice(0, -1).map((t, i) => { const g = vw(sc, i ? t - .1 : (first0 ? 0 : t - .2), ts[i + 1], i ? .1 : (first0 ? .01 : .3)); if (i === 0 && first0) tl.set(g, { opacity: 1 }, 0); return g; });
  const dimv = (p, a = .25) => html(p, `<rect width="900" height="1600" fill="#000" opacity="${a}"/>`);
  const closeFace = (v, who, bgfn, t0, t1, o = {}) => { const b = blurBG(v); bgfn(b); dimv(v, o.dim ?? .35); const c = CU(v, who, { dir: o.dir || 1, s: o.s, y: o.y, hold: o.hold }); if (!o.noBlink) blink2(c, t0, t1); if (!o.still) pz(v, t0, t1, 1, o.z || 1.1, 450, 650); return c; };
  const pz = (g, t0, t1, s0, s1, ox, oy, ease = 'none') => tl.fromTo(g, { scale: s0, svgOrigin: `${ox} ${oy}` }, { scale: s1, svgOrigin: `${ox} ${oy}`, duration: t1 - t0, ease, immediateRender: false }, t0);

  const inner = (v, t0, t1, a = 7) => { const o = html(v, '<g></g>').firstChild; if (t0 != null) { tl.fromTo(o, { x: -a, y: -a * .4 }, { x: a, y: a * .4, duration: t1 - t0, ease: 'sine.inOut', immediateRender: false }, t0); } return html(o, '<g></g>').firstChild; };
  const sway = (c, t0, t1, a = 2.5, per = 1.7) => tl.fromTo(c.x.head, { rotation: -a }, { rotation: a, svgOrigin: '0 -112', duration: per, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / per)), ease: 'sine.inOut', immediateRender: false }, t0);
  const dust = (p, t0, t1, n = 16, col = '#c8ccd8', op = .35) => { for (let i = 0; i < n; i++) { const x = rnd(0, 900), y = rnd(200, 1400), r = rnd(1.5, 4); const d = html(p, `<circle cx="${x | 0}" cy="${y | 0}" r="${r.toFixed(1)}" fill="${col}" opacity="${(op * rnd(.4, 1)).toFixed(2)}"/>`).firstChild; tl.fromTo(d, { x: 0, y: 0 }, { x: rnd(-60, 60), y: rnd(-140, -40), duration: t1 - t0 + .4, ease: 'none', immediateRender: false }, Math.max(0, t0 - .2)); } };
  const bolt = (p, t, win = true) => { const w = html(p, `<g opacity="0">${win ? '<rect x="66" y="306" width="238" height="318" fill="#e8f0ff"/><path d="M200 310 L170 420 L200 420 L160 560" stroke="#fff" stroke-width="6" fill="none"/>' : ''}<rect width="900" height="1600" fill="#c8d8ff" opacity=".18"/></g>`).firstChild; tl.set(w, { opacity: 1 }, t).set(w, { opacity: 0 }, t + .07).set(w, { opacity: .8 }, t + .14).to(w, { opacity: 0, duration: .35 }, t + .2); };
  const flicker2 = (p, t0, t1, col = '#000', hi = .35) => { const r = html(p, `<rect width="900" height="1600" fill="${col}" opacity="0"/>`).firstChild; for (let t = t0 + rnd(.3, 1.2); t < t1 - .3; t += rnd(1.2, 2.6)) { tl.set(r, { opacity: hi }, t).set(r, { opacity: 0 }, t + .06).set(r, { opacity: hi * .7 }, t + .12).set(r, { opacity: 0 }, t + .2); } return r; };
  const torchSweep = (p, pts, t0, r = 470) => { const id = 'tsw' + Math.floor(rnd(0, 1e6)); const g = html(p, `<defs><radialGradient id="${id}" cx="0" cy="0" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".65" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".82"/></radialGradient></defs><g><rect x="-3000" y="-3600" width="6000" height="7200" fill="url(#${id})"/></g>`).lastChild; gsap.set(g, { x: pts[0][0], y: pts[0][1] }); let t = t0; pts.slice(1).forEach(([x, y, d]) => { tl.to(g, { x, y, duration: d, ease: 'sine.inOut' }, t); t += d; }); return g; };
  const whispers = (p, t0, t1) => { for (let t = t0, i = 0; t < t1; t += .45, i++) { const x = 560 + rnd(0, 280), y = 420 + rnd(0, 700); const w = html(p, `<g opacity="0"><text x="${x | 0}" y="${y | 0}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${rnd(30, 52) | 0}" fill="#dce8f4">nate…</text></g>`).firstChild; tl.fromTo(w, { opacity: 0, y: 0 }, { opacity: .85, y: -30, duration: .6, immediateRender: false }, t).to(w, { opacity: 0, duration: .6 }, t + .7); } };

  /* ---------- 1 · THE KITCHEN ---------- */
  {
    const S = Sn(1), sc = $('#s1');
    const [A, B, C, D1, E, F] = cuts(sc, [0, L('n1') - .1, L('n1') + 4.4, L('n2') - .05, L('n3') - .05, L('n4') - .05, Sn(2) + .15], true);
    dust(A, 0, L('n1'), 22, '#c86a5a', .4); const tc = titleCard(A); tl.fromTo(tc, { opacity: 0, scale: 1.08, transformOrigin: '450px 800px' }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out', immediateRender: false }, .25); flick(tc, 1.6, 2.0, .3, 1, .05);
    // B: the kitchen, the bodies, police lights
    const kb = inner(B, L('n1') - .1, L('n1') + 4.5); kitchenD(kb, { t0: L('n1') - .1, t1: L('n1') + 4.5 }); const pool = html(kb, `<ellipse cx="300" cy="1430" rx="300" ry="70" fill="#3a0206"/>`).firstChild; tl.fromTo(pool, { scale: .6, svgOrigin: '300 1430' }, { scale: 1.15, svgOrigin: '300 1430', duration: 4.6, ease: 'power1.out', immediateRender: false }, L('n1') - .1); bodies(kb); [600, 640, 668].forEach((x, i) => { const dr = html(kb, `<ellipse cx="${x}" cy="880" rx="5" ry="8" fill="#8a0a14" opacity="0"/>`).firstChild; for (let k = 0; k < 3; k++) tl.fromTo(dr, { y: 0, opacity: 1 }, { y: 300, opacity: 1, duration: .55, ease: 'power2.in', immediateRender: false }, L('n1') + .2 + i * .5 + k * 1.4).set(dr, { opacity: 0 }, L('n1') + .75 + i * .5 + k * 1.4); }); darkWash(kb, .2); vign(kb, .9); pz(kb, L('n1') - .1, L('n1') + 4.5, 1.05, 1.18, 450, 1300);
    // C: the brother at the table, laughing, slamming his head
    const kc = inner(C, L('n1') + 4.3, L('n2')); kitchenD(kc, { t0: L('n1') + 4.3, t1: L('n2') }); const lk = P('lukeH', kc, 450, 1600, { scale: 2.5 }); ex(lk, 'creepy', 0); tableD(kc, 1290); const lamp = html(kc, `<g transform="translate(450,0)"><g><path d="M0 0 V700" stroke="#111" stroke-width="5"/><path d="M-70 760 L-30 700 H30 L70 760Z" fill="#3a3a30"/><path d="M-70 760 L-300 1290 H300 L70 760Z" fill="#ffe8a8" opacity=".13"/><ellipse cx="0" cy="762" rx="40" ry="8" fill="#fff4c8"/></g></g>`).firstChild.firstChild; tl.fromTo(lamp, { rotation: -7, svgOrigin: '0 0' }, { rotation: 7, svgOrigin: '0 0', duration: .9, yoyo: true, repeat: 5, ease: 'sine.inOut', immediateRender: false }, L('n1') + 4.3); darkWash(kc, .15); vign(kc, .85);
    const t0 = L('n1') + 4.5; for (let i = 0; i < 4; i++) { const t = t0 + i * .75; tl.to(lk.bob, { y: 34, duration: .14, ease: 'power3.in' }, t).to(lk.bob, { y: 0, duration: .4, ease: 'power2.out' }, t + .16); sfx2(kc, 'THUD', 450, 1200, t + .14, { size: 80, fill: '#d8d0c8', stroke: '#1a0004', hold: .4, rot: i % 2 ? 6 : -6 }); }
    tl.fromTo(lk.x.head, { rotation: -4 }, { rotation: 4, duration: .18, yoyo: true, repeat: 14, immediateRender: false }, t0);
    // D: the trial
    const kd = inner(D1, L('n2') - .05, L('n3')); court(kd); const gv = html(kd, `<g transform="translate(800,690)"><g><rect x="-8" y="-10" width="16" height="110" rx="6" fill="#3a2010" transform="rotate(-70)"/><rect x="-40" y="-26" width="60" height="40" rx="10" fill="#5a3418"/></g></g>`).firstChild.firstChild; tl.fromTo(gv, { rotation: 0, y: -60, svgOrigin: '60 0' }, { rotation: 0, y: 0, duration: .12, ease: 'power4.in', immediateRender: false }, L('n2') + 2.4); sfx2(kd, 'BANG', 740, 600, L('n2') + 2.52, { size: 80, fill: '#e8d8b8', stroke: '#1a0a00', hold: .5 }); const lc = P('luke', kd, 450, 1460, { scale: 2.2 }); ex(lc, 'creepy', 0); look(lc, 0, 0, 0); sway(lc, L('n2'), L('n3'), 5, .9); standFront(kd); vign(kd, .85); pz(kd, L('n2') - .05, L('n3'), 1, 1.12, 450, 1000); blink2(lc, L('n2'), L('n3'));
    // E: "The devil made me do it."
    const le = closeFace(E, 'luke', b => court(b), L('n3'), L('n4'), { z: 1.18, noBlink: 1 }); ex(le, 'creepy', 0); ex(le, 'dgrin', L('n3') + .9, .08); ex(le, 'creepy', L('n3') + 1.6, .08); tl.to(le.x.head, { rotation: 9, svgOrigin: '0 -112', duration: 1.4 }, L('n3'));
    const redE = dimv(E, 0); redE.firstChild.setAttribute('fill', '#a0000a'); tl.fromTo(redE.firstChild, { opacity: 0 }, { opacity: .3, duration: .08, yoyo: true, repeat: 3, immediateRender: false }, L('n3') + .9);
    // F: Nate, three weeks later
    const nf = closeFace(F, 'nate', b => bedroom(b), L('n4'), Sn(2), { z: 1.12 }); sway(nf, L('n4'), Sn(2), 2, 1.5); bolt(F, L('n4') + 2.2, false); ex(nf, 'uneasy', 0); look(nf, 4, 0, L('n4') + .4); look(nf, -3, 0, L('n4') + 1.8);
  }

  /* ---------- 2 · THE CLOSET ---------- */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S);
    const [A, B, C, D1, E, F] = cuts(sc, [S, L('w1') - .05, L('n6') - .05, L('n7') - .05, L('n8') - .05, L('j1'), Sn(3) + .15]);
    // A: bedroom, 3:13
    const ia = inner(A, S, L('w1')); const ba = bedroom(ia); bolt(ia, S + 1.2); const na = P('nate', ia, 220, 1330, { scale: 1.9 }); ex(na, 'sleepy', 0); breathe(na, S, L('w1')); tl.to(ba.dr, { scaleX: .8, transformOrigin: '100% 50%', duration: 3, ease: 'sine.inOut' }, S + 1.5); const colon = html(ia, `<rect x="412" y="952" width="14" height="40" fill="#08080a" opacity="0"/>`).firstChild; for (let t = S; t < L('w1'); t += 1) tl.set(colon, { opacity: 1 }, t + .5).set(colon, { opacity: 0 }, t + 1); bedFront(ia, 0, 470); darkWash(ia, .25); vign(ia, .9);
    tl.set(ba.dr, { scaleX: .92, transformOrigin: '100% 50%' }, 0); ex(na, 'uneasy', L('n5') + 2.2, .4); look(na, 6, 0, L('n5') + 2.4); pz(ia, S, L('w1'), 1, 1.12, 420, 980);
    // B: the closet whispers
    const ib = inner(B, L('w1') - .05, L('n6'), 4); const bb = bedroom(ib); tl.fromTo(bb.dr, { scaleX: .8 }, { scaleX: .7, transformOrigin: '100% 50%', duration: 2.4, immediateRender: false }, L('w1')); for (let t = L('w1') + 1.4; t < L('n6') - .6; t += 1.1) [bb.eyes].forEach(e => tl.to(e, { scaleY: .1, transformOrigin: '50% 50%', duration: .06, yoyo: true, repeat: 1 }, t)); darkWash(ib, .1); vign(ib, .75); whispers(ib, L('w1'), L('n6') - .3); tl.to(bb.eyes, { opacity: 1, duration: .5 }, L('w1') + .5).to(bb.eyes, { opacity: 0, duration: .2 }, L('n6') - .5);
    pz(ib, L('w1') - .05, L('n6'), 1.6, 2.0, 710, 700);
    // C: he walks to the closet and opens it
    const ic = inner(C, L('n6') - .05, L('n7')); const bc = bedroom(ic); tl.set(bc.dr, { scaleX: .7, transformOrigin: '100% 50%' }, 0); const nc = P('nate', ic, 240, 1440, { scale: 2.5 }); ex(nc, 'uneasy', 0); darkWash(ic, .25); vign(ic, .9);
    walk(nc, L('n6') + .2, 2.4, .5, 10); tl.to(nc.pos, { x: 470, duration: 2.4, ease: 'power1.inOut' }, L('n6') + .2); sway(nc, L('n6') + 2.6, L('n7'), 3, .8); rest(nc, L('n6') + 2.6);
    tl.fromTo(nc.armR, { rotation: 0 }, { rotation: -70, duration: .5, transformOrigin: TOP, immediateRender: false }, L('cl') - .3);
    tl.fromTo([bc.dl, bc.dr], { scaleX: i => i ? .7 : 1 }, { scaleX: .12, duration: 1.4, ease: 'power1.inOut', transformOrigin: i => i ? '100% 50%' : '0% 50%', immediateRender: false }, L('cl'));
    sfx2(ic, 'CREEEAK', 520, 330, L('cl') + .1, { size: 70, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.4 }); ex(nc, 'guarded', L('cl') + .2, .3); pz(ic, L('n6') - .05, L('n7'), 1, 1.1, 650, 900);
    // D: there was nothing
    const id = inner(D1, L('n7') - .05, L('n8'), 5); closetIn(id); const hgs = html(id, `<g transform="translate(450,330)"><g><path d="M-40 0 v18 l-46 50 h92 l-46 -50" stroke="#6a6a72" stroke-width="5" fill="none"/></g></g>`).firstChild.firstChild; tl.fromTo(hgs, { rotation: -9, svgOrigin: '-40 0' }, { rotation: 9, svgOrigin: '-40 0', duration: .7, yoyo: true, repeat: 2, ease: 'sine.inOut', immediateRender: false }, L('n7')); dust(id, L('n7'), L('n8'), 14); pz(id, L('n7') - .05, L('n8'), 1, 1.08, 450, 800);
    // E: breath on the neck
    const ne = closeFace(E, 'nate', b => closetIn(b), L('n8'), L('j1'), { z: 1.08 });
    const ghost = html(E, `<g opacity="0"><ellipse cx="770" cy="500" rx="125" ry="175" fill="#d8dcd8" opacity=".5" style="filter:blur(14px)"/><ellipse cx="735" cy="470" rx="22" ry="34" fill="#000"/><ellipse cx="805" cy="470" rx="22" ry="34" fill="#000"/><ellipse cx="770" cy="580" rx="26" ry="44" fill="#000" opacity=".85"/></g>`).firstChild;
    ex(ne, 'neutral', 0); sway(ne, L('n8'), L('n8') + 1.3, 1.5, .6); ex(ne, 'shock', L('n8') + 1.4, .15); look(ne, 6, 0, L('n8') + 1.6, .3); tl.to(ghost, { opacity: .75, duration: 1.6, ease: 'power1.in' }, L('n8') + .6);
    const fog = html(E, `<g opacity="0"><ellipse cx="600" cy="760" rx="90" ry="40" fill="#e8f0f8" style="filter:blur(12px)"/></g>`).firstChild; [0, 1.3].forEach(d => tl.fromTo(fog, { opacity: 0, x: 0 }, { opacity: .6, x: -40, duration: .6, yoyo: true, repeat: 1, immediateRender: false }, L('n8') + .4 + d));
    // F: JUMPSCARE
    jumpscare(F, L('j1'), 'pale'); const fb = html(F, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.set(fb, { opacity: 1 }, L('j1') + 1.5);
  }

  /* ---------- 3 · THE PRISON ---------- */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S);
    const [A, B, C, D1, E] = cuts(sc, [S, L('n9') + 2.7, L('b1') - .05, L('ch') - .05, L('j2'), Sn(4) + .15]);
    // A: visiting booth, wide
    const ia = inner(A, S, L('n9') + 2.8); visit(ia); const nA = P('nate', ia, 210, 1480, { scale: 2.6, hold: PH }), lA = P('luke', ia, 690, 1480, { scale: 2.6, dir: -1, hold: PH }); ex(nA, 'uneasy', 0); ex(lA, 'empty', 0);
    html(ia, `<rect x="440" y="160" width="24" height="1060" fill="#5a625a"/><rect x="464" y="160" width="436" height="1060" fill="#9ac0c8" opacity=".09"/>`); html(ia, `<rect y="1180" width="900" height="420" fill="#1a1e1a"/><rect y="1170" width="900" height="24" fill="#4a524a"/>`);
    tl.set([nA.armR], { rotation: -150, transformOrigin: TOP }, 0); tl.set([lA.armR], { rotation: -150, transformOrigin: TOP }, 0); darkWash(ia, .15); flicker2(ia, S, L('n9') + 2.8, '#000', .4); vign(ia, .85); sway(nA, S, L('n9') + 2.8, 3, 1.1); sway(lA, S, L('n9') + 2.8, 4, .8); blink2(nA, S, L('n9') + 2.8); pz(ia, S, L('n9') + 2.8, 1, 1.1, 450, 900);
    // B: CU through the glass: missing nails, blood on his lips
    const ib = inner(B, L('n9') + 2.7, L('b1'), 4); const blb = blurBG(ib); visit(blb); dimv(ib, .3); const lb = CU(ib, 'luke', {}); ex(lb, 'empty', 0); blink2(lb, L('n9'), L('b1')); sway(lb, L('n9') + 2.7, L('b1'), 3, 1.3); const hB = glassHands(ib, 450, 1250, 1.2); for (let i = 0; i < 6; i++) tl.fromTo(hB, { y: 0 }, { y: -10, duration: .06, yoyo: true, repeat: 1, immediateRender: false }, L('n9') + 3.0 + i * .5); flicker2(ib, L('n9') + 2.7, L('b1'), '#000', .3); glassFX(ib); vign(ib, .8); pz(ib, L('n9') + 2.7, L('b1'), 1, 1.12, 450, 900);
    // C: "Never say yes!"
    const ic = inner(C, L('b1') - .05, L('ch'), 4); const blc = blurBG(ic); visit(blc); dimv(ic, .3); const lcu = CU(ic, 'luke', {}); ex(lcu, 'plead', 0); look(lcu, 0, 0, 0); glassFX(ic); vign(ic, .8); pz(ic, L('b1') - .05, L('ch'), 1.05, 1.22, 450, 700);
    const hC = glassHands(ic, 450, 1250, 1.2); tl.fromTo(hC, { y: 0 }, { y: -30, duration: .08, yoyo: true, repeat: 1, immediateRender: false }, L('b1') + 2.6); ex(lcu, 'horror', L('b1') + 2.2, .15);
    tl.fromTo(lcu.x.head, { x: 0 }, { x: 6, duration: .05, yoyo: true, repeat: 16, immediateRender: false }, L('b1') + 2.3); sfx2(ic, 'BANG', 450, 1080, L('b1') + 2.65, { size: 100, fill: '#e8e0d8', stroke: '#1a0004', hold: .6 });
    // D: something else takes over
    const idd = inner(D1); const bld = blurBG(idd); visit(bld); dimv(idd, .4); const ld = CU(idd, 'luke', {}); ex(ld, 'empty', 0); glassFX(idd);
    const rD = html(idd, `<rect width="900" height="1600" fill="#a0000a" opacity="0" style="mix-blend-mode:multiply"/>`).firstChild; vign(idd, .9);
    tl.to(ld.x.head, { rotation: 24, svgOrigin: '0 -112', duration: .1, ease: 'steps(2)' }, L('ch') + .3).to(ld.x.head, { rotation: -14, svgOrigin: '0 -112', duration: .1, ease: 'steps(2)' }, L('ch') + .7).to(ld.x.head, { rotation: 8, svgOrigin: '0 -112', duration: .5 }, L('ch') + 1.1);
    ex(ld, 'dgrin', L('ch') + .7, .05); blackEyes(ld, L('ch') + .7, .05); flick(rD, L('ch') + .6, L('ch') + 1.6, 0, .5, .06); tl.set(rD, { opacity: .35 }, L('ch') + 1.7);
    ex(ld, 'demon', L('d1'), .1); jaw(ld, L('d1') + .1, 2.4, 1.4); bleedMouth(ld, L('d1') + .2); pz(idd, L('ch') - .05, L('j2'), 1.05, 1.3, 450, 640, 'power1.in');
    // E: he slams his face into the glass
    const ie = inner(E); html(ie, `<rect width="900" height="1600" fill="#100808"/>`); const ief = inner(ie); const blE = blurBG(ief); visit(blE); const le = CU(ief, 'luke', { s: 6.4, y: 1740 }); ex(le, 'demon', 0); blackEyes(le, 0, .01); tl.set(le.x.m.open, { scaleY: 2.2, transformOrigin: '50% 0%' }, 0);
    tl.fromTo(ief, { scale: .7, svgOrigin: '450 650' }, { scale: 1.25, svgOrigin: '450 650', duration: .14, ease: 'power4.in', immediateRender: false }, L('j2'));
    const ck = crack(ie, 450, 640); tl.set(ck, { opacity: 1 }, L('j2') + .14); const sm = html(ie, `<g opacity="0">${splat(450, 620, 3.2, '#8a0610', .85)}</g>`).firstChild; tl.set(sm, { opacity: 1 }, L('j2') + .16);
    const fl = html(ie, `<rect width="900" height="1600" fill="#fff" opacity="0"/>`).firstChild; tl.fromTo(fl, { opacity: .9 }, { opacity: 0, duration: .2, immediateRender: false }, L('j2') + .14); shake(E, L('j2') + .14, 24, .8);
    sfx2(ie, 'SMASH!', 450, 1150, L('j2') + .16, { size: 130, fill: '#ff3a3a', stroke: '#000', hold: 1.2 });
    const eb = html(ie, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.to(eb, { opacity: 1, duration: .3 }, Sn(4) - .5);
  }

  /* ---------- 4 · THE RECORDING ---------- */
  {
    const S = Sn(4), sc = $('#s4'); sceneIn(4, S);
    const [A, B, C, D1, E, F] = cuts(sc, [S, L('n11') - .05, L('n12') - .05, L('n14') - .05, L('n15') - .05, L('j3'), Sn(5) + .15]);
    // A: setting up the camera
    const ia = inner(A, S, L('n11')); bedroom(ia); bolt(ia, S + 2.4); const nA = P('nate', ia, 300, 1420, { scale: 2.1 }); ex(nA, 'determined', 0); blink2(nA, S, L('n11')); ex(nA, 'sleepy', S + 2.0, .4); tl.to(nA.armR, { rotation: 0, duration: .5, transformOrigin: TOP }, S + 1.8); tl.to(nA.pos, { x: 220, duration: 1.2, ease: 'power1.inOut' }, S + 2.0); walk(nA, S + 2.0, 1.2, .4, 6);
    const tri = html(ia, `<g transform="translate(640,1420)"><path d="M0 -380 L-90 0 M0 -380 L90 0 M0 -380 V0" stroke="#222" stroke-width="10"/><rect x="-70" y="-470" width="140" height="90" rx="12" fill="#1a1a1a" stroke="#444" stroke-width="4"/><circle cx="-70" cy="-425" r="34" fill="#111" stroke="#555" stroke-width="5"/><circle cx="-70" cy="-425" r="14" fill="#2a4a6a"/><circle class="rl" cx="50" cy="-455" r="8" fill="#ff2a2a"/></g>`).firstChild;
    flick(tri.querySelector('.rl'), S + 1, L('n11'), 0, 1, .5); tl.fromTo(nA.armR, { rotation: 0 }, { rotation: -80, duration: .5, transformOrigin: TOP, immediateRender: false }, S + .6); darkWash(ia, .2); vign(ia, .9); pz(ia, S, L('n11'), 1, 1.1, 450, 1000);
    // B: watching the footage the next morning
    const nb = closeFace(B, 'nate', b => bedroom(b), L('n11'), L('n12'), { z: 1.1, dim: .45 }); ex(nb, 'neutral', 0); ex(nb, 'sick', L('n11') + 1.0, .3); look(nb, 0, 3, L('n11')); tl.fromTo(nb.armR, { rotation: 0 }, { rotation: 150, duration: .45, ease: 'power2.out', transformOrigin: TOP, immediateRender: false }, L('n11') + 1.4); tl.fromTo(nb.x.head, { x: 0 }, { x: 3, duration: .07, yoyo: true, repeat: 20, immediateRender: false }, L('n11') + 1.5); html(B, `<g><rect x="230" y="1290" width="440" height="330" rx="24" fill="#2a2c34" stroke="#7ab8ff" stroke-width="5" stroke-opacity=".55"/><circle cx="450" cy="1420" r="24" fill="#3c3f4a"/><path d="M240 1292 H660" stroke="#bfe0ff" stroke-width="6" opacity=".8"/></g>`);
    const lg = html(B, `<rect width="900" height="1600" fill="#7ab8ff" opacity=".16" style="mix-blend-mode:screen"/>`).firstChild; flick(lg, L('n11'), L('n12'), .1, .2, .15);
    // C: night vision — the body rises, limbs twist backward
    const ic = nvWrap(C); bedroom(ic); dust(ic, L('n12'), L('n14'), 20, '#fff', .5); html(ic, `<rect x="180" y="1080" width="600" height="60" rx="16" fill="#c8d0d8"/><rect x="180" y="1140" width="600" height="160" fill="#4a5a7a"/><rect x="160" y="980" width="40" height="320" fill="#3a2a1a"/>`);
    const lev = html(ic, `<g></g>`).firstChild; const rot = html(lev, `<g transform="translate(730,1030) rotate(-90)"></g>`).firstChild; const body = P('nate', rot, 0, 0, { scale: 2.05 }); ex(body, 'shut', 0); tl.set(body.shadow, { opacity: 0 }, 0);
    for (let i = 0; i < 4; i++) tl.fromTo(lev, { y: 0 }, { y: -6, duration: .05, yoyo: true, repeat: 3, immediateRender: false }, L('n12') + .1 + i * .25); const T = L('n12') + 1.1; tl.to(lev, { y: -300, duration: 2.6, ease: 'power1.inOut' }, T); tl.to(lev, { y: -280, duration: .8, yoyo: true, repeat: 6, ease: 'sine.inOut' }, T + 2.6);
    const TW = L('n13'); tl.to(body.legL, { rotation: 150, duration: .3, ease: 'steps(3)' }, TW + .1).to(body.legR, { rotation: -165, duration: .3, ease: 'steps(3)' }, TW + .5).to(body.armL, { rotation: 175, duration: .3, ease: 'steps(3)' }, TW + .9).to(body.armR, { rotation: -170, duration: .3, ease: 'steps(3)' }, TW + 1.2);
    tl.to(body.x.head, { rotation: 160, svgOrigin: '0 -152', duration: .4, ease: 'steps(4)' }, TW + 1.6); ex(body, 'demon', TW + 2.0, .1); blackEyes(body, TW + 2.0); bloodT(body, TW + 2.2, 3);
    for (let i = 0; i < 14; i++) tl.set(lev, { x: rnd(-10, 10) }, TW + .1 + i * .15); tl.set(lev, { x: 0 }, TW + 2.3);
    sfx2(C, 'CRACK', 520, 600, TW + .2, { size: 80, fill: '#e8ffe8', stroke: '#001a00', hold: .4 }); sfx2(C, 'CRACK', 380, 720, TW + 1.0, { size: 80, fill: '#e8ffe8', stroke: '#001a00', hold: .4, rot: 6 });
    nvHud(C, L('n12') - .1, L('n14') + .1); pz(ic, L('n12') - .05, L('n14'), 1, 1.12, 450, 800);
    // D: crawling toward the camera
    const id = nvWrap(D1); bedroom(id); const cwr = html(id, '<g></g>').firstChild; const cr = P('nate', cwr, 450, 1250, { scale: 1.3 }); ex(cr, 'dgrin', 0); blackEyes(cr, 0, .01); tl.set([cr.legL, cr.legR, cr.shadow], { opacity: 0 }, 0); tl.set(cr.x.head, { rotation: 38, svgOrigin: '0 -112' }, 0); bloodStreak(cr, 0); tl.set(cr.x.head.lastChild, { opacity: 1 }, 0);
    tl.fromTo(cwr, { y: 0, scale: 1, svgOrigin: '450 1250' }, { immediateRender: false, y: 150, scale: 2.4, svgOrigin: '450 1250', duration: L('n15') - L('n14'), ease: 'steps(16)' }, L('n14'));
    for (let i = 0; i < 8; i++) { const t = L('n14') + i * .45; tl.to(cr.armL, { rotation: i % 2 ? -40 : -120, duration: .2, ease: 'steps(2)', transformOrigin: TOP }, t).to(cr.armR, { rotation: i % 2 ? -120 : -40, duration: .2, ease: 'steps(2)', transformOrigin: TOP }, t); }
    html(id, `<defs><linearGradient id="flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".35" stop-color="#000" stop-opacity=".97"/></linearGradient></defs><rect y="1180" width="900" height="420" fill="url(#flr)"/>`);
    nvHud(D1, L('n14') - .1, L('n15') + .1);
    // E: face pressed against the lens
    const ie = nvWrap(E); html(ie, `<rect width="900" height="1600" fill="#1a1a1a"/>`); const fe = CU(ie, 'nate', { s: 7.2, y: 2020 }); ex(fe, 'dgrin', 0); blackEyes(fe, 0, .01); bloodStreak(fe, 0); tl.set(fe.x.head.lastChild, { opacity: 1 }, 0); tl.to(fe.x.head, { rotation: -12, svgOrigin: '0 -112', duration: 3 }, L('n15'));
    ex(fe, 'demon', L('d2'), .1); jaw(fe, L('d2') + .1, 1.6, .6); tl.to(fe.x.m.open, { scaleY: 1, duration: .3 }, L('d2') + 2.4);
    html(ie, `<ellipse cx="450" cy="900" rx="200" ry="80" fill="#e8ffe8" opacity=".08" style="filter:blur(20px)"/><defs><radialGradient id="lens" cx="50%" cy="50%" r="55%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".95"/></radialGradient></defs><rect width="900" height="1600" fill="url(#lens)"/>`);
    pz(ie, L('n15') - .05, L('j3'), 1, 1.12, 450, 760); nvHud(E, L('n15') - .1, L('j3') + .1);
    // F: lunge
    const jf = jumpscare(F, L('j3'), 'demon', { filter: NVF, s0: .4, s1: 1.4, d: .16 }); nvHud(F, L('j3') - .1, L('j3') + 1.4);
    const st = html(F, `<g opacity="0"><rect width="900" height="1600" fill="#222"/>${Array.from({ length: 160 }, () => `<rect x="${rnd(0, 900) | 0}" y="${rnd(0, 1600) | 0}" width="${rnd(4, 120) | 0}" height="3" fill="#ddd"/>`).join('')}</g>`).firstChild;
    tl.set(st, { opacity: 1 }, L('j3') + 1.3); for (let i = 0; i < 6; i++) tl.set(st, { y: rnd(-200, 200) }, L('j3') + 1.3 + i * .08); tl.set(st, { opacity: 0 }, L('j3') + 1.8);
    const blk = html(F, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.set(blk, { opacity: 1 }, L('j3') + 1.8);
  }

  /* ---------- 5 · HER VOICE ---------- */
  {
    const S = Sn(5), sc = $('#s5'); sceneIn(5, S);
    const [A, B, C, D1, E, F, G] = cuts(sc, [S, L('n17') - .05, L('kn') - .1, L('n19') - .05, L('dr') - .05, L('cr') - .05, L('j4'), TM.total + .3]);
    // A: the call
    const na = closeFace(A, 'nate', b => bedroom(b), S, L('n17'), { z: 1.1, dim: .45, hold: PH });
    tl.set(na.armR, { rotation: -160, transformOrigin: TOP }, 0); tl.fromTo(na.armR, { x: 0 }, { x: 3, duration: .04, yoyo: true, repeat: 15, immediateRender: false }, S); sfx2(A, 'BZZT', 720, 380, S + .1, { size: 64, fill: '#cfe6ff', stroke: '#0a0a14', hold: .6, rot: 8 }); sway(na, S + 1.0, L('n17'), 1.5, 1.4); ex(na, 'neutral', 0); ex(na, 'shock', L('n16') + 1.6, .2); ex(na, 'empty', L('n16') + 2.6, .6);
    // B: blood on the cell wall
    const ib = inner(B, L('n17') - .05, L('kn'), 4); const cw = cellWall(ib); torchSweep(ib, [[220, 1150], [650, 1000, 1.4], [450, 700, 1.6]], L('n17'), 600); vign(ib, .85); cw.ws.forEach((w, i) => { const dr = w.querySelectorAll('path'); tl.fromTo(dr, { scaleY: .3, transformOrigin: '50% 0%' }, { scaleY: 1.25, duration: 3, ease: 'power1.out', immediateRender: false }, L('n18') + [0, .35, .8, 1.5, 1.85][i]); });
    cw.ws.forEach((w, i) => tl.fromTo(w, { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, L('n18') - .1 + [0, .35, .8, 1.5, 1.85][i]));
    pz(ib, L('n17') - .05, L('kn'), 1.15, 1.0, 450, 700, 'power1.out');
    // C: the knock; light under the door
    const ic = inner(C, L('kn') - .1, L('n19'), 4); const dc = doorIn(ic); tl.to(dc.feet, { x: 24, duration: .5, ease: 'sine.inOut', yoyo: true, repeat: 3 }, L('m1')); flick(dc.strip, L('m1'), L('n19'), .5, 1, .1); darkWash(ic, .2); vign(ic, .9);
    tl.fromTo(dc.feet, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, L('kn') - .05);
    [0, .45, .9].forEach((d, i) => { sfx2(ic, 'KNOCK', 330 + i * 120, 620 + i * 140, L('kn') + .15 + d, { size: 78, fill: '#e8dcd0', stroke: '#0a0608', hold: .4, rot: i % 2 ? 5 : -5 }); tl.fromTo(dc.door, { x: 0 }, { x: 4, duration: .05, yoyo: true, repeat: 1, immediateRender: false }, L('kn') + .15 + d); });
    pz(ic, L('kn') - .1, L('n19'), 1, 1.18, 450, 1000);
    // D: "Yes."
    const nd = closeFace(D1, 'nate', b => doorIn(b), L('n19'), L('dr'), { z: 1.1, dim: .4 }); ex(nd, 'tearful', 0); look(nd, 4, 0, 0); tears(nd, L('n19') + .3, 3); breathe(nd, L('n19'), L('dr')); ex(nd, 'hope', L('ye') - .1, .15); tl.to(nd.x.m.o, { opacity: 1, duration: .05 }, L('ye')); tl.to(nd.x.m.o, { opacity: 0, duration: .05 }, L('ye') + .5);
    // E: the door creaks open: something wearing her face
    const ie = inner(E, L('dr') - .05, L('cr'), 4); const de = doorIn(ie); flick(de.hall, L('dr') + .6, L('cr'), .55, 1, .09); const mom = P('mrot', de.fig, 450, 1260, { scale: 2.6 }); ex(mom, 'dead', 0); tl.set(mom.shadow, { opacity: 0 }, 0);
    const sil = html(de.fig, `<rect x="260" y="410" width="380" height="850" fill="#000" opacity=".8"/>`).firstChild; tl.to(sil, { opacity: .2, duration: 1.6 }, L('dr') + .9);
    tl.fromTo(de.leaf, { attr: { x: 260, width: 380 } }, { attr: { x: 612, width: 28 }, duration: 2.0, ease: 'power1.inOut', immediateRender: false }, L('dr') + .1); tl.fromTo(mom.root, { rotation: -2 }, { rotation: 2, transformOrigin: '50% 100%', duration: 1.1, yoyo: true, repeat: 2, ease: 'sine.inOut', immediateRender: false }, L('dr') + .5); tl.to(de.knob, { opacity: 0, duration: .3 }, L('dr') + .3); tl.set(de.strip, { opacity: 0 }, L('dr') + .2);
    sfx2(ie, 'CREEEAK', 450, 330, L('dr') + .2, { size: 74, fill: '#cfd6e6', stroke: '#0b0d14', hold: 1.6 }); darkWash(ie, .1); vign(ie, .9); pz(ie, L('dr') - .05, L('cr'), 1, 1.25, 450, 700);
    // F: the neck cracks. "Thank you."
    const mf = closeFace(F, 'mrot', b => doorIn(b), L('cr'), L('j4'), { z: 1.14, dim: .5, noBlink: 1 }); ex(mf, 'dead', 0); flicker2(F, L('cr'), L('j4'), '#000', .5);
    tl.to(mf.x.head, { rotation: -28, svgOrigin: '0 -112', duration: .25, ease: 'steps(3)' }, L('cr') + .15); sfx2(F, 'CRACK', 640, 420, L('cr') + .15, { size: 110, fill: '#e8dcd0', stroke: '#1a0004', hold: .7, rot: 8 });
    for (let i = 0; i < 10; i++) tl.set(mf.x.head, { x: rnd(-5, 5) }, L('cr') + .5 + i * .1); tl.set(mf.x.head, { x: 0 }, L('cr') + 1.6);
    ex(mf, 'dgrin', L('m2') - .05, .08); blackEyes(mf, L('m2') - .05, .08, '#fff'); bloodT(mf, L('m2'), 2);
    // G: final jumpscare, then black
    jumpscare(G, L('j4'), 'mom', { s0: .5, s1: 1.55, d: .3 }); const mg = G.querySelector('.mouth'); tl.to(mg, { scaleY: 1.5, duration: .6, ease: 'power2.in' }, L('j4') + .3);
    const bk = html(G, `<rect width="900" height="1600" fill="#000" opacity="0"/>`).firstChild; tl.set(bk, { opacity: 1 }, L('j4') + 1.25);
    const tag = html(G, `<g opacity="0"><text x="450" y="800" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="900" font-size="96" fill="#9a0810" style="letter-spacing:4px">NEVER SAY YES.</text><text x="450" y="890" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="44" fill="#a8a0a0">Part 2 coming soon</text></g>`).firstChild;
    tl.fromTo(tag, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: false }, L('j4') + 2.2);
  }

  /* hands: sleeve covers the wrist so fists don't read as a raised finger */
  document.querySelectorAll('#s1 .armL,#s1 .armR,#s2 .armL,#s2 .armR,#s3 .armL,#s3 .armR,#s4 .armL,#s4 .armR,#s5 .armL,#s5 .armR').forEach(a => { const ls = a.querySelectorAll(':scope > line'); if (ls.length >= 2) { ls[0].setAttribute('y2', '38'); ls[1].setAttribute('stroke-width', '0'); } const cs = a.querySelectorAll(':scope > circle'); if (cs[0]) cs[0].setAttribute('r', '11'); if (cs[1]) cs[1].setAttribute('r', '0'); });
