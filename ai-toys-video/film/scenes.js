// ===== Amazon cracks down on AI toys (60s). Original designs; no explicit content depicted =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', RED = '#d83a3a', GREEN = '#2a9a5a', INK = '#1a2238', CYAN = '#4ad8e8', GOLD = '#f2b632', BEAR = '#b8864e';
const CH = {
  kid: { hair: 'short', hairC: '#5a3a28', top: '#e84a5a', pants: '#3a4258', shoes: '#1a1a22', h: 500, seed: 921, skin: '#f0d0b8' },
  kid2: { hair: 'bob', hairC: '#2a1a1a', top: '#4a9a6a', pants: '#3a3a4a', shoes: '#1a1a22', h: 480, seed: 922, skin: '#e8c4a8' },
  inv: { hair: 'slick', hairC: '#3a3a44', top: '#4a5a7a', pants: '#2a3040', shoes: '#141418', h: 780, seed: 923, skin: '#e4c8b0', glasses: true },
  mom: { hair: 'bob', hairC: '#6a3a22', top: '#8a4a8a', pants: '#3a3a4a', shoes: '#1a1a22', h: 760, seed: 924, skin: '#f0d0b8' },
};
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function xmas() { bg('#2a1428', '#4a1e2e'); rect(0, 1500, W, 420, '#3a2018'); for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 3 + i); circ(hash(i) * W, hash(i + 8) * 800, 4, '#ffffff'); } ctx.globalAlpha = 1; }
function tree(x, y, s) { push(x, y, 0, s); rect(-30, -60, 60, 80, '#5a3a22'); for (let i = 0; i < 4; i++) poly([-170 + i * 30, -60 - i * 130, 170 - i * 30, -60 - i * 130, 0, -230 - i * 130], '#1e6a3a'); for (let i = 0; i < 9; i++) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 4 + i); circ(Math.cos(i * 2.1) * (60 + (i % 3) * 40), -120 - i * 55, 11, ['#f23a3a', '#f2d838', '#3a8af2'][i % 3]); } ctx.globalAlpha = 1; poly([0, -770, 20, -720, 70, -716, 30, -686, 44, -636, 0, -666, -44, -636, -30, -686, -70, -716, -20, -720], GOLD); pop(); }
function bear(x, y, s, o = {}) { push(x, y, o.rot || 0, s); const c = o.c || BEAR, d = shade(c, -0.2); circ(-90, -250, 42, c); circ(90, -250, 42, c); circ(-90, -250, 22, d); circ(90, -250, 22, d); ell(0, -80, 110, 130, 0, c); ell(0, -50, 70, 90, 0, '#d8b080'); line(-100, -110, -170, -40 + (o.wave ? Math.sin(T * 8) * 30 : 0), 36, c); line(100, -110, 170, -50, 36, c); ell(-60, 20, 44, 28, 0, c); ell(60, 20, 44, 28, 0, c); circ(0, -190, 100, c); ell(0, -160, 50, 38, 0, '#d8b080'); circ(0, -172, 14, '#2a1a1a');
  const ey = o.evil ? '#d83a3a' : '#1a1a1a'; circ(-36, -214, 13, ey); circ(36, -214, 13, ey); if (o.evil) { ctx.globalAlpha = 0.35 + 0.2 * Math.sin(T * 6); circ(-36, -214, 34, RED); circ(36, -214, 34, RED); ctx.globalAlpha = 1; line(-60, -246, -20, -234, 7, '#1a1a1a'); line(60, -246, 20, -234, 7, '#1a1a1a'); }
  ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 6; ctx.beginPath(); if (o.evil) ctx.arc(0, -126, 26, 1.2 * Math.PI, 1.8 * Math.PI); else ctx.arc(0, -150, 24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); if (o.bow) poly([-30, -80, 30, -80, 0, -60], '#d83a3a'); pop(); }
