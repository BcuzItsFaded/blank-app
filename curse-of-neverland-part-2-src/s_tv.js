  scn(1, (sc) => { const w = shotW(sc, 0, 5); cursed(w); starsN(w, 30, 420, '#ffd0e8'); { const T = TOWER(w, 510, 860, .82, 0, 5); T.ck.set(330, 60, 0); } fogB(w, 0, 5, 760, 5, .35, '#c8a0c8');
    const m = MIRO(w, 945, 470, 1.12); bgV(m, '#f0d088', '#7a5a2a'); glow(m, 945, 380, 380, '#fff4c8', .8); ppl('jamS', m, 850, 860, 2.05, 1); ppl('panB', m, 1022, 860, 2.2, -1);
    const h = HK('hookF', w, 760, headY(985, 5.2), 5.2, 1); frown(h, 0);
    html(w, [['HOOK’S', -150, 230, '#fff'], ['DARK SECRET', 20, 178, '#ffd23a']].map(([t, y, s, c]) => `<text x="800" y="${y}" text-anchor="middle" class="bang" font-size="${s}" fill="${c}" stroke="#000" stroke-width="32" stroke-linejoin="round" paint-order="stroke">${t}</text>`).join('')); });
