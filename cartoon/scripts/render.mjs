// node scripts/render.mjs <Wide|Vertical> <out.mp4>
import {bundle} from '@remotion/bundler'; import {renderMedia, selectComposition} from '@remotion/renderer'; import path from 'path';
const [id, outputLocation] = process.argv.slice(2), o = {serveUrl: await bundle({entryPoint: path.resolve('src/index.tsx')}), id, browserExecutable: process.env.CHROME ?? null, chromeMode: 'headless-shell'};
let last = 0; await renderMedia({...o, composition: await selectComposition(o), codec: 'h264', crf: 17, pixelFormat: 'yuv420p', audioCodec: 'aac', audioBitrate: '192k', jpegQuality: 95, concurrency: 2, outputLocation, onProgress: ({progress: p}) => {if (p - last > 0.2) {last = p; console.log(id, Math.round(p * 100) + '%');}}});
console.log('done', outputLocation); process.exit(0);