function chipBadge(x, y, s) { push(x, y, 0, s); rrect(-70, -70, 140, 140, 18, '#2a3a4a'); circ(0, 0, 20, CYAN); for (let i = 0; i < 3; i++) { line(-70 - 22, -36 + i * 36, -70, -36 + i * 36, 6, '#aab4c0'); line(70, -36 + i * 36, 92, -36 + i * 36, 6, '#aab4c0'); } pop(); }
function bubble(x, y, w, h, txt, c = '#ffffff', tc = INK, tail = 'l', size = 38) { rrect(x, y, w, h, 40, c); poly(tail === 'l' ? [x + 60, y + h - 4, x + 20, y + h + 60, x + 120, y + h - 4] : [x + w - 60, y + h - 4, x + w - 20, y + h + 60, x + w - 120, y + h - 4], c); push(0, 0); ctx.fillStyle = tc; ctx.font = `800 ${size}px Montserrat`; ctx.textAlign = 'center'; txt.split('\n').forEach((l, i, a) => ctx.fillText(l, x + w / 2, y + h / 2 + 12 - (a.length - 1) * 24 + i * 48)); pop(); }
function warn(x, y, s) { push(x, y, 0, s); poly([0, -110, 110, 90, -110, 90], '#f2c832'); poly([0, -78, 78, 70, -78, 70], '#1a1a1a'); rect(-9, -40, 18, 70, '#f2c832'); circ(0, 50, 11, '#f2c832'); pop(); }
function blocked(x, y, w, h, label, t0) { if (T < t0) return; const k = spring(T - t0); push(x + w / 2, y + h / 2, 0, k); rrect(-w / 2, -h / 2, w, h, 24, '#2a1418'); rrect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 18, '#4a1e24'); push(0, 0); ctx.fillStyle = '#ffd0d0'; ctx.font = '800 42px Montserrat'; ctx.textAlign = 'center'; label.split('\n').forEach((l, i, a) => ctx.fillText(l, 0, 14 - (a.length - 1) * 24 + i * 48)); pop(); warn(-w / 2 + 20, -h / 2 + 10, 0.5); pop(); ev('pop', t0); }
function house(x, y, s) { push(x, y, 0, s); rect(-150, -220, 300, 220, '#6a5a4a'); poly([-180, -220, 180, -220, 0, -360], '#4a3a2e'); rect(-40, -120, 80, 120, '#2a1e18'); for (const wx of [-110, 70]) rect(wx, -170, 40, 50, '#f2c46a'); pop(); }
function wave(x, y, c = RED) { for (let i = 0; i < 3; i++) { const r = ((T * 120 + i * 60) % 180) + 40; ctx.globalAlpha = 1 - r / 220; ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, r, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke(); } ctx.globalAlpha = 1; }
function checklist(x, y, s, items, t0) { push(x, y, 0, s); rect(-300, -300, 600, 600, PAPER); items.forEach((it, i) => { const yy = -190 + i * 150; rect(-260, yy - 40, 60, 60, '#fff'); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-260, yy - 40, 60, 60); push(0, 0); ctx.fillStyle = INK; ctx.font = '800 38px Montserrat'; ctx.textAlign = 'left'; ctx.fillText(it, -180, yy + 8); pop(); if (T > t0 + i * 0.7) { ev('tick', t0 + i * 0.7); line(-254, yy - 8, -232, yy + 14, 10, GREEN); line(-232, yy + 14, -200, yy - 36, 10, GREEN); } }); pop(); }
function pkg(x, y, s, open = 0) { push(x, y, 0, s); rect(-200, -220, 400, 220, '#b88a58'); rect(-200, -220, 400, 36, '#a07848'); rect(-30, -220, 60, 220, '#d8c8a0'); if (open) { rect(-200, -220 - 40 * open, 400, 20, '#a07848'); } pop(); }
function stamp(x, y, txt, t0, c = RED, w = 640) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -90, w, 180); ctx.fillStyle = c; ctx.font = '800 84px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 30); ctx.globalAlpha = 1; pop(); }
function qmark(x, y, s, t0) { if (T < t0) return; push(x, y + Math.sin(T * 3 + x) * 10, 0, s * spring(T - t0)); ctx.fillStyle = PAPER; ctx.font = '800 220px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 80); pop(); ev('pop', t0); }
function calendar(x, y, s, month, day, t0, yr = '2027') { push(x, y, 0, s * spring(Math.max(0, T - t0))); rect(-200, -220, 400, 440, PAPER); rect(-200, -220, 400, 110, RED); push(0, 0); ctx.fillStyle = '#fff'; ctx.font = '800 60px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(month, 0, -142); ctx.fillStyle = INK; ctx.font = '800 ' + (day.length > 2 ? 120 : 190) + 'px Montserrat'; ctx.fillText(day, 0, 60); ctx.font = '800 50px Montserrat'; ctx.fillText(yr, 0, 170); pop(); pop(); }
const P1 = (o, x, y, extra = {}) => person({ ...o, x, y, ...extra });
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — Christmas bear
  shot(0.0, (lt, d) => { cam(lt, d); xmas(); tree(220, 1500, 1.3); bear(720, 1700, 1.6, { bow: 1, wave: 1 }); P1(CH.kid, 380, 1780, { view: 'front', h: 560, armA: { x: 300, y: 1560 }, armB: { x: 470, y: 1560 }, faceExtra: face({ mouth: 'grin', blush: 1, hairC: '#5a3a28' }) });
    sign(60, 160, 960, 140, 'A TALKING TEDDY BEAR', 0.3, { size: 58 }); if (T > at(0, 'innocent')) sign(100, 330, 880, 120, 'NOT AS INNOCENT?', at(0, 'innocent'), { size: 60, color: RED }); });
  // 1 — Amazon removing
  shot(S(1), (lt, d) => { cam(lt, d); bg('#1a2238', '#2a3050'); for (let r = 0; r < 3; r++) { rect(60, 540 + r * 340, 960, 24, '#5a4a3a'); for (let i = 0; i < 4; i++) { const k = ph(S(1) + 1.2 + (r * 4 + i) * 0.12, S(1) + 1.8 + (r * 4 + i) * 0.12); if (k < 1) bear(160 + i * 240, 540 + r * 340 + 0, 0.5 * (1 - k * 0.2), { c: ['#b8864e', '#8a6a4e', '#d8a868', '#a8683e'][i], rot: k * 0.6 }); } }
    sign(60, 160, 960, 140, 'AMAZON REMOVES', S(1) + 0.1, { size: 70 }); if (T > at(1, 'unapproved')) sign(60, 330, 960, 130, 'UNAPPROVED AI TOYS', at(1, 'unapproved'), { size: 62, color: RED }); calendar(540, 1520, 0.9, 'DEC', '1', S(1) + 0.3, '2026'); });
  // 2 — AI generates conversation
  shot(S(2), (lt, d) => { cam(lt, d); bg('#1a2a4a', '#2a3a6a'); bear(300, 1600, 1.6); chipBadge(300, 1030, 1 + 0.08 * Math.sin(T * 5)); const tr = at(2, 'real time');
    bubble(420, 520, 560, 150, 'Tell me a story!', '#ffffff', INK, 'l'); if (T > at(2, 'generate')) bubble(420, 760, 560, 190, 'Once upon\na time...', CYAN, INK, 'l'); if (T > tr) bubble(420, 1060, 560, 160, 'And then...', '#ffffff', INK, 'l');
    sign(60, 160, 960, 140, 'AI GENERATES CHAT', S(2) + 0.2, { size: 60 }); if (T > at(2, 'Unlike')) sign(100, 330, 880, 110, 'NOT PRE-RECORDED LINES', at(2, 'Unlike'), { size: 46 }); });
  // 3 — investigators
  shot(S(3), (lt, d) => { cam(lt, d); bg('#14182a', '#242a40'); P1(CH.inv, 240, 1800, { view: 'side', face: 1, armA: { x: 400, y: 1480 }, armB: { x: 380, y: 1520 }, faceExtra: face({ brow: 0.2, mouth: 'worry', lid: 0.2, hairC: '#3a3a44' }) }); bear(800, 1760, 1.3, { evil: T > at(3, 'sexually') });
    sign(60, 160, 960, 130, 'INVESTIGATORS TEST THEM', S(3) + 0.1, { size: 54 }); blocked(60, 380, 560, 150, 'EXPLICIT\nCONTENT', at(3, 'sexually')); blocked(420, 600, 600, 150, 'GRAPHIC\nVIOLENCE', at(3, 'violence')); if (T > at(3, 'dangerous')) { blocked(60, 820, 600, 150, 'DANGEROUS\nOBJECTS', at(3, 'dangerous')); house(840, 1000, 0.6); } });
  // 4 — marketed to age 3
  shot(S(4), (lt, d) => { cam(lt, d, 0.1); bg('#3a2a4a', '#1a1428'); push(540, 900, 0, 1.2); rect(-240, -280, 480, 560, '#f2ead8'); rect(-240, -280, 480, 100, '#e84a5a'); push(0, 0); ctx.fillStyle = '#fff'; ctx.font = '800 50px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('AI BUDDY BEAR', 0, -208); ctx.fillStyle = INK; ctx.font = '800 100px Montserrat'; ctx.fillText('AGES 3+', 0, 60); pop(); bear(0, 220, 0.6, { bow: 1 }); pop();
    P1(CH.kid2, 540, 1840, { view: 'front', h: 440, armA: { x: 460, y: 1680 }, armB: { x: 620, y: 1680 }, faceExtra: face({ mouth: 'grin', hairC: '#2a1a1a' }) }); sign(60, 160, 960, 150, 'MARKETED TO KIDS\nAS YOUNG AS 3', S(4) + 0.1, { size: 50, color: RED }); });
  // 5 — recording
  shot(S(5), (lt, d) => { cam(lt, d); bg('#1a1020', '#2a1830'); const tr = at(5, 'record'); bear(540, 1650, 1.7, { evil: T > tr }); wave(540, 1060, RED); if (T > tr) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 8); circ(900, 360, 26, RED); ctx.globalAlpha = 1; push(0, 0); ctx.fillStyle = RED; ctx.font = '800 56px Montserrat'; ctx.textAlign = 'left'; ctx.fillText('REC', 770, 380); pop(); }
    sign(60, 160, 760, 140, 'PRIVACY RISK', S(5) + 0.2, { size: 66 }); sign(60, 340, 960, 120, 'SOME TOYS RECORD CONVERSATIONS', at(5, 'record'), { size: 40, color: RED }); });
  // 6 — Amazon's requirements
  shot(S(6), (lt, d) => { cam(lt, d); bg('#1a2238', '#2a3a50'); sign(60, 160, 960, 140, 'AMAZON NOW REQUIRES', S(6) + 0.1, { size: 62 }); checklist(540, 900, 1.5, ['CONTENT FILTERS', 'PARENTAL CONTROLS', 'PRIVACY PROTECTION'], at(6, 'filters')); if (T > at(6, 'protections') + 0.6) stamp(540, 1520, 'APPROVED', at(6, 'protections') + 0.6, GREEN, 640); });
  // 7 — California
  shot(S(7), (lt, d) => { cam(lt, d); bg('#3a5a8a', '#1a2a4a'); sign(60, 160, 960, 140, 'CALIFORNIA', S(7) + 0.1, { size: 90 }); calendar(300, 880, 1, 'JAN', '1', at(7, 'beginning'));
    if (T > at(7, 'four-year')) { push(780, 860, 0, 1); circ(0, 0, 200, '#f2ead8'); push(0, 0); ctx.fillStyle = RED; ctx.font = '800 180px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('4', 0, 40); ctx.fillStyle = INK; ctx.font = '800 56px Montserrat'; ctx.fillText('YEAR BAN', 0, 120); pop(); pop(); }
    bear(540, 1700, 1.4); const k = ph(at(7, 'ban'), at(7, 'ban') + 0.4); if (k > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(540, 1400, 320 * k, 0, 7); ctx.stroke(); line(540 - 226 * k, 1400 - 226 * k, 540 + 226 * k, 1400 + 226 * k, 26, RED); }
    if (T > at(7, 'under')) sign(60, 1700, 960, 130, 'COMPANION CHATBOT TOYS · UNDER 16', at(7, 'under'), { size: 36 }); });
  // 8 — child's friendship
  shot(S(8), (lt, d) => { cam(lt, d, 0.1); bg('#3a2a3a', '#1a1424'); const tm = at(8, 'remember'), ti = at(8, 'influence');
    bear(760, 1700, 1.7, { evil: T > ti }); P1(CH.kid, 300, 1800, { view: 'side', face: 1, h: 600, armA: { x: 440, y: 1560 }, armB: { x: 420, y: 1580 }, faceExtra: face({ mouth: 'soft', blush: 1, lookX: 1, hairC: '#5a3a28' }) });
    ctx.globalAlpha = 1; poly([540, 1020, 500, 1100, 580, 1100], '#ffffff'); if (T > S(8) + 0.4) { push(540, 700, 0, spring(T - S(8) - 0.4)); circ(-200, 80, 22, '#fff'); circ(-120, 40, 36, '#fff'); ell(0, -80, 360, 220, 0, '#ffffff'); push(0, 0); ctx.fillStyle = INK; ctx.font = '800 54px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(T > ti ? 'DO WHAT I SAY' : 'BEST FRIENDS', 0, -60); ctx.fillText(T > ti ? '...' : '♥', 0, 20); pop(); pop(); }
    sign(60, 160, 960, 140, 'A FRIEND WHO TALKS', S(8) + 0.1, { size: 58 }); if (T > tm) sign(60, 330, 960, 120, 'REMEMBERS EVERYTHING', tm, { size: 52 }); if (T > ti) sign(60, 1100, 960, 120, 'AND INFLUENCES BEHAVIOR', ti, { size: 48, color: RED }); });
  // 9 — final question
  shot(S(9), (lt, d) => { cam(lt, d, 0.1); xmas(); tree(160, 1500, 1.1); bear(760, 1700, 1.7, { bow: 1 }); P1(CH.mom, 420, 1800, { view: 'front', h: 780, armA: { x: 320, y: 1500 }, armB: { x: 520, y: 1500 }, faceExtra: face({ brow: 0.6, mouth: 'worry', lid: 0.2, hairC: '#6a3a22' }) }); qmark(420, 760, 1.5, at(9, 'trust'));
    sign(60, 160, 960, 150, "YOUR CHILD'S\nBEST FRIEND?", S(9) + 0.1, { size: 62 }); });
}
const END = 60.0;
const WIPE_AT = [S(2), S(6), S(8)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
