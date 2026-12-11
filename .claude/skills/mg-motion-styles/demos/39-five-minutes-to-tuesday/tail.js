// ---------------------------------------------------------------- Five Minutes to Tuesday: original cut-paper art
typedCard = function (text, x, y, w, rot, id, col = CREAM, size = 40, fg = INK) {
  size = Math.round(size * 1.2); X.save(); X.font = '900 ' + size + 'px Inter'; let tw = X.measureText(text).width; const mx = 930; if (tw > mx) { size = Math.floor(size * mx / tw); X.font = '900 ' + size + 'px Inter'; tw = X.measureText(text).width; } X.restore();
  const cw = tw + 64, h = size * 1.9; x = Math.max(30 + cw / 2 + 12, Math.min(1050 - cw / 2 - 12, x));
  X.save(); X.translate(x, y); X.rotate(rot); cut(tornRect(-cw / 2, -h / 2, cw / 2, h / 2, id, 4), col, { rim: 6, dots: col === CREAM ? 0.1 : 0.25, id }); typed(text, 0, size * 0.34, size, fg, 'center', 'Inter', '900'); X.restore();
};
const SX0 = 30, SY0 = 640, SX1 = 1050, SY1 = 1600;
const COP = '#c9743a', SAMC = '#4a6a8a', MAYC = '#7a4a2a';
const bg = (col, id, dots = 0.12) => cut([[SX0, SY0], [SX1, SY0], [SX1, SY1], [SX0, SY1]], col, { rim: 0, dots, id, jitter: 0 });
const pop = (t, a) => eBack(seg(t, a, a + 0.4));
const flick = t => { for (const c of [C.crack1, C.crack2]) if (t >= c && t < c + 0.7) { const f = Math.floor((t - c) * 14); if (f % 2 === 0) { X.save(); X.globalAlpha = 0.45; X.fillStyle = '#fffbe0'; X.fillRect(SX0, SY0, SX1 - SX0, SY1 - SY0); X.restore(); } } };
function bolt(x0, y0, x1, y1, id, a = 1) { const p = [[x0, y0]]; for (let i = 1; i < 8; i++) p.push([lerp(x0, x1, i / 8) + (i % 2 ? 36 : -36) * Math.sin(id + i * 2.1 + Math.floor(CURT * 12)), lerp(y0, y1, i / 8)]); p.push([x1, y1]); X.save(); X.globalAlpha = a; stroke(p, 16, RIM); stroke(p, 7, '#ffd23a'); X.restore(); }
function table(x0, x1, y, id) { cut([[x0, y], [x1, y], [x1, y + 36], [x0, y + 36]], '#8a5a30', { rim: 5, dots: 0.2, id, jitter: 1 }); for (const lx of [x0 + 40, x1 - 80]) cut([[lx, y + 34], [lx + 40, y + 34], [lx + 40, y + 300], [lx, y + 300]], '#6a4220', { rim: 4, id: id + lx, jitter: 1 }); }
function toast(x, y, id) { cut([[x - 36, y], [x - 36, y - 30], [x - 20, y - 50], [x + 20, y - 50], [x + 36, y - 30], [x + 36, y]], '#d9a860', { rim: 4, id, jitter: 1 }); cut([[x - 24, y - 4], [x - 24, y - 28], [x + 24, y - 28], [x + 24, y - 4]], '#f0d089', { rim: 0, shadow: 0, id: id + 1, jitter: 1 }); }
function mug(x, y, id, steam = 1) { cut([[x - 30, y], [x - 30, y - 60], [x + 30, y - 60], [x + 30, y]], '#e8e0cc', { rim: 4, id, jitter: 1 }); cut(ell(x + 38, y - 30, 16, 20, -1.6, 1.6, 10), '#e8e0cc', { rim: 3, shadow: 0, id: id + 1, jitter: 1 }); if (steam) for (let i = 0; i < 2; i++) stroke(ell(x - 10 + i * 20, y - 90, 8, 22, 0, 6.28 * 0.5 + Math.sin(CURT * 3 + i), 8), 5, 'rgba(120,110,100,0.5)'); }
function smoke(x, y, id) { for (let i = 0; i < 4; i++) { const u = (CURT * 0.7 + i * 0.25) % 1; X.save(); X.globalAlpha = 0.55 * (1 - u); cut(ell(x + Math.sin(i * 2 + CURT) * 14, y - u * 110, 14 + u * 22, 14 + u * 22, 0, 6.29, 14), '#8c8a86', { rim: 0, shadow: 0, id: id + i, jitter: 1 }); X.restore(); } }
function watchP(x, y, s, id) { X.save(); X.translate(x, y); X.scale(s, s); for (let i = 0; i < 6; i++) cut(ell(0, -i * 12 - 30, 34, 8, 0, 6.29, 12), COP, { rim: 3, shadow: 0, id: id + i, jitter: 1 }); cut(ell(0, 22, 34, 34, 0, 6.29, 20), '#cfcab8', { rim: 5, id: id + 9, jitter: 1 }); stroke([[0, 22], [0, 2]], 5, INK); stroke([[0, 22], [14, 28]], 5, INK); X.restore(); }
function maya(x, gy, s, id, o = {}) { person(x, gy, s, id, { cloth: MAYC, longH: true, hairC: '#3a2418', ...o }); }
function sam(x, gy, s, id, o = {}) { person(x, gy, s, id, { cloth: SAMC, hairC: '#1d1a17', ...o }); }
function pantryDoor(x, gy, open, id) { cut([[x - 90, gy], [x - 90, gy - 440], [x + 90, gy - 440], [x + 90, gy]], '#5a3a22', { rim: 6, dots: 0.15, id, jitter: 0 }); if (open > 0) { cut([[x - 80, gy - 10], [x - 80, gy - 430], [x + 80, gy - 430], [x + 80, gy - 10]], '#1a1210', { rim: 0, shadow: 0, id: id + 1, jitter: 0 }); X.save(); X.translate(x - 90, 0); X.scale(1 - open * 0.8, 1); cut([[0, gy], [0, gy - 440], [180, gy - 430], [180, gy - 10]], '#7a5232', { rim: 5, id: id + 2, jitter: 0 }); X.restore(); } else typed('PANTRY', x, gy - 370, 22, RIM, 'center', 'Inter', '900'); }
// 0: toast (0 to 3.6)
function sceneKitchen(t) {
  bg('#f6e3b8', 30000); pantryDoor(900, 1500, 0, 30010);
  sam(300, 1330, 1.35, 30100, { arms: 'down' }); table(60, 640, 1240, 30200); toast(250, 1236, 30210); mug(420, 1236, 30220);
  const k = pop(t, 0.3); X.save(); X.translate(540, 800); X.scale(k, k); X.translate(-540, -800); cut(tornRect(70, 710, 1010, 900, 30300, 5), CREAM, { rim: 8, id: 30300 }); typed('FIVE MINUTES TO TUESDAY', 540, 800, 52, RBL2, 'center', 'Inter', '900'); typed('A KITCHEN · A TOAST · A LOOP', 540, 864, 28, INK, 'center', 'Inter', '900'); X.restore();
  if (t >= C.crack1) bolt(900, 1060, 740, 1180, 30400, 1);
  flick(t);
}
const RBL2 = '#c8362b';
// 1: Maya arrives (3.6 to 13.66)
function sceneArrive(t) {
  const t0 = C.wipe[0]; bg('#f1d9cf', 30500); pantryDoor(900, 1500, seg(t, t0 + 0.2, t0 + 0.8), 30510);
  sam(250, 1330, 1.3, 30600); table(40, 560, 1250, 30700); toast(200, 1246, 30710); mug(380, 1246, 30720);
  const u = eOut(seg(t, t0 + 0.6, t0 + 2.2)); const wob = Math.sin(t * 6) * 0.08 * (1 - u);
  X.save(); X.translate(lerp(900, 700, u), 0); X.translate(0, 1500); X.rotate(wob); X.translate(0, -1500); maya(0, 1500, 1.35, 30800, { arms: 'up', k: 1 }); watchP(-70, 1130, 1.1, 30900); smoke(-70, 1090, 30950); X.restore();
  if (t >= C.pantry - 3.5) typedCard('MAYA: DON’T MOVE.', 700, 760, 600, -0.02, 31000, CREAM, 34);
  if (t >= C.pantry - 0.8) typedCard('SAM: YOU’RE IN THE PANTRY.', 540, 860, 800, 0.015, 31010, YEL, 32);
}
// 2: the loop claim (13.66 to 32.03)
function sceneLoop(t) {
  const t0 = C.wipe[1]; bg('#d8e6f2', 31100);
  maya(780, 1600, 0.95, 31200, { arms: 'up' }); sam(240, 1600, 0.95, 31300);
  typedCard('“FIVE SECONDS AGO…”', 360, 740, 600, -0.02, 31400, CREAM, 34);
  if (t >= C.tomorrow - 0.5) { const k = pop(t, C.tomorrow - 0.5); X.save(); X.translate(540, 850); X.scale(k, k); typed('IT WAS TOMORROW', 0, 0, 62, RBL2, 'center', 'Inter', '900'); X.restore(); }
  if (t >= C.loop) stamp('LOOP CRACKED', 540, 990, -0.05, pop(t, C.loop), 31410, RBL2);
  if (t >= C.tuesday) typedCard('BACK TO TUESDAY · 24 HOURS', 540, 1110, 880, 0.015, 31420, YEL, 30);
  if (t >= C.causal) typedCard('CAUSALITY: OPTIONAL', 540, 1210, 800, -0.015, 31430, CREAM, 34);
  if (t >= C.free) { typedCard('FREE WILL: …', 400, 1310, 520, 0.02, 31440, CREAM, 32); qm(700, 1310, 70, 31450); }
}
// 3: you told me yesterday (32.03 to 53.02)
function sceneYesterday(t) {
  const t0 = C.wipe[2]; bg('#e8e0f0', 31500);
  sam(240, 1500, 1.4, 31600); maya(780, 1500, 1.5, 31700, { arms: t >= C.pats && t < C.numbers + 1 ? 'up' : 'down' });
  typedCard('“YOU TOLD ME YESTERDAY”', 540, 740, 900, -0.015, 31800, CREAM, 34);
  if (t >= C.ten - 0.3) { stroke([[210, 740], [870, 744]], 10, RBL2); typedCard('TECHNICALLY: 10 MINUTES AGO', 540, 860, 900, 0.015, 31810, YEL, 30); }
  if (t >= C.lottery) { cut(tornRect(380, 1000, 700, 1240, 31820, 4), CREAM, { rim: 6, id: 31820 }); typed('LOTTERY', 540, 1070, 40, INK, 'center', 'Inter', '900'); typed('? ? ? ? ?', 540, 1150, 54, RBL2, 'center', 'Inter', '900'); }
  if (t >= C.pats) { for (const dx of [-1, 1]) stroke([[780 + dx * 60, 1330], [780 + dx * 20, 1300 + Math.sin(t * 14) * 10]], 5, RBL2); }
  if (t >= C.numbers) { qm(540, 1330, 120, 31830); typedCard('DID I NOT BRING THE NUMBERS?', 540, 1560, 940, -0.01, 31840, CREAM, 30); }
}
// 4: the other me (53.02 to 72.27)
function sceneOther(t) {
  const t0 = C.wipe[3]; bg('#d6e8d8', 31900);
  maya(200, 1480, 1.25, 32000, { arms: 'up' }); typed('YOU', 200, 1000, 36, INK, 'center', 'Inter', '900');
  typedCard('“A SLIGHT OVERLAP. NORMAL!”', 540, 760, 940, -0.015, 32100, YEL, 30);
  if (t >= C.other - 0.5) { const k = eOut(seg(t, C.other - 0.5, C.other + 0.6)); X.save(); X.globalAlpha = 0.55; maya(lerp(200, 640, k), 1480, 1.25, 32200, { cloth: '#9a7a5a' }); X.restore(); qm(640, 1000, 90, 32210); }
  if (t >= C.overlap) { [['MON', 200], ['TUE', 540], ['WED', 880]].forEach(([d, x], i) => { const k = pop(t, C.overlap + i * 0.25); X.save(); X.translate(x, 900); X.scale(k, k); cut(tornRect(-130, -70, 130, 70, 32050 + i, 4), i === 1 ? GLD2 : CREAM, { rim: 6, id: 32050 + i }); typed(d, 0, 18, 56, INK, 'center', 'Inter', '900'); X.restore(); }); arrow(330, 900, 400, 900, 32060); arrow(670, 900, 740, 900, 32061); }
  if (t >= C.garage) { cut(tornRect(700, 1060, 1010, 1470, 32220, 4), '#c8c4b8', { rim: 6, dots: 0.15, id: 32220 }); typed('GARAGE', 855, 1130, 40, INK, 'center', 'Inter', '900'); watchP(855, 1330, 1.4, 32230); typedCard('RECHARGING', 855, 1430, 300, -0.02, 32250, GLD2, 26); arrow(480, 1230, 680, 1230, 32260); }
  if (t >= C.classic) typedCard('“CLASSIC ME. SMART.”', 540, 1555, 760, 0.015, 32270, CREAM, 32);
}
const GLD2 = '#e9b434';
// 5: Monday's Maya (72.27 to 92)
function sceneEnd(t) {
  const t0 = C.wipe[4]; bg('#2a2440', 32300, 0.2);
  cut([[SX0, 1500], [SX1, 1500], [SX1, SY1], [SX0, SY1]], '#3a3050', { rim: 0, id: 32310, jitter: 0 });
  sam(330, 1540, 1.35, 32400); table(60, 560, 1290, 32500); mug(300, 1286, 32510); mug(440, 1286, 32520);
  pantryDoor(900, 1540, t >= C.ducks + 0.9 ? 0 : 1, 32530);
  if (t >= C.crack2) { const k = eOut(seg(t, C.crack2, C.crack2 + 0.5)); bolt(190, 1000, 190, 1300, 32600, 1 - seg(t, C.crack2 + 0.8, C.crack2 + 1.2)); maya(lerp(-60, 170, k), 1540, 1.2, 32700, { arms: 'down' }); }
  if (t < C.ducks + 0.9) maya(lerp(760, 880, seg(t, C.ducks - 0.4, C.ducks + 0.9)), 1540, 1.3, 32800, { arms: 'up' });
  typedCard('“AND THERE’S MONDAY’S MAYA.”', 540, 740, 940, -0.015, 32900, CREAM, 30);
  if (t >= C.bath - 0.3) typedCard('“TELL HER I’M IN THE BATHROOM.”', 540, 850, 940, 0.015, 32910, YEL, 28);
  if (t >= C.eye) typedCard('NO EYE CONTACT', 540, 960, 520, -0.02, 32920, RBL2, 32, RIM);
  if (t >= C.mug) { stamp('FADE OUT', 540, 1130, -0.04, pop(t, C.mug), 32930, RBL2); }
  if (t >= C.wait) { const f = seg(t, C.wait, C.wait + 2.5); X.save(); X.globalAlpha = f * 0.8; X.fillStyle = '#000'; X.fillRect(SX0, SY0, SX1 - SX0, SY1 - SY0); X.restore(); }
  flick(t);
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
  const scenes = [sceneKitchen, sceneArrive, sceneLoop, sceneYesterday, sceneOther, sceneEnd];
  const fills = ['#f6e3b8', '#f1d9cf', '#d8e6f2', '#e8e0f0', '#d6e8d8', '#2a2440'], rots = [-0.01, 0.01, -0.008, 0.01, -0.006, 0.008];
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
