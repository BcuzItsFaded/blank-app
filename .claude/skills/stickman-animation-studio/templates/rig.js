// ================= character rig v2 =================
// Jointed limbs (2-bone IK), walk cycles, blinking / talking faces, per-character costumes and props.
const sstep = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const clamp01 = x => Math.max(0, Math.min(1, x));
function shade(hex, k){ const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v * k | 0));
  return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; }
function ik2(ax, ay, tx, ty, l1, l2){
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .001; const mx = l1 + l2 - .5;
  if(d > mx){ dx *= mx / d; dy *= mx / d; d = mx; }
  const a = Math.atan2(dy, dx), A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return {hx: ax + dx, hy: ay + dy, p: [ax + Math.cos(a + A) * l1, ay + Math.sin(a + A) * l1], q: [ax + Math.cos(a - A) * l1, ay + Math.sin(a - A) * l1]};
}
function tube(c, pts, w, col){
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  if(col){ c.strokeStyle = INK; c.lineWidth = w + 8; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = w * .3; c.stroke(); }
  else { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }
}
function rim(c){ c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke(); }
function clipHead(c){ c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.clip(); }
function cap(c, col, e0, e1){ c.save(); clipHead(c); c.fillStyle = col; c.beginPath(); c.moveTo(-70, -70); c.lineTo(70, -70); c.lineTo(70, e0); c.quadraticCurveTo(0, e1, -70, e0); c.closePath(); c.fill(); c.restore(); rim(c); }
function blob(c, col, fn, lw = 5){ c.beginPath(); fn(c); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }

