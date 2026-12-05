// ===== Sweeney Todd — Book & Movie Explained. Original character designs (no actor likenesses), no gore =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', BLOOD = '#8a1e26', GAS = '#f2c46a', SEPIA = '#c8a878';
const CH = {
  todd: { hair: 'slick', hairC: '#1a1416', top: '#2a2228', pants: '#1e1a1e', shoes: '#0e0a0c', h: 800, seed: 601, skin: '#e8dcd4', detail: (x, y, w, h2) => { poly([x + w * 0.38, y, x + w * 0.62, y, x + w * 0.5, y + h2 * 0.3], '#d8d0c8'); rect(x + w * 0.1, y + h2 * 0.3, w * 0.8, h2 * 0.5, '#3a2a2e'); } },
  barker: { hair: 'short', hairC: '#5a3a26', top: '#5a4a3a', pants: '#3a3028', shoes: '#1e1610', h: 780, seed: 602, skin: '#ecccb0' },
  lovett: { hair: 'curly', hairC: '#7a2e1e', top: '#4a2a3a', pants: '#4a2a3a', shoes: '#1e1014', h: 720, seed: 603, skin: '#ecd6c8', detail: (x, y, w, h2) => { rect(x + w * 0.2, y + h2 * 0.45, w * 0.6, h2 * 0.55, '#d8ccb8'); } },
  turpin: { hair: 'curly', hairC: '#e8e4dc', top: '#7a1e26', pants: '#1e1418', shoes: '#0e0a0a', h: 820, seed: 604, skin: '#e4c4a8', detail: (x, y, w, h2) => { rect(x + w * 0.4, y, w * 0.2, h2 * 0.2, PAPER); rect(x, y + h2 * 0.1, w, h2 * 0.06, '#e8e4dc'); } },
  lucy: { hair: 'long', hairC: '#e0c070', top: '#8aa8c8', pants: '#8aa8c8', shoes: '#4a4a5a', h: 700, seed: 605, skin: '#f4dccc' },
  beggar: { hair: 'long', hairC: '#9a9080', top: '#5a5248', pants: '#4a443c', shoes: '#2a2620', h: 680, seed: 605, skin: '#d8c4b4', detail: (x, y, w, h2) => { poly([x - 10, y, x + w + 10, y, x + w * 0.8, y + h2 * 0.5, x + w * 0.2, y + h2 * 0.5], '#6a6052'); } },
  johanna: { hair: 'long', hairC: '#f0d890', top: '#e8dce0', pants: '#e8dce0', shoes: '#8a7a7a', h: 660, seed: 606, skin: '#f6e2d6' },
  toby: { hair: 'cap', hairC: '#5a4a3a', top: '#7a5a3a', pants: '#3a3a40', shoes: '#1a1a1a', h: 520, seed: 607, skin: '#ecccb0' },
  gent: { hair: 'short', hairC: '#6a4a30', top: '#3a4a5a', pants: '#2a3440', shoes: '#141418', h: 760, seed: 608, skin: '#ecc8a8' },
};
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function fog(y, a = 0.25) { for (let i = 0; i < 6; i++) { ctx.globalAlpha = a; ell(((T * 30 * (i % 2 ? 1 : -1) + hash(i) * W * 2) % (W + 800)) - 400, y + i * 60, 500, 70, 0, '#c8c4c8'); } ctx.globalAlpha = 1; }
function rain(n = 50, a = 0.3) { for (let i = 0; i < n; i++) { const x = hash(i + 3) * W, y = (T * 1100 + hash(i) * H) % H; line(x, y, x - 10, y + 60, 3, `rgba(200,210,230,${a})`); } }
function bricks(c = '#4a2e28', y0 = 0, y1 = H) { rect(0, y0, W, y1 - y0, c); for (let r = 0; r < (y1 - y0) / 60; r++) for (let i = 0; i < 9; i++) rect(i * 130 + (r % 2) * 65 - 30, y0 + r * 60 + 4, 122, 52, shade(c, (hash(r * 9 + i) - 0.5) * 0.12)); }
function room(wall = '#3a2a2a', floor = '#2a1e1a', fy = 1500) { bricks(wall, 0, fy); rect(0, fy, W, H - fy, floor); for (let i = 0; i < 8; i++) rect(0, fy + i * 60, W, 4, shade(floor, -0.2)); }
function gaslamp(x, y, s = 1) { push(x, y, 0, s); line(0, 0, 0, 600, 16, '#1a1416'); poly([-40, -80, 40, -80, 30, 0, -30, 0], '#1a1416'); rect(-26, -70, 52, 60, GAS); ctx.globalAlpha = 0.18 + 0.04 * Math.sin(T * 7); circ(0, -40, 220, GAS); ctx.globalAlpha = 1; pop(); }
function shopSign(x, y, w, txt, c = '#2a1e1a') { rect(x, y, w, 110, c); rect(x + 8, y + 8, w - 16, 94, shade(c, 0.12)); push(0, 0); ctx.fillStyle = GAS; ctx.font = '800 46px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, x + w / 2, y + 72); pop(); }
function windowLit(x, y, w, h, c = GAS) { rect(x - 14, y - 14, w + 28, h + 28, '#1a1214'); rect(x, y, w, h, c); line(x + w / 2, y, x + w / 2, y + h, 10, '#1a1214'); line(x, y + h / 2, x + w, y + h / 2, 10, '#1a1214'); }
function razor(x, y, a, s = 1, glint = 0) { push(x, y, a, s); rrect(-120, -14, 120, 28, 10, '#2a1e1a'); circ(0, 0, 10, '#8a8a96'); poly([0, -12, 200, -18, 220, 0, 200, 12, 0, 12], '#dfe6ee'); line(10, -4, 200, -6, 3, '#ffffff'); if (glint > 0) { ctx.globalAlpha = glint; poly([150, -80, 160, -10, 230, 0, 160, 10, 150, 80, 140, 10, 70, 0, 140, -10], '#ffffff'); ctx.globalAlpha = 1; } pop(); }
function pie(x, y, s = 1, steam = true) { push(x, y, 0, s); ell(0, 30, 150, 40, 0, '#d8d0c0'); ell(0, 0, 120, 50, 0, '#a8682a'); ell(0, -10, 112, 40, 0, '#d8963e'); for (let i = 0; i < 4; i++) line(-60 + i * 40, -24, -50 + i * 40, 4, 6, '#a8682a'); if (steam) for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.45; ell(-40 + i * 40 + Math.sin(T * 2 + i) * 12, -80 - ((T * 40 + i * 30) % 90), 12, 30, 0, '#ffffff'); } ctx.globalAlpha = 1; pop(); }
function chair(x, y, s = 1) { push(x, y, 0, s); rect(-20, -30, 40, 30, '#2a2a30'); rrect(-140, -60, 280, 40, 12, '#6a1e24'); rrect(-150, -380, 60, 340, 20, '#6a1e24'); rrect(-170, -400, 100, 50, 14, '#4a1418'); rect(-130, -140, 220, 20, '#3a2a20'); rect(-40, -10, 80, 20, '#8a8a96'); pop(); }
function oven(x, y, s, open, fire = 1) { push(x, y, 0, s); rrect(-260, -420, 520, 420, 30, '#2a2226'); rect(-220, -360, 440, 300, '#141012'); if (open > 0) { ctx.globalAlpha = 0.9; for (let i = 0; i < 9; i++) { const fx = -180 + i * 45, fh = 90 + 60 * Math.sin(T * 9 + i); poly([fx - 30, -70, fx, -70 - fh * fire, fx + 30, -70], i % 2 ? '#f2b632' : '#e8502a'); } ctx.globalAlpha = 0.25; circ(0, -210, 380, '#f28a32'); ctx.globalAlpha = 1; } poly([-220, -60, 220, -60, 220 - 40 * open, -60 + 200 * open, -220 + 40 * open, -60 + 200 * open], open > 0.5 ? '#3a3236' : '#2e2830'); rect(-260, -440, 520, 30, '#3a3236'); line(-60, -400, 60, -400, 14, '#8a8a96'); pop(); }
function oldBook(x, y, s, title, c = '#6a2a26') { push(x, y, 0, s); rrect(-200, -280, 400, 560, 16, c); rect(-180, -260, 360, 520, shade(c, 0.1)); line(-170, -180, 170, -180, 6, SEPIA); line(-170, 180, 170, 180, 6, SEPIA); ctx.fillStyle = PAPER; ctx.textAlign = 'center'; ctx.font = '800 40px Montserrat'; title.split('\n').forEach((l, i) => ctx.fillText(l, 0, -60 + i * 56)); pop(); }
function clapper(x, y, s, open = 0) { push(x, y, 0, s); rect(-200, -60, 400, 260, '#1a1a1e'); for (let i = 0; i < 4; i++) rect(-180 + i * 100, 0, 40, 40, PAPER); push(-200, -60, -0.5 * open); rect(0, -60, 400, 60, '#1a1a1e'); for (let i = 0; i < 5; i++) poly([20 + i * 80, -60, 60 + i * 80, -60, 40 + i * 80, 0, 0 + i * 80, 0], PAPER); pop(); pop(); }
function ship(x, y, s) { push(x, y, 0, s); poly([-260, 0, 260, 0, 200, 90, -200, 90], '#3a2a22'); line(0, 0, 0, -380, 12, '#2a1e1a'); poly([10, -360, 10, -60, 220, -80], '#e8dcc8'); poly([-10, -340, -10, -80, -180, -100], '#d8ccb8'); poly([0, -380, 90, -360, 0, -340], BLOOD); pop(); }
function sea(y) { rect(0, y, W, H - y, '#2a3a4a'); for (let i = 0; i < 10; i++) ell((i * 140 + T * 40) % (W + 200) - 100, y + 40 + (i % 3) * 120, 80, 12, 0, '#4a5a6a'); }
function coins(x, y, n, k) { for (let i = 0; i < n; i++) { const yy = y - i * 16 * k; ell(x + (i % 2) * 6, yy, 50, 16, 0, '#d8a838'); ell(x + (i % 2) * 6, yy - 4, 46, 12, 0, '#f2c84a'); } }
function moneyBag(x, y, s) { push(x, y, 0, s); ell(0, 40, 130, 120, 0, '#8a6a3a'); poly([-40, -70, 40, -70, 60, -10, -60, -10], '#8a6a3a'); rect(-60, -50, 120, 18, '#5a4024'); push(0, 0); ctx.fillStyle = '#f2c84a'; ctx.font = '800 110px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('£', 0, 80); pop(); pop(); }
function bottle(x, y, s) { push(x, y, 0, s); rrect(-50, -100, 100, 200, 30, '#3a5a3a'); rect(-20, -150, 40, 60, '#3a5a3a'); rect(-26, -170, 52, 24, '#5a3a2a'); rect(-40, -40, 80, 80, PAPER); line(-20, -20, 20, 20, 8, BLOOD); line(20, -20, -20, 20, 8, BLOOD); pop(); }
function portrait(x, y, s, who, faceO, grey = 0) { push(x, y, 0, s); rect(-170, -220, 340, 440, '#a8782a'); rect(-145, -195, 290, 390, grey ? '#9a9a9a' : '#d8c8b0'); ctx.save(); ctx.beginPath(); ctx.rect(-145, -195, 290, 390); ctx.clip(); person({ ...who, x: 0, y: 400, h: 560, noArms: true, faceExtra: face(faceO) }); ctx.restore(); pop(); }
function bars(x, y, w, h) { for (let i = 0; i <= 5; i++) line(x + i * w / 5, y, x + i * w / 5, y + h, 12, '#1a1416'); line(x, y + h / 2, x + w, y + h / 2, 10, '#1a1416'); }
function shave(hx, hy, hr) { for (let i = 0; i < 6; i++) circ(hx + (i - 2.5) * hr * 0.2, hy + hr * 0.62 + Math.abs(i - 2.5) * -hr * 0.04, hr * 0.17, '#fbfbf6'); }
function dropHole(x, y, w) { ell(x, y, w, 40, 0, '#050304'); }
function stamp(x, y, s, txt, t0) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = BLOOD; ctx.lineWidth = 14; ctx.strokeRect(-330, -90, 660, 180); ctx.fillStyle = BLOOD; ctx.font = '800 92px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 34); ctx.globalAlpha = 1; pop(); }
// chair with a sitter that tips back through a trapdoor (k 0..1)
function trapChair(x, y, k, who, fo) { const a = -1.3 * eIO(k); if (k > 0) dropHole(x - 40, y + 10, 200 * clamp(k * 2)); push(x - 100, y, a); ctx.translate(-(x - 100), -y); chair(x, y, 1.1); if (k < 0.75) { ctx.globalAlpha = 1 - clamp((k - 0.5) * 4); person({ ...who, view: 'side', face: 1, sit: true, seatH: 70, x: x - 40, y: y - 10, h: 700, armA: { x: x + 60, y: y - 160 }, armB: { x: x + 40, y: y - 150 }, faceExtra: (hx, hy, hr, v, f) => { face(fo)(hx, hy, hr, v, f); shave(hx + hr * 0.3, hy, hr); } }); ctx.globalAlpha = 1; } pop(); }
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — a simple shave… dinner
  shot(0.0, (lt, d) => { cam(lt, d); const tp = at(0, 'main');
    if (T < tp) { room('#3a2626', '#2a1e1a'); windowLit(640, 300, 340, 420, '#8a8a9a'); rain(30, 0.25); chair(380, 1500, 1.1);
      person({ ...CH.gent, view: 'side', face: 1, sit: true, seatH: 70, x: 340, y: 1490, h: 700, armA: { x: 440, y: 1340 }, armB: { x: 420, y: 1350 }, faceExtra: (hx, hy, hr, v, f) => { face({ lid: 0.5, mouth: 'soft' })(hx, hy, hr, v, f); shave(hx + hr * 0.3, hy, hr); } });
      person({ ...CH.todd, view: 'side', face: -1, x: 760, y: 1560, armA: { x: 600, y: 1060 }, armB: { x: 640, y: 1200 }, faceExtra: face({ brow: -0.7, lid: 0.35, lidTilt: -0.4, mouth: 'smirk', hairC: '#1a1416', iris: '#2a2a3a' }) });
      razor(600, 1060, -2.6 + Math.sin(T * 6) * 0.15, 0.8, 0.5 + 0.5 * Math.sin(T * 5)); sign(120, 160, 840, 140, 'JUST A SHAVE?', 0.4, { size: 80 }); }
    else { bg('#3a2626', '#1a1012'); rect(0, 1300, W, 620, '#4a2e22'); pie(540, 1100, 2.4); line(840, 700, 760, 1060, 14, '#c8c8d0'); for (let i = 0; i < 3; i++) line(830 + i * 14, 690, 822 + i * 14, 640, 8, '#c8c8d0');
      sign(80, 200, 920, 200, '…OR DINNER?', tp, { size: 100, color: P.red }); } });
  // 1 — title
  shot(S(1), (lt, d) => { cam(lt, d, 0.12); bg('#141014', '#3a1418'); fog(1300, 0.18); const g = ph(S(1) + 0.4, S(1) + 0.9);
    razor(300, 880, -0.2, 2.4, g); sign(60, 1080, 960, 220, 'SWEENEY TODD', at(1, 'Sweeney'), { size: 118, color: P.red }); sign(110, 1340, 860, 130, 'THE DEMON BARBER OF FLEET STREET', at(1, 'horrifying'), { size: 38 }); if (T > at(1, 'infamous')) sign(240, 1520, 600, 100, 'FICTIONAL MURDERER', at(1, 'fictional'), { size: 40 }); });
  // 2 — book vs movie
  shot(S(2), (lt, d) => { cam(lt, d); bg('#2a2024', '#4a3a34'); line(540, 400, 540, 1700, 8, PAPER);
    oldBook(270, 1050, 0.85, 'THE\nORIGINAL\nSTORY'); if (T > at(2, 'movie')) clapper(810, 1080, 0.9, 1 - ph(at(2, 'movie') + 0.2, at(2, 'movie') + 0.5));
    sign(60, 200, 420, 130, 'BOOK', S(2) + 0.1, { size: 70 }); if (T > at(2, 'movie')) sign(600, 200, 420, 130, 'MOVIE', at(2, 'movie'), { size: 70 }); if (T > at(2, 'different')) sign(240, 1500, 600, 140, 'VERY DIFFERENT', at(2, 'different'), { size: 56, color: P.red }); });
  // 3 — The String of Pearls (1846–47)
  shot(S(3), (lt, d) => { cam(lt, d); bg('#d8c8a8', '#b8a080'); for (let i = 0; i < 5; i++) { push(200 + i * 170, 1500 + (i % 2) * 40, (i - 2) * 0.08, 1); rect(-120, -170, 240, 340, i % 2 ? '#e8dcc0' : '#f2e8d0'); for (let r = 0; r < 8; r++) rect(-100, -140 + r * 36, 200, 10, '#a89878'); pop(); }
    oldBook(540, 820, 1.15, 'THE\nSTRING\nOF PEARLS', '#5a2a26');
    sign(100, 140, 880, 130, 'FIRST APPEARANCE', S(3) + 0.1, { size: 60 }); counter(240, 1720, 600, 140, 1846, 1847, at(3, 'eighteen forty-six'), at(3, 'eighteen forty-seven') + 0.6, '', { color: '#3a2a20', size: 110 }); if (T > at(3, 'Victorian')) sign(180, 1240, 720, 110, 'VICTORIAN SERIAL', at(3, 'Victorian'), { size: 52 }); });
  // 4 — Fleet Street
  shot(S(4), (lt, d) => { cam(lt, d); bg('#141824', '#2a2a3a'); bricks('#3a2624', 300, 1500); windowLit(140, 620, 300, 340, GAS); windowLit(640, 620, 300, 340, '#8a8a7a'); shopSign(120, 420, 840, 'S. TODD — BARBER'); rect(380, 1100, 320, 400, '#1a1214'); rect(0, 1500, W, 420, '#2a2a30'); for (let i = 0; i < 8; i++) rect(i * 140, 1500, 130, 12, '#3a3a42'); gaslamp(960, 1100); fog(1400, 0.22); rain(40, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(640, 620, 300, 340); ctx.clip(); person({ ...CH.todd, view: 'front', x: 790, y: 1300, h: 600, noArms: true, faceExtra: face({ brow: -0.8, lid: 0.4, lidTilt: -0.4, mouth: 'flat', iris: '#2a2a3a', hairC: '#1a1416' }) }); ctx.restore();
    sign(100, 140, 880, 130, 'FLEET STREET', at(4, 'Fleet'), { size: 80 }); sign(240, 1640, 600, 110, 'LONDON', at(4, 'London'), { size: 60 }); });
  // 5a — trapdoor chair, valuables
  shot(S(5), (lt, d) => { cam(lt, d); room('#3a2626', '#2a1e1a'); const tk = S(5) + 0.8, k = ph(tk, tk + 0.9), ts = at(5, 'steals');
    person({ ...CH.todd, view: 'side', face: -1, x: 840, y: 1560, armA: { x: 700, y: 1240 }, armB: { x: 720, y: 1300 }, faceExtra: face({ brow: -0.6, lid: 0.3, lidTilt: -0.4, mouth: T > tk ? 'grin' : 'smirk', iris: '#2a2a3a', hairC: '#1a1416' }) }); line(700, 1240, 640, 1480, 14, '#4a4a52'); circ(640, 1480, 18, BLOOD);
    trapChair(420, 1500, k, CH.gent, { lid: k > 0 ? 0 : 0.5, mouth: k > 0 ? 'gasp' : 'soft', eyeW: 0.15 + 0.05 * k, eyeH: 0.17 + 0.05 * k, brow: 0.8 * k });
    if (T > tk) ev('whoosh', tk); if (T > ts) { moneyBag(960, 1700, 0.6 * spring(T - ts)); for (let i = 0; i < 3; i++) { const q = ph(ts + i * 0.2, ts + i * 0.2 + 0.6); if (q > 0 && q < 1) ell(lerp(420, 960, q), 1500 - 400 * Math.sin(q * 3.14), 30, 30, 0, '#f2c84a'); } }
    sign(120, 160, 840, 130, 'THE TRAPDOOR CHAIR', S(5) + 0.1, { size: 62 }); if (T > ts) sign(160, 330, 760, 110, 'STEALS VALUABLES', ts, { size: 50 }); });
  // 5b — Mrs. Lovett's pies
  shot(at(5, 'Mrs.'), (lt, d) => { cam(lt, d); room('#4a3226', '#3a2a20'); oven(760, 1500, 0.9, 0.0); rect(80, 1300, 520, 30, '#6a4a30'); rect(100, 1330, 30, 170, '#5a3a24'); rect(550, 1330, 30, 170, '#5a3a24');
    for (let i = 0; i < 3; i++) if (T > at(5, 'meat') + i * 0.2) pie(180 + i * 160, 1260, 0.7 * spring(T - at(5, 'meat') - i * 0.2));
    person({ ...CH.lovett, view: 'front', x: 360, y: 1640, armA: { x: 260, y: 1300 }, armB: { x: 480, y: 1260, hand: 'open' }, faceExtra: face({ brow: -0.2, lid: 0.25, mouth: 'grin', blush: 1, hairC: '#5a1e14', iris: '#3a2a1a' }) });
    sign(120, 160, 840, 130, 'MRS. LOVETT', at(5, 'Mrs.') + 0.1, { size: 80 }); if (T > at(5, 'meat')) sign(180, 330, 720, 120, 'MEAT PIES…', at(5, 'meat'), { size: 64, color: P.red }); });
  // 6 — greed, not revenge
  shot(S(6), (lt, d) => { cam(lt, d, 0.1); bg('#2a2014', '#5a3a1e'); ctx.globalAlpha = 0.3; circ(540, 1250, 420, GAS); ctx.globalAlpha = 1; coins(300, 1500, 10, 1); coins(780, 1500, 7, 1); moneyBag(540, 1500, 1);
    person({ ...CH.todd, view: 'front', x: 540, y: 1260, h: 640, armA: { x: 380, y: 1100, hand: 'open' }, armB: { x: 700, y: 1100, hand: 'open' }, faceExtra: face({ brow: -0.5, lid: 0.3, mouth: 'grin', iris: '#2a2a3a', hairC: '#1a1416', reflect: ['#f2c84a', '#f2c84a'] }) });
    sign(100, 160, 880, 130, 'BOOK MOTIVE:', S(6) + 0.2, { size: 66 }); sign(220, 320, 640, 150, 'GREED', at(6, 'greed'), { size: 110, color: '#a87a18' }); if (T > at(6, 'revenge')) { sign(260, 1720, 560, 110, 'REVENGE', at(6, 'revenge'), { size: 60 }); redX(540, 1775, 140, at(6, 'revenge') + 0.3); } });
  // 7 — the 2007 film
  shot(S(7), (lt, d) => { cam(lt, d); bg('#2a0e12', '#5a1a20'); for (let i = 0; i < 8; i++) { const x = i * 140; poly([x, 0, x + 140, 0, x + 120, H, x + 20, H], i % 2 ? '#6a141c' : '#7a1a22'); } rect(0, 1600, W, 320, '#2a1a14');
    clapper(540, 760, 1.2, 1 - ph(S(7) + 0.3, S(7) + 0.6)); for (let i = 0; i < 5; i++) { const k = (T * 0.5 + i / 5) % 1; ctx.globalAlpha = 1 - k; push(200 + i * 170, 1500 - k * 500, 0, 1); circ(0, 0, 22, GAS); line(18, 0, 18, -80, 8, GAS); line(18, -80, 50, -60, 8, GAS); pop(); ctx.globalAlpha = 1; }
    sign(220, 140, 640, 140, '2007 FILM', S(7) + 0.2, { size: 84 }); sign(120, 1120, 840, 110, 'DIRECTED BY TIM BURTON', at(7, 'Tim'), { size: 46 }); sign(100, 1260, 880, 110, "FROM SONDHEIM'S MUSICAL", at(7, 'Sondheim'), { size: 46 }); if (T > at(7, 'tragic')) sign(180, 1420, 720, 120, 'A TRAGIC BACKSTORY', at(7, 'tragic'), { size: 52, color: P.red }); });
  // 8 — Benjamin Barker, Lucy, Turpin, exile
  shot(S(8), (lt, d) => { cam(lt, d); const te = at(8, 'exiled'), tt = at(8, 'Judge');
    if (T < te) { bg('#e8d8b8', '#c8a878'); rect(0, 1500, W, 420, '#8a6a4a'); windowLit(380, 300, 320, 380, '#a8c8e8');
      person({ ...CH.barker, view: 'front', x: 330, y: 1640, armA: { x: 230, y: 1330 }, armB: { x: 450, y: 1260 }, faceExtra: face({ mouth: 'grin', brow: 0.1, blush: 1 }) });
      person({ ...CH.lucy, view: 'front', x: 740, y: 1640, armA: { x: 620, y: 1280 }, armB: { x: 860, y: 1330 }, faceExtra: face({ mouth: 'grin', brow: 0.1, blush: 1, hairC: '#c8a050', iris: '#4a7aa8' }) }); heart(540, 1040, 0.5 + 0.05 * Math.sin(T * 5));
      sign(80, 140, 920, 130, 'BENJAMIN BARKER', S(8) + 0.2, { size: 72 }); sign(200, 300, 680, 110, 'HAPPY BARBER', at(8, 'talented'), { size: 52 }); }
    else { bg('#2a2a3a', '#4a4a5a'); sea(1300); ship(300 + 150 * (T - te), 1300, 0.9);
      person({ ...CH.turpin, view: 'front', x: 760, y: 1700, h: 860, armA: { x: 620, y: 1400 }, armB: { x: 900, y: 1200, hand: 'open' }, faceExtra: face({ brow: -0.7, lid: 0.35, lidTilt: -0.4, mouth: 'smirk', hairC: '#a8a4a0', iris: '#2a2a3a' }) });
      if (T > at(8, 'Lucy')) portrait(220, 760, 0.7, CH.lucy, { mouth: 'soft', hairC: '#c8a050', iris: '#4a7aa8' });
      sign(80, 140, 920, 130, 'EXILED BY JUDGE TURPIN', te, { size: 58, color: P.red }); if (T > at(8, 'obsessed')) sign(240, 1780, 600, 110, 'WANTS LUCY', at(8, 'obsessed'), { size: 50 }); } });
  function heart(x, y, s) { push(x, y, 0, s); poly([0, 90, -100, -10, -60, -70, 0, -34, 60, -70, 100, -10], BLOOD); pop(); }
  // 9 — fifteen years later
  shot(S(9), (lt, d) => { cam(lt, d, 0.1); bg('#141824', '#2a2a3a'); sea(1350); ship(1000 - 250 * (T - S(9)), 1350, 0.9); fog(1250, 0.25);
    counter(140, 340, 800, 260, 0, 15, S(9), at(9, 'later'), ' YEARS', { color: PAPER, size: 150 }); sign(200, 640, 680, 110, 'LATER…', at(9, 'later'), { size: 60 });
    if (T > at(9, 'Sweeney')) { person({ ...CH.todd, view: 'front', x: 540, y: 1780, h: 700, noArms: false, armA: { x: 440, y: 1480 }, armB: { x: 640, y: 1480 }, faceExtra: face({ brow: -0.8, lid: 0.4, lidTilt: -0.4, mouth: 'flat', iris: '#2a2a3a', hairC: '#1a1416' }) }); sign(120, 1080, 840, 140, 'NOW: SWEENEY TODD', at(9, 'Sweeney'), { size: 66, color: P.red }); } });
  // 10 — Lovett's news
  shot(S(10), (lt, d) => { cam(lt, d); room('#4a3226', '#3a2a20'); const tj = at(10, 'Turpin');
    person({ ...CH.lovett, view: 'side', face: 1, x: 230, y: 1700, armA: { x: 380, y: 1300 }, armB: { x: 340, y: 1380 }, faceExtra: face({ brow: 0.4, lid: 0.3, mouth: 'worry', hairC: '#5a1e14', iris: '#3a2a1a' }) });
    person({ ...CH.todd, view: 'side', face: -1, x: 860, y: 1700, armA: { x: 760, y: 1400, hand: 'fist' }, armB: { x: 800, y: 1420, hand: 'fist' }, faceExtra: face({ brow: 0.8 * (T < tj ? 1 : -1), mouth: T < tj ? 'gasp' : 'snarl', eyeW: 0.17, eyeH: 0.2, iris: '#2a2a3a', hairC: '#1a1416', tear: T < tj }) });
    if (T < tj) { if (T > at(10, 'poisoned')) { bottle(540, 900, 0.9 * spring(T - at(10, 'poisoned'))); } sign(80, 160, 920, 130, '"SHE POISONED HERSELF"', at(10, 'poisoned') - 0.3, { size: 54 }); }
    else { rect(380, 620, 320, 420, '#2a1e1a'); rect(400, 640, 280, 380, '#e8c88a'); ctx.save(); ctx.beginPath(); ctx.rect(400, 640, 280, 380); ctx.clip(); person({ ...CH.johanna, view: 'front', x: 540, y: 1180, h: 520, noArms: true, faceExtra: face({ brow: 0.5, mouth: 'worry', hairC: '#d8b870', iris: '#4a7aa8' }) }); ctx.restore(); bars(400, 640, 280, 380);
      sign(80, 160, 920, 130, 'TURPIN HAS JOHANNA', tj, { size: 62, color: P.red }); sign(240, 1790, 600, 100, 'HIS DAUGHTER', at(10, 'daughter'), { size: 48 }); } });
  // 11 — revenge & pies
  shot(S(11), (lt, d) => { cam(lt, d); const tm = at(11, 'while');
    if (T < tm) { bg('#1a0a0e', '#4a141a'); ctx.globalAlpha = 0.25; for (let i = 0; i < 12; i++) poly([540, 900, 540 + Math.cos(i * 0.52) * 1600, 900 + Math.sin(i * 0.52) * 1600, 540 + Math.cos(i * 0.52 + 0.15) * 1600, 900 + Math.sin(i * 0.52 + 0.15) * 1600], BLOOD); ctx.globalAlpha = 1;
      person({ ...CH.todd, view: 'front', x: 540, y: 1760, h: 860, armA: { x: 380, y: 1400 }, armB: { x: 760, y: 940, hand: 'fist' }, faceExtra: face({ brow: -0.9, lid: 0.2, lidTilt: -0.5, mouth: 'snarl', iris: '#2a2a3a', hairC: '#1a1416' }) }); razor(760, 930, -1.2, 1.1, 0.6 + 0.4 * Math.sin(T * 6));
      sign(100, 160, 880, 150, 'CONSUMED BY REVENGE', S(11) + 0.2, { size: 64, color: P.red }); }
    else { room('#4a3226', '#3a2a20'); oven(540, 1300, 1, 1); for (let i = 0; i < 6; i++) { const x = ((T - tm) * 260 + i * 200) % 1300 - 100; pie(x, 1560, 0.6, false); } rect(0, 1610, W, 30, '#5a3a24');
      sign(100, 160, 880, 150, 'AND THE PIES…', tm, { size: 76 }); } });
  // 12 — business booming
  shot(S(12), (lt, d) => { cam(lt, d); bg('#2a2a3a', '#4a4a5a'); bricks('#4a3226', 300, 1450); shopSign(120, 340, 840, "MRS. LOVETT'S PIES", '#3a1a14'); windowLit(300, 560, 480, 360, GAS); rect(0, 1450, W, 470, '#2a2a30');
    for (let i = 0; i < 5; i++) { const o = [CH.gent, CH.barker, CH.gent, CH.toby, CH.gent][i]; person({ ...o, top: ['#3a4a5a', '#5a4a3a', '#4a5a3a', '#7a5a3a', '#5a3a4a'][i], view: 'side', face: -1, x: 1000 - i * 190, y: 1760, h: i === 3 ? 520 : 640, armA: { x: 920 - i * 190, y: 1440 }, armB: { x: 940 - i * 190, y: 1460 }, faceExtra: face({ mouth: 'grin', brow: 0.2, blush: 1, iris: '#3a2a1a' }) }); }
    counter(180, 1000, 720, 160, 0, 500, S(12) + 0.2, at(12, 'and'), ' PIES SOLD', { color: PAPER, size: 80 }); sign(80, 150, 920, 130, 'BUSINESS IS BOOMING', S(12) + 0.1, { size: 62 }); if (T > at(12, 'nobody')) sign(160, 1790, 760, 100, 'NOBODY SUSPECTS', at(12, 'nobody'), { size: 56, color: P.red }); });
  // 13 — Turpin's end
  shot(S(13), (lt, d) => { cam(lt, d, 0.12); room('#2a1a1e', '#1e1416'); const tk = at(13, 'killing'), k = ph(tk, tk + 0.9);
    person({ ...CH.todd, view: 'side', face: -1, x: 860, y: 1560, armA: { x: 700, y: 1120 }, armB: { x: 720, y: 1300 }, faceExtra: face({ brow: -0.9, lid: 0.2, lidTilt: -0.5, mouth: 'snarl', iris: '#2a2a3a', hairC: '#1a1416' }) }); razor(700, 1120, -2.4, 0.9, 1 - k);
    trapChair(420, 1500, k, CH.turpin, { mouth: k > 0 ? 'shout' : 'smirk', brow: k > 0 ? 0.8 : -0.4, eyeW: 0.16 + 0.04 * k, hairC: '#a8a4a0' }); if (T > tk) ev('whoosh', tk);
    sign(80, 160, 920, 150, 'REVENGE ON TURPIN', S(13) + 0.2, { size: 66, color: P.red }); });
  // 14 — the twist: the beggar was Lucy
  shot(S(14), (lt, d) => { cam(lt, d, 0.1); room('#1e1416', '#141012'); const tr = at(14, 'beggar'), tl = at(14, 'Lucy');
    ctx.globalAlpha = 0.25; circ(540, 1400, 500, GAS); ctx.globalAlpha = 1;
    push(160, 1650, 1.4); person({ ...CH.beggar, view: 'side', face: 1, x: 0, y: 0, h: 620, noArms: true, faceExtra: face({ closed: true, mouth: 'flat', hairC: '#7a7060' }) }); pop();
    person({ ...CH.todd, view: 'side', face: -1, x: 900, y: 1600, crouch: true, armA: { x: 760, y: 1500 }, armB: { x: 780, y: 1520 }, faceExtra: face({ brow: 0.9, mouth: T > tl ? 'shout' : 'gasp', eyeW: 0.18, eyeH: 0.22, tear: T > tl, iris: '#2a2a3a', hairC: '#1a1416' }) });
    if (T > tl) { ctx.globalAlpha = eOut(ph(tl, tl + 0.6)); portrait(320, 820, 0.8, CH.lucy, { mouth: 'soft', hairC: '#c8a050', iris: '#4a7aa8' }); ctx.globalAlpha = 1; }
    sign(100, 140, 880, 150, 'THE BIGGEST TWIST', S(14) + 0.2, { size: 70 }); if (T > tr) sign(120, 1720, 840, 110, 'THE BEGGAR WOMAN…', tr, { size: 54 }); if (T > tl) sign(160, 330, 760, 140, '…WAS LUCY', tl, { size: 80, color: P.red }); });
  // 15 — Lovett knew
  shot(S(15), (lt, d) => { cam(lt, d, 0.15); bg('#1a1012', '#3a1a1e'); person({ ...CH.lovett, view: 'front', x: 540, y: 1840, h: 1000, armA: { x: 420, y: 1180 }, armB: { x: 660, y: 1180 }, faceExtra: face({ brow: 0.6, lid: 0.25, lidTilt: 0.4, mouth: 'worry', sweat: 1, lookX: -1, hairC: '#5a1e14', iris: '#3a2a1a' }) });
    sign(100, 180, 880, 150, 'MRS. LOVETT KNEW', S(15) + 0.1, { size: 72, color: P.red }); if (T > at(15, 'survived')) sign(200, 360, 680, 110, '…AND LIED', at(15, 'survived'), { size: 60 }); });
  // 16 — Lovett's end, then Toby
  shot(S(16), (lt, d) => { cam(lt, d, 0.12); const tt = at(16, 'before');
    if (T < tt) { room('#2a1614', '#1a1010'); oven(540, 1500, 1.1, 1, 1.2); ctx.globalAlpha = 0.85; push(540, 1240, 0.3 * ph(S(16) + 0.4, tt), 1); circ(0, -360, 90, '#0a0606'); rrect(-120, -270, 240, 360, 60, '#0a0606'); pop(); ctx.globalAlpha = 1;
      sign(80, 180, 920, 150, 'TODD KILLS LOVETT', S(16) + 0.3, { size: 68, color: P.red }); }
    else { room('#1a1012', '#120c0c'); const k = ph(at(16, 'kills Todd'), at(16, 'kills Todd') + 0.6);
      person({ ...CH.todd, view: 'front', x: 640, y: 1600, sit: true, seatH: 200, h: 780, armA: { x: 520, y: 1400 }, armB: { x: 760, y: 1400 }, faceExtra: face({ closed: k > 0.5, lid: 0.6, brow: 0.5, mouth: 'flat', tear: 1, iris: '#2a2a3a', hairC: '#1a1416' }) });
      person({ ...CH.toby, view: 'side', face: 1, x: 260, y: 1650, armA: { x: 380, y: 1300 }, armB: { x: 360, y: 1340 }, faceExtra: face({ brow: -0.6, lid: 0.15, mouth: 'snarl', iris: '#3a2a1a', hairC: '#5a4a3a' }) }); razor(380, 1300, -0.5, 0.7, 0.4 + 0.6 * k);
      if (k > 0) { ctx.globalAlpha = 0.5 * k; rect(0, 0, W, H, '#0a0000'); ctx.globalAlpha = 1; }
      sign(80, 180, 920, 150, 'TOBY ENDS TODD', tt + 0.2, { size: 72, color: P.red }); sign(180, 360, 720, 110, 'WITH HIS OWN RAZOR', at(16, 'razor'), { size: 50 }); } });
  // 17 — book vs film Todd
  shot(S(17), (lt, d) => { cam(lt, d); bg('#2a2024', '#4a3a34'); rect(540, 0, 540, H, '#2a1a24'); line(540, 400, 540, H, 8, PAPER);
    person({ ...CH.todd, view: 'front', x: 270, y: 1640, h: 700, armA: { x: 160, y: 1300 }, armB: { x: 380, y: 1340 }, faceExtra: face({ brow: -0.6, lid: 0.3, mouth: 'grin', iris: '#2a2a3a', hairC: '#1a1416' }) }); moneyBag(380, 1500, 0.45);
    if (T > at(17, 'movie')) { person({ ...CH.todd, view: 'front', x: 810, y: 1640, h: 700, armA: { x: 700, y: 1360 }, armB: { x: 920, y: 1360 }, faceExtra: face({ brow: 0.8, lid: 0.35, lidTilt: 0.5, mouth: 'worry', tear: 1, iris: '#2a2a3a', hairC: '#1a1416' }) }); portrait(810, 1380, 0.35, CH.lucy, { mouth: 'soft', hairC: '#c8a050' }); }
    sign(40, 200, 480, 120, 'BOOK', S(17) + 0.1, { size: 60 }); sign(40, 360, 480, 160, 'RUTHLESS\nCRIMINAL', at(17, 'ruthless'), { size: 46, color: P.red }); if (T > at(17, 'movie')) { sign(560, 200, 480, 120, 'MOVIE', at(17, 'movie'), { size: 60 }); sign(560, 360, 480, 160, 'TRAGIC\nVILLAIN', at(17, 'tragic'), { size: 46, color: P.red }); } });
  // 18 — was he real?
  shot(S(18), (lt, d) => { cam(lt, d); bg('#d8c8a8', '#a88a68'); for (let i = 0; i < 4; i++) { push(220 + i * 220, 1100 + (i % 2) * 80, (i - 1.5) * 0.1, 1); rect(-140, -200, 280, 400, '#f2e8d0'); for (let r = 0; r < 9; r++) rect(-110, -170 + r * 38, 220, 10, '#a89878'); pop(); }
    const mx = 400 + 260 * Math.sin(T * 0.8); push(mx, 1050, 0, 1); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.stroke(); ctx.globalAlpha = 0.25; circ(0, 0, 140, '#ffffff'); ctx.globalAlpha = 1; line(100, 110, 240, 260, 34, '#3a2a20'); pop();
    sign(100, 160, 880, 150, 'WAS HE REAL?', S(18) + 0.2, { size: 84 }); stamp(540, 1560, 1, 'NO EVIDENCE', at(18, 'no reliable')); if (T > at(18, 'real person')) sign(220, 380, 640, 110, 'FICTIONAL', at(18, 'real person'), { size: 60, color: P.red }); });
  // 19 — revenge destroys everything
  shot(S(19), (lt, d) => { cam(lt, d, 0.12); bg('#0e1018', '#2a1a22'); windowLit(240, 520, 600, 760, '#3a4a6a'); ctx.save(); ctx.beginPath(); ctx.rect(240, 520, 600, 760); ctx.clip(); rain(60, 0.4); ctx.restore(); line(540, 520, 540, 1280, 14, '#1a1214');
    person({ ...CH.todd, view: 'back', x: 540, y: 1880, h: 900, armA: { x: 420, y: 1560 }, armB: { x: 700, y: 1500 } }); circ(540, 1180, 160, '#1a1416'); razor(700, 1500, -1.0, 0.8, 0.3 + 0.3 * Math.sin(T * 4));
    sign(80, 160, 920, 220, 'REVENGE DESTROYS\nEVERYTHING', at(19, 'sometimes'), { size: 70, color: P.red }); if (T < at(19, 'sometimes')) sign(120, 160, 840, 150, 'THE MESSAGE', S(19) + 0.1, { size: 76 }); });
}
const END = 139.0;
const WIPE_AT = [S(3), S(7), S(14), S(17)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
