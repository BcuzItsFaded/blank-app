// Covina film: new paper pieces built with the Red Paper-cut engine (paper.js / motifs.js). Every piece is cut paper: fill + holes + inset contour.
import { PAL, piece, fill, cut, cutTaper, trace, inset, within, Pl, P, curve, rnd, canvas, finishPaper } from './paper.js';
import { sawRow, sawEdge, crescent, crescentRows, swirl, doubleSwirl, rosette, plum, coin, dots, taper, along, cloudCut } from './motifs.js';

// ---------- a suburban house: gabled roof with sawtooth shingles, chimney, panes as holes, door, porch light, string of lights ----------
// origin = bottom centre of the wall. returns piece with .wins [{x,y,w,h}] (window panes box, for backlight), .porch {x,y}, .door {x,w,h}
export function suburbHouse(o = {}) {
  const w = o.w || 520, h = o.h || 210, rh = o.rh || 150, col = o.col || PAL.red, seed = o.seed || 7;
  const wins = o.wins || [{ x: -w * .3, y: -h * .56, w: 96, h: 88 }, { x: w * .3, y: -h * .56, w: 96, h: 88 }];
  const door = o.door || { x: 0, w: 66, h: h * .72 };
  const porch = { x: door.x + 62, y: -h * .62 };
  const box = [-w / 2 - 70, -h - rh - 70, w / 2 + 70, 14];
  const p = piece(box, g => {
    const ridge = -h - rh, eave = -h + 12, ov = 48;
    // chimney (behind the roof)
    const chx = w * .25, chim = Pl([[chx - 20, ridge + rh * .28], [chx - 20, ridge - 22], [chx + 20, ridge - 22], [chx + 20, ridge + rh * .5]], true, .35, seed + 3);
    fill(g, q => trace(q, chim), col); swirl(g, chx, ridge - 4, 8, 1.3, 3, 0, 1);
    // roof
    const roof = Pl([[-w / 2 - ov, eave + 10], [-w / 2 - ov + 14, eave - 2], [0, ridge], [w / 2 + ov - 14, eave - 2], [w / 2 + ov, eave + 10], [w / 2 - 10, eave + 22], [-w / 2 + 10, eave + 22]], true, .4, seed);
    fill(g, q => trace(q, roof), col);
    for (let k = 0; k < 5; k++) {
      const y = ridge + 34 + (eave - 6 - ridge - 34) * k / 4.2, f = (y - ridge) / (eave - ridge), half = (w / 2 + ov - 14) * f - 12;
      if (half > 20) { sawRow(g, [[-half, y], [half, y]], 10, 10, -1, .72); cutTaper(g, [[-half - 3, y + 3], [0, y + 4], [half + 3, y + 3]], 2.2); }
    }
    rosette(g, 0, ridge + rh * .42, 24, 8, 0, .2);                       // gable rosette
    dots(g, along([[-w / 2 - ov + 22, eave + 15], [w / 2 + ov - 22, eave + 15]], 24).map(s => [s.x, s.y]), 3.3);   // string of lights along the eave
    // wall
    const wall = Pl([[-w / 2, eave + 20], [w / 2, eave + 20], [w / 2 + 4, 0], [-w / 2 - 4, 0]], true, .3, seed + 1);
    fill(g, q => trace(q, wall), col);
    // windows: 4 panes each (muntins stay as paper), carved frame line
    for (const wn of wins) {
      const pw = (wn.w - 8) / 2, ph = (wn.h - 8) / 2;
      cut(g, q => { for (const dx of [-1, 1]) for (const dy of [-1, 1]) q.rect(wn.x + dx * (pw / 2 + 2) - pw / 2, wn.y + dy * (ph / 2 + 2) - ph / 2, pw, ph); });
      cut(g, q => { q.rect(wn.x - wn.w / 2 - 12, wn.y - wn.h / 2 - 12, wn.w + 24, wn.h + 24); q.rect(wn.x - wn.w / 2 - 9, wn.y - wn.h / 2 - 9, wn.w + 18, wn.h + 18); }, 'evenodd');
      cutTaper(g, [[wn.x - wn.w / 2 - 14, wn.y + wn.h / 2 + 24], [wn.x, wn.y + wn.h / 2 + 26], [wn.x + wn.w / 2 + 14, wn.y + wn.h / 2 + 24]], 3);   // sill
    }
    // door: carved outline, three small panes, knob hole, wreath
    cut(g, q => { q.rect(door.x - door.w / 2, -door.h, door.w, door.h); q.rect(door.x - door.w / 2 + 4, -door.h + 4, door.w - 8, door.h - 4); }, 'evenodd');
    cut(g, q => { for (let i = 0; i < 3; i++) q.rect(door.x - door.w / 2 + 12, -door.h + 14 + i * 18, door.w - 24, 12); });
    cut(g, q => { q.moveTo(door.x + door.w / 2 - 12, -door.h * .44); q.arc(door.x + door.w / 2 - 12, -door.h * .44, 3.4, 0, 7); });
    rosette(g, door.x, -door.h * .5 + 8, 12, 10, 0, .5);
    // porch light hole
    cut(g, q => { q.moveTo(porch.x + 8, porch.y); q.arc(porch.x, porch.y, 8, 0, 7); });
    // skirting
    within(g, wall, () => { g.save(); g.beginPath(); g.rect(-w, -16, w * 2, 16); g.clip(); crescentRows(g, -w / 2, -14, w / 2, -2, 8, 3, 0, .7); g.restore(); });
    cutTaper(g, [[-w / 2, -19], [0, -20], [w / 2, -19]], 2.4);
    inset(g, wall, 4, 1.6, col); inset(g, roof, 4, 1.6, col);
  }, { seed, col, ss: o.ss || 2 });
  p.wins = wins; p.door = door; p.porch = porch; p.wallH = h; return p;
}

