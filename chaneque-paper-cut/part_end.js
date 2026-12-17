// ---------------- scene dispatch and transitions ----------------
const FN = { trail: sceneTrail, river: sceneRiver, spirits: sceneSpirits, guardians: sceneGuardians, deities: sceneDeities, care: sceneCare, trick: sceneTrick, upside: sceneUpside, charm: sceneCharm, close: sceneClose };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), [t0, , name, tr] = SC[i], D = tr === 'fade' ? .9 : .75, u = t - t0;
  if (i > 0 && tr !== 'cut' && u < D) {
    const p = eio(u / D), prev = SC[i - 1][2];
    drawScene(g, i - 1, t0 - .001);
    OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawSceneTo(OC, i, t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = p; g.drawImage(OCc, 0, 0); g.restore();
  } else drawScene(g, i, t);
  const fo = ssd(t, T.fade, DUR - .3); if (fo > 0) wash(g, fo, '0,0,0');
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
const drawSceneTo = (gg, i, t) => drawScene(gg, i, t);
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));

// ambience: a river, leaves, birds by day, crickets at night
ev(0, 'river', { dur: 56 }); ev(57, 'river', { dur: 30, v: .5 }); ev(84, 'river', { dur: 16, v: .6 });
ev(0, 'rustle', { dur: 9 }); ev(10, 'rustle', { dur: 12 }); ev(0, 'crick', { dur: 0 });
for (const t of [1.6, 3.4, 6.0, 9.0, 11.0, 15.4, 20.6, 24.0, 28.0, 31.0, 34.0, 87.0, 90.0, 94.0]) ev(t, 'bird', { v: .7 + (t % 3) * .15 });
ev(57, 'crick', { dur: 27 }); ev(97.6, 'crick', { dur: 18 });
// scene changes
for (const [a, , name] of SC) if (a > 0) ev(a - .2, 'swish', { v: .7 });
// tags
for (const t of [T.offTrail, T.riverbend, T.notAlone, T.folk, T.earth, T.forests, T.flowing, T.child, T.quick, T.meet, T.trees, T.wild, T.crops, T.water, T.rain, T.earthG, T.tend, T.reward, T.careless, T.trick, T.wander, T.hide - .4, T.echo, T.twist, T.flip + .4, T.charm, T.inside - .4, T.astray, T.attention, T.humble, T.respect]) ev(t, 'tag');
// 1: off the trail
for (let t = 1.4; t < 5.6; t += .62) ev(t, 'leafstep', { v: .6 }); ev(T.eyes, 'glint'); ev(T.eyes + .5, 'glint'); ev(T.eyes + 1.0, 'glint');
// 2: the river, the first Chaneque
ev(T.chan, 'chime'); ev(11.2, 'glint'); ev(13.8, 'poof'); ev(14.0, 'giggle'); ev(14.6, 'glint');
// 3: child-sized, quick
for (const t0 of [22.2, 22.9, 23.6]) { ev(t0, 'swish', { v: .8 }); for (let k = 0; k < 9; k++) ev(t0 + .2 + k * .27, 'patter', { v: .6 }); } ev(25.2, 'giggle');
// 4: guardians
ev(T.guard, 'chime'); ev(T.guard + .1, 'sparkle'); ev(T.wild - .2, 'leafstep'); ev(T.wild, 'bird'); ev(T.wild + .5, 'leafstep', { v: .5 }); ev(T.crops, 'grow'); ev(T.water, 'dripsnd'); ev(T.water + .6, 'dripsnd'); ev(T.water + 1.2, 'dripsnd');
// 5: the old deities
ev(T.rain - .6, 'stone'); ev(T.earthG - .6, 'stone'); ev(40.8, 'rain', { dur: 6.5 }); ev(T.tend, 'grow'); ev(T.tend + .4, 'sparkle'); ev(T.tend + 1.4, 'chime');
// 6: care and carelessness
ev(48.2, 'splash'); ev(T.bloom, 'sparkle'); ev(T.bloom + .2, 'chime'); ev(51.9, 'clank'); ev(T.gust - .2, 'wind', { dur: 3.4 }); ev(T.gust, 'rustle', { dur: 3 }); ev(T.twig, 'twsnap'); ev(T.twig + .3, 'glint'); ev(T.twig + .5, 'glint');
// 7: trickster
ev(57.1, 'giggle', { v: 1 }); ev(57.0, 'drone', { dur: 26 }); for (let t = 61.4; t < 66.2; t += .6) ev(t, 'leafstep', { v: .55 });
for (const t of [63.2, 64.0, 65.0]) ev(t, 'glint'); ev(66.4, 'swish', { v: 1.1 }); ev(67.6, 'poof'); ev(67.4, 'swish'); ev(68.6, 'poof');
ev(T.echo, 'hoo'); ev(T.echo + .5, 'laugh'); ev(T.echo + 1.0, 'hoo', { v: .7 }); ev(T.echo + 1.5, 'laugh'); ev(T.twist, 'twirl', { dur: 3 }); ev(T.twist + .2, 'creak', { dur: 1.8, v: .5 }); ev(T.lost, 'thud', { v: .3 }); ev(T.lost + .4, 'giggle', { v: .7 });
// 8: upside down
ev(T.flip, 'flip'); ev(T.flip + 1.6, 'drone', { dur: 8 }); ev(T.flipBack, 'flip');
// 9: the charm
ev(T.charm, 'chime'); for (let t = 91.4; t < 93.0; t += .3) ev(t, 'cloth', { v: .6 }); ev(93.0, 'sparkle'); ev(93.0, 'poof'); ev(94.4, 'puzzle'); for (let t = 95.0; t < 97.2; t += .6) ev(t, 'leafstep', { v: .4 });
// 10: the campfire
ev(97.6, 'fire', { dur: 18 }); ev(100, 'wind', { dur: 14 });
for (let i = 0; i < 14; i++) ev(101.4 + i * .65, 'glint', { v: .5 });
ev(T.end, 'chime'); ev(111.4, 'wind', { dur: 6 }); ev(T.fade, 'breath');
window.EV = EV;
window.READY = true;
