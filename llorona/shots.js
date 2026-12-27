// La Llorona scenes. Loads on top of ../chichiricu/shots.js for the house and the helpers.
Object.assign(WHO, {
  rafael: { skin: '#b57a52', hair: '#1a110c', shirt: '#b08a54', pant: '#3a3428', w: .98, style: 'short' },
  madre:  { skin: '#b98a6c', hair: '#4a3a34', shirt: '#7a5a48', pant: '#4a3830', w: .96, style: 'bun', old: 1 },
});
// ---------- La Llorona, about 900*s tall, feet at (px, base). o.back, o.kneel, o.reach 0..1, o.sob, o.eyes 0..1, o.mouth 0..1
function lloronaHead(T, o = {}){                      // centred 0,0, about 300 wide
  const sway = Math.sin(T * 1.1) * 8;
  blob([[0, -205], [140, -160], [175, -20], [168 + sway, 200], [215 + sway, 420], [90, 400], [0, 430], [-90, 400], [-215 + sway, 420], [-168 + sway, 200], [-175, -20], [-140, -160]], '#07070d');
  if (o.back){ [-110, -55, 0, 55, 110].forEach((a, i) => curve([[a * .5, -180], [a, 40], [a * 1.3 + sway, 380]], 'rgba(130,150,200,.16)', 7)); return; }
  const face = [[0, -160], [88, -130], [112, -30], [92, 90], [48, 160], [0, 178], [-48, 160], [-92, 90], [-112, -30], [-88, -130]];
  blob(face, '#cfd6e4'); clipTo(face, () => { glow(-50, -60, 180, '255,255,255', .5); glow(80, 110, 200, '30,40,90', .7); });
  const e = o.eyes || 0; [-1, 1].forEach(d => { oval(d * 46, -22, 30, 22 + e * 8, '#0b0a14', d * .18); glow(d * 46, -22, 56, '20,16,40', .7); if (e > 0){ glow(d * 46, -22, 34, '190,220,255', .7 * e); oval(d * 46, -22, 5, 5, `rgba(235,245,255,${e})`); }
    curve([[d * 46, 0], [d * 52, 50], [d * 44, 96], [d * 50, 140]], 'rgba(20,22,50,.75)', 9 - e); const p = fr(T * .7 + (d > 0 ? .5 : 0)); oval(d * 48, 10 + p * 140, 5, 9, `rgba(170,200,255,${1 - p})`); });
  curve([[-4, 0], [-12, 44], [6, 50]], 'rgba(80,90,130,.55)', 5);
  const m = o.mouth || 0; blob([[-34, 98], [0, 92 - m * 8], [34, 98], [22, 110 + m * 56], [0, 114 + m * 70], [-22, 110 + m * 56]], '#14101e');
  [-1, 1].forEach(d => blob([[d * 4, -175], [d * 120, -130], [d * 138, 10], [d * 112, 190], [d * 150 + sway, 360], [d * 82 + sway, 250], [d * 100, 40], [d * 62, -100]], '#07070d'));
  for (let i = 0; i < 3; i++) curve([[-60 + i * 30, -170], [-92 + i * 14 + sway, -20], [-108 + i * 20 + sway, 180]], '#07070d', 5);
}
function llorona(px, base, s, T, o = {}){
  const kneel = o.kneel || 0, sob = o.sob ? Math.abs(Math.sin(T * 4.2)) * 9 : 0, fl = Math.sin(T * 1.4) * 18, reach = o.reach || 0;
  x.save(); x.translate(px, base); x.scale(s, s); glow(0, -430, 620, '170,200,255', .2);
  const drop = kneel * 260 + sob;
  const dress = [[-70, -700 + drop], [70, -700 + drop], [110, -560 + drop], [96, -440 + drop], [170 + fl * .5, -230 + drop * .5], [250 + fl, 0], [120 + fl * .6, -26], [30 + fl, 14], [-90 + fl * .7, -22], [-240 + fl * .4, 6], [-160, -230 + drop * .5], [-96, -440 + drop], [-110, -560 + drop]];
  blob(dress, '#dfe6f4'); clipTo(dress, () => { glow(150, -260, 340, '60,80,150', .6); glow(-120, -620, 260, '255,255,255', .5); [-130, -55, 25, 105, 175].forEach((a, i) => curve([[a * .3, -450 + drop], [a * .9 + fl * .4, -230], [a * 1.25 + fl, 10]], 'rgba(80,100,160,.3)', 13)); });
  [-1, 1].forEach(d => { const hx = d * lerp(132, 60, reach), hy = lerp(-330, -620, reach) + drop; taper([[d * 92, -640 + drop], [d * lerp(146, 170, reach), -500 + drop], [hx, hy]], 62, 34, '#d3dbee'); x.save(); x.translate(hx, hy + 14); x.rotate(d * lerp(0, -2.6, reach)); [-14, -4, 6, 16].forEach((q, i) => taper([[q * .6, 0], [q, 46 + (i % 2) * 8]], 11, 4, '#c6cde0')); x.restore(); });
  x.translate(0, -800 + drop); x.rotate((o.tilt || 0) + Math.sin(T * .6) * .02); x.scale(.64, .64); lloronaHead(T, o); x.restore();
}
// ---------- the river ----------
function riverside(T, o = {}){
  const y = o.y || 1050; sky('#030516', '#142048', '#3c4a78', y); stars(T, 110, y - 320, 7); moon(o.moon || 820, 380, 74, .36);
  hills(y, 90, 9, '#0c1228'); for (let i = 0; i < 6; i++) palm(60 + i * 200 + hs(i) * 70, y + 6, 190 + hs(i + 2) * 160, T, '#070b19', i);
  water(y, T, '#1c2a54', '#050814', '190,215,255', o.moon || 820);
}
function bank(T, y){
  blob([[-80, y + 40], [200, y - 20], [520, y + 10], [820, y - 30], [1160, y + 20], [1160, H + 80], [-80, H + 80]], '#10131f');
  for (let i = 0; i < 46; i++){ const px = hs(i + 2) * 1180 - 50, py = y + hs(i + 5) * 120; if (px > 300 && px < 800) continue; [-1, 0, 1].forEach(a => curve([[px + a * 8, py + 30], [px + a * 20, py - 50], [px + a * 40 + Math.sin(T * 1.6 + i) * 9, py - 110 - hs(i) * 60]], '#0a1a18', 6)); }
}
function sobRings(T, px, py, a = 1){ for (let i = 0; i < 4; i++){ const q = fr(T * .55 + i / 4); x.strokeStyle = `rgba(190,215,255,${(1 - q) * .5 * a})`; x.lineWidth = 5; x.beginPath(); x.arc(px, py, 40 + q * 260, -2.3, -.85); x.stroke(); } }
function shoes(px, py, s){ [[0, 0], [56, 12]].forEach(([a, b]) => { x.save(); x.translate(px + a * s, py + b * s); x.scale(s, s); oval(0, 16, 36, 9, 'rgba(0,0,0,.45)'); blob([[-30, 14], [-30, -10], [-18, -22], [-2, -18], [6, -4], [28, -2], [34, 8], [30, 15], [0, 17]], '#c4523c'); oval(-16, -16, 11, 6, '#3a140e'); line([[-6, -12], [2, 2]], '#f0d0a8', 5); line([[-28, 13], [31, 13]], '#f0e0c8', 4); x.restore(); }); }
function paperBoat(px, py, s, T){ x.save(); x.translate(px, py + Math.sin(T * 2 + px) * 7); x.rotate(Math.sin(T * 1.4 + px) * .08); x.scale(s, s); poly([[-60, 0], [60, 0], [36, 30], [-36, 30]], '#e8e2d0'); poly([[0, -56], [30, 0], [-30, 0]], '#cfc8b4'); x.restore(); oval(px, py + 36 * s, 70 * s, 7 * s, 'rgba(200,220,255,.18)'); }
const night = (fn, a = .34) => shade(fn, `rgba(10,18,56,${a})`);
function raf(px, py, s, T, o = {}){ night(() => human(px, py, s, T, 'rafael', o), o.dim || .34); }

