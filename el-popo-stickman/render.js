#!/usr/bin/env node
// usage: node render.js frames <t1> <t2> ...   -> build/test_<t>.png     |   node render.js full [workers]  -> build/frames/f%05d.jpg (parallel), then encode with build.sh
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const P = __dirname, mode = process.argv[2] || 'full', S = JSON.parse(fs.readFileSync(path.join(P, 'story.json'), 'utf8')), FPS = 24, N = Math.ceil(S.dur * FPS);
const build = path.join(P, 'build'); fs.mkdirSync(path.join(build, 'frames'), { recursive: true });
async function open() { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()) }); await p.goto('file://' + path.join(P, 'scene.html')); return [b, p] }
(async () => {
  if (mode === 'frames') { const [b, p] = await open(); if (process.env.NOCAP) await p.evaluate(() => { window.NOCAP = true }); for (const t of process.argv.slice(3)) { await p.evaluate(t => window.render(t), +t); await p.locator('#c').screenshot({ path: path.join(build, `test_${t}.png`) }) } await b.close(); return }
  if (mode === 'worker') { const k = +process.argv[3], n = +process.argv[4], [b, p] = await open(); for (let i = k; i < N; i += n) { if (process.env.SKIP && fs.existsSync(path.join(build, 'frames', `f${String(i).padStart(5, '0')}.jpg`))) continue; const d = await p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .93).split(',')[1] }, i / FPS); fs.writeFileSync(path.join(build, 'frames', `f${String(i).padStart(5, '0')}.jpg`), Buffer.from(d, 'base64')); if (i % 240 === k) console.log(`w${k} ${i}/${N}`) } await b.close(); return }
  const n = +process.argv[3] || 3; await Promise.all([...Array(n)].map((_, k) => new Promise(r => spawn('node', [__filename, 'worker', String(k), String(n)], { stdio: 'inherit' }).on('close', r)))); console.log('frames done', N);
})();
