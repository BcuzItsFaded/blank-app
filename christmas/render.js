// usage: node render.js timing.json out.mp4 start end   (renders video only)  |  --stills dir t1,t2,...
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
(async () => {
  const [tmFile, out, a, b] = process.argv.slice(2), FPS = 30;
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await p.goto('file://' + path.join(__dirname, process.env.PAGE || 'scene.html'));
  await p.evaluate(tm => setTiming(tm), JSON.parse(fs.readFileSync(tmFile)));
  const jpg = async t => Buffer.from((await p.evaluate(t => frame(t), t)).split(',')[1], 'base64');
  if (a === '--stills') { for (const t of b.split(',')) fs.writeFileSync(`${out}/t${t}.jpg`, await jpg(+t)); }
  else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-maxrate', '2600k', '-bufsize', '5200k', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = Math.round(a * FPS); f < Math.round(b * FPS); f++) if (!ff.stdin.write(await jpg(f / FPS))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await br.close();
})();
