  /* ============ 1 — COLD OPEN + DAWN ============ */
  {
    const S = Sn(1), sc = $('#s1'); sceneIn(1, S); const ov = html(sc, '');
    const hit = (t, fn) => { const g = shotC(sc, t[0], t[1]); fn(g); hR(g, t[0], .55, '#fff', .22); shake(g, t[0], 12, .25); return g; };
    // F1 Daniel's eyes snap open
    { const f = hFace(sc, 0, 1.4, 'archD', '#0c3a1a', '#000', 9, { whip: false, scare: false, glow: '#7dff6a' }); tl.fromTo(f.c.eyes, { scaleY: .05 }, { scaleY: 1, duration: .12, transformOrigin: '50% 50%', immediateRender: false }, .5); }
    // F2 hand + stone
    hit([1.4, 2.2], g => { bgR(g, '#1a0e04', '#000'); rg(g, 800, 450, 520, '#ffc840', .5); html(g, handSVG(800, 560, 1.15, '#c08a64')); html(g, `<g transform="translate(800,470) scale(4.4)"><path d="M-16 -4 L-8 -22 L6 -14 L16 -24 L22 -2 L10 12 L-10 10Z" fill="#0c0a12" stroke="#ffd040" stroke-width="3"/></g><path d="M800 470 L640 330 M800 470 L980 320 M800 470 L520 560 M800 470 L1080 560 M800 470 L760 250" stroke="#ffd040" stroke-width="8" fill="none" opacity=".85"/>`); });
    // F3 Sofia gold eyes
    hit([2.2, 3.0], g => { bgR(g, '#3a2a06', '#000'); const c = gm('sofiaJ', g, 800, fF(8), { scale: 8 }); glowG(c, '#ffd040', 36); });
    // F4 the god's mouth
    hit([3.0, 3.8], g => { bgR(g, '#04120a', '#000'); rg(g, 800, 420, 600, '#7dff6a', .35); const h = godHead(g, 800, 470, 2.6, true); tl.fromTo(h.jaw, { y: 0 }, { y: 34, duration: .4, immediateRender: false }, 3.0); zoomN(g, 3.0, .8, 1.0, 1.2, 800, 450, 'none'); });
    // F5 river of bones + dogs
    hit([3.8, 4.6], g => { bgRiver(g); const d1 = dogH(g, 300, 700, 1.7); tl.fromTo(d1, { x: 0, y: 40 }, { x: 600, y: -220, duration: .8, ease: 'power1.out', immediateRender: false }, 3.8); const d2 = dogH(g, 1100, 650, 1.4, -1); tl.fromTo(d2, { x: 0, y: 0 }, { x: -500, y: -120, duration: .8, ease: 'power1.out', immediateRender: false }, 3.8); });
    // F6 helmet cracking
    { const f = hFace(sc, 4.6, 5.4, 'yaotl', '#3a2606', '#000', 8, { whip: false, tremble: true }); html(f.g, '<path d="M800 150 L770 260 L820 330 L780 420 M830 190 L880 260 L850 300" stroke="#fff" stroke-width="7" fill="none"/>'); hR(f.g, 4.6, .6, '#fff', .2); }
    // F7 Daniel's smile
    { const f = hFace(sc, 5.4, 6.2, 'archD', '#0c3a1a', '#000', 8.6, { whip: false, scare: false }); html(f.g, '<path d="M690 590 Q800 700 910 590" stroke="#e8e0d0" stroke-width="10" fill="#14040a"/>'); tl.fromTo(f.g, { scale: 1.05 }, { scale: 1.3, duration: .8, smoothOrigin: false, svgOrigin: '800 450', immediateRender: false }, 5.4); }
    // F8 portal over the plaza
    hit([6.2, 7.0], g => { bgPlaza(g, '#02060a', '#0a2a18', '#10181a'); portalH(g, 800, 280, 380, 150, 6.2); });
    // F9 idol eyes flare
    hit([7.0, 7.7], g => { bgR(g, '#020806', '#000'); const i = idol(g, 800, 880, 1.9); tl.fromTo(i.querySelectorAll('.ie'), { opacity: .2 }, { opacity: 1, duration: .1, yoyo: true, repeat: 5, immediateRender: false }, 7.0); });
    // night plaza, the sky tears (8-14)
    { const w = shotC(sc, 7.7, 14); bgPlaza(w, '#02060a', '#12281c', '#10181a'); rg(w, 800, 260, 800, '#7dff6a', .3);
      for (let i = 0; i < 18; i++) { const c = P(w, i % 3 ? 'zw' : 'zw2', 80 + i * 86 + rnd(-20, 20), 760 + (i % 3) * 36, 1.1, 8, 14, { dir: i % 2 ? 1 : -1 }); tl.set(c.pos, { opacity: 0 }, 0); tl.set(c.pos, { opacity: 1 }, 8.4 + i * .12); }
      portalH(w, 800, 250, 440, 170, 8.2); shock(w, 800, 250, 8.2, '#7dff6a', 900); hR(w, 8.0, .9, '#e8f0ff', .4); shake(w, 8.0, 18, 1.2);
      [8.6, 10.2, 11.8].forEach(t => hR(w, t, .4, '#cfe8ff', .15)); zoomN(w, 7.7, 6.3, 1.0, 1.55, 800, 250, 'power2.in'); speedL(w, 12, 2, '#7dff6a', .3, 14);
    }
    // title card
    { const g = shotC(sc, 14, 20); bgR(g, '#000', '#06120a'); const ttl = html(g, `<g><text x="800" y="300" text-anchor="middle" class="bang" font-size="44" fill="#7dff6a" letter-spacing="14">ESCAPE ANOMALY STORIES</text><text x="800" y="460" text-anchor="middle" class="bang" font-size="112" fill="#e8c860" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="4">THE AZTEC CURSE III</text><text x="800" y="660" text-anchor="middle" class="bang" font-size="200" fill="#c8202c" stroke="#000" stroke-width="16" paint-order="stroke" letter-spacing="14">MICTLAN</text></g>`).firstChild;
      tl.fromTo(ttl, { opacity: 0, scale: 3 }, { opacity: 1, scale: 1, duration: .25, ease: 'power4.out', smoothOrigin: false, svgOrigin: '800 450', immediateRender: false }, 14); shake(g, 14, 30, .8); hR(g, 14, 1, '#fff', .5); shock(g, 800, 450, 14.05, '#c8202c', 1200);
      for (let i = 0; i < 30; i++) { const e = html(g, `<circle r="${rnd(2, 6).toFixed(1)}" fill="#ff8a2a" opacity="0"/>`).firstChild, x0 = rnd(0, 1600); tl.fromTo(e, { x: x0, y: 920, opacity: .9 }, { x: x0 + rnd(-200, 200), y: rnd(100, 500), opacity: 0, duration: rnd(2, 5), ease: 'power1.out', immediateRender: false }, 14 + rnd(0, 3)); }
      zoomN(g, 14, 6, 1.0, 1.08, 800, 450, 'none'); }
    // dawn over the Zocalo
    { const w = shotC(sc, 20, 24.5); bgPlaza(w); chap(ov, 'ACT I', 'THE BODY THAT WALKED AWAY', 20.4, 24); tag(ov, 'MEXICO CITY · DAWN', 20.3, 23.8, 300);
      const bod = [[120, 680, 1.0], [300, 715, 1.3], [520, 672, 1.0], [700, 735, 1.5], [940, 690, 1.15], [1130, 735, 1.5], [1330, 680, 1.05], [1480, 722, 1.3], [60, 750, 1.8], [420, 752, 1.85], [860, 756, 1.9], [1240, 752, 1.85]];
      bod.forEach(([x, y, s], i) => { const c = P(w, i % 2 ? 'zwDead' : 'zwC', x, y, s, 20, 30, { dir: i % 3 ? 1 : -1 }); tl.set(c.root, { rotation: 90, smoothOrigin: false, svgOrigin: '0 0' }, 0); tl.set(c.eyes, { opacity: 0 }, 0); });
      [[200, 640], [1200, 640]].forEach(([x, y], i) => { const d = html(w, `<g><ellipse rx="34" ry="9" fill="#222" stroke="#000" stroke-width="4"/><path d="M-50 -6 H50 M-34 -6 V-24 M34 -6 V-24" stroke="#000" stroke-width="5"/><circle cx="-50" cy="-8" r="12" fill="none" stroke="#000" stroke-width="4"/><circle cx="50" cy="-8" r="12" fill="none" stroke="#000" stroke-width="4"/></g>`).firstChild; tl.set(d, { x, y: y - 140 }, 0); tl.fromTo(d, { x }, { x: x + (i ? -340 : 480), y: y - 150, duration: 4.5, ease: 'sine.inOut', immediateRender: false }, 20); });
      html(w, `<g><path d="M-120 760 Q800 800 1720 740" stroke="#000" stroke-width="18" fill="none"/><path d="M-120 760 Q800 800 1720 740" stroke="#e8c020" stroke-width="12" stroke-dasharray="60 40" fill="none"/></g>`);
      zoomN(w, 20, 4.5, 1.0, 1.18, 700, 600, 'sine.inOut'); hFog(w, 20, 20, 700, 5, .15, '#d8b8a0'); }
    { const w = shotC(sc, 24.5, 27); bgPlaza(w, '#3a2a4a', '#f0985a', '#7a665a'); const c = P(w, 'zwDead', 900, 740, 3.2, 24.5, 27); tl.set(c.root, { rotation: 90, smoothOrigin: false, svgOrigin: '0 0' }, 0); tl.set(c.eyes, { opacity: 0 }, 0);
      const hd = html(w, `<g><ellipse cx="1380" cy="730" rx="40" ry="22" fill="#6f8a68" stroke="#000" stroke-width="5"/><path d="M1350 726 l-14 -34 M1370 720 l-4 -40 M1392 720 l8 -36 M1412 726 l24 -26" stroke="#000" stroke-width="9" stroke-linecap="round"/></g>`).firstChild; tl.fromTo(hd, { y: 0 }, { y: -26, duration: .12, yoyo: true, repeat: 5, ease: 'none', immediateRender: false }, 25.6);
      zoomN(w, 24.5, 2.5, 1.0, 1.35, 1300, 800, 'sine.in'); hWhip(sc, 24.5); }
    { const w = shotC(sc, 27, 30); bgPlaza(w, '#3a2a4a', '#f0985a', '#7a665a');
      html(w, `<g transform="translate(0,-110)"><ellipse cx="800" cy="780" rx="170" ry="38" fill="#14040a" opacity=".6"/><path d="M640 770 Q720 740 800 765 Q870 740 940 770 M690 800 Q800 820 910 800" stroke="#000" stroke-width="7" fill="none"/><path d="M560 800 Q640 786 700 794 M980 800 Q1060 786 1180 810" stroke="#6a0a10" stroke-width="12" fill="none" stroke-linecap="round"/></g>`);
      [[1000, 700], [1090, 690], [1180, 702], [1270, 692]].forEach(([x, y], i) => { const f = html(w, `<g opacity="0"><path d="M${x} ${y} q-16 -6 -14 -22 q10 -4 18 8 q6 10 -4 14Z" fill="#7dff6a" stroke="#000" stroke-width="3"/></g>`).firstChild; tl.to(f, { opacity: .9, duration: .1 }, 27.9 + i * .35); });
      const q = html(w, `<g opacity="0"><text x="800" y="400" text-anchor="middle" class="bang" font-size="130" fill="#c8202c" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="6">ONE BODY MISSING</text></g>`).firstChild; tl.fromTo(q, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .2, smoothOrigin: false, svgOrigin: '800 400', immediateRender: false }, 28.9).to(q, { opacity: 0, duration: .15 }, 29.85);
      zoomN(w, 27, 3, 1.5, 1.0, 800, 780, 'power2.out'); hWhip(sc, 27); }
    hCap(ov, '1a'); hCap(ov, '1b'); hCap(ov, '1c'); hVig(ov); sc.appendChild(ov);
  }

  /* ============ 2 — THE LOCK AND ITS KEEPER ============ */
  {
    const S = Sn(2), sc = $('#s2'); sceneIn(2, S); const ov = html(sc, '');
    // Sofia wakes on the steps
    { const w = shotC(sc, S, 33); bgSteps(w, '#2a1a3a', '#f0985a'); const so = P(w, 'sofia', 640, 780, 2.5, S, 33, { hold: FRG }); tl.set(so.root, { rotation: 90, smoothOrigin: false, svgOrigin: '0 0' }, 0); tl.to(so.root, { rotation: 0, duration: .8, ease: 'power2.out', smoothOrigin: false, svgOrigin: '0 0' }, 32.0); calm(so, 0);
      const gh = P(w, 'ghost', 1010, 780, 2.5, S, 33, { dir: -1 }); tl.set(gh.root, { scaleY: .8, smoothOrigin: false, svgOrigin: '0 0' }, 0); spirit(gh, S, 33); armTo(gh, 'armR', -40, 31.2, .4);
      zoomN(w, S, 3, 1.0, 1.2, 800, 600, 'sine.inOut'); hFog(w, S, 6, 780, 4, .15, '#d8b8a0'); }
    // palm with the stone
    { const w = shotC(sc, 33, 35.4); bgR(w, '#2a1608', '#0a0402'); rg(w, 800, 450, 560, '#ffc840', .45); html(w, handSVG(800, 600, 1.3, '#c08a64')); html(w, `<g transform="translate(800,520) scale(5)"><path d="M-16 -4 L-8 -22 L6 -14 L16 -24 L22 -2 L10 12 L-10 10Z" fill="#0c0a12" stroke="#ffd040" stroke-width="3"/></g>`);
      ['M800 520 L620 330 L560 200', 'M800 520 L990 340 L1070 180', 'M800 520 L560 600 L420 560', 'M800 520 L1050 610 L1190 560', 'M800 520 L800 300 L840 140'].forEach((d, i) => { const p = html(w, `<path d="${d}" stroke="#ffd040" stroke-width="10" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).firstChild; tl.to(p, { strokeDashoffset: 0, duration: 1.1, delay: i * .15, ease: 'power2.out' }, 33.2); });
      zoomN(w, 33, 2.4, 1.0, 1.25, 800, 520, 'sine.in'); hWhip(sc, 33); }
    // Yaotl speaks
    hFace(sc, 35.4, 38.2, 'ghost', '#0a3a22', '#010604', 8, { talk: true, glow: '#7dff6a', lines: '#7dff6a' });
    // "Where is Daniel?"
    { const f = hFace(sc, 38.2, 40.4, 'sofia', '#3a2606', '#040402', 8, { talk: true, tremble: true }); }
    // the explanation: ghost, flashback, reaction
    hFace(sc, 40.4, 43.4, 'ghost', '#0a3a22', '#010604', 8, { talk: true, glow: '#7dff6a' });
    { const w = shotC(sc, 43.4, 46.4); bgChamber(w); w.style.filter = 'sepia(.6) saturate(1.3)'; const i = idol(w, 800, 800, 1.5); const d = P(w, 'archD', 800, 800, 2.1, 43.4, 46.4, { dim: .5 }); tl.fromTo(d.armR, { rotation: 0 }, { rotation: -88, duration: 1.2, ease: 'power1.in' }, 43.6); armTo(d, 'armL', -86, 43.6, .01); tl.to(d.pos, { x: 850, duration: 3 }, 43.4);
      shock(w, 800, 450, 45.3, '#7dff6a', 700); tl.fromTo(i.querySelectorAll('.ie'), { opacity: .3 }, { opacity: 1, duration: .2, yoyo: true, repeat: 9, immediateRender: false }, 43.4); zoomN(w, 43.4, 3, 1.0, 1.2, 800, 500, 'sine.in'); hWhip(sc, 43.4); }
    hFace(sc, 46.4, 49, 'sofia', '#3a2606', '#040402', 8, { tremble: true });
    // quiet beat: she stands, looks at the city
    { const w = shotC(sc, 49, 52.2); bgPlaza(w); const so = P(w, 'sofia', 500, 790, 2.3, 49, 52.2, { hold: FRG, scare: 49 }); const gh = P(w, 'ghost', 900, 790, 2.3, 49, 52.2, { dir: -1 }); spirit(gh, 49, 52.2); tremble(so.bob, 49, 3, 2); html(w, '<g opacity=".5"><path d="M1160 650 L1210 600 M1280 660 L1340 610 M1420 650 L1480 610" stroke="#ffd890" stroke-width="5"/></g>'); zoomN(w, 49, 3.2, 1.2, 1.0, 700, 600, 'power2.out'); hWhip(sc, 49); }
    // the radio
    { const g = shotC(sc, 52.2, 55); bgPlaza(g, '#2a1a30', '#e08a52'); const sd = gm('sold', g, 1050, fF(7.5), { scale: 7.5, dir: -1 }); blinks([sd], 52, 55); scare(sd, 52.2); flapC(sd, 52.5, 57, .12);
      html(g, `<g transform="translate(420,520)"><rect x="-120" y="-200" width="240" height="380" rx="26" fill="#1a1c1e" stroke="#000" stroke-width="10"/><rect x="-96" y="-170" width="192" height="90" fill="#0a2a14" stroke="#000" stroke-width="5"/><text x="0" y="-122" text-anchor="middle" class="bang" font-size="34" fill="#7dff6a">CASE MA-1521</text><rect x="-24" y="-290" width="22" height="100" fill="#1a1c1e" stroke="#000" stroke-width="6"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-84 ${-40 + i * 24} H84" stroke="#000" stroke-width="7"/>`).join('')}</g>`);
      [1, 2, 3].forEach(i => { const a = html(g, `<path d="M600 ${320 - i * 6} q${40 + i * 30} 40 0 ${80 + i * 12}" stroke="#7dff6a" stroke-width="6" fill="none" opacity="0"/>`).firstChild; tl.fromTo(a, { opacity: .9, x: 0 }, { opacity: 0, x: 90, duration: .45, repeat: 5, delay: i * .15, immediateRender: false }, 52.4); });
      zoomN(g, 52.2, 2.8, 1.0, 1.15, 600, 450, 'sine.in'); hWhip(sc, 52.2); }
    // the floor opens
    { const w = shotC(sc, 55, S + 30); bgPlaza(w, '#3a2a40', '#e08a52', '#6a5a52');
      [[250, 780, 'sold', 1.9, 1], [1350, 780, 'mend', 1.9, -1]].forEach(([x, y, n, s, d], i) => { const c = P(w, n, x, y, s, 55, 60, { dir: d, hold: RIFLE }); armTo(c, 'armR', -86, 55, .01); scare(c, 55.5); tl.to(c.pos, { x: x + d * -180, duration: 3.5, ease: 'none' }, 56.2); walk(c, 56.2, 3.5, .14, 16); });
      const cr = html(w, `<g><path d="M800 790 L760 720 L820 660 L740 600 M800 790 L880 730 L840 680 M800 790 L900 800 L1010 770 M800 790 L690 810 L560 790 M800 790 L850 870" stroke="#000" stroke-width="12" fill="none" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path d="M800 790 L760 720 L820 660 L740 600 M800 790 L880 730 L840 680 M800 790 L900 800 L1010 770 M800 790 L690 810 L560 790 M800 790 L850 870" stroke="#7dff6a" stroke-width="5" fill="none" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>`).firstChild; cr.querySelectorAll('path').forEach(p => tl.to(p, { strokeDashoffset: 0, duration: .7, ease: 'power3.out' }, 55.6));
      const bm = html(w, `<g opacity="0"><defs><linearGradient id="bmz" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7dff6a" stop-opacity=".95"/><stop offset="1" stop-color="#7dff6a" stop-opacity="0"/></linearGradient></defs><path d="M700 800 L760 -20 H840 L900 800Z" fill="url(#bmz)"/></g>`).firstChild; tl.to(bm, { opacity: 1, duration: .15 }, 56.5).to(bm, { opacity: .55, duration: .2, yoyo: true, repeat: 8, ease: 'none' }, 56.7);
      shock(w, 800, 790, 56.5, '#7dff6a', 1000); shake(w, 56.5, 24, 1.2); hR(w, 56.5, .8, '#cfffd8', .5); sfx(w, 'CRACK!', 800, 320, 55.7, { size: 170, fill: '#7dff6a', hold: 1.2 }); zoomN(w, 55, 5, 1.0, 1.25, 800, 700, 'power2.in'); hWhip(sc, 55);
      speedL(w, 57, 2.5, '#7dff6a', .3, 14); }
    hCap(ov, '2a'); hCap(ov, '2b'); hCap(ov, '2c'); hCap(ov, '2d'); hVig(ov); sc.appendChild(ov);
  }

  /* ============ 3 — THE DESCENT ============ */
  {
    const S = Sn(3), sc = $('#s3'); sceneIn(3, S); const ov = html(sc, '');
    const mkHold = (c, t) => armTo(c, 'armR', -86, t, .01);
    // descending into the tunnel
    { const w = shotC(sc, S, 67.5); bgTunnel(w); tag(ov, 'TEMPLO MAYOR · 60 FT BELOW', 60.4, 64, 130);
      const so = P(w, 'sofia', 560, 800, 2.3, S, 67.5, { hold: BLADE }); mkHold(so, S); const me = P(w, 'mend', 360, 800, 2.4, S, 67.5, { hold: RIFLE }); mkHold(me, S);
      const gh = P(w, 'ghost', 760, 800, 2.1, S, 67.5, {}); spirit(gh, S, 67.5);
      [[so, 2.3], [me, 2.4], [gh, 2.1]].forEach(([c, sS], i) => { tl.to(c.pos, { x: 800 + (i - 1) * 40, y: 585, duration: 6.4, ease: 'power1.in' }, S + i * .15); tl.to(c.root, { scale: .38, duration: 6.4, ease: 'power1.in', smoothOrigin: false, svgOrigin: '0 0' }, S + i * .15); walk(c, S + i * .15, 6.4, .3, 18); });
      zoomN(w, S, 7.5, 1.0, 1.12, 800, 460, 'sine.inOut'); hFog(w, S, 10, 760, 4, .12); }
    // Mendoza speaks
    { const f = hFace(sc, 67.5, 72.8, 'mend', '#1a2a1a', '#020402', 8, { talk: true, scare: false }); }
    // fight starts: wide, from both sides
    { const w = shotC(sc, 72.8, 74.2); bgTunnel(w); const so = P(w, 'sofia', 780, 800, 2.3, 72.8, 74.2, { hold: BLADE, scare: true }); mkHold(so, 72.8); const me = P(w, 'mend', 960, 800, 2.3, 72.8, 74.2, { dir: -1, hold: RIFLE }); mkHold(me, 72.8);
      [[100, 1], [-120, 1], [1700, -1], [1500, -1]].forEach(([x, d], i) => { const z = P(w, ['zw', 'zw2', 'zwC', 'zw'][i], x, 800, 2.2, 72.8, 74.2, { dir: d }); tl.to(z.pos, { x: 780 - d * 260 + (i % 2) * 30, duration: 1.4, ease: 'none' }, 72.8); walk(z, 72.8, 1.4, .2, 14); flapC(z, 72.8, 74.2, .15); });
      burst(w, 1180, 560, 73.4, 8, '#ffd860', 20, 90); sfx(w, 'BANG!', 1100, 330, 73.4, { size: 120, hold: .5 }); zoomN(w, 72.8, 1.4, 1.0, 1.12, 800, 600, 'none'); hWhip(sc, 72.8); }
    // SLOW-MO blade
    { const w = shotC(sc, 74.2, 77); bgTunnel(w); w.firstChild && 0; bars(ov, 74.2, 76.8, 70); rg(w, 800, 450, 700, '#ffd040', .22);
      [[250, 1], [1400, -1], [450, 1], [1200, -1]].forEach(([x, d], i) => { const z = P(w, ['zw', 'zw2'][i % 2], x, 800, 2.4, 74.2, 77, { dir: d }); tl.to(z.pos, { x: 800 - d * (260 - i * 20), duration: 2.4, ease: 'power1.out' }, 74.2); });
      const gh = P(w, 'ghost', 800, 830, 3.5, 74.2, 77, {}); gh.pos.style.opacity = .4; glowG(gh, '#7dff6a', 30); const so = P(w, 'sofiaJ', 800, 830, 3.3, 74.2, 77, { hold: BLADE, glow: '#ffd040' });
      [so, gh].forEach(c => { tl.set(c.armR, { rotation: -150 }, 74.2); tl.fromTo(c.armR, { rotation: -150 }, { rotation: -6, duration: 1.9, ease: 'power2.inOut', immediateRender: false }, 74.4); });
      const arc = html(w, '<path d="M560 300 Q860 150 1180 560" stroke="#d8ffe0" stroke-width="22" fill="none" stroke-linecap="round" opacity="0" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>').firstChild; tl.set(arc, { opacity: 1 }, 74.5).to(arc, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 74.5).to(arc, { opacity: 0, duration: .5 }, 76.2);
      speedL(w, 74.4, 2.4, '#d8ffe0', .25, 12); tl.fromTo(w, { scale: 1.0 }, { scale: 1.1, duration: 2.8, smoothOrigin: false, svgOrigin: '800 450', immediateRender: false }, 74.2); burst(w, 960, 560, 75.9, 14, '#ffffff', 40, 200); hR(w, 75.9, .5, '#fff', .3); hWhip(sc, 74.2); }
    // the gate crushes one in two
    { const w = shotC(sc, 77, 79); bgTunnel(w); const z = P(w, 'zw', 800, 790, 2.6, 77, 79, {}); const z2 = P(w, 'zw2', 1020, 790, 2.2, 77, 79, {}); [z, z2].forEach(c => { tl.to(c.pos, { x: '-=160', duration: .9, ease: 'none' }, 77); });
      const gate = html(w, `<g><path d="M600 -40 H1000 V780 H600Z" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${590 + i * 52}" y="-60" width="22" height="840" fill="#2a1e16" stroke="#000" stroke-width="5"/>${i < 8 ? '' : ''}`).join('')}${Array.from({ length: 5 }, (_, i) => `<rect x="580" y="${-20 + i * 190}" width="500" height="22" fill="#2a1e16" stroke="#000" stroke-width="5"/>`).join('')}</g>`).firstChild; tl.set(gate, { y: -880 }, 0); tl.to(gate, { y: 0, duration: .16, ease: 'power4.in' }, 77.9); tl.set(z.pos, { opacity: 0 }, 78.06);
      burst(w, 760, 640, 78.06, 24, '#a8101a', 40, 340); splat(w, 790, 780, 78.1, 1.6); drops(w, 790, 620, 78.1, 24, 1.1); shake(w, 78.06, 30, .5); hR(w, 78.06, .6, '#a8101a', .4); sfx(w, 'SLAM!', 800, 300, 78.06, { size: 190, fill: '#ffd860', hold: .8 }); zoomN(w, 77, 2, 1.0, 1.15, 800, 600, 'power2.in'); hWhip(sc, 77); }
    // running, walls alive
    { const w = shotC(sc, 79, 84.5); bgTunnel(w, '#7dff6a'); [[150, 400], [330, 470], [1450, 400], [1270, 480], [220, 620], [1380, 640]].forEach(([x, y], i) => { handUp(w, x, y + 180, 1.4, 80 + i * .25, '#6f8a68'); });
      const so = P(w, 'sofia', 560, 800, 2.2, 79, 84.5, { hold: BLADE, scare: true }); mkHold(so, 79); const me = P(w, 'mend', 360, 800, 2.3, 79, 84.5, { hold: RIFLE, scare: true }); mkHold(me, 79);
      [[so, 0], [me, .2]].forEach(([c, d]) => { tl.to(c.pos, { x: 1700, y: 810, duration: 2.4, ease: 'power1.in' }, 79.4 + d); run(c, 79.4 + d, 2.4); });
      [[1700, -1], [1700, -1]].forEach(() => 0);
      for (let i = 0; i < 6; i++) { const z = P(w, ['zw', 'zw2', 'zwC'][i % 3], 1700 + i * 120, 800 + (i % 2) * 30, 2.1, 79, 84.5, { dir: -1 }); tl.to(z.pos, { x: -300, duration: 4 + i * .2, ease: 'none' }, 80 + i * .15); walk(z, 80 + i * .15, 4, .2, 14); }
      speedL(w, 79.4, 4, '#ffffff', .2, 14); sfx(w, 'RUN!', 800, 280, 79.5, { size: 150, hold: .6 }); zoomN(w, 79, 5.5, 1.0, 1.2, 600, 560, 'none'); hWhip(sc, 79); }
    // the lights die, the dark breathes
    { const w = shotC(sc, 84.5, S + 30); bgTunnel(w); const so = P(w, 'sofia', 640, 800, 2.3, 84.5, 90, { hold: BLADE, scare: true }); mkHold(so, 84.5); const me = P(w, 'mend', 480, 800, 2.4, 84.5, 90, { hold: RIFLE, scare: true }); mkHold(me, 84.5); tremble(me.bob, 84.5, 5, 3);
      const dk = html(w, '<rect x="-100" y="-100" width="1800" height="1100" fill="#000" opacity="0"/>').firstChild; tl.to(dk, { opacity: .6, duration: .05 }, 84.5).to(dk, { opacity: .1, duration: .06 }, 84.7).to(dk, { opacity: .8, duration: .05 }, 84.9).to(dk, { opacity: .2, duration: .05 }, 85.2).to(dk, { opacity: .94, duration: .4 }, 85.6);
      const flash = html(w, '<path d="M520 560 L1500 330 L1500 800Z" fill="#fff8d0" opacity="0"/>').firstChild; tl.to(flash, { opacity: .18, duration: .1 }, 85.7).to(flash, { opacity: 0, duration: .1, repeat: 5, yoyo: true, ease: 'steps(1)' }, 86.4).set(flash, { opacity: 0 }, 88);
      for (let i = 0; i < 26; i++) { const x = rnd(60, 1540), y = rnd(120, 780), r = rnd(5, 12); const e = html(w, `<g opacity="0"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#7dff6a"/><circle cx="${(x + r * 3.4).toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#7dff6a"/></g>`).firstChild; tl.to(e, { opacity: .95, duration: .1 }, 86 + i * .1); tl.fromTo(e, { scale: 1 }, { scale: 1.25, duration: 1.2, yoyo: true, repeat: 2, smoothOrigin: false, svgOrigin: `${x} ${y}`, immediateRender: false }, 86 + i * .1); }
      const br = html(w, `<defs><radialGradient id="brh"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient></defs><rect x="-100" y="-100" width="1800" height="1100" fill="url(#brh)" opacity="0"/>`).firstChild; tl.to(br.lastChild, { opacity: .9, duration: 1.2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 87);
      sfx(w, '…', 800, 300, 87, { size: 160, fill: '#7dff6a', hold: 1 }); zoomN(w, 84.5, 5.5, 1.0, 1.25, 640, 560, 'sine.in'); hWhip(sc, 84.5); }
    hCap(ov, '3a'); hCap(ov, '3b'); hCap(ov, '3c'); hCap(ov, '3d'); hVig(ov); sc.appendChild(ov);
  }
