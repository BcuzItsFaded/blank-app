// node render.js stills <dir> t1 t2 ...  |  node render.js seg <out.mp4> <startFrame> <endFrame>
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{const [mode,out,...a]=process.argv.slice(2),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();
p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+require('path').resolve(process.env.FILM||__dirname,'index.html'));
const get=async t=>Buffer.from(await p.evaluate(t=>shot(t),t),'base64');
if(mode=='stills'){for(const t of a)fs.writeFileSync(`${out}/s${String(t).padStart(5,'0')}.jpg`,await get(+t))}
else{const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','24','-i','-','-c:v','libx264','-preset','fast','-crf','24','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
for(let i=+a[0];i<+a[1];i++){if(!f.stdin.write(await get(i/24)))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r))}
await b.close()})();
