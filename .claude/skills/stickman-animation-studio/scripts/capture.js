// Capture frames from a scene HTML that exposes window.renderFrame(t) and a <canvas id="c">.
// Usage: node capture.js <scene.html> <outDir> <seconds> [query]   e.g. query "w=3200&vertical"
// Spot-check stills: node capture.js <scene.html> <outDir> 0 "" "1,6.5,12"
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [html, dir, secs, q = '', only] = process.argv.slice(2);
  fs.mkdirSync(dir, {recursive: true});
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1600, height: 900}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(html) + '?capture&' + q);
  const ts = only ? only.split(',').map(Number) : [...Array(Math.round(+secs * 30)).keys()].map(i => i / 30);
  for (let i = 0; i < ts.length; i++) {
    await p.evaluate(t => renderFrame(t), ts[i]);
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.93));
    fs.writeFileSync(`${dir}/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exitCode = 1; }
  await b.close();
})();
