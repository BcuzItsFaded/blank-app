// ===== Peaky Blinders — all 6 seasons. Original character designs (no actor likenesses), no gore =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', FIRE = '#f28a32', SMOKE = '#5a5458', GOLD = '#d8a838', BLOOD = '#8a1e26';
const waist = (c) => (x, y, w, h2) => { rect(x + w * 0.25, y, w * 0.5, h2 * 0.75, c); poly([x + w * 0.4, y, x + w * 0.6, y, x + w * 0.5, y + h2 * 0.18], '#e8e4dc'); for (let i = 0; i < 3; i++) circ(x + w * 0.5, y + h2 * (0.3 + i * 0.13), 5, '#8a8a90'); };
const CH = {
  tommy: { hair: 'cap', hairC: '#3a3a40', top: '#26262c', pants: '#1e1e24', shoes: '#0e0e12', h: 800, seed: 701, skin: '#ecd4c4', detail: waist('#3a3a44') },
  arthur: { hair: 'cap', hairC: '#4a3e34', top: '#3a3028', pants: '#2a241e', shoes: '#0e0c0a', h: 830, seed: 702, skin: '#e4c2a8', detail: waist('#4a3e34') },
  john: { hair: 'cap', hairC: '#5a4a3a', top: '#4a3a2e', pants: '#2e2620', shoes: '#141010', h: 770, seed: 703, skin: '#eccaae', detail: waist('#5a4a3a') },
  polly: { hair: 'bob', hairC: '#1a1416', top: '#3a2a3a', pants: '#3a2a3a', shoes: '#141014', h: 720, seed: 704, skin: '#e8ccbc' },
  grace: { hair: 'long', hairC: '#e0c070', top: '#3a6a5a', pants: '#3a6a5a', shoes: '#1e2a26', h: 720, seed: 705, skin: '#f4dccc' },
  campbell: { hair: 'short', hairC: '#8a8a8a', top: '#2a3a2a', pants: '#1e2a1e', shoes: '#0e120e', h: 800, seed: 706, skin: '#e4c8b0', glasses: true },
  kimber: { hair: 'slick', hairC: '#3a2e26', top: '#5a4a2e', pants: '#3a3020', shoes: '#141008', h: 820, seed: 707, skin: '#e8c4a4' },
  sabini: { hair: 'slick', hairC: '#141012', top: '#e8e4dc', pants: '#d8d4cc', shoes: '#1a1a1a', h: 760, seed: 708, skin: '#d8b090' },
  alfie: { hair: 'short', hairC: '#4a3a2a', top: '#2a2a2a', pants: '#1e1e1e', shoes: '#0e0e0e', h: 800, seed: 709, skin: '#e4c4a8' },
  hughes: { hair: 'slick', hairC: '#9a9a9a', top: '#141416', pants: '#141416', shoes: '#0a0a0a', h: 820, seed: 710, skin: '#e8d0c0', detail: (x, y, w, h2) => rect(x + w * 0.4, y, w * 0.2, h2 * 0.06, PAPER) },
  luca: { hair: 'slick', hairC: '#141012', top: '#1a1a20', pants: '#141418', shoes: '#0a0a0c', h: 800, seed: 711, skin: '#d8b090', detail: waist('#2a2a30') },
  michael: { hair: 'slick', hairC: '#6a4a30', top: '#3a4a5a', pants: '#2a3440', shoes: '#0e0e12', h: 790, seed: 712, skin: '#ecd0b8', detail: waist('#4a5a6a') },
  ruby: { hair: 'long', hairC: '#5a3a26', top: '#e8b8c8', pants: '#e8b8c8', shoes: '#6a4a5a', h: 460, seed: 713, skin: '#f4dccc' },
  doctor: { hair: 'slick', hairC: '#b8b8b8', top: '#e8e8ee', pants: '#3a3a44', shoes: '#141418', h: 780, seed: 714, skin: '#e4c8b0', glasses: true },
};
// faces with facial hair
const tF = (o = {}) => face({ iris: '#5a7a9a', hairC: '#2a2420', ...o });
function stache(hx, hy, hr, view, f, big = 1, c = '#3a2e26') { const mx = view === 'side' ? hx + f * hr * 0.5 : hx, my = hy + hr * 0.36; ell(mx - hr * 0.13, my, hr * 0.15 * big, hr * 0.06 * big, 0.2, c); ell(mx + hr * 0.13, my, hr * 0.15 * big, hr * 0.06 * big, -0.2, c); }
function beard(hx, hy, hr, view, f, c = '#4a3a2a') { ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, hr * 1.02, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore(); ell(view === 'side' ? hx + f * hr * 0.5 : hx, hy + hr * 0.5, hr * 0.12, hr * 0.06, 0, '#5a2a26'); }
const withHair = (fo, extra) => (hx, hy, hr, v, f) => { face(fo)(hx, hy, hr, v, f); extra(hx, hy, hr, v, f); };
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function smoke(y, a = 0.25, c = '#8a8288') { for (let i = 0; i < 7; i++) { ctx.globalAlpha = a; ell(((T * 25 * (i % 2 ? 1 : -1) + hash(i) * W * 2) % (W + 800)) - 400, y + i * 70, 520, 80, 0, c); } ctx.globalAlpha = 1; }
function embers(n = 30) { for (let i = 0; i < n; i++) { const x = (hash(i) * W + Math.sin(T + i) * 40), y = H - ((T * (80 + hash(i + 3) * 80) + hash(i + 7) * H) % H); circ(x, y, 4 + hash(i + 2) * 4, `rgba(242,${120 + Math.floor(hash(i) * 80)},50,0.8)`); } }
function factory(y = 1400) { for (let i = 0; i < 7; i++) { const x = i * 160 - 20, h = 300 + hash(i + 50) * 400; rect(x, y - h, 150, h, '#2a2224'); if (i % 2) { rect(x + 50, y - h - 300, 44, 300, '#2a2224'); for (let k = 0; k < 4; k++) { ctx.globalAlpha = 0.35; circ(x + 72 + Math.sin(T + k) * 30, y - h - 340 - k * 90 - (T * 30) % 90, 40 + k * 20, SMOKE); } ctx.globalAlpha = 1; } for (let r = 0; r < 3; r++) rect(x + 30, y - h + 60 + r * 100, 40, 50, FIRE); } rect(0, y, W, H - y, '#1e1a1c'); }
function cobbles(y) { rect(0, y, W, H - y, '#3a3436'); for (let r = 0; r < 8; r++) for (let i = 0; i < 12; i++) ell(i * 100 + (r % 2) * 50, y + 30 + r * 60, 44, 22, 0, shade('#4a4446', (hash(r * 12 + i) - 0.5) * 0.2)); }
function card(n, year, t0) { bg('#0e0c0e', '#2a1a14'); embers(40); smoke(1300, 0.18); ctx.globalAlpha = 0.25; circ(540, 900, 520, FIRE); ctx.globalAlpha = 1; capIcon(540, 760, 2.6); sign(160, 1100, 760, 230, 'SEASON ' + n, t0, { size: 120 }); sign(330, 1380, 420, 120, year, t0 + 0.3, { size: 64, color: BLOOD }); }
function capIcon(x, y, s) { push(x, y, 0, s); ell(0, 30, 150, 34, 0, '#2a2a30'); ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.arc(0, 20, 110, Math.PI, 0); ctx.fill(); line(-90, 26, 140, 40, 6, '#4a4a52'); poly([90, 40, 160, 36, 130, 50], '#dfe6ee'); pop(); }
function gun(x, y, a, s = 1, flash = 0) { push(x, y, a, s); rrect(-20, -16, 160, 32, 8, '#2a2a30'); rrect(-30, 0, 50, 90, 12, '#4a3a2a'); if (flash > 0) { ctx.globalAlpha = flash; poly([150, 0, 240, -50, 220, 0, 260, 40], '#fff0b0'); circ(170, 0, 30, '#f2b632'); ctx.globalAlpha = 1; } pop(); }
function crate(x, y, s, open = 0) { push(x, y, 0, s); rect(-180, -140, 360, 280, '#7a5a34'); for (let i = 0; i < 3; i++) rect(-180, -140 + i * 100, 360, 12, '#5a4024'); push(0, 0); ctx.fillStyle = '#2a1a0e'; ctx.font = '800 34px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('GOVT PROPERTY', 0, 10); pop(); if (open) { for (let i = 0; i < 4; i++) { push(-120 + i * 80, -150 - 40 * open, -0.6 + i * 0.4, 0.6); gun(0, 0, -1.2, 1); pop(); } } pop(); }
function crosshair(x, y, r, c = BLOOD) { ctx.strokeStyle = c; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, 7); ctx.stroke(); line(x - r * 1.3, y, x - r * 0.6, y, 10, c); line(x + r * 0.6, y, x + r * 1.3, y, 10, c); line(x, y - r * 1.3, x, y - r * 0.6, 10, c); line(x, y + r * 0.6, x, y + r * 1.3, 10, c); }
function heart(x, y, s, c = BLOOD, broken = 0) { push(x, y, 0, s); if (!broken) poly([0, 90, -100, -10, -60, -70, 0, -34, 60, -70, 100, -10], c); else { push(-broken * 40, 0, -broken * 0.3); poly([0, 90, -100, -10, -60, -70, 0, -34, -20, 10, 10, 40], c); pop(); push(broken * 40, 0, broken * 0.3); poly([0, 90, 10, 40, -20, 10, 0, -34, 60, -70, 100, -10], c); pop(); } pop(); }
function clockTower(x, y, s) { push(x, y, 0, s); rect(-80, -700, 160, 700, '#4a4038'); poly([-100, -700, 100, -700, 0, -900], '#3a3028'); circ(0, -560, 60, PAPER); line(0, -560, 0, -600, 8, '#2a2a2a'); line(0, -560, 30, -560, 8, '#2a2a2a'); pop(); }
function bells(x, y, s) { push(x, y, Math.sin(T * 6) * 0.2, s); poly([-60, 60, -40, -40, 40, -40, 60, 60], GOLD); circ(0, 70, 14, '#8a6a20'); pop(); }
function board(x, y, w, h) { rect(x, y, w, h, '#6a4a2e'); rect(x + 14, y + 14, w - 28, h - 28, '#c8a878'); }
function pinCard(x, y, label, c = PAPER) { rect(x - 90, y - 60, 180, 120, c); circ(x, y - 50, 10, BLOOD); push(0, 0); ctx.fillStyle = '#2a1a1a'; ctx.font = '800 26px Montserrat'; ctx.textAlign = 'center'; label.split('\n').forEach((l, i) => ctx.fillText(l, x, y + i * 30)); pop(); }
function cellBars(x, y, w, h) { for (let i = 0; i <= 8; i++) line(x + i * w / 8, y, x + i * w / 8, y + h, 12, '#5a5a62'); line(x, y, x + w, y, 16, '#4a4a52'); line(x, y + h, x + w, y + h, 16, '#4a4a52'); }
function blackHand(x, y, s) { push(x, y, 0, s); rect(-160, -200, 320, 400, PAPER); rrect(-70, -60, 140, 170, 30, '#141414'); for (let i = 0; i < 4; i++) rrect(-70 + i * 36, -170, 28, 120, 14, '#141414'); rrect(60, -20, 90, 30, 15, '#141414'); pop(); }
function telegram(x, y, s, txt) { push(x, y, -0.05, s); rect(-260, -170, 520, 340, '#e8dcc0'); rect(-260, -170, 520, 60, '#c8a868'); push(0, 0); ctx.fillStyle = '#2a1a1a'; ctx.font = '800 34px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('TELEGRAM', 0, -128); ctx.font = '800 44px Montserrat'; txt.split('\n').forEach((l, i) => ctx.fillText(l, 0, -20 + i * 60)); pop(); pop(); }
function parliament(y) { rect(0, y - 500, W, 500, '#8a7a5a'); for (let i = 0; i < 14; i++) { rect(i * 80 + 10, y - 560, 40, 560, '#7a6a4a'); poly([i * 80 + 10, y - 560, i * 80 + 50, y - 560, i * 80 + 30, y - 620], '#6a5a3a'); } clockTower(900, y, 1.1); rect(0, y, W, H - y, '#4a4a4e'); }
function chart(x, y, w, h, k) { rect(x, y, w, h, '#f2ead8'); for (let i = 0; i < 5; i++) line(x, y + i * h / 5, x + w, y + i * h / 5, 3, '#c8c0b0'); const pts = [0.3, 0.25, 0.2, 0.15, 0.12, 0.1, 0.5, 0.85, 0.95]; ctx.strokeStyle = BLOOD; ctx.lineWidth = 14; ctx.beginPath(); const n = Math.max(2, Math.floor(pts.length * k)); for (let i = 0; i < n; i++) { const px = x + i * w / (pts.length - 1), py = y + pts[i] * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
function podiumBlack(x, y) { for (let i = 0; i < 3; i++) { rect(x - 380 + i * 300, 160, 160, 900, '#141414'); rect(x - 380 + i * 300 + 50, 200, 60, 60, '#c8c8c8'); } poly([x - 140, y, x + 140, y, x + 110, y + 280, x - 110, y + 280], '#2a2a2a'); }
function silhouette(x, y, s, a = 1, c = '#0a0a0c') { ctx.globalAlpha = a; push(x, y, 0, s); circ(0, -560, 100, c); rrect(-140, -450, 280, 450, 70, c); pop(); ctx.globalAlpha = 1; }
function candle(x, y, s) { push(x, y, 0, s); rect(-24, -140, 48, 140, PAPER); poly([0, -230 + Math.sin(T * 9) * 6, -18, -160, 18, -160], '#f2b632'); ctx.globalAlpha = 0.2; circ(0, -180, 120, '#f2b632'); ctx.globalAlpha = 1; pop(); }
function frame2(x, y, s, who, fo, ribbon = 0) { push(x, y, 0, s); rect(-170, -220, 340, 440, '#6a4a2a'); rect(-145, -195, 290, 390, '#c8b8a0'); ctx.save(); ctx.beginPath(); ctx.rect(-145, -195, 290, 390); ctx.clip(); person({ ...who, x: 0, y: who.h * 0.7, h: who.h > 600 ? 560 : 480, noArms: true, faceExtra: fo }); ctx.restore(); if (ribbon) { poly([90, -220, 170, -220, 170, -140], '#0a0a0a'); } pop(); }
function checklist(x, y, s, items, t0) { push(x, y, 0, s); rect(-260, -320, 520, 640, '#f2ead8'); items.forEach((it, i) => { const yy = -230 + i * 120; rect(-220, yy - 30, 50, 50, '#ffffff'); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 4; ctx.strokeRect(-220, yy - 30, 50, 50); push(0, 0); ctx.fillStyle = '#2a2a2a'; ctx.font = '800 34px Montserrat'; ctx.fillText(it, -150, yy + 8); pop(); if (T > t0 + i * 0.5) { ev('tick', t0 + i * 0.5); line(-215, yy, -195, yy + 18, 8, BLOOD); line(-195, yy + 18, -165, yy - 30, 8, BLOOD); } }); pop(); }
function horse(x, y, s, ph) { push(x, y, 0, s); const c = '#f2f0ea', d = '#d8d4cc'; for (const [lx, o] of [[-130, 0], [-90, 3.14], [120, 1.5], [160, 4.6]]) { const a = Math.sin(ph + o) * 0.5; line(lx, -160, lx + Math.sin(a) * 90, -10, 22, o > 3 ? d : c); } ell(0, -230, 220, 100, 0, c); line(160, -270, 260, -420, 70, c); ell(300, -440, 80, 46, -0.5, c); circ(300, -470, 10, '#2a2a2a'); for (let i = 0; i < 5; i++) line(200 + i * 12, -330 - i * 24, 170 + i * 12, -300 - i * 24, 14, d); line(-210, -250, -300, -120 + Math.sin(ph) * 20, 22, d); pop(); }
function stamp(x, y, txt, t0, c = BLOOD) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-320, -90, 640, 180); ctx.fillStyle = c; ctx.font = '800 96px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 34); ctx.globalAlpha = 1; pop(); }
function flash(t0) { if (T > t0 && T < t0 + 0.15) { ctx.globalAlpha = 0.6; rect(-200, -200, W + 400, H + 400, '#fff4d0'); ctx.globalAlpha = 1; } if (T > t0) ev('hit', t0); }
const P1 = (o, x, y, extra = {}) => person({ ...o, x, y, ...extra });
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — Birmingham
  shot(0.0, (lt, d) => { cam(lt, d); bg('#2a1a14', '#6a3a1e'); factory(1350); embers(30); cobbles(1350); smoke(1150, 0.2);
    P1(CH.tommy, 540, 1760, { view: 'front', h: 820 + 40 * lt, armA: { x: 420, y: 1480 }, armB: { x: 660, y: 1480 }, faceExtra: tF({ brow: -0.6, lid: 0.35, lidTilt: -0.3, mouth: 'flat' }) });
    sign(160, 160, 760, 130, 'BIRMINGHAM', 0.4, { size: 80 }); if (T > at(0, 'powerful')) sign(80, 330, 920, 180, 'MOST DANGEROUS MAN\nIN ENGLAND?', at(0, 'powerful'), { size: 58, color: BLOOD }); });
  // 1 — title
  shot(S(1), (lt, d) => { cam(lt, d, 0.1); bg('#0e0c0e', '#2a1a14'); embers(40); for (let i = 0; i < 5; i++) capIcon(140 + i * 200, 1400 + Math.sin(T * 2 + i) * 8, 1.1); sign(80, 720, 920, 300, 'PEAKY\nBLINDERS', S(1) + 0.3, { size: 140 }); });
  shot(S(2), (lt, d) => { card(1, '1919', S(2) + 0.1); });
  // 3 — Tommy returns, the family
  shot(S(3), (lt, d) => { cam(lt, d); const tf = at(3, 'criminal');
    if (T < tf) { bg('#5a5048', '#3a342e'); for (let i = 0; i < 6; i++) line(i * 200, 1300, i * 200 + 120, 1220, 6, '#2a2420'); for (let i = 0; i < 20; i++) line(i * 60, 1260 + (i % 2) * 20, i * 60 + 60, 1260 + ((i + 1) % 2) * 20, 4, '#1a1614'); rect(0, 1300, W, 620, '#4a3e34'); smoke(1100, 0.3, '#7a7068');
      P1(CH.tommy, 540, 1780, { view: 'front', h: 860, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: tF({ brow: 0.3, lid: 0.45, mouth: 'flat', soot: 4 }) }); circ(470, 1260, 22, GOLD);
      sign(260, 160, 560, 140, '1919', S(3) + 0.1, { size: 100 }); sign(100, 340, 880, 120, 'BACK FROM THE WAR', at(3, 'World'), { size: 56 }); }
    else { bg('#2a1a14', '#5a3a1e'); factory(1350); cobbles(1350);
      [[CH.polly, 180, 0.35], [CH.arthur, 420, 0.15], [CH.tommy, 660, 0], [CH.john, 900, 0.2]].forEach(([o, x, br], i) => P1(o, x, 1760, { view: 'front', armA: { x: x - 100, y: 1470 }, armB: { x: x + 100, y: 1470 }, faceExtra: o === CH.arthur ? withHair({ brow: -0.4, mouth: 'flat', hairC: '#3a2e24' }, (a, b, c, v, f) => stache(a, b, c, v, f, 1.3)) : (o === CH.polly ? face({ brow: -0.3, lid: 0.3, mouth: 'smirk', hairC: '#1a1416' }) : tF({ brow: -0.5, lid: 0.3, mouth: o === CH.john ? 'smirk' : 'flat' })) }));
      sign(80, 160, 920, 140, 'THOMAS SHELBY', at(3, 'Thomas'), { size: 78 }); sign(120, 330, 840, 120, 'THE PEAKY BLINDERS', tf, { size: 58, color: BLOOD }); } });
  // 4 — stolen guns, Campbell
  shot(S(4), (lt, d) => { cam(lt, d); const tc = at(4, 'Tommy');
    if (T < tc) { bg('#3a3028', '#2a2018'); rect(0, 1400, W, 520, '#2a2018'); crate(540, 1260, 1.6, ph(S(4) + 0.4, S(4) + 1)); sign(100, 200, 880, 140, 'STOLEN WEAPONS', S(4) + 0.3, { size: 76, color: BLOOD }); }
    else { bg('#1a2420', '#2a3a30'); P1(CH.tommy, 300, 1760, { view: 'side', face: 1, h: 760, armA: { x: 400, y: 1460 }, armB: { x: 380, y: 1480 }, faceExtra: tF({ brow: -0.5, mouth: 'flat', lid: 0.3 }) }); crosshair(300, 1120, 150 + 10 * Math.sin(T * 4));
      P1(CH.campbell, 820, 1760, { view: 'side', face: -1, h: 820, armA: { x: 680, y: 1340 }, armB: { x: 720, y: 1460 }, faceExtra: withHair({ brow: -0.8, lid: 0.3, lidTilt: -0.4, mouth: 'snarl', hairC: '#6a6a6a' }, (a, b, c, v, f) => stache(a, b, c, v, f, 1.1, '#6a6a6a')) });
      sign(80, 200, 920, 140, 'INSPECTOR CAMPBELL', tc, { size: 64, color: BLOOD }); } });
  // 5 — Grace
  shot(S(5), (lt, d) => { cam(lt, d); bg('#3a2620', '#5a3a2a'); for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.25; circ(120 + i * 170, 300, 60, '#f2c46a'); } ctx.globalAlpha = 1; rect(0, 1450, W, 470, '#3a2418'); const tl = at(5, 'love');
    P1(CH.grace, 360, 1760, { view: 'front', armA: { x: 240, y: 1460 }, armB: { x: 480, y: 1400 }, faceExtra: face({ mouth: T > tl ? 'soft' : 'flat', brow: T > tl ? 0.2 : -0.2, lookX: 1, blush: T > tl, hairC: '#c8a050', iris: '#4a7aa8' }) });
    if (T < tl) { rect(470, 1360, 60, 40, GOLD); sign(80, 160, 920, 140, 'GRACE', S(5) + 0.2, { size: 90 }); sign(100, 330, 880, 120, 'UNDERCOVER AGENT', at(5, 'undercover'), { size: 58, color: BLOOD }); }
    else { P1(CH.tommy, 760, 1760, { view: 'front', armA: { x: 640, y: 1460 }, armB: { x: 880, y: 1460 }, faceExtra: tF({ mouth: 'soft', brow: 0.1, lookX: -1 }) }); heart(560, 1040, 0.8 + 0.06 * Math.sin(T * 5)); sign(100, 160, 880, 140, 'FALLS IN LOVE', tl, { size: 80 }); sign(160, 330, 760, 110, '…WITH HER TARGET', tl + 0.4, { size: 50 }); } });
  // 6 — Billy Kimber
  shot(S(6), (lt, d) => { cam(lt, d); bg('#6a8a5a', '#3a5a2a'); for (let i = 0; i < 12; i++) line(i * 100, 1300, i * 100, 1420, 8, PAPER); line(0, 1320, W, 1320, 10, PAPER); rect(0, 1420, W, 500, '#4a6a32'); const tk = at(6, 'Kimber');
    P1(CH.kimber, 760, 1760, { view: 'side', face: -1, armA: { x: 640, y: 1400 }, armB: { x: 660, y: 1440 }, faceExtra: withHair({ brow: T > tk + 0.8 ? 0.8 : -0.5, mouth: T > tk + 0.8 ? 'gasp' : 'snarl', eyeW: 0.16 }, (a, b, c, v, f) => stache(a, b, c, v, f, 0.9, '#3a2e26')) });
    P1(CH.tommy, 300, 1760, { view: 'side', face: 1, armA: { x: 480, y: 1350, hand: 'fist' }, armB: { x: 400, y: 1460 }, faceExtra: tF({ brow: -0.7, lid: 0.25, mouth: 'flat' }) }); gun(480, 1350, 0, 0.8, T > tk + 0.8 ? clamp(1 - (T - tk - 0.8) * 4) : 0); flash(tk + 0.8); if (T > tk + 0.9) redX(760, 1100, 200, tk + 0.9);
    sign(80, 160, 920, 140, 'BILLY KIMBER', tk - 0.2, { size: 80 }); if (T > at(6, 'expanding')) sign(120, 330, 840, 120, 'THE EMPIRE GROWS', at(6, 'expanding'), { size: 58, color: '#2a6a3a' }); });
  shot(S(7), (lt, d) => { card(2, '1922', S(7) + 0.1); });
  // 8 — London: Sabini & Alfie
  shot(S(8), (lt, d) => { cam(lt, d); bg('#4a4a5a', '#2a2a3a'); clockTower(900, 1300, 1.2); for (let i = 0; i < 6; i++) rect(i * 160, 900 + hash(i) * 200, 150, 500, '#3a3a48'); smoke(1100, 0.2); cobbles(1400); const ts = at(8, 'Darby'), ta = at(8, 'Alfie');
    if (T < ts) { P1(CH.tommy, 540, 1780, { view: 'front', h: 860, armA: { x: 420, y: 1480 }, armB: { x: 660, y: 1480 }, faceExtra: tF({ brow: -0.6, mouth: 'smirk', lid: 0.3 }) }); sign(220, 160, 640, 140, 'LONDON', S(8) + 0.2, { size: 90 }); }
    else { P1(CH.sabini, 280, 1760, { view: 'front', armA: { x: 160, y: 1460 }, armB: { x: 400, y: 1400, hand: 'fist' }, faceExtra: withHair({ brow: -0.7, mouth: 'snarl', lid: 0.2, hairC: '#141012', skin: '#d8b090' }, (a, b, c, v, f) => stache(a, b, c, v, f, 0.8, '#141012')) }); sign(40, 160, 480, 140, 'DARBY SABINI', ts, { size: 44, color: BLOOD }); sign(40, 320, 480, 90, 'ENEMY', ts + 0.3, { size: 40 });
      if (T > ta) { P1(CH.alfie, 800, 1760, { view: 'front', armA: { x: 680, y: 1460 }, armB: { x: 920, y: 1460 }, faceExtra: withHair({ brow: 0.3, lid: 0.35, mouth: 'smirk', hairC: '#4a3a2a', lookX: -1 }, (a, b, c, v, f) => beard(a, b, c, v, f)) }); sign(560, 160, 480, 140, 'ALFIE SOLOMONS', ta, { size: 40 }); sign(560, 320, 480, 90, 'UNPREDICTABLE ALLY', ta + 0.3, { size: 30, color: '#2a6a3a' }); } } });
  // 9 — Campbell's assassination plot
  shot(S(9), (lt, d) => { cam(lt, d, 0.1); bg('#1a2420', '#2a3a30'); crosshair(540, 860, 220 + 20 * Math.sin(T * 3)); silhouette(540, 1060, 0.7, 0.6);
    P1(CH.campbell, 300, 1780, { view: 'side', face: 1, armA: { x: 480, y: 1300 }, armB: { x: 420, y: 1440 }, faceExtra: withHair({ brow: -0.8, lid: 0.3, lidTilt: -0.4, mouth: 'smirk', hairC: '#6a6a6a' }, (a, b, c, v, f) => stache(a, b, c, v, f, 1.1, '#6a6a6a')) });
    P1(CH.tommy, 820, 1780, { view: 'side', face: -1, armA: { x: 720, y: 1460 }, armB: { x: 740, y: 1480 }, faceExtra: tF({ brow: 0.5, mouth: 'worry', lid: 0.3, sweat: 1 }) });
    sign(100, 160, 880, 140, 'CAMPBELL RETURNS', S(9) + 0.1, { size: 70 }); sign(80, 330, 920, 120, 'FORCED TO ASSASSINATE', at(9, 'assassination'), { size: 54, color: BLOOD }); });
  // 10 — Polly kills Campbell; Tommy saved
  shot(S(10), (lt, d) => { cam(lt, d, 0.1); const tw = at(10, 'while');
    if (T < tw) { bg('#2a2a34', '#4a4a5a'); for (let i = 0; i < 8; i++) rect(i * 140, 300, 120, 1100, '#3a3a46'); rect(0, 1400, W, 520, '#2a2a30'); const tk = S(10) + 0.6;
      P1(CH.polly, 300, 1760, { view: 'side', face: 1, armA: { x: 500, y: 1300, hand: 'fist' }, armB: { x: 420, y: 1440 }, faceExtra: face({ brow: -0.8, lid: 0.25, lidTilt: -0.4, mouth: 'snarl', hairC: '#1a1416' }) }); gun(500, 1300, 0, 0.8, T > tk ? clamp(1 - (T - tk) * 4) : 0); flash(tk);
      P1(CH.campbell, 820, 1760, { view: 'side', face: -1, lean: 0.3 * ph(tk, tk + 0.3), armA: { x: 720, y: 1400 }, armB: { x: 760, y: 1460 }, faceExtra: withHair({ brow: 0.8, mouth: 'gasp', eyeW: 0.17, hairC: '#6a6a6a' }, (a, b, c, v, f) => stache(a, b, c, v, f, 1.1, '#6a6a6a')) }); if (T > tk + 0.1) redX(820, 1080, 200, tk + 0.1);
      sign(100, 160, 880, 140, 'POLLY KILLS CAMPBELL', S(10) + 0.1, { size: 62, color: BLOOD }); }
    else { bg('#5a6a4a', '#3a4a2a'); rect(0, 1400, W, 520, '#3a4a24'); P1(CH.tommy, 540, 1760, { view: 'front', sit: true, seatH: 120, armA: { x: 440, y: 1480 }, armB: { x: 640, y: 1480 }, faceExtra: tF({ brow: 0.5, lid: 0.5, mouth: 'flat', soot: 2 }) }); for (const x of [160, 920]) silhouette(x, 1760, 0.8, 0.85, '#2a2a20');
      if (T > at(10, 'discovers')) telegram(540, 800, 0.9 * spring(T - at(10, 'discovers')), 'STOP.\nHE IS PROTECTED.');
      sign(100, 160, 880, 140, 'NEARLY EXECUTED', tw, { size: 70 }); if (T > at(10, 'political')) sign(80, 1100, 920, 110, 'SAVED BY POLITICAL POWER', at(10, 'political'), { size: 50, color: '#2a6a3a' }); } });
  shot(S(11), (lt, d) => { card(3, '1924', S(11) + 0.1); });
  // 12 — wedding & Grace's death
  shot(S(12), (lt, d) => { cam(lt, d); const ta = at(12, 'assassin');
    if (T < ta) { bg('#e8dcc8', '#c8b898'); bells(380, 400, 1); bells(700, 400, 1); for (let i = 0; i < 20; i++) { const y = (T * 120 + hash(i) * H) % H; ell(hash(i + 4) * W, y, 10, 6, T + i, ['#f2b8c8', '#ffffff'][i % 2]); }
      P1(CH.tommy, 380, 1760, { view: 'front', armA: { x: 260, y: 1460 }, armB: { x: 500, y: 1440 }, faceExtra: tF({ mouth: 'soft', brow: 0.1 }) }); P1({ ...CH.grace, top: '#f6f2ea', pants: '#f6f2ea' }, 700, 1760, { view: 'front', armA: { x: 580, y: 1440 }, armB: { x: 820, y: 1460 }, faceExtra: face({ mouth: 'grin', blush: 1, hairC: '#c8a050', iris: '#4a7aa8' }) });
      sign(100, 160, 880, 140, 'TOMMY MARRIES GRACE', S(12) + 0.1, { size: 62 }); }
    else { bg('#1a1418', '#3a1e22'); flash(ta + 0.3); heart(540, 900, 1.4, BLOOD, ph(ta + 0.3, ta + 0.9)); P1(CH.tommy, 540, 1820, { view: 'front', h: 760, armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: tF({ brow: 0.9, mouth: 'shout', eyeW: 0.17, eyeH: 0.2, tear: 1 }) });
      sign(100, 160, 880, 140, 'GRACE IS KILLED', ta + 0.3, { size: 76, color: BLOOD }); sign(140, 330, 800, 110, 'A BULLET MEANT FOR TOMMY', ta + 0.6, { size: 44 }); } });
  // 13 — conspiracy
  shot(S(13), (lt, d) => { cam(lt, d); bg('#2a2420', '#1a1614'); board(80, 420, 920, 760); const cs = [[300, 600, 'RUSSIAN\nARISTOCRATS', at(13, 'Russian')], [780, 600, 'CORRUPT\nOFFICIALS', at(13, 'corrupt')], [540, 960, 'FATHER\nHUGHES', at(13, 'priest')]];
    ctx.globalAlpha = ph(at(13, 'conspiracy'), at(13, 'conspiracy') + 0.6); line(300, 600, 780, 600, 5, BLOOD); line(300, 600, 540, 960, 5, BLOOD); line(780, 600, 540, 960, 5, BLOOD); ctx.globalAlpha = 1;
    cs.forEach(([x, y, t, t0]) => { if (T > t0) { push(x, y, 0, spring(T - t0)); pinCard(0, 0, t, t.includes('HUGHES') ? '#f2c8c8' : PAPER); pop(); } });
    if (T > at(13, 'priest')) P1(CH.hughes, 820, 1800, { view: 'side', face: -1, h: 640, armA: { x: 700, y: 1520 }, armB: { x: 740, y: 1560 }, faceExtra: face({ brow: -0.8, lid: 0.35, lidTilt: -0.4, mouth: 'smirk', hairC: '#7a7a7a', iris: '#3a3a4a' }) });
    P1(CH.tommy, 260, 1800, { view: 'side', face: 1, h: 640, armA: { x: 360, y: 1560 }, armB: { x: 340, y: 1580 }, faceExtra: tF({ brow: 0.4, lid: 0.5, mouth: 'flat' }) });
    sign(100, 160, 880, 140, 'A DANGEROUS CONSPIRACY', S(13) + 0.3, { size: 58, color: BLOOD }); });
  // 14 — job done, family arrested
  shot(S(14), (lt, d) => { cam(lt, d); const tf = at(14, 'family'); bg('#3a3a42', '#2a2a30'); rect(0, 1500, W, 420, '#1e1e24');
    if (T < tf) { stamp(540, 960, 'JOB DONE', S(14) + 0.6, '#2a6a3a'); P1(CH.tommy, 540, 1800, { view: 'front', armA: { x: 420, y: 1500 }, armB: { x: 660, y: 1500 }, faceExtra: tF({ brow: -0.3, mouth: 'smirk', lid: 0.3 }) }); sign(100, 160, 880, 140, 'OPERATION COMPLETE', S(14) + 0.2, { size: 66 }); }
    else { [[CH.polly, 170], [CH.arthur, 420], [CH.john, 670], [CH.michael, 910]].forEach(([o, x]) => P1(o, x, 1760, { view: 'front', h: 700, armA: { x: x - 30, y: 1460 }, armB: { x: x + 30, y: 1460 }, faceExtra: face({ brow: 0.7, mouth: 'worry', lid: 0.2, hairC: o.hairC }) })); cellBars(40, 700, 1000, 1100);
      sign(100, 160, 880, 140, 'FAMILY ARRESTED', tf, { size: 78, color: BLOOD }); } });
  shot(S(15), (lt, d) => { card(4, '1925', S(15) + 0.1); });
  // 16 — Luca Changretta
  shot(S(16), (lt, d) => { cam(lt, d, 0.1); bg('#0e0e12', '#2a1418'); if (T < at(16, 'Luca')) { blackHand(540, 960, 1.6 * spring(T - S(16) - 0.2)); sign(100, 160, 880, 140, 'DEADLIEST ENEMY', S(16) + 0.1, { size: 72, color: BLOOD }); }
    else { ctx.globalAlpha = 0.3; circ(540, 1100, 460, BLOOD); ctx.globalAlpha = 1; P1(CH.luca, 540, 1800, { view: 'front', h: 900, armA: { x: 400, y: 1480 }, armB: { x: 680, y: 1480 }, faceExtra: withHair({ brow: -0.9, lid: 0.3, lidTilt: -0.5, mouth: 'snarl', hairC: '#141012', skin: '#d8b090', iris: '#2a1a12' }, (a, b, c, v, f) => beard(a, b, c, v, f, '#1e1814')) });
      sign(80, 160, 920, 140, 'LUCA CHANGRETTA', at(16, 'Luca'), { size: 66 }); sign(140, 330, 800, 120, 'MAFIA VENDETTA', at(16, 'revenge'), { size: 58, color: BLOOD }); } });
  // 17 — John is killed, family reunites
  shot(S(17), (lt, d) => { cam(lt, d); const tr = at(17, 'forcing');
    if (T < tr) { bg('#5a6a4a', '#3a4a2a'); rect(0, 1400, W, 520, '#3a4a24'); frame2(540, 900, 1.3, CH.john, tF({ mouth: 'smirk', lid: 0.2 }), 1); redX(540, 900, 280, S(17) + 0.6); ev('hit', S(17) + 0.6); sign(100, 1500, 880, 140, 'JOHN SHELBY IS KILLED', S(17) + 0.4, { size: 58, color: BLOOD }); }
    else { bg('#3a2a20', '#2a1a14'); rect(140, 1380, 800, 40, '#5a3a24'); candle(540, 1380, 0.8); [[CH.polly, 200], [CH.arthur, 420], [CH.tommy, 660], [CH.michael, 880]].forEach(([o, x]) => P1(o, x, 1760, { view: 'front', h: 700, armA: { x: x - 90, y: 1380 }, armB: { x: x + 90, y: 1380 }, faceExtra: face({ brow: -0.5, lid: 0.3, mouth: 'flat', hairC: o.hairC, iris: o === CH.tommy ? '#5a7a9a' : '#5a3a22' }) }));
      sign(100, 160, 880, 140, 'THE FAMILY REUNITES', tr, { size: 66 }); } });
  // 18 — Capone deal; Arthur kills Luca
  shot(S(18), (lt, d) => { cam(lt, d); const ta = at(18, 'Arthur');
    if (T < ta) { bg('#2a2a34', '#1a1a22'); telegram(540, 900, 1.2 * spring(T - S(18) - 0.3), 'SECRET DEAL\nWITH AL CAPONE'); P1(CH.tommy, 540, 1850, { view: 'front', h: 640, armA: { x: 420, y: 1600 }, armB: { x: 660, y: 1600 }, faceExtra: tF({ brow: -0.4, mouth: 'smirk', lid: 0.3 }) }); sign(80, 160, 920, 140, 'TOMMY OUTSMARTS LUCA', S(18) + 0.1, { size: 60 }); }
    else { bg('#1a1a1e', '#3a2a24'); rect(0, 1450, W, 470, '#2a2420'); const tk = ta + 0.6;
      P1(CH.arthur, 280, 1760, { view: 'side', face: 1, armA: { x: 480, y: 1300, hand: 'fist' }, armB: { x: 400, y: 1440 }, faceExtra: withHair({ brow: -0.9, lid: 0.15, mouth: 'shout', hairC: '#3a2e24' }, (a, b, c, v, f) => stache(a, b, c, v, f, 1.3)) }); gun(480, 1300, 0, 0.8, T > tk ? clamp(1 - (T - tk) * 4) : 0); flash(tk);
      P1(CH.luca, 820, 1760, { view: 'side', face: -1, lean: 0.3 * ph(tk, tk + 0.3), armA: { x: 720, y: 1420 }, armB: { x: 760, y: 1460 }, faceExtra: withHair({ brow: 0.8, mouth: 'gasp', eyeW: 0.17, hairC: '#141012', skin: '#d8b090' }, (a, b, c, v, f) => beard(a, b, c, v, f, '#1e1814')) }); if (T > tk + 0.1) redX(820, 1080, 200, tk + 0.1);
      sign(80, 160, 920, 140, 'ARTHUR KILLS LUCA', ta, { size: 66, color: BLOOD }); if (T > at(18, 'ending')) sign(140, 330, 800, 110, 'VENDETTA OVER', at(18, 'ending'), { size: 52 }); } });
  // 19 — Parliament
  shot(S(19), (lt, d) => { cam(lt, d); bg('#8aa0b8', '#c8d0d8'); parliament(1400); P1(CH.tommy, 400, 1800, { view: 'front', armA: { x: 280, y: 1500 }, armB: { x: 520, y: 1500 }, faceExtra: tF({ brow: -0.2, mouth: 'smirk', lid: 0.3 }) }); circ(470, 1300, 30, BLOOD); circ(470, 1300, 16, GOLD);
    sign(100, 160, 880, 180, 'MEMBER OF\nPARLIAMENT', at(19, 'politics'), { size: 72 }); });
  shot(S(20), (lt, d) => { card(5, '1929', S(20) + 0.1); });
  // 21 — the crash
  shot(S(21), (lt, d) => { cam(lt, d, 0.12); bg('#e8dcc8', '#c8b898'); chart(120, 560, 840, 700, ph(S(21) + 0.3, S(21) + 2)); stamp(540, 1450, 'CRASH!', at(21, 'crash'));
    sign(220, 160, 640, 140, '1929', S(21) + 0.1, { size: 100 }); sign(100, 1680, 880, 120, 'THE SHELBY FORTUNE AT RISK', at(21, 'threatens'), { size: 48, color: BLOOD }); });
  // 22 — Mosley
  shot(S(22), (lt, d) => { cam(lt, d); bg('#2a2a2e', '#141416'); podiumBlack(540, 1200); silhouette(540, 1220, 0.9, 1, '#0a0a0c'); for (let i = 0; i < 9; i++) silhouette(60 + i * 120, 1950, 0.5, 0.8, '#1e1e22');
    if (T > at(22, 'secretly')) { crosshair(540, 720, 120 + 10 * Math.sin(T * 4)); }
    sign(80, 160, 920, 140, 'OSWALD MOSLEY', at(22, 'Oswald'), { size: 72 }); sign(120, 330, 840, 110, 'RISING FASCIST', at(22, 'fascist'), { size: 54, color: BLOOD }); if (T > at(22, 'secretly')) sign(80, 1580, 920, 120, "TOMMY'S SECRET PLAN", at(22, 'secretly'), { size: 56 }); });
  // 23 — Michael challenges Tommy
  shot(S(23), (lt, d) => { cam(lt, d, 0.1); bg('#2a2a34', '#3a3a48'); const k = ph(at(23, 'division'), at(23, 'division') + 0.6); for (let i = 0; i < 8; i++) line(540 + (hash(i) - 0.5) * 60 * k, i * 240, 540 + (hash(i + 1) - 0.5) * 60 * k, (i + 1) * 240, 10 * k, '#0e0e12');
    P1(CH.michael, 780, 1780, { view: 'side', face: -1, armA: { x: 660, y: 1380, hand: 'fist' }, armB: { x: 700, y: 1460 }, faceExtra: face({ brow: -0.8, lid: 0.2, mouth: 'snarl', hairC: '#6a4a30' }) });
    P1(CH.tommy, 300, 1780, { view: 'side', face: 1, armA: { x: 400, y: 1460 }, armB: { x: 380, y: 1480 }, faceExtra: tF({ brow: -0.6, lid: 0.35, mouth: 'flat' }) });
    sign(100, 160, 880, 140, 'MICHAEL', S(23) + 0.2, { size: 80 }); sign(80, 330, 920, 120, "CHALLENGES TOMMY'S RULE", at(23, 'challenges'), { size: 52, color: BLOOD }); });
  // 24 — betrayed
  shot(S(24), (lt, d) => { cam(lt, d, 0.12); bg('#2a2a2e', '#141416'); crosshair(540, 900, 260); redX(540, 900, 300, at(24, 'fails')); stamp(540, 1450, 'BETRAYED', at(24, 'betrayed'));
    sign(100, 160, 880, 140, 'THE PLAN FAILS', S(24) + 0.1, { size: 78 }); });
  // 25 — lowest point (no weapon shown)
  shot(S(25), (lt, d) => { cam(lt, d, 0.08); bg('#0a0a10', '#1a1a24'); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(T * 2); P1(CH.grace, 780, 1500, { view: 'front', h: 900, noArms: true, faceExtra: face({ mouth: 'soft', lid: 0.3, hairC: '#c8a050', iris: '#4a7aa8' }) }); ctx.globalAlpha = 1;
    P1(CH.tommy, 380, 1800, { view: 'front', sit: true, seatH: 140, h: 820, armA: { x: 300, y: 1340 }, armB: { x: 460, y: 1340 }, faceExtra: tF({ brow: 0.8, lid: 0.55, lidTilt: 0.4, mouth: 'worry', tear: 1 }) });
    const k = ph(at(25, 'points'), at(25, 'points') + 1.2); ctx.globalAlpha = k * 0.85; rect(-200, -200, W + 400, H + 400, '#000000'); ctx.globalAlpha = 1;
    sign(100, 160, 880, 140, 'HAUNTED BY GRACE', at(25, 'haunted'), { size: 66 }); sign(140, 330, 800, 110, 'HIS DARKEST MOMENT', at(25, 'points'), { size: 50, color: BLOOD }); });
  shot(S(26), (lt, d) => { card(6, '1933', S(26) + 0.1); });
  // 27 — Polly murdered
  shot(S(27), (lt, d) => { cam(lt, d); bg('#1a1418', '#2a1e22'); candle(260, 1500, 1); candle(820, 1500, 1); rect(140, 1500, 800, 30, '#3a2a20');
    frame2(540, 1050, 1.3, CH.polly, face({ mouth: 'smirk', lid: 0.3, hairC: '#1a1416' }), 1);
    sign(100, 160, 880, 140, 'TOMMY SURVIVES', S(27) + 0.1, { size: 72 }); sign(80, 1660, 920, 120, 'POLLY IS MURDERED', at(27, 'murdered'), { size: 60, color: BLOOD }); });
  // 28 — Michael swears revenge
  shot(S(28), (lt, d) => { cam(lt, d, 0.14); bg('#2a0e12', '#5a1a20'); P1(CH.michael, 540, 1860, { view: 'front', h: 960, armA: { x: 380, y: 1400, hand: 'fist' }, armB: { x: 700, y: 1400, hand: 'fist' }, faceExtra: face({ brow: -0.9, lid: 0.15, mouth: 'shout', tear: 1, hairC: '#6a4a30' }) });
    sign(100, 160, 880, 140, 'MICHAEL BLAMES TOMMY', S(28) + 0.1, { size: 60 }); sign(160, 330, 760, 110, 'SWEARS REVENGE', at(28, 'swears'), { size: 56, color: BLOOD }); });
  // 29 — Ruby; terminal diagnosis
  shot(S(29), (lt, d) => { cam(lt, d); const td = at(29, 'doctor');
    if (T < td) { bg('#1a1418', '#2a1e22'); candle(540, 1550, 1); frame2(540, 950, 1.2, CH.ruby, face({ mouth: 'grin', blush: 1, hairC: '#5a3a26' }), 1); sign(100, 160, 880, 140, 'DARKER STILL', S(29) + 0.1, { size: 70 }); sign(160, 1620, 760, 120, 'RUBY DIES', at(29, 'Ruby'), { size: 64, color: BLOOD }); }
    else { bg('#e8ecee', '#c8d0d4'); rect(120, 420, 400, 520, '#1a2430'); ctx.globalAlpha = 0.6; ell(320, 680, 120, 180, 0, '#c8d8e8'); circ(360, 640, 40, '#ffffff'); ctx.globalAlpha = 1;
      P1(CH.doctor, 760, 1760, { view: 'side', face: -1, armA: { x: 620, y: 1360 }, armB: { x: 660, y: 1420 }, faceExtra: face({ brow: 0.3, mouth: 'flat', lid: 0.3, hairC: '#9a9a9a' }) }); P1(CH.tommy, 260, 1760, { view: 'side', face: 1, armA: { x: 360, y: 1460 }, armB: { x: 340, y: 1480 }, faceExtra: tF({ brow: 0.6, mouth: 'flat', lid: 0.4 }) });
      sign(100, 160, 880, 140, 'TERMINAL ILLNESS', at(29, 'terminal') - 0.3, { size: 72, color: BLOOD }); } });
  // 30 — unfinished business; Michael's end
  shot(S(30), (lt, d) => { cam(lt, d); const tm = at(30, 'kills');
    if (T < tm - 1.2) { bg('#3a2a20', '#2a1a14'); checklist(540, 1080, 1.2, ['FAMILY', 'BUSINESS', 'ENEMIES', 'MICHAEL'], S(30) + 0.6); sign(80, 160, 920, 140, 'UNFINISHED BUSINESS', S(30) + 0.2, { size: 62 }); }
    else { bg('#2a2a34', '#1a1a22'); rect(0, 1450, W, 470, '#2a2420'); const tb = tm - 1.0, k = ph(tb, tb + 1); if (T > tb) { ev('hit', tb); ctx.globalAlpha = 1 - k; circ(800, 1300, 100 + 500 * eOut(k), '#f2b632'); circ(800, 1300, 60 + 300 * eOut(k), '#ffffff'); ctx.globalAlpha = 1; }
      P1(CH.tommy, 300, 1760, { view: 'side', face: 1, armA: { x: 480, y: 1320, hand: 'fist' }, armB: { x: 400, y: 1460 }, faceExtra: tF({ brow: -0.9, lid: 0.25, mouth: 'flat', soot: 3 }) });
      if (T > tm) { gun(480, 1320, 0, 0.8, clamp(1 - (T - tm - 0.3) * 4)); flash(tm + 0.3); frame2(800, 1000, 0.8, CH.michael, face({ mouth: 'snarl', brow: -0.6, hairC: '#6a4a30' })); redX(800, 1000, 220, tm + 0.4); }
      sign(80, 160, 920, 140, 'SURVIVES THE BOMB', tb, { size: 66 }); if (T > tm) sign(140, 330, 800, 110, 'MICHAEL IS DEAD', tm + 0.3, { size: 58, color: BLOOD }); } });
  // 31 — the final twist
  shot(S(31), (lt, d) => { cam(lt, d, 0.15); bg('#0e0c0e', '#2a1a14'); embers(50); capIcon(540, 760, 3); sign(100, 1100, 880, 240, 'THE FINAL\nTWIST', S(31) + 0.1, { size: 110, color: BLOOD }); });
  // 32 — the diagnosis was a lie
  shot(S(32), (lt, d) => { cam(lt, d); bg('#2a2a2e', '#141416'); P1(CH.doctor, 360, 1760, { view: 'side', face: 1, armA: { x: 520, y: 1400 }, armB: { x: 460, y: 1460 }, faceExtra: face({ brow: -0.5, mouth: 'smirk', lid: 0.35, lidTilt: -0.3, hairC: '#9a9a9a' }) }); silhouette(820, 1760, 1.3, 1);
    line(520, 1400, 680, 1400, 30, '#e8e8ee'); push(540, 820, -0.05, 1); rect(-260, -260, 520, 380, PAPER); push(0, 0); ctx.fillStyle = '#2a2a2a'; ctx.font = '800 44px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('DIAGNOSIS:', 0, -170); ctx.fillText('TERMINAL', 0, -100); pop(); pop(); stamp(540, 800, 'A LIE', at(32, 'lie'));
    sign(80, 160, 920, 160, 'THE DOCTOR WORKED\nFOR MOSLEY', at(32, 'Mosley') - 0.4, { size: 54, color: BLOOD }); });
  // 33 — rides away on a white horse
  shot(S(33), (lt, d) => { cam(lt, d, 0.05); bg('#f2b86a', '#e88a4a'); circ(540, 1100, 260, '#fff0c0'); poly([0, 1300, 300, 1150, 600, 1260, 900, 1120, 1080, 1220, 1080, 1400, 0, 1400], '#7a5a4a'); rect(0, 1380, W, 540, '#6a7a3a'); const x = 540 - 260 * Math.max(0, T - at(33, 'rides')), s = 0.9;
    ctx.globalAlpha = 0.6; for (let i = 0; i < 6; i++) { const q = (T * 0.6 + i / 6) % 1; circ(160 + i * 30, 1300 - q * 600, 40 + q * 60, '#4a3a3a'); } rect(80, 1240, 200, 140, '#5a3a2a'); ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) poly([100 + i * 30, 1240, 120 + i * 30, 1180 - Math.sin(T * 9 + i) * 30, 140 + i * 30, 1240], '#f28a32');
    push(x, 1700, 0, s); ctx.scale(-1, 1); horse(0, 0, 1, T * 8); pop(); P1(CH.tommy, x + 20, 1700 - 230 * s, { view: 'side', face: -1, sit: true, seatH: 30, h: 640, armA: { x: x - 120, y: 1240 }, armB: { x: x - 100, y: 1260 }, faceExtra: tF({ brow: 0.1, lid: 0.3, mouth: 'soft' }) });
    sign(100, 160, 880, 140, "HE ISN'T DYING", S(33) + 0.1, { size: 72, color: '#2a6a3a' }); if (T > at(33, 'rides')) sign(120, 330, 840, 120, 'RIDES AWAY', at(33, 'rides'), { size: 64 }); });
  // 34 — six seasons summary
  shot(S(34), (lt, d) => { cam(lt, d); bg('#2a1a14', '#0e0c0e'); embers(30); P1(CH.tommy, 540, 1880, { view: 'front', h: 900, armA: { x: 400, y: 1560 }, armB: { x: 680, y: 1560 }, faceExtra: tF({ brow: 0.2, lid: 0.45, mouth: 'flat', soot: 2 }) });
    [['CONQUERS ENEMIES', 'conquers'], ['BUILDS AN EMPIRE', 'builds'], ['POLITICAL POWER', 'political'], ['SCARS OF WAR', 'scars']].forEach(([t, w], i) => { if (T > at(34, w)) sign(100, 140 + i * 150, 880, 120, t, at(34, w), { size: 56, color: i === 3 ? BLOOD : '#2a2a2a' }); }); });
  // 35 — wins battles, loses everything
  shot(S(35), (lt, d) => { cam(lt, d); bg('#2a2a34', '#1a1a22'); const tl = at(35, 'loses'); for (let i = 0; i < 5; i++) { push(220 + i * 160, 900, 0, 0.8); poly([-60, -80, 60, -80, 40, 20, -40, 20], GOLD); rect(-14, 20, 28, 60, GOLD); rect(-50, 80, 100, 20, GOLD); pop(); }
    if (T > tl) for (let i = 0; i < 4; i++) heart(240 + i * 200, 1380, 0.7, BLOOD, ph(tl + i * 0.2, tl + i * 0.2 + 0.6));
    sign(80, 160, 920, 140, 'WINS EVERY BATTLE', S(35) + 0.1, { size: 66, color: '#2a6a3a' }); if (T > tl) sign(60, 1600, 960, 140, 'LOSES EVERYONE HE LOVES', tl, { size: 52, color: BLOOD }); });
  // 36 — the tragedy
  shot(S(36), (lt, d) => { cam(lt, d, 0.12); bg('#0e0e12', '#1a1a22'); smoke(1200, 0.25); P1(CH.tommy, 540, 2700, { view: 'front', h: 1900, noArms: true, faceExtra: tF({ brow: 0.5, lid: 0.5, lidTilt: 0.3, mouth: 'flat', soot: 4 }) });
    sign(80, 140, 920, 200, 'THE TRAGEDY OF\nTHOMAS SHELBY', S(36) + 0.1, { size: 66 }); });
  // 37 — by order
  shot(S(37), (lt, d) => { cam(lt, d, 0.1); bg('#0e0c0e', '#2a1a14'); embers(50); for (let i = 0; i < 4; i++) capIcon(180 + i * 240, 1450, 1.1); sign(80, 700, 920, 300, 'BY ORDER OF THE\nPEAKY BLINDERS', S(37) + 0.1, { size: 74, color: BLOOD }); });
}
const END = 176.4;
const WIPE_AT = [S(2), S(7), S(11), S(15), S(20), S(26), S(31)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
