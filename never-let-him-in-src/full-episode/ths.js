  FIG.sarGX = FIG.sarG;
  const FB = 252 * .82, headY = (y, k) => y + FB * k;
  { const sc = $('#s1'), w = shotW(sc, 0, 5); wallB(w, '#4a2a7a', '#10061e'); glow(w, 1140, 430, 760, '#ffd23a', .5); const v = vel(w, 1150, 470 + 398 * 6.1, 6.1, 1, { noTilt: 1, arms: 1 }); tl.set(v.mS, { opacity: 0 }, 0).set(v.mO, { opacity: 1, scaleY: 1.15, svgOrigin: '0 13', smoothOrigin: false }, 0); tl.set(v.head, { rotation: 7, svgOrigin: '0 40' }, 0);
    const d = ppl('dan2F', w, 190, headY(690, 3.1), 3.1), s = ppl('sarF', w, 500, headY(715, 2.95), 2.95); frown(d, 0); frown(s, 0); vig(w, .45);
    html(w, [['NEVER LET', 190, 178, '#fff'], ['HIM IN', 420, 235, '#ffd23a']].map(([t, y, s, c]) => `<text x="40" y="${y}" class="bang" font-size="${s}" fill="${c}" stroke="#000" stroke-width="30" stroke-linejoin="round" paint-order="stroke">${t}</text>`).join('')); }
