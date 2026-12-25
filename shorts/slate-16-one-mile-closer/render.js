// usage: node render.js <timeline.json> <out_dir> [frames, e.g. 0-719 or 10,20,30]
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{const [,,tl,out,sel]=process.argv,T=JSON.parse(fs.readFileSync(tl)),R=path.join(__dirname,'../../samples/cutout-style');fs.mkdirSync(out,{recursive:true});
 const font=fs.readFileSync(R+'/LilitaOne-Regular.ttf').toString('base64'),b=await chromium.launch();
 let list=[...Array(Math.round(T.fps*T.dur)).keys()]; if(sel){list=sel.split(',').flatMap(x=>{const [a,z]=x.split('-').map(Number);return z===undefined?[a]:Array.from({length:z-a+1},(_,i)=>a+i)})} let i=0;
 await Promise.all([...Array(4)].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
  await p.setContent(`<style>@font-face{font-family:Lilita;src:url(data:font/ttf;base64,${font})}body{margin:0;background:#000}svg{display:block}</style><div id=r style="font-family:Lilita">x</div>`);
  for(const f of [R+'/rig.js',__dirname+'/episode.js',...(process.env.EPISODE?process.env.EPISODE.split(','):[])])await p.addScriptTag({path:f});await p.evaluate(t=>{setup(t);return document.fonts.ready},T);
  while(i<list.length){const f=list[i++];try{await p.evaluate(f=>{r.innerHTML=frame(f)},f)}catch(e){console.error('frame',f,e.message);process.exit(1)}await p.screenshot({path:`${out}/f${String(f).padStart(4,'0')}.png`})}}));
 await b.close()})();
