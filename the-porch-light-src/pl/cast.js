  /* ===================== THE PORCH LIGHT: cast ===================== */
  EX.shut = { bl: 14, by: 2, lid: 26, m: 'wob', px: 0, py: 0, tear: .25, blush: 0, es: 1 };
  EX.uneasy = { bl: 10, by: -2, lid: 3, m: 'flat', px: -3, py: 1, tear: 0, blush: 0, es: 1.05 };
  EX.empty = { bl: 3, by: 0, lid: 11, m: 'flat', px: 0, py: 3, tear: 0, blush: 0, es: 1 };
  EX.grim = { bl: -8, by: 1, lid: 9, m: 'flat', px: 0, py: 1, tear: 0, blush: 0, es: 1 };
  const sideL = c => `<path d="M-46 -4 Q-52 10 -46 22 Q-42 8 -44 -2Z M46 -4 Q52 10 46 22 Q42 8 44 -2Z" fill="${c}"/>`;
  const GLS = c => `<g fill="none" stroke="${c}" stroke-width="3"><circle cx="-16" cy="5" r="13"/><circle cx="16" cy="5" r="13"/><path d="M-3 4h6"/></g>`;
  CAST.dan = person('#d9a37a', '#3f6a52', '#3a3a44', '#222', hairP('#3a2418', sideL('#3a2418') + '<path d="M-22 -32 Q-8 -46 16 -36" stroke="#7a5a40" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>'), { face: '<path d="M-31 16 Q0 46 31 16 Q22 42 0 44 Q-22 42 -31 16Z" fill="#2a1c14" opacity=".32"/>' });
  CAST.margaret = person('#e0b896', '#7a5a8a', '#4a4458', '#2a2228', '<path d="M-47 -2 Q-53 -55 0 -59 Q53 -55 47 -2 Q38 -30 0 -33 Q-38 -30 -47 -2Z" fill="#e4e4ec" stroke="#b8b8c4" stroke-width="2"/>', { back: '<circle cx="0" cy="-62" r="22" fill="#d9d9e2" stroke="#b8b8c4" stroke-width="2"/><path d="M-46 -4 Q-54 22 -40 44 L-34 18Z M46 -4 Q54 22 40 44 L34 18Z" fill="#d9d9e2"/>', face: GLS('#6a5a7a') + '<path d="M-32 18 q6 4 12 0 M20 18 q6 4 12 0" stroke="#a08060" stroke-width="2" fill="none"/>' });
  CAST.max = person('#d2a07a', '#5a6a88', '#4a4a54', '#222', hairP('#4a3322', sideL('#4a3322')), { face: beard('#4a3322') });
  CAST.june = person('#d6a47e', '#8a3a3a', '#2a2a3a', '#222', hairP('#9a4a2a', sideL('#9a4a2a')), { back: '<path d="M28 -44 Q86 -46 80 20 Q74 74 56 86 Q64 30 38 -8Z" fill="#9a4a2a"/>' });
  CAST.girl = person('#e0b08a', '#e8a0b8', '#5a5a8a', '#3a2a3a', hairP('#5a3a22', '<circle cx="-48" cy="-16" r="7" fill="#e84a7a"/><circle cx="48" cy="-16" r="7" fill="#e84a7a"/>'), { head: 1.22, back: '<path d="M-40 -20 Q-84 -10 -80 44 Q-62 58 -50 22Z M40 -20 Q84 -10 80 44 Q62 58 50 22Z" fill="#5a3a22"/>' });
  CAST.boy = person('#c99870', '#4a8ab0', '#3a3a4a', '#222', hairP('#201a18', '<path d="M-44 -6 Q-48 -30 -30 -40" stroke="#201a18" stroke-width="8" fill="none"/>'), { head: 1.22 });
  const KNIFE = '<g class="kat"><rect x="-5" y="72" width="10" height="26" rx="3" fill="#4a3022"/><path d="M-6 74 L0 136 L7 74Z" fill="#d8e0ea" stroke="#6a7280" stroke-width="2.5"/><path d="M0 84 L0 126" stroke="#fff" stroke-width="2" opacity=".7"/></g>';
  const NOTE_T = '<g class="kat"><rect x="-22" y="52" width="44" height="34" fill="#f4f0d8" stroke="#a09878" stroke-width="2"/><path d="M-14 64 h28 M-14 72 h20" stroke="#5a5040" stroke-width="3"/></g>';
