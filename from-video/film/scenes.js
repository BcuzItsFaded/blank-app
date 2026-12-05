// ===== FROM — all 4 seasons. Original character designs (no actor likenesses), no gore =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', NIGHT = '#0e1420', MOON = '#e8ecf2', BLOOD = '#8a1e26', YEL = '#e0b828', WHITE = '#f6f4ee', GREEN = '#2a6a3a';
const badge = (x, y, w, h2) => { poly([x + w * 0.68, y + h2 * 0.18, x + w * 0.76, y + h2 * 0.24, x + w * 0.72, y + h2 * 0.34, x + w * 0.64, y + h2 * 0.34, x + w * 0.6, y + h2 * 0.24], '#e0b828'); };
const flannel = c => (x, y, w, h2) => { for (let i = 1; i < 4; i++) { line(x, y + h2 * i / 4, x + w, y + h2 * i / 4, 5, shade(c, -0.25)); line(x + w * i / 4, y, x + w * i / 4, y + h2, 5, shade(c, -0.25)); } };
const CH = {
  boyd: { hair: 'short', hairC: '#3a3632', top: '#8a7a56', pants: '#4a4232', shoes: '#1a1612', h: 820, seed: 801, skin: '#9a6a48', detail: badge },
  jim: { hair: 'short', hairC: '#6a4a30', top: '#8a3a32', pants: '#3a4a6a', shoes: '#2a2018', h: 800, seed: 802, skin: '#ecccb0', detail: flannel('#8a3a32') },
  tabitha: { hair: 'bob', hairC: '#4a2e1e', top: '#4a6a8a', pants: '#2e3a4e', shoes: '#1a1a20', h: 740, seed: 803, skin: '#f0d4c0' },
  julie: { hair: 'long', hairC: '#b08a50', top: '#7a4a8a', pants: '#3a3a4a', shoes: '#2a2a30', h: 680, seed: 804, skin: '#f2d8c6' },
  ethan: { hair: 'short', hairC: '#6a4a30', top: '#3a7a5a', pants: '#3a3a4a', shoes: '#2a2a30', h: 480, seed: 805, skin: '#f2d8c6' },
  jade: { hair: 'curly', hairC: '#1a1414', top: '#3a3a3e', pants: '#2a2a2e', shoes: '#141414', h: 780, seed: 806, skin: '#c89a74' },
  fatima: { hair: 'bob', hairC: '#1e1612', top: '#c86a3a', pants: '#4a3a3a', shoes: '#2a1a14', h: 720, seed: 807, skin: '#b88a66' },
  henry: { hair: 'short', hairC: '#d8d8d8', top: '#5a6a4a', pants: '#3a3a32', shoes: '#1a1a14', h: 780, seed: 808, skin: '#e4c8b0' },
  creature: { hair: 'slick', hairC: '#4a3a30', top: '#3a3240', pants: '#2a2430', shoes: '#141018', h: 830, seed: 809, skin: '#e8dcd0' },
  creature2: { hair: 'bob', hairC: '#8a6a4a', top: '#6a5a4a', pants: '#4a3a2e', shoes: '#1a1410', h: 760, seed: 810, skin: '#e4d8cc' },
  boy: { hair: 'short', hairC: '#e8d8a8', top: WHITE, pants: WHITE, shoes: '#d8d8d8', h: 500, seed: 811, skin: '#f6e6dc' },
  yellow: { hair: 'slick', hairC: '#2a2420', top: '#d8b030', pants: '#8a7020', shoes: '#2a2010', h: 840, seed: 812, skin: '#d8ccc0' },
  sophia: { hair: 'bob', hairC: '#8a3a22', top: '#5a4a6a', pants: '#3a3448', shoes: '#1a1820', h: 730, seed: 813, skin: '#f0d6c4' },
  bus: { hair: 'short', hairC: '#3a2a20', top: '#6a7a8a', h: 760, seed: 814, skin: '#d8b090' },
};
const creepy = (o = {}) => face({ mouth: 'grin', eyeW: 0.17, eyeH: 0.19, brow: 0.6, lookX: 0, iris: '#2a2a2a', blush: 0, ...o });
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function stars(n = 40) { for (let i = 0; i < n; i++) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(T * 2 + i); circ(hash(i) * W, hash(i + 9) * 900, 3, '#ffffff'); } ctx.globalAlpha = 1; }
function moon(x, y, r) { ctx.globalAlpha = 0.15; circ(x, y, r * 1.8, MOON); ctx.globalAlpha = 1; circ(x, y, r, MOON); circ(x - r * 0.3, y - r * 0.2, r * 0.15, '#cfd4dc'); circ(x + r * 0.25, y + r * 0.3, r * 0.1, '#cfd4dc'); }
function pine(x, y, s, c) { push(x, y, 0, s); rect(-14, -60, 28, 60, '#2a1e18'); for (let i = 0; i < 3; i++) poly([-110 + i * 22, -60 - i * 110, 110 - i * 22, -60 - i * 110, 0, -230 - i * 110], c); pop(); }
function forest(y, c = '#16241c', n = 9, s = 1) { for (let i = 0; i < n; i++) pine(i * (W / (n - 1)) + (hash(i + 30) - 0.5) * 60, y + hash(i) * 30, s * (0.8 + hash(i + 3) * 0.5), c); }
function house(x, y, s, lit = 1, c = '#6a5a4a') { push(x, y, 0, s); rect(-150, -220, 300, 220, c); poly([-180, -220, 180, -220, 0, -360], shade(c, -0.3)); rect(-40, -120, 80, 120, '#2a1e18'); for (const wx of [-110, 70]) rect(wx, -170, 40, 50, lit ? '#f2c46a' : '#1a1a22'); pop(); }
function talisman(x, y, s, glow = 0) { push(x, y, 0, s); if (glow) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 4); circ(0, 0, 130, '#a8d8e8'); ctx.globalAlpha = 1; } circ(0, 0, 90, '#8a8a84'); circ(0, 0, 76, '#a8a8a0'); ctx.strokeStyle = '#5a5a54'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.stroke(); for (let i = 0; i < 3; i++) { const a = i * 2.094 - 1.57; line(Math.cos(a) * 44, Math.sin(a) * 44, Math.cos(a) * 70, Math.sin(a) * 70, 9, '#5a5a54'); } circ(0, 0, 14, '#5a5a54'); line(0, -90, 0, -150, 5, '#6a5a3a'); pop(); }
function loopRoad(k) { ctx.strokeStyle = '#3a3a3e'; ctx.lineWidth = 120; ctx.beginPath(); ctx.ellipse(540, 1200, 380, 300, 0, 0, 7); ctx.stroke(); ctx.setLineDash([40, 40]); ctx.lineDashOffset = -T * 200; ctx.strokeStyle = '#e8d070'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, 1200, 380, 300, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); const a = T * 1.6; push(540 + Math.cos(a) * 380, 1200 + Math.sin(a) * 300, a + 1.57, 0.8); rrect(-60, -110, 120, 220, 30, '#c8c0a8'); rect(-50, -70, 100, 50, '#3a4a5a'); pop(); }
function radioTower(x, y, s, blink = 1) { push(x, y, 0, s); ctx.strokeStyle = '#8a8a90'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(0, -800); ctx.lineTo(120, 0); ctx.stroke(); for (let i = 1; i < 7; i++) { const yy = -i * 110, w = 120 * (1 - i / 7.3); line(-w, yy, w, yy, 6, '#8a8a90'); line(-w, yy, w * 0.86, yy - 110, 4, '#8a8a90'); } if (blink && Math.sin(T * 6) > 0) circ(0, -810, 18, '#f23a3a'); pop(); }
function waves(x, y, k, c = '#8ac8e8') { for (let i = 0; i < 3; i++) { const r = ((T * 120 + i * 60) % 180) + 40; ctx.globalAlpha = 1 - r / 220; ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, r, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke(); } ctx.globalAlpha = 1; }
function busV(x, y, s) { push(x, y, 0, s); rrect(-420, -300, 840, 280, 30, '#d8b030'); for (let i = 0; i < 6; i++) rrect(-380 + i * 125, -260, 100, 100, 10, '#3a4a5a'); rect(-420, -120, 840, 20, '#2a2a2a'); for (const wx of [-260, 260]) { circ(wx, -20, 60, '#1a1a1a'); circ(wx, -20, 26, '#8a8a8a'); } circ(400, -80, 20, '#fff0b0'); pop(); }
function musicBox(x, y, s, open = 0, bad = 0) { push(x, y, 0, s); rect(-160, -100, 320, 160, '#6a3a4a'); rect(-160, -100, 320, 20, '#d8a838'); push(-160, -100, -1.6 * open); rect(0, -20, 320, 20, '#7a4a5a'); pop(); if (open) { line(0, -100, 0, -180, 6, '#d8a838'); circ(0, -200, 24, bad ? '#5a1a2a' : '#f2c8d8'); poly([-30, -170, 30, -170, 0, -120], bad ? '#5a1a2a' : '#f2c8d8'); for (let i = 0; i < 4; i++) { const q = (T * 0.6 + i / 4) % 1; ctx.globalAlpha = 1 - q; push(-100 + i * 70 + Math.sin(T * 3 + i) * 30, -220 - q * 300); circ(0, 0, 16, bad ? '#c83a4a' : '#f2d8a8'); line(14, 0, 14, -50, 5, bad ? '#c83a4a' : '#f2d8a8'); pop(); } ctx.globalAlpha = 1; } rect(160, -40, 40, 12, '#d8a838'); pop(); }
function lighthouse(x, y, s) { push(x, y, 0, s); poly([-110, 0, 110, 0, 70, -700, -70, -700], WHITE); for (let i = 0; i < 3; i++) poly([-104 + i * 13, -110 - i * 200, 104 - i * 13, -110 - i * 200, 98 - i * 13, -190 - i * 200, -98 + i * 13, -190 - i * 200], '#b82a2a'); rect(-90, -800, 180, 100, '#2a2a30'); rect(-70, -780, 140, 70, '#f2e08a'); poly([-100, -800, 100, -800, 0, -880], '#b82a2a'); ctx.globalAlpha = 0.3; const a = T * 1.5; poly([0, -745, 900 * Math.cos(a), -745 + 200 * Math.sin(a) - 100, 900 * Math.cos(a), -745 + 200 * Math.sin(a) + 100], '#f2e08a'); ctx.globalAlpha = 1; pop(); }
function hospital(k) { bg('#e8f0f2', '#c8d8dc'); rect(80, 380, 300, 400, '#a8c8d8'); for (let i = 0; i < 3; i++) line(80, 380 + i * 133, 380, 380 + i * 133, 6, '#e8f0f2'); rect(700, 400, 20, 600, '#8a8a8a'); rrect(660, 380, 100, 140, 20, '#d8e8f0'); line(710, 520, 600, 1250, 4, '#8a9aa0'); rect(120, 1300, 840, 120, WHITE); rect(120, 1420, 840, 40, '#8a9aa0'); rect(120, 1230, 240, 80, WHITE); }
function bottleTree(x, y, s, gone = 0) { push(x, y, gone * 0.3, s); ctx.globalAlpha = 1 - gone; rect(-40, -500, 80, 500, '#4a3a2a'); const br = [[-0, -500, -300, -800], [0, -500, 280, -820], [0, -420, -200, -620], [0, -440, 220, -640], [0, -500, 0, -900]]; br.forEach(([a, b, c, d]) => line(a, b, c, d, 24, '#4a3a2a')); br.forEach(([a, b, c, d], i) => { for (let k = 1; k <= 3; k++) { const bx = a + (c - a) * k / 3.4, by = b + (d - b) * k / 3.4; line(bx, by, bx, by + 50, 3, '#8a8a8a'); push(bx, by + 50 + Math.sin(T * 2 + i + k) * 3, Math.sin(T * 2 + k) * 0.1); rrect(-14, 0, 28, 60, 8, ['#3a8a5a', '#3a6aa8', '#a8583a'][(i + k) % 3]); rect(-6, -12, 12, 14, '#5a5a5a'); pop(); } }); ctx.globalAlpha = 1; pop(); }
function spirit(x, y, s, a = 1) { ctx.globalAlpha = a * (0.55 + 0.2 * Math.sin(T * 3 + x)); push(x, y + Math.sin(T * 2 + x) * 10, 0, s); circ(0, -230, 60, '#d8f0ff'); poly([-70, -170, 70, -170, 90, 0, -90, 0], '#d8f0ff'); pop(); ctx.globalAlpha = 1; }
function tunnel(k) { bg('#1a1410', '#0a0806'); ctx.fillStyle = '#2a1e16'; for (let i = 0; i < 5; i++) { const r = 900 - i * 160; ctx.globalAlpha = 0.5; ell(540, 1000, r * 0.6, r, 0, shade('#3a2a1e', -i * 0.1)); } ctx.globalAlpha = 1; ell(540, 1000, 160, 270, 0, '#000000'); }
function frame2(x, y, s, who, fo, ribbon = 0) { push(x, y, 0, s); rect(-170, -220, 340, 440, '#6a4a2a'); rect(-145, -195, 290, 390, '#c8b8a0'); ctx.save(); ctx.beginPath(); ctx.rect(-145, -195, 290, 390); ctx.clip(); person({ ...who, x: 0, y: who.h * 0.7, h: who.h > 600 ? 560 : 480, noArms: true, faceExtra: fo }); ctx.restore(); if (ribbon) poly([90, -220, 170, -220, 170, -140], '#0a0a0a'); pop(); }
function stamp(x, y, txt, t0, c = BLOOD, w = 640) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -90, w, 180); ctx.fillStyle = c; ctx.font = '800 88px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 32); ctx.globalAlpha = 1; pop(); }
function flash(t0, c = '#fff4d0') { if (T > t0 && T < t0 + 0.15) { ctx.globalAlpha = 0.6; rect(-200, -200, W + 400, H + 400, c); ctx.globalAlpha = 1; } if (T > t0) ev('hit', t0); }
function vignette(a = 0.6) { const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function sepia(a) { ctx.globalAlpha = a; rect(-200, -200, W + 400, H + 400, '#a8783a'); ctx.globalAlpha = 1; }
function qmark(x, y, s, t0) { if (T < t0) return; push(x, y + Math.sin(T * 3 + x) * 10, 0, s * spring(T - t0)); ctx.fillStyle = PAPER; ctx.font = '800 220px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 80); pop(); ev('pop', t0); }
function card(n, year, t0) { bg('#060a12', '#1a2a24'); stars(50); moon(540, 520, 130); forest(1500, '#0e1a14', 9, 1.1); rect(0, 1500, W, 420, '#0a120e'); talisman(540, 1000, 1.4, 1); sign(160, 1180, 760, 230, 'SEASON ' + n, t0, { size: 120 }); sign(330, 1460, 420, 120, year, t0 + 0.3, { size: 64, color: BLOOD }); }
function nightTown(tint = 1) { bg('#0a1020', '#1e2a3a'); stars(30); moon(860, 470, 70); forest(1150, '#101c16', 9, 0.9); rect(0, 1150, W, 770, '#1a2420'); house(220, 1250, 0.9); house(860, 1250, 0.9, 1, '#5a6a5a'); }
const P1 = (o, x, y, extra = {}) => person({ ...o, x, y, ...extra });
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — the road that loops
  shot(0.0, (lt, d) => { cam(lt, d); bg('#6a8aa8', '#a8b8a8'); forest(820, '#2a4a32', 9, 1.1); rect(0, 800, W, 1120, '#3a5a32'); loopRoad(); const tb = at(0, 'back');
    sign(100, 160, 880, 140, 'EVERY ROAD...', 0.4, { size: 80 }); if (T > tb) sign(120, 1650, 840, 140, '...LEADS BACK HERE', tb, { size: 66, color: BLOOD }); });
  // 1 — the creatures
  shot(S(1), (lt, d) => { cam(lt, d, 0.12); const k = ph(S(1), at(1, 'smiling')); bg(k < 1 ? '#3a2a3a' : NIGHT, '#1a2a24'); ctx.globalAlpha = 1 - k; circ(540, 1150 + 400 * k, 200, '#f28a4a'); ctx.globalAlpha = 1; stars(40 * k); forest(1350, '#0a140e', 9, 1.3); rect(0, 1350, W, 570, '#0a120e');
    if (T > at(1, 'smiling')) { const e = ph(at(1, 'smiling'), at(1, 'smiling') + 1.2); [[CH.creature, 300], [CH.creature2, 780]].forEach(([o, x], i) => P1(o, x, 1780, { view: 'front', h: 800 * (0.7 + 0.3 * e), armA: { x: x - 140, y: 1300 }, armB: { x: x + 140, y: 1300 }, faceExtra: creepy({ lookX: i ? -0.5 : 0.5 }) })); vignette(0.7); }
    sign(80, 160, 920, 140, 'WHEN THE SUN GOES DOWN', S(1) + 0.1, { size: 56 }); if (T > at(1, 'hunt')) sign(260, 330, 560, 120, 'THEY HUNT', at(1, 'hunt'), { size: 70, color: BLOOD }); });
  // 2 — title
  shot(S(2), (lt, d) => { cam(lt, d, 0.12); bg('#04060c', '#141c1a'); stars(60); moon(540, 500, 110); forest(1500, '#0a120e', 9, 1.2); rect(0, 1500, W, 420, '#060a08'); for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.7 + 0.3 * Math.sin(T * 5 + i); circ(150 + i * 260, 1350, 10, '#f2e8c8'); circ(180 + i * 260, 1350, 10, '#f2e8c8'); } ctx.globalAlpha = 1; sign(240, 820, 600, 260, 'FROM', S(2) + 0.2, { size: 170, color: BLOOD }); });
  shot(S(3), (lt, d) => { card(1, '2022', S(3) + 0.1); });
  // 4 — Matthews family trapped
  shot(S(4), (lt, d) => { cam(lt, d); bg('#8aa0b0', '#b0b8a8'); forest(1000, '#2a4a32', 9, 1); rect(0, 1000, W, 920, '#4a5a3a'); house(160, 1180, 0.8); house(920, 1180, 0.8, 0, '#5a6a5a'); push(540, 1180, 0, 1); rrect(-280, -300, 560, 260, 40, '#e8e0c8'); rect(-280, -140, 560, 30, '#8a6a4a'); for (const wx of [-180, 180]) circ(wx, -40, 50, '#1a1a1a'); rect(-220, -260, 140, 80, '#3a4a5a'); pop();
    [[CH.jim, 200], [CH.tabitha, 420], [CH.julie, 640], [CH.ethan, 860]].forEach(([o, x], i) => P1(o, x, 1780, { view: 'front', armA: { x: x - 100, y: 1480 + i * 20 }, armB: { x: x + 100, y: 1480 + i * 20 }, faceExtra: face({ brow: 0.8, mouth: i % 2 ? 'gasp' : 'worry', eyeW: 0.16, hairC: o.hairC }) }));
    sign(80, 160, 920, 140, 'THE MATTHEWS FAMILY', S(4) + 0.1, { size: 64 }); sign(240, 330, 600, 120, 'TRAPPED', at(4, 'trapped'), { size: 74, color: BLOOD }); });
  // 5 — talismans
  shot(S(5), (lt, d) => { cam(lt, d); nightTown(); const tt = at(5, 'talismans'); push(540, 1350, 0, 1.5); rect(-200, -400, 400, 400, '#5a4a3a'); poly([-240, -400, 240, -400, 0, -600], '#3a2e24'); rect(-80, -260, 160, 260, '#2a1e18'); pop(); if (T > tt) talisman(540, 840, 0.9 * spring(T - tt), 1);
    if (T > at(5, 'prevent')) { P1(CH.creature, 900, 1800, { view: 'side', face: -1, h: 760, lean: -0.15, armA: { x: 760, y: 1400 }, armB: { x: 780, y: 1440 }, faceExtra: creepy({ mouth: 'worry', brow: 0.8 }) }); line(700, 1300, 780, 1500, 10, '#a8d8e8'); }
    sign(80, 160, 920, 140, 'TALISMANS', tt - 0.2, { size: 86 }); if (T > at(5, 'prevent')) sign(100, 330, 880, 120, 'KEEP THE MONSTERS OUT', at(5, 'prevent'), { size: 54, color: GREEN }); });
  // 6 — Boyd & Tabitha tunnels
  shot(S(6), (lt, d) => { cam(lt, d); const tt = at(6, 'Tabitha');
    if (T < tt) { bg('#1a2a20', '#0e1a12'); forest(900, '#1e3424', 9, 1.2); forest(1400, '#142a1a', 7, 1.4); rect(0, 1400, W, 520, '#0e1a12'); P1(CH.boyd, 540, 1780, { view: 'front', armA: { x: 700, y: 1360 }, armB: { x: 400, y: 1480 }, faceExtra: face({ brow: -0.4, lid: 0.3, mouth: 'flat', iris: '#3a2a1a', hairC: '#3a3632' }) }); ctx.globalAlpha = 0.25; poly([700, 1360, 1080, 1100, 1080, 1500], '#f2e8a8'); ctx.globalAlpha = 1;
      sign(80, 160, 920, 140, 'SHERIFF BOYD', S(6) + 0.1, { size: 80 }); sign(160, 330, 760, 120, 'SEARCHES THE FOREST', at(6, 'searches'), { size: 50 }); }
    else { tunnel(); for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.85; push(260 + i * 280, 1500, 0, 1); ell(0, 0, 160, 50, 0, '#3a3240'); circ(-150, -20, 50, '#e8dcd0'); line(-170, -10, -130, -10, 4, '#2a2a2a'); pop(); ctx.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) { const q = (T * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = '#c8d8e8'; ctx.font = '800 50px Montserrat'; ctx.fillText('z', 150 + i * 280 + q * 40, 1400 - q * 200); } ctx.globalAlpha = 1;
      P1(CH.tabitha, 540, 1850, { view: 'front', h: 600, armA: { x: 400, y: 1600 }, armB: { x: 680, y: 1560 }, faceExtra: face({ brow: 0.9, mouth: 'gasp', eyeW: 0.17, hairC: '#4a2e1e' }) });
      sign(80, 160, 920, 140, 'UNDERGROUND TUNNELS', tt, { size: 62 }); sign(100, 330, 880, 120, 'WHERE THE MONSTERS SLEEP', at(6, 'monsters'), { size: 50, color: BLOOD }); } });
  // 7 — radio tower
  shot(S(7), (lt, d) => { cam(lt, d); bg('#3a4a6a', '#6a6a7a'); forest(1350, '#1e3424', 9, 1); rect(0, 1350, W, 570, '#2a3a2a'); radioTower(700, 1400, 1.1); waves(700, 520);
    P1(CH.jim, 300, 1780, { view: 'front', armA: { x: 180, y: 1500 }, armB: { x: 440, y: 1300 }, faceExtra: face({ brow: 0.3, mouth: 'grin', lookX: 1, lookY: -1, hairC: '#6a4a30' }) });
    sign(80, 160, 920, 140, 'JIM BUILDS A RADIO TOWER', S(7) + 0.1, { size: 56 }); });
  // 8 — the warning voice
  shot(S(8), (lt, d) => { cam(lt, d, 0.12); bg('#1a1a24', '#2a2430'); push(540, 820, 0, 1.2); rrect(-240, -140, 480, 280, 20, '#5a4a3a'); circ(-120, 0, 80, '#2a2420'); for (let i = 0; i < 4; i++) line(-190, -80 + i * 50, -50, -80 + i * 50, 5, '#4a3a30'); circ(100, -40, 30, '#d8a838'); circ(180, -40, 30, '#d8a838'); rect(40, 50, 180, 50, '#f2c46a'); pop(); waves(540, 820, 1, '#c83a4a');
    P1(CH.jim, 540, 1840, { view: 'front', h: 760, armA: { x: 400, y: 1500 }, armB: { x: 680, y: 1500 }, faceExtra: face({ brow: 0.9, mouth: 'gasp', eyeW: 0.18, eyeH: 0.2, sweat: 1, hairC: '#6a4a30' }) });
    sign(100, 160, 880, 140, 'A VOICE WARNS HIM', S(8) + 0.1, { size: 66, color: BLOOD }); if (T > at(8, 'digging')) sign(60, 1100, 960, 160, "SHE SHOULDN'T DIG\nUNDER THE HOUSE", at(8, 'digging'), { size: 52 }); });
  shot(S(9), (lt, d) => { card(2, '2023', S(9) + 0.1); });
  // 10 — the bus
  shot(S(10), (lt, d) => { cam(lt, d); bg('#8aa0b0', '#b0b8a8'); forest(1000, '#2a4a32', 9, 1); rect(0, 1000, W, 920, '#4a5a3a'); rect(0, 1150, W, 240, '#4a4a4e'); const x = 1300 - 760 * eOut(ph(S(10), S(10) + 1.6)); busV(x, 1380, 1);
    if (T > at(10, 'bringing')) [[CH.bus, 220], [CH.henry, 470], [{ ...CH.tabitha, hairC: '#2a1a12', top: '#8a6a3a', seed: 820 }, 720]].forEach(([o, x], i) => P1(o, x, 1820, { view: 'front', h: 620, armA: { x: x - 80, y: 1560 }, armB: { x: x + 80, y: 1560 }, faceExtra: face({ brow: 0.7, mouth: 'gasp', hairC: o.hairC }) }));
    sign(80, 160, 920, 140, 'A BUSLOAD OF NEW ARRIVALS', S(10) + 0.2, { size: 54 }); });
  // 11 — something worse
  shot(S(11), (lt, d) => { cam(lt, d, 0.12); bg('#0a0a12', '#1a1420'); vignette(0.8); P1(CH.boyd, 540, 1800, { view: 'front', h: 860, armA: { x: 400, y: 1500 }, armB: { x: 680, y: 1500 }, faceExtra: face({ brow: 0.8, lid: 0.1, mouth: 'worry', eyeW: 0.16, iris: '#3a2a1a', sweat: 1 }) }); qmark(220, 700, 1, at(11, 'something')); qmark(860, 600, 0.8, at(11, 'dangerous'));
    sign(80, 160, 920, 160, 'SOMETHING WORSE\nTHAN THE MONSTERS', at(11, 'something'), { size: 58, color: BLOOD }); });
  // 12 — the music box
  shot(S(12), (lt, d) => { cam(lt, d, 0.1); bg('#2a1420', '#140a12'); vignette(0.6); musicBox(540, 1050, 1.6, ph(S(12) + 0.4, S(12) + 1), T > at(12, 'curse')); if (T > at(12, 'dreams')) for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.6; push(200 + i * 340, 1450 + Math.sin(T * 2 + i) * 20); ell(0, 0, 120, 60, 0, '#5a3a6a'); circ(-60, -30, 50, '#5a3a6a'); circ(40, -50, 60, '#5a3a6a'); pop(); ctx.globalAlpha = 1; }
    sign(80, 160, 920, 140, 'A CURSED MUSIC BOX', S(12) + 0.1, { size: 64 }); if (T > at(12, 'dreams')) sign(80, 1650, 920, 140, 'DREAMS BECOME WEAPONS', at(12, 'dreams'), { size: 54, color: BLOOD }); });
  // 13 — Boyd destroys it
  shot(S(13), (lt, d) => { cam(lt, d); const tb = S(13) + 1.4; bg('#2a2a34', '#3a3440'); P1(CH.boyd, 320, 1780, { view: 'side', face: 1, armA: { x: 520, y: 1200, hand: 'fist' }, armB: { x: 460, y: 1300, hand: 'fist' }, faceExtra: face({ brow: -0.9, lid: 0.2, mouth: 'shout', iris: '#3a2a1a' }) });
    if (T < tb) musicBox(700, 1500, 0.9, 1, 1); else { flash(tb); for (let i = 0; i < 8; i++) { const k = ph(tb, tb + 0.8); push(700 + Math.cos(i) * 300 * k, 1500 + Math.sin(i * 1.7) * 200 * k - 200 * k, i * k * 3); rect(-30, -20, 60, 40, i % 2 ? '#6a3a4a' : '#d8a838'); pop(); } }
    sign(80, 160, 920, 140, 'BOYD DESTROYS IT', tb - 0.3, { size: 70, color: GREEN }); if (T > at(13, 'saving')) sign(140, 330, 800, 120, 'RESIDENTS SAVED', at(13, 'saving'), { size: 60 }); });
  // 14 — lighthouse, Boy in White
  shot(S(14), (lt, d) => { cam(lt, d); bg('#1a2a3a', '#3a4a5a'); stars(30); rect(0, 1500, W, 420, '#2a3a4a'); lighthouse(300, 1500, 1.1); const tp = at(14, 'pushes');
    P1(CH.boy, 700, 1800, { view: 'side', face: -1, armA: { x: 580, y: 1560 }, armB: { x: 600, y: 1580 }, faceExtra: face({ brow: 0, mouth: 'flat', lid: 0.3, iris: '#6a8aa8', hairC: '#e8d8a8' }) }); ctx.globalAlpha = 0.25; circ(700, 1560, 220, '#ffffff'); ctx.globalAlpha = 1;
    P1(CH.tabitha, 420 - 300 * ph(tp, tp + 0.6), 1800, { view: 'side', face: 1, lean: -0.4 * ph(tp, tp + 0.4), armA: { x: 520, y: 1500 }, armB: { x: 500, y: 1520 }, faceExtra: face({ brow: 0.9, mouth: 'gasp', eyeW: 0.17, hairC: '#4a2e1e' }) }); if (T > tp + 0.3) { flash(tp + 0.3, '#ffffff'); for (let i = 0; i < 6; i++) { const k = ph(tp + 0.3, tp + 1); push(160 - 200 * k + i * 20, 1400 + i * 40 - 100 * k, i); poly([0, 0, 40, 10, 10, 50], '#c8e8f8'); pop(); } }
    sign(80, 160, 920, 140, 'THE LIGHTHOUSE', S(14) + 0.3, { size: 76 }); if (T > at(14, 'Boy')) sign(100, 330, 880, 120, 'THE BOY IN WHITE', at(14, 'Boy'), { size: 60 }); });
  // 15 — hospital: escape is possible
  shot(S(15), (lt, d) => { cam(lt, d); hospital();
    push(260, 1250, 0, 1); circ(0, 0, 70, '#f0d4c0'); ctx.fillStyle = '#4a2e1e'; ctx.beginPath(); ctx.arc(0, -10, 74, Math.PI * 0.9, Math.PI * 2.1); ctx.fill(); face({ brow: 0.6, mouth: 'gasp', eyeW: 0.16, hairC: '#4a2e1e' })(0, 0, 70, 'front', 1); pop(); rect(330, 1260, 560, 80, '#a8c8d8');
    sign(80, 160, 920, 140, 'SHE WAKES UP OUTSIDE', S(15) + 0.1, { size: 62 }); stamp(540, 820, 'ESCAPE IS POSSIBLE', at(15, 'escape'), GREEN, 900); });
  shot(S(16), (lt, d) => { card(3, '2024', S(16) + 0.1); });
  // 17 — Henry, trapped again
  shot(S(17), (lt, d) => { cam(lt, d); const tt = at(17, 'trapped');
    if (T < tt) { bg('#c8d8e0', '#a8b8b0'); rect(0, 1400, W, 520, '#7a8a6a'); house(540, 1400, 1.2, 0, '#8a7a6a');
      P1(CH.tabitha, 300, 1780, { view: 'side', face: 1, armA: { x: 420, y: 1460 }, armB: { x: 400, y: 1480 }, faceExtra: face({ brow: 0.3, mouth: 'soft', hairC: '#4a2e1e' }) }); P1(CH.henry, 780, 1780, { view: 'side', face: -1, armA: { x: 660, y: 1460 }, armB: { x: 680, y: 1480 }, faceExtra: face({ brow: 0.4, mouth: 'worry', lid: 0.3, hairC: '#d8d8d8' }) });
      sign(80, 160, 920, 140, "HENRY — VICTOR'S DAD", at(17, 'Victor'), { size: 58 }); }
    else { nightTown(); loopRoad(); P1(CH.tabitha, 540, 1820, { view: 'front', h: 700, armA: { x: 400, y: 1300 }, armB: { x: 680, y: 1300 }, faceExtra: face({ brow: 0.9, mouth: 'shout', eyeW: 0.17, tear: 1, hairC: '#4a2e1e' }) }); sign(140, 160, 800, 140, 'TRAPPED AGAIN', tt, { size: 80, color: BLOOD }); } });
  // 18 — Fatima, rebirth of Smiley
  shot(S(18), (lt, d) => { cam(lt, d, 0.1); const ts = at(18, 'Smiley');
    if (T < ts) { bg('#3a2a2a', '#2a1a1e'); P1(CH.fatima, 540, 1800, { view: 'front', h: 860, armA: { x: 480, y: 1380 }, armB: { x: 600, y: 1380 }, faceExtra: face({ brow: 0.8, mouth: 'worry', eyeW: 0.16, sweat: 1, hairC: '#1e1612' }) }); ell(540, 1360, 120, 100, 0, '#c86a3a'); ctx.globalAlpha = 0.3 + 0.2 * Math.sin(T * 5); circ(540, 1360, 90, '#8a3aa8'); ctx.globalAlpha = 1;
      sign(80, 160, 920, 140, 'FATIMA', S(18) + 0.2, { size: 86 }); sign(80, 330, 920, 120, 'A DISTURBING PREGNANCY', at(18, 'disturbing'), { size: 54, color: BLOOD }); }
    else { bg('#0a0a12', '#1a1420'); vignette(0.7); const k = ph(ts, ts + 1); ctx.globalAlpha = 1 - k; ell(540, 1300, 200, 280, 0, '#c8b8a8'); ctx.globalAlpha = 1; P1({ ...CH.creature, top: '#4a3a3a', hairC: '#2a2420' }, 540, 1800, { view: 'front', h: 600 + 300 * k, armA: { x: 380, y: 1300 }, armB: { x: 700, y: 1300 }, faceExtra: creepy({ eyeW: 0.19 }) }); for (let i = 0; i < 8; i++) { ctx.globalAlpha = 1 - k; line(540, 1300, 540 + Math.cos(i * 0.8) * 400 * k, 1300 + Math.sin(i * 0.8) * 400 * k, 6, '#f2e8a8'); } ctx.globalAlpha = 1;
      sign(80, 160, 920, 140, 'SMILEY IS REBORN', ts, { size: 70, color: BLOOD }); } });
  // 19 — revelation: Jade & Tabitha
  shot(S(19), (lt, d) => { cam(lt, d, 0.12); bg('#0e0a1a', '#2a1a3a'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + T * 0.2; line(540, 960, 540 + Math.cos(a) * 1400, 960 + Math.sin(a) * 1400, 40, 'rgba(200,170,255,0.06)'); }
    P1(CH.jade, 320, 1780, { view: 'front', armA: { x: 200, y: 1500 }, armB: { x: 440, y: 1300 }, faceExtra: face({ brow: 0.8, mouth: 'gasp', eyeW: 0.17, hairC: '#1a1414', iris: '#3a2a1a' }) }); P1(CH.tabitha, 760, 1780, { view: 'front', armA: { x: 640, y: 1300 }, armB: { x: 880, y: 1500 }, faceExtra: face({ brow: 0.8, mouth: 'gasp', eyeW: 0.17, hairC: '#4a2e1e' }) });
    sign(60, 160, 960, 160, 'THE BIGGEST\nREVELATION', S(19) + 0.1, { size: 74, color: BLOOD }); });
  // 20 — the monsters were humans; sacrifice for immortality
  shot(S(20), (lt, d) => { cam(lt, d); const ti = at(20, 'immortality'); bg('#3a2a1e', '#1a120e'); sepia(0.15);
    const k = ph(S(20) + 0.6, S(20) + 2); [[CH.creature, 300], [CH.creature2, 780]].forEach(([o, x], i) => P1(o, x, 1780, { view: 'front', armA: { x: x - 120, y: 1500 }, armB: { x: x + 120, y: 1500 }, faceExtra: k < 0.5 ? face({ mouth: 'soft', hairC: o.hairC }) : creepy({ lookX: i ? -0.5 : 0.5 }) }));
    if (T > at(20, 'sacrificed')) for (let i = 0; i < 4; i++) spirit(180 + i * 240, 1000, 0.8, ph(at(20, 'sacrificed') + i * 0.2, at(20, 'sacrificed') + i * 0.2 + 0.6));
    sign(60, 160, 960, 160, 'THE MONSTERS WERE\nONCE HUMAN', S(20) + 0.2, { size: 58 }); if (T > ti) sign(80, 1660, 920, 140, 'TRADED CHILDREN FOR IMMORTALITY', ti - 0.5, { size: 42, color: BLOOD }); });
  // 21 — reincarnations
  shot(S(21), (lt, d) => { cam(lt, d); bg('#1a1a2a', '#3a2a4a'); const tr = at(21, 'returning');
    for (let g = 0; g < 3; g++) { ctx.globalAlpha = 0.25 + g * 0.35; const y = 1100 + g * 340, s = 0.45 + g * 0.2; P1({ ...CH.jade, top: ['#6a5a3a', '#4a4a5a', '#3a3a3e'][g] }, 380, y, { view: 'front', h: 800 * s, noArms: true, faceExtra: face({ mouth: 'flat', hairC: '#1a1414', iris: '#3a2a1a' }) }); P1({ ...CH.tabitha, top: ['#6a4a3a', '#5a5a6a', '#4a6a8a'][g] }, 700, y, { view: 'front', h: 760 * s, noArms: true, faceExtra: face({ mouth: 'flat', hairC: '#4a2e1e' }) }); } ctx.globalAlpha = 1;
    sign(80, 160, 920, 140, 'REINCARNATED', at(21, 'reincarnations'), { size: 80 }); if (T > tr) sign(100, 330, 880, 120, 'BACK FOR GENERATIONS', tr, { size: 56, color: '#5a3a8a' }); });
  // 22 — Julie visits the past
  shot(S(22), (lt, d) => { cam(lt, d); bg('#2a2a4a', '#4a3a6a'); push(540, 760, T * 0.3, 1); ctx.strokeStyle = '#d8c8f8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 220, 0, 7); ctx.stroke(); for (let i = 0; i < 12; i++) line(Math.cos(i * 0.52) * 180, Math.sin(i * 0.52) * 180, Math.cos(i * 0.52) * 210, Math.sin(i * 0.52) * 210, 8, '#d8c8f8'); pop(); push(540, 760, 0, 1); line(0, 0, Math.cos(-T * 4) * 150, Math.sin(-T * 4) * 150, 12, '#f2e8a8'); line(0, 0, Math.cos(-T) * 100, Math.sin(-T) * 100, 14, '#f2e8a8'); pop();
    P1(CH.julie, 540, 1800, { view: 'front', armA: { x: 400, y: 1460 }, armB: { x: 680, y: 1460 }, faceExtra: face({ brow: 0.5, mouth: 'gasp', glow: [0, 0, '#d8c8f8'], hairC: '#b08a50' }) });
    sign(80, 160, 920, 140, 'JULIE TRAVELS', S(22) + 0.1, { size: 76 }); sign(160, 1100, 760, 120, 'INTO THE PAST', at(22, 'past') - 0.3, { size: 60, color: '#5a3a8a' }); });
  // 23 — Man in Yellow kills Jim
  shot(S(23), (lt, d) => { cam(lt, d, 0.1); const tk = at(23, 'killing');
    if (T < tk) { bg('#1a1610', '#3a2e10'); vignette(0.7); P1(CH.yellow, 540, 1820, { view: 'front', h: 960, armA: { x: 380, y: 1400 }, armB: { x: 700, y: 1400 }, faceExtra: face({ mouth: 'smirk', lid: 0.35, lidTilt: -0.4, brow: -0.6, eyeGlow: '#f2d838' }) }); ctx.globalAlpha = 0.18; circ(540, 1200, 500, YEL); ctx.globalAlpha = 1;
      sign(80, 160, 920, 140, 'THE MAN IN YELLOW', at(23, 'Man'), { size: 66, color: '#8a6a10' }); }
    else { bg('#1a1418', '#2a1e22'); frame2(540, 950, 1.4, CH.jim, face({ mouth: 'grin', hairC: '#6a4a30' }), 1); redX(540, 950, 300, tk + 0.2); ev('hit', tk + 0.2); P1(CH.julie, 540, 2150, { view: 'front', h: 900, noArms: true, faceExtra: face({ brow: 0.9, mouth: 'shout', tear: 1, hairC: '#b08a50' }) });
      sign(80, 160, 920, 140, 'JIM IS KILLED', tk, { size: 80, color: BLOOD }); } });
  shot(S(24), (lt, d) => { card(4, '2026', S(24) + 0.1); });
  // 25 — Sophia infiltrates
  shot(S(25), (lt, d) => { cam(lt, d); nightTown(); const tm = at(25, 'manipulating');
    P1(CH.sophia, 540, 1800, { view: 'front', h: 820, armA: { x: 400, y: 1480 }, armB: { x: 680, y: 1480 }, faceExtra: face({ mouth: 'soft', lid: 0.25, hairC: '#8a3a22', iris: '#5a7a5a' }) });
    const yk = ph(at(25, 'identity'), at(25, 'identity') + 0.8); ctx.globalAlpha = 0.45 * yk * (0.6 + 0.4 * Math.sin(T * 4)); silhouette(560, 1820, 1.25, 1, YEL); ctx.globalAlpha = 1;
    sign(80, 160, 920, 140, 'HE BECOMES "SOPHIA"', at(25, 'Sophia') - 0.6, { size: 62, color: '#8a6a10' }); if (T > tm) sign(80, 330, 920, 120, 'SABOTAGING THEIR ESCAPE', tm, { size: 52, color: BLOOD }); });
  // 26 — bottle tree, remains of the children
  shot(S(26), (lt, d) => { cam(lt, d); bg('#6a7a8a', '#8a8a7a'); rect(0, 1350, W, 570, '#4a5a3a'); bottleTree(540, 1350, 1);
    if (T > at(26, 'remains')) { ctx.globalAlpha = 0.4 + 0.2 * Math.sin(T * 3); ell(540, 1520, 300, 80, 0, '#d8f0ff'); ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) spirit(340 + i * 200, 1600, 0.6, ph(at(26, 'remains') + i * 0.3, at(26, 'remains') + i * 0.3 + 0.8)); }
    P1(CH.jade, 160, 1820, { view: 'side', face: 1, h: 640, armA: { x: 260, y: 1560 }, armB: { x: 240, y: 1580 }, faceExtra: face({ brow: 0.7, mouth: 'worry', hairC: '#1a1414', iris: '#3a2a1a' }) }); P1(CH.tabitha, 920, 1820, { view: 'side', face: -1, h: 620, armA: { x: 820, y: 1560 }, armB: { x: 840, y: 1580 }, faceExtra: face({ brow: 0.7, mouth: 'worry', hairC: '#4a2e1e' }) });
    sign(80, 160, 920, 140, 'THE BOTTLE TREE', S(26) + 0.3, { size: 76 }); if (T > at(26, 'key')) sign(100, 330, 880, 120, 'KEY TO BREAKING THE CYCLE?', at(26, 'key'), { size: 46, color: '#5a3a8a' }); });
  // 27 — removing the tree, darkness at day
  shot(S(27), (lt, d) => { cam(lt, d, 0.1); const tr = S(27) + 1.2, td = at(27, 'darkness'), dk = ph(at(27, 'catastrophic'), td + 0.6);
    bg(dk > 0.5 ? '#0a0a10' : '#6a7a8a', '#3a3a3a'); circ(800, 400, 110, '#f2e8a8'); circ(800 - 220 * (1 - dk), 400, 112, '#0a0a10'); rect(0, 1350, W, 570, dk > 0.5 ? '#1a2018' : '#4a5a3a'); bottleTree(540, 1350, 1, ph(tr, tr + 0.8)); flash(tr);
    if (T > at(27, 'attack')) [[CH.creature, 220], [CH.creature2, 860]].forEach(([o, x]) => P1(o, x, 1800, { view: 'front', h: 760, armA: { x: x - 140, y: 1300 }, armB: { x: x + 140, y: 1300 }, faceExtra: creepy() }));
    sign(80, 160, 920, 140, 'THE TREE IS REMOVED', S(27) + 0.1, { size: 64 }); if (T > at(27, 'attack')) sign(60, 330, 960, 120, 'MONSTERS ATTACK BY DAY', at(27, 'attack'), { size: 52, color: BLOOD }); });
  // 28 — Fatima transforms
  shot(S(28), (lt, d) => { cam(lt, d); bg('#141418', '#2a2430'); const k = ph(S(28) + 0.3, S(28) + 1.8);
    P1({ ...CH.fatima, skin: k > 0.5 ? '#c8c0c0' : '#b88a66' }, 540, 1800, { view: 'front', h: 860, armA: { x: 380, y: 1500 }, armB: { x: 700, y: 1300 }, faceExtra: face({ brow: 0.4, mouth: k > 0.5 ? 'grin' : 'gasp', eyeGlow: k > 0.5 ? '#f2e8a8' : 0, hairC: '#1e1612', tear: T > at(28, 'humanity') }) });
    ctx.globalAlpha = 0.4 * Math.sin(Math.PI * k); circ(540, 1300, 400, '#8a3aa8'); ctx.globalAlpha = 1;
    sign(80, 160, 920, 140, 'FATIMA TRANSFORMS', S(28) + 0.1, { size: 66, color: BLOOD }); if (T > at(28, 'humanity')) sign(60, 330, 960, 120, '...BUT STILL HELPS THEM', at(28, 'humanity'), { size: 54, color: GREEN }); });
  // 29 — Sophia steals the talismans
  shot(S(29), (lt, d) => { cam(lt, d); nightTown(); const ts = at(29, 'steals'); P1(CH.sophia, 760, 1800, { view: 'side', face: 1, armA: { x: 860, y: 1500 }, armB: { x: 640, y: 1520 }, faceExtra: face({ mouth: 'smirk', lid: 0.35, lidTilt: -0.4, brow: -0.6, hairC: '#8a3a22', eyeGlow: '#f2d838' }) });
    for (let i = 0; i < 4; i++) { const k = ph(ts + i * 0.2, ts + i * 0.2 + 0.7); talisman(180 + i * 160 + (880 - 180 - i * 160) * eIO(k), 1000 + 480 * eIO(k), 0.5 * (1 - 0.4 * k), 0); }
    sign(80, 160, 920, 140, 'SOPHIA STEALS THE TALISMANS', ts - 0.3, { size: 48, color: '#8a6a10' }); if (T > at(29, 'vulnerable')) stamp(540, 800, 'DEFENSELESS', at(29, 'vulnerable')); });
  // 30 — Boy in White vs Sophia
  shot(S(30), (lt, d) => { cam(lt, d, 0.12); bg('#0a0a12', '#2a1e14'); ctx.globalAlpha = 0.25; circ(260, 1300, 400, '#ffffff'); circ(820, 1300, 400, YEL); ctx.globalAlpha = 1;
    P1(CH.boy, 280, 1800, { view: 'side', face: 1, h: 560, armA: { x: 400, y: 1560 }, armB: { x: 380, y: 1580 }, faceExtra: face({ brow: -0.6, mouth: 'flat', lid: 0.3, iris: '#6a8aa8', hairC: '#e8d8a8' }) });
    P1(CH.sophia, 800, 1800, { view: 'side', face: -1, armA: { x: 680, y: 1500 }, armB: { x: 700, y: 1520 }, faceExtra: face({ brow: 0.6, mouth: 'snarl', hairC: '#8a3a22', eyeGlow: '#f2d838' }) });
    sign(80, 160, 920, 140, 'THE BOY IN WHITE', S(30) + 0.3, { size: 66 }); if (T > at(30, 'declaring')) sign(60, 900, 960, 160, '"YOU\'LL LOSE\nTHIS TIME."', at(30, 'declaring'), { size: 64, color: BLOOD }); });
  // 31 — what is it about
  shot(S(31), (lt, d) => { cam(lt, d, 0.12); bg('#04060c', '#141c1a'); stars(60); moon(540, 600, 120); forest(1500, '#0a120e', 9, 1.2); rect(0, 1500, W, 420, '#060a08'); sign(80, 1000, 920, 220, 'WHAT IS FROM\nREALLY ABOUT?', S(31) + 0.1, { size: 74 }); });
  // 32 — themes checklist
  shot(S(32), (lt, d) => { cam(lt, d); bg('#141420', '#2a2438'); const items = [['SUPERNATURAL PRISON', 'prison'], ['ANCIENT SACRIFICE', 'sacrifice'], ['IMMORTALITY', 'immortality'], ['A CYCLE TO BREAK', 'cycle']]; items.forEach(([t, w], i) => { if (T > at(32, w)) { const y = 300 + i * 310; sign(100, y, 880, 150, t, at(32, w), { size: 56, color: i === 3 ? BLOOD : '#2a2a2a' }); } });
    talisman(540, 1620, 1, 1); });
  // 33-35 — open questions
  shot(S(33), (lt, d) => { cam(lt, d); nightTown(); for (const [i, t] of [[33, 'WHO CREATED THE TOWN?'], [34, 'CAN THE CHILDREN BE SAVED?'], [35, 'WILL ANYONE ESCAPE?']]) { if (T > S(i)) sign(60, 160 + (i - 33) * 190, 960, 150, t, S(i), { size: 50, color: i === 34 ? '#5a3a8a' : '#2a2a2a' }); }
    if (T > S(34)) for (let i = 0; i < 3; i++) spirit(300 + i * 240, 1700, 0.6, ph(S(34), S(34) + 1)); qmark(540, 1200, 1.2, S(33)); });
  // 36 — unresolved
  shot(S(36), (lt, d) => { cam(lt, d, 0.1); bg('#0a0a12', '#1a1a24'); loopRoad(); stamp(540, 600, 'UNRESOLVED', S(36) + 0.4, '#5a3a8a'); });
  // 37 — season 5 final chapter
  shot(S(37), (lt, d) => { cam(lt, d, 0.08); const k = ph(S(37), S(37) + 4); bg(k > 0.5 ? '#f2b86a' : '#3a2a3a', '#2a3a2a'); circ(540, 1150 - 300 * k, 200, '#fff0c0'); forest(1300, '#1a2a1e', 9, 1.1); rect(0, 1300, W, 620, '#2a3a24'); poly([480, 1300, 600, 1300, 900, 1920, 180, 1920], '#4a4a4e'); for (let i = 0; i < 5; i++) { const y = 1340 + i * 120; rect(536, y, 8, 50, '#e8d070'); }
    sign(100, 160, 880, 180, 'SEASON 5:\nTHE FINAL CHAPTER', S(37) + 0.1, { size: 68, color: BLOOD }); if (T > at(37, 'roads')) sign(100, 420, 880, 140, 'WHERE DO THE ROADS LEAD?', at(37, 'roads') - 0.4, { size: 50 }); });
}
function silhouette(x, y, s, a = 1, c = '#0a0a0c') { ctx.globalAlpha *= a; push(x, y, 0, s); circ(0, -560, 100, c); rrect(-140, -450, 280, 450, 70, c); pop(); }
const END = 173.4;
const WIPE_AT = [S(3), S(9), S(16), S(24), S(31)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
