// ---------------- Hinterkaifeck kit ----------------
const INK = '#0e1230', INDIGO = '#1d2552', WALL = '#35457f';
function kit4() {
  if (K.k4) return; K.k4 = 1;
  K.farm = X.suburbHouse({ w: 520, h: 230, rh: 170, col: WALL, seed: 51, wins: [{ x: -150, y: -135, w: 90, h: 84 }, { x: 150, y: -135, w: 90, h: 84 }, { x: 0, y: -(230 + 170 * .58), w: 64, h: 64 }] });
  K.barn = piece([-220, -300, 220, 24], q => {
    poly(q, [[-180, -150], [-180, 0], [180, 0], [180, -150], [0, -262]], WALL, 31);
    cutTaper(q, [[-60, 0], [-60, -120], [60, -120], [60, 0]], 3.4); cutTaper(q, [[0, -120], [0, 0]], 2.4);
    cut(q, qq => qq.rect(-26, -200, 52, 34)); for (const x of [-140, -110, 110, 140]) taper(q, [[x, -10], [x, -130]], 2);
    sawRow(q, curve([[-170, -140], [0, -250], [170, -140]], false, 2), 8, 10, 1, .7);
  }, { ss: 1.4, col: WALL, seed: 31 });
  K.cow = piece([-150, -160, 160, 24], q => {
    poly(q, [[-104, -96], [80, -102], [104, -66], [100, -30], [-100, -26], [-114, -64]], CREAM, 41);
    poly(q, [[92, -100], [138, -90], [152, -52], [134, -38], [100, -52]], CREAM, 42);
    for (const x of [-84, -54, 56, 86]) fill(q, qq => qq.rect(x - 7, -34, 14, 56), CREAM);
    fill(q, qq => trace(qq, [[100, -104], [112, -130], [120, -102]]), '#b79e6c'); fill(q, qq => trace(qq, [[-110, -80], [-142, -50], [-136, -30], [-108, -56]]), CREAM);
    cut(q, qq => { qq.arc(126, -76, 4, 0, 7); }); for (const [x, y, r] of [[-50, -70, 16], [10, -60, 20], [-80, -44, 11]]) cut(q, qq => { qq.moveTo(x + r, y); qq.arc(x, y, r, 0, 7); });
    taper(q, [[130, -64], [146, -60]], 2);
  }, { ss: 1.6, col: CREAM, seed: 41 });
  K.lantern = piece([-34, -80, 34, 46], q => {
    fill(q, qq => qq.rect(-24, -36, 48, 64), GOLD); cut(q, qq => qq.rect(-16, -28, 32, 48));
    fill(q, qq => trace(qq, [[-28, -36], [0, -50], [28, -36]]), GOLD); fill(q, qq => qq.rect(-28, 26, 56, 8), GOLD);
    cut(q, qq => { qq.arc(0, -68, 14, 0, 7); qq.arc(0, -68, 9, 0, 7); }, 'evenodd'); fill(q, qq => qq.rect(-3, -54, 6, 16), GOLD);
  }, { ss: 1.8, col: GOLD, seed: 12 });
  K.news = piece([-180, -210, 180, 210], q => {
    const o = Pl([[-166, -196], [166, -202], [170, 196], [-170, 200]], true, 1.4, 6); fill(q, qq => trace(qq, o), '#f6f0de'); inset(q, o, 4, 1.6, '#f6f0de');
    cut(q, qq => qq.rect(-140, -170, 280, 46)); cut(q, qq => qq.rect(-140, -100, 130, 110));
    for (let y = -96; y < 170; y += 24) { cutTaper(q, [[0, y], [140, y + 1]], 2.6); if (y > 10) cutTaper(q, [[-140, y], [-10, y + 1]], 2.6); }
    for (let y = -60; y < 0; y += 24) cutTaper(q, [[-140, y], [-10, y]], 2.2);
  }, { ss: 1.4, col: '#e6dcc0', seed: 6 });
  K.key = piece([-130, -50, 130, 50], q => {
    fill(q, qq => qq.arc(-84, 0, 34, 0, 7), GOLD); cut(q, qq => qq.arc(-84, 0, 17, 0, 7));
    fill(q, qq => qq.rect(-52, -9, 170, 18), GOLD); fill(q, qq => qq.rect(84, 8, 18, 30), GOLD); fill(q, qq => qq.rect(110, 8, 14, 22), GOLD); cut(q, qq => qq.arc(-84, -22, 3, 0, 7));
  }, { ss: 1.6, col: GOLD, seed: 7 });
  K.case = piece([-90, -80, 90, 60], q => {
    poly(q, [[-78, -50], [78, -50], [82, 40], [-82, 40]], '#7a4a2a', 61); fill(q, qq => qq.rect(-24, -66, 48, 20), '#7a4a2a'); cut(q, qq => qq.rect(-14, -60, 28, 10));
    taper(q, [[-50, -50], [-50, 40]], 3); taper(q, [[50, -50], [50, 40]], 3); cut(q, qq => qq.rect(-8, -22, 16, 14));
  }, { ss: 1.6, col: '#7a4a2a', seed: 61 });
  K.clock = piece([-116, -116, 116, 116], q => {
    fill(q, qq => qq.arc(0, 0, 104, 0, 7), CREAM); cut(q, qq => { qq.arc(0, 0, 92, 0, 7); qq.arc(0, 0, 88, 0, 7); }, 'evenodd');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; taper(q, [[Math.sin(a) * 70, -Math.cos(a) * 70], [Math.sin(a) * 82, -Math.cos(a) * 82]], 3); }
    fill(q, qq => qq.arc(0, 0, 8, 0, 7), '#7a1426');
  }, { ss: 1.5, col: CREAM, seed: 8 });
  K.hand = piece([-10, -96, 10, 12], q => { fill(q, qq => trace(qq, [[0, -90], [6, 0], [0, 8], [-6, 0]]), '#7a1426'); }, { ss: 1.6, col: '#7a1426', seed: 9 });
  K.hatch = piece([-190, -190, 190, 190], q => {
    fill(q, qq => qq.rect(-176, -176, 352, 352), '#3a4585'); cut(q, qq => qq.rect(-150, -150, 300, 300));
    fill(q, qq => qq.rect(-146, -146, 292, 292), '#222b5c'); taper(q, [[-110, -110], [110, -110]], 2.4); taper(q, [[-110, 110], [110, 110]], 2.4);
    fill(q, qq => qq.arc(0, 112, 20, 0, 7), GOLD); cut(q, qq => qq.arc(0, 112, 11, 0, 7));
  }, { ss: 1.4, col: '#3a4585', seed: 10 });
  K.plank = piece([-560, -100, 560, 100], q => { poly(q, [[-548, -90], [548, -90], [548, 90], [-548, 90]], '#171d47', 71); for (let k = 0; k < 4; k++) taper(q, [[-520 + k * 40, -30 + k * 14], [0, -26 + k * 14], [520 - k * 20, -32 + k * 14]], 2.2); for (const x of [-500, 500]) cut(q, qq => { qq.arc(x, -66, 4, 0, 7); qq.arc(x, 66, 4, 0, 7); }); }, { ss: 1.2, col: '#171d47', seed: 71 });
  K.cardL = piece([-450, -200, 450, 200], q => { const o = Pl([[-436, -186], [436, -190], [440, 184], [-440, 188]], true, 1.2, 4); fill(q, qq => trace(qq, o), '#b09a68'); inset(q, o, 4, 1.6, '#b09a68'); cutTaper(q, [[-414, -166], [414, -170], [418, 164], [-418, 166], [-414, -166]], 3.2); }, { ss: 1.3, col: '#b09a68', seed: 30 });
  K.post = piece([-16, -330, 16, 26], q => { fill(q, qq => qq.rect(-10, -320, 20, 340), '#7a4a2a'); taper(q, [[0, -300], [2, -100]], 2); }, { ss: 1.5, col: '#7a4a2a', seed: 11 });
  // the cutaway: a farmhouse in section. Roof and walls are one frame; the attic and the room are holes.
  K.cut = piece([-450, -670, 450, 560], q => {
    poly(q, [[-440, -280], [0, -660], [440, -280], [392, -280], [392, 540], [-392, 540], [-392, -280]], '#5a1226', 81, .8);
    cut(q, qq => trace(qq, [[-350, -300], [0, -590], [350, -300], [350, -30], [-350, -30]]));
    cut(q, qq => qq.rect(-350, 20, 700, 470));
    for (let k = 1; k < 4; k++) cutTaper(q, [[-400 + k * 10, -280 - 30 * k], [0, -640 + 8 * k], [400 - k * 10, -280 - 30 * k]], 2.2);
    cut(q, qq => { qq.arc(-370, 270, 5, 0, 7); qq.arc(370, 270, 5, 0, 7); });
  }, { ss: 1.3, col: '#5a1226', seed: 81 });
}
kit4();
