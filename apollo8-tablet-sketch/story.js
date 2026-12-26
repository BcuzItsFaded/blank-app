// Where each spoken line sits, and the caption phrases (voice/lines.json: cut = phrases, n = spoken words in each; words.json = word times).
export const GAP = { a2: .7, a3: .55, a4: .7, a5: .8, b2: .5, b4: .7, c1: .5, c2: .5, c3: .6, c6: .8, d4: .7, d5: .7, e2: .5, e3: .5, e5: 2.2, e6: .6, e7: .8, f2: .6, f3: .45, f4: .8 };
export async function loadStory() {
  const [dur, words, lines] = await Promise.all(['dur', 'words', 'lines'].map(async n => (await fetch(`voice/${n}.json`)).json())), CAP = [], T = {}; let t = .5;
  for (const l of lines) { T[l.id] = [+t.toFixed(3), dur[l.id]]; let i = 0; l.cut.forEach((p, k) => { CAP.push({ id: l.id, text: p, t: t + (i ? words[l.id][Math.min(i, words[l.id].length - 1)][1] : 0) }); i += l.n[k]; }); t += dur[l.id] + (GAP[l.id] ?? .36); }
  CAP.forEach((c, i) => { const nx = CAP[i + 1], end = T[c.id][0] + T[c.id][1]; c.t -= .06; c.t1 = nx ? Math.min(nx.id === c.id ? 1e9 : Math.max(end + .75, c.t + 1.8), nx.t - .06) : end + .7; });
  return { T, CAP, END: +(T.f5[0] + T.f5[1] + 2.1).toFixed(2) };
}
