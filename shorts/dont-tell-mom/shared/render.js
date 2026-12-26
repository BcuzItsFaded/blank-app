// usage: node ../shared/render.js <timeline.json> <out_dir> <frames, comma separated>   (run from an episode folder)
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),Q=path.join(__dirname,'../..');
(async()=>{const [,,tl,out,sel]=process.argv,T=JSON.parse(fs.readFileSync(tl));fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
 await p.setContent(`<style>@font-face{font-family:Hand;src:url(data:font/woff2;base64,${fs.readFileSync(__dirname+'/PatrickHand.woff2').toString('base64')})}body{margin:0;background:#000}svg{display:block}</style><div id=r style="font-family:Hand">x</div>`);
 for(const f of [Q+'/../samples/cutout-style/rig.js',...['slate-16-one-mile-closer/episode.js','slate-34-final-sale/episode.js','kids-shared/kids.js','kids-shared/stage.js','dont-tell-mom/shared/look.js','dont-tell-mom/shared/cast.js'].map(x=>Q+'/'+x)])await p.addScriptTag({path:f});
 await p.addScriptTag({content:'{'+fs.readFileSync(__dirname+'/tools.js')+'\n'+fs.readFileSync(__dirname+'/home.js')+'\n'+fs.readFileSync(process.cwd()+'/scenes.js')+'\n}'});   // one private scope per episode
 await p.evaluate(t=>{setup(t);return document.fonts.ready},T);
 let last='';const name=f=>`${out}/f${String(f).padStart(4,'0')}.png`;
 for(const f of sel.split(',').map(Number)){const same=await p.evaluate(f=>{const h=frame(f);if(h===window.held)return 1;window.held=h;r.innerHTML=h;return 0},f).catch(e=>{console.error('frame',f,e.message);process.exit(1)});same?fs.copyFileSync(last,name(f)):await p.screenshot({path:name(f)});last=name(f)}   // a held drawing is copied, not photographed again
 await b.close()})();