// ---- face with blink, brows, talking mouth ----
function features(c, t, o, p = {}){
  const ph = o.ph || 0, look = o.look || 0, mood = o.mood || (o.angry ? 'angry' : o.wide ? 'scared' : 'neutral');
  const kk = (t + ph * 1.7) % 3.6, bl = kk < .14 ? Math.sin(kk / .14 * Math.PI) : 0;
  c.save(); c.translate(look * 9, 0);
  const wide = (mood === 'scared' || o.wide) ? 1.3 : 1;
  if(!p.noEyes) for(const sx of [-1, 1]){ const ex = sx * 21, ey = -4;
    c.beginPath(); c.ellipse(ex, ey, 10 * wide, Math.max(1.2, 11 * wide * (1 - bl)), 0, 0, TAU); c.fillStyle = p.sclera || '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    if(bl < .6){ c.fillStyle = INK; c.beginPath(); c.arc(ex + look * 4, ey + (o.lookY || 0) * 4, 5.2, 0, TAU); c.fill(); } }
  if(!p.noBrows){ c.lineWidth = 6; c.strokeStyle = p.brow || INK; c.lineCap = 'round'; c.beginPath();
    if(mood === 'angry'){ c.moveTo(-36, -30); c.lineTo(-8, -16); c.moveTo(36, -30); c.lineTo(8, -16); }
    else if(mood === 'sad'){ c.moveTo(-34, -20); c.lineTo(-8, -32); c.moveTo(34, -20); c.lineTo(8, -32); }
    else if(mood === 'scared'){ c.moveTo(-34, -34); c.quadraticCurveTo(-21, -46, -8, -34); c.moveTo(34, -34); c.quadraticCurveTo(21, -46, 8, -34); }
    else if(mood === 'happy' || mood === 'smirk'){ const r = mood === 'smirk' ? -8 : 0; c.moveTo(-34, -30); c.quadraticCurveTo(-21, -38, -8, -30); c.moveTo(34, -30 + r); c.quadraticCurveTo(21, -38 + r, 8, -30 + r); }
    else { c.moveTo(-34, -28); c.lineTo(-8, -30); c.moveTo(34, -28); c.lineTo(8, -30); }
    c.stroke(); }
  c.lineWidth = 3; c.strokeStyle = 'rgba(26,18,9,.5)'; c.beginPath(); c.moveTo(look * 3, 6); c.quadraticCurveTo(look * 3 + 7, 16, look * 3, 19); c.stroke();
  if(!p.noMouth){ const my = 34; c.strokeStyle = p.lip || INK; c.lineWidth = 5; c.lineCap = 'round';
    const talk = o.talk ? Math.max(0, Math.sin(t * 4.1 + ph * 3)) * (.45 + .55 * Math.abs(Math.sin(t * 13 + ph))) : 0;
    if(talk > .05){ c.beginPath(); c.ellipse(0, my, 12, 3 + talk * 14, 0, 0, TAU); c.fillStyle = '#4a1010'; c.fill(); c.stroke(); }
    else if(mood === 'scared' || o.mouth === 'o'){ c.beginPath(); c.ellipse(0, my + 2, 9, 12, 0, 0, TAU); c.fillStyle = '#4a1010'; c.fill(); c.stroke(); }
    else if(mood === 'angry' || o.mouth === 'grim'){ c.beginPath(); c.moveTo(-16, my + 4); c.quadraticCurveTo(0, my - 4, 16, my + 4); c.stroke(); }
    else if(mood === 'sad'){ c.beginPath(); c.moveTo(-14, my + 6); c.quadraticCurveTo(0, my - 4, 14, my + 6); c.stroke(); }
    else if(mood === 'smirk'){ c.beginPath(); c.moveTo(-12, my); c.quadraticCurveTo(6, my + 10, 18, my - 6); c.stroke(); }
    else { c.beginPath(); c.arc(0, my - 14, 19, .35, Math.PI - .35); c.stroke(); } }
  c.restore();
}
function face(c, t, o, p = {}){
  c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fillStyle = p.skin || o.skin || '#f1e3c6'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  if(p.mid) p.mid(); features(c, t, o, p);
}

// ---- heads ----
const HEADS = {
  doom: (c, t, o) => { c.scale(.78, .78); hoodMask(c, t, undefined, o.glow || 0); },
  emperor: (c, t, o) => { c.scale(.78, .78); hoodMask(c, t, ['#ffffff', '#b9b2a4'], o.glow || 0); },
  plain: (c, t, o) => face(c, t, o),
  victor: (c, t, o) => { face(c, t, {...o, mood: o.mood || 'angry'}, {mid: () => cap(c, '#2a1c10', -2, -54)});
    c.strokeStyle = '#b0402a'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, -44); c.lineTo(42, 18); c.moveTo(24, -40); c.lineTo(50, 4); c.moveTo(0, -30); c.lineTo(30, 26); c.stroke(); },
  steve: (c, t, o) => { face(c, t, o, {mid: () => { c.save(); clipHead(c); c.fillStyle = '#2f55a8'; c.beginPath(); c.moveTo(-70, -70); c.lineTo(70, -70); c.lineTo(70, 40); c.lineTo(46, 40); c.lineTo(44, -8); c.quadraticCurveTo(0, -46, -44, -8); c.lineTo(-46, 40); c.lineTo(-70, 40); c.closePath(); c.fill(); c.restore(); rim(c); }});
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -52); c.lineTo(-9, -30); c.lineTo(-3, -30); c.lineTo(0, -38); c.lineTo(3, -30); c.lineTo(9, -30); c.fill();
    for(const sx of [-1, 1]){ blob(c, '#fff', c => { c.moveTo(sx * 58, -12); c.lineTo(sx * 96, -40); c.lineTo(sx * 84, -22); c.lineTo(sx * 98, -22); c.lineTo(sx * 70, -2); c.closePath(); }, 3); } },
  peggy: (c, t, o) => { blob(c, '#5a2f18', c => { c.ellipse(0, 20, 74, 72, 0, 0, TAU); c.moveTo(-60, 64); c.arc(-62, 64, 14, 0, TAU); c.moveTo(76, 64); c.arc(62, 64, 14, 0, TAU); });
    face(c, t, {...o, mood: o.mood || 'happy'}, {lip: '#c0282d', mid: () => cap(c, '#5a2f18', 6, -52)});
    c.save(); c.translate(-6, -56); c.rotate(-.18); blob(c, '#c0282d', c => c.ellipse(0, 0, 58, 17, 0, 0, TAU)); blob(c, '#c0282d', c => c.ellipse(4, -10, 34, 18, 0, 0, TAU)); c.restore(); },
  thor: (c, t, o) => { blob(c, '#e6c04a', c => { c.moveTo(-70, -10); c.quadraticCurveTo(-100, 80, -56, 96); c.lineTo(56, 96); c.quadraticCurveTo(100, 80, 70, -10); c.arc(0, -10, 70, 0, Math.PI, true); c.closePath(); });
    face(c, t, o, {mid: () => { cap(c, '#e6c04a', 4, -58); blob(c, '#d9b040', c => { c.moveTo(-54, 40); c.quadraticCurveTo(0, 124, 54, 40); c.quadraticCurveTo(0, 62, -54, 40); }, 4); }});
    c.fillStyle = '#d9b040'; c.fillRect(-22, 26, 44, 5); },
  tony: (c, t, o) => { face(c, t, {...o, mood: o.mood || 'smirk'}, {mid: () => cap(c, '#3a2618', -4, -54)});
    c.fillStyle = '#3a2618'; c.beginPath(); c.moveTo(-14, 50); c.quadraticCurveTo(0, 78, 14, 50); c.quadraticCurveTo(0, 56, -14, 50); c.fill(); c.fillRect(-18, 24, 36, 5); },
  loki: (c, t, o) => { blob(c, '#14110f', c => { c.moveTo(-60, -20); c.quadraticCurveTo(-86, 70, -50, 84); c.lineTo(50, 84); c.quadraticCurveTo(86, 70, 60, -20); c.closePath(); });
    face(c, t, {...o, mood: o.mood || 'smirk'}, {mid: () => cap(c, '#14110f', 2, -62)});
    for(const sx of [-1, 1]){ blob(c, '#e0b04a', c => { c.moveTo(sx * 40, -56); c.quadraticCurveTo(sx * 96, -80, sx * 84, -150); c.quadraticCurveTo(sx * 66, -96, sx * 24, -64); c.closePath(); }, 4); }
    blob(c, '#e0b04a', c => { c.moveTo(-60, -34); c.quadraticCurveTo(0, -72, 60, -34); c.lineTo(56, -22); c.quadraticCurveTo(0, -56, -56, -22); c.closePath(); }, 4); },
  scott: (c, t, o) => { blob(c, '#b3242a', c => c.arc(0, 0, 64, 0, TAU), 6);
    for(const sx of [-1, 1]){ blob(c, '#9aa0a8', c => c.roundRect(sx * 58 - 11, -14, 22, 38, 6), 4); }
    const kk = (t + (o.ph || 0)) % 3.2, bl = kk < .14 ? Math.sin(kk / .14 * Math.PI) : 0;
    for(const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx * 24, -4, 17, Math.max(2, 15 * (1 - bl)), 0, 0, TAU); c.fillStyle = '#7ad7ff'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); glow(c, sx * 24, -4, 36, '120,215,255', .25); }
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); for(let i = 0; i < 4; i++){ c.moveTo(-20, 28 + i * 8); c.lineTo(20, 28 + i * 8); } c.stroke(); },
  cyclops: (c, t, o) => { face(c, t, o, {noEyes: true, mid: () => cap(c, '#1f3a8a', 8, -40)});
    c.fillStyle = '#c0282d'; c.beginPath(); c.roundRect(-58, -18, 116, 24, 10); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    const g = o.glow || 0; if(g > .01){ glow(c, 0, -6, 90, '255,50,40', .8 * g); c.fillStyle = `rgba(255,220,200,${g})`; c.fillRect(-48, -12, 96, 12); } },
  reed: (c, t, o) => { face(c, t, o, {mid: () => { cap(c, '#3a2a1a', -6, -54); c.fillStyle = '#d0d0d0'; for(const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx * 56, -18, 9, 20, 0, 0, TAU); c.fill(); } rim(c); }}); },
  hulk: (c, t, o) => { face(c, t, {...o, mood: 'angry'}, {skin: '#c8352b', brow: '#3a0a08', mid: () => cap(c, '#241414', -8, -52)});
    c.fillStyle = '#fff'; for(let i = -2; i <= 2; i++){ c.beginPath(); c.moveTo(i * 9 - 4, 50); c.lineTo(i * 9, 38); c.lineTo(i * 9 + 4, 50); c.fill(); } },
  sue: (c, t, o) => { blob(c, '#f0d060', c => { c.moveTo(-64, -10); c.quadraticCurveTo(-96, 80, -56, 90); c.lineTo(56, 90); c.quadraticCurveTo(96, 80, 64, -10); c.closePath(); });
    face(c, t, o, {lip: '#c0282d', mid: () => cap(c, '#f0d060', 6, -52)}); },
  johnny: (c, t, o) => { const f = (k, a) => Math.sin(t * 9 + k) * a;
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -70, 130, '255,150,40', .5); c.restore();
    for(let i = 0; i < 7; i++){ const x = -50 + i * 17, h = 70 + f(i, 22) + (i % 2) * 20; blob(c, i % 2 ? '#ffcf4a' : '#ff7a1c', c => { c.moveTo(x - 14, -34); c.quadraticCurveTo(x - 10 + f(i, 8), -34 - h * .6, x + f(i + 2, 10), -34 - h); c.quadraticCurveTo(x + 12, -34 - h * .5, x + 14, -34); c.closePath(); }, 3); }
    face(c, t, {...o, mood: o.mood || 'smirk'}); },
  ben: (c, t, o) => { face(c, t, o, {skin: '#c9772a', brow: '#5a2e10', noBrows: true, mid: () => { c.strokeStyle = 'rgba(70,30,5,.7)'; c.lineWidth = 3; c.beginPath(); for(const [x, y, x2, y2] of [[-40, -30, -20, -10], [30, -44, 50, -22], [-10, 40, 14, 56], [40, 20, 56, 40], [-52, 10, -34, 26]]){ c.moveTo(x, y); c.lineTo(x2, y2); } c.stroke(); }});
    c.fillStyle = '#9a5418'; c.beginPath(); c.roundRect(-50, -40, 100, 22, 6); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-36, -22); c.lineTo(-8, -12); c.moveTo(36, -22); c.lineTo(8, -12); c.stroke(); },
  sam: (c, t, o) => { face(c, t, o, {skin: '#8a5a3a', mid: () => cap(c, '#14110f', -6, -54)});
    blob(c, '#c0282d', c => c.roundRect(-52, -20, 104, 30, 14), 5); for(const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx * 24, -5, 17, 11, 0, 0, TAU); c.fillStyle = '#e8d8c0'; c.fill(); c.stroke(); } },
  shuri: (c, t, o) => { for(const sx of [-1, 1]) for(let i = 0; i < 3; i++) blob(c, '#14110f', c => c.roundRect(sx * (56 + i * 10) - 6, -10 + i * 22, 12, 60, 6), 3);
    face(c, t, o, {skin: '#6b4423', mid: () => cap(c, '#14110f', 4, -56)}); c.fillStyle = '#e0b04a'; for(const sx of [-1, 1]){ c.beginPath(); c.arc(sx * 62, 22, 6, 0, TAU); c.fill(); } },
  mbaku: (c, t, o) => { face(c, t, {...o, mood: o.mood || 'angry'}, {skin: '#5a3a22', mid: () => { blob(c, '#d8d2c0', c => { c.moveTo(-60, 20); c.quadraticCurveTo(0, 130, 60, 20); c.quadraticCurveTo(0, 56, -60, 20); }, 4); }});
    c.fillStyle = '#e0e0e0'; c.fillRect(-60, -42, 120, 14); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-60, -42, 120, 14); },
  strange: (c, t, o) => { face(c, t, o, {mid: () => { cap(c, '#14110f', -4, -54); c.fillStyle = '#9a9a9a'; for(const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx * 56, -14, 8, 16, 0, 0, TAU); c.fill(); } rim(c); }});
    c.fillStyle = '#14110f'; c.beginPath(); c.moveTo(-10, 46); c.quadraticCurveTo(0, 72, 10, 46); c.quadraticCurveTo(0, 52, -10, 46); c.fill(); },
  deadpool: (c, t, o) => { blob(c, '#b3242a', c => c.arc(0, 0, 62, 0, TAU), 6);
    for(const sx of [-1, 1]){ c.save(); c.translate(sx * 24, -6); c.rotate(sx * .35); blob(c, '#14110f', c => c.ellipse(0, 0, 28, 17, 0, 0, TAU), 3);
      const kk = (t + (o.ph || 0)) % 3.8, bl = kk < .14 ? Math.sin(kk / .14 * Math.PI) : 0; c.beginPath(); c.ellipse(0, 0, 17, Math.max(1.5, 10 * (1 - bl)), 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -30); c.moveTo(-34, 36); c.lineTo(34, 36); c.stroke(); },
  wolverine: (c, t, o) => { face(c, t, {...o, mood: 'angry'}, {mid: () => { cap(c, '#14110f', -2, -50); c.fillStyle = '#14110f'; for(const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx * 40, 4); c.lineTo(sx * 60, 40); c.lineTo(sx * 58, -4); c.fill(); } rim(c); }});
    for(const sx of [-1, 1]) blob(c, '#14110f', c => { c.moveTo(sx * 30, -52); c.lineTo(sx * 78, -96); c.lineTo(sx * 56, -40); c.closePath(); }, 4); },
  spidey: (c, t, o) => { blob(c, '#c0282d', c => c.arc(0, 0, 62, 0, TAU), 6);
    c.save(); clipHead(c); c.strokeStyle = 'rgba(20,0,0,.6)'; c.lineWidth = 2; c.beginPath(); for(let i = 0; i < 8; i++){ const a = i / 8 * TAU; c.moveTo(0, -4); c.lineTo(Math.cos(a) * 70, -4 + Math.sin(a) * 70); }
    for(const r of [20, 36, 52]){ c.moveTo(r, -4); c.arc(0, -4, r, 0, TAU); } c.stroke(); c.restore();
    for(const sx of [-1, 1]){ c.save(); c.translate(sx * 26, -2); c.rotate(sx * .45); blob(c, '#fff', c => c.ellipse(0, 0, 25, 14, 0, 0, TAU), 5); c.restore(); } },
  wanda: (c, t, o) => { blob(c, '#6a3418', c => { c.moveTo(-62, -10); c.quadraticCurveTo(-96, 90, -50, 100); c.lineTo(50, 100); c.quadraticCurveTo(96, 90, 62, -10); c.closePath(); });
    face(c, t, {...o, mood: o.mood || 'sad'}, {mid: () => cap(c, '#6a3418', 8, -50)});
    blob(c, '#c0282d', c => { c.moveTo(-48, -44); c.lineTo(-40, -90); c.lineTo(-20, -56); c.lineTo(0, -100); c.lineTo(20, -56); c.lineTo(40, -90); c.lineTo(48, -44); c.closePath(); }, 4);
    if(o.glow) glow(c, 0, -2, 90, '255,50,90', .4 * o.glow); },
  gladiator: (c, t, o) => { face(c, t, {...o, mood: o.mood || 'angry'}, {mid: () => cap(c, '#5a3a1a', 0, -50)});
    blob(c, '#9a7a3a', c => { c.moveTo(-64, 4); c.arc(0, 4, 64, Math.PI, TAU); c.lineTo(64, 12); c.lineTo(44, 12); c.lineTo(36, -8); c.lineTo(-36, -8); c.lineTo(-44, 12); c.lineTo(-64, 12); c.closePath(); }, 5);
    blob(c, '#c0282d', c => { c.moveTo(-6, -64); c.quadraticCurveTo(0, -112, 6, -64); c.closePath(); }, 3); }
};
const DEFAULT_OUTFIT = {doom: null, emperor: null, plain: null};

