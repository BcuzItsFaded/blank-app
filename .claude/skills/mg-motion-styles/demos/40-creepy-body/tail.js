// ---------------------------------------------------------------- Your Body Is Creepier Than You Think: original cut-paper art
typedCard = function (text, x, y, w, rot, id, col = CREAM, size = 40, fg = INK) {
  size = Math.round(size * 1.2); X.save(); X.font = '900 ' + size + 'px Inter'; let tw = X.measureText(text).width; const mx = 930; if (tw > mx) { size = Math.floor(size * mx / tw); X.font = '900 ' + size + 'px Inter'; tw = X.measureText(text).width; } X.restore();
  const cw = tw + 64, h = size * 1.9; x = Math.max(30 + cw / 2 + 12, Math.min(1050 - cw / 2 - 12, x));
  X.save(); X.translate(x, y); X.rotate(rot); cut(tornRect(-cw / 2, -h / 2, cw / 2, h / 2, id, 4), col, { rim: 6, dots: col === CREAM ? 0.1 : 0.25, id }); typed(text, 0, size * 0.34, size, fg, 'center', 'Inter', '900'); X.restore();
};
const SX0 = 30, SY0 = 640, SX1 = 1050, SY1 = 1600;
const RD = '#c8362b', YL = '#e9b434', SKN = '#e8bf9a';
const bg = (col, id, dots = 0.12) => cut([[SX0, SY0], [SX1, SY0], [SX1, SY1], [SX0, SY1]], col, { rim: 0, dots, id, jitter: 0 });
const pop = (t, a) => eBack(seg(t, a, a + 0.4));
// Derby stand-in: a retro beige computer with a screen face (generic, not the brand logo)
function derby(x, gy, s, id, mood = 0) {
  X.save(); X.translate(x, gy); X.scale(s, s);
  cut([[-120, -26], [120, -26], [146, 0], [-146, 0]], '#d8cfb0', { rim: 4, dots: 0.2, id, jitter: 1 });
  cut([[-104, -200], [104, -200], [104, -30], [-104, -30]], '#efe4cb', { rim: 5, dots: 0.15, id: id + 1, jitter: 1 });
  cut([[-104, -200], [104, -200], [104, -184], [-104, -184]], RD, { rim: 0, shadow: 0, id: id + 2, jitter: 1 });
  cut([[-80, -170], [80, -170], [80, -62], [-80, -62]], INK, { rim: 3, shadow: 0, id: id + 3, jitter: 0 });
  cut([[34, -50], [90, -50], [90, -42], [34, -42]], YL, { rim: 0, shadow: 0, id: id + 4, jitter: 1 });
  const bl = Math.sin(CURT * 2.3) > 0.96 ? 0.2 : 1;
  for (const sd of [-1, 1]) cut(ell(sd * 34, -128, 13, (mood === 1 ? 20 : 12) * bl, 0, 6.29, 14), YL, { rim: 0, shadow: 0, id: id + 5 + (sd > 0), jitter: 0 });
  if (mood === 1) cut(ell(0, -88, 14, 17, 0, 6.29, 12), YL, { rim: 0, shadow: 0, id: id + 8, jitter: 0 });
  else if (mood === 2) stroke([[-26, -92], [0, -86], [30, -100]], 7, YL);
  else stroke(ell(0, -100, 30, 16, 0.25, Math.PI - 0.25, 12), 7, YL);
  X.restore();
}
function mite(x, y, s, id, ph = 0) {
  X.save(); X.translate(x, y); X.scale(s, s);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const w = Math.sin(CURT * 9 + i * 1.3 + ph) * 6; stroke([[sd * 8, -8 + i * 9], [sd * 26, -14 + i * 10 + w], [sd * 34, -4 + i * 10 + w * 1.4]], 3.5, '#3a3228'); }
  cut(ell(0, 4, 13, 32, 0, 6.29, 16), '#f0e6b8', { rim: 3, dots: 0.2, id, jitter: 1 }); cut(ell(0, -30, 9, 10, 0, 6.29, 10), '#e0d4a0', { rim: 2, shadow: 0, id: id + 1, jitter: 1 });
  X.restore();
}
// 0: hook (0 to 14.0)
function sceneHook(t) {
  bg('#f6e3b8', 40000); const k = pop(t, 0.3);
  X.save(); X.translate(540, 800); X.scale(k, k); X.translate(-540, -800); cut(tornRect(60, 700, 1020, 900, 40010, 5), CREAM, { rim: 8, id: 40010 }); typed('YOUR BODY IS', 540, 780, 56, INK, 'center', 'Inter', '900'); typed('CREEPIER THAN YOU THINK', 540, 856, 52, RD, 'center', 'Inter', '900'); X.restore();
  derby(540, 1570, 1.5, 40100, t >= C.real ? 2 : t >= C.face ? 1 : 0);
  if (t >= C.face) typedCard('CREATURES ON YOUR FACE', 300, 990, 560, -0.03, 40200, CREAM, 28);
  if (t >= C.reality) typedCard('BRAIN HIDES REALITY', 780, 1090, 560, 0.03, 40210, CREAM, 28);
  if (t >= C.dark - 0.5) typedCard('YOU GLOW IN THE DARK', 540, 1190, 640, -0.02, 40220, YL, 28);
  if (t >= C.real) stamp('REAL.', 820, 1450, -0.07, pop(t, C.real), 40230, RD);
}
// 1: mites (14.0 to 31.9)
function sceneMites(t) {
  const t0 = C.wipe[0]; bg('#f1d9cf', 40300);
  typedCard('FACT 1 · YOU’RE NEVER ALONE', 540, 740, 900, -0.015, 40310, YL, 32);
  cut([[SX0, 1180], [SX1, 1180], [SX1, SY1], [SX0, SY1]], SKN, { rim: 0, dots: 0.2, id: 40320, jitter: 0 });
  X.save(); stroke(ell(540, 1180, 420, 120, 0, Math.PI, 30), 18, '#6a4a3a'); for (let i = 0; i < 22; i++) { const a = Math.PI * i / 21, lx = 540 - Math.cos(a) * 420, ly = 1180 + Math.sin(a) * 120; stroke([[lx, ly], [lx - Math.cos(a) * 30, ly + 70 + Math.sin(a) * 30]], 6, '#2a1d15'); } X.restore();
  if (t >= C.demodex - 0.3) { const k = pop(t, C.demodex - 0.3); for (let i = 0; i < 4; i++) { const x = 220 + i * 200 + Math.sin(t * 1.2 + i) * 14; X.save(); X.globalAlpha = Math.min(1, k); mite(x, 1330 + (i % 2) * 70, 1.5, 40400 + i * 10, i); X.restore(); } typedCard('DEMODEX MITES', 360, 860, 520, -0.02, 40500, CREAM, 32); }
  if (t >= C.eyelashes) typedCard('IN HAIR FOLLICLES · EYELASHES', 540, 960, 900, 0.015, 40510, CREAM, 28);
  if (t >= C.legs) typedCard('8 LEGS · MICROSCOPIC', 540, 1060, 700, -0.015, 40520, YL, 30);
  if (t >= C.night) { cut(ell(900, 800, 54, 54, 0, 6.29, 20), '#f2e6a0', { rim: 5, id: 40530, jitter: 1 }); cut(ell(924, 790, 48, 48, 0, 6.29, 20), '#f1d9cf', { rim: 0, shadow: 0, id: 40531, jitter: 0 }); typedCard('REPORTEDLY OUT AT NIGHT', 540, 1520, 820, 0.015, 40540, CREAM, 28); }
  if (t >= C.sweet - 0.3) stamp('SWEET DREAMS', 540, 1010, -0.05, pop(t, C.sweet - 0.3), 40550, RD);
}
// 2: brain (31.9 to 50.2)
function sceneBrain(t) {
  const t0 = C.wipe[1]; bg('#d8e6f2', 40600);
  typedCard('FACT 2 · YOUR BRAIN EDITS REALITY', 540, 740, 940, -0.015, 40610, YL, 30);
  cut(ell(380, 1030, 190, 190, 0, 6.29, 30), '#f6f1e4', { rim: 6, id: 40620, jitter: 1 });
  cut(ell(250, 1030, 70, 70, 0, 6.29, 20), '#3a6ea5', { rim: 4, id: 40621, jitter: 1 }); cut(ell(250, 1030, 30, 30, 0, 6.29, 14), INK, { rim: 0, shadow: 0, id: 40622, jitter: 0 });
  stroke(ell(380, 1030, 168, 168, -1.0, 1.0, 20), 12, RD);
  cut([[540, 1090], [700, 1130], [700, 1180], [540, 1150]], '#d9b24c', { rim: 4, id: 40623, jitter: 1 });
  if (t >= C.blind - 0.3) { const k = pop(t, C.blind - 0.3); X.save(); X.globalAlpha = Math.min(1, k); cut(ell(548, 1120, 16, 16, 0, 6.29, 10), INK, { rim: 3, id: 40630, jitter: 0 }); X.restore(); arrow(800, 1010, 580, 1100, 40640); typedCard('BLIND SPOT', 800, 960, 360, 0.03, 40650, CREAM, 30); typedCard('NERVE EXITS · NO SENSORS', 540, 880, 880, -0.01, 40660, CREAM, 26); }
  const fillK = seg(t, C.fills, C.fills + 1.2);
  if (t >= C.blind + 2.0) { for (let i = 0; i < 12; i++) cut([[110 + i * 70, 1330], [140 + i * 70, 1330], [140 + i * 70, 1470], [110 + i * 70, 1470]], i % 2 ? RD : CREAM, { rim: 0, shadow: 0, id: 40700 + i, jitter: 0 }); cut([[430, 1320], [650, 1320], [650, 1480], [430, 1480]], INK, { rim: 0, shadow: 0, id: 40720, jitter: 0 }); if (fillK > 0) for (let i = 5; i < 9; i++) { X.save(); X.globalAlpha = fillK; cut([[110 + i * 70, 1330], [140 + i * 70, 1330], [140 + i * 70, 1470], [110 + i * 70, 1470]], i % 2 ? RD : CREAM, { rim: 0, shadow: 0, id: 40730 + i, jitter: 0 }); X.restore(); } }
  if (t >= C.fills) typedCard('BRAIN FILLS THE GAP', 540, 1270, 700, -0.02, 40740, YL, 30);
  if (t >= C.recon - 1.4) typedCard('PART OF WHAT YOU SEE IS RECONSTRUCTED', 540, 1540, 960, 0.01, 40750, CREAM, 26);
}
// 3: glow (50.2 to 70.1)
function sceneGlow(t) {
  const t0 = C.wipe[2]; bg('#2a2440', 40800, 0.25);
  typedCard('FACT 3 · YOU GLOW IN THE DARK', 540, 740, 940, -0.015, 40810, YL, 30);
  const gl = 0.5 + 0.5 * Math.sin(t * 2.2);
  X.save(); X.globalAlpha = 0.18 + 0.15 * gl; X.fillStyle = '#ffe9a0'; X.beginPath(); X.ellipse(540, 1260, 220, 330, 0, 0, 7); X.fill(); X.restore();
  person(540, 1500, 1.5, 40900, { cloth: '#3a3a52', hairC: '#111' });
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t * 0.5; const px = 540 + Math.cos(a) * 190, py = 1230 + Math.sin(a) * 260; X.save(); X.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4 + i); cut(ell(px, py, 7, 7, 0, 6.29, 8), '#fff2b0', { rim: 0, shadow: 0, id: 40950 + i, jitter: 1 }); X.restore(); }
  if (t >= C.ultra) typedCard('ULTRAWEAK LIGHT', 280, 900, 500, -0.03, 41000, CREAM, 30);
  if (t >= C.camera) typedCard('SEEN BY A SUPER-SENSITIVE CAMERA', 540, 1000, 960, 0.015, 41010, CREAM, 26);
  if (t >= C.faint) typedCard('TOO FAINT FOR YOUR EYES', 790, 1090, 560, -0.02, 41020, CREAM, 26);
  if (t >= C.pm) typedCard('PEAKS IN LATE AFTERNOON', 300, 1190, 560, 0.03, 41030, YL, 26);
  if (t >= C.battery) { cut(tornRect(780, 1380, 980, 1470, 41040, 3), CREAM, { rim: 6, id: 41040 }); cut([[790, 1392], [810, 1392], [810, 1458], [790, 1458]], RD, { rim: 0, shadow: 0, id: 41041, jitter: 0 }); typedCard('TERRIBLE BATTERY', 800, 1520, 420, -0.02, 41050, YL, 24); }
}
// 4: stomach (70.1 to 84.0)
function sceneStomach(t) {
  const t0 = C.wipe[3]; bg('#f3d6c8', 41100);
  typedCard('FACT 4 · YOUR STOMACH DEFENDS ITSELF', 540, 740, 960, -0.015, 41110, YL, 28);
  const bean = [[300, 1000], [620, 930], [820, 1060], [780, 1280], [560, 1420], [360, 1350], [270, 1180]];
  cut(bean, '#e59a8a', { rim: 7, dots: 0.2, id: 41120, jitter: 1 });
  if (t >= C.mucus - 0.3) { const k = seg(t, C.mucus - 0.3, C.mucus + 1.0); X.save(); X.globalAlpha = k; X.lineWidth = 26; X.strokeStyle = '#f2e6a0'; X.lineJoin = 'round'; X.beginPath(); bean.forEach((p, i) => { const q = [lerp(540, p[0], 0.9), lerp(1180, p[1], 0.9)]; i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]); }); X.closePath(); X.stroke(); X.restore(); typedCard('MUCUS SHIELD', 800, 1480, 440, -0.02, 41130, YL, 28); }
  for (let i = 0; i < 7; i++) { const u = (t * 0.45 + i / 7) % 1; const dx = 400 + (i * 53) % 320, dy = 1000 + u * 360; cut(ell(dx, dy, 11, 15, 0, 6.29, 10), '#8fd06a', { rim: 3, shadow: 0, id: 41150 + i, jitter: 1 }); }
  if (t >= C.acid - 0.3) typedCard('ACID CAN DAMAGE TISSUE', 540, 880, 760, 0.02, 41160, CREAM, 28);
  if (t >= C.days - 1.5) typedCard('NEW SURFACE CELLS EVERY FEW DAYS', 540, 1560, 960, -0.01, 41170, CREAM, 26);
  if (t >= C.fail) typedCard('DEFENSES FAIL → DAMAGE', 300, 1480, 560, 0.02, 41180, RD, 26, RIM);
}
// 5: presence (84.0 to 102.7)
function scenePresence(t) {
  const t0 = C.wipe[4]; bg('#e0e6ee', 41200);
  typedCard('FACT 5 · YOUR BRAIN CAN INVENT A PRESENCE', 540, 740, 980, -0.012, 41210, YL, 26);
  const gk = seg(t, C.behind - 0.5, C.behind + 1.0);
  X.save(); X.globalAlpha = 0.55 * gk; cut([[640, 1480], [660, 1130], [700, 1050], [770, 1050], [810, 1130], [830, 1480]], '#c7cce0', { rim: 4, shadow: 0, id: 41220, jitter: 1 }); cut(ell(735, 1020, 44, 48, 0, 6.29, 14), '#c7cce0', { rim: 4, shadow: 0, id: 41221, jitter: 1 }); for (const ex of [718, 752]) cut(ell(ex, 1020, 6, 9, 0, 6.29, 8), INK, { rim: 0, shadow: 0, id: 41222 + ex, jitter: 0 }); X.restore();
  person(420, 1500, 1.4, 41300, { cloth: '#4a6a8a', arms: gk > 0.2 ? 'up' : 'down' });
  if (t >= C.behind) { qm(560, 900, 100, 41230); typedCard('“SOMEONE’S BEHIND ME”', 540, 840, 760, -0.02, 41240, CREAM, 28); }
  if (t >= C.robot - 0.5) { cut(tornRect(120, 1090, 330, 1190, 41250, 3), '#8d8a80', { rim: 5, id: 41250 }); typed('ROBOT', 225, 1155, 34, RIM, 'center', 'Inter', '900'); typedCard('LAB TESTS · HEALTHY VOLUNTEERS', 540, 1560, 960, 0.012, 41260, CREAM, 24); }
  if (t >= C.super) typedCard('NOT NECESSARILY SUPERNATURAL', 540, 960, 940, 0.015, 41270, YL, 26);
}
// 6: outro (102.7 to 118)
function sceneOutro(t) {
  const t0 = C.wipe[5]; bg('#f6e3b8', 41400);
  derby(270, 1570, 1.3, 41410, t >= C.what ? 1 : 2);
  typedCard('MONSTERS ONLY IN HORROR MOVIES?', 540, 760, 980, -0.012, 41420, CREAM, 26);
  if (t >= C.what - 0.3) stamp('WAIT RG… WHAT?!', 540, 1000, -0.05, pop(t, C.what - 0.3), 41430, RD);
  if (t >= C.follow) typedCard('FOLLOW FOR REAL, DISTURBING FACTS', 540, 1180, 900, 0.015, 41440, YL, 28);
  if (t >= t0 + 8) typed('SOURCES: CLEVELAND CLINIC · UCLA HEALTH · PLOS ONE · CURRENT BIOLOGY', 540, 1585, 21, INK, 'center', 'Inter', '900');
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
  const scenes = [sceneHook, sceneMites, sceneBrain, sceneGlow, sceneStomach, scenePresence, sceneOutro];
  const fills = ['#f6e3b8', '#f1d9cf', '#d8e6f2', '#2a2440', '#f3d6c8', '#e0e6ee', '#f6e3b8'], rots = [-0.01, 0.01, -0.008, 0.01, -0.006, 0.008, -0.01];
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
