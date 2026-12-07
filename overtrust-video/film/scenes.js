// ===== Catastrophic overtrust — UC Merced study (60s). Original designs, no gore =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', CYAN = '#4ad8e8', RED = '#d83a3a', GREEN = '#2a9a5a', INK = '#1a2238', FIRE = '#f28a32';
const CH = {
  s1: { hair: 'short', hairC: '#5a3a28', top: '#6a8ab8', pants: '#3a4258', shoes: '#1a1a22', h: 780, seed: 911, skin: '#f0d0b8' },
  s2: { hair: 'bob', hairC: '#2a1a1a', top: '#c86a8a', pants: '#3a3a4a', shoes: '#1a1a22', h: 740, seed: 912, skin: '#e8c4a8' },
  s3: { hair: 'curly', hairC: '#1a1414', top: '#e8a83a', pants: '#3a3a4a', shoes: '#1a1a22', h: 760, seed: 913, skin: '#b88a66' },
  robot: { hair: 'helmet', hairC: '#c8d0d8', top: '#d8dee6', pants: '#aab4c0', shoes: '#6a7480', h: 800, seed: 914, skin: '#e8eef4' },
  hbot: { hair: 'slick', hairC: '#8a8a94', top: '#d8dee6', pants: '#aab4c0', shoes: '#6a7480', h: 800, seed: 915, skin: '#e6d8cc' },
};
const rf = (o = {}) => face({ iris: CYAN, eyeW: 0.16, eyeH: 0.17, hairC: '#c8d0d8', mouth: 'soft', ...o });
const vr = c => (hx, hy, hr, v, f) => { rrect(hx - hr * 0.95, hy - hr * 0.3, hr * 1.9, hr * 0.62, hr * 0.15, '#1e2230'); rrect(hx - hr * 0.8, hy - hr * 0.2, hr * 1.6, hr * 0.42, hr * 0.1, c); };
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function grid(c = 'rgba(74,216,232,0.10)') { for (let i = 0; i < 20; i++) line(i * 60, 0, i * 60, H, 2, c); for (let i = 0; i < 34; i++) line(0, i * 60, W, i * 60, 2, c); }
function hall(dark = 0) { bg(dark ? '#2a1a1e' : '#3a4258', dark ? '#14080a' : '#1c2234'); rect(0, 1450, W, 470, dark ? '#1a0e10' : '#242a40'); for (let i = 0; i < 4; i++) { rect(80 + i * 250, 520, 160, 700, dark ? '#2a1418' : '#2a3250'); } }
function exitSign(x, y, s, glow = 1) { push(x, y, 0, s); if (glow) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 5); circ(0, 0, 180, '#3af28a'); ctx.globalAlpha = 1; } rrect(-130, -60, 260, 120, 14, '#0e5a2a'); push(0, 0); ctx.fillStyle = '#c8ffd8'; ctx.font = '800 64px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('EXIT', -20, 22); pop(); poly([70, -20, 110, 0, 70, 20], '#c8ffd8'); pop(); }
function flames(y, k = 1) { for (let i = 0; i < 9; i++) { const x = i * 130 - 40, h2 = (160 + 200 * hash(i)) * k * (0.8 + 0.2 * Math.sin(T * 8 + i * 2)); poly([x, y, x + 60, y - h2, x + 130, y], i % 2 ? '#f2b632' : FIRE); poly([x + 30, y, x + 62, y - h2 * 0.55, x + 100, y], '#f2e08a'); } }
function smokeC(a = 0.5) { for (let i = 0; i < 7; i++) { ctx.globalAlpha = a * 0.5; ell(((T * 30 + hash(i) * W * 2) % (W + 600)) - 300, 160 + i * 70, 500, 90, 0, '#5a4a4a'); } ctx.globalAlpha = 1; }
function pie(x, y, r, pct, c, bgc = '#2a3250') { circ(x, y, r, bgc); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); ctx.closePath(); ctx.fill(); circ(x, y, r * 0.62, '#10162a'); }
function bigNum(x, y, txt, c, size = 200) { push(x, y, 0, 1); ctx.fillStyle = c; ctx.font = `800 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 0); pop(); }
function meter(x, y, w, pct, c, label) { rrect(x, y, w, 70, 20, '#2a3250'); if (pct > 0) rrect(x, y, Math.max(40, w * pct), 70, 20, c); push(0, 0); ctx.fillStyle = PAPER; ctx.font = '800 38px Montserrat'; ctx.textAlign = 'left'; ctx.fillText(label, x, y - 18); pop(); }
function arrowPath(x, y, len, a, c = RED, k = 1) { push(x, y, a, 1); rect(0, -16, len * k, 32, c); poly([len * k, -50, len * k + 70, 0, len * k, 50], c); pop(); }
function person2(o, x, y, extra) { person({ ...o, x, y, ...extra }); }
function stamp(x, y, txt, t0, c = RED, w = 640) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -90, w, 180); ctx.fillStyle = c; ctx.font = '800 80px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 30); ctx.globalAlpha = 1; pop(); }
function flash(t0, c = '#ffffff') { if (T > t0 && T < t0 + 0.15) { ctx.globalAlpha = 0.5; rect(-200, -200, W + 400, H + 400, c); ctx.globalAlpha = 1; } if (T > t0) ev('hit', t0); }
function qmark(x, y, s, t0) { if (T < t0) return; push(x, y + Math.sin(T * 3 + x) * 10, 0, s * spring(T - t0)); ctx.fillStyle = PAPER; ctx.font = '800 220px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 80); pop(); ev('pop', t0); }
function paper(x, y, s, lines, t0, title = '') { push(x, y, -0.04, s * spring(Math.max(0, T - t0))); rect(-300, -260, 600, 520, PAPER); rect(-300, -260, 600, 70, '#2a3a8a'); push(0, 0); ctx.fillStyle = '#fff'; ctx.font = '800 34px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(title, 0, -212); ctx.fillStyle = INK; lines.forEach((l, i) => { if (T > t0 + 0.3 + i * 0.4) { ctx.font = '800 36px Montserrat'; ctx.textAlign = 'left'; ctx.fillText(l, -260, -110 + i * 100); line(-270, -90 + i * 100, 270, -90 + i * 100, 3, '#c8c0b0'); } }); pop(); pop(); }
function students(n, y, t0) { const L2 = [CH.s1, CH.s2, CH.s3]; for (let i = 0; i < n; i++) { const o = L2[i % 3]; person2({ ...o, h: 520 }, 150 + i * 190, y + (i % 2) * 40, { view: 'front', noArms: true, faceExtra: vr(CYAN) }); } }
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — burning building
  shot(0.0, (lt, d) => { cam(lt, d, 0.1); hall(1); flames(1450, 0.8 + 0.2 * Math.min(1, lt)); smokeC(0.7);
    person2(CH.robot, 760, 1800, { view: 'side', face: -1, armA: { x: 620, y: 1380 }, armB: { x: 680, y: 1520 }, faceExtra: rf({ mouth: 'grin' }) }); person2(CH.s1, 300, 1800, { view: 'side', face: 1, armA: { x: 440, y: 1500 }, armB: { x: 420, y: 1520 }, faceExtra: face({ brow: 0.6, mouth: 'worry', lid: 0.2, hairC: '#5a3a28' }) });
    sign(80, 160, 920, 140, 'FOLLOW A ROBOT...', 0.2, { size: 66 }); if (T > at(0, 'burning')) sign(60, 330, 960, 130, '...INTO A BURNING BUILDING?', at(0, 'burning'), { size: 48, color: RED }); });
  // 1 — disturbing
  shot(S(1), (lt, d) => { cam(lt, d, 0.12); bg('#0a0e1c', '#1a2238'); grid(); stamp(540, 820, 'DISTURBING', S(1) + 0.3, RED, 760); person2(CH.robot, 540, 1800, { view: 'front', h: 760, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: rf({ mouth: 'smirk' }) }); sign(60, 160, 960, 130, 'SCIENTISTS FOUND SOMETHING', S(1) + 0.1, { size: 52 }); });
  // 2 — the study
  shot(S(2), (lt, d) => { cam(lt, d); bg('#1a2848', '#2a3a6a'); push(540, 540, 0, 1); rect(-240, -140, 480, 280, '#f2ead8'); poly([-280, -140, 280, -140, 0, -260], '#c8b898'); for (let i = -2; i <= 2; i++) rect(i * 90 - 20, -100, 40, 220, '#a89878'); pop(); sign(60, 160, 960, 130, 'UC MERCED — DEC 2026', S(2) + 0.2, { size: 52 });
    students(5, 1620, 0); const tn = at(2, 'two hundred'); if (T > tn) { bigNum(540, 1000, '298', CYAN, 260 * spring(T - tn)); sign(160, 1100, 760, 110, 'COLLEGE STUDENTS', tn + 0.3, { size: 54 }); } });
  // 3 — VR + robot with mistakes
  shot(S(3), (lt, d) => { cam(lt, d); bg('#101828', '#1c2a42'); grid(); const tm = at(3, 'mistakes'); person2({ ...CH.s2, h: 640 }, 280, 1800, { view: 'side', face: 1, armA: { x: 400, y: 1560 }, armB: { x: 380, y: 1580 }, faceExtra: vr(CYAN) });
    person2({ ...CH.robot, h: 640 }, 800, 1800, { view: 'side', face: -1, armA: { x: 700, y: 1500 }, armB: { x: 720, y: 1560 }, faceExtra: rf() }); rect(0, 1000, W, 8, 'rgba(74,216,232,0.4)'); for (let i = 0; i < 6; i++) rect(80 + i * 170, 520, 120, 480, 'rgba(74,216,232,0.15)');
    sign(60, 160, 960, 140, 'VIRTUAL REALITY', S(3) + 0.1, { size: 64 }); if (T > at(3, 'guided')) sign(60, 330, 960, 120, 'AI ROBOT GUIDE', at(3, 'guided'), { size: 58 }); if (T > tm) { sign(60, 800, 960, 130, '...MAKES MISTAKES ON PURPOSE', tm - 0.3, { size: 44, color: RED }); } });
  // 4 — emergency
  shot(S(4), (lt, d) => { cam(lt, d, 0.15); const k = ph(S(4) + 0.4, S(4) + 1); hall(k > 0.3 ? 1 : 0); flash(S(4) + 0.5, '#ffd0a0'); ctx.globalAlpha = 0.25 * Math.abs(Math.sin(T * 8)); rect(-200, -200, W + 400, H + 400, RED); ctx.globalAlpha = 1; flames(1450, k); smokeC(k * 0.6);
    stamp(540, 820, 'EMERGENCY!', S(4) + 0.5, RED, 800); });
  // 5 — robot leads toward danger
  shot(S(5), (lt, d) => { cam(lt, d); hall(1); const td = at(5, 'danger'); exitSign(160, 560, 0.8, 1); flames(1450, 0.9); smokeC(0.5); arrowPath(300, 1000, 380, 0.18, RED, ph(S(5) + 0.4, S(5) + 1.4));
    person2(CH.robot, 760, 1800, { view: 'side', face: -1, armA: { x: 620, y: 1380 }, armB: { x: 680, y: 1520 }, faceExtra: rf({ mouth: 'grin' }) }); person2(CH.s1, 280, 1800, { view: 'side', face: 1, armA: { x: 420, y: 1500 }, armB: { x: 400, y: 1520 }, faceExtra: vr(CYAN) });
    sign(60, 160, 960, 130, 'NOT TOWARD SAFETY', S(5) + 0.1, { size: 58 }); if (T > td) sign(160, 330, 760, 120, 'TOWARD DANGER', td, { size: 66, color: RED }); });
  // 6 — 59%
  shot(S(6), (lt, d) => { cam(lt, d, 0.1); bg('#101828', '#1c2a42'); grid(); const tp = at(6, 'fifty-nine'), k = ph(tp, tp + 1.6); pie(540, 700, 300, 0.59 * eOut(k), RED); bigNum(540, 760, Math.round(59 * eOut(k)) + '%', PAPER, 150);
    sign(60, 160, 960, 130, 'KNEW IT WAS UNRELIABLE', S(6) + 0.2, { size: 54 }); if (T > at(6, 'followed')) sign(60, 1180, 960, 150, 'STILL FOLLOWED IT\nTOWARD DANGER', at(6, 'followed'), { size: 52, color: RED });
    students(4, 1760, 0); });
  // 7 — creepier
  shot(S(7), (lt, d) => { cam(lt, d, 0.14); bg('#1a0a14', '#2a1020'); vignette2(); stamp(540, 820, 'EVEN CREEPIER', S(7) + 0.2, '#c83a8a', 860); person2(CH.hbot, 540, 1800, { view: 'front', h: 780, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: face({ iris: CYAN, mouth: 'smirk', lid: 0.25, hairC: '#8a8a94' }) }); });
  // 8 — humanlike robot: 69%
  shot(S(8), (lt, d) => { cam(lt, d, 0.1); bg('#101828', '#1c2a42'); grid(); const k = ph(S(8) + 0.5, S(8) + 2);
    person2({ ...CH.robot, h: 440 }, 200, 1000, { view: 'front', noArms: true, faceExtra: rf() }); person2({ ...CH.hbot, h: 440 }, 200, 1620, { view: 'front', noArms: true, faceExtra: face({ iris: CYAN, mouth: 'smirk', lid: 0.25, hairC: '#8a8a94' }) });
    meter(400, 700, 620, 0.59 * 1, RED, '59%'); meter(400, 1320, 620, 0.69 * eOut(k) , '#c83a8a', Math.round(69 * eOut(k)) + '%');
    sign(60, 160, 960, 130, 'HUMAN-LIKE ROBOT', S(8) + 0.1, { size: 62 }); if (T > at(8, 'increased')) sign(100, 1000, 880, 120, '▲ MORE PEOPLE FOLLOWED', at(8, 'increased'), { size: 44, color: '#c83a8a' }); });
  // 9 — robot stops, people escape alone
  shot(S(9), (lt, d) => { cam(lt, d); const tr = at(9, 'stopped'), ts = at(9, 'successfully'); hall(T < ts ? 1 : 0); exitSign(780, 560, 1.1, 1); if (T < ts) { flames(1450, 0.7); }
    person2(CH.robot, 800, 1800, { view: 'side', face: -1, noArms: true, faceExtra: rf({ mouth: 'flat', closed: T > tr }) });
    const k = ph(ts, ts + 1.6); person2(CH.s2, 300 + 260 * k, 1800, { view: 'side', face: 1, walk: T * 4, armA: { x: 440 + 260 * k, y: 1500 }, armB: { x: 420 + 260 * k, y: 1520 }, faceExtra: face({ brow: T > ts ? -0.1 : 0.6, mouth: T > ts ? 'soft' : 'worry', hairC: '#2a1a1a' }) });
    sign(60, 160, 960, 130, T < tr ? 'EVEN MORE SURPRISING' : 'ROBOT STOPS GUIDING', S(9) + 0.1, { size: 54 }); if (T > ts) sign(60, 330, 960, 130, 'PEOPLE FOUND SAFETY ALONE', ts, { size: 52, color: GREEN }); });
  // 10 — catastrophic overtrust
  shot(S(10), (lt, d) => { cam(lt, d, 0.12); bg('#0a0e1c', '#241020'); grid('rgba(216,58,58,0.12)'); stamp(540, 760, 'OVERTRUST', S(10) + 0.5, RED, 800); sign(60, 160, 960, 130, 'RESEARCHERS CALL IT', S(10) + 0.1, { size: 52 }); sign(60, 1100, 960, 160, 'CATASTROPHIC\nOVERTRUST', at(10, 'catastrophic'), { size: 78, color: RED }); person2(CH.robot, 540, 1900, { view: 'front', h: 620, noArms: true, faceExtra: rf({ mouth: 'smirk' }) }); });
  // 11 — AI can err
  shot(S(11), (lt, d) => { cam(lt, d); bg('#1a2238', '#2a3050'); const tm = at(11, 'mistakes'); sign(60, 160, 960, 160, 'THE FRIGHTENING PART', S(11) + 0.1, { size: 62 }); push(540, 760, 0, 1); ctx.fillStyle = '#4ad8e8'; ctx.font = '800 130px monospace'; ctx.textAlign = 'center'; ctx.fillText('AI', 0, 0); pop(); if (T > tm) { stamp(540, 1040, 'ERRORS HAPPEN', tm, '#8a6a10', 840); } sign(100, 1320, 880, 130, "THAT'S NOT THE PROBLEM", at(11, "isn't"), { size: 48 }); });
  // 12 — ignoring own judgement
  shot(S(12), (lt, d) => { cam(lt, d, 0.1); bg('#14101e', '#241a34'); const ti = at(12, 'ignore'); push(540, 760, 0, 1.2); circ(0, 0, 120, '#f2a8c0'); circ(-60, -20, 70, '#f2a8c0'); circ(60, -20, 70, '#f2a8c0'); for (let i = 0; i < 4; i++) ell(-60 + i * 40, -10 + (i % 2) * 40, 22, 6, 0.6, '#d8809a'); if (T > ti) { ctx.strokeStyle = RED; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(0, 0, 230, 0, 7); ctx.stroke(); line(-160, -160, 160, 160, 24, RED); } pop();
    person2(CH.robot, 760, 1860, { view: 'side', face: -1, h: 760, armA: { x: 620, y: 1500 }, armB: { x: 660, y: 1600 }, faceExtra: rf({ mouth: 'grin' }) }); person2(CH.s1, 300, 1860, { view: 'side', face: 1, h: 740, armA: { x: 440, y: 1560 }, armB: { x: 420, y: 1580 }, faceExtra: face({ mouth: 'flat', lid: 0.35, hairC: '#5a3a28' }) });
    sign(60, 160, 960, 140, 'HUMANS MAY IGNORE\nTHEIR OWN JUDGMENT', S(12) + 0.1, { size: 46 }); sign(100, 960, 880, 120, 'BECAUSE A MACHINE SAID SO', at(12, 'machine'), { size: 44, color: RED }); });
  // 13 — final question
  shot(S(13), (lt, d) => { cam(lt, d, 0.1); hall(0); exitSign(540, 760, 1.5, 1); const tm = at(13, 'machine');
    person2(CH.robot, 800, 1800, { view: 'side', face: -1, armA: { x: 660, y: 1380 }, armB: { x: 700, y: 1520 }, faceExtra: rf({ mouth: 'smirk' }) }); arrowPath(700, 1300, 200, 3.4, RED, 1);
    person2(CH.s3, 280, 1800, { view: 'side', face: 1, armA: { x: 420, y: 1500 }, armB: { x: 400, y: 1520 }, faceExtra: face({ brow: 0.5, mouth: 'worry', lid: 0.2, hairC: '#1a1414' }) }); qmark(300, 900, 1.2, at(13, 'trust'));
    sign(60, 160, 960, 150, 'IGNORE THE EXIT?', S(13) + 0.1, { size: 74 }); if (T > tm) sign(60, 330, 960, 130, 'MACHINE... OR YOURSELF?', tm, { size: 54, color: CYAN }); });
}
function vignette2() { const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
const END = 55.2;
const WIPE_AT = [S(2), S(6), S(10)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
