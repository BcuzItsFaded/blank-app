// node render.js stills 3,15,30      -> PNG stills in out/
// node render.js video [workers]     -> out/picture.mp4 (1920x1080, 24 fps)
const http=require('http'),fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const {chromium}=require('playwright');
const FPS=24,OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(__dirname,path.normalize(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});});
async function open(){
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
  p.on('pageerror',e=>{console.error(e);process.exit(1);});
  await p.goto(`http://127.0.0.1:${server.address().port}/src/index.html?capture`);
  await p.evaluate(()=>window.ready);return {b,p};
}
const grab=(p,t,type)=>p.evaluate(([t,type])=>{renderAt(t);return MAIN.toDataURL(type,0.95).split(',')[1];},[t,type]).then(s=>Buffer.from(s,'base64'));
server.listen(0,'127.0.0.1',async()=>{
  const [mode,arg]=process.argv.slice(2);
  if(mode==='stills'){
    const {b,p}=await open();
    for(const t of arg.split(',').map(Number)){fs.writeFileSync(path.join(OUT,`still_${String(t).replace('.','_')}.png`),await grab(p,t,'image/png'));}
    await b.close();
  } else {
    const workers=Number(arg||4);const probe=await open();const total=await probe.p.evaluate(()=>TOTAL);await probe.b.close();
    const N=Math.round(total*FPS),chunk=Math.ceil(N/workers);
    const parts=await Promise.all([...Array(workers)].map(async(_,w)=>{
      const {b,p}=await open(),file=path.join(OUT,`part${w}.mp4`);
      const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p',file],{stdio:['pipe','inherit','inherit']});
      const done=new Promise((res,rej)=>ff.on('close',c=>c?rej(new Error('ffmpeg '+c)):res()));
      for(let i=w*chunk;i<Math.min(N,(w+1)*chunk);i++){
        if(!ff.stdin.write(await grab(p,i/FPS,'image/jpeg')))await new Promise(r=>ff.stdin.once('drain',r));
        if(w===0&&i%48===0)console.log(`~${Math.round(i/chunk*100)}%`);
      }
      ff.stdin.end();await done;await b.close();return file;
    }));
    const list=path.join(OUT,'parts.txt');fs.writeFileSync(list,parts.map(f=>`file '${f}'`).join('\n'));
    execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',list,'-c','copy',path.join(OUT,'picture.mp4')]);
    parts.concat(list).forEach(f=>fs.unlinkSync(f));
  }
  server.close();
});
