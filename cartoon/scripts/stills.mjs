// Review tool: node scripts/stills.mjs <Wide|Vertical> <outDir> <scale> t1 t2 ...   (times in seconds; "shots" = middle of every shot)
import {bundle} from '@remotion/bundler'; import {openBrowser, renderStill, selectComposition} from '@remotion/renderer'; import fs from 'fs'; import path from 'path';
const [id, out, scale, ...ts] = process.argv.slice(2), browserExecutable = process.env.CHROME ?? null;
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.tsx')}), chromeMode = 'headless-shell';
const b = await openBrowser('chrome', {browserExecutable, chromeMode}), o = {serveUrl, id, browserExecutable, chromeMode, puppeteerInstance: b};
const composition = await selectComposition(o); let q = ts.map(Number);
await Promise.all([0, 1, 2].map(async () => {while (q.length) {const t = q.shift(); await renderStill({...o, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(t * 30)), scale: +scale, output: `${out}/${id}_${t.toFixed(2).padStart(5, '0')}.png`});}}));
await b.close({silent: true}); process.exit(0);
