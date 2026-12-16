// ---------------- scene dispatch and transitions ----------------
const FN = { alley: sceneAlley, postcard: scenePostcard, midnight: sceneMidnight, shrine: sceneShrine, archive: sceneArchive, medals: sceneMedals, boy: sceneBoy, shadow: sceneShadow, altar: sceneAltar, tree: sceneTree, whisper: sceneWhisper, today: sceneToday, pullback: scenePullback };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function drawScene(gg, i, t) { const [a, b, name] = SC[i]; FN[name](gg, Math.min(t, b - .001 + (i === SC.length - 1 ? 99 : 0))); }
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  const i = sceneAt(t), [t0, , name, tr] = SC[i], D = tr === 'fade' ? .9 : .75, u = t - t0;
  if (i > 0 && tr !== 'cut' && u < D) {
    const p = eio(u / D);
    if (tr === 'fade') { drawScene(g, i - 1, t0 - .001); OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = p; g.drawImage(OCc, 0, 0); g.restore(); }
    else { drawScene(g, i - 1, t0 - .001); OC.setTransform(1, 0, 0, 1, 0, 0); OC.clearRect(0, 0, W, H); drawScene(OC, i, t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetX = -14; g.drawImage(OCc, W * (1 - p), 0); g.restore(); }
  } else drawScene(g, i, t);
  const fo = ssd(t, T.fade, DUR - .3); if (fo > 0) wash(g, fo, '0,0,0');
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));

// bed: city hum that thins out, birds by day
ev(0, 'city', { dur: 20.5 }); for (const t of [2.0, 4.6, 8.8, 14.0]) ev(t, 'bird');
ev(7.2, 'sparkle'); ev(T.coy, 'tag'); ev(T.wide, 'tag');
// scene changes: paper swishes
for (const [a, , name] of SC) if (a > 0 && name !== 'whisper') ev(a - .2, 'swish', { v: .8 });
ev(12.6, 'thud', { v: .6 }); ev(T.stampC, 'stamp'); ev(T.tagAve, 'tag'); ev(T.tagCol, 'tag');
// night falls: the hum drops away
ev(T.dark - .2, 'lightout'); ev(19.8, 'wind', { dur: 5 }); ev(20, 'drone', { dur: 18 }); ev(T.midnight, 'tag'); ev(T.local, 'tag'); ev(T.alone, 'tag');
for (let t = 21.8; t < 24.3; t += .62) ev(t, 'step', { v: .55 });
// the shrine
ev(24.6, 'fire', { dur: 11 }); ev(T.niche, 'tag'); ev(T.legend, 'tag'); ev(T.crime, 'stamp'); ev(T.crime + .1, 'thud', { v: .5 });
for (const k of [26.2, 27.0, 27.8, 30.1, 31.0]) ev(k, 'match');
// archive: marching boots, 1930s
ev(T.thirties, 'tag'); for (let t = 37.0; t < 41.8; t += .5) ev(t, 'step', { v: .35 }); ev(T.revol, 'tag');
// the officer
ev(T.officer, 'tag'); ev(43.8, 'clink'); ev(45.0, 'clink'); ev(46.2, 'clink', { v: .7 });
for (let t = T.walks; t < 51.0; t += .6) ev(t, 'step', { v: .5 });
// the boy
ev(T.boy, 'tag'); for (let t = 52.6; t < 58.6; t += .55) ev(t, 'step', { v: .28 }); ev(T.medalsGleam, 'sparkle'); ev(55.2, 'clink', { v: .8 }); ev(56.4, 'clink', { v: .6 }); ev(T.play, 'tag');
// the snap: lamps go out, the shadow swells
ev(T.snap - .1, 'thud', { v: .8 }); ev(T.snap, 'lightout'); ev(T.snap + .2, 'drone', { dur: 12 }); ev(61.0, 'wind', { dur: 4 }); ev(T.tree - .3, 'rustle', { dur: 3.5 }); ev(T.tree, 'tag');
for (const [dt, v] of [[0, 1], [.62, .7], [1.1, .5], [1.45, .35], [1.7, .22]]) ev(T.ball + dt, 'ball', { v });
// the shrine, remorse
ev(T.oneV, 'tag'); ev(69.4, 'sack'); ev(69.0, 'fire', { dur: 10.5 }); for (const t of T.candles) ev(t, 'match'); ev(76.4, 'tag'); for (const t of [76.4, 77.0, 77.6]) ev(t, 'step', { v: .3 });
// the other version
ev(T.anotherV - .2, 'wind', { dur: 6.5 }); ev(T.anotherV, 'tag'); ev(T.sway - .4, 'rustle', { dur: 4 }); ev(82.2, 'creak', { dur: 2.6, v: .5 }); ev(83.4, 'thud', { v: .3 });
// the alley never quiets
ev(T.never, 'tag'); for (const t of T.laugh) ev(t, 'laugh'); ev(87.0, 'whisper', { dur: 2.2, v: .5 });
// today
ev(T.today, 'tag'); for (const t of [T.still, 95.0, T.pace, T.whispers]) ev(t, 'tag');
ev(T.today, 'drone', { dur: 22 });
for (let t = T.linger; t < 104; t += .62) ev(t, 'step', { v: .35 });
for (let t = T.pace; t < 104; t += .62) ev(t + .31, 'step', { v: .45 });
for (const [t, d] of [[T.whispers, 2.8], [T.whispers + 1.8, 2.4], [102.6, 2.0]]) ev(t, 'whisper', { dur: d });
// pull back: a cold gust, then silence
ev(105.8, 'wind', { dur: 4.4 }); ev(108.4, 'candledim'); ev(109.6, 'snuff'); ev(110.4, 'lightout'); ev(T.fade, 'breath');
window.EV = EV;
window.READY = true;
