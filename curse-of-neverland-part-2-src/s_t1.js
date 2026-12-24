  scn(1, (sc) => { const w = shotW(sc, 0, 5); cursed(w); starsN(w, 24, 420, '#ffd0e8'); BMOON(w, 1010, 120, 0.01); { const T = TOWER(w, 800, 880, .74, 0, 5); T.ck.set(330, 60, 0); } fogB(w, 0, 5, 800, 5, .35, '#c8a0c8');
    const m = MIRO(w, 1270, 400, 1.42); bgV(m, '#f0d088', '#7a5a2a'); glow(m, 1270, 330, 420, '#fff4c8', .8); const a = ppl('jamS', m, 1165, 900, 2.6, 1), b = ppl('panB', m, 1372, 900, 2.75, -1); 
    const h = HK('hookF', w, 310, headY(450, 5.6), 5.6, 1); frown(h, 0); full(w, '#000', 0);
    html(w, `<text x="800" y="872" text-anchor="middle" class="bang" font-size="190" fill="#fff" stroke="#000" stroke-width="34" stroke-linejoin="round" paint-order="stroke">HOOK’S <tspan fill="#ffd23a">DARK SECRET</tspan></text>`); });
