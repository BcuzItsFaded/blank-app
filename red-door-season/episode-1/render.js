const {chromium}=require('playwright'),fs=require('fs');const [,,mode,...a]=process.argv;(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
const f=fs.readFileSync(__dirname+'/font/package/files/lilita-one-latin-400-normal.woff2').toString('base64');
await p.setContent(`<style>@font-face{font-family:Lilita;src:url(data:font/woff2;base64,${f})}</style><p style="font-family:Lilita">x</p>`);await p.evaluate(()=>document.fonts.load('74px Lilita'));await p.addScriptTag({path:__dirname+'/ep.js'});
if(mode=='ov'){console.log(JSON.stringify(await p.evaluate(()=>OV.filter(o=>o[1]-o[0]>.27))));return b.close()}
if(mode=='info'){const r=await p.evaluate(()=>({TOTAL,VO,G,shots:shots.map(s=>[s.a,s.d]),over:VO.filter((v,i)=>VO.some((w,j)=>j!=i&&w[1]>=v[1]&&w[1]<v[1]+DUR[v[0]]))}));fs.writeFileSync('tl.json',JSON.stringify(r));console.log(r.TOTAL,r.over);return b.close()}
const list=mode=='still'?a.map(Number):Array.from({length:3600},(_,i)=>i).filter(i=>i%4==+a[0]&&i>=+(a[1]||0)&&i<+(a[2]||3600));fs.mkdirSync(__dirname+'/'+mode,{recursive:true});
for(const v of list){const d=await p.evaluate(t=>frame(t),mode=='still'?v:v/30);fs.writeFileSync(`${__dirname}/${mode}/${mode=='still'?v.toFixed(2).padStart(6,'0'):String(v).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close()})()
