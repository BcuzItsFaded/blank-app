// The two children. childFace is centred on 0,0 (about 400 wide, 470 tall); child() is a full figure, feet at (px, base), about 560*s tall.
// o.black 0..1: eyes go fully black. o.lid: eyelids. o.bow 0..1: head hung, eyes hidden. o.talk: mouth opening. o.who 0|1.
const LOOK = [{ hair: ['#1b1410', '#33251b'], hood: '#3b4252', hood2: '#2a303d', pant: '#1d2536' }, { hair: ['#4a2f1a', '#6b4526'], hood: '#5a2f30', hood2: '#3f2022', pant: '#23262b' }];
function childFace(T, o = {}){
  const L = LOOK[o.who || 0], bow = o.bow || 0, black = o.black === undefined ? 0 : o.black, talk = o.talk || 0, w = o.who || 0;
  const bk = o.noBlink ? 0 : Math.max(0, 1 - Math.abs(fr((T + w * 1.9) / 3.7) * 3.7 - .11) / .11);         // a soft blink every few seconds
  const lid = (o.lid === undefined ? 1 : o.lid) * (1 - .95 * bk), look = o.look || [Math.sin(T * .83 + w * 2) * .55, Math.sin(T * .57 + w) * .25];
  const turn = Math.sin(T * .62 + w * 2.6) * 7;                                                            // the head shifts a little
  if (o.hood) { fur([[0, -285], [190, -245], [258, -60], [235, 160], [140, 270], [-140, 270], [-235, 160], [-258, -60], [-190, -245]], L.hood2, 8, 4, 0, 26); }
  blob([[-60, 130], [60, 130], [66, 290], [-66, 290]], '#b9a9a6');
  [-1, 1].forEach(d => { oval(d * 178, 10 + bow * 30, 26, 48, '#d8c8c4', d * -.15); oval(d * 176, 12 + bow * 30, 12, 26, '#b59c98', d * -.15); });
  const face = [[0, -225], [110, -205], [176, -110], [184, 20], [156, 118], [94, 192], [34, 224], [0, 230], [-34, 224], [-94, 192], [-156, 118], [-184, 20], [-176, -110], [-110, -205]];
  blob(face, '#dccfcc'); clipTo(face, () => { glow(-70, -90, 250, '245,244,250', .6); glow(170, 140, 260, '90,96,132', .55); glow(-190, 170, 210, '96,92,120', .35); glow(0, 250, 150, '80,70,100', .35); [-1, 1].forEach(d => { glow(d * 78, 14 + bow * 34, 80, '96,78,112', .42); glow(d * 104, 84 + bow * 30, 56, '190,150,160', .14); }); if (bow > 0) fill(grad(-230, 140, [[0, `rgba(12,12,30,${.82 * bow})`], [.7, `rgba(12,12,30,${.55 * bow})`], [1, 'rgba(12,12,30,0)']]), -240, -240, 480, 480); });
  const dy = bow * 38;
  x.save(); x.translate(turn, 0);
  [-1, 1].forEach(d => {
    const ex = d * 76, ey = 6 + dy, h = 30 * lid * (1 - bow * .75);
    curve([[ex - 46, ey - 56 + d * 2], [ex, ey - 68], [ex + 46, ey - 55 - d * 2]], 'rgba(60,42,38,.75)', 8);
    if (h > 2){ const shape = [[ex - 46, ey], [ex - 22, ey - h * .86], [ex, ey - h], [ex + 24, ey - h * .84], [ex + 46, ey - d * 2], [ex + 22, ey + h * .6], [ex, ey + h * .72], [ex - 24, ey + h * .6]];
      clipTo(shape, () => { fill(mixc('#f2eef0', '#030305', black), ex - 60, ey - 50, 120, 100); if (black < 1){ x.save(); x.globalAlpha *= 1 - black; oval(ex + look[0] * 10, ey + look[1] * 6, 23, 23, '#5b7890'); oval(ex + look[0] * 10, ey + look[1] * 6, 11, 11, '#08080c'); x.restore(); } glow(ex, ey - h, 56, '0,0,0', .5 * (1 - black));
        oval(ex - 14 + look[0] * 6 + Math.sin(T * 1.7 + w) * 4 * black, ey - h * .34, 9, 6.5, `rgba(235,240,255,${.9})`, -.3); oval(ex + 16 + look[0] * 4, ey + h * .28, 3.4, 2.6, 'rgba(200,215,255,.6)'); if (black > .5) glow(ex + 18, ey + h * .4, 30, '80,100,170', .35 * black); });
      line(spline(shape.concat([shape[0]]), 6), '#3a2a30', 4); curve(shape.slice(0, 5), '#20141a', 7);
      if (black > 0){ x.save(); x.globalAlpha *= black; glow(ex, ey, 92, '6,4,12', .5); x.restore(); } }
    else curve([[ex - 46, ey], [ex, ey + 10], [ex + 46, ey - d * 2]], '#3a2a30', 6);
    curve([[ex - 36, ey + 30], [ex, ey + 38], [ex + 36, ey + 29]], 'rgba(110,80,110,.28)', 4);
  });
  curve([[-4, 22 + dy], [-12, 78 + dy], [2, 92 + dy], [16, 87 + dy]], 'rgba(130,96,100,.55)', 5); oval(-12, 88 + dy, 5, 3, 'rgba(90,56,60,.5)'); oval(14, 87 + dy, 5, 3, 'rgba(90,56,60,.5)');
  const my = 138 + dy * .7, op = talk * 24;
  if (op > 2) blob([[-34, my], [0, my - 6], [34, my], [22, my + op], [0, my + op + 4], [-22, my + op]], '#2a0e14');
  curve([[-44, my + 2], [-18, my - 8], [0, my - 3], [18, my - 8], [44, my + 2]], '#8d5560', 6); curve([[-30, my + op + 10], [0, my + op + 19], [30, my + op + 10]], '#b98088', 8);
  x.restore();
  // hair: cap, then a heavy fringe that falls over the eyes while the head is bowed
  const top = [[-196, -30], [-204, -150], [-128, -250], [0, -276], [132, -248], [206, -148], [196, -26], [172, -92], [120, -132], [0, -150], [-120, -132], [-172, -92]];
  fur(top, L.hair[0], 16, 9 + (o.who || 0), T, 20, .8);
  for (let i = 0; i < 26; i++){ const u = i / 25, a = lerp(-160, 160, u), l = (66 + hs(i + (o.who || 0) * 40) * 58) + bow * 92 + (o.who ? Math.abs(u - .3) * 30 : 0), sw = (o.who ? 24 : -20) + Math.sin(T * 1.5 + i * .5) * 7;
    const c = i % 3 ? L.hair[0] : L.hair[1], p0 = [a * .9, -212 + Math.abs(a) * .2], p1 = [a + sw * .5, -168 + l * .5], p2 = [a + sw, -158 + l + Math.abs(a) * .1], m0 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];   // pointed at both ends
    taper([p0, m0, p1], 3, 30, c); taper([p1, p2], 30, 2, c); }
  curve([[-120, -222], [-30, -250], [90, -232]], 'rgba(190,200,240,.18)', 14);
  if (o.hood){ const rim = [[-214, 230], [-236, 40], [-228, -130], [-140, -262], [0, -298], [140, -262], [228, -130], [236, 40], [214, 230]]; taper(rim, 58, 58, L.hood); curve(rim.map(([a, b]) => [a * .91, b * .93]), 'rgba(0,0,0,.5)', 16); }
}
function smallHand(a, b, s, ang, col = '#d5c4c0'){ x.save(); x.translate(a, b); x.rotate(ang); x.scale(s, s); oval(8, 0, 20, 17, col); [-11, -3.5, 4, 11].forEach((q, i) => taper([[14, q], [34 + (i === 1 || i === 2 ? 5 : 0), q * 1.15]], 9.5, 7.5, col)); taper([[4, 12], [18, 28]], 11, 8, col); x.restore(); }
function fist(a, b, s, col = '#d5c4c0'){ x.save(); x.translate(a, b); x.scale(s, s); oval(0, 2, 26, 24, col); [-17, -6, 6, 17].forEach(q => { oval(q, -15, 7.5, 12, col); line([[q + 5.5, -24], [q + 5.5, -6]], 'rgba(110,70,80,.45)', 2.5); }); taper([[-22, 8], [0, 18]], 13, 10, col); curve([[-20, -2], [0, -5], [20, -2]], 'rgba(110,70,80,.35)', 2.5); x.restore(); }
function child(px, base, s, T, o = {}){
  const L = LOOK[o.who || 0], walk = o.walk ? Math.sin(T * (o.pace || 5) + (o.who || 0) * 1.7) : 0, bob = o.walk ? -Math.abs(Math.cos(T * (o.pace || 5) + (o.who || 0) * 1.7)) * 7 : Math.sin(T * 1.1 + (o.who || 0) * 2) * 2;
  x.save(); x.translate(px, base); x.scale(s, s);
  [-1, 1].forEach(d => { const st = d * walk, r = d > 0 ? o.reach || 0 : 0, lift = Math.max(0, st) * 16 - r * 74; taper([[d * 34, -230], [d * 37 + st * 12, -120 - lift * .5], [d * 40 + st * 24, -18 - lift]], 58, 40, L.pant); blob([[d * 40 + st * 24 - 30, -24 - lift], [d * 40 + st * 24 + 8, -28 - lift], [d * 40 + st * 24 + 34, -6 - lift], [d * 40 + st * 24 + 24, 4 - lift], [d * 40 + st * 24 - 30, 2 - lift]], '#15141c'); });
  x.translate(0, bob);
  const body = [[-96, -370], [-40, -398], [40, -398], [96, -370], [104, -280], [92, -196], [0, -182], [-92, -196], [-104, -280]]; blob(body, L.hood); clipTo(body, () => { glow(100, -240, 180, '0,0,10', .55); glow(-70, -370, 150, '170,185,230', .22); });
  curve([[-52, -238], [-30, -270], [30, -270], [52, -238]], 'rgba(0,0,0,.35)', 6); [-1, 1].forEach(d => curve([[d * 18, -384], [d * 22, -330], [d * 26 + Math.sin(T * 1.4 + d) * 3, -296]], 'rgba(225,225,235,.55)', 5)); line([[-90, -200], [90, -200]], L.hood2, 20);
  const hands = o.hands || [[-126 - walk * 12, -212], [126 + walk * 12, -212]];
  const arm = front => hands.forEach(([hx, hy], n) => { if (!!(o.front && o.front[n]) !== front) return; const d = n ? 1 : -1, ex = d * 122 + (hx - d * 126) * .5, ey = (hy - 362) / 2 - 4; taper([[d * 84, -362], [ex, ey], [hx, hy]], 56, 36, L.hood); if (o.fist && o.fist[n]) fist(hx, hy - 8, 1.5); else smallHand(hx, hy + 4, o.palm && o.palm[n] ? 1.55 : .9, o.palm && o.palm[n] ? -Math.PI / 2 - d * .12 : Math.atan2(hy - ey, hx - ex)); });
  arm(false); x.save();
  x.translate(0, -520 + (o.bow || 0) * 22); x.rotate((o.tilt || 0) + Math.sin(T * .7 + (o.who || 0) * 3) * .03); x.scale(.56, .56); childFace(T, { ...o }); x.restore();
  arm(true); x.restore();                                  // raised hands go in front of the hood
}
