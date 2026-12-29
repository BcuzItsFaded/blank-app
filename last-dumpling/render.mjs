// node render.mjs sheet out.jpg t1,t2,...   |  node render.mjs video out.mp4 [fps] [workers] [shotid,shotid]  |  node render.mjs cues
import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';import http from 'http';import path from 'path';
const require=createRequire('/opt/node22/lib/node_modules/');const {chromium}=require('playwright');
const dir=path.dirname(new URL(import.meta.url).pathname),[,,mode,out,a3,a4]=process.argv;
const srv=http.createServer((q,r)=>{const f=path.join(dir,path.normalize(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const url=`http://127.0.0.1:${srv.address().port}/`,vo=JSON.parse(fs.readFileSync(dir+'/audio/vo.json'));
const browser=await chromium.launch();
async function page(){const p=await browser.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.error('PAGE',e.message));await p.goto(url);const info=await p.evaluate(v=>init(v),vo);return[p,info]}
const grab=(p,t,q=.95)=>p.evaluate(([t,q])=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',q).slice(23)},[t,q]).then(b=>Buffer.from(b,'base64'));
if(mode=='cues'){const[,i]=await page();fs.writeFileSync(dir+'/audio/cues.json',JSON.stringify(i));console.log(i.total,i.mus.map(m=>m.id+'@'+m.t).join(' '))}
if(mode=='sheet'){const[p,i]=await page();const ts=a3.split(',').map(x=>{const[s,o]=x.split(':');return o===undefined?+x:i.mus.find(m=>m.id==s).t+ +o});const cols=+(a4||4),w=Math.floor(1920/cols),h=Math.round(w*9/16);
 const im=[];for(const t of ts)im.push((await grab(p,t,.9)).toString('base64'));
 const b=await p.evaluate(async([im,cols,w,h])=>{const c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(im.length/cols)*h;const x=c.getContext('2d');for(let i=0;i<im.length;i++){const m=new Image();m.src='data:image/jpeg;base64,'+im[i];await m.decode();x.drawImage(m,(i%cols)*w,Math.floor(i/cols)*h,w-3,h-3)}return c.toDataURL('image/jpeg',.9).slice(23)},[im,cols,w,h]);fs.writeFileSync(out,Buffer.from(b,'base64'))}
if(mode=='video'){const fps=+(a3||30),nw=+(a4||4),info=(await page())[1],N=Math.round(info.total*fps),t0=Date.now();
 const cuts=info.mus.map(m=>Math.round(m.t*fps)).concat(N),only=process.argv[6]?.split(','),parts=cuts.slice(0,-1).map((c,i)=>[c,cuts[i+1],i]).filter(p=>!only||only.includes(info.mus[p[2]].id)),q=[...parts].sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
 await Promise.all([...Array(nw)].map(async()=>{const[p]=await page();while(q.length){const[a,b,i]=q.shift();const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',fps,'-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-threads','2',`${out}.${i}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let f=a;f<b;f++){if(!ff.stdin.write(await grab(p,(f+.01)/fps)))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}}));
 fs.writeFileSync(out+'.txt',parts.map(p=>`file '${path.basename(out)}.${p[2]}.mp4'`).join('\n'));
 await new Promise(r=>spawn('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out],{stdio:'inherit'}).on('close',r));parts.forEach(p=>fs.unlinkSync(`${out}.${p[2]}.mp4`));fs.unlinkSync(out+'.txt');console.log(N,'frames',(Date.now()-t0)/1000,'s')}
await browser.close();srv.close();
