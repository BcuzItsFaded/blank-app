// Where each spoken line sits, and the caption phrases (voice/lines.json: cut = phrases, n = spoken words in each; words.json = word times).
export const GAP = { a3: .45, a4: .75, b1: .42, b3: .42, b5: .7, c3: .42, c5: .7, d2: .45, d3: .75, d5: .4, d6: .8, d7: .8, e3: .6, e6: .7, f3: .6, f5: .45, f6: .7 };
export async function loadStory() {
  const [dur, words, lines] = await Promise.all(['dur', 'words', 'lines'].map(async n => (await fetch(`voice/${n}.json`)).json())), CAP = [], T = {}; let t = .5;
  for (const l of lines) { T[l.id] = [+t.toFixed(3), dur[l.id]]; let i = 0; l.cut.forEach((p, k) => { CAP.push({ id: l.id, text: p, t: t + (i ? words[l.id][Math.min(i, words[l.id].length - 1)][1] : 0) }); i += l.n[k]; }); t += dur[l.id] + (GAP[l.id] ?? .32); }
  CAP.forEach((c, i) => { const nx = CAP[i + 1], end = T[c.id][0] + T[c.id][1]; c.t -= .06; c.t1 = nx ? Math.min(nx.id === c.id ? 1e9 : Math.max(end + .75, c.t + 1.8), nx.t - .06) : end + .7; });
  return { T, CAP, END: +(T.f7[0] + T.f7[1] + 2.1).toFixed(2) };
}