// ---- costumes (torso overlay in hip-origin frame; shoulders at y=-128, waist 0) ----
function star(c, x, y, r){ c.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
const OUT = {
  steve: {suit: '#2f55a8', glove: '#8a1c1c', boot: '#8a1c1c', cuff: '#fff', det: (c) => { c.fillStyle = '#fff'; star(c, 0, -92, 20); for(let i = 0; i < 6; i++){ c.fillStyle = i % 2 ? '#fff' : '#c0282d'; c.fillRect(-50, -58 + i * 10, 100, 10); } c.fillStyle = '#7a5a2a'; c.fillRect(-50, -6, 100, 10); }},
  tony: {suit: '#8e1b14', glove: '#e0b04a', boot: '#e0b04a', det: (c, t) => { c.fillStyle = '#e0b04a'; c.fillRect(-50, -40, 100, 44); c.beginPath(); c.moveTo(-28, -112); c.lineTo(28, -112); c.lineTo(22, -66); c.lineTo(-22, -66); c.fill();
    const p = .7 + .3 * Math.sin(t * 5); glow(c, 0, -92, 60, '150,225,255', .8 * p); c.fillStyle = '#e8fbff'; c.beginPath(); c.arc(0, -92, 12, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = '#c09030'; c.stroke(); }},
  thor: {suit: '#3a3f4a', glove: '#c9a24a', boot: '#5a3a1a', cuff: '#c9a24a', det: (c) => { c.fillStyle = '#c9d0d8'; for(const [x, y] of [[-26, -100], [0, -100], [26, -100], [-26, -72], [0, -72], [26, -72]]){ c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } c.fillStyle = '#5a3a1a'; c.fillRect(-50, -12, 100, 12); }},
  loki: {suit: '#1f4a2a', glove: '#14110f', boot: '#14110f', cuff: '#e0b04a', det: (c) => { c.fillStyle = '#e0b04a'; c.fillRect(-50, -20, 100, 10); c.beginPath(); c.moveTo(-36, -118); c.lineTo(0, -60); c.lineTo(36, -118); c.lineWidth = 6; c.strokeStyle = '#e0b04a'; c.stroke(); }},
  scott: {suit: '#b3242a', glove: '#14110f', boot: '#14110f', det: (c) => { c.fillStyle = '#14110f'; c.fillRect(-50, -110, 18, 110); c.fillRect(32, -110, 18, 110); c.fillStyle = '#9aa0a8'; c.beginPath(); c.arc(0, -90, 14, 0, TAU); c.fill(); c.fillStyle = '#14110f'; c.fillRect(-50, -10, 100, 10); }},
  cyclops: {suit: '#1f3a8a', glove: '#ffd24a', boot: '#ffd24a', det: (c) => { c.fillStyle = '#ffd24a'; c.fillRect(-50, -112, 100, 10); c.fillRect(-50, -12, 100, 12); c.lineWidth = 8; c.strokeStyle = '#ffd24a'; c.beginPath(); c.moveTo(-20, -90); c.lineTo(20, -40); c.moveTo(20, -90); c.lineTo(-20, -40); c.stroke(); }},
  reed: {suit: '#2a4a9a', glove: '#fff', boot: '#fff', det: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -86, 20, 0, TAU); c.fill(); c.fillStyle = '#14110f'; c.font = '900 28px Impact'; c.textAlign = 'center'; c.fillText('4', 0, -77); }},
  sue: {suit: '#2a4a9a', glove: '#fff', boot: '#fff', ws: 40, ww: 30, det: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -86, 18, 0, TAU); c.fill(); c.fillStyle = '#14110f'; c.font = '900 26px Impact'; c.textAlign = 'center'; c.fillText('4', 0, -78); }},
  johnny: {suit: '#2a4a9a', glove: '#fff', boot: '#fff', det: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -86, 18, 0, TAU); c.fill(); c.fillStyle = '#14110f'; c.font = '900 26px Impact'; c.textAlign = 'center'; c.fillText('4', 0, -78); }},
  ben: {suit: '#c9772a', limbW: 22, ws: 58, ww: 44, handR: 20, glove: '#c9772a', boot: '#9a5418', det: (c) => { c.fillStyle = '#2a4a9a'; c.fillRect(-60, -16, 120, 40); c.strokeStyle = 'rgba(70,30,5,.7)'; c.lineWidth = 3; c.beginPath(); for(const [x, y] of [[-30, -100], [10, -80], [30, -50], [-20, -60]]){ c.moveTo(x, y); c.lineTo(x + 14, y + 16); c.lineTo(x + 6, y + 30); } c.stroke(); }},
  hulk: {suit: '#c8352b', limbW: 22, ws: 60, ww: 42, handR: 20, glove: '#c8352b', boot: '#7a1410', det: (c) => { c.fillStyle = '#6a2a7a'; c.fillRect(-54, -14, 108, 44); c.strokeStyle = 'rgba(80,10,8,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -116); c.lineTo(0, -20); for(const y of [-92, -66, -40]){ c.moveTo(-30, y); c.quadraticCurveTo(0, y + 10, 30, y); } c.stroke(); }},
  peggy: {suit: '#2d3a5a', glove: '#fff', boot: '#14110f', skirt: 26, det: (c) => { c.fillStyle = '#c0282d'; c.fillRect(-50, -14, 100, 10); c.fillStyle = '#e0b04a'; for(const y of [-100, -80, -60]){ c.beginPath(); c.arc(0, y, 4, 0, TAU); c.fill(); } }},
  victor: {suit: '#ececec', skirt: 24, pl: 56, boot: '#2a2a2a', glove: '#f1e3c6', det: (c) => { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -120); c.lineTo(0, 50); c.stroke(); c.fillStyle = '#7ad7ff'; c.fillRect(24, -96, 16, 22); }},
  gladiator: {suit: '#8a5a2a', glove: '#9a7a3a', boot: '#5a3a1a', cuff: '#9a7a3a', det: (c) => { c.fillStyle = '#9a7a3a'; c.fillRect(-50, -118, 100, 30); c.strokeStyle = '#5a3a1a'; c.lineWidth = 4; for(let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(-50 + i * 25, -118); c.lineTo(-50 + i * 25, -88); c.stroke(); } }},
  sam: {suit: '#7a1a14', glove: '#555', boot: '#555', det: (c) => { c.fillStyle = '#c9d0d8'; c.fillRect(-50, -110, 100, 14); }},
  shuri: {suit: '#14110f', glove: '#14110f', boot: '#14110f', det: (c) => { c.strokeStyle = '#b79cff'; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, -100); c.lineTo(0, -60); c.lineTo(40, -100); c.moveTo(0, -60); c.lineTo(0, -10); c.stroke(); }},
  mbaku: {suit: '#d8d2c0', limbW: 18, ws: 54, ww: 40, glove: '#5a3a22', boot: '#5a3a22', det: (c) => { c.fillStyle = '#b8b0a0'; c.fillRect(-60, -126, 120, 22); }},
  strange: {suit: '#2a4a9a', glove: '#f1e3c6', boot: '#5a3a1a', det: (c) => { c.fillStyle = '#e0b04a'; c.fillRect(-50, -20, 100, 12); c.fillStyle = '#c0282d'; c.fillRect(-50, -126, 100, 12); }},
  deadpool: {suit: '#b3242a', glove: '#14110f', boot: '#14110f', det: (c) => { c.fillStyle = '#14110f'; c.fillRect(-50, -10, 100, 14); c.fillRect(-50, -112, 12, 100); c.fillRect(38, -112, 12, 100); }},
  wolverine: {suit: '#e8c020', glove: '#2f55a8', boot: '#2f55a8', det: (c) => { c.fillStyle = '#2f55a8'; c.fillRect(-50, -112, 22, 112); c.fillRect(28, -112, 22, 112); }},
  spidey: {suit: '#c0282d', glove: '#2f55a8', boot: '#2f55a8', det: (c) => { c.fillStyle = '#2f55a8'; c.fillRect(-50, -44, 100, 44); c.strokeStyle = 'rgba(20,0,0,.5)'; c.lineWidth = 2; c.beginPath(); for(let i = 0; i < 6; i++){ c.moveTo(0, -90); c.lineTo(-60 + i * 24, -20); } c.stroke(); c.fillStyle = '#14110f'; c.beginPath(); c.ellipse(0, -90, 10, 14, 0, 0, TAU); c.fill(); }},
  wanda: {suit: '#8a1c2a', glove: '#8a1c2a', boot: '#3a0a10', det: (c) => { c.fillStyle = '#c0282d'; c.fillRect(-50, -12, 100, 10); }},
};
function torso(c, t, o, O, breath){
  const ws = O.ws || 46, ww = O.ww || 32, skirt = O.skirt || 0, pl = O.pl ?? 28;
  const p = new Path2D();
  p.moveTo(-ws + 6, -122); p.quadraticCurveTo(0, -138, ws - 6, -122); p.lineTo(ws - 2, -100); p.lineTo(ww, -8); p.lineTo(ww + 4 + skirt, pl); p.lineTo(-ww - 4 - skirt, pl); p.lineTo(-ww, -8); p.lineTo(-ws + 2, -100); p.closePath();
  c.save(); c.scale(1, 1 + breath * .003);
  const g = c.createLinearGradient(-ws, 0, ws, 0); g.addColorStop(0, shade(O.suit, .8)); g.addColorStop(.4, O.suit); g.addColorStop(1, shade(O.suit, .65));
  c.fillStyle = g; c.fill(p); c.save(); c.clip(p); if(O.det) O.det(c, t, o); c.restore();
  c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(p); c.restore();
}
function bootDraw(c, x, y, col){
  c.beginPath(); c.moveTo(x - 12, y - 26); c.lineTo(x + 12, y - 26); c.lineTo(x + 14, y - 10); c.quadraticCurveTo(x + 40, y - 8, x + 38, y + 4); c.lineTo(x - 14, y + 4); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
}

