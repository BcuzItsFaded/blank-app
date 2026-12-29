// Renders the film to MP4:  node render.mjs [out.mp4] [fps]     needs ffmpeg on PATH
import { spawn } from 'node:child_process'; import { once } from 'node:events'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { Surf, W, H } from './src/engine.js'; import { frame, LEN } from './src/film.js'; import { render, SR } from './src/audio.js';
const run = async (args, stdin = 'ignore', feed) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: [stdin, 'inherit', 'inherit'] }), end = once(p, 'close'); if (feed) await feed(p.stdin); const [code] = await end; if (code) throw new Error('ffmpeg exited with ' + code); };
if (!isMainThread) {
  // Each worker draws and encodes one slice: 5x scale, faint scanlines, soft phosphor bloom.
  const { a, b, fps, file, lines } = workerData, g = new Surf(W, H);
  const fx = '[0:v]format=gbrp,split[a][b];[b]gblur=sigma=5,scale=1920:1080:flags=bilinear[g];[a]scale=1920:1080:flags=neighbor[p];[p][g]blend=all_mode=screen:all_opacity=0.22[m];[m][1:v]overlay=format=gbrp:repeatlast=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]';
  await run(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-i', lines, '-filter_complex_threads', '1', '-filter_complex', fx, '-map', '[v]', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '19', '-tune', 'animation', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file], 'pipe',
    async s => { for (let i = a; i < b; i++) { frame(g, i / fps); if (!s.write(Buffer.from(g.px.buffer.slice(0)))) await once(s, 'drain'); } s.end(); });
  parentPort.postMessage('done');
} else {
  const out = path.resolve(process.argv[2] || 'last-credit.mp4'), fps = +(process.argv[3] || 60), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'credit-')), n = Math.round(LEN * fps), k = os.availableParallelism(), jobs = k * 4;
  const sl = new Surf(1920, 1080); for (let y = 4; y < 1080; y += 5) sl.px.fill(0x2e000000, y * 1920, y * 1920 + 1920); fs.writeFileSync(tmp + '/s.rgba', Buffer.from(sl.px.buffer));
  const files = Array.from({ length: jobs }, (_, i) => `${tmp}/${i}.mp4`); let next = 0; console.log(`${n} frames, ${k} workers`);
  const slot = async () => { while (next < jobs) { const i = next++; await new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { a: Math.floor(n * i / jobs), b: Math.floor(n * (i + 1) / jobs), fps, file: files[i], lines: tmp + '/s.rgba' } }); w.on('error', no); w.on('exit', c => c ? no(new Error('worker failed')) : ok()); }); } };
  await Promise.all(Array.from({ length: k }, slot));
  const [L, R] = render(), pcm = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { pcm[i * 2] = L[i]; pcm[i * 2 + 1] = R[i]; } fs.writeFileSync(tmp + '/a.f32', Buffer.from(pcm.buffer)); fs.writeFileSync(tmp + '/l.txt', files.map(f => `file '${f}'`).join('\n'));
  await run(['-f', 'concat', '-safe', '0', '-i', tmp + '/l.txt', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', tmp + '/a.f32', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-movflags', '+faststart', '-t', String(LEN), out]);
  fs.rmSync(tmp, { recursive: true }); console.log(out);
}
