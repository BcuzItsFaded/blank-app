// ===== Final Fantasy VII story explained. ORIGINAL generic designs (no game character art); names via signs. No gore. =====
const S = i => L[i][0];
const at = (i, word, k = 0) => { const t = L[i][2], j = t.indexOf(word); return L[i][0] + (L[i][1] - L[i][0]) * Math.max(0, j + k) / t.length; };
const ph = (a, b) => clamp((T - a) / (b - a));
const PAPER = '#f2ead8', MAKO = '#5af2a8', MAKOD = '#1a8a5a', RED = '#d83a3a', INK = '#1a2238', GOLD = '#f2b632', FIRE = '#f28a32';
const CH = {
  hero: { hair: 'short', hairC: '#6a4a30', top: '#4a5a8a', pants: '#2a3048', shoes: '#1a1a22', h: 780, seed: 931, skin: '#f0d0b8' },
  tifa: { hair: 'long', hairC: '#2a1a1a', top: '#e8e0d8', pants: '#3a2a2a', shoes: '#2a1a1a', h: 740, seed: 932, skin: '#f0d0b8' },
  barret: { hair: 'bandana', hairC: '#1a1a1a', top: '#5a6a4a', pants: '#3a3a30', shoes: '#1a1a14', h: 880, seed: 933, skin: '#8a5a3a' },
  aerith: { hair: 'bob', hairC: '#6a4a30', top: '#e88aa8', pants: '#e88aa8', shoes: '#6a3a3a', h: 720, seed: 934, skin: '#f4dccc' },
  seph: { hair: 'slick', hairC: '#cfd4dc', top: '#1a1a22', pants: '#141418', shoes: '#0a0a0e', h: 900, seed: 935, skin: '#e8e0dc' },
  zack: { hair: 'short', hairC: '#141414', top: '#3a5a9a', pants: '#2a2a3a', shoes: '#1a1a1a', h: 790, seed: 936, skin: '#ecc8a8' },
  troop: { hair: 'helmet', hairC: '#4a5a6a', top: '#3a4a5a', pants: '#2a3440', shoes: '#141418', h: 770, seed: 937, skin: '#c8c8d0' },
};
const f1 = (o = {}) => face(o);
function cam(lt, d, z = 0.07) { const k = clamp(lt / Math.max(d, 0.5)); camera(lt, d, { z0: 1.0, z1: 1.0 + z * k, x0: 540, x1: 540, y0: 960, y1: 960 }); }
function bg(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
function stars(n = 40) { for (let i = 0; i < n; i++) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(T * 2 + i); circ(hash(i) * W, hash(i + 9) * 900, 3, '#ffffff'); } ctx.globalAlpha = 1; }
function motes(c = MAKO, n = 24) { for (let i = 0; i < n; i++) { const q = (T * 0.15 + hash(i)) % 1; ctx.globalAlpha = Math.sin(Math.PI * q) * 0.8; circ(hash(i + 3) * W + Math.sin(T + i) * 30, H - q * H, 4 + hash(i + 7) * 5, c); } ctx.globalAlpha = 1; }
function swirl(x, y, r, c = MAKO, a = 0.5) { for (let k = 0; k < 4; k++) { ctx.globalAlpha = a * (1 - k * 0.2); ctx.strokeStyle = c; ctx.lineWidth = 16 - k * 3; ctx.beginPath(); for (let i = 0; i < 60; i++) { const t = i / 60 * 7 + T * 0.8 + k * 1.6, rr = r * (0.2 + i / 60 * 0.9); i ? ctx.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr) : ctx.moveTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); } ctx.stroke(); } ctx.globalAlpha = 1; }
function city(y = 1350, glow = 1) { bg('#10141e', '#2a2430'); stars(25); for (let i = 0; i < 8; i++) { const x = i * 140 - 20, h2 = 250 + hash(i + 40) * 420; rect(x, y - h2, 130, h2, '#1c2030'); for (let r = 0; r < 6; r++) rect(x + 20, y - h2 + 30 + r * 70, 26, 30, hash(i * 7 + r) > 0.4 ? '#f2d878' : '#2a2a3a'); if (i % 3 == 0) { rect(x + 55, y - h2 - 180, 22, 180, '#2a2e40'); ctx.globalAlpha = 0.4; circ(x + 66, y - h2 - 200 - (T * 40) % 100, 40, MAKO); ctx.globalAlpha = 1; } } ctx.globalAlpha = 0.18 * glow; circ(540, y - 200, 600, MAKO); ctx.globalAlpha = 1; rect(0, y, W, H - y, '#14161e'); }
function plate(y = 700) { push(540, y, 0, 1); ell(0, 0, 520, 80, 0, '#2a2e40'); ell(0, -20, 440, 60, 0, '#3a4058'); rect(-60, 0, 120, 1400, '#2a2e40'); pop(); }
function reactor(x, y, s, boom = 0) { push(x, y, 0, s); rrect(-170, -520, 340, 520, 40, '#3a4058'); rect(-120, -440, 240, 300, '#1c2030'); ctx.globalAlpha = 0.6; circ(0, -290, 90, MAKO); ctx.globalAlpha = 1; for (let i = 0; i < 4; i++) rect(-200 + i * 120, -120, 20, 120, '#4a5068'); rect(-60, -640, 120, 130, '#4a5068'); if (boom) { ctx.globalAlpha = 1 - boom; circ(0, -300, 100 + 700 * eOut(boom), FIRE); circ(0, -300, 60 + 400 * eOut(boom), '#f2e08a'); ctx.globalAlpha = 1; } pop(); }
function flower(x, y, s, c = '#f2e88a') { push(x, y, 0, s); line(0, 0, 0, 120, 8, '#3a8a4a'); for (let i = 0; i < 6; i++) { const a = i * 1.047; ell(Math.cos(a) * 34, -Math.sin(a) * 34, 26, 14, a, c); } circ(0, 0, 18, '#f2a832'); pop(); }
function meteor(x, y, s, k = 1) { push(x, y, 0, s); ctx.globalAlpha = 0.3; circ(0, 0, 260 * k, '#f26a2a'); ctx.globalAlpha = 1; circ(0, 0, 170 * k, '#6a2a1e'); circ(-40 * k, -30 * k, 50 * k, '#8a3a26'); circ(50 * k, 40 * k, 36 * k, '#8a3a26'); for (let i = 0; i < 6; i++) { const q = (T * 1.2 + i / 6) % 1; ctx.globalAlpha = 1 - q; line(100 * k, -100 * k, 100 * k + q * 500, -100 * k - q * 500, 30 * (1 - q), '#f2b632'); } ctx.globalAlpha = 1; pop(); }
function sword(x, y, a, s = 1) { push(x, y, a, s); rect(-12, -380, 24, 380, '#c8d0dc'); poly([-12, -380, 12, -380, 0, -440], '#c8d0dc'); rect(-60, -10, 120, 24, '#4a4a58'); rect(-10, 14, 20, 100, '#3a2a2a'); pop(); }
function katana(x, y, a, s = 1) { push(x, y, a, s); poly([-6, 0, 6, 0, 10, -700, 0, -740], '#e8eef4'); rect(-24, 0, 48, 12, '#2a2a30'); rect(-8, 12, 16, 80, '#2a2a30'); pop(); }
function silh(x, y, s, c = '#0a0a0c', eyes = 0) { push(x, y, 0, s); circ(0, -600, 90, c); poly([-110, -500, 110, -500, 170, 0, -170, 0], c); for (let i = 0; i < 5; i++) line(-30 + i * 14, -640, -60 + i * 40, -330, 12, '#cfd4dc'); if (eyes) { circ(-30, -604, 9, MAKO); circ(30, -604, 9, MAKO); } pop(); }
function flames(y, k = 1) { for (let i = 0; i < 9; i++) { const x = i * 130 - 40, h2 = (160 + 200 * hash(i)) * k * (0.8 + 0.2 * Math.sin(T * 8 + i * 2)); poly([x, y, x + 60, y - h2, x + 130, y], i % 2 ? '#f2b632' : FIRE); poly([x + 30, y, x + 62, y - h2 * 0.55, x + 100, y], '#f2e08a'); } }
function crater(y = 1500) { bg('#1a1020', '#3a1a2a'); stars(20); poly([0, y - 500, 300, y - 150, 780, y - 150, 1080, y - 560, 1080, H, 0, H], '#2a1a24'); ell(540, y - 150, 330, 70, 0, '#0a0610'); }
function quest(x, y, s, t0) { if (T < t0) return; push(x, y + Math.sin(T * 3 + x) * 10, 0, s * spring(T - t0)); ctx.fillStyle = PAPER; ctx.font = '800 220px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 80); pop(); ev('pop', t0); }
function stamp(x, y, txt, t0, c = RED, w = 640, fs = 80) { if (T < t0) return; const k = clamp((T - t0) / 0.25); ev('hit', t0); push(x, y, -0.15, 1.6 - 0.6 * k); ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -90, w, 180); ctx.fillStyle = c; ctx.font = `800 ${fs}px Montserrat`; ctx.textAlign = 'center'; ctx.fillText(txt, 0, fs * 0.36); ctx.globalAlpha = 1; pop(); }
function flash(t0, c = '#ffffff') { if (T > t0 && T < t0 + 0.15) { ctx.globalAlpha = 0.55; rect(-200, -200, W + 400, H + 400, c); ctx.globalAlpha = 1; } if (T > t0) ev('hit', t0); }
function bubble(x, y, w, h, c = '#ffffff') { ell(x + w / 2, y + h / 2, w / 2, h / 2, 0, c); circ(x + w * 0.15, y + h + 40, 22, c); circ(x + w * 0.08, y + h + 90, 12, c); }
function pod(x, y, s, who, fo, on = 1) { push(x, y, 0, s); rrect(-120, -500, 240, 540, 40, 'rgba(90,242,168,0.25)'); ctx.strokeStyle = MAKO; ctx.lineWidth = 8; ctx.strokeRect(-120, -500, 240, 540); rect(-140, 40, 280, 40, '#3a4058'); rect(-140, -540, 280, 40, '#3a4058'); if (on) { ctx.save(); ctx.beginPath(); ctx.rect(-120, -500, 240, 540); ctx.clip(); person({ ...who, x: 0, y: -30, h: 480, noArms: true, faceExtra: fo }); ctx.restore(); } for (let i = 0; i < 6; i++) { const q = (T * 0.4 + i / 6) % 1; ctx.globalAlpha = 0.6; circ(-80 + hash(i) * 160, 20 - q * 520, 8, MAKO); } ctx.globalAlpha = 1; pop(); }
function puzzle(x, y, k) { for (let i = 0; i < 6; i++) { const tx = x + (i % 3) * 190 - 190, ty = y + Math.floor(i / 3) * 190 - 95, a = (1 - k) * (hash(i) * 2 - 1); push(tx + (1 - k) * (hash(i + 4) - 0.5) * 900, ty + (1 - k) * (hash(i + 8) - 0.5) * 900, a * 3, 1); rrect(-90, -90, 180, 180, 16, ['#6a8ab8', '#e88aa8', '#f2d878', '#5af2a8', '#c8a0e8', '#f28a32'][i]); pop(); } }
const P1 = (o, x, y, extra = {}) => person({ ...o, x, y, ...extra });
const SHOTS = []; const shot = (start, fn) => SHOTS.push({ start, fn });
function build() {
  SHOTS.length = 0;
  // 0 — borrowed identity + would-be god
  shot(0.0, (lt, d) => { cam(lt, d, 0.1); const tg = at(0, 'god'); bg('#10141e', '#2a2040'); stars(30);
    P1(CH.hero, 300, 1800, { view: 'front', armA: { x: 180, y: 1500 }, armB: { x: 420, y: 1500 }, faceExtra: f1({ brow: 0.5, mouth: 'worry', lid: 0.2, hairC: '#6a4a30' }) });
    bubble(80, 520, 440, 300); push(300, 650, 0, 1); [[CH.zack, -90], [CH.tifa, 0], [CH.troop, 90]].forEach(([o, dx], i) => { ctx.globalAlpha = 0.4 + 0.3 * Math.sin(T * 2 + i); circ(dx, 0, 56, o.skin); circ(dx, -30, 52, o.hairC); }); ctx.globalAlpha = 1; pop();
    if (T > at(0, 'most')) { silh(800, 1500, 0.9, '#0a0a0c', 1); ctx.globalAlpha = 0.6 * ph(tg - 0.6, tg + 0.4); circ(800, 900, 150, '#f2e08a'); ctx.strokeStyle = '#f2e08a'; ctx.lineWidth = 12; for (let i = 0; i < 12; i++) { const a = i * 0.52; line(800 + Math.cos(a) * 170, 900 + Math.sin(a) * 170, 800 + Math.cos(a) * 240, 900 + Math.sin(a) * 240, 10, '#f2e08a'); } ctx.globalAlpha = 1; }
    sign(60, 160, 960, 150, 'BORROWED MEMORIES', 0.3, { size: 62 }); if (T > tg) sign(60, 330, 960, 130, 'A MAN BECOMING A GOD', tg - 0.6, { size: 52, color: RED }); });
  // 1 — title
  shot(S(1), (lt, d) => { cam(lt, d, 0.12); city(1500, 1.4); swirl(540, 760, 500, MAKO, 0.35); sign(60, 560, 960, 300, 'FINAL FANTASY\nVII', S(1) + 0.2, { size: 100 }); });
  // 2 — Midgar
  shot(S(2), (lt, d) => { cam(lt, d); city(1500); plate(900); for (let i = 0; i < 5; i++) { push(120 + i * 210, 1500, 0, 1); rect(-40, -300 - hash(i) * 200, 80, 300 + hash(i) * 200, '#242838'); pop(); } sign(60, 160, 960, 150, 'MIDGAR', S(2) + 0.2, { size: 100 }); if (T > at(2, 'Shinra')) sign(100, 330, 880, 130, 'SHINRA CORPORATION', at(2, 'Shinra'), { size: 56, color: RED }); });
  // 3 — mako drain
  shot(S(3), (lt, d) => { cam(lt, d); bg('#0a1a14', '#14402e'); swirl(540, 1200, 600, MAKO, 0.4); reactor(540, 1700, 1.2); const tp = at(3, 'draining'); push(540, 1700, 0, 1); for (let i = 0; i < 6; i++) { const q = (T * 0.5 + i / 6) % 1; ctx.globalAlpha = 1 - q; circ((hash(i) - 0.5) * 300, -300 - q * 900, 14, MAKO); } ctx.globalAlpha = 1; pop();
    sign(60, 160, 960, 140, 'MAKO ENERGY', S(3) + 0.1, { size: 82 }); if (T > at(3, 'Lifestream')) sign(60, 330, 960, 120, "FROM THE PLANET'S LIFESTREAM", at(3, 'Lifestream'), { size: 44 }); if (T > tp) sign(100, 500, 880, 120, 'DRAINING THE WORLD', tp, { size: 58, color: RED }); });
  // 4 — Cloud joins AVALANCHE
  shot(S(4), (lt, d) => { cam(lt, d); city(1450); const ta = at(4, 'AVALANCHE'), tb = at(4, 'Barret');
    P1(CH.hero, 300, 1800, { view: 'front', armA: { x: 180, y: 1500 }, armB: { x: 420, y: 1500 }, faceExtra: f1({ brow: -0.4, mouth: 'flat', lid: 0.3, hairC: '#6a4a30' }) }); sword(180, 1560, 0.2, 0.9);
    P1(CH.barret, 790, 1800, { view: 'front', armA: { x: 650, y: 1500 }, armB: { x: 930, y: 1420, hand: 'fist' }, faceExtra: f1({ brow: -0.8, mouth: 'shout', hairC: '#1a1a1a' }) });
    sign(60, 160, 440, 120, 'CLOUD STRIFE', S(4) + 0.2, { size: 38 }); sign(60, 300, 440, 110, 'MERCENARY', S(4) + 0.5, { size: 38, color: '#2a6a9a' }); if (T > ta) sign(520, 160, 500, 130, 'AVALANCHE', ta, { size: 48, color: MAKOD }); if (T > tb) sign(520, 310, 500, 110, 'BARRET WALLACE', tb, { size: 34 }); });
  // 5 — Tifa and reactors
  shot(S(5), (lt, d) => { cam(lt, d); const tb = at(5, 'destroy') + 0.6; bg('#14101e', '#2a1a2e'); reactor(780, 1650, 1, ph(tb, tb + 1.2)); flash(tb); P1(CH.hero, 220, 1800, { view: 'side', face: 1, armA: { x: 380, y: 1500 }, armB: { x: 360, y: 1520 }, faceExtra: f1({ brow: -0.4, mouth: 'flat', hairC: '#6a4a30' }) }); P1(CH.tifa, 420, 1800, { view: 'side', face: 1, armA: { x: 560, y: 1480 }, armB: { x: 540, y: 1500 }, faceExtra: f1({ brow: -0.5, mouth: 'soft', hairC: '#2a1a1a' }) });
    sign(60, 160, 960, 130, 'CLOUD + TIFA', S(5) + 0.1, { size: 70 }); if (T > at(5, 'destroy')) sign(60, 330, 960, 120, 'DESTROY MAKO REACTORS', at(5, 'destroy'), { size: 50, color: RED }); });
  // 6 — bigger mission
  shot(S(6), (lt, d) => { cam(lt, d, 0.14); bg('#0e0a1a', '#2a1a4a'); swirl(540, 960, 700, '#c8a0e8', 0.35); quest(540, 900, 1.6, S(6) + 0.2); sign(60, 160, 960, 140, 'SOMETHING BIGGER', S(6) + 0.1, { size: 70 }); });
  // 7 — Aerith
  shot(S(7), (lt, d) => { cam(lt, d); bg('#a8c8e8', '#e8d8b8'); rect(0, 1450, W, 470, '#4a8a4a'); for (let i = 0; i < 12; i++) flower(60 + i * 90, 1560 + (i % 3) * 60, 0.7); P1(CH.aerith, 540, 1780, { view: 'front', armA: { x: 420, y: 1440 }, armB: { x: 660, y: 1500 }, faceExtra: f1({ mouth: 'soft', blush: 1, hairC: '#6a4a30' }) }); const tc = at(7, 'Cetra');
    sign(60, 160, 960, 140, 'AERITH', S(7) + 0.2, { size: 90 }); sign(100, 330, 880, 120, 'FLOWER SELLER', at(7, 'flower'), { size: 56 }); if (T > tc) { sign(60, 500, 960, 130, 'LAST OF THE CETRA', tc, { size: 54, color: MAKOD }); motes(MAKO, 18); } });
  // 8 — Seph returns
  shot(S(8), (lt, d) => { cam(lt, d); const ts = at(8, 'Sephiroth'); if (T < ts) { bg('#2a2030', '#14101e'); P1(CH.aerith, 300, 1800, { view: 'front', armA: { x: 180, y: 1500 }, armB: { x: 420, y: 1500 }, faceExtra: f1({ mouth: 'worry', brow: 0.6, hairC: '#6a4a30' }) }); P1(CH.troop, 800, 1800, { view: 'side', face: -1, armA: { x: 700, y: 1500 }, armB: { x: 720, y: 1520 }, faceExtra: null }); sign(60, 160, 960, 140, 'RESCUED FROM SHINRA', S(8) + 0.1, { size: 56 }); }
    else { bg('#0a0a10', '#14101e'); vignetteD(); silh(540, 1780, 1.2, '#0a0a0c', 1); sign(60, 160, 960, 140, 'SEPHIROTH', ts, { size: 90, color: RED }); sign(60, 330, 960, 120, 'BELIEVED DEAD...', at(8, 'dead'), { size: 54 }); if (T > at(8, 'returned')) stamp(540, 1000, 'HE\'S BACK', at(8, 'returned'), RED, 640); } });
  // 9 — Jenova
  shot(S(9), (lt, d) => { cam(lt, d); bg('#0e1a16', '#1e2a28'); pod(540, 1600, 1.4, CH.seph, f1({ mouth: 'flat', hairC: '#cfd4dc' }), 1); push(540, 700, 0, 1); ctx.globalAlpha = 0.5; circ(0, 0, 260, '#c8a0e8'); ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) { const a = i * 1.05 + T; line(0, 0, Math.cos(a) * 200, Math.sin(a) * 200, 24, '#8a5ab8'); circ(Math.cos(a) * 200, Math.sin(a) * 200, 28, '#8a5ab8'); } circ(0, 0, 80, '#c8a0e8'); circ(0, 0, 30, '#1a1a1a'); pop();
    sign(60, 160, 960, 130, 'JENOVA', at(9, 'Jenova'), { size: 82, color: '#8a5ab8' }); sign(60, 320, 960, 120, 'AN ALIEN ORGANISM', at(9, 'extraterrestrial'), { size: 50 }); });
  // 10 — Nibelheim burns
  shot(S(10), (lt, d) => { cam(lt, d, 0.1); bg('#2a0e0a', '#5a1e10'); for (let i = 0; i < 4; i++) { push(140 + i * 270, 1380, 0, 1); rect(-100, -240, 200, 240, '#5a4a3a'); poly([-130, -240, 130, -240, 0, -360], '#3a2a20'); pop(); } flames(1480, 1.3); for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.5; ell(((T * 30 + hash(i) * W * 2) % (W + 600)) - 300, 300 + i * 90, 400, 70, 0, '#2a2020'); } ctx.globalAlpha = 1; silh(800, 1900, 0.9, '#0a0a0c', 1);
    sign(60, 160, 960, 140, 'NIBELHEIM BURNS', at(10, 'burned'), { size: 76, color: RED }); sign(60, 330, 960, 120, 'SEPHIROTH LOSES HIS MIND', at(10, 'insane'), { size: 46 }); });
  // 11 — Meteor
  shot(S(11), (lt, d) => { cam(lt, d, 0.12); bg('#0a0a18', '#1a1030'); stars(60); meteor(540, 700 + 120 * ph(S(11), S(11) + 6), 1.2 + 0.3 * ph(S(11), S(11) + 6)); rect(0, 1650, W, 270, '#14181e'); ell(540, 1660, 700, 80, 0, '#2a2e3a'); sign(60, 160, 960, 140, 'SUMMON METEOR', at(11, 'Meteor'), { size: 74, color: RED }); if (T > at(11, 'injuring')) sign(60, 1400, 960, 130, 'A WOUND IN THE PLANET', at(11, 'injuring'), { size: 50 }); });
  // 12 — absorb lifestream
  shot(S(12), (lt, d) => { cam(lt, d); bg('#0a1a14', '#14402e'); swirl(540, 1000, 700, MAKO, 0.45); const ta = at(12, 'absorb'); silh(540, 1750, 1.3, '#0a0a0c', 1); if (T > ta) { for (let i = 0; i < 12; i++) { const k = (T * 0.5 + i / 12) % 1; ctx.globalAlpha = 1 - k; circ(540 + Math.cos(i * 0.52) * (700 - 600 * k), 1100 + Math.sin(i * 0.52) * (700 - 600 * k), 14, MAKO); } ctx.globalAlpha = 1; ctx.globalAlpha = 0.25 * ph(ta, ta + 1.5); circ(540, 1000, 500, '#f2e08a'); ctx.globalAlpha = 1; }
    sign(60, 160, 960, 130, 'LIFESTREAM GATHERS TO HEAL', S(12) + 0.1, { size: 46 }); if (T > at(12, 'god')) sign(60, 330, 960, 130, '...HE BECOMES A GOD', at(12, 'god'), { size: 58, color: RED }); });
  // 13 — Aerith prays Holy
  shot(S(13), (lt, d) => { cam(lt, d, 0.1); bg('#a8c8e8', '#e8e0f0'); const k = ph(S(13) + 0.6, S(13) + 3); ctx.globalAlpha = 0.5 * k; circ(540, 1200, 100 + 400 * k, '#ffffff'); ctx.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = i * 0.52 + T * 0.3; line(540 + Math.cos(a) * 200 * k, 1200 + Math.sin(a) * 200 * k, 540 + Math.cos(a) * 500 * k, 1200 + Math.sin(a) * 500 * k, 8, '#ffffff'); }
    P1(CH.aerith, 540, 1840, { view: 'front', h: 800, armA: { x: 480, y: 1480 }, armB: { x: 600, y: 1480 }, faceExtra: f1({ mouth: 'soft', lid: 0.55, closed: true, hairC: '#6a4a30' }) }); sign(60, 160, 960, 130, 'AERITH SUMMONS HOLY', S(13) + 0.1, { size: 62 }); });
  // 14 — Aerith's death (no gore)
  shot(S(14), (lt, d) => { cam(lt, d, 0.1); const td = at(14, 'descends'); bg('#a8c8e8', '#e8e0f0'); const k = ph(td, td + 1.2); ctx.globalAlpha = 1 - 0.8 * k; rect(-200, -200, W + 400, H + 400, '#0a0a14'); ctx.globalAlpha = 1;
    P1(CH.aerith, 540, 1840, { view: 'front', h: 800, noArms: false, armA: { x: 480, y: 1480 }, armB: { x: 600, y: 1480 }, faceExtra: f1({ mouth: 'soft', lid: 0.55, closed: true, hairC: '#6a4a30' }) });
    if (T > td) { silh(540, 400 + 800 * eIO(k), 1.0, '#0a0a0c', 1); katana(540, 900 + 600 * eIO(k), 3.14, 0.9); } if (T > td + 1.4) { flash(td + 1.4); for (let i = 0; i < 12; i++) { const q = ph(td + 1.4, td + 4); push(540 + (hash(i) - 0.5) * 700, 1500 + q * 400 * (0.4 + hash(i + 2)), q * 3, 0.8); flower(0, 0, 0.8); pop(); } }
    sign(60, 160, 960, 140, 'HEARTBREAKING', S(14) + 0.1, { size: 80 }); if (T > td + 1.4) sign(60, 330, 960, 130, 'AERITH IS GONE', td + 1.4, { size: 70, color: RED }); });
  shot(S(15), (lt, d) => { cam(lt, d, 0.12); bg('#10141e', '#2a2040'); P1(CH.hero, 540, 1860, { view: 'front', h: 880, armA: { x: 400, y: 1520 }, armB: { x: 680, y: 1520 }, faceExtra: f1({ brow: 0.8, mouth: 'worry', lid: 0.2, hairC: '#6a4a30' }) }); quest(220, 700, 1, S(15) + 0.3); quest(860, 600, 1.2, S(15) + 0.6); quest(540, 420, 1.5, S(15) + 0.9); sign(60, 1000, 960, 140, 'DOUBTING HIS MEMORIES', S(15) + 0.1, { size: 52 }); });
  // 16 — never a SOLDIER
  shot(S(16), (lt, d) => { cam(lt, d, 0.1); bg('#1a2238', '#2a2040'); P1(CH.hero, 540, 1860, { view: 'front', h: 800, armA: { x: 400, y: 1520 }, armB: { x: 680, y: 1520 }, faceExtra: f1({ brow: 0.5, mouth: 'flat', hairC: '#6a4a30' }) }); sign(60, 160, 960, 130, 'THE TRUTH', S(16) + 0.1, { size: 82 }); stamp(540, 900, 'NEVER A SOLDIER', at(16, 'never') - 0.1, RED, 960, 76); });
  // 17 — infantry + Zack
  shot(S(17), (lt, d) => { cam(lt, d); bg('#3a4a5a', '#1a2230'); rect(0, 1500, W, 420, '#2a3240'); P1(CH.troop, 280, 1800, { view: 'front', armA: { x: 160, y: 1500 }, armB: { x: 400, y: 1500 }, faceExtra: null }); P1(CH.zack, 800, 1800, { view: 'front', armA: { x: 680, y: 1500 }, armB: { x: 920, y: 1500 }, faceExtra: f1({ mouth: 'grin', brow: 0.2, hairC: '#141414' }) }); const tz = at(17, 'Zack');
    sign(60, 160, 440, 130, 'INFANTRYMAN', S(17) + 0.3, { size: 38 }); if (T > tz) sign(520, 160, 500, 130, 'ZACK FAIR', tz, { size: 54, color: '#2a6a9a' }); sign(60, 330, 960, 120, 'TO NIBELHEIM', at(17, 'Nibelheim'), { size: 50 }); });
  // 18 — defeats Sephiroth
  shot(S(18), (lt, d) => { cam(lt, d, 0.12); bg('#2a0e0a', '#5a1e10'); flames(1500, 0.8); const tf = at(18, 'defeat') + 0.4; P1(CH.troop, 300, 1800, { view: 'side', face: 1, armA: { x: 480, y: 1400, hand: 'fist' }, armB: { x: 420, y: 1500 }, faceExtra: null }); sword(480, 1400, 1.2, 0.8); silh(800, 1860, 1.0 - 0.15 * ph(tf, tf + 0.6), '#0a0a0c', 1); flash(tf); if (T > tf) redX(800, 1100, 220, tf + 0.2);
    sign(60, 160, 960, 140, 'A LOW-RANK CLOUD', S(18) + 0.1, { size: 56 }); sign(60, 330, 960, 130, 'DEFEATS SEPHIROTH', at(18, 'defeat'), { size: 62, color: RED }); });
  // 19 — experiments
  shot(S(19), (lt, d) => { cam(lt, d); bg('#0e1a16', '#1e2a28'); pod(300, 1700, 1.2, CH.hero, f1({ mouth: 'worry', brow: 0.7, hairC: '#6a4a30' })); pod(790, 1700, 1.2, CH.zack, f1({ mouth: 'worry', brow: 0.7, hairC: '#141414' })); sign(60, 160, 960, 140, 'HORRIFIC EXPERIMENTS', S(19) + 0.2, { size: 56, color: RED }); });
  // 20 — Zack escapes, killed by troops (no gore)
  shot(S(20), (lt, d) => { cam(lt, d); const tk = at(20, 'killed'); bg('#a88a5a', '#6a4a2a'); rect(0, 1500, W, 420, '#8a6a3a'); const x = 300 + 160 * Math.min(T - S(20), 3);
    P1(CH.zack, x, 1800, { view: 'side', face: 1, armA: { x: x + 140, y: 1500 }, armB: { x: x + 120, y: 1520 }, faceExtra: f1({ mouth: 'worry', brow: 0.5, hairC: '#141414' }) }); for (let i = 0; i < 3; i++) P1(CH.troop, 960 - i * 90, 1800 + i * 30, { view: 'side', face: -1, h: 700, armA: { x: 900 - i * 90, y: 1520 }, armB: { x: 920 - i * 90, y: 1540 }, faceExtra: null });
    sign(60, 160, 960, 130, 'ZACK ESCAPES', S(20) + 0.1, { size: 74 }); if (T > tk) { sign(60, 330, 960, 130, 'KILLED BY SHINRA TROOPS', tk, { size: 48, color: RED }); redX(x + 20, 1200, 200, tk + 0.1); } });
  // 21 — false identity
  shot(S(21), (lt, d) => { cam(lt, d, 0.1); bg('#14101e', '#2a1a3a'); const tk = ph(at(21, 'false'), at(21, 'false') + 1); P1(CH.hero, 540, 1860, { view: 'front', h: 820, armA: { x: 400, y: 1520 }, armB: { x: 680, y: 1520 }, faceExtra: f1({ brow: 0.6, mouth: 'worry', lid: 0.2, hairC: '#6a4a30' }) }); if (tk > 0) { ctx.globalAlpha = tk; push(540, 1180, 0, 1); ell(0, 0, 230, 260, 0, '#d8d8e8'); circ(-80, -40, 30, '#14101e'); circ(80, -40, 30, '#14101e'); line(-60, 100, 60, 100, 10, '#14101e'); pop(); ctx.globalAlpha = 1; }
    sign(60, 160, 960, 140, 'TRAUMATIZED', S(21) + 0.1, { size: 80 }); if (T > at(21, 'false')) sign(60, 330, 960, 130, 'BUILDS A FALSE SELF', at(21, 'false'), { size: 56, color: '#8a5ab8' }); });
  // 22 — Tifa helps reconstruct
  shot(S(22), (lt, d) => { cam(lt, d); bg('#0e1a2a', '#1a2a4a'); const k = ph(S(22) + 0.8, S(22) + 4.5); puzzle(540, 760, eOut(k)); P1(CH.hero, 300, 1860, { view: 'side', face: 1, h: 760, armA: { x: 440, y: 1560 }, armB: { x: 420, y: 1580 }, faceExtra: f1({ mouth: k > 0.9 ? 'soft' : 'worry', brow: k > 0.9 ? 0.1 : 0.6, hairC: '#6a4a30' }) }); P1(CH.tifa, 780, 1860, { view: 'side', face: -1, h: 740, armA: { x: 640, y: 1560 }, armB: { x: 660, y: 1580 }, faceExtra: f1({ mouth: 'soft', hairC: '#2a1a1a' }) });
    sign(60, 160, 960, 130, "WITH TIFA'S HELP", S(22) + 0.1, { size: 62 }); if (k > 0.9) sign(60, 330, 960, 130, 'HIS TRUE SELF', at(22, 'accepts'), { size: 70, color: MAKOD }); });
  shot(S(23), (lt, d) => { cam(lt, d); crater(); swirl(540, 1250, 400, '#c8a0e8', 0.35); P1(CH.hero, 300, 1850, { view: 'side', face: 1, h: 700, armA: { x: 440, y: 1560, hand: 'fist' }, armB: { x: 420, y: 1580 }, faceExtra: f1({ brow: -0.7, mouth: 'flat', hairC: '#6a4a30' }) }); sword(440, 1560, 0.3, 0.8); silh(800, 1850, 1.0, '#0a0a0c', 1); const tf = at(23, 'defeat') + 0.5; flash(tf); if (T > tf) redX(800, 1100, 220, tf + 0.2);
    sign(60, 160, 960, 140, 'THE NORTHERN CRATER', S(23) + 0.1, { size: 62 }); if (T > at(23, 'defeat')) sign(60, 330, 960, 130, 'SEPHIROTH FALLS', at(23, 'defeat'), { size: 70, color: RED }); });
  // 24 — meteor approaching, holy alone can't stop
  shot(S(24), (lt, d) => { cam(lt, d, 0.12); bg('#0a0a18', '#1a1030'); stars(50); const k = ph(S(24), S(24) + 4); city(1700, 0.5); meteor(540, 600 + 300 * k, 1.5 + 0.5 * k); ctx.globalAlpha = 0.5; circ(540, 1100, 200 + 100 * Math.sin(T * 4), '#ffffff'); ctx.globalAlpha = 1; sign(60, 160, 960, 130, 'METEOR NEARS MIDGAR', S(24) + 0.1, { size: 56, color: RED }); if (T > at(24, 'alone')) sign(60, 330, 960, 130, 'HOLY ALONE IS NOT ENOUGH', at(24, 'alone'), { size: 46 }); });
  // 25 — Lifestream rises
  shot(S(25), (lt, d) => { cam(lt, d, 0.1); bg('#0a1a14', '#14402e'); swirl(540, 1100, 800, MAKO, 0.5); const k = ph(S(25) + 0.4, S(25) + 3); ctx.globalAlpha = 0.5 * k; circ(540, 800, 150 + 400 * k, '#ffffff'); ctx.globalAlpha = 1; meteor(540, 700 - 100 * k, 1.2 - 0.4 * k); motes(MAKO, 40);
    const ta = at(25, 'Aerith'); if (T > ta) { ctx.globalAlpha = 0.55 * ph(ta, ta + 1); push(540, 1700, 0, 1.2); circ(0, -520, 70, '#f4dccc'); circ(0, -550, 66, '#6a4a30'); poly([-100, -450, 100, -450, 130, 0, -130, 0], '#e88aa8'); pop(); ctx.globalAlpha = 1; }
    sign(60, 160, 960, 130, 'THE LIFESTREAM RISES', S(25) + 0.1, { size: 58 }); if (T > ta) sign(60, 330, 960, 130, "AERITH'S PRESENCE", ta, { size: 56, color: '#e88aa8' }); });
  // 26 — 500 years later
  shot(S(26), (lt, d) => { cam(lt, d); bg('#a8d8e8', '#e8f0d8'); circ(860, 380, 120, '#fff0b0'); rect(0, 1500, W, 420, '#4a8a4a'); for (let i = 0; i < 6; i++) { const x = i * 190 - 20, h2 = 300 + hash(i + 60) * 400; rect(x, 1500 - h2, 150, h2, '#6a6a68'); for (let r = 0; r < 5; r++) circ(x + 30 + (r * 17) % 90, 1500 - h2 + 60 + r * 70, 12, '#3a8a3a'); poly([x, 1500 - h2, x + 150, 1500 - h2, x + 75, 1500 - h2 - 40], '#4a8a4a'); }
    push(300, 1760, 0, 1.2); ell(0, -100, 150, 70, 0, '#c84a2a'); circ(150, -140, 50, '#c84a2a'); for (const lx of [-90, -30, 60, 120]) line(lx, -50, lx, 30, 20, '#a83a1e'); line(-150, -110, -230, -60, 18, '#f28a32'); circ(150, -150, 8, '#1a1a1a'); pop();
    sign(60, 160, 960, 130, '500 YEARS LATER', S(26) + 0.1, { size: 70 }); if (T > at(26, 'ruins')) sign(60, 330, 960, 130, 'NATURE RECLAIMS MIDGAR', at(26, 'ruins'), { size: 50, color: '#2a6a3a' }); });
  // 27 — not simply about saving the world
  shot(S(27), (lt, d) => { cam(lt, d, 0.1); bg('#10141e', '#2a2040'); swirl(540, 960, 600, MAKO, 0.25); stars(30); meteor(540, 760, 0.9, 0.7); sign(60, 160, 960, 140, 'NOT JUST ABOUT\nSAVING THE WORLD', S(27) + 0.1, { size: 62 }); });
  // 28 — themes
  shot(S(28), (lt, d) => { cam(lt, d); bg('#14182a', '#2a2a4a'); const items = [['IDENTITY', 'identity'], ['GRIEF', 'grief'], ['CORPORATE GREED', 'greed'], ['ENVIRONMENT', 'environmental']]; items.forEach(([t, w], i) => { if (T > at(28, w)) sign(100, 200 + i * 230, 880, 160, t, at(28, w), { size: 66, color: ['#8a5ab8', '#2a6a9a', RED, MAKOD][i] }); }); if (T > at(28, 'hero')) { P1(CH.hero, 540, 2000, { view: 'front', h: 680, armA: { x: 420, y: 1740 }, armB: { x: 660, y: 1740 }, faceExtra: f1({ mouth: 'soft', brow: -0.2, hairC: '#6a4a30' }) }); } });
  // 29 — influential RPG
  shot(S(29), (lt, d) => { cam(lt, d, 0.1); city(1500, 1.4); swirl(540, 760, 500, MAKO, 0.35); motes(MAKO, 30); sign(60, 400, 960, 260, 'ONE OF THE MOST\nINFLUENTIAL RPGs', S(29) + 0.1, { size: 62 }); sign(100, 760, 880, 130, 'EVER CREATED', at(29, 'ever'), { size: 66, color: MAKOD }); });
}
function vignetteD() { const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
const END = 165.4;
const WIPE_AT = [S(2), S(7), S(15), S(23), S(26)];
function frame(t) {
  T = t; screenSpace(); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].start > t) i--;
  const s = SHOTS[i], e = i + 1 < SHOTS.length ? SHOTS[i + 1].start : END;
  ctx.save(); s.fn(t - s.start, e - s.start); ctx.restore();
  screenSpace();
  WIPE_AT.forEach((wt, k) => { ev('whoosh', wt - 0.2); if (t > wt - 0.2 && t < wt) splat((t - wt + 0.2) / 0.2, k + 1); else if (t >= wt && t < wt + 0.2) splat(1 - (t - wt) / 0.2, k + 1); });
}
