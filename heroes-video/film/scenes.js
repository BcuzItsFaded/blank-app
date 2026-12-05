// ===== Heroes — all 4 seasons. Original character designs (no actor likenesses) =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', GOLD = '#f2b632', NIGHT = '#141a2e';
const CH = {
  peter: { hair: 'short', hairC: '#2a1e1a', top: '#2e3442', pants: '#22252e', shoes: '#141418', h: 760, seed: 501, skin: '#ecccb0' },
  hiro: { hair: 'short', hairC: '#141414', top: '#e8e8ee', pants: '#3a3e4a', shoes: '#1a1a1e', h: 680, seed: 502, skin: '#f0d0a8', glasses: true, detail: (x, y, w, h2) => { poly([x + w * 0.45, y, x + w * 0.55, y, x + w * 0.58, y + h2 * 0.5, x + w * 0.5, y + h2 * 0.58, x + w * 0.42, y + h2 * 0.5], '#c8342a'); } },
  claire: { hair: 'long', hairC: '#e8c66a', top: '#c8342a', pants: '#e8e8ee', shoes: '#f2f2f2', h: 700, seed: 503, skin: '#f4dac8', detail: (x, y, w, h2) => { rect(x, y + h2 * 0.35, w, h2 * 0.1, PAPER); } },
  sylar: { hair: 'slick', hairC: '#141012', top: '#1a1a20', pants: '#141418', shoes: '#0a0a0c', h: 780, seed: 504, skin: '#e0c0a6' },
  nathan: { hair: 'slick', hairC: '#4a3a30', top: '#2a3448', pants: '#1e2636', shoes: '#0e0e12', h: 800, seed: 505, skin: '#e8c6aa', detail: (x, y, w, h2) => { poly([x + w * 0.35, y, x + w * 0.65, y, x + w * 0.5, y + h2 * 0.35], PAPER); rect(x + w * 0.47, y + h2 * 0.05, w * 0.06, h2 * 0.4, '#3a5a8a'); } },
  adam: { hair: 'short', hairC: '#b08848', top: '#5a4a3a', pants: '#2e2a26', shoes: '#18140e', h: 780, seed: 506, skin: '#f0d4bc' },
  arthur: { hair: 'slick', hairC: '#b8b8be', top: '#2a2a30', pants: '#1e1e24', shoes: '#0e0e12', h: 800, seed: 507, skin: '#e2c2a8', detail: (x, y, w, h2) => { poly([x + w * 0.35, y, x + w * 0.65, y, x + w * 0.5, y + h2 * 0.35], PAPER); rect(x + w * 0.47, y + h2 * 0.05, w * 0.06, h2 * 0.4, '#7a1e26'); } },
  matt: { hair: 'short', hairC: '#6a4a30', top: '#2a4a7a', pants: '#1e2a44', shoes: '#0e0e12', h: 800, seed: 508, skin: '#e8c6a6', detail: (x, y, w, h2) => { circ(x + w * 0.7, y + h2 * 0.2, 12, GOLD); rect(x - 4, y + h2 * 0.62, w + 8, h2 * 0.06, '#141418'); } },
  samuel: { hair: 'curly', hairC: '#1e1612', top: '#8a1e26', pants: '#1e1a1e', shoes: '#0e0a0a', h: 820, seed: 509, skin: '#a87858', detail: (x, y, w, h2) => { for (let i = 0; i < 3; i++) circ(x + w * 0.5, y + h2 * (0.2 + i * 0.2), 8, GOLD); rect(x + w * 0.05, y, w * 0.2, h2 * 0.06, GOLD); rect(x + w * 0.75, y, w * 0.2, h2 * 0.06, GOLD); } },
};
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function rays(x, y, c, n = 16, a = 0.12) { ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const a0 = i / n * 6.283 + T * 0.1; poly([x, y, x + Math.cos(a0) * 2400, y + Math.sin(a0) * 2400, x + Math.cos(a0 + 0.12) * 2400, y + Math.sin(a0 + 0.12) * 2400], c); } ctx.globalAlpha = 1; }
function stars2(n = 60) { for (let i = 0; i < n; i++) circ(hash(i) * W, hash(i + 9) * 1200, 2 + hash(i + 4) * 3, `rgba(255,255,240,${0.4 + 0.4 * Math.sin(T * 2 + i)})`); }
function eclipse(x, y, r) { ctx.globalAlpha = 0.35; circ(x, y, r * 1.6, '#f2b632'); ctx.globalAlpha = 0.6; circ(x, y, r * 1.2, '#f28a32'); ctx.globalAlpha = 1; circ(x, y, r, '#0a0a12'); }
function skyline(y = 1500, c = '#1e2440', lit = '#f2d27a') { for (let i = 0; i < 12; i++) { const x = i * 96 - 20, h = 300 + hash(i + 40) * 520; rect(x, y - h, 88, h, shade(c, -0.05 * (i % 3))); if (i === 5) { poly([x + 20, y - h, x + 44, y - h - 160, x + 68, y - h], c); line(x + 44, y - h - 160, x + 44, y - h - 260, 6, c); } for (let r = 0; r < h / 70 - 1; r++) for (let q = 0; q < 2; q++) if (hash(i * 31 + r * 3 + q) > 0.55) rect(x + 16 + q * 36, y - h + 30 + r * 70, 20, 30, lit); } rect(0, y, W, H - y, shade(c, -0.25)); }
function aura(x, y, r, c, k = 1) { ctx.globalAlpha = 0.18 * k; circ(x, y, r * 1.3, c); ctx.globalAlpha = 0.28 * k; circ(x, y, r, c); ctx.globalAlpha = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + T * 1.5; circ(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 1.1, 8 * k, c); } }
function orb(x, y, r, c) { ctx.globalAlpha = 0.3; circ(x, y, r * 1.8, c); ctx.globalAlpha = 1; circ(x, y, r, c); circ(x - r * 0.3, y - r * 0.3, r * 0.3, '#ffffff'); }
function clock(x, y, r, spin = 1) { circ(x, y, r + 14, '#2a2a34'); circ(x, y, r, PAPER); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, 6, '#2a2a34'); } const a1 = T * 1.2 * spin, a2 = T * 9 * spin; line(x, y, x + Math.cos(a1) * r * 0.5, y + Math.sin(a1) * r * 0.5, 12, '#2a2a34'); line(x, y, x + Math.cos(a2) * r * 0.75, y + Math.sin(a2) * r * 0.75, 7, '#c8342a'); circ(x, y, 12, '#2a2a34'); }
function brainWaves(x, y, s, c = '#7ad0f2') { for (let i = 0; i < 3; i++) { const k = (T * 1.2 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.strokeStyle = c; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(x, y, (60 + k * 160) * s, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, (60 + k * 160) * s, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); } ctx.globalAlpha = 1; }
function sword(x, y, a, s = 1) { push(x, y, a, s); rrect(-10, -14, 120, 28, 8, '#2a1e1a'); rect(110, -34, 16, 68, GOLD); poly([126, -10, 520, -4, 560, 0, 520, 4, 126, 10], '#dfe6ee'); line(130, 0, 520, 0, 3, '#ffffff'); pop(); }
function vial(x, y, s, c = '#7af27a') { push(x, y, 0, s); rrect(-34, -110, 68, 220, 30, 'rgba(220,240,250,0.5)'); rrect(-30, -20, 60, 126, 26, c); rect(-38, -130, 76, 30, '#5a5a66'); ctx.globalAlpha = 0.5; circ(-8, 30, 8, '#ffffff'); circ(10, 70, 5, '#ffffff'); ctx.globalAlpha = 1; pop(); }
function biohazard(x, y, r, c = '#f2d232') { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 - Math.PI / 2; circ(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.42, c); circ(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.28, '#141a2e'); } circ(x, y, r * 0.2, '#141a2e'); circ(x, y, r * 0.12, c); }
function globe(x, y, r, sick = 0) { circ(x, y, r, shade('#3a7ab8', -0.4 * sick)); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); for (const [dx, dy, rx, ry] of [[-0.3, -0.2, 0.35, 0.25], [0.35, 0.1, 0.3, 0.4], [-0.1, 0.45, 0.25, 0.15]]) ell(x + dx * r, y + dy * r, rx * r, ry * r, 0.3, sick > 0.5 ? '#6a8a3a' : '#5aa85a'); ctx.restore(); }
function coffin(x, y, s, lid = 1) { push(x, y, 0, s); poly([-70, -200, 70, -200, 100, -60, 60, 220, -60, 220, -100, -60], '#4a2e1e'); if (lid) { poly([-60, -185, 60, -185, 86, -60, 50, 205, -50, 205, -86, -60], '#5a3a26'); rect(-8, -120, 16, 120, GOLD); rect(-40, -80, 80, 16, GOLD); } pop(); }
function shovelDirt(x, y, k) { for (let i = 0; i < 12; i++) { const a = hash(i) * 3.14, d = k * 200 * hash(i + 2); circ(x + Math.cos(a) * d, y - Math.sin(a) * d + d * d * 0.004, 14 + 6 * hash(i + 5), '#5a4030'); } }
function lab() { bg('#dfe8ee', '#b8c8d4'); for (let i = 0; i < 6; i++) rect(i * 190 + 20, 300, 150, 900, '#c8d6e0'); rect(0, 1380, W, 540, '#8a9aa8'); rect(0, 1380, W, 20, '#6a7a88'); rrect(80, 1180, 920, 40, 10, '#5a6a78'); for (let i = 0; i < 5; i++) vial(180 + i * 180, 1080, 0.6, ['#c8342a', '#f2b632', '#7af27a', '#7ad0f2', '#c87af2'][i]); }
function podium(x, y) { poly([x - 140, y, x + 140, y, x + 110, y + 260, x - 110, y + 260], '#5a3a2a'); rect(x - 160, y - 20, 320, 30, '#6a4a34'); circ(x, y + 110, 46, GOLD); circ(x, y + 110, 30, '#2a3a6a'); }
function cage(x, y, w, h) { for (let i = 0; i <= 6; i++) line(x + i * w / 6, y, x + i * w / 6, y + h, 10, '#8a8a96'); line(x, y, x + w, y, 14, '#6a6a76'); line(x, y + h, x + w, y + h, 14, '#6a6a76'); }
function tent(x, y, s) { push(x, y, 0, s); for (let i = 0; i < 8; i++) poly([0, -560, -400 + i * 100, 0, -300 + i * 100, 0], i % 2 ? '#c8342a' : PAPER); poly([-20, -560, 20, -560, 0, -660], '#c8342a'); line(0, -660, 0, -720, 6, '#2a2a30'); poly([0, -720, 60, -700, 0, -680], GOLD); rect(-80, -260, 160, 260, '#2a1418'); pop(); }
function ferris(x, y, r, rot = T * 0.15, cars = true) { for (let i = 0; i < 12; i++) { const a = rot + i / 12 * 6.283; line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 6, '#d8d8e0'); } ctx.strokeStyle = '#d8d8e0'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 7); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = rot + i / 12 * 6.283; circ(x + Math.cos(a) * r, y + Math.sin(a) * r, 10, ['#f2b632', '#c8342a', '#7ad0f2'][i % 3]); if (cars) rrect(x + Math.cos(a) * r - 34, y + Math.sin(a) * r + 6, 68, 50, 12, ['#c8342a', '#3a7ab8', '#f2b632'][i % 3]); } line(x, y, x - r * 0.6, y + r * 1.35, 18, '#a8a8b0'); line(x, y, x + r * 0.6, y + r * 1.35, 18, '#a8a8b0'); circ(x, y, 26, '#8a8a96'); }
function tvCam(x, y, s, f = 1) { push(x, y, 0, s); ctx.scale(f, 1); rrect(-90, -60, 180, 110, 12, '#2a2a30'); circ(110, -5, 46, '#1a1a1e'); circ(110, -5, 28, '#3a5a8a'); line(0, 50, -60, 260, 10, '#1a1a1e'); line(0, 50, 60, 260, 10, '#1a1a1e'); circ(-60, -50, 10, (Math.floor(T * 3) % 2) ? '#ff3a3a' : '#6a1a1a'); pop(); }
function tvScreen(x, y, w, h, inner) { rrect(x - 16, y - 16, w + 32, h + 32, 16, '#141418'); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); inner(); ctx.restore(); rect(x, y + h - 60, w, 60, '#c8342a'); push(0, 0); ctx.fillStyle = PAPER; ctx.font = `800 ${Math.round(h * 0.09)}px Montserrat`; ctx.textAlign = 'center'; ctx.fillText('BREAKING NEWS', x + w / 2, y + h - 18); pop(); }
function crack(x, y, k, c = '#0e0a0a') { for (let b = 0; b < 4; b++) { let px = x, py = y; for (let i = 0; i < 6 * k; i++) { const nx = px + (hash(b * 20 + i) - 0.5) * 140 + (b - 1.5) * 50, ny = py + 50 + hash(b * 20 + i + 7) * 40; line(px, py, nx, ny, 14 - i, c); px = nx; py = ny; } } }
function topHat(x, y, s) { push(x, y, 0, s); rect(-110, -20, 220, 26, '#141014'); rect(-70, -170, 140, 160, '#141014'); rect(-70, -60, 140, 26, '#8a1e26'); pop(); }
function card(n, t0, c) { bg('#0e1222', '#1e2440'); rays(540, 900, c, 18, 0.14); eclipse(540, 900, 150 + 10 * Math.sin(T * 2)); sign(140, 1180, 800, 260, 'SEASON ' + n, t0, { size: 130 }); }
function fly(o, x, y, rot) { push(x, y, rot); person({ ...o, x: 0, y: 0, noLegs: false }); pop(); }
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — imagine…
  shot(0.0, (lt, d) => { cam(lt, d); bg('#f2d8b0', '#e8b888'); rect(0, 1500, W, 420, '#a8784a'); rect(120, 1260, 840, 240, '#6a8ab8'); rect(120, 1220, 260, 60, PAPER);
    const wake = ph(1.0, 1.6);
    person({ ...CH.peter, view: 'front', x: 540, y: 1500, sit: true, seatH: 220, h: 640, armA: { x: 420 - 80 * wake, y: 1060 - 260 * wake }, armB: { x: 660 + 80 * wake, y: 1060 - 260 * wake }, faceExtra: face({ lid: 0.6 * (1 - wake), mouth: wake > 0.5 ? 'gasp' : 'soft', brow: 0.3, eyeW: 0.16 + 0.03 * wake, eyeH: 0.18 + 0.04 * wake }) });
    const P4 = [['FLY', at(0, 'fly'), '#7ad0f2'], ['REGENERATE', at(0, 'regen'), '#f27a7a'], ['READ MINDS', at(0, 'read'), '#c87af2'], ['TIME TRAVEL', at(0, 'travel'), GOLD]];
    P4.forEach(([t, t0, c], i) => { if (T < t0) return; const k = spring(T - t0), x = 270 + (i % 2) * 540, y = 380 + Math.floor(i / 2) * 420; push(x, y, 0, k); circ(0, 0, 150, c); if (i === 0) { poly([-80, 20, 0, -60, 80, 20, 40, 20, 40, 80, -40, 80, -40, 20], PAPER); } else if (i === 1) { poly([0, 80, -80, -10, -48, -60, 0, -24, 48, -60, 80, -10], PAPER); line(-40, -10, 40, 30, 10, '#c8342a'); } else if (i === 2) brainWaves(0, 0, 0.5, PAPER); else clock(0, 0, 70, 2); pop(); if (k > 0.8) sign(x - 200, y + 150, 400, 90, t, t0 + 0.1, { size: 40 }); });
    sign(260, 60, 560, 90, 'SPOILERS AHEAD!', 0.2, { size: 40, color: P.red }); });
  // 1 — the world of Heroes
  shot(S(1), (lt, d) => { cam(lt, d); bg('#0e1222', '#2a2448'); stars2(); eclipse(540, 520, 160);
    const pts = [[200, 1100], [400, 1300], [620, 1150], [860, 1320], [300, 1600], [560, 1560], [820, 1650]], k = ph(at(1, 'connected'), at(1, 'connected') + 1.2);
    ctx.globalAlpha = k; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if ((i + j) % 2) line(pts[i][0], pts[i][1], pts[j][0], pts[j][1], 4, GOLD); ctx.globalAlpha = 1;
    pts.forEach(([x, y], i) => { const t0 = at(1, 'ordinary') + i * 0.12; if (T > t0) { const c = ['#7ad0f2', '#f27a7a', '#c87af2', GOLD, '#7af27a', '#f2a07a', '#7a9af2'][i]; ctx.globalAlpha = 0.35; circ(x, y - 60, 90 * spring(T - t0), c); ctx.globalAlpha = 1; circ(x, y - 90, 34, '#e8c4a4'); rrect(x - 34, y - 56, 68, 110, 24, c); } });
    sign(140, 820, 800, 220, 'HEROES', S(1) + 0.4, { size: 150 }); if (T > at(1, 'ordinary')) sign(120, 1780, 840, 100, 'ORDINARY PEOPLE. EXTRAORDINARY POWERS.', at(1, 'ordinary'), { size: 32 }); });
  // 2 — season one
  shot(S(2), (lt, d) => { card(1, S(2) + 0.1, '#7ad0f2'); });
  // 3 — Peter / Hiro / Claire
  shot(S(3), (lt, d) => { cam(lt, d); bg('#1e2a4a', '#3a4a7a'); skyline(1600, '#16203a'); const tp = S(3), th = at(3, 'Hiro'), tc = at(3, 'Claire');
    if (T > tp) { aura(240, 1180, 220, '#f2b632', ph(tp, tp + 0.4)); person({ ...CH.peter, view: 'front', x: 240, y: 1640, h: 700, armA: { x: 120, y: 1240, hand: 'fist' }, armB: { x: 360, y: 1240, hand: 'fist' }, faceExtra: face({ brow: -0.3, mouth: 'flat', eyeW: 0.15 }) }); for (let i = 0; i < 5; i++) { const a = T * 2 + i * 1.256; orb(240 + Math.cos(a) * 200, 1150 + Math.sin(a) * 110, 18, ['#7ad0f2', '#f27a7a', '#c87af2', '#7af27a', GOLD][i]); } sign(20, 1700, 330, 100, 'PETER', tp + 0.2, { size: 54 }); sign(20, 1810, 330, 70, 'ABSORBS POWERS', at(3, 'absorb'), { size: 30 }); }
    if (T > th) { clock(540, 640, 150 * spring(T - th), 3); person({ ...CH.hiro, view: 'front', x: 540, y: 1600, h: 640, armA: { x: 400, y: 1330, hand: 'fist' }, armB: { x: 660, y: 1000, hand: 'open' }, faceExtra: face({ brow: -0.5, mouth: 'shout', eyeW: 0.17, eyeH: 0.2, lid: 0.15 }) }); sign(375, 1700, 330, 100, 'HIRO', th + 0.1, { size: 54 }); sign(375, 1810, 330, 70, 'BENDS TIME', at(3, 'manipulate'), { size: 30 }); }
    if (T > tc) { for (let i = 0; i < 8; i++) { const k = (T * 0.8 + i / 8) % 1; ctx.globalAlpha = 1 - k; star2(840 + (hash(i) - 0.5) * 300, 1500 - k * 600, 16); ctx.globalAlpha = 1; } person({ ...CH.claire, view: 'front', x: 840, y: 1640, h: 660, armA: { x: 760, y: 1360 }, armB: { x: 960, y: 1300 }, faceExtra: face({ mouth: 'smirk', brow: 0.1, blush: 1, iris: '#3a6a8a', hairC: '#c8a04a' }) }); sign(730, 1700, 330, 100, 'CLAIRE', tc + 0.1, { size: 54 }); sign(730, 1810, 330, 70, 'REGENERATES', at(3, 'regenerate'), { size: 30 }); } });
  // 4 — Sylar
  shot(S(4), (lt, d) => { cam(lt, d, 0.12); bg('#0a0a10', '#2a0e16'); rays(540, 1000, '#c8342a', 14, 0.1);
    for (let i = 0; i < 3; i++) { const x = [180, 540, 900][i], t0 = at(4, 'murders') + i * 0.35, k = ph(t0, t0 + 1.0); ctx.globalAlpha = 0.5 * (1 - k); shadowP(x, 900, 0.6); ctx.globalAlpha = 1; if (k > 0 && k < 1) orb(lerp(x, 540, eIO(k)), lerp(800, 1100, eIO(k)), 24, ['#7ad0f2', GOLD, '#7af27a'][i]); }
    aura(540, 1160, 260, '#c8342a', 0.6 + 0.4 * ph(at(4, 'acquire'), at(4, 'acquire') + 1));
    person({ ...CH.sylar, view: 'front', x: 540, y: 1700, h: 820, armA: { x: 380, y: 1300 }, armB: { x: 720, y: 1200, hand: 'open' }, faceExtra: face({ brow: -0.8, lid: 0.35, lidTilt: -0.4, mouth: 'smirk', iris: '#2a1a1a', hairC: '#141012' }) });
    sign(160, 160, 760, 160, 'SYLAR', S(4) + 0.3, { size: 100, color: P.red }); sign(120, 360, 840, 110, 'STEALS POWERS BY KILLING', at(4, 'murders'), { size: 44 }); });
  // 5 — New York in danger
  shot(S(5), (lt, d) => { cam(lt, d, 0.1); bg('#2a1a2a', '#6a2a2a'); skyline(1500, '#1e1424', '#f2a060'); const k = 0.5 + 0.5 * Math.sin(T * 6);
    aura(540, 1000, 300 + 40 * k, '#f2b632', 1); person({ ...CH.peter, view: 'front', x: 540, y: 1400, h: 640, armA: { x: 380, y: 1000, hand: 'fist' }, armB: { x: 700, y: 1000, hand: 'fist' }, faceExtra: face({ brow: 0.8, mouth: 'shout', lid: 0, eyeW: 0.17, eyeH: 0.2, sweat: 1, eyeGlow: '#fff0b0', glow: [0, 0, '#f2b632'] }) });
    sign(100, 160, 880, 160, 'NEW YORK', S(5) + 0.4, { size: 100 }); sign(160, 360, 760, 110, 'COULD EXPLODE', at(5, 'destroy'), { size: 60, color: P.red }); exclaim(900, 700, at(5, 'accidentally')); });
  // 6a — Hiro vs Sylar
  shot(S(6), (lt, d) => { cam(lt, d, 0.12); bg('#141a2e', '#2a2448'); rect(0, 1560, W, 360, '#1a1e2e'); const k = eOut(ph(S(6) + 0.3, S(6) + 0.7));
    person({ ...CH.sylar, view: 'side', face: -1, x: 820, y: 1700, h: 780, lean: 0.12 * k, armA: { x: 700, y: 1300 }, armB: { x: 760, y: 1420 }, faceExtra: face({ brow: 0.6, mouth: 'gasp', eyeW: 0.17, eyeH: 0.21, iris: '#2a1a1a', hairC: '#141012' }) });
    person({ ...CH.hiro, view: 'side', face: 1, x: 260 + 200 * k, y: 1700, h: 680, armA: { x: 420 + 200 * k, y: 1320 }, armB: { x: 400 + 200 * k, y: 1340 }, faceExtra: face({ brow: -0.7, mouth: 'shout', lid: 0.2, lidTilt: -0.3 }) });
    sword(410 + 200 * k, 1330, -0.05, 0.75); if (T > S(6) + 0.7) { puff(760, 1330, 140, S(6) + 0.7, PAPER, 8); ev('hit', S(6) + 0.7); }
    sign(100, 200, 880, 150, 'HIRO STABS SYLAR', S(6) + 0.2, { size: 70 }); });
  // 6b — Nathan flies Peter up, explosion
  shot(at(6, 'Nathan'), (lt, d) => { const tb = at(6, 'explodes'), up = eIO(ph(at(6, 'Nathan'), tb)); cam(lt, d, 0.05); bg('#0e1428', '#3a3a6a'); stars2(); skyline(1700 + 300 * up, '#16203a');
    if (T < tb + 0.1) { push(540, 1500 - 900 * up, 0, 0.8 - 0.25 * up); person({ ...CH.nathan, view: 'front', x: 0, y: 0, h: 720, armA: { x: -40, y: -360 }, armB: { x: 40, y: -360 }, faceExtra: face({ brow: 0.7, mouth: 'worry', lid: 0.3, lidTilt: 0.5, tear: 1 }) }); aura(0, -380, 200, '#f2b632', 1); person({ ...CH.peter, view: 'front', x: 0, y: -60, h: 640, noArms: true, faceExtra: face({ brow: 0.8, mouth: 'gasp', eyeGlow: '#fff0b0' }) }); pop(); }
    if (T > tb) { const k = ph(tb, tb + 1.6); ev('hit', tb); ctx.globalAlpha = 1 - k * 0.6; circ(540, 600 - 0, 200 + 700 * eOut(k), '#fff0b0'); circ(540, 600, 120 + 500 * eOut(k), '#f2b632'); circ(540, 600, 60 + 300 * eOut(k), '#ffffff'); ctx.globalAlpha = 1; }
    sign(100, 1640, 880, 110, 'NATHAN FLIES PETER UP', at(6, 'Nathan') + 0.2, { size: 50 }); if (T > tb) sign(160, 1780, 760, 100, 'THE CITY IS SAVED', tb + 0.6, { size: 48, color: '#2a7a3a' }); });
  // 7 — season two
  shot(S(7), (lt, d) => { card(2, S(7) + 0.1, '#7af27a'); });
  // 8 — Adam Monroe + virus
  shot(S(8), (lt, d) => { cam(lt, d); bg('#1a2a24', '#2e4a3a'); const tv = at(8, 'virus');
    person({ ...CH.peter, view: 'front', x: 330, y: 1700, h: 700, armA: { x: 250, y: 1080 }, armB: { x: 420, y: 1080 }, faceExtra: face({ brow: 0.6, mouth: 'worry', lid: 0.1, lookX: 1, lidTilt: 0.4 }) }); for (let i = 0; i < 3; i++) { const k = (T * 0.7 + i / 3) % 1; ctx.globalAlpha = 1 - k; typeIn(250 + i * 50, 860 - k * 120, 100, 100, '?', -5, { size: 80, color: PAPER }); ctx.globalAlpha = 1; }
    person({ ...CH.adam, view: 'side', face: -1, x: 800, y: 1700, h: 780, armA: { x: 620, y: 1250 }, armB: { x: 700, y: 1400 }, faceExtra: face({ brow: -0.5, lid: 0.35, lidTilt: -0.3, mouth: 'smirk', hairC: '#8a6838', iris: '#3a6a4a' }) });
    if (T > tv) { vial(640, 1060, 0.9 * spring(T - tv)); biohazard(860, 560, 110 * spring(T - tv - 0.2)); }
    if (T > at(8, 'wiping')) { globe(220, 560, 140, ph(at(8, 'wiping'), at(8, 'wiping') + 1)); }
    sign(100, 140, 880, 140, 'ADAM MONROE', at(8, 'Adam'), { size: 80 }); sign(160, 300, 760, 100, 'IMMORTAL', at(8, 'immortal'), { size: 54, color: P.red }); if (T > at(8, 'wiping')) sign(80, 1780, 920, 100, 'A VIRUS TO WIPE OUT HUMANITY', at(8, 'wiping'), { size: 40, color: P.red }); });
  // 9 — virus destroyed, Adam buried, Sylar returns
  shot(S(9), (lt, d) => { cam(lt, d); const t1 = at(9, 'Hiro'), t2 = at(9, 'Sylar');
    if (T < t1) { bg('#1a2a24', '#2e4a3a'); person({ ...CH.peter, view: 'front', x: 540, y: 1700, h: 760, armA: { x: 700, y: 1000, hand: 'fist' }, armB: { x: 400, y: 1300 }, faceExtra: face({ brow: -0.6, mouth: 'shout', lid: 0.15 }) }); const k = ph(S(9) + 0.6, S(9) + 0.8); if (k < 1) vial(760, 900, 0.8); else { puff(760, 900, 200, S(9) + 0.8, '#7af27a', 10); ev('hit', S(9) + 0.8); } sign(100, 200, 880, 140, 'VIRUS DESTROYED', S(9) + 0.3, { size: 70, color: '#2a7a3a' }); }
    else if (T < t2) { bg('#3a3448', '#6a5a5a'); rect(0, 1300, W, 620, '#4a3628'); poly([200, 1300, 880, 1300, 820, 1640, 260, 1640], '#2a1e16'); coffin(540, 1480, 0.9); shovelDirt(540, 1400, ph(t1, t1 + 1.2));
      person({ ...CH.hiro, view: 'side', face: -1, x: 900, y: 1340, h: 640, armA: { x: 760, y: 1120 }, armB: { x: 720, y: 1180 }, faceExtra: face({ brow: -0.6, mouth: 'flat', lid: 0.3 }) }); line(780, 1100, 640, 1340, 12, '#6a5a4a'); poly([610, 1320, 670, 1320, 660, 1390, 620, 1390], '#8a8a96');
      sign(80, 200, 920, 140, 'ADAM BURIED ALIVE', t1 + 0.2, { size: 66 }); }
    else { bg('#0a0a10', '#2a0e16'); aura(540, 1200, 300, '#c8342a', ph(t2, t2 + 1)); person({ ...CH.sylar, view: 'front', x: 540, y: 1700, h: 800, armA: { x: 360, y: 1050, hand: 'open' }, armB: { x: 720, y: 1050, hand: 'open' }, faceExtra: face({ brow: -0.8, mouth: 'grin', lid: 0.2, lidTilt: -0.4, iris: '#2a1a1a', hairC: '#141012' }) }); sign(100, 200, 880, 140, 'SYLAR IS BACK', t2 + 0.1, { size: 74, color: P.red }); } });
  // 10 — season three
  shot(S(10), (lt, d) => { card(3, S(10) + 0.1, '#c87af2'); });
  // 11 — Arthur Petrelli
  shot(S(11), (lt, d) => { cam(lt, d); lab(); person({ ...CH.arthur, view: 'front', x: 540, y: 1700, h: 800, armA: { x: 400, y: 1250 }, armB: { x: 720, y: 1100, hand: 'fist' }, faceExtra: face({ brow: -0.6, lid: 0.35, lidTilt: -0.3, mouth: 'smirk', hairC: '#9a9aa0', iris: '#3a3a4a' }) });
    if (T > at(11, 'manufacture')) { vial(760, 1000, 0.9, '#c87af2'); aura(760, 1000, 90, '#c87af2', 1); }
    sign(100, 160, 880, 140, 'ARTHUR PETRELLI', at(11, 'Arthur'), { size: 70 }); sign(120, 320, 840, 110, "PETER'S FATHER", at(11, 'father'), { size: 50 }); if (T > at(11, 'manufacture')) sign(80, 1780, 920, 100, 'MAN-MADE SUPERPOWERS', at(11, 'manufacture'), { size: 44, color: P.red }); });
  // 12 — steals Peter's powers, collapse
  shot(S(12), (lt, d) => { cam(lt, d); const tc = at(12, 'collapses') - 0.3;
    if (T < at(12, 'but')) { bg('#1a1426', '#3a2a4a'); const k = ph(S(12) + 0.3, S(12) + 1.8);
      person({ ...CH.peter, view: 'side', face: 1, x: 260, y: 1700, h: 740, lean: -0.15 * k, armA: { x: 380, y: 1300 }, armB: { x: 360, y: 1320 }, faceExtra: face({ brow: 0.8, mouth: 'shout', eyeW: 0.17, eyeH: 0.2, sweat: 1 }) });
      person({ ...CH.arthur, view: 'side', face: -1, x: 820, y: 1700, h: 800, armA: { x: 500, y: 1200, hand: 'open' }, armB: { x: 700, y: 1400 }, faceExtra: face({ brow: -0.7, lid: 0.3, lidTilt: -0.3, mouth: 'grin', hairC: '#9a9aa0' }) });
      for (let i = 0; i < 6; i++) { const q = (T * 1.2 + i / 6) % 1; orb(lerp(360, 520, q), 1250 + Math.sin(q * 6 + i) * 40, 16, ['#7ad0f2', '#f27a7a', '#c87af2', '#7af27a', GOLD, '#f2a07a'][i]); }
      sign(100, 200, 880, 140, "STEALS PETER'S POWERS", S(12) + 0.2, { size: 60 }); }
    else { lab(); const k = ph(tc, tc + 1.2); crack(540, 200, 0.5 + k * 1.5); ctx.globalAlpha = k; for (let i = 0; i < 8; i++) rrect(hash(i) * W, 200 + k * k * 1400 * hash(i + 3), 80, 60, 8, '#9aaab8'); ctx.globalAlpha = 1; if (T > tc) ev('hit', tc + 0.4); sign(100, 200, 880, 140, 'IT ALL COLLAPSES', at(12, 'but'), { size: 70, color: P.red }); } });
  // 13 — Nathan's government hunt
  shot(S(13), (lt, d) => { cam(lt, d); bg('#2a3448', '#4a5468'); for (let i = 0; i < 5; i++) { rect(60 + i * 200, 200, 80, 1100, '#3a4458'); } cage(120, 1200, 300, 420); cage(660, 1200, 300, 420); for (const x of [270, 810]) { ctx.globalAlpha = 0.6; shadowP(x, 1580, 0.45); ctx.globalAlpha = 1; }
    podium(540, 1260); person({ ...CH.nathan, view: 'front', x: 540, y: 1320, h: 700, armA: { x: 420, y: 1100 }, armB: { x: 700, y: 820, hand: 'fist' }, faceExtra: face({ brow: -0.5, mouth: 'shout', lid: 0.15 }) });
    sign(100, 140, 880, 140, 'NATHAN', S(13) + 0.3, { size: 80 }); sign(80, 300, 920, 110, 'HUNTS PEOPLE WITH POWERS', at(13, 'capture'), { size: 44, color: P.red }); });
  // 14 — Sylar murders Nathan
  shot(S(14), (lt, d) => { cam(lt, d, 0.15); bg('#0a0a10', '#3a0a10'); const k = ph(at(14, 'murders'), at(14, 'murders') + 0.4);
    person({ ...CH.nathan, view: 'side', face: 1, x: 340, y: 1700, h: 780, lean: -0.5 * k, armA: { x: 420, y: 1200 }, armB: { x: 480, y: 1260 }, faceExtra: face({ brow: 0.8, mouth: 'gasp', eyeW: 0.17, eyeH: 0.21 }) });
    ctx.globalAlpha = 0.9; shadowP(760, 1700, 1.3); ctx.globalAlpha = 1; aura(760, 1200, 160, '#c8342a', 0.7);
    if (T > at(14, 'murders')) { ev('hit', at(14, 'murders')); redX(340, 1100, 260, at(14, 'murders') + 0.2); }
    sign(80, 200, 920, 140, 'SYLAR KILLS NATHAN', S(14) + 0.2, { size: 66, color: P.red }); });
  // 15 — Parkman rewrites Sylar's mind
  shot(S(15), (lt, d) => { cam(lt, d); bg('#141a2e', '#2a3a5a'); const tb = at(15, 'believe'), k = ph(tb, tb + 0.8);
    person({ ...CH.matt, view: 'side', face: 1, x: 260, y: 1700, h: 760, armA: { x: 340, y: 1080 }, armB: { x: 380, y: 1340 }, faceExtra: face({ brow: 0.4, lid: 0.4, mouth: 'flat', sweat: 1 }) }); brainWaves(500, 1100, 0.9);
    const who = k < 0.5 ? CH.sylar : CH.nathan; if (k > 0 && k < 1) { ctx.globalAlpha = 1 - Math.abs(k - 0.5) * 2; circ(800, 1100, 300, '#c87af2'); ctx.globalAlpha = 1; }
    person({ ...who, view: 'side', face: -1, x: 800, y: 1700, h: 780, armA: { x: 700, y: 1400 }, armB: { x: 740, y: 1420 }, faceExtra: face({ brow: 0.3, lid: 0.5 * (1 - k), mouth: k > 0.5 ? 'soft' : 'flat', hairC: who.hairC, iris: '#2a1a1a', eyeGlow: k < 0.5 ? '#d8c8f8' : null }) });
    sign(80, 140, 920, 140, 'MATT PARKMAN', at(15, 'Matt'), { size: 70 }); sign(100, 300, 880, 110, 'REWRITES SYLAR\'S MIND', at(15, 'manipulates'), { size: 48 }); if (T > tb) sign(60, 1780, 960, 100, 'SYLAR THINKS HE IS NATHAN', tb, { size: 44, color: P.red }); });
  // 16 — season four
  shot(S(16), (lt, d) => { card(4, S(16) + 0.1, '#f2a07a'); });
  // 17 — Samuel's carnival
  shot(S(17), (lt, d) => { cam(lt, d); bg('#2a1a3a', '#6a3a4a'); stars2(40); ferris(860, 620, 280); tent(300, 1300, 1); rect(0, 1300, W, 620, '#3a2a24'); for (let i = 0; i < 14; i++) circ(i * 80 + 20, 1310 + Math.sin(i) * 8, 10, (Math.floor(T * 4) + i) % 2 ? GOLD : '#c8342a');
    const ta = at(17, 'amplifies'), lev = ph(ta, ta + 1.2); for (let i = 0; i < 6; i++) { const x = 160 + i * 150, y = 1600 - lev * (200 + 120 * hash(i)) + Math.sin(T * 2 + i) * 10 * lev; poly([x - 40, y, x + 30, y - 20, x + 50, y + 30, x - 20, y + 50], '#5a4636'); }
    person({ ...CH.samuel, view: 'front', x: 640, y: 1760, h: 820, armA: { x: 460, y: 1250, hand: 'open' }, armB: { x: 820, y: 1250, hand: 'open' }, faceExtra: face({ brow: -0.4, lid: 0.25, mouth: 'grin', skin: '#a87858', hairC: '#1e1612', iris: '#2a1a12' }) }); topHat(640, 1760 - 820 * 0.92 - 10, 0.9);
    sign(80, 120, 920, 140, 'SAMUEL SULLIVAN', at(17, 'Samuel'), { size: 66 }); sign(160, 280, 760, 100, 'THE CARNIVAL', at(17, 'carnival'), { size: 50 }); if (T > ta) sign(60, 1780, 960, 100, 'MORE POWERS NEARBY = MORE POWER', ta, { size: 38 }); });
  // 18 — threatens thousands
  shot(S(18), (lt, d) => { cam(lt, d, 0.12); const sh = Math.sin(T * 40) * 8 * ph(S(18), S(18) + 0.5); ctx.translate(sh, 0); bg('#3a2a3a', '#7a4a3a'); skyline(1400, '#2a1e2a', '#f2a060'); crack(540, 1400, ph(S(18) + 0.3, S(18) + 1.5) * 1.6);
    counter(140, 900, 800, 200, 0, 1000, at(18, 'thousands') - 0.6, at(18, 'thousands'), '+ LIVES', { color: PAPER, size: 100 }); sign(100, 180, 880, 140, 'HIS ULTIMATE PLAN', S(18) + 0.1, { size: 68, color: P.red }); });
  // 19 — Peter & redeemed Sylar
  shot(S(19), (lt, d) => { cam(lt, d); bg('#1e2a4a', '#3a4a7a'); rays(540, 900, GOLD, 16, 0.1);
    person({ ...CH.peter, view: 'front', x: 320, y: 1700, h: 760, armA: { x: 200, y: 1200, hand: 'fist' }, armB: { x: 440, y: 1300 }, faceExtra: face({ brow: -0.5, mouth: 'flat', lid: 0.15 }) });
    person({ ...CH.sylar, view: 'front', x: 760, y: 1700, h: 780, armA: { x: 640, y: 1300 }, armB: { x: 880, y: 1200, hand: 'fist' }, faceExtra: face({ brow: 0.2, mouth: 'soft', lid: 0.2, iris: '#2a1a1a', hairC: '#141012' }) });
    sign(100, 180, 880, 140, 'PETER + SYLAR', S(19) + 0.1, { size: 74 }); sign(160, 340, 760, 100, '"REDEEMED"?', at(19, 'redeemed'), { size: 54 }); if (T > at(19, 'stop')) { topHat(540, 900 + 600 * eOut(ph(at(19, 'stop'), at(19, 'stop') + 0.8)), 1); redX(540, 900, 200, at(19, 'stop') + 0.1); } });
  // 20 — the biggest moment
  shot(S(20), (lt, d) => { cam(lt, d, 0.15); bg('#0e1222', '#1e2440'); eclipse(540, 960, 200 + 20 * Math.sin(T * 3)); rays(540, 960, GOLD, 20, 0.15); sign(100, 1300, 880, 220, 'THE BIGGEST\nMOMENT', S(20) + 0.2, { size: 96 }); });
  // 21a — Claire jumps
  shot(S(21), (lt, d) => { cam(lt, d, 0.05); bg('#2a1a3a', '#6a3a4a'); stars2(40); ferris(540, 700, 420, 0.3, true); rect(0, 1600, W, 320, '#3a2a24');
    const tj = at(21, 'jumps') + 0.2, k = ph(tj, tj + 1.2); tvCam(160, 1520, 1.1, 1); tvCam(920, 1520, 1.1, -1); if (Math.floor(T * 5) % 3 === 0 && T > tj) { ctx.globalAlpha = 0.25; rect(0, 0, W, H, '#ffffff'); ctx.globalAlpha = 1; }
    const y = 280 + k * k * 1350, rot = k * 3;
    push(540, y, rot, 0.6); person({ ...CH.claire, view: 'front', x: 0, y: 330, h: 660, armA: { x: -200, y: -60 }, armB: { x: 200, y: -60 }, faceExtra: face({ brow: -0.3, mouth: k > 0 ? 'flat' : 'soft', lid: 0.2, hairC: '#c8a04a', iris: '#3a6a8a' }) }); pop();
    if (k >= 1) { puff(540, 1620, 220, tj + 1.2, PAPER, 10); ev('hit', tj + 1.2); }
    sign(100, 1700, 880, 120, 'CLAIRE JUMPS — ON CAMERA', S(21) + 0.2, { size: 46 }); });
  // 21b — regenerates & reveals to the world
  shot(at(21, 'regenerating'), (lt, d) => { cam(lt, d); bg('#141a2e', '#2a3448'); const tr = at(21, 'revealing');
    if (T < tr) { rect(0, 1600, W, 320, '#3a2a24'); for (let i = 0; i < 10; i++) { const k = (T + i / 10) % 1; ctx.globalAlpha = 1 - k; star2(540 + (hash(i) - 0.5) * 400, 1500 - k * 700, 18); ctx.globalAlpha = 1; }
      const up = eOut(ph(at(21, 'regenerating'), at(21, 'regenerating') + 1));
      person({ ...CH.claire, view: 'front', x: 540, y: 1620, h: 760, sit: up < 0.5, seatH: 120, armA: { x: 420, y: 1280 - 80 * up }, armB: { x: 660, y: 1280 - 80 * up }, faceExtra: face({ brow: 0.1, mouth: 'smirk', blush: 1, soot: 3, hairC: '#c8a04a', iris: '#3a6a8a' }) });
      sign(100, 200, 880, 140, 'NOT A SCRATCH', at(21, 'regenerating'), { size: 76, color: '#2a7a3a' }); }
    else { const scr = (x, y, w, h) => tvScreen(x, y, w, h, () => { bg('#3a4a6a', '#6a7a9a'); person({ ...CH.claire, view: 'front', x: x + w / 2, y: y + h * 1.15, h: h * 1.1, noArms: true, faceExtra: face({ mouth: 'smirk', hairC: '#c8a04a', iris: '#3a6a8a' }) }); });
      scr(80, 560, 920, 620); scr(60, 1300, 440, 300); scr(580, 1300, 440, 300); globe(540, 1780, 100);
      sign(80, 160, 920, 200, 'SUPERHUMANS\nREVEALED TO THE WORLD', tr, { size: 60, color: P.red }); } });
  // 22 — the end
  shot(S(22), (lt, d) => { cam(lt, d, 0.1); bg('#0e1222', '#1e2440'); eclipse(540, 800, 180); sign(140, 1200, 800, 220, 'THE END', S(22) + 0.2, { size: 130 }); sign(200, 1460, 680, 100, 'OF THE ORIGINAL SERIES', S(22) + 0.6, { size: 40 }); });
  // 23 — themes
  shot(S(23), (lt, d) => { cam(lt, d); bg('#1e2440', '#3a3a6a'); 
    const W4 = [['IDENTITY', 'identity'], ['DESTINY', 'destiny'], ['DISCRIMINATION', 'discrimination']]; W4.forEach(([t, w], i) => { if (T > at(23, w)) sign(100, 160 + i * 150, 880, 120, t, at(23, w), { size: 60 }); });
    if (T > at(23, 'whether')) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 540, H); ctx.clip(); rect(0, 640, 540, 1280, '#f2d27a'); rays(540, 1300, '#ffffff', 12, 0.2); person({ ...CH.peter, view: 'front', x: 540, y: 1900, h: 1000, noArms: true, faceExtra: face({ brow: 0.1, mouth: 'soft', lid: 0.1 }) }); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(540, 0, 540, H); ctx.clip(); rect(540, 640, 540, 1280, '#2a0e16'); person({ ...CH.peter, hairC: '#141012', top: '#141418', view: 'front', x: 540, y: 1900, h: 1000, noArms: true, faceExtra: face({ brow: -0.8, mouth: 'snarl', lid: 0.3, lidTilt: -0.4, iris: '#c8342a', hairC: '#141012' }) }); ctx.restore(); line(540, 640, 540, H, 8, PAPER);
      sign(40, 1760, 460, 110, 'HERO', at(23, 'hero,'), { size: 60, color: '#2a7a3a' }); if (T > at(23, 'monster')) sign(580, 1760, 460, 110, 'MONSTER', at(23, 'monster'), { size: 60, color: P.red }); } });
  // 24 — powers don't make a hero
  shot(S(24), (lt, d) => { cam(lt, d, 0.1); bg('#141a2e', '#2a2448'); aura(540, 1100, 240, GOLD, 1); for (let i = 0; i < 5; i++) { const a = T * 1.5 + i * 1.256; orb(540 + Math.cos(a) * 260, 1100 + Math.sin(a) * 160, 22, ['#7ad0f2', '#f27a7a', '#c87af2', '#7af27a', GOLD][i]); }
    sign(100, 200, 880, 140, 'SUPERPOWERS', S(24) + 0.2, { size: 80 }); sign(100, 370, 880, 140, "≠ HERO", at(24, "doesn't"), { size: 90, color: P.red }); });
  // 25 — your choice
  shot(S(25), (lt, d) => { cam(lt, d, 0.12); bg('#0e1222', '#1e2440'); eclipse(540, 640, 140); const k = 0.6 + 0.4 * Math.sin(T * 3);
    poly([540, 1900, 160, 1100, 300, 1100], '#f2d27a'); poly([540, 1900, 780, 1100, 920, 1100], '#6a1a26'); person({ ...CH.claire, view: 'back', x: 540, y: 1800, h: 600, noArms: false, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 } });
    sign(80, 960, 920, 220, "IT'S WHAT YOU\nCHOOSE TO DO", S(25) + 0.1, { size: 76 }); sign(240, 160, 600, 110, 'HEROES', S(25) + 0.3, { size: 70 }); });
}
function star2(x, y, r) { const p = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, rr = i % 2 ? r * 0.35 : r; p.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } poly(p, '#fff4c0'); }
function shadowP(x, y, s) { push(x, y, 0, s); circ(0, -560, 110, '#0a0a10'); rrect(-140, -450, 280, 450, 70, '#0a0a10'); pop(); }
const END = 137.2;
const WIPE_AT = [S(2), S(7), S(10), S(16), S(20)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
