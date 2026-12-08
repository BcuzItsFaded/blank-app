// ---------------------------------------------------------------- Christmas fact-check: original cut-paper art
const GRN = '#2f6a45', RBL = '#c8362b', GLD = '#e9b434', BL = '#3a6ea5';
typedCard = function (text, x, y, w, rot, id, col = CREAM, size = 40, fg = INK) {
  size = Math.round(size * 1.2); X.save(); X.font = '900 ' + size + 'px Inter'; let tw = X.measureText(text).width; const mx = 930; if (tw > mx) { size = Math.floor(size * mx / tw); X.font = '900 ' + size + 'px Inter'; tw = X.measureText(text).width; } X.restore();
  const cw = tw + 64, h = size * 1.9; x = Math.max(30 + cw / 2 + 12, Math.min(1050 - cw / 2 - 12, x));
  X.save(); X.translate(x, y); X.rotate(rot); cut(tornRect(-cw / 2, -h / 2, cw / 2, h / 2, id, 4), col, { rim: 6, dots: col === CREAM ? 0.1 : 0.25, id }); typed(text, 0, size * 0.34, size, fg, 'center', 'Inter', '900'); X.restore();
};
const SX0 = 30, SY0 = 640, SX1 = 1050, SY1 = 1600;
const bg = (col, id, dots = 0.12) => cut([[SX0, SY0], [SX1, SY0], [SX1, SY1], [SX0, SY1]], col, { rim: 0, dots, id, jitter: 0 });
const pop = (t, a) => eBack(seg(t, a, a + 0.4));
function star(x, y, r, col, id) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr_, y + Math.sin(a) * rr_]); } cut(p, col, { rim: 4, id, jitter: 1 }); }
function sunP(x, y, r, id) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + CURT * 0.3; cut([[x + Math.cos(a - 0.12) * r, y + Math.sin(a - 0.12) * r], [x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5], [x + Math.cos(a + 0.12) * r, y + Math.sin(a + 0.12) * r]], GLD, { rim: 3, shadow: 0, id: id + i, jitter: 1 }); } cut(ell(x, y, r, r, 0, 6.28, 24), '#f2b23c', { rim: 5, id, jitter: 1 }); }
function tree(x, base, h, id, orn = 0, bare = 0) { cut([[x - 14, base], [x - 14, base - 40], [x + 14, base - 40], [x + 14, base]], '#6a4a2a', { rim: 3, id, jitter: 1 }); for (let k = 0; k < 3; k++) { const w = h * (0.34 - k * 0.07), y1 = base - 40 - k * h * 0.27, y0 = y1 - h * 0.4; cut([[x - w, y1], [x, y0], [x + w, y1]], GRN, { rim: 4, dots: 0.15, id: id + 1 + k, jitter: 1 }); } if (orn > 0) for (let i = 0; i < 7; i++) if (i / 7 < orn) { const ox = x + (hash(id, i) - 0.5) * h * 0.45, oy = base - 70 - hash(id, i + 9) * h * 0.7; cut(ell(ox, oy, 12, 12, 0, 6.28, 12), i % 2 ? RBL : GLD, { rim: 3, shadow: 0, id: id + 20 + i, jitter: 1 }); } star(x, base - 40 - h * 0.62, 34, GLD, id + 40); }
function cal(x, y, w, big, sub, id, hi = 0) { cut(tornRect(x, y, x + w, y + w * 1.1, id, 4), CREAM, { rim: 7, id }); cut([[x, y], [x + w, y], [x + w, y + 90], [x, y + 90]], RBL, { rim: 0, shadow: 0, id: id + 1, jitter: 0 }); typed('DECEMBER', x + w / 2, y + 62, 42, RIM, 'center', 'Inter', '900'); typed(big, x + w / 2, y + w * 0.72, 150, INK, 'center', 'Inter', '900'); typed(sub, x + w / 2, y + w * 0.98, 34, hi ? RBL : INK, 'center', 'Inter', '900'); }
function bishop(x, gy, s, id) { person(x, gy, s, id, { cloth: '#8a2a2a', hairC: '#d8d8d0' }); X.save(); X.translate(x, gy); X.scale(s, s); cut([[-40, -300], [0, -400], [40, -300], [30, -285], [-30, -285]], '#e9b434', { rim: 4, id: id + 90, jitter: 1 }); X.restore(); }
function krampus(x, gy, s, id) { X.save(); X.translate(x, gy); X.scale(s, s); cut([[-70, -20], [-90, -260], [-40, -330], [40, -330], [90, -260], [70, -20]], '#3a2a2a', { rim: 5, dots: 0.2, id, jitter: 1 }); cut([[-50, -320], [-90, -430], [-20, -340]], '#cdbf9a', { rim: 4, id: id + 1, jitter: 1 }); cut([[50, -320], [90, -430], [20, -340]], '#cdbf9a', { rim: 4, id: id + 2, jitter: 1 }); for (const sd of [-1, 1]) cut(ell(sd * 24, -280, 10, 7, 0, 6.28, 10), '#f2e6a0', { rim: 2, shadow: 0, id: id + 3 + (sd > 0), jitter: 0 }); X.restore(); }
function cap(t, y, a) { return a; }
// 0: the claim (0 to 9.75)
function sceneClaim(t) {
  bg('#f1d9cf', 20000);
  const k = pop(t, 0.5); X.save(); X.translate(540, 900); X.scale(k, k); X.translate(-540, -900); cut(tornRect(90, 760, 990, 1040, 20010, 5), CREAM, { rim: 8, id: 20010 }); typed('“CHRISTMAS IS EVIL”', 540, 880, 66, RBL, 'center', 'Inter', '900'); typed('A VIRAL POST CLAIMS…', 540, 960, 36, INK, 'center', 'Inter', '900'); X.restore();
  const c = [['SANTA = SATAN?', 3.0, 1130, -0.02], ['STOLEN PAGAN DATE?', 4.6, 1250, 0.02], ['GIFTS OF BODY PARTS?', 6.0, 1370, -0.015]];
  for (const [txt, ta, y, r] of c) if (t >= ta) typedCard(txt, 540, y, 820, r, 20100 + y, CREAM, 38);
  if (t >= 7.4) stamp('FACT CHECK', 540, 1520, -0.06, pop(t, 7.4), 20300, RBL);
}
// 1: December 25 (9.75 to 21.86)
function sceneDate(t) {
  const t0 = C.wipe[0]; bg('#d8e6f2', 20400);
  cal(120, 700, 420, '25', t >= C.rome ? '336 AD · ROME' : 'WHEN?', 20410, t >= C.rome);
  if (t >= C.rome) typedCard('FIRST FIRM RECORD', 780, 780, 440, 0.03, 20420, GLD, 30);
  if (t >= t0 + 5.0) typedCard('WHY THAT DAY? DEBATED', 540, 1260, 860, -0.02, 20430, CREAM, 34);
  if (t >= C.sun - 0.3) { const k = pop(t, C.sun - 0.3); X.save(); X.translate(200, 1400); X.scale(k, k); sunP(0, 0, 70, 20440); X.restore(); typedCard('SUN FESTIVAL LINK = THEORY', 690, 1400, 560, 0.02, 20460, YEL, 28); }
  if (t >= C.mithras) { qm(900, 1000, 120, 20470); typedCard('MITHRAS BIRTHDAY? LITTLE SUPPORT', 540, 1525, 940, -0.015, 20480, CREAM, 30); }
}
// 2: Santa (21.86 to 32.49)
function sceneSanta(t) {
  const t0 = C.wipe[1]; bg('#e8e0f0', 20500);
  bishop(300, 1380, 1.4, 20510); typedCard('SAINT NICHOLAS', 330, 730, 480, -0.02, 20520, CREAM, 34); if (t >= C.nick) typedCard('4TH C. · NOW TURKEY', 330, 840, 520, 0.01, 20530, GLD, 26);
  if (t >= C.nick + 1.2) { arrow(470, 1080, 610, 1080, 20540); typedCard('SINTERKLAAS', 800, 1000, 380, 0.03, 20550, CREAM, 30); arrow(850, 1060, 850, 1160, 20560); typedCard('SANTA CLAUS', 800, 1230, 380, -0.02, 20570, RBL, 32, RIM); }
  if (t >= C.letters - 1.5) { const j = pop(t, C.letters - 1.5); X.save(); X.translate(380, 1450); X.scale(j, j); typed('SANTA ↔ SATAN', 0, 0, 52, RBL, 'center', 'Inter', '900'); X.restore(); if (t >= C.letters) typedCard('JUST LETTERS', 380, 1535, 420, 0.02, 20580, YEL, 30); }
  if (t >= C.krampus) { krampus(880, 1580, 0.62, 20600); typedCard('KRAMPUS: SEPARATE', 740, 1330, 800, 0.015, 20610, CREAM, 28); }
}
// 3: the tree (32.49 to 41.94)
function sceneTree(t) {
  const t0 = C.wipe[2]; bg('#d6e8d8', 20700);
  tree(240, 1440, 520, 20710, seg(t, t0 + 0.6, t0 + 3.5)); if (t >= C.y1576) typedCard('1576 · ALSACE', 700, 770, 520, 0.02, 20800, GLD, 36); if (t >= C.y1576 + 0.9) typedCard('EARLIEST DATED TREE IMAGE', 700, 880, 600, -0.015, 20810, CREAM, 28);
  if (t >= C.germany) typedCard('GERMANY · 1500S', 700, 990, 520, -0.02, 20820, CREAM, 34);
  if (t >= C.germany + 1.8) typedCard('PAGAN ROOTS: DEBATED', 700, 1100, 580, 0.02, 20830, CREAM, 30);
  if (t >= C.noevid - 0.2) { typedCard('NO RECORD OF CHILD SACRIFICE', 540, 1540, 820, -0.015, 20840, CREAM, 30); stamp('NO EVIDENCE', 730, 1300, -0.07, pop(t, C.noevid), 20850, RBL); }
}
// 4: the baseless claim (41.94 to 51.98)
function sceneLibel(t) {
  const t0 = C.wipe[3]; bg('#ece0d0', 20900);
  typedCard('“GIFTS OF BODY PARTS”', 540, 760, 860, -0.02, 20910, CREAM, 38); stamp('NOT HISTORY', 540, 940, -0.06, pop(t, t0 + 0.8), 20920, RBL);
  if (t >= C.libel - 0.4) { cut(tornRect(90, 1060, 540, 1260, 20930, 4), CREAM, { rim: 6, id: 20930 }); typed('MEDIEVAL', 315, 1130, 38, INK, 'center', 'Inter', '900'); typed('BLOOD LIBEL', 315, 1190, 44, RBL, 'center', 'Inter', '900'); }
  if (t >= C.panic - 0.4) { cut(tornRect(560, 1060, 1000, 1260, 20940, 4), CREAM, { rim: 6, id: 20940 }); typed('1980s', 780, 1130, 38, INK, 'center', 'Inter', '900'); typed('SATANIC PANIC', 780, 1190, 40, RBL, 'center', 'Inter', '900'); }
  if (t >= C.panic + 1.2) typedCard('THOUSANDS OF CASES · NEVER SUBSTANTIATED', 540, 1360, 900, 0.01, 20950, YEL, 28);
  if (t >= C.harmed - 0.4) typedCard('REAL PEOPLE WERE HARMED', 540, 1480, 860, -0.015, 20960, CREAM, 36);
}
// 5: verdict (51.98 to 60)
function sceneVerdict(t) {
  const t0 = C.wipe[4]; bg('#f6e7b8', 21000);
  tree(540, 1290, 420, 21010, 1); typedCard('MANY CULTURES · LAYERS OF HISTORY', 540, 740, 900, -0.015, 21100, CREAM, 32);
  if (t >= C.evil) { typedCard('EVIL? THE EVIDENCE ISN’T THERE', 540, 840, 900, 0.02, 21110, YEL, 32); }
  if (t >= C.share - 0.3) { stamp('CHECK FIRST', 540, 1400, -0.04, pop(t, C.share - 0.3), 21120, RBL); typedCard('BEFORE YOU SHARE', 540, 1520, 700, 0.015, 21130, YEL, 34); }
  if (t >= t0 + 4.2) typed('SOURCES: BRITANNICA · HISTORY.COM · NPR', 540, 1584, 24, INK, 'center', 'Inter', '900');
}
// ---------------------------------------------------------------- the film
const kraftBG = document.createElement('canvas'); kraftBG.width = W; kraftBG.height = H;
{ const p = kraftBG.getContext('2d'); p.drawImage(A.page_kraft, 0, 0, 1920, 1080, -420, 0, 1920 * 1.78, 1920); p.globalCompositeOperation = 'multiply'; p.globalAlpha = 0.35; p.drawImage(paperTex, 0, 0, W, H); }
function frame(t) {
  CURT = t;
  const T = timing(t); HOLD = T.hold; const tq = T.tq;
  X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(kraftBG, 0, 0);
  cut(tornRect(-30, 170, 1110, 600, 11, 10), NEWS, { rim: 0, id: 11, jitter: 1 });
  X.save(); X.globalAlpha = 0.55; X.fillStyle = CREAM; path(tornRect(-30, 170, 1110, 600, 11, 10)); X.fill(); X.restore();
  let sh = 0; for (const w of C.wipe) if (tq >= w && tq < w + 0.25) sh = 8;
  X.setTransform(1, 0, 0, 1, rr(91, T.f, -1, 1) * sh, rr(92, T.f, -1, 1) * sh);
  const scenes = [sceneClaim, sceneDate, sceneSanta, sceneTree, sceneLibel, sceneVerdict];
  const fills = ['#f1d9cf', '#d8e6f2', '#e8e0f0', '#d6e8d8', '#ece0d0', '#f6e7b8'], rots = [-0.01, 0.01, -0.008, 0.01, -0.006, 0.008];
  const sc = C.wipe.filter(w => tq >= w).length;
  const wt = sc > 0 ? C.wipe[sc - 1] : 0, drop = sc > 0 ? eOut(seg(tq, wt, wt + 0.5)) : 1;
  if (sc > 0 && drop < 1) { X.save(); const p0 = sheet(fills[sc - 1], 40 + sc - 1, rots[sc - 1]); path(p0); X.clip(); scenes[sc - 1](tq); X.restore(); }
  X.save(); const pts = sheet(fills[sc], 40 + sc, rots[sc], drop); path(pts); X.clip(); scenes[sc](tq); X.restore();
  C.wipe.forEach((w, i) => { if (tq >= w && tq < w + 0.95) { const u = eOut(seg(tq, w, w + 0.5)), back = eIn(seg(tq, w + 0.5, w + 0.95)); handUp(660 + Math.sin(i * 2.1) * 120 + rr(830 + i, HOLD, -2, 2), SHEET.y1 + (1 - u) * 1000 + back * 520 + 14, 0.8); } });
  X.setTransform(1, 0, 0, 1, 0, 0);
  captions(tq);
  X.globalCompositeOperation = 'multiply'; X.globalAlpha = 0.12; X.drawImage(paperTex, 0, 0, W, H);
  X.globalCompositeOperation = 'overlay'; X.globalAlpha = 0.18; X.drawImage(grain, -((T.hold * 397) % 600), -((T.hold * 211) % 400), 2048 * 1.3, 2048 * 1.3);
  X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
}
window.renderAt = async (t) => { frame(t); };
frame(0);
window.__ready = true;
</script>
</body></html>