// ---------- palm tree (red/indigo paper): origin = base of trunk ----------
export function palm(o = {}) {
  const col = o.col || PAL.red, seed = o.seed || 21, H = o.h || 420;
  return piece([-230, -H - 150, 230, 10], g => {
    const lean = o.lean ?? 14, tr = [[-9, 0], [9, 0], [6 + lean * .3, -H * .5], [4 + lean, -H], [-4 + lean, -H], [-6 + lean * .3, -H * .5]];
    fill(g, q => trace(q, Pl(tr, true, .5, seed)), col);
    for (let y = -16; y > -H + 10; y -= 17) { const f = -y / H; crescent(g, lean * f * f * .9, y, 11 - 3 * f, Math.PI * .1, Math.PI * .9, 3.2); }
    const cx = lean, cy = -H;
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI * (.08 + .84 * k / 8), L = 150 + 45 * Math.sin(k * 1.9 + seed) , droop = 42 + 26 * Math.abs(Math.cos(a)), side = Math.cos(a) < 0 ? -1 : 1;
      const cl = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = cx + Math.cos(a) * L * u, y = cy + Math.sin(a) * L * u * .55 + droop * u * u; cl.push([x, y]); }
      const poly = [], back = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, a0 = cl[Math.max(0, i - 1)], b0 = cl[Math.min(14, i + 1)], dx = b0[0] - a0[0], dy = b0[1] - a0[1], l = Math.hypot(dx, dy) || 1;
        const wd = (14 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 2) * (i % 2 ? 1 : .45);
        poly.push([cl[i][0] - dy / l * wd, cl[i][1] + dx / l * wd]); back.push([cl[i][0] + dy / l * wd, cl[i][1] - dx / l * wd]);
      }
      fill(g, q => trace(q, Pl(poly.concat(back.reverse()), true, .35, seed + k)), col);
      cutTaper(g, cl.slice(2, 12), 2.2);
    }
    fill(g, q => { q.arc(cx, cy, 12, 0, 7) }, col);
  }, { seed, col, ss: o.ss || 1.5 });
}

