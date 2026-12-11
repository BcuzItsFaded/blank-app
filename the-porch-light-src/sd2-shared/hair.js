  /* ---------- better hair: back mass + swept fringe + framing locks + highlights ---------- */
  const hl = (c, a = .22) => `stroke="${c}" stroke-opacity="${a}"`;
  const HAIR = {
    long: (c, h) => ({
      back: `<path d="M-54 -8 Q-62 -62 0 -64 Q62 -62 54 -8 Q60 40 52 92 Q40 106 24 96 L22 30 L-22 30 L-24 96 Q-40 106 -52 92 Q-60 40 -54 -8Z" fill="${c}"/>`,
      front: `<path d="M-48 4 Q-56 -52 -2 -58 Q54 -58 48 4 Q44 -20 26 -30 Q8 -18 -6 -36 Q-30 -26 -48 4Z" fill="${c}"/><path d="M-6 -36 Q8 -18 26 -30" stroke="${h}" stroke-width="3" fill="none" stroke-opacity=".55"/><path d="M-30 -42 Q-8 -52 14 -46 M-40 -26 Q-34 -40 -26 -46" ${hl(h, .5)} stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-45 -2 Q-54 28 -46 62 Q-40 68 -37 58 Q-41 26 -37 0Z M45 -2 Q54 28 46 62 Q40 68 37 58 Q41 26 37 0Z" fill="${c}"/><path d="M-43 4 Q-48 26 -44 50 M43 4 Q48 26 44 50" ${hl(h, .45)} stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    }),
    mom: (c, h) => ({
      back: `<path d="M-54 -8 Q-60 -60 0 -62 Q60 -60 54 -8 Q62 30 56 70 Q50 92 34 84 Q28 96 14 88 L-14 88 Q-28 96 -34 84 Q-50 92 -56 70 Q-62 30 -54 -8Z" fill="${c}"/>`,
      front: `<path d="M-48 2 Q-54 -52 4 -58 Q52 -56 48 4 Q40 -22 22 -26 Q4 -30 -10 -22 Q-30 -26 -48 2Z" fill="${c}"/><path d="M-10 -22 Q4 -30 22 -26" stroke="${h}" stroke-width="3" fill="none" stroke-opacity=".5"/><path d="M-34 -42 Q-10 -54 14 -48" ${hl(h, .5)} stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-46 0 Q-52 24 -46 44 Q-40 50 -37 40 Q-40 20 -37 -2Z M46 0 Q52 24 46 44 Q40 50 37 40 Q40 20 37 -2Z" fill="${c}"/>`
    }),
    dad: (c, h) => ({
      back: `<path d="M-45 -6 Q-50 20 -42 34 Q-34 30 -36 8Z M45 -6 Q50 20 42 34 Q34 30 36 8Z" fill="${c}"/>`,
      front: `<path d="M-44 -8 Q-50 -48 -12 -54 Q22 -62 44 -26 Q48 -12 44 -6 Q38 -26 16 -30 Q-8 -24 -20 -36 Q-34 -26 -44 -8Z" fill="${c}"/><path d="M-30 -42 Q-10 -54 14 -50 M-6 -30 Q10 -40 30 -34" ${hl(h, .6)} stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-4 -52 Q-2 -64 8 -62 Q4 -56 6 -52Z" fill="${c}"/>`
    })
  };
  const mkH = (k, c, h) => { const o = HAIR[k](c, h); return o; };
  const dh = mkH('long', '#1a1018', '#8a7a9a'), mh = mkH('mom', '#3a2418', '#a07850'), fh = mkH('dad', '#9a9a9a', '#e8e8e8'), sdh = mkH('long', DK, '#6a7a9a'), sfh = mkH('dad', DK, '#6a7a9a');
  CAST.dalia = person('#c98e62', '#f0b43a', '#3a4a6a', '#222', dh.front, { back: dh.back });
  CAST.mom = person('#cf9a72', '#a05a8a', '#5a3a5a', '#222', mh.front, { back: mh.back });
  const gl_ = CAST.dad.face; CAST.dad = person('#d8a67c', '#6a4a3a', '#3a3a44', '#222', fh.front, { back: fh.back, face: gl_ });
  CAST.sd = person(DK, DK, DK, DK, sdh.front, { back: sdh.back, eyes: EYW, noBrows: true, mouth: '<path class="mS" d="M0 0" />' });
  CAST.sdad = person(DK, DK, DK, DK, sfh.front, { back: sfh.back, eyes: EYW, noBrows: true, mouth: '<path class="mS" d="M0 0" />' });
