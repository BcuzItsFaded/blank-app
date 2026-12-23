  { const sc = $('#s1'), w = shotW(sc, 0, 5); night(w, '#0e1a4a', '#5a6ab0'); starsN(w, 26, 500); moonB(w, 1130, 330, 300); fogB(w, 0, 5, 860, 5, .4);
    const p = ppl('panJ', w, 1150, headY(345, 3.45), 3.45, -1, { shadow: false }); tl.set(p.armL, { rotation: 62 }, 0).set(p.armR, { rotation: -62 }, 0); tl.set(p.head, { rotation: 9, svgOrigin: '0 40' }, 0);
    const h = HK('hookF', w, 600, headY(590, 5.5), 5.5); frown(h, 0); tl.set(h.mS, { opacity: 0 }, 0).set(h.mO, { opacity: 1, scaleY: 1.2, svgOrigin: '0 26', smoothOrigin: false }, 0); tl.set(h.pos.querySelectorAll('.pu'), { x: 3 }, 0);

    html(w, [['HOOK WAS', 170, 170, '#fff'], ['RIGHT', 360, 220, '#ffd23a']].map(([t, y, s, c]) => `<text x="40" y="${y}" class="bang" font-size="${s}" fill="${c}" stroke="#000" stroke-width="30" stroke-linejoin="round" paint-order="stroke">${t}</text>`).join('')); }
