// Export the subtitle cues (the same ones burned into the picture) → out/cues.json: node subs.mjs  (run from $LIB via build.sh)
import fs from 'fs'; import path from 'path';
import { openDemo, closeServer } from '/root/lemo-opuscar/core/render/page.mjs';
const dir = process.argv[2];
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: '', gl: false });
const cues = await page.evaluate(() => window.SUBS);
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
fs.writeFileSync(path.join(dir, 'out', 'cues.json'), JSON.stringify(cues.map(c => ({ t0: +c.t0.toFixed(3), t1: +c.t1.toFixed(3), text: c.text })), null, 1));
console.log('cues', cues.length);
await browser.close(); closeServer();
