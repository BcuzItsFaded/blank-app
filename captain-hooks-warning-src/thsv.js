  { const sc = $('#s1'), w = shotW(sc, 0, 5), id = nid('vb'); html(w, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1440"/><stop offset="1" stop-color="#5a6ab0"/></linearGradient></defs><rect x="-50" y="-50" width="1000" height="1700" fill="url(#${id})"/>`);
    const st = html(w, '<g transform="scale(.6,1.1)"></g>').firstChild; starsN(st, 34, 1000); moonB(w, 450, 760, 385);
    const p = ppl('panJ', w, 470, headY(765, 3.7), 3.7, -1, { shadow: false }); tl.set(p.armL, { rotation: 62 }, 0).set(p.armR, { rotation: -62 }, 0); tl.set(p.head, { rotation: 9, svgOrigin: '0 40' }, 0);
    fogB(w, 0, 5, 1330, 5, .4);
    const h = HK('hookF', w, 450, headY(1310, 5.7), 5.7); frown(h, 0); tl.set(h.mS, { opacity: 0 }, 0).set(h.mO, { opacity: 1, scaleY: 1.2, svgOrigin: '0 26', smoothOrigin: false }, 0);
    html(w, [['HOOK WAS', 225, 205, '#fff'], ['RIGHT', 440, 250, '#ffd23a']].map(([t, y, s, c]) => `<text x="450" y="${y}" text-anchor="middle" class="bang" font-size="${s}" fill="${c}" stroke="#000" stroke-width="32" stroke-linejoin="round" paint-order="stroke">${t}</text>`).join('')); }
