// Where each spoken line sits, and the caption phrases (voice/lines.json: cut = phrases, n = spoken words in each; words.json = word times).
export const GAP = { a3: .32, a4: .5, b4: .38, c5: .3, d5: .3, e4: .26, f4: .65, g3: .2, g4: 1.15, g6: .25 };
export async function loadStory() {
  const [dur, words, lines] = await Promise.all(['dur', 'words', 'lines'].map(async n => (await fetch(`voice/${n}.json`)).json())), CAP = [], T = {}; let t = .5;
  for (const l of lines) { T[l.id] = [+t.toFixed(3), dur[l.id]]; let i = 0; l.cut.forEach((p, k) => { CAP.push({ id: l.id, text: p, t: t + (i ? words[l.id][Math.min(i, words[l.id].length - 1)][1] : 0) }); i += l.n[k]; }); t += dur[l.id] + (GAP[l.id] ?? .155); }
  CAP.forEach((c, i) => { const nx = CAP[i + 1], end = T[c.id][0] + T[c.id][1]; c.t -= .06; c.t1 = nx ? Math.min(nx.id === c.id ? 1e9 : Math.max(end + .75, c.t + 1.8), nx.t - .06) : end + .7; });
  return { T, CAP, END: +(T.g7[0] + T.g7[1] + 1.65).toFixed(2) };
}
