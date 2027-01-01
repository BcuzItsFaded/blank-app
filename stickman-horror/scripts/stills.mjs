// contact sheets for review: node scripts/stills.mjs <16x9|9x16> <startSec> <endSec> <count> [cols] [thumbWidth]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, rmSync} from 'node:fs';
const [asp = '16x9', a = '0', b = '67', n = '12', cols = '4', tw = '640'] = process.argv.slice(2);
const exe = process.env.CHROME, dir = `out/stills/${asp}-${a}-${b}`; if (existsSync(dir)) rmSync(dir, {recursive: true}); mkdirSync(dir, {recursive: true});
const serveUrl = process.env.BUNDLE ?? await bundle({entryPoint: 'src/index.ts'}), br = await openBrowser('chrome', {browserExecutable: exe});
const ID = /^(Bed|Swing|Crow|Floor)/.test(asp) ? asp : `Film-${asp}`; const composition = await selectComposition({serveUrl, id: ID, puppeteerInstance: br, browserExecutable: exe});
const N = +n; for (let i = 0; i < N; i++) { const frame = Math.min(composition.durationInFrames - 1, Math.round((+a + (N > 1 ? (i * (+b - +a)) / (N - 1) : 0)) * 30)); await renderStill({serveUrl, composition, frame, output: `${dir}/${String(i).padStart(3, '0')}.jpeg`, imageFormat: 'jpeg', scale: 0.5, puppeteerInstance: br, browserExecutable: exe, onBrowserLog: (l) => l.type === 'error' && console.log(l.text)}); }
await br.close({silent: true});
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/%03d.jpeg`, '-vf', `scale=${tw}:-1,tile=${cols}x${Math.ceil(N / +cols)}:padding=6`, '-frames:v', '1', `${dir}.jpg`]); console.log(`${dir}.jpg`);
