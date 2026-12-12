#!/usr/bin/env node
// usage: node render.js <projectDir> frames <t1> <t2> ...   -> <project>/build/test_<t>.png (+ contact sheet if python PIL present)
//        node render.js <projectDir> full                   -> <project>/out/<slug>.mp4   (needs build/audio.wav from make_audio.py)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const P = path.resolve(process.argv[2]), mode = process.argv[3] || 'full', cfg = JSON.parse(fs.readFileSync(path.join(P, 'project.json'), 'utf8'));
const build = path.join(P, 'build'), out = path.join(P, 'out'); fs.mkdirSync(build, { recursive: true }); fs.mkdirSync(out, { recursive: true });
const [W, H] = cfg.ratio === '16:9' ? [1280, 720] : [720, 1280], FPS = cfg.fps || 24, N = Math.round((cfg.duration || 60) * FPS);
const engine = 'file://' + path.join(__dirname, 'engine.js'), clips = 'file://' + path.join(P, 'clips.js');
const html = path.join(build, 'scene.html');
fs.writeFileSync(html, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}canvas{display:block}</style></head><body><canvas id="c" width="${W}" height="${H}"></canvas><script src="${engine}"></script><script>SCS.setStyle(${JSON.stringify(cfg.style || 's2b')})</script><script src="${clips}"></script></body></html>`);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()) });
  const voPath = path.join(build, 'vo.json'); await p.addInitScript(`window.VO=${fs.existsSync(voPath) ? fs.readFileSync(voPath, 'utf8') : '[]'};window.PROJECT=${JSON.stringify(cfg)}`);
  await p.goto('file://' + html);
  if (mode === 'frames') { for (const t of process.argv.slice(4)) { await p.evaluate(t => window.render(t), +t); await p.locator('#c').screenshot({ path: path.join(build, `test_${t}.png`) }) } console.log('frames in', build) }
  else {
    const slug = (cfg.title || 'video').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), dst = path.join(out, slug + '.mp4'), wav = path.join(build, 'audio.wav');
    const args = ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-']; if (fs.existsSync(wav)) args.push('-i', wav);
    args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p'); if (fs.existsSync(wav)) args.push('-c:a', 'aac', '-b:a', '160k', '-shortest'); args.push('-movflags', '+faststart', dst);
    const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] });
    for (let i = 0; i < N; i++) { const d = await p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .92).split(',')[1] }, i / FPS); if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (i % 240 === 0) console.log(`frame ${i}/${N}`) }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('wrote', dst);
  }
  await b.close();
})();
