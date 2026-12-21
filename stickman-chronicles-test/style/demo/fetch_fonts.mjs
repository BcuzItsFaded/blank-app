import fs from 'fs';
const UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
let out='',n=0;fs.mkdirSync('fonts',{recursive:true});
for(const f of ['Anton','Bangers']){
  let css=await (await fetch(`https://fonts.googleapis.com/css2?family=${f}&display=block`,{headers:{'User-Agent':UA}})).text();
  for(const u of new Set(css.match(/https:\/\/[^)]+\.woff2/g)||[])){const nm=`f${n++}.woff2`;fs.writeFileSync('fonts/'+nm,Buffer.from(await (await fetch(u)).arrayBuffer()));css=css.split(u).join('fonts/'+nm);}
  out+=css;
}
fs.writeFileSync('fonts.css',out);console.log('fonts',n);
