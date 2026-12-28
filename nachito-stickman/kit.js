// El Nahual — dressed stickman figures, animation helpers, props and scene dressing.
// Loaded after the main script: every function reads the shared globals (g, W, H, T, S, ez, seg, ...) at call time.
// ------------------------------------------------------------------ figure engine
const [SPR, sx_] = (() => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; return [c, c.getContext('2d')] })();
let NOW = 0; let LH = { x: 0, y: 0, s: 1, flip: 1, ang: 0 };                          // current film time (set every frame)
let AMB = 'rgba(8,12,44,.34)';        // ambient grade laid over figures (moonlit blue)
let RIMC = 'rgba(150,172,255,.85)';   // rim-light colour
let RIMX = -1;                        // which side the light comes from (-1 left, 1 right)
let WARM = null;                      // {x,y,r,a,col} point light that warms nearby figures
const SKIN = ['#e3b48f', '#c98f66', '#a8714d', '#efc7a3', '#8f5a3c'];

// outfits: shirt kind, colours, hat, hair
const OUT = {
  daniel:  { skin: 0, top: 'hoodie', topc: '#b4473a', trim: '#e9dcc0', pants: '#33507f', shoes: '#e9e2cf', sole: '#2a2a33', hair: 'short', hairc: '#2a1a12', brow: 0 },
  pajama:  { skin: 0, top: 'tee', topc: '#7b93d4', trim: '#dfe6ff', pants: '#7b93d4', shoes: null, hair: 'tuft', hairc: '#2a1a12', check: 1 },
  dad:     { skin: 1, top: 'plaid', topc: '#8d2b2b', trim: '#251010', pants: '#3a4c74', shoes: '#4b2f1d', sole: '#1e120a', hat: 'sombrero', hatc: '#d9b76d', hair: 'short', hairc: '#1c120c', stache: 1, belt: '#6a4a24', buckle: '#e8c860' },
  mom:     { skin: 3, top: 'blouse', topc: '#efe3cc', trim: '#c4372f', skirt: '#2c7b78', hem: '#efe3cc', shoes: '#5a3a24', hair: 'long', hairc: '#160e0e', apron: 0, brow: 0 },
  grandma: { skin: 2, legc: '#2a1c18', top: 'blouse', topc: '#cdc2a6', trim: '#6b2a2a', skirt: '#7b2838', hem: '#d9b05a', apron: '#e9e1cf', shawl: '#31456f', shawl2: '#c9a24b', fringe: '#eadfc2', shoes: '#2a1c18', hair: 'bun', hairc: '#d4d6dc', wrinkle: 1 },
  vilM:    { skin: 1, top: 'poncho', topc: '#6a2f2f', trim: '#d8b45c', pants: '#2b3350', shoes: '#3a2418', hat: 'sombrero', hatc: '#bfa063', hair: 'short', hairc: '#14100c' },
  vilM2:   { skin: 2, top: 'plaid', topc: '#2f5a4a', trim: '#101a16', pants: '#4a3b2a', shoes: '#2a1a12', hat: 'straw', hatc: '#c9b27a', hair: 'short', hairc: '#14100c', stache: 1 },
  vilW:    { skin: 3, top: 'blouse', topc: '#e8dcc4', trim: '#b83a3a', skirt: '#3b4f8a', hem: '#e8dcc4', shawl: '#7a2f3f', shawl2: '#e1c070', fringe: '#e8dcc4', shoes: '#4a2f20', hair: 'braid', hairc: '#171010' },
  vilW2:   { skin: 2, top: 'blouse', topc: '#d8d0b8', trim: '#2f7a5a', skirt: '#8a3a2a', hem: '#d9b05a', apron: '#e9e1cf', shoes: '#33211a', hair: 'bun', hairc: '#2a2220' },
  vilM3:   { skin: 0, top: 'jacket', topc: '#3a3f55', trim: '#d4d0c0', pants: '#2a2d3d', shoes: '#241a14', hat: 'cap', hatc: '#2a2d3d', hair: 'short', hairc: '#201610' },
  neighW:  { skin: 3, top: 'blouse', topc: '#ccd0d8', trim: '#58607a', skirt: '#585d78', hem: '#ccd0d8', shawl: '#6b7390', shawl2: '#b8bdd0', fringe: '#ccd0d8', shoes: '#2a2a33', hair: 'bun', hairc: '#2a2a30' },
  neighM:  { skin: 1, top: 'jacket', topc: '#4a4f66', trim: '#c9c9bf', pants: '#2c2f40', shoes: '#22222a', hat: 'cap', hatc: '#33364a', hair: 'short', hairc: '#1c1a1a' },
};
const DEF = { s: 1.6, lw: 9, la: [.1, .1], ra: [-.1, -.1], ll: [.06, .06], rl: [-.06, -.06], lean: 0, tilt: 0, lift: 0, eyes: 1, look: 0, mouth: 0, flip: 1, alpha: 1, rim: false, glow: 0, lenL: 1, lenA: 1, brow: 0, sil: 0, plant: 1, shadow: 1, idle: 1, seed: 0, mo: 1, amb: null, rimc: null };
const hs = (c, k) => { // shade a #rrggbb colour by factor k (k<1 darker)
  const n = parseInt(c.slice(1), 16), r = Math.min(255, (n >> 16) * k | 0), gg = Math.min(255, ((n >> 8) & 255) * k | 0), b = Math.min(255, (n & 255) * k | 0); return `rgb(${r},${gg},${b})` };

// walk cycle: returns limb angle pairs [upper, lower] for ph (radians), a = stride amplitude, hurry bends the knees more
function gait(ph, a = .5, run = 0) {
  const leg = p => { const th = Math.sin(p) * a, kb = (.25 + .75 * Math.max(0, Math.cos(p))) * (.7 + .8 * run) * a * 1.5; return [th, th - kb] };
  const arm = p => { const th = -Math.sin(p) * a * (.9 + .5 * run), el = .35 + .5 * run + Math.max(0, Math.cos(p)) * .35; return [th, th + el] };
  return { ll: leg(ph), rl: leg(ph + Math.PI), la: arm(ph), ra: arm(ph + Math.PI), lift: 0 };
}