// 1: the cry
BK.river = (T, k, t) => { cam(1.04 + k * .12, 540, 1000); riverside(T); llorona(760, 1085, .2, T, { back: 1, sob: 1 }); sobRings(T, 760, 900, up(t, 2.5, 1)); bank(T, 1440); mist(1090, T, .24, 30, 3, '150,170,220'); mist(1380, T, .16, 55, 9, '150,170,220'); fireflies(T, 10, 60, 1150, 960, 500, 4); vig(.6); };
BK.never = (T, k, t) => { cam(1.0 + ease(k) * .28, 560, 880); riverside(T, { y: 900, moon: 540 }); bank(T, 1360); llorona(560, 1420, .86, T, { back: 1, sob: 1 }); sobRings(T, 560, 720, .7); mist(1340, T, .26, 40, 5, '150,170,220'); vig(.7); };
// 2: the legend
BK.legend = (T, k, t) => { cam(1.05 + k * .1, 540, 960); riverside(T, { y: 820, moon: 250 }); bank(T, 1430); const w = ease(clamp(t / 6.4)); llorona(lerp(1120, 420, w), 1470 + Math.sin(T * 2) * 8, .76, T, { sob: 1, tilt: .1 }); mist(1400, T, .3, 60, 7, '160,180,230'); vig(.65); };
BK.lost = (T, k, t) => {
  cam(1.03 + k * .14, 540, 1150); riverside(T, { y: 880 }); [[0, 1.0], [1, .8]].forEach(([i, s]) => paperBoat(560 + i * 210 + t * (14 + i * 8), 1010 + i * 80 - t * 5, s, T)); bank(T, 1330);
  llorona(330, 1500, .76, T, { kneel: .8, sob: 1, tilt: .24, reach: up(t, 2.6, 2) * .45 }); shoes(660, 1420, 1.5); shoes(790, 1450, 1.2); glow(720, 1430, 190, '255,200,140', .16); mist(1100, T, .2, 30, 2, '150,170,220'); vig(.65);
};
BK.search = (T, k, t) => { cam(1.02 + k * .1, 540, 1000); riverside(T, { y: 940, moon: 800 }); const px = lerp(120, 900, k); group(.35, () => { x.save(); x.translate(0, 1900); x.scale(1, -1); llorona(px, 950, .5, T, { back: 1, noShadow: 1 }); x.restore(); }, 4); llorona(px, 960 + Math.sin(T * 1.6) * 10, .5, T, { sob: 1, reach: .3, tilt: Math.sin(T * .9) * .2 }); bank(T, 1500); mist(960, T, .34, 24, 11, '160,180,230'); vig(.65); };
// 3: the traveler
function road(T){ riverside(T, { y: 900, moon: 230 }); bank(T, 1180); poly([[330, 1190], [760, 1180], [1180, H], [-100, H]], '#1f1c28'); for (let i = 0; i < 40; i++) oval(120 + hs(i) * 860, 1260 + hs(i + 1) * 620, 6 + hs(i + 2) * 12, 4, 'rgba(150,140,170,.18)'); }
BK.walk = (T, k, t) => { cam(1.03 + k * .1, 540, 1150); road(T); raf(lerp(180, 620, k), 1700 - k * 90, .84 - k * .06, T, { walk: 1, smile: .4, hands: [[-170, -390], [230, -520]] }); const lx = lerp(180, 620, k) + 230 * .8, ly = 1700 - k * 90 - 520 * .8 + 110; glow(lx, ly, 330, '255,180,80', .36); rr(lx - 30, ly - 50, 60, 80, 14, '#c8922e'); oval(lx, ly - 12, 15, 24, '#fff0b8'); line([[lx, ly - 50], [lx - 4, ly - 108]], '#3a2a18', 7); fireflies(T, 14, 40, 900, 1000, 700, 8); vig(.62); };
BK.hears = (T, k, t) => { cam(1.1 + k * .14, 500, 820); road(T); sobRings(T + .4, 1010, 700, 1); x.save(); x.translate(430, 1150); x.scale(1.5, 1.5); const turn = up(t, .6, .35); night(() => { blob([[-250, 520], [-190, 230], [-70, 170], [70, 170], [190, 230], [250, 520]], '#b08a54'); head(T, 'rafael', { look: [turn * 1.2, -.1], wide: turn * .7, brow: turn * .7, mouth: turn * .2 }); }, .3); x.restore(); vig(.75); };
BK.white = (T, k, t) => { cam(1.0 + ease(k) * .34, 640, 900); riverside(T, { y: 950, moon: 640 }); bank(T, 1280); llorona(640, 1330, .72, T, { back: 1, sob: 1 }); mist(1290, T, .3, 40, 5, '160,180,230'); raf(90, 2060, 1.25, T, { noShadow: 1, look: [1, 0], dim: .8 }); vig(.75); };
BK.call = (T, k, t) => { cam(1.02 + k * .2, 620, 900); riverside(T, { y: 930, moon: 850 }); bank(T, 1300); llorona(700, 1350, .84, T, { back: 1, sob: T < 48.4, tilt: up(T, 50, 2) * .12 }); const talk = T > 46.1 && T < 47.9; const go = up(t, 2.6, 4); raf(lerp(100, 330, go), 1640, .8, T, { walk: go > .02 && go < .98, brow: .6, mouth: talk ? Math.abs(Math.sin(T * 12)) * .6 : .08, look: [1, -.1], hands: [[-170, -390], [lerp(170, 300, up(t, .5, .5)), lerp(-380, -610, up(t, .5, .5))]] }); mist(1320, T, .24, 40, 2, '160,180,230'); vig(.7); };
// 4: the warning
BK.stopped = (T, k, t) => { const turn = up(t, 1.8, 1.1); cam(1.1 + k * .2, 540, 640, 0, 0); riverside(T * .15, { y: 930 }); bank(T * .15, 1400); llorona(540, 1500, 1.02, T * (1 - up(t, 0, .4)), { back: turn < .5, tilt: turn >= .5 ? (1 - turn) * -.5 : turn * .3 }); group(.4 * up(t, .1, .2), () => fill('#02030a')); vig(.82); };
BK.mother = (T, k, t) => { cam(1.04 + k * .1, 540, 850); walls(T, '#6a4a34', 1500); glow(850, 1000, 800, '255,170,80', .34); oilLamp(880, 1400, T, 1); table(880, 1400, 340); x.save(); x.translate(470, 900); x.scale(1.45, 1.45); blob([[-260, 620], [-200, 250], [-70, 185], [70, 185], [200, 250], [260, 620]], '#7a5a48'); head(T, 'madre', { brow: .7, mouth: Math.abs(Math.sin(T * 9)) * .35, look: [.1, .1] }); x.restore(); sepia(.45); for (let i = 0; i < 60; i++) oval(hs(i + Math.floor(T * 12)) * W, hs(i + 3 + Math.floor(T * 12)) * H, 2, 2, 'rgba(255,240,210,.4)'); vig(.85); };
BK.close = (T, k, t) => {
  cam(1.03 + k * .1, 540, 900); riverside(T, { y: 880, moon: 860 }); bank(T, 1250);
  const come = up(t, 2.4, .12); if (!come){ llorona(830, 1080, .14, T, { back: 1 }); }
  const look = up(t, .4, .5); x.save(); x.translate(430, 1120); x.scale(1.42, 1.42); night(() => { blob([[-260, 560], [-200, 240], [-70, 175], [70, 175], [200, 240], [260, 560]], '#b08a54'); head(T, 'rafael', { wide: .4 + come * .6, brow: 1, mouth: .12 + come * .3, look: [1 - come * 2, -.1] }); }, .34); x.restore();
  if (come) llorona(930, 1900, 1.55, T, { tilt: -.28, eyes: up(t, 3.2, 1.6), mouth: up(t, 4.6, 1) * .35 });
  vig(.78);
};
// the chase
function trees(T, v){ for (let i = 0; i < 7; i++){ const px = fr(i / 7 + T * v) * 1500 - 200; palm(1300 - px, 1400, 700 + hs(i) * 500, T, '#060a18', i); } }
BK.run = (T, k, t) => { const j = Math.sin(T * 17) * 7; cam(1.06, 540, 1000, 0, j); sky('#030516', '#152048', '#34406a'); moon(850, 360, 66, .3); trees(T, .22); fill('#0e101c', -80, 1400, 1300, 700); for (let i = 0; i < 12; i++) rr(fr(i / 12 - T * 1.1) * 1400 - 150, 1500 + (i % 3) * 120, 130, 9, 4, 'rgba(160,160,200,.25)'); group(1 - up(t, 3.5, 2.5) * .5, () => llorona(lerp(150, 60, k), 1330, .5 - k * .1, T, { reach: 1, eyes: .8, tilt: .12 })); raf(640, 1690, .98, T, { run: 1, wide: 1, brow: 1, mouth: .55, lean: .2, look: [Math.sin(T * 3) > .5 ? -1.4 : .8, 0] }); mist(1420, T, .2, 200, 4, '140,160,210'); vig(.68); };
BK.fainter = (T, k, t) => { const j = Math.sin(T * 15) * 6; cam(1.02 + k * .22, 540, 1100, 0, j); sky('#030516', '#111a3e', '#2a3560'); moon(200, 380, 60, .3); hills(1150, 110, 2, '#0a1022'); trees(T * .6, .14); fill(grad(1300, H, [[0, '#171a28'], [1, '#07080f']]), -80, 1300, 1300, 700); [1, .55, .22].forEach((a, i) => { const q = up(t, i * 1.5, .3) * (1 - up(t, 1.4 + i * 1.5, 1.6)); if (q > 0) sobRings(T, 130, 1000, q * a * 1.4); }); raf(600 + k * 90, 1750 - k * 140, 1.0 - k * .2, T, { run: 1, wide: .8, brow: 1, mouth: .45, lean: .16, look: [-1, 0] }); vig(.7 + .15 * k); };
// 6: the door
BK.house = (T, k, t) => { cam(1.02 + k * .2, 540, 1150); exterior(T, { lit: .5, door: up(t, 1.6, .4) * (1 - up(t, 4.6, .4)) }); const g = up(t, 0, 2.6); if (t < 3.1) raf(lerp(-80, 540, g), 1750 - g * 380, .62 - g * .28, T, { run: g < .98, wide: .8, brow: 1, mouth: .4 }); mist(1380, T, .18, 50, 2, '150,170,220'); vig(.6); };
function hall(T){ walls(T, '#2c3650', 1420); shutterWindow(90, 430, 230, 340, T, 1); oilLamp(960, 1240, T, .8); table(960, 1240, 230); }
function door(open = 0){ rect(360, 420, 430, 1010, '#24140c'); rect(384, 444, 382, 976, '#5a3420'); [[420, 500], [590, 500], [420, 940], [590, 940]].forEach(([a, b]) => line([[a, b], [a + 130, b], [a + 130, b + 380], [a, b + 380], [a, b]], 'rgba(0,0,0,.4)', 9)); oval(730, 950, 17, 21, '#c8a050'); }
BK.lock = (T, k, t) => { const sl = jolt(t, [.25]); cam(1.04 + k * .14, 600, 950, sl * 12, sl * 6); hall(T); door(); const bolt2 = up(t, 1.1, .3); rr(640, 860, 130, 34, 8, '#8a909a'); rr(lerp(560, 660, bolt2), 866, 120, 22, 8, '#c4cad4'); raf(lerp(470, 510, bolt2), 1720, .92, T, { wide: .7 * (1 - up(t, 2.4, .6)), brow: .7, mouth: .2 + Math.abs(Math.sin(T * 5)) * .2 * (1 - up(t, 2.6, .6)), look: [.4, -.1], hands: [[-170, -390], [lerp(70, 180, bolt2), -860]], dim: .24 }); vig(.68); };
BK.silence = (T, k, t) => { cam(1.1 + k * .2, 540, 820); hall(0); door(); x.save(); x.translate(500, 930); x.scale(1.3, 1.3); night(() => { blob([[-260, 700], [-200, 240], [-70, 175], [70, 175], [200, 240], [260, 700]], '#b08a54'); const rel = up(t, 1.2, 1); head(T, 'rafael', { lid: 1 - rel * .9, brow: .6 - rel * .4, mouth: .12 * (1 - rel), look: [0, rel] }); }, .28); x.restore(); vig(.8); };
function print(px, py, s, r, a){ x.save(); x.translate(px, py); x.rotate(r); x.scale(s, s); x.globalAlpha = a; oval(0, 10, 30, 52, '#9fc4f0'); [-24, -10, 4, 18, 28].forEach((q, i) => oval(q, -52 - (2 - Math.abs(i - 1.5)) * 5, 8 - i * .6, 10 - i * .7, '#9fc4f0')); oval(-6, -6, 10, 24, 'rgba(255,255,255,.55)'); x.restore(); }
BK.prints = (T, k, t) => {
  const pan = up(t, 3.2, 3.6); cam(1.08 + k * .1, 540, 1100, 0, lerp(0, 160, pan));
  fill(grad(0, H, [[0, '#1a1c30'], [1, '#2c1a14']])); for (let i = -1; i < 12; i++) line([[540 + (i - 5) * 70, 300], [540 + (i - 5) * 300, H + 200]], 'rgba(0,0,0,.5)', 6);
  rect(350, -200, 380, 700, '#04040a'); rect(334, -200, 16, 700, '#3b2b2a'); rect(730, -200, 16, 700, '#3b2b2a'); rect(-200, 500, 550, 20, '#140c0a'); rect(730, 500, 550, 20, '#140c0a'); glow(540, 420, 320, '120,150,230', .25);
  for (let i = 0; i < 9; i++){ const a = up(t, .2 + i * .5, .25); if (a > 0){ const u = i / 8, py = lerp(560, 1500, u); print(540 + (i % 2 ? 1 : -1) * (36 + u * 60), py, .55 + u * .75, Math.PI + (i % 2 ? -.12 : .12), a * .85); } }
  const drip = fr(T * .8); oval(560, 700 + drip * 200, 6, 10, `rgba(160,200,255,${1 - drip})`); vig(.75);
};
// 7: the face
function darkRoom(T){ walls(T, '#141a30', 1420); shutterWindow(690, 430, 220, 330, T, 1); rect(60, 1240, 420, 180, '#1c1020'); rr(60, 1180, 420, 130, 40, '#3a2040'); }
BK.bedroom = (T, k, t) => { cam(1.0 + ease(k) * .3, 520, 800); darkRoom(T); llorona(520, 1520, .9, T, { back: t < .9, sob: 0, tilt: up(t, 1, 1) * .18, eyes: up(t, 1.3, .6) }); group(.5 * (1 - up(t, .9, 1)), () => fill('#02030a')); mist(1430, T, .3, 30, 6, '130,160,220'); vig(.82); };
BK.face = (T, k, t) => { const talk = T > 106.76 && T < 108.9 ? Math.abs(Math.sin((T - 106.76) * 9)) : 0; cam(1.0 + k * .3, 540, 880); fill(grad(0, H, [[0, '#050716'], [1, '#0b1028']])); glow(540, 860, 800, '110,150,230', .3); x.save(); x.translate(540, 880 + Math.sin(T * 1.3) * 10); x.scale(2.5, 2.5); x.rotate(Math.sin(T * .7) * .07); lloronaHead(T, { eyes: up(t, .2, .8), mouth: .06 + talk * .5 }); x.restore(); for (let i = 0; i < 26; i++){ const p = fr(hs(i) + T * .5); oval(hs(i + 4) * W, p * H, 3, 9, `rgba(160,195,255,${Math.sin(p * Math.PI) * .5})`); } vig(.85); };
BK.sting = (T, k, t) => { const z = up(t, 0, .2), s = Math.sin(T * 90) * 20; cam(1 + t * .4, 540, 900, s, s * .5); fill('#060a1c'); glow(540, 900, 950, '150,190,255', .5); x.save(); x.translate(540, 920); x.scale(lerp(3, 4.9, z), lerp(3, 4.9, z)); lloronaHead(T * 3, { eyes: 1, mouth: 1 }); x.restore(); if (fr(T * 15) < .3) fill('rgba(220,235,255,.2)'); vig(.8); };
BK.forgotten = (T, k, t) => { fill('#000'); const a = up(t, .3, 1.2) * (1 - up(t, 4.0, .6)); group(a * .6, () => { cam(1 + k * .1, 540, 900); water(960, T, '#10193a', '#000000', '170,200,255', 540); llorona(540 - k * 60, 970, .42, T, { back: 1, sob: 1 }); mist(970, T, .5, 20, 3, '150,170,220'); }); };
BK.disclaimer = (T, k, t) => {
  fill(grad(0, H, [[0, '#03050f'], [.5, '#0c1430'], [1, '#03040a']])); glow(540, 900, 700, '70,110,190', .14); const a = up(t, .1, .6); x.save(); x.globalAlpha = a; x.textAlign = 'center';
  x.font = 'bold 70px Georgia, serif'; x.fillStyle = '#b9d2ff'; x.fillText('FOLKLORE NOTE', 540, 560); line([[380, 602], [700, 602]], '#6a8ad0', 6);
  x.font = '50px Georgia, serif'; x.fillStyle = '#eef0f6'; ['An original fictional story', 'inspired by Latin American', 'folklore.', '', 'Versions of La Llorona', 'differ from place to place.'].forEach((l, i) => x.fillText(l, 540, 720 + i * 76)); x.restore();
  group(a, () => { paperBoat(470, 1400, 1.1, T); paperBoat(660, 1450, .8, T); });
};
