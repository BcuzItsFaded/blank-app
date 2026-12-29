// node render.mjs frames <outdir> <worker> <workers>   |   node render.mjs stills <outdir> t1 t2 ...
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright');
const src=path.join(path.dirname(fileURLToPath(import.meta.url)),'src'),[mode,out,...a]=process.argv.slice(2);
const FPS=24;fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(src,path.basename(q.url.split('?')[0])||'index.html');fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':{'.js':'text/javascript','.woff2':'font/woff2'}[path.extname(f)]||'text/html'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();
p.on('pageerror',e=>{console.error('PAGE',e.message);process.exitCode=1});p.on('console',m=>/error/i.test(m.type())&&!/favicon|404/.test(m.text())&&console.error(m.text()));
await p.goto(`http://localhost:${srv.address().port}/index.html?ep=${process.env.EP||1}`);await p.waitForFunction('window.isReady',{timeout:20000});
const shot=async(t,f)=>{const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('out').toDataURL('image/jpeg',.96)},t);fs.writeFileSync(path.join(out,f),Buffer.from(d.split(',')[1],'base64'))};
if(mode==='stills')for(const t of a)await shot(+t,`s_${(+t).toFixed(2).padStart(6,'0')}.jpg`);
else{const D=await p.evaluate('DURATION'),n=Math.round(D*FPS);for(let i=+a[0];i<n;i+=+a[1]){const f=`f_${String(i).padStart(5,'0')}.jpg`;if(!fs.existsSync(path.join(out,f)))await shot(i/FPS,f)}}
await b.close();srv.close();
