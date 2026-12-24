// usage: node render.js <timeline.json> <out_dir> [frame,frame,...]
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{const [,,tl,out,only]=process.argv; const T=JSON.parse(fs.readFileSync(tl)); fs.mkdirSync(out,{recursive:true});
 const font=fs.readFileSync(path.join(__dirname,'LilitaOne-Regular.ttf')).toString('base64');
 const b=await chromium.launch(); const html=`<style>@font-face{font-family:Lilita;src:url(data:font/ttf;base64,${font})}body{margin:0}svg{display:block}</style><div id=r style="font-family:Lilita">x</div>`;
 const mk=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(html);for(const f of['rig.js','scene.js'])await p.addScriptTag({path:path.join(__dirname,f)});await p.evaluate(t=>{TL=t;return document.fonts.ready},T);return p};
 const s=await mk(1920,1500); await s.evaluate(()=>{r.innerHTML=lineup()}); await s.screenshot({path:out+'/lineup.png'});
 const N=Math.round(T.fps*T.dur), list=only?only.split(',').map(Number):[...Array(N).keys()]; let i=0;
 await Promise.all([...Array(4)].map(async()=>{const p=await mk(1080,1920);while(i<list.length){const f=list[i++];await p.evaluate(f=>{r.innerHTML=frame(f)},f);await p.screenshot({path:`${out}/f${String(f).padStart(4,'0')}.png`})}}));
 await b.close()})();
