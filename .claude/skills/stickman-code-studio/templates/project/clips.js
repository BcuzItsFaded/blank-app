// Template clips: one clip per ~2s showing each style. Replace with your own story.
// API: SCS.clip(startSec, durSec, (t, u, S) => {...}) ; u = local time. render(t) is a pure function of t.
const { clip, setStyle, bg, fig, POSE, FX, burst, C, W, H, seg, sm, lerp, cam } = SCS;
const G = H * 0.78;                                   // ground line
const label = (txt, col) => { const c = SCS.ctx; c.save(); c.font = '800 34px Arial'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(txt, W / 2, 120); c.restore() };
const WALK = (t, x0, x1, dur) => lerp(x0, x1, SCS.clamp(t / dur));
const styles = [
  ['s1light', 'Style 1 · Classic Light', '#111', (t, u) => { FX.ball(u, 560, G - 20, 20, C.red); fig(WALK(u, 100, 360, 2), G, POSE.walk(u)); }],
  ['s1dark', 'Style 1 · Classic Dark', '#fff', (t, u) => { FX.spinner(u, 540, 360, 44, [C.cyan, C.red, C.gold]); fig(WALK(u, 80, 400, 2), G, POSE.run(u)); }],
  ['s2a', 'Style 2A · Studio Tech', '#0a6a8a', (t, u) => { FX.cube(u, 540, 400, 70, C.cyan); FX.pulse(u, 180, 300, C.cyan); fig(360, G, POSE.jump(u, 1.2)); }],
  ['s2b', 'Style 2B · Cinematic', '#fff', (t, u) => { burst({ t0: 0.2, cx: 360, cy: 420, kind: 'flower', n: 170, r: 280, life: 1.8, g: 40, cols: [C.red, C.red, C.gold], seed: 5 }, u); fig(360, G, POSE.wave(u)); }],
  ['s3', 'Style 3 · Prehistoric', '#3a2a14', (t, u) => { FX.blob(u, 560, 330, 40); fig(360, G, POSE.dance(u), true); }],
  ['s4', 'Style 4 · Cozy Storytelling', '#7a4a38', (t, u) => { FX.typewriter(u, 'once upon a day...', 90, 380, 11, '700 36px monospace', '#7a4a38'); fig(360, G, POSE.think(u)); }],
  ['s5', 'Style 5 · Historical', '#5a2a1a', (t, u) => { FX.clock(560, 330, 70, u * 2); fig(360, G, POSE.cheer(u)); }],
];
styles.forEach(([k, name, lab, body], i) => clip(i * 2, 2, (t, u) => { setStyle(k); bg(null, t, G); label(name, lab); body(t, u); }));
