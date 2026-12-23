// The timeline. Captions are groups of spoken lines; a scene is a box in the crown, drawn during [from, to] of the narration.
export async function loadStory(base = '') {
  const lines = await (await fetch(base + 'voice/lines.json')).json(), dur = await (await fetch(base + 'voice/dur.json')).json(), words = await (await fetch(base + 'voice/words.json')).json();
  const L = Object.fromEntries(lines.map(l => [l.id, l]));
  const need = s => s.replace(/\s/g, '').length / 20 + .5;
  // [ids, silence after]
  const G = [[['a1', 'a2', 'a3'], .1], [['a4'], .2], [['a5'], .5], [['b1'], .2], [['b2'], .2], [['b3'], 2.6], [['b4'], .5], [['c1'], .2], [['c2'], .3], [['c3'], .5], [['d1'], 3.0], [['d2', 'd3'], .4], [['d4'], .2], [['d5'], .6],
    [['e1'], .2], [['e2'], .2], [['e3'], .2], [['e4'], .5], [['f1'], .2], [['f2'], .2], [['f3'], .2], [['f4'], .6], [['g1'], 1.6], [['g2'], .3], [['g3'], .6], [['g4', 'g5'], .5], [['g6'], .5], [['g7'], 0]];
  let t = .55; const VO = {}, CAP = [];
  for (const [ids, gap] of G) {
    const t0 = t, w = []; let text = '';
    for (const id of ids) {
      VO[id] = { t: +t.toFixed(3), d: dur[id] };
      const cw = L[id].caption.split(' '), sw = words[id];
      cw.forEach((c, i) => w.push([c, t + sw[Math.min(sw.length - 1, Math.floor(i / cw.length * sw.length))][1]]));
      text += (text ? ' ' : '') + L[id].caption; t += dur[id] + (id === ids.at(-1) ? 0 : .22);
    }
    const end = Math.max(t + gap, t0 + need(text) + .12);
    CAP.push({ id: ids[0], text, words: w, t0, t1: Math.min(t + Math.max(gap, .1) + .9, end - .1, Math.max(t + .8, t0 + need(text) + .02)), speechEnd: t }); t = end;
  }
  return { VO, CAP, END: t };
}
