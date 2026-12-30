// node render.js <outdir> <worker> <workers> [f1,f2,...]
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const[,,dir,w,n,list]=process.argv;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error('PAGE',e.message)});
await p.goto('file://'+path.join(__dirname,'film.html'));const NF=await p.evaluate(()=>FILM.NF);
let fr=list?list.split(',').map(Number):[...Array(NF).keys()];
const lo=Math.floor(fr.length*w/n),hi=Math.floor(fr.length*(+w+1)/n);const t=Date.now();
for(const f of fr.slice(lo,hi)){const d=await p.evaluate(f=>{FILM.renderFrame(f);return FILM.jpg()},f);fs.writeFileSync(path.join(dir,String(f).padStart(5,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'))}
console.log('worker',w,'total',NF,'did',hi-lo,((Date.now()-t)/(hi-lo||1)|0)+'ms/frame');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
