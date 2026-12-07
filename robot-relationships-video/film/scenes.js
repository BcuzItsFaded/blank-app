// ===== China & human–robot relationships (60s). Original designs, no real people =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', CYAN = '#4ad8e8', PINK = '#f26a9a', RED = '#d83a3a', GREEN = '#2a9a5a', INK = '#1a2238';
const CH = {
  human: { hair: 'short', hairC: '#5a3a28', top: '#6a8ab8', pants: '#3a4258', shoes: '#1a1a22', h: 780, seed: 901, skin: '#f0d0b8' },
  human2: { hair: 'bob', hairC: '#2a1a1a', top: '#c86a8a', pants: '#3a3a4a', shoes: '#1a1a22', h: 740, seed: 902, skin: '#e8c4a8' },
  robot: { hair: 'helmet', hairC: '#c8d0d8', top: '#d8dee6', pants: '#aab4c0', shoes: '#6a7480', h: 800, seed: 903, skin: '#e8eef4' },
  kid: { hair: 'short', hairC: '#3a2a20', top: '#e8a83a', pants: '#3a4258', shoes: '#1a1a22', h: 480, seed: 904, skin: '#f0d0b8' },
};
const rf = (o = {}) => face({ iris: CYAN, eyeW: 0.16, eyeH: 0.17, hairC: '#c8d0d8', mouth: 'soft', blush: 0, ...o });
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function grid(c = 'rgba(74,216,232,0.10)') { for (let i = 0; i < 20; i++) { line(i * 60, 0, i * 60, H, 2, c); } for (let i = 0; i < 34; i++) line(0, i * 60, W, i * 60, 2, c); }
function room(c1 = '#2a3050', c2 = '#14182a') { bg(c1, c2); rect(0, 1450, W, 470, '#1a1e30'); rect(100, 460, 300, 420, '#0e1224'); for (let i = 0; i < 8; i++) circ(140 + (i % 4) * 70, 540 + Math.floor(i / 4) * 100, 4, '#f2e08a'); }
function floats(c = PINK, n = 8) { for (let i = 0; i < n; i++) { const q = (T * 0.25 + i / n) % 1; ctx.globalAlpha = Math.sin(Math.PI * q) * 0.9; push(100 + hash(i) * 880 + Math.sin(T * 2 + i) * 30, 1500 - q * 1200, 0, 0.5 + hash(i + 5) * 0.4); poly([0, 60, -70, -10, -40, -50, 0, -20, 40, -50, 70, -10], c); pop(); } ctx.globalAlpha = 1; }
function heart(x, y, s, c = PINK, broken = 0) { push(x, y, 0, s); poly([0, 90, -100, -10, -60, -70, 0, -34, 60, -70, 100, -10], c); pop(); }
function chip(x, y, s, glow) { push(x, y, 0, s); if (glow) { ctx.globalAlpha = 0.3 + 0.2 * Math.sin(T * 5); circ(0, 0, 150, CYAN); ctx.globalAlpha = 1; } rrect(-90, -90, 180, 180, 20, '#2a3a4a'); rrect(-60, -60, 120, 120, 12, '#1a2230'); for (let i = 0; i < 4; i++) { line(-90 - 30, -60 + i * 40, -90, -60 + i * 40, 6, '#aab4c0'); line(90, -60 + i * 40, 120, -60 + i * 40, 6, '#aab4c0'); } circ(0, 0, 24, CYAN); pop(); }
function redButton(x, y, s, press = 0) { push(x, y, 0, s); circ(0, 30, 190, '#3a3a44'); circ(0, 30, 160, '#22222a'); circ(0, 20 + 14 * press, 130, shade(RED, -0.35)); circ(0, 6 + 14 * press, 130, RED); ell(-40, -40 + 14 * press, 40, 22, -0.4, 'rgba(255,255,255,0.35)'); pop(); }
function flag(x, y, s) { push(x, y, 0, s); line(0, 0, 0, 500, 10, '#8a8a90'); rect(10, 10, 340, 230, '#c82a2a'); const st = (cx, cy, r) => { ctx.fillStyle = '#f2d838'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }; st(80, 80, 50); st(150, 40, 14); st(180, 80, 14); st(180, 125, 14); st(150, 160, 14); pop(); }
function paper(x, y, s, lines, t0, title = '') { push(x, y, -0.04, s * spring(Math.max(0, T - t0))); rect(-300, -260, 600, 520, PAPER); rect(-300, -260, 600, 70, '#c82a2a'); push(0, 0); ctx.fillStyle = '#fff'; ctx.font = '800 36px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(title, 0, -212); ctx.fillStyle = INK; lines.forEach((l, i) => { if (T > t0 + 0.3 + i * 0.4) { ctx.font = '800 36px Montserrat'; ctx.textAlign = 'left'; ctx.fillText(l, -260, -110 + i * 100); line(-270, -90 + i * 100, 270, -90 + i * 100, 3, '#c8c0b0'); } }); pop(); pop(); }
function tick(x, y, s = 1, c = GREEN) { line(x - 30 * s, y, x - 8 * s, y + 24 * s, 12 * s, c); line(x - 8 * s, y + 24 * s, x + 36 * s, y - 28 * s, 12 * s, c); }
function brain(x, y, s) { push(x, y, 0, s); circ(-50, 0, 80, '#f2a8c0'); circ(50, 0, 80, '#f2a8c0'); circ(0, -50, 70, '#f2a8c0'); for (let i = 0; i < 4; i++) ell(-60 + i * 40, -30 + (i % 2) * 40, 22, 6, 0.6, '#d8809a'); pop(); }
function phone(x, y, s, txt) { push(x, y, 0, s); rrect(-170, -320, 340, 640, 40, '#1a1a22'); rrect(-150, -290, 300, 580, 20, '#e8f0f8'); txt.forEach((t, i) => { if (T > t[1]) { const me = t[2]; rrect(me ? -20 : -140, -230 + i * 120, 160, 90, 20, me ? CYAN : '#c8d0d8'); } }); pop(); }
function handsHold(x, y, k) { push(x, y, 0, 1); rrect(-170 + 50 * k, -40, 170, 80, 40, '#f0d0b8'); rrect(-0 - 50 * k, -40, 170, 80, 40, '#e8eef4'); for (let i = 0; i < 3; i++) line(30 - 50 * k + i * 22, -40, 30 - 50 * k + i * 22, 40, 4, '#c8d0d8'); pop(); }
function heartbeat(y, k) { ctx.strokeStyle = PINK; ctx.lineWidth = 10; ctx.beginPath(); for (let i = 0; i < 40; i++) { const x = i * 28 - 20, ph2 = (i + T * 8) % 10; const yy = y + (ph2 === 3 ? -120 : ph2 === 4 ? 120 : ph2 === 5 ? -40 : 0) * k; i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
function code(x, y, s, t0) { push(x, y, 0, s); rrect(-300, -200, 600, 400, 24, '#0e1224'); ['if (love) {', '  feel();', '} // true?'].forEach((l, i) => { if (T > t0 + i * 0.5) { ctx.fillStyle = i == 1 ? PINK : CYAN; ctx.font = '700 46px monospace'; ctx.textAlign = 'left'; ctx.fillText(l, -250, -90 + i * 110); } }); pop(); }
function stamp(x, y, txt, t0, c = RED, w = 640) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -90, w, 180); ctx.fillStyle = c; ctx.font = '800 88px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 32); ctx.globalAlpha = 1; pop(); }
function flash(t0, c = '#ffffff') { if (T > t0 && T < t0 + 0.15) { ctx.globalAlpha = 0.5; rect(-200, -200, W + 400, H + 400, c); ctx.globalAlpha = 1; } if (T > t0) ev('hit', t0); }
function qmark(x, y, s, t0) { if (T < t0) return; push(x, y + Math.sin(T * 3 + x) * 10, 0, s * spring(T - t0)); ctx.fillStyle = PAPER; ctx.font = '800 220px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 80); pop(); ev('pop', t0); }
const P1 = (o, x, y, extra = {}) => person({ ...o, x, y, ...extra });
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — attached to robots
  shot(0.0, (lt, d) => { cam(lt, d); room(); floats(PINK, 7);
    P1(CH.human, 330, 1780, { view: 'side', face: 1, armA: { x: 480, y: 1480 }, armB: { x: 440, y: 1500 }, faceExtra: face({ mouth: 'soft', blush: 1, lookX: 1, hairC: '#5a3a28' }) });
    P1(CH.robot, 760, 1780, { view: 'side', face: -1, armA: { x: 620, y: 1480 }, armB: { x: 660, y: 1500 }, faceExtra: rf({ mouth: 'grin' }) }); handsHold(560, 1490, ph(0.5, 1.5)); heart(540, 1000, 0.9 + 0.08 * Math.sin(T * 5));
    sign(80, 160, 920, 140, 'HUMANS & ROBOTS', 0.4, { size: 70 }); if (T > at(0, 'regulate')) sign(140, 330, 800, 120, 'CHINA WANTS RULES', at(0, 'regulate'), { size: 62, color: RED }); });
  // 1 — not sci-fi
  shot(S(1), (lt, d) => { cam(lt, d, 0.1); bg('#0a0e1c', '#1a2238'); grid(); stamp(540, 820, 'NOT SCI-FI', S(1) + 0.3, RED, 760); P1(CH.robot, 540, 1800, { view: 'front', h: 760, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: rf({ mouth: 'flat' }) }); sign(100, 160, 880, 130, 'THIS IS REAL LIFE', S(1) + 0.1, { size: 62 }); });
  // 2 — the proposal
  shot(S(2), (lt, d) => { cam(lt, d); bg('#3a2a2e', '#1a1418'); flag(130, 330, 1.1); paper(640, 1000, 1.25, ['PREVENT EMOTIONAL', 'DEPENDENCE ON', 'HUMANOID ROBOTS'], S(2) + 0.8, 'PROPOSED REGULATION');
    sign(80, 160, 920, 140, 'DECEMBER 2, 2026', S(2) + 0.1, { size: 70 }); if (T > at(2, 'proposed')) sign(100, 1560, 880, 130, 'PROPOSED — NOT YET LAW', at(2, 'proposed'), { size: 52, color: '#8a6a10' }); });
  // 3 — three rules
  shot(S(3), (lt, d) => { cam(lt, d); bg('#101828', '#1c2a42'); const items = [['"I AM A MACHINE" REMINDER', 'remind'], ['ASK BEFORE TOUCHING', 'permission'], ['EMOTION OFF BUTTON', 'button']];
    items.forEach(([t, w], i) => { const t0 = at(3, w); if (T > t0) { const y = 200 + i * 300; sign(80, y, 920, 180, t, t0, { size: 50, color: i == 2 ? RED : INK }); } });
    if (T > at(3, 'button')) redButton(540, 1500, 0.9 * spring(T - at(3, 'button')), ph(at(3, 'instantly'), at(3, 'instantly') + 0.2)); });
  // 4 — but why?
  shot(S(4), (lt, d) => { cam(lt, d, 0.15); bg('#1a1a2a', '#2a2a42'); qmark(540, 820, 2.2, S(4) + 0.05); P1(CH.human, 540, 1800, { view: 'front', h: 820, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: face({ brow: 0.6, mouth: 'worry', lid: 0.2, hairC: '#5a3a28' }) }); sign(240, 160, 600, 140, 'BUT WHY?', S(4) + 0.1, { size: 90 }); });
  // 5 — simulate affection, memory, companionship
  shot(S(5), (lt, d) => { cam(lt, d); room('#2a2a4a', '#14142a'); const ta = at(5, 'affection'), tm = at(5, 'remember'), tc = at(5, 'companionship');
    P1(CH.human2, 300, 1780, { view: 'side', face: 1, armA: { x: 460, y: 1500 }, armB: { x: 420, y: 1520 }, faceExtra: face({ mouth: T > tc ? 'soft' : 'worry', brow: T > tc ? 0.2 : 0.6, lid: 0.2, hairC: '#2a1a1a', tear: T < tc ? 1 : 0 }) });
    P1(CH.robot, 780, 1780, { view: 'side', face: -1, armA: { x: 640, y: 1500 }, armB: { x: 680, y: 1520 }, faceExtra: rf({ mouth: 'soft' }) });
    if (T > ta) { heart(780, 900, 0.7 * spring(T - ta)); sign(80, 160, 920, 130, 'SIMULATES AFFECTION', ta, { size: 56, color: PINK }); }
    if (T > tm) { chip(260, 980, 0.9 * spring(T - tm), 1); sign(80, 330, 920, 110, 'REMEMBERS YOUR DETAILS', tm, { size: 46 }); }
    if (T > tc) sign(80, 1640, 920, 130, 'THERE WHEN YOU\'RE LONELY', tc, { size: 50, color: GREEN }); });
  // 6 — already regulating companion apps
  shot(S(6), (lt, d) => { cam(lt, d); bg('#2a1e2a', '#14101a'); const tm = at(6, 'minors'); phone(540, 980, 1.5, [[0, S(6) + 0.8, 0], [0, S(6) + 1.2, 1], [0, S(6) + 1.6, 0]]);
    if (T > tm) { heart(540, 980, 1.2, PINK); redX(540, 980, 360, tm + 0.1); ev('hit', tm + 0.1); }
    sign(80, 160, 920, 130, 'A.I. COMPANION APPS', S(6) + 0.1, { size: 62 }); if (T > tm) sign(60, 1620, 960, 140, 'NO VIRTUAL ROMANCE FOR MINORS', tm, { size: 46, color: RED }); });
  // 7 — the perfect listener
  shot(S(7), (lt, d) => { cam(lt, d); room('#3a2a40', '#1a1424'); floats(PINK, 5);
    P1(CH.human, 300, 1780, { view: 'side', face: 1, armA: { x: 460, y: 1460 }, armB: { x: 420, y: 1500 }, faceExtra: face({ mouth: 'grin', blush: 1, lookX: 1, hairC: '#5a3a28' }) });
    P1(CH.robot, 780, 1780, { view: 'side', face: -1, armA: { x: 640, y: 1460 }, armB: { x: 680, y: 1500 }, faceExtra: rf({ mouth: 'soft' }) });
    sign(80, 160, 920, 130, 'IT LISTENS', at(7, 'listens') - 0.2, { size: 80 }); if (T > at(7, 'judges')) sign(80, 330, 920, 120, 'NEVER JUDGES', at(7, 'judges'), { size: 70 }); if (T > at(7, 'always')) sign(60, 500, 960, 130, 'ALWAYS KNOWS WHAT TO SAY', at(7, 'always'), { size: 48, color: PINK }); });
  // 8 — prefer artificial?
  shot(S(8), (lt, d) => { cam(lt, d, 0.1); bg('#1a2238', '#2a1a2e'); const k = ph(S(8) + 1, S(8) + 3);
    push(540, 1060, 0, 1); rect(-14, -700, 28, 1400, '#8a8a90'); push(0, -700 + 700 * 0, 0); pop(); const tilt = 0.18 * Math.sin(T * 1.2) + 0.12 * k; push(0, -380, tilt); line(-420, 0, 420, 0, 16, '#aab4c0'); line(-420, 0, -420, 160, 6, '#8a8a90'); line(420, 0, 420, 160, 6, '#8a8a90'); pop(); pop();
    push(540, 700, 0, 1); push(0, 0, tilt * 0.9); P1(CH.human, -370, 830, { view: 'front', h: 560, noArms: true, faceExtra: face({ mouth: 'soft', hairC: '#5a3a28' }) }); P1(CH.robot, 370, 830, { view: 'front', h: 560, noArms: true, faceExtra: rf() }); pop(); pop();
    sign(60, 160, 960, 160, 'REAL OR ARTIFICIAL?', S(8) + 0.1, { size: 64 }); qmark(540, 1500, 1.2, at(8, 'prefer')); });
  // 9 — is it still love?
  shot(S(9), (lt, d) => { cam(lt, d, 0.1); bg('#2a1428', '#0e0a1a'); const tp = at(9, 'programmed');
    heart(300, 900, 1.6, PINK); heartbeat(900, 0.8); if (T > tp) { code(740, 960, 1.0, tp); }
    P1(CH.human, 280, 1860, { view: 'front', h: 640, armA: { x: 180, y: 1620 }, armB: { x: 400, y: 1620 }, faceExtra: face({ mouth: 'soft', blush: 1, hairC: '#5a3a28' }) }); P1(CH.robot, 780, 1860, { view: 'front', h: 640, armA: { x: 680, y: 1620 }, armB: { x: 900, y: 1620 }, faceExtra: rf({ mouth: 'flat' }) });
    sign(60, 160, 960, 150, 'REAL FEELINGS vs.\nPROGRAMMED FEELINGS', S(9) + 0.2, { size: 50 }); if (T > at(9, 'love')) qmark(540, 560, 1.4, at(9, 'love')); });
  // 10 — welcome to the future
  shot(S(10), (lt, d) => { cam(lt, d, 0.12); bg('#0a0e1c', '#2a1a4a'); grid('rgba(242,106,154,0.12)'); for (let i = 0; i < 20; i++) { ctx.globalAlpha = 0.5; circ(hash(i) * W, hash(i + 4) * H, 4, '#ffffff'); } ctx.globalAlpha = 1;
    P1(CH.human, 320, 1800, { view: 'front', h: 760, armA: { x: 400, y: 1500 }, armB: { x: 560, y: 1500 }, faceExtra: face({ mouth: 'soft', blush: 1, hairC: '#5a3a28' }) }); P1(CH.robot, 760, 1800, { view: 'front', h: 780, armA: { x: 520, y: 1500 }, armB: { x: 880, y: 1500 }, faceExtra: rf({ mouth: 'grin' }) }); handsHold(540, 1500, 1); heart(540, 900, 1.1);
    sign(100, 160, 880, 180, 'WELCOME TO\nTHE FUTURE', S(10) + 0.1, { size: 82 }); });
}
const END = 57.2;
const WIPE_AT = [S(2), S(5), S(8)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