// ---------- the cut figure of a man in a Santa hat (no face, no hands, nothing carried). Deep red = "a piece of the wrong shape". origin = ground at the feet ----------
export function hatMan(o = {}) {
  const col = o.col || PAL.nian, seed = o.seed || 33, S = o.s || 1;
  return piece([-70, -330, 70, 8], g => {
    g.scale(S, S);
    const coat = Pl([[-30, -150], [-24, -230], [-8, -246], [8, -246], [24, -230], [30, -150], [38, -70], [-38, -70]], true, .5, seed);
    fill(g, q => trace(q, coat), col);
    const hem = sawEdge([[-40, -70], [40, -70]], 11, 12, 1, .5, seed);
    fill(g, q => trace(q, [[-38, -80], ...hem, [38, -80]]), col);
    fill(g, q => q.arc(0, -266, 17, 0, 7), col);                                              // head (no face)
    fill(g, q => trace(q, Pl([[-19, -272], [17, -276], [34, -330 + 60], [14, -328 + 40], [-4, -312]], true, .4, seed + 2)), col);   // hat
    fill(g, q => q.arc(36, -270 + 0, 7, 0, 7), col);                                          // hat pom
    cut(g, q => { q.rect(-31, -176, 62, 6); });                                                // belt line (a slit)
    cutTaper(g, [[0, -240], [0, -200], [0, -150]], 2.4);
    cutTaper(g, [[-24, -222], [-30, -150]], 2); cutTaper(g, [[24, -222], [30, -150]], 2);
    inset(g, coat, 3.2, 1.4, col);
  }, { seed, col, ss: o.ss || 2 });
}
export function foot(o = {}) { return piece([-14, -10, 22, 8], g => { fill(g, q => trace(q, Pl([[-12, -8], [14, -8], [20, 6], [-12, 6]], true, .3, 3)), o.col || PAL.nian); }, { ss: 2, col: o.col || PAL.nian }); }

// ---------- a plum-blossom light: red disc with a plum hole (backlit with warm light when "on") ----------
export function blossomDisc(r = 60, col = PAL.red) {
  return piece([-r - 10, -r - 10, r + 10, r + 10], g => {
    const ring = Pl([...Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.2832; return [Math.cos(a) * r * (i % 2 ? .94 : 1), Math.sin(a) * r * (i % 2 ? .94 : 1)]; })], true, .3, 5);
    fill(g, q => trace(q, ring), col); plum(g, 0, 0, r * .62, -Math.PI / 2);
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 6.2832 / 5 + .31; cut(g, q => { q.moveTo(Math.cos(a) * r * .86 + 3.4, Math.sin(a) * r * .86); q.arc(Math.cos(a) * r * .86, Math.sin(a) * r * .86, 3.4, 0, 7); }); }
    inset(g, ring, 3.4, 1.4, col);
  }, { ss: 2, col });
}

// ---------- flames: sawtooth tongue ----------
export function flame(w = 90, h = 220, seed = 1, col = PAL.red) {
  return piece([-w, -h - 20, w, 12], g => {
    const pts = [[-w * .5, 0], [-w * .55, -h * .3], [-w * .3, -h * .45], [-w * .38, -h * .85], [-w * .08, -h * .62], [0, -h], [w * .1, -h * .6], [w * .38, -h * .8], [w * .34, -h * .42], [w * .56, -h * .28], [w * .5, 0]];
    const poly = Pl(pts, true, .6, seed); fill(g, q => trace(q, poly), col);
    taper(g, [[0, -10], [-w * .08, -h * .4], [0, -h * .72]], 6); taper(g, [[-w * .3, -10], [-w * .35, -h * .25]], 4); taper(g, [[w * .3, -10], [w * .36, -h * .25]], 4);
    dots(g, [[0, -h * .15], [-w * .18, -h * .2], [w * .18, -h * .2]], 3.4);
    inset(g, poly, 3.4, 1.4, col);
  }, { ss: 2, seed, col });
}

