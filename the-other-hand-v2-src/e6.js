const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' | '+(e.stack||'').split('\n').slice(0,3).join(' ; ')));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
await p.goto('file:///home/user/blank-app/the-other-hand-v2.html?render');await p.waitForTimeout(2500);
let d='n/a';try{d=await p.evaluate(()=>{for(let t=0;t<tl.duration();t+=1){tl.time(t)}return tl.duration()})}catch(e){errs.push('eval:'+e.message.slice(0,100))}
console.log('dur',d,'errors',errs.slice(0,8));await b.close()})();
