// Draws build/timeline.json frame by frame in headless Chromium and pipes it into ffmpeg.
//   node render.mjs                 -> snip-decisions-ep1.mp4 + character-sheet.png
//   node render.mjs --stills 5,20   -> build/still-*.jpg
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
process.chdir(new URL('.', import.meta.url).pathname);
const TL = JSON.parse(fs.readFileSync('build/timeline.json'));
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', e => { console.error(e); process.exit(1); });
await page.setContent('<canvas id="c" width="1920" height="1080"></canvas>');
await page.addScriptTag({ path: 'art.js' });
await page.evaluate(tl => { TL = tl; g = document.getElementById('c').getContext('2d'); grain = makeGrain(); }, TL);
const shoot = async t => Buffer.from((await page.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t)).split(',')[1], 'base64');

const i = process.argv.indexOf('--stills');
if (i > 0) {
  for (const t of process.argv[i + 1].split(',').map(Number)) fs.writeFileSync(`build/still-${t}.jpg`, await shoot(t));
} else {
  const png = await page.evaluate(() => { const c = document.getElementById('c'); c.width = 2400; c.height = 2000; modelSheet(); const d = c.toDataURL(); c.width = 1920; c.height = 1080; return d; });
  fs.writeFileSync('character-sheet.png', Buffer.from(png.split(',')[1], 'base64'));
  // animate "on twos": 12 drawings a second, delivered at 24 fps
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '12', '-i', '-', '-i', 'build/soundtrack.wav',
    '-r', '24', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', 'snip-decisions-ep1.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.ceil(TL.duration * 12);
  for (let f = 0; f < n; f++) if (!ff.stdin.write(await shoot(f / 12))) await once(ff.stdin, 'drain');
  ff.stdin.end();
  const [code] = await once(ff, 'close');
  if (code) process.exit(code);
  console.log(`rendered ${n} drawings`);
}
await browser.close();
