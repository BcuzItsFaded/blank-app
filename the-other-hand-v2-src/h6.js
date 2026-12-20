const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960}});
await p.goto('file:///home/user/blank-app/the-other-hand-v2.html?render');await p.waitForTimeout(2500);
const ts=process.argv.slice(2).map(Number);
for(const t of ts){await p.evaluate(t=>{tl.time(t);},t);await p.screenshot({path:`hs/f${String(Math.round(t*10)).padStart(4,'0')}.png`});}
await b.close()})();
