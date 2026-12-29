// node render.js still 3.5 12 ...       -> stills/3.5.jpg
// node render.js film [workers] [from-to seconds] -> frames, then out.mp4 (muxes score.wav if present)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const OUT = process.env.OUT || path.join(__dirname, 'out'), FPS = 24;
(async () => {
  const [mode, ...a] = process.argv.slice(2);
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, path.basename(q.url.split('?')[0]) || 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('html') ? 'text/html' : f.endsWith('js') ? 'text/javascript' : 'font/woff2' }); r.end(fs.readFileSync(f)); }).listen(0); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const open = async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => { console.error('PAGE', e.message); }); p.on('console', m => m.type() === 'error' && console.error(m.text())); await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 60000 }); return [b, p]; };
  const shot = (p, t, q) => p.evaluate(([t, q]) => { render(t); return document.getElementById('film').toDataURL('image/jpeg', q); }, [t, q]).then(d => Buffer.from(d.split(',')[1], 'base64'));
  fs.mkdirSync(OUT + '/frames', { recursive: true });
  if (mode === 'still') { const [b, p] = await open(); for (const t of a) { const s = Date.now(); fs.writeFileSync(`${OUT}/s${String((+t).toFixed(2)).padStart(5, '0')}.jpg`, await shot(p, +t, .9)); console.log(t, Date.now() - s, 'ms'); } await b.close(); }
  else {
    const [from, to] = (a[1] || '0-58').split('-').map(Number), n = Math.round(to * FPS), w = +a[0] || 4; let next = Math.round(from * FPS), done = 0;
    await Promise.all(Array.from({ length: w }, async () => { const [b, p] = await open(); while (next < n) { const i0 = next; next += 12; for (let i = i0; i < Math.min(n, i0 + 12); i++) { const f = `${OUT}/frames/${String(i).padStart(5, '0')}.jpg`; fs.writeFileSync(f, await shot(p, i / FPS, .95)); if (++done % 100 === 0) console.log(done, '/', n); } } await b.close(); }));
    const wav = path.join(OUT, 'score.wav'), au = fs.existsSync(wav) ? ['-i', wav, '-c:a', 'aac', '-b:a', '192k'] : [];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${OUT}/frames/%05d.jpg`, ...au, '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-t', '58', `${OUT}/the-rain-whale.mp4`]); console.log('done');
  }
  srv.close();
})();
