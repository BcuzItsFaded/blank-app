  /* ---------- expressive face rig ---------- */
  const EX = {
    neutral: { bl: 0, by: 0, lid: 3, m: 'flat', px: 0, py: 0, tear: 0, blush: 0, es: 1 },
    guarded: { bl: -10, by: 1, lid: 5, m: 'flat', px: -2, py: 1, tear: 0, blush: 0, es: 1 },
    shock: { bl: 0, by: -6, lid: 0, m: 'o', px: 0, py: 0, tear: 0, blush: 0, es: 1.22, pu: .7 },
    sad: { bl: 17, by: 1, lid: 6, m: 'frown', px: 0, py: 3, tear: 0, blush: 0, es: 1 },
    hurt: { bl: 21, by: 2, lid: 9, m: 'wob', px: -1, py: 3, tear: .9, blush: .3, es: 1.05 },
    tearful: { bl: 19, by: 1, lid: 7, m: 'wob', px: 0, py: 2, tear: 1, blush: .5, es: 1.08 },
    determined: { bl: -15, by: 2, lid: 6, m: 'flat', px: 0, py: 0, tear: 0, blush: 0, es: 1 },
    angry: { bl: -22, by: 3, lid: 8, m: 'grit', px: 0, py: 0, tear: 0, blush: .3, es: 1 },
    warm: { bl: 6, by: -2, lid: 7, m: 'smile', px: 0, py: 0, tear: 0, blush: .6, es: 1 },
    joy: { bl: 8, by: -4, lid: 9, m: 'big', px: 0, py: 0, tear: .8, blush: .7, es: 1.05 },
    hope: { bl: 14, by: -4, lid: 0, m: 'smallsmile', px: 0, py: -1, tear: 0, blush: .3, es: 1.12 },
    confused: { bl: 8, by: -3, lid: 2, m: 'wob', px: 2, py: -1, tear: 0, blush: 0, es: 1, asym: 1 },
    awkward: { bl: 10, by: -2, lid: 2, m: 'smirk', px: -4, py: 1, tear: 0, blush: .6, es: 1, asym: 1 },
    relief: { bl: 12, by: -3, lid: 9, m: 'smallsmile', px: 0, py: 1, tear: .5, blush: .5, es: 1 },
    sleepy: { bl: 8, by: 1, lid: 14, m: 'flat', px: 0, py: 2, tear: 0, blush: 0, es: 1 }
  };
  const MOS = ['flat', 'smile', 'smallsmile', 'big', 'frown', 'o', 'wob', 'smirk', 'grit', 'open'];
  const rig = (c, name, sh) => {
    const cs = CAST[name]; const h = c.eyes.parentNode; const ink = sh ? '#cfe0ff' : '#3a2a22', scl = sh ? '#eaf2ff' : '#fff', pup = sh ? '#0a0a16' : '#2a1a14', mf = sh ? 'none' : '#5a1020', skin = cs.skin;
    [c.eyes, c.bCalm, c.bWorry, c.mS, c.mO, c.sweat].forEach(e => e && e.remove());
    const eye = (sd) => `<g transform="translate(${sd * 16},5)"><g class="es${sd < 0 ? 'L' : 'R'}"><ellipse rx="8.4" ry="10.2" fill="${scl}" stroke="#00000030" stroke-width="1.5"/><g class="pu${sd < 0 ? 'L' : 'R'}"><circle r="${sh ? 4.4 : 5.6}" fill="${pup}"/><circle cx="2.2" cy="-2.6" r="2.1" fill="#fff"/></g><rect class="lid${sd < 0 ? 'L' : 'R'}" x="-13" y="-14" width="26" height="0" fill="${skin}"/></g></g>`;
    const brow = (sd) => `<g transform="translate(${sd * 16},-12)"><g class="br${sd < 0 ? 'L' : 'R'}"><path d="M-9.5 1 Q0 -3.5 9.5 1" stroke="${ink}" stroke-width="${sh ? 3 : 3.8}" fill="none" stroke-linecap="round"/></g></g>`;
    const M = `<g class="mo" transform="translate(0,0)">
      <g class="m_flat"><path d="M-8 24 H8" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/></g>
      <g class="m_smile" opacity="0"><path d="M-11 19 Q0 31 11 19" stroke="${ink}" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>
      <g class="m_smallsmile" opacity="0"><path d="M-8 22 Q0 28 8 22" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
      <g class="m_big" opacity="0"><path d="M-14 17 Q0 40 14 17Z" fill="${mf}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>${sh ? '' : '<path d="M-11 18 Q0 24 11 18Z" fill="#fff"/>'}</g>
      <g class="m_frown" opacity="0"><path d="M-9 27 Q0 18 9 27" stroke="${ink}" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>
      <g class="m_o" opacity="0"><ellipse cy="25" rx="6" ry="8.5" fill="${mf}" stroke="${ink}" stroke-width="3"/></g>
      <g class="m_wob" opacity="0"><path d="M-10 26 Q-7 21 -4 26 T2 26 T8 26 T10 25" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
      <g class="m_smirk" opacity="0"><path d="M-9 25 Q2 25 11 17" stroke="${ink}" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>
      <g class="m_grit" opacity="0"><rect x="-10" y="19" width="20" height="10" rx="3" fill="${sh ? 'none' : '#fff'}" stroke="${ink}" stroke-width="3"/><path d="M-10 24 H10 M-3 19 v10 M4 19 v10" stroke="${ink}" stroke-width="2"/></g>
      <g class="m_open" opacity="0"><ellipse cy="25" rx="9" ry="10" fill="${mf}" stroke="${ink}" stroke-width="3"/></g></g>`;
    const xf = html(h, `${eye(-1)}${eye(1)}${brow(-1)}${brow(1)}${M}<g class="bl" opacity="0"><ellipse cx="-27" cy="20" rx="9" ry="5.5" fill="#ff7a8a" opacity=".55"/><ellipse cx="27" cy="20" rx="9" ry="5.5" fill="#ff7a8a" opacity=".55"/></g><g class="tr" opacity="0"><path d="M-17 14 Q-22 26 -17 32 Q-12 26 -17 14Z" fill="#9fdcff" stroke="#e8f8ff" stroke-width="1.5"/><path d="M17 14 Q12 26 17 32 Q22 26 17 14Z" fill="#9fdcff" stroke="#e8f8ff" stroke-width="1.5"/></g>`);
    const q = s => xf.querySelector(s);
    c.x = { brL: q('.brL'), brR: q('.brR'), esL: q('.esL'), esR: q('.esR'), puL: q('.puL'), puR: q('.puR'), lidL: q('.lidL'), lidR: q('.lidR'), mo: q('.mo'), bl: q('.bl'), tr: q('.tr'), head: h, cur: 'flat' };
    c.x.m = {}; MOS.forEach(k => c.x.m[k] = q('.m_' + k)); c.sh = sh; return c;
  };
  const P = (k, p, x, y, o = {}) => { const c = rig(mk(k, p, x, y, { scale: o.scale || 1.55, dir: o.dir || 1, hold: o.hold || '', shadow: o.shadow }), k, false); if (!p.__fc) { let n = c.pos; while (n && n.parentNode !== p) n = n.parentNode; if (n) p.__fc = n; } return c; };
  const SH = (name, p, x, y, o = {}) => { const w = html(p, `<g transform="translate(${x},${y})" opacity="${o.op || .78}"><g transform="${o.flat ? `translate(${(o.dir || 1) * -210},16) skewX(${(o.dir || 1) * -52}) scale(1,.5)` : ''}"></g></g>`).firstChild; const c = rig(mk(name, w.firstChild, 0, 0, { scale: o.scale || 1.55, dir: o.dir || 1, shadow: false, hold: o.hold || '' }), name, true); c.wrap = w; if (o.flat && p.__fc) p.insertBefore(w.parentNode, p.__fc); return c; };
  const ex = (c, n, t, d = .3) => { const e = EX[n], x = c.x; if (!e) throw new Error('ex ' + n); const dir = 1;
    tl.to(x.brL, { rotation: -e.bl * dir - (e.asym ? 8 : 0), y: e.by - (e.asym ? 4 : 0), duration: d }, t).to(x.brR, { rotation: e.bl * dir, y: e.by, duration: d }, t);
    [x.esL, x.esR].forEach(g => tl.to(g, { scale: e.es, duration: d }, t));
    [x.puL, x.puR].forEach(g => tl.to(g, { x: e.px, y: e.py, scale: e.pu || 1, duration: d }, t));
    [x.lidL, x.lidR].forEach(l => tl.to(l, { attr: { height: e.lid }, duration: d }, t));
    MOS.forEach(k => tl.to(x.m[k], { opacity: k === e.m ? 1 : 0, duration: Math.min(d, .18) }, t));
    tl.to(x.tr, { opacity: c.sh ? 0 : e.tear, duration: d * 1.5 }, t).to(x.bl, { opacity: c.sh ? 0 : e.blush, duration: d * 1.5 }, t); x.cur = n; };
  const look = (c, px, py, t, d = .2) => { [c.x.puL, c.x.puR].forEach(g => tl.to(g, { x: px, y: py, duration: d }, t)); };
  const blink2 = (c, t0, t1) => { for (let t = t0 + .6 + rnd(0, .8); t < t1; t += 2.4 + rnd(0, 1.6)) [c.x.lidL, c.x.lidR].forEach(l => tl.to(l, { attr: { height: 26 }, duration: .07, yoyo: true, repeat: 1, ease: 'none' }, t)); };
  const tears = (c, t, n = 3) => { for (let i = 0; i < n; i++) { const d = html(c.x.head, `<path d="M-17 18 Q-22 28 -17 34 Q-12 28 -17 18Z" fill="#bfe8ff" opacity="0"/>`).firstChild; tl.fromTo(d, { opacity: 0, y: 0 }, { opacity: .95, y: 36, duration: 1.0, ease: 'power1.in', immediateRender: false }, t + i * .8).to(d, { opacity: 0, duration: .2 }, t + i * .8 + .85); } };
  const nod = (c, t, a = 6) => tl.to(c.x.head, { rotation: a, duration: .4, yoyo: true, repeat: 1 }, t);
  const tilt = (c, t, a, d = .6) => tl.to(c.x.head, { rotation: a, duration: d, ease: 'power2.inOut' }, t);
  const breathe = (c, t0, t1) => tl.fromTo(c.bob, { y: 0 }, { y: -3.5, duration: 1.3, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / 1.3) - 2), ease: 'sine.inOut', immediateRender: false }, t0);
  const push = (g, t0, t1, s0, s1, ox, oy, ease = 'none') => tl.fromTo(g, { scale: s0 }, { scale: s1, svgOrigin: `${ox} ${oy}`, duration: t1 - t0, ease, immediateRender: false }, t0);
  const blurBG = (p) => html(p, '<g style="filter:blur(10px)"></g>').firstChild;
  const CU = (p, k, o = {}) => { const c = P(k, p, o.x || 450, o.y || 1480, { scale: o.s || 5, dir: o.dir || 1, hold: o.hold || '' }); breathe(c, 0, TM.total); return c; };
  const CUS = (p, k, o = {}) => { const c = SH(k, p, o.x || 450, o.y || 1480, { scale: o.s || 5, dir: o.dir || 1, op: o.op || .92 }); breathe(c, 0, TM.total); return c; };
