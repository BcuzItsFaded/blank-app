
// ---------------- scene dispatch and transitions ----------------
const FN = { field: sceneField, attic: sceneAttic, gruber: sceneGruber, clues: sceneClues, maid: sceneMaid, inside: sceneInside, march: sceneMarch, normal: sceneNormal, dead: sceneDead, neigh: sceneNeigh, six: sceneSix, unsolved: sceneUnsolved, century: sceneCentury, stranger: sceneStranger, hiding: sceneHiding, ceiling: sceneCeiling };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), [t0, , name, tr0] = SC[i], D = .75, u = t - t0;
  if (i > 0 && tr0 === 'slide' && u < D) {      // the new sheet slides up over the old one
    const p = eio(u / D); drawScene(g, i - 1, t0 - .001);
    OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = -14; g.drawImage(OCc, 0, H * (1 - p)); g.restore();
  } else drawScene(g, i, t);
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
ev(.1, 'wind', { dur: 12 }); for (let i = 0; i < 15; i++) ev(T.prints + i * .36, 'snowstep', { v: .5 }); ev(T.none, 'tag'); ev(.4, 'drone', { dur: 8 });
ev(7.0, 'slide'); T.creak.forEach((c, i) => { ev(c, 'creak', { dur: 1.2 }); ev(c + .5, 'woodthud'); }); ev(11.0, 'room', { dur: 12 }); ev(T.ger, 'tag'); ev(T.days, 'tag'); ev(15.5, 'drone', { dur: 6 });
ev(20.7, 'slide'); ev(T.andreas, 'tag'); ev(T.sign, 'thud', { v: .4 }); ev(T.q, 'tick'); ev(T.q + .3, 'tick'); ev(21.0, 'wind', { dur: 7 });
ev(28.5, 'slide'); [T.news, T.key, T.noise].forEach(x => { ev(x - .2, 'thud', { v: .4 }); ev(x + .3, 'tag'); }); ev(T.keyGone, 'sparkle'); ev(T.noise + .2, 'woodthud'); ev(T.noise + 1.0, 'woodthud'); ev(T.noise + 1.8, 'creak', { dur: 1.2 });
ev(37.2, 'slide'); for (let i = 0; i < 9; i++) ev(38.0 + i * .7, 'snowstep', { v: .4 }); ev(T.maid, 'tag'); ev(T.haunted, 'tag'); ev(T.haunted, 'breath');
ev(44.5, 'slide'); ev(T.ghostGone, 'swish', { v: .6 }); ev(T.eyes, 'drone', { dur: 5 }); ev(T.inside, 'tag'); ev(T.eyes + .3, 'breath');
ev(T.mar, 'stamp'); ev(T.mar + .9, 'thud', { v: .4 }); ev(T.noone, 'tag'); for (let i = 0; i < 8; i++) ev(50.5 + i * 1.0, 'heart');
ev(T.normal, 'tag'); ev(T.smoke, 'tag'); ev(T.fed, 'tag'); ev(T.still, 'tag'); ev(T.still + .6, 'step', { v: .35 }); ev(59, 'wind', { dur: 11 }); ev(T.fed - .5, 'woodthud');
ev(T.dark, 'lightout'); ev(T.dark + .5, 'lightout'); ev(T.dark + 1.0, 'lightout'); ev(70.4, 'drone', { dur: 4 }); for (let i = 0; i < 3; i++) ev(70.9 + i * .9, 'heart');
ev(73.6, 'slide'); for (let i = 0; i < 12; i++) ev(74.3 + i * .55, 'snowstep', { v: .35 }); ev(T.days2, 'tag'); ev(T.neigh, 'tag'); ev(T.door, 'creak', { dur: 2.2 }); ev(T.door + .5, 'drone', { dur: 4 });
T.candles.forEach(c => ev(c, 'candle')); ev(T.six, 'tag'); ev(T.maidC, 'thud', { v: .4 }); ev(T.maidC + .5, 'tag'); T.snuff.forEach((c, i) => ev(c, 'snuff')); ev(85.0, 'drone', { dur: 3 });
ev(87.6, 'slide'); ev(T.susp, 'thud', { v: .4 }); ev(T.mot, 'thud', { v: .4 }); ev(T.susp + .3, 'tag'); ev(T.mot + .3, 'tag'); ev(90.2, 'sweep'); ev(T.stamp, 'stamp'); ev(T.stamp + .05, 'thud', { v: .6 });
ev(96.3, 'slide'); ev(96.5, 'wind', { dur: 8 }); ev(T.hundred, 'stamp'); ev(T.unsolved, 'tag'); ev(T.unsolved + .1, 'drone', { dur: 4 });
ev(102.2, 'slide'); for (let i = 0; i < 6; i++) ev(103.0 + i * .5, 'snowstep', { v: .4 }); ev(T.stranger, 'tag'); ev(T.cross, 'swish', { v: .9 }); ev(T.cross + .05, 'thud', { v: .5 });
ev(T.reveal, 'drone', { dur: 9 }); ev(T.reveal, 'breath'); ev(T.already, 'tag'); ev(T.listen, 'tag'); ev(T.learn, 'tag'); for (let i = 0; i < 24; i++) ev(T.learn + i * .14, 'tick'); ev(T.wait, 'stamp'); for (let i = 0; i < 8; i++) ev(109 + i * 1.0, 'heart');
ev(117.0, 'cut'); ev(T.hatch, 'creak', { dur: 4.5 }); for (let i = 0; i < 5; i++) ev(118.6 + i * .8, 'heart'); ev(124.2, 'drone', { dur: 3.6 }); ev(T.eyes2, 'breath'); ev(T.eyes2 + .6, 'heart'); ev(T.black, 'lightout');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
