// usage: node render.js <timeline.json> <out_dir> <frames>
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),Q=path.join(__dirname,'../../shorts');
(async()=>{const [,,tl,out,sel]=process.argv,T=JSON.parse(fs.readFileSync(tl));fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
 await p.setContent(`<style>@font-face{font-family:Hand;src:url(data:font/woff2;base64,${fs.readFileSync(__dirname+'/PatrickHand.woff2').toString('base64')})}body{margin:0;background:#000}svg{display:block}</style><div id=r style="font-family:Hand">x</div>`);
 for(const f of [__dirname+'/../cutout-style/rig.js',...['slate-16-one-mile-closer/episode.js','slate-34-final-sale/episode.js','kids-shared/kids.js','kids-shared/stage.js'].map(x=>Q+'/'+x),__dirname+'/look.js',__dirname+'/scene.js'])await p.addScriptTag({path:f});
 await p.evaluate(t=>{setup(t);return document.fonts.ready},T);
 for(const f of sel.split(',').map(Number)){await p.evaluate(f=>{r.innerHTML=frame(f)},f);await p.screenshot({path:`${out}/f${String(f).padStart(4,'0')}.png`})}
 await b.close()})();
