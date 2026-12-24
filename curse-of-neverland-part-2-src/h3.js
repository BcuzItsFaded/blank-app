const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:450}});
await p.goto('file:///home/user/blank-app/curse-of-neverland-part-2.html?render');await p.waitForTimeout(2000);
const ts=process.argv.slice(2).map(Number);let i=0;
for(const t of ts){await p.evaluate(t=>{tl.time(t)},t);await p.screenshot({path:`/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/hk2/hs2/${process.env.P||'a'}z${String(i++).padStart(3,'0')}.png`});}await b.close()})();
