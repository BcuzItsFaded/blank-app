const { chromium } = require('playwright');
const { spawn } = require('child_process');
const FPS = 30, [out, audio] = process.argv.slice(2);
const log = m => console.log(new Date().toISOString().slice(11, 19), m);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file:///home/user/blank-app/revolution-of-the-dead-part-2.html?render', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  const dur = await p.evaluate(() => tl.duration());
  const n = Math.floor(Math.min(dur, 126.1) * FPS);
  log('duration ' + dur + ' frames ' + n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', audio,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  let closed=false; ff.on('close',()=>closed=true); ff.stdin.on('error',()=>closed=true);
  for (let i = 0; i < n && !closed; i++) {
    await p.evaluate(t => { tl.time(t); }, i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => { ff.stdin.once('drain', r); ff.once('close', r); });
    if (i % 100 === 0) log('frame ' + i + '/' + n);
  }
  ff.stdin.end();
  if(!closed) await new Promise(r => ff.on('close', r));
  await b.close(); log('done');
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