// ---------- tabletop objects (origin = centre) ----------
const R = (g, x, y, w, h) => trace(g, Pl([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, .4, (x * 7 + y) | 0));
export function calendar(col = '#f2e8d0') {
  return piece([-150, -190, 150, 190], g => {
    fill(g, q => R(q, -140, -180, 280, 360), col);
    fill(g, q => R(q, -140, -180, 280, 70), PAL.red);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const x = -112 + c * 34, y = -90 + r * 46; cut(g, q => q.rect(x - 11, y - 14, 22, 28)); }
    cutTaper(g, [[-120, -100], [0, -98], [120, -100]], 2.4);
    for (const x of [-70, 70]) cut(g, q => { q.moveTo(x + 8, -182); q.arc(x, -182, 8, 0, 7); });
  }, { ss: 1.6, col });
}
export function stampRing(r = 62) {
  return piece([-r - 8, -r - 8, r + 8, r + 8], g => {
    fill(g, q => { q.arc(0, 0, r, 0, 7); }, PAL.red); cut(g, q => { q.arc(0, 0, r - 12, 0, 7); }); cut(g, q => { q.rect(-r * .55, -3, r * 1.1, 6); q.rect(-3, -r * .55, 6, r * 1.1); });
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; cut(g, q => { q.moveTo(Math.cos(a) * (r - 6) + 2.2, Math.sin(a) * (r - 6)); q.arc(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6), 2.2, 0, 7); }); }
  }, { ss: 2, col: PAL.red });
}
export function envelope() {
  return piece([-190, -120, 190, 120], g => {
    fill(g, q => R(q, -180, -110, 360, 220), '#f2e8d0');
    const flap = Pl([[-180, -110], [0, 10], [180, -110]], true, .4, 5); fill(g, q => trace(q, flap), '#e5d9bc');
    cutTaper(g, [[-176, 106], [-30, -30]], 2.4); cutTaper(g, [[176, 106], [30, -30]], 2.4);
    cut(g, q => { q.moveTo(70, 40); q.arc(55, 40, 15, 0, 7); });          // a hole where the money was
    cut(g, q => { q.rect(-120, 56, 90, 7); });
  }, { ss: 1.6, col: '#f2e8d0' });
}
export function signHalf(side = 1) {      // a hanging JOB sign, cut in two along a sawtooth break
  return piece([-170, -110, 170, 110], g => {
    const edge = []; for (let y = -100; y <= 100; y += 20) edge.push([side * ((y / 20) % 2 ? 6 : -6), y]);
    const poly = side > 0 ? [[-160, -100], ...edge, [160, 100], [-160, 100]].map(p => p) : [[160, -100], ...edge, [-160, 100], [160, 100]];
    const pts = side > 0 ? [[6, -100], [160, -100], [160, 100], [6, 100], ...edge.slice().reverse()] : [[-160, -100], [-6, -100], ...edge, [-6, 100], [-160, 100]];
    fill(g, q => trace(q, Pl(pts, true, .4, side + 9)), '#d9c9a0');
    for (let k = 0; k < 3; k++) cutTaper(g, [[side * 40, -60 + k * 50], [side * 110, -60 + k * 50]], 7);
  }, { ss: 1.6, col: '#d9c9a0' });
}
export function parcel() {
  return piece([-200, -150, 200, 120], g => {
    fill(g, q => R(q, -190, -90, 380, 200), '#c9a46a');
    cutTaper(g, [[-190, -20], [0, -18], [190, -20]], 3); cutTaper(g, [[0, -90], [0, 110]], 3);
    for (let x = -170; x < 170; x += 40) cutTaper(g, [[x, 60], [x + 20, 60]], 2.4);
    fill(g, q => trace(q, Pl([[-190, -90], [-110, -140], [110, -140], [190, -90]], true, .4, 4)), '#b5905a');
  }, { ss: 1.6, col: '#c9a46a' });
}
export function suitFolded() {
  return piece([-170, -100, 170, 100], g => {
    const body = Pl([[-160, -70], [160, -70], [165, 80], [-165, 80]], true, .5, 8); fill(g, q => trace(q, body), PAL.red);
    const trim = sawEdge([[-165, 52], [165, 52]], 12, 16, 1, .4, 3); fill(g, q => trace(q, [[-165, 80], [165, 80], ...trim.slice().reverse()]), '#f2e8d0');
    fill(g, q => R(q, -165, -20, 330, 14), '#2a2a2a');
    inset(g, body, 3.4, 1.4, PAL.red);
  }, { ss: 1.6, col: PAL.red });
}
export function folder(col = '#d9c9a0') {
  return piece([-130, -100, 130, 100], g => {
    fill(g, q => trace(q, Pl([[-120, -80], [-30, -80], [-18, -94], [120, -94], [120, 90], [-120, 90]], true, .4, 12)), col);
    cutTaper(g, [[-90, -40], [90, -40]], 2.6); cutTaper(g, [[-90, -10], [60, -10]], 2.6); cutTaper(g, [[-90, 20], [30, 20]], 2.6);
  }, { ss: 1.4, col });
}
export function toothStrip(n = 8) {
  return piece([-40 * n / 2 - 20, -50, 40 * n / 2 + 20, 50], g => {
    fill(g, q => R(q, -40 * n / 2 - 10, -40, 40 * n + 20, 80), '#f2e8d0');
    for (let i = 0; i < n; i++) { const x = -40 * n / 2 + 20 + i * 40; cut(g, q => { q.moveTo(x - 12, -22); q.quadraticCurveTo(x, -34, x + 12, -22); q.lineTo(x + 9, 18); q.quadraticCurveTo(x, 28, x - 9, 18); q.closePath(); }); }
  }, { ss: 1.4, col: '#f2e8d0' });
}
export function magnifier() {
  return piece([-100, -100, 160, 190], g => {
    fill(g, q => { q.arc(0, 0, 80, 0, 7); }, '#d9c9a0'); cut(g, q => { q.arc(0, 0, 62, 0, 7); });
    fill(g, q => trace(q, Pl([[54, 62], [70, 50], [140, 150], [124, 164]], true, .3, 6)), '#8a5a32');
  }, { ss: 1.6, col: '#d9c9a0' });
}
export function planeCut(col = '#f2e8d0') {
  return piece([-130, -70, 130, 70], g => {
    const body = Pl([[-120, 0], [-30, -10], [-110, -52], [-84, -54], [30, -12], [110, -6], [128, 6], [60, 12], [-30, 14], [-84, 54], [-110, 52], [-30, 12]], true, .5, 3);
    fill(g, q => trace(q, body), col); cutTaper(g, [[-100, 0], [60, 2]], 2.4); inset(g, body, 3, 1.2, col);
  }, { ss: 1.6, col });
}
export function bellCut() {
  return piece([-70, -90, 70, 90], g => {
    const b = Pl([[-8, -80], [8, -80], [30, -50], [34, 10], [58, 50], [-58, 50], [-34, 10], [-30, -50]], true, .5, 4); fill(g, q => trace(q, b), '#d9a93f');
    fill(g, q => { q.arc(0, 62, 12, 0, 7); }, '#d9a93f'); cutTaper(g, [[-20, -40], [-24, 10], [-30, 40]], 3); rosette(g, 0, -4, 14, 6, 0, .2); inset(g, b, 3, 1.2, '#d9a93f');
  }, { ss: 1.6, col: '#d9a93f' });
}
// small figure silhouette (one of the family): head + shoulders; used inside lit windows
export function silhouette(g, x, y, s, col = 'rgba(78,12,10,.92)') { g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y - 12 * s, 7 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 12 * s, 13 * s, 17 * s, 0, Math.PI, 0); g.fill(); g.restore(); }
