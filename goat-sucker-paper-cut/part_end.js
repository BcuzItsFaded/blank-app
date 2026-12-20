// ---------------- scene dispatch ----------------
const FN = { grass: sceneGrass, goat: sceneGoat, mesq: sceneMesq, barn: sceneBarn, truck: sceneTruck };
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i][0]) return i; return 0; };
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; noShadow(g);
  if (t >= T.dead) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  const i = sceneAt(t), [t0, , name] = SC[i]; FN[name](g, t);
  if (t > T.bang) { /* static scene draws its own noise */ } else grain(g, t, .09);
  camHud(g, t, { stop: T.dead });
  if (i > 0) glitchAt(g, t, t0, name === 'truck' ? .5 : .22);
  if (!qs.get('nosub')) drawSubs(g, t, CUES);
}
window.DUR = DUR; window.render = render;

// ---------------- sound events ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
ev(.1, 'wind', { dur: 30 }); ev(.2, 'tinrattle', { dur: 14 }); ev(2.5, 'click'); for (let i = 0; i < 13; i++) ev(2.7 + i * .5, 'grassstep', { v: .5 }); ev(T.third, 'tag');
for (let i = 0; i < 6; i++) ev(8.4 + i * .5, 'grassstep', { v: .35 }); ev(T.nob, 'tag'); ev(T.punct, 'tag'); for (let i = 0; i < 5; i++) ev(T.mIn + i * .55, 'grassstep', { v: .4 }); ev(T.kneel, 'cloth'); ev(18, 'drone', { dur: 8 });
ev(T.screech, 'screech'); ev(T.snap, 'swish', { v: .7 }); ev(22.6, 'heart'); ev(23.6, 'heart'); ev(24.6, 'heart');
ev(T.gunUp, 'cloth'); ev(T.gunUp + .7, 'pump'); ev(27, 'drone', { dur: 12 }); ev(T.eyes, 'wetbreath'); for (let i = 0; i < 9; i++) ev(T.eyes + 1.2 + i * 2.2, 'wetbreath', { v: .8 }); ev(T.eyes + .4, 'tag'); ev(T.spines + .5, 'tag');
for (let i = 0; i < 14; i++) ev(33 + i * 1.7, 'heart', { v: .6 }); ev(T.hiss, 'hiss'); ev(T.dart, 'dart'); ev(T.dart + .5, 'tag'); ev(T.vanish, 'thud', { v: .35 }); for (let i = 0; i < 6; i++) ev(63 + i * 1.2, 'gravel', { v: .5 });
for (let i = 0; i < 14; i++) ev(70.4 + i * .55, 'gravel', { v: .6 }); ev(T.thud, 'tinthud'); ev(T.thud + .3, 'tinrattle', { dur: 3 }); ev(T.thud + .4, 'tag'); ev(79.5, 'drone', { dur: 6 }); for (let i = 0; i < 6; i++) ev(80 + i * .7, 'heart', { v: .8 });
ev(T.swingToTruck, 'static', { dur: .4 }); for (let i = 0; i < 9; i++) ev(T.fumble + i * 1.0, 'handle'); ev(88, 'drone', { dur: 8 }); for (let i = 0; i < 10; i++) ev(88 + i * .9, 'heart', { v: .7 });
ev(T.whip, 'swish', { v: 1 }); ev(T.whip + 1.3, 'swish', { v: .9 }); ev(T.whip + 2.4, 'swish', { v: .9 }); ev(T.onHood, 'drone', { dur: 6 }); ev(T.onHood + .5, 'tag'); ev(T.onHood + .6, 'wetbreath'); ev(103, 'hiss', { v: .6 });
ev(T.lunge, 'lunge'); ev(T.bang, 'shot'); ev(T.bang + .1, 'static', { dur: 6.2 }); ev(T.gurgle, 'gurgle'); ev(T.dead, 'dead');
VO.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV;
window.READY = true;
