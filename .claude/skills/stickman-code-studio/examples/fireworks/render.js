// usage: node render.js frames t1 t2 ...   -> build/test_<t>.png
//        node render.js full                -> build/video_silent.mp4 (24fps) then mux with audio
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const dir = __dirname, build = path.join(dir, 'build');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => { if (m.type()==='error') console.error('CONSOLE', m.text()) });
  await p.addInitScript(`window.VO=${fs.readFileSync(path.join(build, 'vo.json'), 'utf8')}`);
  await p.goto('file://' + path.join(dir, 'scene.html'));
  const mode = process.argv[2];
  if (mode === 'frames') {
    for (const t of process.argv.slice(3)) { await p.evaluate(t => window.render(t), +t); await p.locator('#c').screenshot({ path: path.join(build, `test_${t}.png`) }); }
  } else {
    const FPS = 24, N = 60 * FPS;
    const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', path.join(build, 'audio.wav'),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', path.join(dir, 'how_fireworks_work.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) {
      const data = await p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1] }, i / FPS);
      if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 120 === 0) console.log('frame', i, '/', N);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