function man(x, gy, o = {}) {
  const pre = OUT[o.outfit] || {}; if (o.rim && o.col === BLK) o = Object.assign({ sil: 1 }, o);
  o = Object.assign({}, DEF, pre, o); const sd = o.seed * 1.7 + x * .013, br = Math.sin(NOW * 2.1 + sd) * o.idle, sway = Math.sin(NOW * .9 + sd * 2) * o.idle;
  const blink = o.eyes && o.eyes < 3 && fr(NOW * .31 + sd * .37) < .035;
  const skin = SKIN[o.skin || 0], dk = c => c ? hs(c, .72) : c;
  const L1 = 62 * o.lenL, A1 = 50 * o.lenA, ext = (a, b) => L1 * (Math.cos(a) + Math.cos(b));
  const hipY = -(o.plant ? Math.max(ext(o.ll[0], o.ll[1]), ext(o.rl[0], o.rl[1]), 40) : 124 * o.lenL) - o.lift + br * .8;
  const lean = o.lean + sway * .008 * o.idle, SP = 92;
  const hip = [0, hipY], sh = [Math.sin(lean) * SP, hipY - Math.cos(lean) * SP + br * .9];
  const hcx = sh[0] + Math.sin(lean) * 36, hcy = sh[1] - Math.cos(lean) * 36, hr = 31, ang = o.tilt + lean * .4 + sway * .012 * o.idle;
  const SW = 18;                                      // half shoulder width of the garment
  const bb = { x0: x - 230 * o.s, x1: x + 230 * o.s, y0: gy - 360 * o.s, y1: gy + 60 * o.s }; if (o.rot) { bb.x0 -= 150 * o.s; bb.x1 += 150 * o.s; bb.y1 += 320 * o.s }
  const X0 = Math.max(0, bb.x0 | 0), Y0 = Math.max(0, bb.y0 | 0), X1 = Math.min(W, Math.ceil(bb.x1)), Y1 = Math.min(H, Math.ceil(bb.y1));
  if (X1 <= X0 || Y1 <= Y0) return [[0, 0], [0, 0]];
  const gprev = g; g = sx_; sx_.setTransform(1, 0, 0, 1, 0, 0); sx_.globalCompositeOperation = 'source-over'; sx_.globalAlpha = 1; sx_.clearRect(X0, Y0, X1 - X0, Y1 - Y0);
  g.save(); g.translate(x, gy); if (o.rot) g.rotate(o.rot); g.scale(o.s * o.flip, o.s); g.lineCap = 'round'; g.lineJoin = 'round';
  const P = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
  const seg2 = (p0, a, b, l1, l2) => { const k = P(p0, a, l1); return [k, P(k, b, l2)] };
  const line = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke() };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill() };
  const nrm = [Math.cos(lean), Math.sin(lean)];
  const at = (p, nx, ny) => [p[0] + nrm[0] * nx - Math.sin(lean) * ny * -1, p[1] + nrm[1] * nx - Math.cos(lean) * ny * -1];   // local torso coords: nx across, ny up the spine
  const sp = (k) => [hip[0] + (sh[0] - hip[0]) * k, hip[1] + (sh[1] - hip[1]) * k];
  const ofs = (k, nx) => { const p = sp(k); return [p[0] + nrm[0] * nx, p[1] + nrm[1] * nx] };
  // arms: attach near shoulders; leg roots at hips
  const lA0 = ofs(.96, -SW + 7), rA0 = ofs(.96, SW - 7);
  const lLg = seg2([hip[0] - 8, hip[1]], o.ll[0], o.ll[1], L1, L1), rLg = seg2([hip[0] + 8, hip[1]], o.rl[0], o.rl[1], L1, L1);
  const lAr = seg2(lA0, o.la[0], o.la[1], A1, A1), rAr = seg2(rA0, o.ra[0], o.ra[1], A1, A1);
  const sleeveLong = ['hoodie', 'plaid', 'blouse', 'jacket', 'tee'].includes(o.top), sleeveC = o.topc, pantsC = o.pants || o.skirt || '#222', shoeC = o.shoes;
  const drawLeg = (lg, c) => { // trousers (or bare lower leg under skirt) + shoe
    const [kn, ft] = lg; if (o.skirt) { line([P(kn, (kn[0]-ft[0])*0, 0), ft], 11, o.legc || skin); } else { line([[kn[0] - (lg === lLg ? 0 : 0), kn[1]], ft], 17, c); line([[(lg === lLg ? hip[0] - 8 : hip[0] + 8), hip[1]], kn], 19, c) }
    if (shoeC) { g.fillStyle = shoeC; g.beginPath(); g.ellipse(ft[0] + 9, ft[1] + 1, 18, 8.5, 0, 0, 7); g.fill(); if (o.sole) { g.fillStyle = o.sole; g.fillRect(ft[0] - 8, ft[1] + 6, 34, 4) } }
    else { g.fillStyle = skin; g.beginPath(); g.ellipse(ft[0] + 8, ft[1], 14, 7, 0, 0, 7); g.fill() } };
  const drawArm = (ar, back) => { const [el, hd] = ar, sc = back ? hs(sleeveC, .72) : sleeveC, sleeve = o.top === 'poncho' || o.top === 'jacket' || sleeveLong;
    if (o.shawl && !o.top.includes('tee')) { }
    line([ar.shoulder, el], 15, sc); line([el, hd], o.top === 'tee' ? 11 : 14, o.top === 'tee' ? skin : sc);
    if (o.cuff && sleeve) line([P(el, 0, 0), hd], 4, o.cuff);
    if (o.top === 'plaid') { line([ar.shoulder, el], 3, o.trim); line([el, hd], 3, o.trim) }
    g.fillStyle = o.glove ? (back ? hs(o.glove, .8) : o.glove) : (back ? hs(skin, .8) : skin); g.beginPath(); g.arc(hd[0], hd[1], o.glove ? 9 : 8, 0, 7); g.fill() };
  lAr.shoulder = lA0; rAr.shoulder = rA0;
  // --- back layer: far leg and arm, hair behind, shawl tail behind
  const backLeg = o.flip, farArmIsLeft = true;
  if (o.cape) { const fl = Math.sin(NOW * 1.7 + sd) * 10 + (o.wind || 0), a_ = [sh[0] - 22, sh[1] - 2], b_ = [sh[0] + 22, sh[1] - 2]; g.fillStyle = o.cape; g.beginPath(); g.moveTo(a_[0], a_[1]); g.quadraticCurveTo(a_[0] - 44 + fl * .4, hipY, hip[0] - 66 + fl, -14); g.quadraticCurveTo(hip[0] - 20 + fl * .5, -2, hip[0] + 6, -20); g.quadraticCurveTo(hip[0] + 40 + fl * .3, -6, hip[0] + 50 + fl * .5, -26); g.quadraticCurveTo(b_[0] + 26, hipY, b_[0], b_[1]); g.closePath(); g.fill() }
  drawLeg(lLg, dk(pantsC)); if (o.skirt) drawLeg(rLg, pantsC); drawArm(lAr, true);
  if (o.hair === 'long' || o.hair === 'braid' || o.hair === 'bun') { // hair falling behind the shoulders
    const hb = [hcx, hcy]; g.save(); g.translate(hcx, hcy); g.rotate(ang); g.fillStyle = o.hairc;
    if (o.hair === 'long') { g.beginPath(); g.moveTo(-31, -6); g.quadraticCurveTo(-52 + sway * 2, 50, -36 + sway * 3, 96); g.lineTo(34 + sway * 3, 96); g.quadraticCurveTo(52 + sway * 2, 50, 31, -6); g.closePath(); g.fill() }
    if (o.hair === 'braid') { const bw = Math.sin(NOW * 1.6 + sd) * 4; g.strokeStyle = o.hairc; g.lineWidth = 15; g.beginPath(); g.moveTo(-20, 20); g.quadraticCurveTo(-48 + bw, 60, -34 + bw * 1.5, 112); g.stroke(); g.fillStyle = o.trim || '#b83a3a'; g.beginPath(); g.arc(-34 + bw * 1.5, 114, 7, 0, 7); g.fill() }
    g.restore() }
  // --- torso garment
  const drawTorso = () => {
    const sk = o.skirt, hemY = hipY + 78 + (sk ? 10 : 0) + (o.skirtL || 0), hs_ = Math.sin(NOW * 2.4 + sd) * 4;
    if (sk) { const w = 46 + (o.skirtW || 0), hx = (gy_ => 0)(0), sw = (o.gait || 0); const tl = [hip[0] - 15, hip[1] - 8], tr = [hip[0] + 15, hip[1] - 8], bl = [hip[0] - w + hs_ - sw * 10, hemY + 8], br_ = [hip[0] + w + hs_ - sw * 10, hemY + 8];
      g.fillStyle = sk; g.beginPath(); g.moveTo(tl[0], tl[1]); g.quadraticCurveTo(tl[0] - 18, (tl[1] + bl[1]) / 2, bl[0], bl[1]); g.quadraticCurveTo(hip[0] + hs_, hemY + 20, br_[0], br_[1]); g.quadraticCurveTo(tr[0] + 18, (tr[1] + br_[1]) / 2, tr[0], tr[1]); g.closePath(); g.fill();
      g.strokeStyle = o.hem || '#ddd'; g.lineWidth = 7; g.beginPath(); g.moveTo(bl[0] + 3, bl[1] - 4); g.quadraticCurveTo(hip[0] + hs_, hemY + 15, br_[0] - 3, br_[1] - 4); g.stroke();
      g.strokeStyle = hs(sk, .78); g.lineWidth = 3; for (const k of [-.6, -.2, .25, .62]) { g.beginPath(); g.moveTo(hip[0] + k * 14, hip[1] + 4); g.quadraticCurveTo(hip[0] + k * 40 + hs_ * .4, hip[1] + 40, hip[0] + k * w + hs_ * .6, hemY) ; g.stroke() }
      if (o.apron) { g.fillStyle = o.apron; g.beginPath(); g.moveTo(hip[0] - 14, hip[1] - 4); g.lineTo(hip[0] + 14, hip[1] - 4); g.lineTo(hip[0] + 26 + hs_, hemY - 8); g.lineTo(hip[0] - 26 + hs_, hemY - 8); g.closePath(); g.fill(); g.strokeStyle = hs(o.apron, .8); g.lineWidth = 2; g.stroke() } }
    const t = o.top, c = o.topc, wTop = t === 'poncho' ? 26 : t === 'hoodie' ? 23 : 20, wBot = sk ? 13 : t === 'poncho' ? 54 : t === 'jacket' ? 20 : 16;
    const A = ofs(.98, -wTop), B = ofs(.98, wTop), C = ofs(0, wBot), D = ofs(0, -wBot), M1 = ofs(.55, sk ? -12 : -wTop * .9), M2 = ofs(.55, sk ? 12 : wTop * .9);
    const tp = t === 'poncho' ? [hipY + 70] : null;
    g.fillStyle = c; g.beginPath(); g.moveTo(D[0], D[1]); g.quadraticCurveTo(M1[0], M1[1], A[0], A[1]); g.quadraticCurveTo((A[0] + B[0]) / 2, sh[1] - 12, B[0], B[1]); g.quadraticCurveTo(M2[0], M2[1], C[0], C[1]);
    if (t === 'poncho') { g.lineTo(C[0] + 12, hipY + 68 + hs_ * .5); g.lineTo(D[0] - 12, hipY + 68 + hs_ * .5) } g.closePath(); g.fill();
    if (t === 'poncho') { g.strokeStyle = o.trim; g.lineWidth = 6; g.beginPath(); g.moveTo(D[0] - 12, hipY + 62); g.lineTo(C[0] + 12, hipY + 62); g.stroke(); g.lineWidth = 3; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(hip[0] + i * 12, hipY + 66); g.lineTo(hip[0] + i * 12 + hs_ * .3, hipY + 80) ; g.stroke() }
      g.strokeStyle = hs(c, .65); g.lineWidth = 4; for (const k of [-24, 0, 24]) { g.beginPath(); g.moveTo(hip[0] + k, hipY + 66); g.lineTo(sh[0] + k * .5, sh[1] + 6); g.stroke() } }
    if (t === 'plaid') { g.save(); g.clip(); g.strokeStyle = o.trim; g.lineWidth = 3; for (let k = -5; k <= 5; k++) { const a1 = ofs(0, k * 7), a2 = ofs(1, k * 7); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke() } g.globalAlpha = .6; for (let k = 0; k < 7; k++) { const a1 = ofs(k / 6 * 1.0, -30), a2 = ofs(k / 6, 30); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke() } g.restore() }
    if (t === 'hoodie') { g.strokeStyle = o.trim; g.lineWidth = 4; const p1 = ofs(.9, -6), p2 = ofs(.35, -4); g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.moveTo(ofs(.9, 6)[0], ofs(.9, 6)[1]); g.lineTo(ofs(.35, 5)[0], ofs(.35, 5)[1]); g.stroke(); g.lineWidth = 5; const pc = ofs(.28, 0); g.beginPath(); g.moveTo(ofs(.22, -14)[0], ofs(.22, -14)[1]); g.lineTo(ofs(.22, 14)[0], ofs(.22, 14)[1]); g.stroke() }
    if (t === 'tee' && o.check) { g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let k = -4; k <= 4; k++) { const a1 = ofs(0, k * 7), a2 = ofs(1, k * 7); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke() } for (let k = 0; k <= 6; k++) { const a1 = ofs(k / 6, -30), a2 = ofs(k / 6, 30); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke() } g.restore() }
    if (t === 'blouse') { g.strokeStyle = o.trim; g.lineWidth = 3.5; const e1 = ofs(.97, -12), e2 = ofs(.97, 12), q = ofs(.8, 0); g.beginPath(); g.moveTo(e1[0], e1[1]); g.quadraticCurveTo(q[0], q[1] - 6, e2[0], e2[1]); g.stroke(); for (let k = -2; k <= 2; k++) { const f = ofs(.9 - Math.abs(k) * .03, k * 7); g.fillStyle = o.trim; g.beginPath(); g.arc(f[0], f[1], 2.3, 0, 7); g.fill() } }
    if (t === 'vest') { g.save(); g.clip(); g.fillStyle = o.trim; const a1 = ofs(1.02, -wTop), a2 = ofs(1.02, wTop), a3 = ofs(0, wBot + 2), a4 = ofs(0, -wBot - 2), nk = ofs(.93, 0); g.beginPath(); g.moveTo(a4[0], a4[1]); g.lineTo(a1[0], a1[1]); g.lineTo(nk[0] - 6, nk[1]); g.lineTo(ofs(.42, 0)[0], ofs(.42, 0)[1]); g.lineTo(nk[0] + 6, nk[1]); g.lineTo(a2[0], a2[1]); g.lineTo(a3[0], a3[1]); g.closePath(); g.fill(); g.fillStyle = '#eef0c8'; for (const nx of [-11, 11]) { const s1 = ofs(.95, nx), s2 = ofs(0, nx * .8); g.beginPath(); g.moveTo(s1[0] - 3, s1[1]); g.lineTo(s1[0] + 3, s1[1]); g.lineTo(s2[0] + 3, s2[1]); g.lineTo(s2[0] - 3, s2[1]); g.fill() } g.restore() }
    if (t === 'suit') { g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.55)'; for (const k_ of [.28, .62]) { const s1 = ofs(k_, -30), s2 = ofs(k_, 30); g.beginPath(); g.moveTo(s1[0], s1[1] - 3); g.lineTo(s2[0], s2[1] - 3); g.lineTo(s2[0], s2[1] + 3); g.lineTo(s1[0], s1[1] + 3); g.fill() } g.strokeStyle = hs(c, .7); g.lineWidth = 3; const z1 = ofs(.97, 0), z2 = ofs(0, 0); g.beginPath(); g.moveTo(z1[0], z1[1]); g.lineTo(z2[0], z2[1]); g.stroke();
      if (o.ice) for (const [k_, nx] of [[.82, -9], [.82, 9], [.52, -9], [.52, 9], [.24, -9], [.24, 9]]) { const p = ofs(k_, nx); g.fillStyle = '#9fe3f8'; g.beginPath(); g.roundRect(p[0] - 7.5, p[1] - 10, 15, 20, 4); g.fill(); g.strokeStyle = '#e8fbff'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(p[0] - 4, p[1] - 7, 3, 8) } g.restore() }
    if (t === 'jacket') { g.strokeStyle = hs(c, .6); g.lineWidth = 3; const p1 = ofs(.97, 0), p2 = ofs(0, 0); g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); g.strokeStyle = o.trim; g.lineWidth = 2; for (const k of [.3, .55, .8]) { const b = ofs(k, 5); g.beginPath(); g.arc(b[0], b[1], 2.2, 0, 7); g.stroke() } }
    if (o.belt) { g.strokeStyle = o.belt; g.lineWidth = 7; const b1 = ofs(.02, -16), b2 = ofs(.02, 16); g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.stroke(); g.fillStyle = o.buckle || '#ccc'; const bp = ofs(.02, 0); g.fillRect(bp[0] - 4, bp[1] - 5, 8, 10) } };
  drawTorso();
  // --- shawl / rebozo crossing the chest, tail hanging
  if (o.shawl) { const A = ofs(1.0, -26), B = ofs(1.0, 26), tail = ofs(.15, 28), tail2 = ofs(.22, -10), fr_ = Math.sin(NOW * 2 + sd) * 3;
    g.fillStyle = o.shawl; g.beginPath(); g.moveTo(A[0] - 4, A[1] - 6); g.quadraticCurveTo((A[0] + B[0]) / 2, sh[1] - 26, B[0] + 4, B[1] - 6); g.lineTo(tail[0] + 6 + fr_, tail[1] + 6); g.lineTo(tail2[0] - 6, tail2[1] + 14); g.quadraticCurveTo(ofs(.6, -8)[0], ofs(.6, -8)[1], A[0] - 4, A[1] - 6); g.closePath(); g.fill();
    g.strokeStyle = o.shawl2; g.lineWidth = 3; for (const k of [.3, .5, .7]) { const a1 = ofs(k + .12, -22 + (1 - k) * 8), a2 = ofs(k - .05, 18); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke() }
    g.strokeStyle = o.fringe; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const fx = tail2[0] - 6 + i * ((tail[0] - tail2[0] + 12) / 8), fy = tail2[1] + 14 + (tail[1] - tail2[1] - 8) * (i / 8); g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + fr_ * .6 + 1, fy + 16); g.stroke() } }
  if (!o.skirt) drawLeg(rLg, pantsC); drawArm(rAr, false);
  // --- neck + head
  line([sh, [hcx - Math.sin(lean) * 8, hcy + Math.cos(lean) * 8]], 13, skin);
  g.save(); g.translate(hcx, hcy); g.rotate(ang);
  if (o.shawl && o.hair !== 'braid') { g.fillStyle = o.shawl; g.beginPath(); g.moveTo(-36, 2); g.quadraticCurveTo(-42, 56, -8, 62); g.lineTo(8, 62); g.quadraticCurveTo(42, 56, 36, 2); g.quadraticCurveTo(0, -46, -36, 2); g.fill(); }   // rebozo over the head
  g.fillStyle = skin; g.beginPath(); g.ellipse(0, 0, hr, hr * 1.04, 0, 0, 7); g.fill();
  g.fillStyle = hs(skin, .86); g.beginPath(); g.ellipse(hr - 2, 2, 6, 9, 0, 0, 7); g.fill();         // ear
  // hair
  const hk = o.hair, hc = o.hairc;
  if (hk && hk !== 'bald') { g.fillStyle = hc; g.beginPath();
    if (hk === 'short' || hk === 'tuft') { g.moveTo(-hr, 4); g.quadraticCurveTo(-hr - 3, -hr - 12, 0, -hr - 8); g.quadraticCurveTo(hr + 4, -hr - 6, hr, 2); g.quadraticCurveTo(hr - 8, -hr + 6, 6, -hr + 8); g.quadraticCurveTo(-14, -hr + 14, -hr + 6, -4); g.closePath() }
    else { g.moveTo(-hr, 12); g.quadraticCurveTo(-hr - 4, -hr - 12, 0, -hr - 8); g.quadraticCurveTo(hr + 4, -hr - 10, hr, 12); g.quadraticCurveTo(hr - 6, -hr + 8, 0, -hr + 10); g.quadraticCurveTo(-hr + 6, -hr + 8, -hr, 12); g.closePath() }
    g.fill();
    if (hk === 'tuft') { g.strokeStyle = hc; g.lineWidth = 5; g.beginPath(); g.moveTo(-4, -hr - 4); g.quadraticCurveTo(-8 + sway, -hr - 22, 6, -hr - 24); g.stroke() }
    if (hk === 'bun') { g.beginPath(); g.arc(-12, -hr - 8, 13, 0, 7); g.fill(); g.strokeStyle = hs(hc, .75); g.lineWidth = 2; g.beginPath(); g.arc(-12, -hr - 8, 8, .5, 4); g.stroke() } }
  // hat
  if (o.hat === 'sombrero') { const hy_ = -hr + 8; g.fillStyle = hs(o.hatc, .78); g.beginPath(); g.ellipse(0, hy_ + 3, 72, 15, 0, 0, 7); g.fill(); g.fillStyle = o.hatc; g.beginPath(); g.ellipse(0, hy_ - 1, 70, 12, 0, Math.PI, 7 + 0); g.fill(); g.beginPath(); g.moveTo(-34, hy_); g.quadraticCurveTo(-30, hy_ - 50, 0, hy_ - 52); g.quadraticCurveTo(30, hy_ - 50, 34, hy_); g.closePath(); g.fill(); g.fillStyle = '#6b1e1e'; g.fillRect(-34, hy_ - 14, 68, 9); g.strokeStyle = hs(o.hatc, .7); g.lineWidth = 2; g.beginPath(); g.ellipse(0, hy_ + 3, 72, 15, 0, 0.1, Math.PI - .1); g.stroke() }
  if (o.hat === 'straw') { const hy_ = -hr + 12; g.fillStyle = hs(o.hatc, .8); g.beginPath(); g.ellipse(0, hy_ + 2, 56, 11, 0, 0, 7); g.fill(); g.fillStyle = o.hatc; g.beginPath(); g.moveTo(-28, hy_); g.quadraticCurveTo(-26, hy_ - 38, 0, hy_ - 38); g.quadraticCurveTo(26, hy_ - 38, 28, hy_); g.closePath(); g.fill(); g.fillStyle = '#6b3a1e'; g.fillRect(-28, hy_ - 10, 56, 7) }
  if (o.hat === 'cap') { const hy_ = -hr + 12; g.fillStyle = o.hatc; g.beginPath(); g.moveTo(-hr, hy_); g.quadraticCurveTo(-hr - 2, hy_ - 36, 0, hy_ - 34); g.quadraticCurveTo(hr + 2, hy_ - 36, hr, hy_); g.closePath(); g.fill(); g.beginPath(); g.ellipse(hr - 2, hy_ + 2, 26, 6, 0, 0, 7); g.fill() }
  if (o.hat === 'hardhat') { const hy_ = -hr + 14; g.fillStyle = hs(o.hatc, .75); g.beginPath(); g.ellipse(2, hy_ + 2, 44, 9, 0, 0, 7); g.fill(); g.fillStyle = o.hatc; g.beginPath(); g.moveTo(-36, hy_); g.quadraticCurveTo(-36, hy_ - 44, 0, hy_ - 44); g.quadraticCurveTo(36, hy_ - 44, 36, hy_); g.closePath(); g.fill(); g.fillStyle = hs(o.hatc, .8); g.fillRect(-5, hy_ - 44, 10, 36); g.fillStyle = '#2a2a2a'; g.beginPath(); g.roundRect(-11, hy_ - 24, 22, 15, 4); g.fill(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(0, hy_ - 16, 5.5, 0, 7); g.fill() }
  if (o.hat === 'helmet') { const hy_ = -hr + 12; g.fillStyle = o.hatc; g.beginPath(); g.moveTo(-40, hy_ + 16); g.quadraticCurveTo(-44, hy_ - 52, 0, hy_ - 52); g.quadraticCurveTo(44, hy_ - 52, 40, hy_ + 16); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-12, hy_ - 30, 14, 8, -.5, 0, 7); g.fill(); g.fillStyle = '#2a2a2a'; g.beginPath(); g.roundRect(-12, hy_ - 28, 24, 16, 4); g.fill(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(0, hy_ - 20, 6, 0, 7); g.fill() }
  // face
  if (o.eyes && o.eyes !== 3) {
    const lk = o.look, er = o.eyes === 2 ? 8 : 6.2, eyeY = -3 + (o.hat === 'sombrero' ? 0 : 0);
    for (const d of [-1, 1]) { const ex = d * 12 + lk * 2.5;
      if (o.eyes === 4) { const q = g.createRadialGradient(ex, eyeY, 4, ex, eyeY, 14); q.addColorStop(0, 'rgba(40,30,60,.75)'); q.addColorStop(1, 'rgba(40,30,60,0)'); g.fillStyle = q; g.beginPath(); g.arc(ex, eyeY, 14, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(ex, eyeY, 8.6, 8.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,220,255,.5)'; g.beginPath(); g.ellipse(ex - 2.6, eyeY - 3.4, 1.5, 1, -.5, 0, 7); g.fill() }
      else if (blink || o.blinkNow) { g.strokeStyle = hs(skin, .45); g.lineWidth = 3.5; g.beginPath(); g.moveTo(ex - 7, eyeY + 1); g.quadraticCurveTo(ex, eyeY + 5, ex + 7, eyeY + 1); g.stroke() }
      else { g.fillStyle = '#f4efe2'; g.beginPath(); g.ellipse(ex, eyeY, er, er * (o.eyes === 2 ? 1.12 : .9), 0, 0, 7); g.fill(); g.fillStyle = '#17110d'; g.beginPath(); g.arc(ex + lk * 3.4, eyeY + 1, er * (o.eyes === 2 ? .42 : .55), 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(ex + lk * 3.4 - 1.4, eyeY - .8, 1.5, 0, 7); g.fill() } }
    // brows
    const bw = o.brow + (o.eyes === 2 ? 1 : 0) * (o.brow === 0 ? 1 : 0) + (o.mouth === 1 && o.brow === 0 ? .55 : 0); g.strokeStyle = o.hair ? hs(hc || '#222', 1) : '#241a14'; g.lineWidth = 3.4;
    for (const d of [-1, 1]) { const inner = -6 - bw * (bw > 0 ? 7 : 6), outer = bw > 0 ? -2 : -7 + bw * -1 * 0; g.beginPath(); g.moveTo(d * 5, (bw > 0 ? -14 - 3 * bw : -13 + bw * 3)); g.lineTo(d * 21, (bw > 0 ? -10 : -17 - bw * -2 + (bw < 0 ? 4 : 0))); g.stroke() }
    if (o.wrinkle) { g.strokeStyle = hs(skin, .7); g.lineWidth = 1.6; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 22, 6); g.quadraticCurveTo(d * 18, 12, d * 20, 18); g.stroke() } }
    g.strokeStyle = hs(skin, .78); g.lineWidth = 3; g.beginPath(); g.moveTo(2, 4); g.quadraticCurveTo(7, 10, 1, 12); g.stroke();      // nose
    if (o.stache) { g.fillStyle = hc || '#111'; g.beginPath(); g.moveTo(-14, 14); g.quadraticCurveTo(0, 8, 14, 14); g.quadraticCurveTo(0, 18, -14, 14); g.fill() }
    g.strokeStyle = '#3a1612'; g.fillStyle = '#2a0e0e'; g.lineWidth = 3.6; g.beginPath(); const m = o.mouth, mo = o.mo ?? 1;
    if (m === 1) { g.arc(0, 11, 12, .25, 2.9); g.stroke() } else if (m === 2) { g.ellipse(0, 20, 7, 9 * mo, 0, 0, 7); g.fill() } else if (m === 3) { g.ellipse(0, 21, 12, 15 * mo, 0, 0, 7); g.fill(); g.fillStyle = '#9c3a3a'; g.beginPath(); g.ellipse(0, 26 + 4 * mo, 8, 5 * mo, 0, 0, 7); g.fill() } else if (m === 4) { g.moveTo(-8, 21); g.quadraticCurveTo(0, 22, 8, 20); g.stroke() } else if (m === 5) { g.arc(0, 29, 11, 3.5, 5.9); g.stroke() } else if (m === 6) { g.ellipse(0, 17, 13, 10 * mo, 0, 0, Math.PI); g.fill() } }
  if (o.beard) { g.fillStyle = o.beard; g.beginPath(); g.moveTo(-24, 8); g.quadraticCurveTo(-10, 14, 0, 13); g.quadraticCurveTo(10, 14, 24, 8); g.quadraticCurveTo(28, 40, 6, 58); g.quadraticCurveTo(0, 62, -6, 58); g.quadraticCurveTo(-28, 40, -24, 8); g.fill(); g.strokeStyle = '#3a1612'; g.lineWidth = 3; g.beginPath(); g.moveTo(-7, 21); g.quadraticCurveTo(0, 25, 7, 21); g.stroke() }
  if (o.veil) { g.fillStyle = o.veil; g.beginPath(); g.moveTo(-30, -14); g.quadraticCurveTo(0, -58, 30, -14); g.quadraticCurveTo(26, -30, 0, -32); g.quadraticCurveTo(-30, -28, -38, 10); g.quadraticCurveTo(-56, 60, -62, 108); g.quadraticCurveTo(-40, 96, -28, 70); g.quadraticCurveTo(-30, 20, -30, -14); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 10, -34 + Math.abs(i) * 3, 4, 0, 7); g.fill() } }
  if (o.shade) { const q = g.createLinearGradient(0, -36, 0, 24); q.addColorStop(0, `rgba(4,5,12,${o.shade})`); q.addColorStop(.62, `rgba(4,5,12,${o.shade})`); q.addColorStop(1, 'rgba(4,5,12,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, hr + 2, hr * 1.04 + 2, 0, 0, 7); g.fill() }
  if (o.mask) { g.fillStyle = '#4b535e'; g.beginPath(); g.moveTo(-26, 6); g.quadraticCurveTo(0, -2, 26, 6); g.quadraticCurveTo(28, 30, 0, 40); g.quadraticCurveTo(-28, 30, -26, 6); g.fill(); g.fillStyle = '#2f353d'; for (const d of [-1, 1]) { g.beginPath(); g.roundRect(d * 24 - 8, 14, 16, 18, 4); g.fill() } g.strokeStyle = '#1d2228'; g.lineWidth = 3; g.beginPath(); g.moveTo(-26, 12); g.lineTo(-hr, -2); g.moveTo(26, 12); g.lineTo(hr, -2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-8, 14, 9, 5, -.3, 0, 7); g.fill() }
  g.restore();
  g.restore();
  // --- lighting laid on the finished figure (only touches figure pixels)
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  if (o.sil) { g.fillStyle = o.sil === 1 ? 'rgba(3,4,10,.95)' : `rgba(3,4,10,${o.sil})`; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0) }
  else { g.fillStyle = o.amb || AMB; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    if (WARM) { const q = g.createRadialGradient(WARM.x, WARM.y, 0, WARM.x, WARM.y, WARM.r); q.addColorStop(0, `rgba(${WARM.c || '255,150,50'},${WARM.a})`); q.addColorStop(1, `rgba(${WARM.c || '255,150,50'},0)`); g.fillStyle = q; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0) }
    // soft form shading: darker toward the side away from the light
    const q2 = g.createLinearGradient(x - 70 * o.s * RIMX, 0, x + 90 * o.s * RIMX, 0); q2.addColorStop(0, 'rgba(0,0,0,0)'); q2.addColorStop(1, 'rgba(0,0,12,.30)'); g.fillStyle = q2; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0) }
  g.globalCompositeOperation = 'source-over'; g = gprev;
  // --- composite: contact shadow, rim-lit sprite
  g.save(); g.globalAlpha = o.alpha;
  if (o.shadow) { g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(x + 6 * o.s * -RIMX, gy + 4, 62 * o.s * .62, 11 * o.s * .5, 0, 0, 7); g.fill() }
  g.shadowColor = o.rimc || RIMC; g.shadowBlur = o.sil ? 9 : 0; g.shadowOffsetX = RIMX * 3.4 * (o.sil ? .8 : 1); g.shadowOffsetY = -2.2;
  g.drawImage(SPR, X0, Y0, X1 - X0, Y1 - Y0, X0, Y0, X1 - X0, Y1 - Y0);
  g.restore();
  // glowing eyes for the 'wrong' villagers (drawn on the main canvas)
  const cr_ = Math.cos(o.rot || 0), sr_ = Math.sin(o.rot || 0), lx_ = o.flip * hcx * o.s, ly_ = hcy * o.s, hx = x + lx_ * cr_ - ly_ * sr_, hy = gy + lx_ * sr_ + ly_ * cr_;
  LH = { x: hx, y: hy, s: o.s, flip: o.flip, ang: ang * o.flip + (o.rot || 0) };
  if (o.eyes === 3) eyes(hx, hy - 2 * o.s, o.s * .36, o.alpha, { glowA: .16, gap: 20 });
  return [lAr[1], rAr[1]];
}
// a lit candle held in a hand; returns the flame position
function candle(px, py, t, sc = 1, lit = 1) {
  g.save(); g.translate(px, py); g.scale(sc, sc);
  g.fillStyle = '#6b4a2a'; g.beginPath(); g.ellipse(0, 2, 22, 7, 0, 0, 7); g.fill(); g.fillStyle = '#8a6238'; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-22, -10, -12, -12); g.lineTo(12, -12); g.quadraticCurveTo(22, -10, 20, 0); g.fill();   // clay dish
  g.fillStyle = '#efe4c8'; g.fillRect(-7, -56, 14, 46); g.fillStyle = '#d8c9a4'; g.fillRect(2, -56, 5, 46);
  if (lit) { const fl = Math.sin(t * 25) * 3 + Math.sin(t * 41) * 1.6; g.save(); g.globalCompositeOperation = 'lighter'; glow(0, -74, 70, 'rgba(255,170,60,A)', .55); g.restore(); g.fillStyle = '#ff9a2a'; g.beginPath(); g.moveTo(-8, -58); g.quadraticCurveTo(-11 + fl * .3, -78, fl, -96 - Math.abs(fl)); g.quadraticCurveTo(11 + fl * .3, -78, 8, -58); g.closePath(); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(-4, -58); g.quadraticCurveTo(-5 + fl * .2, -72, fl * .6, -84); g.quadraticCurveTo(5 + fl * .2, -72, 4, -58); g.fill(); g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(fl * .2, -66, 2.8, 7, 0, 0, 7); g.fill() }
  g.restore(); return [px, py - 74 * sc];
}
// ------------------------------------------------------------------ scene dressing
function adobe(x, gy, w, h, o = {}) {   // textured adobe house with tile roof, planked door, shuttered windows
  g.save(); g.translate(x, gy); const wall = o.wall || '#1a1830', lit = o.lit ?? 0, tile = o.tile || '#2a1520';
  g.fillStyle = lg(0, -h, 0, 0, [[0, hs(wall.length === 7 ? wall : '#1a1830', 1.18)], [1, wall]]); g.fillRect(-w / 2, -h, w, h);
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; const R = rng(Math.floor(x) * 7 + 3); for (let i = 0; i < 16; i++) { const cx = -w / 2 + R() * w, cy = -h + R() * h; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (R() - .5) * 26, cy + 10 + R() * 28); g.stroke() }
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(-w / 2, 0); for (let i = 0; i <= 10; i++) g.lineTo(-w / 2 + w * i / 10, -14 - R() * 16); g.lineTo(w / 2, 0); g.fill();   // plaster peeling at the base
  g.fillStyle = 'rgba(150,170,255,.10)'; g.fillRect(-w / 2, -h, 10, h);                                                                // moon-lit edge
  if (o.roof !== 0) { g.fillStyle = tile; g.beginPath(); g.moveTo(-w / 2 - 22, -h + 4); g.lineTo(-w / 2 + 10, -h - 52); g.lineTo(w / 2 - 10, -h - 52); g.lineTo(w / 2 + 22, -h + 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; for (let r = 0; r < 3; r++) for (let k = 0; k < Math.floor(w / 26); k++) { const tx = -w / 2 - 14 + k * 26 + (r % 2) * 13 + 6 + r * 3; g.beginPath(); g.arc(tx, -h - 6 - r * 16 + 2, 12, 0, Math.PI); g.stroke() }
    g.fillStyle = 'rgba(160,180,255,.14)'; g.fillRect(-w / 2 + 10, -h - 52, w - 20, 5) }
  const dwx = o.doorX ?? 0, dw = Math.min(w * .26, 84), dh = Math.min(h * .55, 170);
  g.fillStyle = o.door || '#1c0f0c'; g.beginPath(); g.moveTo(dwx - dw / 2, 0); g.lineTo(dwx - dw / 2, -dh + 26); g.quadraticCurveTo(dwx, -dh - 14, dwx + dw / 2, -dh + 26); g.lineTo(dwx + dw / 2, 0); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(dwx - dw / 2 + k * dw / 4, -dh + 24 + Math.abs(k - 2) * 8); g.lineTo(dwx - dw / 2 + k * dw / 4, 0); g.stroke() }
  g.fillStyle = '#7a6238'; g.beginPath(); g.arc(dwx + dw * .28, -dh * .42, 3.5, 0, 7); g.fill();
  for (const wx of o.win || [-.3, .3]) { const cx = w * wx, cy = -h * .66, ww = Math.min(w * .17, 54), wh = ww * 1.25;
    g.fillStyle = '#05060e'; g.fillRect(cx - ww / 2 - 6, cy - 6, ww + 12, wh + 12);
    g.fillStyle = lit ? `rgb(${255},${172 + 30 * lit | 0},${70 + 20 * lit | 0})` : (o.glass || '#101a3c'); g.fillRect(cx - ww / 2, cy, ww, wh);
    if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; glow(cx, cy + wh / 2, ww * 2.6, 'rgba(255,160,60,A)', .5 * lit); g.restore(); g.strokeStyle = 'rgba(40,12,6,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - ww / 2, cy + wh * .6); g.quadraticCurveTo(cx - ww * .1, cy + wh * .35, cx - ww / 2 + ww * .38, cy); g.stroke() }
    g.strokeStyle = '#04050a'; g.lineWidth = 4; g.strokeRect(cx - ww / 2, cy, ww, wh); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + wh); g.moveTo(cx - ww / 2, cy + wh / 2); g.lineTo(cx + ww / 2, cy + wh / 2); g.stroke();
    g.fillStyle = o.shut || '#2a1a10'; g.fillRect(cx - ww / 2 - 18, cy - 2, 14, wh + 4); g.fillRect(cx + ww / 2 + 4, cy - 2, 14, wh + 4);
    g.fillStyle = '#4a2a20'; g.beginPath(); g.arc(cx, cy + wh + 14, 9, 0, Math.PI); g.fill(); g.fillStyle = '#2f6a3a'; g.fillRect(cx - 2, cy + wh + 4, 4, 8) }   // a flowerpot on the sill
  g.restore();
}
function church(x, gy, s = 1) {
  g.save(); g.translate(x, gy); g.scale(s, s); g.fillStyle = '#10142a'; g.fillRect(-90, -200, 180, 200); g.beginPath(); g.moveTo(-100, -200); g.lineTo(0, -270); g.lineTo(100, -200); g.fill();
  g.fillRect(-26, -340, 52, 140); g.beginPath(); g.moveTo(-34, -340); g.quadraticCurveTo(0, -400, 34, -340); g.fill(); g.fillRect(-3, -440, 6, 46); g.fillRect(-14, -424, 28, 6);
  g.fillStyle = '#04050c'; g.beginPath(); g.arc(0, -300, 12, Math.PI, 0); g.lineTo(12, -278); g.lineTo(-12, -278); g.fill(); g.beginPath(); g.moveTo(-26, 0); g.lineTo(-26, -90); g.quadraticCurveTo(0, -130, 26, -90); g.lineTo(26, 0); g.fill();
  g.fillStyle = 'rgba(150,170,255,.12)'; g.fillRect(-90, -200, 8, 200); g.fillStyle = 'rgba(255,170,70,.6)'; g.fillRect(-62, -150, 10, 28); g.fillRect(52, -150, 10, 28); g.restore();
}
function cobbles(y, a = .35, vp = 540) {   // perspective cobblestone rows
  g.save(); g.strokeStyle = `rgba(120,140,200,${a * .55})`; g.lineWidth = 2; const R = rng(11);
  for (let r = 0; r < 9; r++) { const yy = y + Math.pow(r / 9, 1.7) * (H - y), step = 30 + r * 22; g.beginPath(); g.moveTo(-50, yy); g.lineTo(W + 50, yy); g.stroke(); for (let x = -((r * 17) % step); x < W + step; x += step) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + (x - vp) * .05 + R() * 6, yy + 18 + r * 7); g.stroke() } }
  g.restore();
}
function papel(t, y, x0, x1, n = 9, cols = ['#d23b4a', '#e8b23a', '#3aa57a', '#d9d4c2', '#8a4ac2']) {   // papel picado garlands
  g.save(); g.strokeStyle = 'rgba(210,200,170,.5)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = lerp(x0, x1, i / 40), yy = y + Math.sin(i / 40 * Math.PI) * 54; i ? g.lineTo(x, yy) : g.moveTo(x, yy) } g.stroke();
  for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = lerp(x0, x1, k), yy = y + Math.sin(k * Math.PI) * 54, sw = Math.sin(t * 1.8 + i * 1.3) * .12; g.save(); g.translate(x, yy); g.rotate(sw); g.fillStyle = cols[i % cols.length]; g.globalAlpha = .75; g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.lineTo(22, 40); g.lineTo(12, 34); g.lineTo(0, 44); g.lineTo(-12, 34); g.lineTo(-22, 40); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; for (const [px, py] of [[-9, 12], [0, 22], [9, 12]]) { g.beginPath(); g.arc(px, py, 3.2, 0, 7); g.fill() } g.restore() }
  g.restore();
}
function agave(x, gy, s = 1, t = 0) { g.save(); g.translate(x, gy); g.scale(s, s); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * .27 + Math.sin(t * .8 + i) * .01, l = 90 + 36 * Math.cos((i - 5) * .38); g.fillStyle = i % 2 ? '#0b1a22' : '#0e2430'; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(Math.cos(a) * l * .5 - 14, Math.sin(a) * l * .5, Math.cos(a) * l, Math.sin(a) * l); g.quadraticCurveTo(Math.cos(a) * l * .5 + 14, Math.sin(a) * l * .5, 9, 0); g.fill() } g.restore() }
function cactus(x, gy, s = 1) { g.save(); g.translate(x, gy); g.scale(s, s); g.fillStyle = '#0a1a1c'; g.strokeStyle = '#0a1a1c'; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -180); g.stroke(); g.lineWidth = 18; g.beginPath(); g.moveTo(0, -80); g.quadraticCurveTo(-52, -80, -52, -140); g.moveTo(0, -110); g.quadraticCurveTo(46, -110, 46, -160); g.stroke(); g.restore() }
function lamp(x, gy, h, t, on = 1) { g.fillStyle = '#0b0c14'; g.fillRect(x - 5, gy - h, 10, h); g.fillRect(x - 22, gy - h - 8, 44, 8); const fl = 1 + .05 * Math.sin(t * 17 + x) + .03 * Math.sin(t * 31); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; glow(x, gy - h + 10, 420 * fl, 'rgba(255,165,60,A)', .3); glow(x, gy - h + 10, 90, 'rgba(255,215,130,A)', .8); g.restore(); g.fillStyle = '#ffd890'; g.beginPath(); g.roundRect(x - 12, gy - h, 24, 30, 5); g.fill() } }
function motes(t, n = 40, a = .5, col = '200,215,255', y0 = 0, y1 = H, sp = 1) { g.save(); const R = rng(19); for (let i = 0; i < n; i++) { const bx = R() * W, by = y0 + R() * (y1 - y0), r = .8 + R() * 2.2, ph = R() * 6.3, x = (bx + Math.sin(t * .35 * sp + ph) * 40 + t * 8 * sp) % W, y = by + Math.cos(t * .5 * sp + ph) * 26 - ((t * 10 * sp * (.3 + R())) % 60); g.globalAlpha = a * (.4 + .6 * Math.sin(t * 1.3 + ph) ** 2); g.fillStyle = `rgb(${col})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } g.restore() }
function leaves(t, n = 14, y0 = 0, y1 = H) { g.save(); const R = rng(77); for (let i = 0; i < n; i++) { const sp = .5 + R(), x0 = R() * W, ph = R() * 6, yy = (y0 + (R() * (y1 - y0) + t * 60 * sp)) % (y1 - y0) + y0, xx = (x0 + Math.sin(t * 1.2 + ph) * 60 + t * 40 * sp) % (W + 100) - 50; g.save(); g.translate(xx, yy); g.rotate(t * 2 * sp + ph); g.fillStyle = 'rgba(6,8,14,.85)'; g.beginPath(); g.ellipse(0, 0, 11, 5, 0, 0, 7); g.fill(); g.restore() } g.restore() }
function petals(t, n = 18, y0 = 0, y1 = H) { g.save(); const R = rng(5); for (let i = 0; i < n; i++) { const sp = .4 + R() * .8, ph = R() * 6, yy = (R() * (y1 - y0) + t * 50 * sp) % (y1 - y0) + y0, xx = (R() * W + Math.sin(t * 1.1 + ph) * 50) ; g.save(); g.translate(xx, yy); g.rotate(t * 1.6 * sp + ph); g.fillStyle = i % 3 ? 'rgba(255,150,30,.55)' : 'rgba(255,200,60,.5)'; g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, 7); g.fill(); g.restore() } g.restore() }
function crucifix(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#4a2c1c'; g.fillRect(-5, -44, 10, 88); g.fillRect(-26, -22, 52, 10); g.restore() }
function sky(t, yh, c0, c1, c2, o = {}) { g.fillStyle = lg(0, 0, 0, yh, [[0, c0], [.6, c1], [1, c2]]); g.fillRect(-60, -60, W + 120, H + 120); if (o.clouds !== 0) { g.save(); for (let i = 0; i < 5; i++) { const cx = ((i * 330 + t * (6 + i * 2)) % (W + 700)) - 350, cy = (o.cy || 260) + i * 110 + Math.sin(i) * 30; for (let k = 0; k < 4; k++) { glow(cx + k * 110, cy + Math.sin(k * 2) * 14, 190, o.cc || 'rgba(30,40,90,A)', o.ca ?? .16) } } g.restore() } }
// ------------------------------------------------------------------ animation helpers
const spring = (t, t0, f = 5, d = 5) => { const u = t - t0; return u < 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(f * u) };   // overshoot-and-settle 0→1
const wob_ = (t, f, a, ph = 0) => Math.sin(t * f + ph) * a;

// speech: mouth openness (0..1) for a line id while it is spoken (cheap envelope)
function talk(id, t = NOW) { const v = S.vo.find(x => x.id === id); if (!v || t < v.t || t > v.t + v.dur) return 0; return clamp(.35 + .55 * Math.abs(Math.sin(t * 13.1) * .7 + Math.sin(t * 7.3 + 1) * .5)) }