// ---- props ----
function shield(c, x, y, r){ const cols = ['#c0282d', '#fff', '#c0282d', '#2f55a8'];
  cols.forEach((col, i) => { c.beginPath(); c.arc(x, y, r * (1 - i * .22), 0, TAU); c.fillStyle = col; c.fill(); }); c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  c.fillStyle = '#fff'; star(c, x, y, r * .32); }
function hammer(c, x, y, ang, s = 1){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.fillStyle = '#6b4a2a'; c.fillRect(-6, -10, 12, 100); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-6, -10, 12, 100);
  const g = c.createLinearGradient(-40, -40, 40, 0); g.addColorStop(0, '#d8d8d8'); g.addColorStop(1, '#7a7a7a'); c.fillStyle = g; c.beginPath(); c.roundRect(-46, -54, 92, 48, 8); c.fill(); c.stroke(); c.restore(); }
function spear(c, x, y, ang, len = 240){ c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = '#6b4a2a'; c.fillRect(-len * .4, -4, len, 8); c.fillStyle = '#c9d0d8'; c.beginPath(); c.moveTo(len * .6, -14); c.lineTo(len * .6 + 44, 0); c.lineTo(len * .6, 14); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); }

// ---- cape ----
function drawCape(c, t, o, neck, wind){
  const ph = o.ph || 0, w1 = Math.sin(t * 2.2 + 1 + ph) * 18 * wind, w2 = Math.sin(t * 3.1 + ph) * 14 * wind, w3 = Math.sin(t * 4.7 + ph * 2) * 8 * wind, dr = o.drag || 0;
  c.save(); c.translate(neck.x, neck.y + 300); const T = -300;
  c.beginPath(); c.moveTo(-20, T); c.bezierCurveTo(-80 - dr * 30, -260 + w2 * .4, -160 + w1 - dr * 50, -230 + w3, -210 + w1 - dr * 90, -190 + w2 * .6 + dr * 30);
  c.bezierCurveTo(-170 + w2 * .6 - dr * 50, -150 + w3, -150 - dr * 30, -110, -110 + w2 - dr * 40, -90 + w1 * .3); c.bezierCurveTo(-70, -80, -40, -86, -20, -80); c.bezierCurveTo(10, -140, 30, -240, 30, T); c.closePath();
  const cg = c.createLinearGradient(-210, 0, 30, 0); cg.addColorStop(0, o.cape[0]); cg.addColorStop(1, o.cape[1]); c.fillStyle = cg; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 4;
  for(const [a, b] of [[0, 0], [30, 20], [60, 40]]){ c.beginPath(); c.moveTo(-10 + a * .2, T + 10); c.quadraticCurveTo(-90 + w2 - a, -180 + b, -120 + w1 - a * 1.2, -96 + b * .5); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.moveTo(-210 + w1 - dr * 90, -190 + w2 * .6); c.lineTo(-110 + w2 - dr * 40, -90); c.lineTo(-70, -84); c.lineTo(-150 + w1 * .5, -160); c.fill();
  c.restore(); c.restore();
}

// ---- the figure ----
// o: x,y (feet), s, flip, head, outfit, mood, talk, look, glow, cape, wind, drag, walk (phase) + walkAmt (0..1), crouch, lean, tilt, rot,
//    la/ra (arm angles) or lT/rT (hand targets in figure space, y up is negative), stretch, acc(c,lh,rh), stance, ph, alpha
function fig(c, t, o){
  const s = o.s || 1, wind = o.wind ?? 1, ph = o.ph || 0, wk = o.walk ?? null, wa = wk === null ? 0 : (o.walkAmt ?? 1);
  const O = o.outfit === false ? null : (OUT[o.outfit || o.head] || null);
  const limbW = O ? (O.limbW || 13) : 8, limbCol = O ? (O.limb || O.suit) : null, legCol = O ? (O.leg || O.suit) : null;
  const idle = t * 2.2 + ph, breath = Math.sin(idle) * 3 * (O && O.limbW > 18 ? 1.6 : 1), str = o.stretch || 1;
  c.save(); if(o.alpha !== undefined) c.globalAlpha *= o.alpha;
  c.translate(o.x, o.y); c.scale(s * (o.flip ? -1 : 1), s);
  c.fillStyle = 'rgba(20,12,4,.28)'; c.beginPath(); c.ellipse(0, 3, 78 * (O && O.limbW > 18 ? 1.2 : 1), 10, 0, 0, TAU); c.fill();
  if(o.rot){ c.translate(0, -150); c.rotate(o.rot); c.translate(0, 150); }
  const hipLift = 12 * wa * (1 - Math.abs(Math.sin(wk || 0)));
  const hip = {x: (o.hipX || 0) + (1 - wa) * Math.sin(t * 1.1 + ph) * 5, y: -150 - hipLift + (o.crouch || 0)};
  const lean = (o.lean || 0) + wa * .07 + (1 - wa) * Math.sin(idle * .5) * .015;
  const ca = Math.cos(lean), sa = Math.sin(lean);
  const sh = {x: hip.x + sa * 128, y: hip.y - ca * 128 + breath}, neck = {x: hip.x + sa * 152, y: hip.y - ca * 152 + breath};
  if(o.cape) drawCape(c, t, o, neck, wind);
  // legs
  const stride = (o.stride || 48) * wa, lift = (o.lift || 30) * wa;
  const legs = [0, 1].map(i => { const side = i ? 1 : -1; const ph2 = (wk || 0) + i * Math.PI;
    const idleX = side * (o.stance ?? 46) + (o.footShift || 0);
    const fx = lerp(idleX, hip.x + side * 18 + Math.sin(ph2) * stride + (o.footShift || 0), wa), fy = -Math.max(0, Math.cos(ph2)) * lift;
    const r = ik2(hip.x + side * 14, hip.y, fx, fy, 84, 84), idleK = side > 0 ? r.q : r.p, k = [lerp(idleK[0], r.q[0], wa), lerp(idleK[1], r.q[1], wa)];
    return {h: [hip.x + side * 14, hip.y], k, f: [r.hx, r.hy]}; });
  for(const L of legs){ tube(c, [L.h, L.k, L.f], limbW, legCol); if(O) bootDraw(c, L.f[0], L.f[1], O.boot || INK); else { c.fillStyle = INK; c.beginPath(); c.ellipse(L.f[0] + 6, L.f[1] + 2, 24, 8, 0, 0, TAU); c.fill(); } }
  // torso
  if(O){ c.save(); c.translate(hip.x, hip.y + 0); c.rotate(lean); torso(c, t, o, O, breath); c.restore(); }
  else { c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(neck.x, neck.y); c.quadraticCurveTo((neck.x + hip.x) / 2 + 3 * Math.sin(idle * .7), (neck.y + hip.y) / 2, hip.x, hip.y); c.stroke(); }
  // arms
  const shW = O ? (O.ws || 46) - 10 : 6;
  const shP = [[sh.x - ca * shW, sh.y - sa * shW], [sh.x + ca * shW, sh.y + sa * shW]];
  const swing = wa * .5 * Math.sin(wk || 0);
  const arm = side => { const sp = shP[side > 0 ? 1 : 0]; const T = side > 0 ? o.rT : o.lT; let tx, ty;
    if(T){ tx = T.x; ty = T.y; } else { const a = (side > 0 ? (o.ra ?? (.95 - swing)) : (o.la ?? (2.2 + swing))) + Math.sin(t * 1.7 + ph + side * 2) * .03; const Lr = (o.armL || 135) * str; tx = sp[0] + Math.cos(a) * Lr; ty = sp[1] + Math.sin(a) * Lr; }
    const r = ik2(sp[0], sp[1], tx, ty, 72 * str, 72 * str), w = sstep((sp[1] - r.hy + 80) / 120);
    const out = side > 0 ? r.q : r.p, dn = side > 0 ? r.p : r.q; const el = [lerp(out[0], dn[0], w), lerp(out[1], dn[1], w)];
    return {s: sp, e: el, h: [r.hx, r.hy]}; };
  const A = [arm(-1), arm(1)];
  for(const a of A){ tube(c, [a.s, a.e, a.h], limbW, limbCol);
    if(O && O.cuff){ const dx = a.h[0] - a.e[0], dy = a.h[1] - a.e[1], d = Math.hypot(dx, dy) || 1; tube(c, [[a.h[0] - dx / d * 24, a.h[1] - dy / d * 24], a.h], limbW + 4, O.cuff); } }
  if(o.acc) o.acc(c, {x: A[0].h[0], y: A[0].h[1]}, {x: A[1].h[0], y: A[1].h[1]});
  const hr = O ? (O.handR || 15) : 15;
  for(const a of A){ c.fillStyle = o.handCol || (O && O.glove) || '#a9a9a9'; c.beginPath(); c.arc(a.h[0], a.h[1], hr, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(a.h[0] - 4, a.h[1] - 4, 4, 0, TAU); c.fill(); }
  // clasps + chain
  if(o.cape){ const nx = [neck.x - ca * 22, neck.x + ca * 22], ny = [neck.y - sa * 22, neck.y + sa * 22];
    for(let i = 0; i < 2; i++){ const gg = c.createRadialGradient(nx[i] - 3, ny[i] - 3, 1, nx[i], ny[i], 12); gg.addColorStop(0, '#ffe08a'); gg.addColorStop(1, '#a8761c'); c.fillStyle = gg; c.beginPath(); c.arc(nx[i], ny[i], 11, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
    c.strokeStyle = GOLD; c.lineWidth = 3; for(let i = 0; i < 4; i++){ c.beginPath(); c.ellipse(neck.x - 12 + i * 8, neck.y + 5 + Math.sin(i / 3 * Math.PI) * 4, 4, 3, 0, 0, TAU); c.stroke(); } }
  // head
  const tl = (o.tilt || 0), hd = {x: neck.x + Math.sin(lean + tl) * 62, y: neck.y - Math.cos(lean + tl) * 62 + Math.sin(idle * 1.1) * 2};
  c.save(); c.translate(hd.x, hd.y); c.rotate(lean * .6 + tl + Math.sin(t * 1.3 + ph) * .02); c.scale(o.hs || 1, o.hs || 1); (HEADS[o.head || 'plain'])(c, t, o); c.restore();
  c.restore();
  const fl = o.flip ? -1 : 1, W2 = (p) => ({x: o.x + p[0] * s * fl, y: o.y + p[1] * s});
  return {lh: W2(A[0].h), rh: W2(A[1].h), head: W2([hd.x, hd.y])};
}
const DOOM = {head: 'doom', cape: ['#3a7a2c', '#1d4216']};
